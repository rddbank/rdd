defmodule BlockchainApp.Transactions.OnchainStatusChecker do
  @moduledoc false

  require Logger

  import Ecto.Query, only: [from: 2]

  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Repo
  alias BlockchainApp.Transactions
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainApp.Ton.TonClient
  alias BlockchainApp.Ton.Address
  alias BlockchainAppWeb.TransactionEvents

  @nano Decimal.new(1_000_000_000)

  def check(%BlockchainTransaction{} = tx) do
    Logger.info(
      "Checking transaction status: tx_id=#{tx.id}, current_status=#{tx.status}, wallet=#{tx.wallet_address}"
    )

    Transactions.log_event(tx.id, "blockchain", "on-chain status check started")

    check_onchain_status(tx)
  end

  defp check_onchain_status(%BlockchainTransaction{status: status} = tx)
       when status != "pending" do
    Logger.debug("Transaction #{tx.id} already has status #{status}, skipping check")

    Transactions.log_event(
      tx.id,
      "debug",
      "check skipped, transaction already #{status}"
    )

    {:ok, tx}
  end

  defp check_onchain_status(%BlockchainTransaction{} = tx) do
    Logger.info("Starting onchain status check for transaction #{tx.id}")

    result =
      try do
        with {:ok, currency} <- fetch_currency(tx.currency_symbol, tx.network_id),
             {:ok, network} <- fetch_network(tx.network_id || currency.network_id),
             :ok <- validate_currency_network(tx, currency) do
          Logger.info(
            "Transaction #{tx.id}: currency=#{currency.symbol}, network=#{network.name}, testnet=#{network.testnet}"
          )

          case normalize_network_name(network.name) do
            :ton ->
              check_ton_status(tx, currency, network)

            :unsupported ->
              Logger.warning("Transaction #{tx.id}: unsupported network #{network.name}")
              Transactions.log_event(
                tx.id,
                "warn",
                "unsupported network #{network.name}, on-chain check unavailable"
              )

              {:error, {:unsupported_network, network.name}}
          end
        end
      rescue
        e ->
          Logger.error("Transaction #{tx.id}: error during status check - #{inspect(e)}")
          Logger.error("Stacktrace: #{inspect(Process.info(self(), :current_stacktrace))}")

          Transactions.log_event(
            tx.id,
            "error",
            "status check failed: #{Exception.message(e)}"
          )

          {:error, e}
      end

    case result do
      {:error, reason} ->
        if expired?(tx) do
          Logger.warning(
            "Transaction #{tx.id} expired, marking as failed (last check error: #{inspect(reason)})"
          )

          Transactions.log_event(
            tx.id,
            "warn",
            "confirmation window expired after check error, marking failed"
          )

          mark_failed(tx)
        else
          result
        end

      {:ok, %BlockchainTransaction{status: "pending"} = pending_tx} ->
        if expired?(pending_tx), do: mark_failed(pending_tx), else: {:ok, pending_tx}

      other ->
        other
    end
  end

  defp check_ton_status(%BlockchainTransaction{} = tx, %Currency{contract_address: nil}, network) do
    wallet = tx.wallet_address
    expected_amount = normalize_decimal(tx.amount)
    created_at = tx.event_timestamp || to_unix_fallback(tx)
    window_end = expiration_unix(tx, created_at)
    now = System.system_time(:second)

    Logger.info(
      "Checking TON status: wallet=#{wallet}, expected_amount=#{expected_amount}, window=#{created_at}-#{window_end}"
    )

    Transactions.log_event(
      tx.id,
      "blockchain",
      "querying TON API for incoming transfers to #{wallet} (window #{created_at}-#{window_end})"
    )

    case ton_client().get_transactions(wallet, 50, created_at, window_end, network) do
      {:ok, decoded} ->
        address_book = Map.get(decoded, "address_book", %{})
        tx_list = extract_transactions_list(decoded)

        Logger.info("Extracted #{length(tx_list)} transactions from API response")

        Transactions.log_event(
          tx.id,
          "debug",
          "TON API returned #{length(tx_list)} candidate transactions"
        )

        paid_tx =
          Enum.find(tx_list, fn tx_item ->
            tx_time = extract_tx_time(tx_item)
            received = received_amount_for_wallet(tx_item, wallet, address_book)

            Logger.debug(
              "Checking tx_item: tx_time=#{tx_time}, received=#{received}, expected=#{expected_amount}, window=#{created_at}-#{window_end}"
            )

            tx_time &&
              tx_time >= created_at &&
              tx_time <= window_end &&
              Decimal.compare(received, expected_amount) in [:eq, :gt]
          end)

        cond do
          is_map(paid_tx) ->
            Logger.info("Found matching transaction: #{inspect(paid_tx)}")

            Transactions.log_event(
              tx.id,
              "info",
              "matching payment found on-chain"
            )

            mark_confirmed(tx, ton_confirm_attrs(paid_tx, address_book))

          now > window_end ->
            Logger.info("Time window expired, marking as failed")

            Transactions.log_event(
              tx.id,
              "warn",
              "confirmation window expired, no matching payment found"
            )

            mark_failed(tx)

          true ->
            Logger.info("No matching transaction found, keeping pending status")

            Transactions.log_event(
              tx.id,
              "debug",
              "no matching payment yet, still pending"
            )

            {:ok, tx}
        end

      {:error, reason} ->
        Logger.error("Error getting transactions: #{inspect(reason)}")

        Transactions.log_event(
          tx.id,
          "error",
          "TON API request failed: #{inspect(reason)}"
        )

        {:error, reason}
    end
  rescue
    e ->
      Logger.error("Error in check_ton_status: #{inspect(e)}")
      Logger.error("Stacktrace: #{inspect(Process.info(self(), :current_stacktrace))}")
      {:error, e}
  end

  defp check_ton_status(
         %BlockchainTransaction{} = tx,
         %Currency{contract_address: contract_address} = currency,
         network
       )
       when not is_nil(contract_address) and contract_address != "" do
    wallet = tx.wallet_address
    expected_amount = normalize_decimal(tx.amount)
    created_at = tx.event_timestamp || to_unix_fallback(tx)
    window_end = expiration_unix(tx, created_at)
    now = System.system_time(:second)
    jetton_master = contract_address
    decimals = currency.decimals

    case ton_client().get_jetton_transfers(
           wallet,
           jetton_master,
           50,
           created_at,
           window_end,
           network
         ) do
      {:ok, decoded} ->
        address_book = Map.get(decoded, "address_book", %{})
        list = Map.get(decoded, "jetton_transfers", []) || []

        paid_transfer =
          Enum.find(list, fn item ->
            tx_time = extract_jetton_time(item)
            received = jetton_amount(item["amount"], decimals)

            tx_time &&
              tx_time >= created_at &&
              tx_time <= window_end &&
              Decimal.compare(received, expected_amount) == :eq
          end)

        cond do
          is_map(paid_transfer) ->
            Transactions.log_event(
              tx.id,
              "info",
              "matching jetton transfer found on-chain"
            )

            mark_confirmed(tx, jetton_confirm_attrs(paid_transfer, address_book))

          now > window_end ->
            Transactions.log_event(
              tx.id,
              "warn",
              "confirmation window expired, no matching jetton transfer found"
            )

            mark_failed(tx)

          true ->
            {:ok, tx}
        end

      {:error, reason} ->
        Transactions.log_event(
          tx.id,
          "error",
          "jetton transfers API request failed: #{inspect(reason)}"
        )

        {:error, reason}
    end
  rescue
    e ->
      {:error, e}
  end

  defp mark_confirmed(%BlockchainTransaction{} = tx, attrs) when is_map(attrs) do
    Logger.info(
      "Marking transaction #{tx.id} as confirmed: tx_hash=#{attrs[:tx_hash]}, from_address=#{attrs[:from_address]}"
    )

    changeset =
      tx
      |> Ecto.Changeset.change(
        attrs
        |> Map.take([:tx_hash, :from_address])
        |> put_required_confirm_fields()
      )

    case Repo.update(changeset) do
      {:ok, updated} ->
        Logger.info("Transaction #{tx.id} successfully updated to confirmed status")

        Transactions.log_event(
          tx.id,
          "info",
          "status → confirmed (tx_hash=#{updated.tx_hash})"
        )

        TransactionEvents.broadcast_updated(updated)

        # send callback asynchronously when confirmed
        if is_binary(updated.callback_url) and updated.callback_url != "" do
          Logger.info(
            "Sending callback for confirmed transaction #{tx.id} to #{updated.callback_url}"
          )

          Task.start(fn -> send_callback(updated) end)
        end

        {:ok, updated}

      {:error, changeset} ->
        Logger.error(
          "Failed to update transaction #{tx.id} to confirmed: #{inspect(changeset.errors)}"
        )

        Transactions.log_event(
          tx.id,
          "error",
          "failed to persist confirmed status"
        )

        {:error, changeset}
    end
  end

  defp put_required_confirm_fields(attrs) when is_map(attrs) do
    Map.merge(%{status: "confirmed", confirmations: 1}, drop_nil_values(attrs))
  end

  defp mark_failed(%BlockchainTransaction{} = tx) do
    Logger.info("Marking transaction #{tx.id} as failed: time window expired, payment not found")

    changeset = Ecto.Changeset.change(tx, %{status: "failed"})

    case Repo.update(changeset) do
      {:ok, updated} ->
        Logger.info("Transaction #{tx.id} successfully updated to failed status")

        Transactions.log_event(tx.id, "error", "status → failed")

        TransactionEvents.broadcast_updated(updated)

        # send callback asynchronously when failed
        if is_binary(updated.callback_url) and updated.callback_url != "" do
          Logger.info(
            "Sending callback for failed transaction #{tx.id} to #{updated.callback_url}"
          )

          Task.start(fn -> send_callback(updated) end)
        end

        {:ok, updated}

      {:error, changeset} ->
        Logger.error(
          "Failed to update transaction #{tx.id} to failed: #{inspect(changeset.errors)}"
        )

        Transactions.log_event(tx.id, "error", "failed to persist failed status")

        {:error, changeset}
    end
  end

  defp send_callback(%BlockchainTransaction{} = tx) do
    unless BlockchainApp.URLGuard.public_url?(tx.callback_url) do
      Logger.warning("Callback to #{tx.callback_url} skipped: not a public URL")

      Transactions.log_event(tx.id, "warn", "callback skipped: URL is not public")

      :ok
    else
      do_send_callback(tx)
    end
  end

  defp do_send_callback(%BlockchainTransaction{} = tx) do
    # build payload similar to TransactionController.send_callback/1
    payload = %{
      id: tx.id,
      status: tx.status,
      amount: tx.amount,
      currency_symbol: tx.currency_symbol,
      wallet_address: tx.wallet_address,
      tx_hash: tx.tx_hash,
      event_timestamp: tx.event_timestamp
    }

    body = Jason.encode!(%{status: "ok", tx: payload})
    headers = [{"content-type", "application/json"}]

    request = Finch.build(:post, tx.callback_url, headers, body)

    Transactions.log_event(tx.id, "info", "callback dispatched to #{tx.callback_url}")

    case Finch.request(request, BlockchainApp.Finch, receive_timeout: 5_000) do
      {:ok, %Finch.Response{status: status}} when status in 200..299 ->
        Transactions.log_event(tx.id, "info", "callback delivered (HTTP #{status})")
        :ok

      {:ok, %Finch.Response{status: status, body: body}} ->
        Logger.warning(
          "Callback to #{tx.callback_url} returned status=#{status}, body=#{inspect(body)}"
        )

        Transactions.log_event(
          tx.id,
          "warn",
          "callback returned HTTP #{status}"
        )

      {:error, reason} ->
        Logger.error("Callback to #{tx.callback_url} failed: #{inspect(reason)}")

        Transactions.log_event(
          tx.id,
          "error",
          "callback request failed: #{inspect(reason)}"
        )
    end
  rescue
    e ->
      Logger.error("Failed to send callback to #{tx.callback_url}: #{inspect(e)}")

      Transactions.log_event(
        tx.id,
        "error",
        "callback crashed: #{Exception.message(e)}"
      )
  end

  defp ton_client do
    TonClient
  end

  defp expiration_unix(
         %BlockchainTransaction{expiration_time: %DateTime{} = expiration_time},
         _created_at
       ) do
    DateTime.to_unix(expiration_time, :second)
  end

  defp expiration_unix(_tx, created_at), do: created_at

  defp expired?(%BlockchainTransaction{expiration_time: %DateTime{} = expiration_time}) do
    DateTime.compare(expiration_time, DateTime.utc_now()) != :gt
  end

  defp expired?(_tx), do: false

  defp received_amount_for_wallet(tx_item, wallet, address_book) when is_map(tx_item) do
    in_val =
      case Map.get(tx_item, "in_msg") do
        %{"destination" => dest, "value" => v} ->
          if match_address?(dest, wallet, address_book), do: parse_amount(v), else: Decimal.new(0)

        _ ->
          Decimal.new(0)
      end

    # Also check for source in the new events format
    source_val =
      case get_in(tx_item, ["in_msg", "source"]) do
        source when is_binary(source) ->
          if match_address?(source, wallet, address_book) do
            parse_amount(get_in(tx_item, ["in_msg", "value"]))
          else
            Decimal.new(0)
          end

        _ ->
          Decimal.new(0)
      end

    Logger.debug(
      "received_amount_for_wallet: in_val=#{in_val}, source_val=#{source_val}, wallet=#{wallet}"
    )

    out_sum =
      (Map.get(tx_item, "out_msgs", []) || [])
      |> Enum.filter(fn m -> match_address?(m["destination"], wallet, address_book) end)
      |> Enum.map(fn m -> parse_amount(m["value"]) end)
      |> Enum.reduce(Decimal.new(0), &Decimal.add/2)

    bal_before = get_in(tx_item, ["account_state_before", "balance"]) |> parse_amount()
    bal_after = get_in(tx_item, ["account_state_after", "balance"]) |> parse_amount()
    balance_delta = Decimal.sub(bal_after, bal_before)

    credit_ph = get_in(tx_item, ["description", "credit_ph", "credit"]) |> parse_amount()

    candidates = [in_val, source_val, out_sum, balance_delta, credit_ph]

    result =
      Enum.reduce(candidates, Decimal.new(0), fn x, acc ->
        case Decimal.compare(x, acc) do
          :gt -> x
          _ -> acc
        end
      end)

    Logger.debug("Final received amount: #{result}")
    result
  end

  defp received_amount_for_wallet(_, _, _), do: Decimal.new(0)

  defp match_address?(dest, wallet, _address_book) when is_binary(dest) and is_binary(wallet) do
    # Use Address.equal? for proper address comparison
    case Address.equal?(dest, wallet) do
      true -> true
      false -> dest == wallet
    end
  end

  defp match_address?(_, _, _), do: false

  defp extract_transactions_list(%{"transactions" => list}) when is_list(list), do: list

  defp extract_transactions_list(%{"result" => %{"transactions" => list}}) when is_list(list),
    do: list

  defp extract_transactions_list(%{"events" => events}) when is_list(events) do
    # Extract transactions from events structure
    events
    |> Enum.flat_map(fn event ->
      case get_in(event, ["actions"]) do
        actions when is_list(actions) ->
          actions
          |> Enum.filter(fn action -> action["type"] == "TonTransfer" end)
          |> Enum.map(fn action ->
            base_transactions =
              get_in(action, ["base_transactions"]) ||
                get_in(event, ["base_transactions"]) || []

            %{
              "account" => get_in(event, ["account"]),
              "now" => event["timestamp"],
              "in_msg" => %{
                "destination" => get_in(action, ["TonTransfer", "recipient", "address"]),
                "value" => get_in(action, ["TonTransfer", "amount"]),
                "source" => get_in(action, ["TonTransfer", "sender", "address"])
              },
              "base_transactions" => base_transactions,
              "hash" => List.first(base_transactions)
            }
          end)

        _ ->
          []
      end
    end)
  end

  defp extract_transactions_list(list) when is_list(list), do: list
  defp extract_transactions_list(_), do: []

  defp extract_tx_time(item) when is_map(item) do
    cond do
      is_integer(item["now"]) ->
        item["now"]

      is_integer(item["timestamp"]) ->
        item["timestamp"]

      is_binary(get_in(item, ["in_msg", "created_at"])) ->
        case Integer.parse(get_in(item, ["in_msg", "created_at"])) do
          {int, _} -> int
          :error -> nil
        end

      true ->
        nil
    end
  rescue
    _ -> nil
  end

  defp extract_tx_time(_), do: nil

  defp extract_jetton_time(item) when is_map(item) do
    case item["transaction_now"] do
      int when is_integer(int) ->
        int

      bin when is_binary(bin) ->
        case Integer.parse(bin) do
          {int, _} -> int
          :error -> nil
        end

      _ ->
        nil
    end
  rescue
    _ -> nil
  end

  defp extract_jetton_time(_), do: nil

  defp ton_confirm_attrs(tx_item, address_book) when is_map(tx_item) and is_map(address_book) do
    %{}
    |> maybe_put_attr(:tx_hash, tx_item["hash"] || List.first(tx_item["base_transactions"]))
    |> maybe_put_attr(
      :from_address,
      user_friendly_address(get_in(tx_item, ["in_msg", "source"]), address_book)
    )
  end

  defp jetton_confirm_attrs(item, address_book) when is_map(item) and is_map(address_book) do
    %{}
    |> maybe_put_attr(:tx_hash, item["transaction_hash"])
    |> maybe_put_attr(:from_address, user_friendly_address(item["source"], address_book))
  end

  defp maybe_put_attr(attrs, _key, nil), do: attrs
  defp maybe_put_attr(attrs, key, ""), do: Map.delete(attrs, key)
  defp maybe_put_attr(attrs, key, value), do: Map.put(attrs, key, value)

  defp user_friendly_address(nil, _address_book), do: nil

  defp user_friendly_address(address, address_book)
       when is_binary(address) and is_map(address_book) do
    case get_in(address_book, [address, "user_friendly"]) do
      uf when is_binary(uf) and byte_size(uf) > 0 -> uf
      _ -> address
    end
  end

  defp drop_nil_values(map) when is_map(map) do
    Enum.reduce(map, %{}, fn
      {_k, nil}, acc -> acc
      {k, v}, acc -> Map.put(acc, k, v)
    end)
  end

  defp parse_amount(nil), do: Decimal.new(0)

  defp parse_amount(v) when is_integer(v), do: Decimal.div(Decimal.new(v), @nano)

  defp parse_amount(v) when is_binary(v) do
    case Integer.parse(v) do
      {int, ""} -> Decimal.div(Decimal.new(int), @nano)
      {int, _} -> Decimal.div(Decimal.new(int), @nano)
      :error -> Decimal.new(0)
    end
  end

  defp jetton_amount(nil, _decimals), do: Decimal.new(0)

  defp jetton_amount(amount, decimals) when is_integer(amount) do
    jetton_amount(Integer.to_string(amount), decimals)
  end

  defp jetton_amount(amount, decimals)
       when is_binary(amount) and is_integer(decimals) and decimals >= 0 do
    denom = Decimal.new(Integer.pow(10, decimals))
    Decimal.div(Decimal.new(amount), denom)
  rescue
    _ -> Decimal.new(0)
  end

  defp normalize_decimal(%Decimal{} = d), do: d
  defp normalize_decimal(v) when is_binary(v), do: Decimal.new(v)
  defp normalize_decimal(v) when is_integer(v), do: Decimal.new(v)
  defp normalize_decimal(_), do: Decimal.new(0)

  defp to_unix_fallback(%{created_at: %DateTime{} = dt}), do: DateTime.to_unix(dt)
  defp to_unix_fallback(_), do: System.system_time(:second)

  defp fetch_currency(symbol, network_id) do
    currency =
      if is_integer(network_id) do
        Repo.get_by(Currency, symbol: symbol, network_id: network_id) ||
          currency_by_symbol(symbol)
      else
        currency_by_symbol(symbol)
      end

    case currency do
      %Currency{} = currency -> {:ok, currency}
      nil -> {:error, {:unknown_currency, symbol}}
    end
  end

  defp currency_by_symbol(symbol) do
    case Repo.all(from(c in Currency, where: c.symbol == ^symbol)) do
      [currency] -> currency
      _ -> nil
    end
  end

  defp fetch_network(network_id) when is_integer(network_id) do
    case Repo.get(Network, network_id) do
      %Network{} = network -> {:ok, network}
      nil -> {:error, {:unknown_network, network_id}}
    end
  end

  defp fetch_network(_network_id), do: {:error, {:unknown_network, nil}}

  defp validate_currency_network(%BlockchainTransaction{network_id: nil}, _currency), do: :ok

  defp validate_currency_network(%BlockchainTransaction{network_id: network_id}, %Currency{
         network_id: currency_network_id
       })
       when network_id == currency_network_id,
       do: :ok

  defp validate_currency_network(%BlockchainTransaction{} = tx, %Currency{}),
    do: {:error, {:currency_network_mismatch, tx.currency_symbol}}

  defp normalize_network_name(network_name) when is_binary(network_name) do
    case network_name |> String.trim() |> String.downcase() do
      "ton" -> :ton
      _ -> :unsupported
    end
  end

  defp normalize_network_name(_), do: :unsupported
end

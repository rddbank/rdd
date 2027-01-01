defmodule BlockchainAppWeb.TransactionController do
  use BlockchainAppWeb, :controller
  require Logger

  import Ecto.Query, only: [from: 2]

  alias BlockchainApp.Payments
  alias BlockchainApp.Repo
  alias BlockchainApp.Transactions
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainApp.Transactions.OnchainStatusChecker
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.TransactionComments.TransactionComment
  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Wallets.Wallet
  alias BlockchainApp.Crypto.Signature
  alias BlockchainApp.Chains.Address
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Auth.TonProof
  alias BlockchainApp.Auth.WalletSession
  alias BlockchainApp.Widgets.Widget
  alias BlockchainAppWeb.TransactionEvents

  # POST /transaction/:id/callback - trigger callback send for a transaction
  def send_callback(conn, %{"id" => id}) do
    case Repo.get(BlockchainTransaction, id) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "transaction_not_found"})

      %BlockchainTransaction{} = tx ->
        if is_binary(tx.callback_url) and tx.callback_url != "" do
          Transactions.log_event(id, "info", "callback send requested")
          Task.start(fn -> send_callback(tx) end)
          json(conn, %{status: "ok", message: "callback_scheduled"})
        else
          conn
          |> put_status(400)
          |> json(%{status: "error", error: "no_callback_url"})
        end
    end
  end

  defp parse_wallet_id(id) when is_integer(id), do: id

  defp parse_wallet_id(id) when is_binary(id) do
    case Integer.parse(id) do
      {n, ""} -> n
      _ -> nil
    end
  end

  defp parse_wallet_id(_), do: nil

  # Helper function to load transaction with network name and icons
  defp load_transaction_with_network(id) do
    from(t in BlockchainTransaction,
      left_join: n in Network,
      on: t.network_id == n.id,
      left_join: c in Currency,
      on: t.currency_symbol == c.symbol and t.network_id == c.network_id,
      left_join: p in Project,
      on: t.project_id == p.id,
      where: t.id == ^id,
      select: %{
        tx: t,
        network_name: n.name,
        network_icon: n.icon,
        network_testnet: n.testnet,
        currency_icon: c.icon,
        currency_decimals: c.decimals,
        currency_contract_address: c.contract_address,
        project_name: p.project_name
      }
    )
    |> Repo.one()
  end

  # Helper function to load transactions with network names
  defp load_transactions_with_network(project_id, limit, offset) do
    from(t in BlockchainTransaction,
      left_join: n in Network,
      on: t.network_id == n.id,
      where: t.project_id == ^project_id,
      order_by: [desc: t.event_timestamp],
      limit: ^limit,
      offset: ^offset,
      select: %{
        tx: t,
        network_name: n.name
      }
    )
    |> Repo.all()
  end

  # Helper function to format transaction with network name and icons
  defp format_tx_with_network(data) do
    tx = data.tx
    network_name = Map.get(data, :network_name)
    network_icon = Map.get(data, :network_icon)
    network_testnet = Map.get(data, :network_testnet)
    currency_icon = Map.get(data, :currency_icon)

    tx_map = %{
      id: tx.id,
      status: tx.status,
      amount: tx.amount,
      currency_symbol: tx.currency_symbol,
      currency_icon: currency_icon,
      decimals: Map.get(data, :currency_decimals),
      contract_address: Map.get(data, :currency_contract_address),
      network_icon: network_icon,
      network_testnet: network_testnet,
      wallet_address: tx.wallet_address,
      from_address: tx.from_address,
      event_timestamp: tx.event_timestamp,
      expiration_time: tx.expiration_time,
      tx_hash: tx.tx_hash,
      network: network_name,
      language: tx.language,
      title: tx.title,
      merchant_url: tx.merchant_url,
      project_name: Map.get(data, :project_name)
    }

    tx_map
  end

  # POST /transactions/callbacks
  # body: { "tx_ids": ["tx1", "tx2", ...] }
  def send_callbacks(conn, %{"tx_ids" => ids}) when is_list(ids) do
    results =
      ids
      |> Enum.map(&to_string/1)
      |> Task.async_stream(fn id -> send_callback_for_id(id) end,
        max_concurrency: 10,
        timeout: 8_000
      )
      |> Enum.map(fn
        {:ok, res} -> res
        {:exit, reason} -> %{tx_id: nil, status: "error", error: inspect(reason)}
      end)

    json(conn, %{status: "ok", results: results})
  end

  def send_callbacks(conn, _params) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_payload", expected: %{tx_ids: ["id1", "id2"]}})
  end

  defp send_callback_for_id(id) do
    case Repo.get(BlockchainTransaction, id) do
      nil ->
        %{tx_id: id, status: "error", error: "transaction_not_found"}

      %BlockchainTransaction{} = tx ->
        cond do
          not (is_binary(tx.callback_url) and tx.callback_url != "") ->
            %{tx_id: id, status: "error", error: "no_callback_url"}

          not BlockchainApp.URLGuard.public_url?(tx.callback_url) ->
            Logger.warning("Callback to #{tx.callback_url} skipped: not a public URL")
            %{tx_id: id, status: "error", error: "callback_url_not_public"}

          true ->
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
            req = Finch.build(:post, tx.callback_url, headers, body)

            case Finch.request(req, BlockchainApp.Finch, receive_timeout: 5_000) do
              {:ok, %Finch.Response{status: status, body: resp_body}} ->
                %{tx_id: id, status: "ok", http_status: status, body: resp_body}

              {:error, reason} ->
                %{tx_id: id, status: "error", error: inspect(reason)}
            end
        end
    end
  end

  def create(conn, params) do
    required = ["project_uid", "amount", "currency", "success_url", "failed_url", "callback_url"]
    missing = Enum.filter(required, fn k -> Map.get(params, k) in [nil, ""] end)

    if missing != [] do
      conn
      |> put_status(400)
      |> json(%{status: "error", error: "missing_fields", missing: missing})
    else
      with {:ok, project} <- Payments.fetch_project(params["project_uid"]),
           {:ok, currency} <- Payments.fetch_currency(params["currency"], project.network_id),
           :ok <- Payments.validate_project_currency(project, currency),
           {:ok, wallet_address} <- Payments.resolve_project_wallet_address(project),
           {:ok, body} <- fetch_raw_body(conn),
           {:ok, signature} <- fetch_signature(conn),
           true <- Signature.verify?(project.secret_key, body, signature),
           {:ok, amount_decimal} <- Payments.validate_amount(params["amount"]),
           :ok <- Payments.validate_amount_against_project_limits(amount_decimal, project),
           {:ok, adjusted_amount} <-
             Payments.adjust_amount_for_unfinalized_tx(
               amount_decimal,
               project.id,
               currency.symbol
             ),
           {:ok, urls} <-
             Payments.validate_transaction_urls(params, project.merchant_url, required: true) do
        tx_params =
          Payments.prepare_tx_params(
            params,
            adjusted_amount,
            project,
            currency.symbol,
            wallet_address,
            urls
          )

        insert_transaction(conn, tx_params, nil, "signed api")
      else
        false ->
          conn
          |> put_status(403)
          |> json(%{status: "error", error: "invalid_signature"})

        {:error, _} = error ->
          render_create_error(conn, error)
      end
    end
  end

  # Create transaction without signature verification, but require wallet ownership.
  # `wallet_id` may be a wallet row id or the owner's wallet address.
  # Requires TON proof verification to authenticate the wallet owner.
  def create_no_signature(conn, params) do
    required = ["project_uid", "amount", "currency", "wallet_id", "wallet_address", "ton_proof"]
    missing = Enum.filter(required, fn k -> Map.get(params, k) in [nil, ""] end)

    if missing != [] do
      conn
      |> put_status(400)
      |> json(%{status: "error", error: "missing_fields", missing: missing})
    else
      with {:ok, project} <- Payments.fetch_project(params["project_uid"]),
           {:ok, currency} <- Payments.fetch_currency(params["currency"], project.network_id),
           :ok <- Payments.validate_project_currency(project, currency),
           {:ok, owner_wallet} <- fetch_owner_wallet(params["wallet_id"]),
           :ok <- validate_wallet_owner(owner_wallet, project),
           {:ok, target_wallet_address} <-
             validate_target_wallet_address(params["wallet_address"], project),
           {:ok, amount_decimal} <- Payments.validate_amount(params["amount"]),
           :ok <- Payments.validate_amount_against_project_limits(amount_decimal, project),
           {:ok, adjusted_amount} <-
             Payments.adjust_amount_for_unfinalized_tx(
               amount_decimal,
               project.id,
               currency.symbol
             ),
           {:ok, urls} <-
             Payments.validate_transaction_urls(params, project.merchant_url, required: false),
           {:ok, verified_address} <-
             verify_ton_proof(params["ton_proof"], owner_wallet.address, project) do
        tx_params =
          Payments.prepare_tx_params(
            params,
            adjusted_amount,
            project,
            currency.symbol,
            target_wallet_address,
            urls
          )

        insert_transaction(conn, tx_params, session_token(verified_address), "wallet session")
      else
        {:error, _} = error ->
          render_create_error(conn, error)
      end
    end
  end

  # Get comments for a transaction
  def get_comments(conn, %{"id" => transaction_id}) do
    query =
      from(c in TransactionComment,
        where: c.transaction_id == ^transaction_id and c.is_public == true,
        order_by: [desc: c.inserted_at]
      )

    comments = Repo.all(query)

    formatted_comments =
      Enum.map(comments, fn comment ->
        %{
          id: comment.id,
          comment: comment.comment,
          user_name: comment.user_name,
          inserted_at: comment.inserted_at
        }
      end)

    json(conn, %{
      status: "ok",
      comments: formatted_comments
    })
  end

  # Create donation transaction - simplified version without signature or TON proof
  # Only requires project_uid, amount, currency, and optional comment
  def create_donation(conn, params) do
    required = ["project_uid", "amount", "currency"]
    missing = Enum.filter(required, fn k -> Map.get(params, k) in [nil, ""] end)

    if missing != [] do
      conn
      |> put_status(400)
      |> json(%{status: "error", error: "missing_fields", missing: missing})
    else
      with {:ok, project} <- Payments.fetch_project(params["project_uid"]),
           {:ok, currency} <- Payments.fetch_currency(params["currency"], project.network_id),
           :ok <- Payments.validate_project_currency(project, currency),
           {:ok, wallet_address} <- Payments.resolve_project_wallet_address(project),
           {:ok, amount_decimal} <- Payments.validate_amount(params["amount"]),
           :ok <- Payments.validate_amount_against_project_limits(amount_decimal, project),
           {:ok, adjusted_amount} <-
             Payments.adjust_amount_for_unfinalized_tx(
               amount_decimal,
               project.id,
               currency.symbol
             ),
           {:ok, urls} <-
             Payments.validate_transaction_urls(params, project.merchant_url, required: false) do
        tx_params =
          Payments.prepare_tx_params(
            params,
            adjusted_amount,
            project,
            currency.symbol,
            wallet_address,
            urls
          )

        insert_donation_transaction(conn, tx_params, params["comment"])
      else
        {:error, _} = error ->
          render_create_error(conn, error)
      end
    end
  end

  def index(conn, params) do
    with project_uid when is_binary(project_uid) <- params["project_uid"],
         %Project{} = project <- Repo.get_by(Project, project_uid: project_uid) do
      limit =
        case params["limit"] do
          nil ->
            100

          v when is_binary(v) ->
            case Integer.parse(v) do
              {n, ""} when n > 0 and n <= 100 -> n
              {n, ""} when n > 100 -> 100
              _ -> 100
            end

          n when is_integer(n) and n > 0 ->
            if(n > 100, do: 100, else: n)

          _ ->
            100
        end

      offset =
        case params["offset"] do
          nil ->
            0

          v when is_binary(v) ->
            case Integer.parse(v) do
              {n, ""} when n >= 0 -> n
              _ -> 0
            end

          n when is_integer(n) and n >= 0 ->
            n

          _ ->
            0
        end

      txs_with_network =
        load_transactions_with_network(project.id, limit, offset)

      formatted_txs =
        txs_with_network
        |> Enum.map(&format_tx_with_network/1)

      json(conn, %{
        status: "ok",
        transactions: formatted_txs,
        meta: %{limit: limit, offset: offset, returned: length(formatted_txs)}
      })
    else
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "project_not_found"})

      _ ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "invalid_request"})
    end
  end

  def status(conn, %{"id" => id}) do
    case Repo.get(BlockchainTransaction, id) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "transaction_not_found"})

      tx ->
        Transactions.log_event(
          id,
          "blockchain",
          "status check requested via GET /transaction/:id/status"
        )

        case OnchainStatusChecker.check(tx) do
          {:ok, updated_tx} ->
            json(conn, %{status: "ok", tx: updated_tx})

          {:error, reason} ->
            conn
            |> put_status(500)
            |> json(%{status: "error", reason: inspect(reason)})
        end
    end
  end

  # GET /transaction/:id/log - isolated per-transaction event log
  def log(conn, %{"id" => id}) do
    case Repo.get(BlockchainTransaction, id) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "transaction_not_found"})

      tx ->
        entries =
          Transactions.list_log(tx.id)
          |> Enum.map(fn entry ->
            %{
              id: entry.id,
              timestamp: DateTime.to_unix(entry.inserted_at, :second),
              level: entry.level,
              message: entry.message
            }
          end)

        json(conn, %{status: "ok", entries: entries})
    end
  end

  # --- New endpoint for fetching full transaction information ---
  def info(conn, %{"id" => id}) do
    case load_transaction_with_network(id) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "transaction_not_found"})

      tx_data ->
        formatted_tx = format_tx_with_network(tx_data)

        json(conn, %{
          status: "ok",
          tx: formatted_tx,
          options: payment_options(tx_data.tx),
          swap: pay_swap_params(tx_data.tx, tx_data.network_name)
        })
    end
  end

  # POST /transaction/:id/select — the payer picked another currency on the
  # payment page. Creates a fresh pending transaction for the same project
  # denominated in the chosen currency; its amount is the USD equivalent of
  # the invoice computed from client-supplied rates (the same trust model
  # as POST /swap/quote). The pay page then reloads with the new tx id.
  def select(conn, %{"id" => id} = params) do
    with %BlockchainTransaction{} = tx <- Repo.get(BlockchainTransaction, id),
         :ok <- ensure_selectable_tx(tx),
         %Project{} = project <- tx.project_id && Repo.get(Project, tx.project_id),
         :ok <- ensure_selectable_currency(tx, params["currency"]),
         {:ok, amount} <- switched_amount(tx, params["currency"], params["rates"]),
         {:ok, %{transaction: new_tx}} <-
           Payments.create_routed_payment(%{
             "project_uid" => project.project_uid,
             "amount" => Decimal.to_string(amount),
             "currency" => params["currency"],
             "success_url" => tx.success_url,
             "failed_url" => tx.failed_url,
             "callback_url" => tx.callback_url,
             "title" => tx.title,
             "language" => tx.language
           }) do
      case load_transaction_with_network(new_tx.id) do
        nil ->
          conn
          |> put_status(404)
          |> json(%{status: "error", error: "transaction_not_found"})

        tx_data ->
          json(conn, %{
            status: "ok",
            tx: format_tx_with_network(tx_data),
            options: payment_options(new_tx),
            swap: pay_swap_params(tx_data.tx, tx_data.network_name),
            frontend_link: Payments.build_frontend_link(new_tx.id)
          })
      end
    else
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "transaction_not_found"})

      {:error, _} = error ->
        render_create_error(conn, error)
    end
  end

  defp ensure_selectable_tx(%BlockchainTransaction{status: "pending"} = tx) do
    expiration = tx.expiration_time

    if is_struct(expiration, DateTime) and
         DateTime.compare(expiration, DateTime.utc_now()) != :gt do
      {:error, :transaction_expired}
    else
      :ok
    end
  end

  defp ensure_selectable_tx(_tx), do: {:error, :transaction_not_pending}

  # The chosen currency must be one of the options the pay page offers:
  # an accepted routing pair on the transaction's network that the payer
  # app can actually build a transfer for.
  defp ensure_selectable_currency(tx, symbol) do
    if is_binary(symbol) and symbol != "" and
         Enum.any?(payment_options(tx), &(&1.symbol == symbol)) do
      :ok
    else
      {:error, {:currency_not_allowed, symbol}}
    end
  end

  # amount_in = invoice_usd / rate_in where invoice_usd = amount * rate_out.
  # Rates are USD prices per unit supplied by the client; the result is
  # truncated to the target currency's decimals so the payer's exact
  # transfer always matches the stored amount.
  defp switched_amount(tx, symbol, rates) when is_map(rates) do
    with %{} = option <- Enum.find(payment_options(tx), &(&1.symbol == symbol)),
         {:ok, rate_out} <- rate_value(rates[tx.currency_symbol]),
         {:ok, rate_in} <- rate_value(rates[symbol]) do
      usd_value = Decimal.mult(tx.amount, rate_out)
      raw = Decimal.div(usd_value, rate_in)
      {:ok, Decimal.round(raw, option.decimals || 0, :down)}
    else
      _ -> {:error, :missing_rates}
    end
  end

  defp switched_amount(_tx, _symbol, _rates), do: {:error, :missing_rates}

  defp rate_value(value) when is_number(value) and value > 0 do
    {:ok, Decimal.from_float(value * 1.0)}
  end

  defp rate_value(value) when is_binary(value) do
    case Decimal.parse(value) do
      {%Decimal{} = decimal, ""} ->
        if Decimal.positive?(decimal), do: {:ok, decimal}, else: :error

      _ ->
        :error
    end
  end

  defp rate_value(_value), do: :error

  # Currency choices the payer may switch to. Only currencies on the
  # transaction's own network are offered: the switched payment keeps the
  # same wallet address and stays verifiable by the on-chain checker.
  # The set comes from the project's routing `accepted` pairs; without
  # routing config only the invoiced currency is selectable.
  defp payment_options(%BlockchainTransaction{} = tx) do
    with %Project{} = project <- tx.project_id && Repo.get(Project, tx.project_id),
         %Network{} = network <- tx.network_id && Repo.get(Network, tx.network_id) do
      currencies = accepted_currencies(project)

      currencies =
        if Enum.any?(currencies, &(&1.symbol == tx.currency_symbol)) do
          currencies
        else
          case Repo.get_by(Currency,
                 symbol: tx.currency_symbol,
                 network_id: tx.network_id
               ) do
            %Currency{is_active: true} = currency -> currencies ++ [currency]
            _ -> currencies
          end
        end

      currencies
      |> Enum.filter(&(&1.network_id == tx.network_id))
      |> Enum.filter(&payable_currency?(&1, network))
      |> Enum.uniq_by(& &1.symbol)
      |> Enum.sort_by(&{&1.symbol != tx.currency_symbol, &1.symbol})
      |> Enum.map(&serialize_payment_option(&1, network, tx.currency_symbol))
    else
      _ -> []
    end
  end

  # Swap-router parameters for the pay page. When the project's routing
  # settings carry a `payRouter` entry for the transaction's network, the
  # payer app calls the router contract (e.g. PayRouter/RouteSwap on TON)
  # instead of sending to the wallet address directly; without the entry
  # the page falls back to a plain transfer. Only TON routers are served
  # for now — other networks keep the direct-send mode.
  defp pay_swap_params(%BlockchainTransaction{} = tx, network_name) do
    with %Project{} = project <- tx.project_id && Repo.get(Project, tx.project_id),
         true <- ton_network?(network_name),
         %{} = routers <- routing_map(project, "payRouter"),
         %{} = cfg <- Map.get(routers, String.downcase(to_string(network_name))),
         true <- is_binary(cfg["address"]) and cfg["address"] != "" do
      %{
        type: "ton_route_swap",
        address: cfg["address"],
        merchant: cfg["merchant"] || tx.wallet_address
      }
      |> maybe_put_swap_field(:askWallet, cfg["askWallet"])
      |> maybe_put_swap_field(:minOut, cfg["minOut"])
      |> maybe_put_swap_field(:amount, cfg["amount"])
      |> maybe_put_swap_field(:deadline, cfg["deadline"])
    else
      _ -> nil
    end
  end

  defp maybe_put_swap_field(map, _key, value) when value in [nil, ""], do: map
  defp maybe_put_swap_field(map, key, value), do: Map.put(map, key, value)

  defp ton_network?(name) when is_binary(name),
    do: Regex.match?(~r/^ton/i, name)

  defp ton_network?(_name), do: false

  defp routing_map(%Project{routing_settings: settings}, key) when is_map(settings) do
    case Map.get(settings, key) do
      map when is_map(map) -> map
      _ -> %{}
    end
  end

  defp routing_map(_, _key), do: %{}

  defp accepted_currencies(%Project{} = project) do
    accepted = routing_string_list(project.routing_settings, "accepted")

    pairs =
      if accepted == [] do
        project_currency(project)
      else
        Enum.flat_map(accepted, &resolve_pair_currency/1)
      end

    Enum.filter(pairs, & &1.is_active)
  end

  defp project_currency(%Project{currency_symbol: symbol, network_id: network_id}) do
    case is_binary(symbol) &&
           Repo.get_by(Currency, symbol: symbol, network_id: network_id) do
      %Currency{} = currency -> [currency]
      _ -> []
    end
  end

  defp resolve_pair_currency(key) when is_binary(key) do
    case String.split(key, "@") do
      [symbol, network_id] ->
        with {id, ""} <- Integer.parse(network_id),
             %Currency{} = currency <-
               Repo.get_by(Currency, symbol: symbol, network_id: id) do
          [currency]
        else
          _ -> []
        end

      _ ->
        []
    end
  end

  defp resolve_pair_currency(_key), do: []

  # routing_settings is a JSONB column, so keys always arrive as strings.
  defp routing_string_list(settings, key) when is_map(settings) do
    case Map.get(settings, key) do
      list when is_list(list) -> Enum.filter(list, &is_binary/1)
      _ -> []
    end
  end

  defp routing_string_list(_, _key), do: []

  # The pay app can only build token transfers on chains whose builders
  # understand contract mints (Solana SPL, EVM ERC-20). Everywhere else a
  # contract currency would silently degrade to a native transfer, so only
  # native coins are offered there.
  defp payable_currency?(%Currency{contract_address: contract}, %Network{} = network) do
    contract_blank?(contract) or token_network?(network.name)
  end

  defp contract_blank?(value) when value in [nil, ""], do: true
  defp contract_blank?(_value), do: false

  defp token_network?(name) when is_binary(name) do
    Regex.match?(~r/^sol/i, name) or Regex.match?(~r/^(eth|ethereum|evm)/i, name)
  end

  defp token_network?(_name), do: false

  defp serialize_payment_option(%Currency{} = currency, %Network{} = network, current_symbol) do
    %{
      key: "#{currency.symbol}@#{currency.network_id}",
      symbol: currency.symbol,
      name: currency.name,
      network_id: currency.network_id,
      network_name: network.name,
      decimals: currency.decimals,
      contract_address: currency.contract_address,
      icon: currency.icon,
      is_current: currency.symbol == current_symbol
    }
  end

  def redirect_to_status(conn, %{"id" => id}) do
    case Repo.get(BlockchainTransaction, id) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "transaction_not_found"})

      tx ->
        case OnchainStatusChecker.check(tx) do
          {:ok, %BlockchainTransaction{status: status} = updated_tx} ->
            redirect_url =
              case status do
                "confirmed" -> updated_tx.success_url
                "success" -> updated_tx.success_url
                "failed" -> updated_tx.failed_url
                "reverted" -> updated_tx.failed_url
                _ -> nil
              end

            if redirect_url do
              redirect(conn, external: redirect_url)
            else
              conn
              |> put_status(400)
              |> json(%{status: "error", error: "no_redirect_url_for_status", tx_status: status})
            end

          {:error, reason} ->
            conn
            |> put_status(500)
            |> json(%{status: "error", reason: inspect(reason)})
        end
    end
  end

  def widget_redirect(conn, params) do
    {widget_ref, strict_id?} =
      cond do
        is_binary(params["widget"]) -> {params["widget"], false}
        is_binary(params["widget_uid"]) -> {params["widget_uid"], false}
        is_binary(params["widgetUid"]) -> {params["widgetUid"], false}
        true -> {params["widgetId"] || params["widget_id"], true}
      end

    amount = Map.get(params, "amount")
    language = Map.get(params, "language")
    title = Map.get(params, "title")

    with {:ok, widget_ref} <- safe_widget_ref(widget_ref, strict_id?),
         {:ok, widget_context} <- widget_context_by_ref(widget_ref),
         {:ok, amount_decimal} <- widget_amount(amount, widget_context),
         {:ok, tx} <-
           create_widget_transaction(widget_context, amount_decimal, language, title) do
      redirect_url = Payments.build_frontend_link(tx.id)

      conn
      |> put_resp_header("location", redirect_url)
      |> send_resp(302, "")
    else
      {:error, :invalid_widget_id} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "invalid_widget_id"})

      {:error, :widget_not_found} ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "widget_not_found", widget_id: widget_ref})

      {:error, :widget_inactive} ->
        conn
        |> put_status(403)
        |> json(%{status: "error", error: "widget_inactive"})

      {:error, :missing_amount} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "missing_amount"})

      {:error, :widget_currency_mismatch} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "widget_currency_mismatch"})

      {:error, reason} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "invalid_amount", reason: reason})

      {:error, :tx_insert_failed, changeset} ->
        conn
        |> put_status(422)
        |> json(%{
          status: "error",
          error: "tx_create_failed",
          errors: translate_errors(changeset)
        })
    end
  end

  defp fetch_owner_wallet(raw_wallet_id) do
    wallet_id = parse_wallet_id(raw_wallet_id)
    wallet_param = Payments.normalize_optional_string(raw_wallet_id)

    owner_wallet =
      cond do
        is_integer(wallet_id) -> Repo.get(Wallet, wallet_id)
        is_binary(wallet_param) -> Repo.get_by(Wallet, address: wallet_param)
        true -> nil
      end

    case owner_wallet do
      %Wallet{} = wallet -> {:ok, wallet}
      nil -> {:error, :invalid_wallet_id}
    end
  end

  defp validate_wallet_owner(%Wallet{} = owner_wallet, %Project{} = project) do
    with {:ok, owner_address} <- Payments.normalize_wallet_address(owner_wallet.address, project),
         {:ok, project_address} <-
           Payments.normalize_wallet_address(project.wallet_address, project),
         {:ok, true} <- compare_wallet_addresses(owner_address, project_address, project) do
      :ok
    else
      {:ok, false} -> {:error, :wallet_not_owner}
      {:error, :empty_wallet_address} -> {:error, :missing_wallet_address}
      {:error, reason} -> {:error, {:invalid_owner_wallet_address, reason}}
    end
  end

  defp validate_target_wallet_address(address, %Project{} = project) do
    case Payments.normalize_wallet_address(address, project) do
      {:ok, normalized} -> {:ok, normalized}
      {:error, :empty_wallet_address} -> {:error, :missing_wallet_address}
      {:error, reason} -> {:error, {:invalid_wallet_address, reason}}
    end
  end

  defp fetch_raw_body(conn) do
    case conn.assigns[:raw_body] do
      body when is_binary(body) -> {:ok, body}
      _ -> {:error, :missing_raw_body}
    end
  end

  defp fetch_signature(conn) do
    case List.first(get_req_header(conn, "x-signature")) do
      value when is_binary(value) and value != "" -> {:ok, value}
      _ -> {:error, :missing_signature}
    end
  end

  defp widget_context_by_ref(widget_ref) do
    case BlockchainApp.Widgets.get_widget(widget_ref) do
      nil ->
        {:error, :widget_not_found}

      %Widget{is_active: false} ->
        {:error, :widget_inactive}

      %Widget{} = widget ->
        project =
          case widget.project_id && Repo.get(Project, widget.project_id) do
            %Project{} = project -> Repo.preload(project, :network)
            _ -> nil
          end

        if is_nil(project) do
          {:error, :widget_not_found}
        else
          with {:ok, currency_symbol} <- widget_currency_symbol(widget, project) do
            {:ok,
             %{
               project_id: project.id,
               wallet_id: project.wallet_address,
               currency_symbol: currency_symbol,
               network_id: project.network_id,
               finalization_time: project.finalization_time,
               min_amount: project.min_amount,
               max_amount: project.max_amount,
               merchant_url: project.merchant_url,
               widget_type: widget.type,
               widget_amount: widget.amount,
               widget_title: widget.title,
               success_url: widget_success_url(widget, project),
               failed_url: widget.failed_url || project.merchant_url,
               callback_url: widget.callback_url || project.merchant_url
             }}
          end
        end
    end
  end

  # Widget currency wins when set; it must belong to the project's network.
  defp widget_currency_symbol(%Widget{currency_symbol: nil}, project),
    do: {:ok, project.currency_symbol}

  defp widget_currency_symbol(%Widget{currency_symbol: ""}, project),
    do: {:ok, project.currency_symbol}

  defp widget_currency_symbol(%Widget{currency_symbol: symbol}, project) do
    case Repo.get_by(Currency, symbol: symbol, network_id: project.network_id) do
      %Currency{is_active: true, network_id: network_id}
      when network_id == project.network_id ->
        {:ok, symbol}

      _ ->
        {:error, :widget_currency_mismatch}
    end
  end

  # Paywall widgets send the payer back to the protected content after payment.
  defp widget_success_url(%Widget{type: "paywall"} = widget, project) do
    widget.content_url || widget.success_url || project.merchant_url
  end

  defp widget_success_url(widget, project) do
    widget.success_url || project.merchant_url
  end

  # Legacy widgetId/widget_id params are numeric row ids; widget/widget_uid
  # accept the public widget_uid string.
  defp safe_widget_ref(value, _strict?) when is_integer(value) and value > 0,
    do: {:ok, value}

  defp safe_widget_ref(value, true) when is_binary(value) do
    case Integer.parse(String.trim(value)) do
      {id, ""} when id > 0 -> {:ok, id}
      _ -> {:error, :invalid_widget_id}
    end
  end

  defp safe_widget_ref(value, false) when is_binary(value) do
    case String.trim(value) do
      "" -> {:error, :invalid_widget_id}
      trimmed -> {:ok, trimmed}
    end
  end

  defp safe_widget_ref(_, _), do: {:error, :invalid_widget_id}

  # Amount comes from the query param; widgets with a fixed price (pay
  # button, subscription) fall back to their configured amount.
  defp widget_amount(value, %{widget_amount: nil}) when value in [nil, ""] do
    {:error, :missing_amount}
  end

  defp widget_amount(value, %{widget_amount: fixed}) when value in [nil, ""] do
    {:ok, fixed}
  end

  defp widget_amount(value, _context) do
    Payments.safe_decimal(value)
  end

  defp create_widget_transaction(
         %{
           project_id: project_id,
           wallet_id: wallet_id,
           currency_symbol: currency_symbol,
           network_id: network_id,
           finalization_time: finalization_time,
           min_amount: min_amount,
           max_amount: max_amount,
           merchant_url: merchant_url,
           widget_title: widget_title,
           success_url: success_url,
           failed_url: failed_url,
           callback_url: callback_url
         },
         amount_decimal,
         language,
         title
       ) do
    with :ok <-
           Payments.validate_amount_against_widget_limits(amount_decimal, min_amount, max_amount),
         {:ok, adjusted_amount} <-
           Payments.adjust_amount_for_unfinalized_tx(amount_decimal, project_id, currency_symbol) do
      event_timestamp = System.system_time(:second)

      tx_params = %{
        id: Payments.generate_tx_id(),
        project_id: project_id,
        status: "pending",
        amount: adjusted_amount,
        currency_symbol: currency_symbol,
        network_id: network_id,
        confirmations: 0,
        event_timestamp: event_timestamp,
        expiration_time: DateTime.from_unix!(event_timestamp + finalization_time, :second),
        tx_hash: "pending-#{Ecto.UUID.generate()}",
        wallet_address: wallet_id,
        success_url: success_url || merchant_url,
        failed_url: failed_url || merchant_url,
        callback_url: callback_url || merchant_url,
        merchant_url: merchant_url,
        language: Payments.normalize_optional_string(language),
        title: Payments.normalize_optional_string(title) || widget_title,
        created_at: DateTime.utc_now()
      }

      %BlockchainTransaction{}
      |> BlockchainTransaction.changeset(tx_params)
      |> Repo.insert()
      |> case do
        {:ok, tx} ->
          TransactionEvents.broadcast_updated(tx)
          Transactions.log_event(tx.id, "info", "transaction created via widget")
          {:ok, tx}

        {:error, changeset} ->
          {:error, :tx_insert_failed, changeset}
      end
    else
      {:error, reason} ->
        {:error, reason}
    end
  end

  # A session token is issued only for a proof that was actually verified;
  # with verification disabled the wallet identity is unproven.
  defp session_token(nil), do: nil

  defp session_token(address) when is_binary(address) do
    if Application.get_env(:blockchain_app, :ton_proof_enabled, true) do
      WalletSession.sign(address)
    end
  end

  defp insert_transaction(conn, tx_params, auth_token, source) do
    changeset =
      %BlockchainTransaction{}
      |> BlockchainTransaction.changeset(tx_params)

    try do
      case Repo.insert(changeset) do
        {:ok, tx} ->
          TransactionEvents.broadcast_updated(tx)
          Transactions.log_event(tx.id, "info", "transaction created via #{source}")

          response = %{
            status: "ok",
            tx: tx,
            frontend_link: Payments.build_frontend_link(tx.id)
          }

          response =
            if auth_token, do: Map.put(response, :auth_token, auth_token), else: response

          conn =
            if auth_token,
              do: WalletSession.put_session_cookie(conn, auth_token),
              else: conn

          json(conn, response)

        {:error, changeset} ->
          conn
          |> put_status(422)
          |> json(%{status: "error", errors: translate_errors(changeset)})
      end
    rescue
      e in Ecto.ConstraintError ->
        conn
        |> put_status(400)
        |> json(%{
          status: "error",
          error: "constraint_error",
          message: e.message,
          constraint: extract_constraint_from_message(e.message)
        })
    end
  end

  defp insert_donation_transaction(conn, tx_params, comment) do
    changeset =
      %BlockchainTransaction{}
      |> BlockchainTransaction.changeset(tx_params)

    try do
      case Repo.insert(changeset) do
        {:ok, tx} ->
          TransactionEvents.broadcast_updated(tx)
          Transactions.log_event(tx.id, "info", "transaction created via donation")

          # Create comment if provided
          if comment && String.trim(comment) != "" do
            comment_params = %{
              transaction_id: tx.id,
              comment: String.trim(comment),
              is_public: true
            }

            %TransactionComment{}
            |> TransactionComment.changeset(comment_params)
            |> Repo.insert()
          end

          conn
          |> json(%{
            status: "ok",
            tx: tx,
            frontend_link: Payments.build_frontend_link(tx.id)
          })

        {:error, changeset} ->
          conn
          |> put_status(422)
          |> json(%{status: "error", errors: translate_errors(changeset)})
      end
    rescue
      e in Ecto.ConstraintError ->
        conn
        |> put_status(400)
        |> json(%{
          status: "error",
          error: "constraint_error",
          message: e.message,
          constraint: extract_constraint_from_message(e.message)
        })
    end
  end

  defp compare_wallet_addresses(left, right, %Project{network: %Network{} = network}) do
    Address.equal?(left, right, network)
  end

  defp verify_ton_proof(proof, wallet_address, %Project{} = project) do
    # Check if TON proof verification is disabled (for development)
    unless Application.get_env(:blockchain_app, :ton_proof_enabled, true) do
      Logger.info("TON proof verification is disabled (development mode)")
      {:ok, nil}
    else
      with {:ok, proof_map} when is_map(proof_map) <- parse_ton_proof(proof),
           {:ok, owner_raw_address} <- owner_raw_address(wallet_address, project),
           :ok <- verify_proof_signer(proof_map, owner_raw_address),
           {:ok, verified_address} <- TonProof.verify(proof_map),
           :ok <- consume_ton_proof_payload(proof_map) do
        {:ok, verified_address}
      else
        {:error, :invalid_ton_proof_format} ->
          {:error, :invalid_ton_proof}

        {:error, :proof_address_mismatch} ->
          {:error, :proof_address_mismatch}

        {:error, :payload_expired_or_used} ->
          {:error, :ton_proof_payload_used}

        {:error, reason} when is_binary(reason) ->
          Logger.warning("TON proof verification failed: #{reason}")
          {:error, :invalid_ton_proof}

        {:error, reason} when is_atom(reason) ->
          Logger.warning("TON proof verification failed: #{reason}")
          {:error, :invalid_ton_proof}

        _ ->
          {:error, :invalid_ton_proof}
      end
    end
  end

  defp owner_raw_address(wallet_address, project) do
    with {:ok, normalized_address} <- Payments.normalize_wallet_address(wallet_address, project),
         {:ok, raw_address} <-
           BlockchainApp.Ton.Address.normalize(normalized_address, format: :raw) do
      {:ok, raw_address}
    else
      {:error, _} -> {:error, :invalid_ton_proof_format}
    end
  end

  # The ton_proof signer address must match the owner wallet the transaction
  # is created for.
  defp verify_proof_signer(proof_map, owner_raw_address) do
    case extract_ton_wallet_address(proof_map) do
      {:ok, nil} ->
        :ok

      {:ok, proof_address} ->
        case BlockchainApp.Ton.Address.normalize(proof_address, format: :raw) do
          {:ok, normalized_proof_address} ->
            if normalized_proof_address == owner_raw_address do
              :ok
            else
              Logger.warning("Proof address mismatch: #{proof_address} != #{owner_raw_address}")

              {:error, :proof_address_mismatch}
            end

          {:error, _} ->
            Logger.warning("Invalid proof address format: #{proof_address}")
            {:error, :proof_address_mismatch}
        end
    end
  end

  defp consume_ton_proof_payload(proof_map) do
    payload = get_in(proof_map, ["proof", "payload"]) || get_in(proof_map, [:proof, :payload])
    BlockchainApp.Auth.consume_proof_payload(payload)
  end

  defp parse_ton_proof(proof) when is_map(proof), do: {:ok, proof}

  defp parse_ton_proof(proof) when is_binary(proof) do
    case Jason.decode(proof) do
      {:ok, proof_map} -> {:ok, proof_map}
      {:error, _} -> {:error, :invalid_ton_proof_format}
    end
  end

  defp parse_ton_proof(_), do: {:error, :invalid_ton_proof_format}

  defp extract_ton_wallet_address(%{"address" => addr})
       when is_binary(addr) and addr != "", do: {:ok, addr}

  defp extract_ton_wallet_address(%{"wallet_address" => addr})
       when is_binary(addr) and addr != "", do: {:ok, addr}

  defp extract_ton_wallet_address(%{address: addr}) when is_binary(addr) and addr != "",
    do: {:ok, addr}

  defp extract_ton_wallet_address(%{wallet_address: addr}) when is_binary(addr) and addr != "",
    do: {:ok, addr}

  defp extract_ton_wallet_address(_), do: {:ok, nil}

  defp render_create_error(conn, {:error, :project_not_found}) do
    conn
    |> put_status(404)
    |> json(%{status: "error", error: "project_not_found"})
  end

  defp render_create_error(conn, {:error, :project_network_not_found}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "project_network_not_found"})
  end

  defp render_create_error(conn, {:error, :project_inactive}) do
    conn
    |> put_status(403)
    |> json(%{status: "error", error: "project_inactive"})
  end

  defp render_create_error(conn, {:error, :missing_wallet_address}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "missing_wallet_address"})
  end

  defp render_create_error(conn, {:error, :invalid_wallet_id}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_wallet_id"})
  end

  defp render_create_error(conn, {:error, :wallet_not_owner}) do
    conn
    |> put_status(403)
    |> json(%{status: "error", error: "wallet_not_owner"})
  end

  defp render_create_error(conn, {:error, :invalid_ton_proof}) do
    conn
    |> put_status(401)
    |> json(%{status: "error", error: "invalid_ton_proof"})
  end

  defp render_create_error(conn, {:error, :proof_address_mismatch}) do
    conn
    |> put_status(401)
    |> json(%{status: "error", error: "proof_address_mismatch"})
  end

  defp render_create_error(conn, {:error, :ton_proof_payload_used}) do
    conn
    |> put_status(401)
    |> json(%{status: "error", error: "ton_proof_payload_used"})
  end

  defp render_create_error(conn, {:error, :missing_signature}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "missing_signature"})
  end

  defp render_create_error(conn, {:error, :missing_raw_body}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "missing_raw_body"})
  end

  defp render_create_error(conn, {:error, {:unknown_currency, currency}}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "unknown_currency", currency: currency})
  end

  defp render_create_error(conn, {:error, {:inactive_currency, currency}}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "inactive_currency", currency: currency})
  end

  defp render_create_error(conn, {:error, {:currency_not_allowed, currency}}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "currency_not_allowed", currency: currency})
  end

  defp render_create_error(conn, {:error, {:currency_not_accepted, currency}}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "currency_not_accepted", currency: currency})
  end

  defp render_create_error(conn, {:error, :missing_rates}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "missing_rates"})
  end

  defp render_create_error(conn, {:error, {:currency_network_mismatch, currency}}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "currency_network_mismatch", currency: currency})
  end

  defp render_create_error(conn, {:error, {:invalid_amount, reason}}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_amount", reason: reason})
  end

  defp render_create_error(conn, {:error, {:missing_url, field}}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "missing_url", field: field})
  end

  defp render_create_error(conn, {:error, {:invalid_url, field}}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_url", field: field})
  end

  defp render_create_error(conn, {:error, {:invalid_project_wallet_address, reason}}) do
    conn
    |> put_status(400)
    |> json(%{
      status: "error",
      error: "invalid_project_wallet_address",
      reason: Address.error_message(reason)
    })
  end

  defp render_create_error(conn, {:error, {:invalid_owner_wallet_address, reason}}) do
    conn
    |> put_status(400)
    |> json(%{
      status: "error",
      error: "invalid_owner_wallet_address",
      reason: Address.error_message(reason)
    })
  end

  defp render_create_error(conn, {:error, {:invalid_wallet_address, reason}}) do
    conn
    |> put_status(400)
    |> json(%{
      status: "error",
      error: "invalid_wallet_address",
      reason: Address.error_message(reason)
    })
  end

  defp render_create_error(conn, {:error, {reason, _detail}})
       when reason in [:amount_below_min, :amount_above_max] do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: Atom.to_string(reason)})
  end

  defp render_create_error(conn, {:error, reason}) when is_atom(reason) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: Atom.to_string(reason)})
  end

  defp render_create_error(conn, {:error, reason}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_request", detail: inspect(reason)})
  end

  defp translate_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Enum.reduce(opts, msg, fn {key, value}, acc ->
        String.replace(acc, "%{#{key}}", to_string(value))
      end)
    end)
  end

  defp extract_constraint_from_message(message) when is_binary(message) do
    case Regex.run(~r/constraint \"([^\"]+)\"/, message) do
      [_, name] -> name
      _ -> nil
    end
  end

  defp send_callback(%BlockchainTransaction{} = tx) do
    unless BlockchainApp.URLGuard.public_url?(tx.callback_url) do
      Logger.warning("Callback to #{tx.callback_url} skipped: not a public URL")
      :ok
    else
      do_send_callback(tx)
    end
  end

  defp do_send_callback(%BlockchainTransaction{} = tx) do
    callback_url = tx.callback_url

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

    request = Finch.build(:post, callback_url, headers, body)

    case Finch.request(request, BlockchainApp.Finch, receive_timeout: 5_000) do
      {:ok, %Finch.Response{status: status}} when status in 200..299 ->
        :ok

      {:ok, %Finch.Response{status: status, body: body}} ->
        Logger.warning(
          "Callback to #{callback_url} returned status=#{status}, body=#{inspect(body)}"
        )

      {:error, reason} ->
        Logger.error("Callback to #{callback_url} failed: #{inspect(reason)}")
    end
  rescue
    e ->
      Logger.error("Failed to send callback to #{tx.callback_url}: #{inspect(e)}")
  end
end

defmodule BlockchainApp.Payments do
  @moduledoc """
  Payment (blockchain transaction) creation pipeline shared by the public
  transaction endpoints and the admin MCP `create_payment` tool.

  Validates the project, currency, amount bounds and destination wallet,
  adjusts the amount when an identical unfinalized payment exists, then
  inserts a pending `BlockchainTransaction`.
  """

  import Ecto.Query, only: [from: 2]

  require Logger

  alias BlockchainApp.Chains.Address
  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.Repo
  alias BlockchainApp.TransactionComments.TransactionComment
  alias BlockchainApp.Transactions
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainAppWeb.TransactionEvents

  @doc """
  Creates a pending payment without merchant signature or TON proof — the
  caller is already authorized (admin permission or donation endpoint).

  Required attrs: `"project_uid"`, `"amount"`, `"currency"`.
  Optional: `"success_url"`, `"failed_url"`, `"callback_url"`, `"title"`,
  `"language"`, `"tx_hash"`, `"comment"`.

  Returns `{:ok, %{transaction: tx, frontend_link: url}}` or
  `{:error, reason}` matching the transaction controller error tuples.
  """
  def create_payment(attrs) when is_map(attrs) do
    with {:ok, project} <- fetch_project(attrs["project_uid"]),
         {:ok, currency} <- fetch_currency(attrs["currency"], project.network_id),
         :ok <- validate_project_currency(project, currency),
         {:ok, wallet_address} <- resolve_project_wallet_address(project),
         {:ok, amount_decimal} <- validate_amount(attrs["amount"]),
         :ok <- validate_amount_against_project_limits(amount_decimal, project),
         {:ok, adjusted_amount} <-
           adjust_amount_for_unfinalized_tx(amount_decimal, project.id, currency.symbol),
         {:ok, urls} <-
           validate_transaction_urls(attrs, project.merchant_url, required: false) do
      tx_params =
        prepare_tx_params(
          attrs,
          adjusted_amount,
          project,
          currency.symbol,
          wallet_address,
          urls
        )

      insert_payment(tx_params, attrs["comment"])
    end
  end

  def create_payment(_), do: {:error, :invalid_request}

  @doc """
  Creates a pending payment in a currency the project accepts through its
  routing settings (`accepted` pair keys like `"USDT@3"`), bypassing the
  single `project.currency_symbol` pin of the merchant-signed flow.
  Used by the payer-facing currency switch on the pay page.

  Same attrs and return shape as `create_payment/1`.
  """
  def create_routed_payment(attrs) when is_map(attrs) do
    with {:ok, project} <- fetch_project(attrs["project_uid"]),
         {:ok, currency} <- fetch_currency(attrs["currency"], project.network_id),
         :ok <- validate_routed_currency(project, currency),
         {:ok, wallet_address} <- resolve_project_wallet_address(project),
         {:ok, amount_decimal} <- validate_amount(attrs["amount"]),
         :ok <- validate_amount_against_project_limits(amount_decimal, project),
         {:ok, adjusted_amount} <-
           adjust_amount_for_unfinalized_tx(amount_decimal, project.id, currency.symbol),
         {:ok, urls} <-
           validate_transaction_urls(attrs, project.merchant_url, required: false) do
      tx_params =
        prepare_tx_params(
          attrs,
          adjusted_amount,
          project,
          currency.symbol,
          wallet_address,
          urls
        )

      insert_payment(tx_params, attrs["comment"])
    end
  end

  def create_routed_payment(_), do: {:error, :invalid_request}

  # A routed payment may use any active currency on the project's network
  # that the merchant listed in routing `accepted`; without routing config
  # it falls back to the project's pinned currency.
  def validate_routed_currency(%Project{} = project, %Currency{} = currency) do
    cond do
      currency.network_id != project.network_id ->
        {:error, {:currency_network_mismatch, currency.symbol}}

      not routed_currency_accepted?(project, currency) ->
        {:error, {:currency_not_accepted, currency.symbol}}

      true ->
        :ok
    end
  end

  defp routed_currency_accepted?(%Project{} = project, %Currency{} = currency) do
    accepted =
      case project.routing_settings do
        %{} = settings -> settings["accepted"]
        _ -> nil
      end

    accepted = if is_list(accepted), do: accepted, else: []

    if accepted == [] do
      currency.symbol == project.currency_symbol
    else
      "#{currency.symbol}@#{currency.network_id}" in accepted
    end
  end

  defp insert_payment(tx_params, comment) do
    changeset =
      %BlockchainTransaction{}
      |> BlockchainTransaction.changeset(tx_params)

    try do
      case Repo.insert(changeset) do
        {:ok, tx} ->
          TransactionEvents.broadcast_updated(tx)
          Transactions.log_event(tx.id, "info", "transaction created")
          maybe_insert_comment(tx.id, comment)

          {:ok, %{transaction: tx, frontend_link: build_frontend_link(tx.id)}}

        {:error, changeset} ->
          {:error, {:validation_error, changeset}}
      end
    rescue
      e in Ecto.ConstraintError -> {:error, {:constraint_error, e}}
    end
  end

  defp maybe_insert_comment(_transaction_id, comment) when comment in [nil, ""], do: :ok

  defp maybe_insert_comment(transaction_id, comment) do
    comment = String.trim(to_string(comment))

    if comment == "" do
      :ok
    else
      %TransactionComment{}
      |> TransactionComment.changeset(%{
        transaction_id: transaction_id,
        comment: comment,
        is_public: true
      })
      |> Repo.insert()
    end
  end

  # --- shared validation helpers (moved from TransactionController) ---------

  def fetch_project(project_uid_raw) do
    project_uid =
      case project_uid_raw do
        value when is_binary(value) -> String.trim(value)
        _ -> nil
      end

    cond do
      project_uid in [nil, ""] ->
        {:error, :project_not_found}

      true ->
        case find_project(project_uid) do
          %Project{} = project ->
            project = Repo.preload(project, :network)

            cond do
              is_nil(project.network) ->
                {:error, :project_network_not_found}

              project.is_active == false ->
                {:error, :project_inactive}

              true ->
                {:ok, project}
            end

          nil ->
            Logger.debug(
              "transaction create: lookup failed for project_uid=#{inspect(project_uid_raw)}"
            )

            {:error, :project_not_found}
        end
    end
  end

  defp find_project(uid) do
    case Ecto.UUID.cast(to_string(uid)) do
      {:ok, casted} ->
        Repo.get_by(Project, project_uid: casted) ||
          find_project_by_text(uid) ||
          find_project_by_id(uid)

      :error ->
        find_project_by_text(uid) || find_project_by_id(uid)
    end
  end

  defp find_project_by_text(uid) do
    case Repo.one(
           from(p in Project,
             where: fragment("CAST(? AS text) = ?", p.project_uid, ^uid),
             select: p.id,
             limit: 1
           )
         ) do
      nil -> nil
      id -> Repo.get(Project, id)
    end
  end

  defp find_project_by_id(uid) do
    case Integer.parse(uid || "") do
      {id, ""} -> Repo.get(Project, id)
      _ -> nil
    end
  end

  def fetch_currency(symbol_raw, network_id \\ nil) do
    symbol = normalize_optional_string(symbol_raw)

    currency =
      cond do
        is_nil(symbol) ->
          nil

        is_integer(network_id) ->
          Repo.get_by(Currency, symbol: symbol, network_id: network_id) ||
            currency_by_symbol(symbol)

        true ->
          case Repo.all(from(c in Currency, where: c.symbol == ^symbol)) do
            [currency] -> currency
            _ -> nil
          end
      end

    case currency do
      nil ->
        {:error, {:unknown_currency, symbol_raw}}

      %Currency{is_active: false} ->
        {:error, {:inactive_currency, symbol}}

      %Currency{} = currency ->
        {:ok, currency}
    end
  end

  # Symbol-only fallback: lets callers distinguish an unknown symbol from a
  # currency that exists on a different network.
  defp currency_by_symbol(symbol) do
    case Repo.all(from(c in Currency, where: c.symbol == ^symbol)) do
      [currency] -> currency
      _ -> nil
    end
  end

  def validate_project_currency(%Project{} = project, %Currency{} = currency) do
    cond do
      is_binary(project.currency_symbol) and project.currency_symbol != currency.symbol ->
        {:error, {:currency_not_allowed, currency.symbol}}

      project.network_id != currency.network_id ->
        {:error, {:currency_network_mismatch, currency.symbol}}

      true ->
        :ok
    end
  end

  def resolve_project_wallet_address(%Project{} = project) do
    case normalize_wallet_address(project.wallet_address, project) do
      {:ok, wallet_address} -> {:ok, wallet_address}
      {:error, :empty_wallet_address} -> {:error, :missing_wallet_address}
      {:error, reason} -> {:error, {:invalid_project_wallet_address, reason}}
    end
  end

  def normalize_wallet_address(address, %Project{network: %Network{} = network}) do
    case Address.normalize(address, network) do
      {:error, :empty_address} -> {:error, :empty_wallet_address}
      result -> result
    end
  end

  def normalize_wallet_address(_address, _project), do: {:error, :project_network_not_found}

  def validate_transaction_urls(params, merchant_url, opts) do
    required? = Keyword.get(opts, :required, false)

    with {:ok, success_url} <-
           validate_url_field(:success_url, params["success_url"] || merchant_url, required?),
         {:ok, failed_url} <-
           validate_url_field(:failed_url, params["failed_url"] || merchant_url, required?),
         {:ok, callback_url} <-
           validate_url_field(:callback_url, params["callback_url"] || merchant_url, required?) do
      {:ok,
       %{
         success_url: success_url,
         failed_url: failed_url,
         callback_url: callback_url
       }}
    end
  end

  defp validate_url_field(field, value, required?) do
    case normalize_optional_string(value) do
      nil when required? ->
        {:error, {:missing_url, field}}

      nil ->
        {:ok, nil}

      normalized ->
        case URI.new(normalized) do
          {:ok, %URI{scheme: scheme, host: host}}
          when scheme in ["http", "https"] and is_binary(host) and host != "" ->
            {:ok, normalized}

          _ ->
            {:error, {:invalid_url, field}}
        end
    end
  end

  def prepare_tx_params(
        params,
        amount_decimal,
        %Project{
          id: project_id,
          merchant_url: merchant_url,
          network_id: network_id,
          finalization_time: finalization_time
        },
        currency_symbol,
        wallet_address,
        %{success_url: success_url, failed_url: failed_url, callback_url: callback_url}
      ) do
    event_timestamp = System.system_time(:second)

    %{
      id: generate_tx_id(),
      project_id: project_id,
      status: "pending",
      amount: amount_decimal,
      currency_symbol: currency_symbol,
      network_id: network_id,
      confirmations: 0,
      event_timestamp: event_timestamp,
      expiration_time: DateTime.from_unix!(event_timestamp + finalization_time, :second),
      tx_hash: normalize_optional_string(params["tx_hash"]) || "pending-#{Ecto.UUID.generate()}",
      wallet_address: wallet_address,
      success_url: success_url,
      failed_url: failed_url,
      callback_url: callback_url,
      merchant_url: merchant_url,
      language: normalize_optional_string(params["language"]),
      title: normalize_optional_string(params["title"]),
      created_at: DateTime.utc_now()
    }
  end

  def normalize_optional_string(value) when is_binary(value) do
    case String.trim(value) do
      "" -> nil
      trimmed -> trimmed
    end
  end

  def normalize_optional_string(value) when is_integer(value), do: Integer.to_string(value)
  def normalize_optional_string(_), do: nil

  def generate_tx_id do
    timestamp = System.system_time(:second)
    random_part = Ecto.UUID.generate() |> String.replace("-", "")
    "#{timestamp}_#{random_part}"
  end

  def build_frontend_link(tx_id) do
    "#{pay_base_url()}/?id=#{tx_id}"
  end

  # Payer-facing checkout lives on the pay app under /pay. PAY_URL overrides
  # the derived "<site>/pay" base for setups where the dapp is on another
  # origin (e.g. local vite dev).
  defp pay_base_url do
    site =
      Application.get_env(:blockchain_app, :domain)
      |> Keyword.fetch!(:url)
      |> String.trim_trailing("/")

    case Application.get_env(:blockchain_app, :pay_url) do
      url when is_binary(url) and url != "" ->
        String.trim_trailing(url, "/")

      _ ->
        if String.ends_with?(site, "/pay"), do: site, else: site <> "/pay"
    end
  end

  def safe_decimal(value) when is_binary(value) do
    case Decimal.parse(value) do
      {dec, ""} -> {:ok, dec}
      {_, _} -> {:error, "invalid_decimal_format"}
      :error -> {:error, "cannot_parse_decimal"}
    end
  end

  def safe_decimal(value) when is_integer(value) or is_float(value),
    do: {:ok, Decimal.new(value)}

  def safe_decimal(_), do: {:error, "invalid_amount_type"}

  def validate_amount(value) do
    with {:ok, decimal} <- safe_decimal(value),
         :ok <- validate_positive_amount(decimal),
         :ok <- validate_decimal_precision(decimal) do
      {:ok, decimal}
    else
      {:error, reason} -> {:error, {:invalid_amount, reason}}
    end
  end

  defp validate_positive_amount(decimal) do
    case Decimal.compare(decimal, 0) do
      :gt -> :ok
      _ -> {:error, "amount_must_be_greater_than_zero"}
    end
  end

  defp validate_decimal_precision(%Decimal{coef: coef, exp: exp}) do
    scale = max(-exp, 0)
    digits_len = coef |> abs() |> Integer.digits() |> length()

    integer_digits =
      if exp >= 0 do
        digits_len + exp
      else
        max(digits_len + exp, 1)
      end

    cond do
      scale > 18 ->
        {:error, "amount_scale_exceeds_18"}

      integer_digits > 20 ->
        {:error, "amount_integer_digits_exceed_20"}

      true ->
        :ok
    end
  end

  def validate_amount_against_project_limits(amount_decimal, project) do
    validate_amount_against_widget_limits(amount_decimal, project.min_amount, project.max_amount)
  end

  def validate_amount_against_widget_limits(amount_decimal, min_amount, max_amount) do
    case {min_amount, max_amount} do
      {nil, nil} ->
        # No limits set, allow any amount
        :ok

      {min_amount, nil} when not is_nil(min_amount) ->
        # Only min limit set
        if Decimal.compare(amount_decimal, min_amount) == :lt do
          {:error, {:amount_below_min, "Amount #{amount_decimal} is below minimum #{min_amount}"}}
        else
          :ok
        end

      {nil, max_amount} when not is_nil(max_amount) ->
        # Only max limit set
        if Decimal.compare(amount_decimal, max_amount) == :gt do
          {:error, {:amount_above_max, "Amount #{amount_decimal} is above maximum #{max_amount}"}}
        else
          :ok
        end

      {min_amount, max_amount} when not is_nil(min_amount) and not is_nil(max_amount) ->
        # Both limits set
        cond do
          Decimal.compare(amount_decimal, min_amount) == :lt ->
            {:error,
             {:amount_below_min, "Amount #{amount_decimal} is below minimum #{min_amount}"}}

          Decimal.compare(amount_decimal, max_amount) == :gt ->
            {:error,
             {:amount_above_max, "Amount #{amount_decimal} is above maximum #{max_amount}"}}

          true ->
            :ok
        end
    end
  end

  # Check for unfinalized transactions with same amount and adjust if needed
  def adjust_amount_for_unfinalized_tx(amount_decimal, project_id, currency_symbol) do
    unfinalized_statuses = ["pending", "failed"]

    query =
      from(t in BlockchainTransaction,
        where: t.project_id == ^project_id,
        where: t.currency_symbol == ^currency_symbol,
        where: t.status in ^unfinalized_statuses,
        where: t.amount == ^amount_decimal,
        where: t.expiration_time > ^DateTime.utc_now(),
        select: t.amount
      )

    case Repo.all(query) do
      [] ->
        # No unfinalized transactions with same amount, return original
        {:ok, amount_decimal}

      _ ->
        # There are unfinalized transactions with same amount, add small difference
        # Get all unfinalized amounts to check for conflicts
        all_amounts_query =
          from(t in BlockchainTransaction,
            where: t.project_id == ^project_id,
            where: t.currency_symbol == ^currency_symbol,
            where: t.status in ^unfinalized_statuses,
            where: t.expiration_time > ^DateTime.utc_now(),
            select: t.amount
          )

        all_amounts = Repo.all(all_amounts_query)
        find_unique_amount(amount_decimal, all_amounts)
    end
  end

  # Find the smallest increment that makes the amount unique
  defp find_unique_amount(original_amount, existing_amounts) do
    # Start with 0.01 (1 cent) and increment until we find a unique amount
    find_unique_amount(original_amount, existing_amounts, Decimal.new("0.01"))
  end

  defp find_unique_amount(original_amount, existing_amounts, increment) do
    candidate_amount = Decimal.add(original_amount, increment)

    if Enum.any?(existing_amounts, fn amount -> Decimal.equal?(amount, candidate_amount) end) do
      # This amount also exists, try larger increment
      new_increment = Decimal.add(increment, Decimal.new("0.01"))
      find_unique_amount(original_amount, existing_amounts, new_increment)
    else
      # Found a unique amount
      Logger.info(
        "Adjusted amount from #{original_amount} to #{candidate_amount} to avoid conflict with unfinalized transaction"
      )

      {:ok, candidate_amount}
    end
  end
end

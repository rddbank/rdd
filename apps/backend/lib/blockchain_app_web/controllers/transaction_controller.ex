defmodule BlockchainAppWeb.TransactionController do
  use BlockchainAppWeb, :controller
  require Logger

  import Ecto.Query, only: [from: 2]

  alias BlockchainApp.Repo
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
      on: t.currency_symbol == c.symbol,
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
        if not (is_binary(tx.callback_url) and tx.callback_url != "") do
          %{tx_id: id, status: "error", error: "no_callback_url"}
        else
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
      with {:ok, project} <- fetch_project(params["project_uid"]),
           {:ok, currency} <- fetch_currency(params["currency"]),
           :ok <- validate_project_currency(project, currency),
           {:ok, wallet_address} <- resolve_project_wallet_address(project),
           {:ok, body} <- fetch_raw_body(conn),
           {:ok, signature} <- fetch_signature(conn),
           true <- Signature.verify?(project.secret_key, body, signature),
           {:ok, amount_decimal} <- validate_amount(params["amount"]),
           :ok <- validate_amount_against_project_limits(amount_decimal, project),
           {:ok, adjusted_amount} <-
             adjust_amount_for_unfinalized_tx(amount_decimal, project.id, currency.symbol),
           {:ok, urls} <- validate_transaction_urls(params, project.merchant_url, required: true) do
        tx_params =
          prepare_tx_params(
            params,
            adjusted_amount,
            project,
            currency.symbol,
            wallet_address,
            urls
          )

        insert_transaction(conn, tx_params)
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
      with {:ok, project} <- fetch_project(params["project_uid"]),
           {:ok, currency} <- fetch_currency(params["currency"]),
           :ok <- validate_project_currency(project, currency),
           {:ok, owner_wallet} <- fetch_owner_wallet(params["wallet_id"]),
           :ok <- validate_wallet_owner(owner_wallet, project),
           {:ok, target_wallet_address} <-
             validate_target_wallet_address(params["wallet_address"], project),
           {:ok, amount_decimal} <- validate_amount(params["amount"]),
           :ok <- validate_amount_against_project_limits(amount_decimal, project),
           {:ok, adjusted_amount} <-
             adjust_amount_for_unfinalized_tx(amount_decimal, project.id, currency.symbol),
           {:ok, urls} <- validate_transaction_urls(params, project.merchant_url, required: false),
           :ok <- verify_ton_proof(params["ton_proof"], owner_wallet.address, project) do
        tx_params =
          prepare_tx_params(
            params,
            adjusted_amount,
            project,
            currency.symbol,
            target_wallet_address,
            urls
          )

        insert_transaction(conn, tx_params)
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
      with {:ok, project} <- fetch_project(params["project_uid"]),
           {:ok, currency} <- fetch_currency(params["currency"]),
           :ok <- validate_project_currency(project, currency),
           {:ok, wallet_address} <- resolve_project_wallet_address(project),
           {:ok, amount_decimal} <- validate_amount(params["amount"]),
           :ok <- validate_amount_against_project_limits(amount_decimal, project),
           {:ok, adjusted_amount} <-
             adjust_amount_for_unfinalized_tx(amount_decimal, project.id, currency.symbol),
           {:ok, urls} <- validate_transaction_urls(params, project.merchant_url, required: false) do
        tx_params =
          prepare_tx_params(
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

  # --- New endpoint for fetching full transaction information ---
  def info(conn, %{"id" => id}) do
    case load_transaction_with_network(id) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "transaction_not_found"})

      tx_data ->
        formatted_tx = format_tx_with_network(tx_data)
        json(conn, %{status: "ok", tx: formatted_tx})
    end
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
      redirect_url = build_frontend_link(tx.id)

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

  defp fetch_project(project_uid_raw) do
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
    case Repo.get_by(Project, project_uid: uid) do
      %Project{} = project ->
        project

      nil ->
        case Ecto.UUID.cast(uid) do
          {:ok, casted} ->
            Repo.get_by(Project, project_uid: casted) ||
              find_project_by_text(uid) ||
              find_project_by_id(uid)

          :error ->
            find_project_by_text(uid) || find_project_by_id(uid)
        end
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

  defp fetch_currency(symbol_raw) do
    symbol = normalize_optional_string(symbol_raw)

    case symbol && Repo.get(Currency, symbol) do
      nil ->
        {:error, {:unknown_currency, symbol_raw}}

      %Currency{is_active: false} ->
        {:error, {:inactive_currency, symbol}}

      %Currency{} = currency ->
        {:ok, currency}
    end
  end

  defp validate_project_currency(%Project{} = project, %Currency{} = currency) do
    cond do
      is_binary(project.currency_symbol) and project.currency_symbol != currency.symbol ->
        {:error, {:currency_not_allowed, currency.symbol}}

      project.network_id != currency.network_id ->
        {:error, {:currency_network_mismatch, currency.symbol}}

      true ->
        :ok
    end
  end

  defp resolve_project_wallet_address(%Project{} = project) do
    case normalize_wallet_address(project.wallet_address, project) do
      {:ok, wallet_address} -> {:ok, wallet_address}
      {:error, :empty_wallet_address} -> {:error, :missing_wallet_address}
      {:error, reason} -> {:error, {:invalid_project_wallet_address, reason}}
    end
  end

  defp fetch_owner_wallet(raw_wallet_id) do
    wallet_id = parse_wallet_id(raw_wallet_id)
    wallet_param = normalize_optional_string(raw_wallet_id)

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
    with {:ok, owner_address} <- normalize_wallet_address(owner_wallet.address, project),
         {:ok, project_address} <- normalize_wallet_address(project.wallet_address, project),
         {:ok, true} <- compare_wallet_addresses(owner_address, project_address, project) do
      :ok
    else
      {:ok, false} -> {:error, :wallet_not_owner}
      {:error, :empty_wallet_address} -> {:error, :missing_wallet_address}
      {:error, reason} -> {:error, {:invalid_owner_wallet_address, reason}}
    end
  end

  defp validate_target_wallet_address(address, %Project{} = project) do
    case normalize_wallet_address(address, project) do
      {:ok, normalized} -> {:ok, normalized}
      {:error, :empty_wallet_address} -> {:error, :missing_wallet_address}
      {:error, reason} -> {:error, {:invalid_wallet_address, reason}}
    end
  end

  defp normalize_wallet_address(address, %Project{network: %Network{} = network}) do
    case Address.normalize(address, network) do
      {:error, :empty_address} -> {:error, :empty_wallet_address}
      result -> result
    end
  end

  defp normalize_wallet_address(_address, _project), do: {:error, :project_network_not_found}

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

  defp validate_transaction_urls(params, merchant_url, opts) do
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
    case Repo.get(Currency, symbol) do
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

  defp build_frontend_link(tx_id) do
    domain =
      Application.get_env(:blockchain_app, :domain)
      |> Keyword.fetch!(:url)
      |> String.trim_trailing("/")

    "#{domain}/?id=#{tx_id}"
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
    safe_decimal(value)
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
    with :ok <- validate_amount_against_widget_limits(amount_decimal, min_amount, max_amount),
         {:ok, adjusted_amount} <-
           adjust_amount_for_unfinalized_tx(amount_decimal, project_id, currency_symbol) do
      event_timestamp = System.system_time(:second)

      tx_params = %{
        id: generate_tx_id(),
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
        language: normalize_optional_string(language),
        title: normalize_optional_string(title) || widget_title,
        created_at: DateTime.utc_now()
      }

      %BlockchainTransaction{}
      |> BlockchainTransaction.changeset(tx_params)
      |> Repo.insert()
      |> case do
        {:ok, tx} ->
          TransactionEvents.broadcast_updated(tx)
          {:ok, tx}

        {:error, changeset} ->
          {:error, :tx_insert_failed, changeset}
      end
    else
      {:error, reason} ->
        {:error, reason}
    end
  end

  defp prepare_tx_params(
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

  defp insert_transaction(conn, tx_params) do
    changeset =
      %BlockchainTransaction{}
      |> BlockchainTransaction.changeset(tx_params)

    try do
      case Repo.insert(changeset) do
        {:ok, tx} ->
          TransactionEvents.broadcast_updated(tx)

          conn
          |> json(%{
            status: "ok",
            tx: tx,
            frontend_link: build_frontend_link(tx.id)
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

  defp insert_donation_transaction(conn, tx_params, comment) do
    changeset =
      %BlockchainTransaction{}
      |> BlockchainTransaction.changeset(tx_params)

    try do
      case Repo.insert(changeset) do
        {:ok, tx} ->
          TransactionEvents.broadcast_updated(tx)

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
            frontend_link: build_frontend_link(tx.id)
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

  defp safe_decimal(value) when is_binary(value) do
    case Decimal.parse(value) do
      {dec, ""} -> {:ok, dec}
      {_, _} -> {:error, "invalid_decimal_format"}
      :error -> {:error, "cannot_parse_decimal"}
    end
  end

  defp safe_decimal(value) when is_integer(value) or is_float(value),
    do: {:ok, Decimal.new(value)}

  defp safe_decimal(_), do: {:error, "invalid_amount_type"}

  defp validate_amount(value) do
    with {:ok, decimal} <- safe_decimal(value),
         :ok <- validate_positive_amount(decimal),
         :ok <- validate_decimal_precision(decimal) do
      {:ok, decimal}
    else
      {:error, reason} -> {:error, {:invalid_amount, reason}}
    end
  end

  defp validate_amount_against_project_limits(amount_decimal, project) do
    validate_amount_against_widget_limits(amount_decimal, project.min_amount, project.max_amount)
  end

  defp validate_amount_against_widget_limits(amount_decimal, min_amount, max_amount) do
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
  defp adjust_amount_for_unfinalized_tx(amount_decimal, project_id, currency_symbol) do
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

  defp normalize_optional_string(value) when is_binary(value) do
    case String.trim(value) do
      "" -> nil
      trimmed -> trimmed
    end
  end

  defp normalize_optional_string(value) when is_integer(value), do: Integer.to_string(value)
  defp normalize_optional_string(_), do: nil

  defp compare_wallet_addresses(left, right, %Project{network: %Network{} = network}) do
    Address.equal?(left, right, network)
  end

  defp verify_ton_proof(proof, wallet_address, %Project{} = project) do
    # Check if TON proof verification is disabled (for development)
    unless Application.get_env(:blockchain_app, :ton_proof_enabled, true) do
      Logger.info("TON proof verification is disabled (development mode)")
      :ok
    else
      with {:ok, proof_map} when is_map(proof_map) <- parse_ton_proof(proof),
           {:ok, owner_raw_address} <- owner_raw_address(wallet_address, project),
           :ok <- verify_proof_signer(proof_map, owner_raw_address),
           {:ok, _verified_address} <- TonProof.verify(proof_map),
           :ok <- consume_ton_proof_payload(proof_map) do
        :ok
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
    with {:ok, normalized_address} <- normalize_wallet_address(wallet_address, project),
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

  defp generate_tx_id do
    timestamp = System.system_time(:second)
    random_part = Ecto.UUID.generate() |> String.replace("-", "")
    "#{timestamp}_#{random_part}"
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

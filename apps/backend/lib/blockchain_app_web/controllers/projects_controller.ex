defmodule BlockchainAppWeb.ProjectsController do
  use BlockchainAppWeb, :controller

  import Ecto.Query, only: [from: 2]

  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.Permissions
  alias BlockchainApp.Auth.WalletSession
  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.Repo
  alias BlockchainApp.Ton.Address
  alias BlockchainApp.Transactions
  alias BlockchainApp.Wallets.Wallet

  @default_finalization_time 30 * 60

  # POST /projects - Create a new project
  def create(conn, params) do
    required = [
      "project_name",
      "currency_symbol",
      "network_id",
      "wallet_address",
      "min_amount",
      "max_amount"
    ]

    missing = Enum.filter(required, fn k -> Map.get(params, k) in [nil, ""] end)

    if missing != [] do
      conn
      |> put_status(400)
      |> json(%{status: "error", error: "missing_fields", missing: missing})
    else
      with {:ok, network_id} <- parse_network_id(params["network_id"]),
           {:ok, _network} <- fetch_network(network_id),
           {:ok, currency} <- fetch_active_currency(params["currency_symbol"], network_id),
           :ok <- validate_currency_network(currency, network_id),
           wallet_address when is_binary(wallet_address) <- params["wallet_address"],
           :ok <- authorize_project_wallet(conn, wallet_address),
           {:ok, secret_key} <- generate_secret_key() do
        # Start a transaction to create project and wallet together
        result =
          Repo.transaction(fn ->
            # Create or get wallet
            wallet_params = %{"address" => wallet_address}
            wallet_changeset = Wallet.changeset(%Wallet{}, wallet_params)

            case Repo.insert(wallet_changeset, on_conflict: :nothing) do
              {:ok, _wallet} ->
                :wallet_created

              {:error, changeset} ->
                Repo.rollback({:error, changeset})
            end

            # Create project
            project_params = %{
              project_name: params["project_name"],
              description: params["description"],
              currency_symbol: currency.symbol,
              wallet_address: wallet_address,
              network_id: network_id,
              merchant_url: params["merchant_url"],
              min_amount: params["min_amount"],
              max_amount: params["max_amount"],
              finalization_time:
                parse_project_finalization_time(
                  params["finalization_time"],
                  @default_finalization_time
                ),
              goal: params["goal"],
              current_amount: params["current_amount"] || 0,
              secret_key: secret_key,
              is_active: true
            }

            project_changeset = Project.changeset(%Project{}, project_params)

            case Repo.insert(project_changeset) do
              {:ok, project} ->
                # Reload from database to get server-generated values (project_uid, timestamps)
                Repo.get(Project, project.id)

              {:error, changeset} ->
                Repo.rollback({:error, changeset})
            end
          end)

        case result do
          {:ok, project} ->
            conn
            |> put_status(201)
            |> json(%{
              status: "ok",
              message: "project_created",
              project: %{
                id: project.id,
                project_uid: project.project_uid,
                project_name: project.project_name,
                description: project.description,
                currency_symbol: project.currency_symbol,
                wallet_address: project.wallet_address,
                network_id: project.network_id,
                merchant_url: project.merchant_url,
                min_amount: project.min_amount,
                max_amount: project.max_amount,
                finalization_time: project.finalization_time,
                goal: project.goal,
                current_amount: project.current_amount,
                is_active: project.is_active,
                created_at: project.created_at,
                updated_at: project.updated_at
              },
              secret_key: Base.encode16(secret_key)
            })

          {:error, {:error, changeset}} ->
            conn
            |> put_status(422)
            |> json(%{
              status: "error",
              error: "validation_error",
              errors: translate_errors(changeset)
            })

          {:error, reason} ->
            conn
            |> put_status(422)
            |> json(%{
              status: "error",
              error: "database_error",
              reason: inspect(reason)
            })
        end
      else
        reason ->
          render_create_error(conn, reason)
      end
    end
  end

  # PATCH /projects/:project_uid - Update project name, network or currency
  def update(conn, %{"project_uid" => project_uid} = params) do
    with %Project{} = project <- Repo.get_by(Project, project_uid: project_uid),
         :ok <- authorize_project_access(conn, project) do
      case build_project_update_params(project, params, [
             :project_name,
             :network_id,
             :currency_symbol,
             :min_amount,
             :max_amount,
             :goal,
             :current_amount
           ]) do
        {:ok, update_params} ->
          changeset = Project.changeset(project, update_params)

          case Repo.update(changeset) do
            {:ok, updated_project} ->
              json(conn, %{
                status: "ok",
                message: "project_updated",
                project: serialize_project(updated_project)
              })

            {:error, changeset} ->
              conn
              |> put_status(422)
              |> json(%{
                status: "error",
                error: "validation_error",
                errors: translate_errors(changeset)
              })
          end

        {:error, reason} ->
          render_project_update_error(conn, reason)
      end
    else
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "project_not_found"})

      reason ->
        render_create_error(conn, reason)
    end
  end

  # DELETE /projects/:project_uid - Delete project
  def delete(conn, %{"project_uid" => project_uid}) do
    with %Project{} = project <- Repo.get_by(Project, project_uid: project_uid),
         :ok <- authorize_project_access(conn, project) do
      case Repo.delete(project) do
        {:ok, _deleted_project} ->
          conn
          |> put_status(200)
          |> json(%{
            status: "ok",
            message: "project_deleted",
            project_uid: project_uid
          })

        {:error, changeset} ->
          conn
          |> put_status(422)
          |> json(%{
            status: "error",
            error: "deletion_failed",
            errors: translate_errors(changeset)
          })
      end
    else
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "project_not_found"})

      reason ->
        render_create_error(conn, reason)
    end
  end

  # GET /networks - List all available networks (?testnet=true|false filters by environment)
  def list_networks(conn, params) do
    query = from(n in Network, order_by: n.name)

    query =
      case testnet_param(params) do
        nil -> query
        flag -> from(n in query, where: n.testnet == ^flag)
      end

    networks = Repo.all(query)

    json(conn, %{
      status: "ok",
      networks: networks
    })
  end

  # GET /networks/:network_id/currencies - List currencies for a specific network
  def list_currencies_by_network(conn, %{"network_id" => network_id_param}) do
    with {:ok, network_id} <- safe_integer(network_id_param),
         %Network{} = network <- Repo.get(Network, network_id) do
      currencies =
        from(c in Currency,
          where: c.network_id == ^network_id and c.is_active == true,
          order_by: c.symbol
        )
        |> Repo.all()

      json(conn, %{
        status: "ok",
        network: network,
        currencies: currencies
      })
    else
      {:error, reason} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: reason})

      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "network_not_found"})
    end
  end

  # GET /projects/:project_uid/stats?from=...&to=...  OR ?period=1m
  def stats(conn, %{"project_uid" => project_uid} = params) do
    with %Project{} = project <- Repo.get_by(Project, project_uid: project_uid) do
      now = System.system_time(:second)

      {from_ts, to_ts} =
        case {Map.get(params, "from"), Map.get(params, "to"),
              Map.get(params, "period") || Map.get(params, "period", "1m")} do
          {from_s, to_s, _period} when is_binary(from_s) and is_binary(to_s) ->
            {parse_int_or_default(from_s, now - 30 * 24 * 60 * 60),
             parse_int_or_default(to_s, now)}

          {from_s, nil, _period} when is_binary(from_s) ->
            {parse_int_or_default(from_s, now - 30 * 24 * 60 * 60), now}

          {nil, to_s, _period} when is_binary(to_s) ->
            {nil, parse_int_or_default(to_s, now)}

          {_f, _t, period} ->
            parse_period(period, now)
        end

      stats = Transactions.stats_for_project(project.id, from_ts, to_ts)

      json(conn, %{
        status: "ok",
        project_uid: project.project_uid,
        period_from: from_ts,
        period_to: to_ts,
        stats: stats
      })
    else
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "project_not_found"})
    end
  end

  defp parse_int_or_default(s, default) do
    case Integer.parse(to_string(s)) do
      {n, ""} -> n
      _ -> default
    end
  end

  defp parse_period(period, now) do
    case String.downcase(to_string(period)) do
      "1h" -> {now - 60 * 60, now}
      "24h" -> {now - 24 * 60 * 60, now}
      "7d" -> {now - 7 * 24 * 60 * 60, now}
      "1m" -> {now - 30 * 24 * 60 * 60, now}
      "1y" -> {now - 365 * 24 * 60 * 60, now}
      "all" -> {nil, now}
      _ -> {now - 30 * 24 * 60 * 60, now}
    end
  end

  def by_wallet(conn, %{"address" => address} = params) when is_binary(address) do
    # The path address is kept for route compatibility; authorization scopes
    # results to the session wallet (or all wallets for admin-bit callers).
    _ = address
    testnet = testnet_param(params)
    caller = WalletSession.wallet_address(conn)

    # Callers with the admin bit see projects across all wallets; everyone
    # else is scoped to their own session wallet, never the path address.
    scope =
      if is_binary(caller) and caller != "" and admin_mask?(caller) do
        :all
      else
        caller
      end

    projects =
      from(p in Project,
        left_join: n in Network,
        on: p.network_id == n.id,
        order_by: [desc: p.created_at],
        select: %{
          project: p,
          network_name: n.name,
          network_testnet: n.testnet
        }
      )
      |> Repo.all()
      # wallet_address is stored in whatever format the owner supplied;
      # compare canonically so raw/friendly spellings of one wallet match.
      |> Enum.filter(fn %{project: p} ->
        scope == :all or
          (is_binary(scope) and Address.equal?(p.wallet_address, scope))
      end)
      |> Enum.filter(fn %{network_testnet: env} -> is_nil(testnet) or env == testnet end)

    # period param (English) - allowed values:
    # "1h", "24h", "7d", "1m", "1y", "all"
    # default is "1m" (1 month)
    period_param = Map.get(conn.params, "period", Map.get(conn.params, "period", "1m"))

    now = System.system_time(:second)

    {from_ts, to_ts} =
      case String.downcase(to_string(period_param)) do
        "1h" -> {now - 60 * 60, now}
        "1hour" -> {now - 60 * 60, now}
        "24h" -> {now - 24 * 60 * 60, now}
        "24hours" -> {now - 24 * 60 * 60, now}
        "7d" -> {now - 7 * 24 * 60 * 60, now}
        "7days" -> {now - 7 * 24 * 60 * 60, now}
        "1m" -> {now - 30 * 24 * 60 * 60, now}
        "1month" -> {now - 30 * 24 * 60 * 60, now}
        "1y" -> {now - 365 * 24 * 60 * 60, now}
        "1year" -> {now - 365 * 24 * 60 * 60, now}
        "all" -> {nil, now}
        "all_time" -> {nil, now}
        _ -> {now - 30 * 24 * 60 * 60, now}
      end

    projects_with_amount =
      Enum.map(projects, fn %{
                              project: p,
                              network_name: network_name,
                              network_testnet: network_testnet
                            } ->
        amount = Transactions.sum_confirmed_between(p.id, from_ts, to_ts)

        base =
          Map.take(p, [
            :id,
            :project_uid,
            :project_name,
            :description,
            :wallet_address,
            :currency_symbol,
            :network_id,
            :merchant_url,
            :min_amount,
            :max_amount,
            :finalization_time,
            :goal,
            :current_amount,
            :is_active,
            :created_at,
            :updated_at
          ])

        base
        |> Map.put(:network, network_name)
        |> Map.put(:network_testnet, network_testnet)
        |> Map.put(:amount, amount)
      end)

    json(conn, %{status: "ok", period: period_param, projects: projects_with_amount})
  end

  def by_wallet(conn, _params) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_address"})
  end

  # PUT/PATCH /projects/:project_uid/settings
  # Update project settings: project_name, merchant_url, network_id, currency_symbol
  def update_settings(conn, %{"project_uid" => project_uid} = params) do
    with %Project{} = project <- Repo.get_by(Project, project_uid: project_uid),
         :ok <- authorize_project_access(conn, project) do
      allowed_fields = [
        :project_name,
        :merchant_url,
        :network_id,
        :currency_symbol,
        :min_amount,
        :max_amount,
        :finalization_time,
        :goal,
        :current_amount
      ]

      case build_project_update_params(project, params, allowed_fields) do
        {:ok, update_params} ->
          changeset = Project.changeset(project, update_params)

          case Repo.update(changeset) do
            {:ok, updated_project} ->
              json(conn, %{
                status: "ok",
                project: serialize_project(updated_project)
              })

            {:error, changeset} ->
              conn
              |> put_status(422)
              |> json(%{
                status: "error",
                error: "validation_error",
                errors: translate_errors(changeset)
              })
          end

        {:error, reason} ->
          render_project_update_error(conn, reason)
      end
    else
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "project_not_found"})

      reason ->
        render_create_error(conn, reason)
    end
  end

  defp testnet_param(params) do
    case params["testnet"] do
      v when v in ["true", "1"] -> true
      v when v in ["false", "0"] -> false
      _ -> nil
    end
  end

  # True when the wallet's permission mask carries the admin bit.
  defp admin_mask?(wallet) do
    wallet
    |> Admin.permissions_for()
    |> Permissions.admin?()
  end

  defp translate_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Enum.reduce(opts, msg, fn {key, value}, acc ->
        String.replace(acc, "%{#{key}}", to_string(value))
      end)
    end)
  end

  defp serialize_project(project) do
    %{
      id: project.id,
      project_uid: project.project_uid,
      project_name: project.project_name,
      description: project.description,
      currency_symbol: project.currency_symbol,
      wallet_address: project.wallet_address,
      network_id: project.network_id,
      merchant_url: project.merchant_url,
      min_amount: project.min_amount,
      max_amount: project.max_amount,
      finalization_time: project.finalization_time,
      goal: project.goal,
      current_amount: project.current_amount,
      is_active: project.is_active,
      created_at: project.created_at,
      updated_at: project.updated_at
    }
  end

  defp build_project_update_params(project, params, allowed_fields) do
    network_requested? =
      allows_field?(allowed_fields, :network_id) and Map.has_key?(params, "network_id")

    currency_requested? =
      allows_field?(allowed_fields, :currency_symbol) and Map.has_key?(params, "currency_symbol")

    with {:ok, network_id} <- resolve_target_network_id(project, params, network_requested?),
         {:ok, currency} <-
           resolve_target_currency(
             project,
             params,
             network_id,
             network_requested?,
             currency_requested?
           ),
         :ok <-
           validate_requested_currency_network(
             network_id,
             currency,
             network_requested?,
             currency_requested?
           ) do
      update_params =
        %{}
        |> maybe_put_project_name(params, allowed_fields)
        |> maybe_put_merchant_url(params, allowed_fields)
        |> maybe_put_raw_field(params, allowed_fields, :min_amount, "min_amount")
        |> maybe_put_raw_field(params, allowed_fields, :max_amount, "max_amount")
        |> maybe_put_raw_field(params, allowed_fields, :finalization_time, "finalization_time")
        |> maybe_put_network_id(network_requested?, network_id)
        |> maybe_put_currency_symbol(currency_requested?, currency)

      if map_size(update_params) == 0 do
        {:error, :no_fields_to_update}
      else
        {:ok, update_params}
      end
    end
  end

  defp allows_field?(allowed_fields, field), do: field in allowed_fields

  defp maybe_put_project_name(update_params, params, allowed_fields) do
    if allows_field?(allowed_fields, :project_name) and
         is_binary(params["project_name"]) and
         params["project_name"] != "" do
      Map.put(update_params, :project_name, params["project_name"])
    else
      update_params
    end
  end

  defp maybe_put_merchant_url(update_params, params, allowed_fields) do
    if allows_field?(allowed_fields, :merchant_url) and Map.has_key?(params, "merchant_url") do
      Map.put(update_params, :merchant_url, params["merchant_url"])
    else
      update_params
    end
  end

  defp maybe_put_raw_field(update_params, params, allowed_fields, field, param_key) do
    if allows_field?(allowed_fields, field) and Map.has_key?(params, param_key) do
      Map.put(update_params, field, params[param_key])
    else
      update_params
    end
  end

  defp maybe_put_network_id(update_params, true, network_id),
    do: Map.put(update_params, :network_id, network_id)

  defp maybe_put_network_id(update_params, false, _network_id), do: update_params

  defp maybe_put_currency_symbol(update_params, true, %Currency{} = currency),
    do: Map.put(update_params, :currency_symbol, currency.symbol)

  defp maybe_put_currency_symbol(update_params, false, _currency), do: update_params

  defp resolve_target_network_id(%Project{} = _project, params, true) do
    with {:ok, network_id} <- parse_network_id(params["network_id"]),
         {:ok, _network} <- fetch_network(network_id) do
      {:ok, network_id}
    end
  end

  defp resolve_target_network_id(%Project{} = project, _params, false),
    do: {:ok, project.network_id}

  defp resolve_target_currency(_project, params, network_id, _network_requested?, true),
    do: fetch_active_currency(params["currency_symbol"], network_id)

  defp resolve_target_currency(%Project{} = project, _params, network_id, true, false),
    do: fetch_currency(project.currency_symbol, network_id)

  defp resolve_target_currency(_project, _params, _network_id, false, false), do: {:ok, nil}

  defp validate_requested_currency_network(_network_id, nil, false, false), do: :ok

  defp validate_requested_currency_network(
         network_id,
         %Currency{} = currency,
         _network_requested?,
         _currency_requested?
       ),
       do: validate_currency_network(currency, network_id)

  defp parse_network_id(value) do
    case safe_integer(value) do
      {:ok, network_id} -> {:ok, network_id}
      {:error, _} -> {:error, :invalid_network_id}
    end
  end

  defp fetch_network(network_id) do
    case Repo.get(Network, network_id) do
      %Network{} = network -> {:ok, network}
      nil -> {:error, :network_not_found}
    end
  end

  defp fetch_active_currency(symbol_raw, network_id) do
    symbol = normalize_optional_string(symbol_raw)

    case symbol && find_currency(symbol, network_id) do
      nil ->
        {:error, {:unknown_currency, symbol_raw}}

      %Currency{is_active: false} ->
        {:error, {:inactive_currency, symbol}}

      %Currency{} = currency ->
        {:ok, currency}
    end
  end

  defp fetch_currency(symbol_raw, network_id) do
    symbol = normalize_optional_string(symbol_raw)

    case symbol && find_currency(symbol, network_id) do
      nil -> {:error, {:unknown_currency, symbol_raw}}
      %Currency{} = currency -> {:ok, currency}
    end
  end

  # Prefer the currency pinned to the target network; fall back to a
  # symbol-only match so callers can still report currency_network_mismatch.
  defp find_currency(symbol, network_id) do
    Repo.get_by(Currency, symbol: symbol, network_id: network_id) ||
      currency_by_symbol(symbol)
  end

  defp currency_by_symbol(symbol) do
    case Repo.all(from(c in Currency, where: c.symbol == ^symbol)) do
      [currency] -> currency
      _ -> nil
    end
  end

  defp validate_currency_network(%Currency{} = currency, network_id) do
    if currency.network_id == network_id do
      :ok
    else
      {:error, {:currency_network_mismatch, currency.symbol}}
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

  # Non-admin callers may only touch projects owned by their own verified
  # wallet; admins (full mask) may manage any project.
  defp authorize_project_access(conn, %Project{wallet_address: owner}) do
    case WalletSession.wallet_address(conn) do
      nil ->
        :wallet_required

      caller ->
        if Permissions.admin?(Admin.permissions_for(caller)) or
             Address.equal?(caller, owner) do
          :ok
        else
          :wallet_not_authorized
        end
    end
  end

  # Non-admin callers may only create projects for their own verified wallet;
  # admins (full mask) may create for any wallet.
  defp authorize_project_wallet(conn, wallet_address) do
    caller = WalletSession.wallet_address(conn)

    cond do
      is_nil(caller) ->
        :wallet_required

      Permissions.admin?(Admin.permissions_for(caller)) ->
        :ok

      Address.equal?(caller, wallet_address) ->
        :ok

      true ->
        :wallet_not_authorized
    end
  end

  defp render_create_error(conn, {:error, reason}), do: render_create_error(conn, reason)

  defp render_create_error(conn, :wallet_required) do
    conn
    |> put_status(401)
    |> json(%{status: "error", error: "wallet_required"})
  end

  defp render_create_error(conn, :wallet_not_authorized) do
    conn
    |> put_status(403)
    |> json(%{status: "error", error: "wallet_not_authorized"})
  end

  defp render_create_error(conn, :invalid_network_id) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_network_id"})
  end

  defp render_create_error(conn, :network_not_found) do
    conn
    |> put_status(404)
    |> json(%{status: "error", error: "network_or_currency_not_found"})
  end

  defp render_create_error(conn, {:unknown_currency, _currency}) do
    conn
    |> put_status(404)
    |> json(%{status: "error", error: "network_or_currency_not_found"})
  end

  defp render_create_error(conn, {:inactive_currency, _currency}) do
    conn
    |> put_status(404)
    |> json(%{status: "error", error: "network_or_currency_not_found"})
  end

  defp render_create_error(conn, {:currency_network_mismatch, currency}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "currency_network_mismatch", currency: currency})
  end

  defp render_create_error(conn, other) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_request", detail: inspect(other)})
  end

  defp render_project_update_error(conn, :no_fields_to_update) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "no_fields_to_update"})
  end

  defp render_project_update_error(conn, :invalid_network_id) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_network_id"})
  end

  defp render_project_update_error(conn, :network_not_found) do
    conn
    |> put_status(404)
    |> json(%{status: "error", error: "network_not_found"})
  end

  defp render_project_update_error(conn, {:unknown_currency, currency}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "unknown_currency", currency: currency})
  end

  defp render_project_update_error(conn, {:inactive_currency, currency}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "inactive_currency", currency: currency})
  end

  defp render_project_update_error(conn, {:currency_network_mismatch, currency}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "currency_network_mismatch", currency: currency})
  end

  defp safe_integer(value) when is_integer(value), do: {:ok, value}

  defp safe_integer(value) when is_binary(value) do
    case Integer.parse(value) do
      {n, ""} when n > 0 -> {:ok, n}
      _ -> {:error, "invalid_network_id"}
    end
  end

  defp safe_integer(_), do: {:error, "invalid_network_id"}

  defp generate_secret_key do
    key = :crypto.strong_rand_bytes(32)
    {:ok, key}
  end

  defp parse_project_finalization_time(nil, default), do: default
  defp parse_project_finalization_time("", default), do: default
  defp parse_project_finalization_time(value, _default), do: value
end

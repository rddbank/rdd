defmodule BlockchainApp.Mcp do
  @moduledoc """
  MCP (Model Context Protocol) tool surface for admin AI clients.

  Tools are filtered and authorized through the same wallet bitmask permissions
  used by the admin REST API. Most tools are read-only; `create_payment`
  creates a pending payment and `create_project`/`update_project` manage
  projects — all require the matching `create`/`update` permission.
  """

  import Ecto.Query

  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.Permissions
  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Payments
  alias BlockchainApp.Products.Product
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.Repo
  alias BlockchainApp.Services.Service
  alias BlockchainApp.Ton.Address, as: TonAddress
  alias BlockchainApp.TransactionComments.TransactionComment
  alias BlockchainApp.Transactions
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainApp.Wallets.Wallet

  @protocol_version "2025-06-18"
  @server_info %{name: "red-diamond-pay-admin", version: "0.1.0"}
  @default_limit 50
  @max_limit 100

  @empty_schema %{type: "object", properties: %{}, additionalProperties: false}

  def protocol_version, do: @protocol_version
  def server_info, do: @server_info

  @doc "True when the permission mask grants at least one admin permission."
  def authorized?(mask) when is_integer(mask) do
    Enum.any?(Permissions.resources(), fn resource ->
      Enum.any?(Permissions.actions(), fn action ->
        Permissions.has_permission?(mask, resource, action)
      end)
    end)
  end

  def authorized?(_), do: false

  @doc "Tool definitions visible to the given permission mask."
  def tools(%{mask: mask}) do
    tools_catalog()
    |> Enum.filter(fn tool -> tool.permission == nil or tool_allowed?(tool, mask) end)
    |> Enum.map(&public_tool/1)
  end

  @doc """
  Executes a tool. Returns `{:ok, result}` for MCP tool results
  (including tool-level errors with `isError: true`) or `{:error, reason}` for
  protocol-level failures.
  """
  def call_tool(name, args, ctx) when is_binary(name) do
    args = if is_map(args), do: args, else: %{}

    case Enum.find(tools_catalog(), &(&1.name == name)) do
      nil ->
        {:error, :unknown_tool}

      tool ->
        if tool_allowed?(tool, ctx.mask) do
          run_tool(tool.name, args, ctx)
        else
          {:error, :forbidden}
        end
    end
  end

  def call_tool(_, _, _), do: {:error, :unknown_tool}

  defp tool_allowed?(tool, mask) do
    is_nil(tool.permission) or
      Permissions.has_permission?(mask, elem(tool.permission, 0), elem(tool.permission, 1))
  end

  defp run_tool(name, args, ctx) do
    try do
      case apply_tool(name, args, ctx) do
        {:ok, payload} -> {:ok, tool_result(payload, false)}
        {:error, payload} -> {:ok, tool_result(payload, true)}
      end
    rescue
      _ -> {:ok, tool_result(%{error: "internal_error"}, true)}
    end
  end

  defp tool_result(payload, is_error) do
    %{
      content: [%{type: "text", text: Jason.encode!(payload)}],
      structuredContent: payload,
      isError: is_error
    }
  end

  defp public_tool(tool) do
    %{
      name: tool.name,
      description: tool.description,
      inputSchema: tool.input_schema,
      annotations: %{
        readOnlyHint: Map.get(tool, :read_only, true),
        destructiveHint: Map.get(tool, :destructive, false),
        openWorldHint: false
      }
    }
  end

  # ------------------------------------------------------------------
  # Tool dispatch
  # ------------------------------------------------------------------

  defp apply_tool("get_caller_permissions", _args, ctx), do: {:ok, caller_permissions(ctx)}

  defp apply_tool("list_projects", args, ctx) do
    with {:ok, wallet_address} <- optional_string(args, "wallet_address"),
         {:ok, is_active} <- optional_bool(args, "is_active"),
         {:ok, limit} <- limit_arg(args),
         {:ok, offset} <- offset_arg(args) do
      query =
        from(p in Project,
          as: :project,
          left_join: n in Network,
          as: :network,
          on: p.network_id == n.id,
          order_by: [desc: p.created_at, desc: p.id]
        )
        |> eq_project(:wallet_address, wallet_address)
        |> eq_project(:is_active, is_active)
        |> maybe_network_env(env_flag(ctx))

      rows =
        from([project: p, network: n] in query,
          limit: ^limit,
          offset: ^offset,
          select: %{
            project: p,
            network_name: n.name,
            network_testnet: n.testnet,
            network_icon: n.icon
          }
        )
        |> Repo.all()

      {:ok,
       %{
         projects: Enum.map(rows, &serialize_project(&1.project, &1)),
         meta: %{limit: limit, offset: offset, returned: length(rows)}
       }}
    else
      {:error, payload} -> {:error, payload}
    end
  end

  defp apply_tool("get_project", args, ctx) do
    with {:ok, identifier} <- required_identifier(args, ["project_uid", "project_id"]),
         {:ok, project} <- find_project(identifier),
         :ok <- ensure_project_env(project, ctx) do
      project = Repo.preload(project, :network)
      {:ok, %{project: serialize_project(project, %{network: project.network})}}
    else
      {:error, :missing_identifier} ->
        {:error, invalid_args("Provide project_uid or project_id")}

      {:error, payload} ->
        {:error, payload}
    end
  end

  defp apply_tool("project_stats", args, ctx) do
    with {:ok, identifier} <- required_identifier(args, ["project_uid", "project_id"]),
         {:ok, project} <- find_project(identifier),
         :ok <- ensure_project_env(project, ctx),
         {:ok, from_ts} <- optional_timestamp(args, "from"),
         {:ok, to_ts} <- optional_timestamp(args, "to"),
         {:ok, period} <- optional_string(args, "period") do
      now = System.system_time(:second)

      {from_ts, to_ts} =
        cond do
          from_ts != nil and to_ts != nil -> {from_ts, to_ts}
          from_ts != nil -> {from_ts, now}
          to_ts != nil -> {nil, to_ts}
          true -> parse_period(period, now)
        end

      {:ok,
       %{
         project_uid: project.project_uid,
         project_id: project.id,
         period_from: from_ts,
         period_to: to_ts,
         stats: Transactions.stats_for_project(project.id, from_ts, to_ts)
       }}
    else
      {:error, :missing_identifier} ->
        {:error, invalid_args("Provide project_uid or project_id")}

      {:error, payload} ->
        {:error, payload}
    end
  end

  defp apply_tool("list_transactions", args, ctx) do
    with {:ok, filters} <- transaction_filters(args),
         {:ok, limit} <- limit_arg(args),
         {:ok, offset} <- offset_arg(args) do
      filters = Map.merge(filters, %{limit: limit, offset: offset, testnet: env_flag(ctx)})
      rows = query_transactions(filters)

      {:ok,
       %{
         transactions: Enum.map(rows, &serialize_transaction(&1.tx, &1)),
         meta: %{limit: limit, offset: offset, returned: length(rows)}
       }}
    else
      {:error, payload} -> {:error, payload}
    end
  end

  defp apply_tool("get_transaction", args, ctx) do
    with {:ok, id} <- required_string(args, "id"),
         %{} = row <- find_transaction_row(id, env_flag(ctx)) do
      {:ok, %{transaction: serialize_transaction(row.tx, row)}}
    else
      {:error, payload} -> {:error, payload}
      nil -> {:error, %{error: "transaction_not_found"}}
    end
  end

  defp apply_tool("transaction_comments", args, ctx) do
    with {:ok, transaction_id} <- required_string(args, "transaction_id"),
         %BlockchainTransaction{} = tx <- Repo.get(BlockchainTransaction, transaction_id),
         :ok <- ensure_tx_env(tx, ctx),
         {:ok, limit} <- limit_arg(args),
         {:ok, public_only} <- optional_bool(args, "public_only") do
      query =
        from(c in TransactionComment,
          where: c.transaction_id == ^transaction_id,
          order_by: [desc: c.inserted_at],
          limit: ^limit
        )

      query =
        if public_only == true do
          where(query, [c], c.is_public == true)
        else
          query
        end

      comments = Repo.all(query)

      {:ok,
       %{
         transaction_id: transaction_id,
         comments:
           Enum.map(comments, fn comment ->
             %{
               id: comment.id,
               transaction_id: comment.transaction_id,
               comment: comment.comment,
               user_name: comment.user_name,
               is_public: comment.is_public,
               inserted_at: comment.inserted_at,
               updated_at: comment.updated_at
             }
           end),
         meta: %{limit: limit, returned: length(comments)}
       }}
    else
      {:error, payload} -> {:error, payload}
      nil -> {:error, %{error: "transaction_not_found"}}
    end
  end

  defp apply_tool("list_services", args, ctx) do
    with {:ok, project_id} <- resolve_project_id(args),
         {:ok, wallet_address} <- optional_string(args, "wallet_address"),
         {:ok, is_active} <- optional_bool(args, "is_active"),
         {:ok, service_id} <- optional_filter_id(args, "service_id"),
         {:ok, service_uid} <- optional_string(args, "service_uid"),
         {:ok, limit} <- limit_arg(args),
         {:ok, offset} <- offset_arg(args) do
      rows =
        query_services(%{
          project_id: project_id,
          wallet_address: wallet_address,
          is_active: is_active,
          service_id: service_id,
          service_uid: service_uid,
          limit: limit,
          offset: offset,
          testnet: env_flag(ctx)
        })

      {:ok,
       %{
         services: Enum.map(rows, &serialize_service(&1.service, &1)),
         meta: %{limit: limit, offset: offset, returned: length(rows)}
       }}
    else
      {:error, payload} -> {:error, payload}
    end
  end

  defp apply_tool("get_service", args, ctx) do
    with {:ok, identifier} <- required_identifier(args, ["service_uid", "service_id", "id"]),
         %{} = row <- find_service_row(identifier, env_flag(ctx)) do
      {:ok, %{service: serialize_service(row.service, row)}}
    else
      {:error, :missing_identifier} ->
        {:error, invalid_args("Provide service_uid, service_id or id")}

      {:error, payload} ->
        {:error, payload}

      nil ->
        {:error, %{error: "service_not_found"}}
    end
  end

  defp apply_tool("service_transactions", args, ctx) do
    with {:ok, identifier} <- required_identifier(args, ["service_uid", "service_id", "id"]),
         {:ok, service} <- find_service(identifier, env_flag(ctx)),
         {:ok, limit} <- limit_arg(args),
         {:ok, offset} <- offset_arg(args) do
      rows =
        query_transactions(%{
          service_id: service.id,
          limit: limit,
          offset: offset,
          testnet: env_flag(ctx)
        })

      {:ok,
       %{
         service: serialize_service(service),
         transactions: Enum.map(rows, &serialize_transaction(&1.tx, &1)),
         meta: %{limit: limit, offset: offset, returned: length(rows)}
       }}
    else
      {:error, :missing_identifier} ->
        {:error, invalid_args("Provide service_uid, service_id or id")}

      {:error, payload} ->
        {:error, payload}
    end
  end

  defp apply_tool("list_products", args, ctx) do
    with {:ok, project_id} <- resolve_project_id(args),
         {:ok, wallet_address} <- optional_string(args, "wallet_address"),
         {:ok, is_active} <- optional_bool(args, "is_active"),
         {:ok, product_id} <- optional_filter_id(args, "product_id"),
         {:ok, product_uid} <- optional_string(args, "product_uid"),
         {:ok, limit} <- limit_arg(args),
         {:ok, offset} <- offset_arg(args) do
      rows =
        query_products(%{
          project_id: project_id,
          wallet_address: wallet_address,
          is_active: is_active,
          product_id: product_id,
          product_uid: product_uid,
          limit: limit,
          offset: offset,
          testnet: env_flag(ctx)
        })

      {:ok,
       %{
         products: Enum.map(rows, &serialize_product(&1.product, &1)),
         meta: %{limit: limit, offset: offset, returned: length(rows)}
       }}
    else
      {:error, payload} -> {:error, payload}
    end
  end

  defp apply_tool("get_product", args, ctx) do
    with {:ok, identifier} <- required_identifier(args, ["product_uid", "product_id", "id"]),
         %{} = row <- find_product_row(identifier, env_flag(ctx)) do
      {:ok, %{product: serialize_product(row.product, row)}}
    else
      {:error, :missing_identifier} ->
        {:error, invalid_args("Provide product_uid, product_id or id")}

      {:error, payload} ->
        {:error, payload}

      nil ->
        {:error, %{error: "product_not_found"}}
    end
  end

  defp apply_tool("product_transactions", args, ctx) do
    with {:ok, identifier} <- required_identifier(args, ["product_uid", "product_id", "id"]),
         {:ok, product} <- find_product(identifier, env_flag(ctx)),
         {:ok, limit} <- limit_arg(args),
         {:ok, offset} <- offset_arg(args) do
      rows =
        query_transactions(%{
          product_id: product.id,
          limit: limit,
          offset: offset,
          testnet: env_flag(ctx)
        })

      {:ok,
       %{
         product: serialize_product(product),
         transactions: Enum.map(rows, &serialize_transaction(&1.tx, &1)),
         meta: %{limit: limit, offset: offset, returned: length(rows)}
       }}
    else
      {:error, :missing_identifier} ->
        {:error, invalid_args("Provide product_uid, product_id or id")}

      {:error, payload} ->
        {:error, payload}
    end
  end

  defp apply_tool("list_networks", _args, ctx) do
    query = from(n in Network, order_by: n.name)

    query =
      case env_flag(ctx) do
        nil -> query
        flag -> where(query, [n], n.testnet == ^flag)
      end

    networks =
      query
      |> Repo.all()
      |> Enum.map(fn network ->
        %{id: network.id, name: network.name, testnet: network.testnet, icon: network.icon}
      end)

    {:ok, %{networks: networks}}
  end

  defp apply_tool("list_currencies", args, ctx) do
    with {:ok, network_id} <- optional_filter_id(args, "network_id") do
      query = from(c in Currency, order_by: [c.network_id, c.symbol])

      query =
        if is_integer(network_id) do
          where(query, [c], c.network_id == ^network_id)
        else
          query
        end

      query =
        case env_flag(ctx) do
          nil ->
            query

          flag ->
            query
            |> join(:inner, [c], n in Network, on: c.network_id == n.id)
            |> where([c, n], n.testnet == ^flag)
        end

      currencies = Repo.all(query)

      {:ok,
       %{
         currencies:
           Enum.map(currencies, fn currency ->
             %{
               symbol: currency.symbol,
               name: currency.name,
               decimals: currency.decimals,
               contract_address: currency.contract_address,
               network_id: currency.network_id,
               is_active: currency.is_active,
               icon: currency.icon
             }
           end)
       }}
    else
      {:error, payload} -> {:error, payload}
    end
  end

  defp apply_tool("list_admin_users", args, _ctx) do
    with {:ok, is_active} <- optional_bool(args, "is_active"),
         {:ok, limit} <- limit_arg(args),
         {:ok, offset} <- offset_arg(args) do
      users =
        Admin.list_users()
        |> Enum.filter(fn user -> is_active == nil or user.is_active == is_active end)
        |> Enum.drop(offset)
        |> Enum.take(limit)
        |> Enum.map(&serialize_admin_user/1)

      {:ok, %{users: users, meta: %{limit: limit, offset: offset, returned: length(users)}}}
    else
      {:error, payload} -> {:error, payload}
    end
  end

  # ------------------------------------------------------------------
  # Project management
  # ------------------------------------------------------------------

  @project_update_fields ~w(project_name description merchant_url min_amount
                            max_amount goal current_amount finalization_time
                            is_active routing_settings)

  defp apply_tool("create_project", args, ctx) do
    required = [
      "project_name",
      "currency_symbol",
      "network_id",
      "wallet_address",
      "min_amount",
      "max_amount"
    ]

    missing = Enum.filter(required, &(arg(args, &1) in [nil, ""]))

    if missing != [] do
      {:error, %{error: "missing_fields", missing: missing}}
    else
      with {:ok, network_id} <- optional_filter_id(args, "network_id"),
           %Network{} = network <- Repo.get(Network, network_id),
           :ok <- ensure_network_env(network, ctx),
           {:ok, currency} <- active_currency(arg(args, "currency_symbol"), network_id),
           :ok <- validate_currency_network(currency, network_id),
           {:ok, wallet_address} <- required_string(args, "wallet_address"),
           {:ok, finalization_time} <- optional_int(args, "finalization_time"),
           {:ok, is_active} <- optional_bool(args, "is_active"),
           :ok <- authorize_project_wallet(ctx, wallet_address),
           {:ok, secret_key} <- {:ok, :crypto.strong_rand_bytes(32)} do
        result =
          Repo.transaction(fn ->
            case Repo.insert(
                   Wallet.changeset(%Wallet{}, %{"address" => wallet_address}),
                   on_conflict: :nothing
                 ) do
              {:ok, _wallet} ->
                :ok

              {:error, changeset} ->
                Repo.rollback({:error, changeset})
            end

            project_params = %{
              project_name: arg(args, "project_name"),
              description: arg(args, "description"),
              currency_symbol: currency.symbol,
              wallet_address: wallet_address,
              network_id: network_id,
              merchant_url: arg(args, "merchant_url"),
              min_amount: amount_value(arg(args, "min_amount")),
              max_amount: amount_value(arg(args, "max_amount")),
              finalization_time: finalization_time || 1800,
              goal: amount_value(arg(args, "goal")),
              current_amount: amount_value(arg(args, "current_amount") || 0),
              secret_key: secret_key,
              is_active: is_active != false,
              routing_settings: arg(args, "routing_settings")
            }

            case Repo.insert(Project.changeset(%Project{}, project_params)) do
              {:ok, project} -> Repo.get(Project, project.id)
              {:error, changeset} -> Repo.rollback({:error, changeset})
            end
          end)

        case result do
          {:ok, project} ->
            project = Repo.preload(project, :network)

            {:ok,
             %{
               project: serialize_project(project, %{network: project.network}),
               secret_key: Base.encode16(secret_key)
             }}

          {:error, {:error, changeset}} ->
            {:error, %{error: "validation_error", errors: translate_errors(changeset)}}

          {:error, reason} ->
            {:error, %{error: "project_create_failed", detail: inspect(reason)}}
        end
      else
        {:error, payload} ->
          {:error, payload}

        nil ->
          {:error, %{error: "network_or_currency_not_found"}}

        other ->
          {:error, invalid_args("Invalid arguments: #{inspect(other)}")}
      end
    end
  end

  defp apply_tool("update_project", args, ctx) do
    with {:ok, identifier} <- required_identifier(args, ["project_uid", "project_id"]),
         {:ok, project} <- find_project(identifier),
         :ok <- ensure_project_env(project, ctx),
         :ok <- authorize_project(ctx, project),
         {:ok, update_params} <- project_update_params(project, args, ctx) do
      project = Repo.preload(project, :network)

      case Repo.update(Project.changeset(project, update_params)) do
        {:ok, updated} ->
          updated = Repo.preload(updated, :network)
          {:ok, %{project: serialize_project(updated, %{network: updated.network})}}

        {:error, changeset} ->
          {:error, %{error: "validation_error", errors: translate_errors(changeset)}}
      end
    else
      {:error, :missing_identifier} ->
        {:error, invalid_args("Provide project_uid or project_id")}

      {:error, payload} ->
        {:error, payload}
    end
  end

  # ------------------------------------------------------------------
  # Payment creation
  # ------------------------------------------------------------------

  defp apply_tool("create_payment", args, ctx) do
    required = ["project_uid", "amount", "currency"]
    missing = Enum.filter(required, &(args[&1] in [nil, ""]))

    cond do
      missing != [] ->
        {:error, %{error: "missing_fields", missing: missing}}

      true ->
        with :ok <- ensure_payment_env(args, ctx) do
          case Payments.create_payment(args) do
            {:ok, %{transaction: tx, frontend_link: frontend_link}} ->
              {:ok,
               %{
                 transaction: serialize_transaction(tx, %{}),
                 frontend_link: frontend_link
               }}

            {:error, reason} ->
              {:error, %{error: "payment_create_failed", detail: inspect(reason)}}
          end
        else
          {:error, payload} -> {:error, payload}
        end
    end
  end

  # ------------------------------------------------------------------
  # Transactions query
  # ------------------------------------------------------------------

  defp transaction_filters(args) do
    with {:ok, project_id} <- resolve_project_id(args),
         {:ok, service_id} <- resolve_service_id(args),
         {:ok, product_id} <- resolve_product_id(args),
         {:ok, status} <- optional_string(args, "status"),
         {:ok, currency_symbol} <- optional_string(args, "currency_symbol"),
         {:ok, network_id} <- optional_filter_id(args, "network_id"),
         {:ok, wallet_address} <- optional_string(args, "wallet_address"),
         {:ok, q} <- optional_string(args, "q"),
         {:ok, from_ts} <- optional_timestamp(args, "from"),
         {:ok, to_ts} <- optional_timestamp(args, "to"),
         {:ok, id} <- optional_string(args, "id") do
      if status != nil and status not in BlockchainTransaction.statuses() do
        {:error, invalid_args("Invalid status")}
      else
        {:ok,
         %{
           project_id: project_id,
           service_id: service_id,
           product_id: product_id,
           status: status,
           currency_symbol: currency_symbol,
           network_id: network_id,
           wallet_address: wallet_address,
           q: q,
           from_ts: from_ts,
           to_ts: to_ts,
           id: id
         }}
      end
    end
  end

  defp query_transactions(filters) do
    limit = Map.get(filters, :limit, @default_limit)
    offset = Map.get(filters, :offset, 0)

    filtered =
      transaction_base_query()
      |> eq_tx(:project_id, Map.get(filters, :project_id))
      |> eq_tx(:service_id, Map.get(filters, :service_id))
      |> eq_tx(:product_id, Map.get(filters, :product_id))
      |> eq_tx(:status, Map.get(filters, :status))
      |> eq_tx(:currency_symbol, Map.get(filters, :currency_symbol))
      |> eq_tx(:network_id, Map.get(filters, :network_id))
      |> eq_tx(:wallet_address, Map.get(filters, :wallet_address))
      |> eq_tx(:id, Map.get(filters, :id))
      |> maybe_where(Map.get(filters, :from_ts), fn q, ts ->
        where(q, [tx: t], t.event_timestamp >= ^ts)
      end)
      |> maybe_where(Map.get(filters, :to_ts), fn q, ts ->
        where(q, [tx: t], t.event_timestamp <= ^ts)
      end)
      |> maybe_where(Map.get(filters, :q), fn q, term ->
        pattern = "%#{String.replace(term, ["%", "_"], "")}%"

        where(
          q,
          [tx: t],
          ilike(t.id, ^pattern) or
            ilike(t.tx_hash, ^pattern) or
            ilike(t.title, ^pattern) or
            ilike(t.wallet_address, ^pattern) or
            ilike(t.from_address, ^pattern)
        )
      end)
      |> maybe_network_env(Map.get(filters, :testnet))

    from([tx: t, network: n, project: p, service: s, product: pr, currency: c] in filtered,
      order_by: [desc: t.event_timestamp, desc: t.id],
      limit: ^limit,
      offset: ^offset,
      select: %{
        tx: t,
        network_name: n.name,
        network_testnet: n.testnet,
        network_icon: n.icon,
        project_name: p.project_name,
        service_title: s.title,
        product_title: pr.title,
        currency_name: c.name,
        currency_decimals: c.decimals,
        currency_contract_address: c.contract_address,
        currency_icon: c.icon
      }
    )
    |> Repo.all()
  end

  defp transaction_base_query do
    from(t in BlockchainTransaction,
      as: :tx,
      left_join: n in Network,
      as: :network,
      on: t.network_id == n.id,
      left_join: p in Project,
      as: :project,
      on: t.project_id == p.id,
      left_join: s in Service,
      as: :service,
      on: t.service_id == s.id,
      left_join: pr in Product,
      as: :product,
      on: t.product_id == pr.id,
      left_join: c in Currency,
      as: :currency,
      on: t.currency_symbol == c.symbol and t.network_id == c.network_id
    )
  end

  defp find_transaction_row(id, testnet) do
    query_transactions(%{id: id, limit: 1, offset: 0, testnet: testnet}) |> List.first()
  end

  # ------------------------------------------------------------------
  # Services / products queries
  # ------------------------------------------------------------------

  defp query_services(filters) do
    limit = Map.get(filters, :limit, @default_limit)
    offset = Map.get(filters, :offset, 0)

    filtered =
      service_base_query()
      |> eq_service(:project_id, Map.get(filters, :project_id))
      |> eq_service(:wallet_address, Map.get(filters, :wallet_address))
      |> eq_service(:is_active, Map.get(filters, :is_active))
      |> eq_service(:id, Map.get(filters, :service_id))
      |> eq_service(:service_uid, Map.get(filters, :service_uid))
      |> maybe_network_env(Map.get(filters, :testnet))

    from([service: s, project: p, network: n, currency: c] in filtered,
      order_by: [desc: s.created_at, desc: s.id],
      limit: ^limit,
      offset: ^offset,
      select: %{
        service: s,
        project_name: p.project_name,
        network_name: n.name,
        network_testnet: n.testnet,
        currency_name: c.name,
        currency_decimals: c.decimals
      }
    )
    |> Repo.all()
  end

  defp service_base_query do
    from(s in Service,
      as: :service,
      left_join: p in Project,
      as: :project,
      on: s.project_id == p.id,
      left_join: n in Network,
      as: :network,
      on: s.network_id == n.id,
      left_join: c in Currency,
      as: :currency,
      on: s.currency_symbol == c.symbol and s.network_id == c.network_id
    )
  end

  defp find_service_row(identifier, testnet) do
    {:ok, filters} = service_lookup_filters(identifier)

    query_services(Map.merge(filters, %{limit: 1, offset: 0, testnet: testnet}))
    |> List.first()
  end

  defp query_products(filters) do
    limit = Map.get(filters, :limit, @default_limit)
    offset = Map.get(filters, :offset, 0)

    filtered =
      product_base_query()
      |> eq_product(:project_id, Map.get(filters, :project_id))
      |> eq_product(:wallet_address, Map.get(filters, :wallet_address))
      |> eq_product(:is_active, Map.get(filters, :is_active))
      |> eq_product(:id, Map.get(filters, :product_id))
      |> eq_product(:product_uid, Map.get(filters, :product_uid))
      |> maybe_network_env(Map.get(filters, :testnet))

    from([product: p, project: pr, network: n, currency: c] in filtered,
      order_by: [desc: p.created_at, desc: p.id],
      limit: ^limit,
      offset: ^offset,
      select: %{
        product: p,
        project_name: pr.project_name,
        network_name: n.name,
        network_testnet: n.testnet,
        currency_name: c.name,
        currency_decimals: c.decimals
      }
    )
    |> Repo.all()
  end

  defp product_base_query do
    from(p in Product,
      as: :product,
      left_join: pr in Project,
      as: :project,
      on: p.project_id == pr.id,
      left_join: n in Network,
      as: :network,
      on: p.network_id == n.id,
      left_join: c in Currency,
      as: :currency,
      on: p.currency_symbol == c.symbol and p.network_id == c.network_id
    )
  end

  defp find_product_row(identifier, testnet) do
    {:ok, filters} = product_lookup_filters(identifier)

    query_products(Map.merge(filters, %{limit: 1, offset: 0, testnet: testnet}))
    |> List.first()
  end

  # ------------------------------------------------------------------
  # Lookups
  # ------------------------------------------------------------------

  defp find_project(identifier) do
    case project_lookup_filters(identifier) do
      {:ok, filters} -> lookup_project(filters)
      :error -> {:error, %{error: "project_not_found"}}
    end
  end

  defp project_lookup_filters(identifier) do
    identifier = to_string(identifier)

    case Ecto.UUID.cast(identifier) do
      {:ok, uuid} ->
        {:ok, %{project_uid: uuid}}

      :error ->
        case Integer.parse(identifier) do
          {id, ""} -> {:ok, %{id: id}}
          _ -> :error
        end
    end
  end

  defp lookup_project(%{project_uid: uuid}) do
    case Repo.get_by(Project, project_uid: uuid) do
      %Project{} = project -> {:ok, project}
      nil -> {:error, %{error: "project_not_found"}}
    end
  end

  defp lookup_project(%{id: id}) do
    case Repo.get(Project, id) do
      %Project{} = project -> {:ok, project}
      nil -> {:error, %{error: "project_not_found"}}
    end
  end

  defp find_service(identifier, testnet) do
    {:ok, filters} = service_lookup_filters(identifier)

    case query_services(Map.merge(filters, %{limit: 1, offset: 0, testnet: testnet})) do
      [%{service: service} | _] -> {:ok, service}
      [] -> {:error, %{error: "service_not_found"}}
    end
  end

  defp service_lookup_filters(identifier) do
    identifier = to_string(identifier)

    case Integer.parse(identifier) do
      {id, ""} -> {:ok, %{service_id: id}}
      _ -> {:ok, %{service_uid: identifier}}
    end
  end

  defp find_product(identifier, testnet) do
    {:ok, filters} = product_lookup_filters(identifier)

    case query_products(Map.merge(filters, %{limit: 1, offset: 0, testnet: testnet})) do
      [%{product: product} | _] -> {:ok, product}
      [] -> {:error, %{error: "product_not_found"}}
    end
  end

  defp product_lookup_filters(identifier) do
    identifier = to_string(identifier)

    case Integer.parse(identifier) do
      {id, ""} -> {:ok, %{product_id: id}}
      _ -> {:ok, %{product_uid: identifier}}
    end
  end

  # ------------------------------------------------------------------
  # Argument helpers
  # ------------------------------------------------------------------

  defp required_identifier(args, keys) do
    Enum.find_value(keys, :error, fn key ->
      case arg(args, key) do
        value when is_binary(value) and value != "" -> {:ok, value}
        value when is_integer(value) -> {:ok, value}
        _ -> nil
      end
    end)
    |> case do
      :error -> {:error, :missing_identifier}
      {:ok, value} -> {:ok, value}
      nil -> {:error, :missing_identifier}
    end
  end

  defp required_string(args, key) do
    case arg(args, key) do
      value when is_binary(value) ->
        if String.trim(value) != "" do
          {:ok, value}
        else
          {:error, invalid_args("Missing #{key}")}
        end

      _ ->
        {:error, invalid_args("Missing #{key}")}
    end
  end

  defp optional_string(args, key) do
    case arg(args, key) do
      nil -> {:ok, nil}
      "" -> {:ok, nil}
      value when is_binary(value) -> {:ok, String.trim(value)}
      value when is_integer(value) -> {:ok, Integer.to_string(value)}
      _ -> {:error, invalid_args("Invalid #{key}")}
    end
  end

  defp optional_bool(args, key) do
    case arg(args, key) do
      nil -> {:ok, nil}
      value when is_boolean(value) -> {:ok, value}
      "true" -> {:ok, true}
      "false" -> {:ok, false}
      "1" -> {:ok, true}
      "0" -> {:ok, false}
      1 -> {:ok, true}
      0 -> {:ok, false}
      _ -> {:error, invalid_args("Invalid #{key}")}
    end
  end

  defp optional_timestamp(args, key) do
    case arg(args, key) do
      nil ->
        {:ok, nil}

      value when is_integer(value) ->
        {:ok, value}

      value when is_binary(value) ->
        case Integer.parse(value) do
          {n, ""} -> {:ok, n}
          _ -> {:error, invalid_args("Invalid #{key}")}
        end

      _ ->
        {:error, invalid_args("Invalid #{key}")}
    end
  end

  defp optional_filter_id(args, key) do
    case arg(args, key) do
      nil ->
        {:ok, nil}

      value when is_integer(value) ->
        {:ok, value}

      value when is_binary(value) ->
        case Integer.parse(value) do
          {n, ""} -> {:ok, n}
          _ -> {:error, invalid_args("Invalid #{key}")}
        end

      _ ->
        {:error, invalid_args("Invalid #{key}")}
    end
  end

  defp limit_arg(args) do
    case arg(args, "limit") do
      nil ->
        {:ok, @default_limit}

      value when is_integer(value) and value > 0 ->
        {:ok, min(value, @max_limit)}

      value when is_binary(value) ->
        case Integer.parse(value) do
          {n, ""} when n > 0 -> {:ok, min(n, @max_limit)}
          _ -> {:ok, @default_limit}
        end

      _ ->
        {:ok, @default_limit}
    end
  end

  defp offset_arg(args) do
    case arg(args, "offset") do
      nil ->
        {:ok, 0}

      value when is_integer(value) and value >= 0 ->
        {:ok, value}

      value when is_binary(value) ->
        case Integer.parse(value) do
          {n, ""} when n >= 0 -> {:ok, n}
          _ -> {:ok, 0}
        end

      _ ->
        {:ok, 0}
    end
  end

  defp resolve_project_id(args) do
    cond do
      present?(arg(args, "project_uid")) ->
        case find_project(arg(args, "project_uid")) do
          {:ok, project} -> {:ok, project.id}
          {:error, payload} -> {:error, payload}
        end

      present?(arg(args, "project_id")) ->
        with {:ok, id} <- optional_filter_id(args, "project_id") do
          case Repo.get(Project, id) do
            %Project{} -> {:ok, id}
            nil -> {:error, %{error: "project_not_found"}}
          end
        end

      true ->
        {:ok, nil}
    end
  end

  defp resolve_service_id(args) do
    cond do
      present?(arg(args, "service_uid")) ->
        case find_service(arg(args, "service_uid"), nil) do
          {:ok, service} -> {:ok, service.id}
          {:error, payload} -> {:error, payload}
        end

      present?(arg(args, "service_id")) ->
        with {:ok, id} <- optional_filter_id(args, "service_id") do
          {:ok, id}
        end

      true ->
        {:ok, nil}
    end
  end

  defp resolve_product_id(args) do
    cond do
      present?(arg(args, "product_uid")) ->
        case find_product(arg(args, "product_uid"), nil) do
          {:ok, product} -> {:ok, product.id}
          {:error, payload} -> {:error, payload}
        end

      present?(arg(args, "product_id")) ->
        with {:ok, id} <- optional_filter_id(args, "product_id") do
          {:ok, id}
        end

      true ->
        {:ok, nil}
    end
  end

  defp present?(value), do: value not in [nil, ""]

  defp arg(args, key, default \\ nil) do
    string_key = if is_atom(key), do: Atom.to_string(key), else: to_string(key)

    cond do
      Map.has_key?(args, string_key) -> Map.get(args, string_key)
      Map.has_key?(args, key) -> Map.get(args, key)
      true -> default
    end
  end

  defp eq_project(query, _field, nil), do: query

  defp eq_project(query, :wallet_address, value),
    do: where(query, [project: p], p.wallet_address == ^value)

  defp eq_project(query, :is_active, value), do: where(query, [project: p], p.is_active == ^value)

  defp eq_tx(query, _field, nil), do: query
  defp eq_tx(query, :project_id, value), do: where(query, [tx: t], t.project_id == ^value)
  defp eq_tx(query, :service_id, value), do: where(query, [tx: t], t.service_id == ^value)
  defp eq_tx(query, :product_id, value), do: where(query, [tx: t], t.product_id == ^value)
  defp eq_tx(query, :status, value), do: where(query, [tx: t], t.status == ^value)

  defp eq_tx(query, :currency_symbol, value),
    do: where(query, [tx: t], t.currency_symbol == ^value)

  defp eq_tx(query, :network_id, value), do: where(query, [tx: t], t.network_id == ^value)
  defp eq_tx(query, :wallet_address, value), do: where(query, [tx: t], t.wallet_address == ^value)
  defp eq_tx(query, :id, value), do: where(query, [tx: t], t.id == ^value)

  defp eq_service(query, _field, nil), do: query

  defp eq_service(query, :project_id, value),
    do: where(query, [service: s], s.project_id == ^value)

  defp eq_service(query, :wallet_address, value),
    do: where(query, [service: s], s.wallet_address == ^value)

  defp eq_service(query, :is_active, value), do: where(query, [service: s], s.is_active == ^value)
  defp eq_service(query, :id, value), do: where(query, [service: s], s.id == ^value)

  defp eq_service(query, :service_uid, value),
    do: where(query, [service: s], s.service_uid == ^value)

  defp eq_product(query, _field, nil), do: query

  defp eq_product(query, :project_id, value),
    do: where(query, [product: p], p.project_id == ^value)

  defp eq_product(query, :wallet_address, value),
    do: where(query, [product: p], p.wallet_address == ^value)

  defp eq_product(query, :is_active, value), do: where(query, [product: p], p.is_active == ^value)
  defp eq_product(query, :id, value), do: where(query, [product: p], p.id == ^value)

  defp eq_product(query, :product_uid, value),
    do: where(query, [product: p], p.product_uid == ^value)

  defp maybe_where(query, nil, _fun), do: query
  defp maybe_where(query, value, fun), do: fun.(query, value)

  # Environment scoping: ctx.testnet is true/false on the /mcp/testnet and
  # /mcp/mainnet endpoints, nil on the unrestricted /mcp endpoint. Every query
  # below joins Network under the :network binding.
  defp env_flag(ctx), do: Map.get(ctx, :testnet)

  defp maybe_network_env(query, nil), do: query
  defp maybe_network_env(query, flag), do: where(query, [network: n], n.testnet == ^flag)

  # On environment-scoped endpoints the payment's project must belong to that
  # environment; the unrestricted endpoint keeps the legacy lookup errors.
  defp ensure_payment_env(args, ctx) do
    case env_flag(ctx) do
      nil ->
        :ok

      _flag ->
        case find_project(arg(args, "project_uid")) do
          {:ok, project} -> ensure_project_env(project, ctx)
          {:error, payload} -> {:error, payload}
        end
    end
  end

  defp ensure_project_env(project, ctx) do
    case env_flag(ctx) do
      nil ->
        :ok

      flag ->
        project = Repo.preload(project, :network)

        if project.network != nil and project.network.testnet == flag do
          :ok
        else
          {:error, %{error: "project_not_found"}}
        end
    end
  end

  defp ensure_network_env(network, ctx) do
    case env_flag(ctx) do
      nil ->
        :ok

      flag ->
        if network.testnet == flag do
          :ok
        else
          {:error, %{error: "network_env_mismatch"}}
        end
    end
  end

  defp ensure_tx_env(tx, ctx) do
    case env_flag(ctx) do
      nil ->
        :ok

      flag ->
        tx = Repo.preload(tx, :network)

        if tx.network != nil and tx.network.testnet == flag do
          :ok
        else
          {:error, %{error: "transaction_not_found"}}
        end
    end
  end

  defp parse_period(period, now) do
    case period && String.downcase(period) do
      "1h" -> {now - 60 * 60, now}
      "24h" -> {now - 24 * 60 * 60, now}
      "7d" -> {now - 7 * 24 * 60 * 60, now}
      "1m" -> {now - 30 * 24 * 60 * 60, now}
      "1y" -> {now - 365 * 24 * 60 * 60, now}
      "all" -> {nil, now}
      _ -> {now - 30 * 24 * 60 * 60, now}
    end
  end

  defp invalid_args(message), do: %{error: "invalid_arguments", message: message}

  # ------------------------------------------------------------------
  # Project write helpers
  # ------------------------------------------------------------------

  defp optional_int(args, key) do
    case arg(args, key) do
      nil ->
        {:ok, nil}

      value when is_integer(value) ->
        {:ok, value}

      value when is_binary(value) ->
        case Integer.parse(value) do
          {n, ""} -> {:ok, n}
          _ -> {:error, invalid_args("Invalid #{key}")}
        end

      _ ->
        {:error, invalid_args("Invalid #{key}")}
    end
  end

  # JSON numbers may arrive as floats; Ecto's :decimal cast rejects them, so
  # normalize to a decimal-parseable string.
  defp amount_value(value) when is_float(value),
    do: :erlang.float_to_binary(value, [:short])

  defp amount_value(value), do: value

  defp active_currency(symbol_raw, network_id) do
    symbol = normalize_symbol(symbol_raw)

    case symbol && find_currency(symbol, network_id) do
      nil ->
        {:error, %{error: "network_or_currency_not_found"}}

      %Currency{is_active: false} ->
        {:error, %{error: "network_or_currency_not_found"}}

      %Currency{} = currency ->
        {:ok, currency}
    end
  end

  # Prefer the currency pinned to the network; fall back to a symbol-only
  # match so callers can still report currency_network_mismatch.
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

  defp normalize_symbol(value) when is_binary(value) do
    case String.trim(value) do
      "" -> nil
      trimmed -> trimmed
    end
  end

  defp normalize_symbol(_), do: nil

  defp validate_currency_network(%Currency{} = currency, network_id) do
    if currency.network_id == network_id do
      :ok
    else
      {:error, %{error: "currency_network_mismatch", currency: currency.symbol}}
    end
  end

  # Non-admin callers may only manage projects for their own verified wallet;
  # admins (full mask) may manage any project — same rule as the REST API.
  defp authorize_project_wallet(ctx, wallet_address) do
    if Permissions.admin?(ctx.mask) or TonAddress.equal?(ctx.wallet, wallet_address) do
      :ok
    else
      {:error, %{error: "wallet_not_authorized"}}
    end
  end

  defp authorize_project(ctx, %Project{wallet_address: owner}) do
    if Permissions.admin?(ctx.mask) or TonAddress.equal?(ctx.wallet, owner) do
      :ok
    else
      {:error, %{error: "wallet_not_authorized"}}
    end
  end

  defp project_update_params(%Project{} = project, args, ctx) do
    network_requested? = present?(arg(args, "network_id"))
    currency_requested? = present?(arg(args, "currency_symbol"))

    with {:ok, network_id} <-
           target_network_id(project, arg(args, "network_id"), network_requested?, ctx),
         {:ok, currency} <-
           target_currency(
             project,
             arg(args, "currency_symbol"),
             network_id,
             network_requested?,
             currency_requested?
           ) do
      params =
        for field <- @project_update_fields,
            Map.has_key?(args, field),
            into: %{} do
          {String.to_existing_atom(field), amount_value(arg(args, field))}
        end

      params =
        if network_requested?, do: Map.put(params, :network_id, network_id), else: params

      params =
        if currency, do: Map.put(params, :currency_symbol, currency.symbol), else: params

      if map_size(params) == 0 do
        {:error, %{error: "no_fields_to_update"}}
      else
        {:ok, params}
      end
    end
  end

  defp target_network_id(%Project{} = project, _value, false, _ctx),
    do: {:ok, project.network_id}

  defp target_network_id(%Project{} = _project, value, true, ctx) do
    with {:ok, network_id} <- optional_filter_id(%{"network_id" => value}, "network_id") do
      case Repo.get(Network, network_id) do
        %Network{} = network ->
          case ensure_network_env(network, ctx) do
            :ok -> {:ok, network_id}
            {:error, payload} -> {:error, payload}
          end

        nil ->
          {:error, %{error: "network_not_found"}}
      end
    end
  end

  defp target_currency(_project, value, network_id, _net_req?, true) do
    symbol = normalize_symbol(value)

    case symbol && find_currency(symbol, network_id) do
      nil ->
        {:error, %{error: "unknown_currency", currency: value}}

      %Currency{is_active: false} ->
        {:error, %{error: "inactive_currency", currency: symbol}}

      %Currency{} = currency ->
        case validate_currency_network(currency, network_id) do
          :ok -> {:ok, currency}
          {:error, payload} -> {:error, payload}
        end
    end
  end

  defp target_currency(%Project{} = project, _value, network_id, true, false) do
    case find_currency(project.currency_symbol, network_id) do
      nil ->
        {:error, %{error: "unknown_currency", currency: project.currency_symbol}}

      %Currency{} = currency ->
        case validate_currency_network(currency, network_id) do
          :ok -> {:ok, currency}
          {:error, payload} -> {:error, payload}
        end
    end
  end

  defp target_currency(_project, _value, _network_id, false, false), do: {:ok, nil}

  defp translate_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Enum.reduce(opts, msg, fn {key, value}, acc ->
        String.replace(acc, "%{#{key}}", to_string(value))
      end)
    end)
  end

  # ------------------------------------------------------------------
  # Serializers
  # ------------------------------------------------------------------

  defp caller_permissions(ctx) do
    mask = ctx.mask

    %{
      wallet_address: ctx.wallet,
      permissions: mask,
      admin: Permissions.admin?(mask),
      definitions: Permissions.definitions()
    }
  end

  defp serialize_project(project, extra) do
    network_name = Map.get(extra, :network_name)
    network = Map.get(extra, :network)

    network_payload =
      cond do
        is_map(network) ->
          %{
            id: network.id,
            name: network.name,
            testnet: network.testnet,
            icon: network.icon
          }

        is_binary(network_name) ->
          %{
            id: project.network_id,
            name: network_name,
            testnet: Map.get(extra, :network_testnet),
            icon: Map.get(extra, :network_icon)
          }

        true ->
          nil
      end

    %{
      id: project.id,
      project_uid: project.project_uid,
      project_name: project.project_name,
      description: project.description,
      wallet_address: project.wallet_address,
      currency_symbol: project.currency_symbol,
      network_id: project.network_id,
      network: network_payload,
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

  defp serialize_service(service, extra \\ %{}) do
    %{
      id: service.id,
      service_uid: service.service_uid,
      title: service.title,
      price: service.price,
      currency_symbol: service.currency_symbol,
      wallet_address: service.wallet_address,
      network_id: service.network_id,
      project_id: service.project_id,
      project_name: Map.get(extra, :project_name),
      network: network_payload(service.network_id, extra),
      currency: currency_payload(service.currency_symbol, extra),
      is_active: service.is_active,
      created_at: service.created_at,
      updated_at: service.updated_at
    }
  end

  defp serialize_product(product, extra \\ %{}) do
    %{
      id: product.id,
      product_uid: product.product_uid,
      title: product.title,
      price: product.price,
      quantity: product.quantity,
      currency_symbol: product.currency_symbol,
      wallet_address: product.wallet_address,
      network_id: product.network_id,
      project_id: product.project_id,
      project_name: Map.get(extra, :project_name),
      network: network_payload(product.network_id, extra),
      currency: currency_payload(product.currency_symbol, extra),
      is_active: product.is_active,
      created_at: product.created_at,
      updated_at: product.updated_at
    }
  end

  defp serialize_transaction(tx, extra) do
    %{
      id: tx.id,
      status: tx.status,
      amount: tx.amount,
      currency_symbol: tx.currency_symbol,
      currency: currency_payload(tx.currency_symbol, extra),
      network_id: tx.network_id,
      network: network_payload(tx.network_id, extra),
      project_id: tx.project_id,
      project_name: Map.get(extra, :project_name),
      service_id: tx.service_id,
      service_title: Map.get(extra, :service_title),
      product_id: tx.product_id,
      product_title: Map.get(extra, :product_title),
      wallet_address: tx.wallet_address,
      from_address: tx.from_address,
      confirmations: tx.confirmations,
      event_timestamp: tx.event_timestamp,
      expiration_time: tx.expiration_time,
      tx_hash: tx.tx_hash,
      success_url: tx.success_url,
      failed_url: tx.failed_url,
      callback_url: tx.callback_url,
      merchant_url: tx.merchant_url,
      language: tx.language,
      title: tx.title,
      created_at: tx.created_at,
      updated_at: tx.updated_at
    }
  end

  defp serialize_admin_user(user) do
    mask = user.permissions || 0

    %{
      id: user.id,
      wallet_address: user.wallet_address,
      display_name: user.display_name,
      permissions: mask,
      admin: Permissions.admin?(mask),
      is_active: user.is_active,
      inserted_at: user.inserted_at,
      updated_at: user.updated_at
    }
  end

  defp network_payload(network_id, extra) do
    name = Map.get(extra, :network_name)

    if is_binary(name) do
      %{
        id: network_id,
        name: name,
        testnet: Map.get(extra, :network_testnet),
        icon: Map.get(extra, :network_icon)
      }
    else
      nil
    end
  end

  defp currency_payload(symbol, extra) do
    name = Map.get(extra, :currency_name)

    if is_binary(name) or is_binary(symbol) do
      %{
        symbol: symbol,
        name: name,
        decimals: Map.get(extra, :currency_decimals),
        contract_address: Map.get(extra, :currency_contract_address),
        icon: Map.get(extra, :currency_icon)
      }
    else
      nil
    end
  end

  # ------------------------------------------------------------------
  # Tool catalog
  # ------------------------------------------------------------------

  defp tools_catalog do
    [
      %{
        name: "get_caller_permissions",
        permission: nil,
        description:
          "Returns the wallet address, permission bitmask and admin flag of the current MCP caller.",
        input_schema: @empty_schema
      },
      %{
        name: "list_projects",
        permission: {:projects, :read},
        description:
          "Lists payment projects with optional wallet, active-state and pagination filters.",
        input_schema: %{
          type: "object",
          properties: %{
            wallet_address: %{type: "string"},
            is_active: %{type: "boolean"},
            limit: %{type: "integer", minimum: 1, maximum: 100},
            offset: %{type: "integer", minimum: 0}
          },
          additionalProperties: false
        }
      },
      %{
        name: "get_project",
        permission: {:projects, :read},
        description: "Returns one project by project_uid (UUID) or numeric id.",
        input_schema: %{
          type: "object",
          properties: %{
            project_uid: %{type: "string"},
            project_id: %{type: "integer"}
          },
          additionalProperties: false
        }
      },
      %{
        name: "project_stats",
        permission: {:projects, :read},
        description:
          "Returns transaction statistics for a project over a period (1h, 24h, 7d, 1m, 1y, all) or explicit from/to Unix timestamps.",
        input_schema: %{
          type: "object",
          properties: %{
            project_uid: %{type: "string"},
            project_id: %{type: "integer"},
            period: %{type: "string", enum: ["1h", "24h", "7d", "1m", "1y", "all"]},
            from: %{type: "integer", description: "Unix timestamp seconds"},
            to: %{type: "integer", description: "Unix timestamp seconds"}
          },
          additionalProperties: false
        }
      },
      %{
        name: "list_transactions",
        permission: {:transactions, :read},
        description:
          "Lists blockchain transactions with filters for project, service, product, status, currency, network, wallet, free-text query and time range.",
        input_schema: %{
          type: "object",
          properties: %{
            project_uid: %{type: "string"},
            project_id: %{type: "integer"},
            service_uid: %{type: "string"},
            service_id: %{type: "integer"},
            product_uid: %{type: "string"},
            product_id: %{type: "integer"},
            status: %{
              type: "string",
              enum: ["pending", "confirmed", "failed", "reverted"]
            },
            currency_symbol: %{type: "string"},
            network_id: %{type: "integer"},
            wallet_address: %{type: "string"},
            id: %{type: "string", description: "Exact transaction id"},
            q: %{
              type: "string",
              description: "Free-text search over id, tx_hash, title and addresses"
            },
            from: %{
              type: "integer",
              description: "Unix timestamp seconds (event_timestamp >= from)"
            },
            to: %{type: "integer", description: "Unix timestamp seconds (event_timestamp <= to)"},
            limit: %{type: "integer", minimum: 1, maximum: 100},
            offset: %{type: "integer", minimum: 0}
          },
          additionalProperties: false
        }
      },
      %{
        name: "get_transaction",
        permission: {:transactions, :read},
        description: "Returns full details of one transaction by id.",
        input_schema: %{
          type: "object",
          properties: %{id: %{type: "string"}},
          required: ["id"],
          additionalProperties: false
        }
      },
      %{
        name: "transaction_comments",
        permission: {:transactions, :read},
        description:
          "Returns comments attached to a transaction. Set public_only to true for public comments only.",
        input_schema: %{
          type: "object",
          properties: %{
            transaction_id: %{type: "string"},
            public_only: %{type: "boolean"},
            limit: %{type: "integer", minimum: 1, maximum: 100}
          },
          required: ["transaction_id"],
          additionalProperties: false
        }
      },
      %{
        name: "list_services",
        permission: {:services, :read},
        description:
          "Lists services with optional project, wallet, active-state and pagination filters.",
        input_schema: %{
          type: "object",
          properties: %{
            project_uid: %{type: "string"},
            project_id: %{type: "integer"},
            wallet_address: %{type: "string"},
            is_active: %{type: "boolean"},
            service_uid: %{type: "string"},
            service_id: %{type: "integer"},
            limit: %{type: "integer", minimum: 1, maximum: 100},
            offset: %{type: "integer", minimum: 0}
          },
          additionalProperties: false
        }
      },
      %{
        name: "get_service",
        permission: {:services, :read},
        description: "Returns one service by service_uid or numeric id.",
        input_schema: %{
          type: "object",
          properties: %{
            service_uid: %{type: "string"},
            service_id: %{type: "integer"},
            id: %{type: "integer"}
          },
          additionalProperties: false
        }
      },
      %{
        name: "service_transactions",
        permission: {:services, :read},
        description: "Lists transactions belonging to one service.",
        input_schema: %{
          type: "object",
          properties: %{
            service_uid: %{type: "string"},
            service_id: %{type: "integer"},
            id: %{type: "integer"},
            limit: %{type: "integer", minimum: 1, maximum: 100},
            offset: %{type: "integer", minimum: 0}
          },
          additionalProperties: false
        }
      },
      %{
        name: "list_products",
        permission: {:products, :read},
        description:
          "Lists products with optional project, wallet, active-state and pagination filters.",
        input_schema: %{
          type: "object",
          properties: %{
            project_uid: %{type: "string"},
            project_id: %{type: "integer"},
            wallet_address: %{type: "string"},
            is_active: %{type: "boolean"},
            product_uid: %{type: "string"},
            product_id: %{type: "integer"},
            limit: %{type: "integer", minimum: 1, maximum: 100},
            offset: %{type: "integer", minimum: 0}
          },
          additionalProperties: false
        }
      },
      %{
        name: "get_product",
        permission: {:products, :read},
        description: "Returns one product by product_uid or numeric id.",
        input_schema: %{
          type: "object",
          properties: %{
            product_uid: %{type: "string"},
            product_id: %{type: "integer"},
            id: %{type: "integer"}
          },
          additionalProperties: false
        }
      },
      %{
        name: "product_transactions",
        permission: {:products, :read},
        description: "Lists transactions belonging to one product.",
        input_schema: %{
          type: "object",
          properties: %{
            product_uid: %{type: "string"},
            product_id: %{type: "integer"},
            id: %{type: "integer"},
            limit: %{type: "integer", minimum: 1, maximum: 100},
            offset: %{type: "integer", minimum: 0}
          },
          additionalProperties: false
        }
      },
      %{
        name: "list_networks",
        permission: nil,
        description: "Lists supported blockchain networks.",
        input_schema: @empty_schema
      },
      %{
        name: "list_currencies",
        permission: nil,
        description: "Lists supported currencies, optionally filtered by network_id.",
        input_schema: %{
          type: "object",
          properties: %{network_id: %{type: "integer"}},
          additionalProperties: false
        }
      },
      %{
        name: "list_admin_users",
        permission: {:users, :read},
        description: "Lists admin dashboard users with their permission masks.",
        input_schema: %{
          type: "object",
          properties: %{
            is_active: %{type: "boolean"},
            limit: %{type: "integer", minimum: 1, maximum: 100},
            offset: %{type: "integer", minimum: 0}
          },
          additionalProperties: false
        }
      },
      %{
        name: "create_project",
        permission: {:projects, :create},
        read_only: false,
        description:
          "Creates a payment project for a merchant wallet. Requires project_name, wallet_address, currency_symbol, network_id, min_amount and max_amount; optional description, merchant_url, finalization_time (default 1800), goal, current_amount, is_active and routing_settings. Returns the project and its secret_key, shown only once. Non-admin callers may only create projects for their own wallet.",
        input_schema: %{
          type: "object",
          properties: %{
            project_name: %{type: "string"},
            description: %{type: "string"},
            wallet_address: %{type: "string"},
            currency_symbol: %{
              type: "string",
              description: "Currency symbol on the target network, e.g. USDT"
            },
            network_id: %{type: "integer"},
            merchant_url: %{type: "string"},
            min_amount: %{type: ["string", "number"]},
            max_amount: %{type: ["string", "number"]},
            finalization_time: %{type: "integer", description: "Seconds, default 1800"},
            goal: %{type: ["string", "number"]},
            current_amount: %{type: ["string", "number"]},
            is_active: %{type: "boolean"},
            routing_settings: %{type: "object"}
          },
          required: [
            "project_name",
            "wallet_address",
            "currency_symbol",
            "network_id",
            "min_amount",
            "max_amount"
          ],
          additionalProperties: false
        }
      },
      %{
        name: "update_project",
        permission: {:projects, :update},
        read_only: false,
        description:
          "Updates project settings. Identify the project by project_uid or project_id; updatable fields: project_name, description, merchant_url, network_id, currency_symbol, min_amount, max_amount, finalization_time, goal, current_amount, is_active, routing_settings. Changing network_id or currency_symbol revalidates the currency against the target network. Non-admin callers may only update their own projects.",
        input_schema: %{
          type: "object",
          properties: %{
            project_uid: %{type: "string"},
            project_id: %{type: "integer"},
            project_name: %{type: "string"},
            description: %{type: "string"},
            merchant_url: %{type: "string"},
            network_id: %{type: "integer"},
            currency_symbol: %{type: "string"},
            min_amount: %{type: ["string", "number"]},
            max_amount: %{type: ["string", "number"]},
            finalization_time: %{type: "integer"},
            goal: %{type: ["string", "number"]},
            current_amount: %{type: ["string", "number"]},
            is_active: %{type: "boolean"},
            routing_settings: %{type: "object"}
          },
          additionalProperties: false
        }
      },
      %{
        name: "create_payment",
        permission: {:transactions, :create},
        read_only: false,
        description:
          "Creates a pending payment (blockchain transaction) for a project. Requires project_uid, amount and currency; optional success_url, failed_url, callback_url, title, language, tx_hash and comment. URLs fall back to the project merchant_url when omitted.",
        input_schema: %{
          type: "object",
          properties: %{
            project_uid: %{type: "string"},
            amount: %{type: ["string", "number"]},
            currency: %{type: "string", description: "Currency symbol, e.g. USDT"},
            success_url: %{type: "string"},
            failed_url: %{type: "string"},
            callback_url: %{type: "string"},
            title: %{type: "string"},
            language: %{type: "string"},
            tx_hash: %{type: "string"},
            comment: %{type: "string"}
          },
          required: ["project_uid", "amount", "currency"],
          additionalProperties: false
        }
      }
    ]
  end
end

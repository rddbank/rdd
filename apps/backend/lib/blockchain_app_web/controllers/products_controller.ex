defmodule BlockchainAppWeb.ProductsController do
  use BlockchainAppWeb, :controller

  import Ecto.Query, only: [from: 2]

  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Products.Product
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.Repo
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainApp.Wallets.Wallet

  # POST /products - Create a new product
  def create(conn, params) do
    required = [
      "title",
      "price",
      "quantity",
      "currency_symbol",
      "network_id",
      "wallet_address",
      "project_id"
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
           {:ok, project_id} <- parse_project_id(params["project_id"]),
           {:ok, _project} <- fetch_project(project_id),
           {:ok, quantity} <- parse_quantity(params["quantity"]),
           wallet_address when is_binary(wallet_address) <- params["wallet_address"] do
        # Start a transaction to create product and wallet together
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

            # Create product
            product_params = %{
              title: params["title"],
              price: params["price"],
              quantity: quantity,
              currency_symbol: currency.symbol,
              wallet_address: wallet_address,
              network_id: network_id,
              project_id: project_id,
              is_active: true
            }

            product_changeset = Product.changeset(%Product{}, product_params)

            case Repo.insert(product_changeset) do
              {:ok, product} ->
                # Reload from database to get server-generated values (product_uid, timestamps)
                Repo.get(Product, product.id)

              {:error, changeset} ->
                Repo.rollback({:error, changeset})
            end
          end)

        case result do
          {:ok, product} ->
            conn
            |> put_status(201)
            |> json(%{
              status: "ok",
              message: "product_created",
              product: %{
                id: product.id,
                product_uid: product.product_uid,
                title: product.title,
                price: product.price,
                quantity: product.quantity,
                currency_symbol: product.currency_symbol,
                wallet_address: product.wallet_address,
                network_id: product.network_id,
                project_id: product.project_id,
                is_active: product.is_active,
                created_at: product.created_at,
                updated_at: product.updated_at
              }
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

  # GET /products - List products (optionally filtered by wallet address or project_id)
  def index(conn, params) do
    query =
      case {Map.get(params, "wallet_address"), Map.get(params, "project_id")} do
        {nil, nil} ->
          from(p in Product, order_by: [desc: p.created_at])

        {wallet_address, nil} when is_binary(wallet_address) ->
          from(p in Product,
            where: p.wallet_address == ^wallet_address,
            order_by: [desc: p.created_at]
          )

        {nil, project_id} when is_binary(project_id) ->
          case parse_project_id(project_id) do
            {:ok, id} ->
              from(p in Product,
                where: p.project_id == ^id,
                order_by: [desc: p.created_at]
              )

            {:error, _} ->
              from(p in Product, order_by: [desc: p.created_at])
          end

        {wallet_address, project_id} when is_binary(wallet_address) and is_binary(project_id) ->
          case parse_project_id(project_id) do
            {:ok, id} ->
              from(p in Product,
                where: p.wallet_address == ^wallet_address and p.project_id == ^id,
                order_by: [desc: p.created_at]
              )

            {:error, _} ->
              from(p in Product,
                where: p.wallet_address == ^wallet_address,
                order_by: [desc: p.created_at]
              )
          end
      end

    products = Repo.all(query) |> filter_by_testnet(params)

    json(conn, %{
      status: "ok",
      products: products
    })
  end

  # GET /products/:product_uid - Get a specific product
  def show(conn, %{"product_uid" => product_uid}) do
    case Repo.get_by(Product, product_uid: product_uid) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "product_not_found"})

      %Product{} = product ->
        json(conn, %{
          status: "ok",
          product: product
        })
    end
  end

  # PATCH /products/:product_uid - Update product
  def update(conn, %{"product_uid" => product_uid} = params) do
    case Repo.get_by(Product, product_uid: product_uid) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "product_not_found"})

      %Product{} = product ->
        case build_product_update_params(product, params, [
               :title,
               :price,
               :quantity,
               :network_id,
               :currency_symbol
             ]) do
          {:ok, update_params} ->
            changeset = Product.changeset(product, update_params)

            case Repo.update(changeset) do
              {:ok, updated_product} ->
                json(conn, %{
                  status: "ok",
                  message: "product_updated",
                  product: serialize_product(updated_product)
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
            render_product_update_error(conn, reason)
        end
    end
  end

  # DELETE /products/:product_uid - Delete product
  def delete(conn, %{"product_uid" => product_uid}) do
    case Repo.get_by(Product, product_uid: product_uid) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "product_not_found"})

      %Product{} = product ->
        case Repo.delete(product) do
          {:ok, _deleted_product} ->
            conn
            |> put_status(200)
            |> json(%{
              status: "ok",
              message: "product_deleted",
              product_uid: product_uid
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
    end
  end

  # GET /products/:product_uid/transactions - Get transactions for a specific product
  def transactions(conn, %{"product_uid" => product_uid}) do
    case Repo.get_by(Product, product_uid: product_uid) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "product_not_found"})

      %Product{id: product_id} = product ->
        transactions =
          from(t in BlockchainTransaction,
            where: t.product_id == ^product_id,
            order_by: [desc: t.event_timestamp]
          )
          |> Repo.all()

        formatted_transactions =
          Enum.map(transactions, fn tx ->
            %{
              id: tx.id,
              wallet_address: tx.wallet_address,
              amount: tx.amount,
              status: tx.status,
              created_at: tx.created_at,
              currency_symbol: tx.currency_symbol,
              network_id: tx.network_id
            }
          end)

        json(conn, %{
          status: "ok",
          product: %{
            product_uid: product.product_uid,
            title: product.title,
            price: product.price,
            quantity: product.quantity,
            currency_symbol: product.currency_symbol,
            wallet_address: product.wallet_address,
            network_id: product.network_id
          },
          transactions: formatted_transactions
        })
    end
  end

  # POST /products/:product_uid/transactions - Create a transaction for a specific product
  def create_transaction(conn, %{"product_uid" => product_uid} = params) do
    required = ["wallet_address", "project_id"]
    missing = Enum.filter(required, fn k -> Map.get(params, k) in [nil, ""] end)

    if missing != [] do
      conn
      |> put_status(400)
      |> json(%{status: "error", error: "missing_fields", missing: missing})
    else
      with {:ok, project_id} <- parse_project_id(params["project_id"]),
           {:ok, _project} <- fetch_project(project_id),
           %Product{id: product_id} = product <- Repo.get_by(Product, product_uid: product_uid) do
        # Generate unique transaction ID
        transaction_id = generate_transaction_id()

        # Generate transaction hash
        tx_hash = generate_tx_hash()

        # Calculate expiration time (24 hours from now)
        expiration_time = DateTime.add(DateTime.utc_now(), 24 * 60 * 60, :second)

        # Use current timestamp as event timestamp
        event_timestamp = DateTime.to_unix(DateTime.utc_now())

        tx_params = %{
          id: transaction_id,
          status: "pending",
          amount: product.price,
          currency_symbol: product.currency_symbol,
          network_id: product.network_id,
          wallet_address: params["wallet_address"],
          product_id: product_id,
          project_id: project_id,
          event_timestamp: event_timestamp,
          expiration_time: expiration_time,
          tx_hash: tx_hash,
          confirmations: 0,
          title: product.title,
          language: "en"
        }

        changeset = BlockchainTransaction.changeset(%BlockchainTransaction{}, tx_params)

        case Repo.insert(changeset) do
          {:ok, transaction} ->
            BlockchainApp.Transactions.log_event(
              transaction.id,
              "info",
              "transaction created via product"
            )

            conn
            |> put_status(201)
            |> json(%{
              status: "ok",
              message: "transaction_created",
              transaction: %{
                id: transaction.id,
                wallet_address: transaction.wallet_address,
                amount: transaction.amount,
                status: transaction.status,
                currency_symbol: transaction.currency_symbol,
                tx_hash: transaction.tx_hash,
                project_id: transaction.project_id,
                created_at: transaction.created_at
              }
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
      else
        {:error, :project_not_found} ->
          conn
          |> put_status(404)
          |> json(%{status: "error", error: "project_not_found"})

        nil ->
          conn
          |> put_status(404)
          |> json(%{status: "error", error: "product_not_found"})

        {:error, reason} ->
          conn
          |> put_status(400)
          |> json(%{status: "error", error: inspect(reason)})
      end
    end
  end

  defp generate_transaction_id do
    :crypto.strong_rand_bytes(16)
    |> Base.encode32(case: :lower)
    |> String.slice(0, 26)
  end

  defp generate_tx_hash do
    :crypto.strong_rand_bytes(32)
    |> Base.encode16(case: :lower)
  end

  defp filter_by_testnet(rows, params) do
    case testnet_param(params) do
      nil ->
        rows

      flag ->
        ids = Repo.all(from n in Network, where: n.testnet == ^flag, select: n.id)
        Enum.filter(rows, &(&1.network_id in ids))
    end
  end

  defp testnet_param(params) do
    case params["testnet"] do
      v when v in ["true", "1"] -> true
      v when v in ["false", "0"] -> false
      _ -> nil
    end
  end

  defp translate_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Enum.reduce(opts, msg, fn {key, value}, acc ->
        String.replace(acc, "%{#{key}}", to_string(value))
      end)
    end)
  end

  defp serialize_product(product) do
    %{
      id: product.id,
      product_uid: product.product_uid,
      title: product.title,
      price: product.price,
      quantity: product.quantity,
      currency_symbol: product.currency_symbol,
      wallet_address: product.wallet_address,
      network_id: product.network_id,
      is_active: product.is_active,
      created_at: product.created_at,
      updated_at: product.updated_at
    }
  end

  defp build_product_update_params(product, params, allowed_fields) do
    network_requested? =
      allows_field?(allowed_fields, :network_id) and Map.has_key?(params, "network_id")

    currency_requested? =
      allows_field?(allowed_fields, :currency_symbol) and Map.has_key?(params, "currency_symbol")

    with {:ok, network_id} <- resolve_target_network_id(product, params, network_requested?),
         {:ok, currency} <-
           resolve_target_currency(
             product,
             params,
             network_id,
             network_requested?,
             currency_requested?
           ),
         {:ok, quantity} <- resolve_target_quantity(product, params, allowed_fields),
         :ok <-
           validate_requested_currency_network(
             network_id,
             currency,
             network_requested?,
             currency_requested?
           ) do
      update_params =
        %{}
        |> maybe_put_title(params, allowed_fields)
        |> maybe_put_raw_field(params, allowed_fields, :price, "price")
        |> maybe_put_quantity(params, allowed_fields, quantity)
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

  defp maybe_put_title(update_params, params, allowed_fields) do
    if allows_field?(allowed_fields, :title) and
         is_binary(params["title"]) and
         params["title"] != "" do
      Map.put(update_params, :title, params["title"])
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

  defp maybe_put_quantity(update_params, params, allowed_fields, quantity)
       when is_integer(quantity) do
    if allows_field?(allowed_fields, :quantity) and Map.has_key?(params, "quantity") do
      Map.put(update_params, :quantity, quantity)
    else
      update_params
    end
  end

  defp maybe_put_quantity(update_params, _params, _allowed_fields, _quantity),
    do: update_params

  defp maybe_put_network_id(update_params, true, network_id),
    do: Map.put(update_params, :network_id, network_id)

  defp maybe_put_network_id(update_params, false, _network_id), do: update_params

  defp maybe_put_currency_symbol(update_params, true, %Currency{} = currency),
    do: Map.put(update_params, :currency_symbol, currency.symbol)

  defp maybe_put_currency_symbol(update_params, false, _currency), do: update_params

  defp resolve_target_network_id(%Product{} = _product, params, true) do
    with {:ok, network_id} <- parse_network_id(params["network_id"]),
         {:ok, _network} <- fetch_network(network_id) do
      {:ok, network_id}
    end
  end

  defp resolve_target_network_id(%Product{} = product, _params, false),
    do: {:ok, product.network_id}

  defp resolve_target_currency(_product, params, network_id, _network_requested?, true),
    do: fetch_active_currency(params["currency_symbol"], network_id)

  defp resolve_target_currency(%Product{} = product, _params, network_id, true, false),
    do: fetch_currency(product.currency_symbol, network_id)

  defp resolve_target_currency(_product, _params, _network_id, false, false), do: {:ok, nil}

  defp resolve_target_quantity(product, params, allowed_fields) do
    if allows_field?(allowed_fields, :quantity) and Map.has_key?(params, "quantity") do
      parse_quantity(params["quantity"])
    else
      {:ok, product.quantity}
    end
  end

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

  defp parse_project_id(value) do
    case safe_integer(value) do
      {:ok, project_id} -> {:ok, project_id}
      {:error, _} -> {:error, :invalid_project_id}
    end
  end

  defp parse_quantity(value) do
    case safe_integer(value) do
      {:ok, quantity} when quantity >= 0 -> {:ok, quantity}
      {:ok, _} -> {:error, :invalid_quantity}
      {:error, _} -> {:error, :invalid_quantity}
    end
  end

  defp fetch_network(network_id) do
    case Repo.get(Network, network_id) do
      %Network{} = network -> {:ok, network}
      nil -> {:error, :network_not_found}
    end
  end

  defp fetch_project(project_id) do
    case Repo.get(Project, project_id) do
      %Project{} = project -> {:ok, project}
      nil -> {:error, :project_not_found}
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

  defp safe_integer(value) when is_integer(value), do: {:ok, value}

  defp safe_integer(value) when is_binary(value) do
    case Integer.parse(value) do
      {n, ""} -> {:ok, n}
      _ -> {:error, :invalid_integer}
    end
  end

  defp safe_integer(_), do: {:error, :invalid_integer}

  defp render_create_error(conn, {:error, reason}), do: render_create_error(conn, reason)

  defp render_create_error(conn, :invalid_network_id) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_network_id"})
  end

  defp render_create_error(conn, :invalid_project_id) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_project_id"})
  end

  defp render_create_error(conn, :invalid_quantity) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_quantity"})
  end

  defp render_create_error(conn, :project_not_found) do
    conn
    |> put_status(404)
    |> json(%{status: "error", error: "project_not_found"})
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

  defp render_product_update_error(conn, :no_fields_to_update) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "no_fields_to_update"})
  end

  defp render_product_update_error(conn, :invalid_network_id) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "invalid_network_id"})
  end

  defp render_product_update_error(conn, :network_not_found) do
    conn
    |> put_status(404)
    |> json(%{status: "error", error: "network_or_currency_not_found"})
  end

  defp render_product_update_error(conn, {:unknown_currency, _currency}) do
    conn
    |> put_status(404)
    |> json(%{status: "error", error: "network_or_currency_not_found"})
  end

  defp render_product_update_error(conn, {:currency_network_mismatch, _currency}) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "currency_network_mismatch"})
  end
end

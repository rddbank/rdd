defmodule BlockchainAppWeb.WalletsController do
  use BlockchainAppWeb, :controller

  import Ecto.Query, only: [from: 2]

  alias BlockchainApp.Chains.Address
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Repo
  alias BlockchainApp.Wallets.Wallet

  # GET /wallets - List registered wallet addresses (?testnet=true|false filters by network environment)
  def index(conn, params) do
    query =
      from(w in Wallet,
        order_by: w.address,
        limit: 500,
        preload: :network
      )

    query =
      case testnet_param(params) do
        nil ->
          query

        flag ->
          from(w in query,
            left_join: n in Network,
            on: w.network_id == n.id,
            where: is_nil(w.network_id) or n.testnet == ^flag
          )
      end

    wallets = Repo.all(query)

    json(conn, %{
      status: "ok",
      wallets: Enum.map(wallets, &serialize_wallet/1)
    })
  end

  # POST /wallets - Register a wallet address (idempotent)
  def create(conn, params) do
    address =
      case params["address"] do
        value when is_binary(value) -> String.trim(value)
        _ -> ""
      end

    cond do
      address == "" ->
        missing_address(conn)

      true ->
        with {:ok, network} <- fetch_network(params["network_id"]),
             :ok <- validate_address_for_network(address, network) do
          create_wallet(conn, address, network)
        else
          {:error, :network_not_found} ->
            conn
            |> put_status(404)
            |> json(%{status: "error", error: "network_not_found"})

          {:error, reason} ->
            conn
            |> put_status(422)
            |> json(%{status: "error", error: "validation_error", reason: reason})
        end
    end
  end

  defp missing_address(conn) do
    conn
    |> put_status(400)
    |> json(%{status: "error", error: "missing_fields", missing: ["address"]})
  end

  defp fetch_network(nil), do: {:ok, nil}
  defp fetch_network(""), do: {:ok, nil}

  defp fetch_network(network_id) do
    case parse_network_id(network_id) do
      {:ok, id} ->
        case Repo.get(Network, id) do
          %Network{} = network -> {:ok, network}
          nil -> {:error, :network_not_found}
        end

      :error ->
        {:error, :network_not_found}
    end
  end

  defp parse_network_id(value) when is_integer(value) and value > 0, do: {:ok, value}

  defp parse_network_id(value) when is_binary(value) do
    case Integer.parse(String.trim(value)) do
      {id, ""} when id > 0 -> {:ok, id}
      _ -> :error
    end
  end

  defp parse_network_id(_), do: :error

  # When a network is chosen the address must belong to it; without a
  # network the generic supported-address check in the changeset applies.
  defp validate_address_for_network(_address, nil), do: :ok

  defp validate_address_for_network(address, %Network{} = network) do
    case Address.normalize(address, network) do
      {:ok, _normalized} -> :ok
      {:error, reason} -> {:error, Address.error_message(reason)}
    end
  end

  defp create_wallet(conn, address, network) do
    attrs = %{"address" => address}
    attrs = if network, do: Map.put(attrs, "network_id", network.id), else: attrs

    changeset = Wallet.changeset(%Wallet{}, attrs)

    if changeset.valid? do
      # on_conflict: :nothing keeps the insert idempotent; the row is then
      # re-read so duplicates return the already-registered wallet.
      Repo.insert(changeset, on_conflict: :nothing)

      case Repo.get_by(Wallet, address: address) do
        %Wallet{} = wallet ->
          wallet = Repo.preload(wallet, :network)

          conn
          |> put_status(201)
          |> json(%{status: "ok", wallet: serialize_wallet(wallet)})

        nil ->
          conn
          |> put_status(422)
          |> json(%{status: "error", error: "wallet_not_saved"})
      end
    else
      conn
      |> put_status(422)
      |> json(%{
        status: "error",
        error: "validation_error",
        errors: translate_errors(changeset)
      })
    end
  end

  defp serialize_wallet(%Wallet{} = wallet) do
    %{
      id: wallet.id,
      address: wallet.address,
      network_id: wallet.network_id,
      network_name: wallet.network && wallet.network.name,
      network_testnet: wallet.network && wallet.network.testnet
    }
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
end

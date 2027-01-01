defmodule BlockchainAppWeb.WalletSessionController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Admin.Password
  alias BlockchainApp.Auth.WalletSession
  alias BlockchainApp.Chains.Address
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Repo
  alias BlockchainApp.Wallets.Wallet

  def create(conn, params) do
    if manual_wallet_auth_enabled?() do
      with {:ok, address} <- fetch_address(params),
           {:ok, network} <- fetch_network(params["network_id"]),
           :ok <- validate_address_for_network(address, network),
           {:ok, wallet} <- register_wallet(address, network) do
        json(conn, %{
          status: "ok",
          address: wallet.address,
          token: WalletSession.sign(wallet.address)
        })
      else
        {:error, :missing_address} ->
          conn
          |> put_status(400)
          |> json(%{status: "error", error: "missing_fields", missing: ["address"]})

        {:error, :network_not_found} ->
          conn
          |> put_status(404)
          |> json(%{status: "error", error: "network_not_found"})

        {:error, {:invalid_wallet, changeset}} ->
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
          |> json(%{status: "error", error: "validation_error", reason: reason})
      end
    else
      conn
      |> put_status(403)
      |> json(%{status: "error", error: "manual_wallet_auth_disabled"})
    end
  end

  def logout(conn, _params) do
    conn
    |> WalletSession.clear_session_cookie()
    |> json(%{status: "ok"})
  end

  defp manual_wallet_auth_enabled? do
    # Once an admin password is configured the gate is the only way in:
    # issuing wallet sessions for arbitrary addresses would bypass it.
    not Password.gate_enabled?() and
      (Application.get_env(:blockchain_app, :manual_wallet_auth, false) or
         not Application.get_env(:blockchain_app, :ton_proof_enabled, true))
  end

  defp fetch_address(params) do
    case params["address"] do
      address when is_binary(address) ->
        case String.trim(address) do
          "" -> {:error, :missing_address}
          trimmed -> {:ok, trimmed}
        end

      _ ->
        {:error, :missing_address}
    end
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

  defp validate_address_for_network(_address, nil), do: :ok

  defp validate_address_for_network(address, %Network{} = network) do
    case Address.normalize(address, network) do
      {:ok, _normalized} -> :ok
      {:error, reason} -> {:error, Address.error_message(reason)}
    end
  end

  defp register_wallet(address, network) do
    attrs = %{"address" => address}
    attrs = if network, do: Map.put(attrs, "network_id", network.id), else: attrs

    changeset = Wallet.changeset(%Wallet{}, attrs)

    if changeset.valid? do
      Repo.insert(changeset, on_conflict: :nothing)

      case Repo.get_by(Wallet, address: address) do
        %Wallet{} = wallet -> {:ok, wallet}
        nil -> {:error, :wallet_not_saved}
      end
    else
      {:error, {:invalid_wallet, changeset}}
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

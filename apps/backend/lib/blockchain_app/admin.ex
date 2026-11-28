defmodule BlockchainApp.Admin do
  @moduledoc """
  Admin area context: wallet-based users with bitmask permissions and
  runtime-editable database connection settings.
  """

  import Ecto.Query, only: [from: 2]

  alias BlockchainApp.Admin.AdminUser
  alias BlockchainApp.Admin.Permissions
  alias BlockchainApp.Repo
  alias BlockchainApp.Ton.Address

  # ------------------------------------------------------------------
  # Users
  # ------------------------------------------------------------------

  def list_users do
    Repo.all(from(u in AdminUser, order_by: [asc: u.wallet_address]))
  end

  def get_user(id), do: Repo.get(AdminUser, id)

  def get_user_by_wallet(wallet_address) when is_binary(wallet_address) do
    case Repo.get_by(AdminUser, wallet_address: wallet_address) do
      %AdminUser{} = user ->
        user

      nil ->
        # Stored addresses may use a different friendly/raw encoding than the
        # header — fall back to a normalized comparison.
        Repo.all(AdminUser)
        |> Enum.find(&Address.equal?(&1.wallet_address, wallet_address))
    end
  end

  def create_user(attrs) do
    %AdminUser{}
    |> AdminUser.changeset(attrs)
    |> Repo.insert()
  end

  def update_user(%AdminUser{} = user, attrs) do
    user
    |> AdminUser.changeset(attrs)
    |> Repo.update()
  end

  def delete_user(%AdminUser{} = user), do: Repo.delete(user)

  # ------------------------------------------------------------------
  # Permissions
  # ------------------------------------------------------------------

  @doc """
  Effective permission bitmask for a wallet address.

  Wallets configured via `:admin_wallets` always get the full mask. Otherwise
  the mask is read from `admin_users`; any lookup failure (e.g. the database
  is being switched) resolves to 0.
  """
  def permissions_for(wallet_address) when is_binary(wallet_address) do
    configured_admin =
      wallet_address in admin_wallets() ||
        Enum.any?(admin_wallets(), &Address.equal?(&1, wallet_address))

    if configured_admin do
      Permissions.full_mask()
    else
      case get_user_by_wallet(wallet_address) do
        %AdminUser{is_active: true, permissions: mask} -> mask || 0
        _ -> 0
      end
    end
  rescue
    _ -> 0
  end

  def permissions_for(_), do: 0

  @doc """
  Grants `wallet_address` the bootstrap admin when no admin source exists yet:
  no `:admin_wallets` configured and `admin_users` empty. Returns true when
  the wallet was made admin by this call.

  Called only from the admin "who am I" endpoint — never from permission
  checks on other routes, where the wallet may belong to a project owner.
  """
  def bootstrap_admin(wallet_address) when is_binary(wallet_address) do
    if admin_wallets() == [] do
      Repo.transaction(fn ->
        Repo.query!("SELECT pg_advisory_xact_lock(872341001)")

        if Repo.aggregate(AdminUser, :count) == 0 do
          %AdminUser{
            wallet_address: wallet_address,
            display_name: "Bootstrap admin",
            permissions: Permissions.full_mask()
          }
          |> AdminUser.changeset(%{})
          |> Repo.insert!()

          true
        else
          false
        end
      end)
      |> case do
        {:ok, created} -> created
        {:error, _} -> false
      end
    else
      false
    end
  rescue
    _ -> false
  end

  def bootstrap_admin(_), do: false

  @doc "True when the wallet may perform `action` on `resource`."
  def has_permission?(wallet_address, resource, action) do
    wallet_address
    |> permissions_for()
    |> Permissions.has_permission?(resource, action)
  end

  defp admin_wallets do
    Application.get_env(:blockchain_app, :admin_wallets, [])
  end
end

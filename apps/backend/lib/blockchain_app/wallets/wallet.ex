defmodule BlockchainApp.Wallets.Wallet do
  use Ecto.Schema
  import Ecto.Changeset

  alias BlockchainApp.Chains.Address

  @primary_key {:id, :id, autogenerate: true}
  schema "wallet" do
    field :address, :string
    field :user_id, :integer
    belongs_to :network, BlockchainApp.Networks.Network
  end

  def changeset(wallet, attrs) do
    wallet
    |> cast(attrs, [:address, :user_id, :network_id])
    |> validate_required([:address])
    |> validate_length(:address, max: 200)
    |> validate_supported_address()
    |> unique_constraint(:address)
  end

  defp validate_supported_address(changeset) do
    case get_field(changeset, :address) do
      nil ->
        changeset

      address ->
        case Address.validate_supported(address) do
          {:ok, _normalized} -> changeset
          {:error, reason} -> add_error(changeset, :address, Address.error_message(reason))
        end
    end
  end
end

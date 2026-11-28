defmodule BlockchainApp.Admin.AdminUser do
  use Ecto.Schema
  import Ecto.Changeset

  schema "admin_users" do
    field :wallet_address, :string
    field :display_name, :string
    field :permissions, :integer, default: 0
    field :is_active, :boolean, default: true

    timestamps()
  end

  def changeset(user, attrs) do
    user
    |> cast(attrs, [:wallet_address, :display_name, :permissions, :is_active])
    |> validate_required([:wallet_address])
    |> validate_length(:wallet_address, max: 200)
    |> validate_length(:display_name, max: 200)
    |> validate_number(:permissions,
      greater_than_or_equal_to: 0,
      less_than: Bitwise.bsl(1, 31)
    )
    |> unique_constraint(:wallet_address)
  end
end

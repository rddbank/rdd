defmodule BlockchainApp.Networks.Network do
  use Ecto.Schema
  import Ecto.Changeset

  @derive {Jason.Encoder, only: [:id, :name, :testnet, :icon]}

  schema "networks" do
    field :name, :string
    field :testnet, :boolean, default: false
    field :icon, :string
  end

  def changeset(network, attrs) do
    network
    |> cast(attrs, [:name, :testnet, :icon])
    |> validate_required([:name])
    |> validate_length(:name, max: 100)
    |> unique_constraint([:name, :testnet])
  end
end

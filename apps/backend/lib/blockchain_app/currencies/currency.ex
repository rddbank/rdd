defmodule BlockchainApp.Currencies.Currency do
  use Ecto.Schema
  import Ecto.Changeset

  @primary_key {:symbol, :string, autogenerate: false}
  @derive {Jason.Encoder,
           only: [
             :symbol,
             :name,
             :decimals,
             :contract_address,
             :network_id,
             :is_active,
             :icon
           ]}
  schema "currencies" do
    field :name, :string
    field :decimals, :integer
    field :contract_address, :string
    field :network_id, :id
    field :icon, :string

    belongs_to :network, BlockchainApp.Networks.Network,
      foreign_key: :network_id,
      type: :id,
      define_field: false

    field :is_active, :boolean
  end

  def changeset(currency, attrs) do
    currency
    |> cast(attrs, [:symbol, :name, :decimals, :contract_address, :network_id, :is_active, :icon])
    |> validate_required([:symbol, :name, :decimals])
    |> validate_number(:decimals, greater_than_or_equal_to: 0, less_than_or_equal_to: 30)
    |> foreign_key_constraint(:network_id)
  end
end

defmodule BlockchainApp.Services.Service do
  use Ecto.Schema
  import Ecto.Changeset

  alias BlockchainApp.Chains.Address
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Repo

  @derive {Jason.Encoder,
           only: [
             :id,
             :service_uid,
             :title,
             :price,
             :wallet_address,
             :currency_symbol,
             :network_id,
             :project_id,
             :is_active,
             :created_at,
             :updated_at
           ]}

  schema "services" do
    field :service_uid, :string
    field :title, :string
    field :price, :decimal

    field :wallet_address, :string

    belongs_to :wallet, BlockchainApp.Wallets.Wallet,
      foreign_key: :wallet_address,
      references: :address,
      type: :string,
      define_field: false

    field :currency_symbol, :string

    belongs_to :currency, BlockchainApp.Currencies.Currency,
      foreign_key: :currency_symbol,
      references: :symbol,
      type: :string,
      define_field: false

    field :network_id, :id

    belongs_to :network, BlockchainApp.Networks.Network,
      foreign_key: :network_id,
      type: :id,
      define_field: false

    field :project_id, :id

    belongs_to :project, BlockchainApp.Projects.Project,
      foreign_key: :project_id,
      references: :id,
      type: :id,
      define_field: false

    field :is_active, :boolean

    field :created_at, :utc_datetime_usec
    field :updated_at, :utc_datetime_usec
  end

  def generate_service_uid do
    timestamp = System.system_time(:second)
    uuid = Ecto.UUID.generate() |> String.replace("-", "")
    "#{timestamp}_#{uuid}"
  end

  def changeset(service, attrs) do
    service
    |> cast(attrs, [
      :title,
      :price,
      :currency_symbol,
      :wallet_address,
      :network_id,
      :project_id,
      :is_active,
      :service_uid
    ])
    |> validate_required([
      :title,
      :price,
      :currency_symbol,
      :wallet_address,
      :network_id
    ])
    |> put_change(:service_uid, Map.get(attrs, :service_uid) || generate_service_uid())
    |> validate_length(:title, max: 250)
    |> validate_length(:currency_symbol, max: 32)
    |> validate_length(:wallet_address, max: 200)
    |> validate_length(:service_uid, max: 50)
    |> validate_number(:price, greater_than_or_equal_to: 0)
    |> validate_wallet_address()
    |> foreign_key_constraint(:currency_symbol)
    |> foreign_key_constraint(:wallet_address)
    |> foreign_key_constraint(:network_id)
    |> foreign_key_constraint(:project_id)
    |> unique_constraint(:service_uid)
  end

  defp validate_wallet_address(changeset) do
    address = get_field(changeset, :wallet_address)

    case {address, resolve_network(changeset)} do
      {nil, _network} ->
        changeset

      {_address, nil} ->
        changeset

      {wallet_address, %Network{} = network} ->
        case Address.normalize(wallet_address, network) do
          {:ok, _normalized} ->
            changeset

          {:error, reason} ->
            add_error(changeset, :wallet_address, Address.error_message(reason))
        end
    end
  end

  defp resolve_network(changeset) do
    case get_field(changeset, :network_id) do
      network_id when is_integer(network_id) -> Repo.get(Network, network_id)
      _ -> nil
    end
  end
end

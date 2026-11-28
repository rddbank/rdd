defmodule BlockchainApp.Transactions.BlockchainTransaction do
  use Ecto.Schema
  import Ecto.Changeset

  alias BlockchainApp.Chains.Address
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Repo

  @statuses ~w(pending confirmed failed reverted)

  @derive {Jason.Encoder,
           only: [
             :id,
             :status,
             :amount,
             :currency_symbol,
             :network_id,
             :event_timestamp,
             :expiration_time,
             :tx_hash,
             :wallet_address,
             :from_address,
             :language,
             :title,
             :service_id,
             :product_id
           ]}

  @primary_key {:id, :string, autogenerate: false}
  schema "blockchain_transactions" do
    field :status, :string
    field :amount, :decimal
    field :currency_symbol, :string
    field :confirmations, :integer
    field :event_timestamp, :integer
    field :expiration_time, :utc_datetime_usec
    field :tx_hash, :string
    field :wallet_address, :string

    # internal / service fields
    field :project_id, :integer
    field :network_id, :id

    belongs_to :network, BlockchainApp.Networks.Network,
      foreign_key: :network_id,
      type: :id,
      define_field: false

    field :service_id, :id

    belongs_to :service, BlockchainApp.Services.Service,
      foreign_key: :service_id,
      references: :id,
      type: :id,
      define_field: false

    field :product_id, :id

    belongs_to :product, BlockchainApp.Products.Product,
      foreign_key: :product_id,
      references: :id,
      type: :id,
      define_field: false

    field :success_url, :string
    field :failed_url, :string
    field :callback_url, :string
    field :merchant_url, :string

    field :from_address, :string

    # fields for display on the payment page
    field :language, :string
    field :title, :string

    field :created_at, :utc_datetime_usec
    field :updated_at, :utc_datetime_usec
  end

  def statuses, do: @statuses

  def changeset(transaction, attrs) do
    transaction
    |> cast(attrs, [
      :id,
      :status,
      :amount,
      :currency_symbol,
      :confirmations,
      :event_timestamp,
      :expiration_time,
      :tx_hash,
      :wallet_address,
      :from_address,
      :project_id,
      :network_id,
      :service_id,
      :product_id,
      :success_url,
      :failed_url,
      :callback_url,
      :merchant_url,
      :language,
      :title
    ])
    |> validate_required([
      :id,
      :status,
      :amount,
      :currency_symbol,
      :event_timestamp,
      :expiration_time,
      :tx_hash,
      :wallet_address,
      :project_id
    ])
    |> validate_inclusion(:status, @statuses)
    |> validate_number(:amount, greater_than: 0)
    |> validate_number(:confirmations, greater_than_or_equal_to: 0)
    |> validate_length(:id, max: 200)
    |> validate_length(:currency_symbol, max: 32)
    |> validate_length(:tx_hash, max: 256)
    |> validate_length(:wallet_address, max: 500)
    |> validate_length(:from_address, max: 500)
    |> validate_length(:success_url, max: 1000)
    |> validate_length(:failed_url, max: 1000)
    |> validate_length(:callback_url, max: 1000)
    |> validate_length(:merchant_url, max: 1000)
    |> validate_length(:language, max: 10)
    |> validate_length(:title, max: 500)
    |> validate_expiration_time()
    |> validate_wallet_addresses()
    |> validate_change(:success_url, &validate_optional_absolute_url/2)
    |> validate_change(:failed_url, &validate_optional_absolute_url/2)
    |> validate_change(:callback_url, &validate_optional_absolute_url/2)
    |> validate_change(:merchant_url, &validate_optional_absolute_url/2)
    |> foreign_key_constraint(:project_id)
    |> foreign_key_constraint(:currency_symbol)
    |> foreign_key_constraint(:network_id)
    |> foreign_key_constraint(:service_id)
    |> foreign_key_constraint(:product_id)
    |> unique_constraint(:tx_hash)
  end

  defp validate_wallet_addresses(changeset) do
    case resolve_network(changeset) do
      %Network{} = network ->
        changeset
        |> validate_address_field(:wallet_address, get_field(changeset, :wallet_address), network)
        |> validate_optional_address_field(
          :from_address,
          get_field(changeset, :from_address),
          network
        )

      nil ->
        changeset
    end
  end

  defp validate_address_field(changeset, _field, nil, _network), do: changeset

  defp validate_address_field(changeset, field, value, network) do
    case Address.normalize(value, network) do
      {:ok, _normalized} -> changeset
      {:error, reason} -> add_error(changeset, field, Address.error_message(reason))
    end
  end

  defp validate_optional_address_field(changeset, _field, value, _network)
       when value in [nil, ""],
       do: changeset

  defp validate_optional_address_field(changeset, field, value, network),
    do: validate_address_field(changeset, field, value, network)

  defp validate_optional_absolute_url(_field, value) when value in [nil, ""], do: []

  defp validate_optional_absolute_url(field, value) when is_binary(value) do
    case URI.new(String.trim(value)) do
      {:ok, %URI{scheme: scheme, host: host}}
      when scheme in ["http", "https"] and is_binary(host) and host != "" ->
        []

      _ ->
        [{field, "must be a valid absolute http(s) URL"}]
    end
  end

  defp validate_optional_absolute_url(field, _value),
    do: [{field, "must be a valid absolute http(s) URL"}]

  defp validate_expiration_time(changeset) do
    event_timestamp = get_field(changeset, :event_timestamp)
    expiration_time = get_field(changeset, :expiration_time)

    case {event_timestamp, expiration_time} do
      {event_ts, %DateTime{} = expiration_dt} when is_integer(event_ts) ->
        event_dt = DateTime.from_unix!(event_ts, :second)

        case DateTime.compare(expiration_dt, event_dt) do
          :gt -> changeset
          _ -> add_error(changeset, :expiration_time, "must be after event_timestamp")
        end

      _ ->
        changeset
    end
  end

  defp resolve_network(changeset) do
    case get_field(changeset, :network_id) do
      network_id when is_integer(network_id) -> Repo.get(Network, network_id)
      _ -> nil
    end
  end
end

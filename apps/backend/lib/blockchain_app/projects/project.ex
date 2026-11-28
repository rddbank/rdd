defmodule BlockchainApp.Projects.Project do
  use Ecto.Schema
  import Ecto.Changeset

  alias BlockchainApp.Chains.Address
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Repo

  @derive {Jason.Encoder,
           only: [
             :id,
             :project_uid,
             :project_name,
             :description,
             :wallet_address,
             :currency_symbol,
             :network_id,
             :merchant_url,
             :min_amount,
             :max_amount,
             :finalization_time,
             :goal,
             :current_amount,
             :is_active,
             :created_at,
             :updated_at
           ]}

  schema "projects" do
    field :project_uid, Ecto.UUID
    field :project_name, :string
    field :description, :string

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

    field :merchant_url, :string
    field :min_amount, :decimal
    field :max_amount, :decimal
    field :finalization_time, :integer
    field :goal, :decimal
    field :current_amount, :decimal

    field :secret_key, :binary, redact: true
    field :signature, :string, virtual: true

    field :is_active, :boolean

    field :created_at, :utc_datetime_usec
    field :updated_at, :utc_datetime_usec
  end

  def changeset(project, attrs) do
    project
    |> cast(attrs, [
      :project_name,
      :description,
      :currency_symbol,
      :wallet_address,
      :network_id,
      :merchant_url,
      :min_amount,
      :max_amount,
      :finalization_time,
      :goal,
      :current_amount,
      :secret_key,
      :is_active
    ])
    |> validate_required([
      :project_name,
      :currency_symbol,
      :wallet_address,
      :network_id,
      :min_amount,
      :max_amount,
      :finalization_time
    ])
    |> validate_secret_key()
    |> validate_length(:project_name, max: 250)
    |> validate_length(:currency_symbol, max: 32)
    |> validate_length(:wallet_address, max: 200)
    |> validate_length(:merchant_url, max: 1000)
    |> validate_number(:min_amount, greater_than_or_equal_to: 0)
    |> validate_number(:max_amount, greater_than_or_equal_to: 0)
    |> validate_number(:finalization_time, greater_than: 0)
    |> validate_amount_bounds()
    |> validate_wallet_address()
    |> validate_change(:merchant_url, &validate_optional_absolute_url/2)
    |> foreign_key_constraint(:currency_symbol)
    |> foreign_key_constraint(:wallet_address)
    |> foreign_key_constraint(:network_id)
    |> unique_constraint(:project_uid)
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

  defp validate_secret_key(changeset) do
    case get_field(changeset, :secret_key) do
      nil ->
        changeset

      key when is_binary(key) and byte_size(key) >= 32 ->
        changeset

      _ ->
        add_error(changeset, :secret_key, "must be at least 32 bytes")
    end
  end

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

  defp validate_amount_bounds(changeset) do
    min_amount = get_field(changeset, :min_amount)
    max_amount = get_field(changeset, :max_amount)

    case {min_amount, max_amount} do
      {%Decimal{} = min, %Decimal{} = max} ->
        case Decimal.compare(max, min) do
          :lt -> add_error(changeset, :max_amount, "must be greater than or equal to min_amount")
          _ -> changeset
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

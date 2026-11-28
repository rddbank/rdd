defmodule BlockchainApp.Widgets.Widget do
  use Ecto.Schema
  import Ecto.Changeset

  alias BlockchainApp.Projects.Project

  @types ~w(payment_link pay_button paywall subscription)
  @billing_periods ~w(day week month year)

  @derive {Jason.Encoder,
           only: [
             :id,
             :widget_uid,
             :project_id,
             :type,
             :title,
             :description,
             :amount,
             :currency_symbol,
             :billing_period,
             :success_url,
             :failed_url,
             :callback_url,
             :content_url,
             :is_active,
             :created_at,
             :updated_at
           ]}

  schema "widgets" do
    field :widget_uid, :string
    field :type, :string, default: "payment_link"
    field :title, :string
    field :description, :string
    field :amount, :decimal
    field :currency_symbol, :string
    field :billing_period, :string
    field :success_url, :string
    field :failed_url, :string
    field :callback_url, :string
    field :content_url, :string
    field :is_active, :boolean, default: true

    belongs_to :project, Project, foreign_key: :project_id, type: :id, define_field: false

    field :project_id, :id

    belongs_to :currency, BlockchainApp.Currencies.Currency,
      foreign_key: :currency_symbol,
      references: :symbol,
      type: :string,
      define_field: false

    timestamps(type: :utc_datetime_usec, inserted_at: :created_at)
  end

  def types, do: @types
  def billing_periods, do: @billing_periods

  def generate_widget_uid do
    timestamp = System.system_time(:second)
    uuid = Ecto.UUID.generate() |> String.replace("-", "")
    "w_#{timestamp}_#{uuid}"
  end

  def changeset(widget, attrs) do
    widget
    |> cast(attrs, [
      :project_id,
      :type,
      :title,
      :description,
      :amount,
      :currency_symbol,
      :billing_period,
      :success_url,
      :failed_url,
      :callback_url,
      :content_url,
      :is_active
    ])
    |> normalize_blanks()
    |> put_change(:widget_uid, Map.get(attrs, :widget_uid) || generate_widget_uid())
    |> validate_required([:project_id, :type])
    |> validate_inclusion(:type, @types)
    |> validate_length(:widget_uid, max: 64)
    |> validate_length(:title, max: 250)
    |> validate_length(:description, max: 1000)
    |> validate_length(:currency_symbol, max: 32)
    |> validate_length(:billing_period, max: 20)
    |> validate_length(:success_url, max: 1000)
    |> validate_length(:failed_url, max: 1000)
    |> validate_length(:callback_url, max: 1000)
    |> validate_length(:content_url, max: 1000)
    |> validate_number(:amount, greater_than_or_equal_to: 0)
    |> validate_billing_period()
    |> validate_subscription_amount()
    |> validate_change(:success_url, &validate_optional_absolute_url/2)
    |> validate_change(:failed_url, &validate_optional_absolute_url/2)
    |> validate_change(:callback_url, &validate_optional_absolute_url/2)
    |> validate_change(:content_url, &validate_optional_absolute_url/2)
    |> foreign_key_constraint(:project_id)
    |> foreign_key_constraint(:currency_symbol)
    |> unique_constraint(:widget_uid)
  end

  @blank_fields ~w(title description currency_symbol billing_period success_url failed_url
                   callback_url content_url)a

  # Empty strings mean "unset" for optional fields; store NULL instead so
  # fallbacks (project currency/merchant_url) keep working.
  defp normalize_blanks(changeset) do
    Enum.reduce(@blank_fields, changeset, fn field, cs ->
      update_change(cs, field, fn
        value when is_binary(value) ->
          case String.trim(value) do
            "" -> nil
            trimmed -> trimmed
          end

        value ->
          value
      end)
    end)
  end

  defp validate_billing_period(changeset) do
    case get_field(changeset, :billing_period) do
      nil ->
        changeset

      period ->
        if period in @billing_periods do
          changeset
        else
          add_error(changeset, :billing_period, "is invalid")
        end
    end
  end

  # Recurring widgets need a fixed price and a billing period.
  defp validate_subscription_amount(changeset) do
    if get_field(changeset, :type) == "subscription" do
      validate_required(changeset, [:amount, :billing_period])
    else
      changeset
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
end

defmodule BlockchainApp.Transactions.TransactionLogEntry do
  use Ecto.Schema
  import Ecto.Changeset

  @levels ~w(debug info warn error blockchain)

  schema "transaction_log_entries" do
    field :transaction_id, :string
    field :level, :string, default: "info"
    field :message, :string

    timestamps(updated_at: false)
  end

  def levels, do: @levels

  def changeset(entry, attrs) do
    entry
    |> cast(attrs, [:transaction_id, :level, :message])
    |> validate_required([:transaction_id, :level, :message])
    |> validate_inclusion(:level, @levels)
    |> validate_length(:message, max: 2000)
    |> foreign_key_constraint(:transaction_id)
  end
end

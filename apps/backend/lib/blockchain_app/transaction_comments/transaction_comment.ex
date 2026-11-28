defmodule BlockchainApp.TransactionComments.TransactionComment do
  use Ecto.Schema
  import Ecto.Changeset

  schema "transaction_comments" do
    field :transaction_id, :string
    field :comment, :string
    field :user_name, :string
    field :is_public, :boolean, default: true

    timestamps()
  end

  @doc false
  def changeset(transaction_comment, attrs) do
    transaction_comment
    |> cast(attrs, [:transaction_id, :comment, :user_name, :is_public])
    |> validate_required([:transaction_id, :comment])
    |> validate_length(:comment, min: 1, max: 500)
  end
end

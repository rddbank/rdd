defmodule BlockchainApp.McpTokens.Token do
  use Ecto.Schema
  import Ecto.Changeset

  schema "mcp_tokens" do
    field :token_hash, :binary
    field :wallet_address, :string
    field :label, :string
    field :is_active, :boolean, default: true

    timestamps()
  end

  def changeset(token, attrs) do
    token
    |> cast(attrs, [:token_hash, :wallet_address, :label, :is_active])
    |> validate_required([:token_hash, :wallet_address])
    |> validate_length(:wallet_address, max: 200)
    |> validate_length(:label, max: 200)
    |> unique_constraint(:token_hash)
  end
end

defmodule BlockchainApp.Repo.Migrations.CreateMcpTokens do
  use Ecto.Migration

  def change do
    create table(:mcp_tokens) do
      add :token_hash, :binary, null: false
      add :wallet_address, :string, null: false
      add :label, :string
      add :is_active, :boolean, null: false, default: true

      timestamps()
    end

    create unique_index(:mcp_tokens, [:token_hash])
    create index(:mcp_tokens, [:wallet_address])
  end
end

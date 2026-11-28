defmodule BlockchainApp.Repo.Migrations.AddLanguageAndTitleToTransactions do
  use Ecto.Migration

  def change do
    alter table(:blockchain_transactions) do
      add :language, :string
      add :title, :string
    end
  end
end

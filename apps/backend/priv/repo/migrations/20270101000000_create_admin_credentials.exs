defmodule BlockchainApp.Repo.Migrations.CreateAdminCredentials do
  use Ecto.Migration

  def change do
    create table(:admin_credentials) do
      add :password_hash, :text, null: false

      timestamps()
    end
  end
end

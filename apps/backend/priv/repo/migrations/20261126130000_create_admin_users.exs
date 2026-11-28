defmodule BlockchainApp.Repo.Migrations.CreateAdminUsers do
  use Ecto.Migration

  def change do
    create table(:admin_users) do
      add :wallet_address, :string, null: false, size: 200
      add :display_name, :string, size: 200
      add :permissions, :integer, null: false, default: 0
      add :is_active, :boolean, null: false, default: true

      timestamps()
    end

    create unique_index(:admin_users, [:wallet_address])
    create index(:admin_users, [:is_active])
  end
end

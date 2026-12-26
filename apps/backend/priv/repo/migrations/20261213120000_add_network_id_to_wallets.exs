defmodule BlockchainApp.Repo.Migrations.AddNetworkIdToWallets do
  use Ecto.Migration

  def change do
    alter table(:wallet) do
      add :network_id, references(:networks, on_delete: :nilify_all)
    end

    create index(:wallet, [:network_id])
  end
end

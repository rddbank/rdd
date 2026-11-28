defmodule BlockchainApp.Repo.Migrations.AddIconsToCurrenciesAndNetworks do
  use Ecto.Migration

  def change do
    alter table(:currencies) do
      add :icon, :string
    end

    alter table(:networks) do
      add :icon, :string
    end
  end
end

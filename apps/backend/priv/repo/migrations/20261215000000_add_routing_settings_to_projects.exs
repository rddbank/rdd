defmodule BlockchainApp.Repo.Migrations.AddRoutingSettingsToProjects do
  use Ecto.Migration

  def change do
    alter table(:projects) do
      add :routing_settings, :map, null: false, default: %{}
    end
  end
end

defmodule BlockchainApp.Repo.Migrations.CreateAuthChallenges do
  use Ecto.Migration

  def change do
    create table(:auth_challenges) do
      add :address, :string, null: false
      add :challenge, :string, null: false, unique: true
      add :expires_at, :utc_datetime, null: false
      timestamps(type: :utc_datetime)
    end

    create index(:auth_challenges, [:address])
    create index(:auth_challenges, [:challenge], unique: true)
    create index(:auth_challenges, [:expires_at])
  end
end

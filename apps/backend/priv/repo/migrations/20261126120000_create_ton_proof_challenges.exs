defmodule BlockchainApp.Repo.Migrations.CreateTonProofChallenges do
  use Ecto.Migration

  def change do
    create table(:ton_proof_challenges, primary_key: false) do
      add :payload, :text, primary_key: true
      add :expires_at, :utc_datetime, null: false
      add :consumed_at, :utc_datetime

      timestamps(type: :utc_datetime)
    end

    create index(:ton_proof_challenges, [:expires_at])
    create index(:ton_proof_challenges, [:consumed_at])
  end
end

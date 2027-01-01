defmodule BlockchainApp.Repo.Migrations.CreateTransactionLogEntries do
  use Ecto.Migration

  def change do
    create table(:transaction_log_entries) do
      add :transaction_id,
          references(:blockchain_transactions,
            column: :id,
            type: :string,
            on_delete: :delete_all
          ),
          null: false

      add :level, :string, null: false, size: 20
      add :message, :text, null: false
      add :inserted_at, :utc_datetime_usec
    end

    create index(:transaction_log_entries, [:transaction_id, :inserted_at])

    create constraint(:transaction_log_entries, :transaction_log_entries_level_check,
             check: "level IN ('debug','info','warn','error','blockchain')"
           )
  end
end

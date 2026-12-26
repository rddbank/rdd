defmodule BlockchainApp.Repo.Migrations.NetworkEnvironments do
  use Ecto.Migration

  # Runs both environments (mainnet + testnet) side by side:
  # * networks gets one row per chain per environment via a composite
  #   (name, testnet) uniqueness instead of name alone;
  # * currencies gets a surrogate id primary key and is unique per
  #   (symbol, network_id), so e.g. "TON" can exist on TON mainnet and
  #   TON testnet at the same time;
  # * currency_symbol columns stop being database-level foreign keys:
  #   a symbol is only meaningful together with network_id, so currency
  #   resolution happens in code.
  def up do
    execute "UPDATE networks SET testnet = false WHERE testnet IS NULL"

    alter table(:networks) do
      modify :testnet, :boolean, null: false, default: false
    end

    drop unique_index(:networks, [:name])
    create unique_index(:networks, [:name, :testnet])

    for table <- ~w(projects services products blockchain_transactions widgets) do
      execute "ALTER TABLE #{table} DROP CONSTRAINT #{table}_currency_symbol_fkey"
    end

    execute "ALTER TABLE currencies DROP CONSTRAINT currencies_pkey"

    alter table(:currencies) do
      add :id, :bigserial
    end

    execute "ALTER TABLE currencies ADD CONSTRAINT currencies_pkey PRIMARY KEY (id)"
    create unique_index(:currencies, [:symbol, :network_id])
  end

  def down do
    drop index(:currencies, [:symbol, :network_id])
    execute "ALTER TABLE currencies DROP CONSTRAINT currencies_pkey"

    alter table(:currencies) do
      remove :id
    end

    execute "ALTER TABLE currencies ADD CONSTRAINT currencies_pkey PRIMARY KEY (symbol)"

    for {table, on_delete} <- [
          {"projects", "CASCADE"},
          {"services", "CASCADE"},
          {"products", "CASCADE"},
          {"blockchain_transactions", "SET NULL"},
          {"widgets", "SET NULL"}
        ] do
      execute """
      ALTER TABLE #{table}
      ADD CONSTRAINT #{table}_currency_symbol_fkey
      FOREIGN KEY (currency_symbol) REFERENCES currencies(symbol)
      ON DELETE #{on_delete}
      """
    end

    drop unique_index(:networks, [:name, :testnet])
    create unique_index(:networks, [:name])

    alter table(:networks) do
      modify :testnet, :boolean, null: true, default: nil
    end
  end
end

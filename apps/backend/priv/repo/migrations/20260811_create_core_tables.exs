defmodule BlockchainApp.Repo.Migrations.CreateCoreTables do
  use Ecto.Migration

  def change do
    execute "CREATE EXTENSION IF NOT EXISTS pgcrypto", "DROP EXTENSION IF EXISTS pgcrypto"

    create table(:networks) do
      add :name, :string, null: false, size: 100
      add :testnet, :boolean
    end

    create unique_index(:networks, [:name])

    create table(:currencies, primary_key: false) do
      add :symbol, :string, primary_key: true, null: false, size: 32
      add :name, :string, null: false, size: 200
      add :decimals, :integer, null: false
      add :contract_address, :string, size: 256
      add :network_id, references(:networks, on_delete: :delete_all)
      add :is_active, :boolean, null: false, default: true
    end

    create constraint(:currencies, :currencies_decimals_check,
             check: "decimals >= 0 AND decimals <= 30"
           )

    create index(:currencies, [:is_active])
    create index(:currencies, [:network_id])

    create table(:users) do
      add :email, :string, size: 200
    end

    create unique_index(:users, [:email])

    create table(:wallet) do
      add :user_id, references(:users, on_delete: :delete_all)
      add :address, :string, null: false, size: 200
    end

    create unique_index(:wallet, [:address])

    create table(:projects) do
      add :project_uid, :uuid, null: false, default: fragment("gen_random_uuid()")
      add :project_name, :string, null: false, size: 250
      add :description, :text

      add :currency_symbol,
          references(:currencies, column: :symbol, type: :string, on_delete: :delete_all),
          null: false

      add :wallet_address,
          references(:wallet, column: :address, type: :string, on_delete: :delete_all)

      add :network_id, references(:networks, on_delete: :restrict), null: false
      add :merchant_url, :string, size: 1000
      add :secret_key, :binary, null: false
      add :min_amount, :decimal, null: false, precision: 38, scale: 18
      add :max_amount, :decimal, null: false, precision: 38, scale: 18
      add :finalization_time, :integer, null: false
      add :goal, :decimal, precision: 38, scale: 18
      add :current_amount, :decimal, null: false, default: 0, precision: 38, scale: 18
      add :is_active, :boolean, null: false, default: true
      add :created_at, :timestamptz, default: fragment("now()")
      add :updated_at, :timestamptz, default: fragment("now()")
    end

    create constraint(:projects, :projects_min_amount_check, check: "min_amount >= 0")
    create constraint(:projects, :projects_max_amount_check, check: "max_amount >= 0")

    create constraint(:projects, :projects_finalization_time_check,
             check: "finalization_time > 0"
           )

    create constraint(:projects, :projects_goal_check, check: "goal >= 0")
    create constraint(:projects, :projects_current_amount_check, check: "current_amount >= 0")

    create index(:projects, [:network_id])
    create unique_index(:projects, [:project_uid])

    create table(:services) do
      add :service_uid, :string, null: false, size: 50
      add :title, :string, null: false, size: 250
      add :price, :decimal, null: false, precision: 38, scale: 18
      add :wallet_address, :string, null: false, size: 200

      add :currency_symbol,
          references(:currencies, column: :symbol, type: :string, on_delete: :delete_all),
          null: false

      add :network_id, references(:networks, on_delete: :restrict), null: false
      add :project_id, references(:projects, on_delete: :nilify_all)
      add :is_active, :boolean, null: false, default: true
      add :created_at, :timestamptz, default: fragment("now()")
      add :updated_at, :timestamptz, default: fragment("now()")
    end

    create constraint(:services, :services_price_check, check: "price >= 0")

    create index(:services, [:network_id])
    create index(:services, [:project_id])
    create unique_index(:services, [:service_uid])
    create index(:services, [:is_active])
    create index(:services, [:wallet_address])

    create table(:products) do
      add :product_uid, :string, null: false, size: 50
      add :title, :string, null: false, size: 250
      add :price, :decimal, null: false, precision: 38, scale: 18
      add :quantity, :integer, null: false, default: 0
      add :wallet_address, :string, null: false, size: 200

      add :currency_symbol,
          references(:currencies, column: :symbol, type: :string, on_delete: :delete_all),
          null: false

      add :network_id, references(:networks, on_delete: :restrict), null: false
      add :project_id, references(:projects, on_delete: :nilify_all)
      add :is_active, :boolean, null: false, default: true
      add :created_at, :timestamptz, default: fragment("now()")
      add :updated_at, :timestamptz, default: fragment("now()")
    end

    create constraint(:products, :products_price_check, check: "price >= 0")
    create constraint(:products, :products_quantity_check, check: "quantity >= 0")

    create unique_index(:products, [:product_uid])
    create index(:products, [:wallet_address])
    create index(:products, [:currency_symbol])
    create index(:products, [:network_id])
    create index(:products, [:project_id])
    create index(:products, [:is_active])

    create table(:widgets) do
      add :project_id, references(:projects, on_delete: :delete_all)
      add :amount, :decimal
    end

    create constraint(:widgets, :widgets_amount_check,
             check: "amount >= 0 AND amount <= 10000000000000"
           )

    create table(:blockchain_transactions, primary_key: false) do
      add :id, :string, primary_key: true, null: false, size: 200
      add :event_timestamp, :bigint, null: false
      add :wallet_address, :string, null: false, size: 500
      add :from_address, :string, size: 500
      add :project_id, references(:projects, on_delete: :nilify_all)
      add :service_id, references(:services, on_delete: :nilify_all)
      add :product_id, references(:products, on_delete: :nilify_all)

      add :currency_symbol,
          references(:currencies, column: :symbol, type: :string, on_delete: :nilify_all)

      add :network_id, references(:networks, on_delete: :nilify_all)
      add :tx_hash, :string, null: false, size: 256
      add :amount, :decimal, null: false, precision: 38, scale: 18
      add :expiration_time, :timestamptz, null: false
      add :created_at, :timestamptz, default: fragment("now()")
      add :success_url, :string, size: 1000
      add :failed_url, :string, size: 1000
      add :callback_url, :string, size: 1000
      add :merchant_url, :string, size: 1000
      add :status, :string, null: false, size: 30
      add :confirmations, :integer, default: 0
      add :updated_at, :timestamptz, default: fragment("now()")
    end

    create constraint(:blockchain_transactions, :blockchain_transactions_amount_check,
             check: "amount >= 0 AND amount <= 10000000000000"
           )

    create constraint(:blockchain_transactions, :blockchain_transactions_status_check,
             check: "status IN ('pending','confirmed','failed','reverted')"
           )

    create index(:blockchain_transactions, [:project_id])
    create index(:blockchain_transactions, [:service_id])
    create index(:blockchain_transactions, [:product_id])
    create index(:blockchain_transactions, [:currency_symbol])
    create index(:blockchain_transactions, [:wallet_address])
    create index(:blockchain_transactions, [:event_timestamp])
    create index(:blockchain_transactions, [:status])
    create index(:blockchain_transactions, [:network_id])
    create unique_index(:blockchain_transactions, [:tx_hash])

    create table(:transaction_comments) do
      add :transaction_id,
          references(:blockchain_transactions, column: :id, type: :string, on_delete: :delete_all)

      add :comment, :string, null: false
      add :user_name, :string
      add :is_public, :boolean, default: true

      timestamps()
    end

    create index(:transaction_comments, [:transaction_id])

    execute """
            CREATE OR REPLACE FUNCTION trg_set_updated_at()
            RETURNS TRIGGER AS $$
            BEGIN
               NEW.updated_at = now();
               RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;
            """,
            "DROP FUNCTION IF EXISTS trg_set_updated_at()"

    execute """
            CREATE OR REPLACE FUNCTION trg_protect_immutable_fields()
            RETURNS TRIGGER AS $$
            BEGIN
               IF OLD.id IS DISTINCT FROM NEW.id THEN
                   RAISE EXCEPTION 'Field "id" is immutable and cannot be changed';
               END IF;
               IF OLD.tx_hash IS DISTINCT FROM NEW.tx_hash THEN
                   RAISE EXCEPTION 'Field "tx_hash" is immutable and cannot be changed';
               END IF;
               IF OLD.event_timestamp IS DISTINCT FROM NEW.event_timestamp THEN
                   RAISE EXCEPTION 'Field "event_timestamp" is immutable and cannot be changed';
               END IF;
               IF OLD.wallet_address IS DISTINCT FROM NEW.wallet_address THEN
                   RAISE EXCEPTION 'Field "wallet_address" is immutable and cannot be changed';
               END IF;
               -- from_address can be set once if it was NULL
               IF OLD.from_address IS NOT NULL AND OLD.from_address IS DISTINCT FROM NEW.from_address THEN
                   RAISE EXCEPTION 'Field "from_address" can only be set once and cannot be changed after that';
               END IF;
               IF OLD.amount IS DISTINCT FROM NEW.amount THEN
                   RAISE EXCEPTION 'Field "amount" is immutable and cannot be changed';
               END IF;
               IF OLD.expiration_time IS DISTINCT FROM NEW.expiration_time THEN
                   RAISE EXCEPTION 'Field "expiration_time" is immutable and cannot be changed';
               END IF;
               IF OLD.project_id IS DISTINCT FROM NEW.project_id THEN
                   RAISE EXCEPTION 'Field "project_id" is immutable and cannot be changed';
               END IF;
               IF OLD.service_id IS DISTINCT FROM NEW.service_id THEN
                   RAISE EXCEPTION 'Field "service_id" is immutable and cannot be changed';
               END IF;
               IF OLD.product_id IS DISTINCT FROM NEW.product_id THEN
                   RAISE EXCEPTION 'Field "product_id" is immutable and cannot be changed';
               END IF;
               IF OLD.currency_symbol IS DISTINCT FROM NEW.currency_symbol THEN
                   RAISE EXCEPTION 'Field "currency_symbol" is immutable and cannot be changed';
               END IF;
               IF OLD.network_id IS DISTINCT FROM NEW.network_id THEN
                   RAISE EXCEPTION 'Field "network_id" is immutable and cannot be changed';
               END IF;
               IF OLD.created_at IS DISTINCT FROM NEW.created_at THEN
                   RAISE EXCEPTION 'Field "created_at" is immutable and cannot be changed';
               END IF;
               IF OLD.language IS DISTINCT FROM NEW.language THEN
                   RAISE EXCEPTION 'Field "language" is immutable and cannot be changed';
               END IF;
               IF OLD.title IS DISTINCT FROM NEW.title THEN
                   RAISE EXCEPTION 'Field "title" is immutable and cannot be changed';
               END IF;
               RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;
            """,
            "DROP FUNCTION IF EXISTS trg_protect_immutable_fields()"

    execute """
            CREATE TRIGGER trg_services_updated_at
            BEFORE UPDATE ON services
            FOR EACH ROW EXECUTE FUNCTION trg_set_updated_at();
            """,
            "DROP TRIGGER IF EXISTS trg_services_updated_at ON services"

    execute """
            CREATE TRIGGER trg_projects_updated_at
            BEFORE UPDATE ON projects
            FOR EACH ROW EXECUTE FUNCTION trg_set_updated_at();
            """,
            "DROP TRIGGER IF EXISTS trg_projects_updated_at ON projects"

    execute """
            CREATE TRIGGER trg_products_updated_at
            BEFORE UPDATE ON products
            FOR EACH ROW EXECUTE FUNCTION trg_set_updated_at();
            """,
            "DROP TRIGGER IF EXISTS trg_products_updated_at ON products"

    execute """
            CREATE TRIGGER trg_transactions_updated_at
            BEFORE UPDATE ON blockchain_transactions
            FOR EACH ROW EXECUTE FUNCTION trg_set_updated_at();
            """,
            "DROP TRIGGER IF EXISTS trg_transactions_updated_at ON blockchain_transactions"

    execute """
            CREATE TRIGGER trg_protect_blockchain_tx_immutable
            BEFORE UPDATE ON blockchain_transactions
            FOR EACH ROW EXECUTE FUNCTION trg_protect_immutable_fields();
            """,
            "DROP TRIGGER IF EXISTS trg_protect_blockchain_tx_immutable ON blockchain_transactions"
  end
end

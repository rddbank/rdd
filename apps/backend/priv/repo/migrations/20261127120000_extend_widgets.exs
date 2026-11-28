defmodule BlockchainApp.Repo.Migrations.ExtendWidgets do
  use Ecto.Migration

  def up do
    alter table(:widgets) do
      add :widget_uid, :string, size: 64
      add :type, :string, size: 30, default: "payment_link"
      add :title, :string, size: 250
      add :description, :string, size: 1000
      add :billing_period, :string, size: 20

      add :currency_symbol,
          references(:currencies, column: :symbol, type: :string, on_delete: :nilify_all)

      add :success_url, :string, size: 1000
      add :failed_url, :string, size: 1000
      add :callback_url, :string, size: 1000
      add :content_url, :string, size: 1000

      add :is_active, :boolean, null: false, default: true
      add :created_at, :timestamptz
      add :updated_at, :timestamptz
    end

    # Backfill public ids and timestamps for widgets created before this migration.
    execute("""
    UPDATE widgets
    SET widget_uid = 'w_' || id::text || '_' || md5(random()::text || clock_timestamp()::text),
        created_at = COALESCE(created_at, now()),
        updated_at = COALESCE(updated_at, now())
    WHERE widget_uid IS NULL
    """)

    alter table(:widgets) do
      modify :widget_uid, :string, size: 64, null: false
      modify :created_at, :timestamptz, null: false, default: fragment("now()")
      modify :updated_at, :timestamptz, null: false, default: fragment("now()")
    end

    create unique_index(:widgets, [:widget_uid])
    create index(:widgets, [:project_id])
    create index(:widgets, [:type])
    create index(:widgets, [:is_active])
  end

  def down do
    drop index(:widgets, [:is_active])
    drop index(:widgets, [:type])
    drop index(:widgets, [:project_id])
    drop unique_index(:widgets, [:widget_uid])

    alter table(:widgets) do
      remove :widget_uid
      remove :type
      remove :title
      remove :description
      remove :billing_period
      remove :currency_symbol
      remove :success_url
      remove :failed_url
      remove :callback_url
      remove :content_url
      remove :is_active
      remove :created_at
      remove :updated_at
    end
  end
end

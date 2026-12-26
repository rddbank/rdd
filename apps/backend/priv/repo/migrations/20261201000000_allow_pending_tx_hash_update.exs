defmodule BlockchainApp.Repo.Migrations.AllowPendingTxHashUpdate do
  use Ecto.Migration

  # tx_hash is seeded with a "pending-<uuid>" placeholder at creation time
  # (the column is NOT NULL with a unique index). The on-chain status checker
  # must be able to replace that placeholder with the real transaction hash
  # once the payment is detected, so the immutability guard only applies once
  # a real hash has been stored.
  def up do
    execute """
    CREATE OR REPLACE FUNCTION trg_protect_immutable_fields()
    RETURNS TRIGGER AS $$
    BEGIN
       IF OLD.id IS DISTINCT FROM NEW.id THEN
           RAISE EXCEPTION 'Field "id" is immutable and cannot be changed';
       END IF;
       IF OLD.tx_hash IS DISTINCT FROM NEW.tx_hash
          AND OLD.tx_hash NOT LIKE 'pending-%' THEN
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
    """
  end

  def down do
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
    """
  end
end

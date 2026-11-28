defmodule BlockchainAppWeb.TransactionEventsTest do
  use ExUnit.Case, async: false

  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainAppWeb.TransactionEvents

  defp sample_tx(overrides \\ %{}) do
    Map.merge(
      %BlockchainTransaction{
        id: "tx-123",
        status: "pending",
        amount: Decimal.new("10"),
        currency_symbol: "TON",
        network_id: 1,
        event_timestamp: 1_700_000_000,
        tx_hash: "hash",
        wallet_address: "0:abc",
        from_address: nil,
        project_id: 42,
        confirmations: 0,
        updated_at: ~U[2026-01-01 00:00:00Z]
      },
      Map.new(overrides, fn {k, v} -> {k, v} end)
    )
  end

  describe "topic helpers" do
    test "topic_for_project" do
      assert TransactionEvents.topic_for_project(7) == "transactions:project:7"
    end

    test "topic_for_transaction" do
      assert TransactionEvents.topic_for_transaction("abc") == "transactions:tx:abc"
    end
  end

  describe "broadcast_updated/1" do
    test "broadcasts to project and transaction topics" do
      project_topic = TransactionEvents.topic_for_project(42)
      tx_topic = TransactionEvents.topic_for_transaction("tx-123")

      Phoenix.PubSub.subscribe(BlockchainApp.PubSub, project_topic)
      Phoenix.PubSub.subscribe(BlockchainApp.PubSub, tx_topic)

      TransactionEvents.broadcast_updated(sample_tx())

      assert_receive %Phoenix.Socket.Broadcast{payload: payload}
      assert payload.event == "transaction_updated"
      assert payload.transaction.id == "tx-123"
      assert payload.transaction.status == "pending"
      assert payload.transaction.project_id == 42

      assert_receive %Phoenix.Socket.Broadcast{payload: payload2}
      assert payload2.transaction.id == "tx-123"
    end
  end
end

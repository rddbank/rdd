defmodule BlockchainAppWeb.TransactionEvents do
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainAppWeb.Endpoint

  def broadcast_updated(%BlockchainTransaction{} = tx) do
    payload = %{
      event: "transaction_updated",
      transaction: %{
        id: tx.id,
        status: tx.status,
        amount: tx.amount,
        currency_symbol: tx.currency_symbol,
        network_id: tx.network_id,
        event_timestamp: tx.event_timestamp,
        tx_hash: tx.tx_hash,
        wallet_address: tx.wallet_address,
        from_address: tx.from_address,
        project_id: tx.project_id,
        confirmations: tx.confirmations,
        updated_at: tx.updated_at
      }
    }

    Endpoint.broadcast(topic_for_project(tx.project_id), "tx_updated", payload)
    Endpoint.broadcast(topic_for_transaction(tx.id), "tx_updated", payload)
  end

  def topic_for_project(project_id) when is_integer(project_id),
    do: "transactions:project:#{project_id}"

  def topic_for_transaction(tx_id) when is_binary(tx_id),
    do: "transactions:tx:#{tx_id}"
end

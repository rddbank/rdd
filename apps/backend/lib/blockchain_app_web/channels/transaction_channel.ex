defmodule BlockchainAppWeb.TransactionChannel do
  use BlockchainAppWeb, :channel

  @impl true
  def join("transactions:project:" <> project_id, _payload, socket) do
    if valid_integer_string?(project_id) do
      {:ok, assign(socket, :subscription, {:project, project_id})}
    else
      {:error, %{reason: "invalid_project_id"}}
    end
  end

  def join("transactions:tx:" <> tx_id, _payload, socket) do
    if valid_topic_value?(tx_id) do
      {:ok, assign(socket, :subscription, {:transaction, tx_id})}
    else
      {:error, %{reason: "invalid_transaction_id"}}
    end
  end

  def join("transactions:" <> _unsupported, _payload, _socket) do
    {:error, %{reason: "unsupported_topic"}}
  end

  defp valid_integer_string?(value) when is_binary(value) do
    case Integer.parse(value) do
      {_, ""} -> true
      _ -> false
    end
  end

  defp valid_topic_value?(value) when is_binary(value) do
    value != "" and String.length(value) <= 200
  end
end

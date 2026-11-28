defmodule BlockchainAppWeb.TransactionChannelTest do
  use ExUnit.Case, async: true

  alias BlockchainAppWeb.TransactionChannel

  defp socket, do: %Phoenix.Socket{assigns: %{}}

  describe "join/3" do
    test "joins a valid project topic" do
      assert {:ok, socket} =
               TransactionChannel.join("transactions:project:123", %{}, socket())

      assert socket.assigns[:subscription] == {:project, "123"}
    end

    test "rejects project topic with non-integer id" do
      assert {:error, %{reason: "invalid_project_id"}} =
               TransactionChannel.join("transactions:project:abc", %{}, socket())
    end

    test "joins a valid transaction topic" do
      assert {:ok, socket} =
               TransactionChannel.join("transactions:tx:tx-abc", %{}, socket())

      assert socket.assigns[:subscription] == {:transaction, "tx-abc"}
    end

    test "rejects empty transaction id" do
      # "transactions:tx:" with empty id — topic pattern still matches
      assert {:error, %{reason: "invalid_transaction_id"}} =
               TransactionChannel.join("transactions:tx:", %{}, socket())
    end

    test "rejects too long transaction id" do
      long_id = String.duplicate("a", 201)

      assert {:error, %{reason: "invalid_transaction_id"}} =
               TransactionChannel.join("transactions:tx:#{long_id}", %{}, socket())
    end

    test "rejects unsupported topics" do
      assert {:error, %{reason: "unsupported_topic"}} =
               TransactionChannel.join("transactions:other", %{}, socket())
    end
  end
end

defmodule BlockchainApp.Transactions.OnchainStatusCheckerTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainApp.Transactions.OnchainStatusChecker
  alias BlockchainApp.Repo

  describe "check/1" do
    test "returns the transaction unchanged when status is not pending" do
      tx = %BlockchainTransaction{id: "tx1", status: "confirmed"}
      assert {:ok, ^tx} = OnchainStatusChecker.check(tx)

      tx = %BlockchainTransaction{id: "tx2", status: "failed"}
      assert {:ok, ^tx} = OnchainStatusChecker.check(tx)
    end

    test "returns error for unknown currency" do
      tx = %BlockchainTransaction{
        id: "tx3",
        status: "pending",
        currency_symbol: "NOPE",
        network_id: nil
      }

      assert {:error, {:unknown_currency, "NOPE"}} = OnchainStatusChecker.check(tx)
    end

    test "returns error when currency network does not match tx network" do
      ton_network = insert_network(%{"name" => "TON"})
      other_network = insert_network(%{"name" => "Ethereum"})
      currency = insert_currency(%{"symbol" => "USDT", "network_id" => ton_network.id})

      tx = %BlockchainTransaction{
        id: "tx4",
        status: "pending",
        currency_symbol: currency.symbol,
        network_id: other_network.id
      }

      assert {:error, {:currency_network_mismatch, "USDT"}} = OnchainStatusChecker.check(tx)
    end

    test "returns error for unsupported network" do
      bitcoin = insert_network(%{"name" => "Bitcoin", "testnet" => false})

      {:ok, _currency} =
        %Currency{}
        |> Currency.changeset(%{
          "symbol" => "BTC",
          "name" => "Bitcoin",
          "decimals" => 8,
          "network_id" => bitcoin.id,
          "is_active" => true
        })
        |> Repo.insert()

      tx = %BlockchainTransaction{
        id: "tx5",
        status: "pending",
        currency_symbol: "BTC",
        network_id: bitcoin.id
      }

      assert {:error, {:unsupported_network, "Bitcoin"}} = OnchainStatusChecker.check(tx)
    end

    test "marks expired pending transaction as failed when the check cannot complete" do
      project = insert_project()

      other_network = insert_network(%{"name" => "Ethereum"})

      insert_currency(%{
        "symbol" => "ETH",
        "name" => "Ethereum",
        "network" => other_network
      })

      now = System.system_time(:second)

      tx =
        insert_transaction(project, %{
          "currency_symbol" => "ETH",
          "event_timestamp" => now - 7200,
          "expiration_time" => DateTime.from_unix!(now - 3600, :second)
        })

      assert {:ok, updated} = OnchainStatusChecker.check(tx)
      assert updated.status == "failed"
    end

    test "keeps unexpired pending transaction pending when the check cannot complete" do
      project = insert_project()

      other_network = insert_network(%{"name" => "Ethereum"})

      insert_currency(%{
        "symbol" => "ETH",
        "name" => "Ethereum",
        "network" => other_network
      })

      tx =
        insert_transaction(project, %{
          "currency_symbol" => "ETH"
        })

      assert {:error, {:currency_network_mismatch, "ETH"}} = OnchainStatusChecker.check(tx)
    end
  end
end

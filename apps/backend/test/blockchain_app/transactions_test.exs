defmodule BlockchainApp.TransactionsTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Transactions
  alias BlockchainApp.Transactions.BlockchainTransaction

  setup do
    project = insert_project()
    {:ok, project: project}
  end

  describe "list_transactions/0 and get_transaction/1" do
    test "returns all transactions", %{project: project} do
      tx = insert_transaction(project)
      assert tx.id in Enum.map(Transactions.list_transactions(), & &1.id)
    end

    test "get_transaction returns nil for unknown id" do
      assert Transactions.get_transaction("nope") == nil
    end

    test "get_transaction returns the transaction" do
      project = insert_project()
      tx = insert_transaction(project)
      assert %BlockchainTransaction{id: id} = Transactions.get_transaction(tx.id)
      assert id == tx.id
    end
  end

  describe "create_transaction/1" do
    test "creates a transaction from attrs" do
      project = insert_project()
      attrs = transaction_attrs(project)

      assert {:ok, tx} = Transactions.create_transaction(attrs)
      assert tx.id == attrs["id"]
      assert tx.status == "pending"
    end

    test "returns error changeset for invalid attrs" do
      assert {:error, changeset} = Transactions.create_transaction(%{})
      refute changeset.valid?
    end
  end

  describe "sum_confirmed_between/3" do
    test "sums only confirmed transactions in range", %{project: project} do
      now = System.system_time(:second)

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("10"),
        "event_timestamp" => now - 100,
        "expiration_time" => DateTime.from_unix!(now + 1000, :second)
      })

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("5.5"),
        "event_timestamp" => now - 50,
        "expiration_time" => DateTime.from_unix!(now + 1000, :second)
      })

      insert_transaction(project, %{
        "status" => "pending",
        "amount" => Decimal.new("100"),
        "event_timestamp" => now - 50,
        "expiration_time" => DateTime.from_unix!(now + 1000, :second)
      })

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("1000"),
        "event_timestamp" => now - 10_000,
        "expiration_time" => DateTime.from_unix!(now - 5000, :second)
      })

      assert Decimal.equal?(
               Transactions.sum_confirmed_between(project.id, now - 200, now),
               Decimal.new("15.5")
             )
    end

    test "supports open ranges", %{project: project} do
      now = System.system_time(:second)

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("7"),
        "event_timestamp" => now - 100,
        "expiration_time" => DateTime.from_unix!(now + 1000, :second)
      })

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("3"),
        "event_timestamp" => now + 500,
        "expiration_time" => DateTime.from_unix!(now + 2000, :second)
      })

      # from only: excludes future tx
      assert Decimal.equal?(
               Transactions.sum_confirmed_between(project.id, now - 200, nil),
               Decimal.new("10")
             )

      # to only: excludes past-boundary? includes both since to=now+1000 covers both? second is now+500 <= now+1000 → 10
      assert Decimal.equal?(
               Transactions.sum_confirmed_between(project.id, nil, now + 1000),
               Decimal.new("10")
             )

      # nil/nil sums everything confirmed
      assert Decimal.equal?(
               Transactions.sum_confirmed_between(project.id, nil, nil),
               Decimal.new("10")
             )
    end

    test "returns zero decimal when no confirmed transactions", %{project: project} do
      assert Decimal.equal?(
               Transactions.sum_confirmed_between(project.id, 0, 9_999_999_999),
               Decimal.new(0)
             )
    end
  end

  describe "stats_for_project/3" do
    test "aggregates counts and sums", %{project: project} do
      now = System.system_time(:second)

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("10"),
        "event_timestamp" => now - 100
      })

      insert_transaction(project, %{
        "status" => "failed",
        "amount" => Decimal.new("20"),
        "event_timestamp" => now - 90
      })

      insert_transaction(project, %{
        "status" => "reverted",
        "amount" => Decimal.new("30"),
        "event_timestamp" => now - 80
      })

      insert_transaction(project, %{
        "status" => "pending",
        "amount" => Decimal.new("40"),
        "event_timestamp" => now - 70
      })

      stats = Transactions.stats_for_project(project.id, now - 200, now)

      assert stats.total_count == 4
      assert Decimal.equal?(stats.total_sum, Decimal.new("100"))
      assert stats.success_count == 1
      assert stats.failed_count == 2
    end

    test "respects time bounds", %{project: project} do
      now = System.system_time(:second)

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("10"),
        "event_timestamp" => now - 5000
      })

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("20"),
        "event_timestamp" => now - 10
      })

      stats = Transactions.stats_for_project(project.id, now - 100, now)
      assert stats.total_count == 1
      assert Decimal.equal?(stats.total_sum, Decimal.new("20"))
    end

    test "open ranges work", %{project: project} do
      now = System.system_time(:second)

      insert_transaction(project, %{"status" => "confirmed", "event_timestamp" => now - 10})

      assert %{total_count: 1} = Transactions.stats_for_project(project.id, nil, nil)
      assert %{total_count: 0} = Transactions.stats_for_project(project.id, now + 100, now + 200)
    end

    test "returns zeros for project without transactions", %{project: project} do
      stats = Transactions.stats_for_project(project.id, nil, nil)

      assert stats == %{
               total_count: 0,
               total_sum: Decimal.new(0),
               success_count: 0,
               failed_count: 0
             }
    end
  end
end

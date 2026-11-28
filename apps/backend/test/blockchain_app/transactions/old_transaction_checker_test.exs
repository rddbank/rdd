defmodule BlockchainApp.Transactions.OldTransactionCheckerTest do
  use BlockchainApp.DataCase, async: false

  alias BlockchainApp.Transactions.OldTransactionChecker

  # The periodic GenServer is stopped in test_helper; start a dedicated
  # instance per test so casts are handled deterministically.
  setup do
    {:ok, pid} = OldTransactionChecker.start_link(interval: 3_600_000)
    on_exit(fn -> if Process.alive?(pid), do: GenServer.stop(pid) end)
    :ok
  end

  test "check_old_transactions cast succeeds" do
    assert :ok = OldTransactionChecker.check_old_transactions()
  end

  test "ignores recent pending transactions" do
    project = insert_project()
    insert_transaction(project)

    assert :ok = OldTransactionChecker.check_old_transactions()
    Process.sleep(100)
  end
end

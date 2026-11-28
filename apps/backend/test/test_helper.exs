ExUnit.start()

# The periodic checker would enqueue real TON API calls for old pending
# transactions; keep it out of the test suite.
case Supervisor.terminate_child(
       BlockchainApp.Supervisor,
       BlockchainApp.Transactions.OldTransactionChecker
     ) do
  :ok -> :ok
  {:error, :not_found} -> :ok
  _ -> :ok
end

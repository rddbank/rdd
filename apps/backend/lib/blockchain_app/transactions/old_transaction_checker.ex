defmodule BlockchainApp.Transactions.OldTransactionChecker do
  @moduledoc """
  GenServer to periodically check old pending transactions and update their status.
  Transactions older than 30 minutes are checked against the blockchain before marking as failed.
  Uses RateLimitedQueue to avoid spamming the TON API.
  """

  use GenServer
  require Logger

  alias BlockchainApp.Repo
  alias BlockchainApp.Transactions
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainApp.Transactions.OnchainStatusChecker
  alias BlockchainApp.Transactions.RateLimitedQueue

  # Check every minute
  @check_interval 60_000
  # 30 minutes in seconds
  @old_transaction_threshold 30 * 60

  defstruct last_check: nil

  # Client API

  def start_link(opts \\ []) do
    GenServer.start_link(__MODULE__, opts, name: __MODULE__)
  end

  @doc """
  Manually trigger a check of old transactions
  """
  def check_old_transactions do
    GenServer.cast(__MODULE__, :check_old_transactions)
  end

  # Server Callbacks

  @impl true
  def init(opts) do
    interval = Keyword.get(opts, :interval, @check_interval)

    # Schedule first check
    schedule_check(interval)

    Logger.info("OldTransactionChecker started with interval #{interval}ms")
    {:ok, %__MODULE__{}}
  end

  @impl true
  def handle_cast(:check_old_transactions, state) do
    run_old_transaction_check()
    {:noreply, %{state | last_check: DateTime.utc_now()}}
  end

  @impl true
  def handle_info(:check_old_transactions, state) do
    run_old_transaction_check()
    schedule_check(@check_interval)
    {:noreply, %{state | last_check: DateTime.utc_now()}}
  end

  # Private functions

  defp schedule_check(interval) do
    Process.send_after(self(), :check_old_transactions, interval)
  end

  defp run_old_transaction_check do
    Logger.info("Checking for old pending transactions...")

    old_transactions = find_old_pending_transactions()
    count = length(old_transactions)

    if count > 0 do
      Logger.info("Found #{count} old pending transactions to check")

      Enum.each(old_transactions, fn tx ->
        Logger.debug(
          "Enqueuing transaction #{tx.id} for status check (created at #{tx.event_timestamp})"
        )

        enqueue_transaction_check(tx)
      end)
    else
      Logger.debug("No old pending transactions found")
    end
  end

  defp find_old_pending_transactions do
    threshold_time = System.system_time(:second) - @old_transaction_threshold
    now = DateTime.utc_now()

    import Ecto.Query

    query =
      from t in BlockchainTransaction,
        where: t.status == "pending",
        where: t.event_timestamp < ^threshold_time or t.expiration_time < ^now,
        limit: 100,
        order_by: [asc: t.event_timestamp]

    Repo.all(query)
  rescue
    e ->
      Logger.error("Error finding old pending transactions: #{inspect(e)}")
      []
  end

  defp enqueue_transaction_check(%BlockchainTransaction{} = tx) do
    # Create a closure that checks this specific transaction
    task = fn ->
      Logger.info(
        "Processing old transaction check: tx_id=#{tx.id}, wallet=#{tx.wallet_address}, amount=#{tx.amount}"
      )

      case OnchainStatusChecker.check(tx) do
        {:ok, updated_tx} ->
          Logger.info("Old transaction #{tx.id} status updated to #{updated_tx.status}")

        {:error, reason} ->
          Logger.error("Failed to check old transaction #{tx.id}: #{inspect(reason)}")
      end
    end

    case RateLimitedQueue.enqueue(task) do
      :ok ->
        Logger.info("Successfully enqueued transaction #{tx.id} for status check")

        Transactions.log_event(
          tx.id,
          "blockchain",
          "enqueued for periodic on-chain check"
        )

      {:error, :full} ->
        Logger.warning("RateLimitedQueue is full, transaction #{tx.id} will be checked later")

        Transactions.log_event(
          tx.id,
          "warn",
          "status check deferred: rate limit queue full"
        )
    end
  end
end

defmodule BlockchainApp.Transactions do
  import Ecto.Query, warn: false
  alias BlockchainApp.Repo
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainApp.Transactions.TransactionLogEntry

  def list_transactions, do: Repo.all(BlockchainTransaction)

  def get_transaction(id), do: Repo.get(BlockchainTransaction, id)

  @doc """
  Append a levelled entry to a transaction's isolated log.
  Levels: debug, info, warn, error, blockchain. Logging failures are
  returned as errors and never raise, so instrumentation cannot break
  the transaction flow.
  """
  def log_event(transaction_id, level, message) when is_binary(transaction_id) do
    %TransactionLogEntry{}
    |> TransactionLogEntry.changeset(%{
      transaction_id: transaction_id,
      level: to_string(level),
      message: to_string(message)
    })
    |> Repo.insert()
  rescue
    e -> {:error, e}
  end

  @doc "All log entries for a transaction, oldest first."
  def list_log(transaction_id) when is_binary(transaction_id) do
    Repo.all(
      from(e in TransactionLogEntry,
        where: e.transaction_id == ^transaction_id,
        order_by: [asc: e.inserted_at, asc: e.id]
      )
    )
  end

  def create_transaction(attrs \\ %{}) do
    %BlockchainTransaction{}
    |> BlockchainTransaction.changeset(attrs)
    |> Repo.insert()
  end

  @doc """
  Sum confirmed transactions for a project between two epoch-second timestamps.
  Returns a Decimal (zero if none).
  """
  def sum_confirmed_between(project_id, from_ts, to_ts) do
    import Ecto.Query, only: [from: 2]

    base_query =
      from(t in BlockchainTransaction,
        where: t.project_id == ^project_id and t.status == "confirmed"
      )

    query =
      base_query
      |> case do
        q when is_integer(from_ts) and is_integer(to_ts) ->
          from(t in q,
            where: t.event_timestamp >= ^from_ts and t.event_timestamp <= ^to_ts,
            select: sum(t.amount)
          )

        q when is_nil(from_ts) and is_integer(to_ts) ->
          from(t in q, where: t.event_timestamp <= ^to_ts, select: sum(t.amount))

        q when is_integer(from_ts) and is_nil(to_ts) ->
          from(t in q, where: t.event_timestamp >= ^from_ts, select: sum(t.amount))

        q ->
          from(t in q, select: sum(t.amount))
      end

    Repo.one(query)
    |> case do
      nil -> Decimal.new(0)
      v -> v
    end
  end

  @doc """
  Return statistics for a project between two epoch-second timestamps.
  Returns a map with counts and sums:
    %{total_count: integer, total_sum: Decimal, success_count: integer, failed_count: integer}
  `from_ts` or `to_ts` can be nil to indicate open range.
  """
  def stats_for_project(project_id, from_ts, to_ts) do
    import Ecto.Query, only: [from: 2]

    base =
      from(t in BlockchainTransaction,
        where: t.project_id == ^project_id
      )

    between_clause =
      case {from_ts, to_ts} do
        {nil, nil} ->
          base

        {nil, to} when is_integer(to) ->
          from(t in base, where: t.event_timestamp <= ^to)

        {from, nil} when is_integer(from) ->
          from(t in base, where: t.event_timestamp >= ^from)

        {from, to} when is_integer(from) and is_integer(to) ->
          from(t in base, where: t.event_timestamp >= ^from and t.event_timestamp <= ^to)
      end

    total_count =
      from(t in between_clause, select: count(t.id))
      |> Repo.one()

    total_sum =
      from(t in between_clause, select: sum(t.amount))
      |> Repo.one()

    success_count =
      from(t in between_clause, where: t.status == "confirmed", select: count(t.id))
      |> Repo.one()

    failed_count =
      from(t in between_clause, where: t.status in ["failed", "reverted"], select: count(t.id))
      |> Repo.one()

    %{
      total_count: total_count || 0,
      total_sum: total_sum || Decimal.new(0),
      success_count: success_count || 0,
      failed_count: failed_count || 0
    }
  end
end

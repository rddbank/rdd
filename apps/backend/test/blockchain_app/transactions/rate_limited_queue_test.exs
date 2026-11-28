defmodule BlockchainApp.Transactions.RateLimitedQueueTest do
  use ExUnit.Case, async: false

  alias BlockchainApp.Transactions.RateLimitedQueue

  # The queue is started by the application; tests share the named instance.

  test "status returns queue metrics" do
    assert %{queue_size: size, processing: processing} = RateLimitedQueue.status()
    assert is_integer(size) and size >= 0
    assert is_boolean(processing)
  end

  test "executes enqueued tasks" do
    test_pid = self()

    assert :ok =
             RateLimitedQueue.enqueue(fn ->
               send(test_pid, {:task_executed, System.unique_integer()})
             end)

    assert_receive {:task_executed, _}, 5_000
  end

  test "multiple tasks all execute" do
    test_pid = self()

    for i <- 1..3 do
      assert :ok = RateLimitedQueue.enqueue(fn -> send(test_pid, {:ran, i}) end)
    end

    for i <- 1..3 do
      assert_receive {:ran, ^i}, 5_000
    end
  end

  test "failing tasks do not crash the queue" do
    assert :ok =
             RateLimitedQueue.enqueue(fn ->
               raise "boom"
             end)

    # Queue keeps working afterwards
    test_pid = self()

    assert :ok = RateLimitedQueue.enqueue(fn -> send(test_pid, :still_alive) end)
    assert_receive :still_alive, 5_000
  end
end

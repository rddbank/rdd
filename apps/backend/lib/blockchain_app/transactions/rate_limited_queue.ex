defmodule BlockchainApp.Transactions.RateLimitedQueue do
  @moduledoc """
  GenServer for rate-limited TON API requests.
  Ensures maximum 1 request per second to avoid spamming the API.
  """

  use GenServer
  require Logger

  # 1 second between requests
  @default_interval 1000
  @max_queue_size 1000

  defstruct queue: :queue.new(),
            timer: nil,
            interval: @default_interval,
            processing: false

  # Client API

  def start_link(opts \\ []) do
    GenServer.start_link(__MODULE__, opts, name: __MODULE__)
  end

  @doc """
  Add a task to the queue. Task should be a function that takes no arguments.
  Returns :ok if enqueued, {:error, :full} if queue is full.
  """
  def enqueue(task) when is_function(task, 0) do
    GenServer.call(__MODULE__, {:enqueue, task})
  end

  @doc """
  Get current queue size and status
  """
  def status do
    GenServer.call(__MODULE__, :status)
  end

  # Server Callbacks

  @impl true
  def init(opts) do
    interval = Keyword.get(opts, :interval, @default_interval)
    state = %__MODULE__{interval: interval}
    {:ok, state}
  end

  @impl true
  def handle_call({:enqueue, task}, _from, %__MODULE__{queue: queue} = state) do
    if :queue.len(queue) >= @max_queue_size do
      Logger.warning("RateLimitedQueue: queue full (#{@max_queue_size} items), rejecting task")
      {:reply, {:error, :full}, state}
    else
      new_queue = :queue.in(task, queue)
      Logger.debug("RateLimitedQueue: task enqueued, queue size: #{:queue.len(new_queue)}")
      new_state = maybe_start_processing(%__MODULE__{state | queue: new_queue})
      {:reply, :ok, new_state}
    end
  end

  @impl true
  def handle_call(:status, _from, %__MODULE__{queue: queue, processing: processing} = state) do
    {:reply, %{queue_size: :queue.len(queue), processing: processing}, state}
  end

  @impl true
  def handle_info(:process_next, %__MODULE__{queue: queue, processing: true} = state) do
    case :queue.out(queue) do
      {{:value, task}, new_queue} ->
        Logger.debug(
          "RateLimitedQueue: processing next task, queue size: #{:queue.len(new_queue)}"
        )

        # Execute the task
        Task.start(fn ->
          try do
            task.()
          rescue
            e ->
              Logger.error("RateLimitedQueue task failed: #{inspect(e)}")
          end
        end)

        # Schedule next processing
        timer = Process.send_after(self(), :process_next, state.interval)
        {:noreply, %__MODULE__{state | queue: new_queue, timer: timer}}

      {:empty, _queue} ->
        Logger.info("RateLimitedQueue: queue empty, stopping processing")
        # Queue is empty, stop processing
        {:noreply, %__MODULE__{state | queue: :queue.new(), processing: false, timer: nil}}
    end
  end

  @impl true
  def handle_info(:process_next, state) do
    # Not processing, ignore
    {:noreply, state}
  end

  # Private functions

  defp maybe_start_processing(%__MODULE__{processing: false, queue: queue} = state) do
    if :queue.len(queue) > 0 do
      timer = Process.send_after(self(), :process_next, 0)
      %__MODULE__{state | processing: true, timer: timer}
    else
      state
    end
  end

  defp maybe_start_processing(state), do: state
end

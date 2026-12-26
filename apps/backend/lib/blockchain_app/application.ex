defmodule BlockchainApp.Application do
  # See https://hexdocs.pm/elixir/Application.html
  # for more information on OTP Applications
  @moduledoc false

  use Application

  require Logger

  @impl true
  def start(_type, _args) do
    :persistent_term.put({__MODULE__, :monotonic_start}, System.monotonic_time())

    if Application.get_env(:blockchain_app, :admin_wallets, []) == [] do
      Logger.warning(
        "ADMIN_WALLETS is not configured: the first wallet to pass ton_proof " <>
          "verification becomes the bootstrap admin. Set ADMIN_WALLETS to " <>
          "pin the initial admin explicitly."
      )
    end

    children = [
      BlockchainAppWeb.Telemetry,
      BlockchainApp.Repo,
      {DNSCluster, query: Application.get_env(:blockchain_app, :dns_cluster_query) || :ignore},
      {Phoenix.PubSub, name: BlockchainApp.PubSub},
      # Start the Finch HTTP client for sending emails
      {Finch, name: BlockchainApp.Finch},
      # Start rate-limited queue for TON API requests
      {BlockchainApp.Transactions.RateLimitedQueue, [interval: 1000]},
      # Start old transaction checker
      {BlockchainApp.Transactions.OldTransactionChecker, [interval: 60_000]},
      # Start to serve requests, typically the last entry
      BlockchainAppWeb.Endpoint
    ]

    # See https://hexdocs.pm/elixir/Supervisor.html
    # for other strategies and supported options
    opts = [strategy: :one_for_one, name: BlockchainApp.Supervisor]
    Supervisor.start_link(children, opts)
  end

  # Tell Phoenix to update the endpoint configuration
  # whenever the application is updated.
  @impl true
  def config_change(changed, _new, removed) do
    BlockchainAppWeb.Endpoint.config_change(changed, removed)
    :ok
  end
end

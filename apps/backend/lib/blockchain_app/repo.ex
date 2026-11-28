defmodule BlockchainApp.Repo do
  use Ecto.Repo,
    otp_app: :blockchain_app,
    adapter: Ecto.Adapters.Postgres
end

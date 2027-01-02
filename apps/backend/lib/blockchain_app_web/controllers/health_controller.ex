defmodule BlockchainAppWeb.HealthController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Releases

  def index(conn, _params) do
    uptime_seconds =
      case :persistent_term.get({BlockchainApp.Application, :monotonic_start}, nil) do
        nil ->
          0

        start ->
          div(System.monotonic_time() - start, System.convert_time_unit(1, :second, :native))
      end

    json(conn, %{
      status: "ok",
      time: DateTime.utc_now(),
      uptime_seconds: uptime_seconds,
      version: Releases.info().current
    })
  end
end

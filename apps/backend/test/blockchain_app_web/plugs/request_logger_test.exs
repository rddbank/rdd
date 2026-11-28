defmodule BlockchainAppWeb.Plugs.RequestLoggerTest do
  use ExUnit.Case, async: true

  import ExUnit.CaptureLog
  import Plug.Test
  import Plug.Conn

  alias BlockchainAppWeb.Plugs.RequestLogger

  test "passes the connection through" do
    conn = conn(:get, "/api/health")

    conn =
      conn
      |> RequestLogger.call([])
      |> send_resp(200, "ok")

    assert conn.state == :sent
    assert conn.status == 200
  end

  test "logs request details after response is sent" do
    log =
      capture_log(fn ->
        conn(:get, "/api/health")
        |> RequestLogger.call([])
        |> send_resp(500, "err")
      end)

    assert log =~ "API Request"
    assert log =~ "500"
  end

  test "uses x-forwarded-for header for remote ip when present" do
    # info-level logs are suppressed in test env, so use a 5xx status
    log =
      capture_log(fn ->
        conn(:get, "/api/x")
        |> put_req_header("x-forwarded-for", "1.2.3.4, 5.6.7.8")
        |> RequestLogger.call([])
        |> send_resp(500, "err")
      end)

    assert log =~ "1.2.3.4"
  end
end

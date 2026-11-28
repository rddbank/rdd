defmodule BlockchainAppWeb.HealthControllerTest do
  use BlockchainApp.ConnCase, async: true

  describe "GET /health" do
    test "returns ok status", %{conn: conn} do
      conn = get(conn, ~p"/health")
      assert json_response(conn, 200)["status"] == "ok"
      assert json_response(conn, 200)["uptime_seconds"] >= 0
    end
  end
end

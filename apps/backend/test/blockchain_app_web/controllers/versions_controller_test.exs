defmodule BlockchainAppWeb.VersionsControllerTest do
  use BlockchainApp.ConnCase, async: true

  @endpoint BlockchainAppWeb.Endpoint

  describe "GET /admin/settings/versions" do
    test "returns current version and release history to an admin wallet", %{conn: conn} do
      conn = get(conn, ~p"/admin/settings/versions")
      data = json_response(conn, 200)

      assert data["status"] == "ok"
      assert data["current"] =~ ~r/^\d+\.\d+\.\d+$/
      assert is_binary(data["app_version"])
      assert Enum.any?(data["releases"], &(&1["version"] == data["current"]))

      [release | _] = data["releases"]
      assert Map.has_key?(release, "date")
      assert Enum.all?(release["changes"], &Map.has_key?(&1, "type"))
    end

    test "requires a wallet", %{conn: conn} do
      conn =
        conn
        |> Plug.Conn.delete_req_header("authorization")
        |> Plug.Conn.delete_req_header("x-wallet-address")
        |> get(~p"/admin/settings/versions")

      assert json_response(conn, 401)["error"] == "wallet_required"
    end

    test "requires the settings read permission", %{conn: conn} do
      wallet = "UQNoPermissions0000000000000000000000000000000000000000"

      conn =
        conn
        |> with_wallet(wallet)
        |> get(~p"/admin/settings/versions")

      assert json_response(conn, 403)["error"] == "forbidden"
    end
  end
end

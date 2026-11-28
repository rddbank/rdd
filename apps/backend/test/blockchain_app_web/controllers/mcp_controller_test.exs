defmodule BlockchainAppWeb.McpControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Admin

  @admin_wallet "UQTestAdminWallet0000000000000000000000000000000000000000"
  @projects_reader "EQProjectsReader0000000000000000000000000000000000000000"

  defp rpc(conn, payload) do
    post(conn, "/admin/mcp", payload)
  end

  describe "POST /admin/mcp" do
    test "requires a wallet", _conn do
      conn =
        Phoenix.ConnTest.build_conn()
        |> rpc(%{jsonrpc: "2.0", id: 1, method: "tools/list"})

      assert json_response(conn, 401)["error"] == "wallet_required"
    end

    test "rejects a wallet without admin read permissions", %{conn: conn} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: "EQNoRead",
          permissions: Bitwise.bsl(1, 1),
          is_active: true
        })

      conn =
        conn
        |> Plug.Conn.delete_req_header("x-wallet-address")
        |> Plug.Conn.put_req_header("x-wallet-address", "EQNoRead")
        |> rpc(%{jsonrpc: "2.0", id: 1, method: "tools/list"})

      assert json_response(conn, 403)["error"] == "forbidden"
    end

    test "initialize returns server info", %{conn: conn} do
      conn = rpc(conn, %{jsonrpc: "2.0", id: 1, method: "initialize"})
      body = json_response(conn, 200)

      assert body["result"]["protocolVersion"] == "2025-06-18"
      assert body["result"]["serverInfo"]["name"] == "red-diamond-pay-admin"
      assert body["result"]["capabilities"]["tools"]["listChanged"] == false
    end

    test "tools/list returns read-only tools for an admin wallet", %{conn: conn} do
      conn = rpc(conn, %{jsonrpc: "2.0", id: 1, method: "tools/list"})
      body = json_response(conn, 200)

      tools = body["result"]["tools"]
      names = Enum.map(tools, & &1["name"])

      assert "list_transactions" in names
      assert "get_project" in names
      assert "list_admin_users" in names
      assert Enum.all?(tools, &(&1["annotations"]["readOnlyHint"] == true))
    end

    test "tools/list is filtered by wallet permissions", %{conn: conn} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: @projects_reader,
          permissions: Bitwise.bsl(1, 0),
          is_active: true
        })

      conn =
        conn
        |> Plug.Conn.delete_req_header("x-wallet-address")
        |> Plug.Conn.put_req_header("x-wallet-address", @projects_reader)
        |> rpc(%{jsonrpc: "2.0", id: 1, method: "tools/list"})

      names =
        json_response(conn, 200)
        |> get_in(["result", "tools"])
        |> Enum.map(& &1["name"])

      assert "list_projects" in names
      assert "get_project" in names
      assert "project_stats" in names
      assert "list_networks" in names
      assert "get_caller_permissions" in names
      refute "list_transactions" in names
      refute "list_admin_users" in names
    end

    test "tools/call returns caller permissions", %{conn: conn} do
      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 2,
          method: "tools/call",
          params: %{name: "get_caller_permissions", arguments: %{}}
        })

      body = json_response(conn, 200)
      result = body["result"]
      payload = result["structuredContent"]

      assert result["isError"] == false
      assert payload["wallet_address"] == @admin_wallet
      assert payload["admin"] == true
      assert payload["permissions"] > 0
    end

    test "tools/call forbids a tool outside the wallet permissions", %{conn: conn} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: @projects_reader,
          permissions: Bitwise.bsl(1, 0),
          is_active: true
        })

      conn =
        conn
        |> Plug.Conn.delete_req_header("x-wallet-address")
        |> Plug.Conn.put_req_header("x-wallet-address", @projects_reader)
        |> rpc(%{
          jsonrpc: "2.0",
          id: 3,
          method: "tools/call",
          params: %{name: "list_transactions", arguments: %{}}
        })

      assert json_response(conn, 200)["error"]["code"] == -32001
    end

    test "tools/call list_transactions returns seeded data", %{conn: conn} do
      project = insert_project(%{"project_name" => "MCP Project"})
      tx = insert_transaction(project, %{"status" => "confirmed"})

      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 4,
          method: "tools/call",
          params: %{
            name: "list_transactions",
            arguments: %{"project_id" => project.id}
          }
        })

      body = json_response(conn, 200)
      payload = body["result"]["structuredContent"]

      assert body["result"]["isError"] == false
      assert [%{"id" => id, "status" => "confirmed"}] = payload["transactions"]
      assert id == tx.id
    end

    test "unknown method returns JSON-RPC error", %{conn: conn} do
      conn = rpc(conn, %{jsonrpc: "2.0", id: 5, method: "unknown/method"})
      assert json_response(conn, 200)["error"]["code"] == -32601
    end
  end
end

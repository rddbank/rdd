defmodule BlockchainAppWeb.McpControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Admin

  @admin_wallet "UQTestAdminWallet0000000000000000000000000000000000000000"
  @projects_reader "EQProjectsReader0000000000000000000000000000000000000000"
  @transactions_reader "EQTransactionsReader0000000000000000000000000000000"
  @transactions_creator "EQTransactionsCreator000000000000000000000000000"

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

    test "rejects a wallet without any admin permissions", %{conn: conn} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: "EQNoRead",
          permissions: 0,
          is_active: true
        })

      conn = with_wallet(conn, "EQNoRead") |> rpc(%{jsonrpc: "2.0", id: 1, method: "tools/list"})

      assert json_response(conn, 403)["error"] == "forbidden"
    end

    test "initialize returns server info", %{conn: conn} do
      conn = rpc(conn, %{jsonrpc: "2.0", id: 1, method: "initialize"})
      body = json_response(conn, 200)

      assert body["result"]["protocolVersion"] == "2025-06-18"
      assert body["result"]["serverInfo"]["name"] == "red-diamond-pay-admin"
      assert body["result"]["capabilities"]["tools"]["listChanged"] == false
    end

    test "tools/list returns tools for an admin wallet", %{conn: conn} do
      conn = rpc(conn, %{jsonrpc: "2.0", id: 1, method: "tools/list"})
      body = json_response(conn, 200)

      tools = body["result"]["tools"]
      names = Enum.map(tools, & &1["name"])

      assert "list_transactions" in names
      assert "get_project" in names
      assert "list_admin_users" in names
      assert "create_payment" in names

      read_only = Enum.reject(tools, &(&1["name"] == "create_payment"))
      assert Enum.all?(read_only, &(&1["annotations"]["readOnlyHint"] == true))

      create_payment = Enum.find(tools, &(&1["name"] == "create_payment"))
      assert create_payment["annotations"]["readOnlyHint"] == false
    end

    test "tools/list is filtered by wallet permissions", %{conn: conn} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: @projects_reader,
          permissions: Bitwise.bsl(1, 0),
          is_active: true
        })

      conn =
        with_wallet(conn, @projects_reader)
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
      refute "create_payment" in names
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
        with_wallet(conn, @projects_reader)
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

    test "tools/call create_payment creates a pending transaction", %{conn: conn} do
      project = insert_project(%{"project_name" => "MCP Pay Project"})

      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 6,
          method: "tools/call",
          params: %{
            name: "create_payment",
            arguments: %{
              "project_uid" => project.project_uid,
              "amount" => "5",
              "currency" => "TON",
              "title" => "MCP payment"
            }
          }
        })

      body = json_response(conn, 200)
      result = body["result"]

      assert result["isError"] == false
      payload = result["structuredContent"]
      assert payload["frontend_link"] =~ "/?id="

      tx = payload["transaction"]
      assert tx["status"] == "pending"
      assert tx["currency_symbol"] == "TON"
      assert tx["title"] == "MCP payment"
      assert tx["project_id"] == project.id

      assert %BlockchainApp.Transactions.BlockchainTransaction{status: "pending"} =
               Repo.get(BlockchainApp.Transactions.BlockchainTransaction, tx["id"])
    end

    test "tools/call create_payment reports missing fields", %{conn: conn} do
      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 7,
          method: "tools/call",
          params: %{name: "create_payment", arguments: %{"amount" => "5"}}
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == true
      assert result["structuredContent"]["error"] == "missing_fields"
    end

    test "tools/call create_payment rejects invalid project", %{conn: conn} do
      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 8,
          method: "tools/call",
          params: %{
            name: "create_payment",
            arguments: %{
              "project_uid" => "nonexistent",
              "amount" => "5",
              "currency" => "TON"
            }
          }
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == true
      assert result["structuredContent"]["error"] == "payment_create_failed"
    end

    test "tools/call create_payment forbids wallets without transactions:create",
         %{conn: conn} do
      # transactions:read only (bit 12) — can list transactions but not create.
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: @transactions_reader,
          permissions: Bitwise.bsl(1, 12),
          is_active: true
        })

      conn =
        with_wallet(conn, @transactions_reader)
        |> rpc(%{
          jsonrpc: "2.0",
          id: 9,
          method: "tools/call",
          params: %{
            name: "create_payment",
            arguments: %{
              "project_uid" => "x",
              "amount" => "5",
              "currency" => "TON"
            }
          }
        })

      assert json_response(conn, 200)["error"]["code"] == -32001
    end

    test "tools/list allows a wallet with only a write permission", %{conn: conn} do
      # transactions:create only (bit 13) — no read permissions at all.
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: @transactions_creator,
          permissions: Bitwise.bsl(1, 13),
          is_active: true
        })

      conn =
        with_wallet(conn, @transactions_creator)
        |> rpc(%{jsonrpc: "2.0", id: 10, method: "tools/list"})

      names =
        json_response(conn, 200)
        |> get_in(["result", "tools"])
        |> Enum.map(& &1["name"])

      assert "create_payment" in names
      assert "get_caller_permissions" in names
      refute "list_transactions" in names
      refute "list_projects" in names
    end

    test "unknown method returns JSON-RPC error", %{conn: conn} do
      conn = rpc(conn, %{jsonrpc: "2.0", id: 5, method: "unknown/method"})
      assert json_response(conn, 200)["error"]["code"] == -32601
    end
  end
end

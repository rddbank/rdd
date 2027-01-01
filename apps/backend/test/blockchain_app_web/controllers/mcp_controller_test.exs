defmodule BlockchainAppWeb.McpControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Admin
  alias BlockchainApp.McpTokens

  @admin_wallet "UQTestAdminWallet0000000000000000000000000000000000000000"
  @projects_reader "EQProjectsReader0000000000000000000000000000000000000000"
  @transactions_reader "EQTransactionsReader0000000000000000000000000000000"
  @transactions_creator "EQTransactionsCreator000000000000000000000000000"
  @projects_updater "EQProjectsUpdater00000000000000000000000000000000000000"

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

    test "authenticates with a dedicated MCP token", _conn do
      {:ok, %{secret: secret}} = McpTokens.generate_token(@admin_wallet, "test")

      conn =
        Phoenix.ConnTest.build_conn()
        |> Plug.Conn.put_req_header("authorization", "Bearer " <> secret)
        |> rpc(%{jsonrpc: "2.0", id: 1, method: "tools/list"})

      assert json_response(conn, 200)["result"]["tools"] != []
    end

    test "revoked MCP token falls back to wallet session auth", _conn do
      {:ok, %{token: token, secret: secret}} = McpTokens.generate_token(@admin_wallet)
      {:ok, _} = McpTokens.revoke_token(token.id)

      conn =
        Phoenix.ConnTest.build_conn()
        |> Plug.Conn.put_req_header("authorization", "Bearer " <> secret)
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

      write_tools = ["create_payment", "create_project", "update_project"]
      read_only = Enum.reject(tools, &(&1["name"] in write_tools))
      assert Enum.all?(read_only, &(&1["annotations"]["readOnlyHint"] == true))

      for name <- write_tools do
        tool = Enum.find(tools, &(&1["name"] == name))
        assert tool["annotations"]["readOnlyHint"] == false
      end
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

    test "tools/call create_project creates a project", %{conn: conn} do
      network = insert_network()
      currency = insert_currency(%{network: network, symbol: "MCPTEST"})
      wallet = ton_address()

      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 11,
          method: "tools/call",
          params: %{
            name: "create_project",
            arguments: %{
              "project_name" => "MCP Created",
              "wallet_address" => wallet,
              "currency_symbol" => currency.symbol,
              "network_id" => network.id,
              "min_amount" => "1",
              "max_amount" => "100"
            }
          }
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == false
      payload = result["structuredContent"]

      assert payload["project"]["project_name"] == "MCP Created"
      assert payload["project"]["currency_symbol"] == currency.symbol
      assert payload["project"]["network_id"] == network.id
      assert payload["project"]["is_active"] == true
      assert String.length(payload["secret_key"]) == 64

      assert %BlockchainApp.Projects.Project{project_name: "MCP Created"} =
               Repo.get_by(
                 BlockchainApp.Projects.Project,
                 project_uid: payload["project"]["project_uid"]
               )
    end

    test "tools/call create_project reports missing fields", %{conn: conn} do
      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 12,
          method: "tools/call",
          params: %{name: "create_project", arguments: %{"project_name" => "X"}}
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == true
      assert result["structuredContent"]["error"] == "missing_fields"
    end

    test "tools/call create_project rejects unknown currency", %{conn: conn} do
      network = insert_network(%{name: "Ethereum", testnet: true})

      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 13,
          method: "tools/call",
          params: %{
            name: "create_project",
            arguments: %{
              "project_name" => "Bad Currency",
              "wallet_address" => ton_address(),
              "currency_symbol" => "NOPE",
              "network_id" => network.id,
              "min_amount" => "1",
              "max_amount" => "100"
            }
          }
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == true
      assert result["structuredContent"]["error"] == "network_or_currency_not_found"
    end

    test "tools/call create_project forbids wallets without projects:create",
         %{conn: conn} do
      # projects:read only (bit 0) — can list projects but not create them.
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
          id: 14,
          method: "tools/call",
          params: %{name: "create_project", arguments: %{}}
        })

      assert json_response(conn, 200)["error"]["code"] == -32001
    end

    test "tools/call update_project updates settings", %{conn: conn} do
      project = insert_project(%{"project_name" => "Before Update"})

      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 15,
          method: "tools/call",
          params: %{
            name: "update_project",
            arguments: %{
              "project_uid" => project.project_uid,
              "project_name" => "After Update",
              "is_active" => false,
              "merchant_url" => "https://merchant.example.com/new"
            }
          }
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == false

      updated = result["structuredContent"]["project"]
      assert updated["project_name"] == "After Update"
      assert updated["is_active"] == false
      assert updated["merchant_url"] == "https://merchant.example.com/new"

      assert %BlockchainApp.Projects.Project{project_name: "After Update", is_active: false} =
               Repo.get(BlockchainApp.Projects.Project, project.id)
    end

    test "tools/call update_project reports no fields", %{conn: conn} do
      project = insert_project()

      conn =
        rpc(conn, %{
          jsonrpc: "2.0",
          id: 16,
          method: "tools/call",
          params: %{
            name: "update_project",
            arguments: %{"project_uid" => project.project_uid}
          }
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == true
      assert result["structuredContent"]["error"] == "no_fields_to_update"
    end

    test "tools/call update_project forbids non-owner non-admin", %{conn: conn} do
      project = insert_project()

      # projects:update only (bit 2) for a wallet that does not own the project.
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: @projects_updater,
          permissions: Bitwise.bsl(1, 2),
          is_active: true
        })

      conn =
        with_wallet(conn, @projects_updater)
        |> rpc(%{
          jsonrpc: "2.0",
          id: 17,
          method: "tools/call",
          params: %{
            name: "update_project",
            arguments: %{
              "project_uid" => project.project_uid,
              "is_active" => false
            }
          }
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == true
      assert result["structuredContent"]["error"] == "wallet_not_authorized"
    end

    test "unknown method returns JSON-RPC error", %{conn: conn} do
      conn = rpc(conn, %{jsonrpc: "2.0", id: 5, method: "unknown/method"})
      assert json_response(conn, 200)["error"]["code"] == -32601
    end

    test "initialize reports the endpoint environment", %{conn: _conn} do
      for {path, env} <- [
            {"/admin/mcp", "all"},
            {"/admin/mcp/testnet", "testnet"},
            {"/admin/mcp/mainnet", "mainnet"}
          ] do
        conn =
          Phoenix.ConnTest.build_conn()
          |> Plug.Conn.put_req_header("x-wallet-address", @admin_wallet)
          |> Plug.Conn.put_req_header(
            "authorization",
            "Bearer " <> BlockchainApp.Auth.WalletSession.sign(@admin_wallet)
          )
          |> post(path, %{jsonrpc: "2.0", id: 1, method: "initialize"})

        assert json_response(conn, 200)["result"]["environment"] == env
      end
    end

    test "testnet and mainnet endpoints scope list_projects", %{conn: _conn} do
      testnet_net = insert_network()
      mainnet_net = insert_network(%{"name" => "TON", "testnet" => false})

      testnet_project =
        insert_project(%{
          "project_name" => "Env Testnet",
          "network_id" => testnet_net.id
        })

      mainnet_project =
        insert_project(%{
          "project_name" => "Env Mainnet",
          "network_id" => mainnet_net.id,
          "currency" => insert_currency(%{"symbol" => "TON", "network_id" => mainnet_net.id})
        })

      for {path, expected} <- [
            {"/admin/mcp/testnet", testnet_project},
            {"/admin/mcp/mainnet", mainnet_project}
          ] do
        other = if expected.id == testnet_project.id, do: mainnet_project, else: testnet_project

        conn =
          Phoenix.ConnTest.build_conn()
          |> Plug.Conn.put_req_header("x-wallet-address", @admin_wallet)
          |> Plug.Conn.put_req_header(
            "authorization",
            "Bearer " <> BlockchainApp.Auth.WalletSession.sign(@admin_wallet)
          )
          |> post(path, %{
            jsonrpc: "2.0",
            id: 1,
            method: "tools/call",
            params: %{name: "list_projects", arguments: %{}}
          })

        names =
          json_response(conn, 200)["result"]["structuredContent"]["projects"]
          |> Enum.map(& &1["project_name"])

        assert expected.project_name in names
        refute other.project_name in names
      end
    end

    test "get_project on the wrong environment endpoint returns not found", %{conn: _conn} do
      mainnet_net = insert_network(%{"name" => "TON", "testnet" => false})

      project =
        insert_project(%{
          "network_id" => mainnet_net.id,
          "currency" => insert_currency(%{"symbol" => "TON", "network_id" => mainnet_net.id})
        })

      conn =
        Phoenix.ConnTest.build_conn()
        |> Plug.Conn.put_req_header("x-wallet-address", @admin_wallet)
        |> Plug.Conn.put_req_header(
          "authorization",
          "Bearer " <> BlockchainApp.Auth.WalletSession.sign(@admin_wallet)
        )
        |> post("/admin/mcp/testnet", %{
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: %{
            name: "get_project",
            arguments: %{"project_uid" => project.project_uid}
          }
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == true
      assert result["structuredContent"]["error"] == "project_not_found"
    end

    test "create_project on testnet endpoint rejects a mainnet network", %{conn: _conn} do
      mainnet_net = insert_network(%{"name" => "TON", "testnet" => false})
      insert_currency(%{"symbol" => "TON", "network_id" => mainnet_net.id})

      conn =
        Phoenix.ConnTest.build_conn()
        |> Plug.Conn.put_req_header("x-wallet-address", @admin_wallet)
        |> Plug.Conn.put_req_header(
          "authorization",
          "Bearer " <> BlockchainApp.Auth.WalletSession.sign(@admin_wallet)
        )
        |> post("/admin/mcp/testnet", %{
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: %{
            name: "create_project",
            arguments: %{
              "project_name" => "Wrong Env",
              "wallet_address" => @admin_wallet,
              "currency_symbol" => "TON",
              "network_id" => mainnet_net.id,
              "min_amount" => "1",
              "max_amount" => "10"
            }
          }
        })

      result = json_response(conn, 200)["result"]
      assert result["isError"] == true
      assert result["structuredContent"]["error"] == "network_env_mismatch"
    end
  end
end

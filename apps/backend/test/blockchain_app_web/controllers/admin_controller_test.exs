defmodule BlockchainAppWeb.AdminControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Admin

  @admin_wallet "UQTestAdminWallet0000000000000000000000000000000000000000"

  describe "GET /admin/me" do
    test "returns full mask for a bootstrap admin wallet", %{conn: conn} do
      conn = get(conn, "/admin/me")
      body = json_response(conn, 200)

      assert body["admin"] == true
      assert body["permissions"] > 0
      assert body["wallet_address"] == @admin_wallet
      assert is_list(body["definitions"])
    end

    test "returns zero mask without a wallet", _conn do
      conn =
        Phoenix.ConnTest.build_conn()
        |> get("/admin/me")

      body = json_response(conn, 200)
      assert body["permissions"] == 0
      assert body["admin"] == false
    end
  end

  describe "permission enforcement" do
    test "rejects requests without a wallet", _conn do
      conn =
        Phoenix.ConnTest.build_conn()
        |> get("/admin/users")

      assert json_response(conn, 401)["error"] == "wallet_required"
    end

    test "rejects a bare x-wallet-address header without a session token", _conn do
      conn =
        Phoenix.ConnTest.build_conn()
        |> Plug.Conn.put_req_header("x-wallet-address", @admin_wallet)
        |> get("/admin/users")

      assert json_response(conn, 401)["error"] == "wallet_required"
    end

    test "rejects a wallet without the required permission", %{conn: conn} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: "EQNoPerms",
          permissions: 0,
          is_active: true
        })

      conn = with_wallet(conn, "EQNoPerms") |> get("/admin/users")

      assert json_response(conn, 403)["error"] == "forbidden"
    end

    test "allows a wallet with the required bit", %{conn: conn} do
      # users:read is bit index 20 -> 1 <<< 20
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: "EQUsersReader",
          permissions: Bitwise.bsl(1, 20),
          is_active: true
        })

      conn = with_wallet(conn, "EQUsersReader") |> get("/admin/users")

      assert json_response(conn, 200)["status"] == "ok"
    end
  end

  describe "users CRUD" do
    test "creates, updates and deletes a user", %{conn: conn} do
      conn =
        post(conn, "/admin/users", %{
          wallet_address: "EQCrudUser",
          display_name: "Crud",
          permissions: 3
        })

      assert %{"user" => %{"id" => id, "permissions" => 3}} =
               json_response(conn, 201)

      conn =
        conn
        |> recycle()
        |> then(&with_wallet(&1, @admin_wallet))
        |> patch("/admin/users/#{id}", %{permissions: 7, is_active: false})

      assert %{"user" => %{"permissions" => 7, "is_active" => false}} = json_response(conn, 200)

      conn =
        conn
        |> recycle()
        |> then(&with_wallet(&1, @admin_wallet))
        |> delete("/admin/users/#{id}")

      assert json_response(conn, 200)["message"] == "user_deleted"
    end

    test "rejects duplicate wallet addresses", %{conn: conn} do
      post(conn, "/admin/users", %{wallet_address: "EQDup"})

      conn =
        conn
        |> recycle()
        |> then(&with_wallet(&1, @admin_wallet))
        |> post("/admin/users", %{wallet_address: "EQDup"})

      assert json_response(conn, 422)["error"] == "validation_error"
    end
  end

  describe "GET /admin/settings/database" do
    test "returns current database settings", %{conn: conn} do
      conn = get(conn, "/admin/settings/database")
      body = json_response(conn, 200)

      assert body["database"]["database"] == "blockchain_test"
      assert body["database"]["source"] in ["default", "override"]
    end
  end

  describe "POST /admin/settings/database/test" do
    test "connects with the current settings", %{conn: conn} do
      current = get(conn, "/admin/settings/database") |> json_response(200)
      db = current["database"]

      attrs = %{
        "hostname" => db["hostname"],
        "port" => db["port"],
        "database" => db["database"],
        "username" => db["username"]
      }

      conn =
        conn
        |> recycle()
        |> post("/admin/settings/database/test", %{"database" => attrs})

      assert json_response(conn, 200)["connected"] == true
    end

    test "rejects unreachable settings", %{conn: conn} do
      attrs = %{
        "hostname" => "127.0.0.1",
        "port" => 1,
        "database" => "blockchain_test",
        "username" => "postgres"
      }

      conn =
        conn
        |> recycle()
        |> post("/admin/settings/database/test", %{"database" => attrs})

      assert json_response(conn, 422)["error"] == "database_test_failed"
    end
  end
end

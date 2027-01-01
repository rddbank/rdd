defmodule BlockchainAppWeb.McpTokensControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Admin
  alias BlockchainApp.McpTokens

  @admin_wallet "UQTestAdminWallet0000000000000000000000000000000000000000"
  @users_creator "EQUsersCreator00000000000000000000000000000000000000000"

  defp bare_conn, do: Phoenix.ConnTest.build_conn()

  describe "GET /admin/mcp-tokens" do
    test "requires a wallet", _conn do
      conn = bare_conn() |> get("/admin/mcp-tokens")

      assert json_response(conn, 401)["error"] == "wallet_required"
    end

    test "lists tokens without exposing hashes", %{conn: conn} do
      {:ok, %{secret: secret}} = McpTokens.generate_token(@admin_wallet, "ci")
      assert String.starts_with?(secret, "rdmcp_")

      conn = get(conn, "/admin/mcp-tokens")
      body = json_response(conn, 200)

      assert [token] = body["tokens"]
      assert token["label"] == "ci"
      assert token["wallet_address"] == @admin_wallet
      assert token["is_active"] == true
      refute Map.has_key?(token, "token_hash")
      refute Map.has_key?(token, "secret")
    end
  end

  describe "POST /admin/mcp-tokens" do
    test "creates a token for the caller wallet", %{conn: conn} do
      conn = post(conn, "/admin/mcp-tokens", %{label: "deploy-bot"})
      body = json_response(conn, 201)

      assert body["status"] == "ok"
      assert String.starts_with?(body["secret"], "rdmcp_")
      assert body["token"]["wallet_address"] == @admin_wallet
      assert body["token"]["label"] == "deploy-bot"
      refute Map.has_key?(body["token"], "token_hash")

      # The plaintext secret resolves to the caller wallet.
      assert {:ok, @admin_wallet} = McpTokens.verify_token(body["secret"])
    end

    test "rejects minting for another wallet without admin bit", %{conn: _conn} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: @users_creator,
          permissions: Bitwise.bsl(1, 21),
          is_active: true
        })

      conn =
        bare_conn()
        |> with_wallet(@users_creator)
        |> post("/admin/mcp-tokens", %{wallet_address: @admin_wallet})

      assert json_response(conn, 403)["error"] == "wallet_not_authorized"
    end

    test "allows admin to mint for another wallet", %{conn: conn} do
      conn = post(conn, "/admin/mcp-tokens", %{wallet_address: @users_creator})
      body = json_response(conn, 201)

      assert body["token"]["wallet_address"] == @users_creator
      assert {:ok, @users_creator} = McpTokens.verify_token(body["secret"])
    end
  end

  describe "DELETE /admin/mcp-tokens/:id" do
    test "revokes a token", %{conn: conn} do
      {:ok, %{token: token, secret: secret}} =
        McpTokens.generate_token(@admin_wallet)

      conn = delete(conn, "/admin/mcp-tokens/#{token.id}")
      assert json_response(conn, 200)["status"] == "ok"

      assert :error = McpTokens.verify_token(secret)
    end

    test "returns 404 for unknown id", %{conn: conn} do
      conn = delete(conn, "/admin/mcp-tokens/999999")

      assert json_response(conn, 404)["error"] == "token_not_found"
    end
  end
end

defmodule BlockchainAppWeb.AdminPasswordControllerTest do
  use BlockchainApp.ConnCase, async: false

  setup do
    previous = Application.get_env(:blockchain_app, :ton_proof_enabled, true)
    Application.put_env(:blockchain_app, :ton_proof_enabled, false)

    on_exit(fn ->
      Application.put_env(:blockchain_app, :ton_proof_enabled, previous)
      Repo.delete_all(BlockchainApp.Admin.Credential)
    end)

    :ok
  end

  test "status reports setup allowed while no password exists", %{conn: conn} do
    conn = get(conn, "/admin/password/status")
    body = json_response(conn, 200)

    assert body["password_set"] == false
    assert body["setup_allowed"] == true
    assert body["gate_enabled"] == false
  end

  test "setup issues a session and login enforces the password", %{conn: conn} do
    conn =
      post(conn, "/admin/password/setup", %{
        password: "secret123",
        wallet_address: "EQPasswordAdmin"
      })

    assert %{"token" => setup_token, "address" => "EQPasswordAdmin"} =
             json_response(conn, 200)

    assert is_binary(setup_token)

    conn = get(build_conn(), "/admin/password/status")
    body = json_response(conn, 200)
    assert body["password_set"] == true
    assert body["gate_enabled"] == true

    # The bare x-wallet-address header no longer identifies the wallet.
    conn =
      build_conn()
      |> Plug.Conn.put_req_header("x-wallet-address", "EQPasswordAdmin")
      |> get("/admin/me")

    assert json_response(conn, 200)["wallet_address"] == nil

    # Wrong password is rejected.
    conn =
      post(build_conn(), "/admin/password/login", %{
        password: "wrong-password",
        wallet_address: "EQPasswordAdmin"
      })

    assert json_response(conn, 401)["error"] == "invalid_password"

    # Correct password issues a working session token.
    conn =
      post(build_conn(), "/admin/password/login", %{
        password: "secret123",
        wallet_address: "EQPasswordAdmin"
      })

    assert %{"token" => login_token, "address" => "EQPasswordAdmin"} =
             json_response(conn, 200)

    assert is_binary(login_token)

    conn =
      build_conn()
      |> Plug.Conn.put_req_header("authorization", "Bearer " <> login_token)
      |> get("/admin/me")

    assert json_response(conn, 200)["wallet_address"] == "EQPasswordAdmin"
  end

  test "wallet-session stays disabled while the password gate is active", %{conn: conn} do
    conn =
      post(conn, "/admin/password/setup", %{
        password: "secret123",
        wallet_address: "EQGateAdmin"
      })

    assert json_response(conn, 200)["status"] == "ok"

    conn = post(build_conn(), "/wallet-session", %{address: "EQGateAdmin"})
    assert json_response(conn, 403)["error"] == "manual_wallet_auth_disabled"
  end

  test "setup is single-use and short passwords are rejected", %{conn: conn} do
    conn =
      post(conn, "/admin/password/setup", %{
        password: "short",
        wallet_address: "EQPasswordAdmin"
      })

    assert json_response(conn, 422)["error"] == "password_too_short"

    conn =
      post(conn, "/admin/password/setup", %{
        password: "secret123",
        wallet_address: "EQPasswordAdmin"
      })

    assert json_response(conn, 200)["status"] == "ok"

    conn =
      post(conn, "/admin/password/setup", %{
        password: "another456",
        wallet_address: "EQPasswordAdmin"
      })

    assert json_response(conn, 409)["error"] == "password_already_set"
  end
end

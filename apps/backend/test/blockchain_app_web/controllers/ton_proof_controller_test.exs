defmodule BlockchainAppWeb.TonProofControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Auth
  alias BlockchainApp.Auth.WalletSession
  alias BlockchainApp.TonProofFixtures

  describe "POST /ton-proof/payload" do
    test "returns a payload and expiry", %{conn: conn} do
      conn = post(conn, ~p"/ton-proof/payload")
      body = json_response(conn, 200)

      assert body["payload"] =~ ~r/\A[0-9a-f]{64}\z/
      assert body["expires_at"]
    end

    test "issues unique payloads" do
      {:ok, p1, _} = Auth.generate_proof_payload()
      {:ok, p2, _} = Auth.generate_proof_payload()
      refute p1 == p2
    end
  end

  describe "POST /ton-proof/verify" do
    test "returns 400 on missing fields", %{conn: conn} do
      conn = post(conn, ~p"/ton-proof/verify", %{})
      assert json_response(conn, 400)["authenticated"] == false
    end

    test "verifies a valid proof and consumes the payload", %{conn: conn} do
      {:ok, payload, _} = Auth.generate_proof_payload()
      request = TonProofFixtures.signed_proof(payload: payload)

      conn = post(conn, ~p"/ton-proof/verify", request)
      body = json_response(conn, 200)

      assert body["authenticated"] == true
      assert body["address"] == TonProofFixtures.address()
      assert body["network"] == "-239"
      assert is_binary(body["token"])
    end

    test "session token resolves to the verified address", %{conn: conn} do
      {:ok, payload, _} = Auth.generate_proof_payload()
      request = TonProofFixtures.signed_proof(payload: payload)

      conn = post(conn, ~p"/ton-proof/verify", request)
      body = json_response(conn, 200)

      assert {:ok, raw_address} = WalletSession.verify(body["token"])
      assert raw_address == body["address"]
    end

    test "rejects reuse of a consumed payload", %{conn: conn} do
      {:ok, payload, _} = Auth.generate_proof_payload()
      request = TonProofFixtures.signed_proof(payload: payload)

      conn = post(conn, ~p"/ton-proof/verify", request)
      assert json_response(conn, 200)["authenticated"] == true

      # Replaying the same proof must fail: the payload is single-use.
      conn = post(conn, ~p"/ton-proof/verify", request)
      body = json_response(conn, 401)
      assert body["authenticated"] == false
      assert body["error"] == "payload_expired_or_used"
    end

    test "rejects an unknown payload", %{conn: conn} do
      request = TonProofFixtures.signed_proof(payload: "never-issued")

      conn = post(conn, ~p"/ton-proof/verify", request)
      body = json_response(conn, 401)
      assert body["authenticated"] == false
      assert body["error"] == "payload_expired_or_used"
    end

    test "rejects an invalid signature", %{conn: conn} do
      {:ok, payload, _} = Auth.generate_proof_payload()
      request = TonProofFixtures.signed_proof(payload: payload, tamper: :signature)

      conn = post(conn, ~p"/ton-proof/verify", request)
      assert json_response(conn, 401)["authenticated"] == false
    end
  end
end

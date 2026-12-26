defmodule BlockchainAppWeb.TonProofController do
  use BlockchainAppWeb, :controller

  require Logger

  alias BlockchainApp.Auth
  alias BlockchainApp.Auth.TonProof
  alias BlockchainApp.Auth.WalletSession

  @doc """
  POST /ton-proof/payload

  Issue a single-use ton_proof payload for the wallet to sign during
  connection. Pass the returned `payload` to the wallet via
  `setConnectRequestParameters({ state: 'ready', value: { tonProof: payload } })`.
  """
  def payload(conn, _params) do
    case Auth.generate_proof_payload() do
      {:ok, payload, expires_at} ->
        json(conn, %{
          payload: payload,
          expires_at: DateTime.to_iso8601(expires_at)
        })

      {:error, reason} ->
        Logger.error("Failed to generate ton_proof payload: #{inspect(reason)}")

        conn
        |> put_status(500)
        |> json(%{error: "payload_generation_failed"})
    end
  end

  @doc """
  POST /ton-proof/verify

  Verify the `ton_proof` connect item and consume its payload atomically.

  Request body:
    {
      "address": "wallet address",
      "network": "-239" | "-3" | other global id,
      "public_key": optional 64-char hex,
      "proof": {
        "timestamp": seconds,
        "domain": {"lengthBytes": int, "value": "app domain"},
        "signature": "base64",
        "payload": "challenge payload",
        "state_init": "base64 BoC"
      }
    }
  """
  def verify(conn, %{"address" => _address, "network" => _network, "proof" => proof} = params)
      when is_map(proof) do
    request = %{
      "address" => params["address"],
      "network" => params["network"],
      "public_key" => params["public_key"],
      "proof" => proof
    }

    with {:ok, raw_address} <- TonProof.verify(request),
         :ok <- consume_payload(request) do
      token = session_token(raw_address)

      conn =
        if token, do: WalletSession.put_session_cookie(conn, token), else: conn

      json(conn, %{
        authenticated: true,
        address: raw_address,
        network: params["network"],
        token: token
      })
    else
      {:error, :payload_expired_or_used} ->
        conn
        |> put_status(401)
        |> json(%{authenticated: false, error: "payload_expired_or_used"})

      {:error, reason} when is_atom(reason) ->
        Logger.warning("ton_proof verification failed: #{reason}")

        conn
        |> put_status(401)
        |> json(%{authenticated: false, error: Atom.to_string(reason)})

      {:error, reason} ->
        Logger.warning("ton_proof verification failed: #{inspect(reason)}")

        conn
        |> put_status(401)
        |> json(%{authenticated: false, error: "invalid_proof"})
    end
  end

  def verify(conn, _params) do
    conn
    |> put_status(400)
    |> json(%{authenticated: false, error: "missing_required_fields"})
  end

  # A session token is only meaningful when the proof was actually verified;
  # with verification disabled the claimed address is not proof of ownership.
  defp session_token(address) do
    if Application.get_env(:blockchain_app, :ton_proof_enabled, true) do
      WalletSession.sign(address)
    end
  end

  defp consume_payload(request) do
    payload = get_in(request, ["proof", "payload"]) || get_in(request, ["proof", :payload])

    if Application.get_env(:blockchain_app, :ton_proof_enabled, true) do
      Auth.consume_proof_payload(payload)
    else
      :ok
    end
  end
end

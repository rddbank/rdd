defmodule BlockchainApp.Auth.WalletSession do
  @moduledoc """
  Signed session tokens for dashboard wallets.

  A token is issued only after a `ton_proof` signature has been verified
  (see `BlockchainApp.Auth.TonProof`), and binds the raw wallet address to the
  caller for `@max_age`. Permission checks resolve the caller exclusively from
  this token; the `x-wallet-address` header is never trusted on its own.

  When `:ton_proof_enabled` is false (local development), `wallet_address/1`
  falls back to the legacy header/param identification so the dashboard keeps
  working without a wallet round-trip.
  """

  alias BlockchainAppWeb.Endpoint

  @salt "wallet_auth"
  # 30 days, in seconds (Phoenix.Token max_age is seconds-based)
  @max_age 30 * 24 * 60 * 60
  @cookie "rdp_wallet_session"

  @doc "Sign a session token for a verified raw wallet address."
  def sign(address) when is_binary(address) do
    Phoenix.Token.sign(Endpoint, @salt, address, max_age: @max_age)
  end

  @doc "Verify a session token. Returns `{:ok, raw_address}` or `{:error, _}`."
  def verify(token) when is_binary(token) do
    case Phoenix.Token.verify(Endpoint, @salt, token, max_age: @max_age) do
      {:ok, address} when is_binary(address) -> {:ok, address}
      _ -> {:error, :invalid_token}
    end
  end

  def verify(_), do: {:error, :invalid_token}

  @doc """
  Resolve the caller's wallet address for authorization.

  A valid `Authorization: Bearer` token wins. Without one, the legacy
  `x-wallet-address` header / `wallet_address` / `address` params are accepted
  only when `:ton_proof_enabled` is false.
  """
  def wallet_address(conn) do
    case from_conn(conn) do
      {:ok, address} ->
        address

      :error ->
        if ton_proof_enabled?() or admin_password_gate?() do
          nil
        else
          legacy_wallet_address(conn)
        end
    end
  end

  @doc "Verify the `Authorization: Bearer` header on the connection."
  def from_conn(conn) do
    with :error <- bearer_from_conn(conn),
         :error <- cookie_from_conn(conn) do
      :error
    end
  end

  defp bearer_from_conn(conn) do
    case Plug.Conn.get_req_header(conn, "authorization") do
      ["Bearer " <> token | _] ->
        case verify(token) do
          {:ok, address} -> {:ok, address}
          {:error, _} -> :error
        end

      _ ->
        :error
    end
  end

  defp cookie_from_conn(conn) do
    case conn.req_cookies[@cookie] do
      token when is_binary(token) and token != "" ->
        case verify(token) do
          {:ok, address} -> {:ok, address}
          {:error, _} -> :error
        end

      _ ->
        :error
    end
  end

  @doc "Store the session token in an HttpOnly cookie on the connection."
  def put_session_cookie(conn, token) do
    Plug.Conn.put_resp_cookie(conn, @cookie, token,
      max_age: @max_age,
      http_only: true,
      same_site: same_site(),
      secure: conn.scheme == "https" or same_site() == "None",
      path: "/"
    )
  end

  @doc "Expire the session cookie on the connection."
  def clear_session_cookie(conn) do
    Plug.Conn.delete_resp_cookie(conn, @cookie, path: "/")
  end

  # "Lax" covers same-site deployments (dashboard and API on one origin or
  # same site). Set SESSION_COOKIE_SAMESITE=None only when the dashboard and
  # API live on different sites; it requires HTTPS.
  defp same_site do
    case Application.get_env(:blockchain_app, :session_cookie_same_site, "Lax") do
      "None" -> "None"
      _ -> "Lax"
    end
  end

  defp ton_proof_enabled?, do: Application.get_env(:blockchain_app, :ton_proof_enabled, true)

  # Once an admin password is configured on a ton_proof-disabled deployment,
  # the bare x-wallet-address header is no longer proof of identity: callers
  # must present a session token issued by the password login.
  defp admin_password_gate? do
    BlockchainApp.Admin.Password.gate_enabled?()
  rescue
    _ -> false
  end

  defp legacy_wallet_address(conn) do
    case Plug.Conn.get_req_header(conn, "x-wallet-address") do
      [header | _] when header != "" ->
        header

      _ ->
        conn.params["wallet_address"] ||
          conn.params["address"] ||
          conn.path_params["address"]
    end
  end
end

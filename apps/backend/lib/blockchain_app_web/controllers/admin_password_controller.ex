defmodule BlockchainAppWeb.AdminPasswordController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.Password
  alias BlockchainApp.Auth.WalletSession

  # GET /admin/password/status - public: lets the dashboard decide between
  # wallet sign-in, password setup and password login.
  def status(conn, _params) do
    set = Password.password_set?()

    json(conn, %{
      status: "ok",
      password_set: set,
      gate_enabled: Password.gate_enabled?(),
      setup_allowed: Password.setup_allowed?()
    })
  end

  # POST /admin/password/setup - first login: create the admin password.
  def setup(conn, params) do
    if Password.setup_allowed?() do
      case Password.set_password(params["password"]) do
        :ok ->
          issue_session(conn, params)

        {:error, :already_set} ->
          conn
          |> put_status(409)
          |> json(%{status: "error", error: "password_already_set"})

        {:error, :password_too_short} ->
          conn
          |> put_status(422)
          |> json(%{status: "error", error: "password_too_short"})

        {:error, reason} ->
          conn
          |> put_status(422)
          |> json(%{status: "error", error: inspect(reason)})
      end
    else
      conn
      |> put_status(403)
      |> json(%{status: "error", error: "password_auth_disabled"})
    end
  end

  # POST /admin/password/login - verify the admin password and issue a
  # regular wallet session token for the claimed wallet address.
  def login(conn, params) do
    cond do
      not Password.setup_allowed?() ->
        conn
        |> put_status(403)
        |> json(%{status: "error", error: "password_auth_disabled"})

      not Password.password_set?() ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "password_not_set"})

      Password.verify_password(params["password"]) ->
        issue_session(conn, params)

      true ->
        conn
        |> put_status(401)
        |> json(%{status: "error", error: "invalid_password"})
    end
  end

  defp issue_session(conn, params) do
    address =
      case params["wallet_address"] do
        address when is_binary(address) ->
          case String.trim(address) do
            "" -> fallback_address(conn)
            trimmed -> trimmed
          end

        _ ->
          fallback_address(conn)
      end

    # Make sure the password-authenticated wallet lands in admin_users when
    # no other admin source exists yet.
    Admin.bootstrap_admin(address)

    token = WalletSession.sign(address)

    conn
    |> WalletSession.put_session_cookie(token)
    |> json(%{status: "ok", address: address, token: token})
  end

  defp fallback_address(conn) do
    case Plug.Conn.get_req_header(conn, "x-wallet-address") do
      [address | _] when is_binary(address) ->
        case String.trim(address) do
          "" -> "admin"
          trimmed -> trimmed
        end

      _ ->
        "admin"
    end
  end
end

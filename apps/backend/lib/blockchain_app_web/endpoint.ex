defmodule BlockchainAppWeb.Endpoint do
  use Phoenix.Endpoint, otp_app: :blockchain_app
  require Logger

  @session_options [
    store: :cookie,
    key: "_blockchain_app_key",
    signing_salt: "aiuFq29U",
    same_site: "Lax"
  ]

  socket "/socket", BlockchainAppWeb.UserSocket,
    websocket: [check_origin: false],
    longpoll: false

  # Handle OPTIONS requests globally at endpoint level
  plug :handle_options_globally

  defp handle_options_globally(conn, _opts) do
    if conn.method == "OPTIONS" do
      Logger.info("Global OPTIONS handler in endpoint: #{conn.request_path}")

      conn
      |> Plug.Conn.put_resp_header("access-control-allow-origin", "*")
      |> Plug.Conn.put_resp_header(
        "access-control-allow-methods",
        "GET, POST, PUT, PATCH, DELETE, OPTIONS"
      )
      |> Plug.Conn.put_resp_header(
        "access-control-allow-headers",
        "Content-Type, Accept, Authorization, x-wallet-address"
      )
      |> Plug.Conn.put_resp_header("access-control-max-age", "86400")
      |> Plug.Conn.send_resp(200, "")
      |> Plug.Conn.halt()
    else
      conn
    end
  end

  plug BlockchainAppWeb.Plugs.RequestLogger

  plug Plug.Parsers,
    parsers: [:urlencoded, :multipart, :json],
    pass: ["*/*"],
    json_decoder: Jason,
    body_reader: {BlockchainAppWeb.BodyReader, :read_body, []}

  if code_reloading? do
    plug Phoenix.CodeReloader
  end

  plug Plug.RequestId
  plug Plug.Telemetry, event_prefix: [:phoenix, :endpoint]
  plug Plug.MethodOverride
  plug Plug.Head
  plug Plug.Session, @session_options
  plug BlockchainAppWeb.Router
end

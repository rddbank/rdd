defmodule BlockchainAppWeb.Plugs.RequestLogger do
  @moduledoc """
  Plug to log all API requests with detailed information.
  """

  import Plug.Conn

  require Logger

  def init(opts), do: opts

  def call(conn, _opts) do
    start_time = System.monotonic_time(:millisecond)

    register_before_send(conn, fn conn ->
      end_time = System.monotonic_time(:millisecond)
      duration = end_time - start_time

      log_request(conn, duration)
      conn
    end)
  end

  defp log_request(conn, duration) do
    method = conn.method
    path = conn.request_path
    status = conn.status
    remote_ip = get_remote_ip(conn)
    user_agent = get_req_header(conn, "user-agent")

    log_level = if status >= 500, do: :error, else: :info

    message = """
    API Request: #{method} #{path}
    Status: #{status}
    Duration: #{duration}ms
    Remote IP: #{remote_ip}
    User-Agent: #{user_agent}
    """

    Logger.log(log_level, String.trim(message))
  end

  defp get_remote_ip(conn) do
    case get_req_header(conn, "x-forwarded-for") do
      [ip | _] ->
        ip

      [] ->
        case conn.remote_ip do
          {a, b, c, d} ->
            "#{a}.#{b}.#{c}.#{d}"

          {a, b, c, d, e, f, g, h} ->
            <<a::16, b::16, c::16, d::16, e::16, f::16, g::16, h::16>>
            |> :inet.ntoa()
            |> to_string()

          _ ->
            "unknown"
        end
    end
  end
end

defmodule BlockchainAppWeb.Plugs.RequirePermission do
  @moduledoc """
  Requires the wallet identified by the `x-wallet-address` header (or the
  `wallet_address`/`address` param/path param as a fallback) to hold a
  bitmask permission on the resource/action given in `init/1` opts.
  """

  import Plug.Conn

  alias BlockchainApp.Admin

  def init(opts), do: opts

  def call(conn, opts) do
    {resource, action} = Keyword.fetch!(opts, :permission)
    wallet = wallet_address(conn)

    cond do
      is_nil(wallet) or wallet == "" ->
        forbidden(conn, 401, "wallet_required")

      Admin.has_permission?(wallet, resource, action) ->
        conn

      true ->
        forbidden(conn, 403, "forbidden")
    end
  end

  defp wallet_address(conn) do
    case get_req_header(conn, "x-wallet-address") do
      [header | _] when header != "" ->
        header

      _ ->
        conn.params["wallet_address"] ||
          conn.params["address"] ||
          conn.path_params["address"]
    end
  end

  defp forbidden(conn, status, error) do
    body = Jason.encode!(%{status: "error", error: error})

    conn
    |> put_resp_content_type("application/json")
    |> send_resp(status, body)
    |> halt()
  end
end

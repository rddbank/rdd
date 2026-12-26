defmodule BlockchainAppWeb.Plugs.RequirePermission do
  @moduledoc """
  Requires the wallet identified by a verified `ton_proof` session token
  (`Authorization: Bearer`, see `BlockchainApp.Auth.WalletSession`) to hold a
  bitmask permission on the resource/action given in `init/1` opts.
  """

  import Plug.Conn

  alias BlockchainApp.Admin
  alias BlockchainApp.Auth.WalletSession

  def init(opts), do: opts

  def call(conn, opts) do
    {resource, action} = Keyword.fetch!(opts, :permission)
    wallet = WalletSession.wallet_address(conn)

    cond do
      is_nil(wallet) or wallet == "" ->
        forbidden(conn, 401, "wallet_required")

      Admin.has_permission?(wallet, resource, action) ->
        conn

      true ->
        forbidden(conn, 403, "forbidden")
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

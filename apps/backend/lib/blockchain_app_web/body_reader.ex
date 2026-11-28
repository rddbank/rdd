defmodule BlockchainAppWeb.BodyReader do
  def read_body(conn, _opts) do
    {:ok, body, conn} = Plug.Conn.read_body(conn)
    conn = Plug.Conn.assign(conn, :raw_body, body)
    {:ok, body, conn}
  end
end

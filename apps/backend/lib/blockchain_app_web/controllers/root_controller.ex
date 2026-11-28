defmodule BlockchainAppWeb.RootController do
  use BlockchainAppWeb, :controller

  def index(conn, _params) do
    conn
    |> put_status(404)
    |> json(%{errors: %{detail: "Not Found"}})
  end
end

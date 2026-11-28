defmodule BlockchainAppWeb.RootControllerTest do
  use ExUnit.Case, async: true

  import Plug.Test

  alias BlockchainAppWeb.RootController

  test "index returns 404 json" do
    conn = conn(:get, "/")

    conn = RootController.index(conn, %{})

    assert conn.status == 404
    assert conn.resp_body =~ "Not Found"
  end
end

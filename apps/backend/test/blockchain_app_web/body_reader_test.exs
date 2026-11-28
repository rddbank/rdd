defmodule BlockchainAppWeb.BodyReaderTest do
  use ExUnit.Case, async: true

  import Plug.Test

  alias BlockchainAppWeb.BodyReader

  test "reads body and assigns raw_body" do
    conn = conn(:post, "/transaction", ~s({"a":1}))

    assert {:ok, body, conn} = BodyReader.read_body(conn, [])
    assert body == ~s({"a":1})
    assert conn.assigns[:raw_body] == ~s({"a":1})
  end

  test "handles empty body" do
    conn = conn(:post, "/transaction", "")

    assert {:ok, body, conn} = BodyReader.read_body(conn, [])
    assert body == ""
    assert conn.assigns[:raw_body] == ""
  end
end

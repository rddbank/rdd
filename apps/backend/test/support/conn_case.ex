defmodule BlockchainApp.ConnCase do
  @moduledoc """
  This module defines the test case to be used by
  tests that require setting up a connection.

  Such tests rely on `Phoenix.ConnTest` and also
  import other functionality to make it easier
  to build common data structures and query the data layer.

  Finally, remember to set `@endpoint BlockchainAppWeb.Endpoint`
  in your test cases.
  """

  use ExUnit.CaseTemplate

  using do
    quote do
      @endpoint BlockchainAppWeb.Endpoint

      use BlockchainAppWeb, :verified_routes

      # The default endpoint for testing
      @endpoint BlockchainAppWeb.Endpoint

      import Ecto.Query
      import Plug.Conn
      import Phoenix.ConnTest
      import BlockchainApp.Fixtures

      alias BlockchainApp.Repo

      @doc """
      Returns a conn authenticated as `address`: a signed wallet session token
      in `Authorization: Bearer` plus the legacy `x-wallet-address` header.
      """
      def with_wallet(conn, address) do
        token = BlockchainApp.Auth.WalletSession.sign(address)

        conn
        |> Plug.Conn.delete_req_header("authorization")
        |> Plug.Conn.put_req_header("authorization", "Bearer " <> token)
        |> Plug.Conn.delete_req_header("x-wallet-address")
        |> Plug.Conn.put_req_header("x-wallet-address", address)
      end
    end
  end

  @admin_wallet "UQTestAdminWallet0000000000000000000000000000000000000000"

  setup tags do
    BlockchainApp.DataCase.setup_sandbox(tags)

    conn =
      Phoenix.ConnTest.build_conn()
      |> Plug.Conn.put_req_header("x-wallet-address", @admin_wallet)
      |> Plug.Conn.put_req_header(
        "authorization",
        "Bearer " <> BlockchainApp.Auth.WalletSession.sign(@admin_wallet)
      )

    {:ok, conn: conn}
  end
end

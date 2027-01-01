defmodule BlockchainAppWeb.WalletsControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Wallets.Wallet

  describe "GET /wallets" do
    test "lists registered wallets", %{conn: conn} do
      insert_wallet(%{"address" => ton_address()})
      insert_wallet(%{"address" => other_ton_address()})

      conn = get(conn, ~p"/wallets")
      body = json_response(conn, 200)

      assert body["status"] == "ok"
      assert length(body["wallets"]) == 2
      assert Enum.any?(body["wallets"], &(&1["address"] == ton_address()))
    end

    test "returns empty list when no wallets exist", %{conn: conn} do
      conn = get(conn, ~p"/wallets")
      body = json_response(conn, 200)

      assert body["status"] == "ok"
      assert body["wallets"] == []
    end

    test "filters wallets by network environment", %{conn: conn} do
      testnet_network = insert_network()
      mainnet_network = insert_network(%{"name" => "Ethereum", "testnet" => false})
      unbound_address = "0:#{String.duplicate("ef", 32)}"

      insert_wallet(%{
        "address" => ton_address(),
        "network_id" => testnet_network.id
      })

      insert_wallet(%{
        "address" => other_ton_address(),
        "network_id" => mainnet_network.id
      })

      insert_wallet(%{"address" => unbound_address})

      conn = get(conn, ~p"/wallets?testnet=true")
      body = json_response(conn, 200)

      assert Enum.sort(Enum.map(body["wallets"], & &1["address"])) ==
               Enum.sort([ton_address(), unbound_address])

      conn = get(conn, ~p"/wallets?testnet=false")
      body = json_response(conn, 200)

      assert Enum.sort(Enum.map(body["wallets"], & &1["address"])) ==
               Enum.sort([other_ton_address(), unbound_address])
    end
  end

  describe "POST /wallets" do
    test "creates a wallet", %{conn: conn} do
      conn = post(conn, ~p"/wallets", %{"address" => ton_address()})
      body = json_response(conn, 201)

      assert body["status"] == "ok"
      assert body["wallet"]["address"] == ton_address()
      assert Repo.get_by(Wallet, address: ton_address())
    end

    test "is idempotent for an existing address", %{conn: conn} do
      insert_wallet(%{"address" => ton_address()})

      conn = post(conn, ~p"/wallets", %{"address" => ton_address()})
      body = json_response(conn, 201)

      assert body["status"] == "ok"
      assert body["wallet"]["address"] == ton_address()
      assert Repo.aggregate(Wallet, :count) == 1
    end

    test "returns 400 when address is missing", %{conn: conn} do
      conn = post(conn, ~p"/wallets", %{})
      body = json_response(conn, 400)

      assert body["error"] == "missing_fields"
      assert "address" in body["missing"]
    end

    test "returns 422 for an invalid address", %{conn: conn} do
      conn = post(conn, ~p"/wallets", %{"address" => "not-an-address"})
      assert json_response(conn, 422)["error"] == "validation_error"
    end

    test "creates a wallet with a network", %{conn: conn} do
      network = insert_network()

      conn =
        post(conn, ~p"/wallets", %{
          "address" => ton_address(),
          "network_id" => network.id
        })

      body = json_response(conn, 201)
      assert body["wallet"]["network_id"] == network.id
      assert body["wallet"]["network_name"] == network.name
    end

    test "returns 404 for an unknown network", %{conn: conn} do
      conn =
        post(conn, ~p"/wallets", %{
          "address" => ton_address(),
          "network_id" => 999_999
        })

      assert json_response(conn, 404)["error"] == "network_not_found"
    end
  end
end

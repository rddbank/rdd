defmodule BlockchainAppWeb.ProductsControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Products.Product

  setup do
    network = insert_network()
    currency = insert_currency(network: network)
    project = insert_project(network: network, currency: currency)
    {:ok, network: network, currency: currency, project: project}
  end

  defp valid_params(network, currency, project, overrides \\ %{}) do
    Map.merge(
      %{
        "title" => "My Product",
        "price" => "19.99",
        "quantity" => "3",
        "currency_symbol" => currency.symbol,
        "network_id" => network.id,
        "wallet_address" => ton_address(),
        "project_id" => project.id
      },
      overrides
    )
  end

  describe "POST /products" do
    test "creates a product", %{conn: conn, network: n, currency: c, project: p} do
      conn = post(conn, ~p"/products", valid_params(n, c, p))

      body = json_response(conn, 201)
      assert body["status"] == "ok"
      assert body["product"]["product_uid"]
      assert body["product"]["title"] == "My Product"
      assert body["product"]["quantity"] == 3
      assert body["product"]["is_active"] == true
    end

    test "returns 400 with missing fields", %{conn: conn} do
      conn = post(conn, ~p"/products", %{"title" => "x"})
      body = json_response(conn, 400)
      assert body["error"] == "missing_fields"
    end

    test "returns 400 for invalid quantity", %{conn: conn, network: n, currency: c, project: p} do
      conn = post(conn, ~p"/products", valid_params(n, c, p, %{"quantity" => "-1"}))
      assert json_response(conn, 400)["error"] == "invalid_quantity"
    end

    test "returns 404 for unknown project", %{conn: conn, network: n, currency: c} do
      conn = post(conn, ~p"/products", valid_params(n, c, %{id: 999_999}))
      assert json_response(conn, 404)["error"] == "project_not_found"
    end
  end

  describe "GET /products" do
    test "lists products", %{conn: conn, network: n, currency: c, project: p} do
      product = insert_product(network: n, currency: c, project: p)

      conn = get(conn, ~p"/products")
      body = json_response(conn, 200)
      assert Enum.any?(body["products"], &(&1["product_uid"] == product.product_uid))
    end

    test "filters by project_id", %{conn: conn, network: n, currency: c, project: p} do
      product = insert_product(network: n, currency: c, project: p)

      conn = get(conn, ~p"/products?project_id=#{p.id}")
      body = json_response(conn, 200)
      assert [%{"product_uid" => uid}] = body["products"]
      assert uid == product.product_uid
    end

    test "filters by testnet environment", %{conn: conn, network: n, currency: c, project: p} do
      testnet_product = insert_product(network: n, currency: c, project: p)

      mainnet_network = insert_network(%{"name" => "TON", "testnet" => false})
      mainnet_currency = insert_currency(network: mainnet_network)
      mainnet_product = insert_product(network: mainnet_network, currency: mainnet_currency)

      conn = get(conn, ~p"/products?testnet=true")
      body = json_response(conn, 200)

      assert Enum.map(body["products"], & &1["product_uid"]) == [
               testnet_product.product_uid
             ]

      conn = get(conn, ~p"/products?testnet=false")
      body = json_response(conn, 200)

      assert Enum.map(body["products"], & &1["product_uid"]) == [
               mainnet_product.product_uid
             ]
    end
  end

  describe "GET /products/:product_uid" do
    test "returns product", %{conn: conn, network: n, currency: c, project: p} do
      product = insert_product(network: n, currency: c, project: p)

      conn = get(conn, ~p"/products/#{product.product_uid}")
      body = json_response(conn, 200)
      assert body["product"]["product_uid"] == product.product_uid
    end

    test "returns 404 for unknown uid", %{conn: conn} do
      conn = get(conn, ~p"/products/nonexistent")
      assert json_response(conn, 404)["error"] == "product_not_found"
    end
  end

  describe "PATCH /products/:product_uid" do
    test "updates product", %{conn: conn, network: n, currency: c, project: p} do
      product = insert_product(network: n, currency: c, project: p)

      conn =
        patch(conn, ~p"/products/#{product.product_uid}", %{
          "title" => "Updated",
          "price" => "29.99",
          "quantity" => "10"
        })

      body = json_response(conn, 200)
      assert body["product"]["title"] == "Updated"
      assert body["product"]["quantity"] == 10
    end

    test "returns 400 when no fields to update", %{
      conn: conn,
      network: n,
      currency: c,
      project: p
    } do
      product = insert_product(network: n, currency: c, project: p)
      conn = patch(conn, ~p"/products/#{product.product_uid}", %{})
      assert json_response(conn, 400)["error"] == "no_fields_to_update"
    end

    test "returns 404 for unknown uid", %{conn: conn} do
      conn = patch(conn, ~p"/products/nonexistent", %{"title" => "x"})
      assert json_response(conn, 404)
    end
  end

  describe "DELETE /products/:product_uid" do
    test "deletes product", %{conn: conn, network: n, currency: c, project: p} do
      product = insert_product(network: n, currency: c, project: p)

      conn = delete(conn, ~p"/products/#{product.product_uid}")
      assert json_response(conn, 200)["message"] == "product_deleted"
      refute Repo.get_by(Product, product_uid: product.product_uid)
    end
  end

  describe "product transactions" do
    test "GET /products/:uid/transactions returns linked transactions", %{
      conn: conn,
      network: n,
      currency: c,
      project: p
    } do
      product = insert_product(network: n, currency: c, project: p)

      conn = get(conn, ~p"/products/#{product.product_uid}/transactions")
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert body["transactions"] == []
      assert body["product"]["product_uid"] == product.product_uid
    end

    test "POST /products/:uid/transactions creates transaction", %{
      conn: conn,
      network: n,
      currency: c,
      project: p
    } do
      product = insert_product(network: n, currency: c, project: p)

      conn =
        post(conn, ~p"/products/#{product.product_uid}/transactions", %{
          "wallet_address" => ton_address(),
          "project_id" => p.id
        })

      body = json_response(conn, 201)
      assert body["transaction"]["status"] == "pending"
      assert body["transaction"]["project_id"] == p.id
    end

    test "POST returns 404 for unknown product", %{conn: conn, project: p} do
      conn =
        post(conn, ~p"/products/nonexistent/transactions", %{
          "wallet_address" => ton_address(),
          "project_id" => p.id
        })

      assert json_response(conn, 404)
    end
  end
end

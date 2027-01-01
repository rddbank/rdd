defmodule BlockchainAppWeb.ServicesControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Services.Service

  setup do
    network = insert_network()
    currency = insert_currency(network: network)
    project = insert_project(network: network, currency: currency)
    {:ok, network: network, currency: currency, project: project}
  end

  defp valid_params(network, currency, project, overrides \\ %{}) do
    Map.merge(
      %{
        "title" => "My Service",
        "price" => "9.99",
        "currency_symbol" => currency.symbol,
        "network_id" => network.id,
        "wallet_address" => ton_address(),
        "project_id" => project.id
      },
      overrides
    )
  end

  describe "POST /services" do
    test "creates a service", %{conn: conn, network: n, currency: c, project: p} do
      conn = post(conn, ~p"/services", valid_params(n, c, p))

      body = json_response(conn, 201)
      assert body["status"] == "ok"
      assert body["service"]["service_uid"]
      assert body["service"]["title"] == "My Service"
      assert body["service"]["is_active"] == true
    end

    test "returns 400 with missing fields", %{conn: conn} do
      conn = post(conn, ~p"/services", %{"title" => "x"})
      body = json_response(conn, 400)
      assert body["error"] == "missing_fields"
    end

    test "returns 400 for invalid network_id", %{conn: conn, network: n, currency: c, project: p} do
      conn = post(conn, ~p"/services", valid_params(n, c, p, %{"network_id" => "abc"}))
      assert json_response(conn, 400)["error"] == "invalid_network_id"
    end

    test "returns 404 for unknown project", %{conn: conn, network: n, currency: c} do
      conn = post(conn, ~p"/services", valid_params(n, c, %{id: 999_999}))
      assert json_response(conn, 404)["error"] == "project_not_found"
    end
  end

  describe "GET /services" do
    test "lists services", %{conn: conn, network: n, currency: c, project: p} do
      service = insert_service(network: n, currency: c, project: p)

      conn = get(conn, ~p"/services")
      body = json_response(conn, 200)
      assert Enum.any?(body["services"], &(&1["service_uid"] == service.service_uid))
    end

    test "filters by wallet_address", %{conn: conn, network: n, currency: c, project: p} do
      service = insert_service(network: n, currency: c, project: p)

      conn = get(conn, ~p"/services?wallet_address=#{service.wallet_address}")
      body = json_response(conn, 200)
      assert [%{"service_uid" => uid}] = body["services"]
      assert uid == service.service_uid
    end

    test "filters by project_id", %{conn: conn, network: n, currency: c, project: p} do
      insert_service(network: n, currency: c, project: p)

      conn = get(conn, ~p"/services?project_id=#{p.id}")
      assert json_response(conn, 200)["services"] != []
    end

    test "filters by testnet environment", %{conn: conn, network: n, currency: c, project: p} do
      testnet_service = insert_service(network: n, currency: c, project: p)

      mainnet_network = insert_network(%{"name" => "TON", "testnet" => false})
      mainnet_currency = insert_currency(network: mainnet_network)
      mainnet_service = insert_service(network: mainnet_network, currency: mainnet_currency)

      conn = get(conn, ~p"/services?testnet=true")
      body = json_response(conn, 200)

      assert Enum.map(body["services"], & &1["service_uid"]) == [
               testnet_service.service_uid
             ]

      conn = get(conn, ~p"/services?testnet=false")
      body = json_response(conn, 200)

      assert Enum.map(body["services"], & &1["service_uid"]) == [
               mainnet_service.service_uid
             ]
    end
  end

  describe "GET /services/:service_uid" do
    test "returns service", %{conn: conn, network: n, currency: c, project: p} do
      service = insert_service(network: n, currency: c, project: p)

      conn = get(conn, ~p"/services/#{service.service_uid}")
      body = json_response(conn, 200)
      assert body["service"]["service_uid"] == service.service_uid
    end

    test "returns 404 for unknown uid", %{conn: conn} do
      conn = get(conn, ~p"/services/nonexistent")
      assert json_response(conn, 404)["error"] == "service_not_found"
    end
  end

  describe "PATCH /services/:service_uid" do
    test "updates service", %{conn: conn, network: n, currency: c, project: p} do
      service = insert_service(network: n, currency: c, project: p)

      conn =
        patch(conn, ~p"/services/#{service.service_uid}", %{
          "title" => "Updated",
          "price" => "19.99"
        })

      body = json_response(conn, 200)
      assert body["service"]["title"] == "Updated"
    end

    test "returns 400 when no fields to update", %{
      conn: conn,
      network: n,
      currency: c,
      project: p
    } do
      service = insert_service(network: n, currency: c, project: p)
      conn = patch(conn, ~p"/services/#{service.service_uid}", %{})
      assert json_response(conn, 400)["error"] == "no_fields_to_update"
    end

    test "returns 404 for unknown uid", %{conn: conn} do
      conn = patch(conn, ~p"/services/nonexistent", %{"title" => "x"})
      assert json_response(conn, 404)
    end
  end

  describe "DELETE /services/:service_uid" do
    test "deletes service", %{conn: conn, network: n, currency: c, project: p} do
      service = insert_service(network: n, currency: c, project: p)

      conn = delete(conn, ~p"/services/#{service.service_uid}")
      assert json_response(conn, 200)["message"] == "service_deleted"
      refute Repo.get_by(Service, service_uid: service.service_uid)
    end

    test "returns 404 for unknown uid", %{conn: conn} do
      conn = delete(conn, ~p"/services/nonexistent")
      assert json_response(conn, 404)
    end
  end

  describe "service transactions" do
    test "GET /services/:uid/transactions returns linked transactions", %{
      conn: conn,
      network: n,
      currency: c,
      project: p
    } do
      service = insert_service(network: n, currency: c, project: p)

      %{rows: [[tx_id]]} =
        Repo.query!(
          "INSERT INTO blockchain_transactions (id, event_timestamp, wallet_address, currency_symbol, network_id, tx_hash, amount, expiration_time, status, project_id, service_id, confirmations) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id",
          [
            "svc-tx-#{System.unique_integer([:positive])}",
            System.system_time(:second),
            ton_address(),
            c.symbol,
            n.id,
            "h#{System.unique_integer([:positive])}",
            Decimal.new("1"),
            DateTime.utc_now() |> DateTime.add(3600),
            "pending",
            p.id,
            service.id,
            0
          ]
        )

      conn = get(conn, ~p"/services/#{service.service_uid}/transactions")
      body = json_response(conn, 200)
      assert [%{"id" => ^tx_id}] = body["transactions"]
    end

    test "GET returns 404 for unknown service", %{conn: conn} do
      conn = get(conn, ~p"/services/nonexistent/transactions")
      assert json_response(conn, 404)
    end

    test "POST /services/:uid/transactions creates transaction", %{
      conn: conn,
      network: n,
      currency: c,
      project: p
    } do
      service = insert_service(network: n, currency: c, project: p)

      conn =
        post(conn, ~p"/services/#{service.service_uid}/transactions", %{
          "wallet_address" => ton_address(),
          "project_id" => p.id
        })

      body = json_response(conn, 201)
      assert body["transaction"]["status"] == "pending"
      assert body["transaction"]["id"]
      assert body["transaction"]["project_id"] == p.id
    end

    test "POST returns 400 with missing fields", %{
      conn: conn,
      network: n,
      currency: c,
      project: p
    } do
      service = insert_service(network: n, currency: c, project: p)
      conn = post(conn, ~p"/services/#{service.service_uid}/transactions", %{})
      assert json_response(conn, 400)["error"] == "missing_fields"
    end

    test "POST returns 404 for unknown service", %{conn: conn, project: p} do
      conn =
        post(conn, ~p"/services/nonexistent/transactions", %{
          "wallet_address" => ton_address(),
          "project_id" => p.id
        })

      assert json_response(conn, 404)
    end
  end
end

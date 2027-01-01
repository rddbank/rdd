defmodule BlockchainAppWeb.ProjectsControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.Permissions
  alias BlockchainApp.Wallets.Wallet

  setup do
    network = insert_network()
    currency = insert_currency(network: network)
    {:ok, network: network, currency: currency}
  end

  defp valid_project_params(network, currency, overrides \\ %{}) do
    Map.merge(
      %{
        "project_name" => "My Project",
        "currency_symbol" => currency.symbol,
        "network_id" => network.id,
        "wallet_address" => ton_address(),
        "min_amount" => "1",
        "max_amount" => "1000",
        "finalization_time" => 1800
      },
      overrides
    )
  end

  describe "POST /projects" do
    test "creates a project and wallet", %{conn: conn, network: n, currency: c} do
      conn = post(conn, ~p"/projects", valid_project_params(n, c))

      body = json_response(conn, 201)
      assert body["status"] == "ok"
      assert body["message"] == "project_created"
      assert body["project"]["project_uid"]
      assert body["project"]["is_active"] == true
      assert byte_size(Base.decode16!(body["secret_key"], case: :mixed)) == 32

      # wallet was created
      assert Repo.get_by(Wallet, address: ton_address())
    end

    test "returns 400 with missing fields", %{conn: conn} do
      conn = post(conn, ~p"/projects", %{"project_name" => "x"})
      body = json_response(conn, 400)
      assert body["error"] == "missing_fields"
      assert "currency_symbol" in body["missing"]
      assert "network_id" in body["missing"]
    end

    test "returns 400 for invalid network_id", %{conn: conn, network: n, currency: c} do
      conn = post(conn, ~p"/projects", valid_project_params(n, c, %{"network_id" => "abc"}))
      assert json_response(conn, 400)["error"] == "invalid_network_id"
    end

    test "returns 404 for unknown network", %{conn: conn, currency: c} do
      conn = post(conn, ~p"/projects", valid_project_params(%{id: 999_999}, c))
      assert json_response(conn, 404)["error"] == "network_or_currency_not_found"
    end

    test "returns 404 for unknown currency", %{conn: conn, network: n} do
      conn = post(conn, ~p"/projects", valid_project_params(n, %{symbol: "NOPE"}))
      assert json_response(conn, 404)["error"] == "network_or_currency_not_found"
    end

    test "returns 400 when currency belongs to another network", %{conn: conn} do
      n1 = insert_network(%{"name" => "TON"})
      n2 = insert_network(%{"name" => "Ethereum"})
      c2 = insert_currency(%{"network" => n2, "symbol" => "USDT"})

      conn = post(conn, ~p"/projects", valid_project_params(n1, c2))
      body = json_response(conn, 400)
      assert body["error"] == "currency_network_mismatch"
    end

    test "non-admin caller cannot create a project for another wallet",
         %{conn: conn, network: n, currency: c} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: ton_address(),
          permissions: Bitwise.bsl(1, 1),
          is_active: true
        })

      conn =
        conn
        |> with_wallet(ton_address())
        |> post(
          ~p"/projects",
          valid_project_params(n, c, %{"wallet_address" => other_ton_address()})
        )

      assert json_response(conn, 403)["error"] == "wallet_not_authorized"
    end

    test "non-admin caller can create a project for their own wallet",
         %{conn: conn, network: n, currency: c} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: ton_address(),
          permissions: Bitwise.bsl(1, 1),
          is_active: true
        })

      conn =
        conn
        |> with_wallet(ton_address())
        |> post(~p"/projects", valid_project_params(n, c))

      assert json_response(conn, 201)["status"] == "ok"
    end

    test "returns 422 for invalid project data", %{conn: conn, network: n, currency: c} do
      conn =
        post(
          conn,
          ~p"/projects",
          valid_project_params(n, c, %{
            "min_amount" => "100",
            "max_amount" => "1",
            "wallet_address" => "bad-address"
          })
        )

      body = json_response(conn, 422)
      assert body["error"] == "validation_error"
      assert body["errors"]
    end
  end

  describe "PATCH /projects/:project_uid and DELETE" do
    setup %{network: n, currency: c} do
      project = insert_project(network: n, currency: c)
      {:ok, project: project}
    end

    test "updates project fields", %{conn: conn, project: project} do
      conn = patch(conn, ~p"/projects/#{project.project_uid}", %{"project_name" => "Renamed"})
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert body["project"]["project_name"] == "Renamed"
    end

    test "returns 404 for unknown project_uid", %{conn: conn} do
      conn = patch(conn, ~p"/projects/#{Ecto.UUID.generate()}", %{"project_name" => "x"})
      assert json_response(conn, 404)["error"] == "project_not_found"
    end

    test "returns 400 when no fields to update", %{conn: conn, project: project} do
      conn = patch(conn, ~p"/projects/#{project.project_uid}", %{})
      assert json_response(conn, 400)["error"] == "no_fields_to_update"
    end

    test "returns 400 for invalid network_id", %{conn: conn, project: project} do
      conn = patch(conn, ~p"/projects/#{project.project_uid}", %{"network_id" => "abc"})
      assert json_response(conn, 400)["error"] == "invalid_network_id"
    end

    test "non-admin caller cannot update another wallet's project",
         %{conn: conn, project: project} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: other_ton_address(),
          permissions: Bitwise.bsl(1, 2),
          is_active: true
        })

      conn =
        conn
        |> with_wallet(other_ton_address())
        |> patch(~p"/projects/#{project.project_uid}", %{"project_name" => "Hijack"})

      assert json_response(conn, 403)["error"] == "wallet_not_authorized"
    end

    test "non-admin owner can update their own project",
         %{conn: conn, project: project} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: ton_address(),
          permissions: Bitwise.bsl(1, 2),
          is_active: true
        })

      conn =
        conn
        |> with_wallet(ton_address())
        |> patch(~p"/projects/#{project.project_uid}", %{"project_name" => "Mine"})

      assert json_response(conn, 200)["project"]["project_name"] == "Mine"
    end

    test "deletes a project", %{conn: conn, project: project} do
      conn = delete(conn, ~p"/projects/#{project.project_uid}")
      body = json_response(conn, 200)
      assert body["message"] == "project_deleted"
      refute Repo.get(BlockchainApp.Projects.Project, project.id)
    end

    test "returns 404 deleting unknown project", %{conn: conn} do
      conn = delete(conn, ~p"/projects/#{Ecto.UUID.generate()}")
      assert json_response(conn, 404)
    end
  end

  describe "GET /networks" do
    test "lists networks", %{conn: conn, network: n} do
      conn = get(conn, ~p"/networks")
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert Enum.any?(body["networks"], &(&1["name"] == n.name))
    end

    test "filters networks by testnet param", %{conn: conn, network: n} do
      insert_network(%{"name" => "Ethereum", "testnet" => false})

      conn = get(conn, ~p"/networks?testnet=true")
      body = json_response(conn, 200)
      assert Enum.all?(body["networks"], &(&1["testnet"] == true))
      assert Enum.any?(body["networks"], &(&1["id"] == n.id))

      conn = get(conn, ~p"/networks?testnet=false")
      body = json_response(conn, 200)
      assert Enum.all?(body["networks"], &(&1["testnet"] == false))
      refute Enum.any?(body["networks"], &(&1["id"] == n.id))
    end
  end

  describe "GET /networks/:network_id/currencies" do
    test "lists active currencies for network", %{conn: conn, network: n, currency: c} do
      conn = get(conn, ~p"/networks/#{n.id}/currencies")
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert Enum.any?(body["currencies"], &(&1["symbol"] == c.symbol))
    end

    test "returns 400 for non-integer network id", %{conn: conn} do
      conn = get(conn, ~p"/networks/abc/currencies")
      assert json_response(conn, 400)
    end

    test "returns 404 for unknown network", %{conn: conn} do
      conn = get(conn, ~p"/networks/999999/currencies")
      assert json_response(conn, 404)["error"] == "network_not_found"
    end
  end

  describe "GET /projects/:project_uid/stats" do
    setup %{network: n, currency: c} do
      project = insert_project(network: n, currency: c)
      {:ok, project: project}
    end

    test "returns stats for project", %{conn: conn, project: project} do
      insert_transaction(project, %{"status" => "confirmed", "amount" => Decimal.new("5")})

      conn = get(conn, ~p"/projects/#{project.project_uid}/stats")
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert body["stats"]["total_count"] == 1
      assert body["stats"]["success_count"] == 1
    end

    test "returns 404 for unknown project", %{conn: conn} do
      conn = get(conn, ~p"/projects/#{Ecto.UUID.generate()}/stats")
      assert json_response(conn, 404)
    end

    test "supports period param", %{conn: conn, project: project} do
      conn = get(conn, ~p"/projects/#{project.project_uid}/stats?period=1h")
      assert json_response(conn, 200)["status"] == "ok"
    end
  end

  describe "GET /projects/wallet/:address" do
    setup %{network: n, currency: c} do
      project = insert_project(network: n, currency: c)
      {:ok, project: project}
    end

    test "returns projects for wallet address with amounts", %{conn: conn, project: project} do
      now = System.system_time(:second)

      insert_transaction(project, %{
        "status" => "confirmed",
        "amount" => Decimal.new("5"),
        "event_timestamp" => now - 10
      })

      conn = get(conn, "/projects/wallet/#{project.wallet_address}")
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert [%{"project_uid" => uid, "amount" => amount} | _] = body["projects"]
      assert uid == project.project_uid
      assert Decimal.equal?(Decimal.new(to_string(amount)), Decimal.new("5"))
    end

    test "returns empty list for a non-admin wallet without projects", %{conn: conn} do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: other_ton_address(),
          permissions: Permissions.bit(:projects, :read)
        })

      conn =
        conn
        |> with_wallet(other_ton_address())
        |> get("/projects/wallet/#{other_ton_address()}")

      assert json_response(conn, 200)["projects"] == []
    end

    test "supports period param", %{conn: conn, project: project} do
      conn = get(conn, "/projects/wallet/#{project.wallet_address}?period=all")
      body = json_response(conn, 200)
      assert body["period"] == "all"
    end

    test "filters projects by network environment", %{conn: conn, project: project} do
      mainnet_network = insert_network(%{"name" => "TON", "testnet" => false})
      mainnet_currency = insert_currency(network: mainnet_network)

      mainnet_project =
        insert_project(%{
          "wallet_address" => project.wallet_address,
          "network" => mainnet_network,
          "currency" => mainnet_currency
        })

      conn = get(conn, "/projects/wallet/#{project.wallet_address}?testnet=true")
      body = json_response(conn, 200)

      assert Enum.map(body["projects"], & &1["project_uid"]) == [
               project.project_uid
             ]

      conn = get(conn, "/projects/wallet/#{project.wallet_address}?testnet=false")
      body = json_response(conn, 200)

      assert Enum.map(body["projects"], & &1["project_uid"]) == [
               mainnet_project.project_uid
             ]
    end

    test "admin caller sees projects across all wallets", %{
      conn: conn,
      project: project,
      network: n,
      currency: c
    } do
      other_project =
        insert_project(%{
          "wallet_address" => other_ton_address(),
          "network" => n,
          "currency" => c
        })

      conn = get(conn, "/projects/wallet/#{ton_address()}?period=all")
      body = json_response(conn, 200)
      uids = Enum.map(body["projects"], & &1["project_uid"])

      assert project.project_uid in uids
      assert other_project.project_uid in uids
    end

    test "non-admin caller only sees their own wallet's projects", %{
      conn: conn,
      project: project,
      network: n,
      currency: c
    } do
      {:ok, _} =
        Admin.create_user(%{
          wallet_address: ton_address(),
          permissions: Permissions.bit(:projects, :read)
        })

      other_project =
        insert_project(%{
          "wallet_address" => other_ton_address(),
          "network" => n,
          "currency" => c
        })

      conn =
        conn
        |> with_wallet(ton_address())
        |> get("/projects/wallet/#{other_ton_address()}?period=all")

      body = json_response(conn, 200)
      uids = Enum.map(body["projects"], & &1["project_uid"])

      assert project.project_uid in uids
      refute other_project.project_uid in uids
    end
  end

  describe "PUT/PATCH /projects/:project_uid/settings" do
    setup %{network: n, currency: c} do
      project = insert_project(network: n, currency: c)
      {:ok, project: project}
    end

    test "updates settings", %{conn: conn, project: project} do
      conn =
        put(conn, ~p"/projects/#{project.project_uid}/settings", %{
          "project_name" => "New Name",
          "merchant_url" => "https://new.example.com"
        })

      body = json_response(conn, 200)
      assert body["project"]["project_name"] == "New Name"
      assert body["project"]["merchant_url"] == "https://new.example.com"
    end

    test "returns 404 for unknown project", %{conn: conn} do
      conn = put(conn, ~p"/projects/#{Ecto.UUID.generate()}/settings", %{"project_name" => "x"})
      assert json_response(conn, 404)
    end
  end
end

defmodule BlockchainAppWeb.RoutingControllerTest do
  use BlockchainApp.ConnCase, async: false

  alias BlockchainApp.Repo
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.Swaps

  setup do
    eth_network = insert_network(%{name: "Ethereum", testnet: false})
    arb_network = insert_network(%{name: "Arbitrum", testnet: false})

    eth = insert_currency(%{symbol: "ETH", name: "Ether", network: eth_network})
    usdt = insert_currency(%{symbol: "USDT", name: "Tether", network: eth_network})
    usdc = insert_currency(%{symbol: "USDC", name: "USD Coin", network: arb_network})

    # The project itself lives on TON so the fixture wallet address validates;
    # routing hops only need the Ethereum/Arbitrum pairs above.
    ton_network = insert_network()
    ton_currency = insert_currency(%{symbol: "GRAM", network: ton_network})

    project =
      insert_project(%{
        project_name: "Routing Test",
        network: ton_network,
        currency: ton_currency,
        wallet_address: ton_address()
      })

    %{
      eth_network: eth_network,
      arb_network: arb_network,
      eth: eth,
      usdt: usdt,
      usdc: usdc,
      project: project
    }
  end

  describe "GET /swaps" do
    test "returns the venue catalog", %{conn: conn} do
      conn = get(conn, "/swaps")
      body = json_response(conn, 200)

      assert body["status"] == "ok"
      assert "Uniswap" in body["networks"]["ethereum"]
      assert "Across" in body["cross_swaps"]
      assert body["venue_kinds"]["Across"] == "cross"
    end
  end

  describe "GET /projects/:project_uid/routing" do
    test "returns stored settings", %{conn: conn, project: project} do
      conn = get(conn, "/projects/#{project.project_uid}/routing")
      body = json_response(conn, 200)

      assert body["status"] == "ok"
      assert body["routing"]["payouts"] == []
      assert body["routing"]["disabledSwaps"] == %{}
    end

    test "returns 404 for an unknown project", %{conn: conn} do
      conn = get(conn, "/projects/#{Ecto.UUID.generate()}/routing")
      assert json_response(conn, 404)["error"] == "project_not_found"
    end
  end

  describe "PUT /projects/:project_uid/routing" do
    test "persists and returns normalized settings",
         %{conn: conn, project: project, eth_network: eth_network} do
      settings = %{
        "payouts" => ["USDT@#{eth_network.id}"],
        "accepted" => ["ETH@#{eth_network.id}", "USDT@#{eth_network.id}"],
        "payoutWallets" => %{"USDT@#{eth_network.id}" => "UQWallet"},
        "disabledSwaps" => %{"#{eth_network.id}" => ["1inch", "NotARealVenue"]},
        "venueParams" => %{
          "#{eth_network.id}" => %{
            "Uniswap" => %{"fee" => 0.3, "tvl" => 1_000_000},
            "NotARealVenue" => %{"fee" => 1}
          },
          "cross" => %{"Across" => %{"fee" => 0.05}},
          "999999" => %{"Uniswap" => %{"fee" => 1}}
        }
      }

      conn = put(conn, "/projects/#{project.project_uid}/routing", settings)
      body = json_response(conn, 200)

      assert body["routing"]["payouts"] == settings["payouts"]
      assert body["routing"]["accepted"] == settings["accepted"]
      assert body["routing"]["payoutWallets"] == settings["payoutWallets"]
      # Unknown venue names are dropped on read.
      assert body["routing"]["disabledSwaps"] == %{
               "#{eth_network.id}" => ["1inch"]
             }

      # Unknown venues, unknown network scopes and the cross scope keep only
      # catalog venues; fee/tvl are normalized to numbers.
      assert body["routing"]["venueParams"] == %{
               "#{eth_network.id}" => %{
                 "Uniswap" => %{"fee" => 0.3, "tvl" => 1_000_000.0}
               },
               "cross" => %{"Across" => %{"fee" => 0.05}}
             }

      reloaded = Repo.reload!(project)
      assert reloaded.routing_settings["accepted"] == settings["accepted"]
    end

    test "rejects malformed settings", %{conn: conn, project: project} do
      conn =
        put(conn, "/projects/#{project.project_uid}/routing", %{
          "payouts" => "not-a-list"
        })

      assert json_response(conn, 422)["error"] == "invalid_routing_settings"
    end
  end

  describe "POST /swap/quote" do
    test "quotes a same-network hop with the deterministic provider",
         %{conn: conn, eth_network: net, eth: eth, usdt: usdt} do
      conn =
        post(conn, "/swap/quote", %{
          "from" => "#{eth.symbol}@#{net.id}",
          "to" => "#{usdt.symbol}@#{net.id}",
          "amount" => "2",
          "commission" => "1",
          "rates" => %{"ETH" => 3000, "USDT" => 1}
        })

      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert body["all_ok"] == true
      assert length(body["hops"]) == 1

      [hop] = body["hops"]
      assert hop["ok"] == true
      assert hop["provider"] in Swaps.swaps_for_network(%{name: "Ethereum"})
      assert hop["provider_kind"] == Swaps.venue_kind(hop["provider"])
      assert hop["rate"] == 3000.0
      assert_in_delta hop["amount_out"], 5940.0, 0.001
      assert body["final_amount"] == hop["amount_out"]
    end

    test "quotes a cross-network hop through a cross-chain venue",
         %{conn: conn, eth_network: eth_net, arb_network: arb_net, eth: eth, usdc: usdc} do
      conn =
        post(conn, "/swap/quote", %{
          "from" => "#{eth.symbol}@#{eth_net.id}",
          "to" => "#{usdc.symbol}@#{arb_net.id}",
          "amount" => "1",
          "rates" => %{"ETH" => 3000, "USDC" => 1}
        })

      body = json_response(conn, 200)
      [hop] = body["hops"]
      assert hop["provider"] in Swaps.cross_swaps()
      assert hop["provider_kind"] == "cross"
    end

    test "chains amounts across multiple hops",
         %{conn: conn, eth_network: net, eth: eth, usdt: usdt} do
      conn =
        post(conn, "/swap/quote", %{
          "from" => "#{eth.symbol}@#{net.id}",
          "via" => ["#{usdt.symbol}@#{net.id}"],
          "to" => "#{eth.symbol}@#{net.id}",
          "amount" => "1",
          "commission" => "0",
          "rates" => %{"ETH" => 3000, "USDT" => 1}
        })

      body = json_response(conn, 200)
      assert length(body["hops"]) == 2
      [first, second] = body["hops"]
      assert second["amount_in"] == first["amount_out"]
    end

    test "fails hops when the venue is disabled on the project",
         %{conn: conn, project: project, eth_network: net, eth: eth, usdt: usdt} do
      provider =
        Swaps.hop_provider(
          "#{eth.symbol}@#{net.id}",
          "#{usdt.symbol}@#{net.id}",
          Swaps.swaps_for_network(%{name: "Ethereum"})
        )

      settings = %{
        "payouts" => [],
        "accepted" => [],
        "disabledSwaps" => %{"#{net.id}" => [provider]}
      }

      Repo.update!(Project.changeset(project, %{routing_settings: settings}))

      conn =
        post(conn, "/swap/quote", %{
          "project_uid" => project.project_uid,
          "from" => "#{eth.symbol}@#{net.id}",
          "to" => "#{usdt.symbol}@#{net.id}",
          "amount" => "1",
          "rates" => %{"ETH" => 3000, "USDT" => 1}
        })

      body = json_response(conn, 200)
      assert body["all_ok"] == false
      assert hd(body["hops"])["ok"] == false
    end

    test "rejects invalid amounts and unknown pairs",
         %{conn: conn, eth_network: net, eth: eth} do
      conn =
        post(conn, "/swap/quote", %{
          "from" => "#{eth.symbol}@#{net.id}",
          "to" => "NOPE@#{net.id}",
          "amount" => "1",
          "rates" => %{"ETH" => 3000}
        })

      assert json_response(conn, 404)["error"] == "unknown_pair"

      conn =
        post(conn, "/swap/quote", %{
          "from" => "#{eth.symbol}@#{net.id}",
          "to" => "#{eth.symbol}@#{net.id}",
          "amount" => "-5",
          "rates" => %{"ETH" => 3000}
        })

      assert json_response(conn, 400)["error"] == "invalid_request"
    end
  end
end

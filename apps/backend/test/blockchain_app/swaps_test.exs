defmodule BlockchainApp.SwapsTest do
  use ExUnit.Case, async: true

  alias BlockchainApp.Swaps

  describe "swaps_for_network/1" do
    test "returns the venue list for a known network, case-insensitive" do
      assert "Uniswap" in Swaps.swaps_for_network(%{name: "Ethereum"})
      assert "STON.fi" in Swaps.swaps_for_network(%{name: "ton"})
    end

    test "returns an empty list for unknown or missing networks" do
      assert Swaps.swaps_for_network(%{name: "dogechain"}) == []
      assert Swaps.swaps_for_network(%{}) == []
      assert Swaps.swaps_for_network(nil) == []
    end
  end

  describe "venue_kind/1" do
    test "classifies routers, cross-chain venues and DEXes" do
      assert Swaps.venue_kind("1inch") == "router"
      assert Swaps.venue_kind("Jupiter") == "router"
      assert Swaps.venue_kind("Across") == "cross"
      assert Swaps.venue_kind("LI.FI") == "cross"
      assert Swaps.venue_kind("Uniswap") == "dex"
      assert Swaps.venue_kind("Curve") == "dex"
      assert Swaps.venue_kind("UnknownVenue") == "dex"
    end
  end

  describe "cross_network?/2" do
    test "is true only when both network ids exist and differ" do
      assert Swaps.cross_network?(%{network_id: 1}, %{network_id: 2})
      refute Swaps.cross_network?(%{network_id: 1}, %{network_id: 1})
      refute Swaps.cross_network?(%{}, %{network_id: 2})
      refute Swaps.cross_network?(nil, %{network_id: 2})
    end
  end

  describe "providers_for_hop/2" do
    test "cross-network hops use the cross-chain catalog" do
      assert Swaps.providers_for_hop(
               %{network_id: 1, network_name: "Ethereum"},
               %{network_id: 2, network_name: "Arbitrum"}
             ) == Swaps.cross_swaps()
    end

    test "same-network hops use the destination network catalog" do
      assert Swaps.providers_for_hop(
               %{network_id: 2, network_name: "Arbitrum"},
               %{network_id: 2, network_name: "Arbitrum"}
             ) == Swaps.swaps_for_network(%{name: "Arbitrum"})
    end
  end

  describe "hop_provider/3" do
    test "returns nil for an empty provider list" do
      assert Swaps.hop_provider("A", "B", []) == nil
    end

    test "is deterministic and stays inside the provider list" do
      providers = Swaps.swaps_for_network(%{name: "Ethereum"})
      first = Swaps.hop_provider("USDT@1", "USDC@1", providers)
      assert first == Swaps.hop_provider("USDT@1", "USDC@1", providers)
      assert first in providers
    end

    test "matches the frontend hash: (hash * 31 + charCode) mod 2^32" do
      # "A>B" -> ((65*31+62)*31+66) = 64453, 64453 rem 2 = 1
      assert Swaps.hop_provider("A", "B", ["X", "Y"]) == "Y"
      assert Swaps.hop_provider("A", "B", ["Y", "X"]) == "X"
    end
  end

  describe "catalog/0" do
    test "exposes networks, cross swaps and venue kinds" do
      catalog = Swaps.catalog()
      assert catalog.networks["ethereum"] != []
      assert catalog.cross_swaps == Swaps.cross_swaps()
      assert catalog.venue_kinds["Across"] == "cross"
    end
  end
end

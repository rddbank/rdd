defmodule BlockchainApp.Swaps do
  @moduledoc """
  Swap venue catalog and route resolution.

  Mirrors `apps/web/src/lib/swaps.js`: the same venue lists, venue kinds and
  deterministic hop provider hash, so the dashboard canvas and the backend
  quote endpoint always agree on which venue executes a hop.
  """

  # Swap venues (DEXes and aggregators) available per network, keyed by the
  # lowercase network name as stored in the networks table.
  @network_swaps %{
    "ethereum" => ["Uniswap", "Curve", "Balancer", "SushiSwap", "1inch"],
    "bsc" => ["PancakeSwap", "Biswap", "ApeSwap", "1inch", "Uniswap"],
    "polygon" => ["Uniswap", "QuickSwap", "Curve", "SushiSwap", "1inch"],
    "base" => ["Uniswap", "Aerodrome", "Curve", "SushiSwap", "1inch"],
    "arbitrum" => ["Uniswap", "Camelot", "Curve", "SushiSwap", "1inch"],
    "optimism" => ["Uniswap", "Velodrome", "Curve", "SushiSwap", "1inch"],
    "avalanche" => ["TraderJoe", "Pangolin", "SushiSwap", "Uniswap", "1inch"],
    "tron" => ["SunSwap"],
    "ton" => ["STON.fi", "DeDust", "TONCO"],
    "solana" => ["Jupiter", "Raydium", "Orca", "Meteora"],
    "bitcoin" => []
  }

  # Cross-chain swap venues: chain-agnostic routers that move an asset from
  # one network to another (intent-based bridges and aggregators).
  @cross_swaps ["Across", "Stargate", "Relay", "deBridge", "LI.FI"]

  # Venue kind: order routers/aggregators split flow across DEXes,
  # cross-chain venues bridge between networks, everything else is a DEX.
  @venue_kinds %{
    "1inch" => "router",
    "Jupiter" => "router",
    "TONCO" => "router",
    "Across" => "cross",
    "Stargate" => "cross",
    "Relay" => "cross",
    "deBridge" => "cross",
    "LI.FI" => "cross"
  }

  def network_swaps, do: @network_swaps
  def cross_swaps, do: @cross_swaps
  def venue_kinds, do: @venue_kinds

  # Pair maps carry both :name (currency) and :network_name, so the network
  # clause must come first.
  def swaps_for_network(%{network_name: name}) when is_binary(name) do
    Map.get(@network_swaps, String.downcase(name), [])
  end

  def swaps_for_network(%{name: name}) when is_binary(name) do
    Map.get(@network_swaps, String.downcase(name), [])
  end

  def swaps_for_network(_), do: []

  def venue_kind(provider), do: Map.get(@venue_kinds, provider, "dex")

  # A hop is cross-chain when both endpoints sit on different networks; those
  # hops resolve to CROSS_SWAPS instead of the destination chain's DEXes.
  def cross_network?(%{network_id: from_id}, %{network_id: to_id})
      when is_integer(from_id) and is_integer(to_id),
      do: from_id != to_id

  def cross_network?(_, _), do: false

  def providers_for_hop(from, to) do
    if cross_network?(from, to), do: @cross_swaps, else: swaps_for_network(to)
  end

  # Deterministic provider for a hop so the same route always resolves to the
  # same venue and disabling it has a predictable effect. The hash matches the
  # frontend implementation (`hash * 31 + charCode`, mod 2^32).
  def hop_provider(from_key, to_key, providers) when is_list(providers) do
    if providers == [] do
      nil
    else
      route = "#{from_key}>#{to_key}"

      hash =
        route
        |> String.to_charlist()
        |> Enum.reduce(0, fn char, acc -> rem(acc * 31 + char, 4_294_967_296) end)

      Enum.at(providers, rem(hash, length(providers)))
    end
  end

  def hop_provider(_, _, _), do: nil

  @doc """
  JSON catalog consumed by the dashboard: venue lists per lowercase network
  name, the cross-chain list and the kind of every known venue.
  """
  def catalog do
    %{
      networks: @network_swaps,
      cross_swaps: @cross_swaps,
      venue_kinds: @venue_kinds
    }
  end
end

// Swap venues (DEXes and aggregators) available per network, keyed by the
// network name as returned by /api/networks. The routing page lets projects
// disable individual venues; the simulation assigns each hop a deterministic
// provider from this catalog so disabled venues filter routes out.
export const NETWORK_SWAPS = {
  ethereum: ["Uniswap", "Curve", "Balancer", "SushiSwap", "1inch"],
  bsc: ["PancakeSwap", "Biswap", "ApeSwap", "1inch", "Uniswap"],
  polygon: ["Uniswap", "QuickSwap", "Curve", "SushiSwap", "1inch"],
  base: ["Uniswap", "Aerodrome", "Curve", "SushiSwap", "1inch"],
  arbitrum: ["Uniswap", "Camelot", "Curve", "SushiSwap", "1inch"],
  optimism: ["Uniswap", "Velodrome", "Curve", "SushiSwap", "1inch"],
  avalanche: ["TraderJoe", "Pangolin", "SushiSwap", "Uniswap", "1inch"],
  tron: ["SunSwap"],
  ton: ["STON.fi", "DeDust", "TONCO"],
  solana: ["Jupiter", "Raydium", "Orca", "Meteora"],
  bitcoin: [],
};

// Optional server-provided catalog (GET /api/swaps). When configured it
// replaces the built-in lists so the dashboard and backend stay in sync.
let catalogOverride = null;

export function configureSwaps(catalog) {
  catalogOverride = catalog && typeof catalog === "object" ? catalog : null;
}

function networkList(network) {
  // Pairs carry both `name` (currency) and `networkName`; network objects
  // only have `name`, so prefer the explicit network field.
  const raw = network?.networkName ?? network?.name;
  const name = typeof raw === "string" ? raw.toLowerCase() : "";
  if (!name) return [];
  if (catalogOverride?.networks?.[name]) {
    return catalogOverride.networks[name];
  }
  return NETWORK_SWAPS[name] || [];
}

export function swapsForNetwork(network) {
  return networkList(network);
}

// Cross-chain swap venues: chain-agnostic routers that move an asset from
// one network to another (intent-based bridges and aggregators).
export const CROSS_SWAPS = ["Across", "Stargate", "Relay", "deBridge", "LI.FI"];

// Venue kind: order routers/aggregators split flow across DEXes, cross-chain
// venues bridge between networks, everything else is a plain DEX pool.
const VENUE_KINDS = {
  "1inch": "router",
  Jupiter: "router",
  TONCO: "router",
  Across: "cross",
  Stargate: "cross",
  Relay: "cross",
  deBridge: "cross",
  "LI.FI": "cross",
};

export function venueKind(provider) {
  return (
    catalogOverride?.venue_kinds?.[provider] || VENUE_KINDS[provider] || "dex"
  );
}

// A hop is cross-chain when both endpoints sit on different networks; those
// hops resolve to CROSS_SWAPS instead of the destination chain's DEXes.
export function isCrossNetwork(from, to) {
  return !!(
    from?.networkId &&
    to?.networkId &&
    from.networkId !== to.networkId
  );
}

export function providersForHop(from, to) {
  if (isCrossNetwork(from, to)) {
    return catalogOverride?.cross_swaps || CROSS_SWAPS;
  }
  return networkList(to);
}

// Deterministic provider for a hop so the same route always resolves to the
// same venue and disabling it has a predictable effect.
export function hopProvider(fromKey, toKey, providers) {
  if (!providers.length) return null;
  const route = `${fromKey}>${toKey}`;
  let hash = 0;
  for (let i = 0; i < route.length; i += 1) {
    hash = (hash * 31 + route.charCodeAt(i)) >>> 0;
  }
  return providers[hash % providers.length];
}

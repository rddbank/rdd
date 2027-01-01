import { BUYERS, MOCK_WALLET } from "./config";
import { failureReasonFor, hashOf } from "./failure";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const nowSec = Math.floor(Date.now() / 1000);
const iso = (ts) => new Date(ts * 1000).toISOString();

export const MOCK_NETWORKS = [
  { id: 1, name: "TON", slug: "ton", testnet: false },
  { id: 2, name: "TRON", slug: "tron", testnet: false },
  { id: 3, name: "Ethereum", slug: "ethereum", testnet: false },
  { id: 4, name: "TON", slug: "ton", testnet: true },
  { id: 5, name: "TRON", slug: "tron", testnet: true },
  { id: 6, name: "Ethereum", slug: "ethereum", testnet: true },
];

export const MOCK_CURRENCIES = {
  1: [
    { symbol: "GRAM", name: "Gram", is_active: true },
    { symbol: "USDT", name: "Tether USD", is_active: true },
    { symbol: "NOT", name: "Notcoin", is_active: false },
  ],
  2: [
    { symbol: "TRX", name: "TRON", is_active: true },
    { symbol: "USDT", name: "Tether USD", is_active: true },
  ],
  3: [
    { symbol: "ETH", name: "Ether", is_active: true },
    { symbol: "USDT", name: "Tether USD", is_active: true },
    { symbol: "USDC", name: "USD Coin", is_active: true },
  ],
  4: [
    { symbol: "GRAM", name: "Gram", is_active: true },
    { symbol: "USDT", name: "Tether USD", is_active: true },
  ],
  5: [
    { symbol: "TRX", name: "TRON", is_active: true },
    { symbol: "USDT", name: "Tether USD", is_active: true },
  ],
  6: [
    { symbol: "ETH", name: "Ether", is_active: true },
    { symbol: "USDT", name: "Tether USD", is_active: true },
  ],
};

export const MOCK_PROJECTS = [
  {
    id: 1,
    project_uid: "prj_rd_store",
    project_name: "Red Diamond Store",
    description: "Merchant checkout for the Red Diamond merch store.",
    wallet_address: MOCK_WALLET,
    network_id: 1,
    currency_symbol: "GRAM",
    network: "TON",
    min_amount: 1,
    max_amount: 5000,
    amount: 3240,
    merchant_url: "https://shop.rddbank.com",
    created_at: iso(nowSec - 90 * DAY),
    priceChange: 2.21,
  },
  {
    id: 2,
    project_uid: "prj_heart_fund",
    project_name: "Children's Heart Fund",
    description:
      "Charity campaign raising funds for pediatric cardiac surgery.",
    wallet_address: MOCK_WALLET,
    network_id: 1,
    currency_symbol: "GRAM",
    network: "TON",
    min_amount: 1,
    max_amount: 10000,
    goal: 10000,
    current_amount: 6420,
    amount: 6420,
    merchant_url: "https://rddbank.com/fund",
    created_at: iso(nowSec - 140 * DAY),
    priceChange: -1.45,
  },
  {
    id: 3,
    project_uid: "prj_coffee",
    project_name: "Coffee Shop",
    description: "Coffee beans and subscriptions paid in USDT.",
    wallet_address: MOCK_WALLET,
    network_id: 2,
    currency_symbol: "USDT",
    network: "TRON",
    min_amount: 5,
    max_amount: 2000,
    goal: 0,
    current_amount: 1840.75,
    amount: 1840.75,
    merchant_url: "https://coffee.example.com",
    created_at: iso(nowSec - 45 * DAY),
    priceChange: 5.67,
  },
  {
    id: 4,
    project_uid: "prj_nft_pass",
    project_name: "NFT Mint Pass",
    description: "Limited NFT drop for the Red Diamond community.",
    wallet_address: MOCK_WALLET,
    network_id: 3,
    currency_symbol: "ETH",
    network: "Ethereum",
    min_amount: 0.01,
    max_amount: 10,
    amount: 12.4,
    merchant_url: "https://nft.rddbank.com",
    created_at: iso(nowSec - 21 * DAY),
    priceChange: -3.12,
  },
  {
    id: 5,
    project_uid: "prj_clean_water",
    project_name: "Clean Water Project",
    description: "Building wells and water filters for rural schools.",
    wallet_address: MOCK_WALLET,
    network_id: 1,
    currency_symbol: "GRAM",
    network: "TON",
    min_amount: 1,
    max_amount: 15000,
    goal: 15000,
    current_amount: 8470,
    amount: 8470,
    merchant_url: "https://rddbank.com/water",
    created_at: iso(nowSec - 75 * DAY),
    priceChange: 0.83,
  },
];

// Extra demo projects so the project strip and pickers have volume.
const NETWORK_META = {
  1: { currency: "GRAM", network: "TON", min: 1, max: 15000 },
  2: { currency: "USDT", network: "TRON", min: 5, max: 2000 },
  3: { currency: "ETH", network: "Ethereum", min: 0.01, max: 10 },
};

const EXTRA_PROJECT_BLUEPRINTS = [
  ["Sunrise Bakery", 1, 8000],
  ["Green Leaf Studio", 3, 120],
  ["Night Owl Records", 2, 3000],
  ["Pixel Forge", 3, 60],
  ["Ocean Rescue", 1, 20000],
  ["River Cleanup Fund", 1, 12000],
  ["Tech Makers Lab", 3, 200],
  ["Urban Garden", 2, 1500],
  ["Local Radio Boost", 1, 6000],
  ["Shelter Dog Fund", 1, 4000],
  ["Solar School", 3, 80],
  ["Youth Coding Camp", 2, 2500],
  ["Open Source Lab", 3, 40],
  ["Startup Launch Pool", 1, 25000],
  ["Bike Repair Station", 2, 900],
  ["Art Gallery Night", 3, 150],
  ["Mountain Trails Fund", 1, 10000],
  ["Community Kitchen", 1, 7000],
  ["Film Festival", 2, 5000],
  ["Live Music Venue", 3, 300],
  ["Crypto Art Hub", 1, 15000],
  ["Gaming Guild", 3, 250],
  ["DeFi Research Lab", 2, 8000],
  ["Web3 Academy", 1, 12000],
  ["NFT Marketplace", 3, 500],
  ["Metaverse Builders", 2, 4000],
  ["DAO Treasury", 1, 30000],
  ["Validator Network", 2, 10000],
  ["Cross-Chain Bridge", 3, 800],
  ["Smart Contract Audit", 1, 18000],
  ["Layer2 Scaling Fund", 2, 15000],
  ["Privacy Tools", 3, 600],
  ["Wallet UX Project", 1, 9000],
  ["Onboarding Campaign", 2, 3500],
  ["Security Bounty Pool", 1, 22000],
  ["Developer Grants", 3, 450],
  ["Hackathon Prize Fund", 2, 6000],
  ["Community Rewards", 1, 11000],
  ["Ecosystem Growth", 3, 750],
  ["Infra Node Fund", 2, 7500],
];

MOCK_PROJECTS.push(
  ...EXTRA_PROJECT_BLUEPRINTS.map(([name, networkId, goal], index) => {
    const meta = NETWORK_META[networkId];
    const hasGoal = index % 3 !== 2;
    const raised = Math.round(goal * (0.15 + ((index * 7) % 70) / 100));

    return {
      id: MOCK_PROJECTS.length + index + 1,
      project_uid: `prj_demo_${String(index + 1).padStart(2, "0")}`,
      project_name: name,
      description: `Demo project: ${name}.`,
      wallet_address: MOCK_WALLET,
      network_id: networkId,
      currency_symbol: meta.currency,
      network: meta.network,
      min_amount: meta.min,
      max_amount: meta.max,
      goal: hasGoal ? goal : 0,
      current_amount: raised,
      amount: raised,
      merchant_url: `https://rddbank.com/demo/${index + 1}`,
      created_at: iso(nowSec - (6 + index * 5) * DAY),
      priceChange: Math.round((((index * 13) % 31) - 15) * 10) / 10,
    };
  }),
);

// Testnet environment projects: same merchant wallet, different networks.
export const MOCK_TESTNET_PROJECTS = [
  {
    id: MOCK_PROJECTS.length + 1,
    project_uid: "prj_testnet_store",
    project_name: "Testnet Store",
    description: "Sandbox merchant checkout on TON testnet.",
    wallet_address: MOCK_WALLET,
    network_id: 4,
    currency_symbol: "GRAM",
    network: "TON",
    network_testnet: true,
    min_amount: 1,
    max_amount: 5000,
    amount: 128.5,
    merchant_url: "https://shop.rddbank.com/testnet",
    created_at: iso(nowSec - 12 * DAY),
    priceChange: 0.4,
  },
  {
    id: MOCK_PROJECTS.length + 2,
    project_uid: "prj_testnet_fund",
    project_name: "Testnet Charity Fund",
    description: "Sandbox donation campaign on testnet networks.",
    wallet_address: MOCK_WALLET,
    network_id: 5,
    currency_symbol: "USDT",
    network: "TRON",
    network_testnet: true,
    min_amount: 1,
    max_amount: 1000,
    goal: 5000,
    current_amount: 640,
    amount: 640,
    merchant_url: "https://rddbank.com/testnet-fund",
    created_at: iso(nowSec - 8 * DAY),
    priceChange: -0.9,
  },
];

MOCK_PROJECTS.push(...MOCK_TESTNET_PROJECTS);

const MOCK_COUNTRIES = [
  "United States",
  "Germany",
  "United Kingdom",
  "Brazil",
  "Nigeria",
  "Japan",
  "Turkey",
  "India",
  "France",
  "Canada",
];

function countryFor(id) {
  return MOCK_COUNTRIES[hashOf(id) % MOCK_COUNTRIES.length];
}

function fakeHash(seed) {
  let hex = "";
  for (let i = 0; i < 8; i += 1) {
    hex += hashOf(`${seed}:${i}`).toString(16).padStart(8, "0");
  }
  return `0x${hex}`;
}

function makeHop({
  from_currency,
  from_network,
  to_currency,
  to_network,
  amount_in,
  amount_out,
  provider,
  status = "confirmed",
  seed,
  at,
}) {
  return {
    from_currency,
    from_network,
    to_currency,
    to_network,
    amount_in,
    amount_out,
    rate:
      amount_in && amount_out
        ? Number((amount_out / amount_in).toFixed(6))
        : null,
    provider,
    tx_hash: fakeHash(seed),
    status,
    timestamp: at,
  };
}

const SWAP_PROVIDERS = ["SwapFlow", "Relay", "ChangeNow", "Sideshift"];

// Builds swap hops for an arbitrary node chain: each consecutive pair of
// [currency, network] nodes becomes one stage. Supports failed/pending cuts.
function pathFromNodes({ id, nodes, amount, ago, failedAt, pendingAt }) {
  const stages = [];

  for (let i = 0; i < nodes.length - 1; i += 1) {
    if (failedAt !== undefined && i > failedAt) break;

    let status = "confirmed";
    if (failedAt === i) {
      status = "failed";
    } else if (pendingAt !== undefined && i >= pendingAt) {
      status = i === pendingAt ? "processing" : "pending";
    }

    const value = i === 0 ? amount : stages[i - 1].amount_out;
    const out = Number(
      (value * (0.982 + (hashOf(`${id}:${i}`) % 14) / 1000)).toFixed(8),
    );
    const [fromCurrency, fromNetwork] = nodes[i];
    const [toCurrency, toNetwork] = nodes[i + 1];

    stages.push(
      makeHop({
        from_currency: fromCurrency,
        from_network: fromNetwork,
        to_currency: toCurrency,
        to_network: toNetwork,
        amount_in: value,
        amount_out: out,
        provider: SWAP_PROVIDERS[hashOf(`${id}:p${i}`) % SWAP_PROVIDERS.length],
        status,
        seed: `${id}:${i}`,
        at: iso(nowSec - ago + i * 90),
      }),
    );

    if (status === "failed") break;
  }

  return stages.length ? stages : undefined;
}

// Canonical routed nodes: swap to USDT on the source network, bridge USDT to
// the payout network, swap to the payout asset.
function canonicalNodes(fromCurrency, fromNetwork, toCurrency, toNetwork) {
  const nodes = [[fromCurrency, fromNetwork]];
  let currency = fromCurrency;
  let network = fromNetwork;

  if (currency !== "USDT") {
    nodes.push(["USDT", network]);
    currency = "USDT";
  }
  if (network !== toNetwork) {
    nodes.push(["USDT", toNetwork]);
    network = toNetwork;
  }
  if (currency !== toCurrency || network !== toNetwork) {
    nodes.push([toCurrency, toNetwork]);
  }

  return nodes;
}

// Canonical routed path. Empty when payment is direct.
function routedPath({
  id,
  fromCurrency,
  fromNetwork,
  toCurrency,
  toNetwork,
  amount,
  ago,
  failedAt,
  pendingAt,
}) {
  return pathFromNodes({
    id,
    nodes: canonicalNodes(fromCurrency, fromNetwork, toCurrency, toNetwork),
    amount,
    ago,
    failedAt,
    pendingAt,
  });
}

function makeTransaction({
  id,
  project_uid,
  amount,
  currency_symbol = "GRAM",
  status = "confirmed",
  ago,
  from_address = BUYERS.ton[0],
  wallet_address = MOCK_WALLET,
  network = "TON",
  title,
  country = countryFor(id),
  error_code,
  error_message,
  failure_stage,
  error_details,
  swap_path,
}) {
  const reason =
    status === "failed"
      ? error_code
        ? { error_code, error_message, failure_stage, error_details }
        : failureReasonFor(id)
      : null;

  return {
    id,
    project_uid,
    amount,
    currency_symbol,
    status,
    event_timestamp: nowSec - ago,
    created_at: nowSec - ago,
    expiration_time: nowSec - ago + 1800,
    from_address,
    wallet_address,
    network,
    country,
    ...(title ? { title } : {}),
    ...(swap_path?.length ? { swap_path } : {}),
    ...(reason?.error_code
      ? {
          error_code: reason.error_code,
          error_message: reason.error_message,
          failure_stage: reason.failure_stage,
          ...(reason.error_details
            ? { error_details: reason.error_details }
            : {}),
        }
      : {}),
  };
}

export const MOCK_TRANSACTIONS = [
  // Red Diamond Store
  makeTransaction({
    id: "tx_9f3a21c7d84b",
    project_uid: "prj_rd_store",
    amount: 12_500_000_000,
    status: "confirmed",
    ago: 4 * HOUR,
    from_address: BUYERS.ton[0],
    title: "Whale order #1042",
  }),
  makeTransaction({
    id: "tx_4b81c0e2a6f5",
    project_uid: "prj_rd_store",
    amount: 0.00000001,
    status: "confirmed",
    ago: 2 * DAY,
    from_address: BUYERS.ton[1],
    title: "Micro order #1039",
  }),
  makeTransaction({
    id: "tx_7d62e5b9f013",
    project_uid: "prj_rd_store",
    amount: 15,
    status: "pending",
    ago: 25 * MINUTE,
    from_address: BUYERS.ton[2],
    title: "Order #1044",
  }),
  makeTransaction({
    id: "tx_2c94a7f3d105",
    project_uid: "prj_rd_store",
    amount: 8.75,
    status: "confirmed",
    ago: 1 * DAY,
    from_address: BUYERS.ton[2],
    title: "Order #1041",
  }),
  makeTransaction({
    id: "tx_f15e8a0c3b72",
    project_uid: "prj_rd_store",
    amount: 500,
    status: "failed",
    ago: 5 * DAY,
    from_address: BUYERS.ton[1],
    title: "Order #1030",
  }),
  makeTransaction({
    id: "tx_a63d02f7c918",
    project_uid: "prj_rd_store",
    amount: 27.3,
    status: "processing",
    ago: 10 * MINUTE,
    from_address: BUYERS.ton[0],
    title: "Order #1045",
  }),
  makeTransaction({
    id: "tx_8e0b94d1a6c3",
    project_uid: "prj_rd_store",
    amount: 64.2,
    status: "confirmed",
    ago: 6 * DAY,
    from_address: BUYERS.ton[2],
    title: "Order #1027",
  }),
  makeTransaction({
    id: "tx_6f21c8e5b740",
    project_uid: "prj_rd_store",
    amount: 19.9,
    status: "confirmed",
    ago: 9 * DAY,
    from_address: BUYERS.ton[1],
    title: "Order #1019",
  }),

  // Children's Heart Fund (donations)
  makeTransaction({
    id: "tx_d01a7f3c5e92",
    project_uid: "prj_heart_fund",
    amount: 987_654_321.09,
    status: "confirmed",
    ago: 2 * HOUR,
    from_address: BUYERS.ton[1],
    title: "Whale donation",
  }),
  makeTransaction({
    id: "tx_d12b8e4a6f03",
    project_uid: "prj_heart_fund",
    amount: 0.000001,
    status: "confirmed",
    ago: 1 * DAY,
    from_address: BUYERS.ton[0],
    title: "Micro donation",
  }),
  makeTransaction({
    id: "tx_d23c9f5b7014",
    project_uid: "prj_heart_fund",
    amount: 100,
    status: "pending",
    ago: 3 * HOUR,
    from_address: BUYERS.ton[2],
    title: "Donation",
  }),
  makeTransaction({
    id: "tx_d34a0a6c8125",
    project_uid: "prj_heart_fund",
    amount: 75,
    status: "confirmed",
    ago: 2 * DAY,
    from_address: BUYERS.ton[1],
    title: "Donation",
  }),
  makeTransaction({
    id: "tx_d45b1b7d9236",
    project_uid: "prj_heart_fund",
    amount: 1000,
    status: "failed",
    ago: 4 * DAY,
    from_address: BUYERS.ton[0],
    title: "Donation",
  }),
  makeTransaction({
    id: "tx_d56c2c8ea347",
    project_uid: "prj_heart_fund",
    amount: 150,
    status: "confirmed",
    ago: 5 * DAY,
    from_address: BUYERS.ton[2],
    title: "Donation",
  }),
  makeTransaction({
    id: "tx_d67d3d9fb458",
    project_uid: "prj_heart_fund",
    amount: 35,
    status: "confirmed",
    ago: 6 * DAY,
    from_address: BUYERS.ton[1],
    title: "Donation",
  }),

  // Clean Water Project (donations)
  makeTransaction({
    id: "tx_w01a4e7b2d90",
    project_uid: "prj_clean_water",
    amount: 5_000_000_000,
    status: "confirmed",
    ago: 8 * HOUR,
    from_address: BUYERS.ton[0],
    title: "Whale donation",
  }),
  makeTransaction({
    id: "tx_w12b5f8c3e01",
    project_uid: "prj_clean_water",
    amount: 0.00000042,
    status: "confirmed",
    ago: 2 * DAY,
    from_address: BUYERS.ton[2],
    title: "Micro donation",
  }),
  makeTransaction({
    id: "tx_w23c6a9d4f12",
    project_uid: "prj_clean_water",
    amount: 60,
    status: "pending",
    ago: 5 * HOUR,
    from_address: BUYERS.ton[1],
    title: "Donation",
  }),
  makeTransaction({
    id: "tx_w34d7b0e5a23",
    project_uid: "prj_clean_water",
    amount: 1200,
    status: "failed",
    ago: 7 * DAY,
    from_address: BUYERS.ton[1],
    title: "Donation",
  }),

  // Coffee Shop (TRON / USDT)
  makeTransaction({
    id: "tx_c11a4e7b2d90",
    project_uid: "prj_coffee",
    amount: 2_500_000,
    currency_symbol: "USDT",
    network: "TRON",
    status: "confirmed",
    ago: 1 * HOUR,
    from_address: BUYERS.tron,
  }),
  makeTransaction({
    id: "tx_c22b5f8c3e01",
    project_uid: "prj_coffee",
    amount: 0.00000001,
    currency_symbol: "USDT",
    network: "TRON",
    status: "confirmed",
    ago: 3 * DAY,
    from_address: BUYERS.tron,
  }),
  makeTransaction({
    id: "tx_c33c6a9d4f12",
    project_uid: "prj_coffee",
    amount: 40,
    currency_symbol: "USDT",
    network: "TRON",
    status: "pending",
    ago: 2 * DAY,
    from_address: BUYERS.tron,
  }),
  makeTransaction({
    id: "tx_c44d7b0e5a23",
    project_uid: "prj_coffee",
    amount: 7,
    currency_symbol: "USDT",
    network: "TRON",
    status: "failed",
    ago: 8 * DAY,
    from_address: BUYERS.tron,
  }),
  makeTransaction({
    id: "tx_c55e8c1f6b34",
    project_uid: "prj_coffee",
    amount: 18,
    currency_symbol: "USDT",
    network: "TRON",
    status: "confirmed",
    ago: 12 * DAY,
    from_address: BUYERS.tron,
  }),

  // NFT Mint Pass (Ethereum / ETH)
  makeTransaction({
    id: "tx_n11f7a2b8c40",
    project_uid: "prj_nft_pass",
    amount: 123_456.789,
    currency_symbol: "ETH",
    network: "Ethereum",
    status: "confirmed",
    ago: 6 * HOUR,
    from_address: BUYERS.eth,
  }),
  makeTransaction({
    id: "tx_n22a8b3c9d51",
    project_uid: "prj_nft_pass",
    amount: 0.00000001,
    currency_symbol: "ETH",
    network: "Ethereum",
    status: "pending",
    ago: 1 * DAY,
    from_address: BUYERS.eth,
  }),
  makeTransaction({
    id: "tx_n33b9c4d0e62",
    project_uid: "prj_nft_pass",
    amount: 1.2,
    currency_symbol: "ETH",
    network: "Ethereum",
    status: "failed",
    ago: 3 * DAY,
    from_address: BUYERS.eth,
  }),

  // Swap-routed payments: the payer asset differs from the project payout,
  // so the transaction walks a multi-stage path before reaching the wallet.
  makeTransaction({
    id: "tx_s01f4a9c2e17",
    project_uid: "prj_rd_store",
    amount: 250,
    currency_symbol: "USDT",
    network: "TON",
    status: "confirmed",
    ago: 3 * HOUR,
    from_address: BUYERS.ton[0],
    title: "Swap order #1046",
    swap_path: routedPath({
      id: "tx_s01f4a9c2e17",
      fromCurrency: "USDT",
      fromNetwork: "TON",
      toCurrency: "GRAM",
      toNetwork: "TON",
      amount: 250,
      ago: 3 * HOUR,
    }),
  }),
  makeTransaction({
    id: "mh_a8d1f5b39c1",
    project_uid: "prj_rd_store",
    amount: 420,
    currency_symbol: "TRX",
    network: "TRON",
    status: "processing",
    ago: 12 * MINUTE,
    from_address: BUYERS.tron,
    title: "Swap order #1047",
    swap_path: routedPath({
      id: "mh_a8d1f5b39c1",
      fromCurrency: "TRX",
      fromNetwork: "TRON",
      toCurrency: "GRAM",
      toNetwork: "TON",
      amount: 420,
      ago: 12 * MINUTE,
      pendingAt: 2,
    }),
  }),
  makeTransaction({
    id: "mh_c5e7a9d421e2",
    project_uid: "prj_nft_pass",
    amount: 95,
    currency_symbol: "USDT",
    network: "TON",
    status: "confirmed",
    ago: 7 * HOUR,
    from_address: BUYERS.ton[2],
    title: "Swap mint #207",
    swap_path: routedPath({
      id: "mh_c5e7a9d421e2",
      fromCurrency: "USDT",
      fromNetwork: "TON",
      toCurrency: "ETH",
      toNetwork: "Ethereum",
      amount: 95,
      ago: 7 * HOUR,
    }),
  }),
  makeTransaction({
    id: "mh_2b6f8c5193d4",
    project_uid: "prj_coffee",
    amount: 55,
    currency_symbol: "GRAM",
    network: "TON",
    status: "confirmed",
    ago: 1 * DAY,
    from_address: BUYERS.ton[1],
    title: "Swap beans order",
    swap_path: routedPath({
      id: "mh_2b6f8c5193d4",
      fromCurrency: "GRAM",
      fromNetwork: "TON",
      toCurrency: "USDT",
      toNetwork: "TRON",
      amount: 55,
      ago: 1 * DAY,
    }),
  }),
  makeTransaction({
    id: "tx_s05e9c3a7b64",
    project_uid: "prj_heart_fund",
    amount: 300,
    currency_symbol: "USDT",
    network: "TON",
    status: "failed",
    ago: 2 * DAY,
    from_address: BUYERS.ton[2],
    title: "Swap donation",
    swap_path: routedPath({
      id: "tx_s05e9c3a7b64",
      fromCurrency: "USDT",
      fromNetwork: "TON",
      toCurrency: "GRAM",
      toNetwork: "TON",
      amount: 300,
      ago: 2 * DAY,
      failedAt: 0,
    }),
  }),
  makeTransaction({
    id: "mh_1d4b8c7345e6",
    project_uid: "prj_clean_water",
    amount: 0.9,
    currency_symbol: "ETH",
    network: "Ethereum",
    status: "pending",
    ago: 40 * MINUTE,
    from_address: BUYERS.eth,
    title: "Swap donation",
    swap_path: routedPath({
      id: "mh_1d4b8c7345e6",
      fromCurrency: "ETH",
      fromNetwork: "Ethereum",
      toCurrency: "GRAM",
      toNetwork: "TON",
      amount: 0.9,
      ago: 40 * MINUTE,
      pendingAt: 1,
    }),
  }),

  // Longer routes: 4–5 swap stages before the payout asset.
  makeTransaction({
    id: "mh_2e5c9d8176f7",
    project_uid: "prj_nft_pass",
    amount: 40,
    currency_symbol: "GRAM",
    network: "TON",
    status: "confirmed",
    ago: 5 * HOUR,
    from_address: BUYERS.ton[0],
    title: "Swap mint #208",
    swap_path: pathFromNodes({
      id: "mh_2e5c9d8176f7",
      nodes: [
        ["GRAM", "TON"],
        ["USDT", "TON"],
        ["USDT", "TRON"],
        ["USDT", "Ethereum"],
        ["ETH", "Ethereum"],
      ],
      amount: 40,
      ago: 5 * HOUR,
    }),
  }),
  makeTransaction({
    id: "mh_3f6d0e9248a9",
    project_uid: "prj_rd_store",
    amount: 0.6,
    currency_symbol: "ETH",
    network: "Ethereum",
    status: "processing",
    ago: 20 * MINUTE,
    from_address: BUYERS.eth,
    title: "Swap order #1048",
    swap_path: pathFromNodes({
      id: "mh_3f6d0e9248a9",
      nodes: [
        ["ETH", "Ethereum"],
        ["USDC", "Ethereum"],
        ["USDT", "Ethereum"],
        ["USDT", "TON"],
        ["GRAM", "TON"],
      ],
      amount: 0.6,
      ago: 20 * MINUTE,
      pendingAt: 3,
    }),
  }),
  makeTransaction({
    id: "mh_4a7e1f0359b0",
    project_uid: "prj_coffee",
    amount: 120,
    currency_symbol: "USDC",
    network: "Ethereum",
    status: "confirmed",
    ago: 2 * DAY,
    from_address: BUYERS.eth,
    title: "Swap beans order",
    swap_path: pathFromNodes({
      id: "mh_4a7e1f0359b0",
      nodes: [
        ["USDC", "Ethereum"],
        ["USDT", "Ethereum"],
        ["USDT", "TON"],
        ["USDT", "TRON"],
      ],
      amount: 120,
      ago: 2 * DAY,
    }),
  }),
  makeTransaction({
    id: "mh_5b8f2a1460c1",
    project_uid: "prj_clean_water",
    amount: 2.5,
    currency_symbol: "ETH",
    network: "Ethereum",
    status: "failed",
    ago: 6 * DAY,
    from_address: BUYERS.eth,
    title: "Swap donation",
    swap_path: pathFromNodes({
      id: "mh_5b8f2a1460c1",
      nodes: [
        ["ETH", "Ethereum"],
        ["USDT", "Ethereum"],
        ["USDT", "TON"],
        ["GRAM", "TON"],
      ],
      amount: 2.5,
      ago: 6 * DAY,
      failedAt: 1,
    }),
  }),
];

// Extra demo rows so lists and pagination have volume.
const DEMO_STATUSES = [
  "confirmed",
  "confirmed",
  "pending",
  "processing",
  "failed",
  "success",
  "created",
];

const DEMO_TRANSACTION_COUNT = 120;
const demoTransactions = Array.from(
  { length: DEMO_TRANSACTION_COUNT },
  (_, index) => {
    const sample = MOCK_TRANSACTIONS[index % MOCK_TRANSACTIONS.length] || {};
    const project =
      MOCK_PROJECTS[index % MOCK_PROJECTS.length] || MOCK_PROJECTS[0];

    // Every ninth demo payment arrives in a foreign asset, so it is routed
    // through a multi-stage swap path before reaching the project wallet.
    const altProject = MOCK_PROJECTS[(index * 7 + 3) % MOCK_PROJECTS.length];
    const routed =
      index % 9 === 0 &&
      altProject &&
      (altProject.currency_symbol !== project.currency_symbol ||
        altProject.network !== project.network);

    const incomingCurrency = routed
      ? altProject.currency_symbol
      : project.currency_symbol || sample.currency_symbol || "GRAM";
    const incomingNetwork = routed
      ? altProject.network
      : project.network || sample.network || "TON";

    const amount = Number((((index * 37) % 9000) / 10 + 1.25).toFixed(2));

    const nodes = routed
      ? canonicalNodes(
          incomingCurrency,
          incomingNetwork,
          project.currency_symbol,
          project.network,
        )
      : null;
    // Multi-hop routes (2+ swaps) get the mh_ id prefix.
    const multiHop = nodes && nodes.length > 2;
    const id = `${multiHop ? "mh" : "tx"}_demo${String(index + 1).padStart(4, "0")}`;

    // Chaotic timing: random over last 90 days with bursts near recent periods
    const burst = Math.random() < 0.25 ? Math.random() * 3 * DAY : 0;
    const ago = Math.floor(
      burst + Math.random() * 90 * DAY * (0.3 + Math.random() * 0.7),
    );

    return makeTransaction({
      id,
      project_uid:
        project.project_uid ||
        sample.project_uid ||
        MOCK_PROJECTS[0].project_uid,
      amount,
      currency_symbol: incomingCurrency,
      network: incomingNetwork,
      status: DEMO_STATUSES[index % DEMO_STATUSES.length],
      ago,
      from_address: sample.wallet_address || MOCK_WALLET,
      title: `Demo order #${2000 + index}`,
      swap_path: nodes ? pathFromNodes({ id, nodes, amount, ago }) : undefined,
    });
  },
);

MOCK_TRANSACTIONS.push(...demoTransactions);

// A few donations per extra project so their tables are not empty.
MOCK_TRANSACTIONS.push(
  ...MOCK_PROJECTS.slice(5).flatMap((project, projectIndex) =>
    Array.from({ length: 3 }, (_, rowIndex) => {
      const ago = Math.floor(Math.random() * 90 * DAY);
      return makeTransaction({
        id: `tx_${project.project_uid.replace("prj_", "")}_${rowIndex + 1}`,
        project_uid: project.project_uid,
        amount: Number(
          (
            (project.goal || 1000) *
            (0.01 + ((projectIndex * 3 + rowIndex * 5) % 9) / 100)
          ).toFixed(2),
        ),
        currency_symbol: project.currency_symbol,
        network: project.network,
        status: DEMO_STATUSES[(projectIndex + rowIndex) % DEMO_STATUSES.length],
        ago,
      });
    }),
  ),
);

export const MOCK_COMMENTS = {
  tx_d01a7f3c5e92: [
    {
      id: "cmt_1",
      user_name: "Anna",
      comment: "Get well soon, little one!",
      inserted_at: iso(nowSec - 110 * MINUTE),
    },
    {
      id: "cmt_2",
      user_name: "Michael",
      comment: "Happy to support such a great cause.",
      inserted_at: iso(nowSec - 95 * MINUTE),
    },
  ],
  tx_d12b8e4a6f03: [
    {
      id: "cmt_3",
      user_name: "Anonymous",
      comment: "With love from the TON community.",
      inserted_at: iso(nowSec - 20 * HOUR),
    },
  ],
  tx_d56c2c8ea347: [
    {
      id: "cmt_4",
      user_name: "Sofia",
      comment: "Wishing a speedy recovery.",
      inserted_at: iso(nowSec - 4 * DAY),
    },
  ],
  tx_w01a4e7b2d90: [
    {
      id: "cmt_5",
      user_name: "David",
      comment: "Clean water changes everything.",
      inserted_at: iso(nowSec - 7 * HOUR),
    },
  ],
};

function makeProductTransaction({ id, amount, status, ago, walletAddress }) {
  return {
    id,
    walletAddress,
    amount,
    status,
    createdAt: iso(nowSec - ago),
  };
}

export const MOCK_PRODUCTS = [
  {
    id: 101,
    product_uid: "prod_hoodie",
    title: "Red Diamond Hoodie",
    price: "89",
    quantity: 120,
    currency_symbol: "GRAM",
    network_id: 1,
    wallet_address: MOCK_WALLET,
    project_id: 1,
    created_at: iso(nowSec - 40 * DAY),
    transactions: [
      makeProductTransaction({
        id: "ptrx_4a1b",
        amount: "89",
        status: "completed",
        ago: 3 * DAY,
        walletAddress: BUYERS.ton[0],
      }),
      makeProductTransaction({
        id: "ptrx_4a2c",
        amount: "89",
        status: "completed",
        ago: 7 * DAY,
        walletAddress: BUYERS.ton[1],
      }),
      makeProductTransaction({
        id: "ptrx_4a3d",
        amount: "89",
        status: "refunded",
        ago: 9 * DAY,
        walletAddress: BUYERS.ton[2],
      }),
    ],
  },
  {
    id: 102,
    product_uid: "prod_stickers",
    title: "Diamond Sticker Pack",
    price: "5",
    quantity: 500,
    currency_symbol: "GRAM",
    network_id: 1,
    wallet_address: MOCK_WALLET,
    project_id: 1,
    created_at: iso(nowSec - 32 * DAY),
    transactions: [
      makeProductTransaction({
        id: "ptrx_5b1a",
        amount: "5",
        status: "completed",
        ago: 1 * DAY,
        walletAddress: BUYERS.ton[1],
      }),
      makeProductTransaction({
        id: "ptrx_5b2b",
        amount: "5",
        status: "completed",
        ago: 2 * DAY,
        walletAddress: BUYERS.ton[2],
      }),
      makeProductTransaction({
        id: "ptrx_5b3c",
        amount: "5",
        status: "completed",
        ago: 4 * DAY,
        walletAddress: BUYERS.ton[0],
      }),
      makeProductTransaction({
        id: "ptrx_5b4d",
        amount: "5",
        status: "completed",
        ago: 8 * DAY,
        walletAddress: BUYERS.ton[1],
      }),
    ],
  },
  {
    id: 103,
    product_uid: "prod_subscription",
    title: "Premium Subscription",
    price: "25",
    quantity: 999,
    currency_symbol: "GRAM",
    network_id: 1,
    wallet_address: MOCK_WALLET,
    project_id: 1,
    created_at: iso(nowSec - 60 * DAY),
    transactions: [
      makeProductTransaction({
        id: "ptrx_6c1a",
        amount: "25",
        status: "completed",
        ago: 5 * DAY,
        walletAddress: BUYERS.ton[0],
      }),
      makeProductTransaction({
        id: "ptrx_6c2b",
        amount: "25",
        status: "completed",
        ago: 12 * DAY,
        walletAddress: BUYERS.ton[2],
      }),
    ],
  },
  {
    id: 104,
    product_uid: "prod_coffee",
    title: "Coffee Beans 1kg",
    price: "32",
    quantity: 80,
    currency_symbol: "USDT",
    network_id: 2,
    wallet_address: MOCK_WALLET,
    project_id: 3,
    created_at: iso(nowSec - 18 * DAY),
    transactions: [
      makeProductTransaction({
        id: "ptrx_7d1a",
        amount: "32",
        status: "completed",
        ago: 2 * DAY,
        walletAddress: BUYERS.tron,
      }),
      makeProductTransaction({
        id: "ptrx_7d2b",
        amount: "32",
        status: "completed",
        ago: 6 * DAY,
        walletAddress: BUYERS.tron,
      }),
    ],
  },
  {
    id: 105,
    product_uid: "prod_nft_pass",
    title: "NFT Mint Pass",
    price: "0.15",
    quantity: 250,
    currency_symbol: "ETH",
    network_id: 3,
    wallet_address: MOCK_WALLET,
    project_id: 4,
    created_at: iso(nowSec - 14 * DAY),
    transactions: [
      makeProductTransaction({
        id: "ptrx_8e1a",
        amount: "0.15",
        status: "completed",
        ago: 1 * DAY,
        walletAddress: BUYERS.eth,
      }),
      makeProductTransaction({
        id: "ptrx_8e2b",
        amount: "0.15",
        status: "pending",
        ago: 3 * HOUR,
        walletAddress: BUYERS.eth,
      }),
    ],
  },
  {
    id: 106,
    product_uid: "prod_testnet_hoodie",
    title: "Testnet Hoodie",
    price: "10",
    quantity: 50,
    currency_symbol: "GRAM",
    network_id: 4,
    wallet_address: MOCK_WALLET,
    project_id: MOCK_TESTNET_PROJECTS[0].id,
    created_at: iso(nowSec - 5 * DAY),
    transactions: [],
  },
];

export const MOCK_SERVICES = [
  {
    id: 201,
    service_uid: "svc_wallet_integration",
    title: "Wallet Integration",
    price: "1500",
    quantity: 10,
    currency_symbol: "GRAM",
    network_id: 1,
    wallet_address: MOCK_WALLET,
    project_id: 1,
    created_at: iso(nowSec - 55 * DAY),
    transactions: [
      makeProductTransaction({
        id: "strx_1a1b",
        amount: "1500",
        status: "completed",
        ago: 6 * DAY,
        walletAddress: BUYERS.ton[0],
      }),
    ],
  },
  {
    id: 202,
    service_uid: "svc_contract_audit",
    title: "Smart Contract Audit",
    price: "2500",
    quantity: 5,
    currency_symbol: "GRAM",
    network_id: 1,
    wallet_address: MOCK_WALLET,
    project_id: 1,
    created_at: iso(nowSec - 48 * DAY),
    transactions: [
      makeProductTransaction({
        id: "strx_2b1a",
        amount: "2500",
        status: "completed",
        ago: 11 * DAY,
        walletAddress: BUYERS.ton[1],
      }),
      makeProductTransaction({
        id: "strx_2b2b",
        amount: "2500",
        status: "pending",
        ago: 2 * DAY,
        walletAddress: BUYERS.ton[2],
      }),
    ],
  },
  {
    id: 203,
    service_uid: "svc_gateway_setup",
    title: "Payment Gateway Setup",
    price: "800",
    quantity: 20,
    currency_symbol: "USDT",
    network_id: 2,
    wallet_address: MOCK_WALLET,
    project_id: 3,
    created_at: iso(nowSec - 25 * DAY),
    transactions: [
      makeProductTransaction({
        id: "strx_3c1a",
        amount: "800",
        status: "completed",
        ago: 4 * DAY,
        walletAddress: BUYERS.tron,
      }),
    ],
  },
  {
    id: 204,
    service_uid: "svc_ton_connect",
    title: "TON Connect Support",
    price: "300",
    quantity: 50,
    currency_symbol: "GRAM",
    network_id: 1,
    wallet_address: MOCK_WALLET,
    project_id: 1,
    created_at: iso(nowSec - 9 * DAY),
    transactions: [
      makeProductTransaction({
        id: "strx_4d1a",
        amount: "300",
        status: "completed",
        ago: 1 * DAY,
        walletAddress: BUYERS.ton[0],
      }),
      makeProductTransaction({
        id: "strx_4d2b",
        amount: "300",
        status: "completed",
        ago: 5 * DAY,
        walletAddress: BUYERS.ton[1],
      }),
    ],
  },
  {
    id: 205,
    service_uid: "svc_testnet_integration",
    title: "Testnet Integration",
    price: "100",
    quantity: 10,
    currency_symbol: "GRAM",
    network_id: 4,
    wallet_address: MOCK_WALLET,
    project_id: MOCK_TESTNET_PROJECTS[0].id,
    created_at: iso(nowSec - 3 * DAY),
    transactions: [],
  },
];

export const MOCK_WALLETS = [
  { id: 1, address: MOCK_WALLET, network_id: 1, network_name: "TON" },
  { id: 2, address: BUYERS.ton[0], network_id: 1, network_name: "TON" },
  { id: 3, address: BUYERS.ton[1], network_id: 1, network_name: "TON" },
  { id: 4, address: BUYERS.ton[2], network_id: 1, network_name: "TON" },
  { id: 5, address: BUYERS.tron, network_id: 2, network_name: "TRON" },
  { id: 6, address: BUYERS.eth, network_id: 3, network_name: "Ethereum" },
  {
    id: 7,
    address: "kQTestnetMerchantMockTONAddress0000000000000000000000",
    network_id: 4,
    network_name: "TON",
  },
  {
    id: 8,
    address: "TTestnetMerchantMockTRONAddress000000000000000000000",
    network_id: 5,
    network_name: "TRON",
  },
];

export const MOCK_WIDGETS = [
  {
    id: 1,
    widget_uid: "w_mock_store_link",
    project_id: 1,
    type: "payment_link",
    title: "Store checkout link",
    description: "Shareable payment link for store orders",
    amount: null,
    currency_symbol: null,
    billing_period: null,
    success_url: null,
    failed_url: null,
    callback_url: null,
    content_url: null,
    is_active: true,
    created_at: iso(nowSec - 30 * DAY),
    updated_at: iso(nowSec - 30 * DAY),
  },
  {
    id: 2,
    widget_uid: "w_mock_fund_button",
    project_id: 2,
    type: "pay_button",
    title: "Donate button",
    description: "Fixed-amount donation button for the fund",
    amount: "25",
    currency_symbol: "GRAM",
    billing_period: null,
    success_url: "https://rddbank.com/fund/thanks",
    failed_url: null,
    callback_url: null,
    content_url: null,
    is_active: true,
    created_at: iso(nowSec - 20 * DAY),
    updated_at: iso(nowSec - 20 * DAY),
  },
  {
    id: 3,
    widget_uid: "w_mock_coffee_paywall",
    project_id: 3,
    type: "paywall",
    title: "Beans paywall",
    description: "Unlock the roastery page after payment",
    amount: null,
    currency_symbol: null,
    billing_period: null,
    success_url: null,
    failed_url: null,
    callback_url: null,
    content_url: "https://coffee.example.com/beans",
    is_active: true,
    created_at: iso(nowSec - 10 * DAY),
    updated_at: iso(nowSec - 10 * DAY),
  },
];

export const db = {
  networks: MOCK_NETWORKS,
  currencies: MOCK_CURRENCIES,
  wallets: MOCK_WALLETS.map((wallet) => ({ ...wallet })),
  projects: MOCK_PROJECTS,
  transactions: MOCK_TRANSACTIONS,
  comments: MOCK_COMMENTS,
  products: MOCK_PRODUCTS,
  services: MOCK_SERVICES,
  widgets: MOCK_WIDGETS.map((widget) => ({ ...widget })),
};

export function networkName(networkId) {
  return (
    (db.networks || []).find((network) => network.id === Number(networkId))
      ?.name ?? "TON"
  );
}

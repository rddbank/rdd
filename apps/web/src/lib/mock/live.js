import { BUYERS, MOCK_WALLET } from "./config";

let sequence = 0;

function liveId(prefix) {
  sequence += 1;
  return `${prefix}${Date.now().toString(36)}${sequence.toString(36)}`;
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomAmount() {
  if (Math.random() < 0.1) {
    return Number((500 + Math.random() * 9500).toFixed(2));
  }

  return Number((0.5 + Math.random() * 250).toFixed(2));
}

function addressForNetwork(network) {
  const value = String(network ?? "").toLowerCase();

  if (value === "tron" || value === "2") return BUYERS.tron;
  if (value === "ethereum" || value === "eth" || value === "3") {
    return BUYERS.eth;
  }

  return pick(BUYERS.ton);
}

export function makeLiveProjectTransaction(project) {
  if (!project?.project_uid) return null;

  // Spread over the last 30 days so transactions appear at different times/dates
  const agoSeconds = Math.floor(Math.random() * 30 * 24 * 60 * 60);

  return {
    id: liveId("tx_live_"),
    project_uid: project.project_uid,
    amount: randomAmount(),
    currency_symbol: project.currency_symbol ?? "GRAM",
    status: "created",
    event_timestamp: Math.floor(Date.now() / 1000) - agoSeconds,
    from_address: addressForNetwork(project.network),
    wallet_address: project.wallet_address ?? MOCK_WALLET,
    network: project.network ?? "TON",
    comments: [],
  };
}

export function makeLiveProductTransaction(product) {
  if (!product?.product_uid) return null;

  const agoMs = Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000);

  return {
    id: liveId("ptrx_live_"),
    walletAddress: addressForNetwork(product.network_id),
    amount: product.price,
    status: "created",
    createdAt: new Date(Date.now() - agoMs).toISOString(),
  };
}

export function makeLiveServiceTransaction(service) {
  if (!service?.service_uid) return null;

  const agoMs = Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000);

  return {
    id: liveId("strx_live_"),
    walletAddress: addressForNetwork(service.network_id),
    amount: service.price,
    status: "created",
    createdAt: new Date(Date.now() - agoMs).toISOString(),
  };
}

const SETUP_STORAGE_KEY = "rdp:wallet_setup";

function readSetup() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SETUP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.done === true && typeof parsed.method === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getWalletSetup() {
  return readSetup();
}

export function markWalletSetup({
  method,
  address,
  networkId = null,
  networkName = null,
}) {
  if (typeof window === "undefined" || !method) return;
  try {
    window.localStorage.setItem(
      SETUP_STORAGE_KEY,
      JSON.stringify({
        done: true,
        method,
        address: address ?? null,
        networkId,
        networkName,
      }),
    );
  } catch {}
}

export function getManualWallet() {
  const setup = readSetup();
  if (!setup || setup.method !== "manual" || !setup.address) return null;
  return {
    address: setup.address,
    networkId: setup.networkId ?? null,
    networkName: setup.networkName ?? null,
  };
}

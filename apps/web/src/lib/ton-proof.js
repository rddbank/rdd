const API = process.env.NEXT_PUBLIC_API_URL || "";

const AUTH_STORAGE_KEY = "rdp:tonproof_auth";
// Mirrors backend ton_proof_max_age (10 minutes).
const PROOF_MAX_AGE_SECONDS = 600;

export async function fetchTonProofPayload() {
  const res = await fetch(`${API}/api/ton-proof/payload`, { method: "POST" });
  if (!res.ok) throw new Error("Could not create a login challenge");
  const data = await res.json();
  if (!data?.payload) throw new Error("No payload received");
  return data.payload;
}

export function getTonProofItem(wallet) {
  const item = wallet?.connectItems?.tonProof;
  if (item && "proof" in item && item.proof?.payload) return item;
  return null;
}

export function isProofFresh(wallet, maxAgeSeconds = PROOF_MAX_AGE_SECONDS) {
  const timestamp = getTonProofItem(wallet)?.proof?.timestamp;
  if (typeof timestamp !== "number") return false;
  return Math.abs(Math.floor(Date.now() / 1000) - timestamp) <= maxAgeSeconds;
}

export async function verifyTonProof(account, item) {
  const proof = item?.proof;
  if (!account?.address || !proof) {
    throw new Error("Wallet proof is not available");
  }

  const res = await fetch(`${API}/api/ton-proof/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      address: account.address,
      network: account.chain,
      public_key: account.publicKey,
      proof: { ...proof, state_init: account.walletStateInit },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.authenticated) {
    throw new Error(data?.error || "Wallet proof was rejected");
  }
  return data;
}

export function buildTonProofBody(account, item) {
  return {
    address: account.address,
    network: account.chain,
    public_key: account.publicKey,
    proof: { ...item.proof, state_init: account.walletStateInit },
  };
}

export function getAuthedAddress() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function markWalletAuthed(address) {
  if (typeof window === "undefined" || !address) return;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, address);
  } catch {}
}

export function clearWalletAuth() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {}
}

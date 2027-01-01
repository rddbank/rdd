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

// The stored session is { address }: the credential itself lives in an
// HttpOnly cookie set by the backend, so it is never readable from JS.
// Legacy entries may still carry `token` (sent as Bearer until they expire).
// Plain-string values written by older versions are not sessions.
function readSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.address === "string") {
      return { address: parsed.address, token: parsed.token ?? null };
    }
    return null;
  } catch {
    return null;
  }
}

export function getAuthSession() {
  return readSession();
}

export function getAuthedAddress() {
  return readSession()?.address ?? null;
}

export function getAuthToken() {
  return readSession()?.token ?? null;
}

export function markWalletAuthed(address, token = null) {
  if (typeof window === "undefined" || !address) return;
  try {
    window.localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({ address, token: token ?? null }),
    );
  } catch {}
}

export function clearWalletAuth() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {}
  // Expire the HttpOnly session cookie on the backend as well.
  try {
    fetch(`${API}/api/wallet-session/logout`, {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
  } catch {}
}

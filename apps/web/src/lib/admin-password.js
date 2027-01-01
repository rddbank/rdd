import { DEV_WALLET_ADDRESS } from "./dev-wallet";
import { MOCKS_ENABLED } from "./mock/config";
import { markWalletAuthed } from "./ton-proof";
import { getManualWallet } from "./wallet-setup";

const API = process.env.NEXT_PUBLIC_API_URL || "";
const UNLOCK_KEY = "rdp:admin_password_unlocked";
export const ADMIN_PASSWORD_UNLOCK_EVENT = "rdp:admin-password-unlocked";

// The admin-password gate only exists on ton_proof-disabled backends (local
// development); production builds never query it. No window check: this also
// runs during SSR, where it must agree with the client to avoid a hydration
// mismatch on the auth page.
export function adminPasswordGateRelevant() {
  return process.env.NODE_ENV === "development" && !MOCKS_ENABLED;
}

let statusPromise = null;

export function fetchAdminPasswordStatus(force = false) {
  if (!adminPasswordGateRelevant()) {
    return Promise.resolve({
      password_set: false,
      gate_enabled: false,
      setup_allowed: false,
    });
  }
  if (statusPromise && !force) return statusPromise;

  statusPromise = fetch(`${API}/api/admin/password/status`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => ({
      password_set: Boolean(data?.password_set),
      gate_enabled: Boolean(data?.gate_enabled),
      setup_allowed: Boolean(data?.setup_allowed),
    }))
    .catch(() => null);

  return statusPromise;
}

export function isAdminPasswordUnlocked() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function markAdminPasswordUnlocked() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(UNLOCK_KEY, "1");
  } catch {}
  window.dispatchEvent(new Event(ADMIN_PASSWORD_UNLOCK_EVENT));
}

export function clearAdminPasswordUnlock() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(UNLOCK_KEY);
  } catch {}
}

function effectiveWalletAddress() {
  return DEV_WALLET_ADDRESS || getManualWallet()?.address || "";
}

async function submitPassword(path, password) {
  const res = await fetch(`${API}/api/admin/password/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      password,
      wallet_address: effectiveWalletAddress(),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `HTTP ${res.status}`);
    err.code = data?.error || `http_${res.status}`;
    throw err;
  }
  return data;
}

function acceptSession(data) {
  const address = data?.address || effectiveWalletAddress();
  if (address) markWalletAuthed(address, data?.token ?? null);
  markAdminPasswordUnlocked();
  return data;
}

export async function setupAdminPassword(password) {
  return acceptSession(await submitPassword("setup", password));
}

export async function loginAdminPassword(password) {
  return acceptSession(await submitPassword("login", password));
}

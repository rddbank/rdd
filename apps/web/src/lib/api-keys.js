const STORAGE_KEY = "rdp.admin.apiKeys";

function read() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(keys) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
}

function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function generateApiKeySecret() {
  return `rdp_live_${randomHex(24)}`;
}

export function listApiKeys() {
  return read();
}

export function createApiKey({ name, permissions = 0 }) {
  const secret = generateApiKeySecret();
  const record = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `key_${Date.now()}_${randomHex(6)}`,
    name: name || "",
    prefix: secret.slice(0, 16),
    permissions,
    is_active: true,
    created_at: new Date().toISOString(),
  };
  write([record, ...read()]);
  return { record, secret };
}

export function updateApiKey(id, patch) {
  const keys = read().map((key) =>
    key.id === id ? { ...key, ...patch } : key,
  );
  write(keys);
  return keys.find((key) => key.id === id) || null;
}

export function deleteApiKey(id) {
  write(read().filter((key) => key.id !== id));
}

// Per-network wallet address validation mirroring the backend rules in
// BlockchainApp.Chains.Address. The backend remains authoritative; this is
// the client-side check that keeps obviously wrong addresses out of the form.

const NETWORK_CHAINS = {
  ton: "ton",
  ethereum: "ethereum",
  "ethereum classic": "ethereum",
  eth: "ethereum",
  tron: "tron",
  trx: "tron",
  solana: "solana",
  sol: "solana",
  bitcoin: "bitcoin",
  btc: "bitcoin",
};

const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const TRON_ADDRESS = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const BITCOIN_SEGWIT = /^bc1[02-9ac-hj-np-z]{11,71}$/i;
const BITCOIN_LEGACY = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
const TON_RAW = /^(-?\d+):([0-9a-fA-F]{64})$/;
const TON_FRIENDLY_LENGTH = 48;
const B58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BECH32_CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const BECH32_GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
const BECH32M_CONST = 0x2bc830a3;

export function networkChain(networkName) {
  if (typeof networkName !== "string") return null;
  return NETWORK_CHAINS[networkName.trim().toLowerCase()] ?? null;
}

// Returns { ok: true } or { ok: false, reason }.
// `testnet` mirrors the network flag: testnet-only TON friendly addresses are
// rejected when it is explicitly false.
export function validateWalletAddress(address, networkName, { testnet } = {}) {
  const trimmed = typeof address === "string" ? address.trim() : "";
  if (!trimmed) return { ok: false, reason: "empty" };

  const chain = networkChain(networkName);
  if (!chain) {
    // Unknown network: accept anything that matches a known chain format.
    return {
      ok: ["ton", "ethereum", "tron", "solana", "bitcoin"].some((c) =>
        validForChain(trimmed, c, testnet),
      ),
    };
  }

  return { ok: validForChain(trimmed, chain, testnet) };
}

function validForChain(address, chain, testnet) {
  switch (chain) {
    case "ton":
      return validTonAddress(address, testnet);
    case "ethereum":
      return EVM_ADDRESS.test(address);
    case "tron":
      return TRON_ADDRESS.test(address) && base58checkValid(address, [0x41]);
    case "solana":
      return (
        SOLANA_ADDRESS.test(address) && base58Decode(address)?.length === 32
      );
    case "bitcoin":
      return validBitcoinAddress(address);
    default:
      return false;
  }
}

// --- TON ---

function validTonAddress(address, testnet) {
  if (address.includes(":")) {
    const match = TON_RAW.exec(address);
    if (!match) return false;
    const workchain = Number.parseInt(match[1], 10);
    return workchain >= -128 && workchain <= 127;
  }

  if (address.length !== TON_FRIENDLY_LENGTH) return false;

  const decoded = base64UrlDecode(address);
  if (!decoded || decoded.length !== 36) return false;

  const flags = decoded[0];
  const testnetOnly = (flags & 0x80) === 0x80;
  const baseFlags = flags & 0x7f;
  if (baseFlags !== 0x11 && baseFlags !== 0x51) return false;
  if (testnetOnly && testnet === false) return false;

  const payload = decoded.subarray(0, 34);
  const checksum = decoded.subarray(34, 36);
  const expected = crc16Ccitt(payload);
  return checksum[0] === expected >> 8 && checksum[1] === (expected & 0xff);
}

function crc16Ccitt(data) {
  let crc = 0;
  for (const byte of data) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

function base64UrlDecode(value) {
  try {
    const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

// --- Bitcoin ---

function validBitcoinAddress(address) {
  if (BITCOIN_SEGWIT.test(address)) return validSegwit(address);
  if (BITCOIN_LEGACY.test(address)) {
    return base58checkValid(address, [0x00, 0x05]);
  }
  return false;
}

function validSegwit(address) {
  const decoded = bech32Decode(address);
  if (!decoded) return false;
  const { version, program } = decoded;
  const bech32m = decoded.variant === "bech32m";
  if (bech32m && version !== 1) return false;
  if (!bech32m && version !== 0) return false;
  if (version === 0) return program.length === 20 || program.length === 32;
  return program.length === 32;
}

function bech32Decode(address) {
  const lowered = address.toLowerCase();
  if (lowered.length < 8 || lowered.length > 90) return null;

  const matches = [];
  for (let i = 0; i < lowered.length; i++) {
    if (lowered[i] === "1") matches.push(i);
  }
  const pos = matches[matches.length - 1];
  if (pos === undefined || pos === 0) return null;

  const hrp = lowered.slice(0, pos);
  const dataPart = lowered.slice(pos + 1);
  if (dataPart.length < 6) return null;

  const values = [];
  for (const ch of dataPart) {
    const idx = BECH32_CHARSET.indexOf(ch);
    if (idx === -1) return null;
    values.push(idx);
  }

  const polymod = bech32Polymod(hrp, values);
  let variant;
  if (polymod === 1) variant = "bech32";
  else if (polymod === BECH32M_CONST) variant = "bech32m";
  else return null;

  const data = values.slice(0, -6);
  if (data.length === 0) return null;
  const version = data[0];
  const program = convertBits5To8(data.slice(1));
  if (!program) return null;
  return { variant, version, program };
}

function bech32Polymod(hrp, values) {
  const hrpValues = [];
  for (const c of hrp) hrpValues.push(c.charCodeAt(0) >> 5);
  hrpValues.push(0);
  for (const c of hrp) hrpValues.push(c.charCodeAt(0) & 31);

  let chk = 1;
  for (const value of [...hrpValues, ...values]) {
    const top = chk >> 25;
    chk = (((chk & 0x1ffffff) << 5) ^ value) >>> 0;
    for (let i = 0; i < 5; i++) {
      if (top & (1 << i)) chk ^= BECH32_GEN[i];
    }
    chk >>>= 0;
  }
  return chk;
}

function convertBits5To8(values) {
  const out = [];
  let acc = 0;
  let bits = 0;
  for (const value of values) {
    acc = (acc << 5) | value;
    bits += 5;
    while (bits >= 8) {
      bits -= 8;
      out.push((acc >> bits) & 0xff);
    }
  }
  if (bits >= 5 || ((acc << (8 - bits)) & 0xff) !== 0) return null;
  return new Uint8Array(out);
}

// --- base58 / base58check (TRON, Bitcoin legacy, Solana length check) ---

const B58_MAP = new Map();
for (let i = 0; i < B58_ALPHABET.length; i++) B58_MAP.set(B58_ALPHABET[i], i);

function base58Decode(value) {
  const bytes = [0];
  for (const ch of value) {
    const digit = B58_MAP.get(ch);
    if (digit === undefined) return null;
    let carry = digit;
    for (let i = bytes.length - 1; i >= 0; i--) {
      carry += bytes[i] * 58;
      bytes[i] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.unshift(carry & 0xff);
      carry >>= 8;
    }
  }
  let zeros = 0;
  while (zeros < value.length && value[zeros] === "1") zeros++;
  return new Uint8Array([...new Array(zeros).fill(0), ...bytes]);
}

function base58checkValid(address, prefixes) {
  const decoded = base58Decode(address);
  if (!decoded || decoded.length !== 25) return false;
  const prefix = decoded[0];
  if (!prefixes.includes(prefix)) return false;
  const body = decoded.subarray(0, 21);
  const checksum = decoded.subarray(21, 25);
  const hash = sha256(sha256(body));
  return (
    checksum[0] === hash[0] &&
    checksum[1] === hash[1] &&
    checksum[2] === hash[2] &&
    checksum[3] === hash[3]
  );
}

// Compact synchronous SHA-256 (FIPS 180-4).
function sha256(message) {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  const bytes =
    typeof message === "string" ? new TextEncoder().encode(message) : message;
  const bitLen = bytes.length * 8;
  const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bitLen / 0x100000000));
  view.setUint32(padded.length - 4, bitLen >>> 0);

  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
  ];
  const w = new Uint32Array(64);

  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let block = 0; block < padded.length; block += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(block + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < h.length; i++) outView.setUint32(i * 4, h[i]);
  return out;
}

import { useEffect, useState } from "react";

// Test payment config served as static JSON so QA/backend can swap values
// without a rebuild. This is the seam where the real API lands: every
// field here maps 1:1 onto POST /payments (merchant, amount, currency,
// network, address, expiresAt) except the demo-only confirmMs.
//
// The payment link itself may carry the same fields as query params —
// they win over the JSON so one page serves every network/asset:
//   ?network=solana&address=<recipient>&mint=<spl-mint>&decimals=6
//   &amount=19.87&currency=USDT&comment=RDM-2481&solanaRpc=<rpc-url>
const DEFAULTS = {
	merchant: { name: "Steam, user: m4xsos" },
	amount: "19.87",
	// The exact amount the client has to transfer, the one the note below
	// the headline asks for.
	exactAmount: "0.57475",
	currency: "USDT",
	network: "TON",
	address: "0QAjssQwerL5VZwCEu6dnwk1aHpbyTlJGCHiImuD6KEDsdXgfdgdfrw",
	orderId: "RDM-2481",
	comment: "RDM-2481",
	timerSeconds: 30 * 60,
	confirmMs: 8000,
	helpUrl: "https://t.me/rdd_manager",
};

// Scalar fields the link may override. `mint`/`token` both name the SPL
// mint (memecoins included); without a mint Solana pays native SOL.
const URL_FIELDS = [
	"network",
	"address",
	"amount",
	"exactAmount",
	"currency",
	"mint",
	"token",
	"decimals",
	"comment",
	"memo",
	"orderId",
	"timerSeconds",
	"confirmMs",
	"helpUrl",
	"solanaRpc",
	"rpcUrl",
	"evmChainId",
	"evmRpc",
	"wcProjectId",
	"bitcoinNetwork",
	"merchant",
];
const NUMERIC_FIELDS = new Set(["decimals", "timerSeconds", "confirmMs", "evmChainId"]);

// Same-origin /api works in production (Caddy strips the prefix); local
// dev points VITE_API_URL at the Phoenix server, e.g. http://localhost:4000.
export const API_BASE = String(import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

function urlParam(name) {
	try {
		return new URLSearchParams(window.location.search).get(name);
	} catch {
		return null;
	}
}

// The payment link may carry only ?id=<tx_id>: the whole payment then
// comes from GET /api/transaction/:id/info — amount, currency, address,
// network, token decimals/mint and the countdown deadline.
async function fetchTransactionConfig(id) {
	try {
		const res = await fetch(`${API_BASE}/api/transaction/${encodeURIComponent(id)}/info`, {
			cache: "no-store",
		});
		if (!res.ok) return { tx: null, fields: {}, options: [] };
		const data = await res.json();
		const tx = data?.status === "ok" ? data.tx : null;
		if (!tx) return { tx: null, fields: {}, options: [] };
		const fields = {};
		const amount = tx.amount != null ? String(tx.amount) : null;
		const decimals = tx.decimals != null ? Number(tx.decimals) : null;
		if (amount) {
			fields.amount = trimAmount(amount, decimals);
			// exactAmount keeps full precision — decimalToUnits validates it
			// against the token decimals when the payment is built.
			fields.exactAmount = amount;
		}
		if (tx.currency_symbol) fields.currency = tx.currency_symbol;
		if (decimals != null) fields.decimals = decimals;
		if (tx.contract_address) fields.mint = tx.contract_address;
		if (tx.wallet_address) fields.address = tx.wallet_address;
		if (tx.network) fields.network = tx.network;
		if (tx.id) {
			fields.orderId = `#${tx.id}`;
			fields.comment = tx.id;
		}
		if (tx.project_name) fields.merchant = { name: tx.project_name };
		if (tx.expiration_time) {
			const ms = Date.parse(tx.expiration_time) - Date.now();
			if (ms > 0) fields.timerSeconds = Math.floor(ms / 1000);
		}
		// Selectable payment currencies for the pay-page switch; the
		// backend already filtered them to the tx network and to what
		// the payer app can build a transfer for.
		const options = Array.isArray(data?.options) ? data.options : [];
		// Swap-router parameters: when present the pay press calls the
		// router contract instead of sending to the wallet address.
		if (data?.swap) fields.swap = data.swap;
		return { tx, fields, options };
	} catch {
		return { tx: null, fields: {}, options: [] };
	}
}

// Postgres numerics arrive padded ("0.500000000000000000"); the headline
// figure shows the trimmed value while exactAmount keeps the raw string.
function trimAmount(amount, decimals) {
	if (decimals == null) return amount;
	const [intPart, fracPart = ""] = String(amount).split(".");
	if (!fracPart) return amount;
	const trimmed = fracPart.slice(0, decimals).replace(/0+$/, "");
	return trimmed ? `${intPart}.${trimmed}` : intPart;
}

function urlOverrides() {
	const overrides = {};
	try {
		const params = new URLSearchParams(window.location.search);
		for (const key of URL_FIELDS) {
			const raw = params.get(key);
			if (raw === null || raw === "") continue;
			const target = key === "token" ? "mint" : key === "memo" ? "comment" : key;
			overrides[target] = NUMERIC_FIELDS.has(target) ? Number(raw) : raw;
		}
		// ?swap=<json> injects router-contract params for testing without
		// a backend that serves them yet.
		const swapRaw = params.get("swap");
		if (swapRaw) {
			try {
				overrides.swap = JSON.parse(swapRaw);
			} catch {
				// Malformed JSON — the swap params simply don't apply.
			}
		}
	} catch {
		// No window (SSR-ish) — params simply don't apply.
	}
	return overrides;
}

let cached = null;

export async function loadPaperConfig() {
	if (cached) return cached;
	let json = {};
	try {
		const res = await fetch(`${import.meta.env.BASE_URL}paper-config.json`, { cache: "no-store" });
		if (!res.ok) throw new Error("config fetch failed");
		json = await res.json();
	} catch {
		// Static JSON missing — defaults below still apply.
	}
	// ?id=<tx_id> pulls the payment itself from the backend; explicit URL
	// params still win over both the JSON and the transaction.
	const txId = urlParam("id");
	const { tx, fields: txFields, options } = txId
		? await fetchTransactionConfig(txId)
		: { tx: null, fields: {}, options: [] };
	cached = {
		...DEFAULTS,
		...json,
		...txFields,
		merchant: {
			...DEFAULTS.merchant,
			...(json.merchant ?? {}),
			...(txFields.merchant ?? {}),
		},
		...urlOverrides(),
		tx,
		paymentOptions: options,
	};
	// ?merchant=Plain%20Name arrives as a bare string — normalize it back
	// into the { name } shape the UI expects.
	if (typeof cached.merchant === "string") {
		cached.merchant = { name: cached.merchant };
	}
	return cached;
}

export function usePaperConfig() {
	const [config, setConfig] = useState(cached);
	useEffect(() => {
		let alive = true;
		loadPaperConfig().then((c) => {
			if (alive) setConfig(c);
		});
		return () => {
			alive = false;
		};
	}, []);
	return { config, ready: config !== null };
}

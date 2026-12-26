// Light payment helpers shared by the QR view (static) and the
// sendTransaction builder (lazy chunk payment-tx.js / solana/tx.js).
// No @ton/core or @solana/web3.js here — this module must stay cheap
// enough for the first paint.

// `amount` is the headline figure the user sees, `exactAmount` is the
// precise token value the client has to transfer. Both come from the
// payment config (URL params today, API later).

// Decimal string ("0.57475") → integer units at `decimals` places.
// Throws when the fraction needs more precision than the token has.
export function decimalToUnits(value, decimals) {
	let [intPart, fracPart = ""] = String(value ?? "0").split(".");
	if (fracPart.length > decimals) {
		// Backend amounts arrive with up to 18 fractional digits (Postgres
		// numeric); precision beyond the token's decimals is fine only when
		// it is all trailing zeros.
		const excess = fracPart.slice(decimals);
		if (!/^0+$/.test(excess)) {
			throw new Error("payment amount has more decimals than the token");
		}
		fracPart = fracPart.slice(0, decimals);
	}
	const scale = 10n ** BigInt(decimals);
	const frac = fracPart.padEnd(decimals, "0");
	return (
		BigInt(intPart || "0") * scale + BigInt(frac || "0")
	).toString();
}

// TON amounts are always 9 decimals — kept as a named helper because
// payment-tx.js and the QR builder both speak in nanoTON.
export function paymentAmountNano(config) {
	return decimalToUnits(config?.exactAmount ?? config?.amount ?? "0", 9);
}

export function paymentMemo(config) {
	return config?.comment || config?.orderId || "";
}

// Swap-router mode: the backend lists a `swap` object in the transaction
// info when the project routes payments through a router contract
// (PayRouter/RouteSwap on TON). Its presence switches the pay press from
// a plain transfer to the contract call; without it the page sends
// directly to the fixed `address`.
export function swapConfig(config) {
	const swap = config?.swap;
	if (!swap || typeof swap !== "object" || !swap.address) return null;
	if (swap.type && swap.type !== "ton_route_swap") return null;
	if (isSolanaNetwork(config) || isEthereumNetwork(config) || isBitcoinNetwork(config)) {
		return null;
	}
	return swap;
}

// The payment link names the network: "TON" (default), anything Solana
// ("solana", "sol", "SOL"), EVM chains ("ethereum", "eth", "evm") or
// Bitcoin ("bitcoin", "btc"). Anything unrecognized stays on TON so an
// old link keeps working.
export function isSolanaNetwork(config) {
	return /^sol/i.test(String(config?.network ?? "").trim());
}

export function isEthereumNetwork(config) {
	return /^(eth|ethereum|evm)/i.test(String(config?.network ?? "").trim());
}

export function isBitcoinNetwork(config) {
	return /^(btc|bitcoin)/i.test(String(config?.network ?? "").trim());
}

// ton://transfer deep link for the QR view — same amount and memo the
// wallet would sign through TonConnect.
function buildTonTransferUri(config) {
	const amount = paymentAmountNano(config);
	const memo = paymentMemo(config);
	const params = new URLSearchParams();
	if (amount !== "0") params.set("amount", amount);
	if (memo) params.set("text", memo);
	const query = params.toString();
	return `ton://transfer/${config?.address ?? ""}${query ? `?${query}` : ""}`;
}

// Solana Pay URI (https://solana.com/solana-pay): `amount` is in UI units
// (SOL or the SPL token's own units), `spl-token` pins the mint for
// tokens, `message` is display text — wallets show it, the chain sees
// nothing. The memo itself rides on-chain as a Memo-program instruction
// in the signed transaction.
function buildSolanaPayUri(config) {
	const params = new URLSearchParams();
	const amount = config?.exactAmount ?? config?.amount;
	if (amount) params.set("amount", String(amount));
	if (config?.mint) params.set("spl-token", config.mint);
	const memo = paymentMemo(config);
	if (memo) params.set("message", memo);
	const merchant = config?.merchant?.name;
	if (merchant) params.set("label", merchant);
	const query = params.toString();
	return `solana:${config?.address ?? ""}${query ? `?${query}` : ""}`;
}

// EVM payments: `amount` is denominated in the chain's native coin, so
// the wei value is exactAmount at 18 decimals. An ERC-20 `mint` switches
// to the EIP-681 function-call form instead (units at `decimals`).
export function paymentAmountWei(config) {
	return decimalToUnits(config?.exactAmount ?? config?.amount ?? "0", 18);
}

// BTC payments: `amount` is in BTC, sats are 8 decimals.
export function paymentAmountSats(config) {
	return decimalToUnits(config?.exactAmount ?? config?.amount ?? "0", 8);
}

function buildEthereumUri(config) {
	const to = config?.address ?? "";
	const amount = config?.exactAmount ?? config?.amount;
	const memo = paymentMemo(config);
	const token = config?.mint;
	if (token) {
		// EIP-681 contract call: the wallet prefills token.transfer(to, units).
		const decimals =
			config.decimals != null && config.decimals !== ""
				? Number(config.decimals)
				: 18;
		const params = new URLSearchParams();
		params.set("address", to);
		params.set("uint256", decimalToUnits(amount ?? "0", decimals));
		return `ethereum:${token}/transfer?${params.toString()}`;
	}
	const params = new URLSearchParams();
	const wei = paymentAmountWei(config);
	if (wei !== "0") params.set("value", wei);
	const chainId = Number(config?.evmChainId);
	if (chainId && chainId !== 1) params.set("chainId", String(chainId));
	const merchant = config?.merchant?.name;
	if (merchant) params.set("label", merchant);
	if (memo) params.set("memo", memo);
	const query = params.toString();
	return `ethereum:${to}${query ? `?${query}` : ""}`;
}

// BIP-21 bitcoin: URI — `amount` is BTC, `label`/`message` are display
// text only; the chain sees the bare output.
function buildBitcoinUri(config) {
	const params = new URLSearchParams();
	const amount = config?.exactAmount ?? config?.amount;
	if (amount) params.set("amount", String(amount));
	const merchant = config?.merchant?.name;
	if (merchant) params.set("label", merchant);
	const memo = paymentMemo(config);
	if (memo) params.set("message", memo);
	const query = params.toString();
	return `bitcoin:${config?.address ?? ""}${query ? `?${query}` : ""}`;
}

export function buildTransferUri(config) {
	if (isSolanaNetwork(config)) return buildSolanaPayUri(config);
	if (isEthereumNetwork(config)) return buildEthereumUri(config);
	if (isBitcoinNetwork(config)) return buildBitcoinUri(config);
	return buildTonTransferUri(config);
}

// The backend transaction id rides along to the status pages so they
// reload the same payment info (?id=<tx_id> → GET /transaction/:id/info).
export function txQuery(config) {
	const id = config?.tx?.id;
	return id ? `&id=${encodeURIComponent(id)}` : "";
}

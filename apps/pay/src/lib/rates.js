// USD rates for the pay-page currency switch, CoinGecko-backed with a
// small sessionStorage cache — the same source the dashboard's
// useCurrencyRates hook uses, kept dependency-free for the paper bundle.
const COINGECKO_IDS = {
	GRAM: "the-open-network",
	TON: "the-open-network",
	USDT: "tether",
	USDC: "usd-coin",
	ETH: "ethereum",
	TRX: "tron",
	NOT: "notcoin",
	BTC: "bitcoin",
	SOL: "solana",
	BNB: "binancecoin",
};

const CACHE_KEY = "rd-pay-usd-rates";
const CACHE_TTL = 5 * 60 * 1000;

function readCache() {
	try {
		const raw = sessionStorage.getItem(CACHE_KEY);
		if (!raw) return null;
		const cached = JSON.parse(raw);
		if (!cached?.at || Date.now() - cached.at > CACHE_TTL) return null;
		return cached.rates || null;
	} catch {
		return null;
	}
}

function writeCache(rates) {
	try {
		sessionStorage.setItem(
			CACHE_KEY,
			JSON.stringify({ at: Date.now(), rates }),
		);
	} catch {
		// Storage can be unavailable in private mode; rates still work in memory.
	}
}

// Returns { SYMBOL: usdPrice } for every requested symbol CoinGecko
// knows; unknown symbols are simply absent from the result.
export async function fetchUsdRates(symbols) {
	const list = [
		...new Set(
			(symbols || [])
				.map((symbol) => String(symbol || "").toUpperCase())
				.filter(Boolean),
		),
	];
	if (!list.length) return {};

	const cached = readCache();
	const missing = list.filter((symbol) => {
		const id = COINGECKO_IDS[symbol];
		return id && !(cached && typeof cached[symbol] === "number");
	});
	const unknown = list.filter((symbol) => !COINGECKO_IDS[symbol]);

	let rates = cached ? { ...cached } : {};

	const ids = [
		...new Set(missing.map((symbol) => COINGECKO_IDS[symbol])),
	];
	if (ids.length) {
		try {
			const res = await fetch(
				`https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(",")}&vs_currencies=usd`,
				{ cache: "no-store" },
			);
			if (res.ok) {
				const data = await res.json();
				for (const symbol of missing) {
					const usd = data?.[COINGECKO_IDS[symbol]]?.usd;
					if (typeof usd === "number") rates[symbol] = usd;
				}
				writeCache(rates);
			}
		} catch {
			// Offline or rate-limited: whatever the cache held still applies.
		}
	}

	// Symbols without a CoinGecko mapping can never be priced — drop them
	// even if a stale cache entry exists.
	for (const symbol of unknown) delete rates[symbol];
	return rates;
}

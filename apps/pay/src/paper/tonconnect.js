// Singleton for the official TonConnect flow. The SDK (~460KB) loads
// lazily on first use — never in the initial bundle — plus an idle
// prefetch after mount so the first tap usually finds it ready.
// The manifest URL rides on the current origin so both the Vercel
// deployment and local dev serve their own manifest. NOTE: wallets on a
// real phone can only fetch the manifest (and reach the bridge) from a
// public origin — test the real connect on https://rdd-phi.vercel.app,
// not on localhost.
let uiPromise = null;

function createUI() {
	return import("@tonconnect/ui").then(({ TonConnectUI, THEME }) => {
		const ui = new TonConnectUI({
			manifestUrl: `${window.location.origin}/tonconnect-manifest.json`,
			language: "en",
			uiPreferences: { theme: THEME.DARK },
			analytics: { mode: "off" },
		});
		return ui;
	});
}

export function getTonConnectUIAsync() {
	if (!uiPromise) uiPromise = createUI();
	return uiPromise;
}

export function prefetchTonConnectUI() {
	const idle = window.requestIdleCallback ?? ((cb) => window.setTimeout(cb, 1500));
	idle(() => {
		getTonConnectUIAsync().catch(() => {
			uiPromise = null;
		});
	});
}

// The SDK modal only speaks en/ru — map our ten UI languages onto that.
export function applyTonConnectLang(ui, lang) {
	ui.uiOptions = { language: lang === "ru" ? "ru" : "en" };
}

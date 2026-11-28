// The controls of the payment flow.
//
// The stars look the same on every page: one set of particles, density,
// size and trail. What a page changes is its pace — and the pending screen
// also owns the tunnel: its speed, its trail stretch and the timing of the
// sequence. The dialkit store keeps the values, so a look found on the
// payment page carries on to the pending and the success screen.

export const STAR_DEFAULTS = {
	particles: 200,
	density: 116,
	starSize: 8,
	trail: 150,
};

export const PAGE_DEFAULTS = {
	payment: { speed: 3.5 },
	pending: {
		speed: 4,
		trailBase: 60,
		trailPeak: 280,
		trailRest: 90,
		speedPeak: 4.5,
		speedRest: 3,
		stretchMs: 1800,
		slowMs: 1000,
		visiblePeak: 0.55,
		visibleRest: 0.85,
		warpPeak: 1.18,
		warpRest: 1.02,
	},
	success: { speed: 3.5 },
	expired: { speed: 4 },
	failed: { speed: 4 },
};

// The pages of the flow, where the panel can send the visitor.
export const PAGE_URLS = {
	openPayment: import.meta.env.BASE_URL,
	openPending: `${import.meta.env.BASE_URL}pending.html?lang=en&deadline={deadline}&paymentId=RDM-2481`,
	openSuccess: `${import.meta.env.BASE_URL}success.html?lang=en&paymentId=RDM-2481`,
	openExpired: `${import.meta.env.BASE_URL}expired.html?lang=en&paymentId=RDM-2481`,
	openFailed: `${import.meta.env.BASE_URL}failed.html?lang=en&paymentId=RDM-2481`,
};

export const PAGE_LABELS = {
	openPayment: "Open payment",
	openPending: "Open pending",
	openSuccess: "Open success",
	openExpired: "Open expired",
	openFailed: "Open failed",
};

export const ANIMATION_CONTROLS = {
	stars: {
		particles: [STAR_DEFAULTS.particles, 40, 900, 10],
		density: [STAR_DEFAULTS.density, 10, 140, 1],
		starSize: [STAR_DEFAULTS.starSize, 2, 20, 0.5],
		trail: [STAR_DEFAULTS.trail, 0, 220, 5],
	},
	payment: {
		speed: [PAGE_DEFAULTS.payment.speed, 0.2, 8, 0.05],
	},
	pending: {
		speed: [PAGE_DEFAULTS.pending.speed, 0.2, 8, 0.05],
		trailBase: [PAGE_DEFAULTS.pending.trailBase, 0, 300, 5],
		trailPeak: [PAGE_DEFAULTS.pending.trailPeak, 20, 1400, 10],
		trailRest: [PAGE_DEFAULTS.pending.trailRest, 0, 500, 5],
		speedPeak: [PAGE_DEFAULTS.pending.speedPeak, 1, 16, 0.1],
		speedRest: [PAGE_DEFAULTS.pending.speedRest, 0.1, 10, 0.05],
		stretchMs: [PAGE_DEFAULTS.pending.stretchMs, 0, 6000, 50],
		slowMs: [PAGE_DEFAULTS.pending.slowMs, 0, 6000, 50],
		visiblePeak: [PAGE_DEFAULTS.pending.visiblePeak, 0.1, 1, 0.01],
		visibleRest: [PAGE_DEFAULTS.pending.visibleRest, 0.1, 1, 0.01],
		warpPeak: [PAGE_DEFAULTS.pending.warpPeak, 1, 1.8, 0.01],
		warpRest: [PAGE_DEFAULTS.pending.warpRest, 1, 1.4, 0.01],
	},
	success: {
		speed: [PAGE_DEFAULTS.success.speed, 0.2, 8, 0.05],
	},
	expired: {
		speed: [PAGE_DEFAULTS.expired.speed, 0.2, 8, 0.05],
	},
	failed: {
		speed: [PAGE_DEFAULTS.failed.speed, 0.2, 8, 0.05],
	},
	pages: Object.fromEntries(
		Object.keys(PAGE_URLS).map((key) => [key, { type: "action", label: PAGE_LABELS[key] }]),
	),
};

// The defaults of every page, for the copy action.
export const ANIMATION_DEFAULTS = {
	stars: STAR_DEFAULTS,
	...PAGE_DEFAULTS,
};

/** The props of the starfield of a page: one look, the page's own pace. */
export function starProps(values, page) {
	const stars = values?.stars ?? STAR_DEFAULTS;
	const pace = values?.[page] ?? PAGE_DEFAULTS[page] ?? PAGE_DEFAULTS.payment;
	return {
		speed: pace.speed,
		particleCount: stars.particles,
		density: stars.density,
		starSize: stars.starSize,
		trailAmount: stars.trail,
	};
}

/** The props of the tunnel of the pending page: the same look, its own trail. */
export function tunnelProps(values) {
	const pending = values?.pending ?? PAGE_DEFAULTS.pending;
	return {
		...starProps(values, "pending"),
		sequenceTrailBase: pending.trailBase,
		sequenceTrailPeak: pending.trailPeak,
		sequenceTrailRest: pending.trailRest,
		sequenceSpeedPeak: pending.speedPeak,
		sequenceSpeedRest: pending.speedRest,
		sequenceStretchMs: pending.stretchMs,
		sequenceSlowMs: pending.slowMs,
		sequenceVisiblePeak: pending.visiblePeak,
		sequenceVisibleRest: pending.visibleRest,
		sequenceWarpPeak: pending.warpPeak,
		sequenceWarpRest: pending.warpRest,
	};
}

/** The snippet the copy action puts on the clipboard. */
export function animationSnippet(values, page) {
	const props = page === "pending" ? tunnelProps(values) : starProps(values, page);
	const lines = Object.entries(props).map(([key, value]) => `\t${key}={${value}}`);
	return `<Starfield\n${lines.join("\n")}\n/>`;
}

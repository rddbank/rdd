import { useSyncExternalStore } from "react";
import {
	ANIMATION_DEFAULTS,
	starProps,
	tunnelProps,
} from "./animationControls.js";

/**
 * The animation of the payment flow.
 *
 * The numbers live in a store of their own, so the first render of a page
 * already knows the pace that was tuned last time: the panel persists under
 * this key, and reading it here costs one small JSON parse instead of
 * pulling the whole dialkit (and its motion dependency) into the critical
 * path of a checkout page.
 *
 * The panel itself writes into the same store through `setAnimationValues`
 * (see AnimationTuner), so dragging a control still moves the stars live.
 */
const STORAGE_KEY = "dialkit:payment-animation-4";
const LEGACY_KEYS = [
	"dialkit:payment-animation-3",
	"dialkit:payment-animation-2",
	"dialkit:payment-animation",
];
const GROUPS = ["stars", "payment", "pending", "success", "expired", "failed"];

function withDefaults(saved) {
	const values = {};
	for (const group of GROUPS) {
		values[group] = { ...ANIMATION_DEFAULTS[group] };
	}

	// Dialkit has saved both nested values and dotted flat keys across
	// versions; accept either, so a tuned panel survives an update.
	for (const [key, value] of Object.entries(saved ?? {})) {
		if (value && typeof value === "object") {
			const group = GROUPS.includes(key) ? key : null;
			if (group) Object.assign(values[group], value);
			continue;
		}
		const dot = key.indexOf(".");
		if (dot === -1) continue;
		const group = key.slice(0, dot);
		if (!GROUPS.includes(group)) continue;
		values[group][key.slice(dot + 1)] = value;
	}

	return values;
}

function readValues(key) {
	if (typeof localStorage === "undefined") return null;
	try {
		const parsed = JSON.parse(localStorage.getItem(key) || "null");
		return parsed && typeof parsed === "object" ? (parsed.values ?? null) : null;
	} catch {
		return null;
	}
}

/**
 * The shared look of the field, from an older key. The per-page paces are
 * deliberately not carried over: payment and success now start from the same
 * new speed, and pending from the calm tunnel defaults.
 */
function sharedLook(values) {
	if (!values) return null;
	const kept = {};
	for (const [key, value] of Object.entries(values)) {
		if (key === "stars" || key.startsWith("stars.")) kept[key] = value;
	}
	return kept;
}

function readSaved() {
	const fresh = readValues(STORAGE_KEY);
	if (fresh) return fresh;
	for (const key of LEGACY_KEYS) {
		const legacy = sharedLook(readValues(key));
		if (!legacy) continue;
		try {
			localStorage.setItem(
				STORAGE_KEY,
				JSON.stringify({ version: 1, values: legacy }),
			);
		} catch {
			// Storage is full or blocked: the defaults are still correct.
		}
		return legacy;
	}
	return null;
}

let current = withDefaults(readSaved());
const listeners = new Set();

function getSnapshot() {
	return current;
}

/** The panel's latest values, published to every starfield on the page. */
export function setAnimationValues(values) {
	if (!values) return;
	const next = withDefaults(values);
	// The panel can re-render without a change; a notification per render
	// would re-render every starfield for nothing.
	if (JSON.stringify(next) === JSON.stringify(current)) return;
	current = next;
	for (const listener of listeners) listener();
}

function subscribe(listener) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function useAnimation() {
	const values = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

	return {
		values,
		// The props of the starfield of a page.
		stars: (page) => starProps(values, page),
		// The props of the tunnel of the pending page.
		tunnel: tunnelProps(values),
	};
}
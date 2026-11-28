// Hyperbolic easing functions for paper page transitions.
// Based on tanh: smooth S-curve that starts slow, accelerates, ends slow.
export function easeHyperbolic(t, k = 3) {
	t = Math.min(1, Math.max(0, t));
	return Math.tanh(k * t) / Math.tanh(k);
}

// Inverse: ease out fast then slow (for fade-in after tunnel).
export function easeHyperbolicOut(t, k = 3) {
	t = Math.min(1, Math.max(0, t));
	return 1 - Math.tanh(k * (1 - t)) / Math.tanh(k);
}

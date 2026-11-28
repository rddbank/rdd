import { Suspense, lazy, useEffect, useState } from "react";

// Dev-only, like the inspector: the panel (and dialkit with it) is folded
// out of the production build and never reaches the checkout there.
const AnimationTuner = import.meta.env.DEV
	? lazy(() => import("../components/AnimationTuner.jsx"))
	: null;

function DeferredTunerInner(props) {
	const [ready, setReady] = useState(false);

	useEffect(() => {
		let cancelled = false;
		let timer = 0;

		const idle = (fn) => {
			if (window.requestIdleCallback) {
				timer = window.requestIdleCallback(fn, { timeout: 2000 });
			} else {
				timer = window.setTimeout(fn, 1200);
			}
		};
		const start = () => {
			if (!cancelled) idle(() => setReady(true));
		};

		if (document.readyState === "complete") start();
		else window.addEventListener("load", start, { once: true });

		return () => {
			cancelled = true;
			window.removeEventListener("load", start);
			if (window.cancelIdleCallback) window.cancelIdleCallback(timer);
			else window.clearTimeout(timer);
		};
	}, []);

	if (!ready) return null;
	return (
		<Suspense fallback={null}>
			<AnimationTuner {...props} />
		</Suspense>
	);
}

/**
 * The tuning panel is a workbench, not the payment. In development it mounts
 * once the page has loaded and the browser is idle; in production it does
 * not exist at all.
 */
export default function DeferredTuner(props) {
	if (!AnimationTuner) return null;
	return <DeferredTunerInner {...props} />;
}
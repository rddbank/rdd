import { useCallback, useEffect, useRef, useState } from "react";
import { DialRoot, useDialKitController } from "dialkit";
// The panel's own stylesheet, minus its Google Fonts @import: a remote font
// on a checkout page is a third-party round trip before the first paint.
import "../paper/dialkit.css";
import { setAnimationValues } from "../lib/animationStore.js";
import {
	ANIMATION_CONTROLS,
	ANIMATION_DEFAULTS,
	PAGE_URLS,
	animationSnippet,
} from "../lib/animationControls.js";

/**
 * The dial kit of the payment flow.
 *
 * The panel of the dialkit package: it lives on every page of the flow,
 * writes straight into the running effects, keeps the values in the browser
 * storage, and can send the visitor from one page of the flow to another.
 */

async function copyText(text) {
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(text);
			return true;
		}
	} catch {
		// Fall through to the legacy path (insecure origins, denied permission).
	}
	try {
		const textarea = document.createElement("textarea");
		textarea.value = text;
		textarea.setAttribute("readonly", "");
		textarea.style.cssText =
			"position:fixed;top:0;left:0;opacity:0;pointer-events:none;";
		document.body.appendChild(textarea);
		textarea.select();
		const ok = document.execCommand("copy");
		textarea.remove();
		return ok;
	} catch {
		return false;
	}
}

export default function AnimationTuner({ page = "payment", onOpenChange }) {
	const [feedback, setFeedback] = useState(null);
	const timer = useRef(0);
	const valuesRef = useRef(ANIMATION_DEFAULTS);

	const flash = useCallback((message) => {
		setFeedback(message);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setFeedback(null), 2200);
	}, []);

	const handleAction = useCallback(
		(action) => {
			const name = String(action).split(".").pop();
			// A page of the flow: the panel walks through it.
			if (PAGE_URLS[name]) {
				const deadline = Date.now() + 30 * 60 * 1000;
				window.location.href = PAGE_URLS[name].replace("{deadline}", String(deadline));
				return;
			}
			const source = name === "copyDefaults" ? ANIMATION_DEFAULTS : valuesRef.current;
			const label = name === "copyDefaults" ? "default" : "current";
			copyText(animationSnippet(source, page)).then((ok) => {
				flash(ok ? `Copied ${label} settings of ${page}` : "Copy failed");
			});
		},
		[flash, page],
	);

	const dial = useDialKitController("Payment Animation", ANIMATION_CONTROLS, {
		id: "payment-animation-4",
		persist: true,
		onAction: handleAction,
	});

	// The page reads the same store: the stars move while a control is
	// dragged, exactly as they did when the panel owned the values.
	useEffect(() => {
		valuesRef.current = dial.values;
		setAnimationValues(dial.values);
	}, [dial.values]);

	useEffect(
		() => () => {
			clearTimeout(timer.current);
		},
		[],
	);

	return (
		<>
			<DialRoot
				position="bottom-right"
				defaultOpen={typeof window !== "undefined" && window.innerWidth >= 1024}
				theme="dark"
				versions="menu"
				productionEnabled
				onOpenChange={onOpenChange}
			/>
			{feedback ? (
				<div className="pointer-events-none fixed bottom-6 left-1/2 z-[100000] -translate-x-1/2 rounded-full border border-white/15 bg-black/90 px-4 py-2 text-xs font-medium text-white shadow-2xl">
					{feedback}
				</div>
			) : null}
		</>
	);
}

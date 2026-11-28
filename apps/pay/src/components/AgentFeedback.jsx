import { useEffect, useState } from "react";
import { Agentation } from "agentation";

// Dev-only visual feedback toolbar for AI coding agents.
// This module is imported exclusively behind `import.meta.env.DEV`
// (see the payment entry files), so it is tree-shaken out of production builds.
//
// Visibility toggles with Alt+Shift+A (layout-independent: matched by
// e.code). The choice persists in localStorage; inputs are ignored so
// typing is never hijacked.
const STORAGE_KEY = "agent-feedback-hidden";
// Built-in agentation flag from its own "Hide" settings button. Cleared on
// every show so the two hiding mechanisms never fight each other.
const BUILT_IN_HIDDEN_KEY = "agentation-session-toolbar-hidden";

function loadHidden() {
	try {
		return localStorage.getItem(STORAGE_KEY) === "1";
	} catch {
		return false;
	}
}

function clearBuiltInHidden() {
	try {
		sessionStorage.removeItem(BUILT_IN_HIDDEN_KEY);
	} catch {
		// sessionStorage unavailable — nothing to clear.
	}
}

export default function AgentFeedback() {
	const [hidden, setHidden] = useState(loadHidden);

	useEffect(() => {
		const onKeydown = (event) => {
			if (!(event.altKey && event.shiftKey && event.code === "KeyA")) return;
			const target = event.target;
			if (
				target &&
				(target.tagName === "INPUT" ||
					target.tagName === "TEXTAREA" ||
					target.isContentEditable)
			) {
				return;
			}
			event.preventDefault();
			setHidden((prev) => {
				const next = !prev;
				try {
					localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
				} catch {
					// localStorage unavailable — toggle applies to this session only.
				}
				if (!next) clearBuiltInHidden();
				return next;
			});
		};
		document.addEventListener("keydown", onKeydown);
		return () => document.removeEventListener("keydown", onKeydown);
	}, []);

	if (hidden) return null;
	return <Agentation />;
}

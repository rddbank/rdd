import { useEffect, useRef, useState } from "react";
import { DistortionWave } from "distortion-waves";
import PaperHeader from "../components/PaperHeader.jsx";
import PaymentStatusMainContainer from "./PaymentStatusMainContainer.jsx";
import PaperLanguageSheet from "./PaperLanguageSheet.jsx";
import Starfield from "../components/Starfield.jsx";
import DeferredTuner from "./DeferredTuner.jsx";
import SupportModal from "./SupportModal.jsx";
import { useTransaction } from "./transaction.js";
import { useAnimation } from "../lib/animationStore.js";
import { createT, SKIP_TO_CONTENT, detectLang } from "./strings.js";
import { usePaperConfig } from "./config.js";

// Standalone pending screen — same contract as SuccessStage: the paper
// header only, no site shell. Blocks stack here top-down.
function initialLang() {
	const code = new URLSearchParams(window.location.search).get("lang");
	return detectLang(code);
}

// Demo confirmation delay comes from the payment config (test JSON
// today, API later): the network "confirms" the payment this long after
// the pending screen opens — unless the payment window closes first.

// The wave only needs a surface to bend. A blank transparent canvas keeps the
// green ripple while the live page shows through: no captured text outlines,
// no black block, no white flash. WebGL reads it straight as RGBA, so unlike
// the library's default snapshot it is never filled with an opaque colour.
let captureCanvas = null;
function transparentCapture({ width, height, scale }) {
	const w = Math.max(1, Math.round(width * scale));
	const h = Math.max(1, Math.round(height * scale));
	if (!captureCanvas) captureCanvas = document.createElement("canvas");
	if (captureCanvas.width !== w) captureCanvas.width = w;
	if (captureCanvas.height !== h) captureCanvas.height = h;
	return captureCanvas;
}

export default function PendingStage() {
	const [langOpen, setLangOpen] = useState(false);
	const [lang, setLang] = useState(initialLang);
	const t = createT(lang);
	const { config, ready } = usePaperConfig();
	// The dial kit writes into the animation while it is open.
	const animation = useAnimation();
	const transaction = useTransaction(config?.orderId ?? "", config?.tx);
	const [supportOpen, setSupportOpen] = useState(false);
	// While the panel is open the page waits: the payment is not confirmed
	// under the visitor's hands.
	const [kitOpen, setKitOpen] = useState(false);
	// The result lands on this page in three beats: the status flips, the
	// checkmark appears and the wave leaves from it, then the rest arrives.
	const [status, setStatus] = useState("pending");
	// The three beats are strictly ordered: mark, then text, then actions.
	const [phase, setPhase] = useState("pending"); // pending | mark | text | result
	// Set once the payment resolves — survives kitOpen effect re-runs.
	const resolvedRef = useRef(false);

	// Starfield projection center follows the amount; the wave leaves from
	// the checkmark itself.
	const checkAnchorRef = useRef(null);
	const waveSourceRef = useRef(null);

	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);
	// pending -> success once the backend reports the transaction
	// confirmed, pending -> expired when the payment window (deadline
	// from the payment page, or the transaction's expiration_time) closes
	// or the backend reports the payment failed. With a real transaction
	// (?id=) the page polls /status — that endpoint also triggers the
	// on-chain check server-side. Without one it keeps the demo beat:
	// success after confirmMs, expire at the deadline. While the dial
	// kit is open the page waits: the payment is not resolved under the
	// visitor's hands.
	useEffect(() => {
		if (!config || kitOpen || resolvedRef.current) return undefined;

		const confirmMs = Number.isFinite(config.confirmMs) ? config.confirmMs : 8000;
		const timerSeconds = Number.isFinite(config.timerSeconds) ? config.timerSeconds : null;
		const txId = config.tx?.id ?? null;
		const params = new URLSearchParams(window.location.search);
		const deadlineParam = Number(params.get("deadline"));
		// A real deadline comes from the payment page (?deadline=, epoch ms)
		// or the transaction's expiration_time (surfaced as timerSeconds).
		// Demo pages without a transaction fall back to confirmMs; a real
		// transaction without any deadline simply relies on the status poll.
		const deadline =
			deadlineParam > 0
				? deadlineParam
				: txId && timerSeconds
					? Date.now() + timerSeconds * 1000
					: txId
						? null
						: Date.now() + confirmMs;
		const remaining = deadline ? Math.max(0, deadline - Date.now()) : null;
		const apiBase = String(import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

		let textTimer = 0;
		let resultTimer = 0;
		let pollTimer = 0;

		const finish = (next) => {
			if (resolvedRef.current) return;
			resolvedRef.current = true;
			window.clearTimeout(textTimer);
			window.clearTimeout(resultTimer);
			window.clearTimeout(pollTimer);
			setStatus(next);
			setPhase("mark");
			// The checkmark lands first; the words come after it; the buttons
			// and the receipt come last. Timers keep the order even if the
			// wave finishes early or never finishes at all.
			textTimer = window.setTimeout(() => setPhase("text"), 360);
			resultTimer = window.setTimeout(() => setPhase("result"), 1100);
		};

		// Demo mode resolves on confirmMs; the deadline timer still wins
		// when the window closes first. Registered after demoTimer so a
		// same-instant tie keeps the demo success.
		const demoTimer = txId ? 0 : window.setTimeout(() => finish("success"), confirmMs);
		const expireTimer = deadline
			? window.setTimeout(() => finish("expired"), remaining)
			: 0;

		const poll = async () => {
			try {
				const res = await fetch(
					`${apiBase}/api/transaction/${encodeURIComponent(txId)}/status`,
					{ cache: "no-store" },
				);
				const data = await res.json();
				const txStatus = data?.tx?.status;
				if (txStatus === "confirmed") finish("success");
				else if (txStatus === "failed" || txStatus === "reverted") finish("expired");
			} catch {
				// Network hiccup — the next tick retries.
			}
			if (!resolvedRef.current) pollTimer = window.setTimeout(poll, 5000);
		};

		if (txId) poll();

		return () => {
			window.clearTimeout(demoTimer);
			window.clearTimeout(expireTimer);
			window.clearTimeout(pollTimer);
			window.clearTimeout(textTimer);
			window.clearTimeout(resultTimer);
		};
	}, [config, kitOpen]);

	if (!ready) {
		return <main className="paper-stage relative flex min-h-screen flex-col bg-black" />;
	}

	return (
		<>
		<main className="paper-stage relative flex min-h-screen flex-col bg-black">
			<a href="#paper-main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-black">
				{SKIP_TO_CONTENT[lang] ?? SKIP_TO_CONTENT.ru}
			</a>
			{/* The particles stretch out, speed up and then slow down in the
			    tunnel while the payment waits for its confirmation. */}
			<Starfield
				anchorRef={checkAnchorRef}
				sequence={status === "pending" ? "tunnel" : null}
				trails={status === "pending"}
				{...(status === "pending" ? animation.tunnel : animation.stars("payment"))}
			/>
			<DistortionWave
				revealed={status !== "pending"}
				source={waveSourceRef}
				type="center"
				palette="green"
				cornerRadius={0}
				capture={transparentCapture}
				style={{ position: "fixed", inset: 0, width: "100%", height: "100dvh" }}
				revealedContent={<div className="w-full h-full" />}
				overlay={
					<div className="w-full h-full flex flex-col">
						<div className="sticky top-0 z-50 [padding-top:env(safe-area-inset-top)]">
							<PaperHeader t={t} onLanguageClick={() => setLangOpen(true)} onSupportClick={() => setSupportOpen(true)} helpHref={config.helpUrl} />
						</div>
						<div id="paper-main" className="relative mx-auto flex w-full max-w-[480px] flex-1 flex-col items-stretch gap-6 [&>div]:w-full">
							<PaymentStatusMainContainer
								t={t}
								checkRef={checkAnchorRef}
								markRef={waveSourceRef}
								phase={phase}
								status={status}
								lang={lang}
								config={config}
								txId={transaction.txId}
								txTime={transaction.txTime}
								revealDetails={phase === "result"}
							/>
						</div>
					</div>
				}
			>
				<div className="w-full h-full" />
			</DistortionWave>
			<PaperLanguageSheet
				t={t}
				open={langOpen}
				onClose={() => setLangOpen(false)}
				value={lang}
			onChange={setLang}
		/>
		<DeferredTuner page="pending" onOpenChange={setKitOpen} />
		</main>
		<SupportModal
			t={t}
			open={supportOpen}
			onClose={() => setSupportOpen(false)}
			telegram={config.helpUrl}
			orderId={transaction.orderId}
			txId={transaction.txId}
			txTime={transaction.txTime}
			status={status}
		/>
		</>
	);
}

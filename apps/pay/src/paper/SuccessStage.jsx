import { useEffect, useState } from "react";
import PaperHeader from "../components/PaperHeader.jsx";
import PaymentStatusMainContainer from "./PaymentStatusMainContainer.jsx";
import PaperLanguageSheet from "./PaperLanguageSheet.jsx";
import Starfield from "../components/Starfield.jsx";
import DeferredTuner from "./DeferredTuner.jsx";
import SupportModal from "./SupportModal.jsx";
import { useTransaction } from "./transaction.js";
import { createT, SKIP_TO_CONTENT, detectLang } from "./strings.js";
import { usePaperConfig } from "./config.js";
import { useAnimation } from "../lib/animationStore.js";

// Standalone success screen — same contract as PaperStage: the paper
// header only, no site shell. Blocks stack here top-down.
//
// Payment-success flow:
//   1. All content except header + footer fades to 0 over ~1s
//      (hyperbolic easing).
//   2. Starfield keeps running for 2s (visual tunnel waiting room).
//   3. Success content (tx id, receipt, buttons) fades in.
function initialLang() {
	const code = new URLSearchParams(window.location.search).get("lang");
	return detectLang(code);
}

export default function SuccessStage() {
	const [langOpen, setLangOpen] = useState(false);
	const [lang, setLang] = useState(initialLang);
	const t = createT(lang);
	const { config, ready } = usePaperConfig();
	const animation = useAnimation();
	const transaction = useTransaction(config?.orderId ?? "", config?.tx);
	const [supportOpen, setSupportOpen] = useState(false);

	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);

	// The title, the amount and the merchant stay on the page; the buttons
	// and the receipt details arrive a beat later, when the payment is
	// confirmed. Nothing fades out in between: the success reads as one
	// moment, not as a loop.
	const [detailsVisible, setDetailsVisible] = useState(false);

	useEffect(() => {
		if (!ready) return undefined;
		const id = window.setTimeout(() => setDetailsVisible(true), 700);
		return () => window.clearTimeout(id);
	}, [ready]);

	if (!ready) {
		return <main className="paper-stage relative flex min-h-screen flex-col bg-black" />;
	}

	return (
		<>
		<main className="paper-stage relative flex min-h-screen flex-col bg-black">
			<a href="#paper-main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-black">
				{SKIP_TO_CONTENT[lang] ?? SKIP_TO_CONTENT.ru}
			</a>
			<Starfield
				{...animation.stars("success")}
				trails={false}
			/>
			<div className="sticky top-0 z-50 [padding-top:env(safe-area-inset-top)]">
				<PaperHeader t={t} onLanguageClick={() => setLangOpen(true)} onSupportClick={() => setSupportOpen(true)} helpHref={config.helpUrl} />
			</div>
			{/* Middle content area: fades out during the transition.
			    On a wide screen it sits in one centred column. */}
			<div
				id="paper-main"
				className="relative mx-auto flex w-full max-w-[480px] flex-1 flex-col items-stretch gap-6 [&>div]:w-full [&>div:first-child]:bg-transparent overflow-hidden"
			>
				<PaymentStatusMainContainer
					t={t}
					status="success"
					lang={lang}
					config={config}
					revealDetails={detailsVisible}
				 txId={transaction.txId} txTime={transaction.txTime} />
			</div>
			<PaperLanguageSheet
				t={t}
				open={langOpen}
				onClose={() => setLangOpen(false)}
				value={lang}
			onChange={setLang}
		/>
		<DeferredTuner page="success" />
		</main>
		<SupportModal
			t={t}
			open={supportOpen}
			onClose={() => setSupportOpen(false)}
			telegram={config.helpUrl}
			orderId={transaction.orderId}
			txId={transaction.txId}
			txTime={transaction.txTime}
			status="success"
		/>
		</>
	);
}

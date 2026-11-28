import { useEffect, useRef, useState } from "react";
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

// Standalone failed screen — same contract as SuccessStage: the paper
// header only, no site shell. In production the backend routes wrong-amount
// / rejected / bridge-lost payments here instead of success.
function initialLang() {
	const code = new URLSearchParams(window.location.search).get("lang");
	return detectLang(code);
}

export default function FailedStage() {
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
	// Starfield projection center follows the status icon.
	const checkAnchorRef = useRef(null);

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
				anchorRef={checkAnchorRef}
				{...animation.stars("failed")}
			/>
			<div className="sticky top-0 z-50 [padding-top:env(safe-area-inset-top)]">
				<PaperHeader t={t} onLanguageClick={() => setLangOpen(true)} onSupportClick={() => setSupportOpen(true)} helpHref={config.helpUrl} />
			</div>
			{/* Full-bleed like the header: Paper blocks keep their verbatim
			    w-90, the stage overrides root width only. The content root
			    has no own background — the page black shows through. */}
			<div id="paper-main" className="relative mx-auto flex w-full max-w-[480px] flex-1 flex-col items-stretch gap-6 [&>div]:w-full [&>div:first-child]:bg-transparent">
				<PaymentStatusMainContainer t={t} checkRef={checkAnchorRef} status="failed" lang={lang} config={config}  txId={transaction.txId} txTime={transaction.txTime} />
			</div>
			<PaperLanguageSheet
				t={t}
				open={langOpen}
				onClose={() => setLangOpen(false)}
				value={lang}
			onChange={setLang}
		/>
		<DeferredTuner page="failed" />
		</main>
		<SupportModal
			t={t}
			open={supportOpen}
			onClose={() => setSupportOpen(false)}
			telegram={config.helpUrl}
			orderId={transaction.orderId}
			txId={transaction.txId}
			txTime={transaction.txTime}
			status="failed"
		/>
		</>
	);
}

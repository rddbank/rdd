import { useEffect, useRef, useState } from "react";
import PaperHeader from "../components/PaperHeader.jsx";
import PaperMainContainer from "./PaperMainContainer.jsx";
import PaymentTimerBlock from "../components/PaymentTimerBlock.jsx";
import PaperLanguageSheet from "./PaperLanguageSheet.jsx";
import Starfield from "../components/Starfield.jsx";
import DeferredTuner from "./DeferredTuner.jsx";
import SupportModal from "./SupportModal.jsx";
import { useTransaction } from "./transaction.js";
import { createT, SKIP_TO_CONTENT, detectLang } from "./strings.js";
import { usePaperConfig, API_BASE } from "./config.js";
import { fetchUsdRates } from "../lib/rates.js";
import { useAnimation } from "../lib/animationStore.js";

// Standalone Paper draft stage — deliberately outside the site shell:
// no Header/Footer, no i18n, no site chrome. Blocks stack here top-down.
//
// The same blocks serve both widths. On a phone they stack and the page
// scrolls; on a wide screen the page stands still: the code moves next to
// the address, the actions grow their labels, and the code shrinks to
// whatever height is left.
export default function PaperStage() {
	const [langOpen, setLangOpen] = useState(false);
	const [lang, setLang] = useState(detectLang);
	const t = createT(lang);
	const { config, ready } = usePaperConfig();
	const animation = useAnimation();
	const transaction = useTransaction(config?.orderId ?? "", config?.tx);
	const [supportOpen, setSupportOpen] = useState(false);
	const [currencyBusy, setCurrencyBusy] = useState(false);
	const stageRef = useRef(null);

	// Payer picked another currency: the backend creates a fresh pending
	// transaction denominated in it and we reload the page on the new id —
	// amount, decimals, mint and the countdown all come from the new tx.
	const selectCurrency = async (option) => {
		if (currencyBusy || !config?.tx?.id || !option?.symbol) return;
		if (option.symbol === config.currency) return;
		setCurrencyBusy(true);
		try {
			const symbols = (config.paymentOptions || []).map((o) => o.symbol);
			const rates = await fetchUsdRates([...symbols, config.currency]);
			const res = await fetch(
				`${API_BASE}/api/transaction/${encodeURIComponent(config.tx.id)}/select`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						currency: option.symbol,
						key: option.key,
						network_id: option.network_id,
						rates,
					}),
				},
			);
			const data = await res.json().catch(() => null);
			const newId = data?.tx?.id;
			if (res.ok && newId && newId !== config.tx.id) {
				// Keep display-only params (merchant, helpUrl, …) but drop the
				// payment-defining ones — the new tx supplies them, and stale
				// overrides (currency, mint, decimals) would corrupt the page.
				const PAYMENT_PARAMS = [
					"network", "address", "amount", "exactAmount", "currency",
					"mint", "token", "decimals", "comment", "memo", "orderId",
					"evmChainId", "evmRpc", "bitcoinNetwork", "solanaRpc", "rpcUrl",
				];
				const params = new URLSearchParams(window.location.search);
				for (const key of PAYMENT_PARAMS) params.delete(key);
				params.set("id", newId);
				params.set("lang", lang);
				window.location.href = `${import.meta.env.BASE_URL}?${params.toString()}`;
				return;
			}
		} catch {
			// Stay on the current currency when the switch fails.
		} finally {
			setCurrencyBusy(false);
		}
	};

	// A wide screen never scrolls: when the blocks ask for more room than
	// the window has, the page shrinks to fit instead of growing a
	// scrollbar. The phone keeps its own scrolling.
	useEffect(() => {
		const stage = stageRef.current;
		if (!stage) return undefined;
		let frame = 0;
		const fit = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				if (window.innerWidth < 1024) {
					stage.style.zoom = "";
					return;
				}
				stage.style.zoom = "";
				// Measure the page at its natural height.
				const height = stage.style.height;
				const min = stage.style.minHeight;
				stage.style.height = "auto";
				stage.style.minHeight = "0";
				const needed = stage.scrollHeight;
				stage.style.height = height;
				stage.style.minHeight = min;
				const scale = Math.min(1, (window.innerHeight - 1) / needed);
				stage.style.zoom = scale < 1 ? String(Math.round(scale * 1000) / 1000) : "";
			});
		};
		fit();
		const observer = new ResizeObserver(fit);
		const main = stage.querySelector("#paper-main");
		if (main) observer.observe(main);
		window.addEventListener("resize", fit);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			window.removeEventListener("resize", fit);
		};
	}, [ready]);

	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);
	// While the email input is focused (mobile keyboard open) the sticky
	// bottom bar hides its pay button + fee note so the input stays visible.
	const [emailFocused, setEmailFocused] = useState(false);
	// Starfield projection center follows the copy-amount button.
	const copyAnchorRef = useRef(null);

	if (!ready) {
		return <main ref={stageRef} className="paper-stage relative flex min-h-screen flex-col bg-black" />;
	}

	return (
		<>
		<main ref={stageRef} className="paper-stage @container relative flex min-h-screen flex-col overflow-x-clip bg-black min-[1024px]:min-h-dvh">
			<a href="#paper-main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-black">
				{SKIP_TO_CONTENT[lang] ?? SKIP_TO_CONTENT.ru}
			</a>
			<Starfield
				anchorRef={copyAnchorRef}
				{...animation.stars("payment")}
				trails={false}
			/>
			<div className="sticky top-0 z-50 shrink-0 [padding-top:env(safe-area-inset-top)]">
				<PaperHeader t={t} onLanguageClick={() => setLangOpen(true)} onSupportClick={() => setSupportOpen(true)} helpHref={config.helpUrl} />
			</div>
			<div id="paper-main" className="relative mx-auto flex w-full max-w-[480px] flex-1 flex-col items-stretch gap-6 min-[1024px]:min-h-0 min-[1024px]:gap-2 [&>div]:w-full [&>div:first-child]:bg-transparent">
				<PaperMainContainer
					t={t}
					onEmailFocusChange={setEmailFocused}
					copyButtonRef={copyAnchorRef}
					config={config}
					onSelectCurrency={selectCurrency}
					currencyBusy={currencyBusy}
				/>
				<div className="sticky bottom-0 z-50 mt-auto shrink-0 order-2 [padding-bottom:env(safe-area-inset-bottom)] [&>div]:w-full min-[1024px]:static min-[1024px]:mt-0 min-[1024px]:pb-0">
					<PaymentTimerBlock
						t={t}
						hidePay={emailFocused}
						lang={lang}
						seconds={config.timerSeconds}
						config={config}
					/>
				</div>
			</div>
			<PaperLanguageSheet
				t={t}
				open={langOpen}
				onClose={() => setLangOpen(false)}
				value={lang}
			onChange={setLang}
		/>
		<DeferredTuner page="payment" />
		</main>
		<SupportModal
			t={t}
			open={supportOpen}
			onClose={() => setSupportOpen(false)}
			telegram={config.helpUrl}
			orderId={transaction.orderId}
			txId={transaction.txId}
			txTime={transaction.txTime}
			status=""
		/>
		</>
	);
}

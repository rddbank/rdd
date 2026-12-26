/**
 * from Paper
 * https://app.paper.design/file/01KXM9AV218J03JJG6Q6DD5DMB/1-0/8P0-0
 * on Sep 22, 2026
 *
 * Buttons/inputs are shadcn, icons are lucide; paint follows Paper 1:1.
 */
import { ChevronDown, QrCode, SquareArrowOutUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../components/ui/button.jsx";
import { Input } from "../components/ui/input.jsx";
import PaperCopyButton from "./PaperCopyButton.jsx";
import PaperCurrencySheet from "./PaperCurrencySheet.jsx";
import PaperQrView from "./PaperQrView.jsx";
import { copyText, shareQrFile, shareText } from "../lib/clipboard.js";

// Long amounts (many integer digits or full-precision fractions) shrink
// the 40px headline instead of overflowing the 480px column.
function headlineSize(value) {
	const len = String(value ?? "").length;
	if (len <= 9) return "text-[40px]";
	if (len <= 13) return "text-[32px]";
	if (len <= 18) return "text-[26px]";
	return "text-[20px]";
}

function emailStatus(email) {
	const value = email.trim();
	if (!value) return { kind: "idle" };
	const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
	if (valid) return { kind: "valid", value };
	return { kind: "invalid" };
}

/**
 * The note under the amount. The string carries the placeholders, the
 * values are pulled out of it and painted white, the words keep the
 * muted colour of the block.
 */
function NoteText({ text, values }) {
	const parts = String(text).split(/(\{[a-zA-Z]+\})/g);
	return parts.map((part, index) => {
		const key = part.match(/^\{([a-zA-Z]+)\}$/)?.[1];
		if (!key) return part;
		return (
			<span key={index} className="text-white">
				{values[key] ?? ""}
			</span>
		);
	});
}

export default function PaperMainContainer({ t = (k) => k, onEmailFocusChange = () => {}, copyButtonRef = null, config = null, onSelectCurrency = null, currencyBusy = false }) {
	const [email, setEmail] = useState("");
	const [showQr, setShowQr] = useState(false);
	const [currencyOpen, setCurrencyOpen] = useState(false);
	const emailRef = useRef(null);
	const qrViewRef = useRef(null);
	// Keyboard-close detection: baseline is the tallest viewport seen.
	// Blur only after the open state was actually observed — never on a
	// resize that merely coincides with focus.
	const closedH = useRef(0);
	const sawKbOpen = useRef(false);
	const lastWinW = useRef(typeof window !== "undefined" ? window.innerWidth : 0);
	const KB_THRESHOLD = 120;
	const status = emailStatus(email);
	// The backend lists every currency the payer may switch to; with a
	// single option the currency stays plain text.
	const currencyOptions = Array.isArray(config?.paymentOptions)
		? config.paymentOptions
		: [];
	const canSwitchCurrency = currencyOptions.length > 1 && !!onSelectCurrency;
	const amountSize = headlineSize(config?.amount);

	// When the QR view opens, bring the QR itself to the viewport center.
	useEffect(() => {
		if (!showQr) return undefined;
		const id = window.setTimeout(() => {
			qrViewRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
		}, 60);
		return () => clearTimeout(id);
	}, [showQr]);

	const onShareQr = async () => {
		if (await shareQrFile(t("shareQrTitle"))) return;
		if (await shareText(config.address)) return;
		await copyText(config.address);
	};

	// Mobile keyboards (especially iOS) overlay the page instead of resizing
	// it, which would leave the focused input hidden behind the keyboard and
	// the sticky bottom bar. Scroll the input into the visible area on focus
	// and on every visual-viewport resize while it stays focused.
	// Touch devices only — desktop focus must not yank the scroll.
	const isCoarse = () =>
		typeof window !== "undefined" &&
		window.matchMedia?.("(pointer: coarse)").matches;

	const isFirefoxAndroid = () => {
		const ua = typeof navigator !== "undefined" ? (navigator.userAgent ?? "") : "";
		return /android/i.test(ua) && /firefox/i.test(ua) && !/fxios/i.test(ua);
	};

	// NOTE: intentionally no custom rAF scroll here. iOS ignores
	// programmatic window.scrollTo while the keyboard is up; only the
	// native scrollIntoView is coordinated with the keyboard by the OS.

	// HIG: positioning belongs to the OS. No programmatic scroll here at
	// all — not on focus, not on resize. Our delayed smooth scroll used to
	// yank the page after the OS had already placed the field correctly.
	// This listener only watches for the keyboard going away.
	useEffect(() => {
		const viewport = window.visualViewport;
		if (!viewport) return undefined;
		const watchKeyboard = () => {
			if (!isCoarse()) return;
			if (document.activeElement !== emailRef.current) {
				sawKbOpen.current = false;
				return;
			}
			closedH.current = Math.max(closedH.current, viewport.height);
			const kbOpen = closedH.current - viewport.height > KB_THRESHOLD;
			if (kbOpen) {
				sawKbOpen.current = true;
				// Single instant centering now that the keyboard geometry
				// is final. Nothing scrolls on focus itself, so there is
				// nothing in flight to fight with.
				emailRef.current?.scrollIntoView({ behavior: "auto", block: "center" });
				return;
			}
			// Keyboard dismissed (back gesture, swipe) after being open:
			// drop focus so the highlight goes away with it.
			if (sawKbOpen.current) {
				sawKbOpen.current = false;
				emailRef.current?.blur();
			}
		};
		// Rotation / split-screen changes the layout width: the height
		// baseline goes stale, so reset it. A keyboard resize never
		// changes the width, so this can't eat the detection above.
		const onWindowResize = () => {
			if (window.innerWidth !== lastWinW.current) {
				lastWinW.current = window.innerWidth;
				closedH.current = 0;
				sawKbOpen.current = false;
			}
		};
		viewport.addEventListener("resize", watchKeyboard);
		window.addEventListener("resize", onWindowResize);
		return () => {
			viewport.removeEventListener("resize", watchKeyboard);
			window.removeEventListener("resize", onWindowResize);
		};
	}, []);

	// HIG-style: the OS owns focus + keyboard + auto-scroll. We only reset
	// the keyboard baseline (still closed at focus time) for the dismiss
	// detector below. No programmatic scroll anywhere.
	// Firefox Android ignores pointerdown-preventDefault for touch, so the
	// keyboard still wins the race. A native non-passive touchstart (React
	// attaches touch handlers as passive, preventDefault would no-op there)
	// reliably blocks the pre-focus keyboard; the deferred focus below then
	// opens it over the already-scrolled layout.
	useEffect(() => {
		const el = emailRef.current;
		if (!el) return undefined;
		const onTouchStart = (e) => {
			if (!isCoarse() || !isFirefoxAndroid()) return;
			if (document.activeElement === el) return;
			e.preventDefault();
			closedH.current = window.visualViewport?.height ?? window.innerHeight;
			sawKbOpen.current = false;
			window.scrollTo(0, document.documentElement.scrollHeight);
			window.setTimeout(() => {
				el.focus({ preventScroll: true });
			}, 60);
		};
		el.addEventListener("touchstart", onTouchStart, { passive: false });
		return () => el.removeEventListener("touchstart", onTouchStart);
	}, []);

	const focusEmail = () => {
		onEmailFocusChange(true);
		if (!isCoarse()) return;
		closedH.current = window.visualViewport?.height ?? window.innerHeight;
		sawKbOpen.current = false;
	};

	// Firefox Android is two-phase slow: it waits out the keyboard and only
	// then scrolls to the field. Intercept the tap (Chrome keeps its fast
	// native path): jump to the page bottom first, then focus so the
	// keyboard opens over an already-positioned layout. FxiOS excluded —
	// WebKit ignores deferred programmatic focus (no keyboard at all).
	const preFocusEmail = (e) => {
		if (!isCoarse() || !isFirefoxAndroid()) return;
		const el = e.currentTarget;
		if (document.activeElement === el) return;
		e.preventDefault();
		closedH.current = window.visualViewport?.height ?? window.innerHeight;
		sawKbOpen.current = false;
		window.scrollTo(0, document.documentElement.scrollHeight);
		window.setTimeout(() => {
			el.focus({ preventScroll: true });
		}, 60);
	};

	const blurEmail = () => {
		sawKbOpen.current = false;
		onEmailFocusChange(false);
	};

	return (
    <div className="[font-synthesis:none] wrap-anywhere min-h-0 min-w-0 flex flex-col items-center overflow-clip gap-2 w-90 bg-black antialiased @5xl:min-h-0">
      <div className="min-w-0 flex flex-col items-center justify-center py-10 px-2 rounded-3xl gap-3 self-stretch @5xl:px-0 @5xl:py-[clamp(0.75rem,3vh,2.5rem)]">
        <div className="self-stretch min-w-0 flex items-center justify-center gap-2">
          <div className="relative shrink-0 size-7">
            <div className="left-0 top-0 rounded-[7px] overflow-clip absolute bg-[#1b2838] size-7" />
            <div className="absolute left-0 top-0 size-7 flex items-center justify-center">
              <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z" fill="#FFFFFF" />
              </svg>
            </div>
            <svg viewBox="0 0 14 14" width="14" height="14" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ left: '17.5px', top: '17.5px', width: '14px', height: '14px', overflow: 'visible', position: 'absolute' }}>
              <g transform="matrix(1 0 0 1 -0.137 -0.137)">
                <path d="M14.273 7.137C14.273 8.142 13.774 9.032 13.010 9.570C13.093 10.040 13.060 10.523 12.916 10.978C12.772 11.432 12.521 11.846 12.183 12.183C11.846 12.521 11.432 12.772 10.978 12.916C10.523 13.060 10.040 13.093 9.570 13.010C9.295 13.401 8.931 13.719 8.508 13.939C8.084 14.159 7.614 14.274 7.137 14.273C6.131 14.273 5.242 13.774 4.704 13.010C4.234 13.092 3.751 13.060 3.296 12.916C2.841 12.772 2.427 12.521 2.090 12.183C1.753 11.846 1.501 11.432 1.357 10.978C1.213 10.523 1.181 10.040 1.263 9.570C0.873 9.295 0.554 8.931 0.334 8.508C0.114 8.084 -0.000 7.614 0.000 7.137C0.000 6.131 0.500 5.242 1.263 4.704C1.181 4.234 1.213 3.751 1.357 3.296C1.501 2.841 1.753 2.427 2.090 2.090C2.427 1.753 2.841 1.501 3.296 1.357C3.751 1.213 4.234 1.181 4.704 1.263C4.978 0.873 5.342 0.554 5.766 0.334C6.189 0.114 6.660 -0.000 7.137 0.000C8.142 0.000 9.032 0.500 9.570 1.263C10.040 1.181 10.523 1.213 10.977 1.357C11.432 1.501 11.846 1.753 12.183 2.090C12.521 2.427 12.772 2.841 12.916 3.296C13.060 3.751 13.092 4.234 13.010 4.704C13.401 4.978 13.719 5.342 13.939 5.766C14.159 6.189 14.274 6.660 14.273 7.137Z" fillRule="nonzero" fill="#FB3747" />
                <path d="M14.273 7.137C14.273 8.142 13.774 9.032 13.010 9.570C13.093 10.040 13.060 10.523 12.916 10.978C12.772 11.432 12.521 11.846 12.183 12.183C11.846 12.521 11.432 12.772 10.978 12.916C10.523 13.060 10.040 13.093 9.570 13.010C9.295 13.401 8.931 13.719 8.508 13.939C8.084 14.159 7.614 14.274 7.137 14.273C6.131 14.273 5.242 13.774 4.704 13.010C4.234 13.092 3.751 13.060 3.296 12.916C2.841 12.772 2.427 12.521 2.090 12.183C1.753 11.846 1.501 11.432 1.357 10.978C1.213 10.523 1.181 10.040 1.263 9.570C0.873 9.295 0.554 8.931 0.334 8.508C0.114 8.084 -0.000 7.614 0.000 7.137C0.000 6.131 0.500 5.242 1.263 4.704C1.181 4.234 1.213 3.751 1.357 3.296C1.501 2.841 1.753 2.427 2.090 2.090C2.427 1.753 2.841 1.501 3.296 1.357C3.751 1.213 4.234 1.181 4.704 1.263C4.978 0.873 5.342 0.554 5.766 0.334C6.189 0.114 6.660 -0.000 7.137 0.000C8.142 0.000 9.032 0.500 9.570 1.263C10.040 1.181 10.523 1.213 10.977 1.357C11.432 1.501 11.846 1.753 12.183 2.090C12.521 2.427 12.772 2.841 12.916 3.296C13.060 3.751 13.092 4.234 13.010 4.704C13.401 4.978 13.719 5.342 13.939 5.766C14.159 6.189 14.274 6.660 14.273 7.137Z" vectorEffect="non-scaling-stroke" fill="none" stroke="#000000" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <path transform="matrix(1 0 0 1 4.621 5.216)" d="M0.000 2.379C0.000 2.379 1.784 4.163 1.784 4.163C1.784 4.163 4.758 0.000 4.758 0.000" vectorEffect="non-scaling-stroke" fill="none" stroke="#FFFFFF" strokeWidth="1.313" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div translate="no" className="tracking-[-0.01em] w-max font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80] text-base/5">
            {config.merchant.name}
          </div>
        </div>
        <div className="self-stretch min-w-0 flex flex-col items-start gap-3">
          <div className="self-stretch min-w-0 flex items-center justify-center gap-2">
            <div className="w-10 self-stretch min-h-0 relative shrink-0">
              <img
                src={`${import.meta.env.BASE_URL}usdt-coin.svg`}
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
                className="absolute inset-0 h-full w-full"
                draggable={false}
              />
              <svg viewBox="0 0 18.89 18.89" width="18.89" height="18.89" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ left: '23.8825px', top: '23.8889px', width: '18.89px', height: '18.89px', borderRadius: '24px', overflow: 'visible', position: 'absolute', outline: '1.5px solid #0D0D0D', outlineOffset: '-0.75px' }}>
                <path d="M9.444 18.889C14.660 18.889 18.889 14.660 18.889 9.444C18.889 4.228 14.660 0.000 9.444 0.000C4.228 0.000 0.000 4.228 0.000 9.444C0.000 14.660 4.228 18.889 9.444 18.889Z" fillRule="nonzero" fill="#0098EA" />
                <path transform="matrix(1 0 0 1 4.67 5.271)" d="M8.000 0.000C8.000 0.000 1.550 0.000 1.550 0.000C0.364 0.000 -0.387 1.279 0.209 2.313C0.209 2.313 4.190 9.213 4.190 9.213C4.450 9.663 5.101 9.663 5.360 9.213C5.360 9.213 9.342 2.313 9.342 2.313C9.937 1.281 9.186 0.000 8.001 0.000C8.001 0.000 8.000 0.000 8.000 0.000ZM4.187 7.144C4.187 7.144 3.320 5.466 3.320 5.466C3.320 5.466 1.228 1.725 1.228 1.725C1.090 1.485 1.260 1.179 1.549 1.179C1.549 1.179 4.186 1.179 4.186 1.179C4.186 1.179 4.186 7.145 4.186 7.145C4.186 7.145 4.187 7.144 4.187 7.144ZM8.321 1.724C8.321 1.724 6.230 5.467 6.230 5.467C6.230 5.467 5.363 7.144 5.363 7.144C5.363 7.144 5.363 1.178 5.363 1.178C5.363 1.178 7.999 1.178 7.999 1.178C8.288 1.178 8.459 1.485 8.321 1.724Z" fillRule="nonzero" fill="#FFFFFF" />
              </svg>
            </div>
            <div className={`${amountSize} leading-[100%] tracking-[-0.02em] w-max font-['Onest',system-ui,sans-serif] font-medium text-white`}>
              {config.amount}
            </div>
            {canSwitchCurrency ? (
              <button
                type="button"
                onClick={() => setCurrencyOpen(true)}
                disabled={currencyBusy}
                aria-label={t("currencyTitle")}
                className={`${amountSize} leading-[100%] tracking-[-0.02em] w-max font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80] cursor-pointer paper-press flex items-center gap-1.5 bg-transparent border-0 p-0 disabled:opacity-50`}
              >
                {config.currency}
                <ChevronDown size={24} color="#FFFFFF80" strokeWidth={2} aria-hidden="true" />
              </button>
            ) : (
              <div className={`${amountSize} leading-[100%] tracking-[-0.02em] w-max font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80]`}>
                {config.currency}
              </div>
            )}
          </div>
        </div>
        <div className="min-w-0 text-center tracking-[-0.01em] whitespace-pre-wrap self-stretch font-['Onest',system-ui,sans-serif] font-medium flex justify-center flex-wrap text-[#FFFFFF80] text-sm/5">
          <span>
            <NoteText
              text={t("amountNote")}
              values={{
                amount: config.amount,
                currency: config.currency,
                network: String(config.network ?? "").toUpperCase(),
              }}
            />
          </span>
          <br />
          {t("amountNoteWarn")}
        </div>
        {/* The amount is copied from the code on a phone. On a wide screen
            the code stands next to the address instead. */}
        <PaperCopyButton ref={copyButtonRef} text={config.amount} label={t("copyAmount")} copiedLabel={t("copied")} />
      </div>
      <div className="min-w-0 flex items-center justify-center px-2 gap-2 self-stretch @5xl:px-0">
        {/* On a phone the code takes the place of the address frame. On a
            wide screen the code is always on the page. */}
        <div ref={qrViewRef} className={`${showQr ? "flex" : "hidden"} min-w-0 w-full self-stretch justify-center @5xl:flex`}>
          <PaperQrView t={t} onBack={() => setShowQr(false)} config={config} />
        </div>
        <div className={`paper-swap grow basis-86 min-w-0 self-stretch min-h-0 flex flex-col items-center justify-center p-1 rounded-3xl bg-[#141414] ${showQr ? "hidden" : "flex"} @5xl:hidden`}>
          <div className="self-stretch min-w-0 flex flex-col items-center p-3 gap-3">
            <div className="min-w-0 text-center [font-variation-settings:'wght'_500] self-stretch font-['Onest',system-ui,sans-serif] font-medium flex justify-center flex-wrap text-white text-base/6">
              {config.address}
            </div>
            <div className="self-stretch min-w-0 flex items-center gap-2">
              <Button
                type="button"
                onClick={onShareQr}
                aria-label={t("shareQr")}
                className="paper-press flex items-center justify-center p-3 rounded-xl bg-[#242424] cursor-pointer hover:bg-[#242424] h-auto [&_svg]:size-6"
              >
                <span aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-6">
                  <SquareArrowOutUpRight size={18} color="#FFFFFF" strokeWidth={1.8} />
                </span>
                <span className="hidden @5xl:flex items-start px-1">
                  <span className="w-max font-['Onest',system-ui,sans-serif] font-medium text-white text-sm/6">
                    {t("share")}
                  </span>
                </span>
              </Button>
              <PaperCopyButton
                text={config.address}
                label={t("copyAddress")}
                copiedLabel={t("copied")}
                className="grow [flex-basis:256px]"
              />
              <Button
                type="button"
                aria-label={t("showQr")}
                onClick={() => setShowQr(true)}
                className="paper-press flex items-center justify-center p-3 rounded-xl bg-[#242424] cursor-pointer hover:bg-[#242424] h-auto [&_svg]:size-6"
              >
                <span aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-6">
                  <QrCode size={24} color="#FFFFFF" strokeWidth={2} />
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="min-w-0 flex flex-col items-start px-2 gap-2 self-stretch @5xl:px-0">
        <div className="self-stretch min-w-0 flex flex-col items-center p-4 rounded-3xl overflow-clip gap-4 bg-[#141414] @5xl:p-[clamp(0.75rem,2vh,1rem)]">
          <div className="flex flex-col items-start justify-center gap-2 self-stretch">
            <div className="self-stretch min-w-0 flex items-start gap-2">
              <label htmlFor="paper-email" className="grow basis-[0%] min-w-0 w-78 font-['Onest',system-ui,sans-serif] font-medium text-white text-sm/5 cursor-text">
                {t("emailLabel")} <span className="text-[#FFFFFF80]">{t("emailOptional")}</span>
              </label>
            </div>
            <div className={`min-w-0 flex flex-col items-center py-3.5 px-3 rounded-xl overflow-clip self-stretch @5xl:py-[clamp(0.5rem,1.6vh,0.875rem)] -outline-offset-1 ${
              status.kind === "invalid" ? "[outline:1px_solid_#FB3747]" : "[outline:1px_solid_#FFFFFF1A] focus-within:[outline:1px_solid_#FFFFFF59]"
            }`}>
              <Input
                ref={emailRef}
                id="paper-email"
                type="email"
                name="email"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onPointerDown={preFocusEmail}
                onFocus={focusEmail}
                onBlur={blurEmail}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                placeholder="example@rddbank.com"
                aria-label={`${t("emailLabel")} ${t("emailOptional")}`}
                inputMode="email"
                autoComplete="email"
                className="h-auto w-full min-w-0 rounded-none border-0 bg-transparent p-0 font-['Onest',system-ui,sans-serif] font-medium text-white text-base/5 placeholder:text-[#FFFFFF80]"
              />
            </div>
            <div className="self-stretch min-w-0 flex items-center justify-center gap-2">
              <div
                aria-live="polite"
                className={`grow basis-[0%] min-w-0 w-78 font-['Onest',system-ui,sans-serif] font-medium text-sm/5 ${
                  status.kind === "valid"
                    ? "text-[#55FF00]"
                    : status.kind === "invalid"
                      ? "text-[#FB3747]"
                      : "text-[#FFFFFF80]"
                }`}
              >
                {status.kind === "valid"
                  ? t("emailValid", { email: status.value })
                  : status.kind === "invalid"
                    ? t("emailInvalid")
                    : t("emailHint")}
              </div>
            </div>
          </div>
        </div>
      </div>
      {canSwitchCurrency ? (
        <PaperCurrencySheet
          t={t}
          open={currencyOpen}
          onClose={() => setCurrencyOpen(false)}
          options={currencyOptions}
          value={config.currency}
          amount={config.exactAmount ?? config.amount}
          busy={currencyBusy}
          onSelect={(option) => {
            setCurrencyOpen(false);
            onSelectCurrency(option);
          }}
        />
      ) : null}
    </div>
  );
}

/** The support line at the bottom of the page. */
export function PaperSupport({ t = (k) => k }) {
	return (
		<div className="min-w-0 flex flex-col items-center justify-center p-4 self-stretch @5xl:py-[clamp(0.25rem,1.2vh,1rem)] @5xl:pb-10">
			<div className="min-w-0 text-center self-stretch font-['Onest',system-ui,sans-serif] font-medium flex justify-center flex-wrap text-[#808080] text-sm/5">
				{t("supportLine")}
			</div>
			<div className="w-max font-['Onest',system-ui,sans-serif] font-medium text-white text-sm/5">
				{t("supportText")}
			</div>
		</div>
	);
}

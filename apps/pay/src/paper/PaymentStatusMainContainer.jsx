import { useMemo, useState } from "react";
import { Check, Clock3, X } from "lucide-react";
import { makeTxId, makeTxTime } from "./transaction.js";
import { copyText, shareText } from "../lib/clipboard.js";

// Payment result screen from the Paper draft, shared by the success,
// pending, expired and failed pages. Same stage contract as
// PaperMainContainer: verbatim w-90 blocks, the stage forces full width.
// `status` switches the accent color, the icon, the title and the actions:
// - success (#55FF00): check icon, receipt with tx id/time, home + receipt.
// - pending (#FAB01D): clock icon, no buttons yet.
// - expired (#FB3747): clock icon, no tx, back-to-payment + home.
// - failed (#FB3747): X icon, hint, no tx, back-to-payment + home.
//
// The incoming-waiting clock icon has been removed: the pending screen now
// shows only the countdown + pay button. The technical support block at the
// bottom is pinned to the viewport (sticky bottom-0) so it stays visible on
// every status page regardless of page height.
export default function PaymentStatusMainContainer({
	t,
	status = "success",
	config = null,
	className = "",
	revealDetails = true,
	checkRef = null,
	markRef = null,
	phase = "result",
	txId: givenTxId = "",
	txTime: givenTxTime = "",
}) {
	const isSuccess = status === "success";
	const failed = status === "failed";
	const accent = failed || status === "expired" ? "#FB3747" : status === "pending" ? "#FAB01D" : "#55FF00";
	const titleKey = failed ? "paymentFailed" : status === "expired" ? "expiredTitle" : status === "pending" ? "pendingTitle" : "successTitle";

	const fallback = useMemo(() => ({ txId: makeTxId(), txTime: makeTxTime() }), []);
	const txId = givenTxId || fallback.txId;
	const txTime = givenTxTime || fallback.txTime;
	const [receiptCopied, setReceiptCopied] = useState(false);
	// Three strictly ordered beats: the mark alone, then the words, then the
	// actions. Every block keeps its box from the first beat, so nothing jumps.
	const markOnly = phase === "mark";
	const detailClass = markOnly ? "opacity-0 pointer-events-none" : "wave-reveal";
	const actionClass =
		phase === "mark" || phase === "text"
			? "flex opacity-0 pointer-events-none"
			: revealDetails
				? "flex result-reveal"
				: "hidden";
	const showMark = status !== "pending";

	const receiptText = `${t("successTitle")}\n${config?.amount ?? ""} ${config?.currency ?? ""} — ${config?.merchant?.name ?? ""}\n${t("txId")}: ${txId}\n${t("txTime")}: ${txTime}\n${t("orderLabel")}: ${config?.orderId ?? ""}`;

	const onReceipt = async () => {
		if (await shareText(receiptText)) return;
		if (await copyText(receiptText)) {
			setReceiptCopied(true);
			window.setTimeout(() => setReceiptCopied(false), 2000);
		}
	};

	return (
		<div
			className={`[font-synthesis:none] wrap-anywhere flex w-full flex-col items-stretch self-stretch antialiased flex-1 ${className}`}
		>
			{/* The confirmation sits in the middle of the screen. The buttons
			     and the receipt details join it below, in the same flow, when
			     they come in. */}
			<div className="flex flex-1 flex-col justify-center">
			{/* Top status block: title, amount, merchant. The waiting-clock
			     icon is intentionally absent here. */} 
			<div className="w-full self-stretch flex flex-col items-center justify-center pt-10 pb-4 px-4 rounded-3xl gap-4">
				<div className="self-stretch min-w-0 flex flex-col items-center gap-4">
				{showMark ? (
					<div ref={markRef} className="flex size-14 shrink-0 items-center justify-center">
						<div
							className={`result-mark flex size-14 items-center justify-center rounded-full ${isSuccess ? "bg-[#55FF00]" : "bg-[#FB3747]"}`}
							aria-hidden="true"
						>
							{isSuccess ? (
								<Check size={28} color="#FFFFFF" strokeWidth={3.2} />
							) : failed ? (
								<X size={28} color="#FFFFFF" strokeWidth={3.2} />
							) : (
								<Clock3 size={28} color="#FFFFFF" strokeWidth={3.2} />
							)}
						</div>
					</div>
				) : null}
				<div className={`flex flex-col items-center gap-4 ${detailClass}`}>
				<div className="[width:288px] text-[20px] text-center leading-[100%] [letter-spacing:-0.6px] font-['Onest',system-ui,sans-serif] font-medium flex justify-center flex-wrap" style={{ color: accent }}>
					{t(titleKey)}
				</div>
				{failed ? (
					<div className="self-stretch min-w-0 text-center font-['Onest',system-ui,sans-serif] font-medium flex justify-center flex-wrap text-[#FFFFFF80] text-sm/5">
						{t("failedHint")}
					</div>
				) : null}
				<div className="self-stretch min-w-0 flex flex-col items-center gap-3">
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
						<div ref={checkRef} className="text-[40px] leading-[100%] tracking-[-0.02em] w-max font-['Onest',system-ui,sans-serif] font-medium text-white">
							{config?.amount}
						</div>
						<div className="text-[40px] leading-[100%] tracking-[-0.02em] w-max font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80]">
							{config?.currency}
						</div>
					</div>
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
							{config?.merchant?.name}
						</div>
					</div>
				</div>
				</div>
				</div>
			</div>
			{status === "pending" ? null : (
				<div className={`self-stretch min-w-0 flex-col items-stretch gap-2 px-4 ${actionClass}`}>
					{isSuccess ? (
						<a href={import.meta.env.BASE_URL} className="self-stretch min-w-0 flex items-center justify-center py-4 px-3 rounded-2xl overflow-clip gap-1 bg-[#FB3747] no-underline paper-press paper-press-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black">
							<div className="flex items-center justify-center px-2 gap-2">
								<div className="w-max font-['Onest',system-ui,sans-serif] font-semibold text-white text-base/6">
									{t("toHome")}
								</div>
							</div>
						</a>
					) : (
						<a href={import.meta.env.BASE_URL} className="self-stretch min-w-0 flex items-center justify-center py-4 px-3 rounded-2xl overflow-clip gap-1 bg-[#FB3747] no-underline paper-press paper-press-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black">
							<div className="flex items-center justify-center px-2 gap-2">
								<div className="w-max font-['Onest',system-ui,sans-serif] font-semibold text-white text-base/6">
									{t("backToPayment")}
								</div>
							</div>
						</a>
					)}
					{isSuccess ? (
						<button
							type="button"
							onClick={onReceipt}
							className="self-stretch min-w-0 flex items-center justify-center py-4 px-3 rounded-2xl overflow-clip bg-[#242424] cursor-pointer paper-press paper-press-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
						>
							<div className="flex items-center justify-center px-2 gap-2">
								<div className="w-max font-['Onest',system-ui,sans-serif] font-semibold text-white text-base/6">
									{receiptCopied ? t("copied") : t("getReceipt")}
								</div>
							</div>
						</button>
					) : (
						<a href={import.meta.env.BASE_URL} className="self-stretch min-w-0 flex items-center justify-center py-4 px-3 rounded-2xl overflow-clip bg-[#242424] no-underline paper-press paper-press-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black">
							<div className="flex items-center justify-center px-2 gap-2">
								<div className="w-max font-['Onest',system-ui,sans-serif] font-semibold text-white text-base/6">
									{t("toHome")}
								</div>
							</div>
						</a>
					)}
				</div>
				)}
			{!isSuccess ? null : (
				<div className={`w-full self-stretch flex-col items-stretch px-4 gap-2 mt-2 ${actionClass}`}>
					<div className="self-stretch min-w-0 flex flex-col items-stretch justify-center p-4 rounded-2xl overflow-clip gap-3 bg-[#141414]">
						<div className="self-stretch min-w-0 flex flex-col items-start gap-1">
							<div className="self-stretch min-w-0 font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80] text-sm/5">
								{t("txId")}
							</div>
							<div className="self-stretch min-w-0 font-['Onest',system-ui,sans-serif] font-medium text-white text-sm/5 break-all">
								{txId}
							</div>
						</div>
						<div className="self-stretch min-w-0 flex flex-col items-start gap-1">
							<div className="w-max font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80] text-sm/5">
								{t("txTime")}
							</div>
							<div className="w-max font-['Onest',system-ui,sans-serif] font-medium text-white text-sm/5">
								{txTime}
							</div>
						</div>
					</div>
				</div>
			)}
			</div>
		</div>
	);
}

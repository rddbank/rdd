/**
 * Presentational half of the payment timer block: the depleting pill and
 * the pay button. Both network implementations (TON via TonConnect,
 * Solana via the wallet adapter) feed it the same props, so the paint
 * stays identical across chains.
 */
import { Clock, Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button.jsx";
import WalletMark from "./WalletMark.jsx";

function formatCountdown(total) {
	const m = Math.floor(total / 60);
	const s = total % 60;
	return `${m}:${String(s).padStart(2, "0")}`;
}

// Depleting outline drawn exactly on the pill's own border box.
// Explicit path starting AND ending at top-center, running
// counter-clockwise: a growing dash offset therefore opens the gap at
// top-center and erases the ring clockwise.
function PillRing({ targetRef, progress, color = "#55FF00" }) {
	const [size, setSize] = useState({ w: 0, h: 0 });

	useEffect(() => {
		const el = targetRef.current;
		if (!el) return undefined;
		const measure = () => {
			const r = el.getBoundingClientRect();
			setSize({ w: Math.max(0, r.width), h: Math.max(0, r.height) });
		};
		measure();
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, [targetRef]);

	if (size.w <= 0 || size.h <= 0) return null;
	const sw = 1;
	const x0 = sw / 2;
	const y0 = sw / 2;
	const x1 = size.w - sw / 2;
	const y1 = size.h - sw / 2;
	const r = (size.h - sw) / 2;
	const cx = size.w / 2;
	const d = [
		`M ${cx} ${y0}`,
		`L ${x0 + r} ${y0}`,
		`A ${r} ${r} 0 0 0 ${x0} ${y0 + r}`,
		`L ${x0} ${y1 - r}`,
		`A ${r} ${r} 0 0 0 ${x0 + r} ${y1}`,
		`L ${x1 - r} ${y1}`,
		`A ${r} ${r} 0 0 0 ${x1} ${y1 - r}`,
		`L ${x1} ${y0 + r}`,
		`A ${r} ${r} 0 0 0 ${x1 - r} ${y0}`,
		"Z",
	].join(" ");
	return (
		<svg
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 h-full w-full"
			viewBox={`0 0 ${size.w} ${size.h}`}
		>
			<path
				className="paper-ring"
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={sw}
				pathLength={100}
				strokeDasharray="100 100"
				strokeDashoffset={Math.min(100, Math.max(0, progress * 100))}
				strokeLinecap="round"
			/>
		</svg>
	);
}

export default function PaymentTimerView({
	t = (k) => k,
	hidePay = false,
	config = null,
	secondsLeft,
	progress,
	tone,
	// Connected wallet for the button icon/label; null renders `icon`.
	wallet = null,
	icon = null,
	busy = false,
	onPayPress = () => {},
}) {
	const pillRef = useRef(null);

	return (
		<div className="[font-synthesis:none] wrap-anywhere flex flex-col items-start w-90 @5xl:w-full [box-shadow:#141414_0px_0px_0px_1px,0_-4px_6px_-1px_rgba(0,0,0,0.4)] bg-black antialiased rounded-t-3xl @5xl:rounded-3xl @5xl:bg-[#141414] @5xl:[box-shadow:none]">
			<div className="self-stretch min-w-0 flex flex-col items-start p-2 @5xl:p-[clamp(0.25rem,0.9vh,0.5rem)] @5xl:gap-[clamp(0.25rem,0.9vh,0.5rem)] gap-2">
				<div ref={pillRef} className="relative self-stretch min-w-0 flex items-center justify-center py-2 px-3 rounded-full gap-1" style={{ backgroundColor: `${tone}26` }}>
					<PillRing targetRef={pillRef} progress={progress} color={tone} />
					<div className="text-[14px] leading-[100%] [font-variation-settings:'wght'_600] w-max font-['Onest',system-ui,sans-serif] font-semibold tabular-nums" style={{ color: tone }}>
						{t("expiresIn")}
					</div>
					<div aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-5">
						<Clock size={20} color={tone} strokeWidth={2} />
					</div>
					<div className="text-[14px] leading-[100%] [font-variation-settings:'wght'_600] w-max font-['Onest',system-ui,sans-serif] font-semibold tabular-nums" style={{ color: tone }}>
						{formatCountdown(secondsLeft)}
					</div>
				</div>
				{/* The phone pays through one button. The phone hides it while the keyboard is up; a wide screen keeps it on the page. */}
				<Button
					type="button"
					onClick={onPayPress}
					disabled={busy}
					className="paper-press w-full self-stretch min-w-0 flex items-center justify-center py-4 @5xl:py-[clamp(0.5rem,1.8vh,1rem)] px-3 rounded-2xl overflow-clip bg-[#0098EA] cursor-pointer hover:bg-[#008FDB] hover:text-white h-auto text-base no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black [&_svg]:size-6"
				>
					<div className="flex items-center justify-center overflow-clip relative shrink-0 size-6">
						{wallet ? (
							<WalletMark name={wallet?.name} logo={wallet?.logo} className="size-6 text-[11px]" />
						) : (
							icon
						)}
					</div>
					<div className="flex items-center justify-center px-2 gap-2">
						<div className="w-max font-['Onest',system-ui,sans-serif] font-semibold text-white text-base/6">
							{wallet ? t("payAmount", { amount: config?.amount, currency: config?.currency }) : t("connectWallet")}
						</div>
					</div>
				</Button>
				<div className={`self-stretch min-w-0 flex items-center justify-center pt-2 pb-2 gap-1 px-4 @5xl:pb-2 @5xl:pt-0 @5xl:px-0 @5xl:gap-2 ${hidePay ? "max-[1023px]:hidden" : ""}`}>
					<div aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-5 @5xl:hidden">
						<Info size={20} color="rgb(255 255 255 / 50%)" strokeWidth={1.5} />
					</div>
					<div className="text-center w-max font-['Onest',system-ui,sans-serif] font-medium flex justify-center flex-wrap text-[#FFFFFF80] text-sm/5">
						{t("feeNote")}
					</div>
				</div>
			</div>
		</div>
	);
}

import { Check, ChevronLeft, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import BottomSheet from "../components/BottomSheet.jsx";
import { fetchUsdRates } from "../lib/rates.js";

/**
 * Payment-currency picker for the pay page, in two steps: first the
 * blockchain (network), then the currency on it. Same shell as the
 * language sheet: bottom sheet on a phone, popup under the amount on a
 * wide screen. Options come from GET /transaction/:id/info (`options`)
 * and are already filtered server-side to what the payer can pay.
 *
 * Each currency row previews the amount the payer would send: the
 * invoice's USD value divided by the currency's rate, floored to its
 * decimals — the same rounding the backend applies in
 * POST /transaction/:id/select, so the preview matches what the new
 * transaction will store.
 */
const SHEET_MEDIUM_HEIGHT = 380;

function useWideScreen() {
	const [wide, setWide] = useState(
		() =>
			typeof window !== "undefined" &&
			window.matchMedia("(min-width: 1024px)").matches,
	);
	useEffect(() => {
		const media = window.matchMedia("(min-width: 1024px)");
		const onChange = (event) => setWide(event.matches);
		media.addEventListener("change", onChange);
		return () => media.removeEventListener("change", onChange);
	}, []);
	return wide;
}

function SearchIcon() {
	return (
		<div aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-5">
			<Search size={20} color="rgb(255 255 255 / 50%)" strokeWidth={1.8} />
		</div>
	);
}

function Badge({ label }) {
	return (
		<span
			aria-hidden="true"
			className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#242424] font-['Onest',system-ui,sans-serif] font-semibold text-white text-[11px]/none tracking-tight"
		>
			{String(label ?? "").slice(0, 4)}
		</span>
	);
}

// usdValue is the invoice in USD; rate is the USD price of one unit of
// the target currency. The floor mirrors Decimal.round(..., :down) on
// the backend; the +1e-6 absorbs float noise just below an integer.
// The result is built as an exact decimal string via BigInt — a
// toFixed(decimals) call would leak binary float noise for 18-decimal
// tokens ("0.050000000000000003").
function payableAmount(usdValue, rate, decimals) {
	if (!rate || !Number.isFinite(usdValue)) return null;
	const d = decimals ?? 0;
	const scaled = (usdValue / rate) * 10 ** d;
	if (!Number.isFinite(scaled) || scaled < 0) return null;
	const units = BigInt(Math.floor(scaled + 1e-6));
	const base = 10n ** BigInt(d);
	const intPart = units / base;
	const fracPart = d > 0 ? (units % base).toString().padStart(d, "0").replace(/0+$/, "") : "";
	return fracPart ? `${intPart}.${fracPart}` : intPart.toString();
}

// Distinct networks present in the options, in first-seen order. The
// current currency's network leads so the common path is one tap.
function networkGroups(options) {
	const groups = new Map();
	for (const option of options) {
		const id = option.network_id ?? option.network_name ?? "?";
		if (!groups.has(id)) {
			groups.set(id, {
				id,
				name: option.network_name || String(id),
				options: [],
			});
		}
		groups.get(id).options.push(option);
	}
	const list = [...groups.values()];
	const current = options.find((o) => o.is_current);
	const currentId = current ? (current.network_id ?? current.network_name ?? "?") : null;
	return list.sort((a, b) => Number(b.id === currentId) - Number(a.id === currentId));
}

export default function PaperCurrencySheet({
	t = (k) => k,
	open,
	onClose = () => {},
	options = [],
	value = "",
	amount = "",
	onSelect = () => {},
	busy = false,
}) {
	const [query, setQuery] = useState("");
	const [rates, setRates] = useState(null);
	// null = still on the network step (only reachable with 2+ networks).
	const [networkId, setNetworkId] = useState(null);
	const inputRef = useRef(null);
	const listRef = useRef(null);
	const wide = useWideScreen();

	const groups = networkGroups(options);
	const multiNetwork = groups.length > 1;
	const onCurrencyStep = !multiNetwork || networkId !== null;
	const activeGroup = groups.find((g) => g.id === networkId) ?? null;
	const currencyOptions = onCurrencyStep
		? networkId === null
			? options
			: (activeGroup?.options ?? [])
		: [];

	const close = useCallback(() => {
		setQuery("");
		setNetworkId(null);
		onClose();
	}, [onClose]);

	// Rates are only needed while the picker is open; the sessionStorage
	// cache inside fetchUsdRates makes reopen instant.
	useEffect(() => {
		if (!open) return undefined;
		let alive = true;
		const symbols = [...new Set([...options.map((o) => o.symbol), value])];
		fetchUsdRates(symbols).then((result) => {
			if (alive) setRates(result);
		});
		return () => {
			alive = false;
		};
	}, [open, options, value]);

	// Fresh open always lands on the network step. Adjusting state during
	// render is the React-endorsed alternative to a reset effect.
	const [wasOpen, setWasOpen] = useState(open);
	if (open !== wasOpen) {
		setWasOpen(open);
		if (open) {
			setNetworkId(null);
			setQuery("");
		}
	}

	// Filtering changes the list height; without this the browser can keep the
	// old scrollTop and hide the first matches above the visible area.
	useEffect(() => {
		if (!open) return;
		const list = listRef.current;
		if (list) list.scrollTop = 0;
	}, [open, query, onCurrencyStep]);

	// The popup of the wide screen closes on Escape, like a dialog should.
	useEffect(() => {
		if (!open || !wide) return undefined;
		const onKey = (event) => {
			if (event.key === "Escape") close();
		};
		window.addEventListener("keydown", onKey);
		const id = window.setTimeout(() => inputRef.current?.focus(), 80);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.clearTimeout(id);
		};
	}, [open, wide, close]);

	const q = query.trim().toLowerCase();
	const matches = (fields) =>
		!q || fields.some((f) => String(f ?? "").toLowerCase().includes(q));

	const filteredNetworks = q
		? groups.filter(
				(group) =>
					matches([group.name]) ||
					group.options.some((o) => matches([o.symbol, o.name])),
			)
		: groups;

	const filteredCurrencies = q
		? currencyOptions.filter((o) => matches([o.symbol, o.name]))
		: currencyOptions;

	// The invoice's USD value anchors every previewed amount. The current
	// currency's own rate comes from the same map the backend will get.
	const usdValue =
		rates && Number.isFinite(Number(amount))
			? Number(amount) * (rates[value] ?? NaN)
			: NaN;

	const title = onCurrencyStep ? t("currencyTitle") : t("networkTitle");

	const body = (
		<>
			<div
				className={`self-stretch min-w-0 flex flex-col items-start pb-4 gap-3 px-4 shrink-0 ${
					wide ? "pt-4" : "pt-9"
				}`}
			>
				<div className="grow min-w-0 flex items-center gap-1">
					{multiNetwork && onCurrencyStep ? (
						<button
							type="button"
							onClick={() => {
								setNetworkId(null);
								setQuery("");
							}}
							aria-label={t("back")}
							className="-ml-2 flex size-9 shrink-0 items-center justify-center rounded-full text-[#FFFFFF80] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
						>
							<ChevronLeft size={22} strokeWidth={2} aria-hidden="true" />
						</button>
					) : null}
					<div className="grow min-w-0 text-[24px] leading-[100%] [font-variation-settings:'wght'_600] font-['Onest',system-ui,sans-serif] font-semibold text-white">
						{title}
					</div>
				</div>
			</div>
			<div className="grow self-stretch min-w-0 flex flex-col items-start pb-3 overflow-clip basis-0 min-h-0">
				<div className="self-stretch min-w-0 flex flex-col items-start pb-4 gap-2 px-4 shrink-0">
					<div className="self-stretch min-w-0 flex items-center py-3.5 px-3 rounded-xl overflow-clip gap-1 [outline:1px_solid_#FFFFFF1A] focus-within:[outline:1px_solid_#FFFFFF59] -outline-offset-1">
						<SearchIcon />
						<input
							ref={inputRef}
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder={onCurrencyStep ? t("searchCurrency") : t("searchPh")}
							aria-label={onCurrencyStep ? t("searchCurrency") : t("searchPh")}
							autoComplete="off"
							enterKeyHint="search"
							onKeyDown={(event) => {
								if (event.key === "Enter") {
									event.preventDefault();
									event.currentTarget.blur();
								}
							}}
							className="h-auto grow min-w-0 border-0 bg-transparent p-0 font-['Onest',system-ui,sans-serif] font-medium text-white text-base/5 outline-none placeholder:text-[#FFFFFF80] focus:outline-none"
						/>
						{query ? (
							<button
								type="button"
								onClick={() => {
									setQuery("");
									inputRef.current?.focus();
								}}
								aria-label={t("cancel")}
								className="relative -mr-1 flex size-7 shrink-0 items-center justify-center rounded-full text-[#FFFFFF80] transition-colors after:absolute after:-inset-2 after:content-[''] hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
							>
								<X size={18} color="currentColor" strokeWidth={1.8} />
							</button>
						) : null}
					</div>
				</div>
				<div
					className={`self-stretch min-w-0 flex items-center px-2 overflow-clip ${
						wide ? "max-h-[46vh]" : "grow basis-0 min-h-0"
					}`}
				>
					<div
						ref={listRef}
						role="radiogroup"
						aria-label={title}
						className="paper-scroll w-full self-stretch min-h-0 flex flex-col items-start gap-1 shrink-0 overflow-y-auto [overscroll-behavior:contain]"
					>
						{onCurrencyStep ? (
							filteredCurrencies.length === 0 ? (
								<div className="self-stretch px-3 py-6 text-center font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80] text-sm/5">
									{t("nothingFound")}
								</div>
							) : null
						) : filteredNetworks.length === 0 ? (
							<div className="self-stretch px-3 py-6 text-center font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80] text-sm/5">
								{t("nothingFound")}
							</div>
						) : null}

						{onCurrencyStep
							? filteredCurrencies.map((option) => {
									const selected = option.is_current === true;
								const preview = payableAmount(usdValue, rates?.[option.symbol], option.decimals);
								// A currency CoinGecko cannot price can never be
								// switched to — the backend would reject it with
								// missing_rates anyway.
								const unpriced = rates !== null && !rates[option.symbol];
								return (
									<button
										key={option.key ?? `${option.symbol}@${option.network_id}`}
										type="button"
										role="radio"
										aria-checked={selected}
										disabled={busy || (unpriced && !selected)}
										onClick={() => {
											if (selected) {
												close();
												return;
											}
											onSelect(option);
										}}
										className={`paper-press-tint self-stretch min-w-0 flex items-center justify-between py-2.5 px-3 shrink-0 cursor-pointer transition-colors active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] disabled:opacity-50 ${
											selected ? "rounded-xl bg-[#242424]" : "rounded-lg hover:bg-white/5"
										}`}
									>
										<div className="grow min-w-0 flex items-center gap-3">
											<Badge label={option.symbol} />
											<div className="grow min-w-0 flex flex-col items-start justify-center gap-1">
												<div className="w-full min-w-0 text-left tracking-[-0.01em] font-['Onest',system-ui,sans-serif] font-medium text-[#F5F5F5] text-base/5">
													{option.symbol}
												</div>
												{option.name ? (
													<div className="w-full min-w-0 text-left text-[14px] leading-[100%] font-['Onest',system-ui,sans-serif] font-normal text-[#8A8A8A] truncate">
														{option.name}
													</div>
												) : null}
											</div>
										</div>
										<div className="flex shrink-0 items-center gap-2">
											{preview !== null ? (
												<div className={`text-right font-['Onest',system-ui,sans-serif] font-medium text-white tabular-nums ${
													preview.length <= 10
														? "text-base/5"
														: preview.length <= 16
															? "text-sm/5"
															: "text-xs/5"
												}`}>
													{preview}
												</div>
											) : null}
											{selected ? (
												<span aria-hidden="true" className="flex shrink-0 items-center justify-center size-5">
													<Check size={20} color="#55FF00" strokeWidth={2} />
												</span>
											) : null}
										</div>
									</button>
								);
							})
							: filteredNetworks.map((group) => {
								const symbols = [...new Set(group.options.map((o) => o.symbol))];
								const isCurrent = group.options.some(
									(o) => o.symbol === value && o.is_current,
								);
								return (
									<button
										key={group.id}
										type="button"
										role="radio"
										aria-checked={isCurrent}
										disabled={busy}
										onClick={() => setNetworkId(group.id)}
										className={`paper-press-tint self-stretch min-w-0 flex items-center justify-between py-2.5 px-3 shrink-0 cursor-pointer transition-colors active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] disabled:opacity-50 rounded-lg hover:bg-white/5`}
									>
										<div className="grow min-w-0 flex items-center gap-3">
											<Badge label={group.name} />
											<div className="grow min-w-0 flex flex-col items-start justify-center gap-1">
												<div className="w-full min-w-0 text-left tracking-[-0.01em] font-['Onest',system-ui,sans-serif] font-medium text-[#F5F5F5] text-base/5">
													{group.name}
												</div>
												<div className="w-full min-w-0 text-left text-[14px] leading-[100%] font-['Onest',system-ui,sans-serif] font-normal text-[#8A8A8A] truncate">
													{symbols.join(" · ")}
												</div>
											</div>
										</div>
										{isCurrent ? (
											<span aria-hidden="true" className="flex shrink-0 items-center justify-center size-5">
												<Check size={20} color="#55FF00" strokeWidth={2} />
											</span>
										) : null}
									</button>
								);
							})}
					</div>
				</div>
			</div>
		</>
	);

	if (wide) {
		if (!open) return null;
		return (
			<>
				<button
					type="button"
					aria-label={t("cancel")}
					onClick={close}
					className="fixed inset-0 z-[200] cursor-default bg-black/40"
				/>
				<div className="pointer-events-none fixed left-1/2 top-[72px] z-[201] w-full max-w-[480px] -translate-x-1/2 px-3">
					<div
						role="dialog"
						aria-modal="true"
						aria-label={title}
						className="pointer-events-auto ml-auto w-[340px] max-h-[80vh] flex flex-col overflow-clip rounded-2xl border border-white/10 bg-[#141414] shadow-[0_24px_60px_rgba(0,0,0,0.65)] [font-synthesis:none] wrap-anywhere antialiased"
					>
						{body}
					</div>
				</div>
			</>
		);
	}

	return (
		<BottomSheet
			open={open}
			onClose={close}
			label={title}
			mediumHeight={SHEET_MEDIUM_HEIGHT}
			expandLabel={t("expandSheet")}
			collapseLabel={t("collapseSheet")}
			className="[font-synthesis:none] wrap-anywhere w-full flex flex-col items-center overflow-clip bg-[#141414] antialiased rounded-t-3xl"
		>
			{body}
		</BottomSheet>
	);
}

import { Check, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import BottomSheet from "../components/BottomSheet.jsx";

/**
 * Language picker.
 * from Paper
 * https://app.paper.design/file/01KXM9AV218J03JJG6Q6DD5DMB/1-0/8W6-0
 * on Sep 22, 2026
 *
 * Visuals follow the Paper export 1:1 (type renders in Onest via the global
 * font stack); rows are data-driven for search + selection.
 *
 * On a phone it is the bottom sheet of the export. On a wide screen it is a
 * popup under the globe it was opened from: a sheet rising from the bottom
 * of a desktop window reads as a phone habit.
 */
// Natural height of the design: header (76) + list block (412). The sheet
// opens at this custom medium detent; the grabber expands it to large.
const SHEET_MEDIUM_HEIGHT = 488;

const LANGUAGES = [
	{ code: "ru", name: "Русский", subtitle: "Russian" },
	{ code: "en", name: "English", subtitle: "English" },
	{ code: "es", name: "Español", subtitle: "Spanish" },
	{ code: "uk", name: "Українська", subtitle: "Ukrainian" },
	{ code: "fr", name: "Français", subtitle: "French" },
	{ code: "zh", name: "中文", subtitle: "Chinese" },
	{ code: "de", name: "Deutsch", subtitle: "German" },
	{ code: "it", name: "Italiano", subtitle: "Italian" },
	{ code: "pt", name: "Português", subtitle: "Portuguese" },
	{ code: "nl", name: "Nederlands", subtitle: "Dutch" },
];

function SearchIcon() {
	return (
		<div aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-5">
			<Search size={20} color="rgb(255 255 255 / 50%)" strokeWidth={1.8} />
		</div>
	);
}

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

export default function PaperLanguageSheet({
	t = (k) => k,
	open,
	onClose = () => {},
	value = "ru",
	onChange = () => {},
}) {
	const [query, setQuery] = useState("");
	const inputRef = useRef(null);
	const listRef = useRef(null);
	const wide = useWideScreen();

	const close = useCallback(() => {
		setQuery("");
		onClose();
	}, [onClose]);

	// Filtering changes the list height; without this the browser can keep the
	// old scrollTop and hide the first matches above the visible area.
	useEffect(() => {
		if (!open) return;
		const list = listRef.current;
		if (list) list.scrollTop = 0;
	}, [open, query]);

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
	const filtered = q
		? LANGUAGES.filter(
				(l) =>
					l.name.toLowerCase().includes(q) ||
					l.subtitle.toLowerCase().includes(q) ||
					l.code.includes(q),
			)
		: LANGUAGES;

	const body = (
		<>
			<div
				className={`self-stretch min-w-0 flex flex-col items-start pb-4 gap-3 px-4 shrink-0 ${
					wide ? "pt-4" : "pt-9"
				}`}
			>
				<div className="grow min-w-0 text-[24px] leading-[100%] [font-variation-settings:'wght'_600] font-['Onest',system-ui,sans-serif] font-semibold text-white">
					{t("sheetTitle")}
				</div>
			</div>
			<div
				className={`grow self-stretch min-w-0 flex flex-col items-start pb-3 overflow-clip ${
					wide ? "" : "basis-0 min-h-0"
				}`}
			>
				<div className="self-stretch min-w-0 flex flex-col items-start pb-4 gap-2 px-4 shrink-0">
					<div className="self-stretch min-w-0 flex items-center py-3.5 px-3 rounded-xl overflow-clip gap-1 [outline:1px_solid_#FFFFFF1A] focus-within:[outline:1px_solid_#FFFFFF59] -outline-offset-1">
						<SearchIcon />
						<input
							ref={inputRef}
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder={t("searchPh")}
							aria-label={t("searchPh")}
							autoComplete="off"
							enterKeyHint="search"
							onKeyDown={(event) => {
								// The Search key only needs to put the keyboard away:
								// results are already filtered live.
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
						aria-label={t("sheetTitle")}
						className="paper-scroll w-full self-stretch min-h-0 flex flex-col items-start gap-1 shrink-0 overflow-y-auto [overscroll-behavior:contain]"
					>
						{filtered.map((lang) => {
							const selected = lang.code === value;
							return (
								<button
									key={lang.code}
									type="button"
									role="radio"
									aria-checked={selected}
									onClick={() => {
										onChange(lang.code);
										close();
									}}
									className={`paper-press-tint self-stretch min-w-0 flex items-center justify-between py-2.5 px-3 shrink-0 cursor-pointer transition-colors active:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] ${
										selected ? "rounded-xl bg-[#242424]" : "rounded-lg hover:bg-white/5"
									}`}
								>
									<div className="grow min-w-0 flex items-center gap-2">
										<div className="grow min-w-0 flex flex-col items-start justify-center gap-1">
											<div className="w-full min-w-0 text-left tracking-[-0.01em] font-['Onest',system-ui,sans-serif] font-medium text-[#F5F5F5] text-base/5">
												{lang.name}
											</div>
											<div className="w-full min-w-0 text-left text-[14px] leading-[100%] font-['Onest',system-ui,sans-serif] font-normal text-[#8A8A8A]">
												{lang.subtitle}
											</div>
										</div>
									</div>
									{selected ? (
										<span aria-hidden="true" className="flex shrink-0 items-center justify-center size-5">
											<Check size={20} color="#55FF00" strokeWidth={2} />
										</span>
									) : null}
								</button>
							);
						})}
						{filtered.length === 0 && (
							<div className="self-stretch min-w-0 text-center font-['Onest',system-ui,sans-serif] text-sm/5 text-[#FFFFFF80] py-4">
								{t("nothingFound")}
							</div>
						)}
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
						aria-label={t("sheetTitle")}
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
			label={t("sheetTitle")}
			mediumHeight={SHEET_MEDIUM_HEIGHT}
			expandLabel={t("expandSheet")}
			collapseLabel={t("collapseSheet")}
			className="[font-synthesis:none] wrap-anywhere w-full flex flex-col items-center overflow-clip bg-[#141414] antialiased rounded-t-3xl"
		>
			{body}
		</BottomSheet>
	);
}

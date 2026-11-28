/**
 * QR view of the address frame.
 * from Paper
 * https://app.paper.design/file/01KXM9AV218J03JJG6Q6DD5DMB/1-0/8V2-0
 * on Sep 22, 2026
 *
 * Buttons are shadcn, icons are lucide; paint follows Paper 1:1.
 * The QR encodes a full ton://transfer URI (address + amount + memo),
 * like Binance/Cryptomus lock the amount in the code — the wallet prefills
 * everything, the user only confirms. Values come from the payment config
 * (test JSON today, API later).
 */

// Lucide's `Share` is the iOS arrow-up tray; the export arrow out of the
// square (Hugeicons Share01) is this one, so it keeps the original shape.
import { SquareArrowOutUpRight } from "lucide-react";
import { useMemo } from "react";
import { encode } from "uqr";
import { Button } from "../components/ui/button.jsx";
import PaperCopyButton from "./PaperCopyButton.jsx";
import { copyText, shareText } from "../lib/clipboard.js";
import { buildTransferUri } from "./payment.js";

// Dot-matrix QR: uqr's renderSVG only emits square modules, so the matrix
// from encode() is painted as white circles on black instead. The three
// finder patterns are drawn as concentric rings (white ring, black gap,
// white core) and the data modules inside them are skipped. Same payload
// (the transfer URI), just a different paint.
function renderDotSvg(data) {
	const px = 10;
	const dot = px * 0.5;
	const qr = encode(data, { border: 1 });
	const n = qr.size;
	const size = n * px;
	// Finder squares are 7 modules wide, offset by the 1-module border.
	const inFinder = (x, y) =>
		(x >= 1 && x <= 7 && y >= 1 && y <= 7) ||
		(x >= n - 8 && x <= n - 2 && y >= 1 && y <= 7) ||
		(x >= 1 && x <= 7 && y >= n - 8 && y <= n - 2);
	const modules = [];
	for (let y = 0; y < n; y += 1) {
		for (let x = 0; x < n; x += 1) {
			if (!qr.data[y][x] || inFinder(x, y)) continue;
			modules.push(`<circle cx="${x * px + px / 2}" cy="${y * px + px / 2}" r="${dot}"/>`);
		}
	}
	// Finder centres sit in the middle of each 7-module square.
	const centres = [
		[4.5, 4.5],
		[n - 4.5, 4.5],
		[4.5, n - 4.5],
	];
	const markers = centres
		.map(([mx, my]) => {
			const cx = mx * px;
			const cy = my * px;
			return (
				`<circle cx="${cx}" cy="${cy}" r="${px * 3.5}"/>` +
				`<circle cx="${cx}" cy="${cy}" r="${px * 2.5}" fill="black"/>` +
				`<circle cx="${cx}" cy="${cy}" r="${px * 1.5}" fill="white"/>`
			);
		})
		.join("");
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="black"/><g fill="white">${modules.join("")}${markers}</g></svg>`;
}

export default function PaperQrView({ t = (k) => k, onBack = () => {}, config = null }) {
	const address = config?.address ?? "";
	// The code locks the amount and memo into a ton://transfer deep link —
	// a wallet scanning it prefills the whole payment, like the
	// TonConnect request does on the pay button.
	const qrSvg = useMemo(() => {
		if (!address) return "";
		return renderDotSvg(buildTransferUri(config));
	}, [address, config]);
	const onShare = async () => {
		if (await shareText(address)) return;
		await copyText(address);
	};

	return (
    <div className="paper-swap [font-synthesis:none] wrap-anywhere w-full flex flex-col items-center justify-center p-1 rounded-3xl bg-[#141414] antialiased @5xl:flex-row @5xl:items-stretch @5xl:justify-start @5xl:gap-2">
      <button
        type="button"
        className="paper-press relative self-stretch min-w-0 flex items-center justify-center rounded-[20px] overflow-clip gap-2 bg-black border-0 p-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black @5xl:shrink-0 @5xl:aspect-square @5xl:max-w-[220px]"
        onClick={onBack}
        aria-label={t("backToAddress")}
      >
        <div className="grow basis-76 min-w-0 overflow-clip flex items-center justify-center @5xl:basis-auto @5xl:w-full @5xl:h-full">
          {qrSvg ? (
            <div
              className="block w-full h-auto aspect-square @5xl:w-full @5xl:h-full [&_svg]:block [&_svg]:h-full [&_svg]:w-full"
              role="img"
              aria-label={t("shareQrTitle")}
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          ) : null}
        </div>
        </button>
      <div className="self-stretch min-w-0 flex flex-col items-center p-3 gap-3 @5xl:flex-1 @5xl:justify-center @5xl:p-2 @5xl:gap-2">
        <div className="w-70 text-center [font-variation-settings:'wght'_500] font-['Onest',system-ui,sans-serif] font-medium flex justify-center flex-wrap text-white text-base/6 @5xl:w-full @5xl:text-left @5xl:text-[clamp(13px,1.6vh,16px)] @5xl:leading-[clamp(18px,2.2vh,24px)]">
          {address}
        </div>
        <div className="self-stretch min-w-0 flex flex-col items-start justify-center gap-2">
          <PaperCopyButton text={address} label={t("copyAddress")} copiedLabel={t("copied")} />
          <Button
            type="button"
            onClick={onShare}
            className="paper-press self-stretch min-w-20 flex items-center justify-center p-3 @5xl:p-[clamp(0.5rem,1.4vh,0.75rem)] rounded-xl overflow-clip gap-1 bg-[#242424] cursor-pointer hover:bg-[#242424] h-auto [&_svg]:size-6"
          >
            <span aria-hidden="true" className="flex items-center justify-center overflow-clip shrink-0 size-6">
              <SquareArrowOutUpRight size={18} color="#FFFFFF" strokeWidth={1.8} />
            </span>
            <span className="flex items-start px-1">
              <span className="w-max font-['Onest',system-ui,sans-serif] font-medium text-white text-sm/6">
                {t("share")}
              </span>
            </span>
          </Button>
        </div>
      </div>
    </div>
	);
}

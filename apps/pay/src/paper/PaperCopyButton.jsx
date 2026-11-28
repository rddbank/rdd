import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../components/ui/button.jsx";
import { copyText } from "../lib/clipboard.js";

// Paper "copy" row painfully preserved: shadcn Button carries the exact
// Paper classes; only the icon set changes to lucide.
export default function PaperCopyButton({ text, label, copiedLabel, className = "", ref = null }) {
	const [copied, setCopied] = useState(false);
	const timer = useRef(null);

	useEffect(() => () => clearTimeout(timer.current), []);

	const onClick = async () => {
		const ok = await copyText(text);
		if (!ok) return;
		setCopied(true);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setCopied(false), 2000);
	};

	return (
		<Button
			ref={ref}
			type="button"
			onClick={onClick}
			className={`paper-press self-stretch min-w-20 flex items-center justify-center p-3 @5xl:p-[clamp(0.5rem,1.4vh,0.75rem)] rounded-xl overflow-clip gap-1 bg-[#242424] cursor-pointer hover:bg-[#2D2D2D] h-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black [&_svg]:size-6 ${className}`}
		>
			<span aria-hidden="true" className="relative shrink-0 size-6">
				<span data-visible={!copied} className="paper-copy-state absolute inset-0 flex items-center justify-center">
					<Copy size={24} color="#FFFFFF" strokeWidth={2} />
				</span>
				<span data-visible={copied} className="paper-copy-state absolute inset-0 flex items-center justify-center">
					<Check size={24} color="#FFFFFF" strokeWidth={2} />
				</span>
			</span>
			<span aria-live="polite" className="flex items-start px-1">
				<span key={copied ? "copied" : "copy"} className="paper-copy-label w-max font-['Onest',system-ui,sans-serif] font-medium text-white text-sm/6">
					{copied ? (copiedLabel ?? "Скопировано") : label}
				</span>
			</span>
		</Button>
	);
}


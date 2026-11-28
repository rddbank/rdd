import { useState } from "react";

// Wallet logo shared by the picker rows and the pay button icon slot:
// official marks, circular crop, letter fallback if an asset fails.
export default function WalletMark({
	name,
	logo,
	className = "h-10 w-10",
}) {
	const [failed, setFailed] = useState(false);
	return (
		<span
			className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/10 font-['Onest',system-ui,sans-serif] font-semibold text-white ${className}`}
		>
			{!failed && logo ? (
				<img
					src={logo}
					alt=""
					aria-hidden="true"
					className="h-full w-full object-cover"
					width={40}
					height={40}
					decoding="async"
					draggable={false}
					onError={() => setFailed(true)}
				/>
			) : (
				<span aria-hidden="true" className="text-[0.9em] leading-none">{name.slice(0, 1)}</span>
			)}
		</span>
	);
}

import { Mail, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * The support sheet of the payment flow.
 *
 * The header's support button opens it; the message carries the payment it
 * belongs to — the transaction id, the time and the reason when the payment
 * failed — so the client does not have to look anything up.
 */
export default function SupportModal({
	t = (k) => k,
	open = false,
	onClose = () => {},
	telegram = "https://t.me/rdd_manager",
	email = "support@rddbank.com",
	orderId = "",
	status = "",
	txId = "",
	txTime = "",
}) {
	const [message, setMessage] = useState("");
	const field = useRef(null);

	useEffect(() => {
		if (!open) return undefined;
		const id = window.setTimeout(() => {
			setMessage("");
			field.current?.focus();
		}, 120);
		const onKey = (event) => {
			if (event.key === "Escape") onClose();
		};
		window.addEventListener("keydown", onKey);
		return () => {
			window.clearTimeout(id);
			window.removeEventListener("keydown", onKey);
		};
	}, [open, onClose]);

	if (!open) return null;

	const reason =
		status === "failed"
			? t("supportReasonFailed")
			: status === "expired"
				? t("supportReasonExpired")
				: status === "pending"
					? t("supportReasonPending")
					: status === "success"
						? t("supportReasonSuccess")
						: "";

	const details = [
		orderId ? { label: t("orderLabel"), value: orderId } : null,
		txId ? { label: t("txId"), value: txId } : null,
		txTime ? { label: t("txTime"), value: txTime } : null,
		reason ? { label: t("supportReason"), value: reason } : null,
	].filter(Boolean);

	const detailLines = details.map((item) => `${item.label}: ${item.value}`);
	const body = [message.trim(), "", ...detailLines].join("\n").trim();

	const telegramHref = `${telegram}?text=${encodeURIComponent(body)}`;
	const mailHref = `mailto:${email}?subject=${encodeURIComponent(
		`${t("supportSubject")} ${orderId}`.trim(),
	)}&body=${encodeURIComponent(body)}`;

	return (
		<div className="fixed inset-0 z-[300] flex items-end justify-center sm:items-center">
			<button
				type="button"
				aria-label={t("close")}
				onClick={onClose}
				className="absolute inset-0 bg-black/70 backdrop-blur-sm"
			/>
			<div
				role="dialog"
				aria-modal="true"
				aria-label={t("supportTitle")}
				className="relative z-10 w-full max-w-[480px] rounded-t-3xl min-[1024px]:rounded-3xl bg-[#141414] p-5 flex flex-col gap-4 shadow-[0_-8px_40px_rgba(0,0,0,0.5)]"
			>
				<div className="flex items-start justify-between gap-3">
					<div>
						<div className="font-['Onest',system-ui,sans-serif] font-semibold text-white text-lg">
							{t("supportTitle")}
						</div>
						<div className="font-['Onest',system-ui,sans-serif] font-medium text-[#FFFFFF80] text-sm/5">
							{t("supportIntro")}
						</div>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label={t("close")}
						className="paper-press paper-press-tint shrink-0 flex items-center justify-center p-1.5 rounded-xl cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
					>
						<X size={20} color="#FFFFFF" strokeWidth={1.8} />
					</button>
				</div>

				<div className="flex flex-col gap-1.5 rounded-xl px-3 py-2.5 bg-[#1C1C1C]">
					{details.map((item) => (
						<div
							key={item.label}
							className="break-all font-['Onest',system-ui,sans-serif] font-medium text-sm/5"
						>
							<span className="text-[#FFFFFF80]">{item.label}: </span>
							<span className="text-white">{item.value}</span>
						</div>
					))}
				</div>

				<textarea
					ref={field}
					value={message}
					onChange={(event) => setMessage(event.target.value)}
					rows={3}
					placeholder={t("supportPlaceholder")}
					aria-label={t("supportPlaceholder")}
					className="w-full resize-none rounded-xl bg-[#1C1C1C] p-3 font-['Onest',system-ui,sans-serif] font-medium text-white text-base/5 placeholder:text-[#FFFFFF59] outline-none focus-visible:[outline:1px_solid_#FFFFFF59]"
				/>

				<div className="flex flex-col gap-2">
					<a
						href={telegramHref}
						target="_blank"
						rel="noopener noreferrer"
						onClick={onClose}
						className="self-stretch min-w-0 flex items-center justify-center py-4 px-3 rounded-2xl overflow-clip gap-2 bg-[#0098EA] no-underline paper-press paper-press-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
					>
						<Send size={22} color="#FFFFFF" strokeWidth={1.8} />
						<span className="w-max font-['Onest',system-ui,sans-serif] font-semibold text-white text-base/6">
							{t("supportTelegram")}
						</span>
					</a>
					<a
						href={mailHref}
						onClick={onClose}
						className="self-stretch min-w-0 flex items-center justify-center py-4 px-3 rounded-2xl overflow-clip gap-2 bg-[#242424] no-underline paper-press paper-press-dim focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
					>
						<Mail size={22} color="#FFFFFF" strokeWidth={1.8} />
						<span className="w-max font-['Onest',system-ui,sans-serif] font-semibold text-white text-base/6">
							{t("supportEmail")}
						</span>
					</a>
				</div>
			</div>
		</div>
	);
}

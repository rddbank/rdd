import { useMemo, useState } from "react";

// The transaction the result screens show and the support sheet quotes:
// one id and one time per visit. When the page was opened with ?id=<tx_id>
// the config carries the backend transaction (`config.tx`) and the real
// id/time/status win over the generated placeholders.
const TX_SUFFIX = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const TX_TIME_FORMAT = {
	month: "2-digit",
	day: "2-digit",
	year: "numeric",
	hour: "numeric",
	minute: "2-digit",
	hour12: true,
};

export function makeTxId() {
	let suffix = "";
	for (let i = 0; i < 40; i += 1) {
		suffix += TX_SUFFIX[Math.floor(Math.random() * TX_SUFFIX.length)];
	}
	return `#${Date.now()}_${suffix}`;
}

// `unix` is the backend event_timestamp (seconds); without it the time is
// "right now", matching the old placeholder behaviour.
export function makeTxTime(unix) {
	const date = unix ? new Date(Number(unix) * 1000) : new Date();
	return date
		.toLocaleString("ru-RU", TX_TIME_FORMAT)
		.replace(",", "");
}

export function useTransaction(orderId = "", tx = null) {
	const [fallback] = useState(() => ({ txId: makeTxId(), txTime: makeTxTime() }));
	return useMemo(() => {
		if (!tx) {
			return { orderId, txId: fallback.txId, txTime: fallback.txTime, status: "", tx: null };
		}
		return {
			orderId,
			txId: tx.id ? `#${tx.id}` : fallback.txId,
			txTime: tx.event_timestamp ? makeTxTime(tx.event_timestamp) : fallback.txTime,
			status: tx.status ?? "",
			tx,
		};
	}, [orderId, tx, fallback]);
}

import "./buffer-polyfill.js";
import { Buffer } from "buffer";
import { beginCell } from "@ton/core";
import { paymentAmountNano, paymentMemo } from "./payment.js";

// Loaded on demand at pay press — @ton/core is too heavy for the first
// paint, and the cell builder is only needed when a wallet signs.

// Text-comment payload for a plain TON transfer: a one-cell BoC with the
// 32-bit zero opcode and the memo as the cell tail. Longer memos use the
// large-text opcode (explicit byte length) — a plain tail only fits ~123
// bytes after the opcode.
const INLINE_TEXT_MAX = 123;

function commentPayload(text) {
	const bytes = new TextEncoder().encode(text);
	const cell =
		bytes.length <= INLINE_TEXT_MAX
			? beginCell().storeUint(0, 32).storeStringTail(text).endCell()
			: beginCell()
					.storeUint(0x68000000, 32)
					.storeUint(bytes.length, 32)
					.storeBuffer(Buffer.from(bytes))
					.endCell();
	return cell.toBoc().toString("base64");
}

// Raw-messages request — works on every wallet, no structured-items
// feature negotiation needed. `network: "-239"` pins mainnet.
export function buildPaymentRequest(config) {
	return {
		validUntil: Math.floor(Date.now() / 1000) + 600,
		network: "-239",
		messages: [
			{
				address: config.address,
				amount: paymentAmountNano(config),
				payload: commentPayload(paymentMemo(config)),
			},
		],
	};
}

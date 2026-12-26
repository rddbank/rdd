import "./buffer-polyfill.js";
import { Buffer } from "buffer";
import { Address, beginCell } from "@ton/core";
import { decimalToUnits, paymentAmountNano, paymentMemo, swapConfig } from "./payment.js";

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

// PayRouter `RouteSwap` body (op 0x524F5554): the contract wraps the TON
// into pTON and swaps through STON.fi, paying `merchant` in the output
// token. `askWallet` is the router's jetton wallet of that token —
// null/absent means TON output (the contract substitutes its pTON
// wallet). `minOut` is slippage protection in output-token units and
// `deadline` the swap expiry as unixtime seconds. `address?` serializes
// as addr_none, which `storeAddress(null)` writes.
function routeSwapPayload(config, swap) {
	const deadline =
		Number(swap.deadline) ||
		Math.floor(Date.now() / 1000) + (Number(config?.timerSeconds) || 600);
	const minOut = String(swap.minOut ?? "0").replace(/[^0-9]/g, "") || "0";
	return beginCell()
		.storeUint(0x524f5554, 32)
		.storeAddress(Address.parse(swap.merchant || config.address))
		.storeAddress(swap.askWallet ? Address.parse(swap.askWallet) : null)
		.storeCoins(BigInt(minOut))
		.storeUint(BigInt(Math.floor(deadline)), 64)
		.endCell()
		.toBoc()
		.toString("base64");
}

// Swap mode: the whole payment goes to the router contract with the
// RouteSwap body; `swap.amount` is a decimal TON string and defaults to
// the invoice amount.
function buildSwapRequest(config, swap) {
	const amount =
		swap.amount != null && swap.amount !== ""
			? decimalToUnits(swap.amount, 9)
			: paymentAmountNano(config);
	return {
		validUntil: Math.floor(Date.now() / 1000) + 600,
		network: "-239",
		messages: [
			{
				address: swap.address,
				amount,
				payload: routeSwapPayload(config, swap),
			},
		],
	};
}

// Raw-messages request — works on every wallet, no structured-items
// feature negotiation needed. `network: "-239"` pins mainnet.
export function buildPaymentRequest(config) {
	const swap = swapConfig(config);
	if (swap) return buildSwapRequest(config, swap);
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

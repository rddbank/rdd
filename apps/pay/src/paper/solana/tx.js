import "../buffer-polyfill.js";
import { Buffer } from "buffer";
import {
	PublicKey,
	SystemProgram,
	Transaction,
	TransactionInstruction,
} from "@solana/web3.js";
import {
	TOKEN_PROGRAM_ID,
	TOKEN_2022_PROGRAM_ID,
	getAccount,
	getAssociatedTokenAddress,
	getMint,
	createAssociatedTokenAccountIdempotentInstruction,
	createTransferCheckedInstruction,
} from "@solana/spl-token";
import { decimalToUnits, paymentMemo } from "../payment.js";

// Loaded on demand at pay press, same lazy-chunk pattern as
// payment-tx.js: web3.js + spl-token are far too heavy for first paint.
//
// Two payment shapes:
//   - native SOL  — no `mint` in the config, plain SystemProgram transfer
//   - SPL token   — `mint` set (USDC/USDT or any memecoin); the tokens go
//                   to the recipient's Associated Token Account. Token-2022
//                   mints are detected from the mint account's owner, so
//                   newer tokens work without extra config.

const SOL_DECIMALS = 9;
// SPL Memo program — arbitrary UTF-8 text anchored to the tx, the same
// role the TON text-comment payload plays.
const MEMO_PROGRAM_ID = new PublicKey(
	"MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
);

function memoInstruction(payer, text) {
	if (!text) return null;
	return new TransactionInstruction({
		keys: [{ pubkey: payer, isSigner: true, isWritable: true }],
		programId: MEMO_PROGRAM_ID,
		data: Buffer.from(text, "utf8"),
	});
}

function paymentAmount(config) {
	return config?.exactAmount ?? config?.amount ?? "0";
}

async function buildSolTransfer(connection, owner, config) {
	const lamports = BigInt(decimalToUnits(paymentAmount(config), SOL_DECIMALS));
	const tx = new Transaction().add(
		SystemProgram.transfer({
			fromPubkey: owner,
			toPubkey: new PublicKey(config.address),
			lamports: Number(lamports),
		}),
	);
	const memo = memoInstruction(owner, paymentMemo(config));
	if (memo) tx.add(memo);
	return tx;
}

async function buildSplTransfer(connection, owner, config) {
	const mintKey = new PublicKey(config.mint);
	const mintInfo = await connection.getAccountInfo(mintKey);
	const programId = mintInfo?.owner;
	const isToken = programId?.equals(TOKEN_PROGRAM_ID);
	const isToken2022 = programId?.equals(TOKEN_2022_PROGRAM_ID);
	if (!isToken && !isToken2022) {
		throw new Error("config mint is not an SPL token account");
	}
	// Decimals come from the link (?decimals=) or the mint itself —
	// memecoins each pick their own.
	const decimals =
		config.decimals != null && config.decimals !== ""
			? Number(config.decimals)
			: (await getMint(connection, mintKey, "confirmed", programId)).decimals;
	const units = BigInt(decimalToUnits(paymentAmount(config), decimals));

	const destOwner = new PublicKey(config.address);
	const [srcAta, dstAta] = await Promise.all([
		getAssociatedTokenAddress(mintKey, owner, false, programId),
		getAssociatedTokenAddress(mintKey, destOwner, false, programId),
	]);
	// Fail early when the payer holds no token account — otherwise the
	// wallet would sign a transaction that can only revert.
	await getAccount(connection, srcAta, "confirmed", programId).catch(() => {
		throw new Error("sender token account not found");
	});

	const tx = new Transaction().add(
		// Idempotent: a no-op when the destination ATA already exists, so
		// repeat payments to the same address don't fail.
		createAssociatedTokenAccountIdempotentInstruction(
			destOwner,
			dstAta,
			destOwner,
			mintKey,
			programId,
		),
		createTransferCheckedInstruction(
			srcAta,
			mintKey,
			dstAta,
			owner,
			units,
			decimals,
			[],
			programId,
		),
	);
	const memo = memoInstruction(owner, paymentMemo(config));
	if (memo) tx.add(memo);
	return tx;
}

// Builds the unsigned payment transaction with feePayer and
// recentBlockhash filled in, so the wallet only has to sign and send.
export async function buildSolanaPaymentTx({ connection, owner, config }) {
	const tx = config?.mint
		? await buildSplTransfer(connection, owner, config)
		: await buildSolTransfer(connection, owner, config);
	tx.feePayer = owner;
	tx.recentBlockhash = (await connection.getLatestBlockhash("confirmed"))
		.blockhash;
	return tx;
}

/**
 * Solana half of the payment timer block. Lives in the lazy Solana chunk
 * (imported by PaymentTimerBlock only when the link says
 * ?network=solana…), so its wallet-adapter hooks never run on TON pages.
 * The paint is the shared PaymentTimerView — identical to TON.
 */
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Wallet } from "lucide-react";
import { useState } from "react";
import PaymentTimerView from "../../components/PaymentTimerView.jsx";
import { useCountdown } from "../../lib/useCountdown.js";
import { txQuery } from "../payment.js";

export default function SolanaTimerBlock({
	t = (k) => k,
	hidePay = false,
	lang = "ru",
	seconds = 11 * 60,
	config = null,
}) {
	const { connection } = useConnection();
	const { wallet, publicKey, connected, sendTransaction } = useWallet();
	const { setVisible } = useWalletModal();
	const [payBusy, setPayBusy] = useState(false);

	const secondsLeft = useCountdown(seconds, () => {
		const paymentId = config?.orderId ?? "";
		window.location.href = `${import.meta.env.BASE_URL}expired.html?lang=${lang}&paymentId=${encodeURIComponent(paymentId)}${txQuery(config)}`;
	});

	const progress = 1 - secondsLeft / seconds;
	const tone =
		secondsLeft < 120 ? "#FB3747" : secondsLeft < 600 ? "#FAB01D" : "#55FF00";

	const goToPending = () => {
		const deadline = Date.now() + secondsLeft * 1000;
		const paymentId = config?.orderId ?? "";
		window.location.href = `${import.meta.env.BASE_URL}pending.html?lang=${lang}&deadline=${deadline}&paymentId=${encodeURIComponent(paymentId)}${txQuery(config)}`;
	};

	// Disconnected press opens the wallet-adapter modal; a connected
	// wallet signs the built transaction (SOL transfer or SPL/memecoin
	// transfer to the recipient's ATA). Declines stay on the page.
	const onPayPress = async () => {
		if (payBusy) return;
		if (!connected || !publicKey || !wallet) {
			setVisible(true);
			return;
		}
		setPayBusy(true);
		try {
			const { buildSolanaPaymentTx } = await import("./tx.js");
			const tx = await buildSolanaPaymentTx({
				connection,
				owner: publicKey,
				config,
			});
			await sendTransaction(tx, connection);
			goToPending();
		} catch {
			// The wallet declined the request or it failed — stay put.
		} finally {
			setPayBusy(false);
		}
	};

	return (
		<PaymentTimerView
			t={t}
			hidePay={hidePay}
			config={config}
			secondsLeft={secondsLeft}
			progress={progress}
			tone={tone}
			wallet={
				wallet
					? { name: wallet.adapter.name, logo: wallet.adapter.icon }
					: null
			}
			icon={
				<span className="flex items-center justify-center overflow-clip shrink-0 size-6">
					<Wallet size={20} color="#FFFFFF" strokeWidth={1.8} />
				</span>
			}
			busy={payBusy}
			onPayPress={onPayPress}
		/>
	);
}

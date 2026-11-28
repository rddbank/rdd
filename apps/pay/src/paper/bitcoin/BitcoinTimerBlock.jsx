/**
 * Bitcoin half of the payment timer block. Lives in the lazy Bitcoin
 * chunk (imported by PaymentTimerBlock only when the link says
 * ?network=bitcoin…), so sats-connect never loads on other pages.
 * The paint is the shared PaymentTimerView — identical to the rest.
 *
 * sats-connect speaks the Bitcoin Connect protocol: the first press
 * opens the wallet selector + address prompt (getAddresses), a later
 * press sends the transfer. `?bitcoinNetwork=testnet|signet|regtest`
 * pins a non-mainnet wallet before sending.
 */
import Wallet, {
	AddressPurpose,
	BitcoinNetworkType,
} from "sats-connect";
import { Bitcoin } from "lucide-react";
import { useState } from "react";
import PaymentTimerView from "../../components/PaymentTimerView.jsx";
import { useCountdown } from "../../lib/useCountdown.js";
import { paymentAmountSats, paymentMemo, txQuery } from "../payment.js";

const NETWORKS = {
	mainnet: BitcoinNetworkType.Mainnet,
	testnet: BitcoinNetworkType.Testnet,
	testnet4: BitcoinNetworkType.Testnet4,
	signet: BitcoinNetworkType.Signet,
	regtest: BitcoinNetworkType.Regtest,
};

function desiredNetwork(config) {
	const key = String(config?.bitcoinNetwork ?? "mainnet").toLowerCase();
	return NETWORKS[key] ?? BitcoinNetworkType.Mainnet;
}

// Switch the connected wallet onto the link's network when it sits on
// another one — a mainnet payment must not land on a testnet wallet.
async function ensureNetwork(config) {
	const wanted = desiredNetwork(config);
	const net = await Wallet.request("wallet_getNetwork", undefined);
	if (net.status !== "success") return;
	if (net.result?.bitcoin?.name !== wanted) {
		await Wallet.request("wallet_changeNetwork", { name: wanted });
	}
}

export default function BitcoinTimerBlock({
	t = (k) => k,
	hidePay = false,
	lang = "ru",
	seconds = 11 * 60,
	config = null,
}) {
	const [connectedAddress, setConnectedAddress] = useState(null);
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

	// First press (no wallet yet) runs getAddresses — that opens the
	// sats-connect wallet picker and returns the payment address.
	// Subsequent presses send the sats transfer straight away.
	// Rejections stay on the page.
	const onPayPress = async () => {
		if (payBusy) return;
		setPayBusy(true);
		try {
			if (!connectedAddress) {
				const addrRes = await Wallet.request("getAddresses", {
					purposes: [AddressPurpose.Payment],
					message: paymentMemo(config) || "Payment",
				});
				if (addrRes.status !== "success") return;
				const payment = addrRes.result?.addresses?.find(
					(a) => a.purpose === AddressPurpose.Payment,
				);
				if (!payment?.address) return;
				setConnectedAddress(payment.address);
				await ensureNetwork(config);
			}
			const sats = Number(paymentAmountSats(config));
			const res = await Wallet.request("sendTransfer", {
				recipients: [{ address: config.address, amount: sats }],
			});
			if (res.status === "success") goToPending();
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
			wallet={connectedAddress ? { name: "Bitcoin" } : null}
			icon={
				<span className="flex items-center justify-center overflow-clip shrink-0 size-6">
					<Bitcoin size={20} color="#FFFFFF" strokeWidth={1.8} />
				</span>
			}
			busy={payBusy}
			onPayPress={onPayPress}
		/>
	);
}

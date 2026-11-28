/**
 * EVM half of the payment timer block. Lives in the lazy Ethereum chunk
 * (imported by PaymentTimerBlock only when the link says
 * ?network=ethereum…), so wagmi/RainbowKit never load on TON pages.
 * The paint is the shared PaymentTimerView — identical to TON/Solana.
 *
 * Two payment shapes, mirroring Solana's native-vs-SPL split:
 *   - native coin  — no `mint` in the config, plain value transfer
 *   - ERC-20 token — `mint` set (USDT/USDC or any token contract);
 *                    `decimals` pins the unit scale, default 18
 */
import { useConnectModal } from "@rainbow-me/rainbowkit";
import {
	useAccount,
	useChainId,
	useSendTransaction,
	useSwitchChain,
	useWriteContract,
} from "wagmi";
import { stringToHex } from "viem";
import { Wallet } from "lucide-react";
import { useState } from "react";
import PaymentTimerView from "../../components/PaymentTimerView.jsx";
import { useCountdown } from "../../lib/useCountdown.js";
import {
	decimalToUnits,
	paymentMemo,
	paymentAmountWei,
	txQuery,
} from "../payment.js";

const ERC20_TRANSFER_ABI = [
	{
		name: "transfer",
		type: "function",
		stateMutability: "nonpayable",
		inputs: [
			{ name: "to", type: "address" },
			{ name: "value", type: "uint256" },
		],
		outputs: [{ name: "", type: "bool" }],
	},
];

export default function EthereumTimerBlock({
	t = (k) => k,
	hidePay = false,
	lang = "ru",
	seconds = 11 * 60,
	config = null,
}) {
	const { isConnected, address, connector } = useAccount();
	const chainId = useChainId();
	const { openConnectModal } = useConnectModal();
	const { sendTransactionAsync } = useSendTransaction();
	const { writeContractAsync } = useWriteContract();
	const { switchChainAsync } = useSwitchChain();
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

	// Disconnected press opens the RainbowKit modal; a connected wallet
	// signs the payment right away. The wallet is pinned to the link's
	// chain (?evmChainId=) — a wrong-network wallet gets switched first.
	// Declines stay on the page.
	const onPayPress = async () => {
		if (payBusy) return;
		if (!isConnected || !address) {
			openConnectModal?.();
			return;
		}
		setPayBusy(true);
		try {
			const targetChainId = Number(config?.evmChainId) || chainId;
			if (chainId !== targetChainId) {
				await switchChainAsync({ chainId: targetChainId });
			}
			const memo = paymentMemo(config);
			if (config?.mint) {
				const decimals =
					config.decimals != null && config.decimals !== ""
						? Number(config.decimals)
						: 18;
				const units = BigInt(
					decimalToUnits(config?.exactAmount ?? config?.amount ?? "0", decimals),
				);
				await writeContractAsync({
					address: config.mint,
					abi: ERC20_TRANSFER_ABI,
					functionName: "transfer",
					args: [config.address, units],
				});
			} else {
				await sendTransactionAsync({
					to: config.address,
					value: BigInt(paymentAmountWei(config)),
					// The memo rides as calldata — the EVM analogue of the
					// TON text-comment / Solana Memo instruction.
					data: memo ? stringToHex(memo) : undefined,
				});
			}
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
				isConnected
					? {
							name: connector?.name ?? "Ethereum",
							logo: connector?.icon,
						}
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

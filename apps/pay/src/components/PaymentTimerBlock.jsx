/**
 * from Paper
 * https://app.paper.design/file/01KXM9AV218J03JJG6Q6DD5DMB/1-0/8T9-0
 * on Sep 22, 2026
 *
 * The paint lives in PaymentTimerView; this file owns the TON side —
 * TonConnect session and the sendTransaction request. A Solana link
 * (?network=solana…) swaps in the wallet-adapter implementation, which
 * loads as its own lazy chunk so the TON page never pays for it.
 */
import { Suspense, lazy, useEffect, useState } from "react";
import PaymentTimerView from "./PaymentTimerView.jsx";
import { useCountdown } from "../lib/useCountdown.js";
import {
	isSolanaNetwork,
	isEthereumNetwork,
	isBitcoinNetwork,
	txQuery,
} from "../paper/payment.js";
import { getTonConnectUIAsync, prefetchTonConnectUI, applyTonConnectLang } from "../paper/tonconnect.js";

const DEFAULT_SECONDS = 11 * 60;

const SolanaProviders = lazy(() => import("../paper/solana/SolanaProviders.jsx"));
const SolanaTimerBlock = lazy(() => import("../paper/solana/SolanaTimerBlock.jsx"));
const EthereumProviders = lazy(() => import("../paper/ethereum/EthereumProviders.jsx"));
const EthereumTimerBlock = lazy(() => import("../paper/ethereum/EthereumTimerBlock.jsx"));
const BitcoinTimerBlock = lazy(() => import("../paper/bitcoin/BitcoinTimerBlock.jsx"));

export default function PaymentTimerBlock({ t = (k) => k, hidePay = false, lang = "ru", seconds = DEFAULT_SECONDS, config = null }) {
	// Solana links get the wallet-adapter stack: providers own the RPC
	// connection and the modal, the timer block owns the pay press.
	if (isSolanaNetwork(config)) {
		return (
			<Suspense fallback={null}>
				<SolanaProviders endpoint={config?.solanaRpc ?? config?.rpcUrl ?? "https://api.mainnet-beta.solana.com"}>
					<SolanaTimerBlock t={t} hidePay={hidePay} lang={lang} seconds={seconds} config={config} />
				</SolanaProviders>
			</Suspense>
		);
	}
	// EVM links get the RainbowKit/wagmi stack; ?evmChainId= picks the
	// chain, ?evmRpc= the endpoint, ?wcProjectId= the WalletConnect id.
	if (isEthereumNetwork(config)) {
		return (
			<Suspense fallback={null}>
				<EthereumProviders
					chainId={config?.evmChainId ?? 1}
					rpcUrl={config?.evmRpc ?? config?.rpcUrl ?? null}
					projectId={config?.wcProjectId ?? null}
				>
					<EthereumTimerBlock t={t} hidePay={hidePay} lang={lang} seconds={seconds} config={config} />
				</EthereumProviders>
			</Suspense>
		);
	}
	// Bitcoin links go straight to sats-connect — its own wallet picker
	// replaces the provider wrappers the other chains need.
	if (isBitcoinNetwork(config)) {
		return (
			<Suspense fallback={null}>
				<BitcoinTimerBlock t={t} hidePay={hidePay} lang={lang} seconds={seconds} config={config} />
			</Suspense>
		);
	}
	return <TonTimerBlock t={t} hidePay={hidePay} lang={lang} seconds={seconds} config={config} />;
}

function TonTimerBlock({ t, hidePay, lang, seconds, config }) {
  // Real TonConnect session: null while disconnected. Restored
  // automatically on reload via the SDK's connectionRestored.
  const [wallet, setWallet] = useState(null);
  const [payBusy, setPayBusy] = useState(false);

  const secondsLeft = useCountdown(seconds, () => {
    // Time's up: the invoice is finalized, route to the expired screen
    // (it offers a fresh payment). Runs once when the countdown hits zero.
    const paymentId = config?.orderId ?? "";
    window.location.href = `${import.meta.env.BASE_URL}expired.html?lang=${lang}&paymentId=${encodeURIComponent(paymentId)}${txQuery(config)}`;
  });

  const progress = 1 - secondsLeft / seconds;
  const tone =
    secondsLeft < 120 ? "#FB3747" : secondsLeft < 600 ? "#FAB01D" : "#55FF00";

  useEffect(() => {
    let alive = true;
    let off = null;
    prefetchTonConnectUI();
    getTonConnectUIAsync().then((ui) => {
      if (!alive) return;
      applyTonConnectLang(ui, lang);
      setWallet(ui.wallet);
      off = ui.onStatusChange((w) => {
        if (alive) setWallet(w);
      });
    }).catch(() => {});
    return () => {
      alive = false;
      off?.();
    };
  }, [lang]);

  // Disconnected press opens the official TonConnect modal; a connected
  // wallet signs the payment right away. Success routes to the pending
  // screen with the language and the payment-window deadline as query
  // params; a rejected or failed request stays on this page.
  const goToPending = () => {
    const deadline = Date.now() + secondsLeft * 1000;
    const paymentId = config?.orderId ?? "";
    window.location.href = `${import.meta.env.BASE_URL}pending.html?lang=${lang}&deadline=${deadline}&paymentId=${encodeURIComponent(paymentId)}${txQuery(config)}`;
  };

  const onPayPress = async () => {
    if (payBusy) return;
    const ui = await getTonConnectUIAsync().catch(() => null);
    if (!ui) {
      goToPending();
      return;
    }
    if (!ui.wallet) {
      ui.openModal().catch(() => {});
      return;
    }
    setPayBusy(true);
    try {
      const { buildPaymentRequest } = await import("../paper/payment-tx.js");
      await ui.sendTransaction(buildPaymentRequest(config));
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
      wallet={wallet ? { name: wallet.name, logo: wallet.imageUrl } : null}
      icon={
        <svg viewBox="0 0 56 56" width="24" height="24" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%', left: '0%', top: '0%', overflow: 'visible', position: 'absolute' }}>
          <path d="M37.6,15.6H18.4c-3.5,0-5.7,3.8-4,6.9l11.8,20.5c0.8,1.3,2.7,1.3,3.5,0l11.8-20.5C43.3,19.4,41.1,15.6,37.6,15.6L37.6,15.6z M26.3,36.8l-2.6-5l-6.2-11.1c-0.4-0.7,0.1-1.6,1-1.6h7.8L26.3,36.8L26.3,36.8z M38.5,20.7l-6.2,11.1l-2.6,5V19.1h7.8C38.4,19.1,38.9,20,38.5,20.7z" fillRule="nonzero" fill="#FFFFFF" />
        </svg>
      }
      busy={payBusy}
      onPayPress={onPayPress}
    />
  );
}

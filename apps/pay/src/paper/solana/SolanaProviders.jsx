import { useMemo } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import { SafePalWalletAdapter } from "@solana/wallet-adapter-safepal";
import { TrustWalletAdapter } from "@solana/wallet-adapter-trust";
import { CoinbaseWalletAdapter } from "@solana/wallet-adapter-coinbase";

// Wallet stack for Solana links. Mounted lazily by PaymentTimerBlock —
// this whole module (and the ~1MB of adapter deps) only reaches the
// browser when the payment link asks for Solana. `autoConnect` restores
// the last session, mirroring TonConnect's connectionRestored.
export default function SolanaProviders({ endpoint, children }) {
	const wallets = useMemo(
		() => [
			new PhantomWalletAdapter(),
			new SolflareWalletAdapter(),
			new SafePalWalletAdapter(),
			new TrustWalletAdapter(),
			new CoinbaseWalletAdapter(),
		],
		[],
	);
	return (
		<ConnectionProvider endpoint={endpoint}>
			<WalletProvider wallets={wallets} autoConnect>
				<WalletModalProvider>{children}</WalletModalProvider>
			</WalletProvider>
		</ConnectionProvider>
	);
}

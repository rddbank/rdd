import { useMemo } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, http } from "wagmi";
import {
	arbitrum,
	arbitrumSepolia,
	avalanche,
	avalancheFuji,
	base,
	baseSepolia,
	blast,
	bsc,
	bscTestnet,
	linea,
	mainnet,
	optimism,
	optimismSepolia,
	polygon,
	polygonAmoy,
	scroll,
	sepolia,
	unichain,
	worldchain,
	zksync,
} from "wagmi/chains";
import { defineChain } from "viem";
import {
	RainbowKitProvider,
	darkTheme,
	getDefaultConfig,
} from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";

// Wallet stack for EVM links ("ethereum", "eth", "evm"). Mounted lazily
// by PaymentTimerBlock — wagmi + RainbowKit + WalletConnect only reach
// the browser when the payment link asks for an EVM chain. `?evmChainId=`
// picks the chain (default mainnet); `?evmRpc=` overrides the endpoint.
const KNOWN_CHAINS = [
	mainnet,
	sepolia,
	polygon,
	polygonAmoy,
	bsc,
	bscTestnet,
	arbitrum,
	arbitrumSepolia,
	optimism,
	optimismSepolia,
	base,
	baseSepolia,
	avalanche,
	avalancheFuji,
	linea,
	blast,
	scroll,
	unichain,
	worldchain,
	zksync,
];

function resolveChain(chainId, rpcUrl) {
	const known = KNOWN_CHAINS.find((c) => c.id === chainId);
	if (known) return known;
	if (!rpcUrl) return mainnet;
	return defineChain({
		id: chainId,
		name: `Chain ${chainId}`,
		nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
		rpcUrls: { default: { http: [rpcUrl] } },
	});
}

export default function EthereumProviders({
	chainId = 1,
	rpcUrl = null,
	projectId = null,
	children,
}) {
	const { wagmiConfig, chain } = useMemo(() => {
		const resolved = resolveChain(Number(chainId) || 1, rpcUrl);
		// RainbowKit hard-requires a WalletConnect project id. Links can
		// carry ?wcProjectId=, VITE_WALLETCONNECT_PROJECT_ID fills in for
		// builds, and the placeholder keeps injected-only wallets usable
		// while WalletConnect stays configured.
		const wcProjectId =
			projectId ||
			import.meta.env?.VITE_WALLETCONNECT_PROJECT_ID ||
			"YOUR_PROJECT_ID";
		const config = getDefaultConfig({
			appName: "Red Diamond",
			projectId: wcProjectId,
			chains: [resolved],
			transports: {
				[resolved.id]: http(rpcUrl ?? resolved.rpcUrls.default.http[0]),
			},
		});
		return { wagmiConfig: config, chain: resolved };
	}, [chainId, rpcUrl, projectId]);

	const queryClient = useMemo(() => new QueryClient(), []);

	return (
		<QueryClientProvider client={queryClient}>
			<WagmiProvider config={wagmiConfig}>
				<RainbowKitProvider
					theme={darkTheme({ accentColor: "#0098EA" })}
					initialChain={chain.id}
				>
					{children}
				</RainbowKitProvider>
			</WagmiProvider>
		</QueryClientProvider>
	);
}

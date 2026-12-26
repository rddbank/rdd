import { getAuthSession, markWalletAuthed } from "./ton-proof";

// Dev-only wallet identity: when NEXT_PUBLIC_DEV_WALLET_ADDRESS is set in a
// development build, the dashboard treats that address as the connected
// wallet — no TonConnect round-trip needed. The backend must run with
// TON_PROOF_ENABLED=false so the x-wallet-address header is trusted.
export const DEV_WALLET_ADDRESS =
  process.env.NEXT_PUBLIC_DEV_WALLET_ADDRESS || "";

export const DEV_WALLET_ENABLED =
  process.env.NODE_ENV === "development" && Boolean(DEV_WALLET_ADDRESS);

// Seed the auth session once per page load so api-auth injects the wallet
// header into every /api request.
if (typeof window !== "undefined" && DEV_WALLET_ENABLED && !getAuthSession()) {
  markWalletAuthed(DEV_WALLET_ADDRESS);
}

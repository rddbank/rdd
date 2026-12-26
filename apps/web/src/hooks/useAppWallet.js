"use client";

import { useTonAddress } from "@tonconnect/ui-react";
import { DEV_WALLET_ADDRESS, DEV_WALLET_ENABLED } from "@/src/lib/dev-wallet";
import { MOCK_WALLET, MOCKS_ENABLED } from "@/src/lib/mock/config";
import { getManualWallet } from "@/src/lib/wallet-setup";

// TonConnect address, the wallet chosen during setup, the configured dev
// wallet, or the demo wallet in mock mode.
export function useAppWallet() {
  const address = useTonAddress();
  const manualAddress = getManualWallet()?.address;

  if (address) return address;
  if (manualAddress) return manualAddress;
  if (DEV_WALLET_ENABLED) return DEV_WALLET_ADDRESS;
  return MOCKS_ENABLED ? MOCK_WALLET : "";
}

"use client";

import { useTonAddress } from "@tonconnect/ui-react";
import { MOCK_WALLET, MOCKS_ENABLED } from "@/src/lib/mock/config";

// TonConnect address, or the demo wallet in mock mode so the dashboard
// renders without a connected wallet.
export function useAppWallet() {
  const address = useTonAddress();

  if (address) return address;
  return MOCKS_ENABLED ? MOCK_WALLET : "";
}

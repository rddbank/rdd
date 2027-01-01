"use client";

import { useCallback, useEffect, useState } from "react";
import { useTestnet } from "@/src/lib/environment";

const API = process.env.NEXT_PUBLIC_API_URL || "";

// Registered recipient wallets from the backend (GET/POST /api/wallets).
export function useWallets() {
  const testnet = useTestnet();
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/wallets?testnet=${testnet}`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || `HTTP ${res.status}`);
        setWallets([]);
        return;
      }

      setError(null);
      setWallets(Array.isArray(data.wallets) ? data.wallets : []);
    } catch (e) {
      console.error(e);
      setError(String(e));
      setWallets([]);
    } finally {
      setLoading(false);
    }
  }, [testnet]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createWallet = useCallback(
    async (address, networkId) => {
      const res = await fetch(`${API}/api/wallets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          ...(networkId ? { network_id: networkId } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const firstError = data?.errors
          ? Object.values(data.errors).flat()[0]
          : null;
        return {
          ok: false,
          error: firstError || data?.error || `HTTP ${res.status}`,
        };
      }

      await refresh();
      return { ok: true, wallet: data.wallet };
    },
    [refresh],
  );

  return { wallets, loading, error, refresh, createWallet };
}

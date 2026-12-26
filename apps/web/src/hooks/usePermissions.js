"use client";

import { useTonWallet } from "@tonconnect/ui-react";
import { useCallback, useEffect, useState } from "react";
import { DEV_WALLET_ADDRESS, DEV_WALLET_ENABLED } from "@/src/lib/dev-wallet";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";
import { FULL_MASK, hasPermission } from "@/src/lib/permissions";
import { getManualWallet } from "@/src/lib/wallet-setup";

const API = process.env.NEXT_PUBLIC_API_URL || "";

const EMPTY = { permissions: 0, admin: false, definitions: [], loading: true };

let cachedAddress = null;
let cached = null;
let inflightAddress = null;
let inflight = null;

async function fetchPermissions(address) {
  if (MOCKS_ENABLED) {
    return { permissions: FULL_MASK, admin: true, definitions: [] };
  }

  const res = await fetch(`${API}/api/admin/me`, {
    headers: address ? { "x-wallet-address": address } : {},
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { permissions: 0, admin: false, definitions: [] };
  }
  return {
    permissions: data.permissions || 0,
    admin: Boolean(data.admin),
    definitions: Array.isArray(data.definitions) ? data.definitions : [],
  };
}

export function usePermissions() {
  const wallet = useTonWallet();
  const address =
    wallet?.account?.address ||
    getManualWallet()?.address ||
    (DEV_WALLET_ENABLED ? DEV_WALLET_ADDRESS : null);
  const [state, setState] = useState(
    cached && cachedAddress === address ? cached : { ...EMPTY },
  );

  const refresh = useCallback(async () => {
    try {
      if (inflightAddress !== address) {
        inflightAddress = address;
        inflight = fetchPermissions(address).finally(() => {
          inflight = null;
          inflightAddress = null;
        });
      }
      const data = await inflight;
      cachedAddress = address;
      cached = { ...data, loading: false };
      setState(cached);
    } catch {
      const fallback = {
        permissions: 0,
        admin: false,
        definitions: [],
        loading: false,
      };
      cachedAddress = address;
      cached = fallback;
      setState(fallback);
    }
  }, [address]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const can = useCallback(
    (resource, action) => hasPermission(state.permissions, resource, action),
    [state.permissions],
  );

  const canAnyAdmin =
    state.admin ||
    can("settings", "read") ||
    can("settings", "update") ||
    can("users", "read") ||
    can("users", "create") ||
    can("users", "update") ||
    can("users", "delete");

  return { ...state, can, canAnyAdmin, refresh };
}

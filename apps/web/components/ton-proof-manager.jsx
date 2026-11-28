"use client";

import { useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  clearWalletAuth,
  fetchTonProofPayload,
  getAuthedAddress,
  getTonProofItem,
  isProofFresh,
  markWalletAuthed,
  verifyTonProof,
} from "@/src/lib/ton-proof";

const TonProofContext = createContext(null);

export function useTonProof() {
  return useContext(TonProofContext);
}

const PAYLOAD_REFRESH_MS = 9 * 60 * 1000;
const PROOF_WAIT_TIMEOUT_MS = 5 * 60 * 1000;

function getErrorMessage(err) {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return "Unknown error";
}

export function TonProofProvider({ children }) {
  const [tonConnectUI] = useTonConnectUI();
  const wallet = useTonWallet();

  const walletRef = useRef(wallet);
  walletRef.current = wallet;
  const spentPayloadsRef = useRef(new Set());
  const statusWaitersRef = useRef([]);

  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [requestingProof, setRequestingProof] = useState(false);

  // Every wallet status change resolves pending proof waiters.
  useEffect(() => {
    const unsubscribe = tonConnectUI.onStatusChange((nextWallet) => {
      walletRef.current = nextWallet;
      const waiters = statusWaitersRef.current;
      statusWaitersRef.current = [];
      for (const resolve of waiters) resolve(nextWallet);
    });
    return unsubscribe;
  }, [tonConnectUI]);

  const waitForWallet = useCallback(
    (predicate, timeoutMs = PROOF_WAIT_TIMEOUT_MS) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          statusWaitersRef.current = statusWaitersRef.current.filter(
            (w) => w !== onChange,
          );
          reject(new Error("Wallet connection timed out"));
        }, timeoutMs);

        const onChange = (nextWallet) => {
          if (predicate(nextWallet)) {
            clearTimeout(timer);
            resolve(nextWallet);
          } else {
            statusWaitersRef.current.push(onChange);
          }
        };

        // Check the current wallet immediately in case it already matches.
        if (predicate(walletRef.current)) {
          clearTimeout(timer);
          resolve(walletRef.current);
          return;
        }

        statusWaitersRef.current.push(onChange);
      }),
    [],
  );

  // Keep the local auth marker in sync with the connected wallet: the auth
  // guard also admits wallets holding a fresh connect-item proof, so the
  // marker must be set for those too — otherwise API calls go out without
  // `x-wallet-address` and the backend resolves zero permissions.
  useEffect(() => {
    const address = wallet?.account?.address;
    if (!address) return;

    if (isProofFresh(wallet)) {
      if (getAuthedAddress() !== address) markWalletAuthed(address);
    } else if (getAuthedAddress() && getAuthedAddress() !== address) {
      clearWalletAuth();
    }
  }, [wallet]);

  // While disconnected, keep a fresh backend-issued payload in the connect
  // request parameters so the wallet can sign ton_proof on connect.
  const preparePayload = useCallback(async () => {
    setStatus("preparing");
    setError(null);
    tonConnectUI.setConnectRequestParameters({ state: "loading" });

    try {
      const payload = await fetchTonProofPayload();
      tonConnectUI.setConnectRequestParameters({
        state: "ready",
        value: { tonProof: payload },
      });
      setStatus("ready");
    } catch (err) {
      tonConnectUI.setConnectRequestParameters(null);
      setStatus("error");
      setError(getErrorMessage(err));
      throw err;
    }
  }, [tonConnectUI]);

  useEffect(() => {
    if (wallet) {
      setStatus("connected");
      return;
    }

    preparePayload().catch(() => {});
    const timer = setInterval(() => {
      if (!walletRef.current) preparePayload().catch(() => {});
    }, PAYLOAD_REFRESH_MS);

    return () => clearInterval(timer);
  }, [wallet, preparePayload]);

  const markSpent = useCallback((payload) => {
    if (payload) spentPayloadsRef.current.add(payload);
  }, []);

  // Returns { account, item } for an unconsumed ton_proof. Reconnects the
  // wallet with a fresh payload when the current proof is missing or spent.
  const requestProof = useCallback(
    async ({ force = false } = {}) => {
      const current = walletRef.current;
      const item = getTonProofItem(current);

      if (
        !force &&
        current &&
        item &&
        !spentPayloadsRef.current.has(item.proof.payload)
      ) {
        return { account: current.account, item };
      }

      // Disconnecting drops the wallet, which would trip the auth guard and
      // redirect to /auth mid-reconnect — flag the request so it is ignored.
      setRequestingProof(true);
      try {
        const payload = await fetchTonProofPayload();
        tonConnectUI.setConnectRequestParameters({
          state: "ready",
          value: { tonProof: payload },
        });

        if (current) {
          await tonConnectUI.disconnect();
        }
        await tonConnectUI.openModal();

        const next = await waitForWallet(
          (w) => Boolean(getTonProofItem(w)),
          PROOF_WAIT_TIMEOUT_MS,
        );

        return { account: next.account, item: getTonProofItem(next) };
      } finally {
        setRequestingProof(false);
      }
    },
    [tonConnectUI, waitForWallet],
  );

  // Verify the proof against the backend. On success the payload is consumed
  // (single-use) and the wallet address is marked as authenticated locally.
  const verifyProof = useCallback(
    async (account, item) => {
      const result = await verifyTonProof(account, item);
      markSpent(item?.proof?.payload);
      markWalletAuthed(account?.address);
      return result;
    },
    [markSpent],
  );

  const value = {
    wallet,
    status,
    error,
    preparePayload,
    requestProof,
    verifyProof,
    markSpent,
    requestingProof,
  };

  return (
    <TonProofContext.Provider value={value}>
      {children}
    </TonProofContext.Provider>
  );
}

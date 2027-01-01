"use client";

import { useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTonProof } from "@/components/ton-proof-manager";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "@/src/hooks/useTranslations";
import {
  adminPasswordGateRelevant,
  fetchAdminPasswordStatus,
  loginAdminPassword,
  setupAdminPassword,
} from "@/src/lib/admin-password";
import { DEV_WALLET_ENABLED } from "@/src/lib/dev-wallet";
import { getTonProofItem, markWalletAuthed } from "@/src/lib/ton-proof";
import { validateWalletAddress } from "@/src/lib/wallet-address";
import { getWalletSetup, markWalletSetup } from "@/src/lib/wallet-setup";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export default function AuthPage() {
  const router = useRouter();
  const wallet = useTonWallet();
  const [tonConnectUI] = useTonConnectUI();
  const {
    requestProof,
    verifyProof,
    error: proofError,
    preparePayload,
  } = useTonProof();
  const [isLoading, setIsLoading] = useState(false);
  const [pageError, setPageError] = useState(null);
  const verifiedRef = useRef(false);
  const { t } = useTranslations();

  const [networks, setNetworks] = useState([]);
  const [networkId, setNetworkId] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [manualError, setManualError] = useState(null);

  // Local backend admin password: "setup" on first run, "login" afterwards.
  const [pwMode, setPwMode] = useState(null);
  const [pwPassword, setPwPassword] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwError, setPwError] = useState(null);
  const [pwSubmitting, setPwSubmitting] = useState(false);

  const proofItem = getTonProofItem(wallet);

  useEffect(() => {
    if (!adminPasswordGateRelevant()) {
      setPwMode("none");
      return;
    }
    let cancelled = false;

    fetchAdminPasswordStatus().then((status) => {
      if (cancelled) return;
      if (!status) {
        setPwMode("none");
        return;
      }
      if (status.gate_enabled) setPwMode("login");
      else if (status.setup_allowed && !status.password_set) setPwMode("setup");
      else setPwMode("none");
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch(`${API}/api/networks`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data.networks) ? data.networks : [];
        setNetworks(list);

        const setup = getWalletSetup();
        const preferred = list.find((n) => n.name === "TON") ?? list[0] ?? null;
        if (setup?.method === "manual") {
          setManualAddress(setup.address ?? "");
          setNetworkId(
            setup.networkId
              ? String(setup.networkId)
              : String(preferred?.id ?? ""),
          );
        } else {
          setNetworkId(String(preferred?.id ?? ""));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  // A connected wallet with a ton_proof item is verified automatically.
  useEffect(() => {
    if (!wallet || verifiedRef.current || !proofItem) return;

    verifiedRef.current = true;
    setPageError(null);

    verifyProof(wallet.account, proofItem)
      .then(() => {
        markWalletSetup({ method: "ton", address: wallet.account?.address });
        const lastPage = localStorage.getItem("lastPage") || "/";
        router.push(lastPage);
      })
      .catch((err) => {
        verifiedRef.current = false;
        setPageError(err?.message || "Verification failed");
      });
  }, [wallet, proofItem, verifyProof, router]);

  const handleConnect = async () => {
    setIsLoading(true);
    setPageError(null);
    try {
      // Ensure a fresh backend-issued payload is in the connect request
      // parameters, then let the wallet sign ton_proof on connect.
      await preparePayload();
      await tonConnectUI.openModal();
    } catch (err) {
      setPageError(err?.message || "Connection failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReconnect = async () => {
    setIsLoading(true);
    setPageError(null);
    try {
      await requestProof({ force: true });
    } catch (err) {
      setPageError(err?.message || "Connection failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = async () => {
    setManualError(null);

    const trimmed = manualAddress.trim();
    const network = networks.find((n) => n.id === Number(networkId));

    if (!trimmed) {
      setManualError(t("errors.walletRequired"));
      return;
    }

    if (
      !validateWalletAddress(trimmed, network?.name, {
        testnet: network?.testnet,
      }).ok
    ) {
      setManualError(t("wallets.invalidAddress"));
      return;
    }

    setManualSubmitting(true);
    try {
      const res = await fetch(`${API}/api/wallet-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: trimmed,
          network_id: network?.id ?? null,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const firstError = data?.errors
          ? Object.values(data.errors).flat()[0]
          : null;
        const reason = typeof data?.reason === "string" ? data.reason : null;
        setManualError(
          firstError || reason || data?.error || `HTTP ${res.status}`,
        );
        return;
      }

      markWalletAuthed(data.address, data.token);
      markWalletSetup({
        method: "manual",
        address: data.address,
        networkId: network?.id ?? null,
        networkName: network?.name ?? null,
      });

      const lastPage = localStorage.getItem("lastPage") || "/";
      router.push(lastPage);
    } catch (err) {
      setManualError(err?.message || "Connection failed");
    } finally {
      setManualSubmitting(false);
    }
  };

  const handlePasswordSubmit = async () => {
    setPwError(null);

    if (pwMode === "setup") {
      if (pwPassword.length < 8) {
        setPwError(t("auth.passwordTooShort"));
        return;
      }
      if (pwPassword !== pwConfirm) {
        setPwError(t("auth.passwordMismatch"));
        return;
      }
    }

    if (!pwPassword) {
      setPwError(t("auth.passwordPlaceholder"));
      return;
    }

    setPwSubmitting(true);
    try {
      const data =
        pwMode === "setup"
          ? await setupAdminPassword(pwPassword)
          : await loginAdminPassword(pwPassword);

      if (!DEV_WALLET_ENABLED && data?.address) {
        markWalletSetup({ method: "manual", address: data.address });
      }

      const lastPage = localStorage.getItem("lastPage") || "/";
      router.push(lastPage);
    } catch (err) {
      setPwError(
        err?.code === "invalid_password"
          ? t("auth.invalidPassword")
          : err?.code === "password_too_short"
            ? t("auth.passwordTooShort")
            : err?.message || "Failed",
      );
    } finally {
      setPwSubmitting(false);
    }
  };

  const verifying = Boolean(wallet && proofItem && !pageError);
  const connectedWithoutProof = Boolean(wallet && !proofItem);
  const error = pageError || proofError;
  const passwordMode = pwMode === "setup" || pwMode === "login";

  // Wait for the backend password status before showing any sign-in UI.
  if (pwMode === null && adminPasswordGateRelevant()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (passwordMode) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md gap-6 px-6 py-8 sm:px-8">
          <div className="space-y-2 text-center">
            <h1 className="text-lg font-medium text-foreground">
              {t("auth.adminPasswordTitle")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t(
                pwMode === "setup"
                  ? "auth.adminPasswordSetupSubtitle"
                  : "auth.adminPasswordLoginSubtitle",
              )}
            </p>
          </div>

          <div className="space-y-4">
            <Input
              type="password"
              autoFocus
              placeholder={t("auth.passwordPlaceholder")}
              value={pwPassword}
              onChange={(e) => setPwPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handlePasswordSubmit();
                }
              }}
            />

            {pwMode === "setup" && (
              <Input
                type="password"
                placeholder={t("auth.passwordConfirmPlaceholder")}
                value={pwConfirm}
                onChange={(e) => setPwConfirm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handlePasswordSubmit();
                  }
                }}
              />
            )}

            {pwError
              ? <p className="text-center text-sm text-destructive">
                  {pwError}
                </p>
              : null}

            <Button
              className="w-full"
              size="lg"
              onClick={handlePasswordSubmit}
              disabled={pwSubmitting || !pwPassword}
            >
              {pwSubmitting
                ? <>
                    <Loader2 className="size-4 animate-spin" />
                    {t("auth.connecting")}
                  </>
                : pwMode === "setup"
                  ? t("auth.createPasswordButton")
                  : t("auth.loginPasswordButton")}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md gap-6 px-6 py-8 sm:px-8">
        <div className="space-y-2 text-center">
          <h1 className="text-lg font-medium text-foreground">
            {t("auth.title")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("auth.subtitle")}</p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <svg className="size-8" viewBox="0 0 24 24" fill="currentColor">
                <title>Red Diamond Pay</title>
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
              </svg>
            </div>
          </div>

          {error
            ? <p className="text-center text-sm text-destructive">{error}</p>
            : null}

          {verifying
            ? <div className="flex w-full items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Verifying wallet…
              </div>
            : connectedWithoutProof
              ? <Button
                  onClick={handleReconnect}
                  disabled={isLoading}
                  className="w-full"
                  size="lg"
                >
                  {isLoading
                    ? <>
                        <Loader2 className="size-4 animate-spin" />
                        {t("auth.connecting")}
                      </>
                    : "Reconnect wallet"}
                </Button>
              : <Button
                  onClick={handleConnect}
                  disabled={isLoading}
                  className="w-full"
                  size="lg"
                >
                  {isLoading
                    ? <>
                        <Loader2 className="size-4 animate-spin" />
                        {t("auth.connecting")}
                      </>
                    : t("auth.connectButton")}
                </Button>}

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">
              {t("auth.or")}
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {t("auth.manualHint")}
            </p>

            <Select value={networkId} onValueChange={setNetworkId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("forms.selectNetwork")} />
              </SelectTrigger>
              <SelectContent>
                {networks.map((network) => (
                  <SelectItem key={network.id} value={String(network.id)}>
                    {network.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder={t("auth.addressPlaceholder")}
              value={manualAddress}
              onChange={(e) => setManualAddress(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleManualSubmit();
                }
              }}
            />

            <Button
              variant="outline"
              className="w-full"
              onClick={handleManualSubmit}
              disabled={manualSubmitting || !manualAddress.trim()}
              size="lg"
            >
              {manualSubmitting
                ? <>
                    <Loader2 className="size-4 animate-spin" />
                    {t("auth.connecting")}
                  </>
                : t("auth.manualButton")}
            </Button>

            {manualError
              ? <p className="text-center text-sm text-destructive">
                  {manualError}
                </p>
              : null}
          </div>
        </div>

        <div className="text-center text-xs text-muted-foreground">
          {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static translation markup */}
          <p dangerouslySetInnerHTML={{ __html: t("auth.terms") }}></p>
        </div>
      </Card>
    </div>
  );
}

"use client";

import { useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTonProof } from "@/components/ton-proof-manager";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTranslations } from "@/src/hooks/useTranslations";
import { getTonProofItem } from "@/src/lib/ton-proof";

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

  const proofItem = getTonProofItem(wallet);

  // A connected wallet with a ton_proof item is verified automatically.
  useEffect(() => {
    if (!wallet || verifiedRef.current || !proofItem) return;

    verifiedRef.current = true;
    setPageError(null);

    verifyProof(wallet.account, proofItem)
      .then(() => {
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

  const verifying = Boolean(wallet && proofItem && !pageError);
  const connectedWithoutProof = Boolean(wallet && !proofItem);
  const error = pageError || proofError;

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
        </div>

        <div className="text-center text-xs text-muted-foreground">
          {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static translation markup */}
          <p dangerouslySetInnerHTML={{ __html: t("auth.terms") }}></p>
        </div>
      </Card>
    </div>
  );
}

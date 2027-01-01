"use client";

import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import {
  TonConnectUIProvider,
  useIsConnectionRestored,
  useTonWallet,
} from "@tonconnect/ui-react";
import { Monitor } from "lucide-react";
import { usePathname } from "next/navigation";
import { ThemeProvider } from "next-themes";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { DevMesurer } from "@/components/dev-mesurer";
import { PageActionsSlot } from "@/components/page-actions";
import {
  ResizableSidebarLayout,
  ResizableSidebarTrigger,
} from "@/components/resizable-sidebar-layout";
import { TonProofProvider, useTonProof } from "@/components/ton-proof-manager";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Footer from "@/src/app/footer";
import { DisplayCurrencyProvider } from "@/src/hooks/useDisplayCurrency";
import {
  TranslationProvider,
  useTranslations,
} from "@/src/hooks/useTranslations";
import { DEV_WALLET_ADDRESS, DEV_WALLET_ENABLED } from "@/src/lib/dev-wallet";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";
import { MockProvider } from "@/src/lib/mock/MockProvider";
import "@/src/lib/api-auth";
import {
  ADMIN_PASSWORD_UNLOCK_EVENT,
  adminPasswordGateRelevant,
  fetchAdminPasswordStatus,
  isAdminPasswordUnlocked,
} from "@/src/lib/admin-password";
import { getAuthSession } from "@/src/lib/ton-proof";
import { getManualWallet, getWalletSetup } from "@/src/lib/wallet-setup";

// The TonConnect manifest must declare the serving origin or wallets fail
// with domain_mismatch; /tonconnect-manifest.json is generated per request.
const TONCONNECT_MANIFEST_URL =
  typeof window === "undefined"
    ? "/tonconnect-manifest.json"
    : `${window.location.origin}/tonconnect-manifest.json`;

const pageTitles = {
  "/": "pages.payments",
  "/balance": "pages.balance",
  "/wallets": "pages.wallets",
  "/statistic": "pages.statistic",
  "/products": "pages.products",
  "/services": "pages.services",
  "/fundraising": "pages.fundraising",
  "/donations": "pages.donations",
  "/routing": "pages.routing",
  "/admin": "pages.admin",
};

function AuthGuard({ children }) {
  const wallet = useTonWallet();
  const isConnectionRestored = useIsConnectionRestored();
  const pathname = usePathname();
  // A proof request disconnects the wallet to obtain a fresh ton_proof; the
  // guard must not redirect to /auth while that round-trip is in flight.
  const requestingProof = useTonProof()?.requestingProof;
  // A wallet counts as authorized when a stored ton_proof session exists for
  // it. The session carries the backend-issued token the API checks.
  // In dev builds the configured dev wallet stands in for TonConnect.
  const walletSetup = getWalletSetup();
  const manualWallet = getManualWallet();
  const session = getAuthSession();
  const passwordGateRelevant = adminPasswordGateRelevant();
  const [passwordGate, setPasswordGate] = useState(null);
  const sessionAddress =
    wallet?.account?.address ||
    manualWallet?.address ||
    (DEV_WALLET_ENABLED ? DEV_WALLET_ADDRESS : null);
  const hasSession =
    Boolean(sessionAddress) && session?.address === sessionAddress;
  // Existing TonConnect sessions predate the setup flag; the dev wallet and a
  // connected TON wallet with a matching session also count as set up.
  const setupComplete =
    walletSetup?.done === true ||
    DEV_WALLET_ENABLED ||
    wallet?.account?.address === sessionAddress;
  // A successful admin-password login issues a backend session token; once
  // the gate is unlocked that token (Bearer/cookie) is the credential, so the
  // wallet-address match below must not apply — it compares against the
  // dev/manual/TonConnect address which may differ from the password session.
  const passwordSession =
    passwordGateRelevant && passwordGate === "off" && isAdminPasswordUnlocked();
  const isAuthorized =
    MOCKS_ENABLED ||
    passwordSession ||
    (isConnectionRestored &&
      hasSession &&
      setupComplete &&
      passwordGate !== "setup" &&
      passwordGate !== "login");
  const passwordGatePending = passwordGateRelevant && passwordGate === null;

  // Local backends can require an admin password instead of wallet sign-in:
  // "setup" on first run, "login" afterwards, "off" when not applicable.
  useEffect(() => {
    if (!passwordGateRelevant || !isConnectionRestored) return;
    let cancelled = false;

    fetchAdminPasswordStatus().then((status) => {
      if (cancelled) return;
      if (!status) {
        setPasswordGate("off");
        return;
      }
      if (status.gate_enabled) {
        setPasswordGate(isAdminPasswordUnlocked() ? "off" : "login");
      } else if (status.setup_allowed && !status.password_set) {
        setPasswordGate("setup");
      } else {
        setPasswordGate("off");
      }
    });

    const onUnlock = () => setPasswordGate("off");
    window.addEventListener(ADMIN_PASSWORD_UNLOCK_EVENT, onUnlock);

    return () => {
      cancelled = true;
      window.removeEventListener(ADMIN_PASSWORD_UNLOCK_EVENT, onUnlock);
    };
  }, [passwordGateRelevant, isConnectionRestored]);

  useEffect(() => {
    // Save the current page on route change (except auth)
    if (pathname !== "/auth") {
      localStorage.setItem("lastPage", pathname);
    }
  }, [pathname]);

  useEffect(() => {
    // Redirect to auth only if there is no wallet and we are not on the auth page
    if (!isConnectionRestored || passwordGatePending) return;
    if (!isAuthorized && !requestingProof && pathname !== "/auth") {
      window.location.href = "/auth";
    }
  }, [
    isAuthorized,
    isConnectionRestored,
    requestingProof,
    pathname,
    passwordGatePending,
  ]);

  // Redirect dev pages in production
  useEffect(() => {
    const devPages = ["/fundraising", "/donations", "/products", "/services"];
    if (
      process.env.NODE_ENV === "production" &&
      !MOCKS_ENABLED &&
      devPages.includes(pathname)
    ) {
      window.location.href = "/";
    }
  }, [pathname]);

  // Mock mode has no wallet and no TonConnect round-trip: don't block the shell on restore.
  if (!MOCKS_ENABLED && !isConnectionRestored) return null;

  if (!isAuthorized && pathname !== "/auth") {
    return null;
  }

  return children;
}

function MobileUnavailable() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background p-6 text-center md:hidden">
      <div className="flex max-w-xs flex-col items-center gap-2">
        <Monitor className="size-8 text-muted-foreground" />
        <h2 className="text-base font-medium">Connect from a PC</h2>
        <p className="text-sm text-muted-foreground">
          The mobile version is not available at the moment.
        </p>
      </div>
    </div>
  );
}

function PageTitle({ pathname }) {
  const { t } = useTranslations();
  const title = pageTitles[pathname]
    ? t(pageTitles[pathname])
    : t("pages.payments");
  return <h1 className="text-sm font-medium">{title}</h1>;
}

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const devTools = process.env.NODE_ENV === "development" && <DevMesurer />;

  // Skip admin layout for auth page
  if (pathname === "/auth") {
    return (
      <html lang="en" suppressHydrationWarning>
        <head>
          <title>Red Diamond Pay - Auth</title>
        </head>
        <body
          className={`${GeistSans.variable} ${GeistMono.variable} font-sans antialiased bg-background`}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <TonConnectUIProvider
              manifestUrl={TONCONNECT_MANIFEST_URL}
              analytics={{ mode: "off" }}
            >
              <TonProofProvider>
                <MockProvider>{children}</MockProvider>
              </TonProofProvider>
            </TonConnectUIProvider>
            <Toaster position="bottom-right" />
            {devTools}
          </ThemeProvider>
        </body>
      </html>
    );
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Red Diamond Pay</title>
      </head>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} font-sans antialiased bg-background overflow-x-hidden`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TonConnectUIProvider
            manifestUrl={TONCONNECT_MANIFEST_URL}
            analytics={{ mode: "off" }}
          >
            <TonProofProvider>
              <MockProvider>
                <TranslationProvider>
                  <DisplayCurrencyProvider>
                    <AuthGuard>
                      <TooltipProvider delayDuration={0}>
                        <SidebarProvider>
                          <div className="hidden w-full md:block">
                            <ResizableSidebarLayout sidebar={<AppSidebar />}>
                              <SidebarInset className={"bg-background min-w-0"}>
                                <div className="flex h-screen flex-col bg-background pt-2 pr-2 overflow-x-hidden">
                                  <div className="flex items-center gap-2 p-2 border rounded-t-3xl bg-plate">
                                    <ResizableSidebarTrigger />
                                    <PageTitle pathname={pathname} />
                                    <PageActionsSlot />
                                  </div>

                                  <div className="flex-1 min-h-0 min-w-0 overflow-y-auto p-2 bg-plate border-x border-b rounded-b-3xl">
                                    <div className="flex h-full min-h-0 w-full flex-col">
                                      {children}
                                    </div>
                                  </div>
                                  <Footer />
                                </div>
                              </SidebarInset>
                            </ResizableSidebarLayout>
                          </div>
                          <MobileUnavailable />
                        </SidebarProvider>
                      </TooltipProvider>
                    </AuthGuard>
                  </DisplayCurrencyProvider>
                </TranslationProvider>
              </MockProvider>
            </TonProofProvider>
          </TonConnectUIProvider>
          <Toaster position="bottom-right" />
          {devTools}
        </ThemeProvider>
      </body>
    </html>
  );
}

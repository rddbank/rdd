"use client";

import { LifeBuoy } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CurrencySwitch } from "@/components/currency-switch";
import { SocialLinks } from "@/components/social-links";
import { ThemeSwitch } from "@/components/theme-switch";
import { useTranslations } from "@/src/hooks/useTranslations";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";

export default function Footer() {
  const { t } = useTranslations();
  const [live, setLive] = useState(false);

  useEffect(() => {
    // In mock mode there is no backend to ping.
    if (MOCKS_ENABLED) return;

    const checkApi = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
        const res = await fetch(`${apiUrl}/api/health`, {
          cache: "no-store",
        });

        if (!res.ok) {
          setLive(false);
          return;
        }

        const data = await res.json();
        setLive(data?.status === "ok");
      } catch {
        setLive(false);
      }
    };

    checkApi();
    const interval = setInterval(checkApi, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto px-2 py-2 text-xs whitespace-nowrap text-muted-foreground">
      <div className="flex shrink-0 items-center gap-2">
        <span
          className={`size-2 rounded-full ${
            MOCKS_ENABLED ? "bg-info" : live ? "bg-success" : "bg-destructive"
          }`}
        />
        {MOCKS_ENABLED
          ? t("footer.dev")
          : live
            ? t("footer.live")
            : t("footer.down")}
      </div>

      <span className="h-3.5 w-px shrink-0 bg-border" />
      <Link
        href="https://docs.rddbank.com/"
        target="_blank"
        className="rounded-lg px-1.5 py-0.5 transition-colors hover:bg-muted/50 hover:text-foreground"
      >
        {t("footer.documentation")}
      </Link>
      <span className="h-3.5 w-px shrink-0 bg-border" />
      <a
        href="/terms-of-use.txt"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg px-1.5 py-0.5 transition-colors hover:bg-muted/50 hover:text-foreground"
      >
        {t("footer.terms")}
      </a>
      <span className="h-3.5 w-px shrink-0 bg-border" />
      <a
        href="/privacy-policy.txt"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg px-1.5 py-0.5 transition-colors hover:bg-muted/50 hover:text-foreground"
      >
        {t("footer.privacy")}
      </a>
      <span className="h-3.5 w-px shrink-0 bg-border" />
      <SocialLinks className="shrink-0" />

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <a
          href="https://rddbank.com/contact"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-6 items-center gap-1 rounded-lg px-1.5 transition-colors hover:bg-muted/50 hover:text-foreground"
        >
          <LifeBuoy className="size-3.5" />
          {t("footer.support")}
        </a>
        <ThemeSwitch />
        <CurrencySwitch />
      </div>
    </div>
  );
}

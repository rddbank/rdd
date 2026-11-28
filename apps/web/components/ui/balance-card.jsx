"use client";

import { CurrencyIcon } from "@/components/ui/currency-icon";
import { NetworkIcon } from "@/components/ui/network-icon";
import { cryptoPretty } from "@/components/utils/pretty";
import { cn } from "@/lib/utils";

function formatUsd(value, locale) {
  const abs = Math.abs(value);
  return new Intl.NumberFormat(locale || "en", {
    style: "currency",
    currency: "USD",
    notation: abs >= 1000 ? "compact" : "standard",
    maximumFractionDigits: abs > 0 && abs < 1 ? 4 : 2,
  }).format(value);
}

export function BalanceCard({
  project,
  rates,
  currentLocale,
  isActive = false,
  square = false,
}) {
  const amount = Number(project.amount || 0);
  const rate = rates[String(project.currency_symbol || "").toUpperCase()];
  const usd = typeof rate === "number" ? amount * rate : null;
  const networkName = project.network || "—";

  if (square) {
    return (
      <div
        className={cn(
          "group flex aspect-square flex-col items-center justify-center gap-2 rounded-[12px] border border-border p-2 text-center transition",
          isActive
            ? "bg-surface-inverted text-surface-inverted-foreground"
            : "bg-card text-card-foreground",
        )}
      >
        <span className="relative inline-flex size-10 shrink-0">
          <CurrencyIcon symbol={project.currency_symbol} className="size-10" />
          <span className="absolute right-0 bottom-0 inline-flex size-4 items-center justify-center rounded-full ring-2 ring-card">
            <NetworkIcon name={networkName} className="size-4" />
          </span>
          <span className="sr-only">{networkName}</span>
        </span>

        <div className="min-w-0 w-full">
          <div className="truncate text-xs font-medium">
            {project.project_name || "Unnamed"}
          </div>
          <div className="mt-0.5 flex items-center justify-center gap-1">
            <span className="text-sm/4.5 font-medium font-mono tabular-nums">
              {cryptoPretty(amount).shortVariant()}
            </span>
            <span className="text-sm/4.5 font-medium text-muted-foreground">
              {project.currency_symbol || ""}
            </span>
          </div>
          <div className="mt-0.5 flex items-center justify-center gap-1 text-xs/4">
            {usd !== null && (
              <span className="text-muted-foreground">
                ≈{formatUsd(usd, currentLocale)}
              </span>
            )}
            {project.priceChange !== undefined && (
              <span
                className={cn(
                  "font-medium",
                  project.priceChange >= 0
                    ? "text-success"
                    : "text-destructive",
                )}
              >
                {project.priceChange >= 0 ? "+" : ""}
                {project.priceChange}%
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group min-w-[200px] shrink-0 cursor-pointer rounded-[12px] border border-border transition p-[2px]",
        isActive
          ? "bg-surface-inverted text-surface-inverted-foreground"
          : "bg-card text-card-foreground",
      )}
    >
      <div className="flex h-6 shrink-0 items-center gap-0.5">
        <div className="min-w-0 flex-1 py-1 pl-1.5 pr-1.5">
          <div className="truncate text-sm/4 font-medium">
            {project.project_name || "Unnamed"}
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 flex-col rounded-[10px] p-2 bg-plate text-card-foreground">
        <div className="flex items-center gap-1.5">
          <span className="relative inline-flex size-8 shrink-0">
            <CurrencyIcon symbol={project.currency_symbol} className="size-8" />
            <span className="absolute right-0 bottom-0 inline-flex size-4 items-center justify-center rounded-full ring-2 ring-plate">
              <NetworkIcon name={networkName} className="size-4" />
            </span>
            <span className="sr-only">{networkName}</span>
          </span>

          <div className="flex h-8.5 min-w-0 flex-1 flex-col justify-between">
            <div className="flex items-center gap-1">
              <span className="shrink-0 text-sm/4.5 font-medium font-mono tabular-nums">
                {cryptoPretty(amount).shortVariant()}
              </span>
              <span className="shrink-0 text-sm/4.5 font-medium text-muted-foreground">
                {project.currency_symbol || ""}
              </span>
            </div>

            <div className="flex items-center gap-1 text-xs/4">
              {usd !== null && (
                <span className="text-muted-foreground">
                  ≈{formatUsd(usd, currentLocale)}
                </span>
              )}
              {project.priceChange !== undefined && (
                <span
                  className={cn(
                    "font-medium",
                    project.priceChange >= 0
                      ? "text-success"
                      : "text-destructive",
                  )}
                >
                  {project.priceChange >= 0 ? "+" : ""}
                  {project.priceChange}%
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

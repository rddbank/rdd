"use client";

import { ArrowRight } from "lucide-react";
import { CopyableValue } from "@/components/copyable-value";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate, formatFullAmount } from "@/components/utils/tools";
import { useTranslations } from "@/src/hooks/useTranslations";

function Field({ label, mono = false, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span className={mono ? "font-mono text-sm break-all" : "text-sm"}>
        {children}
      </span>
    </div>
  );
}

function formatDetails(value) {
  if (value === undefined || value === null || value === "") return "";
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

function AssetLabel({ currency, network }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <CurrencyIcon symbol={currency} className="size-4" />
      <span className="truncate font-medium">{currency}</span>
      <span className="truncate text-muted-foreground">· {network}</span>
    </span>
  );
}

function hopMarkerClass(status) {
  const key = String(status || "").toLowerCase();
  if (key === "confirmed" || key === "success" || key === "completed") {
    return "border-success bg-success";
  }
  if (key === "failed" || key === "error")
    return "border-destructive bg-destructive";
  if (key === "processing") return "border-info bg-info";
  return "border-warning bg-warning";
}

function SwapPath({ path }) {
  const { t } = useTranslations();

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-muted-foreground">
        {t("transactions.path")}
      </span>
      <ol className="flex flex-col">
        {path.map((hop, index) => {
          const last = index === path.length - 1;
          return (
            <li
              key={
                hop.tx_hash ||
                `${hop.from_currency}-${hop.from_network}-${hop.to_currency}-${hop.to_network}`
              }
              className="relative flex gap-3 pb-3 last:pb-0"
            >
              {!last && (
                <span className="absolute top-4 left-[5px] h-[calc(100%-8px)] w-px bg-border" />
              )}
              <span
                className={`mt-1.5 size-3 shrink-0 rounded-full border-2 ${hopMarkerClass(hop.status)}`}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-lg border p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {t("transactions.step")} {index + 1}
                    {hop.provider ? ` · ${hop.provider}` : ""}
                  </span>
                  <StatusBadge
                    status={hop.status}
                    label={t(`status.${hop.status}`) || hop.status}
                  />
                </div>
                <div className="flex items-center gap-1.5 text-sm">
                  <AssetLabel
                    currency={hop.from_currency}
                    network={hop.from_network}
                  />
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                  <AssetLabel
                    currency={hop.to_currency}
                    network={hop.to_network}
                  />
                </div>
                <div className="text-xs text-muted-foreground tabular-nums">
                  {formatFullAmount(hop.amount_in)} {hop.from_currency} →{" "}
                  {formatFullAmount(hop.amount_out)} {hop.to_currency}
                  {typeof hop.rate === "number" && hop.rate > 0 && (
                    <>
                      {" "}
                      · {t("transactions.rate")} {hop.rate}
                    </>
                  )}
                </div>
                {hop.tx_hash ? (
                  <div className="font-mono text-xs break-all text-muted-foreground">
                    <CopyableValue value={hop.tx_hash}>
                      {hop.tx_hash}
                    </CopyableValue>
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function TransactionDetailsSheet({ tx, open, onOpenChange }) {
  const { t } = useTranslations();

  if (!tx) return null;

  const failed = String(tx.status).toLowerCase() === "failed";
  const details = formatDetails(tx.error_details);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="flex w-full flex-col gap-0 border sm:max-w-md"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <SheetHeader className="border-b px-4 py-4">
          <SheetTitle>{t("transactions.detailsTitle")}</SheetTitle>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">
              {t("transactions.status")}
            </span>
            <StatusBadge
              status={tx.status}
              label={t(`status.${tx.status}`) || tx.status}
            />
          </div>

          <Field label={t("transactions.id")} mono>
            <CopyableValue value={tx.id}>{tx.id}</CopyableValue>
          </Field>

          <Field label={t("transactions.amount")} mono>
            {formatFullAmount(tx.amount)} {tx.currency_symbol ?? ""}
          </Field>

          <Field label={t("transactions.network")}>{tx.network ?? "-"}</Field>

          <Field label={t("transactions.date")}>
            {formatDate(tx.event_timestamp)}
          </Field>

          <Field label={t("transactions.from")} mono>
            <CopyableValue value={tx.from_address}>
              {tx.from_address ?? "-"}
            </CopyableValue>
          </Field>

          <Field label={t("transactions.to")} mono>
            <CopyableValue value={tx.wallet_address}>
              {tx.wallet_address ?? "-"}
            </CopyableValue>
          </Field>

          {Array.isArray(tx.swap_path) && tx.swap_path.length > 0 && (
            <SwapPath path={tx.swap_path} />
          )}

          {(failed || tx.error_code || tx.error_message) && (
            <div className="flex flex-col gap-3 rounded-lg border border-destructive/25 bg-destructive/5 p-3">
              <Field label={t("transactions.errorReason")}>
                {tx.error_message || "-"}
              </Field>
              <Field label={t("transactions.errorCode")} mono>
                {tx.error_code || "-"}
              </Field>
              <Field label={t("transactions.failureStage")}>
                {tx.failure_stage || "-"}
              </Field>
              {details ? (
                <Field label={t("transactions.technicalDetails")} mono>
                  <span className="whitespace-pre-wrap">{details}</span>
                </Field>
              ) : null}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

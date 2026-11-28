"use client";

import { CopyableValue } from "@/components/copyable-value";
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

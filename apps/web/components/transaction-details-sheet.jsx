"use client";

import { ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CopyableValue } from "@/components/copyable-value";
import { Button } from "@/components/ui/button";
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

const LOG_STEPS = ["created", "pending", "processing"];
const LOG_STEP_SECONDS = 90;
const KNOWN_STATUSES = new Set([
  "created",
  "pending",
  "processing",
  "confirmed",
  "success",
  "failed",
]);

function toUnixSeconds(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : Math.floor(parsed / 1000);
}

function buildLogEntries(tx) {
  const status = String(tx.status || "").toLowerCase();
  const rawTerminal = ["confirmed", "success", "completed"].includes(status)
    ? "confirmed"
    : status === "failed"
      ? "failed"
      : status;
  const terminal = KNOWN_STATUSES.has(rawTerminal) ? rawTerminal : "created";
  const finalStatus = KNOWN_STATUSES.has(status) ? status : terminal;

  const steps = [...LOG_STEPS];
  if (terminal === "created") steps.length = 1;
  else if (terminal === "pending") steps.length = 2;
  else if (terminal === "processing") steps.length = 3;
  else steps.push(terminal);

  const end = toUnixSeconds(tx.event_timestamp);
  const created = toUnixSeconds(tx.created_at);
  const count = steps.length;

  return steps.map((step, index) => {
    const isLast = index === count - 1;
    const time = isLast
      ? end
      : created !== null && index === 0
        ? created
        : end === null
          ? null
          : end - (count - 1 - index) * LOG_STEP_SECONDS;

    return {
      key: `${step}-${index}`,
      status: isLast ? finalStatus : step,
      time,
      detail: isLast && status === "failed" ? tx.error_message : null,
    };
  });
}

function logMarkerClass(status) {
  const key = String(status || "").toLowerCase();
  if (key === "confirmed" || key === "success" || key === "completed") {
    return "border-success bg-success";
  }
  if (
    key === "failed" ||
    key === "error" ||
    key === "expired" ||
    key === "reverted"
  ) {
    return "border-destructive bg-destructive";
  }
  if (key === "processing") return "border-info bg-info";
  return "border-warning bg-warning";
}

function LogTimeline({ entries }) {
  const { t } = useTranslations();

  return (
    <ol className="flex flex-col">
      {entries.map((entry, index) => {
        const last = index === entries.length - 1;
        const label =
          entry.label ?? t(`status.${entry.status}`) ?? entry.status;
        return (
          <li key={entry.key} className="relative flex gap-3 pb-3 last:pb-0">
            {!last && (
              <span className="absolute top-4 left-[5px] h-[calc(100%-8px)] w-px bg-border" />
            )}
            <span
              className={`mt-1.5 size-3 shrink-0 rounded-full border-2 ${logMarkerClass(entry.status)}`}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm">{label}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatDate(entry.time)}
              </span>
              {entry.detail ? (
                <span
                  className={
                    entry.danger
                      ? "text-xs text-destructive"
                      : "text-xs text-muted-foreground"
                  }
                >
                  {entry.detail}
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function TransactionLog({ tx }) {
  const { t } = useTranslations();
  const entries = buildLogEntries(tx).map((entry) => ({
    ...entry,
    label: t(`status.${entry.status}`) || entry.status,
    danger: entry.status === "failed",
  }));

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-muted-foreground">
        {t("transactions.log")}
      </span>
      <LogTimeline entries={entries} />
    </div>
  );
}

function logTimestamp(ts) {
  if (ts == null) return "—";
  return new Date(ts * 1000).toISOString().slice(0, 19).replace("T", " ");
}

const TECH_LEVEL_CLASS = {
  debug: "text-muted-foreground/60",
  info: "text-muted-foreground",
  warn: "text-warning",
  error: "text-destructive",
  blockchain: "text-info",
};

function buildTechLines(tx, lastCheckedAt) {
  const lines = [];
  const push = (time, level, text) =>
    lines.push({ key: `l${lines.length}`, time, level, text });

  const createdTs =
    toUnixSeconds(tx.created_at) ?? toUnixSeconds(tx.event_timestamp);
  const expiresTs = toUnixSeconds(tx.expiration_time);
  const hops = Array.isArray(tx.swap_path) ? tx.swap_path : [];
  const status = String(tx.status || "").toLowerCase();
  const txHash =
    typeof tx.tx_hash === "string" && !tx.tx_hash.startsWith("pending-")
      ? tx.tx_hash
      : null;
  const terminalTs = lastCheckedAt ?? toUnixSeconds(tx.event_timestamp);

  if (createdTs != null) {
    push(createdTs, "info", "transaction created, status=pending");
    push(
      createdTs,
      "blockchain",
      "on-chain status monitor started, poll interval 60s",
    );
  }

  hops.forEach((hop, index) => {
    const hopTs = toUnixSeconds(hop.timestamp) ?? createdTs;
    push(
      hopTs,
      hop.status === "failed" ? "error" : "info",
      `swap hop ${index + 1}: ${hop.from_currency ?? "?"} → ${
        hop.to_currency ?? "?"
      }${hop.provider ? ` via ${hop.provider}` : ""}`,
    );
    if (hop.tx_hash) {
      push(hopTs, "blockchain", `hop transaction hash ${hop.tx_hash}`);
    }
  });

  if (txHash) {
    push(terminalTs, "blockchain", `on-chain hash observed: ${txHash}`);
  }

  if (expiresTs != null && !["confirmed", "success"].includes(status)) {
    push(
      expiresTs,
      "warn",
      `awaiting on-chain confirmation, deadline ${logTimestamp(expiresTs)}`,
    );
  }

  if (status === "confirmed" || status === "success") {
    push(terminalTs, "info", "transaction confirmed on-chain");
  } else if (status === "failed") {
    push(
      terminalTs,
      "error",
      `transaction failed: ${tx.error_message || tx.error_code || "unknown"}${
        tx.error_code ? ` (${tx.error_code})` : ""
      }`,
    );
  } else if (status === "reverted") {
    push(terminalTs, "error", "transaction reverted on-chain");
  } else {
    push(terminalTs, "info", `current status: ${status || "unknown"}`);
  }

  if (lastCheckedAt != null) {
    push(
      lastCheckedAt,
      "blockchain",
      "manual status check: GET /api/transaction/:id/status",
    );
  }

  return lines;
}

function TechnicalLog({ tx, lastCheckedAt, onRefresh, refreshing }) {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);
  const [remoteLines, setRemoteLines] = useState(null);
  const [loading, setLoading] = useState(false);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";

  const loadLog = useCallback(async () => {
    if (!tx?.id) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${apiUrl}/api/transaction/${encodeURIComponent(tx.id)}/log`,
        { cache: "no-store" },
      );
      const data = await res.json();
      if (res.ok && data?.status === "ok" && Array.isArray(data.entries)) {
        setRemoteLines(
          data.entries.map((entry, index) => ({
            key: `srv-${entry.id ?? index}`,
            time: entry.timestamp,
            level: entry.level,
            text: entry.message,
          })),
        );
        return;
      }
    } catch {
      // fall through to the synthesized log
    } finally {
      setLoading(false);
    }
    setRemoteLines(null);
  }, [tx?.id, apiUrl]);

  useEffect(() => {
    if (open && !refreshing) loadLog();
  }, [open, loadLog, refreshing]);

  const lines = remoteLines ?? buildTechLines(tx, lastCheckedAt);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => setOpen((value) => !value)}
        >
          {open
            ? t("transactions.hideTechnicalLog")
            : t("transactions.technicalLog")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1.5 px-2 text-xs"
          onClick={onRefresh}
          disabled={refreshing || !onRefresh}
        >
          {refreshing ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <RefreshCw className="size-3.5" />
          )}
          {t("transactions.refreshLog")}
        </Button>
      </div>
      {open && (
        <div className="max-h-96 overflow-auto rounded-lg border bg-muted/50 p-3 font-mono text-xs break-all">
          {loading && remoteLines == null ? (
            <div className="text-muted-foreground">{t("admin.loading")}</div>
          ) : null}
          {lines.map((line) => (
            <div key={line.key} className={TECH_LEVEL_CLASS[line.level]}>
              {logTimestamp(line.time)} [{line.level}]: {line.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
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

export function TransactionDetailsSheet({
  tx,
  open,
  onOpenChange,
  onRefresh,
  refreshing,
}) {
  const { t } = useTranslations();
  const [lastCheckedAt, setLastCheckedAt] = useState(null);

  const handleRefreshLog = () => {
    setLastCheckedAt(Math.floor(Date.now() / 1000));
    onRefresh?.();
  };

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

          <TransactionLog tx={tx} />

          <TechnicalLog
            tx={tx}
            lastCheckedAt={lastCheckedAt}
            onRefresh={handleRefreshLog}
            refreshing={refreshing}
          />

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

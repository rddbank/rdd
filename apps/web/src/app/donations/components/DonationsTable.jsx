"use client";

import { Copy, MessageSquare, Share2 } from "lucide-react";
import { Fragment, useState } from "react";
import { CopyableValue } from "@/components/copyable-value";
import { Button } from "@/components/ui/button";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableColumnHeader } from "@/components/ui/table-column-header";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cryptoPretty } from "@/components/utils/pretty";
import {
  formatDate,
  formatFullAmount,
  formatUsdAmount,
} from "@/components/utils/tools";
import { cn } from "@/lib/utils";
import { useCurrencyRates } from "@/src/hooks/useCurrencyRates";
import { useDisplayCurrency } from "@/src/hooks/useDisplayCurrency";
import { useTableSort } from "@/src/hooks/useTableSort";
import { useTranslations } from "@/src/hooks/useTranslations";

export function DonationsTable({
  donations,
  freshIds = [],
  compact = false,
  projectUid,
  onCopyLink,
  onShare,
  onLoadComments,
  copiedLink,
}) {
  const { t } = useTranslations();
  const { mode: displayCurrency } = useDisplayCurrency();
  const rates = useCurrencyRates(
    (donations || []).map((donation) => donation.currency_symbol),
  );
  const [expandedRow, setExpandedRow] = useState(null);

  const { sortedRows, sortProps } = useTableSort(donations, {
    amount: (donation) => Number(donation.amount) || 0,
    currency: (donation) => donation.currency_symbol ?? "",
    comments: (donation) => donation.comments?.length || 0,
    date: (donation) => donation.event_timestamp || 0,
    status: (donation) => donation.status ?? "",
  });

  return (
    <Table
      className={cn(
        "table-grid",
        compact &&
          "[&_[data-slot=table-cell]]:py-1 [&_[data-slot=table-head]]:h-8",
      )}
      containerClassName="overflow-visible"
    >
      <TableHeader>
        <TableRow>
          <TableHead>
            <TableColumnHeader label="Amount" {...sortProps("amount")} />
          </TableHead>
          <TableHead>
            <TableColumnHeader label="Currency" {...sortProps("currency")} />
          </TableHead>
          <TableHead>
            <TableColumnHeader label="Comments" {...sortProps("comments")} />
          </TableHead>
          <TableHead>
            <TableColumnHeader label="Date" {...sortProps("date")} />
          </TableHead>
          <TableHead>
            <TableColumnHeader label="Status" {...sortProps("status")} />
          </TableHead>
          <TableHead className="w-28 pl-3">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedRows.map((donation) => {
          const amount = Number(donation.amount) || 0;
          const usdRate =
            rates[String(donation.currency_symbol ?? "").toUpperCase()];
          const usdAmount = usdRate ? amount * usdRate : null;
          const showUsd = displayCurrency === "usd" && usdAmount !== null;
          const shortAmount = cryptoPretty(amount).shortVariant();
          const fullAmount = formatFullAmount(amount);

          return (
            <Fragment key={donation.id}>
              <TableRow
                data-status={String(donation.status ?? "").toLowerCase()}
                className={cn(
                  freshIds.includes(String(donation.id)) && "tx-row-live",
                )}
              >
                <TableCell className="font-mono font-medium tabular-nums">
                  <span className="inline-flex items-baseline gap-2">
                    {showUsd && (
                      <span className="text-muted-foreground">
                        {formatUsdAmount(usdAmount)}
                      </span>
                    )}
                    <CopyableValue
                      value={fullAmount}
                      tooltip={
                        shortAmount !== String(amount)
                          ? `${fullAmount} ${donation.currency_symbol ?? ""}`.trim()
                          : undefined
                      }
                    >
                      {shortAmount}
                    </CopyableValue>
                  </span>
                </TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <CurrencyIcon symbol={donation.currency_symbol} />
                    {donation.currency_symbol}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span>{donation.comments?.length || 0}</span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        if (expandedRow !== donation.id) {
                          onLoadComments?.(donation.id);
                        }
                        setExpandedRow(
                          expandedRow === donation.id ? null : donation.id,
                        );
                      }}
                      aria-label="Toggle comments"
                    >
                      <MessageSquare />
                    </Button>
                  </div>
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatDate(donation.event_timestamp)}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    status={donation.status}
                    label={
                      t(`status.${donation.status}`) ||
                      donation.status ||
                      "Unknown"
                    }
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => onCopyLink(projectUid)}
                          aria-label="Copy donation link"
                        >
                          <Copy />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {copiedLink === projectUid
                          ? "Copied"
                          : "Copy donation link"}
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => onShare?.(projectUid)}
                          aria-label="Share donation link"
                        >
                          <Share2 />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Share donation link</TooltipContent>
                    </Tooltip>
                  </div>
                </TableCell>
              </TableRow>
              {expandedRow === donation.id && (
                <TableRow>
                  <TableCell colSpan={6} className="bg-muted/50">
                    <div className="space-y-2 p-4">
                      <h4 className="text-sm font-medium">Comments</h4>
                      {donation.comments === undefined ? (
                        <p className="text-sm text-muted-foreground">
                          Loading comments...
                        </p>
                      ) : donation.comments.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No comments yet
                        </p>
                      ) : (
                        (donation.comments || []).map((comment) => (
                          <div
                            key={comment.id}
                            className="rounded-lg border border-border bg-card p-3"
                          >
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <span className="text-sm font-medium">
                                {comment.user_name || "Anonymous"}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(comment.inserted_at).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm">{comment.comment}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}

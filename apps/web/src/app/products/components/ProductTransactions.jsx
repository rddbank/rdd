"use client";

import { ArrowLeft, Plus } from "lucide-react";
import { useState } from "react";
import { CopyableValue } from "@/components/copyable-value";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { TableDensityToggle } from "@/components/ui/table-density-toggle";
import { truncateAddress } from "@/components/utils/tools";
import { cn } from "@/lib/utils";
import { useLiveTransactions } from "@/src/hooks/useLiveTransactions";
import { useTableSort } from "@/src/hooks/useTableSort";
import { makeLiveProductTransaction } from "@/src/lib/mock/live";
import { ProductStatistics } from "./ProductStatistics";

export function ProductTransactions({ product, onBack, onCreateTransaction }) {
  const transactions = product?.transactions || [];
  const [compact, setCompact] = useState(false);
  const { transactions: liveTransactions, freshIds } = useLiveTransactions(
    transactions,
    {
      key: product?.product_uid,
      create: () => makeLiveProductTransaction(product),
      successStatus: "completed",
    },
  );
  const { sortedRows, sortProps } = useTableSort(liveTransactions, {
    id: (transaction) => transaction.id ?? "",
    wallet: (transaction) => transaction.walletAddress ?? "",
    amount: (transaction) => Number(transaction.amount) || 0,
    status: (transaction) => transaction.status ?? "",
    date: (transaction) => new Date(transaction.createdAt).getTime() || 0,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-lg font-semibold">{product?.title}</h2>
            <p className="text-sm text-muted-foreground">
              Price: {product?.price} | Quantity: {product?.quantity}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <TableDensityToggle compact={compact} onCompactChange={setCompact} />
          <Button onClick={onCreateTransaction}>
            <Plus className="mr-2 h-4 w-4" />
            Create Transaction
          </Button>
        </div>
      </div>

      <ProductStatistics product={product} />

      <ScrollArea className="table-scroll table-flat">
        {liveTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-8">
            <div className="mb-4 text-sm text-muted-foreground">
              No transactions yet for this product
            </div>
            <Button onClick={onCreateTransaction}>
              <Plus className="mr-2 h-4 w-4" />
              Create First Transaction
            </Button>
          </div>
        ) : (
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
                  <TableColumnHeader
                    label="Transaction ID"
                    {...sortProps("id")}
                  />
                </TableHead>
                <TableHead>
                  <TableColumnHeader
                    label="Wallet Address"
                    {...sortProps("wallet")}
                  />
                </TableHead>
                <TableHead className="text-right">
                  <TableColumnHeader
                    label="Amount"
                    iconSide="start"
                    {...sortProps("amount")}
                  />
                </TableHead>
                <TableHead>
                  <TableColumnHeader label="Status" {...sortProps("status")} />
                </TableHead>
                <TableHead>
                  <TableColumnHeader label="Date" {...sortProps("date")} />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedRows.map((transaction) => (
                <TableRow
                  key={transaction.id}
                  data-status={String(transaction.status ?? "").toLowerCase()}
                  className={cn(
                    freshIds.includes(String(transaction.id)) && "tx-row-live",
                    freshIds.includes(String(transaction.id)) &&
                      String(transaction.status).toLowerCase() === "created" &&
                      "tx-row-enter",
                  )}
                >
                  <TableCell className="font-mono tabular-nums">
                    <CopyableValue value={transaction.id}>
                      {transaction.id || "-"}
                    </CopyableValue>
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">
                    <CopyableValue value={transaction.walletAddress}>
                      {truncateAddress(transaction.walletAddress)}
                    </CopyableValue>
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    <CopyableValue value={transaction.amount}>
                      {transaction.amount}
                    </CopyableValue>
                  </TableCell>
                  <TableCell>
                    <span
                      key={String(transaction.status)}
                      className={cn(
                        "inline-flex",
                        freshIds.includes(String(transaction.id)) &&
                          String(transaction.status).toLowerCase() !==
                            "created" &&
                          "status-change-enter",
                      )}
                    >
                      <StatusBadge status={transaction.status} />
                    </span>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </ScrollArea>
    </div>
  );
}

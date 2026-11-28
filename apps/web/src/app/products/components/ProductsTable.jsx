"use client";

import { Copy, Edit, Plus, Trash2 } from "lucide-react";
import { CopyableValue } from "@/components/copyable-value";
import { Button } from "@/components/ui/button";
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
import { truncateAddress } from "@/components/utils/tools";
import { cn } from "@/lib/utils";
import { useTableSort } from "@/src/hooks/useTableSort";

export function ProductsTable({
  products,
  onEdit,
  onDelete,
  onSelect,
  onCreateTransaction,
  onDuplicate,
  compact = false,
}) {
  const { sortedRows, sortProps } = useTableSort(products, {
    title: (product) => product.title ?? "",
    price: (product) => Number(product.price) || 0,
    quantity: (product) => Number(product.quantity) || 0,
    wallet: (product) => product.wallet_address ?? "",
    date: (product) => new Date(product.created_at).getTime() || 0,
  });

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      if (Number.isNaN(date.getTime())) return "-";
      return date.toLocaleDateString();
    } catch {
      return "-";
    }
  };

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
            <TableColumnHeader label="Title" {...sortProps("title")} />
          </TableHead>
          <TableHead>
            <TableColumnHeader label="Price" {...sortProps("price")} />
          </TableHead>
          <TableHead>
            <TableColumnHeader label="Quantity" {...sortProps("quantity")} />
          </TableHead>
          <TableHead>
            <TableColumnHeader
              label="Wallet Address"
              {...sortProps("wallet")}
            />
          </TableHead>
          <TableHead>
            <TableColumnHeader label="Date" {...sortProps("date")} />
          </TableHead>
          <TableHead className="w-40 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedRows.map((product) => (
          <TableRow key={product.product_uid}>
            <TableCell className="font-medium">
              <button
                type="button"
                onClick={() => onSelect(product)}
                className="cursor-pointer hover:underline"
              >
                {product.title}
              </button>
            </TableCell>
            <TableCell className="font-mono tabular-nums">
              <CopyableValue value={product.price}>
                {product.price}
              </CopyableValue>
            </TableCell>
            <TableCell className="font-mono tabular-nums">
              {product.quantity}
            </TableCell>
            <TableCell className="font-mono tabular-nums">
              <CopyableValue value={product.wallet_address}>
                {truncateAddress(product.wallet_address)}
              </CopyableValue>
            </TableCell>
            <TableCell className="tabular-nums">
              {formatDate(product.created_at)}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onCreateTransaction(product)}
                    >
                      <Plus />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Create transaction</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDuplicate(product)}
                    >
                      <Copy />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Duplicate product</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(product)}
                    >
                      <Edit />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Edit product</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(product)}
                    >
                      <Trash2 />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete product</TooltipContent>
                </Tooltip>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

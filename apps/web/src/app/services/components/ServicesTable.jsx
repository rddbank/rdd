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

export function ServicesTable({
  services,
  onEdit,
  onDelete,
  onSelect,
  onCreateTransaction,
  onDuplicate,
  compact = false,
}) {
  const { sortedRows, sortProps } = useTableSort(services, {
    title: (service) => service.title ?? "",
    price: (service) => Number(service.price) || 0,
    wallet: (service) => service.wallet_address ?? "",
    date: (service) => new Date(service.created_at).getTime() || 0,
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
        {sortedRows.map((service) => (
          <TableRow key={service.service_uid}>
            <TableCell className="font-medium">
              <button
                type="button"
                onClick={() => onSelect(service)}
                className="cursor-pointer hover:underline"
              >
                {service.title}
              </button>
            </TableCell>
            <TableCell className="font-mono tabular-nums">
              <CopyableValue value={service.price}>
                {service.price}
              </CopyableValue>
            </TableCell>
            <TableCell className="font-mono tabular-nums">
              <CopyableValue value={service.wallet_address}>
                {truncateAddress(service.wallet_address)}
              </CopyableValue>
            </TableCell>
            <TableCell className="tabular-nums">
              {formatDate(service.created_at)}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onCreateTransaction(service)}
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
                      onClick={() => onDuplicate(service)}
                    >
                      <Copy />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Duplicate service</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(service)}
                    >
                      <Edit />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Edit service</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(service)}
                    >
                      <Trash2 />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete service</TooltipContent>
                </Tooltip>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

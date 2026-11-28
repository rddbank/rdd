"use client";

import { Code2, Copy, Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { cn } from "@/lib/utils";
import { useTableSort } from "@/src/hooks/useTableSort";

const TYPE_LABELS = {
  payment_link: "Payment link",
  pay_button: "Pay button",
  paywall: "Paywall",
  subscription: "Subscription",
};

const TYPE_VARIANTS = {
  payment_link: "secondary",
  pay_button: "default",
  paywall: "outline",
  subscription: "secondary",
};

export function widgetTypeLabel(type) {
  return TYPE_LABELS[type] || type || "—";
}

function formatPrice(widget) {
  if (widget.amount == null || widget.amount === "") return "Custom amount";
  const currency = widget.currency_symbol ? ` ${widget.currency_symbol}` : "";
  return `${widget.amount}${currency}`;
}

export function WidgetsTable({
  widgets,
  onEdit,
  onDelete,
  onEmbed,
  onCopyLink,
  compact = false,
}) {
  const { sortedRows, sortProps } = useTableSort(widgets, {
    title: (widget) => widget.title ?? widget.widget_uid ?? "",
    type: (widget) => widgetTypeLabel(widget.type),
    price: (widget) => Number(widget.amount) || 0,
    date: (widget) => new Date(widget.created_at).getTime() || 0,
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
            <TableColumnHeader label="Type" {...sortProps("type")} />
          </TableHead>
          <TableHead>
            <TableColumnHeader label="Price" {...sortProps("price")} />
          </TableHead>
          <TableHead>Billing</TableHead>
          <TableHead>
            <TableColumnHeader label="Created" {...sortProps("date")} />
          </TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="w-44 text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedRows.map((widget) => (
          <TableRow key={widget.widget_uid}>
            <TableCell className="font-medium">
              <button
                type="button"
                onClick={() => onEmbed(widget)}
                className="cursor-pointer hover:underline"
              >
                {widget.title || widget.widget_uid}
              </button>
              {widget.project_name && (
                <div className="text-xs text-muted-foreground">
                  {widget.project_name}
                </div>
              )}
            </TableCell>
            <TableCell>
              <Badge variant={TYPE_VARIANTS[widget.type] || "secondary"}>
                {widgetTypeLabel(widget.type)}
              </Badge>
            </TableCell>
            <TableCell className="font-mono tabular-nums">
              {formatPrice(widget)}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {widget.type === "subscription"
                ? `every ${widget.billing_period || "—"}`
                : "—"}
            </TableCell>
            <TableCell className="tabular-nums">
              {formatDate(widget.created_at)}
            </TableCell>
            <TableCell>
              <Badge variant={widget.is_active ? "secondary" : "outline"}>
                {widget.is_active ? "Active" : "Inactive"}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEmbed(widget)}
                    >
                      <Code2 />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Embed & link</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onCopyLink(widget)}
                    >
                      <Copy />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Copy payment link</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(widget)}
                    >
                      <Edit />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Edit widget</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(widget)}
                    >
                      <Trash2 />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete widget</TooltipContent>
                </Tooltip>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

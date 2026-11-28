"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SORT_ICONS = {
  asc: ArrowUp,
  desc: ArrowDown,
};

export function TableColumnHeader({
  label,
  sort,
  onSort,
  className,
  iconSide = "end",
}) {
  const Icon = SORT_ICONS[sort] || ChevronsUpDown;

  const icon = (
    <Icon
      className={cn(
        "size-3.5 shrink-0 transition-opacity",
        sort
          ? "text-foreground opacity-100"
          : "text-muted-foreground/70 opacity-0 group-hover/col:opacity-100 group-focus-visible/col:opacity-100",
      )}
    />
  );

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onSort}
      data-slot="table-column-header"
      data-sorted={sort || undefined}
      aria-label={label}
      className={cn(
        "group/col w-fit rounded-lg border-0 px-0 text-muted-foreground hover:bg-transparent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
    >
      {iconSide === "start" && icon}
      <span className="truncate">{label}</span>
      {iconSide === "end" && icon}
    </Button>
  );
}

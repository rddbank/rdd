"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { TableDensityToggle } from "@/components/ui/table-density-toggle";

export function ServicesToolbar({
  searchValue,
  onSearchChange,
  count,
  compact,
  onCompactChange,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-56">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search services..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-14"
        />
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          {count || 0}
        </div>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <TableDensityToggle
          compact={compact}
          onCompactChange={onCompactChange}
        />
      </div>
    </div>
  );
}

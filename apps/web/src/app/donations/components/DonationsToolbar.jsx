"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { TableDensityToggle } from "@/components/ui/table-density-toggle";

export function DonationsToolbar({
  searchValue,
  onSearchChange,
  count,
  compact,
  onCompactChange,
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center gap-2">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search donations..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="shrink-0 text-sm text-muted-foreground">
          {count} {count === 1 ? "donation" : "donations"}
        </div>
      </div>

      <TableDensityToggle compact={compact} onCompactChange={onCompactChange} />
    </div>
  );
}

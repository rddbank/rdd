import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const HEADER_WIDTHS = [72, 56, 88, 52, 64, 96, 72, 52, 40];
const CELL_WIDTHS = [
  "82%",
  "58%",
  "72%",
  "44%",
  "60%",
  "78%",
  "70%",
  "48%",
  "36%",
];

function buildCells(count, widths) {
  return Array.from({ length: count }, (_, i) => ({
    id: `cell-${i}`,
    width: widths[i % widths.length],
  }));
}

export function TableSkeleton({
  rows = 8,
  columns = 6,
  compact = false,
  className,
}) {
  const headerCells = buildCells(columns, HEADER_WIDTHS);
  const bodyCells = buildCells(columns, CELL_WIDTHS);
  const rowKeys = Array.from({ length: rows }, (_, i) => `row-${i}`);

  return (
    <div className={cn("w-full", className)} aria-hidden="true">
      <div className="flex h-10 items-center gap-4 border-b px-1">
        {headerCells.map((cell) => (
          <div key={cell.id} className="flex min-w-0 flex-1 items-center">
            <Skeleton
              className="h-8 rounded-lg"
              style={{ width: cell.width }}
            />
          </div>
        ))}
      </div>

      {rowKeys.map((rowKey) => (
        <div
          key={rowKey}
          className={cn(
            "flex items-center gap-4 border-b px-3 last:border-0",
            compact
              ? "h-(--table-row-height-compact)"
              : "h-(--table-row-height)",
          )}
        >
          {bodyCells.map((cell, index) => (
            <div
              key={cell.id}
              className={cn(
                "flex min-w-0 items-center",
                index === 0 ? "flex-[2]" : "flex-1",
              )}
            >
              <Skeleton
                className="h-3.5 rounded-sm"
                style={{ width: cell.width }}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

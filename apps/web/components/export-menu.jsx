"use client";

import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/src/hooks/useTranslations";

const FORMATS = ["csv", "json", "xlsx", "jpg", "png"];

export function ExportMenu({
  columns,
  rows = [],
  filename,
  title,
  disabled,
  size = "sm",
}) {
  const { t } = useTranslations();
  const [busy, setBusy] = useState(false);
  const empty = !rows.length;

  const run = async (format) => {
    if (busy) return;
    setBusy(true);
    try {
      // Export helpers are only needed on click; keep them out of the page bundle.
      const { exportData } = await import("@/src/lib/export");
      await exportData({ format, columns, rows, filename, title });
    } finally {
      setBusy(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size={size}
          disabled={disabled || empty || busy}
          title={empty ? t("export.empty") : undefined}
          className={cn(size === "default" && "h-8")}
        >
          {busy ? <Loader2 className="animate-spin" /> : <Download />}
          {t("export.title")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-32">
        {FORMATS.map((format) => (
          <DropdownMenuItem key={format} onSelect={() => run(format)}>
            {t(`export.${format}`)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

"use client";

import {
  CheckCircle2,
  CircleDashed,
  Hourglass,
  LoaderCircle,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { getStatusClass } from "@/components/utils/tools";
import { cn } from "@/lib/utils";

const STATUS_ICONS = {
  created: CircleDashed,
  pending: Hourglass,
  processing: LoaderCircle,
  success: CheckCircle2,
  confirmed: CheckCircle2,
  completed: CheckCircle2,
  failed: XCircle,
};

export function StatusBadge({ status, label, className }) {
  const key = String(status || "").toLowerCase();
  const Icon = STATUS_ICONS[key];

  return (
    <Badge
      variant="outline"
      className={cn(
        "border-0 transition-all duration-300",
        getStatusClass(key),
        className,
      )}
    >
      {Icon && <Icon />}
      {label ?? status ?? "-"}
    </Badge>
  );
}

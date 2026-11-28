"use client";

import { Rows2, Rows3 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "@/src/hooks/useTranslations";

export function TableDensityToggle({ compact = false, onCompactChange }) {
  const { t } = useTranslations();

  return (
    <Tabs
      value={compact ? "compact" : "normal"}
      onValueChange={(value) => onCompactChange?.(value === "compact")}
      className="shrink-0"
    >
      <TabsList>
        <TabsTrigger
          value="normal"
          aria-label={t("transactions.normal")}
          className="text-muted-foreground hover:text-foreground data-[state=active]:text-foreground"
        >
          <Rows3 />
        </TabsTrigger>
        <TabsTrigger
          value="compact"
          aria-label={t("transactions.compact")}
          className="text-muted-foreground hover:text-foreground data-[state=active]:text-foreground"
        >
          <Rows2 />
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useDisplayCurrency } from "@/src/hooks/useDisplayCurrency";
import { useTranslations } from "@/src/hooks/useTranslations";

const MODES = [
  { value: "crypto", label: "footer.crypto" },
  { value: "usd", label: null },
];

export function CurrencySwitch({ className }) {
  const { mode, setMode } = useDisplayCurrency();
  const { t } = useTranslations();

  return (
    <Tabs
      value={mode}
      onValueChange={setMode}
      className={cn("shrink-0", className)}
      aria-label={t("footer.displayCurrency")}
    >
      <TabsList size="sm">
        {MODES.map(({ value, label }) => (
          <TabsTrigger key={value} value={value} size="sm">
            {label ? t(label) : "USD"}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

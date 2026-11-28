"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/src/hooks/useTranslations";

const THEMES = [
  { value: "light", icon: Sun, label: "sidebar.light" },
  { value: "dark", icon: Moon, label: "sidebar.dark" },
  { value: "system", icon: Monitor, label: "sidebar.system" },
];

export function ThemeSwitch({ className }) {
  const { t } = useTranslations();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const activeTheme = mounted ? theme || "system" : null;

  return (
    <Tabs
      value={activeTheme}
      onValueChange={setTheme}
      className={cn("shrink-0", className)}
      aria-label={t("sidebar.theme")}
    >
      <TabsList size="sm">
        {THEMES.map(({ value, icon: Icon, label }) => (
          <TabsTrigger
            key={value}
            value={value}
            size="sm"
            icon
            aria-label={t(label)}
            title={t(label)}
          >
            <Icon />
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

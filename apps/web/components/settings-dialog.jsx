"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/src/hooks/useTranslations";

const THEMES = [
  { value: "light", icon: Sun, label: "sidebar.light" },
  { value: "dark", icon: Moon, label: "sidebar.dark" },
  { value: "system", icon: Monitor, label: "sidebar.system" },
];

export function SettingsDialog({ open, onOpenChange }) {
  const { t, currentLocale, languages, changeLanguage } = useTranslations();
  const { theme, setTheme } = useTheme();
  const themeValue = theme || "system";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <DialogHeader className="border-b p-4">
          <DialogTitle>{t("settings.title")}</DialogTitle>
          <DialogDescription>{t("settings.description")}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="general" className="gap-3 p-4">
          <TabsList className="w-full">
            <TabsTrigger value="general">{t("settings.general")}</TabsTrigger>
            <TabsTrigger value="appearance">
              {t("settings.appearance")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium">
                  {t("settings.language")}
                </div>
                <div className="text-xs text-muted-foreground">
                  {t("settings.languageHint")}
                </div>
              </div>
              <Select value={currentLocale} onValueChange={changeLanguage}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {languages.map((language) => (
                    <SelectItem key={language.code} value={language.code}>
                      {language.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="appearance">
            <div className="text-sm font-medium">{t("settings.theme")}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              {t("settings.themeHint")}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {THEMES.map(({ value, icon: Icon, label }) => {
                const isActive = themeValue === value;

                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setTheme(value)}
                    className={cn(
                      "relative flex flex-col items-center gap-2 rounded-lg border p-3 text-xs transition-colors",
                      isActive
                        ? "border-foreground/15 bg-muted/50 text-foreground"
                        : "border-border text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    {t(label)}
                    {isActive && (
                      <Check className="absolute top-2 right-2 size-3.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

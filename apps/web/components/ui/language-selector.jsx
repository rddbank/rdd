"use client";

import { Globe, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslations } from "@/src/hooks/useTranslations";

export function LanguageSelector({
  className = "",
  showIcon = false,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}) {
  const {
    currentLocale,
    changeLanguage,
    languages: availableLanguages,
  } = useTranslations();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  function setOpen(next) {
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  }

  const currentLanguage = useMemo(() => {
    return (
      availableLanguages.find((lang) => lang.code === currentLocale) ||
      availableLanguages[0]
    );
  }, [currentLocale, availableLanguages]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return availableLanguages;
    return availableLanguages.filter(
      (l) =>
        l.name?.toLowerCase().includes(q) ||
        l.subtitle?.toLowerCase().includes(q) ||
        l.code?.toLowerCase().includes(q),
    );
  }, [availableLanguages, query]);

  function handleSelect(lang) {
    changeLanguage(lang.code);
    close();
  }

  function openDialog(e) {
    e?.stopPropagation();
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setQuery("");
  }

  return (
    <>
      {!hideTrigger && (
        <Button
          variant="ghost"
          onClick={openDialog}
          className={`inline-flex items-center gap-2 text-sm [&_svg]:size-4 ${className}`}
        >
          {showIcon && <Globe className="size-4" />}
          <span>{currentLanguage?.name || "Language"}</span>
        </Button>
      )}

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) close();
          else setOpen(true);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="h-150 max-h-[80vh] max-w-md gap-0 overflow-hidden p-0"
          onPointerDownOutside={() => {
            close();
          }}
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          <DialogTitle className="sr-only">Select language</DialogTitle>
          <DialogDescription className="sr-only">
            Choose an interface language from the list
          </DialogDescription>

          <div className="flex h-full flex-col">
            <div className="flex shrink-0 items-center justify-between border-b p-4">
              <h3 className="text-lg font-semibold">Select language</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={close}
                className="shrink-0"
              >
                <X className="size-5" />
              </Button>
            </div>

            <div className="shrink-0 px-4 py-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search language"
                  className="w-full pl-10"
                />
              </div>
            </div>

            <ScrollArea className="min-h-0 flex-1">
              <ul className="space-y-2 px-4 pb-6">
                {filtered.map((lang) => (
                  <li key={lang.code}>
                    <button
                      type="button"
                      onClick={() => handleSelect(lang)}
                      className={`flex w-full flex-col rounded-2xl p-3 text-left ${
                        currentLanguage?.code === lang.code
                          ? "bg-muted"
                          : "hover:bg-muted"
                      }`}
                    >
                      <span className="text-base font-medium">{lang.name}</span>
                      {lang.subtitle && (
                        <span className="text-sm text-muted-foreground">
                          {lang.subtitle}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

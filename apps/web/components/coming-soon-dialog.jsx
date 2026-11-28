"use client";

import { SocialLinks } from "@/components/social-links";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslations } from "@/src/hooks/useTranslations";

export function ComingSoonDialog({ open, onOpenChange, section }) {
  const { t } = useTranslations();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-sm">
        <DialogHeader className="px-4 py-4">
          <DialogTitle>{t("comingSoon.title")}</DialogTitle>
          <DialogDescription>
            {section ? `${section}. ` : ""}
            {t("comingSoon.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="px-4 pt-0 pb-4">
          <SocialLinks variant="buttons" labels={["Telegram", "X"]} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

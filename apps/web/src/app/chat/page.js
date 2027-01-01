"use client";

import { ShieldAlert } from "lucide-react";
import { ChatAI } from "@/components/chat-ai";
import PageReveal from "@/components/page-reveal";
import { usePermissions } from "@/src/hooks/usePermissions";
import { useTranslations } from "@/src/hooks/useTranslations";

export default function ChatPage() {
  const { t } = useTranslations();
  const { canAnyAdmin, loading } = usePermissions();

  if (loading) {
    return (
      <PageReveal>
        <p className="py-12 text-center text-sm text-muted-foreground">
          {t("admin.loading")}
        </p>
      </PageReveal>
    );
  }

  if (!canAnyAdmin) {
    return (
      <PageReveal>
        <div className="flex h-full min-h-0 flex-1 items-center justify-center py-12 text-center">
          <div className="flex max-w-xs flex-col items-center gap-2">
            <ShieldAlert className="size-8 text-muted-foreground" />
            <h2 className="text-base font-medium">{t("admin.noAccess")}</h2>
            <p className="text-sm text-muted-foreground">
              {t("admin.noAccessHint")}
            </p>
          </div>
        </div>
      </PageReveal>
    );
  }

  return (
    <PageReveal>
      <ChatAI />
    </PageReveal>
  );
}

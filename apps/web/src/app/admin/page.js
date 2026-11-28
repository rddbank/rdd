"use client";

import { ShieldAlert } from "lucide-react";
import PageReveal from "@/components/page-reveal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DatabaseSettings,
  McpServer,
  UsersPermissions,
} from "@/src/app/admin/components";
import { usePermissions } from "@/src/hooks/usePermissions";
import { useTranslations } from "@/src/hooks/useTranslations";
import { PERMISSION_RESOURCES } from "@/src/lib/permissions";

export default function AdminPage() {
  const { t } = useTranslations();
  const { admin, can, canAnyAdmin, loading } = usePermissions();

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

  const showDatabase = can("settings", "read") || can("settings", "update");
  const showUsers =
    can("users", "read") ||
    can("users", "create") ||
    can("users", "update") ||
    can("users", "delete");
  const showMcp =
    admin || PERMISSION_RESOURCES.some((resource) => can(resource, "read"));

  const defaultTab = showDatabase ? "database" : showUsers ? "users" : "mcp";

  return (
    <PageReveal>
      <Tabs defaultValue={defaultTab} className="flex min-h-0 flex-1 flex-col">
        <TabsList className="w-fit">
          {showDatabase && (
            <TabsTrigger value="database">
              {t("admin.database.title")}
            </TabsTrigger>
          )}
          {showUsers && (
            <TabsTrigger value="users">{t("admin.users.title")}</TabsTrigger>
          )}
          {showMcp && (
            <TabsTrigger value="mcp">{t("admin.mcp.title")}</TabsTrigger>
          )}
        </TabsList>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
          {showDatabase && (
            <TabsContent value="database" className="mt-0">
              <DatabaseSettings canUpdate={can("settings", "update")} />
            </TabsContent>
          )}
          {showUsers && (
            <TabsContent value="users" className="mt-0">
              <UsersPermissions
                canCreate={can("users", "create")}
                canUpdate={can("users", "update")}
                canDelete={can("users", "delete")}
              />
            </TabsContent>
          )}
          {showMcp && (
            <TabsContent value="mcp" className="mt-0">
              <McpServer />
            </TabsContent>
          )}
        </div>
      </Tabs>
    </PageReveal>
  );
}

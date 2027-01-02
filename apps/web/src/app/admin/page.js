"use client";

import { ShieldAlert } from "lucide-react";
import PageReveal from "@/components/page-reveal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AISettings,
  ApiKeys,
  DatabaseSettings,
  McpServer,
  PlatformSettings,
  UsersPermissions,
  Versions,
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
  const showPlatform = can("settings", "read") || can("settings", "update");
  const showApiKeys = can("settings", "read") || can("settings", "update");
  const showUsers =
    can("users", "read") ||
    can("users", "create") ||
    can("users", "update") ||
    can("users", "delete");
  const showMcp =
    admin || PERMISSION_RESOURCES.some((resource) => can(resource, "read"));
  const showAi = can("settings", "read") || can("settings", "update");
  const showVersions = can("settings", "read") || can("settings", "update");

  const defaultTab = showDatabase
    ? "platform"
    : showApiKeys
      ? "apikeys"
      : showUsers
        ? "users"
        : showVersions
          ? "versions"
          : "mcp";

  return (
    <PageReveal>
      <Tabs defaultValue={defaultTab} className="flex min-h-0 flex-1 flex-col">
        <TabsList className="w-fit">
          {showPlatform && (
            <TabsTrigger value="platform">
              {t("admin.platform.title")}
            </TabsTrigger>
          )}
          {showDatabase && (
            <TabsTrigger value="database">
              {t("admin.database.title")}
            </TabsTrigger>
          )}
          {showApiKeys && (
            <TabsTrigger value="apikeys">
              {t("admin.apiKeys.title")}
            </TabsTrigger>
          )}
          {showUsers && (
            <TabsTrigger value="users">{t("admin.users.title")}</TabsTrigger>
          )}
          {showMcp && (
            <TabsTrigger value="mcp">{t("admin.mcp.title")}</TabsTrigger>
          )}
          {showAi && (
            <TabsTrigger value="ai">{t("admin.ai.title")}</TabsTrigger>
          )}
          {showVersions && (
            <TabsTrigger value="versions">
              {t("admin.versions.title")}
            </TabsTrigger>
          )}
        </TabsList>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
          {showPlatform && (
            <TabsContent value="platform" className="mt-0">
              <PlatformSettings canUpdate={can("settings", "update")} />
            </TabsContent>
          )}
          {showDatabase && (
            <TabsContent value="database" className="mt-0">
              <DatabaseSettings canUpdate={can("settings", "update")} />
            </TabsContent>
          )}
          {showApiKeys && (
            <TabsContent value="apikeys" className="mt-0">
              <ApiKeys
                canCreate={can("settings", "update")}
                canUpdate={can("settings", "update")}
                canDelete={can("settings", "update")}
              />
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
          {showAi && (
            <TabsContent value="ai" className="mt-0">
              <AISettings canUpdate={can("settings", "update")} />
            </TabsContent>
          )}
          {showVersions && (
            <TabsContent value="versions" className="mt-0">
              <Versions />
            </TabsContent>
          )}
        </div>
      </Tabs>
    </PageReveal>
  );
}

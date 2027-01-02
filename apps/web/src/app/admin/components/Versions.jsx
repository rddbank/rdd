"use client";

import { ChevronDown, ChevronRight, ExternalLink } from "lucide-react";
import { Fragment, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { useTranslations } from "@/src/hooks/useTranslations";

const BADGE_VARIANTS = {
  added: "secondary",
  changed: "outline",
  fixed: "default",
  removed: "destructive",
  security: "destructive",
};

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function groupChanges(changes) {
  const groups = new Map();
  for (const change of changes || []) {
    const key = change?.type || "added";
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  return [...groups.entries()];
}

export function Versions() {
  const { t } = useTranslations();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(() => new Set());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/version", { cache: "no-store" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body?.error || body?.reason || `HTTP ${res.status}`);
        setData(null);
        return false;
      }
      setData(body);
      return true;
    } catch (e) {
      setError(String(e));
      setData(null);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function toggle(version) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(version)) next.delete(version);
      else next.add(version);
      return next;
    });
  }

  const releases = data?.releases || [];
  const current = data?.current;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t("admin.versions.title")}</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              load().then((ok) => {
                if (ok) toast.success(t("admin.versions.refreshed"));
              });
            }}
            disabled={loading}
          >
            {t("admin.versions.refresh")}
          </Button>
        </div>
        <CardDescription>{t("admin.versions.description")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {loading && !data ? (
          <TableSkeleton rows={4} columns={4} />
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <>
            <dl className="grid gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">
                  {t("admin.versions.currentVersion")}
                </dt>
                <dd className="font-mono text-sm font-medium tabular-nums">
                  v{current || "—"}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">
                  {t("admin.versions.appVersion")}
                </dt>
                <dd className="font-mono text-sm tabular-nums">
                  {data?.app_version ? `v${data.app_version}` : "—"}
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">
                  {t("admin.versions.codename")}
                </dt>
                <dd className="text-sm">{data?.codename || "—"}</dd>
              </div>
            </dl>

            {releases.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {t("admin.versions.empty")}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-8" />
                      <TableHead>{t("admin.versions.version")}</TableHead>
                      <TableHead>{t("admin.versions.date")}</TableHead>
                      <TableHead>{t("admin.versions.releaseTitle")}</TableHead>
                      <TableHead>{t("admin.versions.updates")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {releases.map((release) => {
                      const expanded = open.has(release.version);
                      const isCurrent = release.version === current;
                      return (
                        <Fragment key={release.version}>
                          <TableRow>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => toggle(release.version)}
                                aria-label={t("admin.versions.toggle")}
                              >
                                {expanded ? (
                                  <ChevronDown className="size-4" />
                                ) : (
                                  <ChevronRight className="size-4" />
                                )}
                              </Button>
                            </TableCell>
                            <TableCell className="font-mono text-sm tabular-nums">
                              <span className="inline-flex items-center gap-2">
                                v{release.version}
                                {isCurrent && (
                                  <Badge variant="secondary">
                                    {t("admin.versions.current")}
                                  </Badge>
                                )}
                                {release.url && (
                                  <a
                                    href={release.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={t(
                                      "admin.versions.githubRelease",
                                    )}
                                    className="text-muted-foreground hover:text-foreground"
                                  >
                                    <ExternalLink className="size-3.5" />
                                  </a>
                                )}
                              </span>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {formatDate(release.date)}
                            </TableCell>
                            <TableCell className="text-sm">
                              {release.title || "—"}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {groupChanges(release.changes).map(
                                  ([type, count]) => (
                                    <Badge
                                      key={type}
                                      variant={
                                        BADGE_VARIANTS[type] || "outline"
                                      }
                                    >
                                      {t(`admin.versions.types.${type}`)} ·{" "}
                                      {count}
                                    </Badge>
                                  ),
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                          {expanded && (
                            <TableRow>
                              <TableCell />
                              <TableCell
                                colSpan={4}
                                className="bg-muted/30 text-sm"
                              >
                                <ul className="flex flex-col gap-1.5">
                                  {(release.changes || []).map((change, i) => (
                                    <li
                                      key={`${release.version}-${i}`}
                                      className="flex items-start gap-2"
                                    >
                                      <Badge
                                        variant={
                                          BADGE_VARIANTS[change.type] ||
                                          "outline"
                                        }
                                        className="mt-0.5 shrink-0"
                                      >
                                        {t(
                                          `admin.versions.types.${change.type || "added"}`,
                                        )}
                                      </Badge>
                                      <span>{change.text}</span>
                                    </li>
                                  ))}
                                  {!(release.changes || []).length && (
                                    <li className="text-muted-foreground">
                                      {t("admin.versions.noChanges")}
                                    </li>
                                  )}
                                </ul>
                              </TableCell>
                            </TableRow>
                          )}
                        </Fragment>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

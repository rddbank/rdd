"use client";

import { Copy, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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
import { useCopyToClipboard } from "@/src/hooks/useCopyToClipboard";
import { useTranslations } from "@/src/hooks/useTranslations";

const API = process.env.NEXT_PUBLIC_API_URL || "";
const ENDPOINT = `${API}/api/admin/mcp`;

const EXAMPLE_REQUEST = JSON.stringify(
  {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: "list_transactions", arguments: {} },
  },
  null,
  2,
);

export function McpServer() {
  const { t } = useTranslations();
  const copy = useCopyToClipboard();
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/list",
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || `HTTP ${res.status}`);
        setTools([]);
        return;
      }

      if (data?.error) {
        setError(data.error.message || "MCP error");
        setTools([]);
        return;
      }

      setTools(Array.isArray(data?.result?.tools) ? data.result.tools : []);
    } catch (e) {
      setError(String(e));
      setTools([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t("admin.mcp.title")}</CardTitle>
          <Badge variant="secondary">{t("admin.mcp.readOnly")}</Badge>
        </div>
        <CardDescription>{t("admin.mcp.description")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">
            {t("admin.mcp.endpoint")}
          </span>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-lg bg-muted px-3 py-2 font-mono text-xs">
              {ENDPOINT}
            </code>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => copy(ENDPOINT)}
              aria-label={t("admin.mcp.copyEndpoint")}
            >
              <Copy className="size-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("admin.mcp.authHint")}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-muted-foreground">
              {t("admin.mcp.tools")}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={load}
              disabled={loading}
              aria-label={t("admin.mcp.reload")}
            >
              <RefreshCw
                className={`size-4 ${loading ? "animate-spin" : ""}`}
              />
            </Button>
          </div>

          {loading ? (
            <TableSkeleton rows={4} columns={2} />
          ) : error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : tools.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t("admin.mcp.empty")}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("admin.mcp.tool")}</TableHead>
                    <TableHead>{t("admin.mcp.toolDescription")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tools.map((tool) => (
                    <TableRow key={tool.name}>
                      <TableCell className="font-mono text-xs whitespace-nowrap">
                        {tool.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {tool.description}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">
            {t("admin.mcp.example")}
          </span>
          <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs whitespace-pre-wrap">
            {EXAMPLE_REQUEST}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}

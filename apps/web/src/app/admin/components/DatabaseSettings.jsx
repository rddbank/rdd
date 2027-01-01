"use client";

import { useEffect, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { useTranslations } from "@/src/hooks/useTranslations";

const API = process.env.NEXT_PUBLIC_API_URL || "";

const EMPTY_FORM = {
  hostname: "",
  port: "",
  database: "",
  username: "",
  password: "",
  pool_size: "",
};

export function DatabaseSettings({ canUpdate }) {
  const { t } = useTranslations();
  const [form, setForm] = useState(EMPTY_FORM);
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testOk, setTestOk] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`${API}/api/admin/settings/database`);
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;

        if (!res.ok) {
          setError(data?.error || data?.reason || `HTTP ${res.status}`);
          return;
        }

        const db = data.database || {};
        setSource(db.source || null);
        setForm({
          hostname: db.hostname ?? "",
          port: db.port ?? "",
          database: db.database ?? "",
          username: db.username ?? "",
          password: db.password ?? "",
          pool_size: db.pool_size ?? "",
        });
      } catch (e) {
        if (!cancelled) setError(String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setTestOk(null);
  }

  function buildPayload() {
    return {
      database: {
        hostname: form.hostname,
        port: Number(form.port) || undefined,
        database: form.database,
        username: form.username,
        password: form.password,
        pool_size: Number(form.pool_size) || undefined,
      },
    };
  }

  async function handleTest(event) {
    event.preventDefault();
    setTesting(true);
    setError(null);
    setTestOk(null);

    try {
      const res = await fetch(`${API}/api/admin/settings/database/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setTestOk(false);
        setError(data?.reason || data?.error || `HTTP ${res.status}`);
        return;
      }

      setTestOk(true);
      toast.success(t("admin.database.testOk"));
    } catch (e) {
      setTestOk(false);
      setError(String(e));
    } finally {
      setTesting(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch(`${API}/api/admin/settings/database`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.reason || data?.error || `HTTP ${res.status}`);
        return;
      }

      const db = data.database || {};
      setSource(db.source || null);
      toast.success(t("admin.database.saved"));
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    { key: "hostname", label: t("admin.database.hostname"), required: true },
    { key: "port", label: t("admin.database.port"), type: "number" },
    { key: "database", label: t("admin.database.database"), required: true },
    { key: "username", label: t("admin.database.username"), required: true },
    {
      key: "password",
      label: t("admin.database.password"),
      type: "password",
    },
    {
      key: "pool_size",
      label: t("admin.database.poolSize"),
      type: "number",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t("admin.database.title")}</CardTitle>
          {source && (
            <Badge variant={source === "override" ? "default" : "secondary"}>
              {t(`admin.database.source.${source}`)}
            </Badge>
          )}
        </div>
        <CardDescription>{t("admin.database.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">{t("admin.loading")}</p>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map(({ key, label, type, required }) => (
                <div key={key} className="flex flex-col gap-2">
                  <label
                    htmlFor={`db-${key}`}
                    className="text-sm text-muted-foreground"
                  >
                    {label}
                  </label>
                  <Input
                    id={`db-${key}`}
                    type={type || "text"}
                    value={form[key]}
                    onChange={(e) => setField(key, e.target.value)}
                    required={required}
                    disabled={!canUpdate || saving}
                    className="font-mono"
                  />
                </div>
              ))}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            {testOk === true && (
              <p className="text-sm text-success">
                {t("admin.database.testOk")}
              </p>
            )}

            {canUpdate && (
              <div className="flex items-center gap-3">
                <Button type="submit" size="sm" disabled={saving || testing}>
                  {saving
                    ? t("admin.database.saving")
                    : t("admin.database.save")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleTest}
                  disabled={saving || testing}
                >
                  {testing
                    ? t("admin.database.testing")
                    : t("admin.database.test")}
                </Button>
                <p className="text-xs text-muted-foreground">
                  {t("admin.database.restartHint")}
                </p>
              </div>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}

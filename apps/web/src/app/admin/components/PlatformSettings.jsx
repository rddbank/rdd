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
  domain_url: "",
  pay_url: "",
  ton_proof_domain: "",
};

const FIELDS = [
  {
    key: "domain_url",
    labelKey: "admin.platform.domainUrl",
    hintKey: "admin.platform.domainUrlHint",
    required: true,
  },
  {
    key: "pay_url",
    labelKey: "admin.platform.payUrl",
    hintKey: "admin.platform.payUrlHint",
  },
  {
    key: "ton_proof_domain",
    labelKey: "admin.platform.tonProofDomain",
    hintKey: "admin.platform.tonProofDomainHint",
  },
];

export function PlatformSettings({ canUpdate }) {
  const { t } = useTranslations();
  const [form, setForm] = useState(EMPTY_FORM);
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`${API}/api/admin/settings/platform`);
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;

        if (!res.ok) {
          setError(data?.error || data?.reason || `HTTP ${res.status}`);
          return;
        }

        const platform = data.platform || {};
        setSource(platform.source || null);
        setForm({
          domain_url: platform.domain_url ?? "",
          pay_url: platform.pay_url ?? "",
          ton_proof_domain: platform.ton_proof_domain ?? "",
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
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch(`${API}/api/admin/settings/platform`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: {
            domain_url: form.domain_url,
            pay_url: form.pay_url,
            ton_proof_domain: form.ton_proof_domain,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.reason || data?.error || `HTTP ${res.status}`);
        return;
      }

      const platform = data.platform || {};
      setSource(platform.source || null);
      toast.success(t("admin.platform.saved"));
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{t("admin.platform.title")}</CardTitle>
          {source && (
            <Badge variant={source === "override" ? "default" : "secondary"}>
              {t(`admin.platform.source.${source}`)}
            </Badge>
          )}
        </div>
        <CardDescription>{t("admin.platform.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">{t("admin.loading")}</p>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map(({ key, labelKey, hintKey, required }) => (
                <div key={key} className="flex flex-col gap-2">
                  <label
                    htmlFor={`platform-${key}`}
                    className="text-sm text-muted-foreground"
                  >
                    {t(labelKey)}
                  </label>
                  <Input
                    id={`platform-${key}`}
                    type="text"
                    value={form[key]}
                    onChange={(e) => setField(key, e.target.value)}
                    required={required}
                    disabled={!canUpdate || saving}
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground">{t(hintKey)}</p>
                </div>
              ))}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            {canUpdate && (
              <div>
                <Button type="submit" size="sm" disabled={saving}>
                  {saving
                    ? t("admin.platform.saving")
                    : t("admin.platform.save")}
                </Button>
              </div>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { Plus, RefreshCw, Trash2, Zap } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "@/src/hooks/useTranslations";

const API = process.env.NEXT_PUBLIC_API_URL || "";

// OpenAI-compatible providers; "custom" covers anything else with the same API.
const PROVIDERS = [
  { id: "openai", name: "OpenAI", baseUrl: "https://api.openai.com/v1" },
  {
    id: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
  },
  { id: "deepseek", name: "DeepSeek", baseUrl: "https://api.deepseek.com/v1" },
  { id: "groq", name: "Groq", baseUrl: "https://api.groq.com/openai/v1" },
  { id: "mistral", name: "Mistral", baseUrl: "https://api.mistral.ai/v1" },
  {
    id: "together",
    name: "Together AI",
    baseUrl: "https://api.together.xyz/v1",
  },
  {
    id: "google",
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
  },
  { id: "xai", name: "xAI", baseUrl: "https://api.x.ai/v1" },
  {
    id: "ollama",
    name: "Ollama (local)",
    baseUrl: "http://localhost:11434/v1",
  },
  {
    id: "lmstudio",
    name: "LM Studio (local)",
    baseUrl: "http://localhost:1234/v1",
  },
];

// The preset is derived from base_url: any URL outside the known presets is
// "custom" (still OpenAI-compatible).
function providerFor(baseUrl) {
  return PROVIDERS.find((p) => p.baseUrl === baseUrl)?.id || "custom";
}

export function AISettings({ canUpdate }) {
  const { t } = useTranslations();
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiKeySet, setApiKeySet] = useState(false);
  const [model, setModel] = useState("");
  const [models, setModels] = useState([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [temperature, setTemperature] = useState("");
  const [maxTokens, setMaxTokens] = useState("");
  const [instructions, setInstructions] = useState("");
  const [headers, setHeaders] = useState([]);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [loading, setLoading] = useState(true);

  const applySettings = useCallback((ai) => {
    setBaseUrl(ai.base_url || "");
    setModel(ai.model || "");
    setApiKeySet(Boolean(ai.api_key_set));
    setTemperature(ai.temperature ?? "");
    setMaxTokens(ai.max_tokens ?? "");
    setInstructions(ai.custom_instructions || "");
    setHeaders(
      Object.entries(ai.extra_headers || {}).map(([name, value]) => ({
        id: crypto.randomUUID(),
        name,
        value,
      })),
    );
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/admin/settings/ai`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return;
      applySettings(data.ai || {});
    } catch {
      // leave the form empty; the chat page reports ai_not_configured
    } finally {
      setLoading(false);
    }
  }, [applySettings]);

  const loadModels = useCallback(async () => {
    setModelsLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/settings/ai/models`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.models)) setModels(data.models);
      else toast.error(data?.reason || data?.error || `HTTP ${res.status}`);
    } catch (e) {
      toast.error(String(e));
    } finally {
      setModelsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  function handleProviderChange(value) {
    const preset = PROVIDERS.find((p) => p.id === value);
    if (preset?.baseUrl) setBaseUrl(preset.baseUrl);
  }

  function handleBaseUrlChange(value) {
    setBaseUrl(value);
  }

  function updateHeader(index, field, value) {
    setHeaders((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const extraHeaders = {};
      for (const row of headers) {
        const name = row.name.trim();
        if (name !== "") extraHeaders[name] = row.value;
      }

      const body = {
        ai: {
          provider: providerFor(baseUrl),
          base_url: baseUrl,
          model,
          temperature: temperature === "" ? "" : Number(temperature),
          max_tokens: maxTokens === "" ? "" : Number(maxTokens),
          custom_instructions: instructions,
          extra_headers: extraHeaders,
        },
      };
      // Empty key input keeps the stored key; typing a new one replaces it.
      if (apiKey.trim() !== "") body.ai.api_key = apiKey.trim();

      const res = await fetch(`${API}/api/admin/settings/ai`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data?.reason || data?.error || `HTTP ${res.status}`);
        return;
      }

      applySettings(data.ai || {});
      setApiKey("");
      toast.success(t("admin.chat.settingsSaved"));
      loadModels();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    try {
      const res = await fetch(`${API}/api/admin/settings/ai/test`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data?.reason || data?.error || `HTTP ${res.status}`);
        return;
      }

      toast.success(
        `${data?.test?.model || ""} · ${data?.test?.latency_ms ?? "?"} ms`,
      );
    } catch (e) {
      toast.error(String(e));
    } finally {
      setTesting(false);
    }
  }

  if (loading) return null;

  const fieldLabel = "text-xs font-medium text-muted-foreground";

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="text-base">{t("admin.ai.title")}</CardTitle>
        <CardDescription>{t("admin.ai.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-provider" className={fieldLabel}>
                {t("admin.ai.provider")}
              </label>
              <Select
                value={providerFor(baseUrl)}
                onValueChange={handleProviderChange}
                disabled={!canUpdate}
              >
                <SelectTrigger id="ai-provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">
                    {t("admin.ai.providerCustom")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-base-url" className={fieldLabel}>
                {t("admin.chat.baseUrl")}
              </label>
              <Input
                id="ai-base-url"
                value={baseUrl}
                onChange={(e) => handleBaseUrlChange(e.target.value)}
                placeholder="https://api.openai.com/v1"
                disabled={!canUpdate}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-api-key" className={fieldLabel}>
                {t("admin.chat.apiKey")}
                {apiKeySet && (
                  <span className="ml-1 text-muted-foreground/70">
                    ({t("admin.chat.apiKeySet")})
                  </span>
                )}
              </label>
              <Input
                id="ai-api-key"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={apiKeySet ? "••••••••" : "sk-..."}
                autoComplete="off"
                disabled={!canUpdate}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-model" className={fieldLabel}>
                {t("admin.chat.model")}
              </label>
              {models.length > 0 ? (
                <Select
                  value={model}
                  onValueChange={setModel}
                  disabled={!canUpdate}
                >
                  <SelectTrigger id="ai-model">
                    <SelectValue
                      placeholder={t("admin.chat.modelPlaceholder")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id="ai-model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={t("admin.chat.modelPlaceholder")}
                  disabled={!canUpdate}
                />
              )}
            </div>
          </div>

          <div className="flex items-end gap-2">
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor="ai-model-refresh" className={fieldLabel}>
                {t("admin.chat.loadModels")}
              </label>
              <Button
                id="ai-model-refresh"
                type="button"
                variant="outline"
                disabled={modelsLoading || !baseUrl}
                onClick={loadModels}
              >
                <RefreshCw
                  className={`size-4 ${modelsLoading ? "animate-spin" : ""}`}
                />
                {t("admin.chat.loadModels")}
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-temperature" className={fieldLabel}>
                {t("admin.ai.temperature")}
              </label>
              <Input
                id="ai-temperature"
                type="number"
                min="0"
                max="2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                placeholder={t("admin.ai.temperaturePlaceholder")}
                disabled={!canUpdate}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ai-max-tokens" className={fieldLabel}>
                {t("admin.ai.maxTokens")}
              </label>
              <Input
                id="ai-max-tokens"
                type="number"
                min="1"
                value={maxTokens}
                onChange={(e) => setMaxTokens(e.target.value)}
                placeholder={t("admin.ai.maxTokensPlaceholder")}
                disabled={!canUpdate}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="ai-instructions" className={fieldLabel}>
              {t("admin.ai.customInstructions")}
            </label>
            <Textarea
              id="ai-instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder={t("admin.ai.customInstructionsHint")}
              className="min-h-20"
              disabled={!canUpdate}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className={fieldLabel}>{t("admin.ai.extraHeaders")}</span>
            <p className="text-xs text-muted-foreground">
              {t("admin.ai.extraHeadersHint")}
            </p>
            <div className="flex flex-col gap-2">
              {headers.map((row) => (
                <div key={row.id} className="flex items-center gap-2">
                  <Input
                    value={row.name}
                    onChange={(e) =>
                      updateHeader(index, "name", e.target.value)
                    }
                    placeholder={t("admin.ai.headerName")}
                    className="w-56 font-mono text-xs"
                    disabled={!canUpdate}
                  />
                  <Input
                    value={row.value}
                    onChange={(e) =>
                      updateHeader(index, "value", e.target.value)
                    }
                    placeholder={t("admin.ai.headerValue")}
                    className="flex-1 font-mono text-xs"
                    disabled={!canUpdate}
                  />
                  {canUpdate && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        setHeaders((prev) => prev.filter((_, i) => i !== index))
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              ))}
              {canUpdate && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  onClick={() =>
                    setHeaders((prev) => [
                      ...prev,
                      { id: crypto.randomUUID(), name: "", value: "" },
                    ])
                  }
                >
                  <Plus className="size-4" />
                  {t("admin.ai.addHeader")}
                </Button>
              )}
            </div>
          </div>

          {canUpdate && (
            <div className="flex items-center gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? t("admin.chat.saving") : t("admin.chat.saveSettings")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={testing || !baseUrl || !model}
                onClick={handleTest}
                title={t("admin.ai.testHint")}
              >
                <Zap className={`size-4 ${testing ? "animate-pulse" : ""}`} />
                {testing ? t("admin.ai.testing") : t("admin.ai.testConnection")}
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

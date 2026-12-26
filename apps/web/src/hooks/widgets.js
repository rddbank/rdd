"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppWallet } from "./useAppWallet";
import { useProjects } from "./useProjects";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export const WIDGET_TYPES = [
  "payment_link",
  "pay_button",
  "paywall",
  "subscription",
];

export const BILLING_PERIODS = ["day", "week", "month", "year"];

const EMPTY_FORM = {
  type: "payment_link",
  title: "",
  description: "",
  amount: "",
  currencySymbol: "",
  billingPeriod: "month",
  successUrl: "",
  failedUrl: "",
  callbackUrl: "",
  contentUrl: "",
  isActive: true,
};

export function useWidgetsPage() {
  const wallet = useAppWallet();
  const {
    projects,
    setProjects,
    networks,
    networksMap,
    selectedProject,
    selectedNetwork,
    setSelectedProject,
    loadingProjects,
    loadingNetworks,
  } = useProjects(wallet);

  const [widgets, setWidgets] = useState([]);
  const [loadingWidgets, setLoadingWidgets] = useState(false);

  const [searchValue, setSearchValue] = useState("");
  const [sheetMode, setSheetMode] = useState(null);
  const [editingWidget, setEditingWidget] = useState(null);
  const [embedWidget, setEmbedWidget] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  const widgetsUrl = useMemo(() => {
    if (!wallet) return null;
    const params = new URLSearchParams({ wallet_address: wallet });
    if (selectedProject?.id)
      params.set("project_id", String(selectedProject.id));
    return `${API}/api/admin/widgets?${params.toString()}`;
  }, [wallet, selectedProject]);

  const loadWidgets = useCallback(async () => {
    if (!widgetsUrl) return;
    setLoadingWidgets(true);
    try {
      const res = await fetch(widgetsUrl);
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setWidgets(Array.isArray(data.widgets) ? data.widgets : []);
      } else {
        setWidgets([]);
      }
    } catch (e) {
      console.error(e);
      setWidgets([]);
    } finally {
      setLoadingWidgets(false);
    }
  }, [widgetsUrl]);

  useEffect(() => {
    loadWidgets();
  }, [loadWidgets]);

  const filteredWidgets = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return widgets;
    return widgets.filter(
      (w) =>
        w.title?.toLowerCase().includes(q) ||
        w.widget_uid?.toLowerCase().includes(q) ||
        w.project_name?.toLowerCase().includes(q),
    );
  }, [searchValue, widgets]);

  function openCreate() {
    setEditingWidget(null);
    setForm({ ...EMPTY_FORM });
    setError(null);
    setSheetMode("add");
  }

  function openEdit(widget) {
    setEditingWidget(widget);
    setForm({
      type: widget.type || "payment_link",
      title: widget.title || "",
      description: widget.description || "",
      amount: widget.amount != null ? String(widget.amount) : "",
      currencySymbol: widget.currency_symbol || "",
      billingPeriod: widget.billing_period || "month",
      successUrl: widget.success_url || "",
      failedUrl: widget.failed_url || "",
      callbackUrl: widget.callback_url || "",
      contentUrl: widget.content_url || "",
      isActive: widget.is_active !== false,
    });
    setError(null);
    setSheetMode("edit");
  }

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function buildPayload() {
    const payload = {
      type: form.type,
      title: form.title.trim() || null,
      description: form.description.trim() || null,
      amount: form.amount.trim() || null,
      currency_symbol: form.currencySymbol || null,
      billing_period: form.billingPeriod || null,
      success_url: form.successUrl.trim() || null,
      failed_url: form.failedUrl.trim() || null,
      callback_url: form.callbackUrl.trim() || null,
      content_url: form.contentUrl.trim() || null,
      is_active: form.isActive,
    };

    if (form.type !== "subscription") {
      payload.billing_period = null;
    }

    return payload;
  }

  async function createWidget() {
    setError(null);

    if (!selectedProject?.id) {
      setError("Project is required");
      return;
    }

    if (form.type === "subscription" && !form.amount.trim()) {
      setError("Amount is required for subscriptions");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch(`${API}/api/admin/widgets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildPayload(),
          project_id: selectedProject.id,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
        setError(first || data?.error || `HTTP ${res.status}`);
        return;
      }

      setSheetMode(null);
      await loadWidgets();
    } catch (e) {
      setError(String(e));
    } finally {
      setCreating(false);
    }
  }

  async function updateWidget() {
    setError(null);

    if (!editingWidget?.widget_uid) {
      setError("No widget selected");
      return;
    }

    setUpdating(true);
    try {
      const res = await fetch(
        `${API}/api/admin/widgets/${editingWidget.widget_uid}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload()),
        },
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
        setError(first || data?.error || `HTTP ${res.status}`);
        return;
      }

      setSheetMode(null);
      setEditingWidget(null);
      await loadWidgets();
    } catch (e) {
      setError(String(e));
    } finally {
      setUpdating(false);
    }
  }

  async function deleteWidget(widget) {
    try {
      const res = await fetch(`${API}/api/admin/widgets/${widget.widget_uid}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || `HTTP ${res.status}`);
        return false;
      }

      await loadWidgets();
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  function handleProjectCreated(newProject) {
    const project = newProject?.project || newProject;
    if (!project) {
      setSheetMode(null);
      return;
    }
    setProjects((prev) => [project, ...prev]);
    setSelectedProject(project);
    setSheetMode(null);
  }

  return {
    wallet,
    projects,
    setProjects,
    networks,
    networksMap,
    selectedProject,
    selectedNetwork,
    setSelectedProject,
    loadingProjects,
    loadingNetworks,

    widgets,
    filteredWidgets,
    loadingWidgets,

    searchValue,
    setSearchValue,

    sheetMode,
    setSheetMode,
    editingWidget,
    embedWidget,
    setEmbedWidget,

    form,
    setField,
    setForm,

    createWidget,
    updateWidget,
    deleteWidget,
    openCreate,
    openEdit,
    handleProjectCreated,

    creating,
    updating,
    error,
    setError,
  };
}

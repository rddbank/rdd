"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { Form, FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NetworkIcon } from "@/components/ui/network-icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "@/src/hooks/useTranslations";
import { useTestnet } from "@/src/lib/environment";

export default function ProjectCreateForm({
  wallet,
  onCreate,
  open,
  onOpenChange,
}) {
  const { t } = useTranslations();
  const testnet = useTestnet();

  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [merchantUrl, setMerchantUrl] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  const [networks, setNetworks] = useState([]);
  const [currencies, setCurrencies] = useState([]);

  const [networkId, setNetworkId] = useState("");
  const [currencySymbol, setCurrencySymbol] = useState("");

  const [loadingNetworks, setLoadingNetworks] = useState(true);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";

  useEffect(() => {
    async function loadNetworks() {
      setLoadingNetworks(true);
      setError(null);

      try {
        const res = await fetch(`${apiUrl}/api/networks?testnet=${testnet}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data?.error || data?.message || `HTTP ${res.status}`);
          return;
        }

        const list = data.networks || [];
        setNetworks(list);

        if (list.length > 0) {
          setNetworkId(String(list[0].id));
        }
      } catch (e) {
        setError(String(e));
      } finally {
        setLoadingNetworks(false);
      }
    }

    if (apiUrl) loadNetworks();
  }, [apiUrl, testnet]);

  useEffect(() => {
    async function loadCurrencies(id) {
      if (!id) return;

      setLoadingCurrencies(true);
      setError(null);

      try {
        const res = await fetch(`${apiUrl}/api/networks/${id}/currencies`);
        const data = await res.json();

        if (!res.ok) {
          setError(data?.error || data?.message || `HTTP ${res.status}`);
          setCurrencies([]);
          return;
        }

        const list = data.currencies || [];
        setCurrencies(list);

        const first = list.find((c) => c.is_active) || list[0];
        setCurrencySymbol(first?.symbol || "");
      } catch (e) {
        setError(String(e));
        setCurrencies([]);
      } finally {
        setLoadingCurrencies(false);
      }
    }

    if (apiUrl && networkId) {
      loadCurrencies(networkId);
    }
  }, [apiUrl, networkId]);

  const selectedNetwork = useMemo(
    () => networks.find((n) => String(n.id) === networkId) || null,
    [networks, networkId],
  );

  async function handleCreate() {
    setError(null);

    if (!wallet) return setError(t("errors.walletRequired"));
    if (!projectName.trim()) return setError(t("errors.projectNameRequired"));
    if (!networkId) return setError(t("errors.networkRequired"));
    if (!currencySymbol) return setError(t("errors.currencyRequired"));

    if (minAmount && maxAmount && Number(maxAmount) < Number(minAmount)) {
      return setError(t("errors.maxAmountGreater"));
    }

    setCreating(true);

    try {
      const res = await fetch(`${apiUrl}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          project_name: projectName.trim(),
          description: description.trim() || undefined,
          currency_symbol: currencySymbol,
          network_id: Number(networkId),
          wallet_address: wallet,
          merchant_url: merchantUrl.trim() || undefined,
          min_amount: minAmount ? Number(minAmount) : undefined,
          max_amount: maxAmount ? Number(maxAmount) : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data?.errors) {
          const firstKey = Object.keys(data.errors)[0];
          const firstMsg = firstKey ? data.errors[firstKey][0] : null;

          setError(
            firstMsg || data?.error || data?.message || `HTTP ${res.status}`,
          );
        } else {
          setError(data?.error || data?.message || `HTTP ${res.status}`);
        }

        return;
      }

      onCreate?.(data);

      setProjectName("");
      setDescription("");
      setMerchantUrl("");
      setMinAmount("");
      setMaxAmount("");
    } catch (e) {
      setError(String(e));
    } finally {
      setCreating(false);
    }
  }

  return (
    <Form
      open={open}
      onOpenChange={onOpenChange}
      title={t("forms.createProject")}
    >
      <FormField label={t("forms.projectName")}>
        <Input
          placeholder={t("forms.projectNamePlaceholder")}
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
        />
      </FormField>

      <FormField label={t("forms.description")}>
        <Textarea
          placeholder={t("forms.descriptionPlaceholder")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-2">
        <FormField label={t("forms.network")}>
          <Select
            value={networkId}
            onValueChange={setNetworkId}
            disabled={loadingNetworks}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("forms.selectNetwork")} />
            </SelectTrigger>
            <SelectContent>
              {networks.map((network) => (
                <SelectItem key={network.id} value={String(network.id)}>
                  <span className="flex items-center gap-2">
                    <NetworkIcon name={network.name} className="size-4" />
                    <span>
                      {network.name}
                      {network.testnet ? " (testnet)" : ""}
                    </span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField label={t("forms.currency")}>
          <Select
            value={currencySymbol}
            onValueChange={setCurrencySymbol}
            disabled={loadingCurrencies || !networkId}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("forms.selectCurrency")} />
            </SelectTrigger>
            <SelectContent>
              {currencies
                .filter((c) => c.is_active)
                .map((c) => (
                  <SelectItem key={c.symbol} value={c.symbol}>
                    <span className="flex items-center gap-2">
                      <CurrencyIcon symbol={c.symbol} className="size-4" />
                      <span>
                        {c.symbol} — {c.name}
                      </span>
                    </span>
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <FormField label={t("forms.minAmount")}>
          <Input
            type="number"
            placeholder={t("forms.minAmountPlaceholder")}
            value={minAmount}
            onChange={(e) => setMinAmount(e.target.value)}
          />
        </FormField>

        <FormField label={t("forms.maxAmount")}>
          <Input
            type="number"
            placeholder={t("forms.maxAmountPlaceholder")}
            value={maxAmount}
            onChange={(e) => setMaxAmount(e.target.value)}
          />
        </FormField>
      </div>

      <FormField label={t("forms.merchantUrl")}>
        <Input
          placeholder={t("forms.merchantUrlPlaceholder")}
          value={merchantUrl}
          onChange={(e) => setMerchantUrl(e.target.value)}
        />
      </FormField>

      <FormField label={t("forms.walletAddress")}>
        <Input value={wallet} disabled />
      </FormField>

      {selectedNetwork && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <NetworkIcon name={selectedNetwork.name} className="size-4" />
          {t("forms.selectedNetwork")}: {selectedNetwork.name}
        </div>
      )}

      {error && <div className="text-sm text-destructive">{error}</div>}

      <Button className="w-full" disabled={creating} onClick={handleCreate}>
        {creating ? t("forms.creating") : t("forms.create")}
      </Button>
    </Form>
  );
}

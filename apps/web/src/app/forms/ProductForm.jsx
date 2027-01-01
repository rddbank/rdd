"use client";

import { useEffect, useState } from "react";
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
import { useTestnet } from "@/src/lib/environment";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export default function ProductForm({
  open,
  onOpenChange,
  title,
  setTitle,
  price,
  setPrice,
  quantity,
  setQuantity,
  networkId,
  setNetworkId,
  currencySymbol,
  setCurrencySymbol,
  isEditing,
  onSubmit,
  submitting,
  error,
}) {
  const testnet = useTestnet();
  const [networks, setNetworks] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [loadingNetworks, setLoadingNetworks] = useState(true);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);

  useEffect(() => {
    async function loadNetworks() {
      setLoadingNetworks(true);
      try {
        const res = await fetch(`${API}/api/networks?testnet=${testnet}`);
        const data = await res.json();
        setNetworks(data.networks || []);

        if (data.networks && data.networks.length > 0) {
          setNetworkId(String(data.networks[0].id));
        }
      } catch (e) {
        console.error("Failed to load networks:", e);
      } finally {
        setLoadingNetworks(false);
      }
    }

    loadNetworks();
  }, [setNetworkId, testnet]);

  useEffect(() => {
    async function loadCurrencies(id) {
      if (!id) return;

      setLoadingCurrencies(true);
      try {
        const res = await fetch(`${API}/api/networks/${id}/currencies`);
        const data = await res.json();
        setCurrencies(data.currencies || []);

        const first =
          data.currencies?.find((c) => c.is_active) || data.currencies?.[0];
        if (first) {
          setCurrencySymbol(first.symbol || "");
        }
      } catch (e) {
        console.error("Failed to load currencies:", e);
        setCurrencies([]);
      } finally {
        setLoadingCurrencies(false);
      }
    }

    if (networkId) {
      loadCurrencies(networkId);
    }
  }, [networkId, setCurrencySymbol]);

  return (
    <Form
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Edit Product" : "Create Product"}
    >
      <FormField label="Title">
        <Input
          placeholder="Enter product title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </FormField>

      <FormField label="Price">
        <Input
          type="number"
          placeholder="Enter price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </FormField>

      <FormField label="Quantity">
        <Input
          type="number"
          placeholder="Enter quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          min="0"
        />
      </FormField>

      <div className="flex flex-row gap-4 w-full">
        <FormField label="Network" className="flex-1 min-w-0">
          <Select
            value={networkId}
            onValueChange={setNetworkId}
            disabled={loadingNetworks}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select network" />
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

        <FormField label="Currency" className="flex-1 min-w-0">
          <Select
            value={currencySymbol}
            onValueChange={setCurrencySymbol}
            disabled={loadingCurrencies || !networkId}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select currency">
                {currencySymbol ? (
                  <span className="flex items-center gap-2">
                    <CurrencyIcon symbol={currencySymbol} />
                    <span>{currencySymbol}</span>
                  </span>
                ) : null}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {currencies
                .filter((c) => c.is_active)
                .map((c) => (
                  <SelectItem key={c.symbol} value={c.symbol}>
                    <span className="flex items-center gap-2">
                      <CurrencyIcon symbol={c.symbol} />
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

      {error && <div className="text-sm text-destructive">{error}</div>}

      <Button className="w-full" disabled={submitting} onClick={onSubmit}>
        {submitting
          ? "Saving..."
          : isEditing
            ? "Update Product"
            : "Create Product"}
      </Button>
    </Form>
  );
}

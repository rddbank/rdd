"use client";

import { ChevronsUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { Form, FormField, FormSection } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BILLING_PERIODS, WIDGET_TYPES } from "@/src/hooks/widgets";
import { widgetTypeLabel } from "./WidgetsTable";

const API = process.env.NEXT_PUBLIC_API_URL || "";

const TYPE_HINTS = {
  payment_link: "A shareable URL that opens the hosted checkout page.",
  pay_button: "A fixed-price button for your site — payer clicks and pays.",
  paywall:
    "Gates content behind a one-time payment; payer returns to your content URL after paying.",
  subscription: "Recurring payment at a fixed price and billing period.",
};

export function WidgetForm({
  open,
  onOpenChange,
  form,
  setField,
  selectedProject,
  isEditing,
  onSubmit,
  submitting,
  error,
}) {
  const [currencies, setCurrencies] = useState([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const networkId = selectedProject?.network_id;

  useEffect(() => {
    async function loadCurrencies() {
      if (!networkId) {
        setCurrencies([]);
        return;
      }
      setLoadingCurrencies(true);
      try {
        const res = await fetch(`${API}/api/networks/${networkId}/currencies`);
        const data = await res.json();
        setCurrencies(
          (data.currencies || []).filter((c) => c.is_active !== false),
        );
      } catch (e) {
        console.error("Failed to load currencies:", e);
        setCurrencies([]);
      } finally {
        setLoadingCurrencies(false);
      }
    }

    loadCurrencies();
  }, [networkId]);

  const isSubscription = form.type === "subscription";
  const isPaywall = form.type === "paywall";
  const needsAmount = isSubscription;

  return (
    <Form
      open={open}
      onOpenChange={onOpenChange}
      title={isEditing ? "Edit Widget" : "New Widget"}
    >
      <FormField label="Type">
        <Select
          value={form.type}
          onValueChange={(value) => setField("type", value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WIDGET_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {widgetTypeLabel(type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">{TYPE_HINTS[form.type]}</p>
      </FormField>

      <FormField label="Title">
        <Input
          placeholder="e.g. Premium access, Coffee donation"
          value={form.title}
          onChange={(e) => setField("title", e.target.value)}
        />
      </FormField>

      <FormField label="Description">
        <Textarea
          placeholder="Shown to the payer on the checkout page (optional)"
          value={form.description}
          onChange={(e) => setField("description", e.target.value)}
          rows={2}
        />
      </FormField>

      <div className="flex flex-row gap-4 w-full">
        <FormField
          label={needsAmount ? "Price" : "Fixed price (optional)"}
          className="flex-1 min-w-0"
        >
          <Input
            type="number"
            min="0"
            step="any"
            placeholder={needsAmount ? "Required" : "Empty = payer chooses"}
            value={form.amount}
            onChange={(e) => setField("amount", e.target.value)}
          />
        </FormField>

        <FormField label="Currency" className="flex-1 min-w-0">
          <Select
            value={form.currencySymbol || "__default__"}
            onValueChange={(value) =>
              setField("currencySymbol", value === "__default__" ? "" : value)
            }
            disabled={loadingCurrencies || !networkId}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Project default">
                {form.currencySymbol ? (
                  <span className="flex items-center gap-2">
                    <CurrencyIcon symbol={form.currencySymbol} />
                    <span>{form.currencySymbol}</span>
                  </span>
                ) : (
                  "Project default"
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__default__">Project default</SelectItem>
              {currencies.map((currency) => (
                <SelectItem key={currency.symbol} value={currency.symbol}>
                  <span className="flex items-center gap-2">
                    <CurrencyIcon symbol={currency.symbol} />
                    <span>
                      {currency.symbol}
                      {currency.name ? ` — ${currency.name}` : ""}
                    </span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      {isSubscription && (
        <FormField label="Billing period">
          <Select
            value={form.billingPeriod}
            onValueChange={(value) => setField("billingPeriod", value)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BILLING_PERIODS.map((period) => (
                <SelectItem key={period} value={period}>
                  Every {period}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      )}

      {isPaywall && (
        <FormField
          label="Content URL"
          description="Where the payer lands after successful payment"
        >
          <Input
            type="url"
            placeholder="https://yoursite.com/premium/article"
            value={form.contentUrl}
            onChange={(e) => setField("contentUrl", e.target.value)}
          />
        </FormField>
      )}

      <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold">Redirect URLs</h4>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8">
              <ChevronsUpDown className="h-4 w-4" />
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className="flex flex-col gap-3">
          <FormField label="Success URL">
            <Input
              type="url"
              placeholder="Defaults to project merchant URL"
              value={form.successUrl}
              onChange={(e) => setField("successUrl", e.target.value)}
            />
          </FormField>
          <FormField label="Failed URL">
            <Input
              type="url"
              placeholder="Defaults to project merchant URL"
              value={form.failedUrl}
              onChange={(e) => setField("failedUrl", e.target.value)}
            />
          </FormField>
          <FormField label="Callback URL">
            <Input
              type="url"
              placeholder="Server-to-server notification endpoint"
              value={form.callbackUrl}
              onChange={(e) => setField("callbackUrl", e.target.value)}
            />
          </FormField>
        </CollapsibleContent>
      </Collapsible>

      <FormSection>
        <div className="flex items-center gap-2 text-sm">
          <Checkbox
            id="widget-active"
            checked={form.isActive}
            onCheckedChange={(checked) =>
              setField("isActive", checked === true)
            }
          />
          <label htmlFor="widget-active">Widget is active</label>
        </div>
      </FormSection>

      {error && <div className="text-sm text-destructive">{error}</div>}

      <Button className="w-full" disabled={submitting} onClick={onSubmit}>
        {submitting
          ? "Saving..."
          : isEditing
            ? "Update Widget"
            : "Create Widget"}
      </Button>
    </Form>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { Form, FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export function CreateTransactionDialog({
  open,
  onOpenChange,
  walletAddress,
  setWalletAddress,
  onSubmit,
  submitting,
  error,
  servicePrice,
  currencySymbol,
}) {
  return (
    <Form
      open={open}
      onOpenChange={onOpenChange}
      title="Create Service Transaction"
    >
      <FormField label="Amount">
        <Input
          placeholder="Amount"
          value={servicePrice || ""}
          disabled
          className="bg-muted"
        />
      </FormField>

      <FormField label="Currency">
        <Input
          placeholder="Currency"
          value={currencySymbol || ""}
          disabled
          className="bg-muted"
        />
      </FormField>

      <FormField label="Wallet Address">
        <Input
          placeholder="Enter buyer wallet address"
          value={walletAddress}
          onChange={(e) => setWalletAddress(e.target.value)}
        />
      </FormField>

      {error && <div className="text-sm text-destructive mt-2">{error}</div>}

      <Button className="w-full" disabled={submitting} onClick={onSubmit}>
        {submitting ? "Creating..." : "Create Transaction"}
      </Button>
    </Form>
  );
}

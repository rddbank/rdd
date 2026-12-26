"use client";

import { Check, ChevronsUpDown, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Form, FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { languages } from "@/src/app/languages";
import { useTranslations } from "@/src/hooks/useTranslations";
import { useWallets } from "@/src/hooks/wallets";

export default function TransactionForm({
  open,
  onOpenChange,

  title,
  setTitle,
  language,
  setLanguage,
  amountInput,
  setAmountInput,
  walletAddressInput,
  setWalletAddressInput,

  successUrl,
  setSuccessUrl,
  failedUrl,
  setFailedUrl,
  callbackUrl,
  setCallbackUrl,

  advancedOpen,
  setAdvancedOpen,

  createTransaction,
  creatingTx,
  createError,
  createdTx,

  copy,
}) {
  const { t } = useTranslations();
  const { wallets, refresh: refreshWallets } = useWallets();

  const [customWallet, setCustomWallet] = useState(false);

  useEffect(() => {
    if (open) {
      refreshWallets();
      setCustomWallet(false);
    }
  }, [open, refreshWallets]);

  const CUSTOM_WALLET = "__custom";
  const matchingWallet = wallets.find(
    (wallet) => wallet.address === walletAddressInput,
  );
  const walletSelectValue = matchingWallet
    ? matchingWallet.address
    : walletAddressInput
      ? CUSTOM_WALLET
      : "";
  const showCustomInput =
    customWallet || Boolean(walletAddressInput && !matchingWallet);

  return (
    <Form
      open={open}
      onOpenChange={onOpenChange}
      title={t("forms.addTransaction")}
    >
      <FormField label={t("forms.title")}>
        <Input
          placeholder={t("forms.titlePlaceholder")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </FormField>

      <FormField label={t("forms.language")}>
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger>
            <SelectValue placeholder={t("forms.selectLanguage")} />
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                {lang.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label={t("forms.amount")}>
        <Input
          placeholder={t("forms.amountPlaceholder")}
          value={amountInput}
          onChange={(e) => setAmountInput(e.target.value)}
        />
      </FormField>

      <FormField label={t("forms.destinationWallet")}>
        <Select
          value={walletSelectValue}
          onValueChange={(value) => {
            if (value === CUSTOM_WALLET) {
              setCustomWallet(true);
              setWalletAddressInput("");
            } else {
              setCustomWallet(false);
              setWalletAddressInput(value);
            }
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder={t("forms.selectWallet")} />
          </SelectTrigger>
          <SelectContent>
            {wallets.map((wallet) => (
              <SelectItem key={wallet.id} value={wallet.address}>
                <span className="flex items-center gap-2">
                  <span className="max-w-56 truncate">{wallet.address}</span>
                  {wallet.network_name && (
                    <span className="text-xs text-muted-foreground">
                      {wallet.network_name}
                    </span>
                  )}
                </span>
              </SelectItem>
            ))}
            <SelectItem value={CUSTOM_WALLET}>
              {t("forms.customWallet")}
            </SelectItem>
          </SelectContent>
        </Select>

        {showCustomInput && (
          <Input
            placeholder={t("forms.destinationWalletPlaceholder")}
            value={walletAddressInput}
            onChange={(e) => setWalletAddressInput(e.target.value)}
          />
        )}
      </FormField>

      <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold">
            {t("forms.advancedSettings")}
          </h4>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8">
              <ChevronsUpDown className="h-4 w-4" />
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className="flex flex-col gap-3">
          <FormField label={t("forms.successUrl")}>
            <Input
              placeholder={t("forms.successUrlPlaceholder")}
              value={successUrl}
              onChange={(e) => setSuccessUrl(e.target.value)}
            />
          </FormField>

          <FormField label={t("forms.failedUrl")}>
            <Input
              placeholder={t("forms.failedUrlPlaceholder")}
              value={failedUrl}
              onChange={(e) => setFailedUrl(e.target.value)}
            />
          </FormField>

          <FormField label={t("forms.callbackUrl")}>
            <Input
              placeholder={t("forms.callbackUrlPlaceholder")}
              value={callbackUrl}
              onChange={(e) => setCallbackUrl(e.target.value)}
            />
          </FormField>
        </CollapsibleContent>
      </Collapsible>

      {createdTx?.status === "ok" && (
        <Card className="rounded-3xl">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-lg font-medium">
              <Check className="h-5 w-5 text-emerald-600" />
              <div>{t("transactions.created")}</div>
            </div>

            <div>
              <div className="text-sm text-muted-foreground">
                {t("transactions.id")}
              </div>
              <div className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2">
                <div className="break-all font-mono text-sm">
                  {createdTx.tx?.id ?? createdTx.tx_id ?? "-"}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => copy(createdTx.tx?.id ?? createdTx.tx_id)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {createdTx.frontend_link && (
              <div>
                <div className="text-sm text-muted-foreground">
                  {t("transactions.link")}
                </div>
                <div className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2">
                  <a
                    href={createdTx.frontend_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-sm underline"
                  >
                    {createdTx.frontend_link}
                  </a>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => copy(createdTx.frontend_link)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {createdTx && createdTx.status !== "ok" && (
        <div className="text-sm text-destructive">
          {JSON.stringify(createdTx)}
        </div>
      )}

      {createError && (
        <div className="text-sm text-destructive">{createError}</div>
      )}

      <Button
        className="w-full"
        disabled={creatingTx}
        onClick={createTransaction}
      >
        {creatingTx
          ? t("forms.creatingTransaction")
          : t("forms.createTransaction")}
      </Button>
    </Form>
  );
}

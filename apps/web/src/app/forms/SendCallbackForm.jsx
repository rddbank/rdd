"use client";

import { Button } from "@/components/ui/button";
import { Form, FormField } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "@/src/hooks/useTranslations";

export default function SendCallbackForm({
  open,
  onOpenChange,
  callbackIds,
  setCallbackIds,
  sendCallbacks,
  sendingCallbacks,
  error,
}) {
  const { t } = useTranslations();

  return (
    <Form
      open={open}
      onOpenChange={onOpenChange}
      title={t("forms.sendCallback")}
    >
      <FormField label={t("forms.transactionIds")}>
        <Textarea
          className="min-h-35"
          placeholder={t("forms.transactionIdsPlaceholder")}
          value={callbackIds}
          onChange={(e) => setCallbackIds(e.target.value)}
        />
      </FormField>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <Button
        className="w-full"
        onClick={sendCallbacks}
        disabled={sendingCallbacks}
      >
        {sendingCallbacks ? t("forms.sending") : t("forms.send")}
      </Button>
    </Form>
  );
}

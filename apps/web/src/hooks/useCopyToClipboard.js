"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useTranslations } from "@/src/hooks/useTranslations";

async function writeText(text) {
  if (
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

export function useCopyToClipboard() {
  const { t } = useTranslations();

  return useCallback(
    async (value, { silent = false } = {}) => {
      if (value === undefined || value === null || value === "") return false;

      try {
        await writeText(String(value));
        if (!silent) toast.success(t("common.copied"));
        return true;
      } catch (error) {
        console.error("[copy] failed", error);
        if (!silent) toast.error(t("common.copyFailed"));
        return false;
      }
    },
    [t],
  );
}

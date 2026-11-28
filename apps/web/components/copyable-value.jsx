"use client";

import { useEffect, useRef, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useCopyToClipboard } from "@/src/hooks/useCopyToClipboard";
import { useTranslations } from "@/src/hooks/useTranslations";

const FEEDBACK_MS = 1500;

export function CopyableValue({ value, children, tooltip, className }) {
  const copy = useCopyToClipboard();
  const { t } = useTranslations();
  const [feedback, setFeedback] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const hasValue =
    value !== undefined && value !== null && String(value) !== "";

  if (!hasValue) {
    return <span className={className}>{children ?? "-"}</span>;
  }

  const handleCopy = async () => {
    const ok = await copy(value, { silent: true });

    setFeedback(ok ? "copied" : "failed");
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFeedback(null), FEEDBACK_MS);
  };

  const feedbackText =
    feedback === "copied"
      ? t("common.copied")
      : feedback === "failed"
        ? t("common.copyFailed")
        : null;
  const content = feedbackText ?? tooltip;

  const trigger = (
    <button
      type="button"
      aria-label={String(value)}
      onClick={handleCopy}
      className={cn(
        "max-w-full cursor-pointer rounded-sm text-left underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none",
        className,
      )}
    >
      {children ?? value}
    </button>
  );

  return (
    <>
      <Tooltip open={feedback ? true : undefined}>
        <TooltipTrigger asChild>{trigger}</TooltipTrigger>
        {content ? <TooltipContent>{content}</TooltipContent> : null}
      </Tooltip>
      <output className="sr-only">{feedbackText ?? ""}</output>
    </>
  );
}

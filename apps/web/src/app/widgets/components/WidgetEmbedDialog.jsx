"use client";

import { Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCopyToClipboard } from "@/src/hooks/useCopyToClipboard";
import { buildSnippets, widgetPayUrl } from "../snippets";
import { widgetTypeLabel } from "./WidgetsTable";

function SnippetBlock({ title, description, code }) {
  const copy = useCopyToClipboard();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const ok = await copy(code, { silent: true });
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-medium">{title}</div>
          {description && (
            <div className="text-xs text-muted-foreground">{description}</div>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0"
          onClick={handleCopy}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-x-auto rounded-md bg-muted p-2 text-xs whitespace-pre-wrap break-all">
        {code}
      </pre>
    </div>
  );
}

export function WidgetEmbedDialog({ widget, open, onOpenChange }) {
  const copy = useCopyToClipboard();
  const [amount, setAmount] = useState("");
  const [buttonLabel, setButtonLabel] = useState("");

  const snippets = useMemo(
    () => (widget ? buildSnippets(widget, { amount, buttonLabel }) : []),
    [widget, amount, buttonLabel],
  );

  if (!widget) return null;

  const link = widgetPayUrl(widget, amount);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {widget.title || widget.widget_uid} — {widgetTypeLabel(widget.type)}
          </DialogTitle>
          <DialogDescription>
            Payment link and embed snippets for this widget.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Input
              value={link}
              readOnly
              className="h-8 min-w-0 flex-1 font-mono text-xs"
            />
            <Button
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => copy(link)}
            >
              <Copy className="size-4" />
              Copy link
            </Button>
          </div>

          {widget.amount == null && (
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                min="0"
                step="any"
                placeholder="Amount for snippets (optional)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <Input
                placeholder="Button label (optional)"
                value={buttonLabel}
                onChange={(e) => setButtonLabel(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {snippets.map((snippet) => (
            <SnippetBlock key={snippet.id} {...snippet} />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

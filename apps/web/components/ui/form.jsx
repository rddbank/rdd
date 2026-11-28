"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function Form({ children, open, onOpenChange, title }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="w-full flex flex-col gap-0 border"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <SheetHeader className="px-4 py-4 border-b">
          <SheetTitle className="flex h-7 items-center">{title}</SheetTitle>
        </SheetHeader>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-3 p-4">{children}</div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

export function FormSection({ children, className = "" }) {
  return (
    <div className={`flex flex-col gap-2 border p-4 rounded-md ${className}`}>
      {children}
    </div>
  );
}

export function FormField({
  label,
  description,
  error,
  children,
  className = "",
  labelClassName = "",
}) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <div className={`text-sm text-muted-foreground ${labelClassName}`}>
          {label}
        </div>
      )}

      {children}

      {description && (
        <div className="text-xs text-muted-foreground">{description}</div>
      )}

      {error && <div className="text-sm text-destructive">{error}</div>}
    </div>
  );
}

export function FormCollapsible({
  title,
  open,
  onOpenChange,
  children,
  trigger,
  className = "",
}) {
  return (
    <Collapsible
      open={open}
      onOpenChange={onOpenChange}
      className={`space-y-2 ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        {title ? <h4 className="text-sm font-semibold">{title}</h4> : <div />}
        <CollapsibleTrigger asChild>{trigger}</CollapsibleTrigger>
      </div>

      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  );
}

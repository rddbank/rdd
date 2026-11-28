"use client";

import { Blocks } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WidgetsEmptyState({ onAdd }) {
  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center px-4 py-12">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
        <Blocks className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No widgets yet</h3>
      <p className="text-sm text-muted-foreground mb-4 text-center">
        Create a payment link, button, paywall or subscription widget
      </p>
      <Button onClick={onAdd}>New Widget</Button>
    </div>
  );
}

"use client";

import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductsEmptyState({ onAdd }) {
  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center px-4 py-12">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
        <Package className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No products yet</h3>
      <p className="text-sm text-muted-foreground mb-4 text-center">
        Create your first product to get started
      </p>
      <Button onClick={onAdd}>Add Product</Button>
    </div>
  );
}

"use client";

import { HandCoins } from "lucide-react";

export function DonationsEmptyState({ hasSearch = false }) {
  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
        <HandCoins className="size-8 text-muted-foreground" />
      </div>
      <h3 className="mb-2 text-lg font-semibold">
        {hasSearch ? "No donations found" : "No donations yet"}
      </h3>
      <p className="max-w-sm text-sm text-muted-foreground">
        {hasSearch
          ? "Try adjusting your search criteria."
          : "Share your donation link to start receiving donations."}
      </p>
    </div>
  );
}

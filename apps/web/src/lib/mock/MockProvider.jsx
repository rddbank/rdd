"use client";

import { installMockFetch } from "./install";

// Runs on the client during module evaluation, before children effects fire
// their first requests.
if (typeof window !== "undefined") {
  installMockFetch();
}

export function MockProvider({ children }) {
  return children;
}

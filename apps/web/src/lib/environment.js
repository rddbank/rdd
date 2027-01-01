"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "rd-testnet";
const CHANGE_EVENT = "rd-testnet-change";

export function getTestnet() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(STORAGE_KEY) === "1";
}

export function setTestnet(value) {
  const next = value === true;
  if (getTestnet() === next) return;
  window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useTestnet() {
  return useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener(CHANGE_EVENT, onStoreChange);
      window.addEventListener("storage", onStoreChange);
      return () => {
        window.removeEventListener(CHANGE_EVENT, onStoreChange);
        window.removeEventListener("storage", onStoreChange);
      };
    },
    getTestnet,
    () => false,
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "rd-display-currency";
const DEFAULT_VALUE = { mode: "crypto", setMode: () => {} };

const DisplayCurrencyContext = createContext(DEFAULT_VALUE);

export function DisplayCurrencyProvider({ children }) {
  const [mode, setModeState] = useState("crypto");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "usd" || stored === "crypto") setModeState(stored);
    } catch {
      // Storage can be unavailable in private mode; crypto stays the default.
    }
  }, []);

  const setMode = useCallback((next) => {
    setModeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures; the in-memory preference still works.
    }
  }, []);

  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);

  return (
    <DisplayCurrencyContext.Provider value={value}>
      {children}
    </DisplayCurrencyContext.Provider>
  );
}

export function useDisplayCurrency() {
  return useContext(DisplayCurrencyContext);
}

"use client";

import { useEffect, useMemo, useState } from "react";

const COINGECKO_IDS = {
  GRAM: "the-open-network",
  TON: "the-open-network",
  USDT: "tether",
  USDC: "usd-coin",
  ETH: "ethereum",
  TRX: "tron",
  NOT: "notcoin",
  BTC: "bitcoin",
};

const CACHE_KEY = "rd-usd-rates";
const CACHE_TTL = 5 * 60 * 1000;

function readCache() {
  if (typeof window === "undefined") return null;

  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const cached = JSON.parse(raw);
    if (!cached?.at || Date.now() - cached.at > CACHE_TTL) return null;

    return cached.rates || null;
  } catch {
    return null;
  }
}

function writeCache(rates) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ at: Date.now(), rates }),
    );
  } catch {
    // Storage can be unavailable in private mode; rates still work in memory.
  }
}

export function useCurrencyRates(symbols) {
  const key = useMemo(
    () =>
      [
        ...new Set(
          (symbols || [])
            .map((symbol) => String(symbol || "").toUpperCase())
            .filter(Boolean),
        ),
      ]
        .sort()
        .join(","),
    [symbols],
  );

  const [rates, setRates] = useState(() => readCache() || {});

  useEffect(() => {
    if (!key) return;

    const list = key.split(",");
    const cached = readCache();
    const hasAllRates = cached
      ? list.every(
          (symbol) =>
            !COINGECKO_IDS[symbol] || typeof cached[symbol] === "number",
        )
      : false;

    if (hasAllRates) {
      setRates(cached);
      return;
    }

    const ids = [
      ...new Set(list.map((symbol) => COINGECKO_IDS[symbol]).filter(Boolean)),
    ];
    if (!ids.length) return;

    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(",")}&vs_currencies=usd`,
          { signal: controller.signal },
        );
        if (!res.ok) return;

        const data = await res.json();
        const next = {};

        for (const symbol of list) {
          const id = COINGECKO_IDS[symbol];
          const usd = id ? data?.[id]?.usd : undefined;
          if (typeof usd === "number") next[symbol] = usd;
        }

        if (cancelled) return;
        setRates(next);
        writeCache(next);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Currency rates error:", error);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [key]);

  return rates;
}

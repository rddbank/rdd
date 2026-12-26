import { MOCKS_ENABLED } from "./config";

const INSTALL_FLAG = "__rdMockFetchInstalled";

// Load the heavy mock dataset only when mock mode is on. In production the
// interceptor returns before this is ever called, so the dataset stays out of
// the initial client bundle.
let handlersPromise;
function loadHandlers() {
  handlersPromise ??= import("./handlers");
  return handlersPromise;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "x-rd-mock": "1",
    },
  });
}

function parseBody(raw) {
  if (typeof raw !== "string" || !raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

export function installMockFetch() {
  if (!MOCKS_ENABLED || typeof window === "undefined") return;
  if (window[INSTALL_FLAG]) return;

  window[INSTALL_FLAG] = true;

  const originalFetch = window.fetch.bind(window);
  const apiOrigin = (() => {
    try {
      return new URL(
        process.env.NEXT_PUBLIC_API_URL || "",
        window.location.origin,
      ).origin;
    } catch {
      return window.location.origin;
    }
  })();

  window.fetch = async (input, init = {}) => {
    const isRequest =
      typeof Request !== "undefined" && input instanceof Request;
    const rawUrl = isRequest ? input.url : String(input);
    const url = new URL(rawUrl, window.location.origin);

    // Mock the app API (same-origin or the configured backend); external
    // APIs such as exchange rates must pass through.
    const isApiRequest =
      url.pathname.startsWith("/api/") &&
      (url.origin === window.location.origin || url.origin === apiOrigin);

    // CoinGecko exchange rates are an external API; serve canned rates in
    // mock mode so the dashboard does not depend on network access.
    if (
      url.hostname === "api.coingecko.com" &&
      url.pathname === "/api/v3/simple/price"
    ) {
      const MOCK_USD_PRICES = {
        "the-open-network": 2.45,
        tether: 1,
        "usd-coin": 1,
        ethereum: 3100,
        tron: 0.28,
        notcoin: 0.006,
        bitcoin: 95000,
      };
      const data = {};
      for (const id of url.searchParams.get("ids")?.split(",") || []) {
        if (MOCK_USD_PRICES[id]) data[id] = { usd: MOCK_USD_PRICES[id] };
      }
      return jsonResponse(data);
    }

    if (!isApiRequest) {
      return originalFetch(input, init);
    }

    const method = String(
      init.method || (isRequest ? input.method : "GET"),
    ).toUpperCase();

    let body = null;

    if (method !== "GET" && method !== "HEAD") {
      const raw =
        init.body ??
        (isRequest
          ? await input
              .clone()
              .text()
              .catch(() => null)
          : null);

      if (raw instanceof URLSearchParams) {
        body = Object.fromEntries(raw);
      } else {
        body = parseBody(raw);
      }
    }

    try {
      const { handleMockRequest } = await loadHandlers();
      const result = await handleMockRequest(
        url.pathname,
        url.searchParams,
        method,
        body,
      );

      // Small delay so loading states are visible during development.
      await wait(120 + Math.random() * 180);

      return jsonResponse(result.body, result.status);
    } catch (error) {
      console.error("[mock] handler failed", error);
      return jsonResponse({ error: "Mock handler failed" }, 500);
    }
  };

  console.info(
    "%c[mock] dev API enabled — using in-memory demo data",
    "color:#7c3aed;font-weight:600",
  );
}

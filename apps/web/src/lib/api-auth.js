import { getAuthedAddress } from "./ton-proof";

const INSTALL_FLAG = "__rdAuthHeaderInstalled";

// Injects the `x-wallet-address` header into every request to the app API
// (same-origin /api/* or the configured backend origin). The backend uses it
// to resolve the caller's bitmask permissions. Installed once at module
// evaluation, before page effects fire their first requests.
export function installAuthHeader() {
  if (typeof window === "undefined" || window[INSTALL_FLAG]) return;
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

  window.fetch = (input, init = {}) => {
    const isRequest =
      typeof Request !== "undefined" && input instanceof Request;
    const rawUrl = isRequest ? input.url : String(input);

    let url;
    try {
      url = new URL(rawUrl, window.location.origin);
    } catch {
      return originalFetch(input, init);
    }

    const isApiRequest =
      url.pathname.startsWith("/api/") &&
      (url.origin === window.location.origin || url.origin === apiOrigin);

    if (!isApiRequest) {
      return originalFetch(input, init);
    }

    const address = getAuthedAddress();
    if (!address) {
      return originalFetch(input, init);
    }

    const headers = new Headers(
      isRequest ? input.headers : init.headers || undefined,
    );

    if (!headers.has("x-wallet-address")) {
      headers.set("x-wallet-address", address);
    }

    if (isRequest) {
      return originalFetch(new Request(input, { headers }), init);
    }

    return originalFetch(input, { ...init, headers });
  };
}

if (typeof window !== "undefined") {
  installAuthHeader();
}

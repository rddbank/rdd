import { getAuthedAddress, getAuthToken } from "./ton-proof";

const INSTALL_FLAG = "__rdAuthHeaderInstalled";

// Injects the wallet credentials into every request to the app API
// (same-origin /api/* or the configured backend origin): the
// `Authorization: Bearer` session token issued by ton_proof verification,
// plus the legacy `x-wallet-address` header used when proof verification is
// disabled. Installed once at module evaluation, before page effects fire
// their first requests.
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
    const token = getAuthToken();
    if (!address && !token) {
      return originalFetch(input, init);
    }

    const headers = new Headers(
      isRequest ? input.headers : init.headers || undefined,
    );

    if (address && !headers.has("x-wallet-address")) {
      headers.set("x-wallet-address", address);
    }

    if (token && !headers.has("authorization")) {
      headers.set("authorization", `Bearer ${token}`);
    }

    // The wallet session credential is an HttpOnly cookie; include it on
    // cross-origin API calls (same-origin requests send it anyway).
    const requestInit = { ...init, headers, credentials: "include" };

    if (isRequest) {
      return originalFetch(
        new Request(input, { headers, credentials: "include" }),
        init,
      );
    }

    return originalFetch(input, requestInit);
  };
}

if (typeof window !== "undefined") {
  installAuthHeader();
}

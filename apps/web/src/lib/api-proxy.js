// Forwards the caller's wallet identity header to the backend API.
// Used by Next.js route handlers that proxy /api/* requests server-side.
export function walletHeaders(request, extra = {}) {
  const wallet = request.headers.get("x-wallet-address");
  return {
    ...(wallet ? { "x-wallet-address": wallet } : {}),
    ...extra,
  };
}

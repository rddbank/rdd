import { headers } from "next/headers";

// TonConnect requires the manifest `url` to match the origin serving the
// dashboard — wallets reject a manifest pointing at another domain. Answer
// per-request so localhost, preview deploys, and production each get their
// own origin. The wallet fetches this URL cross-origin, so keep it public.
export const dynamic = "force-dynamic";

export async function GET() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  const origin = `${proto}://${host}`;

  return Response.json(
    {
      url: origin,
      name: "Red Diamond",
      iconUrl: "https://cdn.jsdelivr.net/gh/rddbank/manifest@main/appLogo.png",
      termsOfUseUrl:
        "https://cdn.jsdelivr.net/gh/rddbank/manifest@main/terms-of-use.txt",
      privacyPolicyUrl:
        "https://cdn.jsdelivr.net/gh/rddbank/manifest@main/privacy-policy.txt",
    },
    { headers: { "cache-control": "no-store" } },
  );
}

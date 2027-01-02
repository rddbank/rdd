import { NextResponse } from "next/server";
import { walletHeaders } from "@/src/lib/api-proxy";

export async function GET(request) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const res = await fetch(`${apiUrl}/api/admin/settings/versions`, {
      headers: walletHeaders(request),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { status: "error", error: "Failed to fetch versions" },
      { status: 500 },
    );
  }
}

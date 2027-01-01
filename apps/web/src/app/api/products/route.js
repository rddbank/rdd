import { NextResponse } from "next/server";
import { walletHeaders } from "@/src/lib/api-proxy";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const walletAddress = searchParams.get("wallet_address");
  const projectId = searchParams.get("project_id");
  const testnet = searchParams.get("testnet");

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const params = new URLSearchParams();

    if (walletAddress) params.append("wallet_address", walletAddress);
    if (projectId) params.append("project_id", projectId);
    if (testnet) params.append("testnet", testnet);

    const res = await fetch(`${apiUrl}/api/products?${params.toString()}`, {
      headers: walletHeaders(request),
    });
    const data = await res.json();

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { status: "error", error: "Failed to fetch products" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";

    const res = await fetch(`${apiUrl}/api/products`, {
      method: "POST",
      headers: walletHeaders(request, {
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { status: "error", error: "Failed to create product" },
      { status: 500 },
    );
  }
}

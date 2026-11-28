import { NextResponse } from "next/server";
import { walletHeaders } from "@/src/lib/api-proxy";

export async function GET(request, { params }) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const res = await fetch(
      `${apiUrl}/api/products/${params.product_uid}/transactions`,
      { headers: walletHeaders(request) },
    );
    const data = await res.json();

    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json(
      { status: "error", error: "Failed to fetch product transactions" },
      { status: 500 },
    );
  }
}

export async function POST(request, { params }) {
  try {
    const body = await request.json();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";

    const res = await fetch(
      `${apiUrl}/api/products/${params.product_uid}/transactions`,
      {
        method: "POST",
        headers: walletHeaders(request, {
          "Content-Type": "application/json",
        }),
        body: JSON.stringify(body),
      },
    );

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json(
      { status: "error", error: "Failed to create product transaction" },
      { status: 500 },
    );
  }
}

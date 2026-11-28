import { NextResponse } from "next/server";
import { walletHeaders } from "@/src/lib/api-proxy";

export async function GET(request, { params }) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const res = await fetch(`${apiUrl}/api/products/${params.product_uid}`, {
      headers: walletHeaders(request),
    });
    const data = await res.json();

    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json(
      { status: "error", error: "Failed to fetch product" },
      { status: 500 },
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const body = await request.json();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";

    const res = await fetch(`${apiUrl}/api/products/${params.product_uid}`, {
      method: "PATCH",
      headers: walletHeaders(request, {
        "Content-Type": "application/json",
      }),
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json(
      { status: "error", error: "Failed to update product" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    const res = await fetch(`${apiUrl}/api/products/${params.product_uid}`, {
      method: "DELETE",
      headers: walletHeaders(request),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json(
      { status: "error", error: "Failed to delete product" },
      { status: 500 },
    );
  }
}

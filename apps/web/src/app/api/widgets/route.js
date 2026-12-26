import { NextResponse } from "next/server";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";

// Mirrors BlockchainAppWeb.TransactionController.widget_redirect.
// In mock mode there is no backend, so the redirect target is the pay app's
// standalone checkout, which takes the whole payment config from URL params.
export async function GET(request) {
  const incoming = new URL(request.url);

  if (!MOCKS_ENABLED) {
    return proxyToBackend(incoming);
  }

  const { db, networkName } = await import("@/src/lib/mock/data");

  const loose =
    incoming.searchParams.get("widget") ??
    incoming.searchParams.get("widget_uid") ??
    incoming.searchParams.get("widgetUid");
  const strict = loose == null;
  const rawRef =
    loose ??
    incoming.searchParams.get("widgetId") ??
    incoming.searchParams.get("widget_id");

  const ref = parseWidgetRef(rawRef, strict);
  if (ref === null) {
    return widgetError(400, "invalid_widget_id");
  }

  const widget = findWidget(db.widgets, ref, strict);
  if (!widget) {
    return widgetError(404, "widget_not_found", { widget_id: ref });
  }
  if (widget.is_active === false) {
    return widgetError(403, "widget_inactive");
  }

  const project = db.projects.find((p) => p.id === widget.project_id);
  if (!project) {
    return widgetError(404, "widget_not_found", { widget_id: ref });
  }

  const amount = widgetAmount(
    incoming.searchParams.get("amount"),
    widget.amount,
  );
  if (amount === null) {
    return widgetError(400, "missing_amount");
  }
  if (amount === undefined) {
    return widgetError(400, "invalid_amount");
  }

  const txId = `${Math.floor(Date.now() / 1000)}_${crypto
    .randomUUID()
    .replaceAll("-", "")}`;

  const payBase = (
    process.env.NEXT_PUBLIC_PAY_URL || `${incoming.origin}/pay`
  ).replace(/\/+$/, "");

  const checkout = new URL(`${payBase}/`);
  checkout.searchParams.set("amount", String(amount));
  checkout.searchParams.set(
    "currency",
    widget.currency_symbol || project.currency_symbol || "GRAM",
  );
  checkout.searchParams.set("network", networkName(project.network_id));
  if (project.wallet_address) {
    checkout.searchParams.set("address", project.wallet_address);
  }
  if (project.project_name) {
    checkout.searchParams.set("merchant", project.project_name);
  }
  checkout.searchParams.set("orderId", txId);
  checkout.searchParams.set("comment", txId);

  return NextResponse.redirect(checkout, 302);
}

async function proxyToBackend(incoming) {
  const backendUrl = (
    process.env.BACKEND_URL || "http://localhost:4000"
  ).replace(/\/+$/, "");

  try {
    const upstream = await fetch(
      `${backendUrl}/api/widgets${incoming.search}`,
      {
        redirect: "manual",
        cache: "no-store",
      },
    );

    const location = upstream.headers.get("location");
    if (location) {
      return NextResponse.redirect(location, upstream.status);
    }

    return new NextResponse(await upstream.text(), {
      status: upstream.status,
      headers: {
        "content-type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      { status: "error", error: "backend_unavailable" },
      { status: 502 },
    );
  }
}

function widgetError(status, error, extra = {}) {
  return NextResponse.json({ status: "error", error, ...extra }, { status });
}

function parseWidgetRef(raw, strict) {
  if (raw == null) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;

  if (strict) {
    return /^\d+$/.test(trimmed) && Number(trimmed) > 0 ? trimmed : null;
  }
  return trimmed;
}

function findWidget(widgets, ref, strict) {
  if (strict) {
    const id = Number(ref);
    return widgets.find((widget) => widget.id === id);
  }

  return (
    widgets.find((widget) => widget.widget_uid === ref) ??
    (/^\d+$/.test(ref)
      ? widgets.find((widget) => widget.id === Number(ref))
      : undefined)
  );
}

// Query param wins; widgets with a fixed price fall back to their amount.
// Returns null when no amount is available, undefined when it is invalid.
function widgetAmount(value, fixed) {
  if (value == null || value === "") {
    if (fixed == null || fixed === "") return null;
    const parsed = Number(fixed);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

// Builds embeddable snippets for a configured widget. The runtime widget.js
// is not shipped yet — snippets use plain HTML/JS that works today via the
// hosted payment page redirect.

export function widgetPayUrl(widget, amount) {
  const base = widget?.payment_url;
  if (!base) return "";

  const trimmed = String(amount ?? "").trim();
  if (!trimmed || widget?.amount != null) return base;

  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}amount=${encodeURIComponent(trimmed)}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function buildSnippets(widget, { amount, buttonLabel } = {}) {
  const url = widgetPayUrl(widget, amount);
  const label = buttonLabel?.trim() || widget?.title || "Pay";
  const currency =
    widget?.currency_symbol || widget?.project_currency_symbol || "";
  const price =
    widget?.amount != null ? `${widget.amount} ${currency}`.trim() : "";
  const buttonText = price ? `${label} — ${price}` : label;

  const snippets = [
    {
      id: "link",
      title: "Payment link",
      description: "Share this URL anywhere — email, chat, invoice.",
      code: url,
    },
    {
      id: "button",
      title: "Pay button (HTML)",
      description:
        "Drop-in anchor styled as a button. Opens the hosted checkout.",
      code: `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="rdp-pay-button" data-rdp-widget="${widget.widget_uid}">${escapeHtml(buttonText)}</a>`,
    },
    {
      id: "modal",
      title: "Pay button (modal)",
      description: "Opens the checkout in a popup window.",
      code: `<button type="button" onclick="window.open('${escapeHtml(url)}','rdp_pay_${widget.widget_uid}','width=480,height=720')">${escapeHtml(buttonText)}</button>`,
    },
  ];

  if (widget?.type === "paywall") {
    snippets.push({
      id: "paywall",
      title: "Paywall gate",
      description:
        "Wrap protected content. After payment the payer is redirected to the content URL.",
      code: `<div data-rdp-paywall="${widget.widget_uid}" data-pay-url="${escapeHtml(url)}">\n  <!-- protected content -->\n</div>`,
    });
  }

  if (widget?.type === "subscription") {
    snippets.push({
      id: "subscription",
      title: "Subscription note",
      description: `Billed ${widget.billing_period || "month"}ly at the fixed price. Recurring charges require the payer to re-authorize each period.`,
      code: `<!-- ${widget.title || "Subscription"}: ${widget.amount} ${currency} / ${widget.billing_period || "month"} -->\n<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Subscribe</a>`,
    });
  }

  return snippets;
}

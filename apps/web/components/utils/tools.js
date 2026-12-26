export function getStatusClass(status) {
  const value = String(status || "").toLowerCase();

  if (value === "confirmed" || value === "success" || value === "completed") {
    return "bg-success/10 text-success-foreground";
  }
  if (value === "failed" || value === "error") {
    return "bg-destructive/10 text-destructive dark:bg-destructive/20";
  }
  if (value === "refunded" || value === "created" || value === "new") {
    return "bg-muted text-muted-foreground";
  }
  if (value === "processing") {
    return "bg-info/10 text-info-foreground";
  }
  return "bg-warning/10 text-warning-foreground";
}

export function formatDate(ts) {
  if (!ts) return "-";
  return new Date(ts * 1000).toLocaleString();
}

export function truncateAddress(address) {
  if (!address) return "-";
  if (address.length <= 11) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

export function formatFullAmount(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return String(amount ?? "");
  return value.toLocaleString("en-US", {
    useGrouping: false,
    maximumFractionDigits: 20,
  });
}

export function formatUsdAmount(value, locale) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";

  const abs = Math.abs(number);

  return new Intl.NumberFormat(locale || "en", {
    style: "currency",
    currency: "USD",
    notation: abs >= 1000 ? "compact" : "standard",
    maximumFractionDigits: abs > 0 && abs < 1 ? 4 : 2,
  }).format(number);
}

export function copyToClipboard(text) {
  if (!text) return;
  navigator.clipboard.writeText(text);
}

export function getDonationLink(projectUid) {
  if (!projectUid) return "";

  const base = (
    process.env.NEXT_PUBLIC_PAY_URL || `${window.location.origin}/pay`
  ).replace(/\/$/, "");

  return `${base}/donation?project_uid=${encodeURIComponent(projectUid)}`;
}

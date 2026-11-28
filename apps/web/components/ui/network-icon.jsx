import { CurrencyIcon } from "@/components/ui/currency-icon";

const NETWORK_SYMBOLS = {
  TON: "TON",
  TRON: "TRX",
  TRX: "TRX",
  T: "TRX",
  ETH: "ETH",
  ETHEREUM: "ETH",
};

export function NetworkIcon({ name, className }) {
  const key = String(name || "")
    .trim()
    .toUpperCase();
  const symbol = NETWORK_SYMBOLS[key] || name;

  return <CurrencyIcon symbol={symbol} className={className} />;
}

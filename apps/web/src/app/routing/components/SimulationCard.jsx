"use client";

import { Plus, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import RouteTree from "@/src/app/routing/components/RouteTree";
import { useTranslations } from "@/src/hooks/useTranslations";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";
import {
  hopProvider,
  isCrossNetwork,
  providersForHop,
  swapsForNetwork,
} from "@/src/lib/swaps";

const API = process.env.NEXT_PUBLIC_API_URL || "";

const MAX_HOPS = 8;

const fmt = (value, digits = 8) =>
  Number.isFinite(value)
    ? value.toLocaleString(undefined, { maximumFractionDigits: digits })
    : "—";

const fmtUsd = (value) =>
  Number.isFinite(value)
    ? value.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 4,
      })
    : "—";

function PairLabel({ pair }) {
  return (
    <span className="flex items-center gap-2">
      <CurrencyIcon symbol={pair.symbol} className="size-4" />
      <span className="font-medium">{pair.symbol}</span>
      <span className="text-xs text-muted-foreground">{pair.networkName}</span>
    </span>
  );
}

// Server quotes serialize pairs with snake_case fields; map them back to the
// shape the rest of the card (and PairLabel) expects.
const adaptPair = (pair) => ({
  key: pair.key,
  symbol: pair.symbol,
  name: pair.name,
  networkId: pair.network_id,
  networkName: pair.network_name,
});

const adaptHop = (hop) => ({
  id: hop.id,
  from: adaptPair(hop.from),
  to: adaptPair(hop.to),
  ok: hop.ok,
  provider: hop.provider,
  providerKind: hop.provider_kind,
  rate: hop.rate,
  amountIn: hop.amount_in,
  commissionUsd: hop.commission_usd,
  amountOut: hop.amount_out,
});

export default function SimulationCard({
  pairs,
  accepted,
  payouts,
  rates,
  disabledSwaps = {},
  venueParams = {},
  projectUid,
}) {
  const { t } = useTranslations();

  const [amountInput, setAmountInput] = useState("");
  const [source, setSource] = useState("");
  const [payout, setPayout] = useState("");
  const [vias, setVias] = useState([]);
  const viaId = useRef(0);

  const pairsByKey = useMemo(
    () => new Map(pairs.map((pair) => [pair.key, pair])),
    [pairs],
  );

  // Swaps (Uniswap and other DEXes) run on a specific blockchain. A network
  // supports swaps while it has at least one enabled venue; networks missing
  // from the catalog can't be restricted and always allow swaps.
  const networkSwapsOn = useCallback(
    (pair) => {
      const providers = swapsForNetwork({ name: pair?.networkName });
      if (!providers.length) return true;
      const off = disabledSwaps?.[pair.networkId] || [];
      return providers.some((provider) => !off.includes(provider));
    },
    [disabledSwaps],
  );

  // Per-hop commission comes from the venue's fee parameter in the routing
  // settings; venues without a configured fee charge nothing.
  const hopFeePct = useCallback(
    (from, to) => {
      const providers = providersForHop(from, to);
      const provider = hopProvider(from.key, to.key, providers);
      if (!provider) return 0;
      const scope = isCrossNetwork(from, to) ? "cross" : String(to.networkId);
      const fee = venueParams?.[scope]?.[provider]?.fee;
      return Number.isFinite(fee) ? fee : 0;
    },
    [venueParams],
  );

  // A hop is possible when both endpoint networks allow swaps and the venue
  // deterministically assigned to the hop on the destination network is not
  // disabled there.
  const canSwap = useCallback(
    (from, to) => {
      if (from.key === to.key) return true;
      if (!networkSwapsOn(from) || !networkSwapsOn(to)) return false;
      const providers = providersForHop(from, to);
      const provider = hopProvider(from.key, to.key, providers);
      const off = disabledSwaps?.[to.networkId] || [];
      return !provider || !off.includes(provider);
    },
    [networkSwapsOn, disabledSwaps],
  );

  const acceptedPairs = useMemo(
    () => accepted.map((key) => pairsByKey.get(key)).filter(Boolean),
    [accepted, pairsByKey],
  );
  const payoutPairs = useMemo(
    () => payouts.map((key) => pairsByKey.get(key)).filter(Boolean),
    [payouts, pairsByKey],
  );

  const payoutKey = payouts.includes(payout) ? payout : payouts[0];
  const payoutPair = pairsByKey.get(payoutKey);

  // A source can differ from the payout only when a swap route exists.
  const sourceOptions = acceptedPairs.filter(
    (pair) => !payoutPair || canSwap(pair, payoutPair),
  );
  const sourceKey = sourceOptions.some((pair) => pair.key === source)
    ? source
    : (sourceOptions[0]?.key ?? payoutKey);
  const sourcePair = pairsByKey.get(sourceKey);

  // Via hops end at the payout, so they are only possible when the payout
  // network itself has swaps enabled.
  const viaAllowed = !!payoutPair && networkSwapsOn(payoutPair);

  const routePairs = useMemo(() => {
    const route = [sourcePair];
    for (const via of viaAllowed ? vias : []) {
      const pair = pairsByKey.get(via.key);
      if (pair) route.push(pair);
    }
    if (payoutPair) route.push(payoutPair);
    return route.filter(Boolean);
  }, [sourcePair, vias, payoutPair, pairsByKey, viaAllowed]);

  const amount = Number(amountInput.replace(",", "."));
  const amountValid = Number.isFinite(amount) && amount > 0;
  const canSimulate = amountValid && routePairs.length >= 2;

  const localHops = useMemo(() => {
    if (!canSimulate) return [];

    const result = [];
    let current = amount;
    let failed = false;

    for (let i = 0; i < routePairs.length - 1; i++) {
      const from = routePairs[i];
      const to = routePairs[i + 1];
      const rateFrom = rates[from.symbol];
      const rateTo = rates[to.symbol];

      if (
        failed ||
        !canSwap(from, to) ||
        typeof rateFrom !== "number" ||
        typeof rateTo !== "number" ||
        !(rateTo > 0)
      ) {
        result.push({ id: i, from, to, ok: false });
        failed = true;
        continue;
      }

      const usdIn = current * rateFrom;
      const commissionUsd = (usdIn * hopFeePct(from, to)) / 100;
      const amountOut = (usdIn - commissionUsd) / rateTo;

      result.push({
        id: i,
        from,
        to,
        ok: true,
        rate: rateFrom / rateTo,
        amountIn: current,
        commissionUsd,
        amountOut,
      });
      current = amountOut;
    }

    return result;
  }, [canSimulate, routePairs, rates, amount, hopFeePct, canSwap]);

  // In API mode the backend re-validates the route and resolves the venue
  // per hop; the local computation stays as a fallback (and for mock mode).
  const [serverHops, setServerHops] = useState(null);

  useEffect(() => {
    setServerHops(null);
    if (MOCKS_ENABLED || !canSimulate || !projectUid) return;

    const route = routePairs.map((pair) => pair.key);
    const via = route.slice(1, -1);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`${API}/api/swap/quote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_uid: projectUid,
          from: route[0],
          to: route[route.length - 1],
          via,
          amount: amountInput,
          venue_params: venueParams || {},
          rates,
        }),
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.status === "ok" && Array.isArray(data.hops)) {
            setServerHops(data.hops.map(adaptHop));
          }
        })
        .catch(() => {});
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [routePairs, canSimulate, projectUid, amountInput, venueParams, rates]);

  const hops = serverHops ?? localHops;

  const allOk = hops.length > 0 && hops.every((hop) => hop.ok);
  const totalCommissionUsd = allOk
    ? hops.reduce((sum, hop) => sum + hop.commissionUsd, 0)
    : null;
  const finalAmount = allOk ? hops[hops.length - 1].amountOut : null;
  const finalSymbol = payoutPair?.symbol;

  const viaOptions = (index) => {
    const prevKey = index === 0 ? sourceKey : vias[index - 1].key;
    return pairs.filter(
      (pair) =>
        networkSwapsOn(pair) &&
        pair.key !== sourceKey &&
        pair.key !== payoutKey &&
        pair.key !== prevKey,
    );
  };

  const setVia = (index, key) =>
    setVias((prev) =>
      prev.map((item, i) => (i === index ? { ...item, key } : item)),
    );

  const addVia = () => {
    const options = viaOptions(vias.length);
    if (!options.length) return;
    viaId.current += 1;
    setVias((prev) => [...prev, { id: viaId.current, key: options[0].key }]);
  };

  const removeVia = (index) =>
    setVias((prev) => prev.filter((_, i) => i !== index));

  const pairSelect = (value, onChange, options, placeholder) => (
    <Select value={value || ""} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((pair) => (
          <SelectItem key={pair.key} value={pair.key}>
            <PairLabel pair={pair} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <Card className="mt-4 max-w-3xl shrink-0">
      <CardHeader>
        <CardTitle>{t("routing.simTitle")}</CardTitle>
        <CardDescription>{t("routing.simHint")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {t("routing.simAmount")}
            </span>
            <Input
              inputMode="decimal"
              placeholder="0.00"
              value={amountInput}
              onChange={(event) => setAmountInput(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {t("routing.simSource")}
            </span>
            {pairSelect(
              sourceKey,
              setSource,
              sourceOptions,
              t("routing.simSource"),
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {t("routing.simPayout")}
            </span>
            {pairSelect(
              payoutKey,
              setPayout,
              payoutPairs,
              t("routing.simPayout"),
            )}
          </div>
        </div>

        {viaAllowed && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">{t("routing.simVia")}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {vias.length}/{MAX_HOPS}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("routing.simViaHint")}
            </p>
            {vias.length > 0 && (
              <div className="flex flex-col gap-2">
                {vias.map((via, index) => (
                  <div key={via.id} className="flex items-center gap-2">
                    <span className="w-10 shrink-0 text-xs text-muted-foreground tabular-nums">
                      {index + 1}.
                    </span>
                    <div className="min-w-0 flex-1">
                      {pairSelect(
                        pairsByKey.has(via.key) ? via.key : "",
                        (value) => setVia(index, value),
                        viaOptions(index),
                        t("routing.simViaPick"),
                      )}
                    </div>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => removeVia(index)}
                      aria-label={t("routing.simRemoveHop")}
                    >
                      <X />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            <div>
              <Button
                size="sm"
                variant="outline"
                onClick={addVia}
                disabled={
                  vias.length >= MAX_HOPS || !viaOptions(vias.length).length
                }
              >
                <Plus />
                {t("routing.simAddHop")}
              </Button>
            </div>
          </div>
        )}

        <RouteTree
          inputs={acceptedPairs}
          outputs={payoutPairs}
          sourceKey={sourceKey}
          payoutKey={payoutKey}
          routePairs={routePairs}
          canSwap={canSwap}
          disabledSwaps={disabledSwaps}
          venueParams={venueParams}
          hops={hops}
          onPickInput={setSource}
          onPickOutput={setPayout}
        />

        {!amountValid ? (
          <p className="text-sm text-muted-foreground">
            {t("routing.simAmountHint")}
          </p>
        ) : routePairs.length < 2 ? (
          <p className="text-sm text-muted-foreground">
            {t("routing.simRouteHint")}
          </p>
        ) : hops.length === 0 ? null : (
          <div className="flex flex-col gap-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">{t("routing.simHop")}</TableHead>
                  <TableHead>{t("routing.simRoute")}</TableHead>
                  <TableHead className="text-right">
                    {t("routing.simRate")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("routing.simCommissionCol")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("routing.simReceived")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {hops.map((hop) => (
                  <TableRow key={hop.id}>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {hop.id + 1}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1.5">
                        <PairLabel pair={hop.from} />
                        <span className="text-muted-foreground">→</span>
                        <PairLabel pair={hop.to} />
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {hop.ok ? fmt(hop.rate, 6) : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {hop.ok ? fmtUsd(hop.commissionUsd) : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {hop.ok ? `${fmt(hop.amountOut)} ${hop.to.symbol}` : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              {allOk && (
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={3} className="text-muted-foreground">
                      {t("routing.simTotal")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmtUsd(totalCommissionUsd)}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {fmt(finalAmount)} {finalSymbol}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              )}
            </Table>
            {!allOk && (
              <p className="text-xs text-muted-foreground">
                {t("routing.simNoRate")}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

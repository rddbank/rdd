"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTranslations } from "@/src/hooks/useTranslations";
import { CROSS_SWAPS, swapsForNetwork, venueKind } from "@/src/lib/swaps";

const KIND_KEYS = { dex: "treeDex", router: "treeRouter", cross: "treeCross" };

const fmtTvl = (value) =>
  Number.isFinite(value)
    ? value.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        notation: "compact",
        maximumFractionDigits: 1,
      })
    : "—";

function VenueRow({ scope, provider, params, onRefresh }) {
  const { t } = useTranslations();
  const kindKey = KIND_KEYS[venueKind(provider)] || "treeDex";

  return (
    <div className="flex items-center gap-3 py-1.5">
      <span className="w-32 shrink-0 truncate text-sm font-medium">
        {provider}
      </span>
      <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
        {t(`routing.${kindKey}`)}
      </span>
      <span className="ml-auto text-xs text-muted-foreground tabular-nums">
        {t("routing.venueFee")}:{" "}
        {Number.isFinite(params?.fee) ? `${params.fee}%` : "—"}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">
        {t("routing.venueTvl")}: {fmtTvl(params?.tvl)}
      </span>
      <Button
        size="icon-sm"
        variant="ghost"
        onClick={() => onRefresh(scope, provider)}
        aria-label={t("routing.venueRefresh")}
      >
        <RefreshCw />
      </Button>
    </div>
  );
}

export default function VenueParamsCard({
  networks,
  venueParams,
  onRefresh,
  onRefreshAll,
}) {
  const { t } = useTranslations();

  const groups = [
    ...(networks || [])
      .map((network) => ({
        scope: String(network.id),
        title: network.name,
        venues: swapsForNetwork(network),
      }))
      .filter((group) => group.venues.length > 0),
    { scope: "cross", title: t("routing.venueCross"), venues: CROSS_SWAPS },
  ];

  if (!groups.length) return null;

  return (
    <Card className="mt-4 max-w-3xl shrink-0">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>{t("routing.venueParamsTitle")}</CardTitle>
            <CardDescription>{t("routing.venueParamsHint")}</CardDescription>
          </div>
          <Button size="sm" variant="outline" onClick={onRefreshAll}>
            <RefreshCw />
            {t("routing.venueRefreshAll")}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {groups.map((group) => (
          <div key={group.scope} className="flex flex-col">
            <h4 className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {group.title}
            </h4>
            <div className="divide-y">
              {group.venues.map((provider) => (
                <VenueRow
                  key={provider}
                  scope={group.scope}
                  provider={provider}
                  params={venueParams?.[group.scope]?.[provider]}
                  onRefresh={onRefresh}
                />
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

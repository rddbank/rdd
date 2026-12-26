"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTranslations } from "@/src/hooks/useTranslations";
import { CROSS_SWAPS, swapsForNetwork, venueKind } from "@/src/lib/swaps";

const KIND_KEYS = { dex: "treeDex", router: "treeRouter", cross: "treeCross" };

function VenueRow({ scope, provider, params, onField }) {
  const { t } = useTranslations();
  const kindKey = KIND_KEYS[venueKind(provider)] || "treeDex";
  const fieldId = `${scope}-${provider}`.replace(/[^a-z0-9]/gi, "");

  return (
    <div className="flex items-center gap-3 py-1.5">
      <span className="w-32 shrink-0 truncate text-sm font-medium">
        {provider}
      </span>
      <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
        {t(`routing.${kindKey}`)}
      </span>
      <label
        className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground"
        htmlFor={`venue-fee-${fieldId}`}
      >
        {t("routing.venueFee")}
        <Input
          id={`venue-fee-${fieldId}`}
          type="number"
          min="0"
          step="any"
          className="h-7 w-20 text-right tabular-nums"
          value={params?.fee ?? ""}
          onChange={(event) => onField("fee", event.target.value)}
        />
      </label>
      <label
        className="flex items-center gap-1.5 text-xs text-muted-foreground"
        htmlFor={`venue-tvl-${fieldId}`}
      >
        {t("routing.venueTvl")}
        <Input
          id={`venue-tvl-${fieldId}`}
          type="number"
          min="0"
          step="any"
          className="h-7 w-24 text-right tabular-nums"
          value={params?.tvl ?? ""}
          onChange={(event) => onField("tvl", event.target.value)}
        />
      </label>
    </div>
  );
}

export default function VenueParamsCard({ networks, venueParams, onChange }) {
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
        <CardTitle>{t("routing.venueParamsTitle")}</CardTitle>
        <CardDescription>{t("routing.venueParamsHint")}</CardDescription>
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
                  onField={(field, value) =>
                    onChange(group.scope, provider, field, value)
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

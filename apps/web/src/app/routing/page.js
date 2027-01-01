"use client";

import { Check, RotateCcw, Save } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PageReveal from "@/components/page-reveal";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { NetworkIcon } from "@/components/ui/network-icon";
import Projects, { ProjectsSkeleton } from "@/components/ui/projects";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import SimulationCard from "@/src/app/routing/components/SimulationCard";
import VenueParamsCard from "@/src/app/routing/components/VenueParamsCard";
import { useAppWallet } from "@/src/hooks/useAppWallet";
import { useCurrencyRates } from "@/src/hooks/useCurrencyRates";
import { useProjects } from "@/src/hooks/useProjects";
import { useTranslations } from "@/src/hooks/useTranslations";
import { useWallets } from "@/src/hooks/wallets";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";
import { CROSS_SWAPS, configureSwaps, swapsForNetwork } from "@/src/lib/swaps";

const API = process.env.NEXT_PUBLIC_API_URL || "";
const STORAGE_KEY = "rd.routing.v1";
const MAX_PAYOUTS = 5;

const pairKey = (symbol, networkId) => `${symbol}@${networkId}`;

// Demo fee (%) and TVL ($) per venue, seeded only in mock mode so the
// venue parameters card is not empty without a backend.
const MOCK_VENUE_PARAMS = {
  Uniswap: { fee: 0.3, tvl: 4_200_000_000 },
  Curve: { fee: 0.04, tvl: 1_900_000_000 },
  Balancer: { fee: 0.3, tvl: 600_000_000 },
  SushiSwap: { fee: 0.3, tvl: 220_000_000 },
  "1inch": { fee: 0.5, tvl: 380_000_000 },
  PancakeSwap: { fee: 0.25, tvl: 1_100_000_000 },
  Biswap: { fee: 0.2, tvl: 90_000_000 },
  ApeSwap: { fee: 0.2, tvl: 45_000_000 },
  QuickSwap: { fee: 0.3, tvl: 280_000_000 },
  Aerodrome: { fee: 0.3, tvl: 700_000_000 },
  Camelot: { fee: 0.3, tvl: 190_000_000 },
  Velodrome: { fee: 0.3, tvl: 320_000_000 },
  TraderJoe: { fee: 0.3, tvl: 210_000_000 },
  Pangolin: { fee: 0.3, tvl: 60_000_000 },
  SunSwap: { fee: 0.3, tvl: 480_000_000 },
  "STON.fi": { fee: 0.3, tvl: 260_000_000 },
  DeDust: { fee: 0.4, tvl: 140_000_000 },
  TONCO: { fee: 0.5, tvl: 75_000_000 },
  Jupiter: { fee: 0.1, tvl: 850_000_000 },
  Raydium: { fee: 0.25, tvl: 1_300_000_000 },
  Orca: { fee: 0.3, tvl: 420_000_000 },
  Meteora: { fee: 0.25, tvl: 300_000_000 },
  Across: { fee: 0.06, tvl: 1_500_000_000 },
  Stargate: { fee: 0.06, tvl: 900_000_000 },
  Relay: { fee: 0.1, tvl: 350_000_000 },
  deBridge: { fee: 0.08, tvl: 500_000_000 },
  "LI.FI": { fee: 0.2, tvl: 280_000_000 },
};

function mockVenueParams(networks) {
  const params = {};
  (networks || []).forEach((network) => {
    const venues = {};
    swapsForNetwork(network).forEach((provider) => {
      if (MOCK_VENUE_PARAMS[provider]) {
        venues[provider] = { ...MOCK_VENUE_PARAMS[provider] };
      }
    });
    if (Object.keys(venues).length) params[String(network.id)] = venues;
  });
  const cross = {};
  CROSS_SWAPS.forEach((provider) => {
    if (MOCK_VENUE_PARAMS[provider]) {
      cross[provider] = { ...MOCK_VENUE_PARAMS[provider] };
    }
  });
  if (Object.keys(cross).length) params.cross = cross;
  return params;
}

// Stored per-venue params win field-by-field; venues or fields the project
// never set fall back to the demo defaults so the card is never empty.
function mergeVenueParams(defaults, stored) {
  const merged = {};
  Object.entries(defaults || {}).forEach(([scope, providers]) => {
    merged[scope] = { ...providers };
  });
  Object.entries(stored || {}).forEach(([scope, providers]) => {
    const target = { ...(merged[scope] || {}) };
    Object.entries(providers || {}).forEach(([provider, params]) => {
      target[provider] = { ...(target[provider] || {}), ...params };
    });
    merged[scope] = target;
  });
  return merged;
}

function loadRoutingSettings() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function validKeys(list, pairs) {
  const allowed = new Set(pairs.map((pair) => pair.key));
  return (Array.isArray(list) ? list : []).filter((key) => allowed.has(key));
}

export default function RoutingPage() {
  const wallet = useAppWallet();
  const { t } = useTranslations();
  const { wallets } = useWallets();
  const {
    projects,
    networks,
    networksMap,
    selectedProject,
    setSelectedProject,
    loadingProjects,
  } = useProjects(wallet);

  const [networkCurrencies, setNetworkCurrencies] = useState({});
  const [settings, setSettings] = useState({});
  const [draft, setDraft] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  // Venue parameter defaults come from the swaps catalog request: in API
  // mode the card stays empty until GET /api/swaps configures the catalog.
  const [catalogReady, setCatalogReady] = useState(MOCKS_ENABLED);
  const fetchedRouting = useRef({});

  useEffect(() => {
    setSettings(loadRoutingSettings());
  }, []);

  // Swap venue catalog and per-project routing settings live on the backend
  // in API mode; localStorage remains the store for mock/demo mode.
  useEffect(() => {
    if (MOCKS_ENABLED) return;

    fetch(`${API}/api/swaps`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.networks) {
          configureSwaps(data);
          setCatalogReady(true);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (MOCKS_ENABLED || !selectedProject?.project_uid) return;
    const uid = selectedProject.project_uid;
    if (fetchedRouting.current[uid]) return;
    fetchedRouting.current[uid] = true;

    fetch(`${API}/api/projects/${uid}/routing`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const routing = data?.routing;
        if (!routing?.payouts?.length && !routing?.accepted?.length) return;
        setSettings((prev) => ({
          ...prev,
          [uid]: { ...prev[uid], ...routing },
        }));
      })
      .catch(() => {});
  }, [selectedProject]);

  useEffect(() => {
    let cancelled = false;

    (networks || []).forEach((network) => {
      fetch(`${API}/api/networks/${network.id}/currencies`)
        .then((res) => res.json())
        .then((data) => {
          if (cancelled) return;
          setNetworkCurrencies((prev) => ({
            ...prev,
            [network.id]: Array.isArray(data.currencies) ? data.currencies : [],
          }));
        })
        .catch(() => {});
    });

    return () => {
      cancelled = true;
    };
  }, [networks]);

  // Every selectable route is a currency + network pair, since the same
  // symbol (e.g. USDT) lives on several networks.
  const pairs = useMemo(() => {
    const list = [];
    (networks || []).forEach((network) => {
      (networkCurrencies[network.id] || []).forEach((currency) => {
        if (!currency.is_active) return;
        list.push({
          key: pairKey(currency.symbol, network.id),
          symbol: currency.symbol,
          name: currency.name,
          networkId: network.id,
          networkName: network.name,
        });
      });
    });
    return list;
  }, [networks, networkCurrencies]);

  const pairSymbols = useMemo(() => pairs.map((pair) => pair.symbol), [pairs]);
  const rates = useCurrencyRates(pairSymbols);

  const defaultPayout = useCallback(
    (project) => {
      const preferred = pairKey(project?.currency_symbol, project?.network_id);
      return pairs.some((pair) => pair.key === preferred)
        ? preferred
        : (pairs[0]?.key ?? "");
    },
    [pairs],
  );

  const defaultDraft = useCallback(
    (project) => {
      const payout = defaultPayout(project);
      return {
        payouts: [payout],
        accepted: [payout],
        payoutWallets: { [payout]: project?.wallet_address ?? "" },
        disabledSwaps: {},
        venueParams: catalogReady ? mockVenueParams(networks) : {},
      };
    },
    [defaultPayout, networks, catalogReady],
  );

  // Each project keeps its own routing configuration.
  useEffect(() => {
    if (!selectedProject || !pairs.length) {
      if (!selectedProject) setDraft(null);
      return;
    }

    const stored = settings[selectedProject.project_uid];
    const fallback = defaultDraft(selectedProject);

    if (stored && (stored.payouts || stored.payout || stored.accepted)) {
      // Migrate older shapes: single `payout` and route chains from the
      // multi-route editor both collapse into payout/accepted lists.
      const payouts = validKeys(stored.payouts, pairs).slice(0, MAX_PAYOUTS);
      if (!payouts.length && stored.payout) {
        const single = validKeys([stored.payout], pairs);
        if (single.length) payouts.push(single[0]);
      }
      if (!payouts.length) payouts.push(fallback.payouts[0]);

      const accepted = validKeys(stored.accepted, pairs);
      if (!accepted.length && Array.isArray(stored.routes)) {
        accepted.push(
          ...validKeys(
            stored.routes.map((route) => route?.[0]),
            pairs,
          ),
        );
      }
      if (!accepted.length) accepted.push(...payouts);

      // Payout wallets are stored per payout currency; the legacy single
      // `wallet` field migrates onto every payout that has none.
      const storedWallets =
        stored.payoutWallets && typeof stored.payoutWallets === "object"
          ? stored.payoutWallets
          : stored.wallets && typeof stored.wallets === "object"
            ? stored.wallets
            : {};
      const legacyWallet =
        typeof stored.wallet === "string" && stored.wallet ? stored.wallet : "";

      const payoutWallets = {};
      [...new Set(payouts)].forEach((key) => {
        const value = storedWallets[key];
        payoutWallets[key] =
          typeof value === "string" && value
            ? value
            : legacyWallet || fallback.payoutWallets[key] || "";
      });

      // Swap venues are stored per network id. Older shapes disabled whole
      // networks (`swapsEnabled`, `swapsDisabledNetworks`); map those onto
      // every known venue of the affected networks.
      const networkById = new Map(
        (networks || []).map((network) => [network.id, network]),
      );
      const disabledSwaps = {};

      const disableProvider = (networkId, provider) => {
        const list = disabledSwaps[networkId] || [];
        if (!list.includes(provider)) {
          disabledSwaps[networkId] = [...list, provider];
        }
      };
      const disableAllProviders = (networkId) => {
        swapsForNetwork(networkById.get(networkId) || {}).forEach(
          (provider) => {
            disableProvider(networkId, provider);
          },
        );
      };

      const storedSwaps = stored.disabledSwaps;
      if (storedSwaps && typeof storedSwaps === "object") {
        Object.entries(storedSwaps).forEach(([id, list]) => {
          const networkId = Number(id);
          const network = networkById.get(networkId);
          if (!network || !Array.isArray(list)) return;
          const known = swapsForNetwork(network);
          list
            .filter((provider) => known.includes(provider))
            .forEach((provider) => {
              disableProvider(networkId, provider);
            });
        });
      }

      if (stored.swapsEnabled === false) {
        networkById.forEach((_, id) => {
          disableAllProviders(id);
        });
      } else if (Array.isArray(stored.swapsDisabledNetworks)) {
        stored.swapsDisabledNetworks.forEach(disableAllProviders);
      }

      setDraft({
        payouts: [...new Set(payouts)],
        accepted: [...new Set(accepted)],
        payoutWallets,
        disabledSwaps,
        venueParams: mergeVenueParams(
          catalogReady ? mockVenueParams(networks) : {},
          stored.venueParams,
        ),
      });
    } else {
      setDraft(fallback);
    }
    setDirty(false);
    setSaved(false);
  }, [selectedProject, settings, pairs, networks, defaultDraft, catalogReady]);

  const markDirty = () => {
    setDirty(true);
    setSaved(false);
  };

  const toggle = (field, key, limit) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const list = prev[field];
      const has = list.includes(key);
      if (has) {
        const next = { ...prev, [field]: list.filter((item) => item !== key) };
        if (field === "payouts" && prev.payoutWallets) {
          const { [key]: _removed, ...rest } = prev.payoutWallets;
          next.payoutWallets = rest;
        }
        return next;
      }
      if (limit && list.length >= limit) return prev;
      const next = { ...prev, [field]: [...list, key] };
      if (field === "payouts") {
        next.payoutWallets = {
          ...prev.payoutWallets,
          [key]:
            prev.payoutWallets?.[key] ?? selectedProject?.wallet_address ?? "",
        };
      }
      return next;
    });
    markDirty();
  };

  const save = () => {
    if (!selectedProject || !draft) return;
    if (!draft.payouts.length || !draft.accepted.length) return;

    const next = {
      ...settings,
      [selectedProject.project_uid]: {
        payouts: draft.payouts.slice(0, MAX_PAYOUTS),
        accepted: draft.accepted,
        payoutWallets: Object.fromEntries(
          draft.payouts
            .slice(0, MAX_PAYOUTS)
            .map((key) => [key, draft.payoutWallets?.[key] || ""]),
        ),
        disabledSwaps: draft.disabledSwaps || {},
        venueParams: draft.venueParams || {},
      },
    };

    setSettings(next);
    setDraft({
      payouts: next[selectedProject.project_uid].payouts,
      accepted: next[selectedProject.project_uid].accepted,
      payoutWallets: next[selectedProject.project_uid].payoutWallets,
      disabledSwaps: next[selectedProject.project_uid].disabledSwaps,
      venueParams: next[selectedProject.project_uid].venueParams,
    });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));

    if (!MOCKS_ENABLED) {
      fetch(`${API}/api/projects/${selectedProject.project_uid}/routing`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ routing: next[selectedProject.project_uid] }),
      }).catch(() => {});
    }

    setDirty(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  // Payout destinations: the project's own wallet plus every saved wallet.
  const walletOptions = useMemo(() => {
    const addresses = [
      selectedProject?.wallet_address,
      ...(wallets || []).map((wallet) => wallet.address),
      ...Object.values(draft?.payoutWallets || {}),
    ].filter(Boolean);
    return [...new Set(addresses)];
  }, [selectedProject, wallets, draft?.payoutWallets]);

  const reset = () => {
    if (!selectedProject) return;
    setDraft(defaultDraft(selectedProject));
    markDirty();
  };

  // Swap venues are configured per network: pick a network, then toggle the
  // individual DEXes/aggregators that must not be used on it.
  const [swapNetworkId, setSwapNetworkId] = useState(null);

  const swapNetwork =
    (networks || []).find((network) => network.id === swapNetworkId) ||
    networks?.[0];
  const swapProviders = swapsForNetwork(swapNetwork || {});

  const swapProviderOff = (provider) =>
    (draft?.disabledSwaps?.[swapNetwork?.id] || []).includes(provider);

  const toggleSwapProvider = (provider) => {
    const networkId = swapNetwork?.id;
    if (networkId == null) return;
    setDraft((prev) => {
      if (!prev) return prev;
      const map = { ...(prev.disabledSwaps || {}) };
      const list = map[networkId] || [];
      map[networkId] = list.includes(provider)
        ? list.filter((item) => item !== provider)
        : [...list, provider];
      return { ...prev, disabledSwaps: map };
    });
    markDirty();
  };

  // Venue params are system-loaded: refresh pulls the current defaults for
  // one venue or for the whole catalog instead of accepting typed input.
  const refreshVenueParams = (scope, provider) => {
    const defaults = mockVenueParams(networks);
    setDraft((prev) => {
      if (!prev) return prev;
      const scopes = { ...(prev.venueParams || {}) };
      const providers = { ...(scopes[scope] || {}) };
      const fallback = defaults[scope]?.[provider];
      if (fallback) providers[provider] = { ...fallback };
      else delete providers[provider];
      if (Object.keys(providers).length) scopes[scope] = providers;
      else delete scopes[scope];
      return { ...prev, venueParams: scopes };
    });
    markDirty();
  };

  const refreshAllVenueParams = () => {
    setDraft((prev) =>
      prev ? { ...prev, venueParams: mockVenueParams(networks) } : prev,
    );
    markDirty();
  };

  const pairChip = (pair, field, limit) => {
    const active = draft?.[field]?.includes(pair.key);
    const blocked =
      !active &&
      field === "payouts" &&
      (draft?.payouts?.length ?? 0) >= MAX_PAYOUTS;

    return (
      <button
        key={pair.key}
        type="button"
        onClick={() => toggle(field, pair.key, limit)}
        disabled={blocked}
        aria-pressed={active}
        className={cn(
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
          active
            ? "border-primary bg-primary/10"
            : "border-border hover:bg-accent",
          blocked && "cursor-not-allowed opacity-40 hover:bg-transparent",
        )}
      >
        <CurrencyIcon symbol={pair.symbol} className="size-4" />
        <span className="font-medium">{pair.symbol}</span>
        <span className="text-xs text-muted-foreground">
          {pair.networkName}
        </span>
      </button>
    );
  };

  return (
    <PageReveal>
      {loadingProjects
        ? <ProjectsSkeleton />
        : !projects || projects.length === 0
          ? <div className="flex h-full items-center justify-center py-12 text-center text-sm text-muted-foreground">
              {t("routing.noProjects")}
            </div>
          : <>
              <Projects
                loading={false}
                projects={projects}
                selectedProject={selectedProject}
                networksMap={networksMap}
                onSelectProject={setSelectedProject}
                onOpenProjectSettings={() => {}}
                onCreateProject={() => {}}
                showCreateButton={false}
              />

              {selectedProject && draft
                ? <>
                    <Card className="mt-1 max-w-3xl shrink-0">
                      <CardHeader>
                        <CardTitle>{selectedProject.project_name}</CardTitle>
                        <CardDescription>
                          {t("routing.description")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-6">
                        {(networks || []).length > 0 && (
                          <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium">
                              {t("routing.swaps")}
                            </span>
                            <p className="text-xs text-muted-foreground">
                              {t("routing.swapsHint")}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {(networks || []).map((network) => {
                                const selected = swapNetwork?.id === network.id;
                                return (
                                  <button
                                    key={network.id}
                                    type="button"
                                    onClick={() => setSwapNetworkId(network.id)}
                                    aria-pressed={selected}
                                    className={cn(
                                      "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
                                      selected
                                        ? "border-primary bg-primary/10"
                                        : "border-border hover:bg-accent",
                                    )}
                                  >
                                    <NetworkIcon
                                      name={network.name}
                                      className="size-4"
                                    />
                                    <span className="font-medium">
                                      {network.name}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            {swapProviders.length > 0
                              ? <div className="flex flex-wrap gap-2">
                                  {swapProviders.map((provider) => {
                                    const enabled = !swapProviderOff(provider);
                                    return (
                                      <div
                                        key={provider}
                                        className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2 text-sm"
                                      >
                                        <Checkbox
                                          checked={enabled}
                                          onCheckedChange={() =>
                                            toggleSwapProvider(provider)
                                          }
                                        />
                                        <span
                                          className={cn(
                                            "font-medium",
                                            !enabled && "text-muted-foreground",
                                          )}
                                        >
                                          {provider}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              : <p className="text-xs text-muted-foreground">
                                  {t("routing.swapsNone")}
                                </p>}
                          </div>
                        )}

                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">
                              {t("routing.payoutCurrencies")}
                            </span>
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {draft.payouts.length}/{MAX_PAYOUTS}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {t("routing.payoutHint")}
                          </p>
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                            {pairs.map((pair) =>
                              pairChip(pair, "payouts", MAX_PAYOUTS),
                            )}
                          </div>
                        </div>

                        {draft.payouts.length > 0 && (
                          <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium">
                              {t("routing.payoutWallet")}
                            </span>
                            <p className="text-xs text-muted-foreground">
                              {t("routing.payoutWalletHint")}
                            </p>
                            <div className="flex flex-col gap-2">
                              {draft.payouts.map((key) => {
                                const pair = pairs.find(
                                  (item) => item.key === key,
                                );
                                if (!pair) return null;

                                return (
                                  <div
                                    key={key}
                                    className="flex items-center gap-3"
                                  >
                                    <div className="flex w-36 shrink-0 items-center gap-2 text-sm">
                                      <CurrencyIcon
                                        symbol={pair.symbol}
                                        className="size-4"
                                      />
                                      <span className="font-medium">
                                        {pair.symbol}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        {pair.networkName}
                                      </span>
                                    </div>
                                    <Select
                                      value={draft.payoutWallets?.[key] || ""}
                                      onValueChange={(value) => {
                                        setDraft((prev) =>
                                          prev
                                            ? {
                                                ...prev,
                                                payoutWallets: {
                                                  ...prev.payoutWallets,
                                                  [key]: value,
                                                },
                                              }
                                            : prev,
                                        );
                                        markDirty();
                                      }}
                                      disabled={!walletOptions.length}
                                    >
                                      <SelectTrigger className="flex-1">
                                        <SelectValue
                                          placeholder={t(
                                            "routing.selectWallet",
                                          )}
                                        />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {walletOptions.map((address) => (
                                          <SelectItem
                                            key={address}
                                            value={address}
                                          >
                                            <span className="font-mono text-xs">
                                              {address}
                                            </span>
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-2">
                          <span className="text-sm font-medium">
                            {t("routing.acceptedCurrencies")}
                          </span>
                          <p className="text-xs text-muted-foreground">
                            {t("routing.acceptedHint")}
                          </p>
                          <ScrollArea className="max-h-56 rounded-lg border border-border">
                            <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-4">
                              {pairs.map((pair) => pairChip(pair, "accepted"))}
                            </div>
                          </ScrollArea>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={save}
                            disabled={
                              !dirty ||
                              !draft.payouts.length ||
                              !draft.accepted.length
                            }
                          >
                            {saved ? <Check /> : <Save />}
                            {saved ? t("routing.saved") : t("routing.save")}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={reset}
                            disabled={!dirty}
                          >
                            <RotateCcw />
                            {t("routing.reset")}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                    <VenueParamsCard
                      networks={networks}
                      venueParams={draft.venueParams}
                      onRefresh={refreshVenueParams}
                      onRefreshAll={refreshAllVenueParams}
                    />
                    <SimulationCard
                      key={selectedProject.project_uid}
                      pairs={pairs}
                      accepted={draft.accepted}
                      payouts={draft.payouts}
                      rates={rates}
                      disabledSwaps={draft.disabledSwaps || {}}
                      venueParams={draft.venueParams}
                      projectUid={selectedProject.project_uid}
                    />
                  </>
                : <div className="flex flex-1 items-center justify-center py-12 text-center text-sm text-muted-foreground">
                    {selectedProject
                      ? t("admin.loading")
                      : t("routing.selectProject")}
                  </div>}
            </>}
    </PageReveal>
  );
}

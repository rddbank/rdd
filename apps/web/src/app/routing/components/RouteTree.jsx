"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/src/hooks/useTranslations";
import {
  hopProvider,
  isCrossNetwork,
  providersForHop,
  venueKind,
} from "@/src/lib/swaps";

const NODE_W = 200;
const NODE_H = 48;
const ROW_GAP = 16;
const COL_GAP = 280;
const PAD = 32;
const MIN_K = 0.3;
const MAX_K = 2.5;

const INPUT_X = PAD;
const VENUE_X = PAD + COL_GAP;
const OUTPUT_X = PAD + COL_GAP * 2;

// Venue for a hop: the deterministic provider chosen on the destination
// network, its configured fee and whether that provider or the whole network
// is switched off in the project settings.
function hopVenue(from, to, disabledSwaps, venueParams) {
  const providers = providersForHop(from, to);
  const provider = hopProvider(from.key, to.key, providers);
  const off = disabledSwaps?.[to?.networkId] || [];
  const scope = isCrossNetwork(from, to)
    ? "cross"
    : to?.networkId != null
      ? String(to.networkId)
      : null;
  const rawFee =
    provider && scope ? venueParams?.[scope]?.[provider]?.fee : null;
  return {
    provider,
    networkId: to?.networkId,
    networkName: to?.networkName,
    fee: Number.isFinite(rawFee) ? rawFee : null,
    key: provider ? `${provider}@${to?.networkId ?? to?.networkName}` : null,
    providerOff: !!provider && off.includes(provider),
    networkOff:
      providers.length > 0 && providers.every((item) => off.includes(item)),
  };
}

function CanvasNode({ pair, x, y, used, selected, onHover, onSelect }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "absolute flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        used && "border-primary/60",
        selected && "ring-2 ring-primary/70",
      )}
      style={{
        left: x,
        top: y,
        width: NODE_W,
        height: NODE_H,
        ...(used || selected
          ? {
              background:
                "color-mix(in oklab, var(--primary) 10%, var(--card))",
            }
          : {}),
      }}
      onClick={onSelect}
      onMouseEnter={() => onHover(pair.key)}
      onMouseLeave={() => onHover(null)}
    >
      <CurrencyIcon symbol={pair.symbol} className="size-4 shrink-0" />
      <span className="truncate text-sm font-medium">{pair.symbol}</span>
      <span className="ml-auto truncate text-xs text-muted-foreground">
        {pair.networkName}
      </span>
    </button>
  );
}

function VenueNode({ venue, x, y, active, used, onHover }) {
  const { t } = useTranslations();
  const kind = venueKind(venue.provider);
  const kindLabel =
    kind === "router"
      ? t("routing.treeRouter")
      : kind === "cross"
        ? t("routing.treeCross")
        : t("routing.treeDex");
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover only highlights connected edges
    <div
      className={cn(
        "absolute flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 shadow-sm",
        used && "border-primary/60",
        active && "ring-1 ring-primary/40",
        venue.disabled && "opacity-60",
      )}
      style={{
        left: x,
        top: y,
        width: NODE_W,
        height: NODE_H,
        ...(used
          ? {
              background:
                "color-mix(in oklab, var(--primary) 10%, var(--card))",
            }
          : {}),
      }}
      onMouseEnter={() => onHover(venue.key)}
      onMouseLeave={() => onHover(null)}
    >
      <span
        className={cn(
          "truncate text-sm font-medium",
          venue.disabled && "line-through",
        )}
      >
        {venue.provider}
      </span>
      <span className="ml-auto truncate text-[10px] text-muted-foreground">
        {kindLabel}
        {venue.fee != null ? ` · ${venue.fee}%` : ""}
        {venue.networkName ? ` · ${venue.networkName}` : ""}
      </span>
    </div>
  );
}

// Smooth path through a list of points: cubic segments with horizontal
// control points, like the old single-hop edges but chained through venues.
function pathThrough(points) {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const mx = (a.x + b.x) / 2;
    d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
  }
  return d;
}

const fmtUsd = (value) =>
  Number.isFinite(value)
    ? value.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 4,
      })
    : null;

// Pannable/zoomable canvas of every accepted input pair branching into every
// payout pair. Paths run through venue nodes (DEXes and routers) resolved per
// hop; the path matching the current simulation is highlighted, blocked paths
// and venues stay visible but muted.
export default function RouteTree({
  inputs,
  outputs,
  sourceKey,
  payoutKey,
  routePairs,
  canSwap,
  disabledSwaps = {},
  venueParams = {},
  hops = null,
  onPickInput,
  onPickOutput,
}) {
  const { t } = useTranslations();
  const viewportRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [view, setView] = useState({ x: PAD, y: PAD, k: 1 });
  const [panning, setPanning] = useState(false);
  const [hoveredEdge, setHoveredEdge] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [hoveredVenue, setHoveredVenue] = useState(null);
  const [selectedIn, setSelectedIn] = useState(null);
  const [selectedOut, setSelectedOut] = useState(null);

  const edges = useMemo(() => {
    const list = [];
    inputs.forEach((input, i) => {
      outputs.forEach((output, j) => {
        const used = input.key === sourceKey && output.key === payoutKey;
        const hops = [];

        if (input.key !== output.key) {
          if (used && routePairs.length >= 2) {
            for (let k = 0; k < routePairs.length - 1; k += 1) {
              hops.push({ from: routePairs[k], to: routePairs[k + 1] });
            }
          } else {
            hops.push({ from: input, to: output });
          }
        }

        const venues = hops.map((hop) =>
          hopVenue(hop.from, hop.to, disabledSwaps, venueParams),
        );

        list.push({
          id: `${input.key}->${output.key}`,
          input,
          output,
          i,
          j,
          hops,
          venues,
          used,
          disabled: hops.some((hop) => !canSwap(hop.from, hop.to)),
        });
      });
    });
    return list;
  }, [
    inputs,
    outputs,
    sourceKey,
    payoutKey,
    routePairs,
    canSwap,
    disabledSwaps,
    venueParams,
  ]);

  // Unique venue nodes (provider on a given network) in first-seen order.
  const { venueNodes, venueIndex } = useMemo(() => {
    const map = new Map();
    for (const edge of edges) {
      edge.venues.forEach((venue) => {
        if (!venue.provider || !venue.key) return;
        const existing = map.get(venue.key);
        if (existing) {
          if (edge.used) existing.used = true;
          return;
        }
        map.set(venue.key, {
          key: venue.key,
          provider: venue.provider,
          kind: venueKind(venue.provider),
          networkName: venue.networkName,
          fee: venue.fee,
          disabled: venue.providerOff || venue.networkOff,
          used: edge.used,
        });
      });
    }
    const list = [...map.values()];
    return {
      venueNodes: list,
      venueIndex: new Map(list.map((v, i) => [v.key, i])),
    };
  }, [edges]);

  const rows = Math.max(inputs.length, outputs.length, 1);
  const slots = Math.max(rows, venueNodes.length, 1);
  const width = PAD * 2 + COL_GAP * 2 + NODE_W;
  const height = PAD * 2 + slots * NODE_H + Math.max(0, slots - 1) * ROW_GAP;

  const nodeY = useCallback((index) => PAD + index * (NODE_H + ROW_GAP), []);

  const fit = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const { width: vw, height: vh } = el.getBoundingClientRect();
    const k = Math.min(
      1,
      Math.max(MIN_K, (vw - 24) / width),
      Math.max(MIN_K, (vh - 24) / height),
    );
    setView({
      k,
      x: (vw - width * k) / 2,
      y: (vh - height * k) / 2,
    });
  }, [width, height]);

  useLayoutEffect(() => {
    fit();
  }, [fit]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const cx = event.clientX - rect.left;
      const cy = event.clientY - rect.top;
      setView((v) => {
        const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
        const k = Math.min(MAX_K, Math.max(MIN_K, v.k * factor));
        const s = k / v.k;
        return { k, x: cx - (cx - v.x) * s, y: cy - (cy - v.y) * s };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    dragRef.current = {
      px: event.clientX,
      py: event.clientY,
      x: view.x,
      y: view.y,
      active: false,
    };
    suppressClickRef.current = false;
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.px;
    const dy = event.clientY - drag.py;
    // Pointer capture is taken only once the gesture is a real drag; taking
    // it on pointerdown would retarget the click away from node buttons.
    if (!drag.active) {
      if (Math.abs(dx) <= 4 && Math.abs(dy) <= 4) return;
      drag.active = true;
      suppressClickRef.current = true;
      setPanning(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setView((v) => ({
      ...v,
      x: drag.x + dx,
      y: drag.y + dy,
    }));
  };

  const endDrag = () => {
    dragRef.current = null;
    setPanning(false);
  };

  if (!inputs.length || !outputs.length) return null;

  // Click selection: an input and/or output currency narrows the canvas to
  // the paths between them (or all paths touching the selected side).
  const selecting = selectedIn !== null || selectedOut !== null;
  const matchesSelection = (edge) =>
    (!selectedIn || edge.input.key === selectedIn) &&
    (!selectedOut || edge.output.key === selectedOut);
  const focusedVenueKeys = new Set();
  if (selecting) {
    for (const edge of edges) {
      if (!matchesSelection(edge)) continue;
      for (const venue of edge.venues) {
        if (venue.key) focusedVenueKeys.add(venue.key);
      }
    }
  }

  const venueLabel = (edge) => {
    if (edge.venues.length === 0) return t("routing.treeDirect");
    return edge.venues
      .map((venue) => {
        if (!venue.provider) return "—";
        const kind = venueKind(venue.provider);
        const kindLabel =
          kind === "router"
            ? t("routing.treeRouter")
            : kind === "cross"
              ? t("routing.treeCross")
              : t("routing.treeDex");
        return `${venue.provider}·${kindLabel}`;
      })
      .join(" → ");
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <span className="text-sm font-medium">{t("routing.treeTitle")}</span>
          <p className="text-xs text-muted-foreground">
            {t("routing.treeHint")}
          </p>
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">
          {t("routing.treePan")}
        </span>
      </div>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: custom pan/zoom canvas surface */}
      <div
        ref={viewportRef}
        className={cn(
          "relative h-80 touch-none overflow-hidden rounded-lg border border-border bg-muted/20 select-none",
          panning ? "cursor-grabbing" : "cursor-grab",
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={fit}
      >
        <div
          className="absolute left-0 top-0"
          style={{
            width,
            height,
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
            transformOrigin: "0 0",
          }}
        >
          <svg width={width} height={height} className="absolute inset-0">
            <title>{t("routing.treeTitle")}</title>
            {edges.map((edge) => {
              const points = [
                {
                  x: INPUT_X + NODE_W,
                  y: nodeY(edge.i) + NODE_H / 2,
                },
              ];
              edge.venues.forEach((venue) => {
                const idx = venue.key ? venueIndex.get(venue.key) : null;
                if (idx == null) return;
                points.push({
                  x: VENUE_X + NODE_W / 2,
                  y: nodeY(idx) + NODE_H / 2,
                });
              });
              points.push({
                x: OUTPUT_X,
                y: nodeY(edge.j) + NODE_H / 2,
              });
              const cx =
                points.reduce((sum, p) => sum + p.x, 0) / points.length;
              const cy =
                points.reduce((sum, p) => sum + p.y, 0) / points.length;
              const inFocus = selecting && matchesSelection(edge);
              const dimmed = selecting && !inFocus;
              const commissionUsd =
                edge.used && Array.isArray(hops) && hops.length > 0
                  ? hops.reduce(
                      (sum, hop) => sum + (hop.ok ? hop.commissionUsd || 0 : 0),
                      0,
                    )
                  : null;
              const commissionLabel = fmtUsd(commissionUsd);
              const active =
                hoveredEdge === edge.id ||
                edge.used ||
                inFocus ||
                (hoveredNode !== null &&
                  (edge.input.key === hoveredNode ||
                    edge.output.key === hoveredNode)) ||
                (hoveredVenue !== null &&
                  edge.venues.some((venue) => venue.key === hoveredVenue));
              return (
                <g key={edge.id}>
                  {/* biome-ignore lint/a11y/noStaticElementInteractions: hover only highlights the edge and shows its venue label */}
                  <path
                    d={pathThrough(points)}
                    fill="none"
                    stroke={
                      edge.disabled
                        ? "var(--border)"
                        : edge.used
                          ? "var(--primary)"
                          : "var(--muted-foreground)"
                    }
                    strokeWidth={active ? 2.5 : 1.5}
                    strokeDasharray={edge.disabled ? "4 4" : undefined}
                    opacity={edge.disabled ? 0.45 : dimmed ? 0.12 : 1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-stroke"
                    onMouseEnter={() => setHoveredEdge(edge.id)}
                    onMouseLeave={() => setHoveredEdge(null)}
                  >
                    <title>
                      {venueLabel(edge)}
                      {edge.used ? ` · ${t("routing.treeUsed")}` : ""}
                      {commissionLabel ? ` · ${commissionLabel}` : ""}
                      {edge.disabled ? ` · ${t("routing.treeDisabled")}` : ""}
                    </title>
                  </path>
                  {edge.used && (
                    <text
                      x={cx}
                      y={cy - 10}
                      textAnchor="middle"
                      fontSize={11}
                      fill="var(--primary)"
                      style={{
                        paintOrder: "stroke",
                        stroke: "var(--card)",
                        strokeWidth: 4,
                      }}
                    >
                      {venueLabel(edge)} · {t("routing.treeUsed")}
                      {commissionLabel ? ` · ${commissionLabel}` : ""}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          {inputs.map((input, i) => (
            <CanvasNode
              key={`in-${input.key}`}
              pair={input}
              x={INPUT_X}
              y={nodeY(i)}
              used={input.key === sourceKey}
              selected={selectedIn === input.key}
              onSelect={() => {
                if (suppressClickRef.current) return;
                const picking = selectedIn !== input.key;
                setSelectedIn(picking ? input.key : null);
                if (picking) onPickInput?.(input.key);
              }}
              onHover={setHoveredNode}
            />
          ))}
          {venueNodes.map((venue, i) => (
            <VenueNode
              key={venue.key}
              venue={venue}
              x={VENUE_X}
              y={nodeY(i)}
              active={
                hoveredVenue === venue.key || focusedVenueKeys.has(venue.key)
              }
              used={venue.used}
              onHover={setHoveredVenue}
            />
          ))}
          {outputs.map((output, j) => (
            <CanvasNode
              key={`out-${output.key}`}
              pair={output}
              x={OUTPUT_X}
              y={nodeY(j)}
              used={output.key === payoutKey}
              selected={selectedOut === output.key}
              onSelect={() => {
                if (suppressClickRef.current) return;
                const picking = selectedOut !== output.key;
                setSelectedOut(picking ? output.key : null);
                if (picking) onPickOutput?.(output.key);
              }}
              onHover={setHoveredNode}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

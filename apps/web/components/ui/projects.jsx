"use client";

import { MoreHorizontal, Plus } from "lucide-react";
import { memo, useCallback, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { NetworkIcon } from "@/components/ui/network-icon";
import { Skeleton } from "@/components/ui/skeleton";
import { cryptoPretty } from "@/components/utils/pretty";
import { cn } from "@/lib/utils";
import { useCurrencyRates } from "@/src/hooks/useCurrencyRates";
import { useTranslations } from "@/src/hooks/useTranslations";

export function ProjectsSkeleton({
  count = 4,
  showCreateButton = true,
  className,
}) {
  return (
    <div className={cn("flex gap-1 pb-4", className)} aria-hidden="true">
      {showCreateButton && (
        <div className="flex min-w-40 shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-input/30">
          <Skeleton className="size-4 rounded-sm" />
          <Skeleton className="h-3.5 w-20" />
        </div>
      )}
      <div className="-my-1 flex gap-2 overflow-hidden py-1 no-scrollbar">
        {Array.from(
          { length: count },
          (_, i) => `project-card-skeleton-${i}`,
        ).map((key) => (
          <div
            key={key}
            className="flex min-w-40 shrink-0 flex-col gap-0.5 rounded-[12px] bg-secondary p-[2px]"
          >
            <div className="flex h-6 shrink-0 items-center gap-0.5">
              <div className="min-w-0 flex-1 py-1 pl-1.5 pr-1.5">
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="size-6 rounded-md" />
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-[10px] bg-plate p-2">
              <div className="flex items-center gap-1.5">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex h-8.5 min-w-0 flex-1 flex-col justify-between">
                  <Skeleton className="h-4.5 w-24" />
                  <div className="flex items-center gap-1 text-xs/4">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-10" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatUsd(value, locale) {
  const abs = Math.abs(value);

  return new Intl.NumberFormat(locale || "en", {
    style: "currency",
    currency: "USD",
    notation: abs >= 1000 ? "compact" : "standard",
    maximumFractionDigits: abs > 0 && abs < 1 ? 4 : 2,
  }).format(value);
}

function Projects({
  loading,
  projects,
  selectedProject,
  networksMap,
  onSelectProject,
  onOpenProjectSettings,
  onCreateProject,
  showCreateButton = true,
  className,
}) {
  const { t, currentLocale } = useTranslations();
  const rates = useCurrencyRates(
    (projects || []).map((project) => project?.currency_symbol),
  );

  const scrollerRef = useRef(null);
  const detachScrollerRef = useRef(() => {});
  const [fade, setFade] = useState({ start: false, end: false });

  // Fade only the edges that actually hide content.
  const updateFade = useCallback(() => {
    const element = scrollerRef.current;
    if (!element) return;

    const maxScroll = element.scrollWidth - element.clientWidth;
    const start = element.scrollLeft > 2;
    const end = maxScroll - element.scrollLeft > 2;

    setFade((prev) =>
      prev.start === start && prev.end === end ? prev : { start, end },
    );
  }, []);

  // Callback ref: the scroller can mount after the first render.
  const attachScroller = useCallback(
    (element) => {
      detachScrollerRef.current();
      detachScrollerRef.current = () => {};
      scrollerRef.current = element;
      if (!element) return;

      const observer =
        typeof ResizeObserver === "undefined"
          ? null
          : new ResizeObserver(updateFade);
      observer?.observe(element);
      element.addEventListener("scroll", updateFade, { passive: true });

      detachScrollerRef.current = () => {
        element.removeEventListener("scroll", updateFade);
        observer?.disconnect();
      };
    },
    [updateFade],
  );

  // Card widths change without resizing the scroller box.
  useLayoutEffect(() => {
    updateFade();
  });

  if (loading) {
    return (
      <ProjectsSkeleton
        showCreateButton={showCreateButton}
        className={className}
      />
    );
  }

  if (!projects || projects.length === 0) {
    return null;
  }

  return (
    <div className={cn("flex gap-1 pb-4", className)}>
      {showCreateButton && (
        <button
          type="button"
          onClick={onCreateProject}
          className={cn(
            "group min-w-40 shrink-0 cursor-pointer rounded-[12px]",
            "flex flex-col items-center justify-center gap-2",
            "border border-dashed border-border bg-input/30 hover:bg-input/50 hover:text-foreground",
            "text-foreground transition-colors",
          )}
        >
          <Plus className="size-4" />
          <p className="text-sm">{t("projects.createProject")}</p>
        </button>
      )}

      <div
        ref={attachScroller}
        role="listbox"
        className="-my-1 flex gap-1 overflow-x-auto py-1 no-scrollbar"
        style={{
          maskImage: `linear-gradient(to right, transparent 0, #000 ${
            fade.start ? 24 : 0
          }px, #000 calc(100% - ${fade.end ? 24 : 0}px), transparent 100%)`,
          WebkitMaskImage: `linear-gradient(to right, transparent 0, #000 ${
            fade.start ? 24 : 0
          }px, #000 calc(100% - ${fade.end ? 24 : 0}px), transparent 100%)`,
        }}
      >
        {(projects || []).filter(Boolean).map((project) => {
          const isActive = selectedProject?.project_uid === project.project_uid;
          const amount = Number(
            project.goal ? project.current_amount || 0 : project.amount || 0,
          );
          const rate =
            rates[String(project.currency_symbol || "").toUpperCase()];
          const usd = typeof rate === "number" ? amount * rate : null;
          const networkName =
            (networksMap && project.network_id
              ? networksMap[project.network_id]
              : project.network) || "—";

          return (
            <div
              key={project.project_uid || Math.random()}
              role="option"
              aria-selected={isActive}
              tabIndex={0}
              onClick={() => onSelectProject(project)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectProject(project);
                }
              }}
              className={cn(
                "group min-w-40 shrink-0 cursor-pointer rounded-[12px] transition p-[2px]",
                "flex flex-col gap-0.5",
                isActive
                  ? "bg-surface-inverted text-surface-inverted-foreground"
                  : "bg-secondary text-secondary-foreground",
              )}
            >
              <div className="flex h-6 shrink-0 items-center gap-0.5">
                <div className="min-w-0 flex-1 py-1 pl-1.5 pr-1.5">
                  <div className="truncate text-sm/4 font-medium">
                    {project.project_name || "Unnamed"}
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "size-6 shrink-0 rounded-md opacity-0 transition-opacity group-hover:opacity-100",
                    isActive
                      ? "text-surface-inverted-foreground hover:bg-surface-inverted-header-hover hover:text-surface-inverted-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenProjectSettings(project);
                  }}
                  aria-label="Project settings"
                >
                  <MoreHorizontal size={14} />
                </Button>
              </div>

              {/* Bottom part: coin with network badge, amount and USD equivalent */}
              <div className="flex flex-1 min-h-0 flex-col rounded-[10px] p-2 bg-plate text-card-foreground">
                <div className="flex items-center gap-1.5">
                  <span className="relative inline-flex size-8 shrink-0">
                    <CurrencyIcon
                      symbol={project.currency_symbol}
                      className="size-8"
                    />
                    <span className="absolute right-0 bottom-0 inline-flex size-4 items-center justify-center rounded-full ring-2 ring-plate">
                      <NetworkIcon name={networkName} className="size-4" />
                    </span>
                    <span className="sr-only">{networkName}</span>
                  </span>

                  <div className="flex h-8.5 min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-center gap-1">
                      {project.goal ? (
                        <>
                          <span className="shrink-0 text-sm/4.5 font-medium font-mono tabular-nums">
                            {cryptoPretty(
                              Number(project.current_amount || 0),
                            ).shortVariant()}
                          </span>
                          <span className="shrink-0 text-sm/4.5 font-medium text-muted-foreground">
                            /{" "}
                            {cryptoPretty(Number(project.goal)).shortVariant()}{" "}
                            {project.currency_symbol || ""}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="shrink-0 text-sm/4.5 font-medium font-mono tabular-nums">
                            {cryptoPretty(
                              Number(project.amount || 0),
                            ).shortVariant()}
                          </span>
                          <span className="shrink-0 text-sm/4.5 font-medium text-muted-foreground">
                            {project.currency_symbol || ""}
                          </span>
                        </>
                      )}
                    </div>

                    {usd !== null && (
                      <div className="flex items-center gap-1 text-xs/4">
                        <span className="text-muted-foreground">
                          ≈{formatUsd(usd, currentLocale)}
                        </span>
                        <span
                          className={cn(
                            "font-medium",
                            project.priceChange >= 0
                              ? "text-success"
                              : "text-destructive",
                          )}
                        >
                          {project.priceChange >= 0 ? "+" : ""}
                          {project.priceChange}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {project.goal ? (
                  <div className="w-full rounded-full h-1.5 mt-1.5 bg-muted">
                    <div
                      className="h-1.5 rounded-full bg-primary transition-all"
                      style={{
                        width: `${Math.min(((project.current_amount || 0) / project.goal) * 100, 100)}%`,
                      }}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default memo(Projects);

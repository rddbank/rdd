"use client";

import { LayoutGrid, Plus, Rows2, Rows3, Square } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyableValue } from "@/components/copyable-value";
import { ExportMenu } from "@/components/export-menu";
import { PageActions } from "@/components/page-actions";
import PageReveal from "@/components/page-reveal";
import { BalanceCard } from "@/components/ui/balance-card";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { NetworkIcon } from "@/components/ui/network-icon";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableColumnHeader } from "@/components/ui/table-column-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import ProjectCreateForm from "@/src/app/forms/ProjectCreateForm";
import { useAppWallet } from "@/src/hooks/useAppWallet";
import { useCurrencyRates } from "@/src/hooks/useCurrencyRates";
import { useProjects } from "@/src/hooks/useProjects";
import { useTableSort } from "@/src/hooks/useTableSort";
import { useTranslations } from "@/src/hooks/useTranslations";
import { useTestnet } from "@/src/lib/environment";

const periods = [
  { label: "1H", value: "1h" },
  { label: "24H", value: "24h" },
  { label: "7D", value: "7d" },
  { label: "1M", value: "1m" },
  { label: "1Y", value: "1y" },
  { label: "ALL", value: "all" },
];

export default function ProjectsTable({
  walletAddress: walletAddressProp = "",
}) {
  const tonAddress = useAppWallet();
  const walletAddress = walletAddressProp || tonAddress;
  const testnet = useTestnet();
  const { t, currentLocale } = useTranslations();
  const {
    projects,
    setProjects,
    selectedProject,
    setSelectedProject,
    loadingProjects,
  } = useProjects(walletAddress);

  const [period, setPeriod] = useState("1m");
  const [view, setView] = useState("normal"); // normal | compact | grid
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sheetMode, setSheetMode] = useState(null);

  const { sortedRows: sortedProjects, sortProps } = useTableSort(projects, {
    project: (project) => project.project_name ?? "",
    amount: (project) => Number(project.amount) || 0,
    currency: (project) => project.currency_symbol ?? "",
    network: (project) => project.network ?? "",
  });

  const rates = useCurrencyRates(
    (projects || []).map((project) => project.currency_symbol),
  );

  const exportColumns = useMemo(
    () => [
      { key: "project", label: t("balance.project") },
      { key: "amount", label: t("balance.amount") },
      { key: "currency", label: t("balance.currency") },
      { key: "network", label: t("balance.network") },
    ],
    [t],
  );

  const exportRows = useMemo(
    () =>
      (sortedProjects || []).filter(Boolean).map((project) => ({
        project: project.project_name ?? "",
        amount: Number(project.amount) || 0,
        currency: project.currency_symbol ?? "",
        network: project.network ?? "",
      })),
    [sortedProjects],
  );

  function handleProjectCreated(newProject) {
    setSelectedProject(newProject.project ?? newProject);
    setSheetMode(null);
    // The useEffect will reload the projects list with the new project
  }

  useEffect(() => {
    if (!walletAddress || !selectedProject?.project_uid) return;

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
        const res = await fetch(
          `${apiUrl}/api/projects/wallet/${encodeURIComponent(
            walletAddress,
          )}?period=${period}&testnet=${testnet}`,
          { signal: controller.signal },
        );

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(`HTTP ${res.status} ${res.statusText} ${text}`);
        }

        const data = await res.json();

        const normalized = (
          Array.isArray(data?.projects) ? data.projects : []
        ).map((p) => ({
          project_uid: p.project_uid,
          project_name: p.project_name ?? "Unnamed project",
          amount: p.amount ?? "—",
          currency_symbol: p.currency_symbol ?? "—",
          network: p.network ?? "—",
          network_id: p.network_id,
          goal: p.goal,
          current_amount: p.current_amount,
        }));

        setProjects(normalized);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message ?? String(err));
        }
        setProjects([]);
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [
    walletAddress,
    period,
    testnet,
    selectedProject?.project_uid,
    setProjects,
  ]);

  return (
    <>
      {selectedProject && (
        <PageActions>
          <ExportMenu
            columns={exportColumns}
            rows={exportRows}
            filename="balance"
            title={`${t("pages.balance")} · ${selectedProject.project_name}`}
          />
        </PageActions>
      )}

      {loadingProjects
        ? null
        : !projects || projects.length === 0
          ? <PageReveal>
              <div className="flex h-full min-h-0 flex-1 items-center justify-center py-12 text-center">
                <button
                  type="button"
                  onClick={() => setSheetMode("newProject")}
                  className="flex h-29 w-70 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-input/30 text-foreground transition-colors hover:bg-input/50 hover:text-foreground"
                >
                  <Plus className="size-4" />
                  <span className="text-sm">{t("projects.createProject")}</span>
                </button>
              </div>
            </PageReveal>
          : selectedProject && (
              <PageReveal>
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <Tabs
                      value={period}
                      onValueChange={setPeriod}
                      className="w-fit"
                    >
                      <TabsList>
                        {(periods || []).map((p) => (
                          <TabsTrigger key={p.value} value={p.value}>
                            {p.label}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                    </Tabs>
                    <Tabs
                      value={view}
                      onValueChange={setView}
                      className="shrink-0"
                    >
                      <TabsList>
                        <TabsTrigger
                          value="normal"
                          aria-label={t("transactions.normal")}
                          className="text-muted-foreground hover:text-foreground data-[state=active]:text-foreground"
                        >
                          <Rows3 className="size-4" />
                        </TabsTrigger>
                        <TabsTrigger
                          value="compact"
                          aria-label={t("transactions.compact")}
                          className="text-muted-foreground hover:text-foreground data-[state=active]:text-foreground"
                        >
                          <Rows2 className="size-4" />
                        </TabsTrigger>
                        <TabsTrigger
                          value="grid"
                          aria-label={t("balance.viewGrid")}
                          className="text-muted-foreground hover:text-foreground data-[state=active]:text-foreground"
                        >
                          <LayoutGrid className="size-4" />
                        </TabsTrigger>
                        <TabsTrigger
                          value="square"
                          aria-label={t("balance.viewSquare")}
                          className="text-muted-foreground hover:text-foreground data-[state=active]:text-foreground"
                        >
                          <Square className="size-4" />
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>

                  {view === "grid" || view === "square"
                    ? <div
                        className={cn(
                          "grid min-h-0 w-full flex-1 [align-content:start] items-start gap-2 overflow-auto pb-2",
                          view === "square"
                            ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
                        )}
                      >
                        {loading
                          ? Array.from(
                              { length: 6 },
                              (_, i) => `balance-card-skeleton-${i}`,
                            ).map((key) => (
                              <BalanceCard
                                key={key}
                                project={{
                                  project_name: "Unnamed",
                                  amount: 0,
                                  currency_symbol: "—",
                                  network: "—",
                                }}
                                rates={{}}
                                currentLocale={currentLocale}
                                square={view === "square"}
                              />
                            ))
                          : error
                            ? <div className="col-span-full text-center py-12">
                                {t("balance.error")}
                              </div>
                            : !projects || projects.length === 0
                              ? <div className="col-span-full text-center py-12">
                                  {t("balance.noProjects")}
                                </div>
                              : (sortedProjects || [])
                                  .filter(Boolean)
                                  .map((project) => (
                                    <BalanceCard
                                      key={project.project_uid}
                                      project={project}
                                      rates={rates}
                                      currentLocale={currentLocale}
                                      square={view === "square"}
                                    />
                                  ))}
                      </div>
                    : <div className="-mx-2 -mb-2 flex min-h-0 flex-1 flex-col">
                        <ScrollArea className="min-h-0 flex-1">
                          <Table
                            className={cn(
                              "table-grid w-full min-w-140 table-fixed text-sm",
                              view === "compact" &&
                                "[&_[data-slot=table-cell]]:py-1 [&_[data-slot=table-head]]:h-8",
                            )}
                            containerClassName="overflow-visible"
                          >
                            <TableHeader>
                              <TableRow>
                                <TableHead>
                                  <TableColumnHeader
                                    label={t("balance.project")}
                                    {...sortProps("project")}
                                  />
                                </TableHead>
                                <TableHead className="w-32 text-right">
                                  <TableColumnHeader
                                    label={t("balance.amount")}
                                    iconSide="start"
                                    {...sortProps("amount")}
                                  />
                                </TableHead>
                                <TableHead className="w-32">
                                  <TableColumnHeader
                                    label={t("balance.currency")}
                                    {...sortProps("currency")}
                                  />
                                </TableHead>
                                <TableHead className="w-36">
                                  <TableColumnHeader
                                    label={t("balance.network")}
                                    {...sortProps("network")}
                                  />
                                </TableHead>
                              </TableRow>
                            </TableHeader>

                            <TableBody>
                              {loading
                                ? Array.from(
                                    { length: 5 },
                                    (_, i) => `balance-skeleton-${i}`,
                                  ).map((key) => (
                                    <TableRow key={key}>
                                      <TableCell>
                                        <Skeleton className="h-4 w-24" />
                                      </TableCell>
                                      <TableCell>
                                        <Skeleton className="h-4 w-16" />
                                      </TableCell>
                                      <TableCell>
                                        <Skeleton className="h-4 w-12" />
                                      </TableCell>
                                      <TableCell>
                                        <Skeleton className="h-4 w-20" />
                                      </TableCell>
                                    </TableRow>
                                  ))
                                : error
                                  ? <TableRow>
                                      <TableCell>
                                        {t("balance.error")}
                                      </TableCell>
                                      <TableCell colSpan={3}>{error}</TableCell>
                                    </TableRow>
                                  : !projects || projects.length === 0
                                    ? <TableRow>
                                        <TableCell>
                                          {t("balance.noProjects")}
                                        </TableCell>
                                        <TableCell className="text-right">
                                          —
                                        </TableCell>
                                        <TableCell>—</TableCell>
                                        <TableCell>—</TableCell>
                                      </TableRow>
                                    : (sortedProjects || [])
                                        .filter(Boolean)
                                        .map((project) => (
                                          <TableRow key={project.project_uid}>
                                            <TableCell className="truncate">
                                              {project.project_name}
                                            </TableCell>

                                            <TableCell className="text-right tabular-nums">
                                              <CopyableValue
                                                value={project.amount}
                                              >
                                                {project.amount}
                                              </CopyableValue>
                                            </TableCell>

                                            <TableCell>
                                              <div className="flex items-center gap-1.5 whitespace-nowrap">
                                                <CurrencyIcon
                                                  symbol={
                                                    project.currency_symbol
                                                  }
                                                />
                                                <span>
                                                  {project.currency_symbol}
                                                </span>
                                              </div>
                                            </TableCell>

                                            <TableCell>
                                              <div className="flex items-center gap-1.5 whitespace-nowrap">
                                                <NetworkIcon
                                                  name={project.network}
                                                />
                                                {project.network}
                                              </div>
                                            </TableCell>
                                          </TableRow>
                                        ))}
                            </TableBody>
                          </Table>
                        </ScrollArea>
                      </div>}
                </div>
              </PageReveal>
            )}

      <ProjectCreateForm
        wallet={walletAddress}
        onCreate={handleProjectCreated}
        open={sheetMode === "newProject"}
        onOpenChange={(open) => !open && setSheetMode(null)}
      />
    </>
  );
}

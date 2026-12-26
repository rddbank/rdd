"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { ExportMenu } from "@/components/export-menu";
import { PageActions } from "@/components/page-actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import Projects, { ProjectsSkeleton } from "@/components/ui/projects";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cryptoPretty } from "@/components/utils/pretty";
import ProjectCreateForm from "@/src/app/forms/ProjectCreateForm";
import { useAppWallet } from "@/src/hooks/useAppWallet";
import { useLiveTransactions } from "@/src/hooks/useLiveTransactions";
import { useProjects } from "@/src/hooks/useProjects";
import { useTranslations } from "@/src/hooks/useTranslations";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";
import { makeLiveProjectTransaction } from "@/src/lib/mock/live";

const API = process.env.NEXT_PUBLIC_API_URL || "";

const ranges = [
  { id: "1h", label: "1H" },
  { id: "24h", label: "24H" },
  { id: "7d", label: "7D" },
  { id: "1m", label: "1M" },
  { id: "1y", label: "1Y" },
  { id: "all", label: "ALL" },
];

const RANGE_SECONDS = {
  "1h": 60 * 60,
  "24h": 24 * 60 * 60,
  "7d": 7 * 24 * 60 * 60,
  "1m": 30 * 24 * 60 * 60,
  "1y": 365 * 24 * 60 * 60,
  all: Number.POSITIVE_INFINITY,
};

function prettyNumber(value) {
  if (value === null || value === undefined || value === "") return "0";
  try {
    return cryptoPretty(value).shortVariant();
  } catch {
    return String(value);
  }
}

function getBucketStart(timestamp, range) {
  const date = new Date(timestamp);

  if (range === "1h") {
    date.setSeconds(0, 0);
    date.setMinutes(Math.floor(date.getMinutes() / 5) * 5);
    return date;
  }

  if (range === "24h") {
    date.setMinutes(0, 0, 0);
    return date;
  }

  if (range === "7d" || range === "1m") {
    date.setHours(0, 0, 0, 0);
    return date;
  }

  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatBucket(date, range) {
  const value = new Date(date);

  if (range === "1h" || range === "24h") {
    return value.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (range === "7d" || range === "1m") {
    return value.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  }

  return value.toLocaleDateString(undefined, {
    month: "short",
    year: "2-digit",
  });
}

function nextBucket(date, range) {
  const value = new Date(date);

  if (range === "1h") {
    value.setMinutes(value.getMinutes() + 5);
  } else if (range === "24h") {
    value.setHours(value.getHours() + 1);
  } else if (range === "7d" || range === "1m") {
    value.setDate(value.getDate() + 1);
  } else {
    value.setMonth(value.getMonth() + 1);
  }

  return value;
}

function buildChartData(transactions, range) {
  const buckets = new Map();

  for (const transaction of transactions) {
    const timestamp = Number(transaction.event_timestamp || 0) * 1000;
    if (!timestamp) continue;

    const start = getBucketStart(timestamp, range);
    const key = start.getTime();

    if (!buckets.has(key)) {
      buckets.set(key, {
        ts: key,
        label: formatBucket(start, range),
        amount: 0,
        success: 0,
        failed: 0,
        created: 0,
      });
    }

    const bucket = buckets.get(key);
    const status = transaction.status;

    if (status === "confirmed" || status === "success") {
      bucket.success += 1;
      bucket.amount += Number(transaction.amount) || 0;
    } else if (status === "failed") {
      bucket.failed += 1;
    } else {
      bucket.created += 1;
    }
  }

  const rangeSeconds = RANGE_SECONDS[range];
  const now = Math.floor(Date.now() / 1000);
  const keys = [...buckets.keys()].sort((a, b) => a - b);

  let start;
  let end;

  if (Number.isFinite(rangeSeconds)) {
    start = getBucketStart((now - rangeSeconds) * 1000, range);
    end = getBucketStart(now * 1000, range);
  } else if (keys.length > 0) {
    start = new Date(keys[0]);
    end = new Date(keys[keys.length - 1]);
  } else {
    return [];
  }

  for (
    let cursor = start;
    cursor.getTime() <= end.getTime();
    cursor = nextBucket(cursor, range)
  ) {
    const key = cursor.getTime();
    if (!buckets.has(key)) {
      buckets.set(key, {
        ts: key,
        label: formatBucket(cursor, range),
        amount: 0,
        success: 0,
        failed: 0,
        created: 0,
      });
    }
  }

  return [...buckets.values()]
    .sort((a, b) => a.ts - b.ts)
    .map(({ ts, ...rest }) => rest);
}

function buildGeography(transactions) {
  const counts = new Map();

  for (const transaction of transactions) {
    const country =
      transaction.country ||
      transaction.country_name ||
      transaction.geo_country ||
      transaction.region;
    if (!country) continue;
    counts.set(country, (counts.get(country) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

function MetricCard({ label, value, hint }) {
  return (
    <Card className="py-0">
      <CardContent className="flex flex-col gap-1 p-4">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {hint}
        </span>
      </CardContent>
    </Card>
  );
}

function ChartCard({ title, description, className, children }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="tabular-nums">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function StatisticSkeleton() {
  return (
    <div className="mt-2 flex flex-col gap-2 pb-2" aria-hidden="true">
      <MetricCard label="" value="" hint="" />

      <div className="grid gap-2 lg:grid-cols-3">
        <Card className="py-0 lg:col-span-2">
          <CardContent className="flex flex-col gap-3 p-4">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-65 w-full rounded-lg" />
          </CardContent>
        </Card>
        <Card className="py-0">
          <CardContent className="flex flex-col gap-3 p-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mx-auto h-55 w-55 rounded-full" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-2 lg:grid-cols-3">
        {Array.from(
          { length: 2 },
          (_, i) => `statistic-chart-skeleton-${i}`,
        ).map((key, index) => (
          <Card
            key={key}
            className={index === 0 ? "py-0 lg:col-span-2" : "py-0"}
          >
            <CardContent className="flex flex-col gap-3 p-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-55 w-full rounded-lg" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function StatsPage() {
  const wallet = useAppWallet();
  const { t } = useTranslations();

  const {
    projects,
    selectedProject,
    setSelectedProject,
    loadingProjects,
    networksMap,
    selectedNetwork,
  } = useProjects(wallet);

  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [sheetMode, setSheetMode] = useState(null);
  const [selectedRange, setSelectedRange] = useState("24h");

  const projectUid = selectedProject?.project_uid;

  const { transactions: liveTransactions } = useLiveTransactions(transactions, {
    key: projectUid,
    create: () => makeLiveProjectTransaction(selectedProject),
    enabled: MOCKS_ENABLED,
    produceMs: 200,
    batchMin: 1,
    batchMax: 2,
  });

  function handleProjectCreated(newProject) {
    setSelectedProject(newProject);
    setSheetMode(null);
  }

  useEffect(() => {
    if (!projectUid) {
      setTransactions([]);
      setLoadingTransactions(false);
      return;
    }

    let cancelled = false;

    async function loadTransactions() {
      setLoadingTransactions(true);
      try {
        const res = await fetch(
          `${API}/api/transactions?project_uid=${projectUid}`,
        );
        const data = await res.json();
        if (!cancelled) {
          setTransactions(
            Array.isArray(data.transactions) ? data.transactions : [],
          );
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) setTransactions([]);
      }
      if (!cancelled) setLoadingTransactions(false);
    }

    loadTransactions();

    return () => {
      cancelled = true;
    };
  }, [projectUid]);

  const periodTransactions = useMemo(() => {
    const maxAge = RANGE_SECONDS[selectedRange] ?? Number.POSITIVE_INFINITY;
    const now = Math.floor(Date.now() / 1000);

    return (liveTransactions || []).filter((transaction) => {
      if (maxAge === Number.POSITIVE_INFINITY) return true;
      return now - Number(transaction.event_timestamp || 0) <= maxAge;
    });
  }, [liveTransactions, selectedRange]);

  const chartData = useMemo(
    () => buildChartData(periodTransactions, selectedRange),
    [periodTransactions, selectedRange],
  );

  const geographyData = useMemo(
    () => buildGeography(periodTransactions),
    [periodTransactions],
  );

  const exportColumns = useMemo(
    () => [
      { key: "label", label: t("transactions.date") },
      { key: "amount", label: t("statistic.transactionAmount") },
      { key: "success", label: t("statistic.successful") },
      { key: "failed", label: t("statistic.unsuccessful") },
    ],
    [t],
  );

  const exportRows = useMemo(
    () =>
      (chartData || []).map((point) => ({
        label: point.label,
        amount: point.amount,
        success: point.success,
        failed: point.failed,
      })),
    [chartData],
  );

  const successCount = periodTransactions.filter(
    (tx) => tx.status === "confirmed" || tx.status === "success",
  ).length;
  const failedCount = periodTransactions.filter(
    (tx) => tx.status === "failed",
  ).length;
  const totalCount = periodTransactions.length;
  const totalSum = periodTransactions.reduce((sum, tx) => {
    if (tx.status === "confirmed" || tx.status === "success") {
      return sum + (Number(tx.amount) || 0);
    }
    return sum;
  }, 0);
  const geographyTotal = geographyData.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const conversionData = [
    { key: "success", value: successCount },
    { key: "failed", value: failedCount },
  ].filter((item) => item.value > 0);

  const amountConfig = {
    amount: {
      label: t("statistic.transactionAmount"),
      color: "var(--chart-1)",
    },
  };

  const conversionConfig = {
    success: { label: t("statistic.successful"), color: "var(--chart-2)" },
    failed: { label: t("statistic.unsuccessful"), color: "var(--chart-5)" },
  };

  const statusConfig = {
    success: { label: t("statistic.successful"), color: "var(--chart-2)" },
    failed: { label: t("statistic.unsuccessful"), color: "var(--chart-5)" },
  };

  const geographyConfig = {
    count: {
      label: t("statistic.countOfTransactions"),
      color: "var(--chart-3)",
    },
  };

  const chartLoading = loadingTransactions;

  return (
    <div className="relative">
      {selectedProject && (
        <PageActions>
          <ExportMenu
            columns={exportColumns}
            rows={exportRows}
            filename="statistic"
            title={`${t("pages.statistic")} · ${selectedProject.project_name}`}
          />
        </PageActions>
      )}

      {loadingProjects
        ? <ProjectsSkeleton className="pb-2" />
        : !projects || projects.length === 0
          ? <div className="flex items-center justify-center py-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <h3 className="text-lg font-semibold">
                  {t("projects.noProjects")}
                </h3>
                <Button onClick={() => setSheetMode("newProject")}>
                  {t("projects.createProject")}
                </Button>
              </div>
            </div>
          : <>
              <Projects
                loading={loadingProjects}
                projects={projects || []}
                selectedProject={selectedProject}
                networksMap={networksMap}
                selectedNetwork={selectedNetwork}
                onSelectProject={setSelectedProject}
                onOpenProjectSettings={() => {}}
                onCreateProject={() => setSheetMode("newProject")}
                className="pb-2"
              />

              {selectedProject && (
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <Tabs
                      value={selectedRange}
                      onValueChange={setSelectedRange}
                      className="w-fit"
                    >
                      <TabsList>
                        {(ranges || []).filter(Boolean).map((range) => (
                          <TabsTrigger key={range.id} value={range.id}>
                            {range.label}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                    </Tabs>
                  </div>

                  {chartLoading
                    ? <StatisticSkeleton />
                    : <div className="flex flex-col gap-2 pb-2">
                        <MetricCard
                          label={t("statistic.countOfTransactions")}
                          value={prettyNumber(totalCount)}
                          hint={`${prettyNumber(successCount)} ${t("statistic.successful").toLowerCase()} · ${prettyNumber(failedCount)} ${t("statistic.unsuccessful").toLowerCase()}`}
                        />

                        <div className="grid gap-2 lg:grid-cols-3">
                          <ChartCard
                            title={t("statistic.transactionAmount")}
                            description={`${prettyNumber(totalSum)} ${selectedProject?.currency_symbol || ""} · ${t("statistic.countOfTransactions")}: ${prettyNumber(totalCount)}`}
                            className="lg:col-span-2"
                          >
                            {chartData.length === 0
                              ? <div className="flex h-65 items-center justify-center text-sm text-muted-foreground">
                                  No data for this period
                                </div>
                              : <ChartContainer
                                  config={amountConfig}
                                  className="aspect-auto h-65 w-full"
                                >
                                  <AreaChart
                                    data={chartData}
                                    margin={{
                                      left: 0,
                                      right: 8,
                                      top: 8,
                                      bottom: 0,
                                    }}
                                  >
                                    <defs>
                                      <linearGradient
                                        id="fillAmount"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                      >
                                        <stop
                                          offset="5%"
                                          stopColor="var(--color-amount)"
                                          stopOpacity={0.8}
                                        />
                                        <stop
                                          offset="95%"
                                          stopColor="var(--color-amount)"
                                          stopOpacity={0.05}
                                        />
                                      </linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} />
                                    <XAxis
                                      dataKey="label"
                                      tickLine={false}
                                      axisLine={false}
                                      tickMargin={8}
                                      minTickGap={24}
                                    />
                                    <YAxis
                                      tickLine={false}
                                      axisLine={false}
                                      tickMargin={8}
                                      width={44}
                                      domain={[0, "auto"]}
                                      tickFormatter={(value) =>
                                        prettyNumber(value)
                                      }
                                    />
                                    <ChartTooltip
                                      cursor={false}
                                      content={
                                        <ChartTooltipContent
                                          indicator="line"
                                          valueFormatter={(value) =>
                                            `${prettyNumber(value)} ${selectedProject?.currency_symbol || ""}`
                                          }
                                        />
                                      }
                                    />
                                    <Area
                                      dataKey="amount"
                                      type="monotone"
                                      fill="url(#fillAmount)"
                                      stroke="var(--color-amount)"
                                      strokeWidth={2}
                                    />
                                  </AreaChart>
                                </ChartContainer>}
                          </ChartCard>

                          <ChartCard
                            title={t("statistic.conversion")}
                            description={`${prettyNumber(successCount)} / ${prettyNumber(totalCount)}`}
                          >
                            {conversionData.length === 0
                              ? <div className="flex h-65 items-center justify-center text-sm text-muted-foreground">
                                  No data for this period
                                </div>
                              : <ChartContainer
                                  config={conversionConfig}
                                  className="mx-auto aspect-square max-h-65"
                                >
                                  <PieChart>
                                    <ChartTooltip
                                      cursor={false}
                                      content={
                                        <ChartTooltipContent hideLabel />
                                      }
                                    />
                                    <Pie
                                      isAnimationActive={false}
                                      data={conversionData}
                                      dataKey="value"
                                      nameKey="key"
                                      innerRadius={58}
                                      outerRadius={86}
                                      strokeWidth={4}
                                    >
                                      {conversionData.map((entry) => (
                                        <Cell
                                          key={entry.key}
                                          fill={`var(--color-${entry.key})`}
                                        />
                                      ))}
                                    </Pie>
                                    <ChartLegend
                                      content={
                                        <ChartLegendContent nameKey="key" />
                                      }
                                    />
                                  </PieChart>
                                </ChartContainer>}
                          </ChartCard>
                        </div>

                        <div className="grid gap-2 lg:grid-cols-3">
                          <ChartCard
                            title={`${t("statistic.successful")} & ${t("statistic.unsuccessful")}`}
                            description={`${t("statistic.countOfTransactions")}: ${prettyNumber(successCount + failedCount)}`}
                            className="lg:col-span-2"
                          >
                            {chartData.length === 0
                              ? <div className="flex h-55 items-center justify-center text-sm text-muted-foreground">
                                  No data for this period
                                </div>
                              : <ChartContainer
                                  config={statusConfig}
                                  className="aspect-auto h-55 w-full"
                                >
                                  <BarChart
                                    data={chartData}
                                    margin={{
                                      left: 0,
                                      right: 8,
                                      top: 8,
                                      bottom: 0,
                                    }}
                                  >
                                    <CartesianGrid vertical={false} />
                                    <XAxis
                                      dataKey="label"
                                      tickLine={false}
                                      axisLine={false}
                                      tickMargin={8}
                                      minTickGap={24}
                                    />
                                    <YAxis
                                      tickLine={false}
                                      axisLine={false}
                                      tickMargin={8}
                                      width={32}
                                      allowDecimals={false}
                                    />
                                    <ChartTooltip
                                      cursor={false}
                                      content={<ChartTooltipContent />}
                                    />
                                    <ChartLegend
                                      content={<ChartLegendContent />}
                                    />
                                    <Bar
                                      dataKey="success"
                                      fill="var(--color-success)"
                                      radius={4}
                                    />
                                    <Bar
                                      dataKey="failed"
                                      fill="var(--color-failed)"
                                      radius={4}
                                    />
                                  </BarChart>
                                </ChartContainer>}
                          </ChartCard>

                          <ChartCard
                            title={t("statistic.userGeography")}
                            description={`${t("statistic.countOfTransactions")}: ${prettyNumber(geographyTotal)}`}
                          >
                            {geographyData.length === 0
                              ? <div className="flex h-55 items-center justify-center px-4 text-center text-sm text-muted-foreground">
                                  {t("statistic.geographyNotImplemented")}
                                </div>
                              : <ChartContainer
                                  config={geographyConfig}
                                  className="aspect-auto h-55 w-full"
                                >
                                  <BarChart
                                    data={geographyData}
                                    layout="vertical"
                                    margin={{
                                      left: 0,
                                      right: 8,
                                      top: 8,
                                      bottom: 0,
                                    }}
                                  >
                                    <CartesianGrid horizontal={false} />
                                    <XAxis type="number" dataKey="count" hide />
                                    <YAxis
                                      type="category"
                                      dataKey="country"
                                      tickLine={false}
                                      axisLine={false}
                                      tickMargin={4}
                                      width={92}
                                    />
                                    <ChartTooltip
                                      cursor={false}
                                      content={
                                        <ChartTooltipContent hideLabel />
                                      }
                                    />
                                    <Bar
                                      dataKey="count"
                                      fill="var(--color-count)"
                                      radius={4}
                                    />
                                  </BarChart>
                                </ChartContainer>}
                          </ChartCard>
                        </div>
                      </div>}
                </div>
              )}
            </>}

      <ProjectCreateForm
        wallet={wallet}
        onCreate={handleProjectCreated}
        open={sheetMode === "newProject"}
        onOpenChange={(open) => !open && setSheetMode(null)}
      />
    </div>
  );
}

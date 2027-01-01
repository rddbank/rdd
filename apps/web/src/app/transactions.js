"use client";

import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  CircleDot,
  EllipsisVertical,
  Filter,
  Hash,
  Info,
  Link2,
  Loader2,
  Network,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { CopyableValue } from "@/components/copyable-value";
import { MiddleEllipsis } from "@/components/middle-ellipsis";
import { TransactionDetailsSheet } from "@/components/transaction-details-sheet";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { NetworkIcon } from "@/components/ui/network-icon";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableColumnHeader } from "@/components/ui/table-column-header";
import { TableDensityToggle } from "@/components/ui/table-density-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cryptoPretty } from "@/components/utils/pretty";
import {
  formatDate,
  formatFullAmount,
  formatUsdAmount,
} from "@/components/utils/tools";
import { cn } from "@/lib/utils";
import { useCopyToClipboard } from "@/src/hooks/useCopyToClipboard";
import { useCurrencyRates } from "@/src/hooks/useCurrencyRates";
import { useDisplayCurrency } from "@/src/hooks/useDisplayCurrency";
import { useTranslations } from "@/src/hooks/useTranslations";
import { MOCKS_ENABLED } from "@/src/lib/mock/config";

const FILTER_GROUPS = [
  { key: "status", icon: CircleDot, label: "transactions.status" },
  { key: "currency", icon: CircleDollarSign, label: "transactions.currency" },
  { key: "network", icon: Network, label: "transactions.network" },
  {
    key: "date",
    icon: CalendarDays,
    label: "transactions.date",
  },
  { key: "id", icon: Hash, label: "transactions.id", input: "text" },
  {
    key: "from",
    icon: ArrowUpRight,
    label: "transactions.from",
  },
  { key: "to", icon: ArrowDownLeft, label: "transactions.to" },
];

const DATE_PRESETS = [
  { key: "1day", label: "1 day ago", days: 1 },
  { key: "3days", label: "3 days ago", days: 3 },
  { key: "1week", label: "1 week ago", days: 7 },
  { key: "1month", label: "1 month ago", days: 30 },
  { key: "3months", label: "3 months ago", days: 90 },
  { key: "6months", label: "6 months ago", days: 180 },
  { key: "1year", label: "1 year ago", days: 365 },
];

function presetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function parseDate(value) {
  if (!value) return undefined;
  const [year, month, day] = String(value).split("-").map(Number);
  if (!year || !month || !day) return undefined;
  return new Date(year, month - 1, day);
}

function toDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const CALCULATIONS = ["sum", "avg", "count", "min", "max"];

export function TransactionsColumnFilter({
  filters,
  onChange,
  count,
  options = {},
}) {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);

  const selectedOf = (key) => {
    const value = filters?.[key];
    if (Array.isArray(value)) return value;
    return value ? [value] : [];
  };

  const activeCount = FILTER_GROUPS.filter(
    ({ key }) => selectedOf(key).length > 0,
  ).length;

  const setValue = (key, value) =>
    onChange?.({ ...(filters || {}), [key]: value });

  const reset = () => {
    const next = { ...(filters || {}) };
    for (const { key } of FILTER_GROUPS) {
      next[key] = Array.isArray(filters?.[key]) ? [] : "";
    }
    onChange?.(next);
  };

  const needle = query.trim().toLowerCase();
  const groups = needle
    ? FILTER_GROUPS.filter(({ label }) =>
        t(label).toLowerCase().includes(needle),
      )
    : FILTER_GROUPS;

  useEffect(() => {
    if (!open) {
      setDateOpen(false);
      return;
    }
    setQuery("");
    const frame = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  // "F" opens the filter panel, the way the shortcut badge advertises.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() !== "f") return;

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Inputs inside a menu must keep their own keystrokes (menu typeahead).
  const stopKeys = (event) => event.stopPropagation();

  // The date calendar renders in a portaled popover. Keep the filter menu open
  // while the user interacts with it.
  const keepMenuForDatePopover = (event) => {
    const target = event?.detail?.originalEvent?.target ?? event?.target;
    if (
      target instanceof Element &&
      target.closest('[data-slot="popover-content"]')
    ) {
      event.preventDefault();
    }
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative shrink-0"
          aria-label={t("transactions.filter")}
        >
          <Filter />
          {activeCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-2xs tabular-nums text-background">
              {activeCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-64 rounded-2xl"
        onPointerDownOutside={keepMenuForDatePopover}
        onFocusOutside={keepMenuForDatePopover}
      >
        <div className="relative pb-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={stopKeys}
            placeholder={t("transactions.addFilter")}
            aria-label={t("transactions.addFilter")}
            className="h-8 w-full rounded-md bg-transparent pr-7 pl-7 text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-border px-1 text-2xs text-muted-foreground">
            F
          </kbd>
        </div>
        <DropdownMenuSeparator />

        {groups.map(({ key, icon: Icon, label, input }) => {
          const selected = selectedOf(key);
          const list = options?.[key] || [];

          return (
            <DropdownMenuSub key={key}>
              <DropdownMenuSubTrigger className="flex w-full items-center gap-2 px-2 py-1.5 min-w-0 rounded-lg">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="text-muted-foreground shrink-0" />
                  <span className="flex-1 min-w-0 truncate">{t(label)}</span>
                </div>
                {selected.length > 0 && (
                  <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                    {selected.length}
                  </span>
                )}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                className={key === "date" ? "w-auto" : "w-52"}
              >
                {key === "date"
                  ? <div className="space-y-1">
                      {DATE_PRESETS.map((preset) => {
                        const checked =
                          filters?.date === presetDate(preset.days);
                        return (
                          <DropdownMenuItem
                            key={preset.key}
                            onSelect={(event) => {
                              event.preventDefault();
                              setOpen(false);
                              setValue(key, presetDate(preset.days));
                            }}
                            className={cn(
                              "px-1 py-1 text-sm",
                              checked ? "bg-accent text-accent-foreground" : "",
                            )}
                          >
                            {preset.label}
                          </DropdownMenuItem>
                        );
                      })}
                      <DropdownMenuSeparator />
                      <Popover open={dateOpen} onOpenChange={setDateOpen}>
                        <div className="relative">
                          <PopoverTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={t(label)}
                              onKeyDown={stopKeys}
                              className="absolute top-1/2 right-1 size-6 -translate-y-1/2"
                            >
                              <CalendarDays className="size-4" />
                            </Button>
                          </PopoverTrigger>
                          <Input
                            type="date"
                            value={filters?.date || ""}
                            onChange={(event) =>
                              setValue(key, event.target.value)
                            }
                            onKeyDown={stopKeys}
                            aria-label={t(label)}
                            className="h-8 w-full pr-8 text-sm [&::-webkit-calendar-picker-indicator]:hidden"
                          />
                        </div>
                        <PopoverContent
                          side="left"
                          align="start"
                          sideOffset={8}
                          className="w-auto p-0 ring-border"
                        >
                          <Calendar
                            mode="single"
                            selected={parseDate(filters?.date)}
                            onSelect={(date) => {
                              if (date) {
                                setValue(key, toDateValue(date));
                                setDateOpen(false);
                              }
                            }}
                            className="p-0"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  : input
                    ? <Input
                        type={input}
                        value={filters?.[key] || ""}
                        onChange={(event) => setValue(key, event.target.value)}
                        onKeyDown={stopKeys}
                        aria-label={t(label)}
                        className="h-8 text-sm"
                      />
                    : list.length > 0
                      ? list.map((value) => (
                          <DropdownMenuCheckboxItem
                            key={value}
                            checked={selected.includes(value)}
                            onCheckedChange={(checked) =>
                              setValue(
                                key,
                                checked
                                  ? [...selected, value]
                                  : selected.filter((item) => item !== value),
                              )
                            }
                            onSelect={(event) => event.preventDefault()}
                          >
                            {key === "status"
                              ? <StatusBadge
                                  status={value}
                                  label={t(`status.${value}`) || value}
                                  className="border-0 bg-transparent px-0 text-xs dark:bg-transparent"
                                />
                              : value}
                          </DropdownMenuCheckboxItem>
                        ))
                      : <div className="px-2 py-1.5 text-xs text-muted-foreground">
                          {t("transactions.noResults")}
                        </div>}

                {selected.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() => setValue(key, input ? "" : [])}
                    >
                      {t("transactions.reset")}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          );
        })}

        {groups.length === 0 && (
          <div className="px-2 py-2 text-sm text-muted-foreground">
            {t("transactions.noResults")}
          </div>
        )}

        <DropdownMenuSeparator />
        <div className="flex items-center justify-between gap-2 px-1 pt-1">
          <span className="text-xs text-muted-foreground">
            {t("transactions.showResults")}{" "}
            <span className="text-foreground tabular-nums">{count || 0}</span>
          </span>
          <Button
            variant="ghost"
            size="xs"
            onClick={reset}
            disabled={activeCount === 0}
          >
            {t("transactions.reset")}
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TransactionsToolbar({
  searchValue,
  onSearchChange,
  count,
  compact = false,
  onCompactChange,
  columnFilters,
  onColumnFiltersChange,
  filterOptions = {},
  exportMenu,
}) {
  const { t } = useTranslations();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-56">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t("transactions.search")}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-14"
        />
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          {count || 0}
        </div>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        {exportMenu}

        {onColumnFiltersChange && (
          <TransactionsColumnFilter
            filters={columnFilters}
            onChange={onColumnFiltersChange}
            count={count}
            options={filterOptions}
          />
        )}

        <TableDensityToggle
          compact={compact}
          onCompactChange={onCompactChange}
        />
      </div>
    </div>
  );
}

export function TransactionsEmptyState({ onAdd }) {
  const { t } = useTranslations();

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center p-10 text-center text-muted-foreground">
      <div className="mb-2 text-base font-medium">
        {t("transactions.empty")}
      </div>
      <div className="mb-4 text-sm">{t("transactions.emptyAdd")}</div>
      <Button onClick={onAdd}>{t("transactions.addTransaction")}</Button>
    </div>
  );
}

const VIRTUAL_OVERSCAN = 6;

function clearRowAnimation(event) {
  if (event.animationName === "tx-row-flash") {
    event.currentTarget.classList.remove("tx-row-live");
  }
  if (event.animationName === "tx-row-enter") {
    event.currentTarget.classList.remove("tx-row-enter");
  }
}

function findScrollParent(node) {
  let element = node?.parentElement;
  while (element) {
    const { overflowY } = getComputedStyle(element);
    if (overflowY === "auto" || overflowY === "scroll") return element;
    element = element.parentElement;
  }
  return null;
}

// Fills the cell width and keeps both ends of the address visible.
function AddressValue({ address }) {
  const value = String(address ?? "");

  if (!value) return <CopyableValue value={address}>-</CopyableValue>;

  return (
    <CopyableValue value={value} className="w-full">
      <MiddleEllipsis value={value} ellipsisClassName="text-muted-foreground" />
    </CopyableValue>
  );
}

const TransactionRow = memo(function TransactionRow({
  tx,
  refreshing,
  isNew,
  statusChanged,
  displayCurrency,
  usdRate,
  onRefresh,
  onCopyLink,
  onShowDetails,
  t,
}) {
  const amount = Number(tx.amount) || 0;
  const usdAmount = usdRate ? amount * usdRate : null;
  const showUsd = displayCurrency === "usd" && usdAmount !== null;
  const shortAmount = cryptoPretty(amount).shortVariant();
  const fullAmount = formatFullAmount(amount);
  const errorMessage =
    String(tx.status).toLowerCase() === "failed" ? tx.error_message : null;

  const statusBadge = (
    <span
      key={String(tx.status)}
      className={cn(
        "inline-flex",
        statusChanged && "status-change-enter",
        statusChanged && tx.status === "pending" && "status-change-pending",
        statusChanged &&
          (tx.status === "processing" || tx.status === "created") &&
          "status-change-processing",
        statusChanged &&
          (tx.status === "success" ||
            tx.status === "confirmed" ||
            tx.status === "completed") &&
          "status-change-success",
        statusChanged && tx.status === "failed" && "status-change-failed",
      )}
    >
      <StatusBadge
        status={refreshing ? "processing" : tx.status}
        label={
          refreshing
            ? t("status.processing")
            : t(`status.${tx.status}`) || tx.status || "-"
        }
      />
    </span>
  );

  return (
    <TableRow
      data-tx-id={String(tx.id)}
      data-status={String(tx.status ?? "").toLowerCase()}
      className={cn("group/row", isNew && "tx-row-enter")}
      onAnimationEnd={clearRowAnimation}
    >
      <TableCell className="font-mono tabular-nums">
        <CopyableValue value={tx.id}>{tx.id}</CopyableValue>
      </TableCell>

      <TableCell>
        {errorMessage
          ? <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex cursor-help">{statusBadge}</span>
              </TooltipTrigger>
              <TooltipContent>{errorMessage}</TooltipContent>
            </Tooltip>
          : statusBadge}
      </TableCell>

      <TableCell className="tabular-nums">
        {formatDate(tx.event_timestamp)}
      </TableCell>

      <TableCell className="text-right font-mono tabular-nums">
        <span className="inline-flex items-baseline gap-2">
          {showUsd && (
            <span className="text-muted-foreground">
              {formatUsdAmount(usdAmount)}
            </span>
          )}
          <CopyableValue
            value={fullAmount}
            tooltip={
              shortAmount !== String(amount)
                ? `${fullAmount} ${tx.currency_symbol ?? ""}`.trim()
                : undefined
            }
          >
            {shortAmount}
          </CopyableValue>
        </span>
      </TableCell>

      <TableCell>
        <span className="flex items-center gap-2">
          <CurrencyIcon symbol={tx.currency_symbol} />
          {tx.currency_symbol ?? "-"}
        </span>
      </TableCell>

      <TableCell>
        <span className="flex items-center gap-2">
          <NetworkIcon name={tx.network} />
          {tx.network ?? "-"}
        </span>
      </TableCell>

      <TableCell className="font-mono tabular-nums">
        <AddressValue address={tx.from_address} />
      </TableCell>

      <TableCell className="w-6 px-0">
        <ArrowRight
          className="size-3.5 text-muted-foreground/50"
          aria-hidden="true"
        />
      </TableCell>

      <TableCell className="font-mono tabular-nums">
        <AddressValue address={tx.wallet_address} />
      </TableCell>

      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              type="button"
              aria-label="Transaction actions"
              className="text-muted-foreground opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover/row:opacity-100 data-[state=open]:opacity-100"
            >
              <EllipsisVertical />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            <DropdownMenuItem onSelect={() => onShowDetails(tx)}>
              <Info />
              {t("transactions.details")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onCopyLink(tx.id)}>
              <Link2 />
              {t("transactions.copyLink")}
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={refreshing}
              onSelect={() => onRefresh(tx.id)}
            >
              {refreshing ? <Loader2 /> : <RefreshCw />}
              {t("transactions.refresh")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
});

const SORTABLE_COLUMNS = [
  { key: "id", label: "transactions.id" },
  { key: "status", label: "transactions.status" },
  { key: "date", label: "transactions.date" },
  { key: "amount", label: "transactions.amount", className: "text-right" },
  {
    key: "currency",
    label: "transactions.currency",
    className: "w-[1%] pr-0! [&_button]:pr-0.5",
  },
  { key: "network", label: "transactions.network", className: "w-[1%]" },
  { key: "from", label: "transactions.from", className: "w-[18%]" },
  { key: "to", label: "transactions.to", className: "w-[18%]" },
];

const TransactionsHeader = memo(function TransactionsHeader({
  sortState,
  onSort,
  t,
}) {
  return (
    <TableHeader>
      <TableRow>
        {SORTABLE_COLUMNS.map(({ key, label, className }, index) => (
          <Fragment key={key}>
            {index === 7 && <TableHead className="w-6" />}
            <TableHead className={className}>
              <TableColumnHeader
                label={t(label)}
                sort={sortState.key === key ? sortState.dir : undefined}
                onSort={() => onSort(key)}
                iconSide={className?.includes("text-right") ? "start" : "end"}
              />
            </TableHead>
          </Fragment>
        ))}
        <TableHead className="w-10" />
      </TableRow>
    </TableHeader>
  );
});

function CalculateCell({ values, format, label }) {
  const { t } = useTranslations();
  const [kind, setKind] = useState("sum");

  const value = useMemo(() => {
    const nums = (values || []).filter((item) => Number.isFinite(item));
    if (!nums.length) return null;
    if (kind === "count") return nums.length;
    if (kind === "sum") return nums.reduce((a, b) => a + b, 0);
    if (kind === "avg") {
      return nums.reduce((a, b) => a + b, 0) / nums.length;
    }
    if (kind === "min") return Math.min(...nums);
    return Math.max(...nums);
  }, [kind, values]);

  return (
    <span className="flex items-center justify-end gap-1.5">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            aria-label={`${label}: ${t(`transactions.calc.${kind}`)}`}
            className="gap-1 px-1.5 text-muted-foreground hover:bg-transparent hover:text-foreground"
          >
            {t(`transactions.calc.${kind}`)}
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
          {CALCULATIONS.map((item) => (
            <DropdownMenuItem
              key={item}
              data-active={item === kind}
              onSelect={() => setKind(item)}
            >
              {t(`transactions.calc.${item}`)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="font-mono tabular-nums text-foreground">
        {value === null ? "-" : format(value)}
      </span>
    </span>
  );
}

export function TransactionsTable({
  transactions,
  refreshingIds = [],
  changedIds = [],
  onRefreshStatus,
  compact = false,
  className,
}) {
  const { t } = useTranslations();
  const copyToClipboard = useCopyToClipboard();
  const tableRef = useRef(null);
  const changedIdSet = useMemo(
    () => new Set((changedIds || []).map(String)),
    [changedIds],
  );

  const [patches, setPatches] = useState({});
  const [localRefreshingIds, setLocalRefreshingIds] = useState([]);
  const [detailsTx, setDetailsTx] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const localRefreshingIdsRef = useRef([]);
  const autoRefreshInProgressRef = useRef(false);
  const failedRefreshUntilRef = useRef({});
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";

  const localTransactions = useMemo(() => {
    const list = transactions || [];
    if (!Object.keys(patches).length) return list;
    return list.map((tx) =>
      patches[tx.id] ? { ...tx, ...patches[tx.id] } : tx,
    );
  }, [transactions, patches]);

  const { mode: displayCurrency } = useDisplayCurrency();
  const rates = useCurrencyRates(
    localTransactions.map((tx) => tx.currency_symbol),
  );

  useEffect(() => {
    if (!changedIds.length || !localTransactions.length || !tableRef.current) {
      return;
    }

    const root = tableRef.current;
    const scroller = findScrollParent(root);
    const bounds = scroller
      ? scroller.getBoundingClientRect()
      : { top: 0, bottom: window.innerHeight };
    const changedSet = new Set(changedIds);
    const visible = [];

    for (const row of root.querySelectorAll("tr[data-tx-id]")) {
      if (!changedSet.has(row.dataset.txId)) continue;
      const rect = row.getBoundingClientRect();
      if (rect.bottom <= bounds.top || rect.top >= bounds.bottom) continue;
      visible.push(row);
    }

    if (!visible.length) return;

    for (const row of visible) row.classList.remove("tx-row-live");

    const frame = requestAnimationFrame(() => {
      for (const row of visible) row.classList.add("tx-row-live");
    });

    return () => cancelAnimationFrame(frame);
  }, [localTransactions, changedIds]);

  const localTransactionsRef = useRef(localTransactions);

  useEffect(() => {
    localTransactionsRef.current = localTransactions;
  }, [localTransactions]);

  useEffect(() => {
    localRefreshingIdsRef.current = localRefreshingIds;
  }, [localRefreshingIds]);

  const refreshStatusLocal = useCallback(
    async (txId, { silent = false } = {}) => {
      const id = String(txId);
      if (!id || (!apiUrl && !MOCKS_ENABLED)) return;

      const blockedUntil = failedRefreshUntilRef.current[id] || 0;
      if (silent && Date.now() < blockedUntil) {
        return;
      }

      if (!silent) {
        if (localRefreshingIdsRef.current.includes(id)) return;
        setLocalRefreshingIds((prev) => [...prev, id]);
      }

      let startedAt = Date.now();
      try {
        const requestUrl = `${apiUrl}/api/transaction/${encodeURIComponent(id)}/status`;
        if (!silent) {
          console.warn(`[tx-status] local request id=${id} url=${requestUrl}`);
        }

        startedAt = Date.now();
        const res = await fetch(requestUrl, { cache: "no-store" });
        const data = await res.json();

        if (!res.ok || data?.status !== "ok" || !data?.tx) {
          throw new Error(data?.error || `HTTP ${res.status}`);
        }

        if (failedRefreshUntilRef.current[id]) {
          delete failedRefreshUntilRef.current[id];
        }

        setPatches((prev) => ({ ...prev, [id]: data.tx }));
      } catch (error) {
        if (!silent) {
          console.error(`[tx-status] local failed id=${id}`, error);
        }
        // Avoid hammering IDs that currently fail with backend 5xx.
        failedRefreshUntilRef.current[id] = Date.now() + 5 * 60 * 1000;
      } finally {
        if (!silent) {
          const elapsedMs = Date.now() - startedAt;
          const minVisibleMs = 450;
          if (elapsedMs < minVisibleMs) {
            await new Promise((resolve) =>
              setTimeout(resolve, minVisibleMs - elapsedMs),
            );
          }
          setLocalRefreshingIds((prev) => prev.filter((item) => item !== id));
        }
      }
    },
    [apiUrl],
  );

  useEffect(() => {
    if (onRefreshStatus || MOCKS_ENABLED) return;

    let cancelled = false;

    const runAutoRefreshLocal = async () => {
      if (autoRefreshInProgressRef.current) return;
      autoRefreshInProgressRef.current = true;

      try {
        const ids = (localTransactionsRef.current || [])
          .slice(0, 30)
          .filter((tx) =>
            ["pending", "processing", "created", "new"].includes(
              String(tx.status || "").toLowerCase(),
            ),
          )
          .map((tx) => tx.id)
          .filter(Boolean)
          .map(String);

        const chunkSize = 5;
        for (let i = 0; i < ids.length && !cancelled; i += chunkSize) {
          const chunk = ids.slice(i, i + chunkSize);
          await Promise.allSettled(
            (chunk || []).map((id) => refreshStatusLocal(id, { silent: true })),
          );
        }
      } finally {
        autoRefreshInProgressRef.current = false;
      }
    };

    runAutoRefreshLocal();
    const interval = setInterval(runAutoRefreshLocal, 30000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [onRefreshStatus, refreshStatusLocal]);

  const displayedTransactions = onRefreshStatus
    ? transactions || []
    : localTransactions || [];
  const liveDetailsTx = detailsTx
    ? (displayedTransactions.find(
        (item) => String(item.id) === String(detailsTx.id),
      ) ?? detailsTx)
    : null;
  const activeRefreshingIds = onRefreshStatus
    ? refreshingIds
    : localRefreshingIds;

  const [sortState, setSortState] = useState({ key: "", dir: "" });

  const toggleSort = useCallback((key) => {
    setSortState((prev) => {
      if (prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return { key: "", dir: "" };
    });
  }, []);

  const rows = displayedTransactions || [];

  const sortAccessors = {
    id: (tx) => tx.id,
    status: (tx) => t(`status.${tx.status}`) || tx.status,
    date: (tx) => new Date(tx.event_timestamp).getTime() || 0,
    amount: (tx) => Number(tx.amount) || 0,
    currency: (tx) => tx.currency_symbol ?? "",
    from: (tx) => tx.from_address ?? "",
    to: (tx) => tx.wallet_address ?? "",
    network: (tx) => tx.network ?? "",
  };

  const getSortValue = sortAccessors[sortState.key];

  const sortedTransactions = getSortValue
    ? [...rows].sort((a, b) => {
        const left = getSortValue(a);
        const right = getSortValue(b);
        const result =
          typeof left === "number" && typeof right === "number"
            ? left - right
            : String(left).localeCompare(String(right));

        return sortState.dir === "desc" ? -result : result;
      })
    : rows;

  const { calcAmounts, calcFormat } = useMemo(() => {
    const list = sortedTransactions || [];
    if (displayCurrency === "usd") {
      const usd = list.map((tx) => {
        const rate = rates[String(tx.currency_symbol ?? "").toUpperCase()];
        return typeof rate === "number"
          ? (Number(tx.amount) || 0) * rate
          : null;
      });
      if (usd.length && usd.every((item) => item !== null)) {
        return { calcAmounts: usd, calcFormat: formatUsdAmount };
      }
    }
    return {
      calcAmounts: list.map((tx) => Number(tx.amount) || 0),
      calcFormat: (value) => cryptoPretty(value).shortVariant(),
    };
  }, [sortedTransactions, rates, displayCurrency]);

  const totalRef = useRef(0);
  totalRef.current = sortedTransactions.length;

  const [rowHeight, setRowHeight] = useState(compact ? 37 : 45);
  const [fillerHeight, setFillerHeight] = useState(0);
  const [windowRange, setWindowRange] = useState({ start: 0, end: 0 });

  const measureWindow = useCallback(
    (total = totalRef.current) => {
      const root = tableRef.current;
      if (!root) return;

      let height = rowHeight;
      const row = root.querySelector("tbody tr[data-tx-id]");
      if (row) {
        const measured = row.getBoundingClientRect().height;
        if (measured > 0 && Math.abs(measured - height) > 0.5) {
          height = measured;
          setRowHeight(measured);
        }
      }

      const scroller = findScrollParent(root);

      if (!scroller) {
        setWindowRange((prev) =>
          prev.start === 0 && prev.end === total
            ? prev
            : { start: 0, end: total },
        );
        return;
      }

      const rootRect = root.getBoundingClientRect();
      const scrollerRect = scroller.getBoundingClientRect();
      const headerHeight =
        root.querySelector("thead")?.getBoundingClientRect().height || 40;
      const top = Math.max(0, scrollerRect.top - rootRect.top);
      const bottom = Math.max(
        0,
        scrollerRect.bottom - rootRect.top - headerHeight,
      );
      const start = Math.max(0, Math.floor(top / height) - VIRTUAL_OVERSCAN);
      const end = Math.min(
        total,
        Math.ceil(bottom / height) + VIRTUAL_OVERSCAN,
      );

      const theadHeight =
        root.querySelector("thead")?.getBoundingClientRect().height || 0;
      const tfootHeight =
        root.querySelector("tfoot")?.getBoundingClientRect().height || 0;
      const filler = Math.max(
        0,
        Math.round(
          scroller.clientHeight - theadHeight - tfootHeight - total * height,
        ),
      );
      setFillerHeight((prev) => (Math.abs(prev - filler) > 1 ? filler : prev));

      setWindowRange((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end },
      );
    },
    [rowHeight],
  );

  useLayoutEffect(() => {
    measureWindow(sortedTransactions.length);
  }, [measureWindow, sortedTransactions.length]);

  useEffect(() => {
    const root = tableRef.current;
    if (!root) return;

    const scroller = findScrollParent(root);
    const target = scroller || window;
    let frame = 0;

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measureWindow();
      });
    };

    schedule();
    target.addEventListener("scroll", schedule, { passive: true });

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(schedule);
    observer?.observe(root);
    const tbody = root.querySelector("tbody");
    if (tbody) observer?.observe(tbody);
    if (scroller) observer?.observe(scroller);

    return () => {
      target.removeEventListener("scroll", schedule);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [measureWindow]);

  const total = sortedTransactions.length;
  const windowStart = Math.min(windowRange.start, total);
  const windowEnd = Math.min(Math.max(windowRange.end, windowStart), total);
  const windowedTransactions = sortedTransactions.slice(windowStart, windowEnd);
  const topSpacer = windowStart * rowHeight;
  const bottomSpacer = Math.max(0, (total - windowEnd) * rowHeight);

  const getPaymentLink = useCallback((txId) => {
    const id = String(txId || "").trim();
    if (!id) return "";

    const base = (
      process.env.NEXT_PUBLIC_PAY_URL || `${window.location.origin}/pay`
    ).replace(/\/$/, "");
    return `${base}/?id=${encodeURIComponent(id)}`;
  }, []);

  const handleCopyPaymentLink = useCallback(
    (txId) => {
      const id = String(txId || "").trim();
      if (!id) return;

      const link = getPaymentLink(id);
      if (!link) return;

      void copyToClipboard(link);
    },
    [getPaymentLink, copyToClipboard],
  );

  const handleRefresh = useCallback(
    (txId) => {
      if (onRefreshStatus) {
        onRefreshStatus(txId);
      } else {
        void refreshStatusLocal(txId, { silent: false });
      }
    },
    [onRefreshStatus, refreshStatusLocal],
  );

  const handleShowDetails = useCallback((tx) => {
    setDetailsTx(tx);
    setDetailsOpen(true);
  }, []);

  return (
    <div
      ref={tableRef}
      className={cn(
        "w-full h-full",
        compact &&
          "[&_[data-slot=table-cell]]:py-1 [&_[data-slot=table-head]]:h-8",
        className,
      )}
    >
      <Table
        className="table-grid"
        containerClassName="overflow-x-auto overflow-y-auto h-full"
      >
        <TransactionsHeader sortState={sortState} onSort={toggleSort} t={t} />

        <TableBody>
          {topSpacer > 0 && (
            <TableRow
              aria-hidden="true"
              className="border-0 hover:bg-transparent"
            >
              <TableCell
                colSpan={10}
                style={{ height: topSpacer, padding: 0 }}
              />
            </TableRow>
          )}
          {windowedTransactions.map((tx) => (
            <TransactionRow
              key={tx.id}
              tx={tx}
              refreshing={activeRefreshingIds.includes(String(tx.id))}
              isNew={
                changedIdSet.has(String(tx.id)) &&
                String(tx.status).toLowerCase() === "created"
              }
              statusChanged={
                changedIdSet.has(String(tx.id)) &&
                String(tx.status).toLowerCase() !== "created"
              }
              displayCurrency={displayCurrency}
              usdRate={
                rates[String(tx.currency_symbol ?? "").toUpperCase()] ?? null
              }
              onRefresh={handleRefresh}
              onCopyLink={handleCopyPaymentLink}
              onShowDetails={handleShowDetails}
              t={t}
            />
          ))}
          {bottomSpacer > 0 && (
            <TableRow
              aria-hidden="true"
              className="border-0 hover:bg-transparent"
            >
              <TableCell
                colSpan={10}
                style={{ height: bottomSpacer, padding: 0 }}
              />
            </TableRow>
          )}
          {fillerHeight > 0 && (
            <TableRow
              aria-hidden="true"
              className="border-0 hover:bg-transparent"
            >
              <TableCell
                colSpan={10}
                style={{ height: fillerHeight, padding: 0 }}
              />
            </TableRow>
          )}
          {total === 0 && (
            <TableRow>
              <TableCell
                colSpan={10}
                className="h-24 text-center text-muted-foreground"
              >
                {t("transactions.noResults")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>

        {total > 0 && (
          <TableFooter className="sticky bottom-0 z-10 bg-plate text-sm font-normal text-muted-foreground [&>tr>td]:px-3 [&>tr>td]:py-2">
            <TableRow className="border-0 hover:bg-transparent">
              <TableCell
                colSpan={3}
                className="whitespace-nowrap"
                style={{ height: rowHeight }}
              >
                {t("transactions.total")}{" "}
                <span className="tabular-nums text-foreground">{total}</span>
              </TableCell>
              <TableCell className="text-right" style={{ height: rowHeight }}>
                <CalculateCell
                  values={calcAmounts}
                  format={calcFormat}
                  label={t("transactions.amount")}
                />
              </TableCell>
              <TableCell colSpan={6} style={{ height: rowHeight }} />
            </TableRow>
          </TableFooter>
        )}
      </Table>

      <TransactionDetailsSheet
        tx={liveDetailsTx}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onRefresh={
          liveDetailsTx ? () => handleRefresh(liveDetailsTx.id) : undefined
        }
        refreshing={
          liveDetailsTx
            ? activeRefreshingIds.includes(String(liveDetailsTx.id))
            : false
        }
      />
    </div>
  );
}

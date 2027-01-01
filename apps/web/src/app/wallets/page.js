"use client";

import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CopyableValue } from "@/components/copyable-value";
import { PageActions } from "@/components/page-actions";
import PageReveal from "@/components/page-reveal";
import { Button } from "@/components/ui/button";
import { Form, FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NetworkIcon } from "@/components/ui/network-icon";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableDensityToggle } from "@/components/ui/table-density-toggle";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/src/hooks/useTranslations";
import { useWallets } from "@/src/hooks/wallets";
import { useTestnet } from "@/src/lib/environment";
import { validateWalletAddress } from "@/src/lib/wallet-address";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export default function WalletsPage() {
  const { t } = useTranslations();
  const testnet = useTestnet();
  const { wallets, loading, error, createWallet } = useWallets();

  const [networks, setNetworks] = useState([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [networkId, setNetworkId] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState(null);
  const [search, setSearch] = useState("");
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch(`${API}/api/networks?testnet=${testnet}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data.networks) ? data.networks : [];
        setNetworks(list);
        if (list.length) setNetworkId(String(list[0].id));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [testnet]);

  const networkName = (id) =>
    networks.find((network) => network.id === Number(id))?.name ?? "—";

  const selectedNetwork = networks.find((n) => n.id === Number(networkId));

  const filteredWallets = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return wallets;
    return wallets.filter((wallet) => {
      const name =
        wallet.network_name ??
        networks.find((n) => n.id === Number(wallet.network_id))?.name ??
        "—";
      return (
        wallet.address?.toLowerCase().includes(query) ||
        name?.toLowerCase().includes(query)
      );
    });
  }, [wallets, search, networks]);

  async function handleCreate() {
    setFormError(null);

    const trimmed = address.trim();
    if (!trimmed) {
      setFormError(t("errors.walletRequired"));
      return;
    }

    if (
      !validateWalletAddress(trimmed, selectedNetwork?.name, {
        testnet: selectedNetwork?.testnet,
      }).ok
    ) {
      setFormError(t("wallets.invalidAddress"));
      return;
    }

    setCreating(true);
    try {
      const result = await createWallet(
        trimmed,
        networkId ? Number(networkId) : null,
      );
      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      setAddress("");
      setSheetOpen(false);
    } catch (e) {
      console.error(e);
      setFormError(String(e));
    } finally {
      setCreating(false);
    }
  }

  function handleSheetOpenChange(open) {
    setSheetOpen(open);
    if (!open) setFormError(null);
  }

  return (
    <>
      <PageActions>
        <Button size="sm" onClick={() => setSheetOpen(true)}>
          <Plus />
          {t("wallets.add")}
        </Button>
      </PageActions>

      <PageReveal>
        <div className="flex min-h-0 flex-1 flex-col">
          {wallets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-56">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search wallets..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 pr-14"
                />
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  {filteredWallets.length || 0}
                </div>
              </div>

              <div className="ml-auto flex flex-wrap items-center gap-2">
                <TableDensityToggle
                  compact={compact}
                  onCompactChange={setCompact}
                />
              </div>
            </div>
          )}

          <div className="-mx-2 -mb-2 mt-3 flex min-h-0 flex-1 flex-col">
            <ScrollArea className="min-h-0 flex-1">
              {loading
                ? <TableSkeleton rows={6} columns={2} compact={compact} />
                : wallets.length === 0
                  ? <div className="flex h-full min-h-0 flex-col items-center justify-center px-4 py-12">
                      <h3 className="mb-2 text-lg font-semibold">
                        {t("wallets.empty")}
                      </h3>
                      <p className="mb-4 max-w-sm text-center text-sm text-muted-foreground">
                        {t("wallets.emptyHint")}
                      </p>
                      <Button onClick={() => setSheetOpen(true)}>
                        {t("wallets.add")}
                      </Button>
                    </div>
                  : <Table
                      className={cn(
                        "table-grid",
                        compact &&
                          "[&_[data-slot=table-cell]]:py-1 [&_[data-slot=table-head]]:h-8",
                      )}
                    >
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("wallets.address")}</TableHead>
                          <TableHead>{t("wallets.network")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredWallets.length === 0
                          ? <TableRow>
                              <TableCell
                                colSpan={2}
                                className="py-8 text-center text-muted-foreground"
                              >
                                {t("wallets.noResults")}
                              </TableCell>
                            </TableRow>
                          : filteredWallets.map((wallet) => (
                              <TableRow key={wallet.id}>
                                <TableCell className="font-mono text-sm">
                                  <CopyableValue value={wallet.address}>
                                    <span className="inline-block max-w-[30rem] truncate">
                                      {wallet.address}
                                    </span>
                                  </CopyableValue>
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                  <div className="flex items-center gap-1.5 whitespace-nowrap">
                                    <NetworkIcon
                                      name={
                                        wallet.network_name ??
                                        networkName(wallet.network_id)
                                      }
                                    />
                                    <span>
                                      {wallet.network_name ??
                                        networkName(wallet.network_id)}
                                    </span>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                      </TableBody>
                    </Table>}
            </ScrollArea>
          </div>
        </div>
      </PageReveal>

      {error && !loading && (
        <div className="text-sm text-destructive">{error}</div>
      )}

      <Form
        open={sheetOpen}
        onOpenChange={handleSheetOpenChange}
        title={t("wallets.addTitle")}
      >
        <FormField label={t("wallets.network")}>
          <Select value={networkId} onValueChange={setNetworkId}>
            <SelectTrigger>
              <SelectValue placeholder={t("forms.selectNetwork")} />
            </SelectTrigger>
            <SelectContent>
              {networks.map((network) => (
                <SelectItem key={network.id} value={String(network.id)}>
                  {network.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField label={t("wallets.address")}>
          <Input
            placeholder={t("wallets.addressPlaceholder")}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </FormField>

        <Button className="w-full" disabled={creating} onClick={handleCreate}>
          {creating ? t("wallets.creating") : t("wallets.create")}
        </Button>

        {formError && (
          <div className="text-sm text-destructive">{formError}</div>
        )}
      </Form>
    </>
  );
}

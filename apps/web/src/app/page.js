"use client";

import { Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { ExportMenu } from "@/components/export-menu";
import { PageActions } from "@/components/page-actions";
import PageReveal from "@/components/page-reveal";
import { Button } from "@/components/ui/button";
import Projects, { ProjectsSkeleton } from "@/components/ui/projects";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { formatDate } from "@/components/utils/tools";
import ProjectCreateForm from "@/src/app/forms/ProjectCreateForm";
import ProjectEditForm from "@/src/app/forms/ProjectEditForm";
import SendCallbackForm from "@/src/app/forms/SendCallbackForm";
import TransactionForm from "@/src/app/forms/TransactionForm";
import {
  TransactionsEmptyState,
  TransactionsTable,
  TransactionsToolbar,
} from "@/src/app/transactions";
import { usePaymentsPage } from "@/src/hooks/payments.js";
import { useTranslations } from "@/src/hooks/useTranslations";

export default function PaymentsPage() {
  const state = usePaymentsPage();
  const { t } = useTranslations();
  const [compact, setCompact] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    status: [],
    currency: [],
    network: [],
    date: "",
    id: "",
    from: "",
    to: "",
  });

  const walletAddresses = Array.from(
    new Set(
      (state.projects || []).map((p) => p.wallet_address).filter(Boolean),
    ),
  ).sort();

  const filterOptions = useMemo(() => {
    const statuses = new Set();
    const currencies = new Set();
    const networks = new Set();

    for (const tx of state.transactions || []) {
      if (tx.status) {
        const s = String(tx.status).toLowerCase();
        statuses.add(s === "confirmed" ? "success" : s);
      }
      if (tx.currency_symbol) currencies.add(tx.currency_symbol);
      if (tx.network) networks.add(tx.network);
    }

    return {
      status: [...statuses].sort(),
      currency: [...currencies].sort(),
      network: [...networks].sort(),
      from: walletAddresses,
      to: walletAddresses,
    };
  }, [state.transactions, walletAddresses]);

  const visibleTransactions = useMemo(() => {
    const list = state.filteredTransactions || [];
    const { status, currency, network, date, id, from, to } = columnFilters;
    const idQuery = id.trim().toLowerCase();
    const fromQuery = from.trim().toLowerCase();
    const toQuery = to.trim().toLowerCase();

    if (
      !status.length &&
      !currency.length &&
      !network.length &&
      !date &&
      !idQuery &&
      !fromQuery &&
      !toQuery
    ) {
      return list;
    }

    return list.filter((tx) => {
      if (
        status.length &&
        !status.includes(
          String(tx.status || "").toLowerCase() === "confirmed"
            ? "success"
            : String(tx.status || "").toLowerCase(),
        )
      ) {
        return false;
      }
      if (currency.length && !currency.includes(tx.currency_symbol)) {
        return false;
      }
      if (network.length && !network.includes(tx.network)) {
        return false;
      }
      if (date) {
        const timestamp = Number(tx.event_timestamp || 0);
        const txDate = new Date(timestamp * 1000);
        const day = `${txDate.getFullYear()}-${String(
          txDate.getMonth() + 1,
        ).padStart(2, "0")}-${String(txDate.getDate()).padStart(2, "0")}`;
        if (day !== date) return false;
      }
      if (
        idQuery &&
        !String(tx.id || "")
          .toLowerCase()
          .includes(idQuery)
      ) {
        return false;
      }
      if (
        fromQuery &&
        !String(tx.from_address || "")
          .toLowerCase()
          .includes(fromQuery)
      ) {
        return false;
      }
      if (
        toQuery &&
        !String(tx.wallet_address || "")
          .toLowerCase()
          .includes(toQuery)
      ) {
        return false;
      }
      return true;
    });
  }, [state.filteredTransactions, columnFilters]);

  const exportColumns = useMemo(
    () => [
      { key: "id", label: t("transactions.id") },
      { key: "status", label: t("transactions.status") },
      { key: "date", label: t("transactions.date") },
      { key: "amount", label: t("transactions.amount") },
      { key: "currency", label: t("transactions.currency") },
      { key: "from", label: t("transactions.from") },
      { key: "to", label: t("transactions.to") },
      { key: "network", label: t("transactions.network") },
    ],
    [t],
  );

  const exportRows = useMemo(
    () =>
      (visibleTransactions || []).map((tx) => ({
        id: tx.id ?? "",
        status:
          t(
            `status.${String(tx.status).toLowerCase() === "confirmed" ? "success" : tx.status}`,
          ) ||
          tx.status ||
          "",
        date: formatDate(tx.event_timestamp),
        amount: Number(tx.amount) || 0,
        currency: tx.currency_symbol ?? "",
        from: tx.from_address ?? "",
        to: tx.wallet_address ?? "",
        network: tx.network ?? "",
      })),
    [visibleTransactions, t],
  );

  const openNewProject = useCallback(
    () => state.setSheetMode("newProject"),
    [state.setSheetMode],
  );

  const {
    sheetMode,
    setSheetMode,

    wallet,
    callbackIds,
    setCallbackIds,
    sendingCallbacks,
    callbackError,
    sendCallbacks,

    title,
    setTitle,
    language,
    setLanguage,
    successUrl,
    setSuccessUrl,
    failedUrl,
    setFailedUrl,
    callbackUrl,
    setCallbackUrl,
    amountInput,
    setAmountInput,
    walletAddressInput,
    setWalletAddressInput,
    advancedOpen,
    setAdvancedOpen,
    createTransaction,
    creatingTx,
    createError,
    createdTx,

    handleProjectCreated,

    selectedProject,
    projectNameInput,
    setProjectNameInput,
    minAmountInput,
    setMinAmountInput,
    maxAmountInput,
    setMaxAmountInput,
    projectActionError,
    updatingProject,
    deletingProject,
    deleteConfirmInput,
    setDeleteConfirmInput,
    updateProjectName,
    deleteProject,

    copy,
  } = state;

  return (
    <>
      {state.selectedProject && (
        <PageActions>
          <Button
            variant="outline"
            size="sm"
            onClick={() => state.setSheetMode("callback")}
          >
            {t("transactions.sendCallback")}
          </Button>
          <Button size="sm" onClick={() => state.setSheetMode("add")}>
            <Plus />
            {t("transactions.addTransaction")}
          </Button>
        </PageActions>
      )}

      {state.loadingProjects
        ? <PageReveal>
            <ProjectsSkeleton />
          </PageReveal>
        : !state.projects || state.projects.length === 0
          ? <PageReveal>
              <div className="flex items-center justify-center py-12 text-center">
                <div className="flex flex-col items-center gap-4">
                  <h3 className="text-base font-medium">
                    {t("projects.noProjects")}
                  </h3>
                  <Button onClick={() => state.setSheetMode("newProject")}>
                    {t("projects.createProject")}
                  </Button>
                </div>
              </div>
            </PageReveal>
          : <PageReveal>
              <Projects
                loading={state.loadingProjects}
                projects={state.projects}
                selectedProject={state.selectedProject}
                networksMap={state.networksMap}
                selectedNetwork={state.selectedNetwork}
                onSelectProject={state.setSelectedProject}
                onOpenProjectSettings={state.openProjectSettings}
                onCreateProject={openNewProject}
              />

              {state.selectedProject && (
                <>
                  <TransactionsToolbar
                    searchValue={state.searchValue}
                    onSearchChange={state.setSearchValue}
                    count={visibleTransactions.length}
                    compact={compact}
                    onCompactChange={setCompact}
                    columnFilters={columnFilters}
                    onColumnFiltersChange={setColumnFilters}
                    filterOptions={filterOptions}
                    exportMenu={
                      <ExportMenu
                        columns={exportColumns}
                        rows={exportRows}
                        filename="payments"
                        title={`${t("pages.payments")} · ${state.selectedProject.project_name}`}
                        size="default"
                      />
                    }
                  />

                  <div className="-mx-2 -mb-2 mt-3 flex min-h-0 flex-1 flex-col">
                    <ScrollArea className="min-h-0 flex-1">
                      {state.loadingTx
                        ? <TableSkeleton
                            rows={8}
                            columns={10}
                            compact={compact}
                          />
                        : visibleTransactions.length === 0
                          ? <TransactionsEmptyState
                              onAdd={() => state.setSheetMode("add")}
                            />
                          : <TransactionsTable
                              transactions={visibleTransactions.map((tx) =>
                                String(tx.status || "").toLowerCase() ===
                                "confirmed"
                                  ? { ...tx, status: "success" }
                                  : tx,
                              )}
                              changedIds={state.changedTransactionIds}
                              compact={compact}
                            />}
                    </ScrollArea>
                  </div>
                </>
              )}
            </PageReveal>}

      <ProjectCreateForm
        wallet={wallet}
        onCreate={handleProjectCreated}
        open={sheetMode === "newProject"}
        onOpenChange={(open) => !open && setSheetMode(null)}
      />

      <SendCallbackForm
        open={sheetMode === "callback"}
        onOpenChange={(open) => !open && setSheetMode(null)}
        callbackIds={callbackIds}
        setCallbackIds={setCallbackIds}
        sendCallbacks={sendCallbacks}
        sendingCallbacks={sendingCallbacks}
        error={callbackError}
      />

      {sheetMode === "projectSettings" && (
        <ProjectEditForm
          open={sheetMode === "projectSettings"}
          onOpenChange={(open) => !open && setSheetMode(null)}
          selectedProject={selectedProject}
          projectNameInput={projectNameInput}
          setProjectNameInput={setProjectNameInput}
          minAmountInput={minAmountInput}
          setMinAmountInput={setMinAmountInput}
          maxAmountInput={maxAmountInput}
          setMaxAmountInput={setMaxAmountInput}
          deleteConfirmInput={deleteConfirmInput}
          setDeleteConfirmInput={setDeleteConfirmInput}
          updateProjectName={updateProjectName}
          deleteProject={deleteProject}
          updatingProject={updatingProject}
          deletingProject={deletingProject}
          projectActionError={projectActionError}
          networksMap={state.networksMap}
          copy={copy}
        />
      )}

      <TransactionForm
        open={sheetMode === "add"}
        onOpenChange={(open) => !open && setSheetMode(null)}
        title={title}
        setTitle={setTitle}
        language={language}
        setLanguage={setLanguage}
        amountInput={amountInput}
        setAmountInput={setAmountInput}
        walletAddressInput={walletAddressInput}
        setWalletAddressInput={setWalletAddressInput}
        successUrl={successUrl}
        setSuccessUrl={setSuccessUrl}
        failedUrl={failedUrl}
        setFailedUrl={setFailedUrl}
        callbackUrl={callbackUrl}
        setCallbackUrl={setCallbackUrl}
        advancedOpen={advancedOpen}
        setAdvancedOpen={setAdvancedOpen}
        createTransaction={createTransaction}
        creatingTx={creatingTx}
        createError={createError}
        createdTx={createdTx}
        copy={copy}
      />
    </>
  );
}

"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { PageActions } from "@/components/page-actions";
import PageReveal from "@/components/page-reveal";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import Projects, { ProjectsSkeleton } from "@/components/ui/projects";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import ProductForm from "@/src/app/forms/ProductForm";
import ProjectCreateForm from "@/src/app/forms/ProjectCreateForm";
import ProjectEditForm from "@/src/app/forms/ProjectEditForm";
import {
  CreateTransactionDialog,
  ProductsEmptyState,
  ProductsTable,
  ProductsToolbar,
  ProductTransactions,
} from "@/src/app/products/components";
import { useProductsPage } from "@/src/hooks/products.js";
import { useTranslations } from "@/src/hooks/useTranslations";

export default function ProductsPage() {
  const state = useProductsPage();
  const { t } = useTranslations();

  const {
    sheetMode,
    setSheetMode,

    loadingProducts,

    projects,
    setProjects,
    selectedProject,
    setSelectedProject,
    loadingProjects,

    title,
    setTitle,
    quantity,
    setQuantity,
    price,
    setPrice,
    networkId,
    setNetworkId,
    currencySymbol,
    setCurrencySymbol,

    editingProduct,
    setEditingProduct,
    selectedProduct,
    setSelectedProduct,

    createProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    selectProduct,
    createProductTransaction,

    creatingProduct,
    updatingProduct,

    error,
    setError,

    searchValue,
    setSearchValue,

    filteredProducts,

    wallet,

    handleProjectCreated,
  } = state;

  const [transactionWalletAddress, setTransactionWalletAddress] = useState("");
  const [creatingTransaction, setCreatingTransaction] = useState(false);
  const [transactionError, setTransactionError] = useState(null);
  const [compact, setCompact] = useState(false);
  const [confirmState, setConfirmState] = useState(null);

  const [projectSettingsOpen, setProjectSettingsOpen] = useState(false);
  const [projectNameInput, setProjectNameInput] = useState("");
  const [minAmountInput, setMinAmountInput] = useState("");
  const [maxAmountInput, setMaxAmountInput] = useState("");
  const [projectActionError, setProjectActionError] = useState(null);
  const [updatingProject, setUpdatingProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");

  function handleSelectProduct(product) {
    selectProduct(product);
  }

  function handleCreateTransactionClick(product) {
    selectProduct(product);
    setSheetMode("createTransaction");
    setTransactionWalletAddress("");
    setTransactionError(null);
  }

  async function handleCreateTransaction() {
    if (!transactionWalletAddress.trim()) {
      setTransactionError("Wallet address is required");
      return;
    }

    setCreatingTransaction(true);
    setTransactionError(null);

    try {
      await createProductTransaction(transactionWalletAddress.trim());
      setSheetMode(null);
      setTransactionWalletAddress("");
    } catch (error) {
      setTransactionError(String(error?.message || error));
    } finally {
      setCreatingTransaction(false);
    }
  }

  function handleBack() {
    setSelectedProduct(null);
  }

  function handleOpenProjectSettings(project) {
    setSelectedProject(project);
    setProjectNameInput(project?.project_name ?? "");
    setMinAmountInput(project?.min_amount ?? "");
    setMaxAmountInput(project?.max_amount ?? "");
    setProjectActionError(null);
    setDeleteConfirmInput("");
    setProjectSettingsOpen(true);
  }

  async function handleUpdateProjectName() {
    setProjectActionError(null);

    if (!selectedProject?.project_uid) {
      setProjectActionError("No project selected");
      return;
    }

    const nextName = projectNameInput.trim();
    if (!nextName) {
      setProjectActionError("Project name is required");
      return;
    }

    const nextMinAmount = minAmountInput.trim();
    const nextMaxAmount = maxAmountInput.trim();

    if (
      nextMinAmount &&
      nextMaxAmount &&
      Number(nextMaxAmount) < Number(nextMinAmount)
    ) {
      setProjectActionError(
        "Max amount must be greater than or equal to min amount",
      );
      return;
    }

    setUpdatingProject(true);
    try {
      const updateData = { project_name: nextName };

      if (nextMinAmount) {
        updateData.min_amount = Number(nextMinAmount);
      }

      if (nextMaxAmount) {
        updateData.max_amount = Number(nextMaxAmount);
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      const res = await fetch(
        `${apiUrl}/api/projects/${selectedProject.project_uid}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateData),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data?.errors) {
          const firstKey = Object.keys(data.errors)[0];
          const firstMsg = firstKey ? data.errors[firstKey]?.[0] : null;
          setProjectActionError(
            firstMsg || data?.error || data?.message || `HTTP ${res.status}`,
          );
        } else {
          setProjectActionError(
            data?.error || data?.message || `HTTP ${res.status}`,
          );
        }
        return;
      }

      const updatedProject = data?.project ||
        data?.data || {
          ...selectedProject,
          project_name: nextName,
          min_amount: nextMinAmount
            ? Number(nextMinAmount)
            : selectedProject.min_amount,
          max_amount: nextMaxAmount
            ? Number(nextMaxAmount)
            : selectedProject.max_amount,
        };

      setSelectedProject((prev) =>
        prev ? { ...prev, ...updatedProject } : prev,
      );
      setProjectSettingsOpen(false);
    } catch (e) {
      console.error(e);
      setProjectActionError(String(e));
    } finally {
      setUpdatingProject(false);
    }
  }

  async function handleDeleteProject() {
    setProjectActionError(null);

    if (!selectedProject?.project_uid) {
      setProjectActionError("No project selected");
      return;
    }

    if (deleteConfirmInput.trim() !== selectedProject.project_name) {
      setProjectActionError(
        "To delete the project, enter the project name exactly",
      );
      return;
    }

    setDeletingProject(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      const res = await fetch(
        `${apiUrl}/api/projects/${selectedProject.project_uid}`,
        {
          method: "DELETE",
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setProjectActionError(
          data?.error || data?.message || `HTTP ${res.status}`,
        );
        return;
      }

      // Update the projects list by removing the deleted project
      setProjects((prevProjects) =>
        prevProjects.filter(
          (p) => p.project_uid !== selectedProject.project_uid,
        ),
      );

      setSelectedProject(null);
      setProjectSettingsOpen(false);
    } catch (e) {
      console.error(e);
      setProjectActionError(String(e));
    } finally {
      setDeletingProject(false);
    }
  }

  function copy(text) {
    navigator.clipboard.writeText(text || "");
  }

  return (
    <>
      {!selectedProduct && projects?.length > 0 && (
        <PageActions>
          <Button size="sm" onClick={() => setSheetMode("add")}>
            <Plus />
            Add Product
          </Button>
        </PageActions>
      )}

      {loadingProjects
        ? <PageReveal>
            <ProjectsSkeleton />
          </PageReveal>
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
          : <PageReveal>
              <Projects
                loading={loadingProjects}
                projects={projects}
                selectedProject={selectedProject}
                networksMap={state.networksMap}
                selectedNetwork={state.selectedNetwork}
                onSelectProject={setSelectedProject}
                onOpenProjectSettings={handleOpenProjectSettings}
                onCreateProject={() => setSheetMode("newProject")}
              />

              {selectedProduct
                ? <ProductTransactions
                    product={selectedProduct}
                    onBack={handleBack}
                    onCreateTransaction={() => {
                      setSheetMode("createTransaction");
                      setTransactionWalletAddress("");
                      setTransactionError(null);
                    }}
                  />
                : <>
                    <ProductsToolbar
                      searchValue={searchValue}
                      onSearchChange={setSearchValue}
                      count={filteredProducts.length}
                      compact={compact}
                      onCompactChange={setCompact}
                    />

                    <div className="-mx-2 -mb-2 mt-3 flex min-h-0 flex-1 flex-col">
                      <ScrollArea className="min-h-0 flex-1">
                        {loadingProducts
                          ? <TableSkeleton
                              rows={8}
                              columns={6}
                              compact={compact}
                            />
                          : filteredProducts.length === 0
                            ? <ProductsEmptyState
                                onAdd={() => setSheetMode("add")}
                              />
                            : <ProductsTable
                                products={filteredProducts}
                                compact={compact}
                                onEdit={(product) => {
                                  setEditingProduct(product);
                                  setSheetMode("edit");
                                }}
                                onDelete={(product) => {
                                  setConfirmState({
                                    title: "Delete product?",
                                    description: `"${product.title}" will be permanently deleted.`,
                                    confirmLabel: "Delete",
                                    destructive: true,
                                    onConfirm: () =>
                                      deleteProduct(product.product_uid),
                                  });
                                }}
                                onSelect={handleSelectProduct}
                                onCreateTransaction={
                                  handleCreateTransactionClick
                                }
                                onDuplicate={(product) => {
                                  duplicateProduct(product.product_uid);
                                }}
                              />}
                      </ScrollArea>
                    </div>
                  </>}
            </PageReveal>}

      <ProductForm
        open={sheetMode === "add" || sheetMode === "edit"}
        onOpenChange={(open) => {
          if (!open) {
            setSheetMode(null);
            setEditingProduct(null);
            setTitle("");
            setPrice("");
            setQuantity("");
            setNetworkId("");
            setCurrencySymbol("");
            setError(null);
          }
        }}
        title={title}
        setTitle={setTitle}
        price={price}
        setPrice={setPrice}
        quantity={quantity}
        setQuantity={setQuantity}
        networkId={networkId}
        setNetworkId={setNetworkId}
        currencySymbol={currencySymbol}
        setCurrencySymbol={setCurrencySymbol}
        editingProduct={editingProduct}
        isEditing={sheetMode === "edit"}
        onSubmit={sheetMode === "edit" ? updateProduct : createProduct}
        submitting={creatingProduct || updatingProduct}
        error={error}
      />

      <CreateTransactionDialog
        open={sheetMode === "createTransaction"}
        onOpenChange={(open) => {
          if (!open) {
            setSheetMode(null);
            setTransactionWalletAddress("");
            setTransactionError(null);
          }
        }}
        walletAddress={transactionWalletAddress}
        setWalletAddress={setTransactionWalletAddress}
        onSubmit={handleCreateTransaction}
        submitting={creatingTransaction}
        error={transactionError}
        productPrice={selectedProduct?.price}
        currencySymbol={selectedProduct?.currency_symbol}
      />

      <ProjectCreateForm
        wallet={wallet || ""}
        onCreate={handleProjectCreated}
        open={sheetMode === "newProject"}
        onOpenChange={(open) => !open && setSheetMode(null)}
      />

      <ProjectEditForm
        open={projectSettingsOpen}
        onOpenChange={(open) => !open && setProjectSettingsOpen(false)}
        selectedProject={selectedProject}
        projectNameInput={projectNameInput}
        setProjectNameInput={setProjectNameInput}
        minAmountInput={minAmountInput}
        setMinAmountInput={setMinAmountInput}
        maxAmountInput={maxAmountInput}
        setMaxAmountInput={setMaxAmountInput}
        deleteConfirmInput={deleteConfirmInput}
        setDeleteConfirmInput={setDeleteConfirmInput}
        updateProjectName={handleUpdateProjectName}
        deleteProject={handleDeleteProject}
        updatingProject={updatingProject}
        deletingProject={deletingProject}
        projectActionError={projectActionError}
        networksMap={{}}
        copy={copy}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        onOpenChange={(open) => !open && setConfirmState(null)}
        {...confirmState}
      />
    </>
  );
}

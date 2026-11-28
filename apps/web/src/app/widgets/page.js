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
import ProjectCreateForm from "@/src/app/forms/ProjectCreateForm";
import ProjectEditForm from "@/src/app/forms/ProjectEditForm";
import {
  WidgetEmbedDialog,
  WidgetForm,
  WidgetsEmptyState,
  WidgetsTable,
  WidgetsToolbar,
} from "@/src/app/widgets/components";
import { useCopyToClipboard } from "@/src/hooks/useCopyToClipboard";
import { useTranslations } from "@/src/hooks/useTranslations";
import { useWidgetsPage } from "@/src/hooks/widgets";

export default function WidgetsPage() {
  const state = useWidgetsPage();
  const { t } = useTranslations();
  const copy = useCopyToClipboard();

  const [compact, setCompact] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const [projectSettingsOpen, setProjectSettingsOpen] = useState(false);

  const {
    sheetMode,
    setSheetMode,
    loadingProjects,
    projects,
    selectedProject,
    setSelectedProject,
    networksMap,
    selectedNetwork,

    widgets,
    filteredWidgets,
    loadingWidgets,

    searchValue,
    setSearchValue,

    embedWidget,
    setEmbedWidget,

    form,
    setField,

    createWidget,
    updateWidget,
    deleteWidget,
    openCreate,
    openEdit,
    handleProjectCreated,

    creating,
    updating,
    error,
    setError,

    setProjects,
  } = state;

  const [projectNameInput, setProjectNameInput] = useState("");
  const [minAmountInput, setMinAmountInput] = useState("");
  const [maxAmountInput, setMaxAmountInput] = useState("");
  const [projectActionError, setProjectActionError] = useState(null);
  const [updatingProject, setUpdatingProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");

  function handleCopyLink(widget) {
    if (widget?.payment_url) copy(widget.payment_url);
  }

  function handleDelete(widget) {
    setConfirmState({
      title: "Delete widget?",
      description: `"${widget.title || widget.widget_uid}" will be permanently deleted. Existing payment links will stop working.`,
      confirmLabel: "Delete",
      destructive: true,
      onConfirm: () => deleteWidget(widget),
    });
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

      setProjects((prev) =>
        (prev || []).map((project) =>
          project.project_uid === selectedProject.project_uid
            ? { ...project, ...updatedProject }
            : project,
        ),
      );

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

  return (
    <>
      {selectedProject && (
        <PageActions>
          <Button size="sm" onClick={openCreate}>
            <Plus />
            New Widget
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
                networksMap={networksMap}
                selectedNetwork={selectedNetwork}
                onSelectProject={setSelectedProject}
                onOpenProjectSettings={handleOpenProjectSettings}
                onCreateProject={() => setSheetMode("newProject")}
              />

              {selectedProject && (
                <>
                  <WidgetsToolbar
                    searchValue={searchValue}
                    onSearchChange={setSearchValue}
                    count={filteredWidgets.length}
                    compact={compact}
                    onCompactChange={setCompact}
                  />

                  <div className="-mx-2 -mb-2 mt-3 flex min-h-0 flex-1 flex-col">
                    <ScrollArea className="min-h-0 flex-1">
                      {loadingWidgets
                        ? <TableSkeleton
                            rows={6}
                            columns={7}
                            compact={compact}
                          />
                        : filteredWidgets.length === 0
                          ? widgets.length === 0 && !searchValue
                            ? <WidgetsEmptyState onAdd={openCreate} />
                            : <div className="flex h-full items-center justify-center py-12 text-sm text-muted-foreground">
                                No widgets match your search
                              </div>
                          : <WidgetsTable
                              widgets={filteredWidgets}
                              compact={compact}
                              onEdit={openEdit}
                              onDelete={handleDelete}
                              onEmbed={setEmbedWidget}
                              onCopyLink={handleCopyLink}
                            />}
                    </ScrollArea>
                  </div>
                </>
              )}
            </PageReveal>}

      <WidgetForm
        open={sheetMode === "add" || sheetMode === "edit"}
        onOpenChange={(open) => {
          if (!open) {
            setSheetMode(null);
            setError(null);
          }
        }}
        form={form}
        setField={setField}
        selectedProject={selectedProject}
        isEditing={sheetMode === "edit"}
        onSubmit={sheetMode === "edit" ? updateWidget : createWidget}
        submitting={creating || updating}
        error={error}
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

      <WidgetEmbedDialog
        widget={embedWidget}
        open={Boolean(embedWidget)}
        onOpenChange={(open) => !open && setEmbedWidget(null)}
      />

      <ProjectCreateForm
        wallet={state.wallet || ""}
        onCreate={handleProjectCreated}
        open={sheetMode === "newProject"}
        onOpenChange={(open) => !open && setSheetMode(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        onOpenChange={(open) => !open && setConfirmState(null)}
        {...confirmState}
      />
    </>
  );
}

"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Projects, { ProjectsSkeleton } from "@/components/ui/projects";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { getDonationLink } from "@/components/utils/tools";
import {
  DonationsEmptyState,
  DonationsTable,
  DonationsToolbar,
  ProjectLinkCard,
} from "@/src/app/donations/components";
import ProjectCreateForm from "@/src/app/forms/ProjectCreateForm";
import ProjectEditForm from "@/src/app/forms/ProjectEditForm";
import { useDonationsPage } from "@/src/hooks/donations";
import { useAppWallet } from "@/src/hooks/useAppWallet";
import { useProjects } from "@/src/hooks/useProjects";
import { useTranslations } from "@/src/hooks/useTranslations";

export default function FundraisingPage() {
  const wallet = useAppWallet();
  const { t } = useTranslations();
  const {
    selectedProject,
    projects,
    setSelectedProject,
    networksMap,
    selectedNetwork,
    loadingProjects,
  } = useProjects(wallet);
  const {
    loadingDonations,
    searchValue,
    setSearchValue,
    filteredDonations,
    freshDonationIds,
    loadDonations,
    loadComments,
    error,
    copyDonationLink,
    copiedLink,
  } = useDonationsPage(selectedProject);

  const [compact, setCompact] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [projectSettingsOpen, setProjectSettingsOpen] = useState(false);
  const [projectNameInput, setProjectNameInput] = useState("");
  const [minAmountInput, setMinAmountInput] = useState("");
  const [maxAmountInput, setMaxAmountInput] = useState("");
  const [goalInput, setGoalInput] = useState("");
  const [projectActionError, setProjectActionError] = useState(null);
  const [updatingProject, setUpdatingProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  async function handleShareDonation(projectUid) {
    if (!projectUid) return;

    const donationLink = getDonationLink(projectUid);

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Donate to project",
          text: "Support this project with your donation",
          url: donationLink,
        });
      } catch (err) {
        console.log("Share canceled or failed:", err);
      }
    } else {
      copyDonationLink(projectUid);
    }
  }

  function handleProjectCreated(project) {
    setSelectedProject(project);
    setCreateOpen(false);
  }

  function handleOpenProjectSettings(project) {
    setSelectedProject(project);
    setProjectNameInput(project?.project_name ?? "");
    setMinAmountInput(project?.min_amount ?? "");
    setMaxAmountInput(project?.max_amount ?? "");
    setGoalInput(project?.goal ?? "");
    setProjectActionError(null);
    setDeleteConfirmInput("");
    setProjectSettingsOpen(true);
  }

  async function handleUpdateProject() {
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
    const nextGoal = goalInput.trim();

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

      if (nextGoal) {
        updateData.goal = Number(nextGoal);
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
          goal: nextGoal ? Number(nextGoal) : selectedProject.goal,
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
      {loadingProjects
        ? <ProjectsSkeleton />
        : !projects || projects.length === 0
          ? <div className="flex h-full min-h-0 flex-1 items-center justify-center py-12 text-center">
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="flex h-29 w-70 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-input/30 text-foreground transition-colors hover:bg-input/50 hover:text-foreground"
              >
                <Plus className="size-4" />
                <span className="text-sm">{t("projects.createProject")}</span>
              </button>
            </div>
          : <>
              <Projects
                loading={loadingProjects}
                projects={projects}
                selectedProject={selectedProject}
                networksMap={networksMap}
                selectedNetwork={selectedNetwork}
                onSelectProject={setSelectedProject}
                onOpenProjectSettings={handleOpenProjectSettings}
                onCreateProject={() => setCreateOpen(true)}
              />

              {selectedProject && (
                <ProjectLinkCard
                  project={selectedProject}
                  onCopyLink={copyDonationLink}
                  copiedLink={copiedLink}
                  onShare={handleShareDonation}
                  onOpenSettings={handleOpenProjectSettings}
                  showProgress
                />
              )}

              {error
                ? <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 text-center">
                    <p className="text-sm text-muted-foreground">{error}</p>
                    <Button variant="outline" size="sm" onClick={loadDonations}>
                      Retry
                    </Button>
                  </div>
                : selectedProject
                  ? <>
                      <DonationsToolbar
                        searchValue={searchValue}
                        onSearchChange={setSearchValue}
                        count={filteredDonations.length}
                        compact={compact}
                        onCompactChange={setCompact}
                      />

                      <div className="-mx-2 -mb-2 mt-3 flex min-h-0 flex-1 flex-col">
                        <ScrollArea className="min-h-0 flex-1">
                          {loadingDonations
                            ? <TableSkeleton
                                rows={8}
                                columns={6}
                                compact={compact}
                              />
                            : filteredDonations.length === 0
                              ? <DonationsEmptyState
                                  hasSearch={Boolean(searchValue.trim())}
                                />
                              : <DonationsTable
                                  donations={filteredDonations}
                                  freshIds={freshDonationIds}
                                  compact={compact}
                                  projectUid={selectedProject.project_uid}
                                  onCopyLink={copyDonationLink}
                                  onShare={handleShareDonation}
                                  onLoadComments={loadComments}
                                  copiedLink={copiedLink}
                                />}
                        </ScrollArea>
                      </div>
                    </>
                  : <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 text-center">
                      <p className="text-sm font-medium">No project selected</p>
                      <p className="text-sm text-muted-foreground">
                        Select a project to view donations.
                      </p>
                    </div>}
            </>}

      <ProjectCreateForm
        wallet={wallet || ""}
        onCreate={handleProjectCreated}
        open={createOpen}
        onOpenChange={setCreateOpen}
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
        updateProjectName={handleUpdateProject}
        deleteProject={handleDeleteProject}
        updatingProject={updatingProject}
        deletingProject={deletingProject}
        projectActionError={projectActionError}
        networksMap={networksMap}
        copy={copy}
      />
    </>
  );
}

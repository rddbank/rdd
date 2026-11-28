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
import { useDonationsPage } from "@/src/hooks/donations";
import { useAppWallet } from "@/src/hooks/useAppWallet";
import { useProjects } from "@/src/hooks/useProjects";
import { useTranslations } from "@/src/hooks/useTranslations";

export default function DonationsPage() {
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
                onOpenProjectSettings={() => {}}
                onCreateProject={() => setCreateOpen(true)}
              />

              {selectedProject && (
                <ProjectLinkCard
                  project={selectedProject}
                  onCopyLink={copyDonationLink}
                  copiedLink={copiedLink}
                  onShare={handleShareDonation}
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
    </>
  );
}

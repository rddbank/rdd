"use client";

import { Check, Copy, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CurrencyIcon } from "@/components/ui/currency-icon";
import { Form, FormField, FormSection } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NetworkIcon } from "@/components/ui/network-icon";
import { useTranslations } from "@/src/hooks/useTranslations";

export default function ProjectEditForm({
  open,
  onOpenChange,
  selectedProject,
  projectNameInput,
  setProjectNameInput,
  minAmountInput,
  setMinAmountInput,
  maxAmountInput,
  setMaxAmountInput,
  goalInput,
  setGoalInput,
  deleteConfirmInput,
  setDeleteConfirmInput,
  updateProjectName,
  deleteProject,
  updatingProject,
  deletingProject,
  projectActionError,
}) {
  const { t } = useTranslations();
  const [copied, setCopied] = useState(false);

  const handleCopyDonationLink = () => {
    if (selectedProject?.project_uid) {
      const donationLink = `${window.location.origin}/pay/donation?project_uid=${selectedProject.project_uid}`;
      navigator.clipboard.writeText(donationLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Form
      sidebar
      open={open}
      onOpenChange={onOpenChange}
      title={t("forms.projectSettings")}
      description={t("forms.projectSettingsDesc")}
      submitLabel={t("forms.saveChanges")}
      onSubmit={updateProjectName}
      submitting={updatingProject}
      error={null}
    >
      {selectedProject && (
        <>
          <FormField label={t("forms.projectName")}>
            <Input
              placeholder={t("forms.projectNamePlaceholder")}
              value={projectNameInput}
              onChange={(e) => setProjectNameInput(e.target.value)}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-2">
            <FormField label={t("forms.minAmount")}>
              <Input
                type="number"
                placeholder={t("forms.minAmountPlaceholder")}
                value={minAmountInput}
                onChange={(e) => setMinAmountInput(e.target.value)}
              />
            </FormField>

            <FormField label={t("forms.maxAmount")}>
              <Input
                type="number"
                placeholder={t("forms.maxAmountPlaceholder")}
                value={maxAmountInput}
                onChange={(e) => setMaxAmountInput(e.target.value)}
              />
            </FormField>
          </div>

          <FormField label="Campaign Goal">
            <Input
              type="number"
              placeholder="Enter campaign goal"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
            />
          </FormField>

          <FormSection>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">
                {t("forms.projectUid")}
              </span>
              <span className="max-w-65 truncate font-mono">
                {selectedProject.project_uid}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">
                {t("forms.network")}
              </span>
              <span className="flex items-center gap-1.5">
                {selectedProject.network}
                <NetworkIcon
                  name={selectedProject.network}
                  className="size-4"
                />
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">
                {t("forms.currency")}
              </span>
              <span className="flex items-center gap-1.5">
                {selectedProject.currency_symbol}
                <CurrencyIcon
                  symbol={selectedProject.currency_symbol}
                  className="size-4"
                />
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">
                {t("forms.walletAddress")}
              </span>
              <span className="max-w-55 truncate font-mono">
                {selectedProject.wallet_address}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="text-muted-foreground">Donation Link</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyDonationLink}
                className="flex items-center gap-2"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {copied ? "Copied!" : "Copy Link"}
              </Button>
            </div>
          </FormSection>

          <Button
            className="w-full"
            onClick={updateProjectName}
            disabled={updatingProject}
            type="button"
          >
            {updatingProject ? t("forms.saving") : t("forms.saveChanges")}
          </Button>

          <FormSection>
            <div className="flex items-center gap-2 text-sm font-medium text-destructive">
              <Trash2 className="h-4 w-4" />
              {t("forms.deleteProject")}
            </div>

            <div className="text-sm text-muted-foreground">
              {t("forms.deleteProjectDesc")}
            </div>

            <Input
              placeholder={selectedProject.project_name}
              value={deleteConfirmInput}
              onChange={(e) => setDeleteConfirmInput(e.target.value)}
            />

            <Button
              variant="destructive"
              className="w-full"
              onClick={deleteProject}
              disabled={deletingProject}
              type="button"
            >
              {deletingProject ? t("forms.deleting") : t("forms.deleteProject")}
            </Button>
          </FormSection>

          {projectActionError && (
            <div className="text-sm text-destructive">{projectActionError}</div>
          )}
        </>
      )}
    </Form>
  );
}

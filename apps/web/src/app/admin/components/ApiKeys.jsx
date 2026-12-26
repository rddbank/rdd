"use client";

import { Check, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { MiddleEllipsis } from "@/components/middle-ellipsis";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { PermissionMatrix } from "@/src/app/admin/components/PermissionMatrix";
import { useCopyToClipboard } from "@/src/hooks/useCopyToClipboard";
import { useTranslations } from "@/src/hooks/useTranslations";
import {
  createApiKey,
  deleteApiKey,
  listApiKeys,
  updateApiKey,
} from "@/src/lib/api-keys";
import {
  ADMIN_BIT,
  hasPermission,
  PERMISSION_ACTIONS,
  PERMISSION_RESOURCES,
} from "@/src/lib/permissions";

function grantedCount(mask) {
  return PERMISSION_RESOURCES.reduce(
    (count, resource) =>
      count +
      PERMISSION_ACTIONS.filter((action) =>
        hasPermission(mask, resource, action),
      ).length,
    0,
  );
}

function formatDate(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export function ApiKeys({ canCreate, canUpdate, canDelete }) {
  const { t } = useTranslations();
  const copy = useCopyToClipboard();
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);

  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [createdSecret, setCreatedSecret] = useState(null);

  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState("");
  const [editMask, setEditMask] = useState(0);
  const [editActive, setEditActive] = useState(true);

  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => {
    setKeys(listApiKeys());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openAdd() {
    setNewName("");
    setAddOpen(true);
  }

  function handleCreate() {
    const { secret } = createApiKey({
      name: newName.trim(),
      permissions: 0,
    });
    toast.success(t("admin.apiKeys.created"));
    setAddOpen(false);
    setCreatedSecret(secret);
    load();
  }

  function openEdit(key) {
    setEditing(key);
    setEditName(key.name || "");
    setEditMask(key.permissions || 0);
    setEditActive(key.is_active !== false);
  }

  function handleSave() {
    if (!editing) return;
    updateApiKey(editing.id, {
      name: editName.trim(),
      permissions: editMask,
      is_active: editActive,
    });
    toast.success(t("admin.apiKeys.saved"));
    setEditing(null);
    load();
  }

  function handleDelete() {
    if (!deleting) return;
    deleteApiKey(deleting.id);
    toast.success(t("admin.apiKeys.deleted"));
    setDeleting(null);
    load();
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle>{t("admin.apiKeys.title")}</CardTitle>
            <CardDescription>{t("admin.apiKeys.description")}</CardDescription>
          </div>
          {canCreate && (
            <Button size="sm" onClick={openAdd}>
              <Plus />
              {t("admin.apiKeys.add")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <TableSkeleton rows={4} columns={5} />
        ) : keys.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {t("admin.apiKeys.empty")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("admin.apiKeys.name")}</TableHead>
                  <TableHead>{t("admin.apiKeys.key")}</TableHead>
                  <TableHead>{t("admin.apiKeys.permissions")}</TableHead>
                  <TableHead>{t("admin.apiKeys.status")}</TableHead>
                  <TableHead>{t("admin.apiKeys.createdAt")}</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell>{key.name || "—"}</TableCell>
                    <TableCell className="font-mono text-xs">
                      <MiddleEllipsis value={`${key.prefix}…`} />
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          (key.permissions & ADMIN_BIT) !== 0
                            ? "default"
                            : "secondary"
                        }
                      >
                        {(key.permissions & ADMIN_BIT) !== 0
                          ? t("admin.fullAccess")
                          : `${grantedCount(key.permissions || 0)} ${t("admin.apiKeys.permissionsCount")}`}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={key.is_active ? "secondary" : "outline"}>
                        {key.is_active
                          ? t("admin.apiKeys.active")
                          : t("admin.apiKeys.inactive")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(key.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {canUpdate && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEdit(key)}
                            aria-label={t("admin.apiKeys.edit")}
                          >
                            <Pencil className="size-4" />
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeleting(key)}
                            aria-label={t("admin.apiKeys.delete")}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("admin.apiKeys.addTitle")}</DialogTitle>
            <DialogDescription>{t("admin.apiKeys.addHint")}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted-foreground">
              {t("admin.apiKeys.name")}
            </span>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t("admin.apiKeys.namePlaceholder")}
            />
          </div>
          <DialogFooter>
            <Button onClick={handleCreate}>{t("admin.apiKeys.add")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(createdSecret)}
        onOpenChange={(open) => !open && setCreatedSecret(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("admin.apiKeys.secretTitle")}</DialogTitle>
            <DialogDescription>
              {t("admin.apiKeys.secretHint")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs">
              {createdSecret}
            </code>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => copy(createdSecret)}
              aria-label={t("admin.apiKeys.copyKey")}
            >
              <Copy className="size-4" />
            </Button>
          </div>
          <DialogFooter>
            <Button onClick={() => setCreatedSecret(null)}>
              <Check />
              {t("admin.apiKeys.done")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("admin.apiKeys.editTitle")}</DialogTitle>
            <DialogDescription className="font-mono text-xs break-all">
              {editing?.prefix}…
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">
                {t("admin.apiKeys.name")}
              </span>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <PermissionMatrix
              value={editMask}
              onChange={setEditMask}
              disabled={!canUpdate}
            />
            <div className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={editActive}
                onCheckedChange={(checked) => setEditActive(checked === true)}
              />
              {t("admin.apiKeys.active")}
            </div>
          </div>
          {canUpdate && (
            <DialogFooter>
              <Button onClick={handleSave}>{t("admin.save")}</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("admin.apiKeys.deleteTitle")}
        description={`${t("admin.apiKeys.deleteHint")} ${deleting?.prefix || ""}…`}
        confirmLabel={t("admin.apiKeys.delete")}
        destructive
        onConfirm={handleDelete}
      />
    </Card>
  );
}

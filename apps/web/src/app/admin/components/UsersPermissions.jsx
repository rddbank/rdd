"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { useTranslations } from "@/src/hooks/useTranslations";
import {
  ADMIN_BIT,
  hasPermission,
  PERMISSION_ACTIONS,
  PERMISSION_RESOURCES,
} from "@/src/lib/permissions";

const API = process.env.NEXT_PUBLIC_API_URL || "";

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

export function UsersPermissions({ canCreate, canUpdate, canDelete }) {
  const { t } = useTranslations();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [addOpen, setAddOpen] = useState(false);
  const [newWallet, setNewWallet] = useState("");
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState("");
  const [editMask, setEditMask] = useState(0);
  const [editActive, setEditActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/admin/users`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || `HTTP ${res.status}`);
        return;
      }
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openAdd() {
    setNewWallet("");
    setNewName("");
    setAddOpen(true);
  }

  async function handleCreate() {
    if (!newWallet.trim()) return;
    setCreating(true);
    try {
      const res = await fetch(`${API}/api/admin/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallet_address: newWallet.trim(),
          display_name: newName.trim() || null,
          permissions: 0,
          is_active: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || `HTTP ${res.status}`);
        return;
      }
      toast.success(t("admin.users.created"));
      setAddOpen(false);
      load();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setCreating(false);
    }
  }

  function openEdit(user) {
    setEditing(user);
    setEditName(user.display_name || "");
    setEditMask(user.permissions || 0);
    setEditActive(user.is_active !== false);
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/admin/users/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: editName.trim() || null,
          permissions: editMask,
          is_active: editActive,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || `HTTP ${res.status}`);
        return;
      }
      toast.success(t("admin.users.saved"));
      setEditing(null);
      load();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const res = await fetch(`${API}/api/admin/users/${deleting.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || `HTTP ${res.status}`);
        return;
      }
      toast.success(t("admin.users.deleted"));
      setDeleting(null);
      load();
    } catch (e) {
      toast.error(String(e));
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle>{t("admin.users.title")}</CardTitle>
            <CardDescription>{t("admin.users.description")}</CardDescription>
          </div>
          {canCreate && (
            <Button size="sm" onClick={openAdd}>
              <Plus />
              {t("admin.users.add")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <TableSkeleton rows={4} columns={5} />
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : users.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {t("admin.users.empty")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("admin.users.wallet")}</TableHead>
                  <TableHead>{t("admin.users.name")}</TableHead>
                  <TableHead>{t("admin.users.permissions")}</TableHead>
                  <TableHead>{t("admin.users.status")}</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-mono text-xs">
                      <MiddleEllipsis value={user.wallet_address} />
                    </TableCell>
                    <TableCell>{user.display_name || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          (user.permissions & ADMIN_BIT) !== 0
                            ? "default"
                            : "secondary"
                        }
                      >
                        {(user.permissions & ADMIN_BIT) !== 0
                          ? t("admin.fullAccess")
                          : `${grantedCount(user.permissions || 0)} ${t("admin.users.permissionsCount")}`}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.is_active ? "secondary" : "outline"}>
                        {user.is_active
                          ? t("admin.users.active")
                          : t("admin.users.inactive")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {canUpdate && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEdit(user)}
                            aria-label={t("admin.users.edit")}
                          >
                            <Pencil className="size-4" />
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeleting(user)}
                            aria-label={t("admin.users.delete")}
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
            <DialogTitle>{t("admin.users.addTitle")}</DialogTitle>
            <DialogDescription>{t("admin.users.addHint")}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">
                {t("admin.users.wallet")}
              </span>
              <Input
                value={newWallet}
                onChange={(e) => setNewWallet(e.target.value)}
                placeholder="UQ… / EQ…"
                className="font-mono"
              />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">
                {t("admin.users.name")}
              </span>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleCreate}
              disabled={creating || !newWallet.trim()}
            >
              {creating ? t("admin.saving") : t("admin.users.add")}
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
            <DialogTitle>{t("admin.users.editTitle")}</DialogTitle>
            <DialogDescription className="font-mono text-xs break-all">
              {editing?.wallet_address}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">
                {t("admin.users.name")}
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
              {t("admin.users.active")}
            </div>
          </div>
          {canUpdate && (
            <DialogFooter>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? t("admin.saving") : t("admin.save")}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("admin.users.deleteTitle")}
        description={`${t("admin.users.deleteHint")} ${deleting?.wallet_address || ""}`}
        confirmLabel={t("admin.users.delete")}
        destructive
        onConfirm={handleDelete}
      />
    </Card>
  );
}

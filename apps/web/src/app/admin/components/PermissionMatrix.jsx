"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { useTranslations } from "@/src/hooks/useTranslations";
import {
  ADMIN_BIT,
  FULL_MASK,
  hasPermission,
  PERMISSION_ACTIONS,
  PERMISSION_RESOURCES,
  togglePermission,
} from "@/src/lib/permissions";

export function PermissionMatrix({ value = 0, onChange, disabled }) {
  const { t } = useTranslations();
  const isAdmin = (value & ADMIN_BIT) !== 0;

  function setAdmin(checked) {
    onChange?.(checked ? FULL_MASK : value & ~ADMIN_BIT);
  }

  function toggle(resource, action) {
    onChange?.(togglePermission(value, resource, action));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Checkbox
          checked={isAdmin}
          onCheckedChange={(checked) => setAdmin(checked === true)}
          disabled={disabled}
        />
        {t("admin.fullAccess")}
      </div>

      <div className="overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
              <th className="px-3 py-2 text-left font-medium">
                {t("admin.permission")}
              </th>
              {PERMISSION_ACTIONS.map((action) => (
                <th key={action} className="px-3 py-2 text-center font-medium">
                  {t(`admin.actions.${action}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSION_RESOURCES.map((resource) => (
              <tr key={resource} className="border-b last:border-0">
                <td className="px-3 py-2 font-medium">
                  {t(`admin.resources.${resource}`)}
                </td>
                {PERMISSION_ACTIONS.map((action) => (
                  <td key={action} className="px-3 py-2 text-center">
                    <Checkbox
                      checked={hasPermission(value, resource, action)}
                      onCheckedChange={() => toggle(resource, action)}
                      disabled={disabled || isAdmin}
                      aria-label={`${resource} ${action}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        {t("admin.permissionsHint")}
      </p>
    </div>
  );
}

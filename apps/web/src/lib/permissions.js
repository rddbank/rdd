// Bitmask permission model — mirrors BlockchainApp.Admin.Permissions.
// 6 resources x 4 actions = 24 bits; bit 24 is the admin flag.

export const PERMISSION_RESOURCES = [
  "projects",
  "services",
  "products",
  "transactions",
  "settings",
  "users",
];

export const PERMISSION_ACTIONS = ["read", "create", "update", "delete"];

export const ADMIN_BIT_POSITION = 24;
export const ADMIN_BIT = 2 ** ADMIN_BIT_POSITION;
export const FULL_MASK = 2 ** (ADMIN_BIT_POSITION + 1) - 1;

export function permissionBit(resource, action) {
  const r = PERMISSION_RESOURCES.indexOf(resource);
  const a = PERMISSION_ACTIONS.indexOf(action);
  if (r === -1 || a === -1) return 0;
  return 2 ** (r * PERMISSION_ACTIONS.length + a);
}

export function hasPermission(mask, resource, action) {
  if (!mask) return false;
  if (mask & ADMIN_BIT) return true;
  return (mask & permissionBit(resource, action)) !== 0;
}

export function togglePermission(mask, resource, action) {
  const bit = permissionBit(resource, action);
  if (!bit) return mask || 0;
  return mask & bit ? (mask || 0) & ~bit : (mask || 0) | bit;
}

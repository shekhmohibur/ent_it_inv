// File: src/lib/permissions.js
// Description: Centralized module permissions registry shared by the Roles UI and API.

export const PERMISSION_GROUPS = [
  {
    module: 'Assets',
    permissions: [
      { key: 'assets.view', label: 'View Assets' },
      { key: 'assets.create', label: 'Add Assets' },
      { key: 'assets.edit', label: 'Edit Assets' },
      { key: 'assets.delete', label: 'Delete Assets' },
    ],
  },
  {
    module: 'Allocations',
    permissions: [
      { key: 'allocations.view', label: 'View Allocations' },
      { key: 'allocations.assign', label: 'Assign & Return Assets' },
    ],
  },
  {
    module: 'Maintenance',
    permissions: [
      { key: 'maintenance.view', label: 'View Repair Logs' },
      { key: 'maintenance.manage', label: 'Manage Maintenance' },
    ],
  },
  {
    module: 'Reports',
    permissions: [
      { key: 'reports.view', label: 'View & Export Reports' },
    ],
  },
  {
    module: 'Administration',
    permissions: [
      { key: 'users.manage', label: 'Manage Users & Approvals' },
      { key: 'roles.manage', label: 'Manage Roles & Permissions' },
      { key: 'settings.manage', label: 'Manage Site Settings' },
    ],
  },
];

export const ALL_PERMISSION_KEYS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((p) => p.key)
);

// Function: sanitizePermissions
// Filters out unknown permission keys and removes duplicates.
export function sanitizePermissions(input) {
  if (!Array.isArray(input)) return [];
  const validSet = new Set(ALL_PERMISSION_KEYS);
  return [...new Set(input.filter((key) => validSet.has(key)))];
}
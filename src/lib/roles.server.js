// File: src/lib/roles.server.js
// Description: Server-only loader that ensures default ADMIN/USER roles exist and returns all roles with user counts.

import prisma from '@/lib/prisma';
import { ALL_PERMISSION_KEYS } from '@/lib/permissions';

const SYSTEM_ROLES = [
  {
    name: 'ADMIN',
    description: 'Full administrative access across all inventory modules and system settings.',
    permissions: ALL_PERMISSION_KEYS,
    isSystem: true,
  },
  {
    name: 'USER',
    description: 'Standard employee access for viewing assigned assets and basic inventory.',
    permissions: ['assets.view', 'allocations.view'],
    isSystem: true,
  },
];

// Function: getRolesWithCounts
// Ensures default system roles exist, then returns all roles along with how many users hold each role.
export async function getRolesWithCounts() {
  for (const sysRole of SYSTEM_ROLES) {
    await prisma.role.upsert({
      where: { name: sysRole.name },
      update: {},
      create: sysRole,
    });
  }

  const [roles, userGroups] = await Promise.all([
    prisma.role.findMany({
      orderBy: [{ isSystem: 'desc' }, { createdAt: 'asc' }],
    }),
    prisma.user.groupBy({
      by: ['role'],
      _count: { role: true },
    }),
  ]);

  const countMap = new Map(userGroups.map((g) => [g.role, g._count.role]));

  return roles.map((role) => ({
    ...role,
    userCount: countMap.get(role.name) || 0,
    createdAt: role.createdAt.toISOString(),
    updatedAt: role.updatedAt.toISOString(),
  }));
}
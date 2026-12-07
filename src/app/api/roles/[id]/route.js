// File: src/app/api/roles/[id]/route.js
// Description: Admin-only endpoints to update or delete a role.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { ALL_PERMISSION_KEYS, sanitizePermissions } from '@/lib/permissions';

// Function: requireAdmin
async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized.' }, { status: 401 }) };
  }
  if (session.role !== 'ADMIN') {
    return { error: NextResponse.json({ error: 'Forbidden.' }, { status: 403 }) };
  }
  return { session };
}

// Handler: PATCH - Update role description/permissions (and name for custom roles)
export async function PATCH(request, { params }) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const existing = await prisma.role.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Role not found.' }, { status: 404 });
    }

    const body = await request.json();
    const description = String(body.description ?? existing.description).trim();
    const permissions =
      existing.name === 'ADMIN'
        ? ALL_PERMISSION_KEYS
        : sanitizePermissions(body.permissions);

    const updateData = { description, permissions };

    if (!existing.isSystem && body.name !== undefined) {
      const normalizedName = String(body.name)
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '_');
      if (!normalizedName || !/^[A-Z0-9_]{2,32}$/.test(normalizedName)) {
        return NextResponse.json(
          { error: 'Role name must be 2–32 characters (letters, numbers, or spaces).' },
          { status: 400 }
        );
      }
      updateData.name = normalizedName;
    }

    const updated = await prisma.role.update({
      where: { id },
      data: updateData,
    });

    const userCount = await prisma.user.count({ where: { role: updated.name } });

    return NextResponse.json(
      {
        message: 'Role updated successfully.',
        role: {
          ...updated,
          userCount,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      },
      { status: 200 }
    );
  } catch (err) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A role with this name already exists.' },
        { status: 409 }
      );
    }
    console.error('[Roles PATCH Error]:', err);
    return NextResponse.json({ error: 'Failed to update role.' }, { status: 500 });
  }
}

// Handler: DELETE - Delete a custom role (blocked for system roles or roles with assigned users)
export async function DELETE(_request, { params }) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const existing = await prisma.role.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Role not found.' }, { status: 404 });
    }

    if (existing.isSystem) {
      return NextResponse.json(
        { error: 'System roles cannot be deleted.' },
        { status: 400 }
      );
    }

    const assignedCount = await prisma.user.count({
      where: { role: existing.name },
    });

    if (assignedCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete role while ${assignedCount} user(s) are assigned to it.` },
        { status: 400 }
      );
    }

    await prisma.role.delete({ where: { id } });

    return NextResponse.json(
      { message: 'Role deleted successfully.' },
      { status: 200 }
    );
  } catch (err) {
    console.error('[Roles DELETE Error]:', err);
    return NextResponse.json({ error: 'Failed to delete role.' }, { status: 500 });
  }
}
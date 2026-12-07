// File: src/app/api/roles/route.js
// Description: Admin-only endpoints to list all roles and create a new custom role.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { sanitizePermissions } from '@/lib/permissions';
import { getRolesWithCounts } from '@/lib/roles.server';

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

// Handler: GET - Fetch all roles with user counts
export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const roles = await getRolesWithCounts();
    return NextResponse.json({ roles }, { status: 200 });
  } catch (err) {
    console.error('[Roles GET Error]:', err);
    return NextResponse.json({ error: 'Failed to load roles.' }, { status: 500 });
  }
}

// Handler: POST - Create a new custom role
export async function POST(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const rawName = String(body.name || '').trim();
    const normalizedName = rawName.toUpperCase().replace(/\s+/g, '_');
    const description = String(body.description || '').trim();
    const permissions = sanitizePermissions(body.permissions);

    if (!normalizedName || !/^[A-Z0-9_]{2,32}$/.test(normalizedName)) {
      return NextResponse.json(
        { error: 'Role name must be 2–32 characters (letters, numbers, or spaces).' },
        { status: 400 }
      );
    }

    const created = await prisma.role.create({
      data: {
        name: normalizedName,
        description,
        permissions,
        isSystem: false,
      },
    });

    return NextResponse.json(
      {
        message: 'Role created successfully.',
        role: {
          ...created,
          userCount: 0,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A role with this name already exists.' },
        { status: 409 }
      );
    }
    console.error('[Roles POST Error]:', err);
    return NextResponse.json({ error: 'Failed to create role.' }, { status: 500 });
  }
}
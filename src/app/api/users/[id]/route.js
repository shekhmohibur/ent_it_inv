// File: src/app/api/users/[id]/route.js
// Description: Admin-only endpoints to update a user's profile, role, or status, or delete a user account.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

const ALLOWED_ROLES = new Set(['USER', 'ADMIN']);
const ALLOWED_STATUSES = new Set(['PENDING', 'ACTIVE', 'REJECTED']);

// Function: requireAdminSession
async function requireAdminSession() {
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

// Handler: PATCH - Update user details, role, or approval status
export async function PATCH(request, { params }) {
  try {
    const { session, error } = await requireAdminSession();
    if (error) return error;

    const { id } = await params;
    const body = await request.json();

    const updateData = {};

    // Profile fields
    if (body.fullName !== undefined) {
      const fullName = String(body.fullName).trim();
      if (!fullName) {
        return NextResponse.json({ error: 'Full name is required.' }, { status: 400 });
      }
      updateData.fullName = fullName;
    }

    if (body.email !== undefined) {
      const email = String(body.email).trim().toLowerCase();
      if (!email || !email.includes('@')) {
        return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 });
      }
      updateData.email = email;
    }

    if (body.phone !== undefined) {
      const phone = String(body.phone).trim();
      if (!phone) {
        return NextResponse.json({ error: 'Phone number is required.' }, { status: 400 });
      }
      updateData.phone = phone;
    }

    if (body.idNo !== undefined) {
      const idNo = String(body.idNo).trim();
      if (!idNo) {
        return NextResponse.json({ error: 'ID No is required.' }, { status: 400 });
      }
      updateData.idNo = idNo;
    }

    // Role field
    if (body.role !== undefined) {
      const role = String(body.role).toUpperCase();
      if (!ALLOWED_ROLES.has(role)) {
        return NextResponse.json({ error: 'Invalid role.' }, { status: 400 });
      }
      if (id === session.userId && role !== 'ADMIN') {
        return NextResponse.json(
          { error: 'You cannot remove your own admin role.' },
          { status: 400 }
        );
      }
      updateData.role = role;
    }

    // Status field
    if (body.status !== undefined) {
      const status = String(body.status).toUpperCase();
      if (!ALLOWED_STATUSES.has(status)) {
        return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
      }
      if (id === session.userId && status !== 'ACTIVE') {
        return NextResponse.json(
          { error: 'You cannot deactivate your own account.' },
          { status: 400 }
        );
      }
      updateData.status = status;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No valid fields provided to update.' },
        { status: 400 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        idNo: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      { message: 'User updated successfully.', user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { error: 'Email, phone number, or ID No is already in use by another user.' },
        { status: 409 }
      );
    }

    console.error('[Users PATCH Error]:', error);
    return NextResponse.json(
      { error: 'Failed to update user.' },
      { status: 500 }
    );
  }
}

// Handler: DELETE - Remove a user account
export async function DELETE(_request, { params }) {
  try {
    const { session, error } = await requireAdminSession();
    if (error) return error;

    const { id } = await params;

    if (id === session.userId) {
      return NextResponse.json(
        { error: 'You cannot delete your own account.' },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id } });

    return NextResponse.json(
      { message: 'User deleted successfully.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Users DELETE Error]:', error);
    return NextResponse.json(
      { error: 'Failed to delete user.' },
      { status: 500 }
    );
  }
}
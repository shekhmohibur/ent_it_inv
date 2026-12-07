// File: src/app/api/requisitions/[id]/route.js
// Description: Endpoints for admin approval/rejection/fulfillment and deleting pending requisitions.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

const ALLOWED_STATUSES = new Set(['PENDING', 'APPROVED', 'REJECTED', 'FULFILLED']);

// Handler: PATCH - Approve, reject, or mark requisition as fulfilled (Admin only)
export async function PATCH(request, { params }) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    if (session.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only administrators can review requisitions.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const status = String(body.status || '').toUpperCase();
    const remarks = String(body.remarks || '').trim();

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    }

    const updated = await prisma.requisition.update({
      where: { id },
      data: {
        status,
        remarks,
        reviewedById: session.userId,
        reviewedAt: new Date(),
      },
      include: {
        requester: { select: { id: true, fullName: true, email: true, idNo: true } },
        reviewedBy: { select: { id: true, fullName: true } },
      },
    });

    return NextResponse.json(
      {
        message: `Requisition marked as ${status}.`,
        requisition: {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
          reviewedAt: updated.reviewedAt ? updated.reviewedAt.toISOString() : null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Requisitions PATCH Error]:', error);
    return NextResponse.json(
      { error: 'Failed to update requisition.' },
      { status: 500 }
    );
  }
}

// Handler: DELETE - Delete a requisition (Admin any; requester only while PENDING)
export async function DELETE(_request, { params }) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.requisition.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Requisition not found.' }, { status: 404 });
    }

    const isOwner = existing.requesterId === session.userId;
    const isAdmin = session.role === 'ADMIN';

    if (!isAdmin && (!isOwner || existing.status !== 'PENDING')) {
      return NextResponse.json(
        { error: 'You can only cancel your own pending requisitions.' },
        { status: 403 }
      );
    }

    await prisma.requisition.delete({ where: { id } });

    return NextResponse.json(
      { message: 'Requisition deleted successfully.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Requisitions DELETE Error]:', error);
    return NextResponse.json(
      { error: 'Failed to delete requisition.' },
      { status: 500 }
    );
  }
}
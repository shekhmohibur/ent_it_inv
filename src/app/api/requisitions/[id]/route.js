// File: src/app/api/requisitions/[id]/route.js
// Description: Endpoints for updating multi-item pending requisitions, admin review/approval, and deletion.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { sanitizeRequisitionItems } from '@/lib/requisitionItems';

const ALLOWED_STATUSES = new Set(['PENDING', 'APPROVED', 'REJECTED', 'FULFILLED']);
const ALLOWED_PRIORITIES = new Set(['LOW', 'MEDIUM', 'HIGH', 'URGENT']);

// Handler: PATCH - Edit requisition items/details or apply Admin approval decision
export async function PATCH(request, { params }) {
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

    const body = await request.json();
    const isAdmin = session.role === 'ADMIN';
    const isOwner = existing.requesterId === session.userId;

    // Mode A: Admin Approval / Rejection / Fulfillment Decision
    if (body.status !== undefined) {
      if (!isAdmin) {
        return NextResponse.json(
          { error: 'Only administrators can review requisitions.' },
          { status: 403 }
        );
      }

      const status = String(body.status).toUpperCase();
      if (!ALLOWED_STATUSES.has(status)) {
        return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
      }

      const remarks = String(body.remarks ?? existing.remarks).trim();

      const updated = await prisma.requisition.update({
        where: { id },
        data: {
          status,
          remarks,
          reviewedById: session.userId,
          reviewedAt: new Date(),
        },
        include: { items: { orderBy: { createdAt: 'asc' } } },
      });

      return NextResponse.json(
        { message: `Requisition marked as ${status}.`, requisition: updated },
        { status: 200 }
      );
    }

    // Mode B: Edit Requisition Line Items & Metadata
    if (!isAdmin && (!isOwner || existing.status !== 'PENDING')) {
      return NextResponse.json(
        { error: 'Only pending requisitions can be edited.' },
        { status: 403 }
      );
    }

    const items = sanitizeRequisitionItems(body.items);
    if (items.length === 0) {
      return NextResponse.json(
        { error: 'At least one valid item is required.' },
        { status: 400 }
      );
    }

    const rawPriority = String(body.priority ?? existing.priority).toUpperCase();
    const priority = ALLOWED_PRIORITIES.has(rawPriority)
      ? rawPriority
      : existing.priority;
    const department = String(body.department ?? existing.department).trim();
    const justification = String(body.justification ?? existing.justification).trim();

    const updated = await prisma.$transaction(async (tx) => {
      await tx.requisitionItem.deleteMany({ where: { requisitionId: id } });

      return tx.requisition.update({
        where: { id },
        data: {
          priority,
          department,
          justification,
          items: {
            create: items,
          },
        },
        include: { items: { orderBy: { createdAt: 'asc' } } },
      });
    });

    return NextResponse.json(
      { message: 'Requisition updated successfully.', requisition: updated },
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

// Handler: DELETE - Delete a requisition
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
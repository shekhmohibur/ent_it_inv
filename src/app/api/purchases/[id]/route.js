// File: src/app/api/purchases/[id]/route.js
// Description: Admin endpoints to update PO status/details or delete a PO and re-sync linked requisition quantities.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { syncRequisitionFulfillment } from '@/lib/purchases.server';
import { syncPurchaseOrderToStock } from '@/lib/stock.server';

const ALLOWED_PO_STATUSES = new Set(['ORDERED', 'RECEIVED', 'CANCELLED']);

// Handler: PATCH - Update Purchase Order status, invoice, or notes
export async function PATCH(request, { params }) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    if (session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const { id } = await params;
    const existing = await prisma.purchaseOrder.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Purchase order not found.' }, { status: 404 });
    }

    const body = await request.json();
    const updateData = {};

    if (body.status !== undefined) {
      const status = String(body.status).toUpperCase();
      if (!ALLOWED_PO_STATUSES.has(status)) {
        return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
      }
      updateData.status = status;
      updateData.receivedAt = status === 'RECEIVED' ? new Date() : null;
    }

    if (body.invoiceNo !== undefined) {
      updateData.invoiceNo = String(body.invoiceNo).trim();
    }

    if (body.notes !== undefined) {
      updateData.notes = String(body.notes).trim();
    }

    const updated = await prisma.purchaseOrder.update({
      where: { id },
      data: updateData,
    });

    await syncPurchaseOrderToStock(id);

    if (existing.requisitionId) {
      await syncRequisitionFulfillment(existing.requisitionId);
    }

    return NextResponse.json(
      { message: 'Purchase order updated.', order: updated },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Purchases PATCH Error]:', error);
    return NextResponse.json(
      { error: 'Failed to update purchase order.' },
      { status: 500 }
    );
  }
}

// Handler: DELETE - Remove a Purchase Order and restore remaining requisition quantities
export async function DELETE(_request, { params }) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    if (session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const { id } = await params;
    const existing = await prisma.purchaseOrder.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Purchase order not found.' }, { status: 404 });
    }

    await syncPurchaseOrderToStock(id, true);

    await prisma.purchaseOrder.delete({ where: { id } });

    if (existing.requisitionId) {
      await syncRequisitionFulfillment(existing.requisitionId);
    }

    return NextResponse.json(
      { message: 'Purchase order deleted.' },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Purchases DELETE Error]:', error);
    return NextResponse.json(
      { error: 'Failed to delete purchase order.' },
      { status: 500 }
    );
  }
}
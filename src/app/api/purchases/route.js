// File: src/app/api/purchases/route.js
// Description: Admin endpoints to list Purchase Orders and create partial or full POs from a requisition (or standalone).

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { syncRequisitionFulfillment } from '@/lib/purchases.server';
import { syncPurchaseOrderToStock } from '@/lib/stock.server';

const ALLOWED_PO_STATUSES = new Set(['ORDERED', 'RECEIVED', 'CANCELLED']);

// Function: generatePoNo
function generatePoNo() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `PO-${year}-${suffix}`;
}

// Handler: GET - List all Purchase Orders
export async function GET() {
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

    const orders = await prisma.purchaseOrder.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        items: { orderBy: { createdAt: 'asc' } },
        requisition: { select: { id: true, reqNo: true, department: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
    });

    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error('[Purchases GET Error]:', error);
    return NextResponse.json(
      { error: 'Failed to load purchase orders.' },
      { status: 500 }
    );
  }
}

// Handler: POST - Create a Purchase Order (supports partial quantities & subset of requisition items)
export async function POST(request) {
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

    const body = await request.json();
    const vendorName = String(body.vendorName || '').trim();
    const vendorPhone = String(body.vendorPhone || '').trim();
    const invoiceNo = String(body.invoiceNo || '').trim();
    const notes = String(body.notes || '').trim();
    const requisitionId = body.requisitionId ? String(body.requisitionId).trim() : null;
    const rawStatus = String(body.status || 'ORDERED').toUpperCase();
    const status = ALLOWED_PO_STATUSES.has(rawStatus) ? rawStatus : 'ORDERED';

    if (!vendorName) {
      return NextResponse.json(
        { error: 'Vendor / Supplier name is required.' },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const cleanItems = rawItems
      .map((item) => ({
        requisitionItemId: item?.requisitionItemId
          ? String(item.requisitionItemId).trim()
          : null,
        title: String(item?.title || '').trim(),
        category: String(item?.category || 'Laptop').trim() || 'Laptop',
        quantity: Math.max(0, parseInt(item?.quantity, 10) || 0),
        unitPrice: Math.max(0, parseFloat(item?.unitPrice) || 0),
        specs: String(item?.specs || '').trim(),
      }))
      .filter((item) => item.title.length > 0 && item.quantity > 0);

    if (cleanItems.length === 0) {
      return NextResponse.json(
        { error: 'Include at least one item with a purchase quantity greater than 0.' },
        { status: 400 }
      );
    }

    // Validate against remaining requisition quantities so items aren't over-purchased
    if (requisitionId) {
      const reqRecord = await prisma.requisition.findUnique({
        where: { id: requisitionId },
        include: { items: true },
      });

      if (!reqRecord) {
        return NextResponse.json(
          { error: 'Linked requisition not found.' },
          { status: 404 }
        );
      }

      if (
        !['APPROVED', 'PARTIALLY_FULFILLED'].includes(reqRecord.status)
      ) {
        return NextResponse.json(
          { error: 'Only approved or partially fulfilled requisitions can be purchased.' },
          { status: 400 }
        );
      }

      const itemMap = new Map(reqRecord.items.map((i) => [i.id, i]));
      for (const item of cleanItems) {
        if (item.requisitionItemId && itemMap.has(item.requisitionItemId)) {
          const source = itemMap.get(item.requisitionItemId);
          const remaining = Math.max(0, source.quantity - source.purchasedQty);
          if (item.quantity > remaining) {
            return NextResponse.json(
              {
                error: `Cannot buy ${item.quantity} of "${source.title}". Only ${remaining} remaining.`,
              },
              { status: 400 }
            );
          }
        }
      }
    }

    const created = await prisma.purchaseOrder.create({
      data: {
        poNo: generatePoNo(),
        vendorName,
        vendorPhone,
        invoiceNo,
        status,
        notes,
        requisitionId,
        createdById: session.userId,
        receivedAt: status === 'RECEIVED' ? new Date() : null,
        items: {
          create: cleanItems,
        },
      },
      include: {
        items: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (requisitionId) {
      await syncRequisitionFulfillment(requisitionId);
    }
    if (status === 'RECEIVED') {
      await syncPurchaseOrderToStock(created.id);
    }

    return NextResponse.json(
      { message: 'Purchase order created successfully.', order: created },
      { status: 201 }
    );
  } catch (error) {
    console.error('[Purchases POST Error]:', error);
    return NextResponse.json(
      { error: 'Failed to create purchase order.' },
      { status: 500 }
    );
  }
}
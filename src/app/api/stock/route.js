// File: src/app/api/stock/route.js
// Description: Endpoints to list categorized stock and add/adjust opening stock entries.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { ensureDefaultCategories } from '@/lib/stock.server';

// Handler: GET - List all stock items with category info
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    await ensureDefaultCategories();

    const items = await prisma.stockItem.findMany({
      orderBy: [{ category: { name: 'asc' } }, { name: 'asc' }],
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error('[Stock GET Error]:', error);
    return NextResponse.json({ error: 'Failed to load stock.' }, { status: 500 });
  }
}

// Handler: POST - Add opening stock or adjust quantity for a categorized item (Admin only)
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
    const name = String(body.name || '').trim();
    const categoryId = String(body.categoryId || '').trim();
    const specs = String(body.specs || '').trim();
    const quantity = Math.max(0, parseInt(body.quantity, 10) || 0);
    const minStockLevel = Math.max(0, parseInt(body.minStockLevel, 10) || 1);
    const unitPrice = Math.max(0, parseFloat(body.unitPrice) || 0);

    if (!name || !categoryId) {
      return NextResponse.json(
        { error: 'Item name and category are required.' },
        { status: 400 }
      );
    }

    const upserted = await prisma.stockItem.upsert({
      where: {
        name_categoryId_specs: { name, categoryId, specs },
      },
      update: {
        totalQty: { increment: quantity },
        minStockLevel,
        ...(unitPrice > 0 ? { lastUnitPrice: unitPrice } : {}),
      },
      create: {
        name,
        categoryId,
        specs,
        totalQty: quantity,
        minStockLevel,
        lastUnitPrice: unitPrice,
      },
      include: {
        category: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(
      {
        message: 'Stock updated successfully.',
        item: {
          ...upserted,
          createdAt: upserted.createdAt.toISOString(),
          updatedAt: upserted.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[Stock POST Error]:', error);
    return NextResponse.json({ error: 'Failed to save stock item.' }, { status: 500 });
  }
}
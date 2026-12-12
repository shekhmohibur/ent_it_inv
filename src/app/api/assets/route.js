// File: src/app/api/assets/route.js
// Description: Endpoints to list serialized assets and register single or batch serialized assets.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { generateAssetTag, syncStockItemAllocationCount } from '@/lib/assets.server';

const ALLOWED_STATUSES = new Set(['AVAILABLE', 'ASSIGNED', 'IN_REPAIR', 'RETIRED']);
const ALLOWED_CONDITIONS = new Set(['NEW', 'GOOD', 'FAIR', 'DAMAGED']);

// Handler: GET - List all serialized assets
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const assets = await prisma.asset.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true } },
        stockItem: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ assets }, { status: 200 });
  } catch (error) {
    console.error('[Assets GET Error]:', error);
    return NextResponse.json({ error: 'Failed to load assets.' }, { status: 500 });
  }
}

// Handler: POST - Register a new serialized asset (Admin only)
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
    const stockItemId = body.stockItemId ? String(body.stockItemId).trim() : null;
    const assetTag = String(body.assetTag || '').trim() || generateAssetTag();
    const serialNumber = String(body.serialNumber || '').trim();
    const specs = String(body.specs || '').trim();
    const location = String(body.location || '').trim();
    const notes = String(body.notes || '').trim();
    const purchaseCost = Math.max(0, parseFloat(body.purchaseCost) || 0);

    const rawStatus = String(body.status || 'AVAILABLE').toUpperCase();
    const status = ALLOWED_STATUSES.has(rawStatus) ? rawStatus : 'AVAILABLE';

    const rawCondition = String(body.condition || 'NEW').toUpperCase();
    const condition = ALLOWED_CONDITIONS.has(rawCondition) ? rawCondition : 'NEW';

    const purchaseDate = body.purchaseDate ? new Date(body.purchaseDate) : new Date();
    const warrantyExpiry = body.warrantyExpiry ? new Date(body.warrantyExpiry) : null;

    if (!name || !categoryId) {
      return NextResponse.json(
        { error: 'Asset name and category are required.' },
        { status: 400 }
      );
    }

    const created = await prisma.asset.create({
      data: {
        assetTag,
        serialNumber,
        name,
        categoryId,
        stockItemId,
        specs,
        purchaseCost,
        purchaseDate,
        warrantyExpiry,
        status,
        condition,
        location,
        notes,
      },
      include: {
        category: { select: { id: true, name: true } },
        stockItem: { select: { id: true, name: true } },
      },
    });

    if (stockItemId) {
      await syncStockItemAllocationCount(stockItemId);
    }

    return NextResponse.json(
      { message: 'Asset registered successfully.', asset: created },
      { status: 201 }
    );
  } catch (err) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'An asset with this Asset Tag already exists.' },
        { status: 409 }
      );
    }
    console.error('[Assets POST Error]:', err);
    return NextResponse.json({ error: 'Failed to register asset.' }, { status: 500 });
  }
}
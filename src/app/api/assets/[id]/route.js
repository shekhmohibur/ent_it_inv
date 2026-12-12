// File: src/app/api/assets/[id]/route.js
// Description: Endpoints to update asset status/condition/details or delete a serialized asset.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { syncStockItemAllocationCount } from '@/lib/assets.server';

const ALLOWED_STATUSES = new Set(['AVAILABLE', 'ASSIGNED', 'IN_REPAIR', 'RETIRED']);
const ALLOWED_CONDITIONS = new Set(['NEW', 'GOOD', 'FAIR', 'DAMAGED']);

// Handler: PATCH - Update asset details or status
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
    const existing = await prisma.asset.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
    }

    const body = await request.json();
    const updateData = {};

    if (body.name !== undefined) {
      const name = String(body.name || '').trim();
      if (!name) return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
      updateData.name = name;
    }

    if (body.serialNumber !== undefined) {
      updateData.serialNumber = String(body.serialNumber).trim();
    }

    if (body.categoryId !== undefined) {
      updateData.categoryId = String(body.categoryId).trim();
    }

    if (body.specs !== undefined) {
      updateData.specs = String(body.specs).trim();
    }

    if (body.location !== undefined) {
      updateData.location = String(body.location).trim();
    }

    if (body.notes !== undefined) {
      updateData.notes = String(body.notes).trim();
    }

    if (body.status !== undefined) {
      const status = String(body.status).toUpperCase();
      if (!ALLOWED_STATUSES.has(status)) {
        return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
      }
      updateData.status = status;
    }

    if (body.condition !== undefined) {
      const condition = String(body.condition).toUpperCase();
      if (!ALLOWED_CONDITIONS.has(condition)) {
        return NextResponse.json({ error: 'Invalid condition.' }, { status: 400 });
      }
      updateData.condition = condition;
    }

    const updated = await prisma.asset.update({
      where: { id },
      data: updateData,
    });

    if (existing.stockItemId) {
      await syncStockItemAllocationCount(existing.stockItemId);
    }

    return NextResponse.json(
      { message: 'Asset updated successfully.', asset: updated },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Assets PATCH Error]:', error);
    return NextResponse.json({ error: 'Failed to update asset.' }, { status: 500 });
  }
}

// Handler: DELETE - Remove a serialized asset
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
    const existing = await prisma.asset.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
    }

    await prisma.asset.delete({ where: { id } });

    if (existing.stockItemId) {
      await syncStockItemAllocationCount(existing.stockItemId);
    }

    return NextResponse.json({ message: 'Asset deleted.' }, { status: 200 });
  } catch (error) {
    console.error('[Assets DELETE Error]:', error);
    return NextResponse.json({ error: 'Failed to delete asset.' }, { status: 500 });
  }
}
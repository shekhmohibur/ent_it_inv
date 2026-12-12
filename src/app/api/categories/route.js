// File: src/app/api/categories/route.js
// Description: Endpoints to list categories with stock totals and create new categories.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { ensureDefaultCategories } from '@/lib/stock.server';

// Handler: GET - List all categories with item/unit counts
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    await ensureDefaultCategories();

    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        stockItems: {
          select: { totalQty: true, allocatedQty: true },
        },
      },
    });

    const formatted = categories.map((cat) => {
      const totalUnits = cat.stockItems.reduce((s, i) => s + i.totalQty, 0);
      const allocatedUnits = cat.stockItems.reduce((s, i) => s + i.allocatedQty, 0);
      return {
        id: cat.id,
        name: cat.name,
        description: cat.description,
        skuCount: cat.stockItems.length,
        totalUnits,
        availableUnits: Math.max(0, totalUnits - allocatedUnits),
      };
    });

    return NextResponse.json({ categories: formatted }, { status: 200 });
  } catch (error) {
    console.error('[Categories GET Error]:', error);
    return NextResponse.json({ error: 'Failed to load categories.' }, { status: 500 });
  }
}

// Handler: POST - Create a new category (Admin only)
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
    const description = String(body.description || '').trim();

    if (!name) {
      return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });
    }

    const created = await prisma.category.create({
      data: { name, description },
    });

    return NextResponse.json(
      {
        message: 'Category created successfully.',
        category: {
          ...created,
          skuCount: 0,
          totalUnits: 0,
          availableUnits: 0,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A category with this name already exists.' },
        { status: 409 }
      );
    }
    console.error('[Categories POST Error]:', err);
    return NextResponse.json({ error: 'Failed to create category.' }, { status: 500 });
  }
}
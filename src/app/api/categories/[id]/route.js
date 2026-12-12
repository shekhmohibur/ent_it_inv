// File: src/app/api/categories/[id]/route.js
// Description: Admin endpoint to delete an empty category.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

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
    const stockCount = await prisma.stockItem.count({ where: { categoryId: id } });

    if (stockCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete a category that still has stock items.' },
        { status: 400 }
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ message: 'Category deleted.' }, { status: 200 });
  } catch (error) {
    console.error('[Categories DELETE Error]:', error);
    return NextResponse.json({ error: 'Failed to delete category.' }, { status: 500 });
  }
}
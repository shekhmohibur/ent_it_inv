// File: src/app/api/requisitions/route.js
// Description: Authenticated endpoints to list requisitions (all for ADMIN, own for USER) and submit new requests.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

const ALLOWED_PRIORITIES = new Set(['LOW', 'MEDIUM', 'HIGH', 'URGENT']);

// Function: generateReqNo
// Generates a readable unique requisition number (e.g. REQ-2026-4821).
function generateReqNo() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `REQ-${year}-${suffix}`;
}

// Handler: GET - Fetch requisitions scoped by user role
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const where = session.role === 'ADMIN' ? {} : { requesterId: session.userId };

    const requisitions = await prisma.requisition.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        requester: { select: { id: true, fullName: true, email: true, idNo: true } },
        reviewedBy: { select: { id: true, fullName: true } },
      },
    });

    return NextResponse.json({ requisitions }, { status: 200 });
  } catch (error) {
    console.error('[Requisitions GET Error]:', error);
    return NextResponse.json(
      { error: 'Failed to load requisitions.' },
      { status: 500 }
    );
  }
}

// Handler: POST - Create a new requisition request
export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const body = await request.json();
    const title = String(body.title || '').trim();
    const category = String(body.category || 'Laptop').trim();
    const quantity = Math.max(1, parseInt(body.quantity, 10) || 1);
    const rawPriority = String(body.priority || 'MEDIUM').toUpperCase();
    const priority = ALLOWED_PRIORITIES.has(rawPriority) ? rawPriority : 'MEDIUM';
    const department = String(body.department || '').trim();
    const justification = String(body.justification || '').trim();

    if (!title) {
      return NextResponse.json(
        { error: 'Item title is required.' },
        { status: 400 }
      );
    }

    const created = await prisma.requisition.create({
      data: {
        reqNo: generateReqNo(),
        title,
        category,
        quantity,
        priority,
        department,
        justification,
        status: 'PENDING',
        requesterId: session.userId,
      },
      include: {
        requester: { select: { id: true, fullName: true, email: true, idNo: true } },
        reviewedBy: { select: { id: true, fullName: true } },
      },
    });

    return NextResponse.json(
      {
        message: 'Requisition submitted for approval.',
        requisition: {
          ...created,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
          reviewedAt: created.reviewedAt ? created.reviewedAt.toISOString() : null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[Requisitions POST Error]:', error);
    return NextResponse.json(
      { error: 'Failed to submit requisition.' },
      { status: 500 }
    );
  }
}
// File: src/app/api/requisitions/route.js
// Description: Authenticated endpoints to list multi-item requisitions and submit new requests.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { sanitizeRequisitionItems } from '@/lib/requisitionItems';

const ALLOWED_PRIORITIES = new Set(['LOW', 'MEDIUM', 'HIGH', 'URGENT']);

// Function: generateReqNo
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
        items: { orderBy: { createdAt: 'asc' } },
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

// Handler: POST - Create a new multi-item requisition
export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    const body = await request.json();
    const items = sanitizeRequisitionItems(body.items);

    if (items.length === 0) {
      return NextResponse.json(
        { error: 'Add at least one item with a valid title.' },
        { status: 400 }
      );
    }

    const rawPriority = String(body.priority || 'MEDIUM').toUpperCase();
    const priority = ALLOWED_PRIORITIES.has(rawPriority) ? rawPriority : 'MEDIUM';
    const department = String(body.department || '').trim();
    const justification = String(body.justification || '').trim();

    const created = await prisma.requisition.create({
      data: {
        reqNo: generateReqNo(),
        priority,
        department,
        justification,
        status: 'PENDING',
        requesterId: session.userId,
        items: {
          create: items,
        },
      },
      include: {
        items: { orderBy: { createdAt: 'asc' } },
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
          items: created.items.map((item) => ({
            ...item,
            createdAt: item.createdAt.toISOString(),
          })),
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
// File: src/app/api/employees/route.js
// Description: Endpoints to list employees (with one-way User sync) and create standalone employees (without creating Users).

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { syncAllUsersToEmployees } from '@/lib/employees.server';

const ALLOWED_STATUSES = new Set(['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'RESIGNED']);

// Handler: GET - List all employees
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

    await syncAllUsersToEmployees();

    const employees = await prisma.employee.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, role: true, status: true } },
      },
    });

    return NextResponse.json({ employees }, { status: 200 });
  } catch (error) {
    console.error('[Employees GET Error]:', error);
    return NextResponse.json({ error: 'Failed to load employees.' }, { status: 500 });
  }
}

// Handler: POST - Create a standalone Employee (does NOT create a User account)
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
    const employeeCode = String(body.employeeCode || '').trim();
    const employeeName = String(body.employeeName || '').trim();
    const company = String(body.company || '').trim();
    const department = String(body.department || '').trim();
    const section = String(body.section || '').trim();
    const designation = String(body.designation || '').trim();
    const contactNumber = String(body.contactNumber || '').trim();
    const personalEmail = String(body.personalEmail || '').trim().toLowerCase();
    const officeEmail = String(body.officeEmail || '').trim().toLowerCase();
    const rawStatus = String(body.status || 'ACTIVE').toUpperCase();
    const status = ALLOWED_STATUSES.has(rawStatus) ? rawStatus : 'ACTIVE';

    if (!employeeCode || !employeeName || !company || !designation || !contactNumber || !body.joiningDate) {
      return NextResponse.json(
        { error: 'Please fill in all required fields (*).' },
        { status: 400 }
      );
    }

    const joiningDate = new Date(body.joiningDate);
    if (Number.isNaN(joiningDate.getTime())) {
      return NextResponse.json({ error: 'Invalid joining date.' }, { status: 400 });
    }

    const created = await prisma.employee.create({
      data: {
        employeeCode,
        employeeName,
        company,
        department,
        section,
        designation,
        contactNumber,
        personalEmail,
        officeEmail,
        joiningDate,
        status,
        userId: null, // Explicitly stays null until promoted to User
      },
    });

    return NextResponse.json(
      { message: 'Employee added successfully.', employee: created },
      { status: 201 }
    );
  } catch (err) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'An employee with this Employee Code already exists.' },
        { status: 409 }
      );
    }
    console.error('[Employees POST Error]:', err);
    return NextResponse.json({ error: 'Failed to create employee.' }, { status: 500 });
  }
}
// File: src/app/api/employees/[id]/route.js
// Description: Update or delete an Employee record.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

const ALLOWED_STATUSES = new Set(['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'RESIGNED']);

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
    const existing = await prisma.employee.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Employee not found.' }, { status: 404 });
    }

    const body = await request.json();
    const employeeCode = String(body.employeeCode ?? existing.employeeCode).trim();
    const employeeName = String(body.employeeName ?? existing.employeeName).trim();
    const company = String(body.company ?? existing.company).trim();
    const department = String(body.department ?? existing.department).trim();
    const section = String(body.section ?? existing.section).trim();
    const designation = String(body.designation ?? existing.designation).trim();
    const contactNumber = String(body.contactNumber ?? existing.contactNumber).trim();
    const personalEmail = String(body.personalEmail ?? existing.personalEmail).trim().toLowerCase();
    const officeEmail = String(body.officeEmail ?? existing.officeEmail).trim().toLowerCase();
    const rawStatus = String(body.status ?? existing.status).toUpperCase();
    const status = ALLOWED_STATUSES.has(rawStatus) ? rawStatus : existing.status;

    if (!employeeCode || !employeeName || !company || !designation || !contactNumber) {
      return NextResponse.json(
        { error: 'Please fill in all required fields (*).' },
        { status: 400 }
      );
    }

    const joiningDate = body.joiningDate
      ? new Date(body.joiningDate)
      : existing.joiningDate;

    const updated = await prisma.employee.update({
      where: { id },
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
      },
    });

    return NextResponse.json(
      { message: 'Employee updated successfully.', employee: updated },
      { status: 200 }
    );
  } catch (err) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'An employee with this Employee Code already exists.' },
        { status: 409 }
      );
    }
    console.error('[Employees PATCH Error]:', err);
    return NextResponse.json({ error: 'Failed to update employee.' }, { status: 500 });
  }
}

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
    await prisma.employee.delete({ where: { id } });

    return NextResponse.json({ message: 'Employee deleted.' }, { status: 200 });
  } catch (error) {
    console.error('[Employees DELETE Error]:', error);
    return NextResponse.json({ error: 'Failed to delete employee.' }, { status: 500 });
  }
}
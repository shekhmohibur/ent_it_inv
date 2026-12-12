// File: src/app/api/employees/[id]/promote/route.js
// Description: Admin endpoint to create a login User account from an Employee record when needed.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { promoteEmployeeToUser } from '@/lib/employees.server';

export async function POST(request, { params }) {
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
    const body = await request.json();

    const user = await promoteEmployeeToUser(id, {
      password: body.password,
      role: body.role || 'USER',
    });

    return NextResponse.json(
      {
        message: `System user account created for ${user.fullName}.`,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          status: user.status,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A system user with this email, phone, or employee code already exists.' },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: err?.message || 'Failed to add employee to users.' },
      { status: 400 }
    );
  }
}
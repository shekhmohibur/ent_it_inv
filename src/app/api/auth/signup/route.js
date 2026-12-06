// File: src/app/api/auth/signup/route.js
// Description: Handles user access requests, duplicate checks (email, phone, idNo), password hashing, and PostgreSQL insertion.

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

// Handler: POST - Create a new pending user account
export async function POST(request) {
  try {
    const body = await request.json();

    const fullName = String(body?.fullName || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const phone = String(body?.phone || '').trim().replace(/[\s-]/g, '');
    const idNo = String(body?.idNo || '').trim();
    const password = String(body?.password || '');

    if (!fullName || !email || !phone || !idNo || !password) {
      return NextResponse.json(
        { error: 'All fields are required.' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters.' },
        { status: 400 }
      );
    }

    // Check if email, phone, or ID No is already registered
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }, { idNo }],
      },
      select: { email: true, phone: true, idNo: true },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json(
          { error: 'An account with this email already exists.' },
          { status: 409 }
        );
      }
      if (existingUser.phone === phone) {
        return NextResponse.json(
          { error: 'An account with this phone number already exists.' },
          { status: 409 }
        );
      }
      if (existingUser.idNo === idNo) {
        return NextResponse.json(
          { error: 'An account with this ID No already exists.' },
          { status: 409 }
        );
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const createdUser = await prisma.user.create({
      data: {
        fullName,
        email,
        phone,
        idNo,
        password: hashedPassword,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        idNo: true,
        status: true,
      },
    });

    return NextResponse.json(
      {
        message: 'Access request submitted successfully. Awaiting approval.',
        user: createdUser,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[Signup API Error]:', error);
    return NextResponse.json(
      { error: 'Database connection or server error. Check server logs.' },
      { status: 500 }
    );
  }
}
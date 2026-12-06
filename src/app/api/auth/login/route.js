// File: src/app/api/auth/login/route.js
// Description: Authenticates users via Email, Phone, or ID No, checks approval status, and sets an HTTP-only session cookie.

import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { createSessionToken, SESSION_COOKIE_NAME } from '@/lib/session';

const SESSION_SHORT_SECONDS = 60 * 60 * 24; // 1 day
const SESSION_REMEMBER_SECONDS = 60 * 60 * 24 * 30; // 30 days

// Handler: POST - Authenticate user and issue session cookie
export async function POST(request) {
  try {
    const body = await request.json();
    const rawIdentifier = String(body?.identifier || '').trim();
    const password = String(body?.password || '');
    const rememberMe = Boolean(body?.rememberMe);

    if (!rawIdentifier || !password) {
      return NextResponse.json(
        { error: 'Email/Phone/ID No and password are required.' },
        { status: 400 }
      );
    }

    const normalizedEmail = rawIdentifier.toLowerCase();
    const normalizedPhone = rawIdentifier.replace(/[\s-]/g, '');

    // Look up user by email, phone, or ID No
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          { phone: normalizedPhone },
          { idNo: rawIdentifier },
        ],
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials.' },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid credentials.' },
        { status: 401 }
      );
    }

    // Enforce account approval status
    if (user.status === 'PENDING') {
      return NextResponse.json(
        { error: 'Your account is pending admin approval.' },
        { status: 403 }
      );
    }

    if (user.status === 'REJECTED') {
      return NextResponse.json(
        { error: 'Your access request was rejected. Contact IT support.' },
        { status: 403 }
      );
    }

    const maxAge = rememberMe
      ? SESSION_REMEMBER_SECONDS
      : SESSION_SHORT_SECONDS;

    const token = createSessionToken(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      },
      maxAge
    );

    const response = NextResponse.json(
      {
        message: 'Login successful.',
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          idNo: user.idNo,
          role: user.role,
          status: user.status,
        },
      },
      { status: 200 }
    );

    // Attach HTTP-only session cookie
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge,
    });

    return response;
  } catch (error) {
    console.error('[Login API Error]:', error);
    return NextResponse.json(
      { error: 'Database connection or server error. Check server logs.' },
      { status: 500 }
    );
  }
}
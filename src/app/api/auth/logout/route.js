// File: src/app/api/auth/logout/route.js
// Description: Clears the HTTP-only session cookie to sign the user out.

import { NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/session';

// Handler: POST - Clear session cookie
export async function POST() {
  const response = NextResponse.json(
    { message: 'Logged out successfully.' },
    { status: 200 }
  );

  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  return response;
}
// File: src/components/shared/GuestGuard.jsx
// Description: Server Component guard that redirects authenticated users away from guest-only auth pages.

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

// Component: GuestGuard
export default async function GuestGuard({ children, redirectTo = '/' }) {
  // Defer cookie and Date.now() session checks to request time (Next.js 16)
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (session) {
    redirect(redirectTo);
  }

  return children;
}
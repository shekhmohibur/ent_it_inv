// File: src/app/page.js
// Description: Root protected entry page. Defers session & Date.now() verification to request time inside Suspense.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { DEFAULT_SITE_SETTINGS } from '@/lib/siteSettings';
import LoadingScreen from '@/components/reusable/LoadingScreen';
// Page Metadata
export const metadata = {
  title: 'Dashboard',
};

// Component: AuthenticatedDashboard
// Runs at request time to verify the session cookie and render the workspace.
async function AuthenticatedDashboard() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    redirect('/login');
  }

  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-background p-4 text-foreground sm:p-6 lg:p-10 2xl:p-14">
      {/* Authenticated Workspace Shell */}
      <section className="w-full max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8 2xl:max-w-3xl 2xl:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary sm:text-sm">
          {DEFAULT_SITE_SETTINGS.companyName}
        </p>

        <h1 className="mt-1.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl 2xl:text-3xl">
          Welcome, {session.fullName}
        </h1>

        <p className="mt-1.5 text-xs text-muted sm:text-sm 2xl:text-base">
          Signed in as{' '}
          <span className="font-medium text-foreground">{session.email}</span> (
          {session.role})
        </p>
      </section>
    </main>
  );
}

// Page: HomePage
export default function HomePage() {
  return (
    <Suspense fallback={<LoadingScreen />}
    >
      <AuthenticatedDashboard />
    </Suspense>
  );
}
// File: src/app/page.js
// Description: Root protected entry page. Defers session & Date.now() verification to request time inside Suspense.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import LoadingScreen from '@/components/reusable/LoadingScreen';
import DashboardTemplate from '@/templates/DashboardTemplate';
import { getSiteSettings } from '@/lib/siteSettings.server';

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
  const settings = await getSiteSettings();

  if (!session) {
    redirect('/login');
  }

  return (
    <DashboardTemplate user={session} settings={settings}>
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Welcome, {session.fullName}
        </h1>
        <p className="mt-1.5 text-xs text-muted sm:text-sm">
          Signed in as{' '}
          <span className="font-medium text-foreground">{session.email}</span> (
          {session.role})
        </p>
      </section>
    </DashboardTemplate>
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
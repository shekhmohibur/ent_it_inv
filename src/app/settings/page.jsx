// File: src/app/settings/page.jsx
// Description: Admin-only site settings management page.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import SiteSettingsForm from '@/components/shared/SiteSettingsForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Settings',
};

// Component: SettingsContent
async function SettingsContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const settings = await getSiteSettings();

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Site Settings
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Manage branding, logo, authentication background, and portal theme.
          </p>
        </div>

        <SiteSettingsForm initialSettings={settings} />
      </div>
    </DashboardTemplate>
  );
}

// Page: SettingsPage
export default function SettingsPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading settings" />}>
      <SettingsContent />
    </Suspense>
  );
}
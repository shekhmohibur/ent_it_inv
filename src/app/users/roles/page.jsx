// File: src/app/users/roles/page.jsx
// Description: Admin-only Manage Roles page under Users & Access.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import { getRolesWithCounts } from '@/lib/roles.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import RolesManager from '@/components/shared/RolesManager';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Manage Roles',
};

// Component: RolesContent
async function RolesContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const [settings, roles] = await Promise.all([
    getSiteSettings(),
    getRolesWithCounts(),
  ]);

  return (
    <DashboardTemplate user={session} settings={settings}>
      <RolesManager initialRoles={roles} />
    </DashboardTemplate>
  );
}

// Page: ManageRolesPage
export default function ManageRolesPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading roles" />}>
      <RolesContent />
    </Suspense>
  );
}
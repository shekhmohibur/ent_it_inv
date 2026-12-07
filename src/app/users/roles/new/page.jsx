// File: src/app/users/roles/new/page.jsx
// Description: Dedicated page for creating a new custom role.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import RoleForm from '@/components/shared/RoleForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Create Role',
};

// Component: CreateRoleContent
async function CreateRoleContent() {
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
          <Link
            href="/users/roles"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Manage Roles
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Create Custom Role
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Define a new role name and select its allowed module permissions.
          </p>
        </div>

        <RoleForm />
      </div>
    </DashboardTemplate>
  );
}

// Page: CreateRolePage
export default function CreateRolePage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading role creator" />}>
      <CreateRoleContent />
    </Suspense>
  );
}
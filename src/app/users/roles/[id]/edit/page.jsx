// File: src/app/users/roles/[id]/edit/page.jsx
// Description: Dedicated page for editing an existing role and its permissions.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import RoleForm from '@/components/shared/RoleForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Edit Role',
};

// Component: EditRoleContent
async function EditRoleContent({ params }) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const { id } = await params;

  const [settings, role] = await Promise.all([
    getSiteSettings(),
    prisma.role.findUnique({ where: { id } }),
  ]);

  if (!role) notFound();

  const serializedRole = {
    ...role,
    createdAt: role.createdAt.toISOString(),
    updatedAt: role.updatedAt.toISOString(),
  };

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
            Edit Role: {role.name}
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Modify role description and module access permissions.
          </p>
        </div>

        <RoleForm role={serializedRole} />
      </div>
    </DashboardTemplate>
  );
}

// Page: EditRolePage
export default function EditRolePage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading role editor" />}>
      <EditRoleContent params={params} />
    </Suspense>
  );
}
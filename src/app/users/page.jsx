// File: src/app/users/page.jsx
// Description: Admin-only All Users page displaying all accounts with approval and role controls.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import UsersTable from '@/components/shared/UsersTable';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'All Users',
};

// Component: UsersContent
async function UsersContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const [settings, users] = await Promise.all([
    getSiteSettings(),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        idNo: true,
        role: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  // Serialize Date objects for Client Component props
  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            All Users
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Manage employee access requests, roles, and account statuses.
          </p>
        </div>

        <UsersTable
          initialUsers={serializedUsers}
          currentUserId={session.userId}
        />
      </div>
    </DashboardTemplate>
  );
}

// Page: UsersPage
export default function UsersPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading users" />}>
      <UsersContent />
    </Suspense>
  );
}
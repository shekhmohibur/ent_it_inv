// File: src/app/users/[id]/edit/page.jsx
// Description: Dedicated page for editing an existing user account.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import UserEditForm from '@/components/shared/UserEditForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Edit User',
};

// Component: EditUserContent
async function EditUserContent({ params }) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const { id } = await params;

  const [settings, user] = await Promise.all([
    getSiteSettings(),
    prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        idNo: true,
        role: true,
        status: true,
      },
    }),
  ]);

  if (!user) notFound();

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div>
          <Link
            href="/users"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to All Users
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Edit User: {user.fullName}
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Update employee contact details, system role, or approval status.
          </p>
        </div>

        <UserEditForm user={user} isSelf={user.id === session.userId} />
      </div>
    </DashboardTemplate>
  );
}

// Page: EditUserPage
export default function EditUserPage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading user editor" />}>
      <EditUserContent params={params} />
    </Suspense>
  );
}
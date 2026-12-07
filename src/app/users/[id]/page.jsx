// File: src/app/users/[id]/page.jsx
// Description: Dedicated page for viewing a single user's profile and access details.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import Button from '@/components/reusable/Button';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'User Details',
};

// Function: formatDateTime
function formatDateTime(dateValue) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateValue));
  } catch {
    return '—';
  }
}

// Component: UserDetailContent
async function UserDetailContent({ params }) {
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
        createdAt: true,
        updatedAt: true,
      },
    }),
  ]);

  if (!user) notFound();

  const details = [
    { label: 'Full Name', value: user.fullName },
    { label: 'Employee ID No', value: user.idNo, mono: true },
    { label: 'Email Address', value: user.email },
    { label: 'Phone Number', value: user.phone },
    { label: 'Assigned Role', value: user.role },
    { label: 'Account Status', value: user.status },
    { label: 'Joined On', value: formatDateTime(user.createdAt) },
    { label: 'Last Updated', value: formatDateTime(user.updatedAt) },
  ];

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        {/* Page Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/users"
              className="text-xs font-semibold text-primary hover:underline"
            >
              ← Back to All Users
            </Link>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {user.fullName}
            </h1>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">
              Employee ID: <span className="font-mono">{user.idNo}</span>
            </p>
          </div>

          <Link href={`/users/${user.id}/edit`}>
            <Button type="button" variant="primary" size="md">
              Edit User
            </Button>
          </Link>
        </div>

        {/* User Details Card */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            Account Information
          </h2>

          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {details.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-border bg-background p-4"
              >
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {item.label}
                </dt>
                <dd
                  className={`mt-1.5 truncate text-xs font-semibold text-foreground sm:text-sm ${
                    item.mono ? 'font-mono' : ''
                  }`}
                >
                  {item.value || '—'}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </DashboardTemplate>
  );
}

// Page: ViewUserPage
export default function ViewUserPage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading user details" />}>
      <UserDetailContent params={params} />
    </Suspense>
  );
}
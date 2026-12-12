// File: src/app/employees/page.jsx
// Description: Admin Employees directory page (auto-syncs Users -> Employees without exposing standalone Employees in Users).

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import { syncAllUsersToEmployees } from '@/lib/employees.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import EmployeesManager from '@/components/shared/EmployeesManager';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Employees',
};

async function EmployeesContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  await syncAllUsersToEmployees();

  const [settings, employees, roles] = await Promise.all([
    getSiteSettings(),
    prisma.employee.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, role: true, status: true } },
      },
    }),
    prisma.role.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ]);

  const serialized = employees.map((e) => ({
    ...e,
    joiningDate: e.joiningDate.toISOString(),
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  }));

  return (
    <DashboardTemplate user={session} settings={settings}>
      <EmployeesManager initialEmployees={serialized} roles={roles} />
    </DashboardTemplate>
  );
}

export default function EmployeesPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading employees" />}>
      <EmployeesContent />
    </Suspense>
  );
}
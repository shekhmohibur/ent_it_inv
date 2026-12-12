// File: src/app/employees/[id]/page.jsx
// Description: Edit an Employee record.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import EmployeeForm from '@/components/shared/EmployeeForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Edit Employee',
};

async function EditEmployeeContent({ params }) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const { id } = await params;

  const [settings, employee] = await Promise.all([
    getSiteSettings(),
    prisma.employee.findUnique({ where: { id } }),
  ]);

  if (!employee) notFound();

  const serialized = {
    ...employee,
    joiningDate: employee.joiningDate.toISOString(),
    createdAt: employee.createdAt.toISOString(),
    updatedAt: employee.updatedAt.toISOString(),
  };

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div>
          <Link
            href="/employees"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Employees
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Edit Employee — {employee.employeeName}
          </h1>
        </div>

        <EmployeeForm initialEmployee={serialized} />
      </div>
    </DashboardTemplate>
  );
}

export default function EditEmployeePage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading employee details" />}>
      <EditEmployeeContent params={params} />
    </Suspense>
  );
}
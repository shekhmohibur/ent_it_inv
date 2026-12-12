// File: src/app/employees/new/page.jsx
// Description: Add New Employee page (creates an Employee record without adding to Users).

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import EmployeeForm from '@/components/shared/EmployeeForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Add Employee',
};

async function NewEmployeeContent() {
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
            href="/employees"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Employees
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Add New Employee
          </h1>
        </div>

        <EmployeeForm />
      </div>
    </DashboardTemplate>
  );
}

export default function NewEmployeePage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading employee form" />}>
      <NewEmployeeContent />
    </Suspense>
  );
}
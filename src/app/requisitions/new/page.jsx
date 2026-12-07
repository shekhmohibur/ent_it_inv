// File: src/app/requisitions/new/page.jsx
// Description: Dedicated page for submitting a new IT requisition request.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import RequisitionForm from '@/components/shared/RequisitionForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'New Requisition',
};

// Component: NewRequisitionContent
async function NewRequisitionContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');

  const settings = await getSiteSettings();

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div>
          <Link
            href="/requisitions"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Requisitions
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            New Requisition Request
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Submit an IT hardware or software request for administrative approval.
          </p>
        </div>

        <RequisitionForm />
      </div>
    </DashboardTemplate>
  );
}

// Page: NewRequisitionPage
export default function NewRequisitionPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading requisition form" />}>
      <NewRequisitionContent />
    </Suspense>
  );
}
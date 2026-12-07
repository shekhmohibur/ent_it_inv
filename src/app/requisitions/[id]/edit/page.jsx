// File: src/app/requisitions/[id]/edit/page.jsx
// Description: Dedicated page for editing a pending requisition.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import RequisitionForm from '@/components/shared/RequisitionForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Edit Requisition',
};

// Component: EditRequisitionContent
async function EditRequisitionContent({ params }) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');

  const { id } = await params;

const [settings, requisition] = await Promise.all([
    getSiteSettings(),
    prisma.requisition.findUnique({
      where: { id },
      include: { items: { orderBy: { createdAt: 'asc' } } },
    }),
  ]);

  if (!requisition) notFound();

  const isAdmin = session.role === 'ADMIN';
  const isOwner = requisition.requesterId === session.userId;

  if (!isAdmin && (!isOwner || requisition.status !== 'PENDING')) {
    redirect('/requisitions');
  }

  const serialized = {
    ...requisition,
    createdAt: requisition.createdAt.toISOString(),
    updatedAt: requisition.updatedAt.toISOString(),
    reviewedAt: requisition.reviewedAt ? requisition.reviewedAt.toISOString() : null,
    items: requisition.items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
    })),
  };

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
            Edit Requisition: {requisition.reqNo}
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Update item details, quantity, or justification before fulfillment.
          </p>
        </div>

        <RequisitionForm requisition={serialized} />
      </div>
    </DashboardTemplate>
  );
}

// Page: EditRequisitionPage
export default function EditRequisitionPage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading requisition editor" />}>
      <EditRequisitionContent params={params} />
    </Suspense>
  );
}
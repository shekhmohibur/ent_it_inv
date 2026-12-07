// File: src/app/requisitions/[id]/page.jsx
// Description: Dedicated page for viewing requisition details and performing admin approval decisions.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import RequisitionReviewForm from '@/components/shared/RequisitionReviewForm';
import Button from '@/components/reusable/Button';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Requisition Details',
};

// Component: RequisitionDetailContent
async function RequisitionDetailContent({ params }) {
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
      include: {
        requester: { select: { id: true, fullName: true, email: true, idNo: true } },
        reviewedBy: { select: { id: true, fullName: true } },
      },
    }),
  ]);

  if (!requisition) notFound();

  const isAdmin = session.role === 'ADMIN';
  const isOwner = requisition.requesterId === session.userId;

  if (!isAdmin && !isOwner) redirect('/requisitions');

  const canEdit = isAdmin || (isOwner && requisition.status === 'PENDING');

  const serialized = {
    ...requisition,
    createdAt: requisition.createdAt.toISOString(),
    updatedAt: requisition.updatedAt.toISOString(),
    reviewedAt: requisition.reviewedAt ? requisition.reviewedAt.toISOString() : null,
  };

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/requisitions"
              className="text-xs font-semibold text-primary hover:underline"
            >
              ← Back to Requisitions
            </Link>
            <div className="mt-1 flex items-center gap-2.5">
              <span className="font-mono text-xs font-semibold text-primary sm:text-sm">
                {requisition.reqNo}
              </span>
              <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                {requisition.status}
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {requisition.title}
            </h1>
          </div>

          {canEdit && (
            <Link href={`/requisitions/${requisition.id}/edit`}>
              <Button type="button" variant="secondary" size="md">
                Edit Requisition
              </Button>
            </Link>
          )}
        </div>

        {/* Requisition Details Card */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            Request Details
          </h2>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Category
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-foreground">
                {requisition.category}
              </dd>
            </div>

            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Quantity
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-foreground">
                {requisition.quantity}
              </dd>
            </div>

            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Priority
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-foreground">
                {requisition.priority}
              </dd>
            </div>

            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Requester
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-foreground">
                {requisition.requester?.fullName} ({requisition.requester?.idNo})
              </dd>
            </div>
          </dl>

          {requisition.department && (
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Department
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {requisition.department}
              </p>
            </div>
          )}

          {requisition.justification && (
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Business Justification
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {requisition.justification}
              </p>
            </div>
          )}

          {requisition.remarks && (
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Reviewer Remarks
                {requisition.reviewedBy ? ` — ${requisition.reviewedBy.fullName}` : ''}
              </p>
              <p className="mt-1 text-sm text-foreground">{requisition.remarks}</p>
            </div>
          )}
        </section>

        {/* Admin Decision Section */}
        {isAdmin && <RequisitionReviewForm requisition={serialized} />}
      </div>
    </DashboardTemplate>
  );
}

// Page: ViewRequisitionPage
export default function ViewRequisitionPage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading requisition details" />}>
      <RequisitionDetailContent params={params} />
    </Suspense>
  );
}
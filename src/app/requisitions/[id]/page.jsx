// File: src/app/requisitions/[id]/page.jsx
// Description: Dedicated page for viewing all line items in a requisition, printing a voucher, and admin review.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import { getRequisitionSummary } from '@/lib/requisitionItems';
import DashboardTemplate from '@/templates/DashboardTemplate';
import RequisitionReviewForm from '@/components/shared/RequisitionReviewForm';
import PrintButton from '@/components/shared/PrintButton';
import Button from '@/components/reusable/Button';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Requisition Details',
};

// Function: formatDate
function formatDate(dateValue) {
  if (!dateValue) return '—';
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
        items: { orderBy: { createdAt: 'asc' } },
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
  const { totalUnits } = getRequisitionSummary(requisition.items);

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
        {/* Print-Only Company Voucher Header */}
        <div className="print-only hidden border-b-2 border-slate-900 pb-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-slate-900">
                {settings.companyName}
              </p>
              <p className="text-xs text-slate-600">
                IT Equipment Requisition Voucher
              </p>
            </div>
            <div className="text-right text-xs text-slate-700">
              <p className="font-mono font-bold">{requisition.reqNo}</p>
              <p>Date: {formatDate(requisition.createdAt)}</p>
            </div>
          </div>
        </div>

        {/* Screen Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/requisitions"
              className="no-print text-xs font-semibold text-primary hover:underline"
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
              Requisition Overview ({requisition.items.length} item
              {requisition.items.length === 1 ? '' : 's'})
            </h1>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <PrintButton href={`/requisitions/${requisition.id}/print`} />

            {canEdit && (
              <Link href={`/requisitions/${requisition.id}/edit`}>
                <Button type="button" variant="secondary" size="md">
                  Edit Requisition
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Metadata Summary Card */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            Request Summary
          </h2>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Requester
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-foreground">
                {requisition.requester?.fullName} ({requisition.requester?.idNo})
              </dd>
            </div>

            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Department
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-foreground">
                {requisition.department || '—'}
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
                Total Units
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-foreground">
                {totalUnits} unit{totalUnits === 1 ? '' : 's'}
              </dd>
            </div>
          </dl>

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

        {/* Requested Line Items Table */}
        <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="border-b border-border p-5 sm:px-6">
            <h2 className="text-base font-semibold text-foreground sm:text-lg">
              Requested Line Items
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-background/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <th className="px-5 py-3">#</th>
                  <th className="px-5 py-3">Item Name / Model</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Specifications / Notes</th>
                  <th className="px-5 py-3 text-right">Quantity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs sm:text-sm">
                {requisition.items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-surface-hover/50">
                    <td className="px-5 py-3.5 font-mono text-xs text-muted">
                      {idx + 1}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-foreground">
                      {item.title}
                    </td>
                    <td className="px-5 py-3.5 text-foreground">{item.category}</td>
                    <td className="px-5 py-3.5 text-muted">
                      {item.specs || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-foreground">
                      {item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Print-Only Signature Footer */}
        <div className="print-only hidden pt-12">
          <div className="grid grid-cols-3 gap-8 text-center text-xs text-slate-700">
            <div>
              <div className="border-t border-slate-500 pt-1.5 font-semibold">
                Requested By ({requisition.requester?.fullName})
              </div>
            </div>
            <div>
              <div className="border-t border-slate-500 pt-1.5 font-semibold">
                Department Head
              </div>
            </div>
            <div>
              <div className="border-t border-slate-500 pt-1.5 font-semibold">
                Approved By ({requisition.reviewedBy?.fullName || 'IT Admin'})
              </div>
            </div>
          </div>
        </div>

        {/* Admin Decision Section (Hidden when printing) */}
        {isAdmin && (
          <div className="no-print">
            <RequisitionReviewForm requisition={serialized} />
          </div>
        )}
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
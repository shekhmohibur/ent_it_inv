// File: src/app/requisitions/[id]/print/page.jsx
// Description: Standalone formal A4 IT Equipment Requisition Voucher with structured specification grid.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { resolveMediaSource } from '@/lib/siteSettings';
import { getSiteSettings } from '@/lib/siteSettings.server';
import { getRequisitionSummary } from '@/lib/requisitionItems';
import PrintVoucherActions from '@/components/shared/PrintVoucherActions';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Print Requisition Voucher',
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

// Component: PrintRequisitionContent
async function PrintRequisitionContent({ params }) {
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

  const logoSrc = resolveMediaSource(settings.logo);
  const { totalUnits } = getRequisitionSummary(requisition.items);

  return (
    <div className="min-h-dvh bg-slate-100 px-4 py-6 text-slate-900 print:min-h-0 print:bg-white print:p-0">
      {/* Top Action Bar (Hidden on Print) */}
      <PrintVoucherActions backHref={`/requisitions/${requisition.id}`} />

      {/* A4 Formal Document Sheet */}
      <article className="mx-auto max-w-4xl border border-slate-300 bg-white p-8 shadow-sm sm:p-10 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        {/* Letterhead Header */}
        <header className="flex flex-col justify-between gap-4 border-b-2 border-slate-900 pb-4 sm:flex-row sm:items-end">
          <div className="flex items-center gap-3.5">
            {logoSrc && (
              <img
                src={logoSrc}
                alt={settings.companyName}
                className="h-12 w-auto object-contain"
              />
            )}
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                {settings.companyName}
              </h1>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-600">
                IT Equipment Requisition
              </p>
            </div>
          </div>

          <div className="text-xs sm:text-right">
            <p className="font-mono text-sm font-bold text-slate-900">
              {requisition.reqNo}
            </p>
            <p className="mt-0.5 text-slate-600">
              Date: <span className="font-medium text-slate-900">{formatDate(requisition.createdAt)}</span>
            </p>
            <p className="mt-0.5 text-slate-600">
              Status: <span className="font-bold uppercase text-slate-900">{requisition.status}</span>
            </p>
          </div>
        </header>

        {/* Formal Document Metadata Table (Replaces Rounded UI Cards) */}
        <section className="mt-5">
          <table className="w-full border-collapse border border-slate-300 text-xs sm:text-[13px]">
            <tbody>
              <tr>
                <th className="w-36 border border-slate-300 bg-slate-100/80 px-3 py-2 text-left font-semibold text-slate-700">
                  Requested By
                </th>
                <td className="border border-slate-300 px-3 py-2 font-medium text-slate-900">
                  {requisition.requester?.fullName || '—'}
                </td>
                <th className="w-36 border border-slate-300 bg-slate-100/80 px-3 py-2 text-left font-semibold text-slate-700">
                  Employee ID
                </th>
                <td className="w-44 border border-slate-300 px-3 py-2 font-mono font-medium text-slate-900">
                  {requisition.requester?.idNo || '—'}
                </td>
              </tr>

              <tr>
                <th className="border border-slate-300 bg-slate-100/80 px-3 py-2 text-left font-semibold text-slate-700">
                  Department
                </th>
                <td className="border border-slate-300 px-3 py-2 font-medium text-slate-900">
                  {requisition.department || '—'}
                </td>
                <th className="border border-slate-300 bg-slate-100/80 px-3 py-2 text-left font-semibold text-slate-700">
                  Priority
                </th>
                <td className="border border-slate-300 px-3 py-2 font-semibold uppercase text-slate-900">
                  {requisition.priority}
                </td>
              </tr>

              <tr>
                <th className="border border-slate-300 bg-slate-100/80 px-3 py-2 text-left font-semibold text-slate-700">
                  Email Contact
                </th>
                <td className="border border-slate-300 px-3 py-2 text-slate-800">
                  {requisition.requester?.email || '—'}
                </td>
                <th className="border border-slate-300 bg-slate-100/80 px-3 py-2 text-left font-semibold text-slate-700">
                  Summary
                </th>
                <td className="border border-slate-300 px-3 py-2 font-medium text-slate-900">
                  {requisition.items.length} Item{requisition.items.length === 1 ? '' : 's'} ({totalUnits} Unit{totalUnits === 1 ? '' : 's'})
                </td>
              </tr>

              {requisition.justification && (
                <tr>
                  <th className="border border-slate-300 bg-slate-100/80 px-3 py-2 text-left align-top font-semibold text-slate-700">
                    Justification
                  </th>
                  <td
                    colSpan={3}
                    className="border border-slate-300 px-3 py-2 leading-relaxed text-slate-800"
                  >
                    {requisition.justification}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        {/* Line Items Table */}
        <section className="mt-6">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-800">
            Requested Items
          </h2>

          <table className="w-full border-collapse border border-slate-300 text-left text-xs sm:text-[13px]">
            <thead>
              <tr className="bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                <th className="w-12 border border-slate-300 px-3 py-2 text-center">
                  SL
                </th>
                <th className="border border-slate-300 px-3 py-2">
                  Item Name / Model
                </th>
                <th className="border border-slate-300 px-3 py-2">Category</th>
                <th className="border border-slate-300 px-3 py-2">
                  Specifications / Notes
                </th>
                <th className="w-20 border border-slate-300 px-3 py-2 text-right">
                  Qty
                </th>
              </tr>
            </thead>
            <tbody>
              {requisition.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono text-xs text-slate-600">
                    {idx + 1}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 font-semibold text-slate-900">
                    {item.title}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 text-slate-800">
                    {item.category}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 text-slate-600">
                    {item.specs || '—'}
                  </td>
                  <td className="border border-slate-300 px-3 py-2 text-right font-semibold text-slate-900">
                    {item.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100/80 font-bold text-slate-900">
                <td
                  colSpan={4}
                  className="border border-slate-300 px-3 py-2 text-right text-xs uppercase tracking-wider"
                >
                  Total Quantity
                </td>
                <td className="border border-slate-300 px-3 py-2 text-right">
                  {totalUnits}
                </td>
              </tr>
            </tfoot>
          </table>
        </section>

        {/* Administrative Remarks */}
        {requisition.remarks && (
          <section className="mt-5">
            <table className="w-full border-collapse border border-slate-300 text-xs sm:text-[13px]">
              <tbody>
                <tr>
                  <th className="w-36 border border-slate-300 bg-slate-100/80 px-3 py-2 text-left align-top font-semibold text-slate-700">
                    Admin Remarks
                  </th>
                  <td className="border border-slate-300 px-3 py-2 text-slate-800">
                    {requisition.remarks}
                    {requisition.reviewedBy && (
                      <span className="mt-1 block text-[11px] font-medium text-slate-500">
                        — Reviewed by {requisition.reviewedBy.fullName}
                      </span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        )}

        {/* Signature Block */}
        <footer className="mt-16 grid grid-cols-3 gap-10 pt-4 text-center text-xs text-slate-700">
          <div>
            <div className="border-t border-slate-800 pt-1.5">
              <p className="font-semibold text-slate-900">
                {requisition.requester?.fullName || 'Requester'}
              </p>
              <p className="text-[11px] text-slate-500">Prepared / Requested By</p>
            </div>
          </div>

          <div>
            <div className="border-t border-slate-800 pt-1.5">
              <p className="font-semibold text-slate-900">Department Head</p>
              <p className="text-[11px] text-slate-500">Recommended By</p>
            </div>
          </div>

          <div>
            <div className="border-t border-slate-800 pt-1.5">
              <p className="font-semibold text-slate-900">
                {requisition.reviewedBy?.fullName || 'Administration'}
              </p>
              <p className="text-[11px] text-slate-500">Approved / Authorized By</p>
            </div>
          </div>
        </footer>
      </article>
    </div>
  );
}

// Page: PrintRequisitionPage
export default function PrintRequisitionPage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Preparing printable voucher" />}>
      <PrintRequisitionContent params={params} />
    </Suspense>
  );
}
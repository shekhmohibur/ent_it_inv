// File: src/app/purchases/[id]/page.jsx
// Description: Dedicated page for viewing a Purchase Order and its linked Requisition items.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Purchase Order Details',
};

async function PurchaseDetailContent({ params }) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const { id } = await params;

  const [settings, order] = await Promise.all([
    getSiteSettings(),
    prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        items: { orderBy: { createdAt: 'asc' } },
        requisition: { select: { id: true, reqNo: true, status: true, department: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
    }),
  ]);

  if (!order) notFound();

  const grandTotal = order.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/purchases"
              className="text-xs font-semibold text-primary hover:underline"
            >
              ← Back to Purchase Orders
            </Link>
            <div className="mt-1 flex items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-primary">
                {order.poNo}
              </span>
              <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                {order.status}
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {order.vendorName}
            </h1>
          </div>
        </div>

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase text-muted">Vendor Contact</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">{order.vendorPhone || '—'}</dd>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase text-muted">Invoice / Challan</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">{order.invoiceNo || '—'}</dd>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase text-muted">Linked Requisition</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {order.requisition ? (
                  <Link href={`/requisitions/${order.requisition.id}`} className="font-mono text-primary hover:underline">
                    {order.requisition.reqNo} ({order.requisition.status})
                  </Link>
                ) : (
                  'Direct Purchase'
                )}
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <dt className="text-[11px] font-semibold uppercase text-muted">Created By</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">{order.createdBy?.fullName || '—'}</dd>
            </div>
          </dl>

          {order.notes && (
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-[11px] font-semibold uppercase text-muted">Notes</p>
              <p className="mt-1 text-sm text-foreground">{order.notes}</p>
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="border-b border-border p-5 sm:px-6">
            <h2 className="text-base font-semibold text-foreground sm:text-lg">
              Purchased Line Items
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-background/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <th className="px-5 py-3">#</th>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 text-right">Qty</th>
                  <th className="px-5 py-3 text-right">Unit Price</th>
                  <th className="px-5 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs sm:text-sm">
                {order.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3.5 font-mono text-xs text-muted">{idx + 1}</td>
                    <td className="px-5 py-3.5 font-semibold text-foreground">{item.title}</td>
                    <td className="px-5 py-3.5 text-foreground">{item.category}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-foreground">{item.quantity}</td>
                    <td className="px-5 py-3.5 text-right text-foreground">{item.unitPrice.toFixed(2)}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-foreground">
                      {(item.quantity * item.unitPrice).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-border bg-background/60 font-bold text-foreground">
                  <td colSpan={5} className="px-5 py-3 text-right text-xs uppercase">
                    Grand Total
                  </td>
                  <td className="px-5 py-3 text-right">
                    {grandTotal.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </DashboardTemplate>
  );
}

export default function PurchaseDetailPage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading purchase order" />}>
      <PurchaseDetailContent params={params} />
    </Suspense>
  );
}
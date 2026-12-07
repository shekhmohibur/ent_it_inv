// File: src/app/purchases/new/page.jsx
// Description: Create Purchase Order page (standalone or pre-filled from an approved/partially fulfilled requisition).

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import PurchaseForm from '@/components/shared/PurchaseForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'New Purchase Order',
};

// Component: NewPurchaseContent
async function NewPurchaseContent({ searchParams }) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const resolvedSearch = await searchParams;
  const requisitionId = resolvedSearch?.requisitionId
    ? String(resolvedSearch.requisitionId).trim()
    : null;

  const [settings, rawRequisition] = await Promise.all([
    getSiteSettings(),
    requisitionId
      ? prisma.requisition.findUnique({
          where: { id: requisitionId },
          include: {
            items: {
              orderBy: { createdAt: 'asc' },
            },
          },
        })
      : Promise.resolve(null),
  ]);

  const sourceRequisition =
    rawRequisition &&
    ['APPROVED', 'PARTIALLY_FULFILLED'].includes(rawRequisition.status)
      ? {
          id: rawRequisition.id,
          reqNo: rawRequisition.reqNo,
          department: rawRequisition.department || '',
          items: (rawRequisition.items || []).map((item) => ({
            id: item.id,
            title: String(item.title || '').trim(),
            category: String(item.category || 'Laptop').trim(),
            quantity: Number(item.quantity) || 1,
            purchasedQty: Number(item.purchasedQty) || 0,
            specs: String(item.specs || '').trim(),
          })),
        }
      : null;

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div>
          <Link
            href="/purchases"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Purchases
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {sourceRequisition
              ? `Create Purchase Order (${sourceRequisition.reqNo})`
              : 'Create Purchase Order'}
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Record vendor purchase details for full or partial requisition fulfillment.
          </p>
        </div>

        <PurchaseForm
          key={sourceRequisition?.id || 'standalone'}
          sourceRequisition={sourceRequisition}
        />
      </div>
    </DashboardTemplate>
  );
}

// Page: NewPurchasePage
export default function NewPurchasePage({ searchParams }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading purchase order form" />}>
      <NewPurchaseContent searchParams={searchParams} />
    </Suspense>
  );
}
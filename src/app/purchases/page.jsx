// File: src/app/purchases/page.jsx
// Description: Admin Purchase Orders index page.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import PurchasesManager from '@/components/shared/PurchasesManager';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Purchase Orders',
};

async function PurchasesContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  const [settings, orders] = await Promise.all([
    getSiteSettings(),
    prisma.purchaseOrder.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        items: { orderBy: { createdAt: 'asc' } },
        requisition: { select: { id: true, reqNo: true, department: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
    }),
  ]);

  const serialized = orders.map((o) => ({
    ...o,
    purchasedAt: o.purchasedAt.toISOString(),
    receivedAt: o.receivedAt ? o.receivedAt.toISOString() : null,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    items: o.items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
    })),
  }));

  return (
    <DashboardTemplate user={session} settings={settings}>
      <PurchasesManager initialOrders={serialized} />
    </DashboardTemplate>
  );
}

export default function PurchasesPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading purchase orders" />}>
      <PurchasesContent />
    </Suspense>
  );
}
// File: src/app/requisitions/page.jsx
// Description: Authenticated Requisition & Approval index page.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import RequisitionsManager from '@/components/shared/RequisitionsManager';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Requisition & Approval',
};

// Component: RequisitionsContent
async function RequisitionsContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');

  const where = session.role === 'ADMIN' ? {} : { requesterId: session.userId };

  const [settings, requisitions] = await Promise.all([
    getSiteSettings(),
    prisma.requisition.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        items: { orderBy: { createdAt: 'asc' } },
        requester: { select: { id: true, fullName: true, email: true, idNo: true } },
        reviewedBy: { select: { id: true, fullName: true } },
      },
    }),
  ]);

  const serialized = requisitions.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    reviewedAt: r.reviewedAt ? r.reviewedAt.toISOString() : null,
    items: r.items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
    })),
  }));

  return (
    <DashboardTemplate user={session} settings={settings}>
      <RequisitionsManager
        initialRequisitions={serialized}
        currentUserRole={session.role}
        currentUserId={session.userId}
      />
    </DashboardTemplate>
  );
}

// Page: RequisitionsPage
export default function RequisitionsPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading requisitions" />}>
      <RequisitionsContent />
    </Suspense>
  );
}
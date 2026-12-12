// File: src/app/assets/page.jsx
// Description: Serialized Assets index page.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import { ensureDefaultCategories } from '@/lib/stock.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import AssetsManager from '@/components/shared/AssetsManager';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'All Assets',
};

async function AssetsContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');

  await ensureDefaultCategories();

  const [settings, categories, assets] = await Promise.all([
    getSiteSettings(),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.asset.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true } },
        stockItem: { select: { id: true, name: true } },
      },
    }),
  ]);

  const serializedAssets = assets.map((a) => ({
    ...a,
    purchaseDate: a.purchaseDate.toISOString(),
    warrantyExpiry: a.warrantyExpiry ? a.warrantyExpiry.toISOString() : null,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  }));

  return (
    <DashboardTemplate user={session} settings={settings}>
      <AssetsManager
        initialAssets={serializedAssets}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        isAdmin={session.role === 'ADMIN'}
      />
    </DashboardTemplate>
  );
}

export default function AssetsPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading assets" />}>
      <AssetsContent />
    </Suspense>
  );
}
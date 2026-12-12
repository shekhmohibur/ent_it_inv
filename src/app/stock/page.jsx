// File: src/app/stock/page.jsx
// Description: Categorized Stock Inventory page.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import { ensureDefaultCategories } from '@/lib/stock.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import StockManager from '@/components/shared/StockManager';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Stock Inventory',
};

async function StockContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');

  await ensureDefaultCategories();

  const [settings, categories, items] = await Promise.all([
    getSiteSettings(),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.stockItem.findMany({
      orderBy: [{ category: { name: 'asc' } }, { name: 'asc' }],
      include: { category: { select: { id: true, name: true } } },
    }),
  ]);

  const serializedItems = items.map((i) => ({
    ...i,
    createdAt: i.createdAt.toISOString(),
    updatedAt: i.updatedAt.toISOString(),
  }));

  const serializedCats = categories.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
  }));

  return (
    <DashboardTemplate user={session} settings={settings}>
      <StockManager
        initialItems={serializedItems}
        categories={serializedCats}
        isAdmin={session.role === 'ADMIN'}
      />
    </DashboardTemplate>
  );
}

export default function StockPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading categorized stock" />}>
      <StockContent />
    </Suspense>
  );
}
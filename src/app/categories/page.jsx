// File: src/app/categories/page.jsx
// Description: Admin Inventory Categories page.

import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import { ensureDefaultCategories } from '@/lib/stock.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import CategoriesManager from '@/components/shared/CategoriesManager';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Inventory Categories',
};

async function CategoriesContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/');

  await ensureDefaultCategories();

  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        stockItems: { select: { totalQty: true, allocatedQty: true } },
      },
    }),
  ]);

  const formatted = categories.map((cat) => {
    const totalUnits = cat.stockItems.reduce((s, i) => s + i.totalQty, 0);
    const allocatedUnits = cat.stockItems.reduce((s, i) => s + i.allocatedQty, 0);
    return {
      id: cat.id,
      name: cat.name,
      description: cat.description,
      skuCount: cat.stockItems.length,
      totalUnits,
      availableUnits: Math.max(0, totalUnits - allocatedUnits),
    };
  });

  return (
    <DashboardTemplate user={session} settings={settings}>
      <CategoriesManager initialCategories={formatted} />
    </DashboardTemplate>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading categories" />}>
      <CategoriesContent />
    </Suspense>
  );
}
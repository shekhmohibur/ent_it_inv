// File: src/app/stock/new/page.jsx
// Description: Dedicated page to add opening stock or adjust quantities under a specific category.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import { ensureDefaultCategories } from '@/lib/stock.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import StockEntryForm from '@/components/shared/StockEntryForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Add Opening Stock',
};

async function NewStockContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/stock');

  await ensureDefaultCategories();

  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div>
          <Link
            href="/stock"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Stock Inventory
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Add Opening / Adjustment Stock
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Assign existing warehouse items to a category without creating a Purchase Order.
          </p>
        </div>

        <StockEntryForm
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        />
      </div>
    </DashboardTemplate>
  );
}

export default function NewStockPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading stock form" />}>
      <NewStockContent />
    </Suspense>
  );
}
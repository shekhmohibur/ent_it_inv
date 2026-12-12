// File: src/app/assets/new/page.jsx
// Description: Register New Serialized Asset page.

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
import AssetForm from '@/components/shared/AssetForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Register New Asset',
};

async function NewAssetContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');
  if (session.role !== 'ADMIN') redirect('/assets');

  await ensureDefaultCategories();

  const [settings, categories, stockItems] = await Promise.all([
    getSiteSettings(),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.stockItem.findMany({
      orderBy: [{ category: { name: 'asc' } }, { name: 'asc' }],
      include: { category: { select: { id: true, name: true } } },
    }),
  ]);

  return (
    <DashboardTemplate user={session} settings={settings}>
      <div className="w-full space-y-5">
        <div>
          <Link
            href="/assets"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Assets
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Register Serialized Asset
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Assign an Asset Tag and Serial Number to track individual IT equipment.
          </p>
        </div>

        <AssetForm
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          stockItems={stockItems.map((s) => ({
            id: s.id,
            name: s.name,
            categoryId: s.categoryId,
            category: s.category,
            specs: s.specs,
            totalQty: s.totalQty,
            lastUnitPrice: s.lastUnitPrice,
          }))}
        />
      </div>
    </DashboardTemplate>
  );
}

export default function NewAssetPage() {
  return (
    <Suspense fallback={<LoadingScreen title="Loading asset registration" />}>
      <NewAssetContent />
    </Suspense>
  );
}
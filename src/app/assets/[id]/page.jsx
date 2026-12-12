// File: src/app/assets/[id]/page.jsx
// Description: View and edit an individual serialized asset.

import { Suspense } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { connection } from 'next/server';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import DashboardTemplate from '@/templates/DashboardTemplate';
import AssetForm from '@/components/shared/AssetForm';
import LoadingScreen from '@/components/reusable/LoadingScreen';

export const metadata = {
  title: 'Asset Details',
};

async function AssetDetailContent({ params }) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) redirect('/login');

  const { id } = await params;

  const [settings, asset, categories] = await Promise.all([
    getSiteSettings(),
    prisma.asset.findUnique({
      where: { id },
      include: { category: { select: { id: true, name: true } } },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ]);

  if (!asset) notFound();

  const serializedAsset = {
    ...asset,
    purchaseDate: asset.purchaseDate.toISOString(),
    warrantyExpiry: asset.warrantyExpiry ? asset.warrantyExpiry.toISOString() : null,
    createdAt: asset.createdAt.toISOString(),
    updatedAt: asset.updatedAt.toISOString(),
  };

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
          <p className="mt-1 font-mono text-xs font-bold text-primary sm:text-sm">
            {asset.assetTag}
          </p>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {asset.name}
          </h1>
        </div>

        <AssetForm
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          initialAsset={serializedAsset}
        />
      </div>
    </DashboardTemplate>
  );
}

export default function AssetDetailPage({ params }) {
  return (
    <Suspense fallback={<LoadingScreen title="Loading asset details" />}>
      <AssetDetailContent params={params} />
    </Suspense>
  );
}
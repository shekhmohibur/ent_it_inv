// File: src/components/shared/AssetsManager.jsx
// Description: Full-width Serialized Assets table with status tabs, category filter, and view/edit/delete actions.

'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/components/reusable/Button';

const STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'AVAILABLE', label: 'Available' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'IN_REPAIR', label: 'In Repair' },
  { key: 'RETIRED', label: 'Retired' },
];

function getStatusBadgeClass(status) {
  switch (status) {
    case 'AVAILABLE':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    case 'ASSIGNED':
      return 'border-primary/30 bg-primary/10 text-primary';
    case 'IN_REPAIR':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400';
    case 'RETIRED':
      return 'border-danger/30 bg-danger/10 text-danger';
    default:
      return 'border-border bg-secondary text-muted';
  }
}

// Component: AssetsManager
export default function AssetsManager({
  initialAssets = [],
  categories = [],
  isAdmin = false,
}) {
  const router = useRouter();
  const [assets, setAssets] = useState(initialAssets);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setAssets(initialAssets);
  }, [initialAssets]);

  const counts = useMemo(() => {
    return assets.reduce(
      (acc, a) => {
        acc.ALL += 1;
        if (acc[a.status] !== undefined) acc[a.status] += 1;
        return acc;
      },
      { ALL: 0, AVAILABLE: 0, ASSIGNED: 0, IN_REPAIR: 0, RETIRED: 0 }
    );
  }, [assets]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && a.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.assetTag.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.serialNumber.toLowerCase().includes(q) ||
        a.category.name.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q)
      );
    });
  }, [assets, statusFilter, categoryFilter, searchQuery]);

  const handleDelete = async (asset) => {
    if (!window.confirm(`Delete asset ${asset.assetTag} (${asset.name})?`)) return;
    setBusyId(asset.id);
    setError('');
    try {
      const res = await fetch(`/api/assets/${asset.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to delete asset.');
        return;
      }
      setAssets((prev) => prev.filter((a) => a.id !== asset.id));
      router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Serialized IT Assets
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Track individual hardware units by asset tag, serial number, warranty, and status.
          </p>
        </div>

        {isAdmin && (
          <Link href="/assets/new">
            <Button type="button" variant="primary" size="md">
              + Register Asset
            </Button>
          </Link>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  statusFilter === tab.key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background text-muted hover:bg-surface-hover hover:text-foreground'
                }`}
              >
                {tab.label} ({counts[tab.key]})
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-lg border border-border bg-input px-3 text-xs text-foreground focus:border-primary focus:outline-none sm:text-sm"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tag, serial, model..."
              className="h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none sm:w-64 sm:text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-background/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-4 py-3">Asset Tag &amp; Model</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Serial No</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Condition</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs sm:text-sm">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
                    No assets found matching the current filters.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const isBusy = busyId === asset.id;

                  return (
                    <tr key={asset.id} className="hover:bg-surface-hover/60">
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/assets/${asset.id}`}
                          className="font-mono text-xs font-semibold text-primary hover:underline"
                        >
                          {asset.assetTag}
                        </Link>
                        <p className="font-semibold text-foreground">{asset.name}</p>
                      </td>

                      <td className="px-4 py-3.5 text-foreground">
                        {asset.category.name}
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs text-muted">
                        {asset.serialNumber || '—'}
                      </td>

                      <td className="px-4 py-3.5 text-foreground">
                        {asset.location || '—'}
                      </td>

                      <td className="px-4 py-3.5 text-xs font-medium text-muted">
                        {asset.condition}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                            asset.status
                          )}`}
                        >
                          {asset.status.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/assets/${asset.id}`}
                            title="View / Edit Asset"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </Link>

                          {isAdmin && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDelete(asset)}
                              title="Delete Asset"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 disabled:opacity-50"
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                                <path d="M3 6h18" />
                                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
// File: src/components/shared/PurchasesManager.jsx
// Description: Full-width Purchase Orders list with status filters, linked requisition badges, and quick Receive/Delete actions.

'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/components/reusable/Button';

const STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'ORDERED', label: 'Ordered' },
  { key: 'RECEIVED', label: 'Received' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

function getStatusBadgeClass(status) {
  switch (status) {
    case 'RECEIVED':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    case 'ORDERED':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400';
    case 'CANCELLED':
      return 'border-danger/30 bg-danger/10 text-danger';
    default:
      return 'border-border bg-secondary text-muted';
  }
}

// Component: PurchasesManager
export default function PurchasesManager({ initialOrders = [] }) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  const counts = useMemo(() => {
    return orders.reduce(
      (acc, po) => {
        acc.ALL += 1;
        if (acc[po.status] !== undefined) acc[po.status] += 1;
        return acc;
      },
      { ALL: 0, ORDERED: 0, RECEIVED: 0, CANCELLED: 0 }
    );
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((po) => {
      if (statusFilter !== 'ALL' && po.status !== statusFilter) return false;
      if (!q) return true;
      return (
        po.poNo.toLowerCase().includes(q) ||
        po.vendorName.toLowerCase().includes(q) ||
        (po.requisition?.reqNo || '').toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const markReceived = async (po) => {
    setBusyId(po.id);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/purchases/${po.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'RECEIVED' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update purchase order.');
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === po.id ? { ...o, status: 'RECEIVED' } : o))
      );
      setSuccess(`${po.poNo} marked as RECEIVED.`);
      router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteOrder = async (po) => {
    if (!window.confirm(`Delete ${po.poNo}? Linked requisition quantities will be restored.`)) {
      return;
    }
    setBusyId(po.id);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/purchases/${po.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to delete purchase order.');
        return;
      }
      setOrders((prev) => prev.filter((o) => o.id !== po.id));
      setSuccess(`${po.poNo} deleted.`);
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
            Purchase Orders
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Manage vendor purchases, partial requisition fulfillments, and deliveries.
          </p>
        </div>

        <Link href="/purchases/new">
          <Button type="button" variant="primary" size="md">
            + New Purchase Order
          </Button>
        </Link>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:text-sm">
          {success}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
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

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search PO no, vendor, or Req no..."
            className="h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none sm:w-72 sm:text-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-background/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-4 py-3">PO No &amp; Vendor</th>
                <th className="px-4 py-3">Linked Requisition</th>
                <th className="px-4 py-3">Items / Units</th>
                <th className="px-4 py-3">Total Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs sm:text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted">
                    No purchase orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((po) => {
                  const totalUnits = (po.items || []).reduce((s, i) => s + i.quantity, 0);
                  const totalCost = (po.items || []).reduce(
                    (s, i) => s + i.quantity * i.unitPrice,
                    0
                  );
                  const isBusy = busyId === po.id;

                  return (
                    <tr key={po.id} className="hover:bg-surface-hover/60">
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/purchases/${po.id}`}
                          className="font-mono text-xs font-semibold text-primary hover:underline"
                        >
                          {po.poNo}
                        </Link>
                        <p className="font-semibold text-foreground">{po.vendorName}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        {po.requisition ? (
                          <Link
                            href={`/requisitions/${po.requisition.id}`}
                            className="font-mono text-xs font-semibold text-primary hover:underline"
                          >
                            {po.requisition.reqNo}
                          </Link>
                        ) : (
                          <span className="text-xs text-muted">Direct Purchase</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">
                          {po.items?.length || 0} item(s)
                        </p>
                        <p className="text-xs text-muted">{totalUnits} unit(s)</p>
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-foreground">
                        {totalCost.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                            po.status
                          )}`}
                        >
                          {po.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/purchases/${po.id}`}
                            title="View Purchase Order"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </Link>

                          {po.status === 'ORDERED' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => markReceived(po)}
                              title="Mark as Received"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 disabled:opacity-50"
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-4 w-4">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => deleteOrder(po)}
                            title="Delete Purchase Order"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 disabled:opacity-50"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="M3 6h18" />
                              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                            </svg>
                          </button>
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
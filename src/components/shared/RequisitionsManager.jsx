// File: src/components/shared/RequisitionsManager.jsx
// Description: Full-width Requisitions table displaying multi-item summaries and linking to New, View, and Edit pages.

'use client';

import Link from 'next/link';
import Button from '@/components/reusable/Button';
import useRequisitions from '@/hooks/useRequisitions';
import { getRequisitionSummary } from '@/lib/requisitionItems';

const STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'FULFILLED', label: 'Fulfilled' },
  { key: 'REJECTED', label: 'Rejected' },
];

// Function: getStatusBadgeClass
function getStatusBadgeClass(status) {
  switch (status) {
    case 'APPROVED':
      return 'border-primary/30 bg-primary/10 text-primary';
    case 'FULFILLED':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    case 'PENDING':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400';
    case 'REJECTED':
      return 'border-danger/30 bg-danger/10 text-danger';
    default:
      return 'border-border bg-secondary text-muted';
  }
}

// Function: getPriorityBadgeClass
function getPriorityBadgeClass(priority) {
  switch (priority) {
    case 'URGENT':
      return 'text-danger font-bold';
    case 'HIGH':
      return 'text-amber-600 dark:text-amber-400 font-semibold';
    default:
      return 'text-muted font-medium';
  }
}

// Component: RequisitionsManager
export default function RequisitionsManager({
  initialRequisitions = [],
  currentUserRole = 'USER',
  currentUserId,
}) {
  const isAdmin = currentUserRole === 'ADMIN';

  const {
    filteredRequisitions,
    counts,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    busyId,
    serverError,
    successMessage,
    deleteRequisition,
  } = useRequisitions(initialRequisitions);

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Requisition &amp; Approval
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            {isAdmin
              ? 'Review, approve, and track multi-item IT requisitions across departments.'
              : 'Submit multi-item IT equipment requests and track their approval status.'}
          </p>
        </div>

        <Link href="/requisitions/new">
          <Button type="button" variant="primary" size="md">
            + New Requisition
          </Button>
        </Link>
      </div>

      {/* Feedback Alerts */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
        >
          {serverError}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:text-sm"
        >
          {successMessage}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Total Requests</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{counts.ALL}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Pending Approval</p>
          <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {counts.PENDING}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Approved</p>
          <p className="mt-1 text-2xl font-bold text-primary">{counts.APPROVED}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Fulfilled</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {counts.FULFILLED}
          </p>
        </div>
      </div>

      {/* Table Card */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background text-muted hover:bg-surface-hover hover:text-foreground'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="ml-1 opacity-75">({counts[tab.key]})</span>
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search req no, item, or requester..."
            aria-label="Filter requisitions"
            className="h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20 sm:w-72 sm:text-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-background/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-4 py-3">Req No &amp; Items</th>
                <th className="px-4 py-3">Lines / Total Qty</th>
                <th className="px-4 py-3">Requester</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs sm:text-sm">
              {filteredRequisitions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted">
                    No requisitions found.
                  </td>
                </tr>
              ) : (
                filteredRequisitions.map((req) => {
                  const isBusy = busyId === req.id;
                  const canEdit =
                    isAdmin ||
                    (req.requesterId === currentUserId && req.status === 'PENDING');
                  const canDelete = canEdit;
                  const { headline, totalUnits } = getRequisitionSummary(req.items);
                  const lineCount = req.items?.length || 0;

                  return (
                    <tr
                      key={req.id}
                      className="transition-colors hover:bg-surface-hover/60"
                    >
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/requisitions/${req.id}`}
                          className="font-mono text-xs font-semibold text-primary hover:underline"
                        >
                          {req.reqNo}
                        </Link>
                        <p className="font-semibold text-foreground">{headline}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">
                          {lineCount} item{lineCount === 1 ? '' : 's'}
                        </p>
                        <p className="text-xs text-muted">Total Qty: {totalUnits}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">
                          {req.requester?.fullName || 'Unknown'}
                        </p>
                        <p className="text-xs text-muted">
                          {req.department || req.requester?.idNo || '—'}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={`text-xs ${getPriorityBadgeClass(req.priority)}`}>
                          {req.priority}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                            req.status
                          )}`}
                        >
                          {req.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/requisitions/${req.id}`}
                            title={isAdmin ? 'View & Review' : 'View details'}
                            aria-label={`View ${req.reqNo}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4 w-4"
                              aria-hidden="true"
                            >
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </Link>

                          {canEdit && (
                            <Link
                              href={`/requisitions/${req.id}/edit`}
                              title="Edit requisition"
                              aria-label={`Edit ${req.reqNo}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-4 w-4"
                                aria-hidden="true"
                              >
                                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                                <path d="m15 5 4 4" />
                              </svg>
                            </Link>
                          )}

                          {canDelete && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => deleteRequisition(req)}
                              title="Delete requisition"
                              aria-label={`Delete ${req.reqNo}`}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 disabled:opacity-50 transition-colors"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-4 w-4"
                                aria-hidden="true"
                              >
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
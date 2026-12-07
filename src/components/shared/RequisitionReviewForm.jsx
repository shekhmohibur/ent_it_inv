// File: src/components/shared/RequisitionReviewForm.jsx
// Description: Admin approval/rejection/fulfillment decision card rendered on the Requisition View page.

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/reusable/Button';

// Component: RequisitionReviewForm
export default function RequisitionReviewForm({ requisition }) {
  const router = useRouter();
  const [status, setStatus] = useState(
    requisition.status === 'APPROVED' ? 'FULFILLED' : 'APPROVED'
  );
  const [remarks, setRemarks] = useState(requisition.remarks || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Handler: handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const res = await fetch(`/api/requisitions/${requisition.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, remarks }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to update requisition.');
        return;
      }
      router.refresh();
      router.push('/requisitions');
      router.refresh();
    } catch {
      setError('Network error. Could not submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4"
    >
      <div>
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          Administrative Decision
        </h2>
        <p className="mt-0.5 text-xs text-muted sm:text-sm">
          Approve, reject, or mark this requisition as fulfilled.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="review-status"
            className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
          >
            Decision
          </label>
          <select
            id="review-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="APPROVED">Approve</option>
            <option value="REJECTED">Reject</option>
            <option value="FULFILLED">Mark as Fulfilled</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="review-remarks"
            className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
          >
            Reviewer Remarks
          </label>
          <input
            id="review-remarks"
            type="text"
            placeholder="Optional approval notes or rejection reason..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20"
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
          {isSubmitting ? 'Updating...' : 'Confirm Decision'}
        </Button>
      </div>
    </form>
  );
}
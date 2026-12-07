// File: src/components/shared/RequisitionModals.jsx
// Description: Create, View, and Admin Review modals for the Requisition & Approval workflow.

'use client';

import { useState, useEffect } from 'react';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';

const CATEGORIES = [
  'Laptop',
  'Desktop',
  'Monitor',
  'Networking',
  'Printer / Scanner',
  'Peripheral',
  'Software License',
  'Other',
];

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

// Component: CreateRequisitionModal
export function CreateRequisitionModal({
  isOpen,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    title: '',
    category: 'Laptop',
    quantity: 1,
    priority: 'MEDIUM',
    department: '',
    justification: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    setForm({
      title: '',
      category: 'Laptop',
      quantity: 1,
      priority: 'MEDIUM',
      department: '',
      justification: '',
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-border pb-3.5">
          <h2 className="text-base font-bold text-foreground sm:text-lg">
            New Requisition Request
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Submit an IT hardware or software request for administrative approval.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2 text-xs font-medium text-danger"
            >
              {error}
            </div>
          )}

          <Input
            id="req-title"
            name="title"
            label="Item / Requirement Title"
            type="text"
            placeholder="e.g. Dell Latitude 5540 Laptop"
            required
            value={form.title}
            onChange={handleChange}
          />

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="req-category"
                className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
              >
                Category
              </label>
              <select
                id="req-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <Input
              id="req-quantity"
              name="quantity"
              label="Quantity"
              type="number"
              min="1"
              required
              value={form.quantity}
              onChange={handleChange}
            />

            <div>
              <label
                htmlFor="req-priority"
                className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
              >
                Priority
              </label>
              <select
                id="req-priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            id="req-department"
            name="department"
            label="Department"
            type="text"
            placeholder="e.g. Accounts, Merchandising, IT"
            value={form.department}
            onChange={handleChange}
          />

          <div>
            <label
              htmlFor="req-justification"
              className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
            >
              Business Justification
            </label>
            <textarea
              id="req-justification"
              name="justification"
              rows={3}
              placeholder="Explain why this item is needed..."
              value={form.justification}
              onChange={handleChange}
              className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Component: ViewRequisitionModal
export function ViewRequisitionModal({ requisition, onClose }) {
  if (!requisition) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-border pb-3.5">
          <p className="font-mono text-xs font-semibold text-primary">
            {requisition.reqNo}
          </p>
          <h2 className="mt-0.5 text-base font-bold text-foreground sm:text-lg">
            {requisition.title}
          </h2>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:text-sm">
          <div className="rounded-xl border border-border bg-background p-3">
            <dt className="text-[11px] font-semibold uppercase text-muted">Category</dt>
            <dd className="mt-1 font-medium text-foreground">{requisition.category}</dd>
          </div>
          <div className="rounded-xl border border-border bg-background p-3">
            <dt className="text-[11px] font-semibold uppercase text-muted">Quantity</dt>
            <dd className="mt-1 font-medium text-foreground">{requisition.quantity}</dd>
          </div>
          <div className="rounded-xl border border-border bg-background p-3">
            <dt className="text-[11px] font-semibold uppercase text-muted">Priority</dt>
            <dd className="mt-1 font-medium text-foreground">{requisition.priority}</dd>
          </div>
          <div className="rounded-xl border border-border bg-background p-3">
            <dt className="text-[11px] font-semibold uppercase text-muted">Status</dt>
            <dd className="mt-1 font-semibold text-foreground">{requisition.status}</dd>
          </div>
          <div className="col-span-2 rounded-xl border border-border bg-background p-3">
            <dt className="text-[11px] font-semibold uppercase text-muted">Requester</dt>
            <dd className="mt-1 font-medium text-foreground">
              {requisition.requester?.fullName} ({requisition.requester?.idNo})
              {requisition.department ? ` • ${requisition.department}` : ''}
            </dd>
          </div>
          {requisition.justification && (
            <div className="col-span-2 rounded-xl border border-border bg-background p-3">
              <dt className="text-[11px] font-semibold uppercase text-muted">Justification</dt>
              <dd className="mt-1 text-foreground">{requisition.justification}</dd>
            </div>
          )}
          {requisition.remarks && (
            <div className="col-span-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
              <dt className="text-[11px] font-semibold uppercase text-primary">
                Reviewer Remarks {requisition.reviewedBy ? `(${requisition.reviewedBy.fullName})` : ''}
              </dt>
              <dd className="mt-1 text-foreground">{requisition.remarks}</dd>
            </div>
          )}
        </dl>

        <div className="mt-5 flex justify-end border-t border-border pt-4">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

// Component: ReviewRequisitionModal (Admin Only)
export function ReviewRequisitionModal({
  requisition,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}) {
  const [status, setStatus] = useState('APPROVED');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!requisition) return;
    setStatus(requisition.status === 'APPROVED' ? 'FULFILLED' : 'APPROVED');
    setRemarks(requisition.remarks || '');
  }, [requisition]);

  if (!requisition) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit(requisition.id, { status, remarks });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-border pb-3.5">
          <h2 className="text-base font-bold text-foreground sm:text-lg">
            Review Requisition
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            {requisition.reqNo} — {requisition.title} (Qty: {requisition.quantity})
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2 text-xs font-medium text-danger"
            >
              {error}
            </div>
          )}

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

          <div>
            <label
              htmlFor="review-remarks"
              className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
            >
              Remarks / Notes
            </label>
            <textarea
              id="review-remarks"
              rows={3}
              placeholder="Optional approval notes or rejection reason..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Updating...' : 'Confirm Decision'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
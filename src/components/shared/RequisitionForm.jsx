// File: src/components/shared/RequisitionForm.jsx
// Description: Full-page Create/Edit form for IT requisitions.

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

// Component: RequisitionForm
export default function RequisitionForm({ requisition = null }) {
  const router = useRouter();
  const isEditing = Boolean(requisition);

  const [form, setForm] = useState({
    title: requisition?.title || '',
    category: requisition?.category || 'Laptop',
    quantity: requisition?.quantity || 1,
    priority: requisition?.priority || 'MEDIUM',
    department: requisition?.department || '',
    justification: requisition?.justification || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Handler: handleChange
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Handler: handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const url = isEditing
      ? `/api/requisitions/${requisition.id}`
      : '/api/requisitions';
    const method = isEditing ? 'PATCH' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to save requisition.');
        return;
      }

      router.push('/requisitions');
      router.refresh();
    } catch {
      setError('Network error. Could not save requisition.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-5"
    >
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

        <Input
          id="req-department"
          name="department"
          label="Department"
          type="text"
          placeholder="e.g. Accounts, Merchandising, IT"
          value={form.department}
          onChange={handleChange}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
          rows={4}
          placeholder="Explain why this item is needed..."
          value={form.justification}
          onChange={handleChange}
          className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20"
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Link href="/requisitions">
          <Button type="button" variant="secondary" size="md" disabled={isSubmitting}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving...'
            : isEditing
              ? 'Save Changes'
              : 'Submit Requisition'}
        </Button>
      </div>
    </form>
  );
}
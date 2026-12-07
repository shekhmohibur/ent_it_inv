// File: src/components/shared/RequisitionForm.jsx
// Description: Full-page Create/Edit form supporting dynamic multiple item rows per requisition.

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

// Function: createEmptyItem
function createEmptyItem() {
  return {
    tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: '',
    category: 'Laptop',
    quantity: 1,
    specs: '',
  };
}

// Component: RequisitionForm
export default function RequisitionForm({ requisition = null }) {
  const router = useRouter();
  const isEditing = Boolean(requisition);

  const [priority, setPriority] = useState(requisition?.priority || 'MEDIUM');
  const [department, setDepartment] = useState(requisition?.department || '');
  const [justification, setJustification] = useState(
    requisition?.justification || ''
  );

  const [items, setItems] = useState(() => {
    if (Array.isArray(requisition?.items) && requisition.items.length > 0) {
      return requisition.items.map((item, idx) => ({
        tempId: item.id || `existing-${idx}`,
        title: item.title || '',
        category: item.category || 'Laptop',
        quantity: item.quantity || 1,
        specs: item.specs || '',
      }));
    }
    return [createEmptyItem()];
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Total units across all item rows
  const totalUnits = items.reduce(
    (sum, item) => sum + (Math.max(1, parseInt(item.quantity, 10) || 1)),
    0
  );

  // Handler: handleAddItem
  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyItem()]);
  };

  // Handler: handleRemoveItem
  const handleRemoveItem = (tempId) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((i) => i.tempId !== tempId) : prev));
  };

  // Handler: handleItemChange
  const handleItemChange = (tempId, field, value) => {
    setItems((prev) =>
      prev.map((item) =>
        item.tempId === tempId ? { ...item, [field]: value } : item
      )
    );
  };

  // Handler: handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const hasBlankTitle = items.some((item) => !item.title.trim());
    if (hasBlankTitle) {
      setError('Please enter an item title for every row or remove unused rows.');
      return;
    }

    setIsSubmitting(true);

    const url = isEditing
      ? `/api/requisitions/${requisition.id}`
      : '/api/requisitions';
    const method = isEditing ? 'PATCH' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priority,
          department,
          justification,
          items: items.map(({ title, category, quantity, specs }) => ({
            title,
            category,
            quantity,
            specs,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to save requisition.');
        return;
      }
      
      router.refresh();
      router.push('/requisitions');
      router.refresh();
    } catch {
      setError('Network error. Could not save requisition.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
        >
          {error}
        </div>
      )}

      {/* Request Metadata Card */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            Request Details
          </h2>
          <p className="mt-0.5 text-xs text-muted sm:text-sm">
            Specify department, urgency, and business justification for this requisition.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            id="req-department"
            name="department"
            label="Department"
            type="text"
            placeholder="e.g. Accounts, Merchandising, IT"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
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
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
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
            rows={3}
            placeholder="Explain why these items are needed..."
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20"
          />
        </div>
      </section>

      {/* Dynamic Multi-Item Card */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground sm:text-lg">
              Requested Items ({items.length} line{items.length === 1 ? '' : 's'},{' '}
              {totalUnits} total unit{totalUnits === 1 ? '' : 's'})
            </h2>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">
              Add one or more hardware/software items under this requisition.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleAddItem}
          >
            + Add Another Item
          </Button>
        </div>

        {/* Item Rows */}
        <div className="space-y-3.5">
          {items.map((item, index) => (
            <div
              key={item.tempId}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Item #{index + 1}
                </span>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.tempId)}
                    className="cursor-pointer text-xs font-semibold text-danger hover:underline"
                  >
                    Remove item
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
                {/* Item Title */}
                <div className="md:col-span-5">
                  <Input
                    id={`item-title-${item.tempId}`}
                    label="Item Name / Model"
                    type="text"
                    placeholder="e.g. Dell Latitude 5540"
                    required
                    value={item.title}
                    onChange={(e) =>
                      handleItemChange(item.tempId, 'title', e.target.value)
                    }
                  />
                </div>

                {/* Category */}
                <div className="md:col-span-3">
                  <label
                    htmlFor={`item-category-${item.tempId}`}
                    className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
                  >
                    Category
                  </label>
                  <select
                    id={`item-category-${item.tempId}`}
                    value={item.category}
                    onChange={(e) =>
                      handleItemChange(item.tempId, 'category', e.target.value)
                    }
                    className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity */}
                <div className="md:col-span-2">
                  <Input
                    id={`item-qty-${item.tempId}`}
                    label="Qty"
                    type="number"
                    min="1"
                    required
                    value={item.quantity}
                    onChange={(e) =>
                      handleItemChange(item.tempId, 'quantity', e.target.value)
                    }
                  />
                </div>

                {/* Specifications / Notes */}
                <div className="md:col-span-2">
                  <Input
                    id={`item-specs-${item.tempId}`}
                    label="Specs / Notes"
                    type="text"
                    placeholder="16GB / 512GB"
                    value={item.specs}
                    onChange={(e) =>
                      handleItemChange(item.tempId, 'specs', e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Submit Footer */}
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
// File: src/components/shared/PurchaseForm.jsx
// Description: Create Purchase Order form supporting partial item selection and partial quantities from a requisition.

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

// Function: createEmptyLine
function createEmptyLine() {
  return {
    tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    requisitionItemId: null,
    selected: true,
    title: '',
    category: 'Laptop',
    approvedQty: null,
    alreadyBought: 0,
    maxQty: null,
    quantity: 1,
    unitPrice: 0,
    specs: '',
  };
}

// Component: PurchaseForm
export default function PurchaseForm({ sourceRequisition = null }) {
  const router = useRouter();

  const [vendorName, setVendorName] = useState('');
  const [vendorPhone, setVendorPhone] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [status, setStatus] = useState('ORDERED');
  const [notes, setNotes] = useState('');

const [items, setItems] = useState(() => {
    if (sourceRequisition?.items?.length) {
      return sourceRequisition.items.map((item) => {
        const approvedQty = Number(item.quantity) || 1;
        const alreadyBought = Number(item.purchasedQty) || 0;
        const remaining = Math.max(0, approvedQty - alreadyBought);

        return {
          tempId: item.id,
          requisitionItemId: item.id,
          selected: remaining > 0,
          title: item.title || 'Requested Item',
          category: item.category || 'Laptop',
          approvedQty,
          alreadyBought,
          maxQty: remaining,
          quantity: remaining > 0 ? remaining : 0,
          unitPrice: 0,
          specs: item.specs || '',
        };
      });
    }
    return [createEmptyLine()];
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Active items to be purchased in this PO
  const activeItems = items.filter(
    (i) => i.selected && (parseInt(i.quantity, 10) || 0) > 0
  );

  const grandTotal = activeItems.reduce(
    (sum, i) =>
      sum + (parseInt(i.quantity, 10) || 0) * (parseFloat(i.unitPrice) || 0),
    0
  );

  // Handler: updateRow
  const updateRow = (tempId, field, value) => {
    setItems((prev) =>
      prev.map((row) => (row.tempId === tempId ? { ...row, [field]: value } : row))
    );
  };

  // Handler: addStandaloneRow
  const addStandaloneRow = () => {
    setItems((prev) => [...prev, createEmptyLine()]);
  };

  // Handler: removeStandaloneRow
  const removeStandaloneRow = (tempId) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((r) => r.tempId !== tempId) : prev));
  };

  // Handler: handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!vendorName.trim()) {
      setError('Vendor / Supplier name is required.');
      return;
    }

    if (activeItems.length === 0) {
      setError('Select at least one item with a purchase quantity of 1 or more.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vendorName,
          vendorPhone,
          invoiceNo,
          status,
          notes,
          requisitionId: sourceRequisition?.id || null,
          items: activeItems.map((i) => ({
            requisitionItemId: i.requisitionItemId,
            title: i.title,
            category: i.category,
            quantity: parseInt(i.quantity, 10) || 1,
            unitPrice: parseFloat(i.unitPrice) || 0,
            specs: i.specs,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create purchase order.');
        return;
      }

      router.refresh();
      router.push('/purchases');
    } catch {
      setError('Network error. Could not create purchase order.');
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

      {/* Linked Requisition Banner */}
      {sourceRequisition && (
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Fulfilling Requisition {sourceRequisition.reqNo}
          </p>
          <p className="mt-1 text-xs text-foreground sm:text-sm">
            Uncheck any items you are <strong>not</strong> buying right now, or lower the{' '}
            <strong>Buy Qty</strong> for partial purchases. Remaining quantities will stay open on{' '}
            <span className="font-mono font-semibold">{sourceRequisition.reqNo}</span> for future Purchase Orders.
          </p>
        </div>
      )}

      {/* Vendor & Order Metadata Card */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          Supplier &amp; Order Details
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="po-vendorName"
            label="Vendor / Supplier Name"
            type="text"
            placeholder="e.g. Star Tech & Engineering"
            required
            value={vendorName}
            onChange={(e) => setVendorName(e.target.value)}
          />

          <Input
            id="po-vendorPhone"
            label="Vendor Contact"
            type="text"
            placeholder="Phone or email"
            value={vendorPhone}
            onChange={(e) => setVendorPhone(e.target.value)}
          />

          <Input
            id="po-invoiceNo"
            label="Invoice / Challan No"
            type="text"
            placeholder="Optional bill reference"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
          />

          <div>
            <label
              htmlFor="po-status"
              className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
            >
              Order Status
            </label>
            <select
              id="po-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="ORDERED">Ordered (Pending Delivery)</option>
              <option value="RECEIVED">Received (Delivered Now)</option>
            </select>
          </div>
        </div>

        <Input
          id="po-notes"
          label="Purchase Notes"
          type="text"
          placeholder="Warranty terms, delivery notes, or partial purchase reason..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </section>

      {/* Purchase Line Items Card */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground sm:text-lg">
              Items to Purchase ({activeItems.length} selected)
            </h2>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">
              Set quantities and unit prices for the items included in this purchase.
            </p>
          </div>

          {!sourceRequisition && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={addStandaloneRow}
            >
              + Add Item
            </Button>
          )}
        </div>

        <div className="space-y-3">
          {items.map((row) => {
            const isFullyPurchasedAlready =
              sourceRequisition && row.maxQty === 0;
            const lineSubtotal =
              (parseInt(row.quantity, 10) || 0) * (parseFloat(row.unitPrice) || 0);

            return (
              <div
                key={row.tempId}
                className={`rounded-xl border p-4 transition-opacity ${
                  isFullyPurchasedAlready
                    ? 'border-border bg-background/40 opacity-55'
                    : row.selected
                      ? 'border-border bg-background'
                      : 'border-border bg-background/50 opacity-65'
                }`}
              >
                {/* Requisition Item Header with Checkbox & Remaining Counter */}
                {sourceRequisition ? (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        disabled={isFullyPurchasedAlready}
                        onChange={(e) =>
                          updateRow(row.tempId, 'selected', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <span className="text-xs font-bold text-foreground sm:text-sm">
                        {row.title}
                      </span>
                      <span className="rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted">
                        {row.category}
                      </span>
                    </label>

                    <div className="flex items-center gap-3 text-xs text-muted">
                      <span>Approved: {row.approvedQty}</span>
                      <span>Bought: {row.alreadyBought}</span>
                      <span className="font-semibold text-primary">
                        Remaining: {row.maxQty}
                      </span>
                    </div>
                  </div>
                ) : (
                  items.length > 1 && (
                    <div className="mb-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeStandaloneRow(row.tempId)}
                        className="cursor-pointer text-xs font-semibold text-danger hover:underline"
                      >
                        Remove row
                      </button>
                    </div>
                  )
                )}

                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
                  {!sourceRequisition && (
                    <>
                      <div className="md:col-span-4">
                        <Input
                          id={`po-title-${row.tempId}`}
                          label="Item Name / Model"
                          type="text"
                          required
                          value={row.title}
                          onChange={(e) =>
                            updateRow(row.tempId, 'title', e.target.value)
                          }
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label
                          htmlFor={`po-cat-${row.tempId}`}
                          className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
                        >
                          Category
                        </label>
                        <select
                          id={`po-cat-${row.tempId}`}
                          value={row.category}
                          onChange={(e) =>
                            updateRow(row.tempId, 'category', e.target.value)
                          }
                          className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  <div className={sourceRequisition ? 'md:col-span-3' : 'md:col-span-2'}>
                    <Input
                      id={`po-qty-${row.tempId}`}
                      label="Buy Qty"
                      type="number"
                      min={row.selected ? 1 : 0}
                      max={row.maxQty ?? undefined}
                      disabled={!row.selected || isFullyPurchasedAlready}
                      value={row.quantity}
                      onChange={(e) =>
                        updateRow(row.tempId, 'quantity', e.target.value)
                      }
                    />
                  </div>

                  <div className={sourceRequisition ? 'md:col-span-3' : 'md:col-span-2'}>
                    <Input
                      id={`po-price-${row.tempId}`}
                      label="Unit Price"
                      type="number"
                      min="0"
                      step="0.01"
                      disabled={!row.selected || isFullyPurchasedAlready}
                      value={row.unitPrice}
                      onChange={(e) =>
                        updateRow(row.tempId, 'unitPrice', e.target.value)
                      }
                    />
                  </div>

                  <div className={sourceRequisition ? 'md:col-span-4' : 'md:col-span-2'}>
                    <Input
                      id={`po-specs-${row.tempId}`}
                      label="Specs / Notes"
                      type="text"
                      disabled={!row.selected || isFullyPurchasedAlready}
                      value={row.specs}
                      onChange={(e) =>
                        updateRow(row.tempId, 'specs', e.target.value)
                      }
                    />
                  </div>

                  {sourceRequisition && (
                    <div className="flex flex-col justify-end md:col-span-2 md:text-right">
                      <span className="text-[11px] font-medium text-muted">
                        Line Total
                      </span>
                      <span className="h-10 leading-10 text-sm font-bold text-foreground">
                        {lineSubtotal.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Grand Total Footer */}
        <div className="flex items-center justify-end border-t border-border pt-3 text-sm sm:text-base">
          <span className="mr-3 font-medium text-muted">Estimated Total:</span>
          <span className="text-lg font-bold text-foreground">
            {grandTotal.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>
      </section>

      {/* Actions Footer */}
      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Link href={sourceRequisition ? `/requisitions/${sourceRequisition.id}` : '/purchases'}>
          <Button type="button" variant="secondary" size="md" disabled={isSubmitting}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
          {isSubmitting ? 'Creating PO...' : 'Create Purchase Order'}
        </Button>
      </div>
    </form>
  );
}
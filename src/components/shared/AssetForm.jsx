// File: src/components/shared/AssetForm.jsx
// Description: Full-page form to register or edit a serialized IT asset linked to Stock Inventory.

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';

// Component: AssetForm
export default function AssetForm({
  categories = [],
  stockItems = [],
  initialAsset = null,
}) {
  const router = useRouter();
  const isEditing = Boolean(initialAsset);

  const [form, setForm] = useState({
    stockItemId: initialAsset?.stockItemId || '',
    assetTag: initialAsset?.assetTag || '',
    serialNumber: initialAsset?.serialNumber || '',
    name: initialAsset?.name || '',
    categoryId: initialAsset?.categoryId || categories[0]?.id || '',
    specs: initialAsset?.specs || '',
    purchaseCost: initialAsset?.purchaseCost ?? 0,
    purchaseDate: initialAsset?.purchaseDate
      ? initialAsset.purchaseDate.slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    warrantyExpiry: initialAsset?.warrantyExpiry
      ? initialAsset.warrantyExpiry.slice(0, 10)
      : '',
    status: initialAsset?.status || 'AVAILABLE',
    condition: initialAsset?.condition || 'NEW',
    location: initialAsset?.location || 'IT Store',
    notes: initialAsset?.notes || '',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Auto-populate fields when picking a Stock Item
  const handleSelectStockItem = (stockId) => {
    const selected = stockItems.find((s) => s.id === stockId);
    if (!selected) {
      setForm((prev) => ({ ...prev, stockItemId: '' }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      stockItemId: selected.id,
      name: selected.name,
      categoryId: selected.categoryId,
      specs: selected.specs || prev.specs,
      purchaseCost: selected.lastUnitPrice || prev.purchaseCost,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      const endpoint = isEditing
        ? `/api/assets/${initialAsset.id}`
        : '/api/assets';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save asset.');
        return;
      }

      router.refresh();
      router.push('/assets');
    } catch {
      setError('Network error. Could not save asset.');
    } finally {
      setIsSaving(false);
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

      {/* Link from Stock Inventory */}
      {!isEditing && stockItems.length > 0 && (
        <section className="rounded-2xl border border-primary/25 bg-primary/5 p-5 sm:p-6">
          <label
            htmlFor="asset-stock-source"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-primary"
          >
            Auto-Fill from Stock Inventory (Optional)
          </label>
          <select
            id="asset-stock-source"
            value={form.stockItemId}
            onChange={(e) => handleSelectStockItem(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">— Register standalone asset (not linked to stock) —</option>
            {stockItems.map((s) => (
              <option key={s.id} value={s.id}>
                [{s.category.name}] {s.name} — {s.totalQty} in stock
              </option>
            ))}
          </select>
        </section>
      )}

      {/* Core Identification */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          Hardware Identification
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            id="asset-name"
            label="Asset Name / Model"
            type="text"
            placeholder="e.g. Dell Latitude 5440"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <div>
            <label
              htmlFor="asset-category"
              className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
            >
              Category
            </label>
            <select
              id="asset-category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="asset-tag"
            label="Asset Tag (Auto if blank)"
            type="text"
            placeholder="e.g. AST-2026-1001"
            disabled={isEditing}
            value={form.assetTag}
            onChange={(e) => setForm({ ...form, assetTag: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            id="asset-serial"
            label="Manufacturer Serial Number"
            type="text"
            placeholder="e.g. SN-9X82K10"
            value={form.serialNumber}
            onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
          />

          <div>
            <label
              htmlFor="asset-status"
              className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
            >
              Lifecycle Status
            </label>
            <select
              id="asset-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="AVAILABLE">Available (In Store)</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_REPAIR">In Repair</option>
              <option value="RETIRED">Retired / Disposed</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="asset-condition"
              className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
            >
              Physical Condition
            </label>
            <select
              id="asset-condition"
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="NEW">New</option>
              <option value="GOOD">Good</option>
              <option value="FAIR">Fair</option>
              <option value="DAMAGED">Damaged</option>
            </select>
          </div>
        </div>

        <Input
          id="asset-specs"
          label="Technical Specifications"
          type="text"
          placeholder="CPU, RAM, Storage, MAC Address, etc."
          value={form.specs}
          onChange={(e) => setForm({ ...form, specs: e.target.value })}
        />
      </section>

      {/* Financial, Warranty & Location */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          Warranty &amp; Location
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            id="asset-cost"
            label="Purchase Cost"
            type="number"
            min="0"
            step="0.01"
            value={form.purchaseCost}
            onChange={(e) => setForm({ ...form, purchaseCost: e.target.value })}
          />

          <Input
            id="asset-purchase-date"
            label="Purchase Date"
            type="date"
            value={form.purchaseDate}
            onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
          />

          <Input
            id="asset-warranty"
            label="Warranty Expiry"
            type="date"
            value={form.warrantyExpiry}
            onChange={(e) => setForm({ ...form, warrantyExpiry: e.target.value })}
          />

          <Input
            id="asset-location"
            label="Current Location / Room"
            type="text"
            placeholder="e.g. HQ Floor 3 / IT Store"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>

        <Input
          id="asset-notes"
          label="Additional Notes"
          type="text"
          placeholder="Optional remarks..."
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </section>

      <div className="flex justify-end gap-2.5 border-t border-border pt-4">
        <Link href="/assets">
          <Button type="button" variant="secondary" size="md" disabled={isSaving}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="primary" size="md" disabled={isSaving}>
          {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Register Asset'}
        </Button>
      </div>
    </form>
  );
}
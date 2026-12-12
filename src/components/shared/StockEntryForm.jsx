// File: src/components/shared/StockEntryForm.jsx
// Description: Full-page form to add categorized opening stock items.

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';

export default function StockEntryForm({ categories = [] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    categoryId: categories[0]?.id || '',
    quantity: 1,
    minStockLevel: 2,
    unitPrice: 0,
    specs: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      const res = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save stock item.');
        return;
      }
      router.refresh();
      router.push('/stock');
    } catch {
      setError('Network error.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-4"
    >
      {error && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          id="stock-name"
          label="Item Name / Model"
          type="text"
          placeholder="e.g. HP ProBook 450 G10"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <div>
          <label
            htmlFor="stock-category"
            className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
          >
            Category
          </label>
          <select
            id="stock-category"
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
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Input
          id="stock-qty"
          label="Quantity to Add"
          type="number"
          min="1"
          required
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
        />

        <Input
          id="stock-min"
          label="Low Stock Alert Threshold"
          type="number"
          min="0"
          value={form.minStockLevel}
          onChange={(e) => setForm({ ...form, minStockLevel: e.target.value })}
        />

        <Input
          id="stock-price"
          label="Estimated Unit Price"
          type="number"
          min="0"
          step="0.01"
          value={form.unitPrice}
          onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
        />
      </div>

      <Input
        id="stock-specs"
        label="Specifications / Notes"
        type="text"
        placeholder="e.g. Core i7, 16GB RAM, 512GB NVMe"
        value={form.specs}
        onChange={(e) => setForm({ ...form, specs: e.target.value })}
      />

      <div className="flex justify-end gap-2.5 border-t border-border pt-4">
        <Link href="/stock">
          <Button type="button" variant="secondary" size="md" disabled={isSaving}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="primary" size="md" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Add to Stock'}
        </Button>
      </div>
    </form>
  );
}
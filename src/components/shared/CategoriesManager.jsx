// File: src/components/shared/CategoriesManager.jsx
// Description: Manage stock & requisition categories with SKU and unit counts.

'use client';

import { useState, useEffect } from 'react';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';

export default function CategoriesManager({ initialCategories = [] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to create category.');
        return;
      }
      setCategories((prev) =>
        [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name))
      );
      setName('');
      setDescription('');
      setSuccess(data.message || 'Category created.');
    } catch {
      setError('Network error.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`/api/categories/${cat.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to delete category.');
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      setSuccess('Category deleted.');
    } catch {
      setError('Network error.');
    }
  };

  return (
    <div className="w-full space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Inventory Categories
        </h1>
        <p className="mt-1 text-xs text-muted sm:text-sm">
          Organize stock items, requisitions, and purchases into standardized categories.
        </p>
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

      {/* Add Category Card */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
      >
        <h2 className="mb-3 text-base font-semibold text-foreground">
          Add New Category
        </h2>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
          <div className="md:col-span-4">
            <Input
              id="cat-name"
              label="Category Name"
              type="text"
              placeholder="e.g. UPS & Power"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="md:col-span-6">
            <Input
              id="cat-desc"
              label="Description"
              type="text"
              placeholder="Optional description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex items-end md:col-span-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isSaving}
              className="w-full"
            >
              {isSaving ? 'Adding...' : '+ Add'}
            </Button>
          </div>
        </div>
      </form>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((cat) => (
          <article
            key={cat.id}
            className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-foreground">{cat.name}</h3>
                {cat.skuCount === 0 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    title="Delete empty category"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted">
                {cat.description || 'No description provided.'}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
              <span>
                <strong className="text-foreground">{cat.skuCount}</strong> item type(s)
              </span>
              <span>
                <strong className="text-foreground">{cat.availableUnits}</strong> / {cat.totalUnits} units available
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
// File: src/components/shared/StockManager.jsx
// Description: Categorized Stock Inventory overview with category filter cards and stock health indicators.

'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Button from '@/components/reusable/Button';

// Component: StockManager
export default function StockManager({
  initialItems = [],
  categories = [],
  isAdmin = false,
}) {
  const [items, setItems] = useState(initialItems);
  const [selectedCategoryId, setSelectedCategoryId] = useState('ALL');
  const [healthFilter, setHealthFilter] = useState('ALL'); // ALL | IN_STOCK | LOW | OUT
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  // Category-level aggregation cards
  const categoryStats = useMemo(() => {
    return categories.map((cat) => {
      const catItems = items.filter((i) => i.categoryId === cat.id);
      const totalUnits = catItems.reduce((s, i) => s + i.totalQty, 0);
      const availableUnits = catItems.reduce(
        (s, i) => s + Math.max(0, i.totalQty - i.allocatedQty),
        0
      );
      return {
        ...cat,
        skuCount: catItems.length,
        totalUnits,
        availableUnits,
      };
    });
  }, [categories, items]);

  // Overall KPI metrics
  const totals = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        const available = Math.max(0, item.totalQty - item.allocatedQty);
        acc.totalUnits += item.totalQty;
        acc.availableUnits += available;
        acc.allocatedUnits += item.allocatedQty;
        if (available === 0) acc.outOfStock += 1;
        else if (available <= item.minStockLevel) acc.lowStock += 1;
        return acc;
      },
      {
        totalUnits: 0,
        availableUnits: 0,
        allocatedUnits: 0,
        lowStock: 0,
        outOfStock: 0,
      }
    );
  }, [items]);

  // Filtered stock table rows
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (
        selectedCategoryId !== 'ALL' &&
        item.categoryId !== selectedCategoryId
      ) {
        return false;
      }

      const available = Math.max(0, item.totalQty - item.allocatedQty);
      if (healthFilter === 'OUT' && available !== 0) return false;
      if (
        healthFilter === 'LOW' &&
        !(available > 0 && available <= item.minStockLevel)
      ) {
        return false;
      }
      if (healthFilter === 'IN_STOCK' && available <= item.minStockLevel) {
        return false;
      }

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.name.toLowerCase().includes(q) ||
        item.specs.toLowerCase().includes(q)
      );
    });
  }, [items, selectedCategoryId, healthFilter, searchQuery]);

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Categorized Stock Inventory
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Real-time stock balances automatically updated from received Purchase Orders.
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/categories">
              <Button type="button" variant="secondary" size="md">
                Manage Categories
              </Button>
            </Link>
            <Link href="/stock/new">
              <Button type="button" variant="primary" size="md">
                + Add Opening Stock
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Total Stock Units</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {totals.totalUnits}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Available to Assign</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {totals.availableUnits}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Low Stock Items</p>
          <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {totals.lowStock}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Out of Stock</p>
          <p className="mt-1 text-2xl font-bold text-danger">
            {totals.outOfStock}
          </p>
        </div>
      </div>

      {/* Category Filter Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Filter by Category
          </h2>
          {selectedCategoryId !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedCategoryId('ALL')}
              className="cursor-pointer text-xs font-semibold text-primary hover:underline"
            >
              Show All Categories
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categoryStats.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedCategoryId(isSelected ? 'ALL' : cat.id)
                }
                className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-primary bg-primary/10 shadow-sm'
                    : 'border-border bg-surface hover:border-primary/40 hover:bg-surface-hover/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                    {cat.name}
                  </p>
                  <span className="rounded-full bg-background px-2 py-0.5 text-[11px] font-semibold text-muted">
                    {cat.skuCount} SKU{cat.skuCount === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between text-xs text-muted">
                  <span>
                    Available:{' '}
                    <strong className="text-foreground">
                      {cat.availableUnits}
                    </strong>
                  </span>
                  <span>Total: {cat.totalUnits}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Stock Table Card */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'ALL', label: 'All Items' },
              { key: 'IN_STOCK', label: 'Healthy Stock' },
              { key: 'LOW', label: 'Low Stock' },
              { key: 'OUT', label: 'Out of Stock' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setHealthFilter(tab.key)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  healthFilter === tab.key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background text-muted hover:bg-surface-hover hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search item, category, or specs..."
            className="h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none sm:w-72 sm:text-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-background/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-4 py-3">Item Name / Model</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Specs / Notes</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Allocated</th>
                <th className="px-4 py-3 text-right">Available</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs sm:text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
                    No stock items match the selected category or filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const available = Math.max(0, item.totalQty - item.allocatedQty);
                  const isOut = available === 0;
                  const isLow = !isOut && available <= item.minStockLevel;

                  return (
                    <tr key={item.id} className="hover:bg-surface-hover/60">
                      <td className="px-4 py-3.5 font-semibold text-foreground">
                        {item.name}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
                          {item.category.name}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-muted">
                        {item.specs || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-foreground">
                        {item.totalQty}
                      </td>
                      <td className="px-4 py-3.5 text-right text-muted">
                        {item.allocatedQty}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-foreground">
                        {available}
                      </td>
                      <td className="px-4 py-3.5">
                        {isOut ? (
                          <span className="inline-flex rounded-full border border-danger/30 bg-danger/10 px-2.5 py-0.5 text-[11px] font-semibold text-danger">
                            OUT OF STOCK
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                            LOW STOCK
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            IN STOCK
                          </span>
                        )}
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
// File: src/lib/stock.server.js
// Description: Category seeding and automatic stock synchronization from Purchase Orders.

import prisma from '@/lib/prisma';

export const DEFAULT_CATEGORIES = [
  { name: 'Laptop', description: 'Notebooks, ultrabooks, and mobile workstations' },
  { name: 'Desktop', description: 'Tower PCs, mini PCs, and all-in-one systems' },
  { name: 'Monitor', description: 'External displays and dual-screen setups' },
  { name: 'Networking', description: 'Routers, switches, access points, and cabling' },
  { name: 'Printer / Scanner', description: 'Office printers, scanners, and toners' },
  { name: 'Peripheral', description: 'Keyboards, mice, headsets, docks, and webcams' },
  { name: 'Software License', description: 'OS, productivity suites, and SaaS seats' },
  { name: 'Other', description: 'Miscellaneous IT hardware and accessories' },
];

// Function: ensureDefaultCategories
export async function ensureDefaultCategories() {
  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
  }
}

// Function: findOrCreateCategoryByName
export async function findOrCreateCategoryByName(rawName) {
  const cleanName = String(rawName || 'Other').trim() || 'Other';
  return prisma.category.upsert({
    where: { name: cleanName },
    update: {},
    create: { name: cleanName },
  });
}

// Function: syncPurchaseOrderToStock
// Adds purchased items to categorized StockItem records when status === 'RECEIVED',
// or deducts them if a previously synced PO is cancelled/deleted.
export async function syncPurchaseOrderToStock(purchaseOrderId, forceReverse = false) {
  if (!purchaseOrderId) return;

  const po = await prisma.purchaseOrder.findUnique({
    where: { id: purchaseOrderId },
    include: { items: true },
  });

  if (!po) return;

  const shouldBeInStock = !forceReverse && po.status === 'RECEIVED';

  // No state change required
  if (shouldBeInStock === po.stockSynced) return;

  const deltaMultiplier = shouldBeInStock ? 1 : -1;

  for (const item of po.items) {
    const category = await findOrCreateCategoryByName(item.category);
    const name = String(item.title || '').trim();
    const specs = String(item.specs || '').trim();
    const qtyChange = (Number(item.quantity) || 0) * deltaMultiplier;

    if (!name || qtyChange === 0) continue;

    const existingStock = await prisma.stockItem.findUnique({
      where: {
        name_categoryId_specs: {
          name,
          categoryId: category.id,
          specs,
        },
      },
    });

    if (existingStock) {
      await prisma.stockItem.update({
        where: { id: existingStock.id },
        data: {
          totalQty: Math.max(0, existingStock.totalQty + qtyChange),
          ...(shouldBeInStock && item.unitPrice > 0
            ? { lastUnitPrice: item.unitPrice }
            : {}),
        },
      });
    } else if (qtyChange > 0) {
      await prisma.stockItem.create({
        data: {
          name,
          categoryId: category.id,
          specs,
          totalQty: qtyChange,
          lastUnitPrice: Number(item.unitPrice) || 0,
        },
      });
    }
  }

  if (!forceReverse) {
    await prisma.purchaseOrder.update({
      where: { id: po.id },
      data: { stockSynced: shouldBeInStock },
    });
  }
}
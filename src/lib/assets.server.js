// File: src/lib/assets.server.js
// Description: Generates unique Asset Tags and keeps StockItem allocatedQty synced with serialized Asset statuses.

import prisma from '@/lib/prisma';

// Function: generateAssetTag
export function generateAssetTag() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `AST-${year}-${suffix}`;
}

// Function: syncStockItemAllocationCount
// Counts serialized assets linked to a StockItem whose status is ASSIGNED or IN_REPAIR
// and updates StockItem.allocatedQty so available stock stays accurate.
export async function syncStockItemAllocationCount(stockItemId) {
  if (!stockItemId) return;

  const stockItem = await prisma.stockItem.findUnique({
    where: { id: stockItemId },
    select: { id: true, totalQty: true },
  });

  if (!stockItem) return;

  const unavailableCount = await prisma.asset.count({
    where: {
      stockItemId,
      status: { in: ['ASSIGNED', 'IN_REPAIR'] },
    },
  });

  await prisma.stockItem.update({
    where: { id: stockItemId },
    data: {
      allocatedQty: Math.min(stockItem.totalQty, unavailableCount),
    },
  });
}
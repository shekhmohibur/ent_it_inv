// File: src/lib/purchases.server.js
// Description: Recalculates partial/full purchased quantities on RequisitionItems and syncs Requisition status.

import prisma from '@/lib/prisma';

// Function: syncRequisitionFulfillment
// Recalculates purchasedQty for every line item of a requisition and updates its fulfillment status.
export async function syncRequisitionFulfillment(requisitionId) {
  if (!requisitionId) return;

  const requisition = await prisma.requisition.findUnique({
    where: { id: requisitionId },
    include: {
      items: true,
      purchaseOrders: {
        where: { status: { not: 'CANCELLED' } },
        select: { status: true },
      },
    },
  });

  if (!requisition) return;

  // Sum quantities from all non-cancelled PurchaseItems linked to each RequisitionItem
  const itemIds = requisition.items.map((i) => i.id);
  const grouped = itemIds.length
    ? await prisma.purchaseItem.groupBy({
        by: ['requisitionItemId'],
        where: {
          requisitionItemId: { in: itemIds },
          purchaseOrder: { status: { not: 'CANCELLED' } },
        },
        _sum: { quantity: true },
      })
    : [];

  const purchasedMap = new Map(
    grouped.map((g) => [g.requisitionItemId, g._sum.quantity || 0])
  );

  let totalRequested = 0;
  let totalPurchased = 0;

  for (const item of requisition.items) {
    const bought = purchasedMap.get(item.id) || 0;
    totalRequested += item.quantity;
    totalPurchased += Math.min(item.quantity, bought);

    if (item.purchasedQty !== bought) {
      await prisma.requisitionItem.update({
        where: { id: item.id },
        data: { purchasedQty: bought },
      });
    }
  }

  // Only transition status if the requisition was already approved or in fulfillment
  const eligibleStatuses = new Set([
    'APPROVED',
    'PARTIALLY_FULFILLED',
    'FULFILLED',
  ]);
  if (!eligibleStatuses.has(requisition.status)) return;

  const hasOpenOrders = requisition.purchaseOrders.some(
    (po) => po.status === 'ORDERED'
  );

  let nextStatus = 'APPROVED';
  if (totalPurchased >= totalRequested && totalRequested > 0 && !hasOpenOrders) {
    nextStatus = 'FULFILLED';
  } else if (totalPurchased > 0) {
    nextStatus = 'PARTIALLY_FULFILLED';
  }

  if (requisition.status !== nextStatus) {
    await prisma.requisition.update({
      where: { id: requisitionId },
      data: { status: nextStatus },
    });
  }
}
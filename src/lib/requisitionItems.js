// File: src/lib/requisitionItems.js
// Description: Shared sanitization and summary helpers for multi-item requisitions.

// Function: sanitizeRequisitionItems
// Validates an array of line items and removes empty rows.
export function sanitizeRequisitionItems(rawItems) {
  if (!Array.isArray(rawItems)) return [];

  return rawItems
    .map((item) => ({
      title: String(item?.title || '').trim(),
      category: String(item?.category || 'Laptop').trim() || 'Laptop',
      quantity: Math.max(1, parseInt(item?.quantity, 10) || 1),
      specs: String(item?.specs || '').trim(),
    }))
    .filter((item) => item.title.length > 0);
}

// Function: getRequisitionSummary
// Builds a concise display title and total unit count for table rows and confirmations.
export function getRequisitionSummary(items = []) {
  if (!items.length) {
    return { headline: 'Untitled Requisition', totalUnits: 0 };
  }

  const totalUnits = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const firstTitle = items[0].title;
  const headline =
    items.length === 1
      ? firstTitle
      : `${firstTitle} (+${items.length - 1} more item${items.length - 1 === 1 ? '' : 's'})`;

  return { headline, totalUnits };
}
// File: src/hooks/useRequisitions.js
// Description: Isolated filtering and delete state for the multi-item Requisitions list page.

'use client';

import { useState, useMemo, useEffect } from 'react';
import { getRequisitionSummary } from '@/lib/requisitionItems';

// Hook: useRequisitions
export default function useRequisitions(initialRequisitions = []) {
  const [requisitions, setRequisitions] = useState(initialRequisitions);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
  setRequisitions(initialRequisitions);
}, [initialRequisitions]);

  // Status counts
  const counts = useMemo(() => {
    return requisitions.reduce(
      (acc, req) => {
        acc.ALL += 1;
        if (acc[req.status] !== undefined) acc[req.status] += 1;
        return acc;
      },
      { ALL: 0, PENDING: 0, APPROVED: 0, REJECTED: 0, FULFILLED: 0 }
    );
  }, [requisitions]);

  // Filtered list (searches reqNo, department, requester, and any line item title/category)
  const filteredRequisitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return requisitions.filter((req) => {
      const matchesStatus =
        statusFilter === 'ALL' || req.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;

      const matchesItem = (req.items || []).some(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );

      return (
        matchesItem ||
        req.reqNo.toLowerCase().includes(q) ||
        req.department.toLowerCase().includes(q) ||
        (req.requester?.fullName || '').toLowerCase().includes(q)
      );
    });
  }, [requisitions, searchQuery, statusFilter]);

  // Handler: deleteRequisition
  const deleteRequisition = async (req) => {
    const { headline } = getRequisitionSummary(req.items);
    const confirmed = window.confirm(
      `Delete requisition ${req.reqNo} (${headline})?`
    );
    if (!confirmed) return;

    setBusyId(req.id);
    setServerError('');
    setSuccessMessage('');

    try {
      const res = await fetch(`/api/requisitions/${req.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Failed to delete requisition.');
        return;
      }

      setRequisitions((prev) => prev.filter((r) => r.id !== req.id));
      setSuccessMessage(data.message || 'Requisition deleted.');
    } catch {
      setServerError('Network error. Could not delete requisition.');
    } finally {
      setBusyId(null);
    }
  };

  return {
    filteredRequisitions,
    counts,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    busyId,
    serverError,
    successMessage,
    deleteRequisition,
  };
}
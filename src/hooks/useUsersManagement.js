// File: src/hooks/useUsersManagement.js
// Description: Isolated state, search/status filtering, and inline API actions for the All Users table.

'use client';

import { useState, useMemo, useEffect } from 'react';

// Hook: useUsersManagement
export default function useUsersManagement(initialUsers = []) {
  const [users, setUsers] = useState(initialUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyUserId, setBusyUserId] = useState(null);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
  setUsers(initialUsers);
}, [initialUsers]);

  // Summary counts for stat cards and filter tabs
  const counts = useMemo(() => {
    return users.reduce(
      (acc, user) => {
        acc.ALL += 1;
        if (acc[user.status] !== undefined) acc[user.status] += 1;
        return acc;
      },
      { ALL: 0, ACTIVE: 0, PENDING: 0, REJECTED: 0 }
    );
  }, [users]);

  // Filtered user list
  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return users.filter((user) => {
      const matchesStatus =
        statusFilter === 'ALL' || user.status === statusFilter;

      if (!matchesStatus) return false;
      if (!q) return true;

      return (
        user.fullName.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.phone.toLowerCase().includes(q) ||
        user.idNo.toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, statusFilter]);

  // Handler: updateUserField (Inline table actions: role, approve, reject)
  const updateUserField = async (userId, payload) => {
    setBusyUserId(userId);
    setServerError('');
    setSuccessMessage('');

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Failed to update user.');
        return false;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, ...data.user } : u))
      );
      setSuccessMessage(data.message || 'User updated.');
      return true;
    } catch {
      setServerError('Network error. Could not update user.');
      return false;
    } finally {
      setBusyUserId(null);
    }
  };

  // Handler: deleteUser
  const deleteUser = async (user) => {
    const confirmed = window.confirm(
      `Delete ${user.fullName} (${user.email})? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBusyUserId(user.id);
    setServerError('');
    setSuccessMessage('');

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Failed to delete user.');
        return;
      }

      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setSuccessMessage(data.message || 'User deleted.');
    } catch {
      setServerError('Network error. Could not delete user.');
    } finally {
      setBusyUserId(null);
    }
  };

  return {
    filteredUsers,
    counts,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    busyUserId,
    serverError,
    successMessage,
    updateUserField,
    deleteUser,
  };
}
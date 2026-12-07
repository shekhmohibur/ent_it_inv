// File: src/hooks/useRolesManagement.js
// Description: Isolated list and delete state for the Manage Roles index page.

'use client';

import { useEffect, useState } from 'react';

// Hook: useRolesManagement
export default function useRolesManagement(initialRoles = []) {
  const [roles, setRoles] = useState(initialRoles);
  const [busyRoleId, setBusyRoleId] = useState(null);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
  setRoles(initialRoles);
}, [initialRoles]);

  // Handler: deleteRole
  const deleteRole = async (role) => {
    const confirmed = window.confirm(
      `Delete role "${role.name}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBusyRoleId(role.id);
    setServerError('');
    setSuccessMessage('');

    try {
      const res = await fetch(`/api/roles/${role.id}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Failed to delete role.');
        return;
      }

      setRoles((prev) => prev.filter((r) => r.id !== role.id));
      setSuccessMessage(data.message || 'Role deleted.');
    } catch {
      setServerError('Network error. Could not delete role.');
    } finally {
      setBusyRoleId(null);
    }
  };

  return {
    roles,
    busyRoleId,
    serverError,
    successMessage,
    deleteRole,
  };
}
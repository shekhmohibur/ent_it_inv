// File: src/hooks/useRolesManagement.js
// Description: Isolated state, modal controls, and CRUD API handlers for Manage Roles.

'use client';

import { useState } from 'react';

// Hook: useRolesManagement
export default function useRolesManagement(initialRoles = []) {
  const [roles, setRoles] = useState(initialRoles);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [busyRoleId, setBusyRoleId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const [modalError, setModalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const openCreateModal = () => {
    setEditingRole(null);
    setModalError('');
    setIsModalOpen(true);
  };

  const openEditModal = (role) => {
    setEditingRole(role);
    setModalError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
    setEditingRole(null);
    setModalError('');
  };

  // Handler: saveRole (Create or Update)
  const saveRole = async (payload) => {
    setIsSaving(true);
    setModalError('');
    setServerError('');
    setSuccessMessage('');

    const isEditing = Boolean(editingRole);
    const url = isEditing ? `/api/roles/${editingRole.id}` : '/api/roles';
    const method = isEditing ? 'PATCH' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setModalError(data.error || 'Failed to save role.');
        return;
      }

      if (isEditing) {
        setRoles((prev) =>
          prev.map((r) => (r.id === editingRole.id ? data.role : r))
        );
      } else {
        setRoles((prev) => [...prev, data.role]);
      }

      setSuccessMessage(data.message || 'Role saved.');
      setIsModalOpen(false);
      setEditingRole(null);
    } catch {
      setModalError('Network error. Could not save role.');
    } finally {
      setIsSaving(false);
    }
  };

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
    isModalOpen,
    editingRole,
    busyRoleId,
    isSaving,
    serverError,
    modalError,
    successMessage,
    openCreateModal,
    openEditModal,
    closeModal,
    saveRole,
    deleteRole,
  };
}
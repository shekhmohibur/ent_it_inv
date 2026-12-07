// File: src/components/shared/RolesManager.jsx
// Description: Full-width role & permission management cards with create/edit modal.

'use client';

import { useState, useEffect } from 'react';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';
import { PERMISSION_GROUPS, ALL_PERMISSION_KEYS } from '@/lib/permissions';
import useRolesManagement from '@/hooks/useRolesManagement';

// Component: RoleFormModal
function RoleFormModal({ isOpen, role, isSaving, error, onClose, onSave }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState([]);

  const isAdminRole = role?.name === 'ADMIN';

  useEffect(() => {
    if (!isOpen) return;
    setName(role?.name || '');
    setDescription(role?.description || '');
    setPermissions(
      role?.name === 'ADMIN' ? ALL_PERMISSION_KEYS : role?.permissions || []
    );
  }, [isOpen, role]);

  if (!isOpen) return null;

  const togglePermission = (key) => {
    if (isAdminRole) return;
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave({ name, description, permissions });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
          <div>
            <h2
              id="role-modal-title"
              className="text-base font-bold text-foreground sm:text-lg"
            >
              {role ? `Edit Role: ${role.name}` : 'Create Custom Role'}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Configure role details and module-level permissions.
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2 text-xs font-medium text-danger"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Input
              id="role-name"
              name="name"
              label="Role Name"
              type="text"
              placeholder="e.g. IT_MANAGER"
              required
              disabled={Boolean(role?.isSystem)}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              id="role-description"
              name="description"
              label="Description"
              type="text"
              placeholder="Short summary of responsibilities"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Permissions Matrix */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Permissions ({permissions.length}/{ALL_PERMISSION_KEYS.length})
              </span>
              {isAdminRole && (
                <span className="text-[11px] font-medium text-primary">
                  ADMIN retains all permissions
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PERMISSION_GROUPS.map((group) => (
                <div
                  key={group.module}
                  className="rounded-xl border border-border bg-background p-3.5"
                >
                  <p className="mb-2 text-xs font-semibold text-foreground">
                    {group.module}
                  </p>
                  <div className="space-y-2">
                    {group.permissions.map((perm) => {
                      const checked = permissions.includes(perm.key);
                      return (
                        <label
                          key={perm.key}
                          className={`flex items-center gap-2.5 text-xs ${
                            isAdminRole ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={isAdminRole}
                            onChange={() => togglePermission(perm.key)}
                            className="h-4 w-4 rounded border-border accent-primary"
                          />
                          <span className="text-foreground">{perm.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isSaving}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
              {isSaving ? 'Saving...' : role ? 'Save Changes' : 'Create Role'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Component: RolesManager
export default function RolesManager({ initialRoles = [] }) {
  const {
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
  } = useRolesManagement(initialRoles);

  return (
    <div className="w-full space-y-5">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Manage Roles
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Define access roles and control module permissions across the portal.
          </p>
        </div>

        <Button type="button" variant="primary" size="md" onClick={openCreateModal}>
          + Create Role
        </Button>
      </div>

      {/* Feedback Alerts */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
        >
          {serverError}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:text-sm"
        >
          {successMessage}
        </div>
      )}

      {/* Roles Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {roles.map((role) => {
          const isBusy = busyRoleId === role.id;

          return (
            <article
              key={role.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-foreground">
                      {role.name}
                    </h2>
                    {role.isSystem && (
                      <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        System
                      </span>
                    )}
                  </div>

                  {/* Icon Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(role)}
                      title="Edit role"
                      aria-label={`Edit ${role.name}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                        <path d="m15 5 4 4" />
                      </svg>
                    </button>

                    {!role.isSystem && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => deleteRole(role)}
                        title="Delete role"
                        aria-label={`Delete ${role.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 disabled:opacity-50 transition-colors"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {role.description || 'No description provided.'}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
                <span>
                  <strong className="font-semibold text-foreground">
                    {role.permissions.length}
                  </strong>{' '}
                  permission{role.permissions.length === 1 ? '' : 's'}
                </span>
                <span>
                  <strong className="font-semibold text-foreground">
                    {role.userCount}
                  </strong>{' '}
                  user{role.userCount === 1 ? '' : 's'}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Create / Edit Role Modal */}
      <RoleFormModal
        isOpen={isModalOpen}
        role={editingRole}
        isSaving={isSaving}
        error={modalError}
        onClose={closeModal}
        onSave={saveRole}
      />
    </div>
  );
}
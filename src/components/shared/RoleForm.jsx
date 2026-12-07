// File: src/components/shared/RoleForm.jsx
// Description: Full-page Create/Edit form for configuring roles and module permissions.

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';
import { PERMISSION_GROUPS, ALL_PERMISSION_KEYS } from '@/lib/permissions';

// Component: RoleForm
export default function RoleForm({ role = null }) {
  const router = useRouter();
  const isEditing = Boolean(role);
  const isAdminRole = role?.name === 'ADMIN';

  const [name, setName] = useState(role?.name || '');
  const [description, setDescription] = useState(role?.description || '');
  const [permissions, setPermissions] = useState(
    isAdminRole ? ALL_PERMISSION_KEYS : role?.permissions || []
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Handler: togglePermission
  const togglePermission = (key) => {
    if (isAdminRole) return;
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  // Handler: handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    const url = isEditing ? `/api/roles/${role.id}` : '/api/roles';
    const method = isEditing ? 'PATCH' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, permissions }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to save role.');
        return;
      }

      router.refresh();
      router.push('/users/roles');
      router.refresh();
    } catch {
      setError('Network error. Could not save role.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-5"
    >
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            <span className="text-xs font-medium text-primary">
              ADMIN retains all permissions
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {PERMISSION_GROUPS.map((group) => (
            <div
              key={group.module}
              className="rounded-xl border border-border bg-background p-4"
            >
              <p className="mb-2.5 text-xs font-semibold text-foreground sm:text-sm">
                {group.module}
              </p>
              <div className="space-y-2.5">
                {group.permissions.map((perm) => {
                  const checked = permissions.includes(perm.key);
                  return (
                    <label
                      key={perm.key}
                      className={`flex items-center gap-2.5 text-xs sm:text-sm ${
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

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Link href="/users/roles">
          <Button type="button" variant="secondary" size="md" disabled={isSaving}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="primary" size="md" disabled={isSaving}>
          {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Role'}
        </Button>
      </div>
    </form>
  );
}
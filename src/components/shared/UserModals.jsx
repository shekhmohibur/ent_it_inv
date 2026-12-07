// File: src/components/shared/UserModals.jsx
// Description: Accessible View and Edit modals for inspecting and updating user accounts.

'use client';

import { useState, useEffect } from 'react';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';

// Function: formatDateTime
function formatDateTime(dateValue) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateValue));
  } catch {
    return '—';
  }
}

// Component: UserViewModal
export function UserViewModal({ user, onClose, onSwitchToEdit }) {
  useEffect(() => {
    if (!user) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [user, onClose]);

  if (!user) return null;

  const details = [
    { label: 'Full Name', value: user.fullName },
    { label: 'Employee ID No', value: user.idNo, mono: true },
    { label: 'Email Address', value: user.email },
    { label: 'Phone Number', value: user.phone },
    { label: 'Role', value: user.role },
    { label: 'Account Status', value: user.status },
    { label: 'Joined On', value: formatDateTime(user.createdAt) },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-user-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
          <div>
            <h2
              id="view-user-title"
              className="text-base font-bold text-foreground sm:text-lg"
            >
              User Details
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Account overview for {user.fullName}
            </p>
          </div>
          <button
            type="button"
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

        {/* Details Grid */}
        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {details.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-border bg-background px-3.5 py-2.5"
            >
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {item.label}
              </dt>
              <dd
                className={`mt-1 truncate text-xs font-medium text-foreground sm:text-sm ${
                  item.mono ? 'font-mono' : ''
                }`}
              >
                {item.value || '—'}
              </dd>
            </div>
          ))}
        </dl>

        {/* Footer Actions */}
        <div className="mt-5 flex items-center justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onSwitchToEdit(user)}
          >
            Edit User
          </Button>
        </div>
      </div>
    </div>
  );
}

// Component: UserEditModal
export function UserEditModal({
  user,
  isSelf,
  isSaving,
  error,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    idNo: '',
    role: 'USER',
    status: 'PENDING',
  });

  useEffect(() => {
    if (!user) return;
    setFormData({
      fullName: user.fullName || '',
      email: user.email || '',
      phone: user.phone || '',
      idNo: user.idNo || '',
      role: user.role || 'USER',
      status: user.status || 'PENDING',
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [user, isSaving, onClose]);

  if (!user) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      idNo: formData.idNo,
    };

    if (!isSelf) {
      payload.role = formData.role;
      payload.status = formData.status;
    }

    await onSave(user.id, payload);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-user-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
          <div>
            <h2
              id="edit-user-title"
              className="text-base font-bold text-foreground sm:text-lg"
            >
              Edit User
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Update profile information and access permissions.
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground transition-colors disabled:opacity-50"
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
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
              id="edit-fullName"
              name="fullName"
              label="Full Name"
              type="text"
              required
              value={formData.fullName}
              onChange={handleChange}
            />
            <Input
              id="edit-idNo"
              name="idNo"
              label="ID No"
              type="text"
              required
              value={formData.idNo}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Input
              id="edit-email"
              name="email"
              label="Email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
            />
            <Input
              id="edit-phone"
              name="phone"
              label="Phone"
              type="tel"
              required
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-role"
                className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
              >
                Role
              </label>
              <select
                id="edit-role"
                name="role"
                value={formData.role}
                disabled={isSelf}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-status"
                className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
              >
                Status
              </label>
              <select
                id="edit-status"
                name="status"
                value={formData.status}
                disabled={isSelf}
                onChange={handleChange}
                className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="PENDING">PENDING</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
          </div>

          {/* Footer Actions */}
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
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
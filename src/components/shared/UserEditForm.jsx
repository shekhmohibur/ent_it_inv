// File: src/components/shared/UserEditForm.jsx
// Description: Dedicated page form for updating user profile fields, role, and account status.

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';

// Component: UserEditForm
export default function UserEditForm({ user, isSelf = false }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: user.fullName || '',
    email: user.email || '',
    phone: user.phone || '',
    idNo: user.idNo || '',
    role: user.role || 'USER',
    status: user.status || 'PENDING',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Handler: handleChange
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handler: handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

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

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to update user.');
        return;
      }
      router.refresh();
      router.push('/users');
      router.refresh();
    } catch {
      setError('Network error. Could not save user changes.');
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
          label="Employee ID No"
          type="text"
          required
          value={formData.idNo}
          onChange={handleChange}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          id="edit-email"
          name="email"
          label="Email Address"
          type="email"
          required
          value={formData.email}
          onChange={handleChange}
        />
        <Input
          id="edit-phone"
          name="phone"
          label="Phone Number"
          type="tel"
          required
          value={formData.phone}
          onChange={handleChange}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            Account Status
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

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Link href="/users">
          <Button type="button" variant="secondary" size="md" disabled={isSaving}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="primary" size="md" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
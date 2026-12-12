// File: src/components/shared/EmployeeForm.jsx
// Description: Full-page form to create or edit an Employee record (isolated from Users until promoted).

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';

const COMPANIES = [
  'Kaizer Knitwear Ltd.',
  'Kaizer Apparel Ltd.',
  'Head Office',
  'Other',
];

const DEPARTMENTS = [
  'IT & MIS',
  'HR & Admin',
  'Accounts & Finance',
  'Merchandising',
  'Production',
  'Commercial & Supply Chain',
  'Quality Assurance',
  'Maintenance & Engineering',
  'Store & Inventory',
];

const SECTIONS = [
  'Infrastructure & Network',
  'Software & ERP',
  'Hardware Support',
  'General Admin',
  'Cutting',
  'Sewing',
  'Finishing',
  'Compliance',
  'General',
];

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_LEAVE', label: 'On Leave' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'RESIGNED', label: 'Resigned' },
];

// Component: EmployeeForm
export default function EmployeeForm({ initialEmployee = null }) {
  const router = useRouter();
  const isEditing = Boolean(initialEmployee);

  const [form, setForm] = useState({
    employeeCode: initialEmployee?.employeeCode || '',
    employeeName: initialEmployee?.employeeName || '',
    company: initialEmployee?.company || '',
    department: initialEmployee?.department || '',
    section: initialEmployee?.section || '',
    designation: initialEmployee?.designation || '',
    contactNumber: initialEmployee?.contactNumber || '',
    personalEmail: initialEmployee?.personalEmail || '',
    officeEmail: initialEmployee?.officeEmail || '',
    joiningDate: initialEmployee?.joiningDate
      ? initialEmployee.joiningDate.slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    status: initialEmployee?.status || 'ACTIVE',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      const endpoint = isEditing
        ? `/api/employees/${initialEmployee.id}`
        : '/api/employees';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save employee.');
        return;
      }

      router.refresh();
      router.push('/employees');
    } catch {
      setError('Network error. Could not save employee.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 space-y-5"
    >
      <div>
        <h2 className="text-base font-semibold text-foreground sm:text-lg">
          Employee Information
        </h2>
        <p className="mt-0.5 text-xs text-muted sm:text-sm">
          Adding an employee here keeps them in the HR directory only. You can grant system login access later when needed.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
        >
          {error}
        </div>
      )}

      {/* Row 1: Employee Code & Employee Name */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          id="emp-code"
          label="Employee Code *"
          type="text"
          placeholder="Enter Employee Code (e.g., EMP-1001)"
          required
          value={form.employeeCode}
          onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
        />

        <Input
          id="emp-name"
          label="Employee Name *"
          type="text"
          placeholder="Enter Full Name"
          required
          value={form.employeeName}
          onChange={(e) => setForm({ ...form, employeeName: e.target.value })}
        />
      </div>

      {/* Row 2: Company, Department, Section */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="emp-company"
            className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
          >
            Company *
          </label>
          <select
            id="emp-company"
            required
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">---------</option>
            {COMPANIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="emp-department"
            className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
          >
            Department
          </label>
          <select
            id="emp-department"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">---------</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="emp-section"
            className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
          >
            Section
          </label>
          <select
            id="emp-section"
            value={form.section}
            onChange={(e) => setForm({ ...form, section: e.target.value })}
            className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="">---------</option>
            {SECTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 3: Designation & Contact Number */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          id="emp-designation"
          label="Designation *"
          type="text"
          placeholder="Enter Designation"
          required
          value={form.designation}
          onChange={(e) => setForm({ ...form, designation: e.target.value })}
        />

        <Input
          id="emp-contact"
          label="Contact Number *"
          type="tel"
          placeholder="Enter Phone Number"
          required
          value={form.contactNumber}
          onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
        />
      </div>

      {/* Row 4: Personal Email & Office Email */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          id="emp-personal-email"
          label="Personal Email"
          type="email"
          placeholder="Personal Email Address"
          value={form.personalEmail}
          onChange={(e) => setForm({ ...form, personalEmail: e.target.value })}
        />

        <Input
          id="emp-office-email"
          label="Office Email"
          type="email"
          placeholder="Office Email Address"
          value={form.officeEmail}
          onChange={(e) => setForm({ ...form, officeEmail: e.target.value })}
        />
      </div>

      {/* Row 5: Joining Date & Status */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          id="emp-joining-date"
          label="Joining Date *"
          type="date"
          required
          value={form.joiningDate}
          onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
        />

        <div>
          <label
            htmlFor="emp-status"
            className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
          >
            Status *
          </label>
          <select
            id="emp-status"
            required
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2.5 border-t border-border pt-4">
        <Link href="/employees">
          <Button type="button" variant="secondary" size="md" disabled={isSaving}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" variant="primary" size="md" disabled={isSaving}>
          {isSaving ? 'Saving...' : isEditing ? 'Update Employee' : 'Save Employee'}
        </Button>
      </div>
    </form>
  );
}
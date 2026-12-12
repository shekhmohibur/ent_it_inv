// File: src/components/shared/EmployeesManager.jsx
// Description: Full-width Employee directory with search, filters, and on-demand "Add to Users" promotion.

'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/components/reusable/Button';
import Input from '@/components/reusable/Input';

function getStatusBadgeClass(status) {
  switch (status) {
    case 'ACTIVE':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    case 'ON_LEAVE':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400';
    case 'INACTIVE':
    case 'RESIGNED':
      return 'border-danger/30 bg-danger/10 text-danger';
    default:
      return 'border-border bg-secondary text-muted';
  }
}

// Component: EmployeesManager
export default function EmployeesManager({ initialEmployees = [], roles = [] }) {
  const router = useRouter();
  const [employees, setEmployees] = useState(initialEmployees);
  const [accessFilter, setAccessFilter] = useState('ALL'); // ALL | LINKED | UNLINKED
  const [searchQuery, setSearchQuery] = useState('');

  // Inline promotion state for adding an employee to Users
  const [promotingEmp, setPromotingEmp] = useState(null);
  const [promoPassword, setPromoPassword] = useState('');
  const [promoRole, setPromoRole] = useState('USER');
  const [isPromoting, setIsPromoting] = useState(false);

  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setEmployees(initialEmployees);
  }, [initialEmployees]);

  const counts = useMemo(() => {
    return employees.reduce(
      (acc, e) => {
        acc.ALL += 1;
        if (e.userId) acc.LINKED += 1;
        else acc.UNLINKED += 1;
        return acc;
      },
      { ALL: 0, LINKED: 0, UNLINKED: 0 }
    );
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((e) => {
      if (accessFilter === 'LINKED' && !e.userId) return false;
      if (accessFilter === 'UNLINKED' && e.userId) return false;
      if (!q) return true;
      return (
        e.employeeCode.toLowerCase().includes(q) ||
        e.employeeName.toLowerCase().includes(q) ||
        e.company.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q) ||
        e.contactNumber.toLowerCase().includes(q) ||
        e.officeEmail.toLowerCase().includes(q)
      );
    });
  }, [employees, accessFilter, searchQuery]);

  const handlePromoteSubmit = async (e) => {
    e.preventDefault();
    if (!promotingEmp) return;

    setIsPromoting(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`/api/employees/${promotingEmp.id}/promote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: promoPassword,
          role: promoRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to add employee to users.');
        return;
      }

      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === promotingEmp.id
            ? { ...emp, userId: data.user.id, user: data.user }
            : emp
        )
      );
      setSuccess(data.message);
      setPromotingEmp(null);
      setPromoPassword('');
      router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setIsPromoting(false);
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete employee ${emp.employeeCode} (${emp.employeeName})?`)) {
      return;
    }
    setBusyId(emp.id);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`/api/employees/${emp.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to delete employee.');
        return;
      }
      setEmployees((prev) => prev.filter((e) => e.id !== emp.id));
      setSuccess('Employee deleted.');
      router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Employee Directory
          </h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            All system users appear here automatically. Standalone employees remain HR-only until you grant them system user access.
          </p>
        </div>

        <Link href="/employees/new">
          <Button type="button" variant="primary" size="md">
            + Add Employee
          </Button>
        </Link>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:text-sm">
          {success}
        </div>
      )}

      {/* Promote Employee to System User Card */}
      {promotingEmp && (
        <form
          onSubmit={handlePromoteSubmit}
          className="rounded-2xl border border-primary/40 bg-primary/5 p-5 shadow-sm space-y-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Add to System Users: {promotingEmp.employeeName} ({promotingEmp.employeeCode})
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Login email: <strong>{promotingEmp.officeEmail || promotingEmp.personalEmail || 'Missing email!'}</strong> • Phone: <strong>{promotingEmp.contactNumber || 'Missing phone!'}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPromotingEmp(null)}
              className="cursor-pointer text-xs font-semibold text-muted hover:text-foreground"
            >
              Close ✕
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <Input
              id="promo-password"
              label="Temporary Login Password *"
              type="password"
              placeholder="Min 6 characters"
              required
              value={promoPassword}
              onChange={(e) => setPromoPassword(e.target.value)}
            />

            <div>
              <label
                htmlFor="promo-role"
                className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
              >
                Assign System Role
              </label>
              <select
                id="promo-role"
                value={promoRole}
                onChange={(e) => setPromoRole(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
                {roles
                  .filter((r) => !['USER', 'ADMIN'].includes(r.name))
                  .map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex items-end gap-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isPromoting}
                className="w-full"
              >
                {isPromoting ? 'Creating User...' : 'Confirm & Add to Users'}
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Employees Table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'ALL', label: `All Employees (${counts.ALL})` },
              { key: 'UNLINKED', label: `HR Only (${counts.UNLINKED})` },
              { key: 'LINKED', label: `System Users (${counts.LINKED})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setAccessFilter(tab.key)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  accessFilter === tab.key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background text-muted hover:bg-surface-hover hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search code, name, dept, phone..."
            className="h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none sm:w-72 sm:text-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-background/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-4 py-3">Code &amp; Name</th>
                <th className="px-4 py-3">Company / Dept</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Contact &amp; Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">System Access</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs sm:text-sm">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
                    No employees found.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const isBusy = busyId === emp.id;

                  return (
                    <tr key={emp.id} className="hover:bg-surface-hover/60">
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs font-semibold text-primary">
                          {emp.employeeCode}
                        </span>
                        <p className="font-semibold text-foreground">{emp.employeeName}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">{emp.company || '—'}</p>
                        <p className="text-xs text-muted">
                          {[emp.department, emp.section].filter(Boolean).join(' • ') || '—'}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-foreground">
                        {emp.designation || '—'}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">{emp.contactNumber || '—'}</p>
                        <p className="text-xs text-muted">
                          {emp.officeEmail || emp.personalEmail || '—'}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                            emp.status
                          )}`}
                        >
                          {emp.status.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {emp.userId ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                            User ({emp.user?.role || 'USER'})
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setPromotingEmp(emp);
                              setPromoPassword('');
                              setPromoRole('USER');
                              setError('');
                              setSuccess('');
                            }}
                            className="cursor-pointer rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
                          >
                            + Add to Users
                          </button>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/employees/${emp.id}`}
                            title="Edit Employee"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                            </svg>
                          </Link>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(emp)}
                            title="Delete Employee"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 disabled:opacity-50"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                              <path d="M3 6h18" />
                              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
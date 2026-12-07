// File: src/components/shared/UsersTable.jsx
// Description: Full-width enterprise user management table with icon actions (view, edit, approve, reject, delete) and modals.

'use client';

import useUsersManagement from '@/hooks/useUsersManagement';
import { UserViewModal, UserEditModal } from '@/components/shared/UserModals';

const STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'REJECTED', label: 'Rejected' },
];

// Function: getStatusBadgeClass
function getStatusBadgeClass(status) {
  switch (status) {
    case 'ACTIVE':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    case 'PENDING':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400';
    case 'REJECTED':
      return 'border-danger/30 bg-danger/10 text-danger';
    default:
      return 'border-border bg-secondary text-muted';
  }
}

// Function: formatDate
function formatDate(dateValue) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(dateValue));
  } catch {
    return '—';
  }
}

// Component: UsersTable
export default function UsersTable({ initialUsers = [], currentUserId }) {
  const {
    filteredUsers,
    counts,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    busyUserId,
    serverError,
    successMessage,
    viewingUser,
    editingUser,
    modalError,
    openViewModal,
    closeViewModal,
    openEditModal,
    closeEditModal,
    updateUserField,
    saveUserEdit,
    deleteUser,
  } = useUsersManagement(initialUsers);

  return (
    <div className="w-full space-y-5">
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

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Total Users</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{counts.ALL}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Active</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {counts.ACTIVE}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Pending Approval</p>
          <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {counts.PENDING}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">Rejected</p>
          <p className="mt-1 text-2xl font-bold text-danger">{counts.REJECTED}</p>
        </div>
      </div>

      {/* Filter & Table Card */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        {/* Toolbar: Status Tabs + Search */}
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background text-muted hover:bg-surface-hover hover:text-foreground'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="ml-1 opacity-75">({counts[tab.key]})</span>
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, phone, or ID..."
            aria-label="Filter users"
            className="h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20 sm:w-72 sm:text-sm"
          />
        </div>

        {/* Responsive Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-background/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Contact & ID</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs sm:text-sm">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted">
                    No users match the current filter.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isSelf = user.id === currentUserId;
                  const isBusy = busyUserId === user.id;

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-surface-hover/60"
                    >
                      {/* Full Name & Email */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {user.fullName}
                          </span>
                          {isSelf && (
                            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted">{user.email}</p>
                      </td>

                      {/* Phone & Employee ID */}
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">{user.phone}</p>
                        <p className="font-mono text-xs text-muted">
                          ID: {user.idNo}
                        </p>
                      </td>

                      {/* Role Selector */}
                      <td className="px-4 py-3.5">
                        <select
                          value={user.role}
                          disabled={isBusy || isSelf}
                          onChange={(e) =>
                            updateUserField(user.id, { role: e.target.value })
                          }
                          aria-label={`Role for ${user.fullName}`}
                          className="rounded-lg border border-border bg-input px-2.5 py-1.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>

                      {/* Status Badge */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                            user.status
                          )}`}
                        >
                          {user.status}
                        </span>
                      </td>

                      {/* Created Date */}
                      <td className="px-4 py-3.5 text-xs text-muted">
                        {formatDate(user.createdAt)}
                      </td>

                      {/* Icon Actions */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {/* View Icon Button */}
                          <button
                            type="button"
                            onClick={() => openViewModal(user)}
                            title="View details"
                            aria-label={`View ${user.fullName}`}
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
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>

                          {/* Edit Icon Button */}
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            title="Edit user"
                            aria-label={`Edit ${user.fullName}`}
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

                          {/* Approve Icon Button */}
                          {user.status !== 'ACTIVE' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                updateUserField(user.id, { status: 'ACTIVE' })
                              }
                              title="Approve user"
                              aria-label={`Approve ${user.fullName}`}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-400 transition-colors"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-4 w-4"
                                aria-hidden="true"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </button>
                          )}

                          {/* Reject Icon Button */}
                          {user.status !== 'REJECTED' && !isSelf && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                updateUserField(user.id, { status: 'REJECTED' })
                              }
                              title="Reject user"
                              aria-label={`Reject ${user.fullName}`}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-400 transition-colors"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-4 w-4"
                                aria-hidden="true"
                              >
                                <circle cx="12" cy="12" r="10" />
                                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                              </svg>
                            </button>
                          )}

                          {/* Delete Icon Button */}
                          {!isSelf && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => deleteUser(user)}
                              title="Delete user"
                              aria-label={`Delete ${user.fullName}`}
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
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                              </svg>
                            </button>
                          )}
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

      {/* View & Edit User Modals */}
      <UserViewModal
        user={viewingUser}
        onClose={closeViewModal}
        onSwitchToEdit={openEditModal}
      />

      <UserEditModal
        user={editingUser}
        isSelf={editingUser?.id === currentUserId}
        isSaving={Boolean(editingUser && busyUserId === editingUser.id)}
        error={modalError}
        onClose={closeEditModal}
        onSave={saveUserEdit}
      />
    </div>
  );
}
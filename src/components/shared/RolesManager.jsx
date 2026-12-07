// File: src/components/shared/RolesManager.jsx
// Description: Full-width role cards linking to separate Create and Edit role pages.

'use client';

import Link from 'next/link';
import Button from '@/components/reusable/Button';
import useRolesManagement from '@/hooks/useRolesManagement';

// Component: RolesManager
export default function RolesManager({ initialRoles = [] }) {
  const {
    roles,
    busyRoleId,
    serverError,
    successMessage,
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

        <Link href="/users/roles/new">
          <Button type="button" variant="primary" size="md">
            + Create Role
          </Button>
        </Link>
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
                    <Link
                      href={`/users/roles/${role.id}/edit`}
                      title="Edit role"
                      aria-label={`Edit ${role.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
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
                    </Link>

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
    </div>
  );
}
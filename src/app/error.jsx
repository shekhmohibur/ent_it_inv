// File: src/app/error.jsx
// Description: Next.js App Router error boundary with recovery action, navigation fallback, and dev-only diagnostics.

'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Button from '@/components/reusable/Button';

// Component: ErrorPage
export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error('[Application Error Boundary]:', error);
  }, [error]);

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-background p-4 text-foreground sm:p-6">
      <section
        role="alert"
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8 2xl:max-w-lg 2xl:p-10"
      >
        {/* Error Icon */}
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-danger/10 text-danger 2xl:h-14 2xl:w-14">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6 2xl:h-7 2xl:w-7"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        {/* Error Messaging */}
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-danger">
          System Error
        </p>
        <h1 className="mt-1 text-lg font-bold tracking-tight text-foreground sm:text-xl 2xl:text-2xl">
          Something went wrong
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
          An unexpected error interrupted this request. You can retry the action
          or return to the dashboard.
        </p>

        {/* Dev-Only Error Detail */}
        {process.env.NODE_ENV !== 'production' && error?.message && (
          <div className="mt-4 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-left font-mono text-xs text-danger break-words">
            {error.message}
          </div>
        )}

        {/* Recovery Actions */}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => reset()}
          >
            Try Again
          </Button>
          <Link href="/" className="w-full sm:w-auto">
            <Button type="button" variant="secondary" size="md" fullWidth>
              Go to Dashboard
            </Button>
          </Link>
        </div>

        {/* Optional Digest Reference */}
        {error?.digest && (
          <p className="mt-5 border-t border-border pt-4 font-mono text-[11px] text-muted">
            Ref: {error.digest}
          </p>
        )}
      </section>
    </main>
  );
}
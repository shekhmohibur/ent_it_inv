// File: src/components/shared/PrintVoucherActions.jsx
// Description: Top action bar on the standalone print page with Back and Print buttons.

'use client';

import Link from 'next/link';
import Button from '@/components/reusable/Button';

// Component: PrintVoucherActions
export default function PrintVoucherActions({ backHref }) {
  return (
    <div className="print:hidden mx-auto mb-6 flex max-w-4xl items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <Link
        href={backHref}
        className="text-xs font-semibold text-slate-600 hover:text-slate-900 sm:text-sm"
      >
        ← Back to Requisition
      </Link>

      <Button
        type="button"
        variant="primary"
        size="md"
        onClick={() => window.print()}
      >
        <span className="inline-flex items-center gap-2">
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
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Print / Save PDF
        </span>
      </Button>
    </div>
  );
}
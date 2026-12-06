// File: src/app/not-found.jsx
// Description: Enterprise 404 page for unmatched routes.

import Link from 'next/link';
import Button from '@/components/reusable/Button';

// Component: NotFoundPage
export default function NotFoundPage() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-background p-4 text-foreground sm:p-6">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8 2xl:max-w-lg 2xl:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Error 404
        </p>
        <h1 className="mt-1.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl 2xl:text-3xl">
          Page not found
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
          The page you are looking for does not exist or has been moved.
        </p>

        <div className="mt-6">
          <Link href="/" className="inline-block w-full sm:w-auto">
            <Button type="button" variant="primary" size="md" fullWidth>
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
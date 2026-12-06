// File: src/templates/AuthTemplate.jsx
// Description: Unified auth card template with dynamic background, company branding, and guest-only session guard.

import { Suspense } from 'react';
import { DEFAULT_SITE_SETTINGS, resolveMediaSource } from '@/lib/siteSettings';
import GuestGuard from '@/components/reusable/shared/GuestGuard';

// Component: AuthTemplate
export default function AuthTemplate({
  children,
  settings = {},
  cardSize = 'md', // 'md' | 'lg'
}) {
  const companyName = settings.companyName ?? DEFAULT_SITE_SETTINGS.companyName;
  const logoSrc = resolveMediaSource(settings.logo ?? DEFAULT_SITE_SETTINGS.logo);
  const bgSrc = resolveMediaSource(
    settings.authBackground ?? DEFAULT_SITE_SETTINGS.authBackground
  );

  const sizeClass =
    cardSize === 'lg'
      ? 'max-w-lg 2xl:max-w-xl'
      : 'max-w-md 2xl:max-w-lg';

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh w-full items-center justify-center bg-background text-sm text-muted">
          Loading...
        </div>
      }
    >
      <GuestGuard>
        <div
          className="relative flex min-h-dvh w-full items-center justify-center bg-background bg-cover bg-center bg-no-repeat p-3 sm:p-4 lg:p-5 2xl:p-10"
          style={bgSrc ? { backgroundImage: `url("${bgSrc}")` } : undefined}
        >
          {/* Background Contrast Overlay */}
          {bgSrc && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-slate-950/55 backdrop-blur-[2px]"
            />
          )}

          {/* Unified Auth Card */}
          <main
            className={`relative z-10 w-full ${sizeClass} rounded-2xl border border-border bg-surface p-5 shadow-2xl shadow-black/15 sm:p-6 2xl:p-8`}
          >
            {/* Dynamic Company Logo & Name (Inside Card Top) */}
            {(logoSrc || companyName) && (
              <header className="mb-3.5 flex items-center justify-center gap-2.5 border-b border-border pb-3 text-center 2xl:mb-5 2xl:pb-4">
                {logoSrc && (
                  <img
                    src={logoSrc}
                    alt={companyName ? `${companyName} logo` : 'Company logo'}
                    className="h-7 w-auto max-w-32 shrink-0 object-contain sm:h-8 2xl:h-10"
                  />
                )}
                {companyName && (
                  <h1 className="text-base font-bold tracking-tight text-foreground sm:text-lg 2xl:text-2xl">
                    {companyName}
                  </h1>
                )}
              </header>
            )}

            {/* Dynamic Form Section */}
            <section className="w-full">{children}</section>
          </main>
        </div>
      </GuestGuard>
    </Suspense>
  );
}
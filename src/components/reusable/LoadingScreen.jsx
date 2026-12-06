// File: src/components/reusable/LoadingScreen.jsx
// Description: Enterprise-grade, theme-driven loading screen usable for route transitions and Suspense fallbacks.

import { DEFAULT_SITE_SETTINGS, resolveMediaSource } from '@/lib/siteSettings';

// Component: LoadingScreen
export default function LoadingScreen({
  title = 'Loading workspace',
  subtitle = 'Please wait while we prepare your data...',
  fullScreen = true,
}) {
  const companyName = DEFAULT_SITE_SETTINGS.companyName;
  const logoSrc = resolveMediaSource(DEFAULT_SITE_SETTINGS.logo);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex w-full items-center justify-center bg-background p-4 text-foreground ${
        fullScreen ? 'min-h-dvh' : 'min-h-64 py-12'
      }`}
    >
      <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-border bg-surface px-6 py-8 text-center shadow-sm sm:px-8 2xl:max-w-md 2xl:py-10">
        {/* Spinner & Brand Emblem */}
        <div className="relative flex h-14 w-14 items-center justify-center 2xl:h-16 2xl:w-16">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-border"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary"
          />
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={`${companyName} logo`}
              className="h-7 w-7 object-contain 2xl:h-8 2xl:w-8"
            />
          ) : (
            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          )}
        </div>

        {/* Loading Copy */}
        <h2 className="mt-5 text-sm font-semibold tracking-tight text-foreground sm:text-base 2xl:text-lg">
          {title}
        </h2>
        <p className="mt-1 text-xs text-muted sm:text-sm">{subtitle}</p>

        {/* Subtle Progress Bar */}
        <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-border">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
// File: src/templates/AuthTemplate.jsx
// Description: Unified auth card template with live database site settings and guest-only session guard.

import { Suspense } from 'react';
import GuestGuard from '@/components/shared/GuestGuard';
import LoadingScreen from '@/components/reusable/LoadingScreen';
import { resolveMediaSource } from '@/lib/siteSettings';
import { getSiteSettings } from '@/lib/siteSettings.server';

// Component: AuthCardShell
async function AuthCardShell({ children, settingsOverride, cardSize }) {
  const dbSettings = await getSiteSettings();
  const settings = { ...dbSettings, ...settingsOverride };

  const companyName = settings.companyName;
  const logoSrc = resolveMediaSource(settings.logo);
  const bgSrc = resolveMediaSource(settings.authBackground);

  const sizeClass =
    cardSize === 'lg' ? 'max-w-lg 2xl:max-w-xl' : 'max-w-md 2xl:max-w-lg';

  return (
    <div
      className="relative flex min-h-dvh w-full items-center justify-center bg-background bg-cover bg-center bg-no-repeat p-3 sm:p-4 lg:p-5 2xl:p-10"
      style={bgSrc ? { backgroundImage: `url("${bgSrc}")` } : undefined}
    >
      {bgSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-slate-950/55 backdrop-blur-[2px]"
        />
      )}

      <main
        className={`relative z-10 w-full ${sizeClass} rounded-2xl border border-border bg-surface p-5 shadow-2xl shadow-black/15 sm:p-6 2xl:p-8`}
      >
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

        <section className="w-full">{children}</section>
      </main>
    </div>
  );
}

// Component: AuthTemplate
export default function AuthTemplate({
  children,
  settings = {},
  cardSize = 'md',
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <GuestGuard>
        <AuthCardShell settingsOverride={settings} cardSize={cardSize}>
          {children}
        </AuthCardShell>
      </GuestGuard>
    </Suspense>
  );
}
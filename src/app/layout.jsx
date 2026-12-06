// File: src/app/layout.jsx
// Description: Root application layout with dynamic site metadata, base font, and global database theme sync.

import { Suspense } from 'react';
import { Inter } from 'next/font/google';
import { connection } from 'next/server';
import './globals.css';
import { DEFAULT_SITE_SETTINGS } from '@/lib/siteSettings';
import { getSiteSettings } from '@/lib/siteSettings.server';
import ThemeSync from '@/components/shared/ThemeSync';

// Font Configuration
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

// Root Site Metadata
export const metadata = {
  title: {
    default: DEFAULT_SITE_SETTINGS.companyName,
    template: `%s | ${DEFAULT_SITE_SETTINGS.companyName}`,
  },
  description: 'IT Inventory Management System',
};

// Component: GlobalThemeLoader
// Loads the saved theme and custom color tokens from PostgreSQL at request time.
async function GlobalThemeLoader() {
  await connection();
  const settings = await getSiteSettings();
  return (
    <ThemeSync
      theme={settings.theme}
      customTheme={settings.customTheme}
    />
  );
}

// Component: RootLayout
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} min-h-dvh bg-background text-foreground antialiased`}
      >
        <Suspense fallback={null}>
          <GlobalThemeLoader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
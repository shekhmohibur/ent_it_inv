// File: src/app/layout.jsx
// Description: Root application layout with dynamic site metadata, base font, and theme-driven document defaults.

import { Inter } from 'next/font/google';
import './globals.css';
import { DEFAULT_SITE_SETTINGS } from '@/lib/siteSettings';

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

// Component: RootLayout
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} min-h-dvh bg-background text-foreground antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
// File: src/lib/siteSettings.server.js
// Description: Server-only loader that fetches SiteSetting from PostgreSQL and maps it to the app settings shape.

import prisma from '@/lib/prisma';
import { DEFAULT_SITE_SETTINGS } from '@/lib/siteSettings';
import { sanitizeCustomTheme } from '@/lib/themes';

// Function: getSiteSettings
// Returns merged database settings or falls back cleanly to DEFAULT_SITE_SETTINGS.
export async function getSiteSettings() {
  try {
    const record = await prisma.siteSetting.findUnique({
      where: { id: 'default' },
    });

    if (!record) {
      return DEFAULT_SITE_SETTINGS;
    }

return {
      companyName: record.companyName || DEFAULT_SITE_SETTINGS.companyName,
      logo: {
        file: record.logoFile || '',
        url: record.logoUrl || '',
      },
      authBackground: {
        file: record.authBgFile || '',
        url: record.authBgUrl || '',
      },
      theme: record.theme || DEFAULT_SITE_SETTINGS.theme,
      customTheme: sanitizeCustomTheme(record.customTheme),
    };
  } catch (error) {
    console.error('[SiteSettings Load Error]:', error);
    return DEFAULT_SITE_SETTINGS;
  }
}
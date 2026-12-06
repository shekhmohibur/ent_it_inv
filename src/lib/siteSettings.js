// File: src/lib/siteSettings.js
// Description: Centralized manageable site settings and media resolver (supports local file path or external URL).

import { DEFAULT_CUSTOM_THEME } from "./themes";

// Default Site Settings (can be overridden by database / site settings later)
export const DEFAULT_SITE_SETTINGS = {
  companyName: 'IT Inventory',
  logo: { file: '', url: '' },
  authBackground: {
    file: '',
    url: 'https://it.kaizerknitwear.com/static/assets/images/auth/Slaid-1.webp',
  },
  theme: 'default',
  customTheme: DEFAULT_CUSTOM_THEME,
};

// Function: resolveMediaSource
// Checks for a local file path first, then falls back to an external link. Returns the first valid source found.
export function resolveMediaSource(media) {
  if (!media) return '';

  // Direct string support (either local path or URL)
  if (typeof media === 'string') {
    return media.trim();
  }

  const fileSource = typeof media.file === 'string' ? media.file.trim() : '';
  const urlSource = typeof media.url === 'string' ? media.url.trim() : '';

  return fileSource || urlSource || '';
}
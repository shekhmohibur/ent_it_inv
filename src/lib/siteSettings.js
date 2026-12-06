// File: src/lib/siteSettings.js
// Description: Centralized manageable site settings and media resolver (supports local file path or external URL).

// Default Site Settings (can be overridden by database / site settings later)
export const DEFAULT_SITE_SETTINGS = {
  companyName: 'Kaizer Knitwears Ltd.',
  logo: {
    file: '', // e.g. '/uploads/logo.png'
    url: 'https://it.kaizerknitwear.com/media/core/branding/logo_IcoB1kA_blIXCOD.png',  // e.g. 'https://example.com/logo.png'
  },
  authBackground: {
    file: '', // e.g. '/uploads/auth-bg.webp'
    url: 'https://it.kaizerknitwear.com/static/assets/images/auth/Slaid-1.webp',
  },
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
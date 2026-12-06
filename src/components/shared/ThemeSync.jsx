// File: src/components/shared/ThemeSync.jsx
// Description: Applies preset or custom database theme variables across the entire document root.

'use client';

import { useEffect } from 'react';
import {
  DEFAULT_THEME_ID,
  CUSTOM_THEME_ID,
  sanitizeCustomTheme,
  getContrastTextColor,
} from '@/lib/themes';

const MANAGED_CSS_VARS = [
  '--background',
  '--foreground',
  '--surface',
  '--surface-hover',
  '--input',
  '--border',
  '--muted',
  '--secondary',
  '--primary',
  '--primary-hover',
  '--primary-foreground',
  '--ring',
  '--danger',
];

// Function: clearCustomThemeVars
// Removes inline custom theme variables so preset [data-theme] or :root rules take over cleanly.
function clearCustomThemeVars(root) {
  for (const cssVar of MANAGED_CSS_VARS) {
    root.style.removeProperty(cssVar);
  }
}

// Function: applyThemeToDocument
// Applies either inline custom tokens or a preset data-theme attribute to <html>.
export function applyThemeToDocument(themeId, customTheme = null) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (themeId === CUSTOM_THEME_ID) {
    const colors = sanitizeCustomTheme(customTheme);
    root.setAttribute('data-theme', CUSTOM_THEME_ID);

    root.style.setProperty('--background', colors.background);
    root.style.setProperty('--foreground', colors.foreground);
    root.style.setProperty('--surface', colors.surface);
    root.style.setProperty(
      '--surface-hover',
      `color-mix(in srgb, ${colors.surface} 92%, ${colors.foreground} 8%)`
    );
    root.style.setProperty('--input', colors.surface);
    root.style.setProperty('--border', colors.border);
    root.style.setProperty('--muted', colors.muted);
    root.style.setProperty(
      '--secondary',
      `color-mix(in srgb, ${colors.surface} 90%, ${colors.foreground} 10%)`
    );
    root.style.setProperty('--primary', colors.primary);
    root.style.setProperty(
      '--primary-hover',
      `color-mix(in srgb, ${colors.primary} 88%, #000000 12%)`
    );
    root.style.setProperty(
      '--primary-foreground',
      getContrastTextColor(colors.primary)
    );
    root.style.setProperty('--ring', colors.primary);
    root.style.setProperty('--danger', '#dc2626');
    return;
  }

  // Preset or Default theme: clear inline custom variables first
  clearCustomThemeVars(root);

  if (!themeId || themeId === DEFAULT_THEME_ID) {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', themeId);
  }
}

// Component: ThemeSync
export default function ThemeSync({
  theme = DEFAULT_THEME_ID,
  customTheme = null,
}) {
  const serializedCustomTheme = JSON.stringify(customTheme || null);

  useEffect(() => {
    const parsedCustom = serializedCustomTheme
      ? JSON.parse(serializedCustomTheme)
      : null;
    applyThemeToDocument(theme, parsedCustom);
  }, [theme, serializedCustomTheme]);

  return null;
}
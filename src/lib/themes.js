// File: src/lib/themes.js
// Description: Enterprise theme presets, custom theme defaults, validation, and CSS variable mapping.

export const DEFAULT_THEME_ID = 'default';
export const CUSTOM_THEME_ID = 'custom';

export const DEFAULT_CUSTOM_THEME = {
  background: '#f8fafc',
  surface: '#ffffff',
  foreground: '#0f172a',
  primary: '#2563eb',
  border: '#e2e8f0',
  muted: '#64748b',
};

export const CUSTOM_THEME_FIELDS = [
  { key: 'background', label: 'Page Background' },
  { key: 'surface', label: 'Card & Sidebar' },
  { key: 'foreground', label: 'Primary Text' },
  { key: 'primary', label: 'Brand Accent' },
  { key: 'border', label: 'Borders' },
  { key: 'muted', label: 'Muted Text' },
];

export const SITE_THEMES = [
  {
    id: 'default',
    name: 'Default',
    description: 'Original clean enterprise blue & light workspace.',
    swatches: {
      background: '#f8fafc',
      surface: '#ffffff',
      primary: '#2563eb',
      foreground: '#0f172a',
    },
  },
  {
    id: 'slate-dark',
    name: 'Enterprise Dark',
    description: 'High-contrast dark workspace for low-light operations.',
    swatches: {
      background: '#0b1120',
      surface: '#111827',
      primary: '#3b82f6',
      foreground: '#f1f5f9',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald Ops',
    description: 'Crisp light surface with emerald accents.',
    swatches: {
      background: '#f4f7f6',
      surface: '#ffffff',
      primary: '#059669',
      foreground: '#0f172a',
    },
  },
  {
    id: 'indigo',
    name: 'Indigo Pro',
    description: 'Modern corporate indigo on cool neutral surfaces.',
    swatches: {
      background: '#f5f7ff',
      surface: '#ffffff',
      primary: '#4f46e5',
      foreground: '#0f172a',
    },
  },
  {
    id: 'carbon',
    name: 'Carbon Midnight',
    description: 'Neutral charcoal dark mode with cyan highlights.',
    swatches: {
      background: '#09090b',
      surface: '#18181b',
      primary: '#06b6d4',
      foreground: '#fafafa',
    },
  },
];

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{6})$/;

// Function: isValidThemeId
export function isValidThemeId(themeId) {
  return themeId === CUSTOM_THEME_ID || SITE_THEMES.some((t) => t.id === themeId);
}

// Function: sanitizeCustomTheme
// Ensures every custom theme token is a valid 6-digit hex color.
export function sanitizeCustomTheme(input) {
  const source = input && typeof input === 'object' ? input : {};
  const result = { ...DEFAULT_CUSTOM_THEME };

  for (const key of Object.keys(DEFAULT_CUSTOM_THEME)) {
    const value = typeof source[key] === 'string' ? source[key].trim() : '';
    if (HEX_COLOR_REGEX.test(value)) {
      result[key] = value.toLowerCase();
    }
  }

  return result;
}

// Function: getContrastTextColor
// Returns white or dark text depending on background luminance for button legibility.
export function getContrastTextColor(hex) {
  if (!HEX_COLOR_REGEX.test(hex)) return '#ffffff';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#0f172a' : '#ffffff';
}
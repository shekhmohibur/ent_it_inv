// File: src/app/api/settings/route.js
// Description: GET current site settings and PUT updates (admin-only) with file upload, URL, preset theme, and custom theme support.

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import path from 'path';
import fs from 'fs/promises';
import prisma from '@/lib/prisma';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';
import { getSiteSettings } from '@/lib/siteSettings.server';
import {
  DEFAULT_THEME_ID,
  isValidThemeId,
  sanitizeCustomTheme,
} from '@/lib/themes';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'site');

// Function: saveUploadedImage
// Validates and writes an uploaded image file to public/uploads/site and returns its public path.
async function saveUploadedImage(file, prefix) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Only PNG, JPG, WEBP, and SVG images are allowed.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image size must be 5 MB or less.');
  }

  const extMap = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/webp': '.webp',
    'image/svg+xml': '.svg',
  };
  const ext = extMap[file.type] || '.png';
  const fileName = `${prefix}-${Date.now()}${ext}`;

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(UPLOAD_DIR, fileName), buffer);

  return `/uploads/site/${fileName}`;
}

// Handler: GET - Fetch current site settings
export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({ settings }, { status: 200 });
}

// Handler: PUT - Update site settings (Admin only)
export async function PUT(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    if (session.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only administrators can update site settings.' },
        { status: 403 }
      );
    }

    const formData = await request.formData();

    // Load current settings first before referencing `current` anywhere
    const current = await getSiteSettings();

    const companyName = String(formData.get('companyName') || '').trim();
    const logoUrl = String(formData.get('logoUrl') || '').trim();
    const authBgUrl = String(formData.get('authBgUrl') || '').trim();
    const rawTheme = String(formData.get('theme') || DEFAULT_THEME_ID).trim();
    const theme = isValidThemeId(rawTheme) ? rawTheme : DEFAULT_THEME_ID;
    const clearLogoFile = formData.get('clearLogoFile') === 'true';
    const clearAuthBgFile = formData.get('clearAuthBgFile') === 'true';

    if (!companyName) {
      return NextResponse.json(
        { error: 'Company name is required.' },
        { status: 400 }
      );
    }

    // Parse and sanitize custom theme JSON
    let parsedCustomTheme = sanitizeCustomTheme(current.customTheme);
    const rawCustomTheme = formData.get('customTheme');
    if (typeof rawCustomTheme === 'string' && rawCustomTheme.trim()) {
      try {
        parsedCustomTheme = sanitizeCustomTheme(JSON.parse(rawCustomTheme));
      } catch {
        parsedCustomTheme = sanitizeCustomTheme(current.customTheme);
      }
    }

    // Resolve logo file path
    let logoFile = clearLogoFile ? '' : current.logo.file;
    const uploadedLogo = formData.get('logoFile');
    if (uploadedLogo && typeof uploadedLogo === 'object' && uploadedLogo.size > 0) {
      logoFile = await saveUploadedImage(uploadedLogo, 'logo');
    }

    // Resolve auth background file path
    let authBgFile = clearAuthBgFile ? '' : current.authBackground.file;
    const uploadedBg = formData.get('authBgFile');
    if (uploadedBg && typeof uploadedBg === 'object' && uploadedBg.size > 0) {
      authBgFile = await saveUploadedImage(uploadedBg, 'auth-bg');
    }

    const saved = await prisma.siteSetting.upsert({
      where: { id: 'default' },
      update: {
        companyName,
        logoFile,
        logoUrl,
        authBgFile,
        authBgUrl,
        theme,
        customTheme: parsedCustomTheme,
      },
      create: {
        id: 'default',
        companyName,
        logoFile,
        logoUrl,
        authBgFile,
        authBgUrl,
        theme,
        customTheme: parsedCustomTheme,
      },
    });

    return NextResponse.json(
      {
        message: 'Site settings saved successfully.',
        settings: {
          companyName: saved.companyName,
          logo: { file: saved.logoFile, url: saved.logoUrl },
          authBackground: { file: saved.authBgFile, url: saved.authBgUrl },
          theme: saved.theme,
          customTheme: sanitizeCustomTheme(saved.customTheme),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[SiteSettings Update Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update site settings.' },
      { status: 500 }
    );
  }
}
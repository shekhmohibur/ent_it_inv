// File: src/hooks/useSiteSettingsForm.js
// Description: Isolated state, file preview handling, live preset/custom theme preview, and FormData submission.

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { resolveMediaSource } from '@/lib/siteSettings';
import {
  DEFAULT_THEME_ID,
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_THEME,
  sanitizeCustomTheme,
} from '@/lib/themes';
import { applyThemeToDocument } from '@/components/shared/ThemeSync';

// Hook: useSiteSettingsForm
export default function useSiteSettingsForm(initialSettings) {
  const router = useRouter();

  const [companyName, setCompanyName] = useState(initialSettings?.companyName || '');
  const [logoUrl, setLogoUrl] = useState(initialSettings?.logo?.url || '');
  const [existingLogoFile, setExistingLogoFile] = useState(initialSettings?.logo?.file || '');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [clearLogoFile, setClearLogoFile] = useState(false);

  const [authBgUrl, setAuthBgUrl] = useState(initialSettings?.authBackground?.url || '');
  const [existingAuthBgFile, setExistingAuthBgFile] = useState(
    initialSettings?.authBackground?.file || ''
  );
  const [authBgFile, setAuthBgFile] = useState(null);
  const [authBgPreview, setAuthBgPreview] = useState('');
  const [clearAuthBgFile, setClearAuthBgFile] = useState(false);

  const [theme, setTheme] = useState(initialSettings?.theme || DEFAULT_THEME_ID);
  const [customTheme, setCustomTheme] = useState(() =>
    sanitizeCustomTheme(initialSettings?.customTheme)
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Clean up object URLs on unmount or file swap
  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      if (authBgPreview) URL.revokeObjectURL(authBgPreview);
    };
  }, [logoPreview, authBgPreview]);

  // Handler: handleLogoFileChange
  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(file);
    setLogoPreview(file ? URL.createObjectURL(file) : '');
    setClearLogoFile(false);
    setServerError('');
    setSuccessMessage('');
  };

  // Handler: handleAuthBgFileChange
  const handleAuthBgFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (authBgPreview) URL.revokeObjectURL(authBgPreview);
    setAuthBgFile(file);
    setAuthBgPreview(file ? URL.createObjectURL(file) : '');
    setClearAuthBgFile(false);
    setServerError('');
    setSuccessMessage('');
  };

  // Handler: handleRemoveLogoFile
  const handleRemoveLogoFile = () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(null);
    setLogoPreview('');
    setExistingLogoFile('');
    setClearLogoFile(true);
  };

  // Handler: handleRemoveAuthBgFile
  const handleRemoveAuthBgFile = () => {
    if (authBgPreview) URL.revokeObjectURL(authBgPreview);
    setAuthBgFile(null);
    setAuthBgPreview('');
    setExistingAuthBgFile('');
    setClearAuthBgFile(true);
  };

  // Handler: handleThemeChange
  // Switches between preset themes and custom theme with live preview.
  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    applyThemeToDocument(nextTheme, customTheme);
    setServerError('');
    setSuccessMessage('');
  };

  // Handler: handleCustomColorChange
  // Updates a single custom color token and previews it immediately on :root.
  const handleCustomColorChange = (key, value) => {
    const nextCustomTheme = { ...customTheme, [key]: value };
    setCustomTheme(nextCustomTheme);
    setTheme(CUSTOM_THEME_ID);
    applyThemeToDocument(CUSTOM_THEME_ID, nextCustomTheme);
    setServerError('');
    setSuccessMessage('');
  };

  // Handler: handleResetCustomTheme
  // Restores custom color tokens to the default palette.
  const handleResetCustomTheme = () => {
    const resetColors = { ...DEFAULT_CUSTOM_THEME };
    setCustomTheme(resetColors);
    setTheme(CUSTOM_THEME_ID);
    applyThemeToDocument(CUSTOM_THEME_ID, resetColors);
    setServerError('');
    setSuccessMessage('');
  };

  // Resolved live previews (file takes priority over URL)
  const effectiveLogoPreview =
    logoPreview || resolveMediaSource({ file: existingLogoFile, url: logoUrl });
  const effectiveAuthBgPreview =
    authBgPreview || resolveMediaSource({ file: existingAuthBgFile, url: authBgUrl });

  // Handler: handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    if (!companyName.trim()) {
      setServerError('Company name is required.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('companyName', companyName.trim());
      payload.append('logoUrl', logoUrl.trim());
      payload.append('authBgUrl', authBgUrl.trim());
      payload.append('clearLogoFile', String(clearLogoFile));
      payload.append('clearAuthBgFile', String(clearAuthBgFile));
      payload.append('theme', theme);
      payload.append('customTheme', JSON.stringify(customTheme));

      if (logoFile) payload.append('logoFile', logoFile);
      if (authBgFile) payload.append('authBgFile', authBgFile);

      const res = await fetch('/api/settings', {
        method: 'PUT',
        body: payload,
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json()
        : null;

      if (!res.ok) {
        setServerError(
          data?.error || `Server error (${res.status}). Check terminal logs.`
        );
        return;
      }

      setExistingLogoFile(data?.settings?.logo?.file || '');
      setExistingAuthBgFile(data?.settings?.authBackground?.file || '');

      const savedTheme = data?.settings?.theme || theme;
      const savedCustom = sanitizeCustomTheme(
        data?.settings?.customTheme || customTheme
      );
      setTheme(savedTheme);
      setCustomTheme(savedCustom);
      applyThemeToDocument(savedTheme, savedCustom);

      setLogoFile(null);
      setAuthBgFile(null);
      setClearLogoFile(false);
      setClearAuthBgFile(false);
      setSuccessMessage(data?.message || 'Site settings saved.');

      router.refresh();
    } catch (err) {
      console.error('[Save Settings Error]:', err);
      setServerError(err?.message || 'Network error. Could not save settings.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    companyName,
    setCompanyName,
    logoUrl,
    setLogoUrl,
    existingLogoFile,
    logoFile,
    effectiveLogoPreview,
    authBgUrl,
    setAuthBgUrl,
    existingAuthBgFile,
    authBgFile,
    effectiveAuthBgPreview,
    theme,
    customTheme,
    handleThemeChange,
    handleCustomColorChange,
    handleResetCustomTheme,
    isSubmitting,
    serverError,
    successMessage,
    handleLogoFileChange,
    handleAuthBgFileChange,
    handleRemoveLogoFile,
    handleRemoveAuthBgFile,
    handleSubmit,
  };
}
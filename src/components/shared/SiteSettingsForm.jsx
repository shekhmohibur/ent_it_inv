// File: src/components/shared/SiteSettingsForm.jsx
// Description: Full-width admin settings form with branding/media on the left and Site Theme selector on the right.

'use client';

import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';
import useSiteSettingsForm from '@/hooks/useSiteSettingsForm';
import { SITE_THEMES, DEFAULT_THEME_ID, CUSTOM_THEME_FIELDS, CUSTOM_THEME_ID } from '@/lib/themes';

// Component: SiteSettingsForm
export default function SiteSettingsForm({ initialSettings }) {
  const {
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
    handleThemeChange,
    isSubmitting,
    serverError,
    successMessage,
    handleLogoFileChange,
    handleAuthBgFileChange,
    handleRemoveLogoFile,
    handleRemoveAuthBgFile,
    handleSubmit,
    customTheme,
    handleCustomColorChange,
    handleResetCustomTheme,
  } = useSiteSettingsForm(initialSettings);

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-5">
      {/* Feedback Alerts */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger sm:text-sm"
        >
          {serverError}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:text-sm"
        >
          {successMessage}
        </div>
      )}

      {/* Main Full-Width 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {/* Left Column: Company Identity, Logo & Auth Background */}
        <div className="space-y-5 xl:col-span-8">
          {/* Company Identity Card */}
          <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-foreground sm:text-lg">
              Company Identity
            </h2>
            <p className="mt-1 text-xs text-muted sm:text-sm">
              Shown in the topbar, authentication screens, and browser tab title.
            </p>

            <div className="mt-4 max-w-xl">
              <Input
                id="settings-companyName"
                name="companyName"
                label="Company Name"
                type="text"
                placeholder="e.g. Kaizer Knitwears Ltd."
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
          </section>

          {/* Media Assets Grid */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Company Logo Card */}
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
              <h2 className="text-base font-semibold text-foreground sm:text-lg">
                Company Logo
              </h2>
              <p className="mt-1 text-xs text-muted sm:text-sm">
                Upload a local file or provide an image URL. Uploaded files take priority.
              </p>

              <div className="mt-4 flex h-24 items-center justify-center rounded-xl border border-dashed border-border bg-background p-4">
                {effectiveLogoPreview ? (
                  <img
                    src={effectiveLogoPreview}
                    alt="Company logo preview"
                    className="max-h-14 w-auto object-contain"
                  />
                ) : (
                  <span className="text-xs text-muted">No logo configured</span>
                )}
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="settings-logoFile"
                    className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
                  >
                    Upload Logo File
                  </label>
                  <input
                    id="settings-logoFile"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoFileChange}
                    className="block w-full cursor-pointer rounded-lg border border-border bg-input px-3 py-2 text-xs text-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/20 sm:text-sm"
                  />
                  {(existingLogoFile || logoFile) && (
                    <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
                      <span className="truncate">
                        Active file: {logoFile ? logoFile.name : existingLogoFile}
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveLogoFile}
                        className="ml-2 shrink-0 cursor-pointer font-semibold text-danger hover:underline"
                      >
                        Remove file
                      </button>
                    </div>
                  )}
                </div>

                <Input
                  id="settings-logoUrl"
                  name="logoUrl"
                  label="Or Logo Image URL"
                  type="url"
                  placeholder="https://example.com/logo.png"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                />
              </div>
            </section>

            {/* Auth Background Card */}
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
              <h2 className="text-base font-semibold text-foreground sm:text-lg">
                Auth Page Background
              </h2>
              <p className="mt-1 text-xs text-muted sm:text-sm">
                Displayed behind Login, Request Access, and Forgot Password cards.
              </p>

              <div
                className="mt-4 flex h-24 items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-background bg-cover bg-center"
                style={
                  effectiveAuthBgPreview
                    ? { backgroundImage: `url("${effectiveAuthBgPreview}")` }
                    : undefined
                }
              >
                {!effectiveAuthBgPreview && (
                  <span className="text-xs text-muted">No background configured</span>
                )}
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="settings-authBgFile"
                    className="mb-1 block text-xs font-medium text-foreground sm:text-sm"
                  >
                    Upload Background File
                  </label>
                  <input
                    id="settings-authBgFile"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleAuthBgFileChange}
                    className="block w-full cursor-pointer rounded-lg border border-border bg-input px-3 py-2 text-xs text-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/20 sm:text-sm"
                  />
                  {(existingAuthBgFile || authBgFile) && (
                    <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
                      <span className="truncate">
                        Active file: {authBgFile ? authBgFile.name : existingAuthBgFile}
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveAuthBgFile}
                        className="ml-2 shrink-0 cursor-pointer font-semibold text-danger hover:underline"
                      >
                        Remove file
                      </button>
                    </div>
                  )}
                </div>

                <Input
                  id="settings-authBgUrl"
                  name="authBgUrl"
                  label="Or Background Image URL"
                  type="url"
                  placeholder="https://example.com/auth-bg.webp"
                  value={authBgUrl}
                  onChange={(e) => setAuthBgUrl(e.target.value)}
                />
              </div>
            </section>
          </div>
        </div>

        {/* Right Column: Site Theme Selector Panel */}
        <aside className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground sm:text-lg">
              Site Theme
            </h2>
            {theme !== DEFAULT_THEME_ID && (
              <button
                type="button"
                onClick={() => handleThemeChange(DEFAULT_THEME_ID)}
                className="cursor-pointer text-xs font-semibold text-primary hover:underline"
              >
                Reset to Default
              </button>
            )}
          </div>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            Select a theme to preview live, then save to apply across the portal.
          </p>

          {/* Theme Preset Options */}
          <div className="mt-4 space-y-2.5">
            {SITE_THEMES.map((item) => {
              const isSelected = theme === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleThemeChange(item.id)}
                  aria-pressed={isSelected}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-border bg-background hover:bg-surface-hover'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground sm:text-sm">
                        {item.name}
                      </span>
                      {item.id === DEFAULT_THEME_ID && (
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted">
                          Original
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted line-clamp-1">
                      {item.description}
                    </p>
                  </div>

                  {/* Color Swatch Preview */}
                  <div className="flex shrink-0 items-center -space-x-1">
                    <span
                      className="h-5 w-5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.swatches.background }}
                    />
                    <span
                      className="h-5 w-5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.swatches.surface }}
                    />
                    <span
                      className="h-5 w-5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.swatches.primary }}
                    />
                  </div>
                </button>
              );
            })}
            {/* Custom Theme Option */}
            <div
              className={`rounded-xl border transition-all ${
                theme === CUSTOM_THEME_ID
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                  : 'border-border bg-background hover:bg-surface-hover'
              }`}
            >
              <button
                type="button"
                onClick={() => handleThemeChange(CUSTOM_THEME_ID)}
                aria-pressed={theme === CUSTOM_THEME_ID}
                className="flex w-full cursor-pointer items-center justify-between gap-3 p-3 text-left"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground sm:text-sm">
                      Custom Theme
                    </span>
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      Custom
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted line-clamp-1">
                    Define your own brand colors across the entire portal.
                  </p>
                </div>

                {/* Live Custom Swatches */}
                <div className="flex shrink-0 items-center -space-x-1">
                  <span
                    className="h-5 w-5 rounded-full border border-black/15"
                    style={{ backgroundColor: customTheme?.background }}
                  />
                  <span
                    className="h-5 w-5 rounded-full border border-black/15"
                    style={{ backgroundColor: customTheme?.surface }}
                  />
                  <span
                    className="h-5 w-5 rounded-full border border-black/15"
                    style={{ backgroundColor: customTheme?.primary }}
                  />
                </div>
              </button>

              {/* Color Pickers Panel (Visible when Custom Theme is selected) */}
              {theme === CUSTOM_THEME_ID && (
                <div className="border-t border-border/70 px-3 pt-3 pb-3.5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Color Tokens
                    </span>
                    <button
                      type="button"
                      onClick={handleResetCustomTheme}
                      className="cursor-pointer text-[11px] font-semibold text-primary hover:underline"
                    >
                      Reset colors
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {CUSTOM_THEME_FIELDS.map((field) => (
                      <label
                        key={field.key}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5"
                      >
                        <span className="truncate text-xs font-medium text-foreground">
                          {field.label}
                        </span>
                        <div className="flex shrink-0 items-center gap-1.5">
                            <span className="font-mono text-[11px] uppercase text-muted">
                            {customTheme?.[field.key] || '#000000'}
                            </span>
                            <input
                            type="color"
                            value={customTheme?.[field.key] || '#000000'}
                            onChange={(e) => handleCustomColorChange(field.key, e.target.value)}
                            aria-label={field.label}
                            className="h-6 w-6 cursor-pointer rounded border border-border bg-transparent p-0"
                            />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Save Action Footer */}
      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </form>
  );
}
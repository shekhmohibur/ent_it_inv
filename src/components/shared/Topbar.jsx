// File: src/components/shared/Topbar.jsx
// Description: Responsive, theme-driven enterprise topbar with brand mark, global search, notifications, and user profile dropdown.

'use client';

import Link from 'next/link';
import useTopbar from '@/hooks/useTopbar';
import { DEFAULT_SITE_SETTINGS, resolveMediaSource } from '@/lib/siteSettings';

// Component: Topbar
export default function Topbar({
  user,
  settings = {},
  notificationCount = 0,
  onMenuToggle,
  onSearch,
}) {
  const {
    initials,
    searchQuery,
    setSearchQuery,
    isMenuOpen,
    isLoggingOut,
    menuRef,
    toggleMenu,
    closeMenu,
    handleSearchSubmit,
    handleLogout,
  } = useTopbar({ user, onSearch });

  const companyName = settings.companyName ?? DEFAULT_SITE_SETTINGS.companyName;
  const logoSrc = resolveMediaSource(settings.logo ?? DEFAULT_SITE_SETTINGS.logo);

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-3 border-b border-border bg-surface/95 px-3 backdrop-blur-md sm:h-16 sm:px-5 lg:px-6 2xl:h-18 2xl:px-8">
      {/* Left Section: Sidebar Toggle & Brand */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 focus:outline-none"
        >
          {logoSrc && (
            <img
              src={logoSrc}
              alt={companyName ? `${companyName} logo` : 'Company logo'}
              className="h-7 w-auto max-w-28 shrink-0 object-contain sm:h-8 2xl:h-9"
            />
          )}
          <span className="truncate text-sm font-bold tracking-tight text-foreground sm:text-base 2xl:text-lg">
            {companyName}
          </span>
        </Link>
        {typeof onMenuToggle === 'function' && (
          <button
            type="button"
            onClick={onMenuToggle}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-surface-hover transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Center Section: Global Quick Search */}
      <form
        onSubmit={handleSearchSubmit}
        className="hidden max-w-md flex-1 md:block lg:max-w-lg"
      >
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assets, serial no, or employee..."
            aria-label="Search inventory"
            className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-sm text-foreground placeholder:text-muted/70 transition-all focus:border-primary focus:outline-none focus:ring-4 focus:ring-ring/20 2xl:h-10 2xl:text-base"
          />
        </div>
      </form>

      {/* Right Section: Notifications & User Profile Dropdown */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Notifications Button */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground transition-colors 2xl:h-10 2xl:w-10"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4.5 w-4.5"
            aria-hidden="true"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {notificationCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-danger ring-2 ring-surface" />
          )}
        </button>

        {/* User Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-background py-1 pr-2 pl-1.5 hover:bg-surface-hover transition-colors sm:pr-2.5"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-xs font-bold text-primary 2xl:h-8 2xl:w-8">
              {initials}
            </span>
            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-xs font-semibold leading-tight text-foreground 2xl:text-sm">
                {user?.fullName || 'User'}
              </p>
              <p className="text-[11px] leading-tight text-muted">
                {user?.role || 'USER'}
              </p>
            </div>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-3.5 w-3.5 text-muted transition-transform ${
                isMenuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {/* Dropdown Menu */}
          {isMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-xl shadow-black/10"
            >
              <div className="border-b border-border px-3 py-2">
                <p className="truncate text-xs font-semibold text-foreground sm:text-sm">
                  {user?.fullName || 'User'}
                </p>
                <p className="truncate text-xs text-muted">
                  {user?.email || ''}
                </p>
              </div>

              <div className="py-1">
                <Link
                  href="/profile"
                  role="menuitem"
                  onClick={closeMenu}
                  className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-hover transition-colors sm:text-sm"
                >
                  Profile
                </Link>
                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={closeMenu}
                  className="flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-hover transition-colors sm:text-sm"
                >
                  Settings
                </Link>
              </div>

              <div className="border-t border-border pt-1">
                <button
                  type="button"
                  role="menuitem"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-xs font-semibold text-danger hover:bg-danger/10 disabled:opacity-50 transition-colors sm:text-sm"
                >
                  {isLoggingOut ? 'Signing out...' : 'Sign out'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
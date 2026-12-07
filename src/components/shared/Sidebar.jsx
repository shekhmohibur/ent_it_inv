// File: src/components/shared/Sidebar.jsx
// Description: Smoothly collapsible enterprise sidebar with CSS grid-row accordion submenus and mobile drawer.

'use client';

import Link from 'next/link';
import useSidebar from '@/hooks/useSidebar';
import { DEFAULT_SITE_SETTINGS, resolveMediaSource } from '@/lib/siteSettings';

// Function: NavIcon
// Renders inline SVG icons for top-level sidebar items.
function NavIcon({ name, className = 'h-4.5 w-4.5 shrink-0' }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  switch (name) {
    case 'dashboard':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
      );
    case 'assets':
      return (
        <svg {...props}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      );
    case 'allocations':
      return (
        <svg {...props}>
          <path d="M16 3h5v5" />
          <path d="M8 3H3v5" />
          <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3" />
          <path d="m15 9 6-6" />
        </svg>
      );
    case 'maintenance':
      return (
        <svg {...props}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case 'reports':
      return (
        <svg {...props}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case 'users':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    default:
      return null;
  }
}

// Component: Sidebar
export default function Sidebar({
  userRole = 'USER',
  isMobileOpen = false,
  isCollapsed = false,
  onCloseMobile,
  onToggleCollapse,
  onExpandDesktop,
  settings,
}) {
  const { visibleGroups, openMenuId, toggleMenu, isRouteActive } = useSidebar({
    userRole,
    isCollapsed,
    onExpandDesktop,
  });

    const companyName = settings.companyName ?? DEFAULT_SITE_SETTINGS.companyName;
    const logoSrc = resolveMediaSource(settings.logo ?? DEFAULT_SITE_SETTINGS.logo);
    
  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <div
        aria-hidden="true"
        onClick={onCloseMobile}
        className={`fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[1px] transition-opacity duration-300 lg:hidden ${
          isMobileOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Sidebar Rail */}
      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col overflow-hidden border-r border-border bg-surface transition-[width,transform] duration-300 ease-in-out lg:sticky lg:top-16 lg:z-20 lg:h-[calc(100dvh-4rem)] 2xl:lg:top-18 2xl:lg:h-[calc(100dvh-4.5rem)] ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-64 lg:w-18' : 'w-64 2xl:w-72'}`}
      >
        {/* Mobile Drawer Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4 lg:hidden">
          {logoSrc && (
            <img
              src={logoSrc}
              alt={companyName ? `${companyName} logo` : 'Company logo'}
              className="h-7 w-auto max-w-28 shrink-0 object-contain sm:h-8 2xl:h-9"
            />
          )}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Navigation Links & Accordion Menus */}
        <nav className="flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-3 py-4">
          {visibleGroups.map((section) => (
            <div key={section.group}>
              <p
                className={`mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted transition-opacity duration-200 ${
                  isCollapsed ? 'lg:hidden' : 'opacity-100'
                }`}
              >
                {section.group}
              </p>

              <ul className="space-y-1">
                {section.items.map((item) => {
                  const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                  const isOpen = openMenuId === item.id && !isCollapsed;
                  const hasActiveChild =
                    hasChildren && item.children.some((sub) => isRouteActive(sub.href));
                  const isDirectActive = !hasChildren && isRouteActive(item.href);

                  // Direct Link Item (No Submenu)
                  if (!hasChildren) {
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={onCloseMobile}
                          title={isCollapsed ? item.label : undefined}
                          className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors 2xl:py-2.5 2xl:text-base ${
                            isCollapsed ? 'lg:justify-center lg:px-0' : ''
                          } ${
                            isDirectActive
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted hover:bg-surface-hover hover:text-foreground'
                          }`}
                        >
                          <NavIcon name={item.icon} />
                          <span
                            className={`whitespace-nowrap transition-opacity duration-200 ${
                              isCollapsed ? 'lg:hidden' : 'truncate'
                            }`}
                          >
                            {item.label}
                          </span>
                        </Link>
                      </li>
                    );
                  }

                  // Accordion Parent Item (With Submenu)
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => toggleMenu(item.id)}
                        aria-expanded={isOpen}
                        title={isCollapsed ? item.label : undefined}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors 2xl:py-2.5 2xl:text-base ${
                          isCollapsed ? 'lg:justify-center lg:px-0' : ''
                        } ${
                          hasActiveChild
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted hover:bg-surface-hover hover:text-foreground'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <NavIcon name={item.icon} />
                          <span
                            className={`whitespace-nowrap ${
                              isCollapsed ? 'lg:hidden' : 'truncate'
                            }`}
                          >
                            {item.label}
                          </span>
                        </span>

                        {/* Accordion Chevron */}
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          } ${isCollapsed ? 'lg:hidden' : ''}`}
                          aria-hidden="true"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>

                      {/* Smooth Accordion Submenu Panel (CSS Grid Row Transition) */}
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                          isOpen
                            ? 'grid-rows-[1fr] opacity-100'
                            : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <ul className="overflow-hidden">
                          <div className="mt-1 ml-4.5 space-y-0.5 border-l border-border pl-3 pb-1">
                            {item.children.map((sub) => {
                              const isSubActive = isRouteActive(sub.href);
                              return (
                                <li key={sub.href}>
                                  <Link
                                    href={sub.href}
                                    onClick={onCloseMobile}
                                    className={`block rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                                      isSubActive
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted hover:bg-surface-hover hover:text-foreground'
                                    }`}
                                  >
                                    {sub.label}
                                  </Link>
                                </li>
                              );
                            })}
                          </div>
                        </ul>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
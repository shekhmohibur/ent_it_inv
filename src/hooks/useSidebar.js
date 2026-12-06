// File: src/hooks/useSidebar.js
// Description: Isolated state for single-open accordion submenus, role filtering, and active route detection.

'use client';

import { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { SIDEBAR_NAVIGATION } from '@/lib/navigation';

// Function: findActiveMenuId
// Returns the parent menu id whose submenu matches the current pathname.
function findActiveMenuId(groups, pathname) {
  for (const section of groups) {
    for (const item of section.items) {
      if (
        item.children?.some(
          (sub) =>
            sub.href === pathname ||
            (sub.href !== '/' && pathname.startsWith(`${sub.href}/`))
        )
      ) {
        return item.id;
      }
    }
  }
  return null;
}

// Hook: useSidebar
export default function useSidebar({ userRole = 'USER', isCollapsed, onExpandDesktop }) {
  const pathname = usePathname();

  // Filter navigation groups and items by user role
  const visibleGroups = useMemo(() => {
    return SIDEBAR_NAVIGATION.map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.roles || item.roles.includes(userRole)
      ),
    })).filter((section) => section.items.length > 0);
  }, [userRole]);

  const [openMenuId, setOpenMenuId] = useState(() =>
    findActiveMenuId(visibleGroups, pathname)
  );

  // Auto-open the matching accordion group when navigating to a submenu route
  useEffect(() => {
    const activeParentId = findActiveMenuId(visibleGroups, pathname);
    if (activeParentId) {
      setOpenMenuId(activeParentId);
    }
  }, [pathname, visibleGroups]);

  // Handler: toggleMenu (Accordion behavior: only one submenu open at a time)
  const toggleMenu = (menuId) => {
    // If sidebar is collapsed on desktop, expand it first and open this menu
    if (isCollapsed && typeof onExpandDesktop === 'function') {
      onExpandDesktop();
      setOpenMenuId(menuId);
      return;
    }

    setOpenMenuId((prev) => (prev === menuId ? null : menuId));
  };

  // Function: isRouteActive
  const isRouteActive = (href) => {
    if (!href) return false;
    return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
  };

  return {
    visibleGroups,
    openMenuId,
    toggleMenu,
    isRouteActive,
  };
}
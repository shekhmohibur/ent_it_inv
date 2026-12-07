// File: src/templates/DashboardTemplate.jsx
// Description: Authenticated shell connecting the Topbar toggle button to mobile drawer and desktop smooth collapse.

'use client';

import { useState } from 'react';
import Topbar from '@/components/shared/Topbar';
import Sidebar from '@/components/shared/Sidebar';
import LiveSync from '@/components/shared/LiveSync';

// Component: DashboardTemplate
export default function DashboardTemplate({
  user,
  settings = {},
  notificationCount = 0,
  onSearch,
  children,
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Handler: handleMenuToggle
  // Toggles mobile drawer on small screens and smooth collapse on desktop (lg >= 1024px).
  const handleMenuToggle = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setIsCollapsed((prev) => !prev);
    } else {
      setIsMobileOpen((prev) => !prev);
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-background text-foreground">
      <LiveSync/>
      {/* Sticky Topbar */}
      <Topbar
        user={user}
        settings={settings}
        notificationCount={notificationCount}
        onSearch={onSearch}
        onMenuToggle={handleMenuToggle}
      />

      {/* Sidebar + Main Content Area */}
      <div className="flex flex-1">
        <Sidebar
          userRole={user?.role}
          isMobileOpen={isMobileOpen}
          isCollapsed={isCollapsed}
          settings={settings}
          onCloseMobile={() => setIsMobileOpen(false)}
          onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
          onExpandDesktop={() => setIsCollapsed(false)}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 2xl:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
// File: src/hooks/useTopbar.js
// Description: Isolated state, click-outside handling, search submission, and logout logic for the Topbar.

'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

// Function: getUserInitials
// Extracts up to 2 uppercase initials from a user's full name.
function getUserInitials(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Hook: useTopbar
export default function useTopbar({ user, onSearch }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuRef = useRef(null);

  const initials = getUserInitials(user?.fullName);

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  // Handler: toggleMenu
  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  // Handler: closeMenu
  const closeMenu = () => setIsMenuOpen(false);

  // Handler: handleSearchSubmit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (typeof onSearch === 'function') {
      onSearch(trimmed);
    }
  };

  // Handler: handleLogout
  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('[Logout Error]:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return {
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
  };
}
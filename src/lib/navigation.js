// File: src/lib/navigation.js
// Description: Centralized sidebar navigation groups with nested submenu items for the accordion system.

export const SIDEBAR_NAVIGATION = [
  {
    group: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', href: '/', icon: 'dashboard' },
      { id: 'reports', label: 'Reports', href: '/reports', icon: 'reports' },
    ],
  },
  {
    group: 'Inventory',
    items: [
      {
        id: 'assets',
        label: 'Assets',
        icon: 'assets',
        children: [
          { label: 'All Assets', href: '/assets' },
          { label: 'Add New Asset', href: '/assets/new' },
        ],
      },
      {
        id: 'stock',
        label: 'Stock Inventory',
        href: '/stock',
        icon: 'assets',
      },
      {
        id: 'categories',
        label: 'Categories',
        href: '/categories',
        icon: 'assets',
        roles: ['ADMIN'],
      },
      {
        id: 'allocations',
        label: 'Allocations',
        icon: 'allocations',
        children: [
          { label: 'Assigned Assets', href: '/allocations' },
          { label: 'Assign Asset', href: '/allocations/new' },
          { label: 'Return History', href: '/allocations/history' },
        ],
      },
      {
        id: 'maintenance',
        label: 'Maintenance',
        icon: 'maintenance',
        children: [
          { label: 'Repair Logs', href: '/maintenance' },
          { label: 'Scheduled Service', href: '/maintenance/schedule' },
        ],
      },
    ],
  },
  {
    group: 'Procurement',
    items: [
      {
        id: 'requisitions',
        label: 'Requisitions',
        href: '/requisitions',
        icon: 'allocations',
      },
      {
        id: 'purchases',
        label: 'Purchases',
        href: '/purchases',
        icon: 'assets',
        roles: ['ADMIN'],
      },
    ],
  },
  {
    group: 'Administration',
    items: [
      {
        id: 'employees',
        label: 'Employees',
        icon: 'users',
        roles: ['ADMIN'],
        children: [
          { label: 'All Employees', href: '/employees' },
          { label: 'Add Employee', href: '/employees/new' },
        ],
      },
      {
        id: 'users',
        label: 'Users & Access',
        icon: 'users',
        roles: ['ADMIN'],
        children: [
          { label: 'All Users', href: '/users' },
          { label: 'Manage Roles', href: '/users/roles' },
        ],
      },
      {
        id: 'settings',
        label: 'Settings',
        href: '/settings',
        icon: 'settings',
        roles: ['ADMIN'],
      },
    ],
  },
];
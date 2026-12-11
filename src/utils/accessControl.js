import { permissionRegistry } from '../config/permissionRegistry.js';

const pathModules = [
  ['/lead-management', 'lead'], ['/asset-management', 'asset'], ['/purchases', 'purchases'],
  ['/sales', 'sales'], ['/project', 'project'], ['/resources', 'resources'], ['/reports', 'reports'],
  ['/settings', 'settings'], ['/customers', 'sales'],
];
const permissionModuleAliases = {
  purchases: 'purchase',
  'lead-management': 'lead',
  'asset-management': 'asset',
};

function permissionModuleCode(module = '') {
  const normalized = String(module).trim().toLowerCase();
  return permissionModuleAliases[normalized] || normalized;
}

export function moduleForPath(pathname='') { return pathModules.find(([prefix]) => pathname.startsWith(prefix))?.[1] || 'dashboard'; }
export function canAccessModule(user, module) {
  if (!user) return false;
  if (user.role === 'admin' || user.permissions?.includes('*')) return true;
  const target = permissionModuleCode(module);
  const permissions = (user.permissions || []).map(value => String(value).toLowerCase());
  // A permission from a nested module must never unlock an unrelated top-level
  // menu (for example LEAD_DASHBOARD_VIEW must not unlock DASHBOARD).
  const permittedByRole = permissions.some(value => value === target || value.startsWith(`${target}:`) || value.startsWith(`${target}_`));
  if (permissions.length) return permittedByRole;
  // Legacy users created before role permissions were introduced retain their
  // module access list until an administrator assigns a permission-based role.
  const access = (Array.isArray(user.access) ? user.access : String(user.access || '').split(','))
    .map(value => value.trim().toLowerCase());
  return access.some(value => permissionModuleCode(value) === target || value.includes(target));
}

export function canAccessSubmodule(user, module, submodule) {
  if (!user) return false;
  if (user.role === 'admin' || user.permissions?.includes('*')) return true;
  const permissions = (user.permissions || []).map(value => String(value).trim().toLowerCase());
  if (!permissions.length) return canAccessModule(user, module);
  const prefix = `${permissionModuleCode(module)}_${String(submodule).trim().toLowerCase()}_`;
  return permissions.some(value => value.startsWith(prefix));
}

export function hasPermission(user, permission) {
  if (!user) return false;
  if (user.role === 'admin' || user.permissions?.includes('*')) return true;
  const expected = String(permission || '').trim().toUpperCase();
  return (user.permissions || []).some(value => String(value).trim().toUpperCase() === expected);
}

const registeredRoutes = permissionRegistry
  .flatMap((module) => module.items.map((item) => ({ module, item })))
  .filter(({ item }) => Boolean(item.route))
  .sort((left, right) => right.item.route.length - left.item.route.length);

const routeAliases = [
  ['/resources/availability', 'RESOURCES_RESOURCES_VIEW'],
  ['/reports/sales-expenses', 'REPORTS_SALES_REPORTS_VIEW'],
  ['/reports/gst', 'REPORTS_SALES_REPORTS_VIEW'],
  ['/reports/tds', 'REPORTS_SALES_REPORTS_VIEW'],
];

function requestedAction(pathname, baseRoute) {
  const suffix = pathname.slice(baseRoute.length);
  if (suffix === '/new') return 'CREATE';
  if (/\/[^/]+\/edit$/.test(suffix)) return 'EDIT';
  return 'VIEW';
}

export function canAccessPath(user, pathname = '') {
  if (!user) return false;
  if (user.role === 'admin' || user.permissions?.includes('*')) return true;
  if (pathname === '/profile') return true;
  if (pathname.startsWith('/settings')) return user.role === 'accountant';

  const normalizedPath = pathname.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  const alias = routeAliases.find(([prefix]) => normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`));
  if (alias) return hasPermission(user, alias[1]) || (!user.permissions?.length && canAccessModule(user, moduleForPath(normalizedPath)));

  const registered = registeredRoutes.find(({ item }) => normalizedPath === item.route || normalizedPath.startsWith(`${item.route}/`));
  if (registered) {
    if (!user.permissions?.length) return canAccessModule(user, registered.module.code);
    const action = requestedAction(normalizedPath, registered.item.route);
    return hasPermission(user, `${registered.module.code}_${registered.item.code}_${action}`);
  }

  // Module root URLs only perform a redirect to the first permitted child.
  return canAccessModule(user, moduleForPath(normalizedPath));
}

export function firstAccessiblePath(user) {
  if (user?.platformAdmin) return '/platform/dashboard';
  const destinations = permissionRegistry.flatMap((module) => module.items.map((item) => item.route)).filter(Boolean);
  return destinations.find((route) => canAccessPath(user, route)) || '/profile';
}

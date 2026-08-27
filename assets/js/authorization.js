/* ==========================================================================
 * Crowned by Zohbug — Authorization (frontend UX only!)
 * ---------------------------------------------------------------------------
 * IMPORTANT — "Never trust the client."
 * These helpers only decide what the UI *shows*. Every sensitive operation
 * (DELETE /api/products/123, order status changes, refunds…) MUST be
 * authorised again server-side against the session's real role/permissions.
 * Roles: customer · staff · admin · superadmin
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";

export const PERMISSIONS = Object.freeze([
  "products.read", "products.create", "products.update", "products.delete",
  "orders.read", "orders.update",
  "customers.read", "customers.update",
  "reviews.read", "reviews.moderate",
  "custom_orders.read", "custom_orders.update",
  "users.read", "users.manage",
  "settings.manage", "audit.read",
]);

export const ROLE_PERMISSIONS = Object.freeze({
  customer: Object.freeze(["products.read"]),
  staff: Object.freeze([
    "products.read", "orders.read", "orders.update",
    "customers.read", "reviews.read", "custom_orders.read", "custom_orders.update",
  ]),
  admin: Object.freeze([
    ...new Set([
      "products.read", "products.create", "products.update", "products.delete",
      "orders.read", "orders.update",
      "customers.read", "customers.update",
      "reviews.read", "reviews.moderate",
      "custom_orders.read", "custom_orders.update",
      "settings.manage", "users.read",
    ]),
  ]),
  superadmin: Object.freeze(PERMISSIONS),
});

export const ROLE_LABELS = Object.freeze({
  customer: "Queen (Customer)",
  staff: "Staff",
  admin: "Administrator",
  superadmin: "Super Administrator",
});

export function can(user, permission) {
  if (!user?.role) return false;
  return ROLE_PERMISSIONS[user.role]?.includes(permission) === true;
}

export function canAny(user, permissions) {
  return permissions.some((p) => can(user, p));
}

/* ── Team discount (admin/staff perk) ──────────────────────────────────────
 * Percentage slashed off storefront prices for signed-in staff/admin/
 * superadmin. The storefront only *previews* it — in production the API
 * re-applies and verifies the discount server-side at order time.
 * Configured in Admin → Settings (persisted in localStorage in demo mode). */

export const TEAM_ROLES = Object.freeze(["staff", "admin", "superadmin"]);

export function teamDiscountPercent(user) {
  if (!user || !TEAM_ROLES.includes(user.role)) return 0;
  try {
    const settings = JSON.parse(localStorage.getItem(CONFIG.STORAGE.settings)) || {};
    const td = settings.teamDiscount ?? { enabled: true, percent: 15 };
    if (td.enabled === false) return 0;
    const pct = Number(td.percent);
    return Number.isFinite(pct) ? Math.min(50, Math.max(0, pct)) : 0;
  } catch {
    return 0;
  }
}

/** Admin sidebar definition — filtered by the signed-in user's permissions. */
export const ADMIN_NAV = [
  {
    label: "Overview",
    items: [
      { route: "adminDashboard", label: "Dashboard", icon: "chart", perm: "orders.read" },
    ],
  },
  {
    label: "Commerce",
    items: [
      { route: "adminProducts", label: "Products", icon: "tag", perm: "products.read" },
      { route: "adminOrders", label: "Orders", icon: "box", perm: "orders.read" },
      { route: "adminCustomOrders", label: "Custom Orders", icon: "scissors", perm: "custom_orders.read" },
    ],
  },
  {
    label: "People & Voice",
    items: [
      { route: "adminCustomers", label: "Customers", icon: "users", perm: "customers.read" },
      { route: "adminReviews", label: "Reviews", icon: "star", perm: "reviews.read" },
    ],
  },
  {
    label: "System",
    items: [
      { route: "adminSettings", label: "Settings", icon: "settings", perm: "settings.manage" },
    ],
  },
];

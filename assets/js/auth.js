/* ==========================================================================
 * Crowned by Zohbug — Authentication (UI + API-ready flow)
 * ---------------------------------------------------------------------------
 * SECURITY ARCHITECTURE (production):
 *   Browser → HTTPS → REST API → Auth Service → Database
 *   · Sessions are server-side, delivered as HttpOnly + Secure + SameSite
 *     cookies — JavaScript can never read them.
 *   · Passwords are hashed server-side with Argon2id / bcrypt.
 *   · No auth tokens or passwords are EVER stored in localStorage/sessionStorage.
 *
 * DEMO MODE (this build): there is no backend yet, so we keep a clearly
 * labelled, non-sensitive demo user object in sessionStorage purely so the
 * account/admin PREVIEW survives page navigation. It grants nothing — the
 * moment CONFIG.USE_MOCK_API is false, the server session takes over via
 * GET /api/auth/me.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { Api, ApiError } from "./api.js";
import { urlFor } from "./ui.js";
import { notify } from "./notifications.js";

const KEY = CONFIG.STORAGE.demoUser;
let currentUser = null;
const listeners = new Set();

export function getCurrentUser() { return currentUser; }

export function onAuthChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function emit() { listeners.forEach((fn) => fn(currentUser)); }

/** Restore the demo session (if any) and sync the UI. */
export function bootstrapAuth() {
  try { currentUser = JSON.parse(sessionStorage.getItem(KEY)) || null; } catch { currentUser = null; }
  emit();
  return currentUser;
}

function persistDemo(user) {
  currentUser = user;
  try {
    if (user) sessionStorage.setItem(KEY, JSON.stringify(user));
    else sessionStorage.removeItem(KEY);
  } catch { /* ignore */ }
  emit();
}

/* ── Flows ───────────────────────────────────────────────────────────────── */

export async function login({ email, password }) {
  try {
    const res = await Api.auth.login({ email, password });
    persistDemo(res.user);
    notify.success(`Welcome back, ${res.user.firstName}. Your crown awaits.`, { title: "Signed in" });
    return res.user;
  } catch (err) {
    if (err instanceof ApiError && err.status === 429) throw err;
    throw err;
  }
}

export async function register(payload) {
  const res = await Api.auth.register(payload);
  persistDemo(res.user);
  notify.success(res.message, { title: "Welcome to the Crown Club" });
  return res.user;
}

export async function logout({ redirect = true } = {}) {
  await Api.auth.logout();
  persistDemo(null);
  notify.info("You've been signed out. Come back soon, Queen.");
  if (redirect) location.href = urlFor("home");
}

export async function forgotPassword(email) {
  const res = await Api.auth.forgotPassword({ email });
  return res.message; // generic — never reveals whether the account exists
}

export async function resetPassword(token, password) {
  return (await Api.auth.resetPassword({ token, password })).message;
}

export async function updateProfileLocal(patch) {
  if (!currentUser) return null;
  const next = { ...currentUser, ...patch };
  persistDemo(next);
  await Api.auth.updateProfile(patch);
  return next;
}

/* ── Route guards (UX only — the API enforces the real rules) ────────────── */

export function requireAuth(nextPage = null) {
  if (!currentUser) bootstrapAuth(); // admin pages don't pass through initStorefront — pick up the session here
  if (currentUser) return currentUser;
  notify.info("Please sign in to continue.");
  const next = nextPage || `${location.pathname}${location.search}`;
  location.href = urlFor("login", { next });
  return null;
}

export function requireRole(roles, nextPage = null) {
  const user = requireAuth(nextPage);
  if (!user) return null;
  if (!roles.includes(user.role)) {
    notify.error("You don't have permission to access this page.");
    return null;
  }
  return user;
}

/* ==========================================================================
 * Crowned by Zohbug — API service layer
 * ---------------------------------------------------------------------------
 * One transport (apiRequest) + one facade (Api) used by every page. Today the
 * facade resolves against a local mock database; set CONFIG.USE_MOCK_API to
 * false and the same calls hit the real REST backend:
 *
 *   POST   /api/auth/register        POST  /api/auth/login
 *   POST   /api/auth/logout          POST  /api/auth/forgot-password
 *   POST   /api/auth/reset-password  POST  /api/auth/verify-email
 *   GET    /api/auth/me
 *   GET    /api/products             GET    /api/products/:id
 *   POST   /api/products             PATCH  /api/products/:id  DELETE /api/products/:id
 *   POST   /api/orders               GET    /api/orders        GET/PATCH /api/orders/:id
 *   GET    /api/wishlist             POST   /api/wishlist      DELETE /api/wishlist/:productId
 *   GET    /api/reviews              POST   /api/reviews       PATCH/DELETE /api/reviews/:id
 *   POST   /api/custom-orders        GET    /api/custom-orders GET/PATCH /api/custom-orders/:id
 *   GET    /api/settings             PATCH  /api/settings
 *
 * SECURITY NOTES
 *  · credentials: "include" → auth cookies are HttpOnly+Secure+SameSite and
 *    are NEVER readable from JavaScript (no tokens in localStorage).
 *  · Mutating requests send the X-CSRF-Token header read from the non-sensitive
 *    csrf cookie the backend sets for cookie-based sessions.
 *  · No secrets, private keys or API keys ever live in this file.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { CATALOG, effectiveCatalog, REVIEWS } from "./products.js";

/* ── Errors ──────────────────────────────────────────────────────────────── */

const FRIENDLY = {
  400: "That request couldn't be processed. Please check and try again.",
  401: "Your session has expired. Please sign in again.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "That item just changed. Please refresh and try again.",
  422: "Some details need correcting — please check the highlighted fields.",
  429: "You're doing that a little too fast. Please wait a moment.",
  500: "Something went wrong on our side. Please try again.",
  503: "We're briefly offline for maintenance. Back soon.",
};

export class ApiError extends Error {
  constructor(status, message = "") {
    super(message || FRIENDLY[status] || "Something went wrong. Please try again.");
    this.name = "ApiError";
    this.status = status;
  }
}

function readCookie(name) {
  return document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.split("=")[1] ?? null;
}

/** Core transport — mirrors the contract in the README. */
export async function apiRequest(endpoint, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers };
  if (method !== "GET" && method !== "HEAD") {
    const csrf = readCookie("cbz-csrf");
    if (csrf) headers["X-CSRF-Token"] = csrf;
  }
  let response;
  try {
    response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, {
      ...options,
      method,
      headers,
      credentials: "include", // HttpOnly session cookies
    });
  } catch {
    throw new ApiError(0, "Network error — please check your connection.");
  }
  if (!response.ok) {
    let message = "";
    try { message = (await response.json())?.message || ""; } catch { /* non-JSON error */ }
    throw new ApiError(response.status, message);
  }
  if (response.status === 204) return null;
  return response.json();
}

/* ── Mock database ───────────────────────────────────────────────────────── */
/* Seeded lazily (deterministic) and persisted to localStorage so status
   changes and new records survive reloads. Replaceable 1:1 by the real API. */

const delay = (ms = CONFIG.DEMO_LATENCY_MS) => new Promise((r) => setTimeout(r, ms));

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DEMO_USERS = {
  "queen@demo.com": { id: "u1", role: "customer", firstName: "Amara", lastName: "Obi", email: "queen@demo.com", phone: "+234 801 234 5678", memberSince: "2025-11-02", addresses: [
    { id: "a1", label: "Home", isDefault: true, line1: "14B Adeola Odeku Street", city: "Victoria Island", state: "Lagos", phone: "+234 801 234 5678" },
    { id: "a2", label: "Office", isDefault: false, line1: "Plot 7 Ahmadu Bello Way", city: "Victoria Island", state: "Lagos", phone: "+234 801 234 5678" },
  ] },
  "staff@demo.com": { id: "u2", role: "staff", firstName: "Tola", lastName: "Ade", email: "staff@demo.com", phone: "+234 802 345 6789", memberSince: "2025-06-14", addresses: [] },
  "admin@demo.com": { id: "u3", role: "admin", firstName: "Zoh", lastName: "Bug", email: "admin@demo.com", phone: "+234 803 456 7890", memberSince: "2025-01-08", addresses: [] },
  "owner@demo.com": { id: "u4", role: "superadmin", firstName: "Zohbug", lastName: "", email: "owner@demo.com", phone: "+234 803 456 7890", memberSince: "2025-01-01", addresses: [] },
};

const NAMES = [
  ["Amara", "Obi", "queen@demo.com"], ["Blessing", "Adeyemi", "blessing@example.com"],
  ["Temi", "Lawson", "temi@example.com"], ["Chiamaka", "Nwosu", "chiamaka@example.com"],
  ["Yewande", "Kolade", "yewande@example.com"], ["Ngozi", "Eze", "ngozi@example.com"],
  ["Sarah", "Mbah", "sarah@example.com"], ["Funke", "Daniels", "funke@example.com"],
  ["Zainab", "Bello", "zainab@example.com"], ["Ifeoma", "Prince", "ifeoma@example.com"],
];
const CITIES = [["Victoria Island", "Lagos"], ["Lekki", "Lagos"], ["Ikeja", "Lagos"], ["Maitama", "Abuja"], ["Wuse II", "Abuja"], ["GRA", "Port Harcourt"], ["Bodija", "Ibadan"]];
const ORDER_STATUSES = ["Pending", "Paid", "Processing", "Shipped", "Delivered", "Delivered", "Delivered", "Cancelled", "Refunded"];

function seedOrders() {
  const rand = mulberry32(20260825);
  const orders = [];
  for (let i = 0; i < 26; i++) {
    const [first, last, email] = NAMES[rand() * NAMES.length | 0];
    const picks = 1 + (rand() * 2 | 0);
    const items = [];
    let subtotal = 0;
    for (let k = 0; k < picks; k++) {
      const p = CATALOG[rand() * CATALOG.length | 0];
      const qty = 1 + (rand() * 1.4 | 0);
      subtotal += p.basePrice * qty;
      items.push({ productId: p.id, name: p.name, qty, unitPrice: p.basePrice, image: p.image, fallback: p.fallback, options: { Length: `${p.baseLength}"`, Density: `${p.densities[0]}%`, Colour: p.colors[0] } });
    }
    const shipping = subtotal >= CONFIG.FREE_SHIPPING_THRESHOLD ? 0 : 4500;
    const monthAgo = rand() * 6;
    const date = new Date(2026, 8 - monthAgo, 1 + (rand() * 27 | 0), 9 + (rand() * 9 | 0));
    const status = ORDER_STATUSES[rand() * ORDER_STATUSES.length | 0];
    const [city, state] = CITIES[rand() * CITIES.length | 0];
    orders.push({
      id: `o${(101 + i).toString()}`,
      ref: `CBZ-${(10201 + i).toString()}`,
      customer: { name: `${first} ${last}`, email, phone: `+234 80${(1000000 + (rand() * 8999999 | 0)).toString()}` },
      date: date.toISOString(),
      items, subtotal, shipping, discount: 0, total: subtotal + shipping,
      paymentStatus: status === "Pending" ? "Pending" : status === "Refunded" ? "Refunded" : "Paid",
      status,
      method: shipping === 0 ? "Nationwide Standard (Free)" : "Nationwide Standard",
      provider: ["paystack", "flutterwave", "stripe"][rand() * 3 | 0],
      address: { line1: `${1 + (rand() * 40 | 0)} ${["Adeola Odeku", "Adetokunbo Ademola", "Akin Adesola", "Bishop Aboyade Cole"][rand() * 4 | 0]}`, city, state },
    });
  }
  return orders;
}

const CUSTOM_ORDER_SEEDS = [
  { id: "co1", ref: "CBZ-CO-2041", customer: { name: "Halima Yusuf", email: "halima@example.com", phone: "+234 806 000 1122" }, type: "HD Lace Frontal", texture: "Body Wave", length: "24 inches", density: "200%", lace: "HD Transparent", color: "Natural Black (1B)", customizations: ["Plucked hairline", "Bleached knots", "Custom colour"], notes: "For my traditional wedding in October — want soft waves that hold up under a gele.", images: 3, status: "Reviewing", date: "2026-08-18T09:12:00Z" },
  { id: "co2", ref: "CBZ-CO-2040", customer: { name: "Omolara Fash", email: "omolara@example.com", phone: "+234 809 111 2233" }, type: "Glueless", texture: "Straight", length: "18 inches", density: "180%", lace: "Pre-cut HD", color: "Dark Brown (4)", customizations: ["Pre-cut lace", "Bleached knots"], notes: "First wig — needs to be very beginner friendly please!", images: 1, status: "Quoted", date: "2026-08-16T14:03:00Z" },
  { id: "co3", ref: "CBZ-CO-2039", customer: { name: "Vivian E.", email: "vivian@example.com", phone: "+234 805 222 3344" }, type: "HD Lace Closure", texture: "Curly", length: "20 inches", density: "200%", lace: "HD Transparent", color: "Honey Blonde", customizations: ["Custom colour", "Plucked hairline"], notes: "Reference images attached — going for a curly blond moment for my birthday shoot.", images: 5, status: "In Production", date: "2026-08-10T11:45:00Z" },
  { id: "co4", ref: "CBZ-CO-2038", customer: { name: "Kemi A.", email: "kemi@example.com", phone: "+234 807 333 4455" }, type: "HD Lace Frontal", texture: "Deep Wave", length: "26 inches", density: "250%", lace: "HD Brown", color: "Burgundy", customizations: ["Plucked hairline", "Bleached knots", "Custom styling"], notes: "Stage performance wig — needs BIG volume.", images: 2, status: "Approved", date: "2026-08-06T16:20:00Z" },
  { id: "co5", ref: "CBZ-CO-2037", customer: { name: "Ada N.", email: "ada@example.com", phone: "+234 802 444 5566" }, type: "Glueless", texture: "Body Wave", length: "16 inches", density: "150%", lace: "Pre-cut HD", color: "Natural Black (1B)", customizations: ["Bleached knots"], notes: "Everyday work wig.", images: 0, status: "New", date: "2026-08-22T08:05:00Z" },
  { id: "co6", ref: "CBZ-CO-2036", customer: { name: "Ronke O.", email: "ronke@example.com", phone: "+234 808 555 6677" }, type: "HD Lace Closure", texture: "Straight", length: "14 inches", density: "180%", lace: "HD Transparent", color: "Natural Black (1B)", customizations: ["Plucked hairline"], notes: "Sleek bob with a centre part.", images: 1, status: "Completed", date: "2026-07-28T13:50:00Z" },
];

function loadStore(key, seed) {
  try {
    const existing = JSON.parse(localStorage.getItem(key));
    if (existing) return existing;
  } catch { /* ignore */ }
  const fresh = seed();
  try { localStorage.setItem(key, JSON.stringify(fresh)); } catch { /* ignore */ }
  return fresh;
}
function saveStore(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* ignore */ }
}

const db = {};
function getDB() {
  if (db.ready) return db;
  db.orders = loadStore(CONFIG.STORAGE.orders, seedOrders);
  db.customOrders = loadStore(CONFIG.STORAGE.customOrders, () => CUSTOM_ORDER_SEEDS);
  db.ready = true;
  return db;
}

/* ── Facade ──────────────────────────────────────────────────────────────── */

const mock = (fn) => async (...args) => { await delay(); return fn(...args); };
const real = (fn) => fn;

export const Api = {

  auth: {
    register: CONFIG.USE_MOCK_API ? mock((payload) => {
      const email = payload.email.toLowerCase();
      const user = { id: `u-${Date.now()}`, role: "customer", firstName: payload.firstName, lastName: payload.lastName, email, phone: payload.phone || "", memberSince: new Date().toISOString(), addresses: [], emailVerified: false };
      return { user, message: "Account created. Check your inbox to verify your email." };
    }) : real((payload) => apiRequest("/auth/register", { method: "POST", body: JSON.stringify(payload) })),

    login: CONFIG.USE_MOCK_API ? mock(({ email }) => {
      const key = String(email).toLowerCase();
      const persona = DEMO_USERS[key] || { ...DEMO_USERS["queen@demo.com"], email: key, id: `u-${Date.now()}` };
      return { user: { ...persona } };
    }) : real(({ email, password }) => apiRequest("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) })),

    logout: CONFIG.USE_MOCK_API ? mock(() => ({ ok: true })) : real(() => apiRequest("/auth/logout", { method: "POST" })),

    forgotPassword: CONFIG.USE_MOCK_API ? mock(() => ({
      ok: true,
      message: "If an account exists for this email, instructions have been sent.",
    })) : real(({ email }) => apiRequest("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) })),

    resetPassword: CONFIG.USE_MOCK_API ? mock(() => ({ ok: true, message: "Password updated. Please sign in." })) : real(({ token, password }) => apiRequest("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) })),

    me: CONFIG.USE_MOCK_API ? mock(() => null) : real(() => apiRequest("/auth/me")),

    updateProfile: CONFIG.USE_MOCK_API ? mock(() => ({ ok: true })) : real((patch) => apiRequest("/auth/me", { method: "PATCH", body: JSON.stringify(patch) })),
  },

  products: {
    list: CONFIG.USE_MOCK_API ? mock((filters = {}) => {
      // Delegated to products.listProducts for the demo (same contract as GET /api/products)
      return import("./products.js").then((m) => m.listProducts(filters));
    }) : real((filters = {}) => apiRequest(`/products?${new URLSearchParams(filters)}`)),
  },

  orders: {
    create: CONFIG.USE_MOCK_API ? mock((payload) => {
      const store = getDB();
      const order = {
        id: `o${store.orders.length + 200}`,
        ref: `CBZ-${10300 + store.orders.length}`,
        date: new Date().toISOString(),
        paymentStatus: "Pending",
        status: "Pending",
        ...payload,
      };
      store.orders.unshift(order);
      saveStore(CONFIG.STORAGE.orders, store.orders);
      return order;
    }) : real((payload) => apiRequest("/orders", { method: "POST", body: JSON.stringify(payload) })),

    list: CONFIG.USE_MOCK_API ? mock(({ email } = {}) => {
      const store = getDB();
      const orders = [...store.orders].sort((a, b) => new Date(b.date) - new Date(a.date));
      return email ? orders.filter((o) => o.customer.email === email) : orders;
    }) : real((params = {}) => apiRequest(`/orders?${new URLSearchParams(params)}`)),

    update: CONFIG.USE_MOCK_API ? mock((id, patch) => {
      const store = getDB();
      const idx = store.orders.findIndex((o) => o.id === id);
      if (idx === -1) throw new ApiError(404);
      store.orders[idx] = { ...store.orders[idx], ...patch };
      saveStore(CONFIG.STORAGE.orders, store.orders);
      return store.orders[idx];
    }) : real((id, patch) => apiRequest(`/orders/${id}`, { method: "PATCH", body: JSON.stringify(patch) })),
  },

  customers: {
    list: CONFIG.USE_MOCK_API ? mock(() => {
      const store = getDB();
      return NAMES.map(([first, last, email], i) => {
        const orders = store.orders.filter((o) => o.customer.email === email);
        return {
          id: `c${i + 1}`, name: `${first} ${last}`, email,
          phone: `+234 80${(9000000 + i * 111111)}`,
          joined: `2025-0${(i % 8) + 1}-1${i % 9}`,
          orderCount: orders.length,
          totalSpent: orders.reduce((n, o) => n + (o.status === "Cancelled" || o.status === "Refunded" ? 0 : o.total), 0),
          status: i === 7 ? "blocked" : "active",
        };
      });
    }) : real(() => apiRequest("/customers")),
  },

  reviews: {
    list: CONFIG.USE_MOCK_API ? mock(() => {
      let pending = [];
      try { pending = JSON.parse(localStorage.getItem(CONFIG.STORAGE.reviews)) || []; } catch { }
      return { published: REVIEWS.map((r) => ({ ...r, status: "published" })), pending };
    }) : real((params = {}) => apiRequest(`/reviews?${new URLSearchParams(params)}`)),
    moderate: CONFIG.USE_MOCK_API ? mock((id, status) => ({ ok: true, id, status })) : real((id, status) => apiRequest(`/reviews/${id}`, { method: "PATCH", body: JSON.stringify({ status }) })),
    remove: CONFIG.USE_MOCK_API ? mock((id) => {
      let pending = [];
      try { pending = JSON.parse(localStorage.getItem(CONFIG.STORAGE.reviews)) || []; } catch { }
      saveStore(CONFIG.STORAGE.reviews, pending.filter((r) => r.id !== id));
      return { ok: true };
    }) : real((id) => apiRequest(`/reviews/${id}`, { method: "DELETE" })),
  },

  customOrders: {
    create: CONFIG.USE_MOCK_API ? mock((payload) => {
      const store = getDB();
      const record = {
        id: `co${store.customOrders.length + 100}`,
        ref: `CBZ-CO-${2050 + store.customOrders.length}`,
        date: new Date().toISOString(),
        status: "New",
        images: payload.inspirationCount || 0,
        ...payload,
      };
      store.customOrders.unshift(record);
      saveStore(CONFIG.STORAGE.customOrders, store.customOrders);
      return record;
    }) : real((payload) => apiRequest("/custom-orders", { method: "POST", body: JSON.stringify(payload) })),

    list: CONFIG.USE_MOCK_API ? mock(() => [...getDB().customOrders].sort((a, b) => new Date(b.date) - new Date(a.date))) : real(() => apiRequest("/custom-orders")),

    update: CONFIG.USE_MOCK_API ? mock((id, patch) => {
      const store = getDB();
      const idx = store.customOrders.findIndex((o) => o.id === id);
      if (idx === -1) throw new ApiError(404);
      store.customOrders[idx] = { ...store.customOrders[idx], ...patch };
      saveStore(CONFIG.STORAGE.customOrders, store.customOrders);
      return store.customOrders[idx];
    }) : real((id, patch) => apiRequest(`/custom-orders/${id}`, { method: "PATCH", body: JSON.stringify(patch) })),
  },

  settings: {
    get: CONFIG.USE_MOCK_API ? mock(() => {
      try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE.settings)) || {}; } catch { return {}; }
    }) : real(() => apiRequest("/settings")),
    update: CONFIG.USE_MOCK_API ? mock((patch) => {
      const next = { ...readLocalSettings(), ...patch };
      saveStore(CONFIG.STORAGE.settings, next);
      return next;
    }) : real((patch) => apiRequest("/settings", { method: "PATCH", body: JSON.stringify(patch) })),
  },

  stats: {
    dashboard: CONFIG.USE_MOCK_API ? mock(() => {
      const store = getDB();
      const orders = store.orders.filter((o) => o.status !== "Cancelled" && o.status !== "Refunded");
      const totalSales = orders.reduce((n, o) => n + o.total, 0);
      const pending = store.orders.filter((o) => o.status === "Pending").length;
      const revenueByMonth = {};
      const now = new Date(2026, 7, 25);
      for (let m = 5; m >= 0; m--) {
        const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
        revenueByMonth[d.toLocaleDateString("en-NG", { month: "short" })] = 0;
      }
      orders.forEach((o) => {
        const label = new Date(o.date).toLocaleDateString("en-NG", { month: "short" });
        if (label in revenueByMonth) revenueByMonth[label] += o.total;
      });
      const units = {};
      orders.forEach((o) => o.items.forEach((i) => { units[i.name] = (units[i.name] || 0) + i.qty; }));
      const bestSellers = Object.entries(units).sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([name, qty]) => ({ name, qty, product: CATALOG.find((p) => p.name === name) }));
      return {
        totalSales, orderCount: store.orders.length, customerCount: NAMES.length,
        productCount: effectiveCatalog().length, pendingOrders: pending,
        customOrderCount: store.customOrders.filter((c) => !["Completed", "Cancelled"].includes(c.status)).length,
        revenueByMonth, bestSellers,
        statusCounts: ORDER_STATUSES.reduce((acc, s) => { acc[s] = (acc[s] || 0); return acc; }, {}) && store.orders.reduce((acc, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {}),
      };
    }) : real(() => apiRequest("/stats/dashboard")),
  },
};

function readLocalSettings() {
  try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE.settings)) || {}; } catch { return {}; }
}

export { DEMO_USERS };

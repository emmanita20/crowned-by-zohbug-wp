/* ==========================================================================
 * Crowned by Zohbug — Wishlist (client store + API-ready)
 * ---------------------------------------------------------------------------
 * Persists product ids locally (non-sensitive). When the backend is live,
 * syncWishlistToServer() wires the same state to:
 *   GET /api/wishlist · POST /api/wishlist · DELETE /api/wishlist/:productId
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { getProduct } from "./products.js";

const KEY = CONFIG.STORAGE.wishlist;

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
function write(ids) {
  try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* ignore */ }
  document.dispatchEvent(new CustomEvent("cbz:wishlist", { detail: { count: ids.length } }));
}

export function wishIds() { return read(); }
export function wishCount() { return read().length; }
export function isWishlisted(id) { return read().includes(id); }
export function wishProducts() { return read().map(getProduct).filter(Boolean); }

export function toggleWishlist(id) {
  const ids = read();
  const added = !ids.includes(id);
  const next = added ? [...ids, id] : ids.filter((x) => x !== id);
  write(next);
  return added;
}

export function removeFromWishlist(id) {
  write(read().filter((x) => x !== id));
}

/** Reserved for the live backend (server is the source of truth once enabled). */
export async function syncWishlistToServer(api) {
  if (!api) return;
  const local = read();
  const remote = await api.wishlist.list();
  const remoteIds = remote.map((x) => x.productId);
  for (const id of local.filter((x) => !remoteIds.includes(x))) await api.wishlist.add(id);
  for (const id of remoteIds.filter((x) => !local.includes(x))) await api.wishlist.remove(id);
}

/* ==========================================================================
 * Crowned by Zohbug — wishlist bridge
 * Tiny indirection so cart.js never imports products.js circularly:
 * app.js injects the real wishlist implementation at boot.
 * ========================================================================== */
"use strict";

let impl = (productId) => { void productId; };

export function registerWishlistImpl(fn) { impl = fn; }
export function addToWishlistFromCart(productId) { return impl(productId); }

/* ==========================================================================
 * Crowned by Zohbug — Cart / "Royal Bag" (client store + API-ready)
 * ---------------------------------------------------------------------------
 * Local persistence for guest carts. On checkout the order payload is sent to
 * POST /api/orders — prices, stock and totals are always re-validated
 * server-side before payment is authorised.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { el, qs, qsa, icon, img, formatPrice, urlFor, openDrawer, emptyState } from "./ui.js";
import { notify } from "./notifications.js";
import { getProduct, suggestions, teamDiscountActive, teamPriceOf, displayBasePrice } from "./products.js";
import { addToWishlistFromCart } from "./wishlist-bridge.js";

/* ── Store ───────────────────────────────────────────────────────────────── */

function read() {
  try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE.cart)) || []; }
  catch { return []; }
}
function write(items) {
  try { localStorage.setItem(CONFIG.STORAGE.cart, JSON.stringify(items)); } catch { /* ignore */ }
  document.dispatchEvent(new CustomEvent("cbz:cart", { detail: { count: countOf(items) } }));
}
const countOf = (items) => items.reduce((n, i) => n + i.qty, 0);

export const cartItems = () => read();
export const cartCount = () => countOf(read());
export const cartSubtotal = () => read().reduce((n, i) => n + i.unitPrice * i.qty, 0);

export function addToCart(item, { openCart = true, silent = false } = {}) {
  if (!item?.productId) return;
  const items = read();
  const existing = items.find((i) => i.key === item.key);
  if (existing) existing.qty = Math.min(99, existing.qty + item.qty);
  else items.push({ ...item });
  write(items);
  if (!silent) notify.success(`${item.name} added to your bag.`, { title: "Added to your crown" });
  if (openCart) openMiniCart({ addedItem: item });
}

export function setQty(key, qty) {
  const items = read().map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(99, qty)) } : i));
  write(items);
}
export function removeItem(key) {
  write(read().filter((i) => i.key !== key));
}
export function clearCart() {
  write([]);
  localStorage.removeItem(CONFIG.STORAGE.cartPromo);
}
export function moveToWishlist(key) {
  const item = read().find((i) => i.key === key);
  if (!item) return;
  addToWishlistFromCart(item.productId);
  removeItem(key);
  notify.info(`${item.name} saved to your wishlist.`);
}

/* ── Promo codes ─────────────────────────────────────────────────────────── */

export function getPromo() {
  try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE.cartPromo)) || null; }
  catch { return null; }
}
export function applyPromo(codeRaw) {
  const code = String(codeRaw || "").trim().toUpperCase();
  const promo = CONFIG.PROMO_CODES[code];
  if (!promo) return { ok: false, message: "That code isn't valid. Try CROWN10." };
  localStorage.setItem(CONFIG.STORAGE.cartPromo, JSON.stringify({ code, ...promo }));
  return { ok: true, message: promo.label };
}
export function removePromo() { localStorage.removeItem(CONFIG.STORAGE.cartPromo); }

export function discountAmount(subtotal = cartSubtotal()) {
  const promo = getPromo();
  if (!promo) return 0;
  return Math.round((subtotal * promo.value) / 100);
}

/* ── Mini-cart drawer ────────────────────────────────────────────────────── */

export function openMiniCart({ addedItem = null } = {}) {
  const drawer = openDrawer({ side: "right", title: "Your Royal Bag", ariaLabel: "Shopping bag" });

  const render = () => {
    const items = read();
    drawer.body.replaceChildren();

    if (addedItem) {
      const banner = el("div", { class: "mini-added" });
      banner.innerHTML = icon("check");
      banner.appendChild(document.createTextNode("Added to your crown"));
      drawer.body.appendChild(banner);
    }

    if (!items.length) {
      drawer.body.appendChild(emptyState({
        iconName: "bag", title: "Your bag is waiting for something beautiful.",
        text: "Explore the Crown Collection and find the wig that was made for you.",
        cta: { route: "shop", label: "Shop the Collection" },
      }));
      drawer.foot.replaceChildren();
      return;
    }

    items.forEach((item) => {
      const row = el("div", { class: "mini-item" });
      row.appendChild(img(item.image, item.name, { fallback: item.fallback, width: "64", height: "80" }));
      const info = el("div", {});
      info.append(
        el("div", { class: "mini-item__name" }, item.name),
        el("div", { class: "mini-item__opts" }, Object.entries(item.options || {}).map(([k, v]) => `${k}: ${v}`).join(" · ") || "—"),
        el("div", { class: "mini-item__opts" }, `Qty: ${item.qty}`)
      );
      row.append(info, el("div", { class: "mini-item__price" }, formatPrice(item.unitPrice * item.qty)));
      drawer.body.appendChild(row);
    });

    const sub = el("div", { class: "mini-sub" });
    sub.append(el("span", {}, "Subtotal"), el("span", {}, formatPrice(cartSubtotal())));
    drawer.body.appendChild(sub);

    const sugg = el("div", { class: "mini-suggest" });
    sugg.appendChild(el("h4", {}, "You may also love…"));
    suggestions(addedItem?.productId, 2).forEach((p) => {
      const row = el("div", { class: "mini-suggest__item" });
      row.appendChild(img(p.image, p.name, { fallback: p.fallback, width: "44", height: "54" }));
      row.appendChild(el("span", {}, el("b", {}, p.name), `${p.category} · ${p.texture}`));
      row.appendChild(el("button", { class: "btn btn--gold btn--sm", type: "button", "data-add": p.id }, formatPrice(displayBasePrice(p))));
      sugg.appendChild(row);
    });
    drawer.body.appendChild(sugg);

    const viewBag = el("a", { class: "btn btn--light", href: urlFor("cart") }, "View Bag");
    const checkout = el("a", { class: "btn btn--primary", href: urlFor("checkout") }, "Checkout");
    drawer.foot.replaceChildren(viewBag, checkout);
  };

  render();
  const handler = () => render();
  document.addEventListener("cbz:cart", handler);
  drawer.element.addEventListener("transitionend", () => {
    if (!drawer.element.isConnected) document.removeEventListener("cbz:cart", handler);
  }, { once: true });
}

/* ── Cart page controller ────────────────────────────────────────────────── */

export function initCartPage() {
  const root = qs("#cart-root");
  if (!root) return;

  const render = () => {
    const items = read();
    if (!items.length) {
      root.replaceChildren(emptyState({
        iconName: "bag", title: "Your bag is waiting for something beautiful.",
        text: "Once you find your crown, everything else falls into place.",
        cta: { route: "shop", label: "Discover the Collection" },
      }));
      return;
    }

    const layout = el("div", { class: "cart-layout" });
    const lines = el("div", {});
    lines.appendChild(el("h1", { class: "visually-hidden" }, "Shopping bag"));

    items.forEach((item) => {
      const line = el("div", { class: "cart-line" });
      line.appendChild(img(item.image, item.name, { fallback: item.fallback, width: "96", height: "120" }));

      const main = el("div", {});
      main.appendChild(el("h2", { class: "cart-line__name" }, el("a", { href: `${urlFor("product")}?id=${item.slug}` }, item.name)));
      const opts = Object.entries(item.options || {}).map(([k, v]) => `${k}: ${v}`).join(" · ");
      main.appendChild(el("p", { class: "cart-line__opts" }, opts || "—"));
      const qty = el("div", { class: "qty" });
      const minus = el("button", { type: "button", "aria-label": `Decrease quantity of ${item.name}` });
      minus.innerHTML = icon("minus");
      const out = el("output", {}, String(item.qty));
      const plus = el("button", { type: "button", "aria-label": `Increase quantity of ${item.name}` });
      plus.innerHTML = icon("plus");
      minus.addEventListener("click", () => { setQty(item.key, item.qty - 1); });
      plus.addEventListener("click", () => { setQty(item.key, item.qty + 1); });
      qty.append(minus, out, plus);
      main.appendChild(qty);

      const actions = el("div", { class: "cart-line__actions" });
      const move = el("button", { type: "button" }, "Move to wishlist");
      const remove = el("button", { class: "cart-line__remove", type: "button" }, "Remove");
      move.addEventListener("click", () => moveToWishlist(item.key));
      remove.addEventListener("click", () => { removeItem(item.key); notify.info(`${item.name} removed from your bag.`); });
      actions.append(move, remove);
      main.appendChild(actions);
      line.appendChild(main);

      const right = el("div", { class: "cart-line__right" });
      right.append(
        el("span", { class: "cart-line__price" }, formatPrice(item.unitPrice * item.qty)),
        el("span", { class: "text-xs", style: "color:var(--text-low)" }, `${formatPrice(item.unitPrice)} each`)
      );
      line.appendChild(right);
      lines.appendChild(line);
    });

    const keep = el("div", { class: "cluster", style: "justify-content:space-between;margin-top:1.5rem" });
    const cont = el("a", { class: "link-more", href: urlFor("shop") }, "Continue shopping", "");
    cont.innerHTML = `Continue shopping ${icon("arrow-right")}`;
    const clear = el("button", { class: "filter-clear", type: "button" }, "Empty bag");
    clear.addEventListener("click", async () => {
      const { confirmDialog } = await import("./modal.js");
      if (await confirmDialog({ title: "Empty your bag?", message: "This will remove every item from your bag.", confirmLabel: "Empty bag", danger: true })) {
        clearCart();
      }
    });
    keep.append(cont, clear);
    lines.appendChild(keep);

    /* Summary */
    const summary = el("aside", { class: "summary-card", "aria-label": "Order summary" });
    summary.appendChild(el("h2", {}, "Order Summary"));

    const subtotal = cartSubtotal();
    const discount = discountAmount(subtotal);
    const promo = getPromo();

    /* free-shipping progress */
    const remaining = Math.max(0, CONFIG.FREE_SHIPPING_THRESHOLD - subtotal);
    const progress = el("div", { class: "ship-progress" });
    const pct = Math.min(100, Math.round((subtotal / CONFIG.FREE_SHIPPING_THRESHOLD) * 100));
    progress.append(
      el("p", { class: "ship-progress__label" }, remaining > 0
        ? `You're ${formatPrice(remaining)} away from free nationwide shipping.`
        : "Free nationwide shipping unlocked — treat yourself."),
      el("div", { class: "ship-progress__bar" }, el("div", { class: "ship-progress__fill", style: `width:${pct}%` }))
    );
    summary.appendChild(progress);

    const promoRow = el("div", { class: "promo-row" });
    const promoInput = el("input", { class: "form-input", type: "text", placeholder: "Promo code", "aria-label": "Promo code", value: promo ? promo.code : "" });
    const promoBtn = el("button", { class: "btn btn--gold btn--sm", type: "button" }, promo ? "Remove" : "Apply");
    promoBtn.addEventListener("click", () => {
      if (promo) { removePromo(); render(); return; }
      const res = applyPromo(promoInput.value);
      if (res.ok) notify.success(res.message, { title: "Code applied" });
      else notify.error(res.message);
      render();
    });
    promoRow.append(promoInput, promoBtn);
    summary.appendChild(promoRow);

    const mkRow = (label, value, cls = "") => el("div", { class: `summary-row ${cls}` }, el("span", {}, label), el("span", {}, value));
    summary.append(...[
      mkRow("Subtotal", formatPrice(subtotal)),
      discount ? mkRow(`Discount (${promo.code})`, `−${formatPrice(discount)}`, "summary-row--discount") : null,
      mkRow("Shipping", "Calculated at checkout"),
      mkRow("Estimated total", formatPrice(subtotal - discount), "summary-row--total"),
      el("p", { class: "summary-note" }, "Duties and taxes calculated at checkout where applicable."),
    ].filter(Boolean));

    const checkoutBtn = el("a", { class: "btn btn--primary btn--block btn--lg", href: urlFor("checkout") }, "Proceed to Checkout");
    const shopBtn = el("a", { class: "btn btn--light btn--block", href: urlFor("shop") }, "Continue Shopping");
    summary.append(checkoutBtn, shopBtn);
    if (teamDiscountActive() > 0) {
      summary.appendChild(el("p", { class: "summary-note" }, `👑 Team discount — ${teamDiscountActive()}% is already reflected in your prices.`));
    }

    layout.append(lines, summary);
    root.replaceChildren(layout);
  };

  render();
  document.addEventListener("cbz:cart", render);
}

/* ==========================================================================
 * Crowned by Zohbug — Application bootstrap
 * Boots the storefront chrome (or admin shell), routes each page to its
 * controller, and wires the global commerce interactions (add-to-bag,
 * wishlist, quick view, search, mini-cart).
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { el, qs, qsa, icon, img, formatPrice, urlFor, renderChrome, updateChromeAuth, initReveal, initImageFallback, stars, initCarousel } from "./ui.js";
import { notify } from "./notifications.js";
import { openModal } from "./modal.js";
import { bootstrapAuth, getCurrentUser, onAuthChange, logout } from "./auth.js";
import { registerWishlistImpl } from "./wishlist-bridge.js";
import { toggleWishlist, wishCount, isWishlisted } from "./wishlist.js";
import { addToCart, openMiniCart, cartCount } from "./cart.js";
import { getProduct, priceFor, featured, bestSellers, LOOKBOOK, REVIEWS, reviewCard, VOCAB, productCard, syncWishButtons, teamDiscountActive, teamPriceOf, productDiscountPct, displayBasePrice, unitPriceFor } from "./products.js";
import { initChat } from "./chat.js";
import { openSearchOverlay } from "./search.js";
import { initShopPage } from "./filters.js";
import { initProductPage, initLookbookPage, initReviewsPage } from "./products.js";
import { initCartPage } from "./cart.js";
import { initCheckoutPage } from "./checkout.js";
import { initCustomOrdersPage } from "./custom-orders.js";
import { initAdmin } from "./admin.js";
import { initLoginPage, initRegisterPage, initForgotPage, initResetPage, initAccountPage, initOrdersPage, initWishlistPage, initProfilePage, initAddressesPage } from "./account.js";

/* ── Boot ────────────────────────────────────────────────────────────────── */

initImageFallback();
registerWishlistImpl((productId) => toggleWishlist(productId));

const page = document.body.dataset.page || "";

if (document.body.hasAttribute("data-admin")) {
  initAdmin(page);
} else {
  initStorefront(page);
}

/* ── Storefront bootstrap ────────────────────────────────────────────────── */

function initStorefront(currentPage) {
  const NAV_KEYS = {
    shop: "shop", product: "shop", lookbook: "lookbook",
    "custom-orders": "custom", "wig-care": "care", about: "about",
  };
  renderChrome(NAV_KEYS[currentPage] || null);

  /* Session → header account link + admin bar */
  const user = bootstrapAuth();
  updateChromeAuth(getCurrentUser());
  onAuthChange(updateChromeAuth);
  if (user && ["staff", "admin", "superadmin"].includes(user.role)) renderAdminBar(user);

  /* Badge counts */
  document.dispatchEvent(new CustomEvent("cbz:cart", { detail: { count: cartCount() } }));
  document.dispatchEvent(new CustomEvent("cbz:wishlist", { detail: { count: wishCount() } }));

  /* Page controllers */
  const routes = {
    home: initHome,
    shop: initShopPage,
    product: initProductPage,
    lookbook: initLookbookPage,
    reviews: initReviewsPage,
    cart: initCartPage,
    checkout: initCheckoutPage,
    "custom-orders": initCustomOrdersPage,
    login: initLoginPage,
    register: initRegisterPage,
    "forgot-password": initForgotPage,
    "reset-password": initResetPage,
    account: initAccountPage,
    orders: initOrdersPage,
    wishlist: initWishlistPage,
    profile: initProfilePage,
    addresses: initAddressesPage,
    contact: initContactPage,
    about: initAboutPage,
    "wig-care": initWigCarePage,
    faqs: initFaqsPage,
  };
  routes[currentPage]?.();

  /* Global interactions + late reveal */
  bindGlobalActions();
  bindNewsletterForms();
  bindPwToggles();
  bindAccordions();
  bindContactForm();
  initChat();
  initReveal();
}

/* ── Admin bar (storefront quick controls for signed-in staff/admins) ────── */

function renderAdminBar(user) {
  if (qs("#admin-bar")) return;
  const pct = teamDiscountActive();
  const bar = el("div", { class: "adminbar", id: "admin-bar", role: "region", "aria-label": "Admin mode" });

  const status = el("span", { class: "adminbar__status" });
  const crown = el("span", { class: "adminbar__crown", "aria-hidden": "true" });
  crown.innerHTML = icon("crown");
  const label = el("strong", {}, `${user.firstName} · ${user.role}`);
  const note = el("span", {}, pct > 0 ? `${pct}% team discount active on all prices` : "Storefront view");
  status.append(crown, label, note);

  const actions = el("div", { class: "adminbar__actions" });
  const dash = el("a", { href: urlFor("adminDashboard") }, "Dashboard");
  const settings = el("a", { href: urlFor("adminSettings") }, "Discount & Settings");
  const out = el("button", { type: "button" }, "Sign out");
  out.addEventListener("click", () => logout());
  actions.append(dash, settings, out);

  bar.append(status, actions);
  qs("#chrome-announcement")?.before(bar);
}

/* ── Password visibility toggles ─────────────────────────────────────────── */

function bindPwToggles() {
  qsa("[data-pw-toggle]").forEach((btn) => {
    btn.innerHTML = icon("eye");
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.pwToggle);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.innerHTML = icon(show ? "eye" : "lock");
    });
  });
}

/* ── Static accordions (FAQs) ────────────────────────────────────────────── */

function bindAccordions() {
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest(".acc-trigger");
    if (!trigger) return;
    const open = trigger.getAttribute("aria-expanded") === "true";
    trigger.setAttribute("aria-expanded", String(!open));
    trigger.closest(".acc-item")?.classList.toggle("is-open", !open);
  });
}

/* ── Contact form ────────────────────────────────────────────────────────── */

function bindContactForm() {
  const form = qs("#contact-form");
  if (!form) return;
  const schema = { name: "required|min:2|max:80", email: "required|email", phone: "phone", subject: "required", message: "required|min:20|max:2000" };
  import("./validation.js").then(({ validateForm, attachLiveValidation }) => {
    attachLiveValidation(form, schema);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { valid } = validateForm(form, schema);
      if (!valid) return;
      /* POST /api/contact — rate-limited and sanitised server-side */
      const success = el("div", { class: "alert alert--success", role: "alert" });
      const ic = el("span", {}); ic.innerHTML = icon("check");
      const text = el("div", {});
      text.append(
        el("strong", {}, "Message received"),
        (() => { const s = el("span", { class: "text-sm" }); s.style.display = "block"; s.textContent = "Thank you, Queen — we'll reply within one business day."; return s; })()
      );
      success.append(ic, text);
      form.replaceChildren(success);
      notify.success("We'll reply within one business day.");
    });
  });
}

/* ── Global delegated actions ────────────────────────────────────────────── */

function bindGlobalActions() {
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      const product = getProduct(addBtn.dataset.add);
      if (!product) return;
      addToCart(defaultCartItem(product));
      return;
    }

    const wishBtn = e.target.closest("[data-wish]");
    if (wishBtn) {
      const id = wishBtn.dataset.wish;
      const added = toggleWishlist(id);
      wishBtn.setAttribute("aria-pressed", String(added));
      wishBtn.classList.remove("pop");
      void wishBtn.offsetWidth; /* restart animation */
      wishBtn.classList.add("pop");
      const product = getProduct(id);
      notify.info(added
        ? `${product?.name || "Crown"} saved to your wishlist.`
        : `Removed from your wishlist.`, { title: added ? "Fit for a Queen" : "Wishlist updated" });
      return;
    }

    const qvBtn = e.target.closest("[data-quickview]");
    if (qvBtn) {
      const product = getProduct(qvBtn.dataset.quickview);
      if (product) openQuickView(product);
      return;
    }

    if (e.target.closest("[data-open-cart]")) { openMiniCart(); return; }
    if (e.target.closest("[data-open-search]")) { openSearchOverlay(); return; }
  });
}

function defaultCartItem(p) {
  return {
    key: `${p.id}:${p.baseLength}-${p.densities[0]}-${p.category}`,
    productId: p.id, slug: p.slug, name: p.name,
    image: p.image, fallback: p.fallback,
    unitPrice: displayBasePrice(p), qty: 1,
    options: { Length: `${p.baseLength}"`, Density: `${p.densities[0]}%`, Colour: p.colors[0] },
  };
}

/* ── Quick view modal ────────────────────────────────────────────────────── */

function openQuickView(p) {
  const selected = { length: p.baseLength, density: p.densities[0], lace: VOCAB.laceTypes[0], color: p.colors[0], cap: CONFIG.CAP_SIZES[1] };

  const box = el("div", { class: "qv" });
  box.appendChild(img(p.image, p.name, { fallback: p.fallback, loading: "eager", width: "300", height: "400" }));

  const info = el("div", {});
  const h3 = el("h3", { style: "margin-bottom:.3rem" }, p.name);
  info.append(
    el("p", { class: "product-card__cat" }, `${p.category} · ${p.texture}`),
    h3,
    el("div", { class: "cluster", style: "gap:.7rem;margin:.3rem 0 .6rem" }, stars(p.rating), el("span", { class: "text-xs", style: "color:var(--text-low)" }, `${p.reviewCount} reviews`)),
    el("p", { class: "price qv__price" }, formatPrice(p.basePrice)),
    el("p", { class: "text-sm" }, p.blurb)
  );

  const pillRow = el("div", { class: "qv__opts", role: "group", "aria-label": "Length" });
  p.lengths.forEach((l) => {
    const pill = el("button", { class: `opt-pill${l === selected.length ? " is-active" : ""}`, type: "button" }, `${l}"`);
    pill.addEventListener("click", () => {
      selected.length = l;
      qsa(".opt-pill", pillRow).forEach((x) => x.classList.remove("is-active"));
      pill.classList.add("is-active");
      updateQvPrice();
    });
    pillRow.appendChild(pill);
  });
  info.appendChild(el("p", { class: "field__label", style: "margin:1rem 0 .5rem" }, "Length"));
  info.appendChild(pillRow);

  const qvDiscount = productDiscountPct(p) > 0 || teamDiscountActive() > 0;
  const priceEl = el("span", { class: "price", style: "font-size:1.15rem;display:block;margin:1rem 0 .9rem" }, formatPrice(displayBasePrice(p)));
  if (qvDiscount) priceEl.appendChild(el("span", { class: "price--compare" }, formatPrice(p.basePrice)));
  info.appendChild(priceEl);

  const updateQvPrice = () => {
    priceEl.firstChild.textContent = formatPrice(unitPriceFor(p, selected));
    const compare = priceEl.querySelector(".price--compare");
    if (compare) compare.textContent = formatPrice(priceFor(p, selected));
  };

  const addBtn = el("button", { class: "btn btn--primary", type: "button" }, "Add to Bag");
  addBtn.addEventListener("click", () => {
    addToCart({
      key: `${p.id}:${selected.length}-${selected.density}-${selected.lace}-${selected.color}`,
      productId: p.id, slug: p.slug, name: p.name,
      image: p.image, fallback: p.fallback,
      unitPrice: unitPriceFor(p, selected), qty: 1,
      options: { Length: `${selected.length}"`, Density: `${selected.density}%`, Lace: selected.lace, Colour: selected.color },
    });
    modalApi.close();
  });
  const detailLink = el("a", { class: "link-more", href: `${urlFor("product")}?id=${p.slug}` }, "Full details", "");
  detailLink.innerHTML = `Full details ${icon("arrow-right")}`;
  const btnRow = el("div", { class: "cluster", style: "margin-top:.4rem" });
  btnRow.append(addBtn, detailLink);
  info.appendChild(btnRow);

  box.appendChild(info);
  const modalApi = openModal({ title: "Quick View", content: box, size: "lg" });
}

/* ── Newsletter forms ────────────────────────────────────────────────────── */

function bindNewsletterForms() {
  qsa(".js-newsletter").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input[type=email]");
      const email = input?.value.trim() || "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        notify.error("Please enter a valid email address.");
        input?.focus();
        return;
      }
      /* POST /api/newsletter — rate-limited and double opt-in on the backend */
      notify.success("Welcome to the Crown Club — your first dispatch arrives soon.", { title: "You're in, Queen" });
      form.reset();
    });
  });
}

/* ── Homepage ────────────────────────────────────────────────────────────── */

function initHome() {
  /* Featured collection */
  const featGrid = qs("#home-featured");
  if (featGrid) {
    const frag = document.createDocumentFragment();
    featured().slice(0, 4).forEach((p) => frag.appendChild(homeCard(p)));
    featGrid.replaceChildren(frag);
  }

  /* Best sellers */
  const bestGrid = qs("#home-best");
  if (bestGrid) {
    const frag = document.createDocumentFragment();
    bestSellers().slice(0, 4).forEach((p) => frag.appendChild(homeCard(p)));
    bestGrid.replaceChildren(frag);
  }

  /* Lookbook preview */
  const lookGrid = qs("#home-lookbook");
  if (lookGrid) {
    LOOKBOOK.slice(0, 6).forEach((x, i) => {
      const tile = el("a", { class: `masonry__item reveal`, href: `${urlFor("product")}?id=${x.productId}`, style: `${i % 2 ? "margin-top:1.4rem" : ""}` });
      tile.appendChild(img(x.image, `${x.category} look — ${x.caption}`, { fallback: x.fallback || "assets/images/editorial/hero.jpg", width: "420", height: x.tall ? "600" : "500" }));
      const overlay = el("div", { class: "masonry__overlay" });
      overlay.append(
        el("span", { class: "masonry__tag" }, x.category.toUpperCase()),
        el("span", { class: "masonry__caption" }, x.caption),
        el("span", { class: "masonry__shop" }, "Shop this look →")
      );
      tile.appendChild(overlay);
      lookGrid.appendChild(tile);
    });
  }

  /* Reviews carousel */
  const track = qs("#home-reviews-track");
  if (track) {
    REVIEWS.slice(0, 6).forEach((r) => {
      const slide = el("div", { class: "carousel__slide" });
      slide.appendChild(reviewCard(r));
      track.appendChild(slide);
    });
    const carousel = qs("#home-reviews");
    if (carousel) initCarousel(carousel);
  }

  /* Social gallery — structured for a future Instagram/TikTok API feed */
  const social = qs("#home-social");
  if (social) {
    const feed = [
      "assets/images/lookbook/look-bodywave.jpg",
      "assets/images/editorial/custom-wig.jpg",
      "assets/images/lookbook/look-curly.jpg",
      "assets/images/editorial/final-cta.jpg",
      "assets/images/lookbook/look-straight.jpg",
      "assets/images/editorial/brand-story.jpg",
      "assets/images/lookbook/look-deepwave.jpg",
      "assets/images/editorial/wig-care.jpg",
    ];
    feed.forEach((src, i) => {
      const tile = el("a", {
        class: "social-tile",
        href: i % 2 ? CONFIG.BRAND.instagram : CONFIG.BRAND.tiktok,
        target: "_blank", rel: "noopener noreferrer",
        "aria-label": `Follow us — post ${i + 1}`,
      });
      tile.appendChild(img(src, `Crowned by Zohbug social post ${i + 1}`, { fallback: "assets/images/editorial/hero.jpg", width: "300", height: "300" }));
      const ig = el("span", { class: "social-tile__ig" });
      ig.innerHTML = icon(i % 2 ? "instagram" : "tiktok");
      tile.appendChild(ig);
      social.appendChild(tile);
    });
  }
}

/** Home card wraps the shared product card in a reveal container. */
function homeCard(p) {
  const card = el("div", { class: "reveal", style: "height:100%" });
  card.appendChild(productCard(p, { reveal: false }));
  return card;
}

/* ── Contact page ─────────────────────────────────────────────────────────── */

function initContactPage() {
  const whatsappLink = qs("#contact-whatsapp");
  if (whatsappLink) {
    whatsappLink.href = CONFIG.BRAND.whatsapp;
    whatsappLink.textContent = CONFIG.BRAND.phone;
  }
}

/* ── Static pages (about, wig-care, faqs) ─────────────────────────────────── */

function initAboutPage() {
  // Static content page - no dynamic initialization needed
}

function initWigCarePage() {
  // Static content page - no dynamic initialization needed
}

function initFaqsPage() {
  // Static content page with accordions - already handled by bindAccordions()
}

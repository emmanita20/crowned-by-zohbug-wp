/* ==========================================================================
 * Crowned by Zohbug — UI kernel
 * DOM helpers, icon system, formatters, site chrome (announcement, header,
 * footer), drawers, scroll reveal, stars, skeletons, empty states, carousel.
 * ========================================================================== */
"use strict";

import { CONFIG, ROUTES } from "./config.js";

/* ── DOM helpers ─────────────────────────────────────────────────────────── */

/** Create an element: el("div", {class:"x", "data-id":"1"}, "text", childNode) */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  appendChildren(node, children);
  return node;
}

function appendChildren(node, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(node, child);
    else if (child instanceof Node) node.appendChild(child);
    else node.appendChild(document.createTextNode(String(child)));
  }
}

export const qs = (selector, scope = document) => scope.querySelector(selector);
export const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

export function debounce(fn, wait = 250) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), wait); };
}

/* ── Icons (inline SVG, stroke-based) ────────────────────────────────────── */

const ICON_PATHS = Object.freeze({
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-3.6 4.4-5.5 8-5.5s6.6 1.9 8 5.5"/>',
  heart: '<path d="M12 20.5C7 16.5 3 13 3 8.9 3 6.2 5.1 4 7.8 4c1.7 0 3.2.8 4.2 2.2C13 4.8 14.5 4 16.2 4 18.9 4 21 6.2 21 8.9c0 4.1-4 7.6-9 11.6z"/>',
  bag: '<path d="M5 8h14l-1 13H6L5 8z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/>',
  crown: '<path d="M3 17.5h18M4 17.5 3 8l5 3.5L12 4l4 7.5L21 8l-1 9.5" />',
  star: '<path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8L12 3z"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "chevron-left": '<path d="m15 5-7 7 7 7"/>',
  "chevron-right": '<path d="m9 5 7 7-7 7"/>',
  "arrow-right": '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',
  edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17l-1 3z"/><path d="m13.5 6.5 3 3"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  alert: '<path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v4m0 3h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  warning: '<path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v4m0 3h.01"/>',
  truck: '<path d="M2.5 6h12v11h-12zM14.5 10h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  shield: '<path d="M12 3 5 5.5v6c0 4.5 3 7.6 7 9.5 4-1.9 7-5 7-9.5v-6L12 3z"/><path d="m9 11.5 2.3 2.3L15.5 9"/>',
  sparkle: '<path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7z"/><path d="M19 15c.3 2 1 2.8 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.2 2.7-1 3-3z"/>',
  scissors: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.2 7.8 20 19M8.2 16.2 20 5"/>',
  gem: '<path d="M7 3h10l4 6-9 12L3 9l4-6z"/><path d="M3 9h18M9.5 3 8 9l4 12M14.5 3 16 9l-4 12"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
  tiktok: '<path d="M15 3c.4 2.6 1.9 4.2 4.5 4.5v3c-1.7 0-3.2-.5-4.5-1.4v6.2A5.8 5.8 0 1 1 9.2 9.5c.3 0 .7 0 1 .1v3.1a2.8 2.8 0 1 0 1.9 2.6V3H15z"/>',
  facebook: '<path d="M13.5 21v-7h2.6l.5-3h-3.1V9.2c0-.9.3-1.6 1.7-1.6h1.5V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v7h3.2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 5 5L15 12l5 2v3a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4 5.2 2 2 0 0 1 6 3z"/>',
  chat: '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5"/><path d="M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3"/>',
  filter: '<path d="M4 5h16l-6.5 8v6l-3-1.5V13L4 5z"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  chart: '<path d="M4 20h16"/><path d="M7 20v-6M12 20V7M17 20v-9"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5 13.7 5h2.9l1 2.7 2.6 1.3-.4 2.9 1.8 2.3-1.8 2.3.4 2.9-2.6 1.3-1 2.7h-2.9L12 21.5 10.3 19H7.4l-1-2.7-2.6-1.3.4-2.9L2.4 9.8l1.8-2.3-.4-2.9 2.6-1.3 1-2.7h2.9L12 2.5z" stroke-width="1"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1.2-3.1 3.7-4.7 6.5-4.7s5.3 1.6 6.5 4.7"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.8 15.6c1.6.6 2.9 1.9 3.7 3.9"/>',
  clipboard: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4a3 3 0 0 1 6 0M9 10h6M9 14h6M9 18h3"/>',
  logout: '<path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9"/><path d="M15 8l4 4-4 4M19 12H9"/>',
  tag: '<path d="m3 12 9-9 9 1 1 9-9 9L3 12z"/><path d="M15.5 8.5h.01"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-6h4v6"/>',
  refresh: '<path d="M20 7a9 9 0 1 0 1 6"/><path d="M20 3v4h-4"/>',
});

/** Returns inline SVG markup for a named icon (trusted, app-owned constants). */
export function icon(name, size = 24) {
  const path = ICON_PATHS[name] || ICON_PATHS.info;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
}

/* ── Formatters & links ──────────────────────────────────────────────────── */

export function formatPrice(value) {
  const n = Math.round(Number(value) || 0);
  return `${CONFIG.CURRENCY.symbol}${n.toLocaleString(CONFIG.CURRENCY.locale)}`;
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(CONFIG.CURRENCY.locale, { day: "numeric", month: "short", year: "numeric" });
  } catch { return String(iso); }
}

/** Depth-aware URL builder. urlFor("shop") => "pages/shop.html" from root, "shop.html" from /pages. */
export function urlFor(routeKey, params = null) {
  const target = ROUTES[routeKey] || routeKey;
  const dir = target.includes("/") ? target.slice(0, target.lastIndexOf("/")) : "";
  const base = target.slice(target.lastIndexOf("/") + 1);
  const currentDir = location.pathname.slice(0, location.pathname.lastIndexOf("/") + 1);
  let href;
  if (currentDir === `/${dir}/`) href = base;
  else if (currentDir === "/") href = target;
  else href = `../${target}`;
  if (params && Object.keys(params).length) {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== "")
    ).toString();
    if (qs) href += `?${qs}`;
  }
  return href;
}

/* ── Settings (read synchronously for first paint; API owns writes) ─────── */

export function readSettings() {
  try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE.settings)) || {}; }
  catch { return {}; }
}

/* ── Image fallback (missing asset → curated stand-in, never a broken icon) */

export function initImageFallback() {
  window.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.dataset.fallbackUsed || !img.dataset.fallback) return;
    img.dataset.fallbackUsed = "1";
    img.src = img.dataset.fallback;
  }, true);
}

/** Build an <img> that always resolves to something visible. */
export function img(src, alt, { fallback = "assets/images/editorial/hero.jpg", loading = "lazy", ...rest } = {}) {
  const inSub = /\/(pages|admin)\//.test(location.pathname);
  const prefix = inSub ? "../" : "";
  const node = el("img", { src: prefix + src, alt, loading, decoding: "async", ...rest });
  node.dataset.fallback = prefix + fallback;
  return node;
}

export const assetSrc = (path) => (/\/(pages|admin)\//.test(location.pathname) ? `../${path}` : path);

/* ── Stars ───────────────────────────────────────────────────────────────── */

export function stars(rating, count = null, { large = false } = {}) {
  const wrap = el("span", { class: `stars${large ? " stars--lg" : ""}`, role: "img", "aria-label": `Rated ${rating} out of 5` });
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  wrap.append(
    el("span", { class: "stars__bg", "aria-hidden": "true" }, "★★★★★"),
    el("span", { class: "stars__fill", "aria-hidden": "true", style: `width:${pct}%` }, "★★★★★")
  );
  if (count !== null) wrap.appendChild(el("span", { class: "visually-hidden" }, `${count} reviews`));
  return wrap;
}

/* ── Skeletons & empty states ────────────────────────────────────────────── */

export function productCardSkeleton(count = 4) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    frag.appendChild(el("div", { class: "product-card", "aria-hidden": "true" },
      el("div", { class: "skeleton", style: "aspect-ratio:3/4;border-radius:8px 8px 0 0" }),
      el("div", { class: "product-card__body" },
        el("div", { class: "skeleton", style: "height:10px;width:40%;margin-bottom:10px" }),
        el("div", { class: "skeleton", style: "height:16px;width:75%;margin-bottom:14px" }),
        el("div", { class: "skeleton", style: "height:14px;width:30%" })
      )
    ));
  }
  return frag;
}

export function emptyState({ iconName = "crown", title, text, cta = null }) {
  const box = el("div", { class: "empty-state" });
  const ic = el("div", { class: "empty-state__icon" });
  ic.innerHTML = icon(iconName);
  box.appendChild(ic);
  box.append(el("h3", {}, title), el("p", {}, text));
  if (cta) {
    const btn = el("a", { class: "btn btn--primary btn--sm", href: urlFor(cta.route), ...cta.attrs }, cta.label);
    box.appendChild(btn);
  }
  return box;
}

/* ── Scroll reveal ───────────────────────────────────────────────────────── */

export function initReveal() {
  const items = qsa(".reveal:not(.is-in)");
  if (!items.length) return;
  if (!("IntersectionObserver" in window)) {
    items.forEach((n) => n.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach((n) => io.observe(n));
}

/* ── Drawer + scrim infrastructure ───────────────────────────────────────── */

let scrim = null;
const drawerStack = [];

function ensureScrim() {
  if (!scrim) {
    scrim = el("div", { class: "scrim", "aria-hidden": "true" });
    scrim.addEventListener("click", () => closeTopDrawer());
  }
  if (!scrim.isConnected) document.body.appendChild(scrim);
  return scrim;
}
function closeTopDrawer() { const top = drawerStack[drawerStack.length - 1]; if (top) top.close(); }

/**
 * Open a slide-in drawer. Returns { body, foot, close, element }.
 * Caller fills body/foot. Handles scrim, ESC and scroll lock.
 */
export function openDrawer({ side = "right", title = "", ariaLabel = "Panel" } = {}) {
  ensureScrim();
  const drawer = el("aside", {
    class: `drawer drawer--${side}`,
    role: "dialog", "aria-modal": "true", "aria-label": ariaLabel || title,
  });
  const head = el("div", { class: "drawer__head" });
  head.append(el("h2", { class: "drawer__title" }, title));
  const closeBtn = el("button", { class: "icon-btn", type: "button", "aria-label": "Close panel" });
  closeBtn.innerHTML = icon("close");
  head.appendChild(closeBtn);
  const body = el("div", { class: "drawer__body" });
  const foot = el("div", { class: "drawer__foot" });
  drawer.append(head, body, foot);
  document.body.appendChild(drawer);
  document.body.classList.add("is-locked");
  requestAnimationFrame(() => drawer.classList.add("is-open"));

  const api = {
    body, foot, element: drawer,
    close() {
      drawer.classList.remove("is-open");
      const i = drawerStack.indexOf(api);
      if (i > -1) drawerStack.splice(i, 1);
      setTimeout(() => {
        drawer.remove();
        if (!drawerStack.length) { scrim?.remove(); document.body.classList.remove("is-locked"); }
      }, 300);
    },
  };
  closeBtn.addEventListener("click", api.close);
  drawerStack.push(api);
  drawer.querySelector(".icon-btn").focus();
  return api;
}

document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeTopDrawer(); });

/* ── Carousel ────────────────────────────────────────────────────────────── */

export function initCarousel(root, { autoAdvance = true } = {}) {
  const track = qs(".carousel__track", root);
  if (!track) return;
  const slides = qsa(".carousel__slide", track);
  const prev = qs('[data-carousel="prev"]', root);
  const next = qs('[data-carousel="next"]', root);
  const dotsWrap = qs(".carousel__dots", root);
  const dots = [];

  slides.forEach((_, i) => {
    const dot = el("button", { class: "carousel__dot", type: "button", "aria-label": `Go to review ${i + 1}` });
    dot.addEventListener("click", () => scrollTo(i));
    dotsWrap?.appendChild(dot);
    dots.push(dot);
  });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = null;

  function current() {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0, dist = Infinity;
    slides.forEach((s, i) => {
      const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - center);
      if (d < dist) { dist = d; best = i; }
    });
    return best;
  }
  function scrollTo(i) {
    const s = slides[Math.max(0, Math.min(slides.length - 1, i))];
    if (s) track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.clientWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }
  function sync() {
    const i = current();
    dots.forEach((d, di) => d.classList.toggle("is-active", di === i));
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === slides.length - 1;
  }
  prev?.addEventListener("click", () => scrollTo(current() - 1));
  next?.addEventListener("click", () => scrollTo(current() + 1));
  track.addEventListener("scroll", debounce(sync, 80), { passive: true });
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") scrollTo(current() - 1);
    if (e.key === "ArrowRight") scrollTo(current() + 1);
  });
  function play() { stop(); if (autoAdvance && !reduced) timer = setInterval(() => { (current() >= slides.length - 1 ? scrollTo(0) : scrollTo(current() + 1)); }, 6500); }
  function stop() { clearInterval(timer); timer = null; }
  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", play);
  root.addEventListener("focusin", stop);
  sync(); play();
}

/* ── Site chrome: announcement, header, footer ───────────────────────────── */

const NAV_ITEMS = [
  { route: "shop", label: "Shop", navKey: "shop" },
  { route: "lookbook", label: "Lookbook", navKey: "lookbook" },
  { route: "customOrders", label: "Custom Orders", navKey: "custom" },
  { route: "wigCare", label: "Wig Care", navKey: "care" },
  { route: "about", label: "About", navKey: "about" },
];

export function renderChrome(activeNavKey = null) {
  renderAnnouncement();
  renderHeader(activeNavKey);
  renderFooter();
  initHeaderBehavior();
}

function renderAnnouncement() {
  const host = qs("#chrome-announcement");
  if (!host) return;
  if (sessionStorage.getItem(CONFIG.STORAGE.announcementClosed) === "1") return;
  const settings = readSettings();
  const ann = settings.announcement || { enabled: true, lead: "Free shipping on selected orders", linkLabel: "Shop the Crown Collection" };
  if (ann.enabled === false) return;
  const bar = el("div", { class: "announcement", role: "region", "aria-label": "Store announcement" });
  const p = el("p", {});
  p.append(
    document.createTextNode((ann.lead || "").toUpperCase() + " "),
    ann.linkLabel ? el("a", { href: urlFor("shop") }, (ann.linkLabel || "").toUpperCase()) : null
  );
  bar.appendChild(p);
  const close = el("button", { class: "announcement__close", type: "button", "aria-label": "Dismiss announcement" });
  close.innerHTML = icon("close");
  close.addEventListener("click", () => {
    sessionStorage.setItem(CONFIG.STORAGE.announcementClosed, "1");
    bar.remove();
  });
  bar.appendChild(close);
  host.appendChild(bar);
}

function renderHeader(activeNavKey) {
  const host = qs("#chrome-header");
  if (!host) return;
  const header = el("header", { class: "site-header", id: "site-header" });
  const inner = el("div", { class: "container header-inner" });

  const menuBtn = el("button", { class: "icon-btn icon-btn--menu", type: "button", "aria-label": "Open menu", "aria-controls": "mobile-nav" });
  menuBtn.innerHTML = icon("menu");
  menuBtn.addEventListener("click", () => openMobileNav(activeNavKey));

  const logo = el("a", { class: "logo-lockup", href: urlFor("home"), "aria-label": `${CONFIG.BRAND.name} — home` });
  const badge = el("span", { class: "logo-badge" });
  badge.appendChild(el("img", { src: assetSrc("assets/logo/logo-primary.jpg"), alt: "", width: "46", height: "46" }));
  logo.append(badge, el("span", { class: "logo-word" }, "Crowned ", el("i", {}, "by"), " Zohbug"));

  const nav = el("nav", { class: "nav", "aria-label": "Main navigation" });
  const list = el("ul", { class: "nav-list", role: "list" });
  NAV_ITEMS.forEach((item) => {
    const li = el("li", {});
    const a = el("a", { href: urlFor(item.route) }, item.label);
    if (item.navKey === activeNavKey) a.classList.add("is-active"), a.setAttribute("aria-current", "page");
    li.appendChild(a);
    list.appendChild(li);
  });
  nav.appendChild(list);

  const actions = el("div", { class: "header-actions" });
  const searchBtn = el("button", { class: "icon-btn", type: "button", "data-open-search": "", "aria-label": "Search products" });
  searchBtn.innerHTML = icon("search");
  const accountBtn = el("a", { class: "icon-btn", href: urlFor("login"), "data-account-link": "", "aria-label": "Account" });
  accountBtn.innerHTML = icon("user");
  const wishBtn = el("a", { class: "icon-btn", href: urlFor("wishlist"), "aria-label": "Wishlist" });
  wishBtn.innerHTML = icon("heart") + `<span class="count-bubble" data-wish-count aria-hidden="true">0</span>`;
  const bagBtn = el("button", { class: "icon-btn", type: "button", "data-open-cart": "", "aria-label": "Open shopping bag" });
  bagBtn.innerHTML = icon("bag") + `<span class="count-bubble" data-cart-count aria-hidden="true">0</span>`;
  const cta = el("a", { class: "btn btn--gold btn--sm header-cta", href: urlFor("shop") }, "Shop Now");
  actions.append(menuBtn, searchBtn, accountBtn, wishBtn, bagBtn, cta);

  inner.append(menuBtn, logo, nav, actions);
  header.appendChild(inner);
  host.appendChild(header);
}

function openMobileNav(activeNavKey) {
  const drawer = openDrawer({ side: "left", title: "Menu", ariaLabel: "Site navigation" });
  const main = el("div", { class: "mnav-group" });
  const mainList = el("ul", { role: "list" });
  NAV_ITEMS.forEach((item) => {
    const a = el("a", { href: urlFor(item.route) }, item.label);
    if (item.navKey === activeNavKey) a.classList.add("is-active");
    mainList.appendChild(el("li", {}, a));
  });
  main.append(el("h3", {}, "Explore"), mainList);

  const secondary = el("div", { class: "mnav-group" });
  const secList = el("ul", { role: "list" });
  [
    { route: "reviews", label: "Reviews" },
    { route: "faqs", label: "FAQs" },
    { route: "contact", label: "Contact" },
    { route: "account", label: "My Account", attr: "data-account-link" },
  ].forEach((item) => {
    const a = el("a", { href: urlFor(item.route) }, item.label);
    if (item.attr) a.setAttribute(item.attr, "");
    secList.appendChild(el("li", {}, a));
  });
  secondary.append(el("h3", {}, "More"), secList);

  const socials = el("div", { class: "mnav-group" });
  const socialRow = el("div", { class: "footer-social" });
  [["instagram", CONFIG.BRAND.instagram], ["tiktok", CONFIG.BRAND.tiktok], ["facebook", CONFIG.BRAND.facebook]].forEach(([ic, href]) => {
    const a = el("a", { href, target: "_blank", rel: "noopener noreferrer", "aria-label": ic });
    a.innerHTML = icon(ic);
    socialRow.appendChild(a);
  });
  socials.append(el("h3", {}, "Follow the Crown"), socialRow);
  drawer.body.append(main, secondary, socials);
}

function renderFooter() {
  const host = qs("#chrome-footer");
  if (!host) return;
  const footer = el("footer", { class: "site-footer" });
  const top = el("div", { class: "container footer-top" });

  const brand = el("div", { class: "footer-brand" });
  const logo = el("a", { class: "logo-lockup", href: urlFor("home") });
  const badge = el("span", { class: "logo-badge" });
  badge.appendChild(el("img", { src: assetSrc("assets/logo/logo-primary.jpg"), alt: "", width: "46", height: "46" }));
  logo.append(badge, el("span", { class: "logo-word" }, "Crowned ", el("i", {}, "by"), " Zohbug"));
  brand.append(
    logo,
    el("p", { class: "footer-brand__tag" }, CONFIG.BRAND.tagline),
    el("p", {}, "Premium ready-to-wear human hair wigs, hand-finished in Lagos and delivered to queens worldwide.")
  );
  const socialRow = el("div", { class: "footer-social" });
  [["instagram", CONFIG.BRAND.instagram, "Instagram"], ["tiktok", CONFIG.BRAND.tiktok, "TikTok"], ["facebook", CONFIG.BRAND.facebook, "Facebook"], ["chat", `${CONFIG.BRAND.whatsapp}?text=${encodeURIComponent("Hello Crowned by Zohbug 👑")}`, "WhatsApp"], ["mail", `mailto:${CONFIG.BRAND.email}`, "Email"]].forEach(([ic, href, label]) => {
    const a = el("a", { href, ...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {}), "aria-label": label });
    a.innerHTML = icon(ic);
    socialRow.appendChild(a);
  });
  brand.appendChild(socialRow);

  const cols = [
    { title: "Shop", links: [
      ["All Wigs", "shop"], ["New Arrivals", "shop", { sort: "newest" }], ["Best Sellers", "shop", { sort: "rating" }],
      ["Glueless Wigs", "shop", { category: "Glueless" }], ["Custom Wigs", "customOrders"],
    ]},
    { title: "Information", links: [
      ["About", "about"], ["Wig Care", "wigCare"], ["FAQs", "faqs"],
      ["Shipping", "faqs", { hash: "shipping" }], ["Returns", "faqs", { hash: "returns" }],
    ]},
    { title: "Account", links: [
      ["Login", "login"], ["My Account", "account"], ["Orders", "orders"], ["Wishlist", "wishlist"],
    ]},
    { title: "Connect", links: [
      ["Contact Us", "contact"], ["Reviews", "reviews"], ["Lookbook", "lookbook"], ["Book a Revamp", "wigCare", { hash: "services" }],
    ]},
  ];
  const colsWrap = cols.map((col) => {
    const c = el("div", { class: "footer-col" });
    c.appendChild(el("h3", {}, col.title));
    const ul = el("ul", { role: "list" });
    col.links.forEach(([label, route, params]) => {
      let href = urlFor(route, params && !params.hash ? params : null);
      if (params?.hash) href += `#${params.hash}`;
      ul.appendChild(el("li", {}, el("a", { href }, label)));
    });
    c.appendChild(ul);
    return c;
  });

  top.append(brand, ...colsWrap);

  const bottom = el("div", { class: "container footer-bottom" });
  const copy = el("p", {}, `© ${new Date().getFullYear()} ${CONFIG.BRAND.name}. All Rights Reserved.`);
  const policyNav = el("nav", { "aria-label": "Policies" });
  [["Privacy Policy", "privacy"], ["Terms & Conditions", "terms"], ["Shipping Policy", "shipping"], ["Returns Policy", "returns"]].forEach(([label, hash]) => {
    policyNav.appendChild(el("a", { href: `${urlFor("faqs")}#${hash}` }, label));
  });
  const pays = el("div", { class: "pay-chips", "aria-label": "Accepted payment methods" });
  ["Paystack", "Flutterwave", "Stripe", "PayPal", "Visa", "Mastercard", "Verve"].forEach((p) => pays.appendChild(el("span", { class: "pay-chip" }, p)));
  bottom.append(copy, policyNav, pays);

  footer.append(top, bottom);
  host.appendChild(footer);
}

/* Header elevation + auth-aware links + badge events */
export function initHeaderBehavior() {
  const header = qs("#site-header");
  if (!header) return;
  const onScroll = () => header.classList.toggle("is-solid", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.addEventListener("cbz:cart", (e) => {
    qsa("[data-cart-count]").forEach((n) => { n.textContent = e.detail.count; n.dataset.count = e.detail.count; });
  });
  document.addEventListener("cbz:wishlist", (e) => {
    qsa("[data-wish-count]").forEach((n) => { n.textContent = e.detail.count; n.dataset.count = e.detail.count; });
  });
}

/** Swap account links between login/account depending on session. */
export function updateChromeAuth(user) {
  qsa("[data-account-link]").forEach((a) => {
    a.setAttribute("href", urlFor(user ? "account" : "login"));
    a.setAttribute("aria-label", user ? `Account — ${user.firstName}` : "Login");
  });
}

/* ==========================================================================
 * Crowned by Zohbug — Products
 * Catalog data (mock; replaceable by GET /api/products), attribute pricing,
 * product cards, and the product-detail / lookbook / reviews page controllers.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { el, qs, qsa, icon, img, formatPrice, urlFor, stars, initReveal, emptyState, assetSrc } from "./ui.js";
import { notify } from "./notifications.js";
import { isWishlisted, toggleWishlist } from "./wishlist.js";
import { addToCart } from "./cart.js";
import { teamDiscountPercent } from "./authorization.js";
import { getCurrentUser } from "./auth.js";

/* ── Team discount helpers (preview only — server re-verifies at order time) */

/** Active team-discount % for the signed-in staff/admin (0 for customers). */
export function teamDiscountActive() {
  return teamDiscountPercent(getCurrentUser());
}

/** Apply the team discount to any amount. */
export function teamPriceOf(amount) {
  const d = teamDiscountActive();
  return d ? Math.round(amount * (1 - d / 100)) : amount;
}

/* ── Product sale discounts (set by admin, visible to every customer) ────── */

/** Sale % configured on a product (admin-controlled, 0–50). */
export function productDiscountPct(p) {
  const n = Number(p?.discountPct);
  return Number.isFinite(n) && n > 0 ? Math.min(50, Math.round(n)) : 0;
}

/** Apply a product's sale discount to any amount. */
export function applyProductDiscount(amount, p) {
  const d = productDiscountPct(p);
  return d ? Math.round(amount * (1 - d / 100)) : amount;
}

/** Card / listing price: product sale discount, then team discount on top. */
export function displayBasePrice(p) {
  return teamPriceOf(applyProductDiscount(p.basePrice, p));
}

/** Fully-configured unit price (options + sale + team discounts). */
export function unitPriceFor(p, opts = {}) {
  return teamPriceOf(applyProductDiscount(priceFor(p, opts), p));
}

/** Bulk action: set the same sale % on every product (admin). */
export function applyDiscountToAll(percent) {
  const pct = Math.max(0, Math.min(50, Number(percent) || 0));
  effectiveCatalog().forEach((p) => saveProductPatch(p.id, { discountPct: pct }));
  return pct;
}

/* ── Attribute vocabulary ────────────────────────────────────────────────── */

export const VOCAB = Object.freeze({
  categories: ["HD Lace Frontal", "HD Lace Closure", "Glueless"],
  textures: ["Straight", "Body Wave", "Deep Wave", "Curly"],
  lengths: [14, 16, 18, 20, 22, 24, 26],
  densities: [150, 180, 200, 250],
  laceTypes: ["HD Transparent Lace", "HD Brown Lace", "Pre-cut HD Lace"],
  colors: CONFIG.COLOR_OPTIONS.map((c) => c.label),
});

/* Which lace options each construction supports (drives the lace filter) */
const LACE_MAP = {
  "HD Lace Frontal": ["HD Transparent Lace", "HD Brown Lace"],
  "HD Lace Closure": ["HD Transparent Lace", "HD Brown Lace"],
  "Glueless": ["HD Transparent Lace", "Pre-cut HD Lace"],
};

/* ── Catalog (mirrors the future products table) ─────────────────────────── */

export const CATALOG = [
  {
    id: "p01", slug: "the-sovereign", sku: "CBZ-SOV-24",
    name: "The Sovereign", category: "HD Lace Frontal", texture: "Body Wave",
    baseLength: 24, lengths: [20, 22, 24, 26], densities: [180, 200, 250],
    colors: ["Natural Black (1B)", "Dark Brown (4)", "Honey Blonde"],
    basePrice: 485000, rating: 4.9, reviewCount: 87, stock: 6,
    bestseller: true, featured: true, isNew: false, limited: false, active: true,
    image: "assets/images/products/product-sovereign.jpg",
    gallery: ["assets/images/lookbook/look-bodywave.jpg", "assets/images/editorial/custom-wig.jpg"],
    fallback: "assets/images/lookbook/look-bodywave.jpg",
    blurb: "Our signature 24-inch body wave frontal — flowing, full and unforgettable.",
    description: "The Sovereign is the crown that started it all. Hand-knotted on an HD transparent lace frontal with a pre-plucked, bleached hairline, she pours down in soft, glossy waves that photograph like a dream and feel like silk. Double-drawn virgin hair means fullness from root to tip — no stringy ends, ever.",
    hairDetails: "100% unprocessed virgin human hair · HD transparent frontal lace · Pre-plucked hairline with bleached knots · Double-drawn, cuticle-aligned · 180–250% density · Medium cap with adjustable straps & combs · Can be bleached, dyed and heat-styled.",
  },
  {
    id: "p02", slug: "the-monarch", sku: "CBZ-MON-20",
    name: "The Monarch", category: "HD Lace Closure", texture: "Straight",
    baseLength: 20, lengths: [16, 18, 20, 22], densities: [150, 180, 200],
    colors: ["Natural Black (1B)", "Dark Brown (4)"],
    basePrice: 320000, rating: 4.8, reviewCount: 64, stock: 9,
    bestseller: false, featured: true, isNew: false, limited: false, active: true,
    image: "assets/images/products/product-monarch.jpg",
    gallery: ["assets/images/lookbook/look-straight.jpg", "assets/images/editorial/brand-story.jpg"],
    fallback: "assets/images/lookbook/look-straight.jpg",
    blurb: "Glass-smooth straight closure wig with a flawless natural part.",
    description: "Sleek, polished, powerful. The Monarch is a bone-straight closure unit built for boardrooms and evenings out. The HD lace closure melts into the skin for an undetectable middle part, while the silky straight texture reflects light like glass.",
    hairDetails: "100% virgin human hair · 4x4 HD lace closure · Natural middle part · Pre-plucked with bleached knots · 150–200% density · Glueless-friendly cap construction · Heat-safe up to 180°C.",
  },
  {
    id: "p03", slug: "queen-aurelia", sku: "CBZ-AUR-22",
    name: "Queen Aurelia", category: "HD Lace Frontal", texture: "Deep Wave",
    baseLength: 22, lengths: [18, 20, 22, 24], densities: [180, 200, 250],
    colors: ["Natural Black (1B)", "Honey Blonde", "Burgundy"],
    basePrice: 450000, rating: 4.9, reviewCount: 73, stock: 4,
    bestseller: true, featured: false, isNew: false, limited: false, active: true,
    image: "assets/images/products/product-aurelia.jpg",
    gallery: ["assets/images/lookbook/look-deepwave.jpg", "assets/images/editorial/final-cta.jpg"],
    fallback: "assets/images/lookbook/look-deepwave.jpg",
    blurb: "Deep, defined ripples with a richness that turns every head in the room.",
    description: "Queen Aurelia wears her waves deep and defined — a ripple pattern that springs back after every wash. Built on HD frontal lace with a versatile deep-side or middle part, she's the drama your wardrobe has been waiting for.",
    hairDetails: "100% virgin human hair · HD transparent frontal · Defined deep-wave pattern · Pre-plucked, bleached knots · 180–250% density · Includes satin scarf & care card.",
  },
  {
    id: "p04", slug: "the-empress", sku: "CBZ-EMP-18",
    name: "The Empress", category: "Glueless", texture: "Body Wave",
    baseLength: 18, lengths: [14, 16, 18, 20], densities: [150, 180],
    colors: ["Natural Black (1B)", "Dark Brown (4)"],
    basePrice: 280000, rating: 4.7, reviewCount: 52, stock: 12,
    bestseller: true, featured: true, isNew: false, limited: false, active: true,
    image: "assets/images/products/product-empress.jpg",
    gallery: ["assets/images/lookbook/look-glueless.jpg", "assets/images/editorial/custom-wig.jpg"],
    fallback: "assets/images/editorial/custom-wig.jpg",
    blurb: "True glueless wear — pull her on, adjust and go in sixty seconds.",
    description: "For the queen with a full calendar. The Empress is engineered for a genuine glueless install: an adjustable cap, comfort band and pre-cut lace mean no adhesive, no fuss — just effortless soft waves from the minute she leaves the box.",
    hairDetails: "100% virgin human hair · Glueless cap with adjustable straps & comfort band · Pre-cut HD lace · Body wave texture · 150–180% density · Perfect for first-time wig wearers.",
  },
  {
    id: "p05", slug: "crown-jewel", sku: "CBZ-JEW-16",
    name: "Crown Jewel", category: "HD Lace Closure", texture: "Curly",
    baseLength: 16, lengths: [14, 16, 18, 20], densities: [150, 180, 200],
    colors: ["Natural Black (1B)"],
    basePrice: 310000, rating: 4.8, reviewCount: 41, stock: 7,
    bestseller: false, featured: true, isNew: false, limited: false, active: true,
    image: "assets/images/products/product-crown-jewel.jpg",
    gallery: ["assets/images/lookbook/look-curly.jpg", "assets/images/editorial/wig-care.jpg"],
    fallback: "assets/images/lookbook/look-curly.jpg",
    blurb: "Glossy, springy curls that stay defined without the crunch.",
    description: "Crown Jewel is compact glamour — a 16-inch curly closure unit with bouncy, hydrated spirals. She flatters every face shape, installs quickly and lives comfortably at the gym, the office and everywhere in between.",
    hairDetails: "100% virgin human hair · 4x4 HD closure · Corkslick curl pattern, non-synthetic shine · Pre-plucked hairline · 150–200% density · Comes with curl-refresh spray guide.",
  },
  {
    id: "p06", slug: "the-duchess", sku: "CBZ-DUC-14",
    name: "The Duchess", category: "Glueless", texture: "Straight",
    baseLength: 14, lengths: [12, 14, 16], densities: [150, 180],
    colors: ["Honey Blonde", "Natural Black (1B)"],
    basePrice: 195000, rating: 4.6, reviewCount: 38, stock: 15,
    bestseller: true, featured: false, isNew: false, limited: false, active: true,
    image: "assets/images/products/product-duchess.jpg",
    gallery: ["assets/images/lookbook/look-frontal.jpg", "assets/images/editorial/hero.jpg"],
    fallback: "assets/images/editorial/hero.jpg",
    blurb: "A chic honey-blonde bob — quiet luxury in its purest form.",
    description: "The Duchess says everything without saying a word. A precision-cut bob in warm honey blonde, glueless and ready to wear straight out of the box. Sharp enough for the front row, soft enough for Sunday.",
    hairDetails: "100% virgin human hair · Precision bob cut · Glueless cap · Pre-cut HD lace, plucked hairline · 150–180% density · Blonde achieved with professional toning — no brass.",
  },
  {
    id: "p07", slug: "the-regal", sku: "CBZ-REG-26",
    name: "The Regal", category: "HD Lace Frontal", texture: "Straight",
    baseLength: 26, lengths: [22, 24, 26, 28], densities: [200, 250],
    colors: ["Natural Black (1B)", "Burgundy"],
    basePrice: 520000, rating: 5.0, reviewCount: 29, stock: 3,
    bestseller: false, featured: false, isNew: true, limited: true, active: true,
    image: "assets/images/products/product-regal.jpg",
    gallery: ["assets/images/lookbook/look-frontal.jpg", "assets/images/editorial/final-cta.jpg"],
    fallback: "assets/images/lookbook/look-straight.jpg",
    blurb: "Extra-length drama — 26 inches of liquid jet-black silk.",
    description: "Length is a language, and The Regal is fluent. Twenty-six inches of dense, cuticle-aligned silk-straight hair on an HD frontal. Limited units released each season — when she's gone, she's gone.",
    hairDetails: "100% virgin human hair · 26-inch extra-long straight · HD transparent frontal · 200–250% density for full drape · Double wefted · Limited seasonal release.",
  },
  {
    id: "p08", slug: "the-infinity", sku: "CBZ-INF-20",
    name: "The Infinity", category: "Glueless", texture: "Deep Wave",
    baseLength: 20, lengths: [16, 18, 20, 22], densities: [150, 180, 200],
    colors: ["Natural Black (1B)", "Dark Brown (4)"],
    basePrice: 340000, rating: 4.7, reviewCount: 33, stock: 8,
    bestseller: false, featured: false, isNew: true, limited: false, active: true,
    image: "assets/images/products/product-infinity.jpg",
    gallery: ["assets/images/lookbook/look-glueless.jpg", "assets/images/lookbook/look-deepwave.jpg"],
    fallback: "assets/images/lookbook/look-deepwave.jpg",
    blurb: "Deep waves, zero glue — the everyday luxury of wash-and-go.",
    description: "The Infinity pairs our rippling deep-wave texture with a true glueless cap. Pre-cut lace, a comfort band and combs mean a secure, natural install in minutes — and waves that rebound wash after wash.",
    hairDetails: "100% virgin human hair · Glueless pre-cut HD lace · Deep wave pattern · 150–200% density · Adjustable cap fits most head sizes.",
  },
  {
    id: "p09", slug: "the-bridal-crown", sku: "CBZ-BRI-24",
    name: "The Bridal Crown", category: "HD Lace Frontal", texture: "Body Wave",
    baseLength: 24, lengths: [20, 22, 24, 26], densities: [200, 250],
    colors: ["Natural Black (1B)"],
    basePrice: 560000, rating: 5.0, reviewCount: 19, stock: 2,
    bestseller: false, featured: false, isNew: false, limited: true, active: true,
    image: "assets/images/products/product-bridal.jpg",
    gallery: ["assets/images/lookbook/look-bridal.jpg", "assets/images/editorial/custom-wig.jpg"],
    fallback: "assets/images/lookbook/look-bridal.jpg",
    blurb: "For the aisle: old-world romance, 250% fullness, picture-perfect waves.",
    description: "Your day demands more. The Bridal Crown is our most full, most photographed unit — 250% density body waves styled to cascade beneath a veil. Includes a pre-wedding styling consultation and revamp after the honeymoon.",
    hairDetails: "100% virgin human hair · HD frontal · 200–250% density · Bridal styling consultation included · Post-wedding revamp included · Hand-finished to order (allow 7 days).",
  },
  {
    id: "p10", slug: "the-icon", sku: "CBZ-ICO-18",
    name: "The Icon", category: "Glueless", texture: "Curly",
    baseLength: 18, lengths: [14, 16, 18, 20], densities: [150, 180],
    colors: ["Natural Black (1B)", "Burgundy"],
    basePrice: 265000, rating: 4.6, reviewCount: 57, stock: 11,
    bestseller: false, featured: false, isNew: false, limited: false, active: true,
    image: "assets/images/products/product-icon.jpg",
    gallery: ["assets/images/lookbook/look-curly.jpg", "assets/images/lookbook/look-glueless.jpg"],
    fallback: "assets/images/lookbook/look-curly.jpg",
    blurb: "Big, joyful curls on a grab-and-go glueless cap.",
    description: "The Icon is the curl bestie you'll reach for on repeat. Natural volume with none of the weight, on a glueless cap that installs before your coffee is ready. Fluffy, glossy, alive.",
    hairDetails: "100% virgin human hair · Glueless cap with pre-cut HD lace · Defined curl pattern · 150–180% density · Includes satin bonnet.",
  },
];

/* ── Lookbook (mirrors future cms/lookbook endpoint) ─────────────────────── */

export const LOOKBOOK = [
  { id: "l1", category: "Straight", image: "assets/images/lookbook/look-straight.jpg", fallback: "assets/images/editorial/hero.jpg", caption: "Sleek Authority", productId: "p02", tall: false },
  { id: "l2", category: "Body Wave", image: "assets/images/lookbook/look-bodywave.jpg", fallback: "assets/images/editorial/hero.jpg", caption: "Golden Hour Waves", productId: "p01", tall: true },
  { id: "l3", category: "Curly", image: "assets/images/lookbook/look-curly.jpg", fallback: "assets/images/editorial/hero.jpg", caption: "Crown in Full Bloom", productId: "p05", tall: false },
  { id: "l4", category: "Deep Wave", image: "assets/images/lookbook/look-deepwave.jpg", fallback: "assets/images/editorial/hero.jpg", caption: "Rippled Riches", productId: "p03", tall: true },
  { id: "l5", category: "Bridal", image: "assets/images/lookbook/look-bridal.jpg", fallback: "assets/images/editorial/hero.jpg", caption: "The Aisle Crown", productId: "p09", tall: false },
  { id: "l6", category: "Frontal", image: "assets/images/lookbook/look-frontal.jpg", fallback: "assets/images/editorial/hero.jpg", caption: "Deep Side Drama", productId: "p07", tall: true },
  { id: "l7", category: "Closure", image: "assets/images/lookbook/look-closure.jpg", fallback: "assets/images/editorial/hero.jpg", caption: "Effortless Middle", productId: "p02", tall: false },
  { id: "l8", category: "Glueless", image: "assets/images/lookbook/look-glueless.jpg", fallback: "assets/images/editorial/hero.jpg", caption: "Sixty-Second Glam", productId: "p04", tall: false },
];

/* ── Reviews (mirrors GET /api/reviews) ──────────────────────────────────── */

export const REVIEWS = [
  { id: "r1", name: "Adaeze O.", location: "Lagos", rating: 5, date: "2026-07-28", productSlug: "the-sovereign", title: "My best wig yet", text: "The hairline is INSANE. My stylist kept asking where I got it from. Waves still glossy after four washes.", verified: true, photo: "assets/images/lookbook/look-bodywave.jpg" },
  { id: "r2", name: "Blessing A.", location: "Abuja", rating: 5, date: "2026-07-21", productSlug: "the-empress", title: "Truly glueless", text: "I wore it to work 20 minutes after unboxing. No glue, no stress, and it looked like it was growing out of my head.", verified: true },
  { id: "r3", name: "Temi L.", location: "London", rating: 5, date: "2026-07-09", productSlug: "queen-aurelia", title: "Worth every penny", text: "Shipped to London in 4 days. The deep wave pattern is so defined — I get stopped at every event.", verified: true, photo: "assets/images/lookbook/look-deepwave.jpg" },
  { id: "r4", name: "Chiamaka N.", location: "Port Harcourt", rating: 4, date: "2026-06-30", productSlug: "the-monarch", title: "Sleek perfection", text: "Very silky and the closure parts like a dream. Taking one star only because I want it longer!", verified: true },
  { id: "r5", name: "Yewande K.", location: "Lagos", rating: 5, date: "2026-06-22", productSlug: "the-duchess", title: "The bob of the year", text: "This blonde bob has changed my life. Nobody believes it's a wig. NOBODY.", verified: true, photo: "assets/images/lookbook/look-frontal.jpg" },
  { id: "r6", name: "Ngozi E.", location: "Enugu", rating: 5, date: "2026-06-15", productSlug: "crown-jewel", title: "Curls with bounce", text: "My curls are still defined after a full month with minimal product. The care card helped a lot.", verified: true },
  { id: "r7", name: "Sarah M.", location: "Toronto", rating: 5, date: "2026-06-02", productSlug: "the-bridal-crown", title: "Married in my Crown", text: "I cried when I tried it on. Wore it under my veil — every photo is flawless. The consultation call was so personal.", verified: true },
  { id: "r8", name: "Zainab B.", location: "Kano", rating: 4, date: "2026-05-27", productSlug: "the-icon", title: "Everyday luxury", text: "Grab and go, exactly as promised. Burgundy color is rich not costume-y. Will order another texture.", verified: true },
  { id: "r9", name: "Funke D.", location: "Ibadan", rating: 5, date: "2026-05-19", productSlug: "the-sovereign", title: "Second one ordered", text: "Bought my first Sovereign last year, just ordered a second in 26 inches. That's how much I trust this hair.", verified: true },
  { id: "r10", name: "Amaka U.", location: "Lagos", rating: 5, date: "2026-05-08", productSlug: "the-regal", title: "The length!!", text: "26 inches of pure silk. It drapes like water. Yes it's an investment — and worth every kobo.", verified: true, photo: "assets/images/lookbook/look-straight.jpg" },
  { id: "r11", name: "Ifeoma P.", location: "Asaba", rating: 5, date: "2026-04-29", productSlug: "the-infinity", title: "Waves that bounce back", text: "Third wash and the pattern is still popping. The glueless cap is secure even at the gym.", verified: true },
  { id: "r12", name: "Omobolanle T.", location: "Lagos", rating: 4, date: "2026-04-16", productSlug: "the-empress", title: "Great for beginners", text: "First wig ever and I installed it myself. Watched their care guide twice — so helpful.", verified: true },
];

/* ── Admin overrides (demo persistence for product CRUD) ─────────────────── */

function readOverrides() {
  try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE.productOverrides)) || { created: [], patches: {}, deleted: [] }; }
  catch { return { created: [], patches: {}, deleted: [] }; }
}
function writeOverrides(o) {
  try { localStorage.setItem(CONFIG.STORAGE.productOverrides, JSON.stringify(o)); } catch { /* ignore */ }
}

/** Effective catalog = seed catalog + admin patches − deletions + admin creations. */
export function effectiveCatalog() {
  const o = readOverrides();
  return [
    ...CATALOG
      .map((p) => (o.patches[p.id] ? { ...p, ...o.patches[p.id] } : p))
      .filter((p) => !o.deleted.includes(p.id)),
    ...o.created,
  ];
}
export function saveProductPatch(id, patch) {
  const o = readOverrides();
  const created = o.created.find((p) => p.id === id);
  if (created) Object.assign(created, patch);
  else o.patches[id] = { ...(o.patches[id] || {}), ...patch };
  writeOverrides(o);
}
export function saveCreatedProduct(product) {
  const o = readOverrides();
  o.created.push(product);
  writeOverrides(o);
}
export function deleteProductOverride(id) {
  const o = readOverrides();
  if (o.created.some((p) => p.id === id)) o.created = o.created.filter((p) => p.id !== id);
  else o.deleted.push(id);
  writeOverrides(o);
}
export function resetProductOverrides() {
  try { localStorage.removeItem(CONFIG.STORAGE.productOverrides); } catch { /* ignore */ }
}

/* ── Queries (mirrors GET /api/products params server-side) ──────────────── */

export function getProduct(idOrSlug) {
  return effectiveCatalog().find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

export function listProducts(f = {}) {
  let items = effectiveCatalog().filter((p) => p.active !== false);
  const search = (f.search || "").trim().toLowerCase();
  if (search) {
    items = items.filter((p) =>
      [p.name, p.category, p.texture, p.blurb, p.sku].join(" ").toLowerCase().includes(search));
  }
  const inArr = (v, list) => !list?.length || list.includes(v);
  items = items.filter((p) =>
    inArr(p.category, f.categories) &&
    inArr(p.texture, f.textures) &&
    (!f.laceTypes?.length || f.laceTypes.some((l) => LACE_MAP[p.category]?.includes(l))) &&
    (!f.lengths?.length || p.lengths.some((l) => f.lengths.includes(l))) &&
    (!f.densities?.length || p.densities.some((d) => f.densities.includes(d))) &&
    (!f.colors?.length || p.colors.some((c) => f.colors.includes(c))) &&
    (f.availability !== "in" || p.stock > 0) &&
    (typeof f.minPrice !== "number" || p.basePrice >= f.minPrice) &&
    (typeof f.maxPrice !== "number" || p.basePrice <= f.maxPrice));

  switch (f.sort) {
    case "price-asc": items.sort((a, b) => a.basePrice - b.basePrice); break;
    case "price-desc": items.sort((a, b) => b.basePrice - a.basePrice); break;
    case "rating": items.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount); break;
    case "newest": items.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id.localeCompare(a.id)); break;
    default: items.sort((a, b) =>
      Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller) || b.rating - a.rating);
  }

  const perPage = f.perPage || CONFIG.PER_PAGE;
  const page = Math.max(1, f.page || 1);
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  return { items: items.slice((page - 1) * perPage, page * perPage), total: items.length, page, pages };
}

export const featured = () => effectiveCatalog().filter((p) => p.featured);
export const bestSellers = () => effectiveCatalog().filter((p) => p.bestseller);
export const newArrivals = () => effectiveCatalog().filter((p) => p.isNew);

export function related(product, n = 4) {
  return effectiveCatalog()
    .filter((p) => p.id !== product.id)
    .map((p) => ({ p, score: (p.texture === product.texture ? 2 : 0) + (p.category === product.category ? 1 : 0) + Number(p.bestseller) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n).map((x) => x.p);
}

export function suggestions(excludeId, n = 2) {
  return effectiveCatalog().filter((p) => p.id !== excludeId && p.bestseller).slice(0, n);
}

export function priceFor(p, opts = {}) {
  let price = p.basePrice;
  if (opts.length && opts.length !== p.baseLength) price += Math.abs(opts.length - p.baseLength) * CONFIG.LENGTH_SURCHARGE;
  if (opts.density) price += CONFIG.DENSITY_SURCHARGE[opts.density] || 0;
  if (opts.lace) price += (CONFIG.LACE_OPTIONS.find((l) => l.label === opts.lace)?.add || 0);
  if (opts.color) price += (CONFIG.COLOR_OPTIONS.find((c) => c.label === opts.color)?.add || 0);
  return price;
}

/* ── Recently viewed ─────────────────────────────────────────────────────── */

export function recordView(slug) {
  const key = CONFIG.STORAGE.recentlyViewed;
  try {
    const list = JSON.parse(localStorage.getItem(key)) || [];
    const next = [slug, ...list.filter((s) => s !== slug)].slice(0, 8);
    localStorage.setItem(key, JSON.stringify(next));
  } catch { /* storage unavailable */ }
}
export function recentlyViewed(excludeSlug, n = 4) {
  try {
    const slugs = (JSON.parse(localStorage.getItem(CONFIG.STORAGE.recentlyViewed)) || [])
      .filter((s) => s !== excludeSlug);
    return slugs.map(getProduct).filter(Boolean).slice(0, n);
  } catch { return []; }
}

/* ── Product card ────────────────────────────────────────────────────────── */

export function productCard(p, { reveal = false } = {}) {
  const card = el("article", { class: `product-card${reveal ? " reveal" : ""}` });

  const media = el("div", { class: "product-card__media" });
  const link = el("a", { href: `${urlFor("product")}?id=${p.slug}`, "aria-label": p.name, tabindex: "-1" });
  link.appendChild(img(p.image, `${p.name} — ${p.texture} ${p.category} wig`, { fallback: p.fallback, width: "600", height: "800" }));
  media.appendChild(link);

  const flags = el("div", { class: "product-flags" });
  if (p.stock === 0) flags.appendChild(el("span", { class: "flag flag--soldout" }, "Sold Out"));
  else {
    if (p.isNew) flags.appendChild(el("span", { class: "flag flag--new" }, "New"));
    if (p.bestseller) flags.appendChild(el("span", { class: "flag flag--best" }, "Bestseller"));
    if (p.limited && !p.isNew) flags.appendChild(el("span", { class: "flag flag--limited" }, "Limited"));
  }
  const teamPct = teamDiscountActive();
  const salePct = productDiscountPct(p);
  if (salePct > 0 && p.stock > 0) flags.appendChild(el("span", { class: "flag flag--sale" }, `−${salePct}%`));
  if (teamPct > 0 && p.stock > 0) flags.appendChild(el("span", { class: "flag flag--team" }, `−${teamPct}% Team`));
  media.appendChild(flags);

  const wish = el("button", {
    class: "wish-btn", type: "button", "data-wish": p.id,
    "aria-pressed": isWishlisted(p.id) ? "true" : "false",
    "aria-label": `Add ${p.name} to wishlist`,
  });
  wish.innerHTML = icon("heart");
  media.appendChild(wish);

  const quick = el("div", { class: "product-card__quick" });
  const qvBtn = el("button", { class: "btn btn--gold btn--sm", type: "button", "data-quickview": p.id }, "Quick View");
  const addBtn = el("button", {
    class: "btn btn--primary btn--sm", type: "button",
    "data-add": p.id, ...(p.stock === 0 ? { disabled: "" } : {}),
  }, p.stock === 0 ? "Sold Out" : "Add to Bag");
  quick.append(qvBtn, addBtn);
  media.appendChild(quick);

  const body = el("div", { class: "product-card__body" });
  body.appendChild(el("p", { class: "product-card__cat" }, `${p.category} · ${p.texture}`));
  body.appendChild(el("h3", { class: "product-card__name" }, el("a", { href: `${urlFor("product")}?id=${p.slug}` }, p.name)));
  const ratingRow = el("div", { class: "product-card__rating" });
  ratingRow.append(stars(p.rating), el("span", {}, `${p.rating} (${p.reviewCount})`));
  body.appendChild(ratingRow);
  const foot = el("div", { class: "product-card__foot" });
  if (salePct > 0 || teamPct > 0) {
    const priceWrap = el("span", {});
    priceWrap.append(
      el("span", { class: "price" }, formatPrice(displayBasePrice(p))),
      el("span", { class: "price--compare" }, formatPrice(p.basePrice))
    );
    foot.appendChild(priceWrap);
  } else {
    const price = el("span", { class: "price" }, formatPrice(p.basePrice));
    price.appendChild(el("span", { class: "product-card__length" }, `  · from ${p.baseLength}"`));
    foot.appendChild(price);
  }
  body.appendChild(foot);

  card.append(media, body);
  return card;
}

export function fillProductGrid(grid, items, { reveal = true, clear = true } = {}) {
  if (clear) grid.replaceChildren();
  const frag = document.createDocumentFragment();
  items.forEach((p, i) => frag.appendChild(productCard(p, { reveal: reveal && i < 8 })));
  grid.appendChild(frag);
  if (reveal) initReveal();
}

/* ── Product detail page controller ──────────────────────────────────────── */

export function initProductPage() {
  const params = new URLSearchParams(location.search);
  const product = getProduct(params.get("id"));
  const root = qs("#pdp-root");
  if (!root) return;

  if (!product) {
    root.replaceChildren(emptyState({
      iconName: "crown", title: "We couldn't find that crown.",
      text: "The product you're looking for may have sold out or been retired to the vault.",
      cta: { route: "shop", label: "Discover the Collection" },
    }));
    return;
  }

  document.title = `${product.name} — ${product.texture} ${product.category} | ${CONFIG.BRAND.name}`;

  /* Breadcrumbs */
  const crumbs = qs("#pdp-breadcrumbs");
  if (crumbs) {
    const ol = el("ol", {});
    ol.append(
      el("li", {}, el("a", { href: urlFor("home") }, "Home")),
      el("li", {}, el("a", { href: urlFor("shop") }, "Shop")),
      el("li", { "aria-current": "page" }, product.name)
    );
    crumbs.replaceChildren(ol);
  }

  /* State */
  const state = {
    length: product.baseLength,
    density: product.densities[0],
    lace: VOCAB.laceTypes[0],
    color: product.colors[0],
    cap: CONFIG.CAP_SIZES[1],
    qty: 1,
  };

  /* Gallery */
  const galleryImgs = [product.image, ...product.gallery];
  const mainImg = img(galleryImgs[0], `${product.name} worn by a model`, { fallback: product.fallback, loading: "eager" });
  const mainWrap = el("div", { class: "pdp__main" }, mainImg);
  const thumbs = el("div", { class: "pdp__thumbs", role: "tablist", "aria-label": "Product images" });
  galleryImgs.forEach((src, i) => {
    const t = el("button", { class: `pdp__thumb${i === 0 ? " is-active" : ""}`, type: "button", role: "tab", "aria-selected": i === 0 ? "true" : "false", "aria-label": `View image ${i + 1}` });
    t.appendChild(img(src, "", { fallback: product.fallback, width: "200", height: "200" }));
    t.addEventListener("click", () => {
      mainImg.src = assetSrc(src);
      qsa(".pdp__thumb", thumbs).forEach((x) => x.classList.remove("is-active"));
      t.classList.add("is-active");
    });
    thumbs.appendChild(t);
  });
  const galleryEl = qs("#pdp-gallery");
  galleryEl?.replaceChildren(mainWrap, thumbs);

  /* Info */
  const info = qs("#pdp-info");
  const frag = document.createDocumentFragment();

  frag.appendChild(el("p", { class: "product-card__cat" }, `${product.category} · ${product.texture} · SKU ${product.sku}`));
  frag.appendChild(el("h1", {}, product.name));
  const meta = el("div", { class: "pdp__meta" });
  meta.append(stars(product.rating), el("span", {}, `${product.rating} · ${product.reviewCount} verified reviews`));
  frag.appendChild(meta);

  const teamPct = teamDiscountActive();
  const priceRow = el("div", { class: "pdp__price-row" });
  const salePct = productDiscountPct(product);
  const priceEl = el("span", { class: "price", id: "pdp-price" }, formatPrice(displayBasePrice(product)));
  const compareEl = (teamPct > 0 || salePct > 0)
    ? el("span", { class: "price--compare", id: "pdp-compare" }, formatPrice(product.basePrice))
    : null;
  const metaBits = [
    salePct > 0 ? `Sale −${salePct}%` : null,
    teamPct > 0 ? `Team −${teamPct}%` : null,
    "free Lagos delivery over ₦300,000",
  ].filter(Boolean);
  const metaEl = el("span", { class: "text-xs", style: "color:var(--text-low)" }, metaBits.join(" · "));
  priceRow.append(...[priceEl, compareEl, metaEl].filter(Boolean));
  frag.appendChild(priceRow);

  frag.appendChild(el("p", { class: "pdp__desc" }, product.description));

  const priceOutput = () => formatPrice(unitPriceFor(product, state));
  const refresh = () => {
    priceEl.textContent = priceOutput();
    if (compareEl) compareEl.textContent = formatPrice(priceFor(product, state));
  };

  const pillGroup = (label, values, current, format = (v) => v) => {
    const group = el("div", { class: "opt-group" });
    const head = el("div", { class: "opt-group__head" }, el("span", {}, label), el("span", {}, `${format(current)}`));
    const pills = el("div", { class: "opt-pills", role: "group", "aria-label": label });
    values.forEach((v) => {
      let extra = "";
      if (label === "Length" && v !== product.baseLength) {
        extra = `${v > product.baseLength ? "+" : "−"}${formatPrice(Math.abs(v - product.baseLength) * CONFIG.LENGTH_SURCHARGE)}`;
      } else if (label === "Density") {
        extra = (CONFIG.DENSITY_SURCHARGE[v] || 0) > 0 ? `+${formatPrice(CONFIG.DENSITY_SURCHARGE[v])}` : "included";
      }
      const pill = el("button", { class: `opt-pill${v === current ? " is-active" : ""}`, type: "button" }, `${format(v)}`, extra ? el("small", {}, extra) : null);
      pill.addEventListener("click", () => {
        state[label.toLowerCase()] = v;
        qsa(".opt-pill", pills).forEach((x) => x.classList.remove("is-active"));
        pill.classList.add("is-active");
        head.lastElementChild.textContent = format(v);
        refresh();
      });
      pills.appendChild(pill);
    });
    group.append(head, pills);
    return group;
  };

  frag.append(
    pillGroup("Length", product.lengths, state.length, (v) => `${v}"`),
    pillGroup("Density", product.densities, state.density, (v) => `${v}%`),
    pillGroup("Lace", VOCAB.laceTypes.slice(0, 2), state.lace),
    pillGroup("Color", product.colors, state.color),
    pillGroup("Cap", CONFIG.CAP_SIZES, state.cap)
  );

  /* Buy actions */
  const qty = el("div", { class: "qty", "aria-label": "Quantity" });
  const minus = el("button", { type: "button", "aria-label": "Decrease quantity" });
  minus.innerHTML = icon("minus");
  const output = el("output", { "aria-live": "polite" }, "1");
  const plus = el("button", { type: "button", "aria-label": "Increase quantity" });
  plus.innerHTML = icon("plus");
  minus.addEventListener("click", () => { state.qty = Math.max(1, state.qty - 1); output.textContent = state.qty; });
  plus.addEventListener("click", () => { state.qty = Math.min(product.stock || 1, state.qty + 1); output.textContent = state.qty; });
  qty.append(minus, output, plus);

  const addToBag = el("button", { class: "btn btn--primary btn--lg", type: "button", ...(product.stock === 0 ? { disabled: "" } : {}) },
    product.stock === 0 ? "Sold Out" : "Add to Bag");
  const buyNow = el("button", { class: "btn btn--gold btn--lg", type: "button", ...(product.stock === 0 ? { disabled: "" } : {}) }, "Buy Now");
  const wishBig = el("button", {
    class: "icon-btn wish-btn--pdp", type: "button", "data-wish": product.id,
    "aria-pressed": isWishlisted(product.id) ? "true" : "false",
    "aria-label": `Add ${product.name} to wishlist`,
    style: "width:56px;height:56px;border:1px solid var(--line-gold-strong)",
  });
  wishBig.innerHTML = icon("heart");

  const buildItem = () => ({
    key: `${product.id}:${state.length}-${state.density}-${state.lace}-${state.color}`,
    productId: product.id, slug: product.slug, name: product.name,
    image: product.image, fallback: product.fallback,
    unitPrice: unitPriceFor(product, state), qty: state.qty,
    options: { Length: `${state.length}"`, Density: `${state.density}%`, Lace: state.lace, Colour: state.color, Cap: state.cap },
  });

  addToBag.addEventListener("click", () => addToCart(buildItem()));
  buyNow.addEventListener("click", () => { addToCart(buildItem(), { openDrawer: false, silent: true }); location.href = urlFor("checkout"); });

  const buyRow = el("div", { class: "pdp__buy" });
  buyRow.append(addToBag, buyNow, wishBig);
  frag.appendChild(buyRow);

  /* Stock + USPs */
  const stockNote = el("p", { class: `stock-note ${product.stock === 0 ? "stock-note--out" : product.stock <= 4 ? "stock-note--low" : "stock-note--in"}` });
  stockNote.innerHTML = icon(product.stock === 0 ? "alert" : "check");
  stockNote.appendChild(el("span", {},
    product.stock === 0 ? "Sold out — join the waitlist via custom order" :
    product.stock <= 4 ? `Only ${product.stock} left in this batch` : "In stock & ready to ship from Lagos"));
  frag.appendChild(stockNote);

  const usp = el("div", { class: "pdp__usp" });
  usp.innerHTML = [["shield", "100% virgin hair"], ["truck", "24h dispatch"], ["refresh", "Free post-arrival check-in"], ["scissors", "Customise pre-order"]]
    .map(([ic, label]) => `<span>${icon(ic)}${label}</span>`).join("");
  frag.appendChild(usp);

  info?.replaceChildren(frag);
  refresh();

  /* Accordions */
  const accHost = qs("#pdp-accordion");
  if (accHost) {
    const items = [
      ["Description", `<p>${product.description}</p><p style="margin-top:.7rem">${product.blurb}</p>`],
      ["Hair Details", `<p>${product.hairDetails}</p>`],
      ["Shipping & Delivery", "<p>Orders are quality-checked and dispatched from Lagos within 24 hours on business days. Lagos deliveries arrive same/next business day; nationwide 2–5 days; international 5–10 days via DHL. You'll receive tracking by email and WhatsApp.</p><ul><li>Free standard shipping on orders over ₦300,000</li><li>Insured & trackable nationwide</li><li>Custom orders ship 7–14 days after approval</li></ul>"],
      ["Returns & Exchanges", "<p>Unworn units can be returned within 3 days of delivery in original packaging with lace intact. For hygiene reasons, wigs worn or with cut lace cannot be returned. Custom orders are final sale. Start a return from your account or via WhatsApp.</p>"],
      ["Wig Care", "<p>Wash every 7–10 wears with sulphate-free shampoo, condition generously, air-dry on a mannequin and sleep in a satin bonnet. See our full <a href='../pages/wig-care.html'>Wig Care Guide</a> — plus revamp and maintenance services handled in-house by our stylists.</p>"],
    ];
    const acc = el("div", { class: "acc" });
    items.forEach(([title, html], i) => {
      const item = el("div", { class: `acc-item${i === 0 ? " is-open" : ""}` });
      const btn = el("button", { class: "acc-trigger", type: "button", "aria-expanded": i === 0 ? "true" : "false" });
      btn.append(el("span", {}, title));
      btn.innerHTML += icon("chevron-down");
      const panel = el("div", { class: "acc-panel" }, el("div", {}, el("div", { class: "acc-panel__inner" })));
      panel.querySelector(".acc-panel__inner").innerHTML = html; // static, app-authored copy
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        item.classList.toggle("is-open", !open);
      });
      item.append(btn, panel);
      acc.appendChild(item);
    });
    accHost.replaceChildren(el("h2", { class: "visually-hidden" }, "Product information"), acc);
  }

  /* Reviews block */
  const revHost = qs("#pdp-reviews");
  if (revHost) {
    const productReviews = REVIEWS.filter((r) => r.productSlug === product.slug);
    const wrap = el("div", {});
    const summary = el("div", { class: "cluster", style: "gap:2rem;align-items:flex-start;flex-wrap:wrap" });
    const left = el("div", {});
    left.append(
      el("div", { class: "cluster", style: "gap:.8rem" }, stars(product.rating, product.reviewCount, { large: true }), el("span", { class: "text-gold" }, `${product.rating} / 5`)),
      el("p", { class: "text-sm", style: "color:var(--text-low);margin-top:.4rem" }, `From ${product.reviewCount} verified purchases`)
    );
    const dist = el("div", { class: "rating-bars", "aria-label": "Rating distribution" });
    const base = { 5: 78, 4: 14, 3: 5, 2: 2, 1: 1 };
    [5, 4, 3, 2, 1].forEach((s) => {
      const row = el("div", { class: "rating-bar" }, el("span", {}, `${s} ★`));
      row.append(el("div", { class: "rating-bar__track" }, el("div", { class: "rating-bar__fill", style: `width:${base[s]}%` })), el("span", {}, `${base[s]}%`));
      dist.appendChild(row);
    });
    summary.append(left, dist);

    const writeBtn = el("button", { class: "btn btn--gold btn--sm", type: "button", id: "pdp-write-review" }, "Write a Review");
    writeBtn.addEventListener("click", () => openReviewForm(product));

    const list = el("div", { class: "stack", style: "margin-top:1.5rem" });
    productReviews.slice(0, 3).forEach((r) => list.appendChild(reviewCard(r)));
    if (!productReviews.length) list.appendChild(el("p", { class: "text-sm" }, "Be the first to review this crown."));

    const more = el("a", { class: "link-more", href: urlFor("reviews") }, "Read all reviews");
    more.innerHTML = `Read all reviews ${icon("arrow-right")}`;
    wrap.append(summary, el("div", { class: "cluster", style: "justify-content:flex-end;margin-top:1.2rem" }, writeBtn), list, el("div", { class: "mt-lg" }, more));
    revHost.replaceChildren(wrap);
  }

  /* Related + recently viewed */
  const relGrid = qs("#pdp-related-grid");
  if (relGrid) fillProductGrid(relGrid, related(product, 4), { reveal: false });
  const recGrid = qs("#pdp-recent-grid");
  const recent = recentlyViewed(product.slug, 4);
  if (recGrid) {
    if (recent.length) fillProductGrid(recGrid, recent, { reveal: false });
    else qs("#pdp-recent")?.remove();
  }

  recordView(product.slug);
  injectProductJsonLd(product);

  /* Wishlist button state */
  syncWishButtons();
}

export function reviewCard(r) {
  const card = el("article", { class: "review-card" });
  const head = el("div", { class: "review-card__head" });
  const avatar = el("span", { class: "avatar", "aria-hidden": "true" }, r.name.trim().charAt(0).toUpperCase());
  head.append(avatar, el("div", {}, el("span", { class: "review-card__name" }, r.name), el("div", { class: "review-card__meta" }, `${r.location} · ${new Date(r.date).toLocaleDateString("en-NG", { month: "long", year: "numeric" })}`)));
  card.append(head, stars(r.rating));
  card.appendChild(el("p", { class: "review-card__text" }, r.text));
  const foot = el("div", { class: "review-card__foot" });
  const prod = getProduct(r.productSlug);
  if (prod) foot.appendChild(el("span", {}, `on `, el("a", { href: `${urlFor("product")}?id=${prod.slug}`, class: "text-gold" }, prod.name)));
  if (r.verified) {
    const v = el("span", { class: "review-card__verified" });
    v.innerHTML = icon("check");
    v.appendChild(document.createTextNode("Verified purchase"));
    foot.appendChild(v);
  }
  card.appendChild(foot);
  if (r.photo) {
    const ph = el("div", { class: "review-card__photo" });
    ph.appendChild(img(r.photo, `Photo from ${r.name}`, { fallback: "assets/images/editorial/custom-wig.jpg", width: "184", height: "184" }));
    card.appendChild(ph);
  }
  return card;
}

function openReviewForm(product) {
  import("./modal.js").then(({ openModal }) => {
    let rating = 5;
    const form = el("form", { id: "review-form", novalidate: "" });
    form.appendChild(el("div", { class: "field" }, el("label", { class: "field__label", for: "rv-name" }, "Your name", el("span", { class: "req" }, "*"))));
    form.querySelector(".field").appendChild(el("input", { class: "form-input", id: "rv-name", name: "name", required: "", autocomplete: "name", placeholder: "Queen of…", maxlength: "60" }));

    const ratingField = el("div", { class: "field" });
    ratingField.appendChild(el("span", { class: "field__label" }, "Your rating"));
    const starRow = el("div", { class: "cluster", role: "radiogroup", "aria-label": "Rating" });
    for (let i = 1; i <= 5; i++) {
      const b = el("button", { class: "icon-btn", type: "button", role: "radio", "aria-checked": i === 5 ? "true" : "false", "aria-label": `${i} star${i > 1 ? "s" : ""}`, "data-star": i });
      b.innerHTML = icon("star");
      b.style.color = i <= 5 ? "var(--color-gold-500)" : "";
      b.addEventListener("click", () => {
        rating = i;
        qsa("[data-star]", starRow).forEach((x, xi) => {
          x.setAttribute("aria-checked", xi + 1 === i ? "true" : "false");
          x.style.color = xi + 1 <= i ? "var(--color-gold-500)" : "var(--text-low)";
        });
      });
      starRow.appendChild(b);
    }
    ratingField.appendChild(starRow);
    form.appendChild(ratingField);

    form.appendChild(el("div", { class: "field" }, el("label", { class: "field__label", for: "rv-text" }, "Your review", el("span", { class: "req" }, "*"))));
    form.querySelector("div.field:last-of-type").appendChild(el("textarea", { class: "form-textarea", id: "rv-text", name: "text", required: "", minlength: "20", maxlength: "800", placeholder: "Tell other queens about your experience…" }));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = qs("#rv-name", form).value.trim();
      const text = qs("#rv-text", form).value.trim();
      if (name.length < 2 || text.length < 20) { notify.error("Please add your name and at least 20 characters."); return; }
      try {
        const pending = JSON.parse(localStorage.getItem(CONFIG.STORAGE.reviews)) || [];
        pending.unshift({ id: `local-${Date.now()}`, name, rating, text, productSlug: product.slug, date: new Date().toISOString(), status: "pending", location: CONFIG.BRAND.city.split(",")[0] });
        localStorage.setItem(CONFIG.STORAGE.reviews, JSON.stringify(pending));
      } catch { /* storage unavailable */ }
      modalInstance.close();
      notify.success("Thank you! Your review will appear once our team verifies your purchase.");
    });

    const submit = el("button", { class: "btn btn--primary", type: "submit", form: "review-form" }, "Submit Review");
    const modalInstance = openModal({ title: `Review — ${product.name}`, content: form, size: "" , footer: submit });
  });
}

function injectProductJsonLd(p) {
  const data = {
    "@context": "https://schema.org", "@type": "Product",
    name: p.name, sku: p.sku, description: p.blurb,
    brand: { "@type": "Brand", name: CONFIG.BRAND.name },
    image: [`${CONFIG.BRAND.domain}/${p.image}`],
    offers: {
      "@type": "Offer", priceCurrency: CONFIG.CURRENCY.code, price: p.basePrice,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${CONFIG.BRAND.domain}/product?id=${p.slug}`,
    },
    aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount },
  };
  const script = el("script", { type: "application/ld+json", id: "pdp-jsonld" });
  script.textContent = JSON.stringify(data);
  qs("#pdp-jsonld")?.remove();
  document.head.appendChild(script);
}

/* ── Lookbook page controller ────────────────────────────────────────────── */

export function initLookbookPage() {
  const grid = qs("#lookbook-grid");
  const chips = qs("#lookbook-filters");
  if (!grid || !chips) return;
  let filter = "All";

  const render = () => {
    grid.replaceChildren();
    const items = LOOKBOOK.filter((x) => filter === "All" || x.category === filter);
    const frag = document.createDocumentFragment();
    items.forEach((x, i) => {
      const product = getProduct(x.productId);
      const productSlug = product?.slug || "";
      const tile = el("a", { class: `masonry__item reveal`, href: productSlug ? `${urlFor("product")}?id=${productSlug}` : "#", style: `${i % 2 ? "margin-top:1.6rem" : ""}` });
      tile.appendChild(img(x.image, `${x.category} wig look — ${x.caption}`, { fallback: x.fallback || "assets/images/editorial/hero.jpg", width: "500", height: x.tall ? "760" : "620" }));
      const overlay = el("div", { class: "masonry__overlay" });
      overlay.append(
        el("span", { class: "masonry__tag" }, x.category.toUpperCase()),
        el("span", { class: "masonry__caption" }, x.caption),
        el("span", { class: "masonry__shop" }, "Shop this look →")
      );
      tile.appendChild(overlay);
      frag.appendChild(tile);
    });
    grid.appendChild(frag);
    initReveal();
  };

  ["All", ...new Set(LOOKBOOK.map((x) => x.category))].forEach((cat) => {
    const chip = el("button", { class: `chip${cat === "All" ? " is-active" : ""}`, type: "button" }, cat);
    chip.addEventListener("click", () => {
      filter = cat;
      qsa(".chip", chips).forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      render();
    });
    chips.appendChild(chip);
  });
  render();
}

/* ── Reviews page controller ─────────────────────────────────────────────── */

export function initReviewsPage() {
  const grid = qs("#reviews-grid");
  if (!grid) return;
  grid.replaceChildren();
  const frag = document.createDocumentFragment();
  REVIEWS.forEach((r) => frag.appendChild(reviewCard(r)));
  grid.appendChild(frag);
  initReveal();
}

/* Wishlist button sync for any [data-wish] on the page */
export function syncWishButtons() {
  qsa("[data-wish]").forEach((btn) => {
    const id = btn.dataset.wish;
    btn.setAttribute("aria-pressed", isWishlisted(id) ? "true" : "false");
    if (isWishlisted(id)) btn.classList.add("pop");
  });
}

/* ==========================================================================
 * Crowned by Zohbug — Central configuration
 * ---------------------------------------------------------------------------
 * Single source of truth for environment, brand, commerce rules and storage.
 * When the REST API goes live, set USE_MOCK_API to false — every data call in
 * the app flows through js/api.js and will switch to the real backend with no
 * UI changes required.
 * ========================================================================== */
"use strict";

export const CONFIG = Object.freeze({
  /* Environment ---------------------------------------------------------- */
  API_BASE_URL: "/api",
  USE_MOCK_API: true, // false => all calls hit CONFIG.API_BASE_URL
  DEMO_LATENCY_MS: 380,

  /* Brand ---------------------------------------------------------------- */
  BRAND: Object.freeze({
    name: "Crowned by Zohbug",
    tagline: "Every Queen Deserves a Crown",
    domain: "https://www.crownedbyzohbug.com",
    email: "hello@crownedbyzohbug.com",
    supportEmail: "care@crownedbyzohbug.com",
    phone: "+234 810 555 0142",
    /* ⬇⬇ CHANGE THIS ONE LINE to your real WhatsApp number to make every
       WhatsApp button live (floating button, chat hand-off, contact page,
       footer). Use digits only with country code — no "+", spaces or dashes.
       Example for +234 801 234 5678 →  "https://wa.me/2348012345678" */
    whatsapp: "https://wa.me/2348105550142",
    instagram: "https://www.instagram.com/crownedbyzobug",
    tiktok: "https://www.tiktok.com/@crownedbyzobug",
    facebook: "https://www.facebook.com/crownedbyzohbug",
    city: "Lagos, Nigeria",
    hours: "Mon – Sat · 9:00am – 7:00pm WAT",
  }),

  /* Commerce ------------------------------------------------------------- */
  CURRENCY: Object.freeze({ locale: "en-NG", code: "NGN", symbol: "₦" }),
  FREE_SHIPPING_THRESHOLD: 300000,
  PER_PAGE: 9,

  SHIPPING_METHODS: Object.freeze([
    { id: "lagos-express", label: "Lagos Express", eta: "Same / next business day", price: 7500, note: "Within Lagos mainland & island" },
    { id: "nationwide-standard", label: "Nationwide Standard", eta: "3 – 5 business days", price: 4500, note: "Delivered to your doorstep" },
    { id: "nationwide-priority", label: "Nationwide Priority", eta: "2 – 3 business days", price: 6000, note: "Insured & trackable" },
    { id: "international", label: "International (DHL)", eta: "5 – 10 business days", price: 45000, note: "Customs duties apply" },
  ]),

  PAYMENT_PROVIDERS: Object.freeze([
    { id: "paystack", label: "Paystack", desc: "Cards, bank transfer & USSD — Nigeria", badge: "Most popular" },
    { id: "flutterwave", label: "Flutterwave", desc: "Cards, mobile money & transfers" },
    { id: "stripe", label: "Stripe", desc: "International cards" },
    { id: "paypal", label: "PayPal", desc: "Pay with your PayPal balance" },
  ]),

  PROMO_CODES: Object.freeze({
    CROWN10: { type: "percent", value: 10, label: "10% off — welcome to the Crown Club" },
    QUEEN15: { type: "percent", value: 15, label: "15% off — royal treat" },
  }),

  /* Attribute vocabulary & option surcharges (mirrors future API contract) - */
  LENGTH_SURCHARGE: 12000, // per inch above the product's base length
  DENSITY_SURCHARGE: { 150: 0, 180: 15000, 200: 30000, 250: 55000 },
  LACE_OPTIONS: [
    { id: "hd-transparent", label: "HD Transparent Lace", add: 0 },
    { id: "hd-brown", label: "HD Brown Lace", add: 5000 },
  ],
  COLOR_OPTIONS: [
    { id: "natural-black", label: "Natural Black (1B)", add: 0 },
    { id: "dark-brown", label: "Dark Brown (4)", add: 8000 },
    { id: "honey-blonde", label: "Honey Blonde", add: 45000 },
    { id: "burgundy", label: "Burgundy", add: 25000 },
  ],
  CAP_SIZES: ["Small (20–21.5\")", "Medium (22–22.5\")", "Large (23–24\")"],

  /* Storage keys (non-sensitive data only — never tokens or passwords) ----- */
  STORAGE: Object.freeze({
    cart: "cbz_cart_v1",
    cartPromo: "cbz_cart_promo_v1",
    wishlist: "cbz_wishlist_v1",
    settings: "cbz_settings_v1",
    recentSearches: "cbz_recent_searches_v1",
    recentlyViewed: "cbz_recently_viewed_v1",
    orders: "cbz_demo_orders_v1",
    customOrders: "cbz_demo_custom_orders_v1",
    reviews: "cbz_demo_reviews_v1",
    productOverrides: "cbz_demo_product_overrides_v1",
    announcementClosed: "cbz_announcement_closed_v1",
    demoUser: "cbz_demo_user_v1", // DEMO ONLY — see js/auth.js
  }),
});

/* Route map used to build depth-aware links from any page (root/pages/admin) */
export const ROUTES = Object.freeze({
  home: "index.html",
  shop: "pages/shop.html",
  product: "pages/product.html",
  about: "pages/about.html",
  customOrders: "pages/custom-orders.html",
  wigCare: "pages/wig-care.html",
  lookbook: "pages/lookbook.html",
  reviews: "pages/reviews.html",
  faqs: "pages/faqs.html",
  contact: "pages/contact.html",
  cart: "pages/cart.html",
  checkout: "pages/checkout.html",
  login: "pages/login.html",
  register: "pages/register.html",
  forgotPassword: "pages/forgot-password.html",
  resetPassword: "pages/reset-password.html",
  account: "pages/account.html",
  orders: "pages/orders.html",
  wishlist: "pages/wishlist.html",
  profile: "pages/profile.html",
  addresses: "pages/addresses.html",
  adminDashboard: "admin/index.html",
  adminProducts: "admin/products.html",
  adminOrders: "admin/orders.html",
  adminCustomers: "admin/customers.html",
  adminReviews: "admin/reviews.html",
  adminCustomOrders: "admin/custom-orders.html",
  adminSettings: "admin/settings.html",
});

/* Build script — generates the static storefront + admin HTML pages for the
 * Crowned by Zohbug demo. Run with: node tools/build-pages.mjs
 * (Not shipped to production; kept in tools/ for regeneration.) */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const CSS = [
  "variables", "reset", "typography", "base", "layout", "components", "wordpress",
  "forms", "navigation", "products", "checkout", "account", "admin", "responsive",
];

const cssTags = (prefix) =>
  CSS.map((c) => `  <link rel="stylesheet" href="${prefix}assets/css/${c}.css">`).join("\n");

/** Storefront page shell. `prefix` is "../" for pages/ and admin/, "" for root. */
function page({ title, description, page, prefix, body = "", admin = false }) {
  const t = (s) => prefix + s;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="icon" type="image/png" sizes="32x32" href="${t("assets/logo/favicon-32.png")}">
  <link rel="apple-touch-icon" sizes="180x180" href="${t("assets/logo/favicon-180.png")}">
${cssTags(prefix)}
</head>
<body data-page="${page}"${admin ? " data-admin" : ""}>
  <a class="skip-link" href="#main">Skip to content</a>
${admin ? body : `  <div id="chrome-announcement"></div>
  <div id="chrome-header"></div>

  <main id="main">
${body}
  </main>

  <div id="chrome-footer"></div>`}

  <script type="module" src="${t("assets/js/app.js")}"></script>
</body>
</html>
`;
}

/* Reusable inner blocks ----------------------------------------------------- */

const band = (eyebrow, h1, lede) => `    <section class="page-band">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="${"../".repeat(1)}index.html">Home</a></li><li aria-current="page">${h1}</li></ol></nav>
        <p class="eyebrow">${eyebrow}</p>
        <h1>${h1}</h1>
        ${lede ? `<p>${lede}</p>` : ""}
      </div>
    </section>`;

const ARROW = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>`;

/* ── Shop ─────────────────────────────────────────────────────────────────── */

const shop = page({
  title: "Shop All Crowns — HD Lace Frontals, Closures & Glueless Wigs | Crowned by Zohbug",
  description: "Browse the full Crowned by Zohbug collection — premium virgin human hair wigs in straight, body wave, deep wave and curly textures. Filter by length, density, lace and colour.",
  page: "shop", prefix: "../",
  body: `    <section class="page-band">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li aria-current="page">Shop</li></ol></nav>
        <p class="eyebrow">The Royal Collection</p>
        <h1>Shop All Crowns</h1>
        <p>Hand-finished virgin human hair wigs, ready to dispatch from Lagos. Use the filters to find your perfect texture, length and lace.</p>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="shop-layout">
          <aside class="shop-sidebar" id="shop-sidebar" aria-label="Product filters"></aside>
          <div>
            <div class="active-filters" id="shop-active"></div>
            <div class="toolbar" id="shop-toolbar"></div>
            <div class="product-grid" id="shop-grid" aria-live="polite"></div>
            <nav class="pagination" id="shop-pagination" aria-label="Pagination"></nav>
          </div>
        </div>
      </div>
    </section>`,
});

/* ── Product detail ───────────────────────────────────────────────────────── */

const product = page({
  title: "Crown Details | Crowned by Zohbug",
  description: "Premium human hair wig — choose length, density, lace, colour and cap size. Hand-finished HD lace with a pre-plucked hairline.",
  page: "product", prefix: "../",
  body: `    <section class="section section--tight">
      <div class="container">
        <nav class="breadcrumbs" id="pdp-breadcrumbs" aria-label="Breadcrumb"></nav>
        <div id="pdp-root">
          <div class="pdp">
            <div class="pdp__gallery" id="pdp-gallery"></div>
            <div class="pdp__info" id="pdp-info"></div>
          </div>
          <div class="pdp__lower">
            <div id="pdp-accordion"></div>
            <div id="pdp-reviews"></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow centered">You May Also Love</p>
          <h2>Related Crowns</h2>
        </div>
        <div class="product-grid" id="pdp-related-grid"></div>
      </div>
    </section>

    <section class="section section--tight" id="pdp-recent">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow centered">Recently Viewed</p>
          <h2>Pick Up Where You Left Off</h2>
        </div>
        <div class="product-grid" id="pdp-recent-grid"></div>
      </div>
    </section>`,
});

/* ── Cart ─────────────────────────────────────────────────────────────────── */

const cart = page({
  title: "Your Shopping Bag | Crowned by Zohbug",
  description: "Review the crowns in your bag, apply a promo code and check out securely.",
  page: "cart", prefix: "../",
  body: `    <section class="section">
      <div class="container">
        <div class="account-title">
          <h1>Your Bag</h1>
          <p>Secure checkout · Paystack, Flutterwave, Stripe &amp; PayPal</p>
        </div>
        <div id="cart-root"></div>
      </div>
    </section>`,
});

/* ── Checkout ─────────────────────────────────────────────────────────────── */

const checkout = page({
  title: "Checkout | Crowned by Zohbug",
  description: "Complete your order in under two minutes. Secure payments via Paystack, Flutterwave, Stripe or PayPal.",
  page: "checkout", prefix: "../",
  body: `    <section class="section section--tight">
      <div class="container">
        <div id="checkout-root"></div>
      </div>
    </section>`,
});

/* ── Custom orders wizard ─────────────────────────────────────────────────── */

const customOrders = page({
  title: "Custom Wig Orders — Bespoke Crowns Made to Your Brief | Crowned by Zohbug",
  description: "Design a fully bespoke human hair wig: choose construction, texture, length, density, lace, colour and custom finishing. Quoted within 24 hours.",
  page: "custom-orders", prefix: "../",
  body: `    <section class="page-band">
      <div class="page-band__media"><img src="../assets/images/editorial/custom-wig.jpg" alt="" aria-hidden="true" loading="lazy"></div>
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li aria-current="page">Custom Orders</li></ol></nav>
        <p class="eyebrow">Bespoke Atelier</p>
        <h1>Design Your Custom Crown</h1>
        <p>Every bespoke piece is made to your brief by our Lagos atelier and quoted within 24 hours. Four short steps — we handle the rest.</p>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container container--narrow">
        <div class="panel panel--gold" id="custom-root"></div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="value-grid">
          <article class="value-card reveal">
            <span class="value-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.2 7.8 20 19M8.2 16.2 20 5"/></svg>
            </span>
            <h3>Made to Measure</h3>
            <p>Your specs, your cap size, your colour — no compromises and no two crowns alike.</p>
          </article>
          <article class="value-card reveal">
            <span class="value-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v4m0 3h.01"/></svg>
            </span>
            <h3>Quoted in 24 Hours</h3>
            <p>Send your brief and inspiration photos — receive a transparent quote with a timeline.</p>
          </article>
          <article class="value-card reveal">
            <span class="value-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6h12v11h-12zM14.5 10h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>
            </span>
            <h3>Delivered in 7–14 Days</h3>
            <p>Progress photos at every stage, then insured delivery to your door nationwide or worldwide.</p>
          </article>
        </div>
      </div>
    </section>`,
});

/* ── Lookbook ─────────────────────────────────────────────────────────────── */

const lookbook = page({
  title: "The Lookbook — Crowns in the Wild | Crowned by Zohbug",
  description: "Real textures, real moments. Explore our lookbook of straight, body wave, deep wave, curly, bridal, frontal, closure and glueless looks.",
  page: "lookbook", prefix: "../",
  body: `    <section class="page-band">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li aria-current="page">Lookbook</li></ol></nav>
        <p class="eyebrow">The Lookbook</p>
        <h1>Crowns in the Wild</h1>
        <p>Every look is shoppable — tap a tile to meet the crown behind it.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="lookbook-filter" id="lookbook-filters"></div>
        <div class="masonry" id="lookbook-grid"></div>
      </div>
    </section>`,
});

/* ── Reviews ──────────────────────────────────────────────────────────────── */

const reviews = page({
  title: "Queen Reviews — Verified Customer Stories | Crowned by Zohbug",
  description: "Read verified reviews from queens across Nigeria and the world wearing their Crowned by Zohbug crowns.",
  page: "reviews", prefix: "../",
  body: `    <section class="page-band">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li aria-current="page">Reviews</li></ol></nav>
        <p class="eyebrow">Queen Testimonials</p>
        <h1>Crowned &amp; Adored</h1>
        <p>Real reviews from verified purchases — the good, the glowing and the occasionally gushing.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="reviews-grid" id="reviews-grid"></div>
      </div>
    </section>`,
});

/* ── About ────────────────────────────────────────────────────────────────── */

const about = page({
  title: "About Crowned by Zohbug — Our Story, Our Atelier | Crowned by Zohbug",
  description: "Born in Lagos, made for queens everywhere. Meet the Crowned by Zohbug atelier and the artisans behind every crown.",
  page: "about", prefix: "../",
  body: `    <section class="page-band">
      <div class="page-band__media"><img src="../assets/images/editorial/brand-story.jpg" alt="" aria-hidden="true" loading="lazy"></div>
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li aria-current="page">About</li></ol></nav>
        <p class="eyebrow">Our Story</p>
        <h1>Born in Lagos.<br>Made for <em>Queens</em> Everywhere.</h1>
      </div>
    </section>

    <section class="section">
      <div class="container split">
        <div class="split__media reveal">
          <img src="../assets/images/editorial/brand-story.jpg" alt="A Crowned by Zohbug artisan hand-knotting a lace frontal in the Lagos atelier" loading="lazy" width="800" height="1000">
        </div>
        <div class="split__body reveal">
          <p class="eyebrow">Why We Exist</p>
          <h2>More Than a Wig —<br>a <em>Crowning</em> Moment</h2>
          <p>Crowned by Zohbug began with a simple frustration: beautiful wigs that
            promised luxury but delivered shedding, fake shine and lace that never
            quite melted. We knew queens deserved better.</p>
          <p>Today every unit is hand-knotted by skilled artisans in our Lagos
            atelier, using only 100% unprocessed virgin human hair. Each crown is
            quality-checked strand by strand — plucked, bleached, washed and styled
            before it ever leaves our hands.</p>
          <p>Our promise is simple: when you wear Zohbug, you wear confidence.</p>
        </div>
      </div>
    </section>

    <section class="section section--burgundy">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow centered">What We Stand For</p>
          <h2>The Crown Standard</h2>
        </div>
        <div class="value-grid">
          <article class="value-card reveal">
            <span class="value-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10l4 6-9 12L3 9l4-6z"/><path d="M3 9h18M9.5 3 8 9l4 12M14.5 3 16 9l-4 12"/></svg>
            </span>
            <h3>Uncompromising Quality</h3>
            <p>Double-drawn, cuticle-aligned virgin hair. No blends, no shortcuts — fullness from root to tip.</p>
          </article>
          <article class="value-card reveal">
            <span class="value-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 5.5v6c0 4.5 3 7.6 7 9.5 4-1.9 7-5 7-9.5v-6L12 3z"/><path d="m9 11.5 2.3 2.3L15.5 9"/></svg>
            </span>
            <h3>Queens First, Always</h3>
            <p>Personal consultations, honest advice and aftercare that lasts the lifetime of your crown.</p>
          </article>
          <article class="value-card reveal">
            <span class="value-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17.5h18M4 17.5 3 8l5 3.5L12 4l4 7.5L21 8l-1 9.5"/></svg>
            </span>
            <h3>Crafted by Hand</h3>
            <p>Real artisans, fair work, meticulous finishing — every knot placed with intention.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container split split--reverse">
        <div class="split__media reveal">
          <img src="../assets/images/editorial/final-cta.jpg" alt="A confident queen wearing a Crowned by Zohbug frontal" loading="lazy" width="800" height="1000">
        </div>
        <div class="split__body reveal">
          <p class="eyebrow">Join the Court</p>
          <h2>From Lagos to the <em>World</em></h2>
          <p>What started as a one-woman studio now ships crowns to queens across
            Nigeria, the UK, US, Canada and beyond — but every single unit still
            passes through the same caring hands.</p>
          <ul class="feature-list" role="list">
            <li>Ready-to-wear glueless units for instant glamour</li>
            <li>Bespoke bridal and occasion crowns with personal consultations</li>
            <li>In-house revamp, wash and styling services for life</li>
          </ul>
          <div class="cluster">
            <a class="btn btn--gold" href="../pages/shop.html">Shop the Collection</a>
            <a class="btn btn--dark" href="../pages/contact.html">Say Hello</a>
          </div>
        </div>
      </div>
    </section>`,
});

/* ── Wig care ─────────────────────────────────────────────────────────────── */

const careSteps = [
  ["Detangle Gently", "Before washing, brush from the ends upward with a wide-tooth comb or wig brush — never tug at the roots."],
  ["Wash with Care", "Every 7–10 wears, lather with sulphate-free shampoo in cool water, stroking downward. Rinse and condition generously from mid-length to ends."],
  ["Air-Dry on a Mannequin", "Place on a wig stand or mannequin head to air-dry naturally. Avoid high heat; blow-dry on cool only when essential."],
  ["Style Low & Slow", "Heat-style at 160–180°C max and always use a heat protectant. HD lace is delicate — keep irons away from the hairline."],
  ["Sleep in Satin", "Wrap or braid loosely and sleep in a satin bonnet or on a silk pillowcase to prevent tangling and frizz."],
  ["Store with Respect", "Keep on a stand in a cool, dry place away from direct sunlight. Give the lace a gentle wipe after each wear."],
];

const wigCare = page({
  title: "Wig Care Guide & Revamp Services | Crowned by Zohbug",
  description: "Expert guidance on washing, styling, storing and reviving your human hair wig — plus professional atelier revamp, wash and styling services.",
  page: "wig-care", prefix: "../",
  body: `    <section class="page-band">
      <div class="page-band__media"><img src="../assets/images/editorial/wig-care.jpg" alt="" aria-hidden="true" loading="lazy"></div>
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li aria-current="page">Wig Care</li></ol></nav>
        <p class="eyebrow">Care &amp; Revamps</p>
        <h1>Keep Your Crown <em>Reigning</em></h1>
        <p>A little love goes a long way. Follow these rituals and your crown will stay lush, glossy and flawless for years.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="steps-grid">
          ${careSteps.map(([t, d], i) => `          <article class="panel care-step reveal">
            <span class="care-step__num">${String(i + 1).padStart(2, "0")}</span>
            <h3>${t}</h3>
            <p>${d}</p>
          </article>
`).join("")}        </div>
      </div>
    </section>

    <section class="section section--burgundy" id="services">
      <div class="container split">
        <div class="split__body reveal">
          <p class="eyebrow">Atelier Services</p>
          <h2>Send Your Crown <em>Home</em> for a Revamp</h2>
          <p>Even the best-loved crowns deserve a refresh. Our stylists offer
            professional wash-deep-condition, re-plucking, lace repair, colour
            correction and restyling — bringing back the factory bounce.</p>
          <ul class="feature-list" role="list">
            <li>Wash, deep condition &amp; revive — from ₦15,000</li>
            <li>Re-pluck, bleach knots &amp; lace touch-ups</li>
            <li>Restyling, colour work and custom parts</li>
            <li>Turnaround in 3–5 business days, nationwide insured returns</li>
          </ul>
          <a class="btn btn--gold" href="../pages/contact.html">Book a Revamp on WhatsApp</a>
        </div>
        <div class="split__media reveal">
          <img src="../assets/images/editorial/wig-care.jpg" alt="A stylist reviving a wig in the Crowned by Zohbug atelier" loading="lazy" width="800" height="1000">
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container container--narrow">
        <div class="section-head">
          <p class="eyebrow centered">Quick Answers</p>
          <h2>Care FAQs</h2>
        </div>
        <div class="acc">
          ${[
            ["How often should I wash my wig?", "Every 7–10 wears, or sooner if you use heavy styling products. Over-washing strips moisture; under-washing causes build-up."],
            ["Can I dye my crown?", "Yes — all our units are 100% virgin human hair and can be bleached or dyed. We recommend letting a professional handle dramatic lifts, or book our colour service."],
            ["How long will my crown last?", "With proper care, our frontal and closure units last 2–4 years, and glueless units 1–3 years depending on wear frequency."],
          ].map(([q, a], i) => `          <div class="acc-item${i === 0 ? " is-open" : ""}">
            <button class="acc-trigger" type="button" aria-expanded="${i === 0 ? "true" : "false"}"><span>${q}</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <div class="acc-panel"><div><div class="acc-panel__inner"><p>${a}</p></div></div>
          </div>
`).join("")}        </div>
      </div>
    </section>`,
});

/* ── FAQs ─────────────────────────────────────────────────────────────────── */

const faqs = [
  ["orders", "How do I place an order?", "Browse the shop, choose your length, density, lace and colour, then add to bag. Checkout takes under two minutes with Paystack, Flutterwave, Stripe or PayPal. Prefer to talk it through? Message us on WhatsApp and we'll help you choose."],
  ["shipping", "What are your delivery times & costs?", "Lagos Express is same/next business day (₦7,500). Nationwide Standard takes 3–5 business days (₦4,500) and Priority 2–3 days (₦6,000). International DHL arrives in 5–10 business days (₦45,000). Orders over ₦300,000 ship free nationwide."],
  ["shipping", "Do you ship internationally?", "Yes — we ship worldwide via DHL. Customs duties may apply on arrival and are the recipient's responsibility; we declare accurately and provide full tracking."],
  ["returns", "What is your return policy?", "Unworn units may be returned within 3 days of delivery in original packaging with lace uncut and intact. For hygiene reasons, worn units or cut lace cannot be returned. Custom orders are final sale."],
  ["products", "What does HD lace mean?", "HD (high-definition) lace is ultra-thin, translucent lace that melts into every skin tone, making knots and the hairline virtually invisible. All our frontals and closures use premium HD lace."],
  ["products", "What's the difference between a frontal and a closure?", "A frontal covers the full hairline ear-to-ear (13×4), allowing versatile parting and updos. A closure (4×4) covers the crown/part area only and is perfect for defined middle or side parts."],
  ["products", "Are glueless wigs secure?", "Absolutely. Our glueless units feature adjustable straps, elastic bands and combs for a snug, secure fit with no adhesive required — install in under a minute."],
  ["custom", "How do custom orders work?", "Use our four-step custom order brief, add inspiration photos and your details. We quote within 24 hours, share progress photos through production, and deliver in 7–14 days after approval."],
  ["care", "How do I care for my crown?", "Wash every 7–10 wears with sulphate-free products, air-dry on a stand, sleep in satin and style at 180°C max. Full details are in our Wig Care Guide — or book an atelier revamp."],
  ["payments", "Which payment methods do you accept?", "Paystack and Flutterwave for Nigeria (cards, transfer, USSD), plus Stripe and PayPal for international cards. All payments are secured by the provider; we never see your card details."],
];

const faqsPage = page({
  title: "FAQs — Orders, Shipping, Returns & Wig Care | Crowned by Zohbug",
  description: "Answers to the questions queens ask most — ordering, delivery, returns, HD lace, glueless wigs, custom orders, payments and care.",
  page: "faqs", prefix: "../",
  body: `    <section class="page-band">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li aria-current="page">FAQs</li></ol></nav>
        <p class="eyebrow">Help Centre</p>
        <h1>Frequently Asked <em>Questions</em></h1>
        <p>Everything queens ask us — from lace types to delivery. Still curious? <a href="../pages/contact.html">Talk to a stylist</a>.</p>
      </div>
    </section>

    <section class="section">
      <div class="container container--narrow">
        <div class="acc">
          ${faqs.map(([id, q, a], i) => `          <div class="acc-item${i === 0 ? " is-open" : ""}" id="${id}">
            <button class="acc-trigger" type="button" aria-expanded="${i === 0 ? "true" : "false"}"><span>${q}</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <div class="acc-panel"><div><div class="acc-panel__inner"><p>${a}</p></div></div>
          </div>
`).join("")}        </div>

        <div class="panel mt-2xl reveal">
          <h2 class="h3-style">Still have questions?</h2>
          <p class="mt-md">Our stylists reply within minutes on WhatsApp during business hours.</p>
          <div class="cluster mt-lg">
            <a class="btn btn--gold" href="../pages/contact.html">Contact Us</a>
            <a class="btn btn--dark" href="../pages/wig-care.html">Wig Care Guide</a>
          </div>
        </div>
      </div>
    </section>`,
});

/* ── Contact ──────────────────────────────────────────────────────────────── */

const contact = page({
  title: "Contact Us — Talk to a Stylist | Crowned by Zohbug",
  description: "Questions about a crown, a custom order or a revamp? Reach the Crowned by Zohbug atelier by WhatsApp, email, phone or the form below.",
  page: "contact", prefix: "../",
  body: `    <section class="page-band">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="../index.html">Home</a></li><li aria-current="page">Contact</li></ol></nav>
        <p class="eyebrow">We're Here to Help</p>
        <h1>Talk to a <em>Stylist</em></h1>
        <p>Need help choosing your crown, tracking an order or planning a bespoke piece? We reply fast — usually within the hour on business days.</p>
      </div>
    </section>

    <section class="section">
      <div class="container contact-layout">
        <div class="stack-lg">
          <article class="panel contact-card reveal">
            <span class="contact-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 5 5L15 12l5 2v3a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4 5.2 2 2 0 0 1 6 3z"/></svg>
            </span>
            <div>
              <h3>WhatsApp (fastest)</h3>
              <p>Chat with a stylist for recommendations, order help or custom quotes.</p>
              <a class="link-more" id="contact-whatsapp" href="https://wa.me/2348105550142" target="_blank" rel="noopener noreferrer">+234 810 555 0142 ${ARROW}</a>
            </div>
          </article>
          <article class="panel contact-card reveal">
            <span class="contact-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
            </span>
            <div>
              <h3>Email</h3>
              <p>For order support, revamps and press enquiries.</p>
              <p><a href="mailto:care@crownedbyzohbug.com">care@crownedbyzohbug.com</a></p>
            </div>
          </article>
          <article class="panel contact-card reveal">
            <span class="contact-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-8 9 8"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-6h4v6"/></svg>
            </span>
            <div>
              <h3>The Atelier</h3>
              <p>Lagos, Nigeria<br>Mon – Sat · 9:00am – 7:00pm WAT<br>Fittings by appointment</p>
            </div>
          </article>
        </div>

        <div class="panel panel--gold reveal">
          <h2 class="h3-style">Send a Message</h2>
          <p class="text-sm" style="color:var(--text-low);margin:.4rem 0 1.4rem">We reply within one business day.</p>
          <form id="contact-form" novalidate>
            <div class="form-row">
              <div class="field">
                <label class="field__label" for="cf-name">Full name<span class="req">*</span></label>
                <input class="form-input" id="cf-name" name="name" type="text" placeholder="Amara Obi" required>
              </div>
              <div class="field">
                <label class="field__label" for="cf-email">Email<span class="req">*</span></label>
                <input class="form-input" id="cf-email" name="email" type="email" placeholder="you@example.com" required>
              </div>
            </div>
            <div class="form-row">
              <div class="field">
                <label class="field__label" for="cf-phone">Phone / WhatsApp</label>
                <input class="form-input" id="cf-phone" name="phone" type="tel" placeholder="+234 80…">
              </div>
              <div class="field">
                <label class="field__label" for="cf-subject">Subject<span class="req">*</span></label>
                <select class="form-select" id="cf-subject" name="subject" required>
                  <option value="">Choose a topic…</option>
                  <option>Help choosing a crown</option>
                  <option>Custom order enquiry</option>
                  <option>Existing order support</option>
                  <option>Revamp / wig care service</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label class="field__label" for="cf-message">Message<span class="req">*</span></label>
              <textarea class="form-textarea" id="cf-message" name="message" rows="5" placeholder="Tell us what you're dreaming of…" required></textarea>
            </div>
            <button class="btn btn--gold btn--block" type="submit">Send Message</button>
          </form>
        </div>
      </div>
    </section>`,
});

/* ── Auth pages ───────────────────────────────────────────────────────────── */

const authSide = (quote) => `          <div class="auth-side">
            <img src="../assets/images/editorial/hero.jpg" alt="" aria-hidden="true" loading="lazy">
            <div class="auth-side__quote">
              <span class="font-script">Every Queen Deserves a Crown</span>
              <p>${quote}</p>
            </div>
          </div>`;

const demoButtons = `<div class="auth-sep"><span>Try a demo persona</span></div>
          <div class="demo-row">
            <button class="chip" type="button" data-demo-login="queen@demo.com">Queen (customer)</button>
            <button class="chip" type="button" data-demo-login="staff@demo.com">Staff</button>
            <button class="chip" type="button" data-demo-login="admin@demo.com" data-admin>Admin</button>
            <button class="chip" type="button" data-demo-login="owner@demo.com" data-admin>Super Admin</button>
          </div>`;

const login = page({
  title: "Sign In | Crowned by Zohbug",
  description: "Sign in to your Crowned by Zohbug account to track orders, manage your wishlist and checkout faster.",
  page: "login", prefix: "../",
  body: `    <section class="auth-wrap">
${authSide("“My Sovereign arrived in 24 hours and the lace melted instantly. I've never felt more like myself.” — Amara, Lagos")}
          <div class="auth-main">
            <h1>Welcome Back, <em>Queen</em></h1>
            <p>Sign in to track orders, save your wishlist and check out faster.</p>
            <form id="login-form" novalidate>
              <div class="field">
                <label class="field__label" for="li-email">Email address<span class="req">*</span></label>
                <input class="form-input" id="li-email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required>
              </div>
              <div class="field">
                <label class="field__label" for="li-password">Password<span class="req">*</span></label>
                <div class="pw-wrap">
                  <input class="form-input" id="li-password" name="password" type="password" placeholder="Your password" autocomplete="current-password" required minlength="8">
                  <button class="pw-toggle" type="button" data-pw-toggle="li-password" aria-label="Show password"></button>
                </div>
              </div>
              <div class="form-between">
                <label class="check-inline"><input type="checkbox" name="remember"> Remember me</label>
                <a href="../pages/forgot-password.html">Forgot password?</a>
              </div>
              <button class="btn btn--gold btn--block" type="submit">Sign In</button>
            </form>
            ${demoButtons}
            <p class="auth-alt">New to the court? <a href="../pages/register.html">Create an account</a></p>
            <div class="auth-foot">
              <p><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 5.5v6c0 4.5 3 7.6 7 9.5 4-1.9 7-5 7-9.5v-6L12 3z"/></svg> Demo mode: sign-in is simulated locally. No data leaves your browser.</p>
            </div>
          </div>
        </div>`,
});

const register = page({
  title: "Create Account — Join the Crown Club | Crowned by Zohbug",
  description: "Join the Crown Club for faster checkout, order tracking, wishlists and 10% off your first order.",
  page: "register", prefix: "../",
  body: `    <section class="auth-wrap">
${authSide("“Joined for 10% off, stayed for the service. They WhatsApp me before every drop.” — Chiamaka, Abuja")}
          <div class="auth-main">
            <h1>Join the <em>Crown Club</em></h1>
            <p>Create your account for faster checkout, order tracking and wishlists — plus 10% off your first order with code CROWN10.</p>
            <form id="register-form" novalidate>
              <div class="form-row">
                <div class="field">
                  <label class="field__label" for="rg-first">First name<span class="req">*</span></label>
                  <input class="form-input" id="rg-first" name="firstName" type="text" placeholder="Amara" autocomplete="given-name" required>
                </div>
                <div class="field">
                  <label class="field__label" for="rg-last">Last name<span class="req">*</span></label>
                  <input class="form-input" id="rg-last" name="lastName" type="text" placeholder="Obi" autocomplete="family-name" required>
                </div>
              </div>
              <div class="field">
                <label class="field__label" for="rg-email">Email address<span class="req">*</span></label>
                <input class="form-input" id="rg-email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required>
              </div>
              <div class="field">
                <label class="field__label" for="rg-phone">Phone / WhatsApp</label>
                <input class="form-input" id="rg-phone" name="phone" type="tel" placeholder="+234 80…" autocomplete="tel">
              </div>
              <div class="field">
                <label class="field__label" for="rg-password">Password<span class="req">*</span></label>
                <div class="pw-wrap">
                  <input class="form-input" id="rg-password" name="password" type="password" placeholder="At least 8 characters" autocomplete="new-password" required minlength="8">
                  <button class="pw-toggle" type="button" data-pw-toggle="rg-password" aria-label="Show password"></button>
                </div>
                <div class="strength" id="pw-strength" data-score="0">
                  <div class="strength__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                  <p class="strength__label"></p>
                </div>
              </div>
              <div class="field">
                <label class="field__label" for="rg-confirm">Confirm password<span class="req">*</span></label>
                <div class="pw-wrap">
                  <input class="form-input" id="rg-confirm" name="confirmPassword" type="password" placeholder="Repeat your password" autocomplete="new-password" required>
                  <button class="pw-toggle" type="button" data-pw-toggle="rg-confirm" aria-label="Show password"></button>
                </div>
              </div>
              <label class="check-inline field"><input type="checkbox" name="terms" required> I agree to the <a href="faqs.html#terms">Terms &amp; Conditions</a> and <a href="faqs.html#privacy">Privacy Policy</a><span class="req">*</span></label>
              <button class="btn btn--gold btn--block" type="submit">Create My Account</button>
            </form>
            <p class="auth-alt">Already a member? <a href="../pages/login.html">Sign in</a></p>
          </div>
        </div>`,
});

const forgot = page({
  title: "Forgot Password | Crowned by Zohbug",
  description: "Reset your Crowned by Zohbug account password — we'll email a secure reset link.",
  page: "forgot-password", prefix: "../",
  body: `    <section class="auth-wrap auth-wrap--single">
          <div class="auth-main">
            <h1>Reset Your <em>Password</em></h1>
            <p>Enter your email and we'll send a secure reset link if an account exists.</p>
            <form id="forgot-form" novalidate>
              <div class="field">
                <label class="field__label" for="fg-email">Email address<span class="req">*</span></label>
                <input class="form-input" id="fg-email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required>
              </div>
              <button class="btn btn--gold btn--block" type="submit">Send Reset Link</button>
            </form>
            <p class="auth-alt"><a href="../pages/login.html">← Back to sign in</a></p>
          </div>
        </div>`,
});

const reset = page({
  title: "Set a New Password | Crowned by Zohbug",
  description: "Choose a new password for your Crowned by Zohbug account.",
  page: "reset-password", prefix: "../",
  body: `    <section class="auth-wrap auth-wrap--single">
          <div class="auth-main">
            <h1>Choose a New <em>Password</em></h1>
            <p>Make it memorable and strong — mix letters, numbers and a symbol.</p>
            <form id="reset-form" novalidate>
              <div class="field">
                <label class="field__label" for="rs-password">New password<span class="req">*</span></label>
                <div class="pw-wrap">
                  <input class="form-input" id="rs-password" name="password" type="password" placeholder="At least 8 characters" autocomplete="new-password" required minlength="8">
                  <button class="pw-toggle" type="button" data-pw-toggle="rs-password" aria-label="Show password"></button>
                </div>
                <div class="strength" id="pw-strength" data-score="0">
                  <div class="strength__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                  <p class="strength__label"></p>
                </div>
              </div>
              <div class="field">
                <label class="field__label" for="rs-confirm">Confirm new password<span class="req">*</span></label>
                <div class="pw-wrap">
                  <input class="form-input" id="rs-confirm" name="confirmPassword" type="password" placeholder="Repeat your password" autocomplete="new-password" required>
                  <button class="pw-toggle" type="button" data-pw-toggle="rs-confirm" aria-label="Show password"></button>
                </div>
              </div>
              <button class="btn btn--gold btn--block" type="submit">Update Password</button>
            </form>
            <p class="auth-alt"><a href="../pages/login.html">← Back to sign in</a></p>
          </div>
        </div>`,
});

/* ── Account area ─────────────────────────────────────────────────────────── */

const accountShell = (pageKey, title, sub, mountId, extra = "") => page({
  title: `${title} | My Account | Crowned by Zohbug`,
  description: sub,
  page: pageKey, prefix: "../",
  body: `    <section class="account-page">
      <div class="container">
        <div class="account-title">
          <h1>${title}</h1>
          <p>${sub}</p>
        </div>
        <div class="account-layout">
          <aside class="account-nav" id="account-nav" aria-label="Account navigation"></aside>
          <div ${mountId ? `id="${mountId}"` : ""}>${extra}</div>
        </div>
      </div>
    </section>`,
});

const account = accountShell("account", "Account Overview", "Welcome back, Queen — here's your crown room at a glance.", "account-root");
const orders = accountShell("orders", "My Orders", "Track, review and reorder your crowns.", "orders-root");
const wishlist = accountShell("wishlist", "My Wishlist", "The crowns you're dreaming about.", "wishlist-root");
const addresses = accountShell("addresses", "Addresses", "Saved delivery addresses for faster checkout.", "addresses-root");

const profile = page({
  title: "Profile & Security | My Account | Crowned by Zohbug",
  description: "Manage your personal details and update your password.",
  page: "profile", prefix: "../",
  body: `    <section class="account-page">
      <div class="container">
        <div class="account-title">
          <h1>Profile &amp; Security</h1>
          <p>Keep your details current — they pre-fill at checkout.</p>
        </div>
        <div class="account-layout">
          <aside class="account-nav" id="account-nav" aria-label="Account navigation"></aside>
          <div class="profile-grid">
            <div class="panel">
              <h2 class="h3-style">Personal Details</h2>
              <form id="profile-form" novalidate>
                <div class="form-row">
                  <div class="field">
                    <label class="field__label" for="pf-first">First name</label>
                    <input class="form-input" id="pf-first" name="firstName" type="text" autocomplete="given-name">
                  </div>
                  <div class="field">
                    <label class="field__label" for="pf-last">Last name</label>
                    <input class="form-input" id="pf-last" name="lastName" type="text" autocomplete="family-name">
                  </div>
                </div>
                <div class="form-row">
                  <div class="field">
                    <label class="field__label" for="pf-email">Email</label>
                    <input class="form-input" id="pf-email" name="email" type="email" autocomplete="email">
                  </div>
                  <div class="field">
                    <label class="field__label" for="pf-phone">Phone / WhatsApp</label>
                    <input class="form-input" id="pf-phone" name="phone" type="tel" autocomplete="tel">
                  </div>
                </div>
                <button class="btn btn--gold" type="submit">Save Changes</button>
              </form>
            </div>
            <div class="panel">
              <h2 class="h3-style">Change Password</h2>
              <form id="password-form" novalidate>
                <div class="field">
                  <label class="field__label" for="pf-new">New password</label>
                  <div class="pw-wrap">
                    <input class="form-input" id="pf-new" name="newPassword" type="password" placeholder="At least 8 characters" autocomplete="new-password" minlength="8">
                    <button class="pw-toggle" type="button" data-pw-toggle="pf-new" aria-label="Show password"></button>
                  </div>
                  <div class="strength" id="pw-strength" data-score="0">
                    <div class="strength__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                    <p class="strength__label"></p>
                  </div>
                </div>
                <div class="field">
                  <label class="field__label" for="pf-confirm">Confirm new password</label>
                  <div class="pw-wrap">
                    <input class="form-input" id="pf-confirm" name="confirmPassword" type="password" autocomplete="new-password">
                    <button class="pw-toggle" type="button" data-pw-toggle="pf-confirm" aria-label="Show password"></button>
                  </div>
                </div>
                <button class="btn btn--dark" type="submit">Update Password</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>`,
});

/* ── Admin pages ──────────────────────────────────────────────────────────── */

const adminPage = (pageKey, title, description) => page({
  title: `${title} — Atelier Console | Crowned by Zohbug`,
  description,
  page: pageKey, prefix: "../", admin: true,
  body: `  <main id="main"></main>`,
});

const adminIndex = adminPage("admin-dashboard", "Dashboard", "Crowned by Zohbug atelier console — sales overview and quick actions.");
const adminProducts = adminPage("admin-products", "Products", "Manage the catalog, pricing, stock and sale discounts.");
const adminOrders = adminPage("admin-orders", "Orders", "Review, fulfil and update customer orders.");
const adminCustomers = adminPage("admin-customers", "Customers", "Customer directory, lifetime value and order history.");
const adminReviews = adminPage("admin-reviews", "Reviews", "Moderate and publish customer reviews.");
const adminCustomOrders = adminPage("admin-custom-orders", "Custom Orders", "Track bespoke crown briefs through production.");
const adminSettings = adminPage("admin-settings", "Settings", "Store settings, announcements and the team discount.");

/* ── Write everything ─────────────────────────────────────────────────────── */

const files = {
  "pages/shop.html": shop,
  "pages/product.html": product,
  "pages/cart.html": cart,
  "pages/checkout.html": checkout,
  "pages/custom-orders.html": customOrders,
  "pages/lookbook.html": lookbook,
  "pages/reviews.html": reviews,
  "pages/about.html": about,
  "pages/wig-care.html": wigCare,
  "pages/faqs.html": faqsPage,
  "pages/contact.html": contact,
  "pages/login.html": login,
  "pages/register.html": register,
  "pages/forgot-password.html": forgot,
  "pages/reset-password.html": reset,
  "pages/account.html": account,
  "pages/orders.html": orders,
  "pages/wishlist.html": wishlist,
  "pages/profile.html": profile,
  "pages/addresses.html": addresses,
  "admin/index.html": adminIndex,
  "admin/products.html": adminProducts,
  "admin/orders.html": adminOrders,
  "admin/customers.html": adminCustomers,
  "admin/reviews.html": adminReviews,
  "admin/custom-orders.html": adminCustomOrders,
  "admin/settings.html": adminSettings,
};

for (const [rel, html] of Object.entries(files)) {
  const out = resolve(ROOT, rel);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log("wrote", rel);
}
console.log(`\n${Object.keys(files).length} pages generated.`);

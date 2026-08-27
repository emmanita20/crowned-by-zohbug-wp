# Crowned by Zohbug — Designer & Developer Guide

A luxury dark/gold WooCommerce theme for premium human-hair wigs, built around
**Elementor** so designers can edit every page visually.

---

## 1. Quick start

1. Install WordPress 6.0+ and activate the theme
   (**Appearance → Themes → Add New → Upload Theme** → `crowned-by-zohbug-wp.zip`).
2. The theme shows a welcome notice prompting you to install:
   - **Elementor** (required for the page-builder widgets),
   - **WooCommerce** (for the shop),
   - **One Click Demo Import** (optional, for demo content).
3. Run **Appearance → Crowned Demo** (or the OCDI importer) to bring in the
   demo pages and sample products.
4. Edit any page with Elementor — the **Crowned by Zohbug** widget group
   contains all the sections you need.

A child theme is included (`crowned-by-zohbug-wp-child/`) — activate it and put
customisations there so parent-theme updates don't overwrite your work.

---

## 2. Editing pages with Elementor

Every storefront section is a standalone widget under the **Crowned by Zohbug**
category. Drop them onto a canvas and reorder freely:

| Widget                 | Use for                                             |
|------------------------|-----------------------------------------------------|
| **CBZ Hero**           | Full-screen image hero with eyebrow/title/CTAs       |
| **CBZ Section Heading**| Eyebrow + title + subtext (center/left)              |
| **CBZ Image + Text**   | Split brand-story / feature band (image any side)    |
| **CBZ Brand Values**   | Row of icon cards (quality, lace, delivery…)         |
| **CBZ Product Grid**   | WooCommerce featured / best-seller / on-sale products|
| **CBZ Lookbook Gallery**| Masonry of image tiles with hover overlay          |
| **CBZ Reviews**        | Testimonial cards with star ratings                  |
| **CBZ FAQ Accordion**  | Accessible accordion (works without JS)              |
| **CBZ Call to Action** | Full-bleed CTA band over an image                    |
| **CBZ Newsletter**     | Crown-Club email capture                             |
| **CBZ Social Icons**   | Instagram / TikTok / Facebook / WhatsApp / Email     |
| **CBZ Contact**        | Contact cards + styled contact form                  |
| **CBZ Announcement**   | Top announcement bar                                 |
| **CBZ Concierge Chat** | WhatsApp chat button                                 |

Each widget exposes **Content** controls (text, images, links, repeaters) and
inherits the theme's design tokens, so spacing and colour stay consistent.

---

## 3. Design tokens (customise the whole look)

Everything is driven by CSS variables in `assets/css/variables.css`. Edit once:

```css
:root {
  --color-gold-500:      #D6A84F;   /* primary gold        */
  --color-secondary-500: #D70960;   /* crowned pink (CTA)  */
  --color-primary-900:   #050505;   /* background noir     */
  --color-primary-800:   #200A0C;   /* burgundy bands      */
  --font-heading: "Playfair Display", serif;
  --font-body:    "Montserrat", sans-serif;
}
```

Fonts are **self-hosted** in `assets/fonts/` (Playfair Display, Montserrat,
Great Vibes) — no external requests, privacy-friendly.

---

## 4. WooCommerce

- Shop/product/cart/checkout/account pages are styled automatically via
  `assets/css/woocommerce.css` and the `woocommerce.php` wrapper.
- The product loop uses the themed card (`woocommerce/content-product.php`).
- Header bag count updates live (WooCommerce AJAX fragments).
- Currency, payments and shipping are configured in the normal WooCommerce
  settings — the theme doesn't hardcode them.

---

## 5. Customising without code

| Want to change…              | Where                                              |
|------------------------------|----------------------------------------------------|
| Announcement bar text        | Appearance → Customize → Crown Concierge Chat       |
| WhatsApp number / chat       | Appearance → Customize → Crown Concierge Chat       |
| Menus                        | Appearance → Menus (Primary + Footer locations)     |
| Logo                         | Appearance → Customize → Site Identity              |
| Colours / fonts              | `assets/css/variables.css` (or Elementor)           |
| Contact email destination    | Option `cbz_contact_email` (defaults to admin)      |

---

## 6. File map

```
style.css               Theme header
functions.php           Bootstrap (loads /inc modules)
inc/setup.php           Supports, menus, image sizes
inc/enqueue.php         CSS/JS registration
inc/template-functions.php  Icons, product card, breadcrumbs, section head
inc/elementor.php       Widget + category registration
inc/plugins.php         Plugin requirements + one-click demo import
inc/woocommerce.php     Woo hooks, columns, cart fragments
inc/forms.php           Contact + newsletter handlers
inc/chat.php            Concierge customizer + WhatsApp FAB
inc/widgets/            Elementor widget classes
woocommerce/            Woo template overrides
template-parts/         Reusable template parts
languages/              Translation template (.pot)
assets/css/             Design system (variables → components)
assets/js/              Theme script + (optional) full static SPA
demo-content/           WXR sample content for the importer
```

## 7. Translations & RTL

- Translate with `languages/crowned-by-zohbug-wp.pot` (text domain
  `crowned-by-zohbug-wp`). Save as
  `languages/crowned-by-zohbug-wp-{locale}.po/.mo`.
- RTL languages (Arabic/Hebrew) are mirrored automatically via `rtl.css`.

---

## 8. Two ways to run the storefront

1. **WordPress + WooCommerce + Elementor** (recommended, designer-editable) —
   this is what the theme provides.
2. **Static SPA preview** — the `assets/js/` ES-module app + the HTML pages at
   the repo root is a dependency-free front-end demo (mock API). Set
   `USE_MOCK_API=false` in `assets/js/config.js` to point it at a REST backend.

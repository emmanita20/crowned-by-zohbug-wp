#!/usr/bin/env python3
"""
Build an Envato/Elementor Template Kit ZIP for Crowned by Zohbug.

Output: dist/crowned-by-zohbug-template-kit.zip

Import via: Elementor > Tools > Import / Export Kit (or Envato Elements).
The kit's sections are composed from the theme's "Crowned by Zohbug" widget
library (cbz-*), which the theme registers — so the theme + companion plugin
must be active. WooCommerce product grids populate from the live catalog.
"""
import json, os, shutil, zipfile, hashlib, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = "/tmp/cbz-kit"
OUT = os.path.join(ROOT, "dist", "crowned-by-zohbug-template-kit.zip")
DOMAIN = "crowned-by-zohbug-wp"

# brand palette -------------------------------------------------------------
GLOBAL_COLORS = {
    "system_colors": [
        {"_id": "primary",   "title": "Primary Pink",   "color": "#C9407C"},
        {"_id": "secondary", "title": "Gold",           "color": "#D6A84F"},
        {"_id": "text",      "title": "Text Cream",     "color": "#F4EAD8"},
        {"_id": "accent",    "title": "Background",     "color": "#14100C"},
    ],
    "custom_colors": [
        {"_id": "gold",      "title": "Gold",           "color": "#D6A84F"},
        {"_id": "goldlight", "title": "Light Gold",     "color": "#EBC77E"},
        {"_id": "pink",      "title": "Blush Pink",     "color": "#F49BC1"},
        {"_id": "burgundy",  "title": "Burgundy",       "color": "#3A1420"},
        {"_id": "cream",     "title": "Cream",          "color": "#F4EAD8"},
        {"_id": "ink",       "title": "Ink",            "color": "#17110B"},
        {"_id": "success",   "title": "Success",        "color": "#7DD1A5"},
        {"_id": "danger",    "title": "Danger",         "color": "#E57373"},
    ],
}

GLOBAL_FONTS = [
    {"_id": "primary",   "title": "Primary / Body",
     "typography_typography": "custom", "typography_font_family": "Montserrat",
     "typography_font_weight": "400"},
    {"_id": "secondary", "title": "Headings",
     "typography_typography": "custom", "typography_font_family": "Playfair Display",
     "typography_font_weight": "600"},
    {"_id": "text",      "title": "Text",
     "typography_typography": "custom", "typography_font_family": "Montserrat",
     "typography_font_weight": "400"},
    {"_id": "accent",    "title": "Accent Script",
     "typography_typography": "custom", "typography_font_family": "Great Vibes",
     "typography_font_weight": "400"},
]

# --------------------------------------------------------------------------
def hexid():
    return hashlib.md5(os.urandom(16)).hexdigest()[:7]

def img(rel):
    """Bundled kit image value; Elementor rewrites {{BASE_URL}} on import."""
    return {"url": "{{BASE_URL}}images/" + os.path.basename(rel),
            "id": "", "alt": "", "source": "kit"}

def link(url):
    return {"url": url, "is_external": "", "nofollow": ""}

def widget(wtype, settings):
    return {"id": hexid(), "elType": "widget", "widgetType": wtype,
            "settings": settings, "elements": []}

def shortcode(sc):
    return widget("shortcode", {"shortcode": sc})

def section(widgets, full=True, tone=""):
    s = {"id": hexid(), "elType": "section",
         "settings": {"layout": "full_width" if full else "boxed",
                      "gap": "no", "structure": "10",
                      "padding": {"unit": "px", "top": "0", "right": "0",
                                  "bottom": "0", "left": "0", "isLinked": False}},
         "elements": [
             {"id": hexid(), "elType": "column",
              "settings": {"_column_size": 100, "_inline_size": None},
              "elements": widgets}]}
    return s

def document(sections):
    return sections

# ---- shared repeater content ---------------------------------------------
def values_items():
    return [
        {"icon": "shield", "title": "Authentic Virgin Hair",
         "text": "Double-drawn, cuticle-aligned human hair with zero synthetic blends — full from root to tip."},
        {"icon": "gem", "title": "Invisible HD Lace",
         "text": "Pre-plucked hairlines with bleached knots that melt into every skin tone — undetectable, always."},
        {"icon": "truck", "title": "Fast, Insured Delivery",
         "text": "Same/next-day dispatch in Lagos, 2–5 days nationwide and DHL worldwide, fully trackable."},
    ]

def lookbook_tiles():
    data = [
        ("look-straight.jpg", "Straight", "Sleek Authority", ""),
        ("look-bodywave.jpg", "Body Wave", "Golden Hour Waves", "yes"),
        ("look-curly.jpg", "Curly", "Crown in Full Bloom", ""),
        ("look-deepwave.jpg", "Deep Wave", "Rippled Riches", "yes"),
        ("look-bridal.jpg", "Bridal", "The Aisle Crown", ""),
        ("look-glueless.jpg", "Glueless", "Sixty-Second Glam", ""),
    ]
    out = []
    for f, tag, cap, tall in data:
        out.append({"image": img("images/" + f), "tag": tag, "caption": cap,
                    "tall": tall, "link": link("/shop/")})
    return out

def reviews():
    return [
        {"name": "Amara O.", "location": "Lagos", "date": "August 2026",
         "rating": 5, "verified": "yes",
         "text": "The lace melted instantly and the hair is genuinely full from root to tip. Ordered Monday, wore her to a wedding that weekend."},
        {"name": "Chiamaka N.", "location": "Abuja", "date": "July 2026",
         "rating": 5, "verified": "yes",
         "text": "My Sovereign body wave is the best wig I have ever owned — three months in and zero shedding. Worth every naira."},
        {"name": "Sarah M.", "location": "Toronto", "date": "June 2026",
         "rating": 5, "verified": "yes",
         "text": "International DHL delivery was fast and tracked, and the custom colour matched my reference photos perfectly."},
    ]

# ---- pages ----------------------------------------------------------------
def home():
    return [
        section([widget("cbz-hero", {
            "background": img("assets/images/editorial/hero.jpg"),
            "eyebrow": "Hand-finished in Lagos · Worn worldwide",
            "title": "Every Queen<br>Deserves a <em>Crown</em>",
            "lede": "Premium virgin human hair wigs — HD lace frontals, closures and glueless units crafted to melt invisibly and last for years.",
            "primary_label": "Shop the Collection", "primary_link": link("/shop/"), "primary_style": "btn--gold",
            "secondary_label": "Design a Custom Crown", "secondary_link": link("/custom-orders/"), "secondary_style": "btn--light",
            "badges": [{"text": "100% virgin hair"}, {"text": "HD invisible lace"}, {"text": "24-hour dispatch"}],
        })]),
        section([widget("cbz-values", {"eyebrow": "The Crown Standard", "items": values_items()})]),
        section([widget("cbz-heading", {
            "eyebrow": "The Royal Collection", "title": "Crowned Favourites", "align": "center",
            "lede": "Our most-loved units — each one hand-finished, quality-checked and ready to reign."})]),
        section([widget("cbz-product-grid", {"source": "featured", "count": 4})]),
        section([widget("cbz-split", {
            "image": img("assets/images/editorial/brand-story.jpg"), "reverse": "", "tone": "burgundy",
            "eyebrow": "Our Story", "title": "Born in Lagos.<br>Made for <em>Queens</em> everywhere.",
            "body": "<p>Crowned by Zohbug began with one belief: every woman deserves to feel regal without compromise. Every unit is hand-knotted by skilled artisans and quality-checked strand by strand.</p>",
            "bullets": [],
            "primary_label": "Meet the Atelier", "primary_link": link("/about/"), "primary_style": "btn--gold",
            "secondary_label": "Explore the Lookbook", "secondary_link": link("/lookbook/"), "secondary_style": "btn--light"})]),
        section([widget("cbz-split", {
            "image": img("assets/images/editorial/custom-wig.jpg"), "reverse": "yes", "tone": "cream",
            "eyebrow": "Bespoke Atelier", "title": "Craft a Crown That\\'s <em>Uniquely Yours</em>",
            "body": "<p>Choose texture, length, density, lace and colour — add plucked hairlines, bleached knots or a custom shade. We quote within 24 hours and deliver in 7–14 days.</p>",
            "bullets": [{"item": "HD frontal, closure or glueless construction"},
                        {"item": "Lengths 14&Prime; to 30&Prime;, densities up to 250%"},
                        {"item": "Bridal, birthday and stage specialists"}],
            "primary_label": "Start Your Custom Order", "primary_link": link("/custom-orders/"), "primary_style": "btn--primary"})]),
        section([widget("cbz-lookbook", {
            "eyebrow": "The Lookbook", "title": "Crowns in the Wild",
            "lede": "Every look is shoppable — tap a tile to meet the crown behind it.",
            "tiles": lookbook_tiles()})]),
        section([widget("cbz-reviews", {
            "eyebrow": "Queen Testimonials", "title": "Crowned &amp; Adored",
            "reviews": reviews(),
            "primary_label": "Read all reviews", "primary_link": link("/reviews/")})]),
        section([widget("cbz-split", {
            "image": img("assets/images/editorial/wig-care.jpg"), "reverse": "", "tone": "",
            "eyebrow": "Care &amp; Revamps", "title": "Your Crown,<br>Cared For <em>For Life</em>",
            "body": "<p>Wash every 7–10 wears with sulphate-free shampoo, sleep in satin and book a professional revamp when she needs spa time.</p>",
            "primary_label": "Wig Care Guide", "primary_link": link("/wig-care/"), "primary_style": "btn--gold",
            "secondary_label": "FAQs", "secondary_link": link("/faqs/"), "secondary_style": "btn--dark"})]),
        section([widget("cbz-cta", {
            "background": img("assets/images/editorial/final-cta.jpg"),
            "eyebrow": "Ready to reign?", "title": "Your Crown is Waiting",
            "lede": "Free Lagos delivery on orders over ₦300,000 · Worldwide DHL shipping available.",
            "primary_label": "Shop Now", "primary_link": link("/shop/"), "primary_style": "btn--gold",
            "secondary_label": "Talk to a Stylist", "secondary_link": link("/contact/"), "secondary_style": "btn--light"})]),
        section([widget("cbz-newsletter", {
            "title": "Join the Crown Club",
            "lede": "Be first to see new drops and private sales — enjoy 10% off with code CROWN10.",
            "button_label": "Subscribe", "placeholder": "Your email address"})]),
    ]

def about():
    return [
        section([widget("cbz-split", {
            "image": img("assets/images/editorial/brand-story.jpg"), "tone": "",
            "eyebrow": "Our Story", "title": "More Than a Wig —<br>a <em>Crowning</em> Moment",
            "body": "<p>Every unit is hand-knotted by skilled artisans in our Lagos atelier using 100% unprocessed virgin human hair, quality-checked strand by strand.</p>"})]),
        section([widget("cbz-values", {"eyebrow": "What We Stand For", "items": values_items()})]),
        section([widget("cbz-reviews", {
            "eyebrow": "Queen Testimonials", "title": "Crowned &amp; Adored", "reviews": reviews()})]),
    ]

def custom_orders():
    return [
        section([widget("cbz-heading", {
            "eyebrow": "Bespoke Atelier", "title": "Design Your <em>Custom Crown</em>",
            "lede": "Every bespoke piece is made to your brief and quoted within 24 hours.", "align": "center"})]),
        section([shortcode("[cbz_custom_order_form]")]),
    ]

def contact():
    return [section([widget("cbz-contact", {})])]

def lookbook():
    return [section([widget("cbz-lookbook", {
        "eyebrow": "The Lookbook", "title": "Crowns in the Wild",
        "lede": "Every look is shoppable — tap a tile to meet the crown behind it.",
        "tiles": lookbook_tiles()})])]

def reviews_page():
    return [section([widget("cbz-reviews", {
        "eyebrow": "Queen Testimonials", "title": "Crowned &amp; Adored", "reviews": reviews()})])]

def faqs():
    return [section([widget("cbz-faq", {
        "eyebrow": "Help Centre", "title": "Frequently Asked <em>Questions</em>",
        "items": [
            {"question": "How long does delivery take?",
             "answer": "Lagos: same/next business day. Nationwide: 2–5 days. International DHL: 5–10 days, fully tracked.", "open": "yes"},
            {"question": "What is your return policy?",
             "answer": "Unworn units may be returned within 3 days with the lace uncut and intact. Custom orders are final sale."},
            {"question": "Are glueless wigs secure?",
             "answer": "Yes — adjustable straps, an elastic band and combs give a snug, adhesive-free fit."},
            {"question": "How do I care for my crown?",
             "answer": "Wash every 7–10 wears with sulphate-free shampoo, detangle from the ends and sleep on satin."},
        ]})])]

PAGES = [
    ("cbz-home.json",          "Home",           "page",   "home",         home()),
    ("cbz-about.json",         "About",          "page",   "about",        about()),
    ("cbz-custom-orders.json", "Custom Orders",  "page",   "custom-orders", custom_orders()),
    ("cbz-contact.json",       "Contact",        "page",   "contact",      contact()),
    ("cbz-lookbook.json",      "Lookbook",       "page",   "lookbook",     lookbook()),
    ("cbz-reviews.json",       "Reviews",        "page",   "reviews",      reviews_page()),
    ("cbz-faqs.json",          "FAQs",           "page",   "faqs",         faqs()),
]

# ---- images to bundle -----------------------------------------------------
IMAGE_FILES = (
    [f"assets/images/editorial/{n}" for n in
     ["hero.jpg", "brand-story.jpg", "custom-wig.jpg", "wig-care.jpg", "final-cta.jpg"]]
    + [f"assets/images/lookbook/{n}" for n in
       ["look-straight.jpg", "look-bodywave.jpg", "look-curly.jpg",
        "look-deepwave.jpg", "look-bridal.jpg", "look-glueless.jpg"]]
)

def main():
    if os.path.exists(BUILD):
        shutil.rmtree(BUILD)
    os.makedirs(os.path.join(BUILD, "templates"))
    os.makedirs(os.path.join(BUILD, "images"))

    # Kit thumbnail (shown in the Envato Elements / Elementor kit library).
    shot = os.path.join(ROOT, "screenshot.png")
    if os.path.exists(shot):
        shutil.copy2(shot, os.path.join(BUILD, "thumbnail.png"))

    files = {}
    images = []

    # page templates
    for fname, title, ptype, slug, content in PAGES:
        tpl = {
            "version": "0.4",
            "title": title,
            "type": ptype,
            "content": content,
            "page_settings": [],
            "display_conditions": [],
        }
        path = os.path.join(BUILD, "templates", fname)
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(tpl, fh, ensure_ascii=False, indent=2)
        files["templates/" + fname] = {
            "file": "templates/" + fname,
            "name": title,
            "templateType": ptype,
            "pageSettings": [],
            "displayConditions": [],
            "thumbnail": "",
            "url": "{{BASE_URL}}templates/" + fname,
        }
    # global settings
    global_settings = {
        "system_colors": GLOBAL_COLORS["system_colors"],
        "custom_colors": GLOBAL_COLORS["custom_colors"],
        "system_typography": GLOBAL_FONTS,
        "custom_typography": [],
        "default_generic_fonts": "Sans-serif",
        "container_padding": {"unit": "px", "top": "10", "right": "10",
                              "bottom": "10", "left": "10", "isLinked": True},
        "container_width": {"unit": "px", "size": 1140},
        "space_between_widgets": {"unit": "px", "size": 20},
        "body_background_background": "classic",
        "body_background_color": "#14100C",
        "heading_color": "#F4EAD8",
        "link_normal_color": "#D6A84F",
    }
    with open(os.path.join(BUILD, "global.json"), "w", encoding="utf-8") as fh:
        json.dump(global_settings, fh, ensure_ascii=False, indent=2)

    # copy images and build the importer's image-asset manifest
    imported = set()
    images = []
    for rel in IMAGE_FILES:
        src = os.path.join(ROOT, rel)
        base = os.path.basename(rel)
        dst = os.path.join(BUILD, "images", base)
        if os.path.exists(src):
            shutil.copy2(src, dst)
        else:
            print("  [warn] missing image:", rel)
        imported.add(base)
        images.append({
            "url": "{{BASE_URL}}images/" + base,
            "filename": base,
            "key": "images/" + base,
            "thumbnailUrl": "{{BASE_URL}}images/" + base,
        })

    manifest = {
        "version": "0.6",
        "title": "Crowned by Zohbug",
        "description": ("Luxury human-hair wig storefront kit built from the "
                        "Crowned by Zohbug widget library for Elementor + WooCommerce."),
        "library": "Crowned by Zohbug",
        "tags": ["woocommerce", "beauty", "fashion", "luxury", "dark", "gold"],
        "author": "Crowned by Zohbug",
        "site": "https://www.crownedbyzohbug.com/",
        "files": files,
        "activeKit": "Crowned by Zohbug",
        "templates": [{
            "name": f["name"], "file": f["file"],
            "templateType": f["templateType"],
            "thumbnail": f["thumbnail"],
        } for f in files.values()],
        "images": images,
        # Only WordPress.org-hosted plugins are auto-installed by Elementor.
        # The Crowned theme (registers the cbz-* widgets) and the Crowned
        # companion plugin must already be active; that is covered in README.
        "required_plugins": [
            {"name": "Elementor", "slug": "elementor",
             "plugin_file": "elementor/elementor.php",
             "url": "https://wordpress.org/plugins/elementor/"},
            {"name": "WooCommerce", "slug": "woocommerce",
             "plugin_file": "woocommerce/woocommerce.php",
             "url": "https://wordpress.org/plugins/woocommerce/"},
        ],
    }
    with open(os.path.join(BUILD, "elementor.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=2)

    readme = """CROWNED BY ZOHBUG — ELEMENTOR TEMPLATE KIT
==========================================

IMPORT (two ways)
  A) Elementor (free): Templates / Elementor > Tools > Import / Export Kit
     > Upload the ZIP > start import.
  B) Envato Elements plugin: Elements > Installed Kits > Upload Kit.

REQUIREMENTS (activate BEFORE importing)
  - The Crowned by Zohbug theme (registers the cbz-* widgets)
  - The Crowned by Zohbug Companion plugin (forms + shortcodes + settings)
  - Elementor (free is fine)
  - WooCommerce (for the product grid + shop)

WIDGETS USED
  cbz-hero, cbz-heading, cbz-values, cbz-product-grid, cbz-split,
  cbz-lookbook, cbz-reviews, cbz-faq, cbz-cta, cbz-newsletter, cbz-contact.
  All live in the Elementor "Crowned by Zohbug" group and are fully editable.

AFTER IMPORT
  - Pages appear under Pages; set Home as the front page (Settings > Reading),
    or run the companion plugin's one-click importer (Crowned > Template Kit).
  - Product grids pull from your live WooCommerce catalog; run the theme's
    one-click demo import (Appearance > Crowned by Zohbug) for 10 sample products.
  - Images are bundled in /images and referenced with {{BASE_URL}}; Elementor
    rewrites them into your media library on import.
"""
    with open(os.path.join(BUILD, "README.txt"), "w", encoding="utf-8") as fh:
        fh.write(readme)

    # zip
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    if os.path.exists(OUT):
        os.remove(OUT)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for dirpath, _, names in os.walk(BUILD):
            for n in names:
                full = os.path.join(dirpath, n)
                arc = os.path.relpath(full, BUILD)
                z.write(full, arc)
    print("Kit built:", OUT)
    print("Pages:", len(PAGES), "| images bundled:", len(imported))

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Build a native Elementor "Website Kit" ZIP importable via:
    Elementor > Tools > Import / Export Kit > Start Import

Output: dist/crowned-by-zohbug-elementor-kit.zip

This matches the exact on-disk format Elementor itself produces when exporting
a site (verified against Elementor's import-export source):

    manifest.json                     root manifest (this exact filename)
    site-settings.json                global colors / fonts / theme style
    content/page/<id>/post.json       one document per page (content+settings+metadata)

Sections are composed from the theme's "cbz-*" widget library, so the theme
+ companion plugin must be active. WooCommerce product grids pull live data.
A separate Envato-format kit is no longer the primary output.
"""
import json, os, shutil, zipfile, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD = "/tmp/cbz-kit-native"
OUT = os.path.join(ROOT, "dist", "crowned-by-zohbug-elementor-kit.zip")
FORMAT_VERSION = "1.0"
ELEMENTOR_VERSION = "3.21.0"

# Absolute image base (raw GitHub on the pushed branch). Elementor downloads
# these into the media library on import, so no bundled-file rewrite is needed.
IMG_BASE = ("https://raw.githubusercontent.com/emmanita20/crowned-by-zohbug-wp/"
            "arena/01a042e1-crowned-by-zohbug-wp/assets/images/")

# ---------------------------------------------------------------------------
def hid():
    return hashlib.md5(os.urandom(16)).hexdigest()[:7]

def img(subpath):
    # subpath is relative to assets/images/, e.g. "editorial/hero.jpg"
    return {"url": IMG_BASE + subpath.replace("\\", "/"), "id": "", "alt": "",
            "source": "remote", "size": ""}

def link(url):
    return {"url": url, "is_external": "", "nofollow": ""}

def widget(wtype, settings):
    return {"id": hid(), "elType": "widget", "widgetType": wtype,
            "settings": settings, "elements": []}

def shortcode(sc):
    return widget("shortcode", {"shortcode": sc})

def section(widgets):
    return {
        "id": hid(), "elType": "section",
        "settings": {"layout": "full_width", "gap": "no", "structure": "10",
                     "padding": {"unit": "px", "top": "0", "right": "0",
                                 "bottom": "0", "left": "0", "isLinked": False}},
        "elements": [
            {"id": hid(), "elType": "column",
             "settings": {"_column_size": 100, "_inline_size": None},
             "elements": widgets}
        ],
    }

# ---- shared repeater content ----------------------------------------------
def values_items():
    return [
        {"icon": "shield", "title": "Authentic Virgin Hair",
         "text": "Double-drawn, cuticle-aligned human hair with zero synthetic blends — full from root to tip."},
        {"icon": "gem", "title": "Invisible HD Lace",
         "text": "Pre-plucked hairlines with bleached knots that melt into every skin tone — undetectable, always."},
        {"icon": "truck", "title": "Fast, Insured Delivery",
         "text": "Same/next-day dispatch in Lagos, 2-5 days nationwide and DHL worldwide, fully trackable."},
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
    return [{"image": img("lookbook/" + f), "tag": t, "caption": c,
             "tall": tall, "link": link("/shop/")} for f, t, c, tall in data]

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

# ---- page content (list of Elementor sections) ----------------------------
def home_content():
    return [
        section([widget("cbz-hero", {
            "background": img("editorial/hero.jpg"),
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
            "image": img("editorial/brand-story.jpg"), "reverse": "", "tone": "burgundy",
            "eyebrow": "Our Story", "title": "Born in Lagos.<br>Made for <em>Queens</em> everywhere.",
            "body": "<p>Crowned by Zohbug began with one belief: every woman deserves to feel regal without compromise. Every unit is hand-knotted by skilled artisans and quality-checked strand by strand.</p>",
            "bullets": [],
            "primary_label": "Meet the Atelier", "primary_link": link("/about/"), "primary_style": "btn--gold",
            "secondary_label": "Explore the Lookbook", "secondary_link": link("/lookbook/"), "secondary_style": "btn--light"})]),
        section([widget("cbz-split", {
            "image": img("editorial/custom-wig.jpg"), "reverse": "yes", "tone": "cream",
            "eyebrow": "Bespoke Atelier", "title": "Craft a Crown That's <em>Uniquely Yours</em>",
            "body": "<p>Choose texture, length, density, lace and colour — add plucked hairlines, bleached knots or a custom shade. We quote within 24 hours and deliver in 7-14 days.</p>",
            "bullets": [{"item": "HD frontal, closure or glueless construction"},
                        {"item": "Lengths 14 to 30 inches, densities up to 250%"},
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
            "image": img("editorial/wig-care.jpg"), "reverse": "", "tone": "",
            "eyebrow": "Care &amp; Revamps", "title": "Your Crown,<br>Cared For <em>For Life</em>",
            "body": "<p>Wash every 7-10 wears with sulphate-free shampoo, sleep in satin and book a professional revamp when she needs spa time.</p>",
            "primary_label": "Wig Care Guide", "primary_link": link("/faqs/"), "primary_style": "btn--gold",
            "secondary_label": "FAQs", "secondary_link": link("/faqs/"), "secondary_style": "btn--dark"})]),
        section([widget("cbz-cta", {
            "background": img("editorial/final-cta.jpg"),
            "eyebrow": "Ready to reign?", "title": "Your Crown is Waiting",
            "lede": "Free Lagos delivery on orders over N300,000 · Worldwide DHL shipping available.",
            "primary_label": "Shop Now", "primary_link": link("/shop/"), "primary_style": "btn--gold",
            "secondary_label": "Talk to a Stylist", "secondary_link": link("/contact/"), "secondary_style": "btn--light"})]),
        section([widget("cbz-newsletter", {
            "title": "Join the Crown Club",
            "lede": "Be first to see new drops and private sales — enjoy 10% off with code CROWN10.",
            "button_label": "Subscribe", "placeholder": "Your email address"})]),
    ]

def about_content():
    return [
        section([widget("cbz-split", {
            "image": img("editorial/brand-story.jpg"), "tone": "",
            "eyebrow": "Our Story", "title": "More Than a Wig —<br>a <em>Crowning</em> Moment",
            "body": "<p>Every unit is hand-knotted by skilled artisans in our Lagos atelier using 100% unprocessed virgin human hair, quality-checked strand by strand.</p>"})]),
        section([widget("cbz-values", {"eyebrow": "What We Stand For", "items": values_items()})]),
        section([widget("cbz-reviews", {
            "eyebrow": "Queen Testimonials", "title": "Crowned &amp; Adored", "reviews": reviews()})]),
    ]

def custom_content():
    return [
        section([widget("cbz-heading", {
            "eyebrow": "Bespoke Atelier", "title": "Design Your <em>Custom Crown</em>",
            "lede": "Every bespoke piece is made to your brief and quoted within 24 hours.", "align": "center"})]),
        section([shortcode("[cbz_custom_order_form]")]),
    ]

def contact_content():
    return [section([widget("cbz-contact", {})])]

def lookbook_content():
    return [section([widget("cbz-lookbook", {
        "eyebrow": "The Lookbook", "title": "Crowns in the Wild",
        "lede": "Every look is shoppable — tap a tile to meet the crown behind it.",
        "tiles": lookbook_tiles()})])]

def reviews_content():
    return [section([widget("cbz-reviews", {
        "eyebrow": "Queen Testimonials", "title": "Crowned &amp; Adored", "reviews": reviews()})])]

def faqs_content():
    return [section([widget("cbz-faq", {
        "eyebrow": "Help Centre", "title": "Frequently Asked <em>Questions</em>",
        "items": [
            {"question": "How long does delivery take?",
             "answer": "Lagos: same/next business day. Nationwide: 2-5 days. International DHL: 5-10 days, fully tracked.", "open": "yes"},
            {"question": "What is your return policy?",
             "answer": "Unworn units may be returned within 3 days with the lace uncut and intact. Custom orders are final sale."},
            {"question": "Are glueless wigs secure?",
             "answer": "Yes — adjustable straps, an elastic band and combs give a snug, adhesive-free fit."},
            {"question": "How do I care for my crown?",
             "answer": "Wash every 7-10 wears with sulphate-free shampoo, detangle from the ends and sleep on satin."},
        ]})])]

# id -> (title, slug, content, show_on_front)
PAGES = [
    (1001, "Home",          "home",          home_content,    True),
    (1002, "About",         "about",         about_content,   False),
    (1003, "Custom Orders", "custom-orders", custom_content,  False),
    (1004, "Contact",       "contact",       contact_content, False),
    (1005, "Lookbook",      "lookbook",      lookbook_content, False),
    (1006, "Reviews",       "reviews",       reviews_content, False),
    (1007, "FAQs",          "faqs",          faqs_content,    False),
]

SITE_SETTINGS = {
    "settings": {
        "custom_colors": [
            {"_id": "cbzgold", "title": "Gold", "color": "#D6A84F"},
            {"_id": "cbzgoldlight", "title": "Light Gold", "color": "#EBC77E"},
            {"_id": "cbzpink", "title": "Blush Pink", "color": "#F49BC1"},
            {"_id": "cbzprimary", "title": "Primary Pink", "color": "#C9407C"},
            {"_id": "cbzburgundy", "title": "Burgundy", "color": "#3A1420"},
            {"_id": "cbzcream", "title": "Cream", "color": "#F4EAD8"},
            {"_id": "cbzink", "title": "Ink", "color": "#14100C"},
        ],
        "system_colors": [
            {"_id": "primary", "title": "Primary", "color": "#C9407C"},
            {"_id": "secondary", "title": "Secondary", "color": "#D6A84F"},
            {"_id": "text", "title": "Text", "color": "#F4EAD8"},
            {"_id": "accent", "title": "Accent", "color": "#14100C"},
        ],
        "custom_typography": [
            {"_id": "cbzheading", "title": "Headings",
             "typography_typography": "custom", "typography_font_family": "Playfair Display",
             "typography_font_weight": "600"},
            {"_id": "cbzbody", "title": "Body",
             "typography_typography": "custom", "typography_font_family": "Montserrat",
             "typography_font_weight": "400"},
            {"_id": "cbzscript", "title": "Script Accent",
             "typography_typography": "custom", "typography_font_family": "Great Vibes",
             "typography_font_weight": "400"},
        ],
        "system_typography": [
            {"_id": "primary", "title": "Primary",
             "typography_typography": "custom", "typography_font_family": "Montserrat",
             "typography_font_weight": "400"},
            {"_id": "secondary", "title": "Secondary",
             "typography_typography": "custom", "typography_font_family": "Playfair Display",
             "typography_font_weight": "600"},
            {"_id": "text", "title": "Text",
             "typography_typography": "custom", "typography_font_family": "Montserrat",
             "typography_font_weight": "400"},
            {"_id": "accent", "title": "Accent",
             "typography_typography": "custom", "typography_font_family": "Great Vibes",
             "typography_font_weight": "400"},
        ],
        "default_generic_fonts": "Sans-serif",
        "container_width": {"unit": "px", "size": 1140},
        "space_between_widgets": {"unit": "px", "size": 0, "column": "0",
                                  "isLinked": True},
        "body_background_background": "classic",
        "body_background_color": "#14100C",
        "body_color": "#F4EAD8",
        "heading_color": "#F4EAD8",
        "link_normal_color": "#D6A84F",
        "container_padding": {"unit": "px", "top": "0", "right": "0",
                              "bottom": "0", "left": "0", "isLinked": True},
    },
}

def main():
    if os.path.exists(BUILD):
        shutil.rmtree(BUILD)
    os.makedirs(BUILD)

    content_manifest = {"page": {}}

    for pid, title, slug, content_fn, front in PAGES:
        sections = content_fn()
        page_dir = os.path.join(BUILD, "content", "page", str(pid))
        os.makedirs(page_dir, exist_ok=True)
        document = {
            "version": "0.4",
            "title": title,
            "type": "wp-page",
            "content": sections,
            "settings": [],
            "metadata": [],
            "page_settings": [],
        }
        with open(os.path.join(page_dir, "post.json"), "w", encoding="utf-8") as fh:
            json.dump(document, fh, ensure_ascii=False, indent=2)

        meta = {
            "title": title,
            "excerpt": "",
            "doc_type": "wp-page",
            "thumbnail": False,
            "url": "/" + ("" if front else slug + "/"),
            "terms": [],
            "slug": slug,
        }
        if front:
            meta["show_on_front"] = True
        content_manifest["page"][str(pid)] = meta

    with open(os.path.join(BUILD, "site-settings.json"), "w", encoding="utf-8") as fh:
        json.dump(SITE_SETTINGS, fh, ensure_ascii=False, indent=2)

    manifest = {
        "name": "crowned-by-zohbug",
        "title": "Crowned by Zohbug",
        "description": "Luxury human-hair wig storefront kit (Elementor + WooCommerce).",
        "author": "Crowned by Zohbug",
        "version": FORMAT_VERSION,
        "elementor_version": ELEMENTOR_VERSION,
        "created": "2026-08-27 00:00:00",
        "thumbnail": False,
        "site": "https://www.crownedbyzohbug.com/",
        "content": content_manifest,
        "site-settings": ["settings"],
        "plugins": [
            {"name": "Elementor", "plugin": "elementor/elementor.php",
             "pluginUri": "https://wordpress.org/plugins/elementor/"},
            {"name": "WooCommerce", "plugin": "woocommerce/woocommerce.php",
             "pluginUri": "https://wordpress.org/plugins/woocommerce/"},
        ],
    }
    with open(os.path.join(BUILD, "manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=2)

    readme = """CROWNED BY ZOHBUG — ELEMENTOR WEBSITE KIT
=========================================

HOW TO IMPORT (free Elementor, no Envato needed)
  1. Install + activate Elementor and WooCommerce.
  2. Activate the Crowned by Zohbug theme + Crowned companion plugin
     (they register the cbz-* widgets used by every section).
  3. Elementor > Tools > Import / Export Kit > Start Import.
  4. Upload this ZIP. Under "What to import" tick Content + Site Settings.
  5. It creates: Home (set as front page), About, Custom Orders, Contact,
     Lookbook, Reviews, FAQs — all fully editable in Elementor.

This kit uses the native Elementor Website Kit format (manifest.json /
site-settings.json / content/page/*/post.json), the same format Elementor
itself exports. Product grids pull live WooCommerce products; run the theme's
one-click demo (Appearance > Crowned by Zohbug) first for sample products.
Images download from the bundle / public assets into your media library.
"""
    with open(os.path.join(BUILD, "README.txt"), "w", encoding="utf-8") as fh:
        fh.write(readme)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    if os.path.exists(OUT):
        os.remove(OUT)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for dirpath, _, names in os.walk(BUILD):
            for n in names:
                full = os.path.join(dirpath, n)
                arc = os.path.relpath(full, BUILD)
                z.write(full, arc)
    print("Native kit built:", OUT)
    print("Pages:", len(PAGES))

if __name__ == "__main__":
    main()

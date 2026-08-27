# Crowned by Zohbug — Elementor Template Kit

This folder holds the Elementor template kit produced by the companion plugin.

## One-click import (recommended)

1. Install/activate **Elementor**.
2. Activate the **Crowned by Zohbug Companion** plugin.
3. Go to **Crowned by Zohbug → Template Kit** in the WP admin.
4. Click **Import Crowned Template Kit**.

That creates (or updates) the Home, About, Custom Orders, Contact, Lookbook,
Reviews and FAQs pages from the 14-widget Crowned library and sets **Home**
as the front page. Every section is a normal, fully-editable Elementor widget.

## JSON / Elementor Pro export

Click **Export kit as JSON (Elementor Pro)** on the same screen to write
`cbz-kit.json` into this folder. The plugin also registers this directory on
the `elementor_pro/import_kit/directories` filter so Elementor Pro's kit finder
can locate it.

> The JSON is generated on demand from the same definitions the importer uses,
> so it always matches the installed widgets and bundled theme imagery.

/* ==========================================================================
 * Crowned by Zohbug — Search overlay
 * Live product search with recents. Product data source is swappable; the
 * overlay is structured to later proxy GET /api/products?search=… server-side.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { el, qs, qsa, icon, img, formatPrice, urlFor, debounce } from "./ui.js";
import { listProducts, displayBasePrice } from "./products.js";

const POPULAR = ["Body wave", "Glueless", "Frontal", "Blonde bob", "Curly", "26 inches"];

function recentSearches() {
  try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE.recentSearches)) || []; } catch { return []; }
}
function pushRecent(term) {
  const clean = term.trim();
  if (!clean) return;
  const next = [clean, ...recentSearches().filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
  try { localStorage.setItem(CONFIG.STORAGE.recentSearches, JSON.stringify(next)); } catch { /* ignore */ }
}

export function openSearchOverlay() {
  document.getElementById("search-overlay")?.remove();
  const overlay = el("div", { class: "search-overlay", id: "search-overlay", role: "dialog", "aria-modal": "true", "aria-label": "Search products" });

  const closeBtn = el("button", { class: "icon-btn search-overlay__close", type: "button", "aria-label": "Close search" });
  closeBtn.innerHTML = icon("close");

  const box = el("div", { class: "search-box" });
  const input = el("input", {
    class: "search-box__input", type: "search", placeholder: "Search crowns, textures, lace…",
    "aria-label": "Search products", autocomplete: "off", "data-autofocus": "",
  });
  box.appendChild(input);

  const results = el("div", { class: "search-results", "aria-live": "polite" });
  const tags = el("div", { class: "search-tags" });

  const renderTags = () => {
    const recent = recentSearches();
    tags.replaceChildren();
    if (recent.length) {
      const h = el("h3", {}, "Recent");
      const row = el("div", { class: "cluster cluster--center" });
      recent.forEach((t) => {
        const chip = el("button", { class: "chip", type: "button" }, t);
        chip.addEventListener("click", () => { input.value = t; runSearch(t); });
        row.appendChild(chip);
      });
      tags.append(h, row);
    }
    const h2 = el("h3", {}, "Popular right now");
    const row2 = el("div", { class: "cluster cluster--center" });
    POPULAR.forEach((t) => {
      const chip = el("button", { class: "chip", type: "button" }, t);
      chip.addEventListener("click", () => { input.value = t; runSearch(t); });
      row2.appendChild(chip);
    });
    tags.append(h2, row2);
  };

  const submit = () => {
    const q = input.value.trim();
    if (!q) return;
    pushRecent(q);
    location.href = `${urlFor("shop")}?search=${encodeURIComponent(q)}`;
  };

  const renderResults = (q, data) => {
    results.replaceChildren();
    if (!q) { renderTags(); return; }
    if (!data.items.length) {
      results.appendChild(el("div", { class: "search-empty" },
        el("b", {}, `No crowns found for “${q}”`),
        "Try a texture (deep wave), a lace type (frontal) or a length (24 inches)."
      ));
      return;
    }
    data.items.slice(0, 6).forEach((p) => {
      const row = el("a", { class: "search-result", href: `${urlFor("product")}?id=${p.slug}` });
      row.appendChild(img(p.image, p.name, { fallback: p.fallback, width: "54", height: "66" }));
      row.appendChild(el("span", {}, el("b", {}, p.name), `${p.category} · ${p.texture}`));
      row.appendChild(el("span", { class: "price" }, formatPrice(displayBasePrice(p))));
      results.appendChild(row);
    });
    const all = el("a", { class: "link-more", href: `${urlFor("shop")}?search=${encodeURIComponent(q)}` }, `See all results for “${q}”`);
    all.innerHTML = `See all results for “${q}” ${icon("arrow-right")}`;
    results.appendChild(el("div", { class: "text-center mt-lg" }, all));
  };

  const runSearch = (q) => {
    if (!q.trim()) { renderTags(); return; }
    const data = listProducts({ search: q, perPage: 20 });
    renderResults(q.trim(), data);
  };

  input.addEventListener("input", debounce(() => { pushRecentLight(input.value); runSearch(input.value); }, 220));
  const pushRecentLight = () => { /* recents saved on submit/visit, not per keystroke */ };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } });

  overlay.append(closeBtn, box, results, tags);
  overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
  function close() { overlay.remove(); document.body.classList.remove("is-locked"); }
  document.body.appendChild(overlay);
  document.body.classList.add("is-locked");
  renderTags();
  requestAnimationFrame(() => input.focus());

  const onKey = (e) => {
    if (e.key === "Escape") { close(); document.removeEventListener("keydown", onKey, true); }
  };
  document.addEventListener("keydown", onKey, true);
}

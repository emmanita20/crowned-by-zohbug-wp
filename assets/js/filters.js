/* ==========================================================================
 * Crowned by Zohbug — Shop controller
 * Filters · search · sorting · pagination · grid rendering.
 * Reads/writes URL params so filtered views are shareable; the data call is a
 * single Api.products.list() ready to move server-side.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { Api } from "./api.js";
import { el, qs, qsa, icon, urlFor, productCardSkeleton, emptyState, formatPrice, openDrawer, initReveal } from "./ui.js";
import { VOCAB, CATALOG, productCard } from "./products.js";

const SORTS = [
  ["featured", "Featured"],
  ["newest", "New arrivals"],
  ["price-asc", "Price — low to high"],
  ["price-desc", "Price — high to low"],
  ["rating", "Top rated"],
];

function countBy(fn) {
  const map = {};
  CATALOG.forEach((p) => { const k = fn(p); map[k] = (map[k] || 0) + 1; });
  return map;
}

export function initShopPage() {
  const grid = qs("#shop-grid");
  const sidebar = qs("#shop-sidebar");
  const toolbar = qs("#shop-toolbar");
  const pagination = qs("#shop-pagination");
  if (!grid) return;

  const params = new URLSearchParams(location.search);
  const state = {
    search: params.get("search") || "",
    categories: params.getAll("category"),
    textures: params.getAll("texture"),
    lengths: params.getAll("length").map(Number),
    densities: params.getAll("density").map(Number),
    laceTypes: params.getAll("lace"),
    colors: params.getAll("color"),
    availability: params.get("availability") || "",
    minPrice: params.get("min") ? Number(params.get("min")) : null,
    maxPrice: params.get("max") ? Number(params.get("max")) : null,
    sort: params.get("sort") || "featured",
    page: Number(params.get("page")) || 1,
  };

  const syncUrl = () => {
    const p = new URLSearchParams();
    if (state.search) p.set("search", state.search);
    state.categories.forEach((v) => p.append("category", v));
    state.textures.forEach((v) => p.append("texture", v));
    state.lengths.forEach((v) => p.append("length", v));
    state.densities.forEach((v) => p.append("density", v));
    state.laceTypes.forEach((v) => p.append("lace", v));
    state.colors.forEach((v) => p.append("color", v));
    if (state.availability) p.set("availability", state.availability);
    if (state.minPrice) p.set("min", state.minPrice);
    if (state.maxPrice) p.set("max", state.maxPrice);
    if (state.sort !== "featured") p.set("sort", state.sort);
    if (state.page > 1) p.set("page", String(state.page));
    history.replaceState(null, "", `${location.pathname}${p.toString() ? `?${p}` : ""}`);
  };

  /* ── Filter panel builder ─────────────────────────────────────────────── */

  const checkList = (name, options, selected, counts = null) => {
    const list = el("div", { class: "check-list" });
    options.forEach((opt) => {
      const value = typeof opt === "number" ? String(opt) : opt;
      const id = `${name}-${value.replace(/[^\w-]/g, "")}`;
      const label = el("label", { for: id });
      const cb = el("input", { type: "checkbox", id, name, value, ...(selected.includes(opt) ? { checked: "" } : {}) });
      cb.addEventListener("change", () => {
        state[name] = cb.checked ? [...selected, opt] : selected.filter((v) => v !== opt);
        state.page = 1;
        refresh();
      });
      label.append(cb, el("span", {}, typeof opt === "number" && name === "lengths" ? `${opt}"` : name === "densities" ? `${opt}%` : opt));
      if (counts) label.appendChild(el("span", { class: "count" }, String(counts[opt] ?? "")));
      list.appendChild(label);
    });
    return list;
  };

  const group = (title, body, open = true) => {
    const g = el("div", { class: "filter-group" });
    const head = el("button", { class: "filter-group__head", type: "button", "aria-expanded": String(open) }, el("span", {}, title));
    head.innerHTML += icon("chevron-down");
    head.addEventListener("click", () => {
      const expanded = head.getAttribute("aria-expanded") === "true";
      head.setAttribute("aria-expanded", String(!expanded));
    });
    const bodyWrap = el("div", { class: "filter-group__body" }, body);
    g.append(head, bodyWrap);
    return g;
  };

  const priceInputs = el("div", { class: "price-inputs" });
  const minIn = el("input", { class: "form-input", type: "number", min: "0", step: "1000", placeholder: "Min ₦", "aria-label": "Minimum price", value: state.minPrice ?? "" });
  const maxIn = el("input", { class: "form-input", type: "number", min: "0", step: "1000", placeholder: "Max ₦", "aria-label": "Maximum price", value: state.maxPrice ?? "" });
  const applyBtn = el("button", { class: "btn btn--gold btn--sm", type: "button" }, "Go");
  applyBtn.addEventListener("click", () => {
    state.minPrice = minIn.value ? Number(minIn.value) : null;
    state.maxPrice = maxIn.value ? Number(maxIn.value) : null;
    state.page = 1;
    refresh();
  });
  priceInputs.append(minIn, el("span", {}, "–"), maxIn, applyBtn);

  const availability = el("div", { class: "check-list", role: "radiogroup", "aria-label": "Availability" });
  [["", "All crowns"], ["in", "In stock only"]].forEach(([val, label]) => {
    const id = `avail-${val || "all"}`;
    const l = el("label", { for: id });
    const radio = el("input", { type: "radio", id, name: "availability", value: val, ...(state.availability === val ? { checked: "" } : {}) });
    radio.addEventListener("change", () => { state.availability = val; state.page = 1; refresh(); });
    l.append(radio, el("span", {}, label));
    availability.appendChild(l);
  });

  const buildPanel = () => {
    const panel = el("div", {});
    panel.append(
      group("Category", checkList("categories", VOCAB.categories, state.categories, countBy((p) => p.category))),
      group("Texture", checkList("textures", VOCAB.textures, state.textures, countBy((p) => p.texture))),
      group("Length", checkList("lengths", VOCAB.lengths, state.lengths, null)),
      group("Density", checkList("densities", VOCAB.densities, state.densities, null)),
      group("Lace Type", checkList("laceTypes", VOCAB.laceTypes, state.laceTypes, null)),
      group("Colour", checkList("colors", VOCAB.colors, state.colors, null)),
      group("Availability", availability),
      group("Price", priceInputs),
    );
    const clear = el("button", { class: "filter-clear", type: "button" }, "Clear all filters");
    clear.addEventListener("click", () => {
      Object.assign(state, {
        search: "", categories: [], textures: [], lengths: [], densities: [], laceTypes: [],
        colors: [], availability: "", minPrice: null, maxPrice: null, sort: "featured", page: 1,
      });
      refresh();
    });
    const wrap = el("div", {}, panel, clear);
    return wrap;
  };

  const renderSidebar = () => {
    if (sidebar) sidebar.replaceChildren(buildPanel());
  };

  /* ── Toolbar ──────────────────────────────────────────────────────────── */

  const renderToolbar = (total) => {
    if (!toolbar) return;
    toolbar.replaceChildren();
    const count = el("p", { class: "toolbar__count" }, el("b", {}, String(total)), ` crown${total === 1 ? "" : "s"}${state.search ? ` for “${state.search}”` : ""}`);

    const right = el("div", { class: "toolbar__right" });
    const filterBtn = el("button", { class: "btn btn--gold btn--sm filter-toggle", type: "button" });
    filterBtn.innerHTML = `${icon("filter")} Filters`;
    filterBtn.addEventListener("click", () => {
      const drawer = openDrawer({ side: "left", title: "Filter Crowns", ariaLabel: "Product filters" });
      drawer.body.appendChild(buildPanel());
      const apply = el("button", { class: "btn btn--primary btn--block" }, `Show ${total} Crowns`);
      apply.addEventListener("click", () => drawer.close());
      drawer.foot.appendChild(apply);
    });
    const sortWrap = el("label", { class: "toolbar__sort", for: "shop-sort" }, "Sort by");
    const sortSel = el("select", { class: "form-select", id: "shop-sort" });
    SORTS.forEach(([val, label]) => {
      const o = el("option", { value: val, ...(state.sort === val ? { selected: "" } : {}) }, label);
      sortSel.appendChild(o);
    });
    sortSel.addEventListener("change", () => { state.sort = sortSel.value; state.page = 1; refresh(); });
    sortWrap.appendChild(sortSel);
    right.append(filterBtn, sortWrap);
    toolbar.append(count, right);
  };

  /* ── Active filter pills ──────────────────────────────────────────────── */

  const renderPills = () => {
    const host = qs("#shop-active");
    if (!host) return;
    const pills = [];
    const mkPill = (label, onRemove) => {
      const pill = el("span", { class: "active-filter" }, label);
      const x = el("button", { type: "button", "aria-label": `Remove filter ${label}` });
      x.innerHTML = icon("close");
      x.addEventListener("click", () => { onRemove(); refresh(); });
      pill.appendChild(x);
      pills.push(pill);
    };
    if (state.search) mkPill(`“${state.search}”`, () => { state.search = ""; });
    state.categories.forEach((v) => mkPill(v, () => { state.categories = state.categories.filter((x) => x !== v); }));
    state.textures.forEach((v) => mkPill(v, () => { state.textures = state.textures.filter((x) => x !== v); }));
    state.lengths.forEach((v) => mkPill(`${v}"`, () => { state.lengths = state.lengths.filter((x) => x !== v); }));
    state.densities.forEach((v) => mkPill(`${v}%`, () => { state.densities = state.densities.filter((x) => x !== v); }));
    state.laceTypes.forEach((v) => mkPill(v, () => { state.laceTypes = state.laceTypes.filter((x) => x !== v); }));
    state.colors.forEach((v) => mkPill(v, () => { state.colors = state.colors.filter((x) => x !== v); }));
    if (state.availability) mkPill("In stock", () => { state.availability = ""; });
    if (state.minPrice) mkPill(`Min ${formatPrice(state.minPrice)}`, () => { state.minPrice = null; });
    if (state.maxPrice) mkPill(`Max ${formatPrice(state.maxPrice)}`, () => { state.maxPrice = null; });
    host.replaceChildren(...pills);
  };

  /* ── Grid + pagination ────────────────────────────────────────────────── */

  const renderGrid = (data) => {
    grid.replaceChildren();
    if (!data.items.length) {
      grid.replaceChildren(emptyState({
        iconName: "search", title: "We couldn't load products matching that.",
        text: "Loosen a filter or two — your crown may be one adjustment away.",
        cta: { route: "shop", label: "Reset & browse all" },
      }));
      return;
    }
    const frag = document.createDocumentFragment();
    data.items.forEach((p, i) => frag.appendChild(productCard(p, { reveal: i < 6 })));
    grid.appendChild(frag);
    initReveal();

    pagination?.replaceChildren();
    if (data.pages > 1 && pagination) {
      const btn = (label, page, opts = {}) => {
        const b = el("button", { class: `pagination__btn${opts.active ? " is-active" : ""}`, type: "button", ...(opts.disabled ? { disabled: "" } : {}), "aria-label": `Page ${page}` }, label);
        if (!opts.disabled && !opts.active) b.addEventListener("click", () => { state.page = page; refresh(); grid.scrollIntoView({ behavior: "smooth", block: "start" }); });
        else if (opts.active) b.setAttribute("aria-current", "page");
        return b;
      };
      const prev = el("button", { class: "pagination__btn", type: "button", ...(data.page === 1 ? { disabled: "" } : {}), "aria-label": "Previous page" });
      prev.innerHTML = icon("chevron-left");
      if (data.page > 1) prev.addEventListener("click", () => { state.page--; refresh(); });
      pagination.append(prev);
      for (let p = 1; p <= data.pages; p++) pagination.append(btn(String(p), p, { active: p === data.page }));
      const next = el("button", { class: "pagination__btn", type: "button", ...(data.page === data.pages ? { disabled: "" } : {}), "aria-label": "Next page" });
      next.innerHTML = icon("chevron-right");
      if (data.page < data.pages) next.addEventListener("click", () => { state.page++; refresh(); });
      pagination.append(next);
    }
  };

  const refresh = async () => {
    syncUrl();
    renderPills();
    renderToolbar("…");
    grid.replaceChildren(productCardSkeleton(9));
    try {
      const data = await Api.products.list({ ...state, perPage: CONFIG.PER_PAGE });
      renderToolbar(data.total);
      renderSidebar();
      renderGrid(data);
    } catch {
      grid.replaceChildren(emptyState({
        iconName: "alert", title: "We couldn't load your products.",
        text: "Something went wrong on our side. Please try again in a moment.",
      }));
    }
  };

  refresh();
}

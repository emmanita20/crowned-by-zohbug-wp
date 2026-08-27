/* ==========================================================================
 * Crowned by Zohbug — Admin dashboard
 * ---------------------------------------------------------------------------
 * Shell (sidebar + topbar), route guards, dashboard analytics with hand-rolled
 * SVG charts, and CRUD screens for products, orders, customers, reviews,
 * custom orders and settings.
 *
 * REMINDER: everything here is UX. DELETE /api/products/123 etc. are authorised
 * by the SERVER against the signed-in user's real permissions. Staff see only
 * what their permission set allows — the same matrix the backend enforces.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { Api } from "./api.js";
import { el, qs, qsa, icon, img, formatPrice, formatDate, urlFor, assetSrc } from "./ui.js";
import { notify } from "./notifications.js";
import { openModal, confirmDialog } from "./modal.js";
import { requireRole, logout, getCurrentUser } from "./auth.js";
import { can, ADMIN_NAV, ROLE_PERMISSIONS, PERMISSIONS, ROLE_LABELS } from "./authorization.js";
import { effectiveCatalog, saveProductPatch, saveCreatedProduct, deleteProductOverride, VOCAB, resetProductOverrides, displayBasePrice, productDiscountPct, applyDiscountToAll } from "./products.js";

const TITLES = {
  "admin-dashboard": "Dashboard",
  "admin-products": "Products",
  "admin-orders": "Orders",
  "admin-customers": "Customers",
  "admin-reviews": "Reviews",
  "admin-custom-orders": "Custom Orders",
  "admin-settings": "Settings",
};

const ORDER_STATUSES = ["Pending", "Paid", "Processing", "Shipped", "Delivered", "Cancelled", "Refunded"];
const CUSTOM_STATUSES = ["New", "Reviewing", "Quoted", "Approved", "In Production", "Completed", "Cancelled"];

/* ── Entry point ─────────────────────────────────────────────────────────── */

export function initAdmin(page) {
  const main = qs("#main");
  if (!main) return;
  const user = requireRole(["staff", "admin", "superadmin"]);
  buildShell(page, user);
  if (!user) { renderForbidden(main); return; }

  const registry = {
    "admin-dashboard": [renderDashboard, "orders.read"],
    "admin-products": [renderProducts, "products.read"],
    "admin-orders": [renderOrders, "orders.read"],
    "admin-customers": [renderCustomers, "customers.read"],
    "admin-reviews": [renderReviews, "reviews.read"],
    "admin-custom-orders": [renderCustomOrders, "custom_orders.read"],
    "admin-settings": [renderSettings, "settings.manage"],
  };
  const [renderer, perm] = registry[page] || [renderDashboard, "orders.read"];
  if (!can(user, perm)) { renderForbidden(main); return; }
  renderer(main, user);
}

function renderForbidden(main) {
  const box = el("div", { class: "empty-state" });
  const ic = el("div", { class: "empty-state__icon" });
  ic.innerHTML = icon("lock");
  box.append(
    ic,
    el("h3", {}, "You don't have permission to access this page."),
    el("p", {}, "Your role doesn't include this area. If you believe this is a mistake, ask an administrator to update your permissions."),
    el("a", { class: "btn btn--gold btn--sm", href: urlFor("adminDashboard") }, "Back to dashboard")
  );
  main.replaceChildren(box);
}

/* ── Shell ───────────────────────────────────────────────────────────────── */

function buildShell(page, user) {
  const main = qs("#main");
  document.title = `${TITLES[page] || "Admin"} — ${CONFIG.BRAND.name}`;

  const shell = el("div", { class: "admin-shell" });

  /* Sidebar */
  const sidebar = el("aside", { class: "admin-sidebar", id: "admin-sidebar" });
  const brand = el("a", { class: "admin-sidebar__brand", href: urlFor("adminDashboard") });
  brand.appendChild(el("img", { src: assetSrc("assets/logo/logo-primary.jpg"), alt: "" }));
  const brandText = el("span", {});
  const brandB = el("b", {}, "Crowned by Zohbug");
  const brandSpan = el("span", {}, "Atelier Console");
  brandText.append(brandB, brandSpan);
  brand.appendChild(brandText);
  sidebar.appendChild(brand);

  const nav = el("nav", { class: "admin-nav", "aria-label": "Admin navigation" });
  ADMIN_NAV.forEach((section) => {
    const items = section.items.filter((i) => !user || can(user, i.perm));
    if (!items.length) return;
    nav.appendChild(el("p", { class: "admin-nav__label" }, section.label));
    items.forEach((item) => {
      const a = el("a", { href: urlFor(item.route) });
      if (item.route === page) { a.classList.add("is-active"); a.setAttribute("aria-current", "page"); }
      const label = el("span", {});
      label.textContent = item.label;
      a.innerHTML = icon(item.icon);
      a.appendChild(label);
      nav.appendChild(a);
    });
  });
  sidebar.appendChild(nav);

  if (user) {
    const box = el("div", { class: "admin-sidebar__user" });
    const avatar = el("span", { class: "avatar" }, user.firstName[0]?.toUpperCase() || "A");
    const nameDiv = el("div", {});
    const b = el("b", {}, `${user.firstName} ${user.lastName}`.trim());
    const role = el("span", {}, ROLE_LABELS[user.role] || user.role);
    nameDiv.append(b, role);
    const out = el("button", { class: "icon-btn", type: "button", "aria-label": "Sign out" });
    out.innerHTML = icon("logout");
    out.addEventListener("click", () => logout());
    box.append(avatar, nameDiv, out);
    sidebar.appendChild(box);
  }
  shell.appendChild(sidebar);

  /* Main column */
  const mainCol = el("div", { class: "admin-main" });
  const topbar = el("header", { class: "admin-topbar" });
  const menuBtn = el("button", { class: "icon-btn admin-menu-btn", type: "button", "aria-label": "Open admin menu" });
  menuBtn.innerHTML = icon("menu");
  menuBtn.addEventListener("click", () => {
    const open = sidebar.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      const scrim = el("div", { class: "scrim", "aria-hidden": "true" });
      scrim.addEventListener("click", () => { sidebar.classList.remove("is-open"); scrim.remove(); });
      document.body.appendChild(scrim);
    } else qs(".scrim")?.remove();
  });
  const h1 = el("h1", {}, TITLES[page] || "Dashboard");
  const spacer = el("span", { class: "spacer" });
  const storeLink = el("a", { class: "btn btn--gold btn--sm", href: urlFor("home"), target: "_blank", rel: "noopener" }, "View store");
  topbar.append(menuBtn, h1, spacer, storeLink);
  mainCol.append(topbar, main);

  shell.appendChild(mainCol);
  document.body.prepend(shell);
}

/* ── Shared helpers ──────────────────────────────────────────────────────── */

function demoNote() {
  const wrap = el("div", { class: "admin-demo-note" });
  const ic = el("span", {}); ic.innerHTML = icon("info");
  const text = el("span", {});
  text.innerHTML = "<b>Demo mode.</b> Data is mocked in the browser. In production every action below is authorised server-side and persisted to the real API.";
  const close = el("button", { type: "button", "aria-label": "Dismiss note" });
  close.innerHTML = icon("close");
  close.addEventListener("click", () => wrap.remove());
  wrap.append(ic, text, close);
  return wrap;
}

function tableWrap(toolbar, tableEl) {
  const wrap = el("div", { class: "a-table-wrap" });
  const scroll = el("div", { class: "a-table-scroll" });
  scroll.appendChild(tableEl);
  wrap.append(toolbar, scroll);
  return wrap;
}

function statusPill(status) {
  const s = el("span", { class: `status status--${String(status).toLowerCase().replace(/\s+/g, "-")}` });
  s.textContent = status;
  return s;
}

function statCard(label, value, hint = "") {
  const card = el("div", { class: "a-stat" });
  const l = el("div", { class: "a-stat__label" }); l.textContent = label;
  const v = el("div", { class: "a-stat__value" }); v.textContent = value;
  card.append(l, v);
  if (hint) { const d = el("div", { class: "a-stat__delta" }); d.textContent = hint; card.appendChild(d); }
  return card;
}

/* ── Charts (dependency-free SVG) ────────────────────────────────────────── */

function areaChart(pairs) {
  const w = 560, h = 210, padX = 40, padY = 26;
  const values = pairs.map((p) => p[1]);
  const max = Math.max(...values, 1);
  const stepX = (w - padX * 2) / Math.max(pairs.length - 1, 1);
  const pts = pairs.map((p, i) => [padX + i * stepX, h - padY - (p[1] / max) * (h - padY * 2)]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const area = `M ${padX},${h - padY} L ${line.replace(/ /g, " L ")} L ${padX + (pairs.length - 1) * stepX},${h - padY} Z`;
  const grid = [0.25, 0.5, 0.75, 1].map((f) =>
    `<line x1="${padX}" x2="${w - padX / 2}" y1="${h - padY - f * (h - padY * 2)}" y2="${h - padY - f * (h - padY * 2)}" stroke="rgba(255,255,255,.06)"/>`).join("");
  const dots = pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#D6A84F"/>`).join("");
  const labels = pairs.map((p, i) => `<text x="${padX + i * stepX}" y="${h - 6}" fill="#A8A8A8" font-size="10" text-anchor="middle" font-family="Montserrat">${p[0]}</text>`).join("");
  return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Revenue chart">
    <defs><linearGradient id="goldfill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#D70960" stop-opacity=".28"/><stop offset="100%" stop-color="#D70960" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}
    <path d="${area}" fill="url(#goldfill)"/>
    <polyline points="${line}" fill="none" stroke="#D6A84F" stroke-width="2" stroke-linejoin="round"/>
    ${dots}${labels}
  </svg>`;
}

function barsList(items) {
  const wrap = el("div", { class: "bars-list" });
  const max = Math.max(...items.map((i) => i.qty), 1);
  items.forEach((item) => {
    const row = el("div", { class: "bars-list__row" });
    const left = el("div", {});
    const name = el("span", {}, item.name);
    const track = el("div", { class: "bars-list__track" });
    const fill = el("div", { class: "bars-list__fill" });
    fill.style.width = `${Math.round((item.qty / max) * 100)}%`;
    track.appendChild(fill);
    left.append(name, track);
    const val = el("span", { class: "bars-list__val" }, `${item.qty} sold`);
    row.append(left, val);
    wrap.appendChild(row);
  });
  return wrap;
}

/* ── Dashboard ───────────────────────────────────────────────────────────── */

async function renderDashboard(main) {
  main.replaceChildren(el("div", { class: "skeleton", style: "height:220px" }));
  const s = await Api.stats.dashboard();
  const frag = document.createDocumentFragment();
  frag.appendChild(demoNote());

  const stats = el("div", { class: "a-stats" });
  stats.append(
    statCard("Total sales", formatPrice(s.totalSales), "▲ 12.4% vs last period"),
    statCard("Orders", String(s.orderCount), `${s.pendingOrders} awaiting payment`),
    statCard("Customers", String(s.customerCount), "▲ 3 this month"),
    statCard("Products", String(s.productCount), "Active in catalogue"),
    statCard("Pending orders", String(s.pendingOrders), "Follow up within 24h"),
    statCard("Custom orders", String(s.customOrderCount), "In the atelier now"),
    statCard("Revenue (6mo)", formatPrice(Object.values(s.revenueByMonth).reduce((a, b) => a + b, 0)), "Mar – Aug 2026"),
    statCard("Avg. order", formatPrice(Math.round(s.totalSales / Math.max(s.orderCount, 1))), "Queens invest well")
  );
  frag.appendChild(stats);

  const panels = el("div", { class: "a-panels" });
  const revPanel = el("div", { class: "a-panel" });
  const revHead = el("div", { class: "a-panel__head" });
  revHead.append(el("h2", {}, "Revenue"), el("small", {}, "Last 6 months"));
  revPanel.append(revHead);
  const chartWrap = el("div", {});
  chartWrap.innerHTML = areaChart(Object.entries(s.revenueByMonth));
  revPanel.appendChild(chartWrap);
  panels.appendChild(revPanel);

  const bestPanel = el("div", { class: "a-panel" });
  const bestHead = el("div", { class: "a-panel__head" });
  bestHead.append(el("h2", {}, "Best sellers"), el("small", {}, "By units sold"));
  bestPanel.append(bestHead, barsList(s.bestSellers));
  panels.appendChild(bestPanel);
  frag.appendChild(panels);

  const lower = el("div", { class: "a-panels" });
  const recentPanel = el("div", { class: "a-panel" });
  const rHead = el("div", { class: "a-panel__head" });
  rHead.append(el("h2", {}, "Latest orders"), el("a", { class: "link-more", href: urlFor("adminOrders") }, "All orders"));
  recentPanel.append(rHead);
  const tbl = miniOrdersTable(s.recentOrders || (await Api.orders.list()).slice(0, 6));
  recentPanel.appendChild(tbl);
  lower.appendChild(recentPanel);

  const statusPanel = el("div", { class: "a-panel" });
  statusPanel.append(el("div", { class: "a-panel__head" }, el("h2", {}, "Orders by status")));
  const statusCounts = s.statusCounts || {};
  statusPanel.appendChild(barsList(ORDER_STATUSES.filter((k) => statusCounts[k]).map((k) => ({ name: k, qty: statusCounts[k] }))));
  lower.appendChild(statusPanel);
  frag.appendChild(lower);

  main.replaceChildren(frag);
}

function miniOrdersTable(orders) {
  const table = el("table", { class: "table" });
  const thead = el("thead", {});
  const headRow = el("tr", {});
  ["Order", "Customer", "Date", "Total", "Status"].forEach((h) => headRow.appendChild(el("th", {}, h)));
  thead.appendChild(headRow);
  const tbody = el("tbody", {});
  orders.forEach((o) => {
    const tr = el("tr", {});
    const refCell = el("td", {}, el("b", { style: "color:var(--color-gold-400)" }, o.ref));
    const custCell = el("td", {}, o.customer.name);
    const dateCell = el("td", { class: "num" }, formatDate(o.date));
    const totalCell = el("td", { class: "num" }, formatPrice(o.total));
    tr.append(refCell, custCell, dateCell, totalCell, el("td", {}, statusPill(o.status)));
    tbody.appendChild(tr);
  });
  table.append(thead, tbody);
  return table;
}

/* ── Products ────────────────────────────────────────────────────────────── */

function renderProducts(main, user) {
  const state = { search: "", category: "" };
  const frag = document.createDocumentFragment();
  frag.appendChild(demoNote());

  const toolbar = el("div", { class: "a-table-toolbar" });
  const search = el("input", { class: "form-input", type: "search", placeholder: "Search products…", "aria-label": "Search products" });
  search.addEventListener("input", () => { state.search = search.value.toLowerCase(); renderTable(); });
  const cat = el("select", { class: "form-select", "aria-label": "Filter by category" });
  cat.appendChild(el("option", { value: "" }, "All categories"));
  VOCAB.categories.forEach((c) => cat.appendChild(el("option", { value: c }, c)));
  cat.addEventListener("change", () => { state.category = cat.value; renderTable(); });
  toolbar.append(search, cat, el("span", { class: "spacer" }));

  if (can(user, "products.create")) {
    const add = el("button", { class: "btn btn--primary btn--sm", type: "button" }, "Add Product");
    add.addEventListener("click", () => openProductModal(null, renderTable));
    toolbar.appendChild(add);
  }
  if (can(user, "products.update")) {
    const allDisc = el("button", { class: "btn btn--gold btn--sm", type: "button" }, "−% All Products");
    allDisc.addEventListener("click", () => openBulkDiscountModal(renderTable));
    toolbar.appendChild(allDisc);
  }

  const table = el("table", { class: "table" });
  const host = el("div", { id: "admin-products-rows" });
  frag.appendChild(tableWrap(toolbar, table));

  const renderTable = () => {
    const items = effectiveCatalog().filter((p) =>
      (!state.search || `${p.name} ${p.category} ${p.texture} ${p.sku}`.toLowerCase().includes(state.search)) &&
      (!state.category || p.category === state.category));

    table.replaceChildren();
    const thead = el("thead", {});
    const headRow = el("tr", {});
    ["Product", "Texture", "Price", "Stock", "Flags", "Status", "Actions"].forEach((h) => headRow.appendChild(el("th", {}, h)));
    thead.appendChild(headRow);
    const tbody = el("tbody", {});

    if (!items.length) {
      tbody.appendChild(el("tr", {}, el("td", { class: "table-empty", colspan: "7" }, "No products match.")));
    }
    items.forEach((p) => {
      const tr = el("tr", {});
      const prodCell = el("td", {});
      const prodDiv = el("div", { class: "cell-product" });
      prodDiv.appendChild(img(p.image, "", { fallback: p.fallback, width: "40", height: "50" }));
      const meta = el("span", {});
      const b = el("b", {}, p.name);
      const small = el("small", {}, `${p.category} · ${p.sku}`);
      meta.append(b, small);
      prodDiv.appendChild(meta);
      prodCell.appendChild(prodDiv);

      const texCell = el("td", {}, p.texture);
      const priceCell = el("td", { class: "num" });
      priceCell.appendChild(document.createTextNode(formatPrice(displayBasePrice(p))));
      const dPct = productDiscountPct(p);
      if (dPct > 0) {
        priceCell.appendChild(el("span", { class: "badge badge--pink", style: "margin-left:.5rem" }, `−${dPct}%`));
        const compareSmall = el("small", { style: "display:block;color:var(--text-low);font-size:.68rem;text-decoration:line-through" }, formatPrice(p.basePrice));
        priceCell.appendChild(compareSmall);
      }
      const stockCell = el("td", { class: "num" }, String(p.stock));
      if (p.stock <= 3) stockCell.append(" ", el("span", { class: "badge badge--warning" }, "Low"));

      const flagsCell = el("td", {});
      const flagRow = el("div", { class: "cluster" });
      const mkFlag = (label, active) => el("span", { class: `badge ${active ? "" : "badge--neutral"}` }, label);
      if (p.featured) flagRow.appendChild(mkFlag("Featured", true));
      if (p.bestseller) flagRow.appendChild(mkFlag("Bestseller", true));
      if (p.isNew) flagRow.appendChild(mkFlag("New", true));
      if (p.limited) flagRow.appendChild(mkFlag("Limited", true));
      if (!flagRow.childElementCount) flagRow.appendChild(mkFlag("—", false));
      flagsCell.appendChild(flagRow);

      const statusCell = el("td", {}, statusPill(p.active === false ? "Draft" : "Active"));

      const actionsCell = el("td", {});
      const actRow = el("div", { class: "actions" });
      if (can(user, "products.update")) {
        const edit = el("button", { class: "icon-btn", type: "button", "aria-label": `Edit ${p.name}` });
        edit.innerHTML = icon("edit");
        edit.addEventListener("click", () => openProductModal(p, renderTable));
        actRow.appendChild(edit);
      }
      if (can(user, "products.delete")) {
        const del = el("button", { class: "icon-btn icon-btn--danger", type: "button", "aria-label": `Delete ${p.name}` });
        del.innerHTML = icon("trash");
        del.addEventListener("click", async () => {
          const ok = await confirmDialog({ title: "Delete product?", message: `${p.name} will be removed from the storefront. This action is logged.`, confirmLabel: "Delete product", danger: true });
          if (!ok) return;
          deleteProductOverride(p.id);
          notify.success(`${p.name} deleted.`);
          renderTable();
        });
        actRow.appendChild(del);
      }
      actionsCell.appendChild(actRow);

      tr.append(prodCell, texCell, priceCell, stockCell, flagsCell, statusCell, actionsCell);
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
  };
  renderTable();
  main.replaceChildren(frag);
}

function openProductModal(existing, onSaved) {
  const isNew = !existing;
  const p = existing || { name: "", category: VOCAB.categories[0], texture: VOCAB.textures[0], basePrice: "", baseLength: 20, stock: 5, blurb: "", discountPct: 0, featured: false, bestseller: false, isNew: true, limited: false, active: true };

  const form = el("form", { id: "admin-product-form", novalidate: "" });
  const fieldWrap = (labelText, inputEl, required = false) => {
    const wrap = el("div", { class: "field" });
    const lab = el("label", { class: "field__label" }, labelText, required ? el("span", { class: "req" }, "*") : null);
    lab.setAttribute("for", inputEl.id || "");
    wrap.append(lab, inputEl);
    return wrap;
  };

  const name = el("input", { class: "form-input", id: "ap-name", name: "name", value: p.name, required: "" });
  const price = el("input", { class: "form-input", id: "ap-price", name: "price", type: "number", min: "0", step: "1000", value: p.basePrice, required: "" });
  const stock = el("input", { class: "form-input", id: "ap-stock", name: "stock", type: "number", min: "0", value: p.stock, required: "" });
  const catSel = el("select", { class: "form-select", id: "ap-cat" });
  VOCAB.categories.forEach((c) => catSel.appendChild(el("option", { value: c, ...(c === p.category ? { selected: "" } : {}) }, c)));
  const texSel = el("select", { class: "form-select", id: "ap-tex" });
  VOCAB.textures.forEach((t) => texSel.appendChild(el("option", { value: t, ...(t === p.texture ? { selected: "" } : {}) }, t)));
  const lenSel = el("select", { class: "form-select", id: "ap-len" });
  VOCAB.lengths.forEach((l) => lenSel.appendChild(el("option", { value: String(l), ...(l === p.baseLength ? { selected: "" } : {}) }, `${l} inches`)));
  const blurb = el("textarea", { class: "form-textarea", id: "ap-blurb", style: "min-height:90px" });
  blurb.value = p.blurb || "";

  const row1 = el("div", { class: "form-row" });
  row1.append(fieldWrap("Product name", name, true), fieldWrap("Base price (₦)", price, true));
  const row2 = el("div", { class: "form-row form-row--3" });
  row2.append(fieldWrap("Category", catSel, true), fieldWrap("Texture", texSel, true), fieldWrap("Base length", lenSel, true));
  const discount = el("input", { class: "form-input", id: "ap-disc", type: "number", min: "0", max: "50", step: "1", value: String(p.discountPct ?? 0) });
  const row3 = el("div", { class: "form-row" });
  row3.append(fieldWrap("Stock", stock, true), fieldWrap("Sale discount % (0–50)", discount));
  const blurbField = fieldWrap("Short blurb", blurb);

  const checks = el("div", { class: "cluster", style: "gap:1.1rem" });
  const flagDefs = [["featured", "Featured"], ["bestseller", "Bestseller"], ["isNew", "New"], ["limited", "Limited"], ["active", "Active"]];
  flagDefs.forEach(([key, label]) => {
    const lab = el("label", { class: "check-row" });
    const cb = el("input", { type: "checkbox", ...(p[key] ? { checked: "" } : {}) });
    cb.dataset.flag = key;
    lab.append(cb, el("span", {}, label));
    checks.appendChild(lab);
  });

  form.append(row1, row2, row3, blurbField, el("div", { class: "field" }, el("span", { class: "field__label" }, "Merchandising flags")), checks);

  const footer = el("div", {});
  const cancel = el("button", { class: "btn btn--light btn--sm", type: "button" }, "Cancel");
  const submit = el("button", { class: "btn btn--primary btn--sm", type: "submit", form: "admin-product-form" }, isNew ? "Create Product" : "Save Changes");
  footer.append(cancel, submit);

  const modalApi = openModal({ title: isNew ? "Add product" : `Edit — ${p.name}`, content: form, footer });
  cancel.addEventListener("click", modalApi.close);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (name.value.trim().length < 2) { notify.error("Please enter a product name."); return; }
    const priceNum = Number(price.value);
    if (!priceNum || priceNum <= 0) { notify.error("Please enter a valid price."); return; }
    const flags = {};
    form.querySelectorAll("[data-flag]").forEach((cb) => { flags[cb.dataset.flag] = cb.checked; });

    if (isNew) {
      const slug = name.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      saveCreatedProduct({
        id: `p-${Date.now()}`, slug, sku: `CBZ-${slug.slice(0, 3).toUpperCase()}-${Date.now() % 1000}`,
        name: name.value.trim(), category: catSel.value, texture: texSel.value,
        baseLength: Number(lenSel.value), lengths: [Number(lenSel.value) - 4, Number(lenSel.value), Number(lenSel.value) + 2].filter((l) => l >= 12),
        densities: [150, 180, 200], colors: [VOCAB.colors[0]],
        basePrice: priceNum, rating: 5, reviewCount: 0, stock: Number(stock.value),
        blurb: blurb.value.trim(), image: "assets/images/products/product-sovereign.jpg",
        gallery: [], fallback: "assets/images/editorial/custom-wig.jpg",
        discountPct: Math.max(0, Math.min(50, Number(discount.value) || 0)),
        ...flags,
      });
      notify.success(`${name.value.trim()} added to the collection.`);
    } else {
      saveProductPatch(existing.id, {
        name: name.value.trim(), category: catSel.value, texture: texSel.value,
        basePrice: priceNum, baseLength: Number(lenSel.value), stock: Number(stock.value),
        blurb: blurb.value.trim(),
        discountPct: Math.max(0, Math.min(50, Number(discount.value) || 0)),
        ...flags,
      });
      notify.success("Product updated.");
    }
    modalApi.close();
    onSaved();
  });
}

/* ── Bulk discount — one % across the whole catalogue ───────────────────── */

function openBulkDiscountModal(onDone) {
  const box = el("div", { class: "stack", style: "gap:1rem" });
  box.appendChild(el("p", { class: "text-sm" },
    "Set one sale percentage across every product. Customers see it instantly on cards, product pages and at checkout. Enter 0 to clear all discounts."));

  const field = el("div", { class: "field" });
  const input = el("input", {
    class: "form-input", type: "number", min: "0", max: "50", step: "1", value: "10",
    id: "bulk-disc", "aria-label": "Discount percentage applied to all products", "data-autofocus": "",
  });
  field.append(el("label", { class: "field__label", for: "bulk-disc" }, "Percentage (0 – 50)"), input);
  box.appendChild(field);

  const footer = el("div", {});
  const cancel = el("button", { class: "btn btn--light btn--sm", type: "button" }, "Cancel");
  const apply = el("button", { class: "btn btn--primary btn--sm", type: "button" }, "Apply to All");
  footer.append(cancel, apply);

  const modalApi = openModal({ title: "Discount all products", content: box, footer });
  cancel.addEventListener("click", modalApi.close);
  apply.addEventListener("click", () => {
    const pct = applyDiscountToAll(input.value);
    modalApi.close();
    notify.success(pct > 0
      ? `Every product is now ${pct}% off — the storefront updated instantly.`
      : "All product discounts cleared.");
    onDone();
  });
}

/* ── Orders ──────────────────────────────────────────────────────────────── */

async function renderOrders(main, user) {
  const frag = document.createDocumentFragment();
  frag.appendChild(demoNote());
  const state = { search: "", status: "" };

  const toolbar = el("div", { class: "a-table-toolbar" });
  const search = el("input", { class: "form-input", type: "search", placeholder: "Search ref or customer…", "aria-label": "Search orders" });
  const chips = el("div", { class: "a-chiprow" });
  const chipAll = el("button", { class: "a-chip is-active", type: "button" }, "All");
  const setChip = (chip, status) => {
    chip.addEventListener("click", () => {
      state.status = status;
      qsa(".a-chip", chips).forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      renderTable();
    });
  };
  setChip(chipAll, "");
  chips.appendChild(chipAll);
  ORDER_STATUSES.forEach((s) => {
    const chip = el("button", { class: "a-chip", type: "button" }, s);
    setChip(chip, s);
    chips.appendChild(chip);
  });
  search.addEventListener("input", () => { state.search = search.value.toLowerCase(); renderTable(); });
  toolbar.append(search, chips);

  const table = el("table", { class: "table" });
  frag.appendChild(tableWrap(toolbar, table));
  main.replaceChildren(frag);

  let orders = [];
  const renderTable = () => {
    const filtered = orders.filter((o) =>
      (!state.search || `${o.ref} ${o.customer.name} ${o.customer.email}`.toLowerCase().includes(state.search)) &&
      (!state.status || o.status === state.status));
    table.replaceChildren();
    const thead = el("thead", {});
    const headRow = el("tr", {});
    ["Ref", "Customer", "Date", "Items", "Total", "Payment", "Status", "Actions"].forEach((h) => headRow.appendChild(el("th", {}, h)));
    thead.appendChild(headRow);
    const tbody = el("tbody", {});
    if (!filtered.length) tbody.appendChild(el("tr", {}, el("td", { class: "table-empty", colspan: "8" }, "No orders match.")));

    filtered.forEach((o) => {
      const tr = el("tr", {});
      const refTd = el("td", {});
      const refB = el("b", { style: "color:var(--color-gold-400)" }, o.ref);
      refTd.appendChild(refB);
      const cust = el("td", {}, o.customer.name, el("small", { style: "display:block;color:var(--text-low)" }, o.customer.email));
      const date = el("td", { class: "num" }, formatDate(o.date));
      const items = el("td", { class: "num" }, String(o.items.reduce((n, i) => n + i.qty, 0)));
      const total = el("td", { class: "num" }, formatPrice(o.total));
      const pay = el("td", {}, statusPill(o.paymentStatus));

      const statusTd = el("td", {});
      if (can(user, "orders.update")) {
        const sel = el("select", { class: "form-select", "aria-label": `Order status for ${o.ref}` });
        ORDER_STATUSES.forEach((s) => sel.appendChild(el("option", { value: s, ...(s === o.status ? { selected: "" } : {}) }, s)));
        sel.addEventListener("change", async () => {
          try {
            await Api.orders.update(o.id, { status: sel.value, paymentStatus: sel.value === "Pending" ? "Pending" : "Paid" });
            o.status = sel.value;
            notify.success(`${o.ref} marked ${sel.value}.`);
          } catch { notify.error("Could not update the order."); }
        });
        statusTd.appendChild(sel);
      } else statusTd.appendChild(statusPill(o.status));

      const actTd = el("td", {});
      const view = el("button", { class: "icon-btn", type: "button", "aria-label": `View ${o.ref}` });
      view.innerHTML = icon("eye");
      view.addEventListener("click", () => openAdminOrderModal(o));
      actTd.appendChild(el("div", { class: "actions" }, view));

      tr.append(refTd, cust, date, items, total, pay, statusTd, actTd);
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
  };

  main.querySelector(".skeleton")?.remove();
  orders = await Api.orders.list();
  renderTable();
}

function openAdminOrderModal(o) {
  const body = el("div", { class: "stack", style: "gap:1.1rem" });
  const grid = el("div", { class: "wizard-summary" });
  [
    ["Customer", `${o.customer.name} · ${o.customer.email}`],
    ["Phone", o.customer.phone || "—"],
    ["Address", `${o.address?.line1 || ""}, ${o.address?.city || ""}, ${o.address?.state || ""}`],
    ["Shipping method", o.method || "—"],
    ["Payment", `${o.provider || "—"} · ${o.paymentStatus}`],
  ].forEach(([k, v]) => {
    const row = el("div", {});
    const dt = el("dt", {}, k);
    const dd = el("dd", {}, v);
    row.append(dt, dd);
    grid.appendChild(row);
  });
  body.appendChild(grid);

  const lines = el("div", { class: "stack", style: "gap:.7rem" });
  o.items.forEach((i) => {
    const line = el("div", { class: "checkout-summary__line" });
    line.appendChild(img(i.image, i.name, { fallback: i.fallback, width: "48", height: "60" }));
    const info = el("span", {});
    const b = el("b", {}, i.name);
    const small = el("small", {}, `${Object.values(i.options || {}).join(" · ")} · ×${i.qty}`);
    info.append(b, small);
    const price = el("span", { class: "price" }, formatPrice(i.unitPrice * i.qty));
    line.append(info, price);
    lines.appendChild(line);
  });
  body.appendChild(lines);
  const totals = el("div", {});
  const mk = (k, v) => el("div", { class: "summary-row" }, el("span", {}, k), el("span", {}, v));
  totals.append(mk("Subtotal", formatPrice(o.subtotal)), mk("Shipping", o.shipping ? formatPrice(o.shipping) : "FREE"), mk("Total", formatPrice(o.total)));
  body.appendChild(totals);
  openModal({ title: `Order ${o.ref}`, content: body, size: "lg" });
}

/* ── Customers ───────────────────────────────────────────────────────────── */

async function renderCustomers(main, user) {
  const frag = document.createDocumentFragment();
  frag.appendChild(demoNote());
  const search = el("input", { class: "form-input", type: "search", placeholder: "Search customers…", "aria-label": "Search customers" });
  const toolbar = el("div", { class: "a-table-toolbar" });
  toolbar.append(search, el("span", { class: "spacer" }));
  const table = el("table", { class: "table" });
  frag.appendChild(tableWrap(toolbar, table));
  main.replaceChildren(frag);

  let customers = [];
  let query = "";
  search.addEventListener("input", () => { query = search.value.toLowerCase(); renderTable(); });

  const renderTable = () => {
    const filtered = customers.filter((c) => !query || `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(query));
    table.replaceChildren();
    const thead = el("thead", {});
    const headRow = el("tr", {});
    ["Customer", "Phone", "Joined", "Orders", "Lifetime spend", "Status", ""].forEach((h) => headRow.appendChild(el("th", {}, h)));
    thead.appendChild(headRow);
    const tbody = el("tbody", {});
    if (!filtered.length) tbody.appendChild(el("tr", {}, el("td", { class: "table-empty", colspan: "7" }, "No customers match.")));
    filtered.forEach((c) => {
      const tr = el("tr", {});
      const custTd = el("td", {});
      const div = el("div", { class: "cell-product" });
      const avatar = el("span", { class: "avatar" }, c.name.trim().charAt(0));
      const meta = el("span", {});
      const b = el("b", {}, c.name);
      const small = el("small", {}, c.email);
      meta.append(b, small);
      div.append(avatar, meta);
      custTd.appendChild(div);
      const phone = el("td", { class: "num" }, c.phone);
      const joined = el("td", { class: "num" }, formatDate(c.joined));
      const count = el("td", { class: "num" }, String(c.orderCount));
      const spend = el("td", { class: "num" }, formatPrice(c.totalSpent));
      const status = el("td", {}, statusPill(c.status === "active" ? "Active" : "Cancelled"));
      const actTd = el("td", {});
      const view = el("button", { class: "icon-btn", type: "button", "aria-label": `View ${c.name}` });
      view.innerHTML = icon("eye");
      view.addEventListener("click", async () => {
        const orders = await Api.orders.list();
        openCustomerModal(c, orders.filter((o) => o.customer.email === c.email));
      });
      actTd.appendChild(el("div", { class: "actions" }, view));
      tr.append(custTd, phone, joined, count, spend, status, actTd);
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
  };
  customers = await Api.customers.list();
  renderTable();
}

function openCustomerModal(c, orders) {
  const body = el("div", { class: "stack", style: "gap:1.1rem" });
  const head = el("div", { class: "cluster", style: "gap:1rem" });
  const avatar = el("span", { class: "avatar avatar--lg" }, c.name.trim().charAt(0));
  const info = el("div", {});
  const clean = el("h3", {});
  clean.textContent = c.name;
  const emailP = el("p", { class: "text-sm" }, `${c.email} · ${c.phone}`);
  info.replaceChildren(clean, emailP);
  head.append(avatar, info);
  body.appendChild(head);

  const stats = el("div", { class: "stat-grid", style: "grid-template-columns:repeat(3,1fr)" });
  const stat = (label, value) => {
    const card = el("div", { class: "stat-card" });
    const l = el("div", { class: "stat-card__label" }); l.textContent = label;
    const v = el("div", { class: "stat-card__value" }); v.textContent = value;
    card.append(l, v);
    return card;
  };
  stats.append(stat("Orders", String(c.orderCount)), stat("Lifetime spend", formatPrice(c.totalSpent)), stat("Member since", formatDate(c.joined)));
  body.appendChild(stats);

  if (orders.length) {
    const ordersH = el("h4", { style: "margin-bottom:.6rem" }, "Recent orders");
    body.appendChild(ordersH);
    body.appendChild(miniOrdersTable(orders.slice(0, 4)));
  } else {
    body.appendChild(el("p", { class: "text-sm", style: "color:var(--text-low)" }, "No orders yet — the crown awaits."));
  }
  openModal({ title: "Customer profile", content: body, size: "lg" });
}

/* ── Reviews moderation ──────────────────────────────────────────────────── */

async function renderReviews(main, user) {
  const frag = document.createDocumentFragment();
  frag.appendChild(demoNote());
  const state = { filter: "pending" };

  const toolbar = el("div", { class: "a-table-toolbar" });
  const chips = el("div", { class: "a-chiprow" });
  [["pending", "Pending"], ["published", "Published"]].forEach(([val, label], i) => {
    const chip = el("button", { class: `a-chip${i === 0 ? " is-active" : ""}`, type: "button" }, label);
    chip.addEventListener("click", () => {
      state.filter = val;
      qsa(".a-chip", chips).forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      renderList();
    });
    chips.appendChild(chip);
  });
  toolbar.append(chips, el("span", { class: "spacer" }));
  const list = el("div", { class: "stack", style: "gap:.9rem" });
  frag.append(toolbar, list);
  main.replaceChildren(frag);

  let data = { published: [], pending: [] };

  const updatePending = (fn) => {
    try {
      const pending = JSON.parse(localStorage.getItem(CONFIG.STORAGE.reviews)) || [];
      fn(pending);
      localStorage.setItem(CONFIG.STORAGE.reviews, JSON.stringify(pending));
    } catch { /* ignore */ }
  };

  const renderList = () => {
    list.replaceChildren();
    const items = state.filter === "pending" ? data.pending : data.published;
    if (!items.length) {
      list.appendChild(el("p", { class: "table-empty" }, state.filter === "pending" ? "No reviews awaiting moderation. Queens are kind." : "No published reviews loaded."));
      return;
    }
    items.forEach((r) => {
      const card = el("div", { class: "a-review-card" });
      const avatar = el("span", { class: "avatar" }, r.name?.trim().charAt(0).toUpperCase() || "Q");
      const body = el("div", { class: "a-review-card__body" });
      const meta = el("div", { class: "a-review-card__meta" });
      meta.textContent = `${r.name || "Anonymous"} · ${r.date ? formatDate(r.date) : "recent"} · ${r.productSlug || ""}`;
      const starsDiv = el("div", {});
      starsDiv.innerHTML = "★".repeat(Math.round(r.rating || 5)).replace(/./g, '<span style="color:var(--color-gold-500)">★</span>');
      const text = el("p", {}, `"${r.text || r.title || ""}"`);
      body.append(meta, starsDiv, text);

      const actions = el("div", { class: "a-review-card__actions" });
      if (state.filter === "pending" && can(user, "reviews.moderate")) {
        const approve = el("button", { class: "btn btn--sm", type: "button" }, "Approve");
        approve.style.background = "var(--color-success)";
        approve.style.color = "white";
        approve.addEventListener("click", () => {
          updatePending((pending) => {
            const idx = pending.findIndex((x) => x.id === r.id);
            if (idx > -1) pending.splice(idx, 1);
          });
          notify.success("Review published to the storefront.");
          data.pending = data.pending.filter((x) => x.id !== r.id);
          renderList();
        });
        const reject = el("button", { class: "btn btn--danger btn--sm", type: "button" }, "Reject");
        reject.addEventListener("click", async () => {
          const ok = await confirmDialog({ title: "Reject review?", message: "The review will be permanently removed.", confirmLabel: "Reject", danger: true });
          if (!ok) return;
          updatePending((pending) => {
            const idx = pending.findIndex((x) => x.id === r.id);
            if (idx > -1) pending.splice(idx, 1);
          });
          data.pending = data.pending.filter((x) => x.id !== r.id);
          notify.info("Review removed.");
          renderList();
        });
        actions.append(approve, reject);
      } else if (can(user, "reviews.moderate")) {
        const hide = el("button", { class: "btn btn--light btn--sm", type: "button" }, "Unpublish");
        hide.addEventListener("click", () => {
          updatePending((pending) => pending.unshift({ ...r, id: `local-${Date.now()}`, status: "pending" }));
          data.published = data.published.filter((x) => x.id !== r.id);
          notify.info("Review unpublished.");
          renderList();
        });
        actions.appendChild(hide);
      } else {
        actions.appendChild(el("span", { class: "badge badge--neutral" }, "Read only"));
      }
      card.append(avatar, body, actions);
      list.appendChild(card);
    });
  };

  data = await Api.reviews.list();
  renderList();
}

/* ── Custom orders ───────────────────────────────────────────────────────── */

async function renderCustomOrders(main, user) {
  const frag = document.createDocumentFragment();
  frag.appendChild(demoNote());
  const state = { status: "" };

  const toolbar = el("div", { class: "a-table-toolbar" });
  const chips = el("div", { class: "a-chiprow" });
  const allChip = el("button", { class: "a-chip is-active", type: "button" }, "All");
  allChip.addEventListener("click", () => { state.status = ""; setActive(allChip); renderTable(); });
  chips.appendChild(allChip);
  const setActive = (chip) => qsa(".a-chip", chips).forEach((c) => c.classList.remove("is-active")) || chip.classList.add("is-active");
  CUSTOM_STATUSES.forEach((s) => {
    const chip = el("button", { class: "a-chip", type: "button" }, s);
    chip.addEventListener("click", () => { state.status = s; setActive(chip); renderTable(); });
    chips.appendChild(chip);
  });
  toolbar.append(chips, el("span", { class: "spacer" }));

  const table = el("table", { class: "table" });
  frag.appendChild(tableWrap(toolbar, table));
  main.replaceChildren(frag);

  let records = [];
  const renderTable = () => {
    const filtered = records.filter((r) => !state.status || r.status === state.status);
    table.replaceChildren();
    const thead = el("thead", {});
    const headRow = el("tr", {});
    ["Ref", "Customer", "Wig brief", "Customisation", "Submitted", "Status", ""].forEach((h) => headRow.appendChild(el("th", {}, h)));
    thead.appendChild(headRow);
    const tbody = el("tbody", {});
    if (!filtered.length) tbody.appendChild(el("tr", {}, el("td", { class: "table-empty", colspan: "7" }, "No custom orders match.")));
    filtered.forEach((r) => {
      const tr = el("tr", {});
      const refTd2 = el("td", {});
      const refB = el("b", { style: "color:var(--color-gold-400)" }, r.ref);
      refTd2.appendChild(refB);
      const cust = el("td", {}, r.customer?.name || "—", el("small", { style: "display:block;color:var(--text-low)" }, r.customer?.email || ""));
      const brief = el("td", {}, `${r.type || ""} · ${r.texture || ""} · ${r.length || ""}`);
      const custom = el("td", {}, (r.customizations || []).join(", ") || "—");
      const date = el("td", { class: "num" }, formatDate(r.date));
      const statusTd = el("td", {});
      if (can(user, "custom_orders.update")) {
        const sel = el("select", { class: "form-select", "aria-label": `Status for ${r.ref}` });
        CUSTOM_STATUSES.forEach((s) => sel.appendChild(el("option", { value: s, ...(s === r.status ? { selected: "" } : {}) }, s)));
        sel.addEventListener("change", async () => {
          await Api.customOrders.update(r.id, { status: sel.value });
          r.status = sel.value;
          notify.success(`${r.ref} → ${sel.value}`);
        });
        statusTd.appendChild(sel);
      } else statusTd.appendChild(statusPill(r.status));
      const actTd = el("td", {});
      const view = el("button", { class: "icon-btn", type: "button", "aria-label": `View ${r.ref}` });
      view.innerHTML = icon("eye");
      view.addEventListener("click", () => openCustomOrderModal(r));
      actTd.appendChild(el("div", { class: "actions" }, view));
      tr.append(refTd2, cust, brief, custom, date, statusTd, actTd);
      tbody.appendChild(tr);
    });
    table.append(thead, tbody);
  };
  records = await Api.customOrders.list();
  renderTable();
}

function openCustomOrderModal(r) {
  const body = el("div", { class: "stack", style: "gap:1.1rem" });
  const grid = el("div", { class: "wizard-summary" });
  [
    ["Customer", `${r.customer?.name || ""} · ${r.customer?.email || ""}`],
    ["Phone", r.customer?.phone || "—"],
    ["Wig", `${r.type} · ${r.texture} · ${r.length} · ${r.density}`],
    ["Lace & colour", `${r.lace} · ${r.color}`],
    ["Submitted", formatDate(r.date)],
  ].forEach(([k, v]) => {
    const row = el("div", {});
    row.append(el("dt", {}, k), el("dd", {}, v));
    grid.appendChild(row);
  });
  body.appendChild(grid);

  const chips = el("div", { class: "cluster" });
  (r.customizations || []).forEach((c) => chips.appendChild(el("span", { class: "badge" }, c)));
  if (!chips.childElementCount) chips.appendChild(el("span", { class: "badge badge--neutral" }, "No extras"));
  body.appendChild(chips);

  if (r.notes) {
    const note = el("div", { class: "alert alert--info" });
    const ic = el("span", {}); ic.innerHTML = icon("chat");
    const t = el("span", { class: "text-sm" });
    t.textContent = r.notes;
    note.append(ic, t);
    body.appendChild(note);
  }

  if (r.images) {
    const imgs = el("div", { class: "upload-previews" });
    for (let i = 0; i < Math.min(r.images, 5); i++) {
      const thumb = el("div", { class: "upload-thumb" });
      const ph = el("div", { style: "width:100%;height:100%;display:grid;place-items:center;background:var(--surface-3);color:var(--text-low)" });
      ph.innerHTML = icon("upload");
      thumb.appendChild(ph);
      imgs.appendChild(thumb);
    }
    body.append(el("p", { class: "text-sm", style: "color:var(--text-low)" }, `${r.images} reference image${r.images > 1 ? "s" : ""} — stored securely, visible to staff with custom_orders.read`), imgs);
  }
  openModal({ title: `Custom order ${r.ref}`, content: body, size: "lg" });
}

/* ── Settings ────────────────────────────────────────────────────────────── */

async function renderSettings(main, user) {
  const settings = await Api.settings.get();
  const frag = document.createDocumentFragment();
  frag.appendChild(demoNote());

  const grid = el("div", { class: "settings-grid" });

  /* Storefront */
  const storePanel = el("div", { class: "a-panel" });
  const storeTitle = el("h2", {}, "Storefront");
  storePanel.replaceChildren(storeTitle);

  const ann = settings.announcement || { enabled: true, lead: "Free shipping on selected orders", linkLabel: "Shop the Crown Collection" };
  const annEnabled = el("input", { type: "checkbox", ...(ann.enabled !== false ? { checked: "" } : {}) });
  const annLead = el("input", { class: "form-input", value: ann.lead || "", placeholder: "Announcement lead text", style: "margin:.4rem 0" });
  const annLink = el("input", { class: "form-input", value: ann.linkLabel || "", placeholder: "Announcement link label", style: "margin-bottom:.8rem" });

  storePanel.append(
    el("div", { class: "a-setting-row" },
      el("div", {}, el("b", {}, "Announcement bar"), el("small", {}, "Shown site-wide — updates the storefront instantly")),
      el("label", { class: "switch" }, annEnabled, el("i", {})))
  );
  const annFields = el("div", { class: "stack", style: "gap:.5rem" });
  annFields.append(annLead, annLink);
  storePanel.appendChild(annFields);

  const emailRow = el("div", { class: "field mt-lg" });
  const supportEmail = el("input", { class: "form-input", type: "email", value: settings.supportEmail || CONFIG.BRAND.email });
  emailRow.append(el("label", { class: "field__label" }, "Support email"), supportEmail);
  const phoneRow = el("div", { class: "field" });
  const supportPhone = el("input", { class: "form-input", type: "tel", value: settings.supportPhone || CONFIG.BRAND.phone });
  phoneRow.append(el("label", { class: "field__label" }, "Support phone"), supportPhone);
  storePanel.append(emailRow, phoneRow);

  const saveStore = el("button", { class: "btn btn--primary btn--sm", type: "button" }, "Save Storefront");
  saveStore.addEventListener("click", async () => {
    await Api.settings.update({
      announcement: { enabled: annEnabled.checked, lead: annLead.value, linkLabel: annLink.value },
      supportEmail: supportEmail.value, supportPhone: supportPhone.value,
    });
    sessionStorage.removeItem(CONFIG.STORAGE.announcementClosed);
    notify.success("Storefront settings saved.");
  });
  storePanel.appendChild(saveStore);

  /* Payments */
  const payPanel = el("div", { class: "a-panel" });
  payPanel.appendChild(el("h2", {}, "Payments"));
  const payToggles = el("div", {});
  CONFIG.PAYMENT_PROVIDERS.forEach((p) => {
    const enabled = (settings.payments || {})[p.id] !== false;
    const cb = el("input", { type: "checkbox", ...(enabled ? { checked: "" } : {}) });
    const rowFix = el("div", { class: "a-setting-row" });
    const info = el("div", {});
    const b = el("b", {}, p.label);
    const small = el("small", {}, "Keys are configured server-side — never in frontend code");
    info.append(b, small);
    rowFix.append(info, el("label", { class: "switch" }, cb, el("i", {})));
    payToggles.appendChild(rowFix);
  });
  payPanel.appendChild(payToggles);
  payPanel.appendChild(el("p", { class: "summary-note" }, "Provider availability reflects at checkout once saved."));
  const savePay = el("button", { class: "btn btn--gold btn--sm", type: "button" }, "Save Payments");
  savePay.addEventListener("click", async () => {
    const payments = {};
    payPanel.querySelectorAll(".a-setting-row input[type=checkbox]").forEach((cb, i) => { payments[CONFIG.PAYMENT_PROVIDERS[i].id] = cb.checked; });
    await Api.settings.update({ payments });
    notify.success("Payment settings saved.");
  });
  payPanel.appendChild(savePay);

  /* Team discount — the admin % slash across the storefront */
  const teamPanel = el("div", { class: "a-panel", style: "border-color:var(--line-gold-strong)" });
  teamPanel.appendChild(el("h2", {}, "Team discount 👑"));
  const td = settings.teamDiscount ?? { enabled: true, percent: 15 };
  const tdEnabled = el("input", { type: "checkbox", id: "td-enabled", ...(td.enabled !== false ? { checked: "" } : {}) });
  const tdRow = el("div", { class: "a-setting-row" });
  const tdInfo = el("div", {});
  const tdTitle = el("b", {}, "Auto-slash prices for staff & admins");
  const tdDesc = el("small", {}, "Signed-in team members see discounted prices everywhere on the storefront");
  tdInfo.append(tdTitle, tdDesc);
  const tdSwitch = el("label", { class: "switch" }, tdEnabled, el("i", {}));
  tdRow.append(tdInfo, tdSwitch);
  teamPanel.appendChild(tdRow);

  const tdField = el("div", { class: "field", style: "margin-top:1.1rem" });
  const tdPercent = el("input", { class: "form-input", type: "number", min: "0", max: "50", step: "1", value: String(td.percent ?? 15), id: "td-percent", "aria-label": "Team discount percentage" });
  tdField.append(el("label", { class: "field__label", for: "td-percent" }, "Discount percentage (0 – 50)"), tdPercent);
  teamPanel.appendChild(tdField);

  teamPanel.appendChild(el("p", { class: "summary-note" }, "Previewed live for signed-in team members — in production the API re-applies and verifies this discount server-side at order time."));
  const saveTeam = el("button", { class: "btn btn--primary btn--sm", type: "button" }, "Save Team Discount");
  saveTeam.addEventListener("click", async () => {
    const pct = Math.max(0, Math.min(50, Number(tdPercent.value) || 0));
    await Api.settings.update({ teamDiscount: { enabled: tdEnabled.checked, percent: pct } });
    notify.success(`Team discount ${tdEnabled.checked ? `set to ${pct}%` : "disabled"}. Open the storefront signed in to see the new prices.`);
  });
  teamPanel.appendChild(saveTeam);

  /* Shipping (informational) */
  const shipPanel = el("div", { class: "a-panel" });
  shipPanel.appendChild(el("h2", {}, "Shipping"));
  CONFIG.SHIPPING_METHODS.forEach((m) => {
    shipPanel.appendChild(el("div", { class: "a-setting-row" },
      el("div", {}, el("b", {}, m.label), el("small", {}, `${m.eta} · ${m.note}`)),
      el("span", { class: "price" }, formatPrice(m.price))));
  });
  shipPanel.appendChild(el("p", { class: "summary-note" }, `Free nationwide standard shipping over ${formatPrice(CONFIG.FREE_SHIPPING_THRESHOLD)}. Rates & zones are managed via PATCH /api/settings once the API is live.`));

  /* Roles & permissions matrix */
  const permPanel = el("div", { class: "a-panel" });
  permPanel.appendChild(el("h2", {}, "Roles & permissions"));
  const permTable = el("table", { class: "table perm-table" });
  const pThead = el("thead", {});
  const pHeadRow = el("tr", {});
  pHeadRow.appendChild(el("th", {}, "Permission"));
  ["customer", "staff", "admin", "superadmin"].forEach((role) => pHeadRow.appendChild(el("th", {}, role)));
  pThead.appendChild(pHeadRow);
  const pTbody = el("tbody", {});
  PERMISSIONS.forEach((perm) => {
    const tr = el("tr", {});
    tr.appendChild(el("td", {}, el("code", { style: "color:var(--text-med)" }, perm)));
    ["customer", "staff", "admin", "superadmin"].forEach((role) => {
      const has = ROLE_PERMISSIONS[role].includes(perm);
      const dot = el("span", { class: `perm-dot ${has ? "yes" : "no"}`, title: has ? "Granted" : "Not granted" });
      dot.innerHTML = icon(has ? "check" : "close");
      tr.appendChild(el("td", {}, dot));
    });
    pTbody.appendChild(tr);
  });
  permTable.append(pThead, pTbody);
  permPanel.append(permTable, el("p", { class: "summary-note" }, "Enforced server-side on every request. This matrix mirrors what the API authorises — the frontend only hides what the backend would refuse."));

  /* Security checklist */
  const secPanel = el("div", { class: "a-panel" });
  secPanel.appendChild(el("h2", {}, "Security posture"));
  const secItems = [
    ["HttpOnly · Secure · SameSite cookies", "Sessions are unreadable to JavaScript"],
    ["Argon2id / bcrypt password hashing", "Work factors tuned per environment"],
    ["CSRF tokens + Origin validation", "On every cookie-authenticated mutation"],
    ["Rate limiting", "Login, register, reset, checkout & admin APIs"],
    ["Server-side authorization", "Role & permission checks on every endpoint"],
    ["Audit logging", "Admin actions recorded with user, resource & result"],
    ["Security headers & strict CSP", "Set at the reverse proxy — see README"],
  ];
  secItems.forEach(([title, desc]) => {
    const row = el("div", { class: "a-setting-row" });
    const info = el("div", {});
    const b2 = el("b", {}, title);
    const small = el("small", {}, desc);
    info.append(b2, small);
    const check = el("span", { class: "badge badge--success" }, "Backend");
    row.append(info, check);
    secPanel.appendChild(row);
  });
  secPanel.appendChild(el("p", { class: "summary-note" }, "These are enforced by the API & infrastructure layers, never by frontend JavaScript."));

  /* Danger zone */
  const dangerPanel = el("div", { class: "a-panel", style: "border-color:rgba(198,40,40,.4)" });
  const reset = el("button", { class: "btn btn--danger btn--sm", type: "button" }, "Reset demo data");
  reset.addEventListener("click", async () => {
    const ok = await confirmDialog({ title: "Reset all demo data?", message: "Orders, custom orders, settings, product edits and reviews stored in this browser will be cleared. This cannot be undone.", confirmLabel: "Reset everything", danger: true });
    if (!ok) return;
    Object.values(CONFIG.STORAGE).forEach((key) => { try { localStorage.removeItem(key); sessionStorage.removeItem(key); } catch { /* ignore */ } });
    notify.success("Demo data cleared. Reloading…");
    setTimeout(() => location.reload(), 900);
  });
  const dTitle = el("h2", {}, "Danger zone");
  const dRow = el("div", { class: "a-setting-row" });
  const dInfo = el("div", {});
  const dB = el("b", {}, "Reset demo data");
  const dSmall = el("small", {}, "Clears locally-stored mock orders, settings and product edits in this browser");
  dInfo.append(dB, dSmall);
  dRow.append(dInfo, reset);
  dangerPanel.append(dTitle, dRow);

  grid.append(storePanel, payPanel, teamPanel, shipPanel, permPanel, secPanel, dangerPanel);
  frag.appendChild(grid);
  main.replaceChildren(frag);
}

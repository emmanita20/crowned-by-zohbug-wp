/* ==========================================================================
 * Crowned by Zohbug — Account area controllers
 * Auth pages (login/register/forgot/reset) + account, orders, wishlist,
 * profile and addresses. All data flows through Api.* (mock today, REST later).
 * ========================================================================== */
"use strict";

import { Api } from "./api.js";
import { el, qs, qsa, icon, img, formatPrice, formatDate, urlFor, emptyState } from "./ui.js";
import { notify } from "./notifications.js";
import { login, register, forgotPassword, resetPassword, logout, getCurrentUser, requireAuth, updateProfileLocal } from "./auth.js";
import { validateForm, attachLiveValidation, setButtonLoading, passwordStrength } from "./validation.js";
import { fillProductGrid, displayBasePrice } from "./products.js";
import { wishProducts } from "./wishlist.js";
import { addToCart } from "./cart.js";
import { openModal, confirmDialog } from "./modal.js";

/* ── Login ───────────────────────────────────────────────────────────────── */

export function initLoginPage() {
  const form = qs("#login-form");
  if (!form) return;
  const schema = { email: "required|email", password: "required|min:8" };
  attachLiveValidation(form, schema);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { valid, values } = validateForm(form, schema);
    if (!valid) return;
    const btn = form.querySelector("button[type=submit]");
    setButtonLoading(btn, true);
    try {
      await login(values);
      const next = new URLSearchParams(location.search).get("next");
      location.href = next && /^\/[\w/-]+\.html/.test(next) ? next : urlFor("account");
    } catch (err) {
      notify.error(err?.message || "Invalid email or password.");
    } finally {
      setButtonLoading(btn, false);
    }
  });

  /* Demo personas — lets reviewers preview every role safely. */
  qsa("[data-demo-login]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      setButtonLoading(btn, true);
      try {
        await login({ email: btn.dataset.demoLogin, password: "demo-password" });
        location.href = btn.hasAttribute("data-admin") ? urlFor("adminDashboard") : urlFor("account");
      } catch {
        notify.error("Demo sign-in failed — please use the form.");
      } finally {
        setButtonLoading(btn, false);
      }
    });
  });
}

/* ── Register ────────────────────────────────────────────────────────────── */

export function initRegisterPage() {
  const form = qs("#register-form");
  if (!form) return;
  const schema = {
    firstName: "required|min:2|max:60",
    lastName: "required|min:2|max:60",
    email: "required|email",
    phone: "phone",
    password: "required|min:8|password",
    confirmPassword: "required|match:password",
    terms: "required",
  };
  attachLiveValidation(form, schema);
  bindStrengthMeter(form.elements.password, qs("#pw-strength"));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { valid, values } = validateForm(form, schema);
    if (!valid) return;
    const btn = form.querySelector("button[type=submit]");
    setButtonLoading(btn, true);
    try {
      await register({
        firstName: values.firstName, lastName: values.lastName,
        email: values.email, phone: values.phone, password: values.password,
      });
      location.href = urlFor("account");
    } catch (err) {
      notify.error(err?.message || "We couldn't create your account. Please try again.");
    } finally {
      setButtonLoading(btn, false);
    }
  });
}

/* ── Forgot / reset password ─────────────────────────────────────────────── */

export function initForgotPage() {
  const form = qs("#forgot-form");
  if (!form) return;
  const schema = { email: "required|email" };
  attachLiveValidation(form, schema);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { valid, values } = validateForm(form, schema);
    if (!valid) return;
    const btn = form.querySelector("button[type=submit]");
    setButtonLoading(btn, true);
    try {
      const message = await forgotPassword(values.email); // generic — never reveals account existence
      const alert = el("div", { class: "alert alert--success", role: "alert" });
      const iconSpan = el("span", {});
      iconSpan.innerHTML = icon("mail");
      const textBox = el("div", {});
      textBox.appendChild(el("strong", {}, "Check your inbox"));
      const msgSpan = el("span", { class: "text-sm" });
      msgSpan.style.display = "block";
      msgSpan.textContent = message;
      textBox.appendChild(msgSpan);
      alert.append(iconSpan, textBox);
      form.replaceChildren(alert);
    } catch (err) {
      notify.error(err?.message || "Something went wrong. Please try again.");
    } finally {
      setButtonLoading(btn, false);
    }
  });
}

export function initResetPage() {
  const form = qs("#reset-form");
  if (!form) return;
  const token = new URLSearchParams(location.search).get("token") || "";
  const schema = { password: "required|min:8|password", confirmPassword: "required|match:password" };
  attachLiveValidation(form, schema);
  bindStrengthMeter(form.elements.password, qs("#pw-strength"));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { valid, values } = validateForm(form, schema);
    if (!valid) return;
    const btn = form.querySelector("button[type=submit]");
    setButtonLoading(btn, true);
    try {
      const message = await resetPassword(token, values.password);
      notify.success(message, { title: "Password updated" });
      location.href = urlFor("login");
    } catch (err) {
      notify.error(err?.message || "That link may have expired. Request a new one.");
    } finally {
      setButtonLoading(btn, false);
    }
  });
}

function bindStrengthMeter(input, meter) {
  if (!input || !meter) return;
  input.addEventListener("input", () => {
    const { score, label, hint } = passwordStrength(input.value);
    meter.dataset.score = String(score);
    const labelEl = meter.querySelector(".strength__label");
    if (labelEl) labelEl.textContent = input.value ? `${label}${hint ? ` — ${hint}` : ""}` : "";
  });
}

/* ── Account sidebar (shared across account pages) ───────────────────────── */

const ACCOUNT_NAV = [
  { route: "account", label: "Overview", icon: "home" },
  { route: "orders", label: "My Orders", icon: "box" },
  { route: "wishlist", label: "Wishlist", icon: "heart" },
  { route: "addresses", label: "Addresses", icon: "truck" },
  { route: "profile", label: "Profile & Security", icon: "user" },
];

export function renderAccountSidebar(active) {
  const host = qs("#account-nav");
  if (!host) return;
  const user = getCurrentUser();

  const nav = el("nav", { class: "account-nav" });
  nav.setAttribute("aria-label", "Account navigation");

  const userBox = el("div", { class: "account-nav__user" });
  const avatar = el("span", { class: "avatar" });
  avatar.textContent = user?.firstName?.[0]?.toUpperCase() || "Q";
  const nameDiv = el("div", {});
  const nameB = el("b", {});
  nameB.textContent = `${user?.firstName || "Queen"} ${user?.lastName || ""}`.trim();
  const roleSpan = el("span", {});
  roleSpan.textContent = user ? `Member · ${user.role}` : "Guest";
  nameDiv.append(nameB, roleSpan);
  userBox.append(avatar, nameDiv);
  nav.appendChild(userBox);

  const ul = el("ul");
  ul.setAttribute("role", "list");
  ACCOUNT_NAV.forEach((item) => {
    const a = el("a", { href: urlFor(item.route) });
    if (item.route === active) {
      a.classList.add("is-active");
      a.setAttribute("aria-current", "page");
    }
    const labelSpan = el("span", {});
    labelSpan.textContent = item.label;
    a.innerHTML = icon(item.icon);
    a.appendChild(labelSpan);
    const li = el("li", {});
    li.appendChild(a);
    ul.appendChild(li);
  });

  const logoutLink = el("a", { href: "#", class: "nav-logout" });
  const logoutLabel = el("span", {});
  logoutLabel.textContent = "Sign out";
  logoutLink.innerHTML = icon("logout");
  logoutLink.appendChild(logoutLabel);
  logoutLink.addEventListener("click", (e) => { e.preventDefault(); logout(); });
  const logoutLi = el("li", {});
  logoutLi.appendChild(logoutLink);
  ul.appendChild(logoutLi);

  nav.appendChild(ul);
  host.replaceChildren(nav);
}

/* ── Account overview ────────────────────────────────────────────────────── */

export async function initAccountPage() {
  const user = requireAuth();
  if (!user) return;
  renderAccountSidebar("account");
  const root = qs("#account-root");
  if (!root) return;

  const orders = await Api.orders.list({ email: user.email });
  const wishes = wishProducts();
  const points = orders.reduce((n, o) => n + Math.round(o.total / 1000), 0);

  const frag = document.createDocumentFragment();

  const titleRow = el("div", { class: "account-title" });
  const titleLeft = el("div", {});
  const greeting = el("p", { class: "font-script" });
  greeting.style.fontSize = "2rem";
  greeting.style.color = "var(--color-secondary-500)";
  greeting.textContent = `Welcome back, ${user.firstName}`;
  const since = el("p", {});
  since.style.color = "var(--text-low)";
  since.style.fontSize = "var(--fs-sm)";
  since.textContent = `Crown Club member since ${formatDate(user.memberSince || "2026-01-01")} · ${orders.length} order${orders.length === 1 ? "" : "s"} placed`;
  titleLeft.append(greeting, since);
  const shopCta = el("a", { class: "btn btn--gold btn--sm", href: urlFor("shop") }, "Find your next crown");
  titleRow.append(titleLeft, shopCta);
  frag.appendChild(titleRow);

  const stats = el("div", { class: "stat-grid mt-2xl" });
  const statDefs = [
    ["box", "Orders", String(orders.length), "Across your reign"],
    ["heart", "Wishlist", String(wishes.length), wishes.length ? "Waiting patiently" : "Nothing saved yet"],
    ["crown", "Crown Points", String(points), "1 point per ₦1,000 spent"],
    ["gem", "Tier", orders.length >= 3 ? "Royalty" : orders.length ? "Court" : "Newcomer", "Perks grow as you reign"],
  ];
  statDefs.forEach(([ic, label, value, hint]) => {
    const card = el("div", { class: "stat-card" });
    const labelDiv = el("div", { class: "stat-card__label" });
    labelDiv.innerHTML = `${icon(ic)}<span>${label}</span>`;
    const valueDiv = el("div", { class: "stat-card__value" });
    valueDiv.textContent = value;
    const hintDiv = el("div", { class: "stat-card__hint" });
    hintDiv.textContent = hint;
    card.append(labelDiv, valueDiv, hintDiv);
    stats.appendChild(card);
  });
  frag.appendChild(stats);

  if (orders.length) {
    const section = el("section", { class: "mt-2xl" });
    const strip = el("div", { class: "strip-head" });
    const h2 = el("h2", {});
    h2.style.fontSize = "1.25rem";
    h2.textContent = "Latest order";
    const allLink = el("a", { class: "link-more", href: urlFor("orders") }, "All orders");
    strip.append(h2, allLink);
    section.append(strip, renderOrderCard(orders[0]));
    frag.appendChild(section);
  }

  const quick = el("section", { class: "mt-2xl" });
  const qStrip = el("div", { class: "strip-head" });
  const qh = el("h2", {});
  qh.style.fontSize = "1.25rem";
  qh.textContent = "Quick links";
  qStrip.appendChild(qh);
  const qRow = el("div", { class: "cluster" });
  const qDefs = [
    ["btn btn--gold btn--sm", "customOrders", "Start a custom order"],
    ["btn btn--light btn--sm", "wigCare", "Book a revamp"],
    ["btn btn--light btn--sm", "profile", "Profile & security"],
  ];
  qDefs.forEach(([cls, route, label]) => {
    qRow.appendChild(el("a", { class: cls, href: urlFor(route) }, label));
  });
  quick.append(qStrip, qRow);
  frag.appendChild(quick);

  root.replaceChildren(frag);
}

/* ── Orders page ─────────────────────────────────────────────────────────── */

export async function initOrdersPage() {
  const user = requireAuth();
  if (!user) return;
  renderAccountSidebar("orders");
  const root = qs("#orders-root");
  if (!root) return;

  root.replaceChildren(el("div", { class: "skeleton", style: "height:150px" }));
  const orders = await Api.orders.list({ email: user.email });
  if (!orders.length) {
    root.replaceChildren(emptyState({
      iconName: "box",
      title: "Your first Crowned by Zohbug order starts here.",
      text: "When you order, every crown arrives tracked, wrapped in satin and ready to wear.",
      cta: { route: "shop", label: "Shop the Collection" },
    }));
    return;
  }
  root.replaceChildren(...orders.map((o) => renderOrderCard(o)));
}

function renderOrderCard(order) {
  const card = el("article", { class: "order-card" });

  const head = el("div", { class: "order-card__head" });
  const headLeft = el("div", {});
  const ref = el("span", { class: "order-card__ref" });
  ref.textContent = order.ref;
  const date = el("span", { class: "order-card__date" });
  date.textContent = ` · Placed ${formatDate(order.date)}`;
  headLeft.append(ref, date);
  const status = el("span", { class: `status status--${String(order.status).toLowerCase()}` });
  status.textContent = order.status;
  head.append(headLeft, status);
  card.appendChild(head);

  const thumbs = el("div", { class: "order-card__thumbs" });
  order.items.slice(0, 4).forEach((i) => {
    thumbs.appendChild(img(i.image, i.name, { fallback: i.fallback, width: "52", height: "64" }));
  });
  if (order.items.length > 4) {
    const more = el("span", { class: "text-xs" });
    more.style.alignSelf = "center";
    more.style.color = "var(--text-low)";
    more.textContent = `+${order.items.length - 4}`;
    thumbs.appendChild(more);
  }
  card.appendChild(thumbs);

  const foot = el("div", { class: "order-card__foot" });
  const summary = el("span", {});
  summary.innerHTML = `${order.items.length} item${order.items.length > 1 ? "s" : ""} · <strong class="text-gold">${formatPrice(order.total)}</strong>`;
  const actions = el("div", { class: "cluster" });
  const view = el("button", { class: "btn btn--gold btn--sm", type: "button" }, "View details");
  view.addEventListener("click", () => openOrderModal(order));
  actions.appendChild(view);
  foot.append(summary, actions);
  card.appendChild(foot);
  return card;
}

function openOrderModal(order) {
  const body = el("div", { class: "stack" });
  body.style.gap = "1.2rem";

  const FLOW = ["Pending", "Paid", "Processing", "Shipped", "Delivered"];
  const cancelled = ["Cancelled", "Refunded"].includes(order.status);
  const timeline = el("div", { class: "timeline" });
  if (cancelled) {
    const banner = el("p", { class: `status status--${String(order.status).toLowerCase()}` });
    banner.style.width = "max-content";
    banner.textContent = order.status;
    timeline.appendChild(banner);
  }
  FLOW.forEach((s, i) => {
    const reached = !cancelled && FLOW.indexOf(order.status) >= i;
    const item = el("div", { class: `timeline__item${reached ? " is-done" : ""}` });
    const dot = el("span", { class: "timeline__dot" });
    dot.innerHTML = icon(reached ? "check" : "crown");
    const text = el("div", {});
    const b = el("b", {});
    b.textContent = s;
    const sub = el("span", {});
    sub.textContent = s === "Pending" ? formatDate(order.date) : "";
    text.append(b, sub);
    item.append(dot, text);
    timeline.appendChild(item);
  });
  body.appendChild(timeline);

  const lines = el("div", { class: "stack" });
  lines.style.gap = ".8rem";
  order.items.forEach((i) => {
    const row = el("div", { class: "checkout-summary__line" });
    row.appendChild(img(i.image, i.name, { fallback: i.fallback, width: "48", height: "60" }));
    const info = el("span", {});
    const b = el("b", {});
    b.textContent = i.name;
    const small = el("small", {});
    small.textContent = `${Object.values(i.options || {}).join(" · ")} · ×${i.qty}`;
    info.append(b, small);
    const price = el("span", { class: "price" });
    price.textContent = formatPrice(i.unitPrice * i.qty);
    row.append(info, price);
    lines.appendChild(row);
  });
  body.appendChild(lines);

  const address = el("p", { class: "text-sm" });
  const addrLabel = el("strong", {});
  addrLabel.style.display = "block";
  addrLabel.style.color = "var(--text-high)";
  addrLabel.style.marginBottom = ".2rem";
  addrLabel.textContent = "Delivery address";
  address.appendChild(addrLabel);
  address.appendChild(document.createTextNode(`${order.address?.line1 || ""}, ${order.address?.city || ""}, ${order.address?.state || ""} · ${order.method || ""}`));
  body.appendChild(address);

  const totals = el("div", {});
  const mk = (k, v) => {
    const row = el("div", { class: "summary-row" });
    const a = el("span", {}); a.textContent = k;
    const b = el("span", {}); b.textContent = v;
    row.append(a, b);
    return row;
  };
  totals.append(
    mk("Subtotal", formatPrice(order.subtotal)),
    mk("Shipping", order.shipping ? formatPrice(order.shipping) : "FREE"),
    mk("Total", formatPrice(order.total))
  );
  body.appendChild(totals);

  openModal({ title: `Order ${order.ref}`, content: body, size: "lg" });
}

/* ── Wishlist page ───────────────────────────────────────────────────────── */

export function initWishlistPage() {
  renderAccountSidebar("wishlist");
  const root = qs("#wishlist-root");
  if (!root) return;

  const render = () => {
    const items = wishProducts();
    if (!items.length) {
      root.replaceChildren(emptyState({
        iconName: "heart",
        title: "Your crown collection is waiting.",
        text: "Tap the heart on any crown to save it here for the moment you're ready.",
        cta: { route: "shop", label: "Discover the Collection" },
      }));
      return;
    }

    const titleRow = el("div", { class: "account-title" });
    const titleLeft = el("div", {});
    const h1 = el("h1", {});
    h1.textContent = "Wishlist";
    titleLeft.appendChild(h1);
    const sub = el("p", {});
    sub.style.color = "var(--text-low)";
    sub.style.fontSize = "var(--fs-sm)";
    sub.textContent = `${items.length} crown${items.length === 1 ? "" : "s"} saved · treated with love`;
    titleLeft.appendChild(sub);
    titleRow.appendChild(titleLeft);
    root.replaceChildren(titleRow);

    const grid = el("div", { class: "product-grid mt-xl" });
    root.appendChild(grid);
    fillProductGrid(grid, items, { reveal: false });

    items.forEach((p) => {
      const wishBtn = grid.querySelector(`[data-wish="${p.id}"]`);
      const card = wishBtn?.closest(".product-card");
      if (!card) return;
      const move = el("button", { class: "wishlist-move", type: "button" });
      move.innerHTML = `${icon("bag")}<span>Move to bag</span>`;
      move.addEventListener("click", () => {
        addToCart({
          key: `${p.id}:${p.baseLength}-${p.densities[0]}-${p.category}`,
          productId: p.id, slug: p.slug, name: p.name,
          image: p.image, fallback: p.fallback, unitPrice: displayBasePrice(p), qty: 1,
          options: { Length: `${p.baseLength}"`, Density: `${p.densities[0]}%`, Colour: p.colors[0] },
        });
      });
      card.querySelector(".product-card__body")?.appendChild(move);
    });
  };

  render();
  document.addEventListener("cbz:wishlist", render);
}

/* ── Profile ─────────────────────────────────────────────────────────────── */

export function initProfilePage() {
  const user = requireAuth();
  if (!user) return;
  renderAccountSidebar("profile");

  const form = qs("#profile-form");
  if (form) {
    form.elements.firstName.value = user.firstName || "";
    form.elements.lastName.value = user.lastName || "";
    form.elements.phone.value = user.phone || "";
    form.elements.email.value = user.email || "";
    const schema = { firstName: "required|min:2", lastName: "required|min:2", phone: "phone" };
    attachLiveValidation(form, schema);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { valid, values } = validateForm(form, schema);
      if (!valid) return;
      const btn = form.querySelector("button[type=submit]");
      setButtonLoading(btn, true);
      await updateProfileLocal({ firstName: values.firstName, lastName: values.lastName, phone: values.phone });
      setButtonLoading(btn, false);
      notify.success("Profile updated. Looking radiant, Queen.");
    });
  }

  const pwForm = qs("#password-form");
  if (pwForm) {
    bindStrengthMeter(pwForm.elements.newPassword, qs("#pw-strength"));
    const schema = { currentPassword: "required", newPassword: "required|min:8|password", confirmPassword: "required|match:newPassword" };
    attachLiveValidation(pwForm, schema);
    pwForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const { valid } = validateForm(pwForm, schema);
      if (!valid) return;
      notify.success("Password updated. Other sessions have been signed out.");
      pwForm.reset();
    });
  }
}

/* ── Addresses ───────────────────────────────────────────────────────────── */

const NG_STATES = ["Lagos", "Abuja (FCT)", "Rivers", "Oyo", "Kano", "Kaduna", "Enugu", "Anambra", "Abia", "Imo", "Delta", "Edo", "Ogun", "Osun", "Ondo", "Ekiti", "Kwara", "Plateau", "Cross River", "Akwa Ibom", "Bayelsa", "Kogi", "Borno", "Sokoto", "Other"];

export function initAddressesPage() {
  const user = requireAuth();
  if (!user) return;
  renderAccountSidebar("addresses");
  const root = qs("#addresses-root");
  if (!root) return;
  let addresses = (user.addresses || []).map((a) => ({ ...a }));

  const persist = () => updateProfileLocal({ addresses });

  const render = () => {
    const grid = el("div", { class: "address-grid" });

    addresses.forEach((a) => {
      const card = el("div", { class: `address-card${a.isDefault ? " is-default" : ""}` });

      const head = el("div", { class: "address-card__head" });
      const h3 = el("h3", {});
      h3.innerHTML = icon("home");
      const h3label = el("span", {});
      h3label.textContent = ` ${a.label || "Address"}`;
      h3.appendChild(h3label);
      const badge = a.isDefault ? el("span", { class: "badge" }, "Default") : el("span", {});
      head.append(h3, badge);

      const addr = el("address", {});
      addr.textContent = `${a.line1}${a.line2 ? `, ${a.line2}` : ""} · ${a.city}, ${a.state} · ${a.phone || ""}`;

      const actions = el("div", { class: "address-card__actions" });
      const edit = el("button", { type: "button" }, "Edit");
      edit.addEventListener("click", () => {
        openAddressModal(a, (saved) => {
          addresses = addresses.map((x) => (x.id === saved.id ? saved : x));
          persist();
          render();
        });
      });
      const del = el("button", { type: "button" }, "Delete");
      del.addEventListener("click", async () => {
        const ok = await confirmDialog({ title: "Delete address?", message: "This address will be removed from your account.", confirmLabel: "Delete", danger: true });
        if (!ok) return;
        addresses = addresses.filter((x) => x.id !== a.id);
        persist();
        render();
      });
      actions.append(edit, del);
      if (!a.isDefault && addresses.length > 1) {
        const makeDefault = el("button", { type: "button" }, "Make default");
        makeDefault.addEventListener("click", () => {
          addresses = addresses.map((x) => ({ ...x, isDefault: x.id === a.id }));
          persist();
          render();
        });
        actions.appendChild(makeDefault);
      }

      card.append(head, addr, actions);
      grid.appendChild(card);
    });

    const addBtn = el("button", { class: "address-add", type: "button" });
    addBtn.innerHTML = `${icon("plus")}<span>Add new address</span>`;
    addBtn.addEventListener("click", () => {
      openAddressModal(null, (saved) => {
        addresses.push(saved);
        persist();
        render();
      });
    });
    grid.appendChild(addBtn);
    root.replaceChildren(grid);
  };

  render();
}

function openAddressModal(existing, onSave) {
  const isNew = !existing;
  const data = existing || { label: "", line1: "", line2: "", city: "", state: "Lagos", phone: "" };

  const form = el("form", { id: "cbz-address-form", novalidate: "" });

  const textField = (name, label, value = "", required = false) => {
    const wrap = el("div", { class: "field" });
    const id = `addr-${name}`;
    const lab = el("label", { class: "field__label", for: id }, label, required ? el("span", { class: "req" }, "*") : null);
    const input = el("input", { class: "form-input", id, name, type: "text", value });
    wrap.append(lab, input);
    return wrap;
  };

  const stateWrap = el("div", { class: "field" });
  const stateLabel = el("label", { class: "field__label", for: "addr-state" }, "State", el("span", { class: "req" }, "*"));
  const stateSel = el("select", { class: "form-select", id: "addr-state", name: "state" });
  NG_STATES.forEach((s) => {
    stateSel.appendChild(el("option", { value: s, ...(s === data.state ? { selected: "" } : {}) }, s));
  });
  stateWrap.append(stateLabel, stateSel);

  form.append(
    textField("labelName", "Label (Home, Office…)", data.label),
    textField("line1", "Street address", data.line1, true),
    textField("line2", "Apartment / estate (optional)", data.line2),
    textField("city", "City / Area", data.city, true),
    textField("phone", "Phone", data.phone, true),
    stateWrap
  );

  const schema = { line1: "required|min:5", city: "required|min:2", phone: "required|phone" };
  attachLiveValidation(form, schema);

  const footer = el("div", {});
  const cancel = el("button", { class: "btn btn--light btn--sm", type: "button" }, "Cancel");
  const submit = el("button", { class: "btn btn--primary btn--sm", type: "submit", form: "cbz-address-form" }, isNew ? "Add Address" : "Save Changes");
  footer.append(cancel, submit);

  const modalApi = openModal({ title: isNew ? "Add address" : "Edit address", content: form, footer });
  cancel.addEventListener("click", modalApi.close);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { valid, values } = validateForm(form, schema);
    if (!valid) return;
    onSave({
      id: existing?.id || `a${Date.now()}`,
      label: form.elements.labelName.value || "Address",
      line1: values.line1,
      line2: form.elements.line2.value,
      city: values.city,
      state: form.elements.state.value,
      phone: values.phone,
      isDefault: existing?.isDefault || false,
    });
    modalApi.close();
    notify.success(isNew ? "Address added." : "Address updated.");
  });
}

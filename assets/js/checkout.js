/* ==========================================================================
 * Crowned by Zohbug — Multi-step checkout
 * ---------------------------------------------------------------------------
 * 1 Customer · 2 Shipping address · 3 Shipping method · 4 Payment · 5 Done
 *
 * PAYMENT SECURITY: the frontend NEVER touches raw card data. Providers
 * (Paystack / Flutterwave / Stripe / PayPal) are initialised server-side —
 * POST /api/orders returns a provider-hosted authorization URL and all
 * webhooks/verification happen on the backend. No secret keys exist here.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { Api, ApiError } from "./api.js";
import { el, qs, qsa, icon, img, formatPrice, urlFor, emptyState } from "./ui.js";
import { notify } from "./notifications.js";
import { validateForm, attachLiveValidation, setButtonLoading } from "./validation.js";
import { cartItems, cartSubtotal, discountAmount, getPromo, clearCart } from "./cart.js";
import { getCurrentUser } from "./auth.js";
import { teamDiscountActive } from "./products.js";

const NG_STATES = ["Lagos", "Abuja (FCT)", "Rivers", "Oyo", "Kano", "Kaduna", "Enugu", "Anambra", "Abia", "Imo", "Delta", "Edo", "Ogun", "Osun", "Ondo", "Ekiti", "Kwara", "Plateau", "Cross River", "Akwa Ibom", "Bayelsa", "Kogi", "Borno", "Sokoto", "Other"];

const SCHEMA_CUSTOMER = {
  firstName: "required|min:2|max:60",
  lastName: "required|min:2|max:60",
  email: "required|email",
  phone: "required|phone",
};
const SCHEMA_ADDRESS = {
  address1: "required|min:5|max:120",
  city: "required|min:2|max:60",
  state: "required",
};

export function initCheckoutPage() {
  const root = qs("#checkout-root");
  if (!root) return;

  const state = {
    step: 1,
    customer: {},
    address: {},
    method: CONFIG.SHIPPING_METHODS[1],
    provider: "paystack",
    order: null,
  };

  const items = cartItems();
  const subtotal = cartSubtotal();
  const discount = discountAmount(subtotal);
  const promo = getPromo();

  if (!items.length && !new URLSearchParams(location.search).get("done")) {
    root.replaceChildren(el("div", { class: "section--tight" },
      emptyState({
        iconName: "bag", title: "Your bag is waiting for something beautiful.",
        text: "Add a crown (or two) and come back — checkout takes under two minutes.",
        cta: { route: "shop", label: "Shop the Collection" },
      })));
    return;
  }

  /* ── Shell ─────────────────────────────────────────────────────────────── */

  const layout = el("div", { class: "checkout-layout" });
  const stepsCol = el("div", {});
  const summary = el("aside", { class: "summary-card checkout-summary", "aria-label": "Order summary" });

  const stepsBar = el("div", { class: "steps" });
  const stepsList = el("ol", { class: "steps__list", "aria-label": "Checkout progress" });
  const STEPS = ["Customer", "Shipping", "Delivery", "Payment"];
  const renderStepsBar = () => {
    stepsList.replaceChildren();
    STEPS.forEach((label, i) => {
      const n = i + 1;
      const li = el("li", {});
      const b = el("button", { class: `step-ind${state.step === n ? " is-active" : ""}${state.step > n ? " is-done" : ""}`, type: "button" },
        el("span", { class: "lbl" }, label));
      if (state.step > n) {
        b.addEventListener("click", () => { state.step = n; render(); });
        b.setAttribute("aria-label", `Back to ${label}`);
      } else b.disabled = true;
      li.appendChild(b);
      stepsList.appendChild(li);
    });
  };
  stepsBar.appendChild(stepsList);

  const panels = el("div", { class: "panels" });
  stepsCol.append(stepsBar, panels);
  layout.append(stepsCol, summary);
  root.replaceChildren(layout);

  /* ── Field helpers ─────────────────────────────────────────────────────── */

  const field = (name, label, { type = "text", required = true, half = false, options = null, value = "", placeholder = "", autocomplete = "" } = {}) => {
    const wrap = el("div", { class: "field" });
    const id = `co-${name}`;
    const lab = el("label", { class: "field__label", for: id }, label, required ? el("span", { class: "req" }, "*") : null);
    let input;
    if (options) {
      input = el("select", { class: "form-select", id, name, required: required ? "" : null, autocomplete }, options.map((o) => el("option", { value: o[0], ...(value === o[0] ? { selected: "" } : {}) }, o[1])));
    } else {
      input = el("input", { class: "form-input", id, name, type, required: required ? "" : null, placeholder, value, autocomplete, ...(type === "tel" ? { inputmode: "tel" } : {}) });
    }
    wrap.append(lab, input);
    return wrap;
  };

  /* ── Step renderers ────────────────────────────────────────────────────── */

  const stepHead = (title, sub) => el("div", {}, el("h2", {}, title), el("p", {}, sub));

  const renderStep1 = () => {
    const form = el("form", { novalidate: "" });
    const user = getCurrentUser();
    const row = el("div", { class: "form-row" });
    row.append(
      field("firstName", "First name", { half: true, value: user?.firstName || state.customer.firstName || "", autocomplete: "given-name" }),
      field("lastName", "Last name", { half: true, value: user?.lastName || state.customer.lastName || "", autocomplete: "family-name" })
    );
    form.append(
      stepHead("Who is the queen?", "We'll use these details for your order and delivery updates."),
      row,
      field("email", "Email address", { type: "email", value: user?.email || state.customer.email || "", autocomplete: "email", placeholder: "you@example.com" }),
      field("phone", "Phone (WhatsApp)", { type: "tel", value: user?.phone || state.customer.phone || "", autocomplete: "tel", placeholder: "+234 801 234 5678" })
    );
    const actions = stepActions(null, "Continue to Shipping");
    form.appendChild(actions);
    attachLiveValidation(form, SCHEMA_CUSTOMER);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { valid, values } = validateForm(form, SCHEMA_CUSTOMER);
      if (!valid) return;
      Object.assign(state.customer, values);
      state.step = 2;
      render();
    });
    return form;
  };

  const renderStep2 = () => {
    const form = el("form", { novalidate: "" });
    form.append(stepHead("Where does the crown go?", "Delivered to your doorstep — tracked every step of the way."));
    form.appendChild(field("address1", "Street address", { value: state.address.address1 || "", autocomplete: "address-line1", placeholder: "House number & street" }));
    const row = el("div", { class: "form-row" });
    row.append(
      field("city", "City / Area", { half: true, value: state.address.city || "", autocomplete: "address-level2" }),
      field("state", "State", { half: true, options: NG_STATES.map((s) => [s, s]), value: state.address.state || "Lagos" })
    );
    form.appendChild(row);
    form.appendChild(field("notes", "Delivery notes (optional)", { required: false, value: state.address.notes || "", placeholder: "Gate code, landmark, preferred time…" }));
    const actions = stepActions(() => { state.step = 1; render(); }, "Continue to Delivery");
    form.appendChild(actions);
    attachLiveValidation(form, SCHEMA_ADDRESS);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { valid, values } = validateForm(form, SCHEMA_ADDRESS);
      if (!valid) return;
      Object.assign(state.address, values);
      state.step = 3;
      render();
    });
    return form;
  };

  const renderStep3 = () => {
    const wrap = el("div", {});
    wrap.appendChild(stepHead("How fast do you need it?", "Dispatched from our Lagos atelier within 24 hours."));
    const list = el("div", { class: "stack", style: "gap: .8rem", role: "radiogroup", "aria-label": "Shipping method" });
    const freeThresholdMet = subtotal - discount >= CONFIG.FREE_SHIPPING_THRESHOLD;
    CONFIG.SHIPPING_METHODS.forEach((m) => {
      const id = `ship-${m.id}`;
      const isFree = freeThresholdMet && m.id === "nationwide-standard";
      const label = el("label", { class: "option-card", for: id });
      const input = el("input", { type: "radio", id, name: "shipping", value: m.id, ...(state.method.id === m.id ? { checked: "" } : {}) });
      input.addEventListener("change", () => {
        state.method = m;
        render();
      });
      const body = el("div", { class: "option-card__body" },
        el("div", { class: "option-card__title" }, m.label, isFree ? el("span", { class: "badge badge--success option-card__badge" }, "Free") : null),
        el("div", { class: "option-card__desc" }, `${m.eta} · ${m.note}`));
      const price = el("span", { class: "option-card__price" }, isFree ? "FREE" : formatPrice(m.price));
      label.append(input, body, price);
      list.appendChild(label);
    });
    wrap.appendChild(list);
    const bar3 = stepActions(() => { state.step = 2; render(); }, "Continue to Payment");
    bar3.querySelector("button[data-forward]")?.addEventListener("click", () => { state.step = 4; render(); });
    wrap.appendChild(bar3);
    return wrap;
  };

  const renderStep4 = () => {
    const wrap = el("div", {});
    wrap.appendChild(stepHead("Secure payment", "You'll be redirected to your provider's secure checkout to complete payment. We never see or store your card details."));

    const list = el("div", { class: "stack", style: "gap: .8rem", role: "radiogroup", "aria-label": "Payment method" });
    CONFIG.PAYMENT_PROVIDERS.forEach((p) => {
      const id = `pay-${p.id}`;
      const label = el("label", { class: "option-card", for: id });
      const input = el("input", { type: "radio", id, name: "provider", value: p.id, ...(state.provider === p.id ? { checked: "" } : {}) });
      input.addEventListener("change", () => { state.provider = p.id; });
      const body = el("div", { class: "option-card__body" },
        el("div", { class: "option-card__title" }, p.label, p.badge ? el("span", { class: "badge badge--pink option-card__badge" }, p.badge) : null),
        el("div", { class: "option-card__desc" }, p.desc));
      const lock = el("span", { class: "badge badge--success", style: "flex:none" });
      lock.innerHTML = `${icon("lock")}Secure`;
      label.append(input, body, lock);
      list.appendChild(label);
    });
    wrap.appendChild(list);

    const note = el("p", { class: "summary-note" }, "🔒 PCI-DSS compliant providers · 3-D Secure · encrypted end to end. Card data is tokenised by the provider and never touches our servers.");
    wrap.appendChild(note);

    const actions = stepActions(() => { state.step = 3; render(); }, `Place Order — ${formatPrice(total())}`, "btn--primary btn--lg");
    const placeBtn = actions.querySelector("button[data-forward]");
    placeBtn.addEventListener("click", async () => {
      setButtonLoading(placeBtn, true);
      try {
        const order = await Api.orders.create({
          customer: { ...state.customer, ...(getCurrentUser()?.id ? { userId: getCurrentUser().id } : {}) },
          address: state.address,
          items: cartItems().map((i) => ({ productId: i.productId, name: i.name, qty: i.qty, unitPrice: i.unitPrice, image: i.image, fallback: i.fallback, options: i.options })),
          subtotal, discount, promo: promo?.code || null,
          shipping: shippingCost(),
          total: total(),
          method: state.method.label,
          provider: state.provider,
        });
        state.order = order;
        clearCart();
        state.step = 5;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        notify.success(`Order ${order.ref} received. Check your email for the payment link.`, { title: "Almost crowned!" });
      } catch (err) {
        notify.error(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      } finally {
        setButtonLoading(placeBtn, false);
      }
    });
    return wrap;
  };

  const renderStep5 = () => {
    const o = state.order;
    const wrap = el("div", { class: "confirmation step-panel is-active" });

    const seal = el("div", { class: "confirmation__seal" });
    seal.innerHTML = icon("crown");

    wrap.append(
      seal,
      el("p", { class: "eyebrow eyebrow--plain" }, "Order received"),
      el("h2", {}, "Thank you, Queen."),
      el("p", { class: "lede" }, "Your order is confirmed and awaiting payment. We've emailed you a secure payment link — complete it and your crown is dispatched within 24 hours."),
      el("div", { class: "confirmation__ref" }, `Order ${o?.ref || "CBZ"}`)
    );

    const mkRow = (label, value) => el("div", { class: "summary-row" }, el("span", {}, label), el("span", {}, value));
    const details = el("div", { class: "panel panel--gold", style: "text-align:left" });
    details.append(
      mkRow("Total", formatPrice(o?.total ?? total())),
      mkRow("Delivery", `${state.method.label} · ${state.method.eta}`),
      mkRow("Payment", CONFIG.PAYMENT_PROVIDERS.find((p) => p.id === state.provider)?.label || "—"),
      mkRow("Deliver to", `${state.address.address1 || ""}${state.address.city ? `, ${state.address.city}` : ""}${state.address.state ? `, ${state.address.state}` : ""}`)
    );
    wrap.appendChild(details);

    const next = el("div", { class: "confirmation__next panel" });
    next.appendChild(el("h3", { style: "font-size:1.05rem;margin-bottom:1rem" }, "What happens next"));
    const timeline = el("div", { class: "timeline" });
    [
      ["Secure your payment", "Click the link in your email — the provider's page opens safely."],
      ["We quality-check & pack", "Every unit is inspected, wrapped in satin and boxed within 24h."],
      ["Track to your door", "Tracking arrives by email & WhatsApp the moment it ships."],
    ].forEach(([t, d], i) => {
      const item = el("div", { class: `timeline__item${i === 0 ? " is-done" : ""}` });
      const dot = el("span", { class: "timeline__dot" });
      dot.innerHTML = icon(i === 0 ? "check" : "crown");
      item.append(dot, el("div", {}, el("b", {}, t), el("span", {}, d)));
      timeline.appendChild(item);
    });
    next.appendChild(timeline);
    wrap.appendChild(next);

    const btns = el("div", { class: "cluster cluster--center mt-xl" });
    btns.append(
      el("a", { class: "btn btn--primary", href: urlFor("orders") }, "Track My Order"),
      el("a", { class: "btn btn--light", href: urlFor("shop") }, "Continue Shopping")
    );
    wrap.appendChild(btns);
    return wrap;
  };

  const stepActions = (back, forwardLabel, forwardClass = "btn--primary") => {
    const bar = el("div", { class: "step-actions" });
    if (back) {
      const backBtn = el("button", { class: "back", type: "button" });
      backBtn.innerHTML = `${icon("chevron-left")} Back`;
      backBtn.addEventListener("click", back);
      bar.appendChild(backBtn);
    } else bar.appendChild(el("span", {}, ""));
    const fwd = el("button", { class: `btn ${forwardClass}`, type: "submit", "data-forward": "" }, forwardLabel);
    bar.appendChild(fwd);
    return bar;
  };

  /* ── Summary ───────────────────────────────────────────────────────────── */

  const shippingCost = () => {
    const free = subtotal - discount >= CONFIG.FREE_SHIPPING_THRESHOLD && state.method.id === "nationwide-standard";
    return free ? 0 : state.method.price;
  };
  const total = () => subtotal - discount + shippingCost();

  const renderSummary = () => {
    summary.replaceChildren(el("h2", {}, "Your Order"));
    const lines = el("div", { class: "checkout-summary__lines" });
    cartItems().forEach((i) => {
      const line = el("div", { class: "checkout-summary__line" });
      line.append(
        img(i.image, i.name, { fallback: i.fallback, width: "48", height: "60" }),
        el("span", {}, el("b", {}, i.name), el("small", {}, `${Object.values(i.options || {}).join(" · ")} · ×${i.qty}`)),
        el("span", { class: "price" }, formatPrice(i.unitPrice * i.qty))
      );
      lines.appendChild(line);
    });
    if (state.step === 5) {
      lines.replaceChildren(el("p", { class: "text-sm" }, "Your bag has been cleared — see your order reference on the left."));
    }
    const mkRow = (label, value, cls = "") => el("div", { class: `summary-row ${cls}` }, el("span", {}, label), el("span", {}, value));
    summary.append(...[
      lines,
      mkRow("Subtotal", formatPrice(subtotal)),
      discount ? mkRow(`Discount (${promo.code})`, `−${formatPrice(discount)}`, "summary-row--discount") : null,
      state.step >= 3 ? mkRow(`Shipping — ${state.method.label}`, shippingCost() === 0 ? "FREE" : formatPrice(shippingCost())) : mkRow("Shipping", "Chosen at step 3"),
      mkRow("Total", formatPrice(total()), "summary-row--total"),
      el("p", { class: "summary-note" }, state.step < 5
        ? "Payments are verified server-side. Prices re-validated before charge."
        : "A secure payment link has been sent to your email."),
      teamDiscountActive() > 0
        ? el("p", { class: "summary-note" }, `👑 Team discount — ${teamDiscountActive()}% already applied to your item prices.`)
        : null,
    ].filter(Boolean));
  };

  /* ── Render loop ───────────────────────────────────────────────────────── */

  const render = () => {
    renderStepsBar();
    panels.replaceChildren();
    const renderers = { 1: renderStep1, 2: renderStep2, 3: renderStep3, 4: renderStep4, 5: renderStep5 };
    const node = renderers[state.step]();
    node.classList.add("step-panel", "is-active");
    panels.appendChild(node);
    renderSummary();
    const isDone = state.step === 5;
    stepsBar.style.display = isDone ? "none" : "";
    summary.style.display = isDone ? "none" : "";
  };
  render();
}

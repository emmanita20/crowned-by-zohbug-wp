/* ==========================================================================
 * Crowned by Zohbug — Custom order wizard
 * ---------------------------------------------------------------------------
 * Collects a structured brief (mirrors POST /api/custom-orders). Reference
 * images are previewed client-side only; the real upload — with server-side
 * MIME/extension/size/content validation and randomised filenames — happens
 * against the API once the backend is live.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { Api } from "./api.js";
import { el, qs, qsa, icon, formatPrice } from "./ui.js";
import { notify } from "./notifications.js";
import { validateForm, attachLiveValidation, setButtonLoading } from "./validation.js";
import { VOCAB } from "./products.js";

const CUSTOMIZATIONS = [
  ["pluck", "Plucked hairline", "Hand-plucked for a natural, gradual edge"],
  ["bleach", "Bleached knots", "Invisible knots, zero dark dots"],
  ["precut", "Pre-cut lace", "Ready to install, glue or glueless"],
  ["color", "Custom colour", "Bespoke shade matched to your inspiration"],
  ["style", "Custom styling", "Crimped, layered, parted — your call"],
  ["revamp", "Revamp my unit", "Bring your current wig back to life"],
];

const SCHEMA = {
  firstName: "required|min:2",
  lastName: "required|min:2",
  email: "required|email",
  phone: "required|phone",
};

export function initCustomOrdersPage() {
  const root = qs("#custom-root");
  if (!root) return;

  const state = {
    step: 1,
    wig: { type: VOCAB.categories[0], texture: VOCAB.textures[1], length: "24 inches", density: "200%", lace: "HD Transparent", color: VOCAB.colors[0] },
    customization: new Set(["pluck", "bleach"]),
    notes: "",
    files: [],
    contact: {},
    submitted: null,
  };

  const LENGTH_OPTS = VOCAB.lengths.map((l) => `${l} inches`);
  const DENSITY_OPTS = VOCAB.densities.map((d) => `${d}%`);
  const LACE_OPTS = ["HD Transparent", "HD Brown", "Pre-cut HD"];

  /* ── Shared bits ───────────────────────────────────────────────────────── */

  const selectField = (label, name, options, current) => {
    const wrap = el("div", { class: "field" });
    const id = `cw-${name}`;
    wrap.appendChild(el("label", { class: "field__label", for: id }, label, el("span", { class: "req" }, "*")));
    const sel = el("select", { class: "form-select", id, name }, options.map((o) => el("option", { value: o, ...(o === current ? { selected: "" } : {}) }, o)));
    sel.addEventListener("change", () => { state.wig[name] = sel.value; });
    wrap.appendChild(sel);
    return wrap;
  };

  const wizardBar = () => {
    const bar = el("div", { class: "steps__list", "aria-label": "Custom order progress" });
    ["Your Wig", "Customisation", "Inspiration", "Your Details"].forEach((label, i) => {
      const n = i + 1;
      const b = el("button", { class: `step-ind${state.step === n ? " is-active" : ""}${state.step > n ? " is-done" : ""}`, type: "button" }, el("span", { class: "lbl" }, label));
      if (state.step > n) b.addEventListener("click", () => { state.step = n; render(); });
      else b.disabled = true;
      bar.appendChild(b);
    });
    return bar;
  };

  const actions = (back, label, { isSubmit = false } = {}) => {
    const bar = el("div", { class: "step-actions" });
    if (back) {
      const b = el("button", { class: "back", type: "button" });
      b.innerHTML = `${icon("chevron-left")} Back`;
      b.addEventListener("click", back);
      bar.appendChild(b);
    } else bar.appendChild(el("span", {}, ""));
    bar.appendChild(el("button", { class: "btn btn--primary", type: isSubmit ? "submit" : "button", ...(isSubmit ? {} : { "data-next": "" }) }, label));
    return bar;
  };

  const goNext = () => { state.step += 1; render(); window.scrollTo({ top: 0, behavior: "smooth" }); };

  /* ── Steps ─────────────────────────────────────────────────────────────── */

  const step1 = () => {
    const panel = el("div", { class: "wizard-panel is-active" });
    const h = el("h2", {}, "Design your crown");
    const p = el("p", {}, "Tell us exactly what you want — every custom crown is made to your brief and quoted within 24 hours.");
    const form = el("form", { novalidate: "" });
    const row1 = el("div", { class: "form-row" });
    row1.append(
      selectField("Wig type", "type", VOCAB.categories, state.wig.type),
      selectField("Texture", "texture", VOCAB.textures, state.wig.texture)
    );
    const row2 = el("div", { class: "form-row form-row--3" });
    row2.append(
      selectField("Length", "length", LENGTH_OPTS, state.wig.length),
      selectField("Density", "density", DENSITY_OPTS, state.wig.density),
      selectField("Lace", "lace", LACE_OPTS, state.wig.lace)
    );
    form.append(h, p, row1, row2, selectField("Colour", "color", VOCAB.colors, state.wig.color), actions(null, "Choose Customisation"));
    form.addEventListener("submit", (e) => { e.preventDefault(); goNext(); });
    form.querySelector("[data-next]")?.addEventListener("click", goNext);
    panel.append(form);
    return panel;
  };

  const step2 = () => {
    const panel = el("div", { class: "wizard-panel is-active" });
    panel.append(
      el("h2", {}, "Make it unmistakably yours"),
      el("p", {}, "Select the finishing touches. All custom crowns ship plucked and pre-washed unless you tell us otherwise.")
    );
    const grid = el("div", { class: "stack", style: "gap:.8rem" });
    CUSTOMIZATIONS.forEach(([id, title, desc]) => {
      const label = el("label", { class: "option-card", for: `cust-${id}` });
      const cb = el("input", { type: "checkbox", id: `cust-${id}`, ...(state.customization.has(id) ? { checked: "" } : {}) });
      cb.addEventListener("change", () => { cb.checked ? state.customization.add(id) : state.customization.delete(id); });
      label.append(cb, el("div", { class: "option-card__body" }, el("div", { class: "option-card__title" }, title), el("div", { class: "option-card__desc" }, desc)));
      grid.appendChild(label);
    });
    const notes = el("div", { class: "field mt-lg" });
    notes.appendChild(el("label", { class: "field__label", for: "cw-notes" }, "Anything else we should know?"));
    const ta = el("textarea", { class: "form-textarea", id: "cw-notes", placeholder: "Occasion, deadline, hair colour inspirations, install style…" });
    ta.value = state.notes;
    ta.addEventListener("input", () => { state.notes = ta.value; });
    notes.appendChild(ta);
    panel.append(grid, notes, actions(() => { state.step = 1; render(); }, "Add Inspiration"));
    const nextBtn = panel.querySelector("[data-next]");
    nextBtn?.addEventListener("click", goNext);
    return panel;
  };

  const step3 = () => {
    const panel = el("div", { class: "wizard-panel is-active" });
    panel.append(
      el("h2", {}, "Show us your vision"),
      el("p", {}, "Upload reference photos (optional). JPG, PNG or WebP up to 5MB each — our stylists will study every detail.")
    );

    const input = el("input", { type: "file", accept: "image/jpeg,image/png,image/webp", multiple: "", class: "visually-hidden", id: "cw-files" });
    const zone = el("div", { class: "dropzone", role: "button", tabindex: "0", "aria-label": "Upload reference images" });
    zone.innerHTML = icon("upload");
    const label = el("strong", {}, "Drop inspiration photos here");
    const small = el("small", {}, "or click to browse — up to 5 images");
    zone.append(label, small);

    const previews = el("div", { class: "upload-previews" });

    const addFiles = (fileList) => {
      [...fileList].slice(0, 5 - state.files.length).forEach((file) => {
        // Client-side guard only — the backend re-validates type, MIME, size & content.
        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { notify.error(`${file.name}: only JPG, PNG or WebP images.`); return; }
        if (file.size > 5 * 1024 * 1024) { notify.error(`${file.name} is over 5MB.`); return; }
        const reader = new FileReader();
        reader.onload = () => {
          state.files.push({ name: file.name, dataUrl: reader.result });
          renderPreviews();
        };
        reader.readAsDataURL(file);
      });
    };

    const renderPreviews = () => {
      previews.replaceChildren();
      state.files.forEach((f, i) => {
        const thumb = el("div", { class: "upload-thumb" });
        const image = el("img", { src: f.dataUrl, alt: `Reference ${i + 1}` });
        const rm = el("button", { type: "button", "aria-label": `Remove ${f.name}` });
        rm.innerHTML = icon("close");
        rm.addEventListener("click", () => { state.files.splice(i, 1); renderPreviews(); });
        thumb.append(image, rm);
        previews.appendChild(thumb);
      });
    };

    zone.addEventListener("click", () => input.click());
    zone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
    zone.addEventListener("dragover", (e) => { e.preventDefault(); zone.classList.add("is-drag"); });
    zone.addEventListener("dragleave", () => zone.classList.remove("is-drag"));
    zone.addEventListener("drop", (e) => { e.preventDefault(); zone.classList.remove("is-drag"); addFiles(e.dataTransfer.files); });
    input.addEventListener("change", () => addFiles(input.files));

    panel.append(input, zone, previews, actions(() => { state.step = 2; render(); }, "Your Details"));
    panel.querySelector("[data-next]")?.addEventListener("click", goNext);
    return panel;
  };

  const step4 = () => {
    const panel = el("div", { class: "wizard-panel is-active" });
    const form = el("form", { novalidate: "" });

    const summary = el("div", { class: "wizard-summary", style: "margin-bottom:1.4rem" });
    const rows = [
      ["Wig", `${state.wig.type} · ${state.wig.texture}`],
      ["Length & density", `${state.wig.length} · ${state.wig.density}`],
      ["Lace & colour", `${state.wig.lace} · ${state.wig.color}`],
      ["Customisation", CUSTOMIZATIONS.filter(([id]) => state.customization.has(id)).map(([, t]) => t).join(", ") || "None selected"],
      ["References", state.files.length ? `${state.files.length} photo${state.files.length > 1 ? "s" : ""}` : "None"],
    ];
    const dl = el("dl", {});
    rows.forEach(([k, v]) => dl.append(el("div", {}, el("dt", {}, k), el("dd", {}, v))));
    summary.appendChild(dl);

    const mkField = (name, label, type = "text", autocomplete = "") => {
      const wrap = el("div", { class: "field" });
      const id = `cw-c-${name}`;
      wrap.append(
        el("label", { class: "field__label", for: id }, label, el("span", { class: "req" }, "*")),
        el("input", { class: "form-input", id, name, type, autocomplete, value: state.contact[name] || "" })
      );
      return wrap;
    };
    const row = el("div", { class: "form-row" });
    row.append(mkField("firstName", "First name"), mkField("lastName", "Last name"));

    form.append(
      el("h2", {}, "Where do we send the quote?"),
      el("p", {}, "Our stylists reply within 24 hours with pricing and a mood board for your crown."),
      summary, row,
      mkField("email", "Email address", "email", "email"),
      mkField("phone", "Phone (WhatsApp)", "tel", "tel"),
      actions(() => { state.step = 3; render(); }, "Request My Custom Quote", { isSubmit: true })
    );
    attachLiveValidation(form, SCHEMA);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { valid, values } = validateForm(form, SCHEMA);
      if (!valid) return;
      state.contact = values;
      const btn = form.querySelector("button[type=submit]");
      setButtonLoading(btn, true);
      try {
        const record = await Api.customOrders.create({
          customer: { name: `${values.firstName} ${values.lastName}`, email: values.email, phone: values.phone },
          type: state.wig.type, texture: state.wig.texture, length: state.wig.length,
          density: state.wig.density, lace: state.wig.lace, color: state.wig.color,
          customizations: CUSTOMIZATIONS.filter(([id]) => state.customization.has(id)).map(([, t]) => t),
          notes: state.notes, inspirationCount: state.files.length,
        });
        state.submitted = record;
        state.step = 5;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        notify.success("Your custom brief has been received.", { title: "The atelier has it" });
      } catch {
        notify.error("Something went wrong. Please try again.");
      } finally {
        setButtonLoading(btn, false);
      }
    });
    panel.append(form);
    return panel;
  };

  const step5 = () => {
    const panel = el("div", { class: "confirmation step-panel is-active" });
    const seal = el("div", { class: "confirmation__seal" });
    seal.innerHTML = icon("scissors");
    panel.replaceChildren(
      seal,
      el("p", { class: "eyebrow eyebrow--plain" }, "Brief received"),
      el("h2", {}, "Your crown is in the atelier's hands."),
      el("p", { class: "lede" }, "A stylist will review your brief and reply within 24 hours with your quote, timeline and a little mood board. Keep your phone close."),
      el("div", { class: "confirmation__ref" }, `Reference ${state.submitted?.ref || "CBZ-CO"}`)
    );
    const timeline = el("div", { class: "confirmation__next panel" });
    timeline.appendChild(el("h3", { style: "font-size:1.05rem;margin-bottom:1rem" }, "What happens next"));
    const tl = el("div", { class: "timeline" });
    [
      ["Review", "A stylist studies your brief & references."],
      ["Quote", "You receive pricing + timeline within 24h."],
      ["In production", "Your crown is hand-finished to your spec."],
      ["Crowned", "Delivered — and you never look back."],
    ].forEach(([t, d], i) => {
      const item = el("div", { class: `timeline__item${i === 0 ? " is-done" : ""}` });
      const dot = el("span", { class: "timeline__dot" });
      dot.innerHTML = icon(i === 0 ? "check" : "crown");
      item.append(dot, el("div", {}, el("b", {}, t), el("span", {}, d)));
      tl.appendChild(item);
    });
    timeline.appendChild(tl);
    panel.append(timeline, el("div", { class: "cluster cluster--center mt-xl" },
      el("a", { class: "btn btn--gold", href: "shop.html" }, "Browse Ready-to-Wear"),
      el("a", { class: "btn btn--light", href: "wig-care.html" }, "Explore Wig Care")));
    return panel;
  };

  /* ── Render ────────────────────────────────────────────────────────────── */

  const render = () => {
    const bar = wizardBar();
    const steps = { 1: step1, 2: step2, 3: step3, 4: step4, 5: step5 };
    const body = steps[state.step]();
    root.replaceChildren();
    if (state.step < 5) root.appendChild(el("div", { class: "steps" }, bar));
    root.appendChild(body);
  };
  render();
}

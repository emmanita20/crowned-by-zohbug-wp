/* ==========================================================================
 * Crowned by Zohbug — Reusable validation
 * ---------------------------------------------------------------------------
 * Client-side validation exists for UX ONLY ("never trust the client"):
 * the backend must re-validate, sanitise and length-limit every field.
 *
 * Usage:
 *   const result = validateForm(form, {
 *     email:    "required|email",
 *     password: "required|min:8|password",
 *     phone:    "phone",
 *     name:     "required|min:2|max:60",
 *     confirm:  "required|match:password",
 *   });
 * ========================================================================== */
"use strict";

import { el, icon } from "./ui.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+]?[\d\s()-]{7,17}$/;

export const validators = {
  required: (v) => (v.trim() ? "" : "This field is required."),
  email: (v) => (!v || EMAIL_RE.test(v.trim()) ? "" : "Please enter a valid email address."),
  phone: (v) => (!v || PHONE_RE.test(v.trim()) ? "" : "Please enter a valid phone number."),
  url: (v) => (!v || /^https?:\/\/.+\..+/.test(v.trim()) ? "" : "Please enter a valid URL (https://…)."),
  number: (v) => (!v || !Number.isNaN(Number(v)) ? "" : "Please enter a number."),
  price: (v) => {
    if (!v) return "";
    const n = Number(String(v).replace(/[^\d.]/g, ""));
    if (Number.isNaN(n) || n < 0) return "Please enter a valid amount.";
    if (n > 100000000) return "That amount looks too high.";
    return "";
  },
  password: (v) => {
    if (!v) return "";
    if (v.length < 8) return "Use at least 8 characters.";
    if (!/[a-zA-Z]/.test(v) || !/\d/.test(v)) return "Mix letters and numbers for a stronger crown-key.";
    return "";
  },
};

validators.min = (v, n) => (!v || v.trim().length >= Number(n) ? "" : `Use at least ${n} characters.`);
validators.max = (v, n) => (!v || v.trim().length <= Number(n) ? "" : `Keep it under ${n} characters.`);
validators.match = (v, other, form) => {
  const otherEl = form?.elements?.[other] || form?.querySelector(`[name="${other}"]`);
  return v === (otherEl?.value ?? "") ? "" : "These fields don't match.";
};

/** Password strength: 0–4 with usable feedback (no arbitrary complexity). */
export function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Too short", "Weak", "Fair", "Strong", "Royal"];
  const hints = [];
  if (pw.length < 8) hints.push("at least 8 characters");
  if (!/[A-Z]/.test(pw)) hints.push("an uppercase letter");
  if (!/\d/.test(pw)) hints.push("a number");
  if (!/[^A-Za-z0-9]/.test(pw)) hints.push("a symbol");
  return { score, label: labels[score], hint: hints.length ? `Add ${hints.slice(0, 2).join(" and ")}.` : "" };
}

/* ── Field helpers ───────────────────────────────────────────────────────── */

export function showFieldError(input, message) {
  const field = input.closest(".field") || input.parentElement;
  input.setAttribute("aria-invalid", "true");
  input.classList.remove("is-valid");
  let err = field.querySelector(".field__error");
  if (!err) {
    err = el("p", { class: "field__error", id: `${input.id || input.name}-error` });
    err.innerHTML = icon("alert");
    field.appendChild(err);
  }
  err.lastChild?.textContent ? (err.lastChild.textContent = message) : err.appendChild(document.createTextNode(message));
  input.setAttribute("aria-describedby", err.id);
}

export function clearFieldError(input) {
  const field = input.closest(".field") || input.parentElement;
  input.removeAttribute("aria-invalid");
  const err = field.querySelector(".field__error");
  if (err) err.remove();
}

export function clearAllErrors(form) {
  form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
  form.querySelectorAll(".field__error").forEach((e) => e.remove());
}

function runRules(input, rules, form) {
  const value = input.type === "checkbox" ? (input.checked ? "checked" : "") : input.value || "";
  for (const rule of rules) {
    const [name, arg] = rule.split(":");
    const fn = validators[name];
    if (!fn) continue;
    const msg = fn(value, arg, form);
    if (msg) return msg;
  }
  return "";
}

/** Validate a form against a schema. Marks errors + returns { valid, values }. */
export function validateForm(form, schema) {
  const values = {};
  let valid = true;
  let firstInvalid = null;
  for (const [name, ruleString] of Object.entries(schema)) {
    const input = form.elements[name] || form.querySelector(`[name="${name}"]`);
    if (!input) continue;
    values[name] = input.value?.trim?.() ?? input.value;
    if (input.type === "checkbox") values[name] = input.checked;
    const rules = ruleString.split("|").filter(Boolean);
    const msg = runRules(input, rules, form);
    if (msg) {
      valid = false;
      showFieldError(input, msg);
      if (!firstInvalid) firstInvalid = input;
    } else if (input.value) {
      clearFieldError(input);
      input.classList.add("is-valid");
    }
  }
  if (firstInvalid) firstInvalid.focus();
  return { valid, values };
}

/** Validate a single field (for blur-time feedback). */
export function validateField(form, name, ruleString) {
  const input = form.elements[name] || form.querySelector(`[name="${name}"]`);
  if (!input) return true;
  const msg = runRules(input, ruleString.split("|").filter(Boolean), form);
  if (msg) { showFieldError(input, msg); return false; }
  clearFieldError(input);
  return true;
}

/** Blur-time feedback for a whole schema. */
export function attachLiveValidation(form, schema) {
  Object.entries(schema).forEach(([name, rules]) => {
    const input = form.elements[name] || form.querySelector(`[name="${name}"]`);
    input?.addEventListener("blur", () => validateField(form, name, rules));
    input?.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validateField(form, name, rules);
    });
  });
}

/** Toggle a submitting state on buttons. */
export function setButtonLoading(btn, isLoading) {
  if (!btn) return;
  btn.classList.toggle("is-loading", isLoading);
  btn.disabled = isLoading;
}

/* ==========================================================================
 * Crowned by Zohbug — Toast notifications
 * Accessible, self-dismissing toasts announced to screen readers.
 * ========================================================================== */
"use strict";

import { el, icon } from "./ui.js";

let root = null;

function ensureRoot() {
  if (!root) {
    root = el("div", { class: "toast-root" });
    root.setAttribute("aria-live", "polite");
    root.setAttribute("role", "status");
    document.body.appendChild(root);
  }
  return root;
}

const ICONS = { success: "check", error: "alert", warning: "warning", info: "info" };

/**
 * Show a toast.
 * @param {string} message
 * @param {{type?: "success"|"error"|"warning"|"info", title?: string, duration?: number}} [opts]
 */
export function toast(message, opts = {}) {
  const { type = "info", title = "", duration = 4200 } = opts;
  const node = el("div", { class: `toast toast--${type}` });
  const iconWrap = el("span", { class: "toast__icon" });
  iconWrap.innerHTML = icon(ICONS[type] || "info");
  const msg = el("div", { class: "toast__msg" });
  if (title) msg.appendChild(el("strong", {}, title));
  msg.appendChild(document.createTextNode(message));
  const close = el("button", { class: "toast__close", type: "button", "aria-label": "Dismiss notification" });
  close.innerHTML = icon("close");
  node.append(iconWrap, msg, close);

  let timer = null;
  const dismiss = () => {
    clearTimeout(timer);
    node.classList.add("is-leaving");
    node.addEventListener("animationend", () => node.remove(), { once: true });
  };
  close.addEventListener("click", dismiss);
  timer = setTimeout(dismiss, duration);
  ensureRoot().appendChild(node);
  while (ensureRoot().children.length > 4) ensureRoot().firstElementChild.remove();
}

export const notify = {
  success: (m, o) => toast(m, { ...o, type: "success" }),
  error: (m, o) => toast(m, { ...o, type: "error" }),
  warning: (m, o) => toast(m, { ...o, type: "warning" }),
  info: (m, o) => toast(m, { ...o, type: "info" }),
};

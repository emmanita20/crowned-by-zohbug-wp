/* ==========================================================================
 * Crowned by Zohbug — Accessible modal & confirm dialog
 * Focus trap, ESC to close, focus restoration, scrim click to dismiss.
 * ========================================================================== */
"use strict";

import { el, icon } from "./ui.js";

let openStack = [];
let lastFocus = null;

function onKeyDown(e) {
  const modal = openStack[openStack.length - 1];
  if (!modal) return;
  if (e.key === "Escape") { e.preventDefault(); modal.close(); }
  if (e.key === "Tab") trapFocus(e, modal.element);
}

function trapFocus(e, container) {
  const focusables = container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  if (!focusables.length) { e.preventDefault(); return; }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function lockScroll() { document.body.classList.add("is-locked"); }
function unlockScroll() {
  if (!openStack.length) document.body.classList.remove("is-locked");
}

/**
 * Open a modal.
 * @param {{title: string, content: Node|string, footer?: Node, size?: ""|"lg", onClose?: () => void}} opts
 * @returns {{close: () => void, element: HTMLElement}}
 */
export function openModal(opts = {}) {
  const { title = "", content, footer = null, size = "", onClose = null } = opts;
  lastFocus = document.activeElement;

  const rootEl = el("div", { class: "modal-root", role: "presentation" });
  const modal = el("div", { class: `modal${size ? ` modal--${size}` : ""}`, role: "dialog", "aria-modal": "true", "aria-label": title });

  const head = el("div", { class: "modal__head" });
  head.append(el("h2", { class: "modal__title" }, title));
  const closeBtn = el("button", { class: "icon-btn", type: "button", "aria-label": "Close dialog" });
  closeBtn.innerHTML = icon("close");
  head.appendChild(closeBtn);
  modal.appendChild(head);

  const body = el("div", { class: "modal__body" });
  if (typeof content === "string") body.innerHTML = content; // trusted, app-owned markup only
  else body.appendChild(content);
  modal.appendChild(body);

  if (footer) {
    const foot = el("div", { class: "modal__foot" });
    foot.appendChild(footer);
    modal.appendChild(foot);
  }
  rootEl.appendChild(modal);

  const api = { close, element: modal };
  function close() {
    openStack = openStack.filter((m) => m !== api);
    rootEl.remove();
    unlockScroll();
    document.removeEventListener("keydown", onKeyDown, true);
    if (lastFocus && lastFocus.isConnected) lastFocus.focus();
    if (typeof onClose === "function") onClose();
  }

  closeBtn.addEventListener("click", close);
  rootEl.addEventListener("mousedown", (e) => { if (e.target === rootEl) close(); });
  document.addEventListener("keydown", onKeyDown, true);
  document.body.appendChild(rootEl);
  lockScroll();
  openStack.push(api);

  const focusTarget = modal.querySelector("[data-autofocus]") || closeBtn;
  requestAnimationFrame(() => focusTarget.focus());
  return api;
}

/**
 * Confirmation dialog for destructive / important actions.
 * Resolves true when confirmed.
 * @param {{title?: string, message: string, confirmLabel?: string, danger?: boolean}} opts
 * @returns {Promise<boolean>}
 */
export function confirmDialog(opts = {}) {
  const { title = "Are you sure?", message, confirmLabel = "Confirm", danger = false } = opts;
  return new Promise((resolve) => {
    const content = el("p", { class: "text-sm" }, message);
    const footer = el("div", {});
    const cancel = el("button", { class: "btn btn--light btn--sm", type: "button" }, "Cancel");
    const ok = el("button", {
      class: `btn btn--sm ${danger ? "btn--danger" : "btn--primary"}`,
      type: "button",
      "data-autofocus": "",
    }, confirmLabel);
    footer.append(cancel, ok);
    const modalApi = openModal({ title, content, footer });
    cancel.addEventListener("click", () => { modalApi.close(); resolve(false); });
    ok.addEventListener("click", () => { modalApi.close(); resolve(true); });
  });
}

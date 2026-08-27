/* ==========================================================================
 * Crowned by Zohbug — Crown Concierge (in-site chat) + WhatsApp
 * ---------------------------------------------------------------------------
 * A dependency-free concierge widget: quick replies, keyword answers and a
 * warm hand-off to WhatsApp. Structured so the send/receive functions can be
 * swapped for a real transport later (WebSocket / POST /api/chat) without
 * touching the UI — see `sendMessage()` and `receive()`.
 * ========================================================================== */
"use strict";

import { CONFIG } from "./config.js";
import { el, qs, qsa, icon, urlFor } from "./ui.js";

const waLink = (msg = "Hello Crowned by Zohbug 👑") =>
  `${CONFIG.BRAND.whatsapp}?text=${encodeURIComponent(msg)}`;

const QUICK_REPLIES = ["Track my order", "Custom crown quote", "Wig advice", "Pricing & promos", "Talk to a human"];

/** Bot brain — keyword routing. Replace with a server-side NLP/agent later. */
function botReply(raw) {
  const t = String(raw).toLowerCase();
  if (/(^|\s)(hi|hello|hey|good\s?(morning|afternoon|evening)|gm|ge)\b/.test(t)) {
    return { text: "Hello, Queen 👑 How can I help today — tracking an order, styling advice, or a custom crown?" };
  }
  if (/(track|order status|my order|ref|cbz-)/.test(t)) {
    return { text: "Drop your order reference (it looks like CBZ-10234) and we'll check it — or tap “Talk to a human” and we'll pull it up on WhatsApp in seconds.", chips: ["Talk to a human"] };
  }
  if (/(custom|bespoke|quote|made for me)/.test(t)) {
    return { text: "Custom crowns are our love language 💖 The wizard takes two minutes, and you'll have a transparent quote within 24 hours.", action: { label: "Start custom order", route: "customOrders" } };
  }
  if (/(price|cost|how much|discount|promo|coupon|cheap)/.test(t)) {
    return { text: "Crowns start at ₦195,000 (The Duchess bob). Use code CROWN10 for 10% off your first order, and nationwide shipping is free over ₦300,000.", action: { label: "Browse the collection", route: "shop" } };
  }
  if (/(ship|deliver|arrival|lagos|abroad|international|dhl)/.test(t)) {
    return { text: "Lagos: same/next business day. Nationwide: 2–5 days. International via DHL: 5–10 days. Every order is tracked and insured." };
  }
  if (/(return|refund|exchange)/.test(t)) {
    return { text: "Unworn units can be returned within 3 days of delivery with the lace intact. Full details are on our FAQs page.", action: { label: "Read FAQs", route: "faqs" } };
  }
  if (/(care|wash|maintain|revamp|refresh|detangle)/.test(t)) {
    return { text: "Wash every 7–10 wears with a sulphate-free shampoo, sleep in satin, and book her a revamp when she needs spa time — our stylists revive any unit.", action: { label: "Wig care & revamps", route: "wigCare" } };
  }
  if (/(human|agent|whatsapp|staff|call|real person|operator)/.test(t)) {
    return { text: "Of course, Queen — continue with our stylists directly on WhatsApp. We typically reply within minutes during business hours.", wa: true };
  }
  if (/(thank|thanks|ok|okay|great|love)/.test(t)) {
    return { text: "Always a pleasure 👑 Anything else — orders, pricing, shipping, care or custom crowns?" };
  }
  return { text: "Noted, Queen 👑 A stylist can give you an exact answer right away on WhatsApp — or ask me about orders, pricing, shipping, wig care or custom crowns.", chips: ["Talk to a human"] };
}

/* ── UI ──────────────────────────────────────────────────────────────────── */

let panel = null;
let log = null;
let greeted = false;
let unreadDot = null;

export function initChat() {
  if (qs("#chat-root")) return;

  const root = el("div", { id: "chat-root" });

  /* Floating actions (WhatsApp above the concierge bubble) */
  const fabs = el("div", { class: "chat-fabs" });
  const waFab = el("a", {
    class: "chat-fab chat-fab--wa",
    href: waLink("Hello Crowned by Zohbug 👑 I have a question"),
    target: "_blank", rel: "noopener noreferrer",
    "aria-label": "Chat with us on WhatsApp",
  });
  waFab.innerHTML = icon("chat");

  const fab = el("button", {
    class: "chat-fab chat-fab--main",
    type: "button",
    "aria-label": "Open the Crown Concierge chat",
    "aria-expanded": "false",
    "aria-controls": "chat-panel",
  });
  fab.innerHTML = icon("chat");
  unreadDot = el("span", { class: "chat-fab__dot", "aria-hidden": "true" });
  fab.appendChild(unreadDot);
  fab.addEventListener("click", () => togglePanel(fab));

  fabs.append(waFab, fab);

  /* Panel */
  panel = el("div", { class: "chat-panel", id: "chat-panel", role: "dialog", "aria-modal": "false", "aria-label": "Crown Concierge chat" });

  const head = el("div", { class: "chat-panel__head" });
  const avatar = el("span", { class: "chat-panel__avatar", "aria-hidden": "true" });
  avatar.innerHTML = icon("crown");
  const headText = el("div", {});
  const title = el("span", { class: "chat-panel__title" }, "Crown Concierge");
  const sub = el("span", { class: "chat-panel__sub" }, "Typically replies in minutes");
  headText.append(title, sub);
  const close = el("button", { class: "icon-btn", type: "button", "aria-label": "Close chat" });
  close.innerHTML = icon("close");
  close.addEventListener("click", () => togglePanel(null));
  head.append(avatar, headText, close);

  log = el("div", { class: "chat-log", "aria-live": "polite", "aria-label": "Chat messages" });

  const chips = el("div", { class: "chat-chips", role: "group", "aria-label": "Quick replies" });
  QUICK_REPLIES.slice(0, 4).forEach((q) => chips.appendChild(chipBtn(q)));

  const form = el("form", { class: "chat-input", "aria-label": "Send a message" });
  const input = el("input", {
    class: "form-input", type: "text", placeholder: "Ask about crowns, orders…",
    "aria-label": "Your message", autocomplete: "off", maxlength: "500",
  });
  const send = el("button", { class: "btn btn--primary btn--sm", type: "submit", "aria-label": "Send message" });
  send.innerHTML = icon("arrow-right");
  form.append(input, send);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    sendMessage(text);
  });

  panel.append(head, log, chips, form);
  root.append(fabs, panel);
  document.body.appendChild(root);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("is-open")) togglePanel(null);
  });
}

function chipBtn(label, wa = false) {
  const chip = el("button", { class: "chip", type: "button" }, label);
  if (wa) {
    chip.addEventListener("click", () => window.open(waLink(`Hello Crowned by Zohbug 👑 (${label})`), "_blank", "noopener"));
  } else {
    chip.addEventListener("click", () => sendMessage(label));
  }
  return chip;
}

function togglePanel(fab) {
  const open = panel.classList.toggle("is-open");
  if (fab) fab.setAttribute("aria-expanded", String(open));
  if (open) {
    unreadDot?.remove();
    if (!greeted) {
      greeted = true;
      receive({ text: "Hello, Queen 👑 I'm Zoh, your Crown Concierge. Ask me anything — orders, pricing, shipping, wig care — or tap a shortcut below.", chips: QUICK_REPLIES.slice(0, 3) });
    }
    panel.querySelector(".chat-input input")?.focus();
  } else {
    qsa(".chat-fab--main").forEach((f) => f.setAttribute("aria-expanded", "false"));
  }
}

/** User → concierge. Swap the bot reply for a network call when the chat API ships. */
function sendMessage(text) {
  addBubble(text, "user");
  const reply = botReply(text);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => receive(reply), reduced ? 120 : 750);
}

/** Concierge → user (with typing indicator). */
function receive(reply) {
  const typing = el("div", { class: "chat-msg chat-msg--bot chat-typing", "aria-hidden": "true" });
  typing.append(el("i", {}), el("i", {}), el("i", {}));
  log.appendChild(typing);
  scrollLog();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => {
    typing.remove();
    addBubble(reply.text, "bot", reply);
  }, reduced ? 100 : 650);
}

function addBubble(text, who, reply = null) {
  const msg = el("div", { class: `chat-msg chat-msg--${who}` });
  msg.textContent = text;

  if (who === "bot" && reply) {
    if (reply.action) {
      const btn = el("a", { class: "btn btn--gold btn--sm chat-msg__action", href: urlFor(reply.route) }, reply.action.label);
      msg.appendChild(btn);
    }
    if (reply.wa) {
      const btn = el("a", {
        class: "btn btn--sm chat-msg__action",
        href: waLink("Hello Crowned by Zohbug 👑 I was chatting with the Concierge"),
        target: "_blank", rel: "noopener noreferrer",
        style: "background:#25D366;color:#fff",
      }, "Continue on WhatsApp");
      msg.appendChild(btn);
    }
  }

  log.appendChild(msg);
  scrollLog();
  if (who === "bot" && !panel.classList.contains("is-open") && unreadDot?.isConnected === false) {
    /* panel closed and dot already removed — nothing to do */
  }
}

function scrollLog() {
  log.scrollTop = log.scrollHeight;
}

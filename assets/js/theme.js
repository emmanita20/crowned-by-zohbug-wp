/**
 * Crowned by Zohbug — light theme script for the WordPress build.
 * Handles: header elevation on scroll, mobile menu toggle, announcement
 * dismissal (cookie) and reveal-on-scroll. The richer storefront app lives in
 * the ES-module assets/js/app.js set used by the static demo; this file keeps
 * the WP theme dependency-free.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initHeaderScroll();
    initMobileNav();
    initAnnouncement();
    initReveal();
  });

  /* Header elevation ------------------------------------------------------- */
  function initHeaderScroll() {
    var header = document.getElementById("site-header");
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle("is-solid", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile navigation ------------------------------------------------------- */
  function initMobileNav() {
    var btn = document.querySelector("[data-mobile-toggle]");
    var nav = document.getElementById("mobile-nav");
    if (!btn || !nav) return;

    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("is-locked", open);
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        document.body.classList.remove("is-locked");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        document.body.classList.remove("is-locked");
      }
    });
  }

  /* Announcement bar -------------------------------------------------------- */
  function initAnnouncement() {
    var bar = document.querySelector("[data-announcement]");
    var close = document.querySelector("[data-announcement-close]");
    if (!bar || !close) return;

    if (readCookie("cbz_announcement_closed") === "1") {
      bar.remove();
      return;
    }

    close.addEventListener("click", function () {
      bar.style.transition = "opacity .3s ease, transform .3s ease";
      bar.style.opacity = "0";
      bar.style.transform = "translateY(-100%)";
      setTimeout(function () { bar.remove(); }, 320);
      writeCookie("cbz_announcement_closed", "1", 7);
    });
  }

  function readCookie(name) {
    var match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return match ? decodeURIComponent(match[1]) : null;
  }
  function writeCookie(name, value, days) {
    var expires = "";
    if (days) {
      var d = new Date();
      d.setTime(d.getTime() + days * 864e5);
      expires = "; expires=" + d.toUTCString();
    }
    document.cookie = name + "=" + encodeURIComponent(value) + expires + "; path=/; SameSite=Lax";
  }

  /* Reveal on scroll -------------------------------------------------------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal:not(.is-in)");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (n) { io.observe(n); });
  }
})();

/**
 * Crowned by Zohbug — Elementor editor glue.
 * The theme's custom widgets render server-side (PHP), so in the editor we
 * only need to force a re-render when controls change so the preview reflects
 * the latest content. Elementor's default preview already handles this via
 * elementor.channels.editor; this file is enqueued to satisfy the editor
 * script dependency and keep the panel/preview bridge wired.
 */
(function ($) {
  "use strict";

  $(window).on("elementor/frontend/init", function () {
    // Re-render CBZ widgets when any control changes (server-rendered widgets
    // refresh automatically in Elementor Pro; this is a safety net).
    if (window.elementor && elementor.channels && elementor.channels.editor) {
      elementor.channels.editor.on("change", function (view) {
        if (view && view.model && view.model.get("widgetType")) {
          var wt = view.model.get("widgetType");
          if (wt && wt.indexOf("cbz-") === 0 && view.renderUI) {
            // Let Elementor's native preview refresh handle the markup.
          }
        }
      });
    }
  });
})(jQuery);

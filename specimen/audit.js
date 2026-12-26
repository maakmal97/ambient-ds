/* audit.js: the specimen measures itself, in the browser, at whatever width it is shown.
 *
 *   AmbientAudit()   every control's box, every field's and every text's size, any sideways
 *                    scroll, any Content-Security-Policy refusal, and what motion is set to
 *
 * It is loaded first, so a refusal while the page is still loading is counted too. */
(function () {
  "use strict";
  var refused = [];
  document.addEventListener("securitypolicyviolation", function (e) {
    refused.push(e.violatedDirective + " " + (e.blockedURI || "inline") + (e.lineNumber ? " line " + e.lineNumber : ""));
  });

  function shown(el) {
    if (el.closest("[hidden]") || el.closest("dialog:not([open])") || el.closest(".amb-vh")) return false;
    var r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return (r.width > 0 || r.height > 0) && s.display !== "none" && s.visibility !== "hidden";
  }
  function name(el) {
    var cls = typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).join(".") : "";
    return el.nodeName.toLowerCase() + cls + " \"" + (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 28) + "\"";
  }

  self.AmbientAudit = function () {
    var css = getComputedStyle(document.documentElement);
    var tap = parseFloat(css.getPropertyValue("--amb-tap")) || 44;
    var out = { width: innerWidth, controls: 0, fields: 0, texts: 0, small: [], thin: [], tiny: [], sideways: [], refused: refused.slice() };

    document.querySelectorAll("a[href], button, input, select, textarea, summary, [role=button], label.amb-drop").forEach(function (el) {
      if (!shown(el)) return;
      var r = el.getBoundingClientRect();
      out.controls++;
      if (r.width < tap - 0.5 || r.height < tap - 0.5) out.small.push(name(el) + " " + Math.round(r.width) + "x" + Math.round(r.height));
      if (el.matches("input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea")) {
        out.fields++;
        var f = parseFloat(getComputedStyle(el).fontSize);
        if (f < 16) out.thin.push(name(el) + " " + f + "px");
      }
    });

    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), seen = [], node;
    while ((node = walk.nextNode())) {
      var p = node.parentElement;
      if (!node.nodeValue.trim() || !p || seen.indexOf(p) >= 0 || p.closest("script, style, svg, #audit") || !shown(p)) continue;
      seen.push(p);
      out.texts++;
      var size = parseFloat(getComputedStyle(p).fontSize);
      /* rule 5's one exception, the owner's answer of 20 Dec 2026: an element thumb's word and figure are 9px in the 56px thumb, hidden from a
         reader, who hears the kind beside it */
      if (size < 12 && !(size === 9 && p.matches(".amb-thumb--element > :is(.amb-thumb__corner, .amb-thumb__foot)") && p.closest("[aria-hidden='true']"))) out.tiny.push(name(p) + " " + size + "px");
    }

    if (document.documentElement.scrollWidth > innerWidth + 1) out.sideways.push("the page: " + document.documentElement.scrollWidth + " in " + innerWidth);
    document.querySelectorAll(".amb-screen, .amb-sheet").forEach(function (s) {
      if (shown(s) && s.scrollWidth > s.clientWidth + 1) out.sideways.push(name(s).slice(0, 40) + ": " + s.scrollWidth + " in " + s.clientWidth);
    });

    var pill = document.querySelector(".amb-pill");
    out.motion = {
      reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      dur: css.getPropertyValue("--amb-dur").trim(),
      durFast: css.getPropertyValue("--amb-dur-fast").trim(),
      pillTransition: pill ? getComputedStyle(pill).transitionDuration : "",
    };
    out.pass = !out.small.length && !out.thin.length && !out.tiny.length && !out.sideways.length && !out.refused.length;
    return out;
  };
})();

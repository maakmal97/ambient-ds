/* specimen.js: what the specimen page does that is not the system's: the theme button, the tab
 * that follows the scroll, the secret that shows and hides, the map's filter, a pattern drawn
 * where a payment code would stand, and the audit's report. */
(function () {
  "use strict";
  var root = document.documentElement, page = document.getElementById("top");
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  /* ---- theme: follow the device until the button is pressed ---- */
  var themeBtn = document.getElementById("theme");
  function isDark() {
    var set = root.getAttribute("data-theme");
    return set ? set === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function showTheme() {
    var use = themeBtn && themeBtn.querySelector("use");
    if (use) use.setAttribute("href", isDark() ? "#amb-sun" : "#amb-moon");
    drawCodes();
  }
  if (themeBtn) themeBtn.addEventListener("click", function () { Ambient.theme(isDark() ? "light" : "dark"); showTheme(); });

  /* ---- the tab for the section on screen ---- */
  var tabs = $$("#page > .amb-dock .amb-tab");
  if (page && "IntersectionObserver" in self) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tabs.forEach(function (t) {
          if (t.getAttribute("href") === "#" + en.target.id) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
        });
      });
    }, { root: page, rootMargin: "-10% 0px -80% 0px" });
    $$("section.spec-anchor").forEach(function (s) { io.observe(s); });
  }

  /* ---- a secret: masked, then in full, then masked again ---- */
  document.addEventListener("click", function (e) {
    var row = e.target.closest ? e.target.closest("[data-spec-reveal]") : null;
    if (!row) return;
    var full = row.getAttribute("data-state") !== "full";
    row.setAttribute("data-state", full ? "full" : "masked");
    row.setAttribute("aria-label", full ? "Card number " + row.getAttribute("data-full") + ". Hide" : "Card number, ending 4821, hidden. Show");
    var text = row.getAttribute(full ? "data-full" : "data-masked");
    row.querySelector(".amb-plate__value").textContent = text;
    row.querySelector(".amb-plate__act").textContent = full ? "Hide" : "Show";
    var card = document.getElementById(row.getAttribute("data-spec-reveal"));
    if (card) card.textContent = text;
  });

  /* ---- buttons that only say something ---- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-spec-toast]") : null;
    if (el && el.tagName === "A") e.preventDefault();
    if (el && el.getAttribute("aria-disabled") !== "true") Ambient.toast(el.getAttribute("data-spec-toast"));
  });

  /* ---- a group that folds: the page flips the button's aria-expanded, as an app does, and Ambient's stylesheet hides or draws the part's rows ---- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".amb-table__toggle") : null;
    if (b) b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") === "true" ? "false" : "true");
  });

  /* ---- a row of fields: its Reset stands from the first draw, dimmed while every figure is where the row began; it wakes once one
     differs and puts them back, as an app does (the 0.7.42 review's L2). Registered after the toast, so a live Reset still says so ---- */
  function firstChoice(s) { var d = Array.prototype.findIndex.call(s.options, function (o) { return o.defaultSelected; }); return d < 0 ? 0 : d; }
  function rowMoved(row) {
    return Array.prototype.some.call(row.querySelectorAll("input, select"), function (c) {
      return c.tagName === "SELECT" ? c.selectedIndex !== firstChoice(c) : c.value !== c.defaultValue;
    });
  }
  document.addEventListener("input", function (e) {
    var row = e.target.closest ? e.target.closest(".amb-fields") : null, act = row && row.querySelector(".amb-fields__act");
    if (act) act.setAttribute("aria-disabled", rowMoved(row) ? "false" : "true");
  });
  document.addEventListener("click", function (e) {
    var act = e.target.closest ? e.target.closest(".amb-fields__act") : null, row = act && act.closest(".amb-fields");
    if (!row || act.getAttribute("aria-disabled") === "true") return;
    Array.prototype.forEach.call(row.querySelectorAll("input, select"), function (c) {
      if (c.tagName === "SELECT") c.selectedIndex = firstChoice(c); else c.value = c.defaultValue;
      c.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  /* ---- a form here goes nowhere: the policy allows no form to be sent ---- */
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    Ambient.toast("This is a specimen: nothing was unlocked");
  });

  /* ---- the admin list: a handle's arrow keys move its row, and it is said aloud ---- */
  document.addEventListener("amb:move", function (e) {
    var li = e.target.closest ? e.target.closest("li") : null, up = e.detail.by < 0;
    var other = li && (up ? li.previousElementSibling : li.nextElementSibling);
    if (!other) return;
    li.parentNode.insertBefore(up ? li : other, up ? other : li);
    e.target.focus();
    Ambient.say("Moved " + (up ? "up" : "down") + ", now " + (Array.prototype.indexOf.call(li.parentNode.children, li) + 1) + " of " + li.parentNode.children.length);
  });
  document.addEventListener("amb:refused", function (e) { Ambient.toast(e.detail.count + " not taken: PDF or CSV only"); });

  /* ---- a head that sorts: Ambient has set aria-sort and fired amb:sort on the table; the rows are sorted here, as an app does it
     (a date by its datetime, figures by their number, a % after one included, words by locale with the digits in a word taken as numbers, so A3 stands before A12), and Ambient never moves one ---- */
  document.addEventListener("amb:sort", function (e) {
    var th = e.target.querySelector('[data-amb-sort="' + e.detail.key + '"]').closest("th"), at = Array.prototype.indexOf.call(th.parentNode.children, th), body = e.target.tBodies[0];
    var key = function (c) { var t = c.querySelector("time[datetime]"); return t ? t.getAttribute("datetime") : c.textContent.trim(); };
    var num = function (s) { return /^[+-]?[\d,]*\.?\d+%?$/.test(s) ? parseFloat(s.replace(/,/g, "")) : NaN; };
    Array.prototype.slice.call(body.rows).sort(function (a, b) {
      var x = key(a.children[at]), y = key(b.children[at]), d = isNaN(num(x)) || isNaN(num(y)) ? x.localeCompare(y, undefined, { numeric: true }) : num(x) - num(y);
      return e.detail.order === "ascending" ? d : -d;
    }).forEach(function (r) { body.appendChild(r); });
  });

  /* ---- column groups in a wide statement (G23): the Segment above the frame chooses which group shows, as an app does it. Ambient marks the
     groups and hides nothing: this sets hidden on every cell of a group the choice stands down, and on its head. The year always shows ---- */
  document.addEventListener("amb:change", function (e) {
    var seg = e.target.closest ? e.target.closest(".amb-segment") : null, frame = seg && seg.nextElementSibling;
    if (!frame || !frame.classList.contains("amb-wide") || !frame.querySelector("[data-amb-group]")) return;
    $$("[data-amb-group]", frame).forEach(function (cell) {
      var group = cell.getAttribute("data-amb-group");
      cell.hidden = e.detail.value !== "all" && group !== e.detail.value && group !== "year";
    });
  });

  /* ---- the map's filter ---- */
  var filter = document.getElementById("mapfilter");
  if (filter) filter.addEventListener("amb:change", function (e) {
    $$("#maprows tr").forEach(function (tr) { tr.hidden = !!e.detail.value && tr.getAttribute("data-decision") !== e.detail.value; });
  });

  /* ---- where a payment code would stand: a pattern, seeded, that pays nobody ---- */
  function drawCodes() {
    var ink = getComputedStyle(root).getPropertyValue("--amb-qr-ink").trim() || "#000";
    $$("canvas.spec-code").forEach(function (cv) {
      var n = 29, cell = 10, seed = 20261112, g = cv.getContext("2d");
      cv.width = cv.height = n * cell;
      g.fillStyle = ink;
      function eye(x, y) {
        g.fillRect(x * cell, y * cell, 7 * cell, 7 * cell);
        g.clearRect((x + 1) * cell, (y + 1) * cell, 5 * cell, 5 * cell);
        g.fillRect((x + 2) * cell, (y + 2) * cell, 3 * cell, 3 * cell);
      }
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        var corner = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
        if (!corner && seed / 2147483648 < 0.48) g.fillRect(x * cell, y * cell, cell, cell);
      }
      eye(0, 0); eye(n - 7, 0); eye(0, n - 7);
    });
  }

  /* ---- the audit, written where it can be read ---- */
  function report() {
    var box = document.getElementById("audit"), a = self.AmbientAudit ? self.AmbientAudit() : null;
    if (!box || !a) return;
    var line = function (n, what, bad, floor) { return n + " " + what + ", " + (bad.length ? bad.length + " under " + floor + ": " + bad.join("; ") : "none under " + floor); };
    box.textContent = [
      (a.pass ? "PASS" : "FAIL") + " at " + a.width + "px wide",
      line(a.controls, "controls", a.small, "44px"),
      line(a.fields, "fields", a.thin, "16px"),
      line(a.texts, "runs of text", a.tiny, "12px"),
      a.sideways.length ? "sideways scroll: " + a.sideways.join("; ") : "no sideways scroll",
      a.refused.length ? "refused by the Content-Security-Policy: " + a.refused.join("; ") : "nothing refused by the Content-Security-Policy",
      "motion: " + a.motion.dur + " and " + a.motion.durFast + (a.motion.reduced ? ", reduced motion is on" : ", reduced motion is off") + "; a pill's transition runs " + a.motion.pillTransition,
    ].join("\n");
    box.setAttribute("data-pass", a.pass ? "yes" : "no");
  }

  showTheme();
  var settle = 0;
  function later() { clearTimeout(settle); settle = setTimeout(report, 250); }
  self.addEventListener("resize", later);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", showTheme);
  later();
})();

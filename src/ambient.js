/* ambient.js: the little behaviour the components need. One file, no dependency, served from the
 * app's own origin (script-src 'self'); it writes no style attribute and no markup. Everything is
 * delegated from the document, so parts drawn later work without being wired.
 *
 *   data-amb-open="id"      opens the <dialog class="amb-sheet"> with that id
 *   data-amb-close          closes the sheet it is in; a tap on the scrim closes one too
 *   data-amb-copy           copies its value (the attribute, or the .amb-plate__value inside) and says so
 *   .amb-segment__opt       presses itself and releases its neighbours, then fires amb:change
 *     data-amb-mood="name"  ...and takes the shell to that mood
 *   .amb-more               opens and closes the drawer named by aria-controls
 *   .amb-drop               shows a file being dragged over it, and hands a dropped file to its input
 *
 * Nothing here waits on a transition or an animation ending: reduced motion sets both durations
 * to nothing, and a timer of nothing still fires. */
(function () {
  "use strict";
  var root = document.documentElement;

  /** A duration token in milliseconds, as the page has it now (0 under reduced motion). */
  function ms(name) {
    var v = getComputedStyle(root).getPropertyValue(name).trim(), n = parseFloat(v) || 0;
    return /ms$/.test(v) ? n : n * 1000;
  }

  /* ---- toast ---- */
  var toastTimer = 0;
  function toast(text, el) {
    el = el || document.querySelector("[data-amb-toast]");
    if (!el) return;
    (el.querySelector(".amb-toast__text") || el).textContent = text;
    /* a popover is shown again so it lands above a sheet opened since */
    if (el.hasAttribute("popover") && el.showPopover) {
      try { el.hidePopover(); } catch (e) { /* it was not open */ }
      try { el.showPopover(); } catch (e) { /* stay in the page */ }
    }
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-on");
      setTimeout(function () {
        if (el.classList.contains("is-on") || !el.hidePopover) return;
        try { el.hidePopover(); } catch (e) { /* already gone */ }
      }, ms("--amb-dur"));
    }, 2400);
  }

  /* ---- copy ---- */
  function legacyCopy(text) {
    var host = document.querySelector("dialog[open]") || document.body, ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.className = "amb-vh";
    host.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    host.removeChild(ta);
    return ok ? Promise.resolve() : Promise.reject(new Error("copy refused"));
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  /* ---- mood and theme ---- */
  function mood(name, el) {
    el = el || root;
    if (el.getAttribute("data-mood") === name) return;
    el.classList.add("amb-glide");
    el.setAttribute("data-mood", name);
    clearTimeout(el.ambGlide);
    el.ambGlide = setTimeout(function () { el.classList.remove("amb-glide"); }, ms("--amb-dur") * 2 + 60);
  }
  /** "light", "dark", or nothing to follow the device. */
  function theme(name, el) {
    el = el || root;
    if (name) el.setAttribute("data-theme", name); else el.removeAttribute("data-theme");
  }

  /* ---- clicks ---- */
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null, el;
    if (!t) return;

    if ((el = t.closest("[data-amb-open]"))) {
      var sheet = document.getElementById(el.getAttribute("data-amb-open"));
      if (sheet && sheet.showModal && !sheet.open) sheet.showModal();
      return;
    }
    if ((el = t.closest("[data-amb-close]"))) {
      var inside = el.closest("dialog");
      if (inside) inside.close();
      return;
    }
    /* the scrim belongs to the dialog element, so a tap outside its box lands on the dialog itself */
    if (t.nodeName === "DIALOG" && t.classList.contains("amb-sheet")) {
      var r = t.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close();
      return;
    }
    if ((el = t.closest(".amb-segment__opt"))) {
      var seg = el.closest(".amb-segment"), opts = seg ? seg.querySelectorAll(".amb-segment__opt") : [];
      for (var i = 0; i < opts.length; i++) opts[i].setAttribute("aria-pressed", opts[i] === el ? "true" : "false");
      if (el.hasAttribute("data-amb-mood")) mood(el.getAttribute("data-amb-mood"), el.closest(".amb-shell") || root);
      el.dispatchEvent(new CustomEvent("amb:change", { bubbles: true, detail: { value: el.value || el.getAttribute("data-value") || "" } }));
      return;
    }
    if ((el = t.closest(".amb-more[aria-controls]"))) {
      var box = document.getElementById(el.getAttribute("aria-controls")), open = el.getAttribute("aria-expanded") !== "true";
      el.setAttribute("aria-expanded", open ? "true" : "false");
      if (box) box.hidden = !open;
      if (el.hasAttribute("data-amb-less")) {
        if (!el.hasAttribute("data-amb-more")) el.setAttribute("data-amb-more", el.textContent);
        el.textContent = el.getAttribute(open ? "data-amb-less" : "data-amb-more");
      }
      return;
    }
    if ((el = t.closest("[data-amb-copy]")) && el.getAttribute("aria-disabled") !== "true") {
      var from = el.querySelector(".amb-plate__value") || el, name = el.querySelector(".amb-plate__label");
      var value = el.getAttribute("data-amb-copy") || from.textContent.trim();
      var label = el.getAttribute("data-amb-label") || (name ? name.textContent.trim() : "Value");
      var row = el;
      copy(value).then(function () {
        row.classList.add("is-copied");
        setTimeout(function () { row.classList.remove("is-copied"); }, 1200);
        toast(label + " copied");
      }, function () { toast("Could not copy"); });
    }
  });

  /* ---- a file dragged over a drop zone ---- */
  function zoneOf(e) { return e.target && e.target.closest ? e.target.closest(".amb-drop") : null; }
  ["dragenter", "dragover"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var z = zoneOf(e);
      if (!z) return;
      e.preventDefault();
      z.classList.add("is-over");
    });
  });
  ["dragleave", "drop"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var z = zoneOf(e);
      if (!z || (type === "dragleave" && z.contains(e.relatedTarget))) return;
      z.classList.remove("is-over");
      if (type !== "drop") return;
      e.preventDefault();
      var input = z.querySelector('input[type="file"]');
      if (!input || !e.dataTransfer || !e.dataTransfer.files.length) return;
      try { input.files = e.dataTransfer.files; } catch (err) { return; }
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  self.Ambient = { toast: toast, copy: copy, mood: mood, theme: theme, ms: ms };
})();

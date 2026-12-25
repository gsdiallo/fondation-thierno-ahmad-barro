/* Fondation Thierno Ahmad Barro — Accessibilité 2027
   Trois préférences locales (texte, contraste, mouvement), un dialogue natif,
   réinitialisation et restauration du focus. Aucun contenu ne quitte le navigateur. */
(function () {
  "use strict";

  var KEY = "ftab.a11y.v1";
  var root = document.documentElement;
  var lang = (root.lang || "fr").slice(0, 2).toLowerCase();
  if (lang !== "en" && lang !== "ar") lang = "fr";
  var DICT = {
    fr: { on: "Préférence enregistrée : {name} activé.", off: "Préférence enregistrée : {name} désactivé.", reset: "Préférences réinitialisées.", text: "Texte plus grand", contrast: "Contraste renforcé", reduce: "Réduire les animations" },
    en: { on: "Preference saved: {name} enabled.", off: "Preference saved: {name} disabled.", reset: "Preferences reset.", text: "Larger text", contrast: "Higher contrast", reduce: "Reduce animations" },
    ar: { on: "تم حفظ التفضيل: تم تفعيل {name}.", off: "تم حفظ التفضيل: تم إيقاف {name}.", reset: "تمت إعادة تعيين التفضيلات.", text: "نص أكبر", contrast: "تباين أقوى", reduce: "تقليل الحركات" }
  };
  var t = DICT[lang];

  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var state = { text: false, contrast: false, reduce: false };
  try {
    var saved = JSON.parse(window.localStorage.getItem(KEY) || "{}") || {};
    state.text = saved.text === true;
    state.contrast = saved.contrast === true;
    state.reduce = saved.reduce === true;
  } catch (e) { /* stockage indisponible */ }

  function store() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function apply() {
    root.classList.toggle("a11y-text-large", state.text);
    root.classList.toggle("a11y-contrast", state.contrast);
    root.classList.toggle("a11y-reduce-motion", state.reduce || mq.matches);
  }

  var switches = Array.prototype.slice.call(document.querySelectorAll("[data-a11y-setting]"));
  function sync() {
    switches.forEach(function (sw) {
      var key = sw.getAttribute("data-a11y-setting");
      var on = key === "reduce" ? (state.reduce || mq.matches) : state[key] === true;
      sw.setAttribute("aria-checked", on ? "true" : "false");
      if (key === "reduce") {
        if (mq.matches) sw.setAttribute("disabled", ""); else sw.removeAttribute("disabled");
      }
    });
  }

  apply();
  sync();

  var dialog = document.querySelector("dialog.a11y-dialog");
  if (!dialog) return;
  var closeBtn = dialog.querySelector("[data-a11y-close]");
  var status = dialog.querySelector(".a11y-dialog__status");
  var lastTrigger = null;

  function announce(message) {
    if (!status) return;
    status.textContent = "";
    window.setTimeout(function () { status.textContent = message; }, 30);
  }

  function openDialog(trigger) {
    lastTrigger = trigger || document.activeElement;
    if (status) status.textContent = "";
    if (typeof dialog.showModal === "function") {
      try { dialog.showModal(); } catch (e) { dialog.setAttribute("open", ""); }
    } else { dialog.setAttribute("open", ""); }
    if (closeBtn && typeof closeBtn.focus === "function") closeBtn.focus();
  }

  function closeDialog() {
    if (typeof dialog.close === "function") {
      try { dialog.close(); } catch (e) { dialog.removeAttribute("open"); }
    } else { dialog.removeAttribute("open"); }
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-a11y-open]"), function (trigger) {
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      openDialog(trigger);
    });
  });
  if (closeBtn) closeBtn.addEventListener("click", closeDialog);
  dialog.addEventListener("click", function (event) { if (event.target === dialog) closeDialog(); });
  dialog.addEventListener("cancel", function (event) { event.preventDefault(); closeDialog(); }); // Échap
  dialog.addEventListener("close", function () {
    if (status) status.textContent = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  });

  switches.forEach(function (sw) {
    sw.addEventListener("click", function () {
      var key = sw.getAttribute("data-a11y-setting");
      if (key === "reduce" && mq.matches) return;
      if (key !== "text" && key !== "contrast" && key !== "reduce") return;
      state[key] = !state[key];
      apply(); sync(); store();
      announce((state[key] ? t.on : t.off).replace("{name}", t[key]));
    });
  });

  var reset = dialog.querySelector("[data-a11y-reset]");
  if (reset) reset.addEventListener("click", function () {
    state.text = false; state.contrast = false; state.reduce = false;
    apply(); sync(); store(); announce(t.reset);
  });

  if (mq.addEventListener) mq.addEventListener("change", function () { apply(); sync(); });
  window.addEventListener("storage", function (event) {
    if (event.key !== KEY) return;
    try {
      var next = JSON.parse(event.newValue || "{}") || {};
      state.text = next.text === true; state.contrast = next.contrast === true; state.reduce = next.reduce === true;
      apply(); sync();
    } catch (e) {}
  });
})();

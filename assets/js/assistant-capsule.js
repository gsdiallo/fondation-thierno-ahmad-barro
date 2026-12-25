/* ==========================================================================
   Assistant Aminata — capsule style « Aida » (declinaison Fondation)
   ---------------------------------------------------------------------------
   Reuse le widget existant (assistant.js) — meme bouton, meme panneau, meme
   FAQ. Ce script ne fait que l'habillage :

   - capsule flottante (bas a droite) : portrait du BUSTE dans un cercle a
     bordure ocre, sur un disque rond (comme Aida), texte
     « UNE QUESTION ? / Demandez à Aminata », bouton rond icone de parole ;
   - bulle d'accueil 20 s, puis silence (retour au survol) ;
   - au defilement, la capsule se reduit en pastille ronde (buste seul) ;
   - glisser-deposer partout (toute la surface), position memorisee ;
   - bande d'appel de l'accueil : bouton + questions rapides.
   Aucun changement au texte des reponses (dans assistant.js).
   ========================================================================== */
(function () {
  "use strict";

  var root = document.querySelector("[data-assistant]");
  if (!root) return;

  var launcher = root.querySelector("[data-gh-launcher]");
  var panel = root.querySelector("[data-gh-panel]");
  var input = root.querySelector("[data-gh-input]");
  if (!launcher || !panel) return;

  var html = document.documentElement;
  var POS_KEY = "ftab.assistant.capsule";
  var GREET_MS = 20000;

  html.classList.add("gh-capsule");

  /* ------------------------------------------------------------- capsule */
  function buildCapsule() {
    var img = launcher.querySelector("img");
    var avatar = document.createElement("span");
    avatar.className = "gh-avatar";
    avatar.setAttribute("aria-hidden", "true");
    if (img) {
      img.setAttribute("src", "assets/img/assistant/buste.png");
      img.setAttribute("alt", "");
      img.setAttribute("draggable", "false");
      img.removeAttribute("loading");
      img.removeAttribute("width");
      img.removeAttribute("height");
      avatar.appendChild(img);
    }
    var texte = document.createElement("span");
    texte.className = "gh-cap-texte";
    texte.innerHTML = '<span class="gh-cap-kicker">Une question ?</span><span class="gh-cap-nom">Demandez \u00e0 Aminata</span>';
    var fleche = document.createElement("span");
    fleche.className = "gh-cap-fleche";
    fleche.setAttribute("aria-hidden", "true");
    fleche.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-4.5 4V16H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>';
    launcher.insertBefore(avatar, launcher.firstChild);
    launcher.insertBefore(texte, avatar.nextSibling);
    launcher.appendChild(fleche);
    /* la classe is-in du script d'origine ne doit pas alterer la capsule */
    launcher.classList.add("is-in");
    ["left","top","right","bottom"].forEach(function (k) { launcher.style.removeProperty(k); });
  }

  /* -------------------------------------------------------- etat ouvert */
  function isOpen() {
    return panel.classList.contains("is-open");
  }
  function openPanel() {
    if (isOpen()) return;
    launcher.click();
    window.setTimeout(function () {
      if (!isOpen()) {
        panel.hidden = false;
        panel.setAttribute("aria-hidden", "false");
        launcher.setAttribute("aria-expanded", "true");
        launcher.classList.add("is-open");
        panel.classList.add("is-open");
        document.body.classList.add("gh-open");
      }
    }, 0);
  }
  function ask(q) {
    openPanel();
    window.setTimeout(function () {
      if (!input) return;
      input.value = q;
      var form = input.form;
      if (form) {
        var ev = document.createEvent("Event");
        ev.initEvent("submit", true, true);
        form.dispatchEvent(ev);
      }
      input.value = "";
    }, 120);
  }

  /* -------------------------------------------------------- bulle d'accueil */
  var greetTimer = window.setTimeout(function () {
    if (!isOpen()) launcher.classList.add("is-talk");
  }, 3000);
  window.setTimeout(function () {
    launcher.classList.remove("is-talk");
    launcher.classList.add("is-quiet");
  }, GREET_MS);

  var bubble = launcher.querySelector("[data-gh-bubble]");
  if (bubble) {
    bubble.setAttribute("role", "button");
    bubble.setAttribute("tabindex", "0");
    bubble.setAttribute("aria-label", "Ouvrir la conversation avec Aminata");
  }

  /* ------------------------------------------------------- defilement : rond */
  var scrolled = false;
  function syncSize() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var small = y > 40;
    if (small !== scrolled) {
      scrolled = small;
      launcher.classList.toggle("is-scrolled", small);
    }
  }
  window.addEventListener("scroll", syncSize, { passive: true });

  /* ----------------------------------------------- glisser-deposer memorise */
  var start = null;
  var moved = false;

  function place(x, y, remember) {
    var vw = window.innerWidth, vh = window.innerHeight;
    var r = launcher.getBoundingClientRect();
    var w = r.width || 270, h = r.height || 74;
    var px = Math.min(Math.max(4, x), Math.max(4, vw - w - 4));
    var py = Math.min(Math.max(4, y), Math.max(4, vh - h - 4));
    launcher.style.setProperty("left", Math.round(px) + "px", "important");
    launcher.style.setProperty("top", Math.round(py) + "px", "important");
    launcher.style.setProperty("right", "auto", "important");
    launcher.style.setProperty("bottom", "auto", "important");
    launcher.classList.add("is-placed");
    if (remember) {
      try {
        localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(px), y: Math.round(py) }));
      } catch (e) {}
    }
  }
  function restore() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(POS_KEY) || "null"); } catch (e) {}
    if (!raw || typeof raw.x !== "number" || typeof raw.y !== "number") return;
    if (raw.x > window.innerWidth - 40 || raw.y > window.innerHeight - 40) return;
    place(raw.x, raw.y, false);
  }
  function resetPos() {
    try { localStorage.removeItem(POS_KEY); } catch (e) {}
    launcher.style.removeProperty("left");
    launcher.style.removeProperty("top");
    launcher.style.removeProperty("right");
    launcher.style.removeProperty("bottom");
    launcher.classList.remove("is-placed");
  }

  /* Le glisser est fait par assistant.js (pointerdown/move/up). Ici on protege
     seulement le clic juste apres un geste : assistant.js pose draggede lui-meme. */
  launcher.addEventListener("contextmenu", function (e) { e.preventDefault(); resetPos(); });
  window.addEventListener("resize", function () {
    if (launcher.classList.contains("is-placed")) {
      var r = launcher.getBoundingClientRect();
      place(r.left, r.top, false);
    }
  });

  /* --------------------------------------------- position memorisee au glisser */
  var POSKEY = "ftab.assistant.capsule";
  function applyPos(x, y) {
    launcher.style.setProperty("left", x + "px", "important");
    launcher.style.setProperty("top", y + "px", "important");
    launcher.style.setProperty("right", "auto", "important");
    launcher.style.setProperty("bottom", "auto", "important");
    launcher.style.setProperty("left", Math.round(x) + "px", "important");
    launcher.style.setProperty("top", Math.round(y) + "px", "important");
    launcher.style.setProperty("right", "auto", "important");
    launcher.style.setProperty("bottom", "auto", "important");
    launcher.classList.add("is-placed");
  }
  function restorePos() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(POSKEY) || "null"); } catch (e) {}
    if (!raw || typeof raw.x !== "number" || typeof raw.y !== "number") return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var r = launcher.getBoundingClientRect();
    var w = r.width || 300, h = r.height || 70;
    applyPos(Math.min(Math.max(2, raw.x), Math.max(2, vw - w - 2)), Math.min(Math.max(2, raw.y), Math.max(2, vh - h - 2)));
  }
  function resetPos() {
    try { localStorage.removeItem(POSKEY); } catch (e) {}
    ["left","top","right","bottom"].forEach(function (k) { launcher.style.removeProperty(k); });
  }
  try { localStorage.removeItem("ftab.assistant.pos"); localStorage.removeItem("ftab.assistant.pos.v1"); } catch (e) {}
  var before = null;
  var lastPos = null;
  launcher.addEventListener("pointerdown", function () {
    var r = launcher.getBoundingClientRect();
    before = { x: Math.round(r.left), y: Math.round(r.top) };
    lastPos = before;
  });                                   /* bulle : apres assistant.js (tout le bouton capte le geste) */
  launcher.addEventListener("pointermove", function () {
    var r = launcher.getBoundingClientRect();
    lastPos = { x: Math.round(r.left), y: Math.round(r.top) };
  });
  window.addEventListener("pointerup", function () {
    if (!before) return;
    var moved = true;
    before = null;
    if (!moved) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var w = launcher.offsetWidth || 300, h = launcher.offsetHeight || 70;
    var x = Math.min(Math.max(2, lastPos.x), Math.max(2, vw - w - 2));
    var y = Math.min(Math.max(2, lastPos.y), Math.max(2, vh - h - 2));
    try { localStorage.setItem(POSKEY, JSON.stringify({ x: x, y: y })); } catch (e) {}
    try { localStorage.removeItem("ftab.assistant.pos"); } catch (e) {}
    /* on reapplique APRES assistant.js (endDrag dans la bulle de l'evenement) */
    window.setTimeout(function () { applyPos(x, y); }, 30);
  }, false);
  window.addEventListener("resize", function () {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(POSKEY) || "null"); } catch (e) {}
    if (raw) window.setTimeout(restorePos, 0);
  }, true);
  launcher.addEventListener("contextmenu", function (e) { e.preventDefault(); resetPos(); });
  launcher.addEventListener("dblclick", function (e) { e.preventDefault(); resetPos(); });

  /* ----------------------------------------------------- bande d'appel (accueil) */
  document.querySelectorAll("[data-gide-open]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openPanel(); });
  });
  document.querySelectorAll("[data-gide-q]").forEach(function (b) {
    b.addEventListener("click", function () { ask(b.getAttribute("data-gide-q") || ""); });
  });

  buildCapsule();
  syncSize();
  window.setTimeout(restorePos, 60);
})();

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
      /* le rond et la capsule n'ont pas la meme largeur : on reclame la place
         apres le changement de taille pour ne jamais sortir de l'ecran. */
      window.requestAnimationFrame(containPlaced);
    }
  }
  window.addEventListener("scroll", syncSize, { passive: true });

  /* ------------------------------- position memorisee, glisser-deposer unique
     Tout le geste est gere ici, et seulement ici, quand html.gh-capsule est
     pose. assistant.js ignore ce geste en mode capsule. Aucune reprise du
     glisser par un second script : left/top et right/bottom ne se combattent
     plus, donc la capsule ne peut plus s'etirer pendant le deplacement. */
  var GAP = 8;
  var drag = null;
  var suppressClickUntil = 0;

  function place(x, y, remember) {
    var vw = window.innerWidth, vh = window.innerHeight;
    var r = launcher.getBoundingClientRect();
    var w = r.width || (launcher.classList.contains("is-scrolled") ? 37 : 215);
    var h = r.height || (launcher.classList.contains("is-scrolled") ? 37 : 51);
    var px = Math.min(Math.max(GAP, x), Math.max(GAP, vw - w - GAP));
    var py = Math.min(Math.max(GAP, y), Math.max(GAP, vh - h - GAP));
    launcher.style.setProperty("left", Math.round(px) + "px", "important");
    launcher.style.setProperty("top", Math.round(py) + "px", "important");
    launcher.style.setProperty("right", "auto", "important");
    launcher.style.setProperty("bottom", "auto", "important");
    launcher.classList.add("is-placed");
    if (remember) {
      try { localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(px), y: Math.round(py) })); } catch (e) {}
    }
  }
  function containPlaced() {
    if (!launcher.classList.contains("is-placed")) return;
    var r = launcher.getBoundingClientRect();
    place(r.left, r.top, false);
  }
  function savePlacedPosition() {
    var x = parseFloat(launcher.style.left);
    var y = parseFloat(launcher.style.top);
    if (!isFinite(x) || !isFinite(y)) return;
    try { localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(x), y: Math.round(y) })); } catch (e) {}
  }
  function restorePos() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(POS_KEY) || "null"); } catch (e) {}
    if (!raw || typeof raw.x !== "number" || typeof raw.y !== "number" || !isFinite(raw.x) || !isFinite(raw.y)) return;
    place(raw.x, raw.y, false);
  }
  function resetPos() {
    try { localStorage.removeItem(POS_KEY); } catch (e) {}
    launcher.classList.remove("is-placed");
    ["left", "top", "right", "bottom"].forEach(function (k) { launcher.style.removeProperty(k); });
  }
  try { localStorage.removeItem("ftab.assistant.pos"); localStorage.removeItem("ftab.assistant.pos.v1"); } catch (e) {}

  launcher.addEventListener("pointerdown", function (e) {
    if (drag || (e.pointerType === "mouse" && e.button !== 0)) return;
    var r = launcher.getBoundingClientRect();
    drag = {
      id: e.pointerId, offsetX: e.clientX - r.left, offsetY: e.clientY - r.top,
      startX: e.clientX, startY: e.clientY, moved: false
    };
    try { launcher.setPointerCapture(e.pointerId); } catch (err) {}
  });

  launcher.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) {
      var dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
      if (Math.sqrt(dx * dx + dy * dy) < 6) return;
      drag.moved = true;
      launcher.classList.add("is-dragging");
      document.body.classList.add("gh-dragging");
    }
    place(e.clientX - drag.offsetX, e.clientY - drag.offsetY, false);
    e.preventDefault();
  });

  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var finished = drag;
    drag = null;
    launcher.classList.remove("is-dragging");
    document.body.classList.remove("gh-dragging");
    try {
      if (launcher.hasPointerCapture && launcher.hasPointerCapture(finished.id)) launcher.releasePointerCapture(finished.id);
    } catch (err) {}
    if (!finished.moved) return;                 /* un simple clic ouvre Aminata */
    containPlaced();
    savePlacedPosition();
    suppressClickUntil = Date.now() + 450;       /* le clic qui suit un glisser est avale */
    if (e) e.preventDefault();
  }
  window.addEventListener("pointerup", endDrag, true);
  window.addEventListener("pointercancel", endDrag, true);
  window.addEventListener("click", function (e) {
    if (Date.now() >= suppressClickUntil || !launcher.contains(e.target)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  window.addEventListener("resize", function () { window.requestAnimationFrame(containPlaced); });
  window.addEventListener("orientationchange", function () { window.requestAnimationFrame(containPlaced); });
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

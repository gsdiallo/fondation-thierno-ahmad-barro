/* ==========================================================================
   Assistant Aminata — capsule style « Aida » (declinaison Fondation)
   ---------------------------------------------------------------------------
   Reuse le widget existant (assistant.js) — meme bouton, meme panneau, meme
   FAQ. Ce script ne fait que l'habillage :

   - la capsule flottante (bas a droite) : avatar rond, etiquette, nom, rond
     fleche ; une classe `gh-capsule` sur <html> active le style ;
   - la bulle d'accueil s'affiche 20 s (data-bubble), puis le message se tait
     et ne revient qu'au survol de la capsule ;
   - au defilement, la capsule se reduit en rond (classe `is-scrolled`) ;
   - glisser-deposer : la capsule suit le pointeur, position memorisee dans
     localStorage ("ftab.assistant.capsule") ;
   - la bande d'appel de l'accueil (si presente) ouvre le panneau et pose la
     question du bouton choisi dans le champ de conversation.
   Aucune requete reseau supplementaire ; le texte des reponses reste dans
   assistant.js.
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
  var REST_MS = 30000;
  var GREET_MS = 20000;

  html.classList.add("gh-capsule");

  /* ---------------------------------------------------------------- avatar */
  /* l'image du bouton devient un avatar rond : c'est une pastille a cote du
     texte. On garde la balise <img> (le script d'origine la remplace en cas
     d'erreur de chargement) et on l'enveloppe. */
  function buildCapsule() {
    var img = launcher.querySelector("img");
    var avatar = document.createElement("span");
    avatar.className = "gh-avatar";
    avatar.setAttribute("aria-hidden", "true");
    if (img) {
      img.removeAttribute("width");
      img.removeAttribute("height");
      img.setAttribute("alt", "");
      img.setAttribute("draggable", "false");
      /* portrait de l'assistante : pose debout (et non le sprite animate) */
      img.setAttribute("src", "assets/img/assistant/debout.webp");
      avatar.appendChild(img);
    }
    var texte = document.createElement("span");
    texte.className = "gh-cap-texte";
    texte.innerHTML = '<span class="gh-cap-kicker">Assistante virtuelle</span><span class="gh-cap-nom">Aminata</span>';
    var fleche = document.createElement("span");
    fleche.className = "gh-cap-fleche";
    fleche.setAttribute("aria-hidden", "true");
    fleche.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    launcher.insertBefore(avatar, launcher.firstChild);
    launcher.insertBefore(texte, avatar.nextSibling);
    launcher.appendChild(fleche);
  }

  /* --------------------------------------------------------- etat ouvert */
  function isOpen() {
    return panel.classList.contains("is-open");
  }
  function openPanel() {
    if (isOpen()) return;
    launcher.click();
    /* si assistant.js n'a pas pris le clic (ordre de scripts), on ouvre nous-memes */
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
  function clearGreet() {
    launcher.classList.remove("is-talk");
  }

  /* -------------------------------------------------------- bulle d'accueil */
  var greetTimer = window.setTimeout(function () {
    if (!isOpen()) launcher.classList.add("is-talk");
    clearTimeout(greetTimer);
  }, 3000);
  window.setTimeout(function () {
    launcher.classList.remove("is-talk");
    launcher.classList.add("is-quiet");
  }, GREET_MS);

  /* la bulle est cliquable (elle vit dans le bouton : le clic ouvre deja) */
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
  var drag = null;
  var moved = false;
  var start = null;

  function place(x, y, remember) {
    var vw = window.innerWidth, vh = window.innerHeight;
    var r = launcher.getBoundingClientRect();
    var w = r.width || 180, h = r.height || 60;
    var px = Math.min(Math.max(6, x), Math.max(6, vw - w - 6));
    var py = Math.min(Math.max(6, y), Math.max(6, vh - h - 6));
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
    /* bornes : la position doit rester sur l'ecran */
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

  launcher.addEventListener("pointerdown", function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, left: launcher.getBoundingClientRect().left, top: launcher.getBoundingClientRect().top };
    moved = false;
    try { launcher.setPointerCapture(e.pointerId); } catch (err) {}
  });
  launcher.addEventListener("pointermove", function (e) {
    if (!start) return;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
    moved = true;
    launcher.classList.add("is-dragging");
    place(start.left + dx, start.top + dy, false);
    e.preventDefault();
  });
  function endDrag(e) {
    if (!start) return;
    start = null;
    launcher.classList.remove("is-dragging");
    if (moved) {
      var r = launcher.getBoundingClientRect();
      place(r.left, r.top, true);
      var t = window.setTimeout(function () { moved = false; }, 40);
      launcher.dataset.dragged = "1";
      window.setTimeout(function () { delete launcher.dataset.dragged; }, 60);
    }
  }
  launcher.addEventListener("pointerup", endDrag);
  launcher.addEventListener("pointercancel", endDrag);
  launcher.addEventListener("click", function (e) {
    if (launcher.dataset.dragged === "1") { e.preventDefault(); e.stopPropagation(); }
  }, true);
  launcher.addEventListener("contextmenu", function (e) { e.preventDefault(); resetPos(); });
  window.addEventListener("resize", function () {
    if (launcher.classList.contains("is-placed")) {
      var r = launcher.getBoundingClientRect();
      place(r.left, r.top, false);
    }
  });

  /* ----------------------------------------------------- bande d'appel (accueil) */
  document.querySelectorAll("[data-gide-open]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openPanel(); });
  });
  document.querySelectorAll("[data-gide-q]").forEach(function (b) {
    b.addEventListener("click", function () { ask(b.getAttribute("data-gide-q") || ""); });
  });

  buildCapsule();
  syncSize();
  restore();
})();

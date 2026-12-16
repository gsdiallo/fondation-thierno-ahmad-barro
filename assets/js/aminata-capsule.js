/* ==========================================================================
   Aminata — capsule flottante (comportement calqué sur l'assistante Aïda de
   Téranga-G Jeunes Sénégal). Elle réutilise le widget existant (assistant.js) :
   son image, sa bulle, ses réponses, sa FAQ, son panneau et son formulaire.

   · capsule ronde / personnage en pied (poses de assets/img/assistant/)
   · bulle d'accueil 3 s après le chargement (.is-greet)
   · repos après 30 s sans interaction (.is-resting)
   · repli au scroll au-delà de min(35 % de la hauteur, 320 px) (.is-replie)
   · glisser-déposer souris / doigt, position mémorisée (localStorage)

   Aucune requête réseau, aucune API de chat, aucun message stocké.
   ========================================================================== */
(function () {
  "use strict";

  var SCRIPT = document.currentScript;
  var IMG = SCRIPT ? new URL("../img/assistant/", SCRIPT.src).href : "assets/img/assistant/";
  /* Incrémenter dès qu'une pose change : contourne le cache du navigateur. */
  var IMG_V = "20261216";
  var LOGO = SCRIPT ? new URL("../img/logo/marque-seule-320.png", SCRIPT.src).href : "assets/img/logo/marque-seule-320.png";
  var POS_KEY = "fondation.assistante.pos.v1";
  var REST_MS = 30000;
  var GREET_MS = 3000;

  var root = document.querySelector("[data-assistant]");
  if (!root) return;
  var launcher = root.querySelector("[data-gh-launcher]");
  var panel = root.querySelector("[data-gh-panel]");
  if (!launcher || !panel) return;

  /* Tous les états (is-greet, is-replie, is-resting, has-figure, is-placed)
     sont portés par le bouton `.gh-launcher`, la boîte positionnée par
     CSS : c'est elle que vise la feuille de style de la capsule. */
  document.documentElement.classList.add("ta-on");
  /* previent assistant.js que la capsule remplace son lanceur d'origine
     (plus de « réveil » automatique à 6 s) */
  window.dispatchEvent(new CustomEvent("aminata:capsule"));

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* --- en-tête : hauteur réelle (bandeau + barre) ------------------------ */
  var header = document.querySelector(".site-header, [data-ftab-header], header");
  function headHeight() {
    if (!header) return 0;
    var h = header.getBoundingClientRect().height;
    return h > 0 ? Math.round(h) : 0;
  }
  function applyTop() {
    if (launcher.classList.contains("is-placed")) return;
    root.style.setProperty("--ta-top", (headHeight() + 54) + "px");
  }

  /* --- structure de la capsule ------------------------------------------- */
  /* La bulle d'Aminata (texte conservé mot pour mot) reste DANS le bouton,
     comme avant : elle suit la capsule quand elle est déplacée. Son clic
     est isolé par stopPropagation pour ne pas ouvrir deux fois le panneau. */
  var bubble = launcher.querySelector("[data-gh-bubble]");
  if (bubble) {
    var greetTxt = bubble.querySelector("p") ? bubble.querySelector("p").innerHTML : "";
    var callTxt = bubble.querySelector("em") ? bubble.querySelector("em").textContent : "Cliquez pour me parler";
    bubble.setAttribute("aria-hidden", "true");
    bubble.classList.add("ta-bubble");
    bubble.id = "ta-bubble";
    bubble.innerHTML =
      '<span class="ta-bubble__short">Moi c\'est Aminata, une question\u00a0?</span>' +
      '<span class="ta-bubble__greet">' + greetTxt + '<em>' + esc(callTxt) + '</em></span>';
  }

  var oldImg = launcher.querySelector("img");
  var fig = document.createElement("span");
  fig.className = "ta-launcher__fig";
  fig.innerHTML =
    '<img class="ta-launcher__img" alt="" width="140" height="205" hidden>' +
    '<span class="ta-launcher__medaille"><img src="' + esc(LOGO) + '" alt="" width="52" height="52"></span>';
  var imgL = fig.querySelector(".ta-launcher__img");
  if (oldImg) launcher.replaceChild(fig, oldImg);
  else launcher.insertBefore(fig, launcher.firstChild);

  var label = document.createElement("span");
  label.className = "ta-launcher__label";
  label.textContent = "Une question ?";
  launcher.appendChild(label);

  launcher.setAttribute("type", "button");
  launcher.setAttribute("aria-label", "Ouvrir la conversation avec Aminata");
  launcher.setAttribute("aria-controls", "gh-assistant");
  if (bubble) launcher.setAttribute("aria-describedby", "ta-bubble");
  launcher.setAttribute("title", "Glissez-moi pour me déplacer — cliquez pour discuter");

  /* --- poses (optionnelles : sans image, la médaille du logo reste) ------ */
  var POSES = null;
  function setFigure(name) {
    if (!imgL || POSES === false) return;
    var src = IMG + name + ".webp?v=" + IMG_V;
    if (imgL.getAttribute("src") !== src) {
      imgL.src = src;
      imgL.hidden = false;
      launcher.classList.add("has-figure");
    }
  }
  /* Les poses sont des cadres 420x450 dont le personnage n'occupe que le
     centre (x 118-301 pour debout) : on recadre au sujet pour la miniature
     .is-replie (68x80), sinon la silhouette rétrécie fait 18 px de large. */
  var COUPE = {
    debout: [0.0, 0.5, 1.0], animation: [0.0, 0.5, 1.0], marche: [0.08, 0.5, 0.84], assise: [0.0, 0.52, 1.0],
    repond: [0.0, 0.5, 1.0], ecrit: [0.0, 0.5, 1.0], lit: [0.0, 0.5, 1.0]
  };
  function poser(name) {
    var c = COUPE[name] || COUPE.debout;
    root.style.setProperty("--ta-cx", c[0]);
    root.style.setProperty("--ta-cy", c[1]);
    root.style.setProperty("--ta-cz", c[2]);
  }
  var poseCourante = "debout";
  function setFigure2(name) {
    if (poseCourante !== name) { poseCourante = name; poser(name); }
    setFigure(name);
  }
  imgL.addEventListener("load", function () { POSES = true; });
  imgL.addEventListener("error", function () {
    POSES = false;
    imgL.hidden = true;
    launcher.classList.remove("has-figure");
  });

  /* --- ouverture / fermeture du panneau d'Aminata (existant) ------------- */
  function isOpen() { return panel.classList.contains("is-open") || panel.getAttribute("aria-hidden") === "false" || launcher.getAttribute("aria-expanded") === "true"; }
  /* le clic programmé sur le bouton pour ouvrir le panneau (assistant.js) ne
     doit pas être reçu par notre propre écouteur : on l'ignore. */
  /* L'ouverture se fait SANS clic : le clic simulé parcourt aussi le bouton du
     widget, et son « click » ré-ouvre puis referme. On simule directement
     l'état ouvert du widget (comme son propre appel à open()). */
  function openPanel() {
    if (isOpen()) return;
    clearTimeout(greetTimer);
    launcher.classList.remove("is-greet", "is-resting");
    wake();
    /* état d'ouverture posé comme le fait le widget lui-même (assistant.js) */
    panel.hidden = false;
    panel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");
    document.body.classList.add("gh-open");
    try {
      var ch;
      if (window.CustomEvent) ch = new CustomEvent("aminata:open", { detail: { by: "capsule" } });
      else { ch = document.createEvent("CustomEvent"); ch.initCustomEvent("aminata:open", false, false, { by: "capsule" }); }
      window.dispatchEvent(ch);
    } catch (e) {}
    requestAnimationFrame(function () { panel.classList.add("is-open"); });
    var input = panel.querySelector("[data-gh-input]");
    if (input) setTimeout(function () { try { input.focus(); } catch (e) {} }, 260);
    try { localStorage.setItem("ftab.assistant", "open"); } catch (e) {}
    openedAt = Date.now();
  }
  function closePanel() {
    if (panel.hidden || launcher.getAttribute("aria-expanded") !== "true") return;
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    launcher.setAttribute("aria-expanded", "false");
    document.body.classList.remove("gh-open");
    try { localStorage.setItem("ftab.assistant", "closed"); } catch (e) {}
    setTimeout(function () {
      if (!panel.classList.contains("is-open")) panel.hidden = true;
    }, 320);
  }

  /* --- bulle d'accueil (3 s) --------------------------------------------- */
  /* Sur l'accueil (héros à titre), elle ne parle pas toute seule : le titre
     doit rester lisible. Seule la page d'accueil porte body.has-hero. */
  var accueil = document.body.classList.contains("has-hero");
  var greetTimer = setTimeout(function () {
    if (accueil) return;
    if (isOpen()) return;
    if (launcher.classList.contains("is-replie")) return;
    launcher.classList.add("is-greet");
  }, GREET_MS);
  if (bubble) {
    bubble.addEventListener("click", function (e) {
      e.stopPropagation();
      clearTimeout(greetTimer);
      openPanel();
    });
  }

  /* --- repos : 30 s sans interaction -> assise, capsule atténuée --------- */
  var restTimer = null;
  function scheduleRest() {
    clearTimeout(restTimer);
    if (isOpen()) return;
    restTimer = setTimeout(function () {
      if (isOpen()) return;
      launcher.classList.add("is-resting");
      setFigure2("assise");
    }, REST_MS);
  }
  function wake() {
    launcher.classList.remove("is-resting");
    setFigure2("debout");
    scheduleRest();
  }

  /* --- clic / clavier sur la capsule ------------------------------------- */
  /* Le clic sur la capsule : si le panneau est déjà ouvert, on le ferme ;
     sinon le widget (assistant.js) l'ouvre lui-même. */
  /* Le clic sur la capsule : le widget (assistant.js) écoute aussi ce clic et
     ouvre le panneau. Pendant les 400 ms qui suivent une ouverture, l'écouteur
     de la capsule ne fait rien ; passé ce délai, un clic ferme le panneau. */
  launcher.addEventListener("click", function (e) {
    if (launcher.dataset.suppress === "1") { e.preventDefault(); e.stopPropagation(); return; }
    if (panel.hidden) return;
    if (Date.now() - openedAt < 400) return;
    closePanel();
  });
  var openedAt = 0;
  window.addEventListener("aminata:open", function () { openedAt = Date.now(); });
  launcher.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (isOpen()) closePanel(); else openPanel();
    }
  });

  /* --- déplacement : souris, doigt, position mémorisée ------------------- */
  var dragging = false, moved = false, sx = 0, sy = 0, ox = 0, oy = 0;

  function clamp(v, min, max) { return Math.min(Math.max(v, min), max); }
  function bounds() {
    var w = launcher.offsetWidth || 104, h = launcher.offsetHeight || 140;
    return { maxX: Math.max(8, window.innerWidth - w - 12), maxY: Math.max(8, window.innerHeight - h - 12) };
  }
  /* `left` et `top` de la feuille de style de la capsule portent
     !important : seule une déclaration inline !important les remplace. */
  function place(x, y, remember) {
    var b = bounds();
    x = clamp(x, 8, b.maxX);
    y = clamp(y, 8, b.maxY);
    root.style.setProperty("--ta-top", y + "px");
    launcher.style.setProperty("left", x + "px", "important");
    launcher.style.setProperty("top", y + "px", "important");
    launcher.style.setProperty("right", "auto", "important");
    launcher.style.setProperty("bottom", "auto", "important");
    launcher.classList.add("is-placed");
    if (remember) {
      try { localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(x), y: Math.round(y), w: window.innerWidth, h: window.innerHeight })); } catch (e) {}
    }
  }
  function resetPos() {
    try { localStorage.removeItem(POS_KEY); } catch (e) {}
    launcher.classList.remove("is-placed");
    launcher.style.removeProperty("left");
    launcher.style.removeProperty("top");
    launcher.style.removeProperty("right");
    launcher.style.removeProperty("bottom");
    root.style.removeProperty("--ta-top");
    applyTop();
  }
  /* le panneau peut aussi s'ouvrir sans passer par la capsule (touche
     Entrée sur le lanceur, état « open » restauré par assistant.js) */
  window.addEventListener("aminata:open", function () {
    clearTimeout(greetTimer);
    launcher.classList.remove("is-greet", "is-resting");
  });
  function launcherBox() { return launcher.getBoundingClientRect(); }

  launcher.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    var r = launcherBox();
    sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
    moved = false; dragging = true;
    launcher.classList.add("is-dragging");
    try { launcher.setPointerCapture(e.pointerId); } catch (err) {}
  });
  launcher.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 7) return;
    moved = true;
    e.preventDefault();
    place(ox + dx, oy + dy, false);
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    launcher.classList.remove("is-dragging");
    if (moved) {
      var r = launcherBox();
      place(r.left, r.top, true);
      launcher.dataset.suppress = "1";
      setTimeout(function () { delete launcher.dataset.suppress; }, 350);
    }
  }
  launcher.addEventListener("pointerup", endDrag);
  launcher.addEventListener("pointercancel", endDrag);
  window.addEventListener("pointerup", endDrag, true);
  window.addEventListener("blur", endDrag);
  launcher.addEventListener("dragstart", function (e) { e.preventDefault(); });

  /* Repli pour les navigateurs où les Pointer Events ne partent pas :
     glissement avec les événements souris. */
  var pointeurVu = false, sourisSecours = false;
  launcher.addEventListener("pointerdown", function () { pointeurVu = true; }, true);
  launcher.addEventListener("mousedown", function (e) {
    if (pointeurVu || (e.button !== 0 && e.button !== undefined)) return;
    var r = launcherBox();
    sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
    moved = false; dragging = true; sourisSecours = true;
    launcher.classList.add("is-dragging");
    e.preventDefault();
  });
  document.addEventListener("mousemove", function (e) {
    if (!sourisSecours || !dragging) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 7) return;
    moved = true;
    e.preventDefault();
    place(ox + dx, oy + dy, false);
  });
  document.addEventListener("mouseup", function () {
    if (!sourisSecours) return;
    sourisSecours = false;
    endDrag();
  });
  document.addEventListener("selectstart", function (e) { if (dragging) e.preventDefault(); });
  launcher.addEventListener("contextmenu", function (e) { e.preventDefault(); resetPos(); });

  /* --- repli au scroll --------------------------------------------------- */
  var replie = null;
  function ajusterRepli() {
    var y = window.scrollY || window.pageYOffset || 0;
    var seuil = Math.min(window.innerHeight * 0.35, 320);
    var doit = y > seuil;
    if (doit !== replie) {
      replie = doit;
      launcher.classList.toggle("is-replie", doit);
      if (doit) launcher.classList.remove("is-greet");
    }
  }

  /* --- redimensionnement : on garde la capsule dans l'écran --------------- */
  window.addEventListener("resize", function () {
    applyTop();
    if (launcher.classList.contains("is-placed")) {
      var r = launcherBox();
      place(r.left, r.top, false);
    }
  });

  /* --- toute interaction réveille et relance le chrono ------------------- */
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (evt) {
    window.addEventListener(evt, function () {
      if (!isOpen()) wake();
    }, { passive: true });
  });

  (function restore() {
    /* la position enregistrée est liée à la fenêtre où elle a été posée :
       un petit écran reprend le placement par défaut plutôt qu'un point hors vue */
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(POS_KEY) || "null"); } catch (e) {}
    if (saved && typeof saved.x === "number" && typeof saved.y === "number") {
      var vw = window.innerWidth, vh = window.innerHeight;
      var sameViewport = (saved.w === vw && saved.h === vh) ||
        (saved.x < vw - 60 && saved.y < vh - 60) ||
        (vw >= 861);
      if (sameViewport) place(saved.x, saved.y, false);
    }
  })();

  window.addEventListener("scroll", ajusterRepli, { passive: true });
  applyTop();
  ajusterRepli();

  setFigure("debout");
  poser("debout");
  scheduleRest();
})();

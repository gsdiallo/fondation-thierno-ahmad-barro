/* ==========================================================================
   Assistante virtuelle de la Fondation — logique clonée du composant GoHUB
   · lanceur discret, apparition 6 s après le chargement de la page
   · ouverture au clic (ou touche Entrée), fermeture, mémorisation du choix
   · réponses guidées par mots-clés sur le contenu réel du site
   · aucune donnée n'est collectée ; tout se passe dans le navigateur
   ========================================================================== */
(function () {
  "use strict";

  var root = document.querySelector('[data-assistant]');
  if (!root) return;

  var DELAY = parseInt(root.getAttribute("data-delay") || "3000", 10);
  var launcher = root.querySelector('[data-gh-launcher]');
  var panel = root.querySelector('[data-gh-panel]');
  var body = root.querySelector('[data-gh-body]');
  var form = root.querySelector('[data-gh-form]');
  var input = root.querySelector('[data-gh-input]');
  var chips = root.querySelector('[data-gh-chips]');
  var figure = root.querySelector('[data-gh-figure]');
  var store = "ftab.assistant";
  var greeted = false;
  var timer = null;
  var bubbleTimer = null;

  /* ---------------------------------------------------------------- état */
  function readState() {
    try { return window.localStorage.getItem(store) || ""; } catch (e) { return ""; }
  }
  function writeState(v) {
    try { window.localStorage.setItem(store, v); } catch (e) {}
  }


  /* hauteur réelle de l'en-tête exposée au fil de conversation */
  function syncHeadHeight() {
    var head = panel.querySelector(".gh-chat__head");
    if (!head) return;
    panel.style.setProperty("--gh-head-h", head.offsetHeight + "px");
  }


  /* Défilement au dernier échange, borné sous l'en-tête du panneau */
  function scrollToLatest(node) {
    if (!body || !node) return;
    var head = panel ? panel.querySelector(".gh-chat__head") : null;
    var headBottom = head ? head.getBoundingClientRect().bottom : 0;
    /* on remonte juste assez pour que le haut du dernier bloc passe sous l'en-tête */
    var top = node.getBoundingClientRect().top;
    var visibleTop = Math.max(headBottom, body.getBoundingClientRect().top);
    var delta = top - visibleTop;
    if (delta > 0) body.scrollTop += delta;
    /* et on ne laisse jamais un bloc clignoter au-dessus de la zone visible */
    var first = body.firstElementChild;
    if (first) {
      var over = first.getBoundingClientRect().top - visibleTop;
      if (over < 0) body.scrollTop = Math.max(0, body.scrollTop + over);
    }
  }

  /* ----------------------------------------------------------- messages */
  function addMessage(text, who) {
    var el = document.createElement("div");
    el.className = "gh-msg gh-msg--" + (who || "bot");
    el.innerHTML = text;
    body.appendChild(el);
    scrollToLatest(el);
    return el;
  }

  function typing() {
    var el = document.createElement("div");
    el.className = "gh-msg gh-msg--bot gh-msg--typing";
    el.innerHTML = "<span></span><span></span><span></span>";
    body.appendChild(el);
    scrollToLatest(el);
    return el;
  }

  function setFigure(state) {
    if (!figure) return;
    var src = figure.getAttribute("data-" + state) || figure.getAttribute("data-stand");
    if (src && figure.getAttribute("src") !== src) figure.setAttribute("src", src);
  }

  /* ------------------------------------------------- fonds de connaissance */
  var KB = [
    {
      k: ["don", "donner", "dons", "soutenir", "soutien", "contribution", "contribuer", "virement", "mobile", "wave", "orange money"],
      a: 'Pour soutenir la Fondation, la page <a href="agir.html#don">Agir</a> présente les moyens de contribuer, puis nos coordonnées pour convenir du canal et du reçu. Vous pouvez aussi écrire à <a href="mailto:contact@fondationthiernobarro.org">contact@fondationthiernobarro.org</a>.'
    },
    {
      k: ["programme", "programmes", "projet", "defi", "fite", "genre", "nutrition", "sante", "formation", "apprenti", "apprentissage", "daara"],
      a: 'Nous menons quatre programmes : <a href="programmes.html#defi">Projet D.E.F.I.</a> (daara d\'excellence), <a href="programmes.html#fite">D.E.F.I. FITE</a> (formation et insertion), <a href="programmes.html#genre">D.E.F.I. Genre</a> (femmes et filles) et <a href="programmes.html#nutrition">sécurité alimentaire</a>. La santé relève du volet <a href="programmes.html#sante">santé et hygiène</a>.'
    },
    {
      k: ["parrain", "parrainage", "parraine", "apprenant"],
      a: 'Le parrainage accompagne un jeune vers un métier : formation, suivi et un référent. La démarche est détaillée sur <a href="agir.html#parrainage">Parrainer un apprenant</a>.'
    },
    {
      k: ["benevole", "benevolat", "volontaire", "temps", "expertise"],
      a: 'Vous pouvez donner du temps et de l\'expertise : logistique, communication, suivi de programme, formation. Voir <a href="agir.html#benevolat">Bénévolat</a>.'
    },
    {
      k: ["mecene", "mecenat", "entreprise", "convention", "partenariat", "cofinancement", "financer"],
      a: 'Le mécénat d\'entreprise et les partenariats institutionnels sont décrits sur <a href="agir.html#partenaires">Mécénat d\'entreprise</a>, avec une convention claire et un compte rendu de l\'usage des ressources.'
    },
    {
      k: ["aucune", "traçabilite", "transparence", "compte", "rapport", "evaluer", "evaluation", "impact", "preuve"],
      a: 'Notre méthode : une mesure avant tout, la traçabilité et une évaluation honnête. Nous ne promettons pas de chiffres que nous ne pouvons pas établir — voir <a href="impact.html">Impact</a> et <a href="impact.html#transparence">Transparence</a>.'
    },
    {
      k: ["ou", "adresse", "siege", "mbour", "contacter", "contact", "telephone", "mail", "email", "courriel", "horaire"],
      a: 'Siège : Mbour, Sénégal. Courriel : <a href="mailto:contact@fondationthiernobarro.org">contact@fondationthiernobarro.org</a>. Téléphone : <a href="tel:+221338254813">+221 33 825 48 13</a>. Le formulaire est sur <a href="contact.html#formulaire">Contact</a>.'
    },
    {
      k: ["gouvernance", "conseil", "president", "bureau", "comite", "gouverneur", "direction"],
      a: 'La gouvernance associe un conseil d\'administration, un bureau exécutif et des comités (programmes, finances, éthique). Voir <a href="a-propos.html#gouvernance">Gouvernance</a>.'
    },
    {
      k: ["equipe", "personnel", "staff", "qui travaille"],
      a: 'L\'équipe réunit les visages du terrain et la direction. Voir <a href="a-propos.html#equipe">Notre équipe</a>.'
    },
    {
      k: ["histoire", "1894", "barro", "fondateur", "fondation", "qui", "statut", "utilite"],
      a: 'La Fondation Thierno Ahmad Barro prolonge une œuvre éducative familiale née en 1894, reconnue d\'utilité publique en 2014. Voir <a href="a-propos.html#histoire">Notre histoire</a> et <a href="a-propos.html">Qui sommes-nous</a>.'
    },
    {
      k: ["actualite", "activite", "nouvelle", "communique", "communiquer", "relance"],
      a: 'Le communiqué de relance et les étapes du plan sont sur <a href="actualites.html">Actualités</a>.'
    },
    {
      k: ["2027", "feuille", "route", "strategie", "plan", "priorite"],
      a: 'La feuille de route 2027 tient à cinq principes publics : diagnostiquer avant de reconstruire, peu de programmes bien exécutés, la transparence dès le premier jour, des décisions collégiales écrites, prouver avant de demander. Voir <a href="actualites.html">Actualités</a>.'
    },
    {
      k: ["image", "photo", "consentement", "ethique", "confidentialite", "donnees", "rgpd", "mineur", "enfant"],
      a: 'Nous demandons un consentement pour chaque portrait et nous ne publions pas d\'identité de personne vulnérable sans accord. Voir <a href="mentions-legales.html">Mentions légales</a>.'
    },
    {
      k: ["merci", "bonjour", "salut", "assalam", "salam", "hello", "bonsoir"],
      a: "Bonjour et bienvenue. Je peux vous orienter sur les programmes, la façon de soutenir, la transparence, la gouvernance ou le contact."
    }
  ];

  var STOP = "a au aux avec ce ces cet cette de des du en et eux il ils je la le les leur lui ma mais me mes moi mon ne nos notre nous on ou par pas pour qu que qui sa se ses son sur ta te tes toi ton tu un une vos votre vous y d l c j n s t".split(" ");

  function tokens(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(function (w) { return w.length > 2 && STOP.indexOf(w) === -1; });
  }

  function answerTo(question) {
    var words = tokens(question);
    if (!words.length) return null;
    var best = null, bestScore = 0;
    KB.forEach(function (entry) {
      var score = 0;
      words.forEach(function (w) {
        entry.k.forEach(function (kw) {
          if (w === kw) score += 3;
          else if (w.length > 4 && kw.length > 4 && (w.indexOf(kw) === 0 || kw.indexOf(w) === 0)) score += 1;
        });
      });
      if (score > bestScore) { bestScore = score; best = entry; }
    });
    return bestScore >= 2 ? best.a : null;
  }

  var FALLBACK = 'Je ne suis sûre de rien sur ce point. Écrivez directement à <a href="mailto:contact@fondationthiernobarro.org">contact@fondationthiernobarro.org</a> ou utilisez le <a href="contact.html#formulaire">formulaire de contact</a> : une personne vous répondra.';

  /* ------------------------------------------------------------- actions */
  function say(question) {
    addMessage(question, "user");
    setFigure("read");
    var t = typing();
    window.setTimeout(function () {
      if (t.parentNode) t.parentNode.removeChild(t);
      addMessage(answerTo(question) || FALLBACK, "bot");
      setFigure("stand");
    }, 620);
  }

  function greet() {
    if (greeted) return;
    greeted = true;
    addMessage("Bonjour, moi c'est Aminata, l'assistante virtuelle de la Fondation. Comment puis-je vous aider ?", "bot");
    window.setTimeout(function () {
      addMessage("Je peux vous guider sur : nos programmes, la façon de soutenir la Fondation, notre méthode d'impact, la gouvernance et le contact. Je peux aussi vous orienter vers la bonne page.", "bot");
    }, 380);
  }

  function open() {
    if (panel.classList.contains("is-open") || !panel.hidden) return;
    panel.hidden = false;
    panel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");
    document.body.classList.add("gh-open");
    /* la capsule (aminata-capsule.js, si chargee) suit l'ouverture : plus de
       message d'accueil, capsule eveillee. */
    launcher.classList.remove("is-greet", "is-resting");
    window.dispatchEvent(new CustomEvent("aminata:open", { detail: { by: "panel" } }));
    greet();
    window.requestAnimationFrame(function () { panel.classList.add("is-open");
    syncHeadHeight(); });
    window.setTimeout(function () { if (input) input.focus(); }, 260);
    setFigure("stand");
    writeState("open");
  }

  /* la capsule (aminata-capsule.js) ouvre le panneau elle-meme : l'assistant
     fait ici la part qui lui revient (accueil, etat, focus) */
  window.addEventListener("aminata:open", function (e) {
    if (!e || !e.detail || e.detail.by !== "capsule") return;
    greet();
    window.setTimeout(function () { if (input) { try { input.focus(); } catch (err) {} } }, 260);
    setFigure("stand");
    writeState("open");
  });

  function close() {
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    launcher.setAttribute("aria-expanded", "false");
    document.body.classList.remove("gh-open");
    window.setTimeout(function () { if (!panel.classList.contains("is-open")) panel.hidden = true; }, 320);
    writeState("closed");
    launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener("click", function (e) {
    if (dragged) { e.preventDefault(); return; }
    open();
  });
  panel.querySelector(".gh-chat__close").addEventListener("click", close);

  /* Le fil ne doit jamais défiler sous l'en-tête du panneau */
  function keepHeadVisible() {
    var body = panel.querySelector(".gh-chat__body");
    if (!body) return;
    var head = panel.querySelector(".gh-chat__head");
    var offset = head ? head.offsetHeight : 0;
    if (body.scrollTop > 0 && body.scrollTop < offset) body.scrollTop = offset;
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("is-open")) close();
  });

  if (chips) {
    chips.addEventListener("click", function (e) {
      var chip = e.target.closest('[data-q]');
      if (!chip) return;
      say(chip.getAttribute("data-q"));
      chips.classList.add("is-used");
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = (input.value || "").trim();
      if (!q) return;
      input.value = "";
      say(q);
    });
  }

  /* ------------------------------------------------------ glisser-déposer */
  var POS_KEY = "ftab.assistant.pos";
  var drag = null;
  var dragged = false;

  var clamp = function (v, min, max) { return Math.min(Math.max(v, min), max); };
  var lastPlacement = null;

  var PANEL_W = 884, PANEL_H = 664, HEADER_H = 64;

  function freeAbove(h) { return h >= PANEL_H + 120; }

  /* positionne la visiteuse à des coordonnées de fenêtre, en la gardant entière
     à l'écran et sous le bandeau de navigation */
  function placeLauncher(x, y) {
    var w = launcher.offsetWidth || 168;
    var h = launcher.offsetHeight || 202;
    var maxX = window.innerWidth - w - 8;
    var maxY = window.innerHeight - h - 8;
    var px = clamp(x, 8, Math.max(8, maxX));
    var py = clamp(y, 8, Math.max(8, maxY));
    launcher.style.left = Math.round(px) + "px";
    launcher.style.right = "auto";
    launcher.style.top = Math.round(py) + "px";
    launcher.style.bottom = "auto";
    lastPlacement = { x: Math.round(px), y: Math.round(py) };
    /* la bulle se place du côté où il reste de la place */
    launcher.classList.toggle("is-flip", px + w + 240 > window.innerWidth);
    launcher.classList.toggle("is-below", py < 250);
    /* la conversation s'ouvre au-dessus de la visiteuse, à sa hauteur */
    var pw = panel.offsetWidth || PANEL_W;
    var ph = panel.offsetHeight || PANEL_H;
    var left = clamp(px, 12, Math.max(12, window.innerWidth - pw - 12));
    var top = py - ph - 14;
    if (top < HEADER_H + 10) top = Math.min(py + h + 10, window.innerHeight - ph - 10);
    panel.style.left = Math.round(left) + "px";
    panel.style.top = Math.round(Math.max(10, top)) + "px";
  }

  /* place le personnage en pixels depuis le haut de la fenêtre :
     - posture « debout » (ou « assise » si la place manque),
     - aligné à gauche, dans la zone du hero. */
  function anchorLauncher() {
    var vh = window.innerHeight;
    var launcherH = launcher.offsetHeight || 202;
    var standing = freeAbove(vh);
    launcher.style.left = "20px";
    launcher.style.right = "auto";
    launcher.style.top = (standing ? Math.max(HEADER_H + 40, Math.min(vh - 262, HEADER_H + 300)) : Math.max(HEADER_H + 12, vh - 170)) + "px";
    launcher.style.bottom = "auto";
    if (seated !== !standing) applyPose(standing);
    panel.style.left = "20px";
    panel.style.top = (standing ? HEADER_H + 46 : 12) + "px";
  }

  /* a-t-on un choix enregistré qui tient encore à l'écran ? */
  function hasSavedPos() {
    var raw;
    try { raw = window.localStorage.getItem(POS_KEY); } catch (e) { return false; }
    if (!raw) return false;
    try {
      var p = JSON.parse(raw);
      return typeof p.x === "number" && typeof p.y === "number" &&
             p.x >= 0 && p.y >= 0 && p.y < window.innerHeight - 60 && p.x < window.innerWidth - 40;
    } catch (e2) { return false; }
  }

  /* à la taille de la fenêtre, on remet la visiteuse à sa place choisie */
  function keepOrAnchor() {
    if (hasSavedPos()) restorePos();
    else anchorLauncher();
  }

  function savePos() {
    /* on lit la position posée (style inline) : la mesure par getBoundingClientRect
       renvoie encore l'ancienne place si la mise en page n'a pas été rafraîchie. */
    var raw = lastPlacement || {
      x: parseFloat(launcher.style.left) || launcher.getBoundingClientRect().left,
      y: parseFloat(launcher.style.top) || launcher.getBoundingClientRect().top
    };
    try { window.localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(raw.x), y: Math.round(raw.y), w: window.innerWidth, h: window.innerHeight })); } catch (e) {}
  }

  function restorePos() {
    var raw;
    try { raw = window.localStorage.getItem(POS_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var p = JSON.parse(raw);
        var maxX = window.innerWidth - 60, maxY = window.innerHeight - 60;
        if (typeof p.x !== "number" || typeof p.y !== "number" || p.x < 0 || p.y < 0 || p.x > maxX || p.y > maxY) raw = null;
      } catch (e2) { raw = null; }
    }
    if (!raw) return;
    try {
      var p = JSON.parse(raw);
      // garde la position relative à la fenêtre (si la taille a changé)
      var x = p.x + (window.innerWidth - p.w) * 0;
      var y = p.y;
      // la position restaurée prime aussi sur la feuille de style
      if (window.innerWidth < 861) x = Math.min(p.x, window.innerWidth - launcher.offsetWidth - 6);
      placeLauncher(x, y);
    } catch (e) {}
  }

  /* Deux postures : debout (offre la main) et assise (quand la hauteur
     de la fenêtre ne permet pas d'ouvrir le panneau au-dessus). */
  var POSTURES = {
    standing: "assets/img/assistant/debout.png",
    seated: "assets/img/assistant/assise.png"
  };
  var seated = false;
  function applyPose(standing) {
    seated = !standing;
    var img = launcher.querySelector("img");
    if (img) {
      img.src = standing ? POSTURES.standing : POSTURES.seated;
      img.alt = standing ? "Aminata, assistante virtuelle de la Fondation, debout" : "Aminata, assistante virtuelle de la Fondation, assise";
    }
  }

  launcher.style.touchAction = "none";

  launcher.addEventListener("pointerdown", function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    var r = launcher.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      dx: e.clientX - r.left,
      dy: e.clientY - r.top,
      x0: e.clientX,
      y0: e.clientY,
      moved: false
    };
    dragged = false;
    try { launcher.setPointerCapture(e.pointerId); } catch (err) {}
  });

  launcher.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dist = Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0);
    if (!drag.moved && dist < 6) return;
    drag.moved = true;
    dragged = true;
    launcher.classList.add("is-dragging");
    document.body.classList.add("gh-dragging");
    placeLauncher(e.clientX - drag.dx, e.clientY - drag.dy);
    e.preventDefault();
  });

  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var moved = drag.moved;
    drag = null;
    launcher.classList.remove("is-dragging");
    document.body.classList.remove("gh-dragging");
    if (moved) {
      // on pose la position lâchée en ligne (elle prime sur la feuille de style)
      if (lastPlacement) placeLauncher(lastPlacement.x, lastPlacement.y);
      savePos();
      // le relâchement ne déclenche pas l'ouverture
      window.setTimeout(function () { dragged = false; }, 60);
    }
  }
  launcher.addEventListener("pointerup", endDrag);
  launcher.addEventListener("pointercancel", endDrag);

  window.addEventListener("resize", function () {
    syncHeadHeight();
    if (launcher.style.left) {
      var r = launcher.getBoundingClientRect();
      placeLauncher(r.left, r.top);
    }
  });

  /* si le visuel du lanceur ne se charge pas, on bascule sur l'image de secours */
  var launcherImg = launcher.querySelector("img");
  if (launcherImg) {
    launcherImg.addEventListener("error", function () {
      var fb = "assets/img/assistant/debout.png";
      if (launcherImg.getAttribute("src") !== fb) launcherImg.setAttribute("src", fb);
    });
  }

  keepOrAnchor();
  window.addEventListener("resize", keepOrAnchor);
  window.addEventListener("orientationchange", keepOrAnchor);

  /* ------------------------------------------------------- apparition 6 s */
  function reveal() {
    launcher.classList.add("is-in");
    launcher.classList.add("is-talking");
    /* le message d'accueil s'efface de lui-même : la visiteuse a compris */
    window.clearTimeout(bubbleTimer);
    bubbleTimer = window.setTimeout(function () {
      launcher.classList.remove("is-talking");
      launcher.classList.add("is-quiet");
    }, parseInt(root.getAttribute("data-bubble") || "20000", 10));
    launcher.removeAttribute("aria-hidden");
  }

  function schedule() {
    /* L'assistante apparaît toujours après le délai, quel que soit l'état
       enregistré lors d'une visite précédente. L'état ne sert qu'à rouvrir
       le panneau de lui-même si le visiteur l'avait laissé ouvert. */
    var state = readState();
    window.clearTimeout(timer);
    timer = window.setTimeout(function () {
      reveal();
      if (state === "open") open();
    }, DELAY);
  }

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule);
  /* La capsule (aminata-capsule.js) remplace le lanceur d'origine : plus de
     revelation automatique a 6 s (l'ancien lanceur reapparaissait, et le
     panneau laisse ouvert par la visiteuse se rouvrait tout seul). */
  window.addEventListener("aminata:capsule", function () {
    window.clearTimeout(timer);
  });
})();

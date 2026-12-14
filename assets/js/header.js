/* Navigation FTAB — un seul système.
   - bandeau fixe de 64 px ;
   - menu posé en pixels sur la zone réservée (.nav-slot) ;
   - sous-menu en fixed : top 50 px, left calculé et borné à la fenêtre ;
   - mobile : tiroir latéral, un seul niveau ouvert.                        */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  /* On vise la navigation principale par son identifiant : les anciens
     bandeaux portaient aussi `.nav` (le fil d'Ariane, par exemple), et le
     premier `.nav` trouve n'etait pas toujours le menu. */
  var nav = document.getElementById("site-nav") ||
            document.querySelector(".site-header nav.nav") ||
            document.querySelector(".site-header .nav") ||
            document.querySelector("nav.nav");
  var slot = document.querySelector(".site-header .nav-slot");
  if (!header || !nav) return;

  /* main.js conservait des mécanismes de l'ancien bandeau : on les neutralise */
  document.querySelectorAll("[data-header-spy]").forEach(function (el) {
    el.removeAttribute("data-header-spy");
  });
  header.removeAttribute("data-compact");
  header.classList.remove("is-compact", "is-solid");

  var root = document.documentElement;
  var mqMobile = window.matchMedia("(max-width: 860px)");
  var items = Array.prototype.slice.call(nav.querySelectorAll(".nav__item.has-panel"));

  /* -------------------------------------------------------- menu toujours en vue
     Le menu etait pose dans la colonne `.header__inner`. Le bandeau est fixe,
     mais un element fixe ne fixe pas son contenu : au defilement, la colonne
     (et le menu avec elle) partait a -1162 px. Sur ordinateur, le menu est
     donc remonte d'un cran, dans `.site-header` lui-meme. Sur telephone il
     reste dans la barre : le tiroir garde son ancrage. */
  function setNavLayer() {
    /* Le menu principal vit DANS la barre (flux flex : logo | menu | boutons).
       On le range comme enfant de .header__inner, juste avant .header__actions.
       Sur mobile (< 861 px) il reste un enfant de .header__inner (tiroir). */
    var bar = header.querySelector(".header__inner") || header.querySelector(".shell");
    if (!bar) return;
    var acts = bar.querySelector(".header__actions");
    if (nav.parentNode !== bar) {
      if (acts) { bar.insertBefore(nav, acts); } else { bar.appendChild(nav); }
    }
    if (window.matchMedia("(min-width: 861px)").matches) nav.classList.add("nav--in-header");
    else nav.classList.remove("nav--in-header");
  }
  setNavLayer();

  function px(v) { return Math.round(v) + "px"; }

  /* ecart entre onglets : large quand la place existe, resserre quand la
     place manque, pour que les six libelles tiennent toujours dans la bande.
     Plafond 22 px : six onglets (531 px) + cinq ecarts (110 px) = 641 px,
     soit moins que la boite du menu (~655 px) a 1400 px de large. */
  function changeClamp(place) {
    if (place < 520) return "4px";
    if (place < 640) return "10px";
    return "clamp(8px, 1.6vw, 22px)";
  }

  /* --------------------------------------------------- coordonnées pixels */
  /* Le menu est positionné par la feuille de style (bord droit du logo + 120 px).
     On n'écrit plus --nav-x : cette variable forçait le menu sur le slot et le
     collait au logo. On garde la largeur des actions pour le reste du site. */
  /* Le menu occupe la colonne libre de la barre creme, entre le logo et les
     boutons (Rechercher, langues, Soutenir) : meme haut que la barre du logo,
     meme hauteur, donc il se pose DANS la barre et plus sous le bandeau. */
  function positionNav() {
    if (!nav || !header) return;
    /* d'abord les onglets : le CSS les dimensionne par --nav-fs / --nav-pad
       (declarees avec !important, donc seules des variables peuvent leur
       echapper). Le CSS brand.css ecrit `html body .site-header .header__inner
       > nav.site-nav > .nav__item > .nav__link { padding: 0 8px; font-size:
       13px }` et serait prioritaire sur les styles inline : on ecrit donc
       les variables sur :root et le bloc CSS final les consomme. */
    var g = nav.style;

    if (mqMobile.matches) {
      ["top", "left", "width", "height", "right", "bottom", "position", "inset", "transform", "visibility", "display", "flex", "gap", "margin", "padding", "align-items", "justify-content", "flex-wrap", "order", "z-index", "pointer-events", "background", "max-width", "min-width"].forEach(function (k) { g.removeProperty(k); });
      ["--nav-fs", "--nav-pad"].forEach(function (v) { root.style.removeProperty(v); });
      Array.prototype.slice.call(nav.children).forEach(function (c) {
        if (c.classList && c.classList.contains("nav__item")) { c.style.removeProperty("flex"); c.style.removeProperty("display"); c.style.removeProperty("align-items"); c.style.removeProperty("order"); c.style.removeProperty("position"); c.style.removeProperty("min-width"); }
      });
      Array.prototype.forEach.call(nav.querySelectorAll(".nav__link"), function (a) { a.style.removeProperty("font-size"); a.style.removeProperty("padding-left"); a.style.removeProperty("padding-right"); });
      return;
    }

    /* Bureau : le menu est un ENFANT FLEX de la barre (logo | menu | boutons).
       Le CSS (brand.css, bloc « MISE EN PAGE DEFINITIVE ») le pose : ici on
       n'ecrit que ce que le CSS ne peut pas savoir seul : la taille des
       onglets pour qu'ils tiennent dans la place restante, et l'ordre. */
    g.setProperty("display", "flex", "important");
    g.setProperty("align-items", "center", "important");
    g.setProperty("justify-content", "flex-end", "important");
    g.setProperty("flex-wrap", "nowrap", "important");
    g.setProperty("visibility", "visible", "important");
    g.setProperty("pointer-events", "auto", "important");
    g.setProperty("background", "transparent", "important");
    g.setProperty("position", "static", "important");
    g.setProperty("transform", "none", "important");

    var items = Array.prototype.filter.call(nav.children, function (c) {
      return c.classList && c.classList.contains("nav__item");
    });
    items.forEach(function (it) {
      it.style.setProperty("display", "inline-flex", "important");
      it.style.setProperty("align-items", "center", "important");
      it.style.setProperty("flex", "0 1 auto", "important");
      it.style.setProperty("min-width", "0", "important");
      it.style.setProperty("order", "2", "important");
    });

    /* mesure : largeur naturelle des onglets a 13 px */
    var dispo = nav.clientWidth - 2;
    if (dispo > 60) {
      var lks = [];
      items.forEach(function (it) {
        var lk = it.querySelector(".nav__link");
        if (lk) lks.push(lk);
      });
      g.setProperty("gap", "4px", "important");
      items.forEach(function (it) { it.style.setProperty("flex", "0 0 auto", "important"); });
      lks.forEach(function (lk) { lk.style.removeProperty("font-size"); lk.style.setProperty("padding-left", "6px", "important"); lk.style.setProperty("padding-right", "6px", "important"); });
      var naturel = 0;
      lks.forEach(function (lk) { naturel += lk.getBoundingClientRect().width; });
      naturel += (lks.length - 1) * 4;
      var fs = 13;
      if (naturel > dispo) {
        /* la largeur des onglets n'est PAS proportionnelle a la police : le
           chevron et le padding ont une taille fixe. On estime le contenu
           textuel (largeur - 6 a droite du chevron - 16 de padding) et on
           cherche la police qui fait tenir la somme dans `dispo`. */
        var suivant = function (p) {
          var largeur = (lks.length - 1) * 4;
          lks.forEach(function (lk) {
            var w0 = lk.getBoundingClientRect().width;   /* largeur a 13 px */
            var textuel = w0 - 22 - 16;                   /* chevron+marge 22, padding 16 */
            largeur += textuel * (p / 13) + 16 + 22;
          });
          return largeur;
        };
        var lo = 9, hi = 13;
        for (var it2 = 0; it2 < 8; it2++) {
          var mid = (lo + hi) / 2;
          if (suivant(mid) <= dispo) lo = mid; else hi = mid;
        }
        fs = Math.floor(lo * 10) / 10;
        lks.forEach(function (lk) { lk.style.setProperty("font-size", fs + "px", "important"); });
      } else {
        lks.forEach(function (lk) { lk.style.removeProperty("font-size"); });
      }
      items.forEach(function (it) { it.style.setProperty("flex", "0 1 auto", "important"); });
      root.style.setProperty("--nav-fs", fs + "px");
      root.style.setProperty("--nav-pad", "6px");
    }
  }

    function openLinkOf(item) {
    var a = item.querySelector(".nav__link");
    if (!a) {
      a = Array.prototype.filter.call(item.querySelectorAll("a"), function (x) {
        return !!x.getAttribute("aria-expanded") || !!x.getAttribute("aria-controls");
      })[0];
    }
    return a || item.querySelector("a");
  }

  function positionPanel(item) {
    var panel = item.querySelector(".nav__panel");
    var link = openLinkOf(item);
    if (!panel || !link) return;
    var margin = 16;

    /* La largeur n'est fiable que panneau OUVERT. */
    item.classList.add("is-open");
    if (!link.getAttribute("aria-expanded")) link.setAttribute("aria-expanded", "true");

    /* Le panneau est ABSOLU dans l'onglet (.nav__item = repere). On calcule
       son bord gauche pour le centrer sous l'onglet, en le ramenant dans les
       marges de la fenetre : l'onglet et le panneau sont dans la meme
       coordonnee, c'est donc un simple decalage par rapport a l'onglet. */
    panel.style.removeProperty("left");
    panel.style.removeProperty("right");
    panel.style.removeProperty("--panel-x");
    void panel.offsetWidth;

    var tabRect = link.getBoundingClientRect();
    var w = panel.getBoundingClientRect().width;
    if (!w || w < 200) w = parseFloat(getComputedStyle(panel).width) || 0;
    if (!w) w = 780;
    var wMax = window.innerWidth - 2 * margin;
    if (w > wMax) { w = Math.max(0, Math.round(wMax)); panel.style.setProperty("width", w + "px", "important"); }

    var tabCentre = tabRect.left + tabRect.width / 2;
    var finalLeft = Math.round(tabCentre - w / 2);
    if (finalLeft + w > window.innerWidth - margin) finalLeft = window.innerWidth - margin - w;
    if (finalLeft < margin) finalLeft = margin;

    var decalage = Math.round(finalLeft - tabRect.left);
    panel.style.setProperty("left", decalage + "px", "important");
    panel.style.setProperty("--panel-x", decalage + "px");
    panel.style.setProperty("transform", "none", "important");

    /* vertical : 6 px sous l'onglet */
    panel.style.setProperty("--panel-y", Math.round(tabRect.bottom + 6) + "px");

    /* 2e passe apres le rendu (largeur / onglet definitifs) */
    requestAnimationFrame(function () {
      if (!item.classList.contains("is-open")) return;
      var pw = panel.getBoundingClientRect().width;
      if (!pw) return;
      var tr = link.getBoundingClientRect();
      var cible = Math.round(tr.left + tr.width / 2 - pw / 2);
      if (cible + pw > window.innerWidth - margin) cible = window.innerWidth - margin - pw;
      if (cible < margin) cible = margin;
      var d = Math.round(cible - tr.left);
      if (Math.abs(d - decalage) > 1) {
        panel.style.setProperty("left", d + "px", "important");
        panel.style.setProperty("--panel-x", d + "px");
      }
    });
  }

  /* ------------------------------------------------------ ouverture/fermeture */
  function closeAll(except) {
    items.forEach(function (it) {
      if (it !== except) {
        it.classList.remove("is-open");
        var link = openLinkOf(it);
        if (link) link.setAttribute("aria-expanded", "false");
      }
    });
  }

  function openItem(item) {
    closeAll(item);
    item.classList.add("is-open");
    positionPanel(item);
    var link = item.querySelector(".nav__link");
    if (link) link.setAttribute("aria-expanded", "true");
  }

  function closeItem(item) {
    item.classList.remove("is-open");
    var link = item.querySelector(".nav__link");
    if (link) link.setAttribute("aria-expanded", "false");
  }

  items.forEach(function (item) {
    var link = item.querySelector(".nav__link");
    var panel = item.querySelector(".nav__panel");
    var timer = null;

    function open() { clearTimeout(timer); openItem(item); }
    function close() { clearTimeout(timer); closeItem(item); }
    function closeSoon() { clearTimeout(timer); timer = setTimeout(close, 140); }

    item.addEventListener("mouseenter", function () { if (!mqMobile.matches) open(); });
    item.addEventListener("mouseleave", function () { if (!mqMobile.matches) closeSoon(); });
    if (panel) {
      panel.addEventListener("mouseenter", function () { if (!mqMobile.matches) open(); });
      panel.addEventListener("mouseleave", function () { if (!mqMobile.matches) closeSoon(); });
    }
    item.addEventListener("focusin", function () { if (!mqMobile.matches) open(); });
    item.addEventListener("focusout", function (e) {
      if (!mqMobile.matches && !item.contains(e.relatedTarget)) close();
    });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        close();
        if (link) link.focus();
      }
    });

    if (link) {
      link.setAttribute("aria-haspopup", "true");
      link.setAttribute("aria-expanded", "false");
      link.addEventListener("click", function (e) {
        if (mqMobile.matches) {
          e.preventDefault();
          var wasOpen = item.classList.contains("is-open");
          closeAll(null);
          if (!wasOpen) openItem(item);
        } else if (!link.getAttribute("href") || link.getAttribute("href") === "#") {
          e.preventDefault();
          item.classList.contains("is-open") ? close() : openItem(item);
        }
      });
    }
  });

  /* ------------------------------------------------------------- tiroir mobile */
  var toggle = document.querySelector(".menu-toggle");
  if (toggle) toggle.setAttribute("aria-controls", "site-nav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    }
    if (!open) closeAll(null);
  }

  if (toggle) {
    toggle.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      setMenu(!nav.classList.contains("is-open"));
    });
  }

  nav.querySelectorAll(".nav__panel a, .nav__all").forEach(function (a) {
    a.addEventListener("click", function () { if (mqMobile.matches) setMenu(false); });
  });

  document.addEventListener("click", function (e) {
    if (mqMobile.matches && nav.classList.contains("is-open") && !nav.contains(e.target) &&
        !(e.target.closest && e.target.closest(".menu-toggle"))) {
      setMenu(false);
    }
    if (!mqMobile.matches && nav.contains(e.target) === false && !(e.target.closest && e.target.closest(".nav"))) {
      closeAll(null);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (nav.classList.contains("is-open")) setMenu(false);
      closeAll(null);
    }
  });

  /* --------------------------------------------------------- mise à jour */
  function refresh() {
    positionNav();
    if (!mqMobile.matches) {
      var opened = nav.querySelector(".nav__item.is-open");
      if (opened) positionPanel(opened);
    } else {
      setMenu(false);
    }
  }

  /* ------------------------------------------------------- menu toujours fixe */
  /* Le menu est colle au bas du bandeau : meme hauteur que la barre du logo,
     calculee en direct (bandeau d'infos + barre). On ne depend plus d'une
     variable qui attendait le defilement pour valoir la bonne valeur. */
  function placeMenu() {
    var h = header.getBoundingClientRect();
    if (!h.height) return;
    root.style.setProperty("--nav-y", Math.round(h.bottom) + "px");
  }

  /* Le groupe d'onglets, plus court que la barre creme, se cale a hauteur des
     boutons a droite (Rechercher, Soutenir) : la variable --nav-gap porte ce
     decalage en px. A appeler APRES placeMenu, une fois la position du menu
     connue. Si le menu n'a pas encore d'onglets, --nav-gap reste 0. */
  function placeTabs() {
    var nav = document.querySelector("nav.site-nav");
    if (!nav) return;
    var items = nav.querySelectorAll(".nav__item");
    if (!items.length) { nav.style.setProperty("--nav-gap", "0px"); return; }
    var haut = Infinity, bas = -Infinity;
    for (var i = 0; i < items.length; i++) {
      var r = items[i].getBoundingClientRect();
      if (r.height < 1) continue;
      haut = Math.min(haut, r.top);
      bas = Math.max(bas, r.bottom);
    }
    if (!isFinite(haut)) return;
    var cyOnglets = (haut + bas) / 2;
    var acts = document.querySelector(".site-header .header__actions");
    var cy = cyOnglets;
    if (acts) { var b = acts.getBoundingClientRect(); if (b.height > 1) cy = b.top + b.height / 2; }
    nav.style.setProperty("--nav-gap", Math.round(cy - cyOnglets) + "px");
  }

  function placer() {
    placeMenu();
    placeTabs();
  }
  window.addEventListener("scroll", placer, { passive: true });
  /* le menu ne se place pas ici : a cet instant la mise en page n'est pas
     stable (pieces encore sur le disque), il se poserait a 430 px sous le nom.
     Il est place au chargement complet, et a chaque redimensionnement. */
  window.addEventListener("resize", function () { positionNav(); placer(); });
  placer();

  /* le menu est hors du groupe dans lequel il est memorise : il suit le
     bandeau au defilement, pas la colonne (voir setNavLayer) */
  window.addEventListener("resize", setNavLayer);

  setTimeout(refresh, 120);
  setTimeout(refresh, 600);
  window.addEventListener("orientationchange", refresh);
  window.addEventListener("load", positionNav);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(positionNav); }
  /* les repères de temps au-dessus tombent avant la fin de la mise en page ;
     c'est le chargement complet qui décide de la place du menu */
  window.addEventListener("load", function () { positionNav(); placer(); }, { once: true });

  /* hauteur réelle du bandeau exposée au reste du site */
  // minimum de 76 px : l'emblème (65 px) reste dans la barre, sans déborder sur la zone hero
  function setHeaderHeight() {
    root.style.setProperty("--header-h", Math.max(76, header.offsetHeight) + "px");
  }
  setHeaderHeight();
  window.addEventListener("resize", setHeaderHeight);
  if (window.ResizeObserver) new ResizeObserver(setHeaderHeight).observe(header);
})();

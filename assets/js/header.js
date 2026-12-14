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
    var dessus = window.matchMedia("(min-width: 861px)").matches;
    if (dessus && nav.parentNode !== header) {
      header.appendChild(nav);
      nav.classList.add("nav--in-header");
    } else if (!dessus && nav.classList.contains("nav--in-header")) {
      var barre = header.querySelector(".header__inner") || header.querySelector(".shell");
      if (barre) { barre.appendChild(nav); nav.classList.remove("nav--in-header"); }
    }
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
    var acts = header.querySelector(".header__actions");
    var bar = header.querySelector(".header__inner") || header.querySelector(".shell");
    if (!nav || !bar) return;

    if (mqMobile.matches) {
      ["top", "left", "width", "height", "right"].forEach(function (k) { nav.style.removeProperty(k); });
      return;
    }

    var r = bar.getBoundingClientRect();
    if (!r.height) return;
    var brand = header.querySelector(".brand");
    var debut = brand ? brand.getBoundingClientRect().right + 26 : r.left + 24;
    var fin = acts ? acts.getBoundingClientRect().left - 24 : r.right - 24;
    /* Plus de sortie anticipee : un `return` ici laissait le menu a son `left`
       fixe de la feuille de style (430 px, 490 px ou 210 px selon la media
       query) et il passait sous le nom. On calcule toujours la place, et la
       police des onglets s'adapte a ce qui reste. */

    /* le menu tient entierement dans la bande creme : au-dessus de 861 px il
       prend sa hauteur, sa position et sa respiration horizontale. Sous ce
       seuil (menu en tiroir), header.js s'en tient au strict necessaire. */
    var large = window.matchMedia("(min-width: 861px)").matches;

    var g = nav.style;
    /* ni `top` ni `height` ne sont ecrits : la position verticale est celle
       du CSS (`top: 50%` + `translateY(-50%)` dans la barre). Les ecrire en
       pixels ici recreait le decalage des que la barre changeait de hauteur. */
    g.removeProperty("top");
    g.removeProperty("height");
    /* ONGLETS TOUJOURS VISIBLES : le menu est place par le CSS a droite de la
       barre (position absolute + right 0), il ne peut donc pas recouvrir le
       nom. La place REELLE qui lui reste = celle de la barre moins la marque
       et les boutons ; la police des onglets s'y adapte par mesure. */
    var place = fin - debut;
    g.setProperty("visibility", "visible", "important");
    /* les onglets du menu principal sont poses cote a cote, comme dans le
       sous-menu : sans cela leur display block (defaut) les empile hors de
       la boite du menu et certains passent sous le nom */
    Array.prototype.forEach.call(nav.children, function (c) {
      if (c.classList && c.classList.contains("nav__item")) {
        c.style.setProperty("display", "inline-flex", "important");
        c.style.setProperty("align-items", "center", "important");
        c.style.setProperty("flex", "0 0 auto", "important");
      }
    });
    /* HAUTEUR ET POSITION VERTICALE : CELLES DE LA BARRE, POINT.
       Ce bloc calculait `top: milieu du nom - 39` et imposait 78 px de haut :
       la bande du menu descendait alors sous la barre creme et les onglets
       apparaissaient a cheval sur la separation. Le CSS place le menu en
       `top: 50%` / `translateY(-50%)` dans la barre : aucune coordonnee
       n'est plus ecrite ici, donc le menu ne peut plus se decaler. */
    g.removeProperty("bottom");
    g.removeProperty("padding-top");
    g.removeProperty("transform");
    g.setProperty("background", "transparent", "important");
    if (large) {
      /* centre verticaux alignes : onglets, boutons (Rechercher, Soutenir) et
         marque sur la meme mediane de la bande */
      g.setProperty("display", "flex", "important");
      g.setProperty("align-items", "center", "important");
      /* menu aligne a droite, juste avant les boutons : l'espace libre reste
         entre le nom et les onglets, jamais sur le nom */
      g.setProperty("justify-content", "flex-end", "important");
      /* Ecart resserre : le script imposait clamp(8px, 1.6vw, 22px), soit
         22 px par onglet a 1400 px. Avec les six rubriques, ce seul ecart
         ajoutait 110 px et poussait le menu sur les boutons. */
      g.setProperty("gap", "8px", "important");
      g.setProperty("padding-left", "0", "important");
      g.setProperty("padding-right", "0", "important");
      g.setProperty("margin", "0", "important");
      /* les anciennes regles posaient la liste en dur (gauchement 105 px au
         lieu de 38, largeur 226 px) : la liste reprend utilement toute la
         place, centree, sans hauteur imposee */
      /* la liste du menu principal uniquement : `nav.querySelector` ramenerait
         la premiere liste d'un sous-menu (premier enfant du nav) */
      var liste = nav.querySelector(":scope > .nav__list") || Array.prototype.filter.call(nav.children, function (e) { return e.classList && e.classList.contains("nav__list"); })[0];
      /* onglets poses directement dans le menu (pas de liste englobante),
         comme sur le site de reference : ils gardent leur taille et la
         respiration se fait par l'ecart ci-dessus */
      var onglets = Array.prototype.filter.call(nav.children, function (e) { return e.classList && e.classList.contains("nav__item"); });
      onglets.forEach(function (it) { it.style.setProperty("flex", "0 0 auto", "important"); });
      if (liste) {
        var lg = liste.style;
        lg.setProperty("position", "static", "important");
        lg.setProperty("top", "auto", "important");
        lg.setProperty("left", "auto", "important");
        lg.setProperty("right", "auto", "important");
        lg.setProperty("bottom", "auto", "important");
        lg.setProperty("width", "auto", "important");
        lg.setProperty("height", "auto", "important");
        lg.setProperty("min-height", "0", "important");
        lg.setProperty("max-width", "none", "important");
        lg.setProperty("margin", "0", "important");
        lg.setProperty("padding-left", "0", "important");
        lg.setProperty("padding-right", "0", "important");
        lg.setProperty("display", "flex", "important");
        lg.setProperty("flex-direction", "row", "important");
        lg.setProperty("flex-wrap", "nowrap", "important");
        lg.setProperty("align-items", "center", "important");
        lg.setProperty("justify-content", "center", "important");
        lg.setProperty("transform", "none", "important");
        lg.setProperty("translate", "none", "important");
      }
    }
    /* AUCUNE COORDONNEE HORIZONTALE ICI.
       Ce bloc ecrivait `left: debut px`, `width: place px` et `right: auto` :
       c'est lui qui placait le menu en flottant au milieu de la page, sous le
       nom, des que la fenetre se resserrait. Le CSS (`brand.css`) le cale sur
       le bord droit de la barre ; on n'ajoute rien par-dessus. */
    g.setProperty("transform", "none", "important");
    g.setProperty("translate", "none", "important");
    g.setProperty("z-index", "900", "important");
    g.setProperty("pointer-events", "auto", "important");
    g.setProperty("background", "transparent", "important");

    if (acts) {
      var ar = acts.getBoundingClientRect();
      if (ar.width) root.style.setProperty("--actions-w", px(ar.width));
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

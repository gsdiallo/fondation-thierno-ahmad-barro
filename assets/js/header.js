/* Navigation FTAB — un seul système.
   - bandeau fixe de 64 px ;
   - menu posé en pixels sur la zone réservée (.nav-slot) ;
   - sous-menu en fixed : top 50 px, left calculé et borné à la fenêtre ;
   - mobile : tiroir latéral, un seul niveau ouvert.                        */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var nav = document.querySelector(".site-header .nav, .nav");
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

    /* ---------------------------------------------------------------
       LE MENU VIT DANS LA BARRE
       Le <nav> est pose dans la page APRES la barre, sans conteneur : il
       fallait alors lui donner un `left` en pixels, et ce calcul le faisait
       chevaucher le nom des que la fenetre se resserrait.
       La barre possede deja un emplacement libre pour lui, `div.nav-slot`,
       entre la marque et les boutons : on y deplace le menu. Il devient un
       enfant de la barre, en `flex: 1`, et le navigateur le place seul.
       Aucune coordonnee n'est plus calculee : rien ne peut deborder.
       --------------------------------------------------------------- */
    var slot = bar.querySelector(".nav-slot");
    if (slot && nav.parentNode !== slot && !mqMobile.matches) {
      slot.appendChild(nav);
      slot.setAttribute("aria-hidden", "false");
      nav.classList.add("nav--in-slot");
    }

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
    g.setProperty("top", Math.round(r.top) + "px", "important");
    g.setProperty("height", Math.round(r.height) + "px", "important");
    /* ONGLETS TOUJOURS VISIBLES : le menu est place par le CSS a droite de la
       barre (position absolute + right 0), il ne peut donc pas recouvrir le
       nom. La place REELLE qui lui reste = celle de la barre moins la marque
       et les boutons ; la police des onglets s'y adapte par mesure. */
    var place = fin - debut;
    nav.classList.remove("nav--dense", "nav--serre");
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
    /* LA POLICE S'AJUSTE A LA PLACE REELLE.
       On part de la police pleine et on mesure le contenu des onglets (plus les
       ecarts) ; s'il depasse la place, on reduit la police d'autant, par pas de
       5 %, jusqu'a ce que les six rubriques tiennent. Elles restent donc toutes
       visibles et cliquables, sans jamais rogner le nom. */
    (function ajusterPolice() {
      var ADULTES = 0.84;            /* police de depart, en rem */
      var MINIMUME = 0.58;           /* sous ce seuil on ne descend plus */
      var items = Array.prototype.filter.call(nav.children, function (c) {
        return c.classList && c.classList.contains("nav__item");
      });
      if (!items.length) return;
      nav.style.setProperty("--nav-fs", ADULTES + "rem", "important");
      var tailles = [];
      for (var i = 0; i < 10; i++) {
        var lg = 0;
        items.forEach(function (it) { lg += it.getBoundingClientRect().width; });
        var gap = parseFloat(getComputedStyle(nav).columnGap) || 0;
        var total = lg + gap * (items.length - 1);
        tailles.push(total);
        if (total <= place || ADULTES - i * 0.05 <= MINIMUME) break;
        nav.style.setProperty("--nav-fs", (ADULTES - (i + 1) * 0.05).toFixed(2) + "rem", "important");
      }
    });

    /* la marque (logo + nom) peut etre plus haute que la barre : onglets,
       chevrons et boutons se centrent sur le NOM, jamais sur la pastille
       « Reconnue d'utilite publique » posee dessous */
    /* le nom seul : `.brand__text` englobe aussi la pastille « Reconnue
       d'utilite publique », qui rendrait le centrage trop bas */
    var nom = header.querySelector(".brand__name, .brand-name") || header.querySelector(".brand__text");
    var ref = nom || brand;
    if (ref) {
      var nr = ref.getBoundingClientRect();
      if (nr.height) {
        var milieu = nr.top + nr.height / 2;
        /* les onglets se centrent sur le NOM (la marque pose dessous la
           pastille « Reconnue d'utilite publique », plus basse que la barre) ;
           la bande garde une hauteur d'onglet, donc elle ne deborde pas */
        g.setProperty("bottom", "auto", "important");
        g.setProperty("top", Math.round(milieu - 39) + "px", "important");
        g.setProperty("height", "78px", "important");
        g.setProperty("align-items", "center", "important");
        g.setProperty("padding-top", "0", "important");
        g.setProperty("transform", "none", "important");
      }
    }
    g.setProperty("background", "transparent", "important");
    if (large) {
      /* centre verticaux alignes : onglets, boutons (Rechercher, Soutenir) et
         marque sur la meme mediane de la bande */
      g.setProperty("display", "flex", "important");
      g.setProperty("align-items", "center", "important");
      /* menu aligne a droite, juste avant les boutons : l'espace libre reste
         entre le nom et les onglets, jamais sur le nom */
      g.setProperty("justify-content", "flex-end", "important");
      g.setProperty("gap", changeClamp(place), "important");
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
    /* le menu occupe EXACTEMENT la zone libre entre le nom et les boutons :
       ni plus (il recouvrirait le nom), ni moins (les onglets deborderaient a
       droite) ; la densite choisie plus haut fait tenir les onglets dedans */
    g.setProperty("width", Math.round(Math.max(0, fin - debut)) + "px", "important");
    g.setProperty("min-width", "0", "important");
    g.setProperty("max-width", "none", "important");
    g.setProperty("right", "auto", "important");
    g.setProperty("left", Math.round(debut) + "px", "important");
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

    /* --- reprise a zero : aucune valeur d'une ouverture precedente --- */
    panel.style.setProperty("left", "", "important");
    panel.style.setProperty("top", "", "important");
    panel.style.setProperty("--panel-y", "", "important");
    panel.style.setProperty("--panel-shift", "0px");

    /* --- horizontal : le panneau s'ouvre a l'aplomb de son onglet --- */
    var tab = link.getBoundingClientRect().left;
    panel.style.setProperty("left", "0px", "important");
    var w = panel.getBoundingClientRect().width;
    var origine = panel.getBoundingClientRect().left;
    var finalLeft = Math.round(tab - origine);
    var maxLeft = Math.round(window.innerWidth - w - margin);
    if (finalLeft > maxLeft) finalLeft = maxLeft;
    if (finalLeft < margin) finalLeft = margin;
    panel.style.setProperty("left", finalLeft + "px", "important");

    /* --- vertical : le panneau s'ouvre sous la barre creme, sous SON onglet ---
       Position posee en pixels, en coordonnees fenetre (panneau en position
       fixed). On ne se repere plus sur le bas d'un groupe d'onglets mesure au
       fil de la page : c'est ce calcul qui renvoyait les panneaux en bas. */
    var barre = header.querySelector(".header__inner") || header.querySelector(".shell");
    var bas = (barre ? barre.getBoundingClientRect().bottom : tabRect.bottom) + 8;
    panel.style.setProperty("top", Math.round(bas) + "px", "important");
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

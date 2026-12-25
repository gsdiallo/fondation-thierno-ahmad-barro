/* ==========================================================================
   Fondation Thierno Ahmad Barro — Navigation RCM
   Comportement du menu inspiré de la Croix-Rouge australienne :
   • desktop : ouverture au survol/focus, fermeture temporisée, clavier/Echap ;
   • mobile  : volet plein écran, accordéons, focus contenu, fond inerte.
   Autonome, sans dépendance. Toutes les classes JS sont préfixées rcm-.
   ========================================================================== */
(function () {
  "use strict";

  var rcLang = (document.documentElement.lang || "fr").toLowerCase().slice(0, 2);
  var rcLabels = rcLang === "en"
    ? { open: "Open menu", close: "Close menu" }
    : rcLang === "ar"
      ? { open: "فتح القائمة", close: "إغلاق القائمة" }
      : { open: "Ouvrir le menu", close: "Fermer le menu" };

  var head = document.querySelector(".rcm-head");
  if (!head) return;

  var docEl = document.documentElement;
  var body = document.body;
  var nav = head.querySelector(".rcm-nav");
  var burger = head.querySelector("[data-rcm-burger]");
  var closeButton = head.querySelector("[data-rcm-close]");
  var mq = window.matchMedia("(min-width: 992px)");

  var items = Array.prototype.slice.call(
    head.querySelectorAll(".rcm-nav__item--has-panel")
  );

  var hoverTimer = null;
  var blurTimer = null;
  var savedFocus = null;
  var inertedByMenu = [];
  var hoverState = new WeakMap();
  var suppressFocusOpen = false;

  function isDesktop() {
    return mq.matches;
  }

  function getPanel(item) {
    return item.querySelector(".rcm-panel");
  }

  function getExpander(item) {
    return item.querySelector(".rcm-nav__expander");
  }

  function getTopLink(item) {
    return item.querySelector(".rcm-nav__link");
  }

  /* --------------------------------------------------------------- hauteur */
  function updateHeaderHeight() {
    var h = Math.round(head.getBoundingClientRect().height);
    if (h > 0) docEl.style.setProperty("--header-h", h + "px");
  }

  /* ----------------------------------------------------------- ouverture item */
  function setItem(item, open) {
    if (!item) return;
    var panel = getPanel(item);
    var expander = getExpander(item);
    item.classList.toggle("is-open", !!open);
    if (expander) expander.setAttribute("aria-expanded", open ? "true" : "false");
    if (panel) {
      panel.inert = !open;
      panel.setAttribute("aria-hidden", open ? "false" : "true");
    }
  }

  function closeAll(except) {
    if (hoverTimer) {
      window.clearTimeout(hoverTimer);
      hoverTimer = null;
    }
    items.forEach(function (item) {
      if (item !== except) setItem(item, false);
    });
  }

  /* -------------------------------------------------------------- menu mobile */
  function makeInert(el) {
    if (!el || el === head) return;
    if (el.inert) return;
    el.inert = true;
    inertedByMenu.push(el);
  }

  function releaseInert() {
    inertedByMenu.forEach(function (el) { el.inert = false; });
    inertedByMenu = [];
  }

  function openMenu() {
    if (isDesktop()) return;
    if (head.classList.contains("rcm-menu-open")) return;

    savedFocus = document.activeElement;
    closeAll();

    var children = Array.prototype.slice.call(body.children);
    children.forEach(function (el) {
      if (el === head) return;
      if (el.nodeType !== 1) return;
      if (el.matches("script, style, link, template")) return;
      makeInert(el);
    });

    // Le volet recouvre le bandeau et la barre : ils ne doivent plus être atteignables.
    Array.prototype.slice.call(
      head.querySelectorAll(".rcm-util, .rcm-brand, .rcm-actions")
    ).forEach(makeInert);

    head.classList.add("rcm-menu-open");
    body.classList.add("rcm-menu-open");

    if (burger) {
      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", rcLabels.close);
    }

    window.requestAnimationFrame(function () {
      if (closeButton) closeButton.focus();
    });
  }

  function closeMenu(returnFocus) {
    if (!head.classList.contains("rcm-menu-open")) return;

    head.classList.remove("rcm-menu-open");
    body.classList.remove("rcm-menu-open");
    if (burger) {
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", rcLabels.open);
    }

    closeAll();
    releaseInert();

    if (returnFocus !== false && savedFocus && typeof savedFocus.focus === "function") {
      savedFocus.focus();
    }
    savedFocus = null;
  }

  if (burger) {
    burger.addEventListener("click", function () {
      if (isDesktop()) return;
      if (head.classList.contains("rcm-menu-open")) closeMenu(true);
      else openMenu();
    });
  }

  if (closeButton) {
    closeButton.addEventListener("click", function () {
      closeMenu(true);
    });
  }

  /* --------------------------------------------------- interactions par item */
  items.forEach(function (item) {
    var topLink = getTopLink(item);
    var expander = getExpander(item);
    var panel = getPanel(item);
    hoverState.set(item, false);

    if (topLink) {
      topLink.addEventListener("keydown", function (event) {
        if (isDesktop() && event.key === "ArrowDown") {
          event.preventDefault();
          closeAll(item);
          setItem(item, true);
          var first = panel ? panel.querySelector("a, button") : null;
          if (first) first.focus();
        }
      });
    }

    if (expander) {
      expander.addEventListener("click", function (event) {
        if (isDesktop()) return;
        event.preventDefault();
        event.stopPropagation();
        var willOpen = !item.classList.contains("is-open");
        closeAll(item);
        setItem(item, willOpen);
      });
    }

    item.addEventListener("mouseenter", function () {
      if (!isDesktop()) return;
      hoverState.set(item, true);
      if (hoverTimer) {
        window.clearTimeout(hoverTimer);
        hoverTimer = null;
      }
      closeAll(item);
      setItem(item, true);
    });

    item.addEventListener("mouseleave", function () {
      if (!isDesktop()) return;
      hoverState.set(item, false);
      hoverTimer = window.setTimeout(function () {
        if (!isDesktop()) return;
        if (hoverState.get(item)) return;
        if (item.contains(document.activeElement)) return;
        setItem(item, false);
      }, 170);
    });

    item.addEventListener("focusin", function () {
      if (!isDesktop() || suppressFocusOpen) return;
      if (blurTimer) {
        window.clearTimeout(blurTimer);
        blurTimer = null;
      }
      closeAll(item);
      setItem(item, true);
    });

    item.addEventListener("focusout", function (event) {
      if (!isDesktop()) return;
      if (event.relatedTarget && item.contains(event.relatedTarget)) return;
      blurTimer = window.setTimeout(function () {
        if (!isDesktop()) return;
        if (item.contains(document.activeElement)) return;
        if (hoverState.get(item)) return;
        setItem(item, false);
      }, 20);
    });
  });

  /* ---------------------------------------------------------------- clavier */
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (!isDesktop() && head.classList.contains("rcm-menu-open")) {
        event.preventDefault();
        closeMenu(true);
        return;
      }
      var openItem = items.filter(function (item) {
        return item.classList.contains("is-open");
      })[0];
      if (openItem) {
        event.preventDefault();
        setItem(openItem, false);
        var link = getTopLink(openItem);
        if (link) {
          suppressFocusOpen = true;
          link.focus();
          suppressFocusOpen = false;
        }
      }
      return;
    }

    // Focus trap de secours (les autres éléments sont déjà inert).
    if (event.key === "Tab" && !isDesktop() && head.classList.contains("rcm-menu-open")) {
      var focusable = Array.prototype.slice.call(
        nav.querySelectorAll('a[href], button:not([disabled])')
      ).filter(function (el) {
        return !el.closest("[inert]") && el.getClientRects().length > 0;
      });
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !nav.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !nav.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  document.addEventListener("click", function (event) {
    if (!isDesktop()) return;
    if (event.target.closest && event.target.closest(".rcm-head")) return;
    closeAll();
  });

  /* --------------------------------------------- fermer le volet sur navigation */
  if (nav) {
    nav.addEventListener("click", function (event) {
      if (isDesktop()) return;
      var link = event.target.closest ? event.target.closest("a[href]") : null;
      if (link) closeMenu(false);
    });
  }

  /* ---------------------------------------------- réinitialiser aux changements */
  function handleViewportChange() {
    if (isDesktop()) {
      if (head.classList.contains("rcm-menu-open")) closeMenu(false);
      else closeAll();
    } else {
      closeAll();
    }
    updateHeaderHeight();
  }

  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", handleViewportChange);
  } else if (typeof mq.addListener === "function") {
    mq.addListener(handleViewportChange);
  }

  window.addEventListener("resize", updateHeaderHeight, { passive: true });
  window.addEventListener("load", updateHeaderHeight);
  window.addEventListener("pageshow", function () {
    closeMenu(false);
    updateHeaderHeight();
  });

  if ("ResizeObserver" in window) {
    try {
      new ResizeObserver(updateHeaderHeight).observe(head);
    } catch (error) { /* mesure initiale conservée */ }
  }

  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
    document.fonts.ready.then(updateHeaderHeight);
  }

  updateHeaderHeight();
})();

/* Mega-menu : le placement des panneaux est assure par header.js, le seul
   script de navigation. L'ancien placement duplique de main.js passait en
   dernier et recentrait le panneau sous l'onglet : il est retire. */
(function () {
  "use strict";

  var mainLang = (document.documentElement.lang || "fr").toLowerCase().slice(0, 2);
  var mainText = {
    fr: { note: "Merci. Votre logiciel de messagerie va s'ouvrir avec le message prêt à être envoyé. Si rien ne s'ouvre, écrivez-nous à contact@fondationthiernobarro.org.", subject: "Contact site — ", request: "Demande" },
    en: { note: "Thank you. Your email program will open with the message ready to send. If nothing opens, write to us at contact@fondationthiernobarro.org.", subject: "Website enquiry — ", request: "Request" },
    ar: { note: "شكرًا. سيفتح برنامج البريد الإلكتروني لديك برسالة جاهزة للإرسال. إذا لم يفتح أي شيء، راسلنا على contact@fondationthiernobarro.org.", subject: "استفسار عبر الموقع — ", request: "طلب" }
  }[mainLang] || null;
  if (!mainText) {
    mainText = { note: "Merci. Votre logiciel de messagerie va s'ouvrir avec le message prêt à être envoyé. Si rien ne s'ouvre, écrivez-nous à contact@fondationthiernobarro.org.", subject: "Contact site — ", request: "Demande" };
  }

  var body = document.body;
  var header = document.querySelector("[data-header]");
  var items = Array.prototype.slice.call(document.querySelectorAll(".nav__item.has-panel"));
  var closeTimer = null;

  /* ------------------------------------------------ mega-menu desktop */
  function openItem(item) {
    window.clearTimeout(closeTimer);
    items.forEach(function (other) {
      if (other !== item) {
        other.classList.remove("is-open");
        var l = other.querySelector(".nav__link");
        if (l) l.setAttribute("aria-expanded", "false");
      }
    });
    item.classList.add("is-open");
    var link = item.querySelector(".nav__link");
    if (link) link.setAttribute("aria-expanded", "true");
    var current = item.querySelector('.nav__links a[data-match="1"]');
    if (current) current.classList.add("is-active");
  }

  function closeAll() {
    items.forEach(function (item) {
      item.classList.remove("is-open");
      var link = item.querySelector(".nav__link");
      if (link) link.setAttribute("aria-expanded", "false");
    });
  }

  function scheduleClose() {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(closeAll, 180);
  }

  items.forEach(function (item) {
    item.addEventListener("mouseenter", function () { openItem(item); });
    item.addEventListener("mouseleave", scheduleClose);
    item.addEventListener("focusin", function () { openItem(item); });
    item.addEventListener("focusout", function (event) {
      if (!item.contains(event.relatedTarget)) scheduleClose();
    });
    item.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeAll();
        var link = item.querySelector(".nav__link");
        if (link) link.focus();
      }
    });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest || !event.target.closest(".nav__item")) closeAll();
  });

  /* Sur les small screens, le premier clic ouvre le panneau. */
  var compact = window.matchMedia("(max-width: 1180px)");
  items.forEach(function (item) {
    var link = item.querySelector(".nav__link");
    if (!link) return;
    link.addEventListener("click", function (event) {
      if (compact.matches && event.detail !== 0) {
        event.preventDefault();
        if (item.classList.contains("is-open")) {
          window.location.href = link.getAttribute("href");
        } else {
          openItem(item);
        }
      }
    });
  });

  /* ------------------------------------------------ en-tete au defilement */
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
      /* Le bandeau et le menu restent visibles en permanence : on n'ajoute plus
         is-hidden (le menu disparaissait des le premier defilement). */
      header.classList.remove("is-hidden");
    }
    var top = document.querySelector("[data-to-top]");
    if (top) top.classList.toggle("is-visible", y > 700);
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------- menu mobile */
  var toggle = document.querySelector("[data-menu-toggle]");
  var mobileNav = document.querySelector("[data-mobile-nav]");
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    }
    if (header) header.classList.remove("is-hidden");
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(!body.classList.contains("menu-open"));
    });
  }
  if (mobileNav) {
    mobileNav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") setMenu(false);
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeAll();
      setMenu(false);
    }
  });

  /* ------------------------------------------------- reveler au defilement */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    revealItems.forEach(function (el, index) {
      el.style.transitionDelay = (Math.min(index % 4, 3) * 60) + "ms";
      io.observe(el);
    });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* --------------------------------------------------------- accordeons */
  Array.prototype.forEach.call(document.querySelectorAll(".accordion"), function (group) {
    var openFirst = group.querySelector(".accordion__item.is-open");
    if (openFirst) {
      var panel0 = openFirst.querySelector(".accordion__panel");
      if (panel0) window.requestAnimationFrame(function () {
        panel0.style.height = panel0.scrollHeight + "px";
      });
    }
    group.addEventListener("click", function (event) {
      var trigger = event.target.closest(".accordion__trigger");
      if (!trigger) return;
      var item = trigger.parentElement;
      var panel = item.querySelector(".accordion__panel");
      var isOpen = item.classList.contains("is-open");
      Array.prototype.forEach.call(group.querySelectorAll(".accordion__item"), function (other) {
        other.classList.remove("is-open");
        var btn = other.querySelector(".accordion__trigger");
        var p = other.querySelector(".accordion__panel");
        if (btn) btn.setAttribute("aria-expanded", "false");
        if (p) p.style.height = "0px";
      });
      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        if (panel) panel.style.height = panel.scrollHeight + "px";
      }
    });
  });

  /* ------------------------------------------------------- retour en haut */
  var toTop = document.querySelector("[data-to-top]");
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ----------------------------------------------------- annee du footer */
  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* --------------------------------------- marquer le lien courant du menu */
  var path = window.location.pathname.split("/").pop() || "index.html";
  Array.prototype.forEach.call(document.querySelectorAll(".nav__links a"), function (a) {
    var href = (a.getAttribute("href") || "").split("#")[0];
    if (href && href === path) a.setAttribute("data-match", "1");
  });

  /* --------------------------------------------------- formulaire contact */
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    form.addEventListener("submit", function (event) {
      /* Sans serveur : on ouvre le client de messagerie du visiteur. */
      var note = form.querySelector("[data-form-note]");
      if (note) {
        note.hidden = false;
        note.textContent = mainText.note;
      }
      if (event.defaultPrevented) return;
      try {
        var data = new FormData(form);
        var lines = [];
        data.forEach(function (value, key) {
          lines.push(key + ": " + value);
        });
        var subject = mainText.subject + (data.get("objet") || mainText.request);
        var mailto = "mailto:contact@fondationthiernobarro.org?subject="
          + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
        event.preventDefault();
        window.location.href = mailto;
      } catch (error) { /* on laisse le navigateur gerer */ }
    });
  }
})();

/* ---------- HERO : taille du bloc de texte (reduction ~50 %), film en boucle muet, bouton Voir en grand ---------- */
(function(){
  var h = document.querySelector('.hero.hero--full h1');
  if (h) { h.style.setProperty('font-size','clamp(1.95rem,1.1rem+2.6vw,3.25rem)','important'); h.style.setProperty('line-height','1.0','important'); h.style.maxWidth='18ch'; }
  var lede = document.querySelector('.hero.hero--full .hero__lede');
  if (lede) { lede.style.setProperty('font-size','clamp(12.5px,1.05vw,14.5px)','important'); lede.style.setProperty('line-height','1.5','important'); lede.style.maxWidth='46ch'; }
  var motto = document.querySelector('.hero.hero--full .hero__motto');
  if (motto) { motto.style.setProperty('font-size','clamp(14px,1.2vw,17px)','important'); }
})();

/* Fondation Thierno Ahmad Barro — interactions de la refonte 2027 */
(function () {
  "use strict";

  /* Sommaire collant de la feuille de route : indique la section lue. */
  var links = Array.prototype.slice.call(document.querySelectorAll(".rm-subnav a[href^='#']"));
  if (links.length) {
    var sections = links.map(function (link) {
      return document.getElementById(link.getAttribute("href").slice(1));
    }).filter(Boolean);
    var ticking = false;

    function setCurrent() {
      var y = window.scrollY + 160;
      var active = sections[0];
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= y) active = sections[i];
      }
      links.forEach(function (link) {
        if (active && link.getAttribute("href") === "#" + active.id) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
      ticking = false;
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(setCurrent);
      }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    setCurrent();
  }

  /* Un seul chantier ouvert à la fois, pour garder une lecture claire. */
  var chantiers = Array.prototype.slice.call(document.querySelectorAll(".rm-accordion"));
  chantiers.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      chantiers.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });
})();

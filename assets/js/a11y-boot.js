/* Fondation Thierno Ahmad Barro — lecture immédiate des préférences d’accessibilité.
   Ce script synchrone est chargé dans <head> pour éviter tout clignotement. */
(function () {
  var root = document.documentElement;
  try {
    var p = JSON.parse(window.localStorage.getItem("ftab.a11y.v1") || "{}") || {};
    if (p.text === true) root.classList.add("a11y-text-large");
    if (p.contrast === true) root.classList.add("a11y-contrast");
    var reduce = p.reduce === true;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) reduce = true;
    if (reduce) root.classList.add("a11y-reduce-motion");
  } catch (e) { /* stockage indisponible : le site reste utilisable. */ }
})();

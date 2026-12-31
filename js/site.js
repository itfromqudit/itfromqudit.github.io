/* site.js — page behaviour: the entrance and the top bar.
   theme.js (in <head>) handles light/dark; field.js and glyphs.js draw the
   lattice and the physics drawings. */
(function () {
  "use strict";
  var root = document.documentElement;

  // the brand name joins the top bar once the title has scrolled away
  var bar = document.querySelector(".topbar"), h1 = document.querySelector(".hero h1");
  function onScroll() {
    if (!bar) return;
    var past = h1 ? h1.getBoundingClientRect().bottom < 60 : window.scrollY > 40;
    bar.classList.toggle("scrolled", past);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // one orchestrated entrance, once the fonts are in, with a wave from the title
  var started = false;
  function go() {
    if (started) return;
    started = true;
    root.classList.add("ready");
    if (window.Field && document.querySelector(".hero")) setTimeout(function () { window.Field.heroPulse(); }, 260);
  }
  function start() {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(go);
      setTimeout(go, 900);
    } else go();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

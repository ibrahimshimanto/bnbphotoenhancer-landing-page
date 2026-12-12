/* Direction D · scroll-linked light sweep + one-time room wipes */
(function () {
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]audit/.test(location.search);
  function drive(c, v) { var r = c.querySelector('input[type=range]'); r.value = v; r.dispatchEvent(new Event('input')); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tween(c, a, b, ms) { if (RM) { drive(c, b); return; } var t0 = performance.now(); (function f(n) { var t = Math.min(1, (n - t0) / ms); drive(c, a + (b - a) * ease(t)); if (t < 1) requestAnimationFrame(f); })(t0); }

  // full-bleed: divider follows scroll from 0% to 56% until the visitor takes over
  var fb = document.querySelector('[data-scroll-sweep]');
  if (fb) {
    var manual = false, ticking = false;
    function grab() { if (manual) return; manual = true; fb.style.setProperty('--band', 0); }
    fb.addEventListener('pointerdown', grab);
    fb.querySelector('input').addEventListener('keydown', grab);
    var tg = document.querySelector('.fb-tgl'); tg && tg.addEventListener('click', grab);
    function upd() {
      ticking = false; if (manual) return;
      var r = fb.getBoundingClientRect(), vh = innerHeight;
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .9 + r.height * .35)));
      drive(fb, RM ? 56 : p * 56);
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  // rooms: start on Original, wipe to the split once fully in view
  var rooms = [].slice.call(document.querySelectorAll('[data-wipe]'));
  rooms.forEach(function (c) { if (!RM) drive(c, 100); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); setTimeout(function () { tween(e.target, 100, 50, 900); }, 150); } });
  }, { threshold: .85 });
  rooms.forEach(function (c) { io.observe(c); });
})();

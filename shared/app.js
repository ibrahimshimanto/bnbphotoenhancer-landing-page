/* BNBBoost /welcome prototype · shared interactions (no dependencies) */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]audit/.test(location.search);
  if (/[?&]audit/.test(location.search)) root.classList.add('audit');
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var CFG = w.SITE || {};
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  function tween(from, to, ms, fn, done) {
    if (RM) { fn(to); done && done(); return; }
    var t0 = performance.now();
    (function f(now) { var t = clamp((now - t0) / ms, 0, 1); fn(from + (to - from) * ease(t)); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0);
  }

  /* ---------- split headlines into masked words ---------- */
  $$('.split').forEach(function (el) {
    var i = 0, base = +(el.getAttribute('data-d') || 0), step = +(el.getAttribute('data-step') || 45);
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(' ')); return; }
            var o = d.createElement('span'); o.className = 'ln';
            var s = d.createElement('span'); s.textContent = p; s.style.setProperty('--d', base + i++ * step);
            o.appendChild(s); frag.appendChild(o);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
  });
  /* word highlight (scroll-linked) */
  $$('.hl-words').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (t) { return '<span class="hw">' + t + '</span>'; }).join(' ');
  });

  /* ---------- reveal on enter ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); e.target.dispatchEvent(new CustomEvent('enter')); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  $$('.rv,.rv-scale,.split,[data-in]').forEach(function (el) { io.observe(el); });
  // above-the-fold: reveal immediately after fonts settle
  function kick() { $$('[data-hero] .rv,[data-hero] .split,[data-hero] .rv-scale').forEach(function (el) { el.classList.add('in'); }); }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { requestAnimationFrame(kick); }); else setTimeout(kick, 100);

  /* ---------- counters ---------- */
  $$('[data-count]').forEach(function (el) {
    var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suf') || '', pre = el.getAttribute('data-pre') || '';
    el.addEventListener('enter', function () { tween(0, to, 1600, function (v) { el.textContent = pre + Math.round(v) + suf; }); });
    io.observe(el);
  });

  /* ---------- compare sliders ---------- */
  function setPos(c, v) {
    c._pos = v; c.style.setProperty('--pos', v + '%');
    var r = $('input[type=range]', c); if (r) { r.value = v; r.setAttribute('aria-valuetext', Math.round(100 - v) + '% BNBBoost'); }
    var t = c._tgl; if (t) syncTgl(t, v > 50 ? 0 : 1);
  }
  function syncTgl(t, idx) {
    var bs = $$('button', t), pill = $('.tgl-pill', t);
    bs.forEach(function (b, i) { b.setAttribute('aria-pressed', i === idx ? 'true' : 'false'); });
    if (pill && bs[idx]) { pill.style.left = bs[idx].offsetLeft + 'px'; pill.style.width = bs[idx].offsetWidth + 'px'; }
  }
  $$('.cmp').forEach(function (c) {
    var r = $('input[type=range]', c);
    c._pos = 50;
    if (r) {
      r.addEventListener('input', function () { setPos(c, +r.value); });
      r.addEventListener('pointerdown', function () { c.classList.add('dragging'); });
      w.addEventListener('pointerup', function () { c.classList.remove('dragging'); });
    }
    setPos(c, +(c.getAttribute('data-start') || 50));
  });
  $$('.tgl').forEach(function (t) {
    var c = d.getElementById(t.getAttribute('data-for'));
    if (!c) return;
    c._tgl = t;
    if (!$('.tgl-pill', t)) { var p = d.createElement('i'); p.className = 'tgl-pill'; t.insertBefore(p, t.firstChild); }
    $$('button', t).forEach(function (b, i) {
      b.addEventListener('click', function () { var from = c._pos; tween(from, i === 0 ? 100 : 0, 700, function (v) { setPos(c, v); }); });
    });
    requestAnimationFrame(function () { syncTgl(t, c._pos > 50 ? 0 : 1); });
    w.addEventListener('resize', function () { syncTgl(t, c._pos > 50 ? 0 : 1); });
  });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { $$('.tgl').forEach(function (t) { var c = d.getElementById(t.getAttribute('data-for')); c && syncTgl(t, c._pos > 50 ? 0 : 1); }); });
  // teaching sweep: once, when first seen
  $$('.cmp[data-sweep]').forEach(function (c) {
    var done = false;
    var o = new IntersectionObserver(function (es) {
      if (done || !es[0].isIntersecting) return; done = true; o.disconnect();
      setTimeout(function () {
        tween(50, 74, 900, function (v) { setPos(c, v); }, function () {
          tween(74, 28, 1100, function (v) { setPos(c, v); }, function () { tween(28, 50, 800, function (v) { setPos(c, v); }); });
        });
      }, +(c.getAttribute('data-sweep') || 600));
    }, { threshold: .5 });
    o.observe(c);
  });

  /* ---------- contextual cursor ---------- */
  if (FINE && !RM) {
    var cur = d.createElement('div'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true'); d.body.appendChild(cur);
    var cx = -100, cy = -100, tx = -100, ty = -100, active = null;
    var labels = {
      drag: '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>Drag<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
      play: '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M6 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 6 3.5Z"/></svg>Play',
      scroll: '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>Scroll<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>'
    };
    d.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      var t = e.target.closest && e.target.closest('[data-cursor]');
      var over = t && !(e.target.closest('.tgl,.chip-r,button:not(.cmp *),a'));
      if (t && e.target.closest('.cmp') && e.target.closest('.tgl')) over = false;
      var kind = over ? t.getAttribute('data-cursor') : null;
      if (kind !== active) {
        active = kind;
        if (kind) { cur.innerHTML = labels[kind] || kind; cur.classList.add('on'); if (cx < 0) { cx = tx; cy = ty; } }
        else cur.classList.remove('on');
      }
    }, { passive: true });
    d.addEventListener('pointerdown', function () { cur.classList.add('press'); });
    d.addEventListener('pointerup', function () { cur.classList.remove('press'); });
    d.addEventListener('pointerleave', function () { active = null; cur.classList.remove('on'); });
    (function loop() { cx += (tx - cx) * .22; cy += (ty - cy) * .22; cur.style.left = cx + 'px'; cur.style.top = cy + 'px'; requestAnimationFrame(loop); })();
    $$('[data-cursor]').forEach(function (el) { el.classList.add('has-cursor'); });
    // static design-time drag pills are replaced by the live cursor on desktop
    $$('.drag-pill').forEach(function (el) { el.style.display = 'none'; });

    /* gentle 3D tilt */
    $$('[data-tilt]').forEach(function (el) {
      var inner = $('[data-tilt-inner]', el) || el, m = +(el.getAttribute('data-tilt') || 6);
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        inner.style.transform = 'perspective(1200px) rotateY(' + x * m + 'deg) rotateX(' + -y * m + 'deg)';
      });
      el.addEventListener('pointerleave', function () { inner.style.transform = ''; });
    });
  }

  /* ---------- scroll-driven: progress, parallax, nav, sticky bar ---------- */
  var nav = $('[data-nav]'), bar = $('.sbar'), prog = $('.prog'), heroEl = $('[data-hero]'), closing = $('[data-closing]');
  var pars = $$('[data-par]'), progs = $$('[data-progress]');
  var lastY = w.scrollY, ticking = false, vh = w.innerHeight;
  var heroOut = false, closingIn = false;
  if (heroEl) new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting; upd(); }, { rootMargin: '-35% 0px 0px 0px' }).observe(heroEl);
  if (closing) new IntersectionObserver(function (es) { closingIn = es[0].isIntersecting; upd(); }, { threshold: .1 }).observe(closing);
  function upd() { if (!bar) return; var on = heroOut && !closingIn && !root.classList.contains('lock'); bar.classList.toggle('show', on); root.classList.toggle('bar-on', on); }
  /* back to top */
  var toTop = null;
  if (nav) {
    toTop = d.createElement('button'); toTop.type = 'button'; toTop.className = 'totop'; toTop.setAttribute('aria-label', 'Back to top');
    toTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>';
    toTop.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); var f = $('a,button,input', d.body); if (f) f.focus({ preventScroll: true }); });
    d.body.appendChild(toTop);
  }
  function frame() {
    ticking = false;
    var y = w.scrollY, dy = y - lastY; lastY = y;
    if (toTop) toTop.classList.toggle('show', y > vh * 1.1);
    if (prog) { var max = root.scrollHeight - vh; prog.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')'; }
    if (nav) {
      nav.classList.toggle('scrolled', y > 40);
      if (Math.abs(dy) > 4) nav.classList.toggle('hide', dy > 0 && y > 520 && !nav.contains(d.activeElement));
    }
    if (!RM) {
      pars.forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        var f = +el.getAttribute('data-par'), c = r.top + r.height / 2 - vh / 2;
        el.style.transform = 'translate3d(0,' + (c * f).toFixed(1) + 'px,0)' + (el.hasAttribute('data-par-scale') ? ' scale(' + el.getAttribute('data-par-scale') + ')' : '');
      });
    }
    progs.forEach(function (el) {
      var r = el.getBoundingClientRect(), mode = el.getAttribute('data-progress');
      var p;
      if (mode === 'through') p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      else if (mode === 'center') p = clamp((vh * .85 - r.top) / (vh * .55), 0, 1);
      else p = clamp((vh - r.top) / (vh * .9), 0, 1);
      el.style.setProperty('--p', RM ? 1 : p.toFixed(4));
      if (el.classList.contains('hl-words')) {
        var ws = el._ws || (el._ws = $$('.hw', el)), n = ws.length;
        ws.forEach(function (s, i) { s.classList.toggle('on', RM || p * n * 1.15 > i); });
      }
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', function () { vh = w.innerHeight; onScroll(); });
  frame();

  /* smooth anchor links (offset for fixed nav) */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = d.querySelector(id); if (!t) return; e.preventDefault();
      var y = t.getBoundingClientRect().top + w.scrollY - (CFG.navOffset || 0);
      w.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
    });
  });

  /* ---------- FAQ ---------- */
  $$('.faq-q').forEach(function (q) {
    var btn = $('button', q);
    btn.addEventListener('click', function () {
      var open = q.classList.toggle('open'); btn.setAttribute('aria-expanded', open);
      if (q.parentNode.hasAttribute('data-single')) $$('.faq-q', q.parentNode).forEach(function (o) { if (o !== q && o.classList.contains('open')) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); } });
    });
  });

  /* ---------- billing toggle ---------- */
  $$('[data-billing]').forEach(function (g) {
    var bs = $$('button', g);
    var pill = d.createElement('i'); pill.className = 'bill-pill'; g.insertBefore(pill, g.firstChild);
    function set(i, anim) {
      bs.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      pill.style.left = bs[i].offsetLeft + 'px'; pill.style.width = bs[i].offsetWidth + 'px';
      var yearly = i === 1;
      $$('[data-m]').forEach(function (el) {
        var v = el.getAttribute(yearly ? 'data-y' : 'data-m');
        if (!anim || RM) { el.textContent = v; return; }
        el.classList.add('flip'); setTimeout(function () { el.textContent = v; el.classList.remove('flip'); }, 180);
      });
    }
    bs.forEach(function (b, i) { b.addEventListener('click', function () { set(i, true); }); });
    var init = function () { set(0, false); };
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(init); else init();
    w.addEventListener('resize', function () { var i = bs.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; }); set(i < 0 ? 0 : i, false); });
  });

  /* ---------- rail ---------- */
  $$('[data-rail]').forEach(function (rail) {
    var sc = $('.rail-scroll', rail), items = $$('.rail-item', rail), cnt = $('[data-rail-count]', rail);
    var prev = $('[data-rail-prev]', rail), next = $('[data-rail-next]', rail), dots = $$('[data-rail-dot]', rail);
    function idx() { var x = sc.scrollLeft, best = 0, bd = 1e9; items.forEach(function (it, i) { var dd = Math.abs(it.offsetLeft - items[0].offsetLeft - x); if (dd < bd) { bd = dd; best = i; } }); return best; }
    function go(i) { i = clamp(i, 0, items.length - 1); sc.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: RM ? 'auto' : 'smooth' }); }
    function sync() {
      var i = idx(); if (cnt) cnt.textContent = (i + 1) + ' / ' + items.length;
      var end = sc.scrollLeft >= sc.scrollWidth - sc.clientWidth - 4;
      if (end) { i = items.length - 1; if (cnt) cnt.textContent = items.length + ' / ' + items.length; }
      if (prev) prev.disabled = sc.scrollLeft < 4; if (next) next.disabled = end;
      dots.forEach(function (dt, k) { dt.classList.toggle('on', k === i); });
    }
    prev && prev.addEventListener('click', function () { go(idx() - 1); });
    next && next.addEventListener('click', function () { go(idx() + 1); });
    sc.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
    sync();
    // click-and-drag scrolling on the gaps and captions (sliders keep their own drag)
    var down = false, sx = 0, sl = 0, moved = false;
    sc.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.target.closest('.cmp,button,a')) return; down = true; moved = false; sx = e.clientX; sl = sc.scrollLeft; sc.classList.add('grab'); });
    w.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; sc.scrollLeft = sl - dx; });
    w.addEventListener('pointerup', function () { if (!down) return; down = false; sc.classList.remove('grab'); if (moved) go(idx()); });
  });

  /* ---------- modals ---------- */
  var lastFocus = null;
  function openModal(m) {
    lastFocus = d.activeElement; m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); root.classList.add('lock'); upd();
    setTimeout(function () { var f = $('[autofocus],input,button:not(.modal-x)', m) || $('.modal-x', m); f && f.focus({ preventScroll: true }); }, 60);
  }
  function closeModal(m) {
    m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); root.classList.remove('lock'); upd();
    if (m._onclose) m._onclose();
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  $$('.modal').forEach(function (m) {
    $$('[data-close]', m).forEach(function (b) { b.addEventListener('click', function () { closeModal(m); }); });
    m.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal(m);
      if (e.key === 'Tab') {
        var f = $$('a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])', m).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return; var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
  });

  var menuM = $('#m-menu');
  $$('[data-open-menu]').forEach(function (b) { b.addEventListener('click', function () { menuM && openModal(menuM); }); });

  d.addEventListener('click', function (e) {
    var v = e.target.closest('[data-video]');
    if (v) { e.preventDefault(); openVideo(v); }
  });

  /* ---------- video modal: the clip fills the 9:16 frame ---------- */
  var vm = $('#m-video');
  function openVideo(el) {
    if (!vm) return;
    var stage = $('.vid-stage', vm), img = $('img', stage), vid = $('video', stage), src = el.getAttribute('data-src');
    vm.setAttribute('aria-label', el.getAttribute('data-title') || 'Host story');
    img.src = el.getAttribute('data-img'); img.alt = el.getAttribute('data-title') || '';
    if (src) { vid.poster = el.getAttribute('data-img'); vid.src = src; vid.hidden = false; img.hidden = true; var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); }
    else { vid.hidden = true; vid.removeAttribute('src'); img.hidden = false; }
    vm._onclose = function () { vid.pause(); };
    openModal(vm);
  }

  /* ---------- year stamp & ready ---------- */
  root.classList.add('ready');
})();

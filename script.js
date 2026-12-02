/* Kry Client — script.js (no libraries). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* footer year */
  $('#yr').textContent = new Date().getFullYear();

  /* loader */
  var loader = $('#loader'), started = Date.now();
  function hideLoader() {
    var wait = reduce ? 0 : Math.max(0, 1100 - (Date.now() - started));
    setTimeout(function () {
      loader.classList.add('done');
      setTimeout(function () { loader.style.display = 'none'; }, 1500);
      reveal();
    }, wait);
  }
  if (document.readyState === 'complete') hideLoader(); else window.addEventListener('load', hideLoader);
  setTimeout(function () { if (!loader.classList.contains('done')) hideLoader(); }, 5000);

  /* banner */
  var banner = $('#banner');
  try { if (sessionStorage.getItem('kry-banner') === '1') banner.classList.add('hide'); } catch (e) {}
  $('#bannerX').addEventListener('click', function () {
    banner.classList.add('hide');
    try { sessionStorage.setItem('kry-banner', '1'); } catch (e) {}
    setNavTop();
  });

  /* nav */
  var nav = $('#nav'), links = $('#links'), burger = $('#burger');
  function setNavTop() { root.style.setProperty('--navtop', nav.getBoundingClientRect().bottom + 'px'); }
  burger.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    setNavTop();
  });
  $$('#links a').forEach(function (a) {
    a.addEventListener('click', function () {
      links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu');
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus(); }
  });

  /* scroll: progress, nav style, back to top */
  var prog = $('#progress'), toTop = $('#toTop'), ticking = false;
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight, y = window.scrollY;
    prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    nav.classList.toggle('sc', y > 20);
    toTop.classList.toggle('show', y > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', setNavTop);
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  onScroll(); setNavTop();

  /* active nav link */
  if ('IntersectionObserver' in window) {
    var secs = $$('main section[id]'), map = {};
    $$('#links a[href^="#"]').forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { $$('#links a.act').forEach(function (a) { a.classList.remove('act'); }); if (map[e.target.id]) map[e.target.id].classList.add('act'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { so.observe(s); });
  }

  /* scroll reveal + counters */
  function countUp(el) {
    var end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suf; return; }
    var t0 = performance.now(), dur = 1400;
    (function step(t) {
      var k = Math.min(1, (t - t0) / dur), v = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * v) + (k === 1 ? suf : '');
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  function reveal() {
    var items = $$('.rv');
    if (!('IntersectionObserver' in window)) { items.forEach(function (i) { i.classList.add('in'); }); $$('[data-count]').forEach(countUp); return; }
    var groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement, n = groups.get(p) || 0; groups.set(p, n + 1);
      el.style.setProperty('--d', (Math.min(n, 6) * 0.09) + 's');
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); io.unobserve(e.target);
        var c = $('[data-count]', e.target); if (c) countUp(c);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* typed subtitle */
  var typed = $('#typed'), phrases = ['A black glass client for Minecraft.', 'Free, with 200+ modules.', 'Built for Fabric 1.21.11.', 'Join the community on Discord.'];
  if (reduce) { $('.caret').style.display = 'none'; }
  else {
    var pi = 0, ci = 0, del = false;
    (function tick() {
      var p = phrases[pi]; ci += del ? -1 : 1; typed.textContent = p.slice(0, ci);
      var wait = del ? 28 : 55;
      if (!del && ci === p.length) { wait = 2200; del = true; }
      else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; wait = 400; }
      setTimeout(tick, wait);
    })();
  }

  /* FAQ accordion */
  $$('.qa button').forEach(function (b) {
    b.addEventListener('click', function () {
      var qa = b.closest('.qa'), open = !qa.classList.contains('open');
      $$('.qa.open').forEach(function (o) { if (o !== qa) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); } });
      qa.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    });
  });

  /* button ripple */
  $$('.btn').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) {
      if (reduce) return;
      var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, d = document.createElement('span');
      d.className = 'rip'; d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      b.appendChild(d); setTimeout(function () { d.remove(); }, 650);
    });
  });

  /* desktop-only: magnetic buttons, card tilt, crosshair cursor */
  if (fine && !reduce) {
    $$('.btn.big, .navbtn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--x', ((e.clientX - r.left - r.width / 2) * 0.18) + 'px');
        b.style.setProperty('--y', ((e.clientY - r.top - r.height / 2) * 0.28) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--x', '0px'); b.style.setProperty('--y', '0px'); });
    });
    $$('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
        c.style.setProperty('--ry', (x - 0.5) * 8 + 'deg'); c.style.setProperty('--rx', (0.5 - y) * 8 + 'deg');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }
  if (fine) {
    var cx = $('#cx'), cr = $('#cr'), tx = 0, ty = 0, rx = 0, ry = 0, raf = 0;
    root.classList.add('hascur');
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY; root.classList.add('curon');
      cx.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
      if (!raf) raf = requestAnimationFrame(loop);
      root.classList.toggle('curhov', !!e.target.closest('a,button,.card,.qa,.stat'));
    }, { passive: true });
    function loop() {
      rx += (tx - rx) * (reduce ? 1 : 0.16); ry += (ty - ry) * (reduce ? 1 : 0.16);
      cr.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      raf = (Math.abs(tx - rx) + Math.abs(ty - ry) > 0.1) ? requestAnimationFrame(loop) : 0;
    }
    document.addEventListener('mouseleave', function () { root.classList.remove('curon'); });
    document.addEventListener('mouseenter', function () { root.classList.add('curon'); });
    window.addEventListener('pointerdown', function () { root.classList.add('curdown'); });
    window.addEventListener('pointerup', function () { root.classList.remove('curdown'); });
  }

  /* floating particles (hero only, pauses off-screen) */
  var cv = $('#pc');
  if (cv && !reduce) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dots = [], vis = true, last = 0;
    function size() {
      var r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = r.width * d; H = cv.height = r.height * d;
      var n = Math.round(Math.min(55, r.width / 22)); dots = [];
      for (var i = 0; i < n; i++) dots.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 2.2 + 0.8) * d, s: (Math.random() * 14 + 6) * d, p: Math.random() * 6.28, a: Math.random() * 0.35 + 0.15 });
    }
    function frame(t) {
      requestAnimationFrame(frame);
      if (!vis) return;
      var dt = Math.min(0.05, (t - last) / 1000); last = t; ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < dots.length; i++) {
        var o = dots[i]; o.y -= o.s * dt; o.p += dt * 0.6; if (o.y < -10) { o.y = H + 10; o.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(o.x + Math.sin(o.p) * 12, o.y, o.r, 0, 6.283);
        ctx.fillStyle = 'rgba(170,195,235,' + o.a + ')'; ctx.fill();
      }
    }
    size(); window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(cv);
    requestAnimationFrame(frame);
  }
})();
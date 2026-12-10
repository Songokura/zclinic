(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var REDUCED = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var mqM = w.matchMedia('(max-width: 760px)');
  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  var SELF = d.currentScript;
  var VER = (SELF && SELF.src.split('?v=')[1]) || '1';
  var PHONE = '77083859247';
  var WA_DEFAULT = 'Здравствуйте! Хочу записаться на приём в ZCLINIC.';
  var WA_PROC = 'Здравствуйте! Хочу записаться на процедуру:\n';
  var lenis = null, splits = [];

  /* ---------- язык ---------- */
  var RU = {}, RU_ALT = {};
  $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in RU)) RU[k] = el.innerHTML; });
  $$('[data-i18n-alt]').forEach(function (el) { var k = el.getAttribute('data-i18n-alt'); if (!(k in RU_ALT)) RU_ALT[k] = el.getAttribute('alt'); });

  function loadKK() {
    return new Promise(function (ok, fail) {
      if (w.SITE_KK) return ok();
      var s = d.createElement('script');
      s.src = 'assets/lang/kk.js?v=' + VER;
      s.onload = function () { ok(); };
      s.onerror = fail;
      d.head.appendChild(s);
    });
  }
  function paint(lang) {
    var dict = lang === 'kk' ? (w.SITE_KK || {}) : RU;
    splits.forEach(function (s) { try { s.revert(); } catch (e) {} });
    splits = [];
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      var v = dict[k] != null ? dict[k] : RU[k];
      if (v != null && el.innerHTML !== v) el.innerHTML = v;
    });
    $$('[data-i18n-alt]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-alt');
      var v = lang === 'kk' && dict[k] != null ? dict[k] : RU_ALT[k];
      if (v) el.setAttribute('alt', String(v).replace(/&nbsp;/g, ' '));
    });
    root.lang = lang;
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    if (w.ScrollTrigger) w.ScrollTrigger.refresh();
    measureSteps();
  }
  function setLang(lang, save) {
    if (save) { try { localStorage.setItem('zc-lang', lang); } catch (e) {} }
    if (lang === 'kk') return loadKK().then(function () { paint('kk'); }, function () { paint('ru'); });
    paint('ru');
    return Promise.resolve();
  }
  function initialLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'ru' || q === 'kk') return q;
    try { var s = localStorage.getItem('zc-lang'); if (s === 'kk') return 'kk'; } catch (e) {}
    return 'ru';
  }
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); });
  });

  /* ---------- WhatsApp ---------- */
  function waUrl(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  $$('a[data-wa]').forEach(function (a) {
    var n = a.getAttribute('data-wa');
    a.href = waUrl(n ? WA_PROC + n : WA_DEFAULT);
  });

  /* ---------- шапка и меню ---------- */
  var hdr = $('#hdr'), burger = $('#burger'), dock = $('.dock');
  function onScroll() {
    var y = w.scrollY || 0;
    hdr.classList.toggle('is-solid', y > 40);
    if (dock) dock.classList.toggle('is-on', y > w.innerHeight * 0.5);
  }
  w.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function menu(open) {
    d.body.classList.toggle('menu-open', open);
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  burger.addEventListener('click', function () { menu(!d.body.classList.contains('menu-open')); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* конверсии Google Ads: тег и метки в <head> */
  function fireConv(key) {
    if (typeof w.gtag_report_conversion !== 'function' || !w.AW_CONV) return;
    var to = w.AW_CONV[key];
    if (to) w.gtag_report_conversion(undefined, to);
  }
  w.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"], a[href*="wa.me"]') : null;
    if (!a) return;
    fireConv(a.getAttribute('href').indexOf('tel:') === 0 ? 'phone' : 'contact');
  }, true);

  /* якоря */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var t = $(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    menu(false);
    var off = t.id === 'top' ? 0 : -(hdr.offsetHeight + 8);
    if (lenis) lenis.scrollTo(t, { offset: off, duration: 1.1 });
    else w.scrollTo({ top: t.getBoundingClientRect().top + w.scrollY + off, behavior: REDUCED ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.getAttribute('href'));
  });

  /* ---------- видео ---------- */
  function heroVideo() {
    var v = $('.hero-video');
    if (!v) return;
    if (d.readyState !== 'complete') { w.addEventListener('load', function () { setTimeout(heroVideo, 300); }, { once: true }); return; }
    v.src = mqM.matches ? v.getAttribute('data-src-m') : (w.innerWidth * (w.devicePixelRatio || 1) > 1700 && v.getAttribute('data-src-xl')) || v.getAttribute('data-src');
    v.addEventListener('playing', function () { v.classList.add('is-on'); }, { once: true });
    if (REDUCED) return;
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause();
    }, { threshold: 0.05 }).observe(v);
  }
  function lazyVideos() {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.getAttribute('data-src');
          if (!REDUCED) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else if (v.src) v.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.01 });
    var pio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var v = e.target, p = v.getAttribute('data-poster');
        if (p && !v.poster) v.poster = p;
        pio.unobserve(v);
      });
    }, { rootMargin: '900px 0px' });
    $$('.lazy-video').forEach(function (v) { pio.observe(v); io.observe(v); });
  }

  /* ---------- герой: рамка насадки, прицел и сетка импульсов ---------- */
  function heroAim() {
    var hero = $('.hero'), cv = $('.hero-canvas'), aimer = $('.aimer');
    if (!hero || !cv || !aimer) return;
    var ctx = cv.getContext('2d'), N = 6, W = 0, H = 0, G = 22, dpr = 1;
    var stamps = [], slots = [], si = 0, pos = { x: 0, y: 0 }, tg = { x: 0, y: 0 };
    var mode = 'auto', phase = 'move', pt = 0, lastMove = 0, visible = true, raf = 0, placed = false;
    var order = [];
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) order.push([r % 2 ? N - 1 - c : c, r]);

    function snap(v) { return Math.round(v / G) * G; }
    function size() {
      var b = hero.getBoundingClientRect();
      W = b.width; H = b.height;
      G = parseFloat(getComputedStyle(hero).getPropertyValue('--g')) || 22;
      dpr = Math.min(w.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var rel = mqM.matches
        ? [[0.62, 0.60], [0.08, 0.66], [0.36, 0.72]]
        : [[0.64, 0.13], [0.56, 0.68], [0.76, 0.70], [0.80, 0.15]];
      slots = rel.map(function (p) { return { x: snap(p[0] * W), y: snap(p[1] * H) }; });
      if (mqM.matches) {
        var hi = $('.hero-in'), base = hi.offsetTop + hi.offsetHeight + G * 3;
        slots = [0.58, 0.08, 0.33].map(function (x, i) { return { x: snap(x * W), y: snap(Math.min(base + i * G * 2, H - G * 8)) }; });
      }
      stamps = [];
      if (!placed) { pos.x = slots[0].x; pos.y = slots[0].y + G * 4; placed = true; }
      tg = slots[si % slots.length];
    }
    function fire(now) {
      stamps.push({ x: snap(pos.x), y: snap(pos.y), t: now });
      if (stamps.length > 5) stamps.shift();
      aimer.classList.remove('fire'); void aimer.offsetWidth; aimer.classList.add('fire');
    }
    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      for (var s = stamps.length - 1; s >= 0; s--) {
        var st = stamps[s], alive = false;
        for (var k = 0; k < order.length; k++) {
          var age = now - st.t - k * 13;
          if (age < 0) { alive = true; continue; }
          var flash = Math.exp(-age / 190), base = 0.55 * Math.max(0, 1 - age / 6500), a = Math.min(1, flash + base);
          if (a < 0.01) continue;
          alive = true;
          ctx.beginPath();
          ctx.fillStyle = 'rgba(' + (233 + 22 * flash | 0) + ',' + (205 + 40 * flash | 0) + ',' + (142 + 90 * flash | 0) + ',' + a.toFixed(3) + ')';
          ctx.arc(st.x + order[k][0] * G + G / 2, st.y + order[k][1] * G + G / 2, 1.5 + flash * 1.5, 0, 6.2832);
          ctx.fill();
        }
        if (!alive) stamps.splice(s, 1);
      }
    }
    function tick(now) {
      raf = 0;
      if (!visible) return;
      pos.x += (tg.x - pos.x) * 0.085; pos.y += (tg.y - pos.y) * 0.085;
      aimer.style.transform = 'translate3d(' + pos.x.toFixed(1) + 'px,' + pos.y.toFixed(1) + 'px,0)';
      if (mode === 'ptr' && now - lastMove > 3200) { mode = 'auto'; phase = 'move'; tg = slots[si % slots.length]; }
      if (mode === 'auto') {
        var near = Math.abs(tg.x - pos.x) + Math.abs(tg.y - pos.y) < 0.6;
        if (phase === 'move' && near) { phase = 'aim'; pt = now; }
        else if (phase === 'aim' && now - pt > 520) { pos.x = tg.x; pos.y = tg.y; fire(now); phase = 'hold'; pt = now; }
        else if (phase === 'hold' && now - pt > 2300) { si++; tg = slots[si % slots.length]; phase = 'move'; }
      }
      draw(now);
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && visible) raf = requestAnimationFrame(tick); }

    size();
    aimer.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)';
    aimer.classList.add('is-on');
    if (REDUCED) {
      pos.x = slots[0].x; pos.y = slots[0].y;
      aimer.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)';
      stamps.push({ x: pos.x, y: pos.y, t: performance.now() - 1500 });
      draw(performance.now());
      return;
    }
    var rw = w.innerWidth;
    w.addEventListener('resize', function () { if (w.innerWidth !== rw) { rw = w.innerWidth; size(); } });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; start(); }, { threshold: 0.02 }).observe(hero);
    if (FINE) {
      hero.addEventListener('pointermove', function (e) {
        var b = hero.getBoundingClientRect();
        mode = 'ptr'; lastMove = performance.now();
        tg = { x: snap(e.clientX - b.left - G * N / 2), y: snap(e.clientY - b.top - G * N / 2) };
      }, { passive: true });
      hero.addEventListener('pointerdown', function (e) {
        if (e.target.closest('a,button')) return;
        pos.x = tg.x; pos.y = tg.y; fire(performance.now());
      });
    }
    start();
  }

  /* ---------- сцена «проход насадки» ---------- */
  function passScene() {
    var box = $('.pass');
    if (!box) return;
    var svgs = $$('.pass-svg', box), orns = $$('.orn', box);
    var done = $('.pass-done', box), ink = $('.pass-ink', box), tool = $('#pass-tool');
    var P = [[330, 196], [470, 118], [650, 256], [884, 168]];
    function bz(t) {
      var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
      return [a * P[0][0] + b * P[1][0] + c * P[2][0] + e * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + e * P[3][1]];
    }
    var f = function (n) { return n.toFixed(1); };
    var html = '<path d="M' + P[0] + ' C' + P[1] + ' ' + P[2] + ' ' + P[3] + '" stroke-width="2.6"/>';
    for (var i = 0; i < 11; i++) {
      var t = 0.05 + i * 0.088, p = bz(t), q = bz(t + 0.01);
      var ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + (i % 2 ? 1 : -1) * 0.95;
      var L = 62 - i * 3.2, tx = p[0] + Math.cos(ang) * L, ty = p[1] + Math.sin(ang) * L;
      var nx = -Math.sin(ang) * L * 0.30, ny = Math.cos(ang) * L * 0.30, mx = (p[0] + tx) / 2, my = (p[1] + ty) / 2;
      html += '<path stroke-width="2" d="M' + f(p[0]) + ' ' + f(p[1]) + ' Q' + f(mx + nx) + ' ' + f(my + ny) + ' ' + f(tx) + ' ' + f(ty) + ' Q' + f(mx - nx) + ' ' + f(my - ny) + ' ' + f(p[0]) + ' ' + f(p[1]) + '"/>';
      html += '<path stroke-width="1.1" d="M' + f(p[0]) + ' ' + f(p[1]) + ' L' + f(p[0] + (tx - p[0]) * 0.8) + ' ' + f(p[1] + (ty - p[1]) * 0.8) + '"/>';
    }
    var e2 = bz(1);
    html += '<circle cx="' + (e2[0] + 12) + '" cy="' + (e2[1] - 6) + '" r="5" stroke-width="2"/><circle cx="' + (e2[0] + 26) + '" cy="' + (e2[1] + 6) + '" r="3.5" stroke-width="2"/>';
    /* рисунок вставлен в каждый слой напрямую, без <use>: в Safari <use> не всегда перерисовывается */
    orns.forEach(function (g) { g.innerHTML = html; });

    /* граница «стёрто / ещё нет» - CSS clip-path по слоям в пикселях: его перерисовывают все браузеры,
       в отличие от атрибутов <clipPath>, которые Safari и Firefox после простоя иногда не обновляют */
    var VB = [0, 0, 1200, 340], W = 0, H = 0, cur = 268;
    function fit() {
      VB = mqM.matches ? [300, 20, 600, 320] : [0, 0, 1200, 340];
      svgs.forEach(function (s) { s.setAttribute('viewBox', VB.join(' ')); });
      W = box.clientWidth; H = box.clientHeight; set(cur);
    }
    function set(x) {
      cur = x;
      var k = Math.max(W / VB[2], H / VB[3]), px = (x - VB[0]) * k + (W - VB[2] * k) / 2;
      px = Math.max(0, Math.min(W, px));
      done.style.clipPath = 'inset(0 ' + (W - px).toFixed(1) + 'px 0 0)';
      ink.style.clipPath = 'inset(0 0 0 ' + px.toFixed(1) + 'px)';
      tool.setAttribute('transform', 'translate(' + x.toFixed(1) + ' 180)');
    }
    fit();
    mqM.addEventListener('change', fit);
    if (w.ResizeObserver) new ResizeObserver(fit).observe(box); else w.addEventListener('resize', fit);
    if (!w.gsap || REDUCED) { set(640); return; }
    var st = { x: 268 };
    set(st.x);
    w.gsap.to(st, {
      x: 940, ease: 'none', onUpdate: function () { set(st.x); },
      scrollTrigger: { trigger: '.pass', start: 'top 80%', end: 'bottom 45%', scrub: 0.35 }
    });
  }

  /* ---------- сцена «рельеф и точки» ---------- */
  function reliefScene() {
    var box = $('[data-scene="relief"]');
    if (!box || !w.gsap) return;
    var g = w.gsap;
    var flat = 'M0 236 C60 236 96 236 130 236 C150 236 158 236 176 236 C194 236 198 236 218 236 C238 236 244 236 262 236 C278 236 284 236 304 236 C380 236 480 236 560 236';
    var paps = $$('#relief-paps circle'), aim = $('#relief-aim'), ring = $('.aim-ring', aim);
    var xs = [372, 436, 498];
    if (REDUCED) { g.set('#relief-aim', { opacity: 0 }); return; }
    var tl = g.timeline({ repeat: -1, repeatDelay: 0.5, paused: true, defaults: { ease: 'power3.out' } });
    tl.set('#relief-tool', { y: -90, opacity: 0 })
      .set('#relief-cols path', { opacity: 0 })
      .set(aim, { opacity: 0, x: xs[0], y: 200 })
      .set(paps, { scale: 1, opacity: 1 })
      .to('#relief-tool', { y: 0, opacity: 1, duration: 1 })
      .to('#relief-cols path', { opacity: 1, duration: 0.2, stagger: 0.07 })
      .to('#relief-line', { attr: { d: flat }, duration: 1.2, ease: 'power2.inOut' }, '+=0.15')
      .to('#derm-clip', { attr: { d: flat + ' V420 H0 Z' }, duration: 1.2, ease: 'power2.inOut' }, '<')
      .to('#relief-tool', { y: -52, duration: 0.8, ease: 'power2.inOut' }, '+=0.2')
      .to('#relief-cols path', { opacity: 0.3, duration: 0.6 }, '<')
      .to(aim, { opacity: 1, duration: 0.3 });
    xs.forEach(function (x, i) {
      tl.to(aim, { x: x, duration: i ? 0.55 : 0.01 })
        .fromTo(ring, { scale: 1, opacity: 1 }, { scale: 2.6, opacity: 0, duration: 0.45 })
        .to(paps[i], { scale: 0, opacity: 0, duration: 0.4 }, '<0.05');
    });
    tl.to(aim, { opacity: 0, duration: 0.4 }, '+=0.3')
      .to('#relief-tool, #relief-cols path', { opacity: 0, duration: 0.5 }, '+=1.6');
    new IntersectionObserver(function (en) { en[0].isIntersecting ? tl.play() : tl.pause(); }, { threshold: 0.35 }).observe(box);
  }

  /* ---------- результаты ---------- */
  function results() {
    var tabs = $$('.res-tab'), panels = $$('.res-panel');
    if (!tabs.length) return;
    var timers = [];
    panels.forEach(function (p) {
      var n = +p.getAttribute('data-parts'), dir = p.getAttribute('data-dir');
      var shot = $('.res-shot:not([data-nopart])', p), btns = $$('.scale button', p), shades = [];
      if (shot) for (var i = 0; i < n; i++) {
        var s = d.createElement('i'); s.className = 'shade';
        if (dir === 'x') { s.style.cssText = 'top:0;bottom:0;left:' + (100 / n * i) + '%;width:' + (100 / n) + '%'; }
        else { s.style.cssText = 'left:0;right:0;top:' + (100 / n * i) + '%;height:' + (100 / n) + '%'; }
        shot.appendChild(s); shades.push(s);
      }
      var sticky = -1;
      p._set = function (k) {
        btns.forEach(function (b, j) { b.classList.toggle('is-on', j === k); });
        shades.forEach(function (s, j) { s.classList.toggle('is-dim', k >= 0 && j !== k); });
      };
      p._n = n;
      btns.forEach(function (b, j) {
        b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { stopSeq(); p._set(j); } });
        b.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') p._set(sticky); });
        b.addEventListener('click', function () { stopSeq(); sticky = sticky === j ? -1 : j; p._set(sticky); });
      });
    });
    function stopSeq() { timers.forEach(clearTimeout); timers = []; }
    function seq(p) {
      stopSeq();
      if (REDUCED) return;
      for (var i = 0; i <= p._n; i++) (function (k) {
        timers.push(setTimeout(function () { p._set(k < p._n ? k : -1); }, 500 + k * 950));
      })(i);
    }
    function show(name) {
      tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === name; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', String(on)); });
      panels.forEach(function (p) {
        var on = p.getAttribute('data-panel') === name;
        p.hidden = !on; p.classList.toggle('is-on', on);
        if (on) {
          $$('video', p).forEach(function (v) { if (!v.src) v.src = v.getAttribute('data-src'); if (!REDUCED) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } });
          if (w.gsap && !REDUCED) w.gsap.fromTo(p, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
          seq(p);
        }
      });
      if (w.ScrollTrigger) w.ScrollTrigger.refresh();
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-tab')); }); });
    var first = true;
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting && first) { first = false; seq(panels[0]); }
    }, { threshold: 0.4 }).observe($('.res-box'));
  }

  /* ---------- шаги ---------- */
  function measureSteps() {
    var box = $('.steps'); if (!box) return;
    var nodes = $$('.step-node', box); if (nodes.length < 2) return;
    function pt(n) {
      var r = n.getBoundingClientRect(), tr = getComputedStyle(n.parentNode).transform, dy = 0;
      if (tr && tr !== 'none') { try { dy = new DOMMatrix(tr).m42; } catch (e) {} }
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 - dy };
    }
    var b = box.getBoundingClientRect(), a = pt(nodes[0]), z = pt(nodes[nodes.length - 1]);
    var vert = Math.abs(z.x - a.x) < 4;
    box.style.setProperty('--ls', (a.x - b.left) + 'px');
    box.style.setProperty('--lt', (a.y - b.top) + 'px');
    box.style.setProperty('--lw', (vert ? z.y - a.y : z.x - a.x) + 'px');
  }
  function steps() {
    var box = $('.steps'); if (!box) return;
    var items = $$('.step', box);
    measureSteps();
    w.addEventListener('resize', measureSteps);
    function set(p) {
      box.style.setProperty('--p', p.toFixed(3));
      items.forEach(function (it, i) { it.classList.toggle('is-on', p >= i / (items.length - 1) - 0.015); });
    }
    if (!w.ScrollTrigger || REDUCED) { set(1); return; }
    set(0);
    w.ScrollTrigger.create({ trigger: box, start: 'top 78%', end: 'bottom 62%', scrub: 0.5, onUpdate: function (s) { set(s.progress); }, onRefresh: measureSteps });
  }

  /* ---------- форма ---------- */
  function form() {
    var f = $('#lead-form'); if (!f) return;
    var ph = f.elements.phone, ok = $('.form-ok', f);
    ph.addEventListener('input', function () {
      var v = ph.value.replace(/\D/g, '');
      if (v[0] === '8') v = '7' + v.slice(1);
      if (v && v[0] !== '7') v = '7' + v;
      v = v.slice(0, 11);
      var o = v ? '+7' : '';
      if (v.length > 1) o += ' (' + v.slice(1, 4);
      if (v.length >= 4) o += ') ' + v.slice(4, 7);
      if (v.length >= 7) o += '-' + v.slice(7, 9);
      if (v.length >= 9) o += '-' + v.slice(9, 11);
      ph.value = o; ph.classList.remove('is-err');
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = f.elements.name.value.trim(), tel = ph.value.trim();
      if (tel.replace(/\D/g, '').length < 11) { ph.classList.add('is-err'); ph.focus(); return; }
      var sel = f.elements.proc, proc = RU[sel.options[sel.selectedIndex].getAttribute('data-i18n')] || sel.value;
      var text = 'Здравствуйте! Заявка с сайта ZCLINIC. Имя: ' + (name || '-') + '. Телефон: ' + tel + '. Процедура: ' + proc + '.';
      fireConv('form');
      w.open(waUrl(text), '_blank', 'noopener');
      ok.hidden = false;
      var a = $('.aim', ok); if (a) { a.classList.remove('in'); void a.offsetWidth; a.classList.add('in'); }
    });
  }


  /* ---------- лента команды: стрелки ---------- */
  (function () {
    var row = $('.team-row'), prev = $('.team-prev'), next = $('.team-next');
    if (!row || !prev || !next) return;
    function step() {
      var c = row.children[0]; if (!c) return 0;
      return c.getBoundingClientRect().width + (parseFloat(getComputedStyle(row).columnGap) || 0);
    }
    function upd() {
      var max = row.scrollWidth - row.clientWidth;
      prev.disabled = row.scrollLeft <= 2;
      next.disabled = row.scrollLeft >= max - 2;
    }
    prev.addEventListener('click', function () { row.scrollBy({ left: -step(), behavior: REDUCED ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { row.scrollBy({ left: step(), behavior: REDUCED ? 'auto' : 'smooth' }); });
    row.addEventListener('scroll', upd, { passive: true });
    w.addEventListener('resize', upd);
    upd();
  })();

  /* ---------- движение ---------- */
  function motion() {
    var g = w.gsap, ST = w.ScrollTrigger;
    var kio = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); kio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('.kicker, .scar-price').forEach(function (k) { kio.observe(k); });

    if (!g || !ST || REDUCED) return;
    g.registerPlugin(ST);
    if (w.SplitText) g.registerPlugin(w.SplitText);
    g.defaults({ ease: 'power3.out', duration: 1 });

    if (w.Lenis && FINE) {
      lenis = new w.Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ST.update);
      g.ticker.add(function (t) { lenis.raf(t * 1000); });
      g.ticker.lagSmoothing(0);
    }

    /* заголовки по строкам */
    function splitUp(el, opts) {
      if (!w.SplitText) return g.from(el, Object.assign({ y: 30, opacity: 0 }, opts));
      var s = w.SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
      splits.push(s);
      return g.from(s.lines, Object.assign({ yPercent: 105, duration: 1.1, stagger: 0.09, onComplete: function () { try { s.revert(); } catch (e) {} var k = splits.indexOf(s); if (k > -1) splits.splice(k, 1); } }, opts));
    }
    var doFonts = (d.fonts && d.fonts.ready) || Promise.resolve();
    doFonts.then(function () {
      var h1 = $('.hero-h1');
      if (FINE && !mqM.matches) splitUp(h1, { delay: 0.15 });
      g.from('.hero .kicker, .hero-lead, .hero-cta, .hero-ig, .hero-note', { y: 22, opacity: 0, duration: 0.9, stagger: 0.09, delay: 0.35 });
      $$('[data-split]').forEach(function (el) {
        if (el === h1) return;
        splitUp(el, { scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
      measureSteps();
      ST.refresh();
    });

    /* проявление блоков */
    var sets = ['.head .lead', '.price', '.price-list .fine', '.plate-price', '.plate-list li', '.plate-rev',
      '.scar-txt .lead', '.scar-price', '.scar-scene', '.res-box', '.res-foot', '.row', '.fact', '.link-arr',
      '.step', '.qa', '.form', '.cont-list>div', '.locator'];
    g.set(sets.join(','), { opacity: 0, y: 26 });
    g.set('.pass', { opacity: 0 });
    ST.create({ trigger: '.pass', start: 'top 90%', once: true, onEnter: function () { g.to('.pass', { opacity: 1, duration: 0.9 }); } });
    ST.batch(sets.join(','), {
      start: 'top 90%', once: true,
      onEnter: function (els) { g.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, overwrite: true, clearProps: 'transform' }); }
    });

    /* рамка насадки наводится на кадр */
    $$('[data-reveal="frame"]').forEach(function (f, i) {
      var m = f.querySelector('img,video');
      f.classList.add('pre');
      g.set(m, { clipPath: 'inset(14% 14% 14% 14% round 22px)', opacity: 0 });
      ST.create({
        trigger: f, start: 'top 84%', once: true,
        onEnter: function () {
          var dl = f.closest('.team-row') ? (i % 3) * 0.12 : 0;
          g.delayedCall(dl, function () { f.classList.remove('pre'); });
          g.to(m, { clipPath: 'inset(0% 0% 0% 0% round 22px)', opacity: 1, duration: 1.2, delay: dl + 0.15, ease: 'power3.out' });
        }
      });
    });

    /* счётчики */
    $$('[data-count]').forEach(function (el) {
      var end = +el.getAttribute('data-count'), grp = /\s| /.test(el.textContent), o = { v: 0 };
      function fmt(n) { n = Math.round(n); return grp ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n); }
      ST.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: function () { g.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: function () { el.textContent = fmt(o.v); } }); }
      });
    });
    g.from('.fact-stars i', { scale: 0, duration: 0.4, stagger: 0.1, scrollTrigger: { trigger: '.fact-stars', start: 'top 90%', once: true } });

    /* герой уходит */
    g.fromTo('.hero-media', { yPercent: 0 }, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    g.fromTo('.hero-in', { y: 0 }, { y: -40, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: '35% top', end: 'bottom top', scrub: true } });

    /* плита раскрывается из рамки */
    g.fromTo('.plate', { scale: 0.93, y: 50 }, { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.plate', start: 'top 98%', end: 'top 45%', scrub: 0.4 } });

    /* фоновые насадки и кольца */
    $$('.deco-nozzle').forEach(function (n, i) {
      g.fromTo(n, { y: 90, rotation: i % 2 ? 7 : -7 }, { y: -90, rotation: i % 2 ? -5 : 5, ease: 'none', scrollTrigger: { trigger: n.parentNode, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
    g.fromTo('.about-rings i', { scale: 0.72 }, { scale: 1.08, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    if (!mqM.matches) {
      $$('.member').forEach(function (p, i) {
        g.fromTo(p, { y: i === 1 ? 46 : 0 }, { y: i === 1 ? -46 : 0, ease: 'none', scrollTrigger: { trigger: '.team-row', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      });
    }
  }

  w.addEventListener('load', function () { if (w.ScrollTrigger) w.ScrollTrigger.refresh(); });

  /* ---------- запуск ---------- */
  function boot() {
    if (w.gsap && w.ScrollTrigger) w.gsap.registerPlugin(w.ScrollTrigger);
    heroVideo(); lazyVideos();
    passScene(); reliefScene(); results(); steps(); form();
    motion();
    heroAim();
  }
  var L = initialLang();
  var ready = L === 'kk' ? setLang('kk', false) : Promise.resolve();
  ready.then(boot, boot);
})();

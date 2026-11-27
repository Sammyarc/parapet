/* Parapet page script: the parts site-core.js does not cover.
   - perimeter rings: one generator draws the hero, coverage, check and service-card rings
   - nav pill + scroll spy
   - console tabs keep the sidebar in step; coverage legend lights a ring; blocked events cycle
   - count-ups, in-view fills for tracks and bars
   - pricing: devices slider and monthly/yearly switch; enterprise hint at 1,000+ devices
   - free exposure check (front end only: the result is derived from the domain name)
   - footer wordmark rise, current year
   Everything animated checks prefers-reduced-motion; the page is complete without it. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var NS = 'http://www.w3.org/2000/svg';
  var fmt = function (n) { return Math.round(n).toLocaleString('en-GB'); };

  /* ---------- Footer year stays current ---------- */
  $$('[data-current-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Perimeter rings ----------
     Concentric rings with evenly spaced nodes, the inner ring at 6, then 10, then 14.
     Each ring is its own group so it can spin or light up on its own. */
  var RINGS = {
    hero: { size: 860, radii: [150, 270, 390], spin: true, lit: true },
    net: { size: 700, radii: [118, 204, 290], hub: true, threat: true },
    cta: { size: 820, radii: [130, 250, 370], hub: true, spin: true, lit: true },
    mini: { size: 520, radii: [90, 160, 230] }
  };
  var COUNTS = [6, 10, 14];
  var el = function (tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  var nodeAt = function (cfg, ring, k) {
    var m = cfg.size / 2, r = cfg.radii[ring];
    var a = (k / COUNTS[ring]) * Math.PI * 2 + ring * 0.35 - Math.PI / 2;
    return { x: m + r * Math.cos(a), y: m + r * Math.sin(a), a: a };
  };
  $$('[data-rings]').forEach(function (svg) {
    var cfg = RINGS[svg.dataset.rings];
    if (!cfg) return;
    var m = cfg.size / 2;
    cfg.radii.forEach(function (r, i) {
      var g = el('g', { class: 'rg-group', 'data-ring': i, style: '--dur:' + (150 + i * 70) + 's' }, svg);
      el('circle', { class: 'rg-ring', cx: m, cy: m, r: r }, g);
      for (var k = 0; k < COUNTS[i]; k++) {
        var p = nodeAt(cfg, i, k);
        el('circle', { class: 'rg-node' + (cfg.lit && (k + i) % 3 === 0 ? ' is-lit' : ''), cx: p.x.toFixed(2), cy: p.y.toFixed(2), r: i === 0 ? 9 : 7 }, g);
      }
    });
    if (cfg.hub) {
      el('circle', { class: 'rg-hub-ring', cx: m, cy: m, r: 64 }, svg);
      el('circle', { class: 'rg-hub', cx: m, cy: m, r: 44 }, svg);
      var use = el('use', { href: '#logo-mark', x: m - 24, y: m - 24, width: 48, height: 48, style: 'color:#fff' }, svg);
      use.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#logo-mark');
    }
    if (cfg.threat) {
      var t = el('g', { class: 'rg-threat' }, svg);
      el('path', { class: 'rg-threat-line' }, t);
      el('circle', { class: 'rg-threat-src', r: 7 }, t);
      el('circle', { class: 'rg-threat-node', r: 16 }, t);
      el('path', { class: 'rg-threat-x' }, t);
      svg._threat = t; svg._cfg = cfg;
    }
    if (cfg.spin && !reduced) svg.setAttribute('data-spin', '');
  });
  function placeThreat(svg, ring, k) {
    var t = svg._threat, cfg = svg._cfg, m = cfg.size / 2;
    var p = nodeAt(cfg, ring, k), out = cfg.radii[ring] + 72;
    var ox = m + out * Math.cos(p.a), oy = m + out * Math.sin(p.a);
    $('.rg-threat-line', t).setAttribute('d', 'M' + ox.toFixed(1) + ' ' + oy.toFixed(1) + 'L' + p.x.toFixed(1) + ' ' + p.y.toFixed(1));
    var src = $('.rg-threat-src', t); src.setAttribute('cx', ox.toFixed(1)); src.setAttribute('cy', oy.toFixed(1));
    var node = $('.rg-threat-node', t); node.setAttribute('cx', p.x.toFixed(1)); node.setAttribute('cy', p.y.toFixed(1));
    $('.rg-threat-x', t).setAttribute('d', 'M' + (p.x - 5) + ' ' + (p.y - 5) + 'l10 10M' + (p.x + 5) + ' ' + (p.y - 5) + 'l-10 10');
  }

  /* ---------- Nav pill + scroll spy ---------- */
  var nav = $('[data-nav]');
  if (nav) {
    var pill = $('.nav__pill', nav);
    var links = $$('a', nav);
    var active = null, hovered = null;
    var place = function () {
      var target = hovered || active;
      nav.classList.toggle('has-pill', !!target);
      links.forEach(function (a) { a.classList.toggle('is-on', a === target); });
      if (!target) return;
      pill.style.setProperty('--px', target.offsetLeft + 'px');
      pill.style.setProperty('--pw', target.offsetWidth + 'px');
    };
    links.forEach(function (a) {
      a.addEventListener('mouseenter', function () { hovered = a; place(); });
      a.addEventListener('focus', function () { hovered = a; place(); });
      a.addEventListener('blur', function () { hovered = null; place(); });
    });
    nav.addEventListener('mouseleave', function () { hovered = null; place(); });
    var sections = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    if ('IntersectionObserver' in window) {
      var seen = {};
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
        var id = sections.map(function (s) { return s.id; }).filter(function (i) { return seen[i]; }).pop();
        active = id ? links.filter(function (a) { return a.getAttribute('href') === '#' + id; })[0] : null;
        place();
      }, { rootMargin: '-40% 0px -55% 0px' });
      sections.forEach(function (s) { spy.observe(s); });
    }
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    requestAnimationFrame(function () { place(); requestAnimationFrame(function () { nav.classList.add('is-ready'); }); });
  }

  /* ---------- Console tabs: keep the sidebar in step with the selected step ---------- */
  var cons = $('.cons[data-tabs]');
  if (cons) {
    var keys = ['spot', 'stop', 'tell'];
    cons.addEventListener('tabchange', function (e) {
      $$('[data-side]', cons).forEach(function (li) { li.classList.toggle('is-on', li.dataset.side === keys[e.detail.index]); });
    });
  }

  /* ---------- In-view: tracks and bars fill, numbers count up ---------- */
  var fills = $$('.track:not(.track--steps), .bars');
  fills.forEach(function (f) {
    f.setAttribute('data-watch', '');
    [].slice.call(f.children).forEach(function (c, i) { c.style.setProperty('--i', i); });
  });
  var counters = $$('[data-count]');
  var countUp = function (c) {
    var to = Number(c.dataset.count), comma = c.hasAttribute('data-count-fmt');
    if (reduced || !to) return;
    var t0 = 0, dur = 1400;
    var paint = function (v) { c.textContent = comma ? fmt(v) : String(Math.round(v)); };
    var tick = function (now) {
      if (!t0) t0 = now;
      var p = Math.min(1, (now - t0) / dur);
      paint(to * (1 - Math.pow(2, -10 * p)));
      if (p < 1) requestAnimationFrame(tick); else paint(to);
    };
    paint(0);
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target.hasAttribute('data-count')) {
          var delay = e.target.closest('.hero') ? 900 : 0;
          setTimeout(function () { countUp(e.target); }, delay);
        } else {
          e.target.classList.add('is-in');
        }
      });
    }, { threshold: 0.4 });
    fills.concat(counters).forEach(function (x) { io.observe(x); });
  } else {
    fills.forEach(function (f) { f.classList.add('is-in'); });
  }

  /* ---------- Coverage: the legend lights one ring; blocked events cycle on the map ---------- */
  var netSvg = $('.rings--net');
  var legend = $$('.legend [data-ring]');
  var setRing = function (i) {
    legend.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.ring) === i)); });
    if (netSvg) $$('.rg-group', netSvg).forEach(function (g) { g.classList.toggle('is-on', Number(g.dataset.ring) === i); });
  };
  legend.forEach(function (b) { b.addEventListener('click', function () { setRing(Number(b.dataset.ring)); }); });
  setRing(0);

  var EVENTS = [
    { ring: 2, node: 3, top: 'Sign-in · 02:47', title: 'Sign-in from a new country for j.ortiz', sub: 'Account locked, Dan notified' },
    { ring: 0, node: 1, top: 'Laptop · 03:12', title: 'Ransomware on a finance laptop', sub: 'Device isolated in 5 minutes' },
    { ring: 1, node: 7, top: 'Cloud · 04:05', title: 'Public link on the invoices folder', sub: 'Link removed, owner told' },
    { ring: 2, node: 10, top: 'Email · 06:31', title: 'Fake invoice sent to accounts', sub: 'Pulled from 14 inboxes' }
  ];
  var card = $('.n-block');
  if (netSvg && netSvg._threat && card) {
    var ev = 0;
    var show = function (i) {
      var e = EVENTS[i];
      placeThreat(netSvg, e.ring, e.node);
      $('[data-ev-top]', card).textContent = e.top;
      $('[data-ev-title]', card).textContent = e.title;
      $('[data-ev-sub]', card).textContent = e.sub;
    };
    show(0);
    if (!reduced && 'IntersectionObserver' in window) {
      var visible = false, hovering = false;
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.3 }).observe(netSvg);
      var map = $('.net__map');
      map.addEventListener('pointerenter', function () { hovering = true; });
      map.addEventListener('pointerleave', function () { hovering = false; });
      setInterval(function () {
        if (!visible || hovering || document.hidden) return;
        ev = (ev + 1) % EVENTS.length;
        netSvg._threat.classList.add('is-swapping'); card.classList.add('is-swapping');
        setTimeout(function () {
          show(ev);
          netSvg._threat.classList.remove('is-swapping'); card.classList.remove('is-swapping');
        }, 400);
      }, 4800);
    }
  }

  /* ---------- Pricing: devices slider and billing switch ---------- */
  var devices = $('[data-devices]'), devOut = $('[data-devices-out]'), billing = $('[data-billing]');
  var hint = $('[data-hint]'), ent = $('[data-enterprise]');
  var price = function (animate) {
    if (!devices) return;
    var n = Number(devices.value), yearly = !billing || billing.getAttribute('aria-checked') === 'true';
    devOut.textContent = fmt(n);
    devices.setAttribute('aria-valuetext', fmt(n) + ' devices');
    devices.parentNode.style.setProperty('--f', ((n - devices.min) / (devices.max - devices.min)).toFixed(4));
    $$('.plan').forEach(function (plan) {
      var strong = $('[data-price]', plan), total = $('[data-total]', plan);
      if (!strong) return;
      var per = Number(yearly ? strong.dataset.year : strong.dataset.month);
      strong.textContent = '£' + per;
      total.textContent = '£' + fmt(per * n) + ' a month for ' + fmt(n) + ' devices' + (yearly ? ', billed yearly' : '');
      if (animate) { var p = strong.parentNode; p.classList.remove('is-swap'); void p.offsetWidth; p.classList.add('is-swap'); }
    });
    var big = n >= 1000;
    if (hint) hint.hidden = !big;
    if (ent) ent.classList.toggle('is-hinted', big);
  };
  if (devices) devices.addEventListener('input', function () { price(false); });
  if (billing) billing.addEventListener('click', function () {
    billing.setAttribute('aria-checked', String(billing.getAttribute('aria-checked') !== 'true'));
    price(true);
  });
  price(false);

  /* ---------- Free exposure check (nothing leaves the page) ---------- */
  var scan = $('[data-scan]'), scard = $('[data-scan-card]');
  if (scan && scard) {
    var email = scan.elements.email, domain = scan.elements.domain, msg = $('[data-scan-msg]', scan);
    var POOL = [
      ['bad', 'High', function (h) { return (6 + h % 23) + ' staff passwords in old breaches'; }],
      ['bad', 'Medium', function () { return 'Email can be spoofed (no DMARC)'; }],
      ['neutral', 'Low', function () { return 'Remote desktop port open'; }],
      ['bad', 'Medium', function () { return 'Login page without two-step sign-in'; }],
      ['neutral', 'Low', function () { return 'Old web server version showing'; }],
      ['neutral', 'Low', function (h) { return (2 + h % 5) + ' forgotten subdomains still live'; }]
    ];
    var clean = function (v) { return v.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, ''); };
    var hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    var say = function (t, bad) { msg.textContent = t; msg.classList.toggle('is-error', !!bad); };
    [email, domain].forEach(function (i) { i.addEventListener('input', function () { i.removeAttribute('aria-invalid'); }); });
    scan.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = clean(domain.value);
      var okEmail = email.value.trim() && email.checkValidity();
      var okDomain = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d);
      email.setAttribute('aria-invalid', String(!okEmail));
      domain.setAttribute('aria-invalid', String(!okDomain));
      if (!okEmail) { say('Please enter a valid work email.', true); email.focus(); return; }
      if (!okDomain) { say('Please enter your company website, like fenwick.co.uk.', true); domain.focus(); return; }
      email.removeAttribute('aria-invalid'); domain.removeAttribute('aria-invalid');
      say('Checking ' + d + ' ...');
      scard.classList.add('is-running');
      setTimeout(function () {
        var h = hash(d), score = 48 + h % 47, count = score > 86 ? 1 : score > 70 ? 2 : 3;
        $('[data-scan-domain]', scard).textContent = d;
        $('[data-scan-score]', scard).textContent = score;
        var risks = $('[data-scan-risks]', scard);
        risks.textContent = count + (count === 1 ? ' risk' : ' risks');
        risks.className = 'pill ' + (count === 1 ? 'neutral' : 'bad');
        $$('i', $('[data-scan-track]', scard)).forEach(function (seg, i) { seg.classList.toggle('off', i >= Math.round(score / 10)); });
        var list = $('[data-scan-list]', scard), start = h % POOL.length;
        list.textContent = '';
        for (var k = 0; k < count; k++) {
          var item = POOL[(start + k * 2) % POOL.length];
          var li = document.createElement('li'), p = document.createElement('span');
          p.className = 'pill ' + item[0]; p.textContent = item[1];
          li.appendChild(p); li.appendChild(document.createTextNode(item[2](h)));
          list.appendChild(li);
        }
        scard.classList.remove('is-running');
        say('Done: ' + d + ' scored ' + score + ' out of 100. This is a demo, so the result is made up and nothing was sent.');
      }, reduced ? 0 : 1100);
    });
  }

  /* ---------- Footer wordmark rises as the footer arrives ---------- */
  var word = $('[data-word]');
  if (word && !reduced && gsap && ST) {
    gsap.fromTo(word, { yPercent: 38 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }
})();

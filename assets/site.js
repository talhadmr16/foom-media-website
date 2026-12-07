/* FOOM MEDIA — shared interactions */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header: shrink on scroll + mobile menu */
  var hdr = document.querySelector('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var mb = document.querySelector('.menu-btn');
  if (mb) {
    mb.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); mb.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* reveal on scroll */
  var els = document.querySelectorAll('.rv, .split, .loop, [data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.hasAttribute('data-count')) countUp(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')), pre = el.getAttribute('data-pre') || '', t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
      el.textContent = pre + (end < 10 && el.hasAttribute('data-pad') ? '0' : '') + v;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* hero player: 10-slot loop, 7 own content / 3 partner ads */
  var player = document.querySelector('.player');
  if (player) {
    var imgs = player.querySelectorAll('.player__screen img');
    var segs = player.querySelectorAll('.seg');
    var tag = player.querySelector('.player__tag');
    var plan = [0, 1, 2, 'ad', 0, 1, 'ad', 2, 0, 'ad'];
    var adImg = imgs.length - 1, i = 0, slot = 2600;
    function show(k) {
      var item = plan[k], idx = item === 'ad' ? adImg : item;
      imgs.forEach(function (im, j) { im.classList.toggle('on', j === idx); });
      if (tag) { tag.textContent = item === 'ad' ? 'Partner ad · 30%' : 'Your content · 70%'; tag.classList.toggle('ad', item === 'ad'); }
      segs.forEach(function (s, j) {
        s.classList.toggle('done', j < k);
        var bar = s.querySelector('i');
        bar.style.transition = 'none'; bar.style.width = j < k ? '100%' : '0';
        if (j === k && !reduce) { void bar.offsetWidth; bar.style.transition = 'width ' + slot + 'ms linear'; bar.style.width = '100%'; }
      });
    }
    show(0);
    if (!reduce) setInterval(function () { i = (i + 1) % plan.length; show(i); }, slot);
  }

  /* portfolio carousel + lightbox */
  document.querySelectorAll('[data-carousel]').forEach(function (root) {
    var track = root.querySelector('.pf__track'), items = track.querySelectorAll('.pf__item');
    var count = root.querySelector('.pf__count'), bar = root.querySelector('.pf__progress i');
    var prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
    function step() { return items[0] ? items[0].getBoundingClientRect().width + 22 : 300; }
    function update() {
      var max = track.scrollWidth - track.clientWidth, k = max > 0 ? track.scrollLeft / max : 0;
      var idx = Math.min(items.length, Math.round(k * (items.length - 1)) + 1);
      if (count) count.textContent = String(idx).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
      if (bar) { bar.style.width = (100 / items.length * 2) + '%'; bar.style.transform = 'translateX(' + (k * (items.length / 2 - 1) * 100) + '%)'; }
    }
    track.addEventListener('scroll', update, { passive: true }); update();
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    /* drag to scroll with mouse */
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; track.classList.add('drag'); } track.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; track.classList.remove('drag'); });
    /* lightbox */
    var lb = document.querySelector('.lb'); if (!lb) return;
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb__c'), cur = 0;
    function open(k) { cur = (k + items.length) % items.length; var im = items[cur].querySelector('img'); lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = (cur + 1) + ' / ' + items.length + ' — ' + (items[cur].getAttribute('data-cap') || ''); lb.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; items[cur].focus(); }
    items.forEach(function (it, k) { it.addEventListener('click', function (e) { if (moved) { e.preventDefault(); return; } open(k); }); });
    lb.querySelector('.lb__x').addEventListener('click', close);
    lb.querySelector('.lb__p').addEventListener('click', function () { open(cur - 1); });
    lb.querySelector('.lb__n').addEventListener('click', function () { open(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') open(cur - 1); if (e.key === 'ArrowRight') open(cur + 1);
    });
  });

  /* network map */
  document.querySelectorAll('[data-map]').forEach(function (el) {
    if (!window.L || !window.FOOM_SCREENS) return;
    var map = L.map(el, { scrollWheelZoom: false, zoomControl: false, attributionControl: true, minZoom: 11, maxZoom: 16,
      maxBounds: [[52.29, 4.70], [52.45, 5.06]] });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    map.fitBounds([[52.347, 4.80], [52.392, 4.94]], { padding: [10, 10] });
    var started = false;
    function drop() {
      if (started) return; started = true;
      window.FOOM_SCREENS.forEach(function (p, k) {
        var icon = L.divIcon({ className: 'pin', iconSize: [18, 18], iconAnchor: [9, 9], html: '<i></i>' });
        var m = L.marker(p, { icon: icon, keyboard: false, title: 'Screen' }).addTo(map);
        var node = m.getElement(); if (node && node.firstChild) node.firstChild.style.animationDelay = (reduce ? 0 : k * 12) + 'ms';
        m.bindPopup('<strong>Screen in this area</strong><br><span style="color:#6B5446">Approximate location</span>');
      });
    }
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { drop(); mo.disconnect(); } }, { threshold: 0.25 });
      mo.observe(el);
    } else drop();
    var n = document.querySelectorAll('[data-screen-count]');
    n.forEach(function (x) { x.setAttribute('data-count', window.FOOM_SCREENS.length); x.textContent = window.FOOM_SCREENS.length; });
  });

  /* price calculator */
  var r = document.getElementById('screens');
  if (r) {
    var o = document.getElementById('screensOut'), f = document.getElementById('formScreens');
    var eur = function (n) { return '€' + n.toLocaleString('nl-NL'); };
    function upd() {
      var n = +r.value; o.textContent = n;
      r.style.setProperty('--p', ((n - r.min) / (r.max - r.min) * 100) + '%');
      document.getElementById('pDay').textContent = eur(n * 12);
      document.getElementById('pWeek').textContent = eur(n * 12 * 7);
      document.getElementById('pMonth').textContent = eur(n * 12 * 28);
      if (f) f.value = n;
    }
    r.addEventListener('input', upd); upd();
  }
})();

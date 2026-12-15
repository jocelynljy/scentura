/* Scentura motion, v27 art direction pass.
   Idea: scent moves like air. Slow, soft, and never fully still.
   1. Depth: photos drift a little slower than the page as you scroll.
   2. The seal: every wax seal is stamped onto the page, then turns gently.
   3. Air: dark and red bands carry a slow-moving haze.
   4. Moments: numbers count up, the pay-it-forward circle keeps going round,
      the ladder grows, "without" gets crossed out before "with" arrives.
   Native scrolling only. Nothing runs when the visitor asks for less motion. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return; // site.js sets this only when motion is allowed
  var vh = innerHeight;
  var onIn = function (els, fn, opts) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
    }, opts || { threshold: 0.25 });
    els.forEach(function (el) { io.observe(el); });
  };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---------- 1. Depth: scroll-linked drift ---------- */
  var tracked = [];
  // inside a cropped frame: the photo slides within its window
  $$('.frame img, .pimg img, .offer-img img').forEach(function (im) {
    im.classList.add('px-in'); tracked.push({ el: im, host: im.parentElement, mode: 'in' });
  });
  // free-standing photos: the whole picture floats a touch behind the page
  $$('main img.photo, .rit-img img').forEach(function (im) {
    if (im.closest('.hero-c') || im.classList.contains('px-in')) return;
    im.classList.add('px-float'); tracked.push({ el: im, host: im, mode: 'float' });
  });
  // seals: stamped in, then turn slowly with the scroll
  var seals = $$('.rit-seal, .cta-seal, .bk-done img');
  seals.forEach(function (s) { s.classList.add('stamp'); tracked.push({ el: s, host: s, mode: 'turn' }); });

  var live = new Set();
  var vis = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) live.add(e.target._px); else live.delete(e.target._px); });
    ask();
  }, { rootMargin: '20% 0px' });
  tracked.forEach(function (t) { t.host._px = t; vis.observe(t.host); });

  var raf = 0;
  var paint = function () {
    raf = 0;
    live.forEach(function (t) {
      var r = t.host.getBoundingClientRect();
      var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      p = Math.max(-1, Math.min(1, p));
      if (t.mode === 'in') t.el.style.setProperty('--dy', (p * r.height * 0.045).toFixed(1) + 'px');
      else if (t.mode === 'float') t.el.style.setProperty('--dy', (-p * Math.min(28, vh * 0.03)).toFixed(1) + 'px');
      else t.el.style.setProperty('--turn', (p * -12).toFixed(2) + 'deg');
    });
  };
  var ask = function () { if (!raf) raf = requestAnimationFrame(paint); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', function () { vh = innerHeight; ask(); });
  ask();

  /* ---------- 2. Seal stamp ---------- */
  onIn(seals, function (s) { s.classList.add('in'); }, { threshold: 0.6 });

  /* ---------- 3. Hero headline rises line by line ---------- */
  var h1 = document.querySelector('.hc-txt h1');
  if (h1) {
    var i = 0;
    Array.prototype.slice.call(h1.childNodes).forEach(function (n) {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var m = document.createElement('span'); m.className = 'wm';
        var w = document.createElement('span'); w.className = 'wi'; w.style.setProperty('--i', i++); w.textContent = part;
        m.appendChild(w); frag.appendChild(m);
      });
      n.parentNode.replaceChild(frag, n);
    });
    h1.classList.add('hsplit', 'hero-words');
    setTimeout(function () { h1.classList.add('in'); }, 150);
  }

  /* ---------- 4. Numbers count up, then tick when they change ---------- */
  var fmt = function (v, dec) { return v.toLocaleString('en-SG', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
  var countUp = function (el) {
    var t = el.textContent, m = t.match(/\d[\d,]*(?:\.\d+)?/);
    if (!m) return;
    var target = parseFloat(m[0].replace(/,/g, '')), dec = (m[0].split('.')[1] || '').length;
    var pre = t.slice(0, m.index), post = t.slice(m.index + m[0].length);
    var t0 = performance.now(), D = 1400, last = t;
    var step = function (now) {
      if (el.textContent !== last) return; // the page changed it (term switch): stop
      var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      last = pre + fmt(k < 1 ? Math.round(target * e * Math.pow(10, dec)) / Math.pow(10, dec) : target, dec) + post;
      el._mine = last; el.textContent = last;
      if (k < 1) requestAnimationFrame(step); else { el._mine = t; el.textContent = t; }
    };
    requestAnimationFrame(step);
  };
  onIn($$('#o-total, .m-day b, .pkg-price b'), countUp, { threshold: 0.6 });

  var ticking = $$('#o-total, #o-day, #o-bill, [data-p], [data-n]');
  if (ticking.length) {
    var mo = new MutationObserver(function (ms) {
      var seen = new Set();
      ms.forEach(function (m) {
        var el = m.target.nodeType === 3 ? m.target.parentElement : m.target;
        if (!el || el.textContent === el._mine || seen.has(el)) return;
        seen.add(el); el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
      });
    });
    ticking.forEach(function (el) { mo.observe(el, { childList: true, characterData: true, subtree: true }); });
  }

  /* ---------- 5. The pay-it-forward circle keeps going round ---------- */
  var circle = document.querySelector('.circle');
  if (circle) {
    var steps = Array.prototype.slice.call(circle.children), k = -1, timer = 0;
    var next = function () { k = (k + 1) % steps.length; steps.forEach(function (li, j) { li.classList.toggle('lit', j === k); }); };
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        clearInterval(timer);
        if (e.isIntersecting) { setTimeout(next, 900); timer = setInterval(next, 1700); }
      });
    }, { threshold: 0.5 }).observe(circle);
  }

  /* ---------- 6. Small story beats ---------- */
  // the ladder grows step by step
  $$('.stairs > li').forEach(function (li, j) { li.style.setProperty('--d', (j * 220) + 'ms'); });
  // "without" gets crossed out before "with" arrives
  $$('.vs .no').forEach(function (c) {
    var s = document.createElement('span'); s.className = 'nt';
    while (c.firstChild) s.appendChild(c.firstChild);
    c.appendChild(s);
  });
  // journey steps: wider stagger so it reads as a sequence
  $$('.jr-steps > li').forEach(function (li) {
    li.style.setProperty('--d', ([].indexOf.call(li.parentElement.children, li) * 140) + 'ms');
  });
})();

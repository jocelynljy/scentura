// Always start at the top on reload (links to a section from another page still work)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
{
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const reload = nav ? nav.type === 'reload' : (performance.navigation && performance.navigation.type === 1);
  if (reload && location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (reload || !location.hash) {
    window.scrollTo(0, 0);
    addEventListener('load', () => window.scrollTo(0, 0));
    addEventListener('pageshow', (e) => { if (e.persisted) window.scrollTo(0, 0); });
  }
}
{
  // Mobile menu
  const btn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Gentle reveal on scroll
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('in'));
  }

  // Scent library filter
  const chips = document.querySelectorAll('.chip[data-f]');
  const lib = document.getElementById('scents');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  chips.forEach((c) => c.addEventListener('click', () => {
    const f = c.dataset.f;
    chips.forEach((x) => x.setAttribute('aria-pressed', x === c ? 'true' : 'false'));
    if (lib) { if (f === 'All') lib.removeAttribute('data-mood'); else lib.setAttribute('data-mood', f); }
    const cards = [...document.querySelectorAll('.scard[data-family]')];
    const apply = () => cards.forEach((card) => {
      const show = f === 'All' || card.dataset.family === f;
      card.hidden = !show; card.classList.add('in', 'rv');
      if (show) { card.classList.add('out'); requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('out'))); }
    });
    if (still) return apply();
    cards.forEach((card) => card.classList.add('out'));
    setTimeout(apply, 260);
  }));

  // Quiz: find your space's scent
  const quiz = document.getElementById('quiz-box');
  if (quiz) {
    const WA = '6593418994';
    const SCENTS = {
      'modern-greenery': { name: 'Modern Greenery', feels: 'A planted lobby with the windows open.', notes: 'Green tea · Fig leaf · Bamboo' },
      'morning-air': { name: 'Morning Air', feels: 'The first cool breath outside at 7am.', notes: 'Citrus · Eucalyptus · Sea salt' },
      'warm-welcome': { name: 'Warm Welcome', feels: 'Arriving somewhere that was expecting you.', notes: 'White tea · Cedar · Soft amber' },
      'sunday-linen': { name: 'Sunday Linen', feels: 'Fresh sheets and nowhere to be.', notes: 'Cotton · Soft musk · White tea' },
      'clean-slate': { name: 'Clean Slate', feels: 'A clear desk on Monday morning.', notes: 'Bergamot · Cedar · Sea salt' },
      'quiet-room': { name: 'Quiet Room', feels: 'Shoulders dropping in a calm space.', notes: 'Green tea · Mint · Bergamot' },
      'garden-after-rain': { name: 'Garden After Rain', feels: 'Singapore, just after a downpour.', notes: 'Vetiver · Green leaves · Wet earth' },
      'golden-hour': { name: 'Golden Hour', feels: 'Late sun through a big window.', notes: 'Sandalwood · Orange blossom · Fig' }
    };
    // [brighter, softer] per space
    const SPACES = [
      { id: 'studios', name: 'Pilates or yoga studio', scents: ['morning-air', 'quiet-room'] },
      { id: 'hotels', name: 'Boutique hotel', scents: ['garden-after-rain', 'warm-welcome'] },
      { id: 'salons', name: 'Salon, spa or clinic', scents: ['quiet-room', 'clean-slate'] },
      { id: 'workspaces', name: 'Coworking space or office', scents: ['clean-slate', 'modern-greenery'] },
      { id: 'shops', name: 'Independent shop', scents: ['modern-greenery', 'sunday-linen'] }
    ];
    const FEELS = ['Welcomed', 'Energised', 'Calm', 'Focused'];
    const SIZES = [
      { name: 'Scent, gifts and bottles', plan: 'Community', note: 'That’s our Community programme: S$280 a month on 3 months, with 10 gift bottles every month.' },
      { name: 'Lots of gifts, we’re busy', plan: 'Community Plus', note: 'That’s Community Plus: S$399 a month on 3 months, with 20 gift bottles and gift boxes.' },
      { name: 'Just the scent for now', plan: 'Signature', note: 'That’s Signature: S$120 a month per machine on 3 months. Add gifts any time.' }
    ];
    const st = { step: 1, space: null, feel: null, size: null };
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bars = () => '<div class="bars">' + [1, 2, 3].map((i) => '<i class="' + (st.step >= i ? 'on' : '') + '"></i>').join('') + '</div>';
    const render = () => {
      let h = bars();
      if (st.step === 1) {
        h += '<div class="q">What kind of place is it?</div><div class="opts">' +
          SPACES.map((s, i) => '<button type="button" class="opt" data-a="space" data-i="' + i + '">' + esc(s.name) + '</button>').join('') + '</div>';
      } else if (st.step === 2) {
        h += '<div class="q">In the first five seconds, people should feel…</div><div class="opts">' +
          FEELS.map((f, i) => '<button type="button" class="opt" data-a="feel" data-i="' + i + '">' + f + '</button>').join('') +
          '</div><button type="button" class="back" data-a="back">← Back</button>';
      } else if (st.step === 3) {
        h += '<div class="q">What would you like?</div><div class="opts">' +
          SIZES.map((z, i) => '<button type="button" class="opt" data-a="size" data-i="' + i + '">' + z.name + '</button>').join('') +
          '</div><button type="button" class="back" data-a="back">← Back</button>';
      } else {
        const sp = SPACES[st.space], sz = SIZES[st.size];
        const soft = st.feel === 'Calm' || st.feel === 'Welcomed';
        const sc = SCENTS[sp.scents[soft ? 1 : 0]], alt = SCENTS[sp.scents[soft ? 0 : 1]];
        const msg = "Hi Scentura! I'd like to book a scent session. Space: " + sp.name + '. People should feel: ' + st.feel + '. Scent I liked: ' + sc.name + '. Plan: ' + sz.plan + '.';
        h += '<div class="label">Your scent</div><div class="result"><div class="q">' + esc(sc.name) + '</div>' +
          '<div>' + esc(sc.feels) + '</div><div class="notes">' + esc(sc.notes) + '</div>' +
          '<div class="muted">For a ' + esc(sp.name.toLowerCase()) + ' that should feel ' + st.feel.toLowerCase() + '. ' + esc(sz.note) + ' We\'ll also bring ' + esc(alt.name) + ' to compare.</div></div>' +
          '<a class="btn primary" href="book.html?plan=' + encodeURIComponent(sz.plan) + '&note=' + encodeURIComponent('From the scent quiz: ' + sp.name + ', should feel ' + st.feel.toLowerCase() + '. Liked ' + sc.name + ' (also bring ' + alt.name + ').') + '">Book a scent session →</a>' +
          '<a class="link" href="spaces/' + sp.id + '.html">See how it works for your place</a>' +
          '<button type="button" class="back" data-a="restart">Start again</button>';
      }
      quiz.innerHTML = h;
    };
    quiz.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-a]');
      if (!b) return;
      const a = b.dataset.a, i = Number(b.dataset.i);
      if (b.classList.contains('opt') && !b.classList.contains('picked') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        b.classList.add('picked'); quiz.querySelectorAll('.opt').forEach((o) => { o.disabled = true; });
        setTimeout(() => { b.disabled = false; b.click(); }, 220); return;
      }
      if (a === 'space') { st.space = i; st.step = 2; }
      else if (a === 'feel') { st.feel = FEELS[i]; st.step = 3; }
      else if (a === 'size') { st.size = i; st.step = 4; }
      else if (a === 'back') { st.step = Math.max(1, st.step - 1); }
      else if (a === 'restart') { st.step = 1; st.space = st.feel = st.size = null; }
      render();
      const first = quiz.querySelector('.opt, .btn');
      if (first) first.focus({ preventScroll: true });
    });
    render();
  }

  // Booking form: sends via WhatsApp or email (or Web3Forms once a key is added)
  // ===== Booking: pop-up + form (sends to email via Web3Forms) =====
  const WANT_MAP = { signature: [0], community: [0, 1, 2], 'community plus': [0, 1, 2], custom: [0, 1], 'welcome kit': [0, 3] };
  const tickFor = (f, plan) => {
    const boxes = [...f.querySelectorAll('[data-want]')];
    (WANT_MAP[(plan || '').trim().toLowerCase()] || []).forEach((i) => { if (boxes[i]) boxes[i].checked = true; });
  };
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  document.querySelectorAll('.bk-form').forEach((form) => {
    const out = form.querySelector('.bk-status');
    const btn = form.querySelector('.bk-go');
    const done = form.parentElement.querySelector('.bk-done');
    const req = [...form.querySelectorAll('[required]')];
    const v = (n) => ((form.querySelector('[name="' + n + '"]') || {}).value || '').trim();
    req.forEach((f) => ['input', 'change'].forEach((ev) => f.addEventListener(ev, () => { if (f.value.trim()) f.removeAttribute('aria-invalid'); })));
    const check = () => {
      let bad = null;
      req.forEach((f) => {
        const val = f.value.trim(); const ok = val !== '' && (f.type !== 'email' || emailOk(val));
        if (ok) f.removeAttribute('aria-invalid'); else { f.setAttribute('aria-invalid', 'true'); if (!bad) bad = f; }
      });
      const wa = form.querySelector('[name="WhatsApp me"]'), ph = form.querySelector('[name=phone]');
      if (!bad && wa && wa.checked && !ph.value.trim()) { ph.setAttribute('aria-invalid', 'true'); out.textContent = 'Add your number so we can WhatsApp you.'; ph.focus(); return false; }
      if (bad) { out.textContent = bad.type === 'email' && bad.value.trim() ? 'Please check your email address.' : 'Please fill in your name, business, email and kind of place.'; bad.focus(); }
      return !bad;
    };
    const text = () => ["Hi Scentura, I'd like to book a scent session.", 'Name: ' + v('name'), 'Business: ' + v('business'), 'Kind of place: ' + v('space'),
      v('area') ? 'Area: ' + v('area') : '', 'Looking for: ' + (v('Looking for') || 'not said'), v('phone') ? 'Phone: ' + v('phone') : '', v('message') ? 'Notes: ' + v('message') : ''].filter(Boolean).join('\n');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!check()) return;
      const wants = [...form.querySelectorAll('[data-want]:checked')].map((c) => c.value);
      form.querySelector('[name="Looking for"]').value = wants.join(', ');
      const biz = v('business'), who = v('name'), kind = v('space'), area = v('area');
      form.querySelector('[name=subject]').value = 'Scentura booking: ' + biz + ' · ' + kind + (area ? ' · ' + area : '');
      form.querySelector('[name=from_name]').value = who + ' (' + biz + ') via scentura.space';
      form.querySelector('[name="At a glance"]').value = [who + ' from ' + biz, kind, area, wants.length ? 'Looking for: ' + wants.join(', ') : '', (form.querySelector('[name="WhatsApp me"]') || {}).checked ? 'Prefers WhatsApp: ' + v('phone') : v('email'), (form.querySelector('[name="WhatsApp me"]') || {}).checked ? v('email') : v('phone')].filter(Boolean).join(' · ');
      btn.disabled = true; btn.classList.add('is-sending'); out.textContent = 'Sending…';
      try {
        const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        const data = await res.json();
        if (data.success) {
          out.textContent = ''; btn.disabled = false; btn.classList.remove('is-sending');
          const viaWa = !!(form.querySelector('[name="WhatsApp me"]') || {}).checked;
          if (done) { const dp = done.querySelector('p'); if (dp) dp.textContent = viaWa ? 'We’ll message you on WhatsApp shortly to pick a day for your scent session. A copy of your details is in our inbox too.' : 'We’ll email you shortly to pick a day for your scent session. Get ready to smell your new scent.'; }
          form.reset();
          if (done) { form.hidden = true; done.hidden = false; const h = done.querySelector('h3'); if (h) { h.tabIndex = -1; h.focus(); } }
          else out.textContent = 'You’re booked in! We’ll email you shortly to pick a day.';
          if (window.gtag) window.gtag('event', 'generate_lead', { method: 'booking_form' });
          return;
        }
      } catch (err) { /* fall through */ }
      btn.disabled = false; btn.classList.remove('is-sending');
      out.innerHTML = 'Sorry, that didn’t send. Please <a href="mailto:hello@scentura.space?subject=' + encodeURIComponent('Scent session request') + '&body=' + encodeURIComponent(text()) + '">email us instead</a>. Your details will be filled in for you.';
    });
    if (done) done.querySelector('.bk-again').addEventListener('click', () => {
      done.hidden = true; form.hidden = false;
      const modal = form.closest('.bk-overlay'); if (modal) closeBk();
    });
    // booking page: tick from ?plan=
    if (!form.closest('.bk-overlay')) { try { const q = new URLSearchParams(location.search); tickFor(form, q.get('plan')); const n = q.get('note'); if (n) form.querySelector('[name=message]').value = n; } catch (err) {} }
  });

  const bk = document.getElementById('bk-modal');
  let lastFocus = null;
  function openBk(plan, note) {
    if (!bk) return false;
    const f = bk.querySelector('.bk-form');
    if (note) { const t = f.querySelector('[name=message]'); if (t && !t.value) t.value = note; }
    if (plan) { f.querySelectorAll('[data-want]').forEach((c) => { c.checked = false; }); tickFor(f, plan); }
    lastFocus = document.activeElement;
    bk.hidden = false; requestAnimationFrame(() => bk.classList.add('open'));
    document.documentElement.classList.add('bk-lock');
    if (window.__lenis) window.__lenis.stop();
    setTimeout(() => { const first = bk.querySelector('input[name=name]'); if (first && matchMedia('(pointer: fine)').matches) first.focus(); else bk.querySelector('.bk-close').focus(); }, 60);
    return true;
  }
  function closeBk() {
    if (!bk || bk.hidden) return;
    bk.classList.remove('open');
    document.documentElement.classList.remove('bk-lock');
    if (window.__lenis) window.__lenis.start();
    setTimeout(() => { bk.hidden = true; const d = bk.querySelector('.bk-done'); if (d && !d.hidden) { d.hidden = true; bk.querySelector('.bk-form').hidden = false; } }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (bk) {
    bk.querySelector('.bk-close').addEventListener('click', closeBk);
    bk.addEventListener('mousedown', (e) => { if (e.target === bk) closeBk(); });
    document.addEventListener('keydown', (e) => {
      if (bk.hidden) return;
      if (e.key === 'Escape') closeBk();
      if (e.key === 'Tab') {
        const f = [...bk.querySelectorAll('button, input:not([type=hidden]):not(.bk-hp), select, textarea, a[href]')].filter((x) => x.offsetParent !== null);
        if (!f.length) return; const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]'); if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!/(^|\/)book(\.html)?(\?|#|$)/.test(href)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      let plan = '', note = ''; try { const u = new URL(href, location.href); plan = u.searchParams.get('plan') || ''; note = u.searchParams.get('note') || ''; } catch (err) {}
      e.preventDefault(); openBk(plan, note);
      const nav = document.getElementById('nav'); if (nav && nav.classList.contains('open')) { const mb = document.querySelector('.menu-btn'); if (mb) mb.click(); }
    });
    if (location.hash === '#book') openBk('');
  }

  // ===== Motion & interaction (only when the visitor allows motion) =====
  const okMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window;
  const root = document.documentElement;
  const top = document.querySelector('.top');
  const fine = window.matchMedia('(pointer: fine)').matches;

  // header shadow + reading progress
  if (top) {
    const bar = document.createElement('div'); bar.className = 'progress'; top.appendChild(bar);
    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
      top.classList.toggle('scrolled', y > 8);
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
  }

  // active section in the menu (homepage)
  const navLinks = [...document.querySelectorAll('.nav a[href*="#"]')];
  const secs = navLinks.map((a) => document.getElementById(a.getAttribute('href').split('#')[1])).filter(Boolean);
  if (secs.length && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href').endsWith('#' + e.target.id)));
    }), { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => so.observe(s));
  }

  if (okMotion) {
    root.classList.add('motion');

    // soft-focus reveals, staggered within each group
    const groups = ['.band h2', '.band .lede', '.band .label', '.grid > .card', '.sgrid > .scard', '.visit > div', '.facts span', '.faq details', '.split > .photo', '.ghead', '.price', '.example', '.earn > div', '.rituals > div', '.levels > div', '.earn-visual'];
    const rv = new Set();
    groups.forEach((sel) => document.querySelectorAll(sel).forEach((el) => {
      if (el.closest('.hero') || el.closest('.quiz') || el.closest('.faq-more') || el.classList.contains('reveal')) return;
      if (el.closest('.visit') && innerWidth <= 700) return;
      el.classList.add('rv'); rv.add(el);
    }));
    document.querySelectorAll('.reveal').forEach((el) => { if (el.closest('.visit') && innerWidth <= 700) el.classList.add('in'); else rv.add(el); });
    const sib = (el) => [...el.parentElement.children].filter((c) => c.classList.contains('rv') || c.classList.contains('reveal')).indexOf(el);
    rv.forEach((el) => { const i = Math.max(0, sib(el)); el.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms'); });
    document.querySelectorAll('.steps > div').forEach((el, i) => { el.style.setProperty('--d', i * 220 + 'ms'); rv.add(el); });

    // word-by-word question
    const ask = document.querySelector('.ask');
    if (ask) {
            const txt = ask.firstChild && ask.firstChild.nodeType === 3 ? ask.firstChild : null;
      if (txt) {
        const frag = document.createDocumentFragment();
        txt.textContent.split(' ').forEach((w, i, a) => {
          const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i); s.textContent = w;
          frag.appendChild(s); if (i < a.length - 1) frag.appendChild(document.createTextNode(' '));
        });
        ask.replaceChild(frag, txt);
      }
      ask.classList.remove('reveal'); rv.add(ask);
    }
    document.querySelectorAll('.ticks').forEach((ul) => { [...ul.children].forEach((li, i) => li.style.setProperty('--i', i)); rv.add(ul); });
    const loop = document.querySelector('.loop'); if (loop) rv.add(loop);

    const io2 = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach((el) => io2.observe(el));

    // hero: settle in, then drift gently with scroll and pointer
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('loaded')));
    const hero = document.querySelector('.hero'), himg = hero && hero.querySelector(':scope > img'), print = document.querySelector('.hero-print');
    if (hero && himg && innerWidth >= 1100) {
      setTimeout(() => root.classList.add('settled'), 1900);
      let px = 0, py = 0, sy = 0, raf = 0;
      const paint = () => {
        raf = 0;
        himg.style.transform = 'translate3d(0,' + (sy * 0.12).toFixed(1) + 'px,0)';
        if (print && root.classList.contains('settled')) {
          print.style.setProperty('--px', (px * 10).toFixed(1) + 'px');
          print.style.setProperty('--py', (py * 8 - sy * 0.06).toFixed(1) + 'px');
          print.style.setProperty('--rot', (-2.5 + px * 2).toFixed(2) + 'deg');
        }
      };
      const ask2 = () => { if (!raf) raf = requestAnimationFrame(paint); };
      addEventListener('scroll', () => { sy = Math.min(scrollY, innerHeight); ask2(); }, { passive: true });
      if (fine) hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; ask2();
      });
      hero.addEventListener('pointerleave', () => { px = py = 0; ask2(); });
    }
  } else {
    root.classList.add('loaded');
  }

  // ===== Scroll-story hero: in your space → at your counter → in their home =====
  const hc = document.querySelector('.hero-c');
  if (hc) {
    const imgs = [...hc.querySelectorAll('.hc-stick > img')];
    const dots = [...hc.querySelectorAll('.hc-dots button')];
    const kEl = hc.querySelector('.hc-k'), bEl = hc.querySelector('.hc-b');
    const BEATS = [
      ['1 · Your scent', 'Made for your place. Nobody else has it.'],
      ['2 · Your gifts', 'A gift box and letter for your regulars. Never sold.'],
      ['3 · Your bottles', 'Your label on every bottle, ready to sell.']
    ];
    let cur = 0;
    const show = (k) => {
      if (k === cur) return; cur = k;
      imgs.forEach((im, j) => im.classList.toggle('on', j === k));
      dots.forEach((d, j) => { d.classList.toggle('on', j === k); d.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
      bEl.classList.add('swap');
      setTimeout(() => { kEl.textContent = BEATS[k][0]; bEl.textContent = BEATS[k][1]; bEl.classList.remove('swap'); }, 220);
    };
    dots.forEach((d, j) => d.setAttribute('aria-pressed', j === 0 ? 'true' : 'false'));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 860px)').matches;
    const scrolly = !calm && !small;
    if (small) {
      // Phones: no long scroll section. Beats change on their own, by tap, or by swipe.
      let timer = 0;
      const go = (k) => show((k + 3) % 3);
      const play = () => { clearInterval(timer); if (!calm) { hc.classList.add('auto'); timer = setInterval(() => go(cur + 1), 4500); } };
      dots.forEach((d, j) => d.addEventListener('click', () => { show(j); play(); }));
      let x0 = null;
      const st = hc.querySelector('.hc-stick');
      st.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      st.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); play(); } }, { passive: true });
      document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(timer); else play(); });
      play();
    } else if (scrolly) {
      hc.classList.add('scrolly');
      let tk = false;
      const onS = () => {
        tk = false;
        const r = hc.getBoundingClientRect(), span = r.height - hc.querySelector('.hc-stick').offsetHeight;
        const p = span > 0 ? Math.min(0.999, Math.max(0, -r.top / span)) : 0;
        show(Math.floor(p * 3));
      };
      addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(onS); } }, { passive: true });
      dots.forEach((d, j) => d.addEventListener('click', () => {
        const span = hc.offsetHeight - hc.querySelector('.hc-stick').offsetHeight;
        const y = hc.getBoundingClientRect().top + scrollY - 72 + span * (j / 3 + 0.08);
        scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }));
      onS();
    } else {
      dots.forEach((d, j) => d.addEventListener('click', () => show(j)));
    }
  }

  // ===== Term switch: month to month / 3 months / 12 months =====
  let term = 1;
  const BASE = [320, 280, 250];
  const TERMN = ['month to month', '3 months', '12 months'];
  let redraw = () => {};
  const setTerm = (t) => {
    term = t;
    document.querySelectorAll('.term button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.t) === t)));
    document.querySelectorAll('[data-p]').forEach((el) => { el.textContent = 'S$' + el.dataset.p.split(',')[t]; });
    document.querySelectorAll('[data-n]').forEach((el) => { el.textContent = el.dataset.n.split('|')[t]; });
    redraw();
  };
  document.querySelectorAll('.term button').forEach((b) => b.addEventListener('click', () => setTerm(Number(b.dataset.t))));

  // ===== Community offer: extra spots -> live total =====
  const off = document.getElementById('offer');
  if (off) {
    const $ = (id) => document.getElementById(id);
    let sp = 1;
    const draw = () => {
      const spots = sp + (sp > 1 ? ' machines' : ' machine');
      $('b-sp').textContent = sp;
      $('o-total').textContent = 'S$' + (BASE[term] + (sp - 1) * 60);
      const m = BASE[term] + (sp - 1) * 60, f = (n) => n.toLocaleString('en-SG');
      $('o-bill').textContent = [
        'Paid monthly, before each month. Stop any time.',
        'Save S$120 over 3 months. S$' + f(m * 3) + ', paid upfront.',
        'Save S$840 over 12 months, plus a free birthday edition. S$' + f(m * 12) + ', paid upfront.'][term];
      $('o-spot-line').textContent = 'Your own scent, with ' + spots + ', refilled for you';
      $('r-cta').href = 'book.html?plan=Community&note=' + encodeURIComponent('Interested in Community, ' + TERMN[term] + ', ' + spots + '.');
      const od = $('o-day'); if (od) od.textContent = 'That’s about S$' + (m * 12 / 365).toFixed(2) + ' a day.';
    };
    redraw = draw;
    off.querySelectorAll('.b-pm').forEach((b) => b.addEventListener('click', () => { sp = Math.min(6, Math.max(1, sp + Number(b.dataset.d))); draw(); }));
    draw();
  }
}

// ===== v20 motion pass: masked headlines, image wipes, bottle pops, magnetic buttons =====
{
  const root = document.documentElement;
  const moving = root.classList.contains('motion');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (moving) {
    // 1. Headlines rise word by word from behind a mask
    document.querySelectorAll('.band h2, .page-head h1, main > section h1:not(.hc-h)').forEach((h) => {
      if (h.closest('.hero-c') || h.dataset.split) return;
      h.dataset.split = '1';
      let i = 0;
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              const m = document.createElement('span'); m.className = 'wm';
              const w = document.createElement('span'); w.className = 'wi'; w.style.setProperty('--i', i++); w.textContent = part;
              m.appendChild(w); frag.appendChild(m);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
        });
      };
      walk(h);
      h.classList.add('hsplit');
      if (!h.classList.contains('rv')) h.classList.add('rv');
    });

    // 2. One shared observer for the new pieces
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.hsplit').forEach((el) => io.observe(el));
    document.querySelectorAll('.next li, .steps-list li, .flow li').forEach((el, i, all) => {
      el.classList.add('pop'); el.style.setProperty('--i', [...el.parentElement.children].indexOf(el)); io.observe(el);
    });
    document.querySelectorAll('img.photo').forEach((el) => { if (!el.closest('.hero-c')) { el.classList.add('wipe'); io.observe(el); } });

    // 3. Bottles stand up one after another
    document.querySelectorAll('.earn-visual .bt').forEach((b, i) => b.style.setProperty('--i', i));
    const pr = document.getElementById('p-row');
    if (pr) {
      const tag = () => pr.querySelectorAll('.bt').forEach((b, i) => b.style.setProperty('--i', i));
      tag(); new MutationObserver(tag).observe(pr, { childList: true, subtree: true });
    }
  }

  // 4. Magnetic primary buttons (mouse only)
  if (moving && fine) {
    document.querySelectorAll('.btn.primary, .btn.light').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5) * 8 + 'px');
        b.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5) * 6 + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }
}


// ===== Label preview =====
{
  const v = document.getElementById('lb-venue');
  if (v) {
    const sc = document.getElementById('lb-scent'), w = document.getElementById('lb-who');
    const $ = (id) => document.getElementById(id);
    const draw = () => {
      const venue = v.value.trim(), who = w.value.trim(), o = sc.options[sc.selectedIndex];
      $('lb-v').textContent = (venue || 'Your place').toUpperCase();
      $('lb-f').textContent = venue || 'your place';
      const core = venue.replace(/^the\s+/i, ''), ch = core.match(/[A-Za-z]/); $('lb-i').textContent = (ch ? ch[0] : (core[0] || 'Y')).toUpperCase();
      $('lb-n').textContent = o.textContent;
      $('lb-o').textContent = o.dataset.notes;
      $('lb-w').textContent = who || 'you';
    };
    [v, w].forEach((el) => el.addEventListener('input', draw));
    sc.addEventListener('change', draw);
    draw();
  }
}

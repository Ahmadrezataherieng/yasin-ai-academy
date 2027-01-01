/* =========================================================
   آکادمی هوش مصنوعی یاسین — Core Engine v2
   - Default bright cheerful theme (daylight / pastel / space)
   - Clean 4-Track Home Map + Real In-App Studio Route (#/studio)
   - Focused Single-Slide Stepper Engine (zero clutter!)
   - Reliable lifecycle, audio, confetti, kit.copy & kit.stats
   ========================================================= */
(function () {
  'use strict';

  const LS_KEY = 'yasinAI.v2';
  const THEMES = [
    { id: 'daylight', name: '☀️ روشن و شاد' },
    { id: 'pastel', name: '🌈 پاستلی آفتابی' },
    { id: 'space', name: '🌌 شب کهکشانی' }
  ];
  const ZOOMS = [1, 1.12, 1.24, 1.38];

  const TRACKS = [
    { title: 'فصل ۱: کامپیوتر و پایه‌های هوشمند', emoji: '⚡', desc: 'از صفر و یک و سخت‌افزار تا فهمیدنِ اینکه هوش مصنوعی اصلاً چیه', ids: ['welcome', 'computer', 'whatisai'] },
    { title: 'فصل ۲: هوش مصنوعی چجوری یاد می‌گیره و فکر می‌کنه؟', emoji: '🧠', desc: 'یادگیری با نظارت و بدون نظارت، شبکه عصبی، دیدن و شنیدن', ids: ['learning', 'neural', 'vision', 'language'] },
    { title: 'فصل ۳: دنیای خلق کردن و کارهای بزرگ', emoji: '🚀', desc: 'تولید متن، عکس، فیلم، کدنویسی، ایجنت‌ها و شناخت مدل‌ها', ids: ['textgen', 'imagegen', 'code', 'agents', 'models'] },
    { title: 'فصل ۴: قهرمان هوش مصنوعی و ساختِ پروژهٔ واقعی', emoji: '🏆', desc: 'قانون‌های امن بودن، ساخت اولین هوش مصنوعی خودمون و گواهی‌نامه', ids: ['safety', 'build', 'final'] }
  ];

  const App = (window.App = {
    chapters: [], byId: {}, studioRenderer: null, movieRenderer: null,
    teacherRenderer: null, joinRenderer: null, duelRenderer: null, secretRenderer: null,
    showMode: false, version: '3.1'
  });

  /* ---------------- State ---------------- */
  const defaults = () => ({ done: {}, xp: 0, theme: 'daylight', sound: true, teacher: false, zoom: 0, last: null, data: {} });
  let state = load();
  function load() {
    try {
      const v2Raw = localStorage.getItem(LS_KEY);
      const raw = v2Raw || localStorage.getItem('yasinAI.v1');
      const parsed = raw ? JSON.parse(raw) : {};
      const merged = Object.assign(defaults(), parsed);
      if (!v2Raw || !THEMES.some((t) => t.id === merged.theme)) merged.theme = 'daylight';
      return merged;
    } catch (e) { return defaults(); }
  }
  function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { } }
  App.state = () => state;
  App.resetProgress = () => { const t = state.theme; state = defaults(); state.theme = t; save(); route(); };

  /* ---------------- Utils ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  const fa = (n) => String(n).replace(/\d/g, (d) => FA_DIGITS[d]);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v == null || v === false) continue;
        if (k === 'class' || k === 'className') el.className = v;
        else if (k === 'style') { if (typeof v === 'string') el.style.cssText = v; else Object.assign(el.style, v); }
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'dataset') Object.assign(el.dataset, v);
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'value') el.value = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    appendKids(el, kids);
    return el;
  }
  function appendKids(el, kids) {
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    }
  }
  const SVGNS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, ...kids) {
    const el = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  /* ---------------- Sound ---------------- */
  const Sound = {
    ctx: null,
    get() {
      if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; this.ctx = new C(); }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    tone(freq, dur, type = 'sine', vol = 0.14, when = 0, slideTo) {
      const c = this.get(); if (!c) return;
      const t = c.currentTime + when;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    },
    play(name) {
      if (!state.sound) return;
      try {
        switch (name) {
          case 'click': this.tone(700, 0.05, 'triangle', 0.07); break;
          case 'tick': this.tone(1250, 0.03, 'square', 0.024); break;
          case 'pop': this.tone(420, 0.12, 'sine', 0.15, 0, 1080); break;
          case 'beep': this.tone(860, 0.09, 'square', 0.04); break;
          case 'good': [523, 659, 784].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.11, i * 0.07)); break;
          case 'bad': this.tone(240, 0.24, 'sawtooth', 0.05, 0, 130); break;
          case 'whoosh': this.tone(200, 0.24, 'sine', 0.05, 0, 1100); break;
          case 'magic': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.07, i * 0.055)); break;
          case 'win':
            [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.12, i * 0.1));
            this.tone(1319, 0.55, 'sine', 0.09, 0.42); break;
        }
      } catch (e) { }
    }
  };
  App.sound = (n) => Sound.play(n);

  /* ---------------- Confetti ---------------- */
  const Confetti = {
    id: 0,
    run(n = 130) {
      const cv = $('#confetti'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const W = (cv.width = innerWidth), H = (cv.height = innerHeight);
      const colors = ['#2563eb', '#f59e0b', '#10b981', '#ec4899', '#7c3aed', '#06b6d4'];
      const ps = Array.from({ length: n }, () => ({
        x: W / 2 + (Math.random() - 0.5) * W * 0.4, y: H * 0.38,
        vx: (Math.random() - 0.5) * 15, vy: Math.random() * -14 - 5,
        s: Math.random() * 9 + 5, c: pick(colors), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35
      }));
      let f = 0; cancelAnimationFrame(this.id);
      const step = () => {
        ctx.clearRect(0, 0, W, H);
        for (const p of ps) {
          p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
          ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
        }
        if (++f < 180) this.id = requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
      };
      step();
    }
  };

  /* ---------------- Toast, Copy & XP ---------------- */
  let toastT;
  function toast(msg, ms = 2200) {
    const t = $('#toast'); t.innerHTML = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
  }
  async function copy(text, msg = 'کپی شد! 📋') {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); toast(msg); return true; }
    } catch (e) { }
    try {
      const ta = h('textarea', { style: 'position:fixed;top:-9999px;opacity:0' }, text);
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      toast(msg); return true;
    } catch (e) { toast('نتونستم کپی کنم — متن رو دستی انتخاب کن.'); return false; }
  }
  function addXP(n, anchor) {
    state.xp += n; save(); updateTop();
    const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
    const f = h('div', { class: 'xp-float' }, '+' + fa(n) + ' ⚡');
    f.style.left = r.left + r.width / 2 + 'px'; f.style.top = r.top + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1150);
    const s = $('#stat-xp'); if (s) { s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); }
  }

  /* ---------------- Mascot (Bip) ---------------- */
  function mascot(opts = {}) {
    const s = opts.size || 110, mood = opts.mood || 'happy';
    const mouths = {
      happy: '<path d="M39 60 Q50 70 61 60" stroke="#6ff3ff" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
      wow: '<ellipse cx="50" cy="62" rx="5" ry="6" fill="#6ff3ff"/>',
      think: '<path d="M41 63 L59 60" stroke="#6ff3ff" stroke-width="3.2" stroke-linecap="round"/>',
      sad: '<path d="M39 66 Q50 57 61 66" stroke="#6ff3ff" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
      love: '<path d="M39 60 Q50 72 61 60 Z" fill="#6ff3ff"/>'
    };
    const eyes = mood === 'love'
      ? '<path d="M38 50 l-6-6 a4 4 0 0 1 6-5 a4 4 0 0 1 6 5z" fill="#ff7aa8"/><path d="M62 50 l-6-6 a4 4 0 0 1 6-5 a4 4 0 0 1 6 5z" fill="#ff7aa8"/>'
      : mood === 'think'
        ? '<ellipse cx="38" cy="44" rx="6" ry="4" fill="#6ff3ff"/><ellipse cx="62" cy="42" rx="6" ry="6.5" fill="#6ff3ff"/>'
        : '<ellipse cx="38" cy="44" rx="6" ry="7" fill="#6ff3ff"/><ellipse cx="62" cy="44" rx="6" ry="7" fill="#6ff3ff"/><circle cx="40" cy="41" r="2" fill="#fff"/><circle cx="64" cy="41" r="2" fill="#fff"/>';
    const wrap = h('div', {
      class: 'mascot' + (opts.float === false ? '' : ' float') + (opts.wave ? ' waving' : ''),
      style: `width:${s}px;height:${s * 1.15}px`, title: 'بیپ'
    });
    wrap.innerHTML = `<svg viewBox="0 0 100 115" width="100%" height="100%" aria-hidden="true">
      <defs><linearGradient id="bipBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d4defa"/></linearGradient>
      <radialGradient id="bipGlow"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="50" cy="111" rx="24" ry="3.5" fill="#000" opacity=".14"/>
      <line x1="50" y1="19" x2="50" y2="8" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="50" cy="7" r="9" fill="url(#bipGlow)" class="m-ant-glow"/>
      <circle cx="50" cy="7" r="4.6" fill="#f59e0b"/>
      <g class="m-arm-l"><rect x="13" y="82" width="9" height="20" rx="4.5" fill="url(#bipBody)" stroke="#94a3b8" stroke-width="1.6"/></g>
      <g class="m-arm-r"><rect x="78" y="82" width="9" height="20" rx="4.5" fill="url(#bipBody)" stroke="#94a3b8" stroke-width="1.6"/></g>
      <rect x="27" y="78" width="46" height="29" rx="12" fill="url(#bipBody)" stroke="#94a3b8" stroke-width="1.8"/>
      <path d="M50 97 l-5-5 a3.2 3.2 0 0 1 5-4 a3.2 3.2 0 0 1 5 4z" fill="#ff5d8f" class="m-heart"/>
      <rect x="12" y="18" width="76" height="60" rx="23" fill="url(#bipBody)" stroke="#94a3b8" stroke-width="2"/>
      <rect x="20" y="27" width="60" height="43" rx="16" fill="#172038"/>
      <rect x="25" y="30" width="22" height="5" rx="2.5" fill="#fff" opacity=".14"/>
      <g class="m-eyes">${eyes}</g>
      ${mouths[mood] || mouths.happy}
    </svg>`;
    return wrap;
  }

  /* ---------------- Lifecycle ---------------- */
  let cleanups = [];
  function runCleanups() { for (const fn of cleanups) { try { fn(); } catch (e) { } } cleanups = []; }
  const onCleanup = (fn) => cleanups.push(fn);
  function interval(fn, ms) { const id = setInterval(fn, ms); onCleanup(() => clearInterval(id)); return id; }
  function timeout(fn, ms) { const id = setTimeout(fn, ms); onCleanup(() => clearTimeout(id)); return id; }
  function loop(fn) {
    let id, last = performance.now(), stopped = false;
    const step = (t) => { if (stopped) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (fn(dt, t) === false) return; id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    const stop = () => { stopped = true; cancelAnimationFrame(id); };
    onCleanup(stop); return stop;
  }
  function listen(target, evt, fn, opt) { target.addEventListener(evt, fn, opt); onCleanup(() => target.removeEventListener(evt, fn, opt)); }

  /* ---------------- Canvas helper ---------------- */
  function canvas(w, hgt, opts = {}) {
    const dpr = opts.dpr != null ? opts.dpr : Math.min(2, window.devicePixelRatio || 1);
    const cv = h('canvas', { class: 'kit-canvas ' + (opts.class || '') });
    cv.width = Math.round(w * dpr); cv.height = Math.round(hgt * dpr);
    cv.style.width = '100%'; cv.style.maxWidth = w + 'px'; cv.style.aspectRatio = w + ' / ' + hgt;
    const ctx = cv.getContext('2d', opts.ctx || undefined);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pos = (e) => {
      const r = cv.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return { x: ((p.clientX - r.left) / r.width) * w, y: ((p.clientY - r.top) / r.height) * hgt };
    };
    return { cv, canvas: cv, ctx, w, h: hgt, dpr, pos };
  }

  /* ---------------- UI components ---------------- */
  function btn(label, onClick, cls = 'primary') {
    return h('button', { type: 'button', class: 'btn ' + cls, onclick: (e) => { Sound.play('click'); onClick && onClick(e); } }, label);
  }
  function say(html, opts = {}) {
    const who = opts.who || 'ahmadreza';
    const av = who === 'bip' ? mascot({ size: 48, float: false, mood: opts.mood }) : h('div', { class: 'avatar' }, '🧑🏻‍💻');
    const name = who === 'bip' ? 'دستیار بیپ' : 'احمدرضا';
    return h('div', { class: 'say say-' + who + ' pop-in' },
      h('div', { class: 'say-av' }, av, h('div', { class: 'say-name' }, name)),
      h('div', { class: 'say-bubble', html }));
  }
  function teacher(el, html) {
    const n = h('div', { class: 'teacher-note' }, h('b', {}, '🎓 نکتهٔ معلم (فقط برای احمدرضا): '), h('span', { html }));
    if (el) el.appendChild(n); return n;
  }
  function slider(el, o) {
    const out = h('b', { class: 'slider-val' });
    const inp = h('input', { type: 'range', min: o.min ?? 0, max: o.max ?? 100, step: o.step ?? 1, value: o.value ?? 50 });
    const fmt = o.format || ((v) => fa(v));
    const upd = () => { out.textContent = fmt(+inp.value); o.onInput && o.onInput(+inp.value); };
    inp.addEventListener('input', upd);
    inp.setVal = (v) => { inp.value = v; out.textContent = fmt(+v); };
    const row = h('label', { class: 'slider' }, h('span', { class: 'slider-label', html: o.label || '' }), inp, out);
    if (el) el.appendChild(row);
    out.textContent = fmt(+inp.value);
    if (o.fireInit) upd();
    return inp;
  }
  function img(name, alt = '', fallbackEmoji = '✨', cls = '') {
    const wrap = h('div', { class: 'kit-img ' + cls });
    const im = h('img', { src: 'assets/img/' + name, alt, loading: 'lazy', draggable: 'false' });
    im.onerror = () => { wrap.classList.add('fallback'); wrap.innerHTML = ''; wrap.appendChild(h('span', { class: 'kit-img-emoji' }, fallbackEmoji)); };
    wrap.appendChild(im); return wrap;
  }
  function tryReal(el, o) {
    const c = h('div', { class: 'try-real card pop-in' },
      h('div', { class: 'try-head' },
        h('span', { class: 'try-emoji' }, o.emoji || '🌍'),
        h('div', {}, h('div', { class: 'try-label' }, 'آزمایش واقعی بیرون از اپ'), h('div', { class: 'try-name' }, o.name))),
      o.what ? h('p', { html: o.what }) : null,
      o.steps ? h('ol', { class: 'try-steps' }, o.steps.map((s) => h('li', { html: s }))) : null,
      o.url ? h('a', { class: 'btn primary', href: o.url, target: '_blank', rel: 'noopener' }, 'باز کردن ' + o.name + ' ↗') : null,
      o.tip ? h('div', { class: 'note' }, '💡 ', h('span', { html: o.tip })) : null);
    if (el) el.appendChild(c); return c;
  }

  function quiz(el, q, onCorrect) {
    const box = h('div', { class: 'quiz card pop-in' });
    box.append(h('div', { class: 'quiz-q' }, q.emoji ? h('span', { class: 'quiz-emoji' }, q.emoji) : null, h('span', { html: q.q })));
    const opts = h('div', { class: 'quiz-opts' + (q.options.length > 3 ? ' many' : '') });
    const fb = h('div', { class: 'quiz-fb' });
    let solved = false, tries = 0;
    q.options.forEach((o, idx) => {
      const b = h('button', {
        type: 'button', class: 'quiz-opt', html: o, onclick: () => {
          if (solved) return;
          if (idx === q.answer) {
            solved = true; b.classList.add('right'); box.classList.add('solved'); Sound.play('good');
            addXP(tries === 0 ? 10 : 5, b);
            fb.className = 'quiz-fb good pop-in'; fb.innerHTML = '✅ ' + (q.explain || 'دقیقاً! ایول.');
            onCorrect && onCorrect(tries);
          } else {
            tries++; b.classList.add('wrong', 'shake'); Sound.play('bad');
            setTimeout(() => b.classList.remove('shake'), 450);
            fb.className = 'quiz-fb bad pop-in';
            fb.innerHTML = '🤔 ' + (q.hint || 'نزدیک بود ولی نه دقیقاً — یه بار دیگه بررسی کن.');
          }
        }
      });
      opts.append(b);
    });
    box.append(opts, fb); if (el) el.appendChild(box); return box;
  }
  function quizSet(el, qs, onAll) {
    let k = 0; const holder = h('div', { class: 'quiz-set' }); el.appendChild(holder);
    const next = () => {
      if (k >= qs.length) { onAll && onAll(); return; }
      const q = qs[k++];
      holder.innerHTML = '';
      const box = quiz(holder, q, () => timeout(next, 1100));
      box.prepend(h('div', { class: 'quiz-count' }, `سوال ${fa(k)} از ${fa(qs.length)}`));
    };
    next();
    return holder;
  }

  /* =========================================================
     Clean Single-Slide Focus Stepper (`kit.flow`)
     - Shows ONE crisp, uncluttered step at a time!
     - Lazy-mounts each slide when first visited so animations
       start fresh and never fight offscreen.
     - NEVER hard-locks Ahmadreza during a live call: if a slide
       calls `ctl.wait()`, we show a friendly status badge ("تمرین
       این صفحه رو انجام بده") AND still let them click next if needed,
       highlighting the Next button in green once completed!
     ========================================================= */
  function flow(stage, sections, opts = {}) {
    const total = sections.length;
    let cur = 0;
    let finished = false;
    let allMode = false;
    const mounted = new Array(total).fill(false);
    const slideEls = new Array(total).fill(null);
    const waited = new Array(total).fill(false);
    const unlocked = new Array(total).fill(true);

    const shell = h('div', { class: 'flow-shell' });
    const stepLabel = h('span', { class: 'flow-step-label' });
    const pipsWrap = h('div', { class: 'flow-pips' });
    const modeBtn = btn('📄 نمای یکجا', () => {
      allMode = !allMode;
      shell.classList.toggle('all-mode', allMode);
      modeBtn.textContent = allMode ? '🎯 نمای قدم‌به‌قدم' : '📄 نمای یکجا';
      if (allMode) { for (let k = 0; k < total; k++) ensureMount(k); }
      updateChrome();
    }, 'ghost small');

    const bar = h('div', { class: 'flow-bar' }, stepLabel, pipsWrap, modeBtn);
    const slideWrap = h('div', { class: 'flow-slide-wrap' });
    const finishWrap = h('div');

    const prevBtn = btn('→ قدم قبلی', () => { if (cur > 0) goTo(cur - 1); }, 'ghost');
    const hintEl = h('span', { class: 'flow-hint' });
    const nextBtn = btn('قدم بعدی ←', () => {
      if (cur < total - 1) { Sound.play('whoosh'); goTo(cur + 1); }
      else if (!finished) { finished = true; controls.remove(); if (opts.finish !== false) finish(finishWrap); }
    }, 'primary big');
    const controls = h('div', { class: 'flow-controls' }, prevBtn, hintEl, nextBtn);

    const pips = [];
    for (let k = 0; k < total; k++) {
      const sec = h('section', { class: 'flow-sec' });
      slideEls[k] = sec;
      slideWrap.append(sec);
      const pip = h('button', { type: 'button', class: 'flow-pip', title: `قدم ${fa(k + 1)} از ${fa(total)}`, onclick: () => goTo(k) });
      pips.push(pip);
      pipsWrap.append(pip);
    }

    function ensureMount(idx) {
      if (mounted[idx]) return;
      mounted[idx] = true;
      const sec = slideEls[idx];
      const ctl = {
        wait() { waited[idx] = true; unlocked[idx] = false; updateChrome(); },
        unlock() { unlocked[idx] = true; updateChrome(); },
        next() { unlocked[idx] = true; if (idx < total - 1) goTo(idx + 1); else if (!finished) { finished = true; controls.remove(); if (opts.finish !== false) finish(finishWrap); } },
        index: idx
      };
      try { sections[idx](sec, ctl); }
      catch (e) { console.error(e); sec.append(h('div', { class: 'note bad' }, 'خطایی توی این قدم پیش اومد: ' + e.message)); }
    }

    function updateChrome() {
      stepLabel.textContent = `قدم ${fa(cur + 1)} از ${fa(total)}`;
      pips.forEach((p, idx) => {
        p.classList.toggle('cur', idx === cur);
        p.classList.toggle('done', idx < cur || (mounted[idx] && unlocked[idx] && idx !== cur));
      });
      prevBtn.disabled = cur === 0;
      const isLast = cur === total - 1;
      const ready = unlocked[cur];
      if (waited[cur] && !ready) {
        hintEl.className = 'flow-hint';
        hintEl.textContent = '💡 تمرین این صفحه رو امتحان کن (یا بزن برو بعدی)';
        nextBtn.className = 'btn ghost';
        nextBtn.textContent = isLast ? (opts.finishLabel || 'پایان درس 🎉') : 'رد کردن و رفتن به بعد ←';
      } else {
        hintEl.className = 'flow-hint ready';
        hintEl.textContent = waited[cur] ? '✅ عالی! آمادهٔ قدم بعدی هستی' : '';
        nextBtn.className = isLast ? 'btn good big' : 'btn primary big';
        nextBtn.textContent = isLast ? (opts.finishLabel || 'تموم کردن درس و گرفتن ستاره ⭐') : (opts.nextLabel || 'قدم بعدی ←');
      }
      controls.style.display = allMode ? 'none' : '';
    }

    function goTo(idx, silent) {
      cur = clamp(idx, 0, total - 1);
      ensureMount(cur);
      slideEls.forEach((s, k) => s.classList.toggle('active', k === cur));
      updateChrome();
      if (!silent) document.dispatchEvent(new CustomEvent('app:slide', { detail: { slide: cur, total } }));
      if (!allMode) {
        const top = bar.getBoundingClientRect().top + window.scrollY - 82;
        if (window.scrollY > top + 20) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }

    listen(document, 'app:goto-slide', (e) => {
      if (e.detail && typeof e.detail.slide === 'number') goTo(e.detail.slide, true);
    });

    shell.append(bar, slideWrap, controls, finishWrap);
    stage.append(shell);
    goTo(0, true);
    return shell;
  }

  /* ---------------- Lesson completion ---------------- */
  let ctx = { chapter: null, lesson: null };
  function lessonKey(ch, l) { return ch.id + '/' + l.id; }
  function isDone(ch, l) { return !!state.done[lessonKey(ch, l)]; }
  function nextLessonOf(ch, l) {
    const i = ch.lessons.indexOf(l);
    if (i < ch.lessons.length - 1) return { ch, l: ch.lessons[i + 1] };
    const ci = App.chapters.indexOf(ch);
    for (let k = ci + 1; k < App.chapters.length; k++) if (App.chapters[k].lessons.length) return { ch: App.chapters[k], l: App.chapters[k].lessons[0] };
    return null;
  }
  function prevLessonOf(ch, l) {
    const i = ch.lessons.indexOf(l);
    if (i > 0) return { ch, l: ch.lessons[i - 1] };
    const ci = App.chapters.indexOf(ch);
    for (let k = ci - 1; k >= 0; k--) { const c = App.chapters[k]; if (c.lessons.length) return { ch: c, l: c.lessons[c.lessons.length - 1] }; }
    return null;
  }
  const lessonHref = (ch, l) => `#/l/${ch.id}/${l.id}`;

  function finish(container) {
    const { chapter: ch, lesson: l } = ctx; if (!ch || !l) return;
    const key = lessonKey(ch, l);
    const first = !state.done[key];
    state.done[key] = Date.now(); save();
    if (first) addXP(20, container.lastElementChild || container);
    updateTop(); Sound.play('win'); Confetti.run();
    const nx = nextLessonOf(ch, l);
    const chapterDone = ch.lessons.every((x) => isDone(ch, x));
    const card = h('div', { class: 'finish-card card pop-in' },
      mascot({ size: 96, mood: 'love', wave: true }),
      h('h2', {}, pick(['دمت گرم یاسین! 🔥', 'ایول داداش، عالی بود! ⚡', 'عالی پیش رفتی مهندس! 🏆', 'تمومش کردی، دمت گرم! 🚀'])),
      h('p', {}, chapterDone ? `کل مرحلهٔ «${ch.title}» با موفقیت تموم شد و یه ستارهٔ کامل گرفتی ⭐` : `درس «${l.title}» تموم شد و به کلکسیونت اضافه شد ⭐`),
      h('div', { class: 'row center' },
        nx ? h('a', { class: 'btn primary big', href: lessonHref(nx.ch, nx.l) }, 'درس بعدی: ' + nx.l.title + ' ←') : null,
        h('a', { class: 'btn good', href: '#/studio' }, '🔬 تمرین در استودیو'),
        h('a', { class: 'btn ghost', href: '#/' }, '🗺️ مسیر یادگیری')));
    container.appendChild(card);
    setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
  }

  /* ---------------- Kit API ---------------- */
  function countDone() { return Object.keys(state.done).filter((k) => { const [c, l] = k.split('/'); return App.byId[c] && App.byId[c].lessons.some((x) => x.id === l); }).length; }
  function totalLessons() { return App.chapters.reduce((s, c) => s + c.lessons.length, 0); }

  const kit = {
    h, svg, fa, sleep, rand, randInt, pick, clamp, lerp, shuffle,
    say, mascot, teacher, btn, slider, img, tryReal, quiz, quizSet, flow, canvas, toast, copy,
    sound: (n) => Sound.play(n), confetti: (n) => Confetti.run(n), xp: addXP,
    finish: (el) => finish(el || $('.stage')),
    stats: () => ({ done: countDone(), total: totalLessons(), xp: state.xp }),
    onCleanup, interval, timeout, loop, listen,
    store: { get: (k, d) => (k in state.data ? state.data[k] : d), set: (k, v) => { state.data[k] = v; save(); } },
    get chapter() { return ctx.chapter; }, get lesson() { return ctx.lesson; },
    go: (hash) => { location.hash = hash; }
  };
  App.kit = kit;

  /* ---------------- Registration ---------------- */
  App.registerChapter = function (ch) {
    if (App.byId[ch.id]) return;
    ch.lessons = ch.lessons || [];
    App.chapters.push(ch); App.byId[ch.id] = ch;
    App.chapters.sort((a, b) => a.num - b.num);
  };

  /* ---------------- Views ---------------- */
  function firstUndone() {
    for (const ch of App.chapters) for (const l of ch.lessons) if (!isDone(ch, l)) return { ch, l };
    return null;
  }

  function renderMap(app) {
    const done = countDone(), total = totalLessons(), pct = total ? Math.round((done / total) * 100) : 0;
    const nx = firstUndone();

    const hero = h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('div', { class: 'eyebrow' }, '⚡ آکادمی و استودیوی ساخت واقعی هوش مصنوعی'),
        h('h1', {}, 'سلام یاسین! آماده‌ای ', h('span', { class: 'grad' }, 'مغز هوش مصنوعی'), ' رو باز کنیم؟'),
        h('p', { class: 'lead' }, 'من احمدرضام. قراره مثل دو تا مهندس هم‌تیمی، قدم به قدم از صفر و یک و ساخت کامپیوتر بریم جلو تا خودت همین‌جا مدل هوش مصنوعی بسازی، آموزشش بدی و زنده‌زنده تستش کنی.'),
        h('div', { class: 'progress-wrap' },
          h('div', { class: 'progress' }, h('i', { style: `width:${pct}%` })),
          h('span', {}, `${fa(done)} از ${fa(total)} درس • ${fa(pct)}٪`)),
        h('div', { class: 'row' },
          nx ? h('a', { class: 'btn primary big', href: lessonHref(nx.ch, nx.l) }, done ? '▶ ادامه: ' + nx.l.title : '▶ شروع مسیر یادگیری') : h('a', { class: 'btn good big', href: '#/c/final' }, '🏆 همه رو تموم کردی!'),
          h('a', { class: 'btn good big', href: '#/studio' }, '🔬 ورود به استودیو ساخت واقعی'))),
      h('div', { class: 'hero-art' }, img('hero.jpg', 'آکادمی یاسین', '🚀', 'hero-img')));

    const studioBanner = h('section', { class: 'studio-banner' },
      h('div', {},
        h('h2', {}, '🎬 پروژهٔ ویژهٔ مدرسه یاسین: فیلم سفر در زمان با هوش مصنوعی!'),
        h('p', {}, 'فیلم نمونهٔ آماده + موتور کارگردانی با عکس واقعی یاسین + پرامپت‌های دقیق Veo 3.1 و Google Flow + آموزش ساخت هوش مصنوعیِ فیلم‌ساز!')),
      h('div', { class: 'row' },
        h('a', { class: 'btn big', href: '#/movie' }, '🎬 ورود به کارگاه فیلم ماشین زمان'),
        h('a', { class: 'btn', href: '#/studio' }, '🔬 ۶ استودیو'),
        h('a', { class: 'btn', href: '#/duel' }, '🏆 دوئل با بابا'),
        h('a', { class: 'btn', href: '#/teacher' }, '🎛️ اتاق فرمان')));

    app.append(hero, studioBanner);

    TRACKS.forEach((tr) => {
      const chs = tr.ids.map((id) => App.byId[id]).filter(Boolean);
      if (!chs.length) return;
      const trDone = chs.reduce((s, c) => s + c.lessons.filter((l) => isDone(c, l)).length, 0);
      const trTot = chs.reduce((s, c) => s + c.lessons.length, 0);
      const sec = h('section', { class: 'track-sec' },
        h('div', { class: 'track-head' },
          h('h2', {}, h('span', {}, tr.emoji), h('span', {}, tr.title)),
          h('span', { class: 'track-badge' }, `${fa(trDone)} از ${fa(trTot)} درس`)),
        h('p', { class: 'muted small', style: 'margin-top:-6px;margin-bottom:14px' }, tr.desc),
        h('div', { class: 'track-grid' }, chs.map((ch) => {
          const dn = ch.lessons.filter((l) => isDone(ch, l)).length;
          const complete = ch.lessons.length && dn === ch.lessons.length;
          const isNext = nx && nx.ch === ch;
          return h('a', { class: 'ch-card' + (complete ? ' complete' : '') + (isNext ? ' next' : ''), href: '#/c/' + ch.id, style: `--c:${ch.color || 'var(--accent)'}` },
            img(ch.cover || 'none.png', ch.title, ch.emoji, 'ch-thumb'),
            h('div', { class: 'ch-info' },
              h('div', { class: 'stop-num' }, (ch.num === 0 ? 'شروع' : 'مرحله ' + fa(ch.num)) + (complete ? ' • ⭐ تکمیل' : isNext ? ' • 👈 نوبت اینه' : '')),
              h('h3', {}, ch.emoji + ' ' + ch.title),
              h('p', {}, ch.subtitle || ''),
              h('div', { class: 'dots' }, ch.lessons.map((l) => h('i', { class: isDone(ch, l) ? 'on' : '' })))));
        })));
      app.append(sec);
    });

    app.append(h('footer', { class: 'foot' }, 'ساخته شده با ❤️ توسط احمدرضا برای یاسین • ',
      h('button', { type: 'button', class: 'linklike', onclick: () => { if (confirm('همهٔ ستاره‌ها و امتیازها پاک بشه و از اول شروع کنیم؟')) App.resetProgress(); } }, 'شروع دوباره از صفر')));
  }

  function renderChapter(app, ch) {
    const nx = ch.lessons.find((l) => !isDone(ch, l)) || ch.lessons[0];
    app.append(
      h('nav', { class: 'crumbs' }, h('a', { href: '#/' }, '🗺️ مسیر یادگیری'), ' › ', h('span', {}, ch.title)),
      h('section', { class: 'chapter-hero', style: `--c:${ch.color || 'var(--accent)'}` },
        img(ch.cover || 'none.png', ch.title, ch.emoji, 'chapter-img'),
        h('div', {},
          h('div', { class: 'stop-num' }, ch.num === 0 ? 'شروع' : 'مرحله ' + fa(ch.num)),
          h('h1', {}, ch.emoji + ' ' + ch.title),
          ch.intro ? say(ch.intro) : h('p', { class: 'lead' }, ch.subtitle || ''),
          h('div', { class: 'row' },
            nx ? h('a', { class: 'btn primary big', href: lessonHref(ch, nx) }, '▶ شروع: ' + nx.title) : null,
            h('a', { class: 'btn ghost', href: '#/studio' }, '🔬 رفتن به استودیو')))),
      h('div', { class: 'lesson-list' }, ch.lessons.map((l, i) =>
        h('a', { class: 'lesson-item' + (isDone(ch, l) ? ' done' : ''), href: lessonHref(ch, l), style: `--c:${ch.color || 'var(--accent)'}` },
          h('span', { class: 'li-num' }, isDone(ch, l) ? '⭐' : fa(i + 1)),
          h('span', { class: 'li-emoji' }, l.emoji || '📘'),
          h('span', { class: 'li-title' }, l.title, l.desc ? h('small', {}, l.desc) : null),
          h('span', { class: 'li-go' }, '←')))));
  }

  function renderLesson(app, ch, l) {
    ctx = { chapter: ch, lesson: l };
    state.last = lessonKey(ch, l); save();
    const pv = prevLessonOf(ch, l), nx = nextLessonOf(ch, l);
    const stage = h('div', { class: 'stage' });
    app.append(
      h('nav', { class: 'crumbs' }, h('a', { href: '#/' }, '🗺️ مسیر یادگیری'), ' › ', h('a', { href: '#/c/' + ch.id }, ch.emoji + ' ' + ch.title), ' › ', h('span', {}, l.title)),
      h('header', { class: 'lesson-head', style: `--c:${ch.color || 'var(--accent)'}` },
        h('div', { class: 'lesson-emoji' }, l.emoji || ch.emoji),
        h('div', { class: 'lesson-titles' },
          h('div', { class: 'stop-num' }, (ch.num === 0 ? 'شروع' : 'مرحله ' + fa(ch.num)) + ' • درس ' + fa(ch.lessons.indexOf(l) + 1) + ' از ' + fa(ch.lessons.length)),
          h('h1', {}, l.title)),
        h('div', { class: 'lesson-dots' }, ch.lessons.map((x) => h('a', { href: lessonHref(ch, x), class: (x === l ? 'cur ' : '') + (isDone(ch, x) ? 'on' : ''), title: x.title })))),
      stage,
      h('nav', { class: 'lesson-nav' },
        pv ? h('a', { class: 'btn ghost', href: lessonHref(pv.ch, pv.l) }, '→ درس قبلی') : h('span'),
        h('a', { class: 'btn ghost', href: '#/c/' + ch.id }, '📚 فهرست این مرحله'),
        nx ? h('a', { class: 'btn ghost', href: lessonHref(nx.ch, nx.l) }, 'درس بعدی ←') : h('span')));
    document.title = l.title + ' • آکادمی هوش مصنوعی یاسین';
    try { l.render(stage, kit); }
    catch (e) { console.error(e); stage.append(h('div', { class: 'note bad' }, 'خطایی توی این درس پیش اومد: ' + e.message)); }
  }

  /* ---------------- Router ---------------- */
  function route() {
    runCleanups();
    ctx = { chapter: null, lesson: null };
    const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean);
    const app = $('#app'); app.innerHTML = '';
    window.scrollTo(0, 0);
    document.title = 'آکادمی هوش مصنوعی یاسین ⚡';
    const top = parts[0] || '';
    const isShow = top === 'show';
    App.showMode = isShow;
    document.body.classList.toggle('show-mode', isShow);
    const activeNav = isShow ? '' : (top || 'map');
    ['map', 'movie', 'studio', 'duel', 'secret', 'teacher'].forEach((k) => {
      const el = $(k === 'teacher' ? '#nav-teacher-cockpit' : '#nav-' + k);
      if (el) el.classList.toggle('active', activeNav === k || (k === 'map' && (top === 'c' || top === 'l' || top === '')));
    });

    if (top === 'studio' && typeof App.studioRenderer === 'function') {
      App.studioRenderer(app, kit, parts[1] || 'binary');
    } else if (top === 'movie' && typeof App.movieRenderer === 'function') {
      App.movieRenderer(app, kit, parts[1] || 'watch');
    } else if (top === 'teacher' && typeof App.teacherRenderer === 'function') {
      App.teacherRenderer(app, kit);
    } else if ((top === 'join' || top === 'y') && typeof App.joinRenderer === 'function') {
      App.joinRenderer(app, kit, parts[1] || '');
    } else if (top === 'duel' && typeof App.duelRenderer === 'function') {
      App.duelRenderer(app, kit);
    } else if (top === 'secret' && typeof App.secretRenderer === 'function') {
      App.secretRenderer(app, kit, parts.slice(1).join('/'));
    } else if (isShow) {
      const sub = parts[1] || '';
      if (sub === 'c' && App.byId[parts[2]]) renderChapter(app, App.byId[parts[2]]);
      else if (sub === 'l' && App.byId[parts[2]]) {
        const ch = App.byId[parts[2]]; const l = ch.lessons.find((x) => x.id === parts[3]);
        l ? renderLesson(app, ch, l) : renderChapter(app, ch);
      } else if (sub === 'studio' && typeof App.studioRenderer === 'function') {
        App.studioRenderer(app, kit, parts[2] || 'binary');
      } else if (sub === 'movie' && typeof App.movieRenderer === 'function') {
        App.movieRenderer(app, kit, parts[2] || 'watch');
      } else if (sub === 'duel' && typeof App.duelRenderer === 'function') {
        App.duelRenderer(app, kit);
      } else if (sub === 'secret' && typeof App.secretRenderer === 'function') {
        App.secretRenderer(app, kit, parts.slice(2).join('/'));
      } else {
        renderMap(app);
      }
    } else if (top === 'c' && App.byId[parts[1]]) {
      renderChapter(app, App.byId[parts[1]]);
    } else if (top === 'l' && App.byId[parts[1]]) {
      const ch = App.byId[parts[1]]; const l = ch.lessons.find((x) => x.id === parts[2]);
      l ? renderLesson(app, ch, l) : renderChapter(app, ch);
    } else {
      renderMap(app);
    }
    updateTop();
    document.dispatchEvent(new CustomEvent('app:route', { detail: { hash: location.hash || '#/', parts } }));
  }

  /* ---------------- Top bar ---------------- */
  function updateTop() {
    const s = $('#stat-stars b'), x = $('#stat-xp b');
    if (s) s.textContent = fa(countDone());
    if (x) x.textContent = fa(state.xp);
    if ($('#btn-sound')) $('#btn-sound').textContent = state.sound ? '🔊' : '🔇';
    document.body.classList.toggle('teacher', !!state.teacher);
    if ($('#btn-teacher')) $('#btn-teacher').classList.toggle('on', !!state.teacher);
  }
  function applyTheme() {
    document.body.dataset.theme = state.theme;
    document.documentElement.style.fontSize = (ZOOMS[state.zoom] || 1) * 100 + '%';
    document.dispatchEvent(new CustomEvent('app:theme', { detail: state.theme }));
  }

  /* ---------------- Background stars (only in dark space theme) ---------------- */
  function startStars() {
    const cv = $('#bg-stars'); if (!cv) return;
    const c = cv.getContext('2d');
    let W, H, stars = [];
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resize = () => {
      W = cv.width = innerWidth; H = cv.height = innerHeight;
      stars = Array.from({ length: Math.round((W * H) / 10000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + 0.3, p: Math.random() * 6.28, s: Math.random() * 0.02 + 0.005, v: Math.random() * 0.14 + 0.02 }));
    };
    resize(); addEventListener('resize', resize);
    let lastT = 0;
    const draw = (t) => {
      requestAnimationFrame(draw);
      if (t - lastT < 45) return; lastT = t;
      c.clearRect(0, 0, W, H);
      if (document.body.dataset.theme !== 'space') return;
      for (const s of stars) {
        if (!reduce) { s.p += s.s * 2; s.y -= s.v; if (s.y < 0) s.y = H; }
        c.globalAlpha = 0.35 + Math.sin(s.p) * 0.35;
        c.fillStyle = '#c8dcff'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.283); c.fill();
      }
      c.globalAlpha = 1;
    };
    requestAnimationFrame(draw);
  }

  /* ---------------- Start ---------------- */
  App.start = function () {
    applyTheme(); startStars();
    $('#btn-theme').onclick = () => {
      const i = THEMES.findIndex((t) => t.id === state.theme);
      const t = THEMES[(i + 1) % THEMES.length]; state.theme = t.id; save(); applyTheme(); Sound.play('magic'); toast('تم: ' + t.name);
    };
    $('#btn-sound').onclick = () => { state.sound = !state.sound; save(); updateTop(); Sound.play('pop'); toast(state.sound ? 'صدا روشن شد 🔊' : 'صدا خاموش شد 🔇'); };
    $('#btn-teacher').onclick = () => { state.teacher = !state.teacher; save(); updateTop(); toast(state.teacher ? '🎓 حالت معلم روشن شد: نکته‌های مخصوص احمدرضا نمایش داده می‌شه' : 'حالت معلم خاموش شد'); };
    $('#btn-zoom').onclick = () => { state.zoom = (state.zoom + 1) % ZOOMS.length; save(); applyTheme(); toast('اندازهٔ متن: ' + fa(Math.round(ZOOMS[state.zoom] * 100)) + '٪'); };
    $('#btn-full').onclick = toggleFull;
    addEventListener('keydown', (e) => {
      if (/input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 't' || e.key === 'T' || e.key === 'ف') $('#btn-teacher').click();
      if (e.key === 'f' || e.key === 'F' || e.key === 'ب') toggleFull();
    });
    addEventListener('hashchange', route);
    route();
  };
  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => { });
    else document.exitFullscreen && document.exitFullscreen();
  }
})();

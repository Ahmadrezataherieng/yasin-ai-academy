/* =========================================================
   آکادمی هوش مصنوعی یاسین — استودیو ساخت و آزمایشگاه واقعی (v2)
   6 Real Interactive Studios:
   1. binary  — سخت‌افزار، باینری، گیت‌های منطقی و CPU
   2. ml      — ساخت مدل هوش مصنوعی (نقاشی + دوربین زنده)
   3. neural  — شبکه عصبی زنده (Backprop) + هزارتوی Q-Learning
   4. chatbot — سازندهٔ چت‌بات اختصاصی + مدل زبانی کوچک
   5. vision  — بینایی، ذره‌بین پیکسل، فیلتر کانولوشن ۳×۳ و Diffusion
   6. code    — بازی‌ساز زنده (iframe) + شبیه‌ساز ایجنت واقعی
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Scoped Studio Styles (.st-*) ---------- */
  function injectStyles() {
    if (document.getElementById('css-studio')) return;
    const style = document.createElement('style');
    style.id = 'css-studio';
    style.textContent = `
      .st-wrap { display: flex; flex-direction: column; gap: 16px; }
      .st-hero {
        display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
        padding: 20px 24px; border-radius: 24px;
        background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 10%, var(--card-solid)), color-mix(in srgb, var(--accent2) 8%, var(--card-solid)));
        border: 1.5px solid var(--card-border); box-shadow: var(--shadow);
      }
      .st-hero h1 { margin: 0 0 4px; font-size: clamp(1.45rem, 2.8vw, 2rem); }
      .st-hero p { margin: 0; color: var(--muted); font-size: .98rem; }

      .st-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
      .st-tab {
        display: inline-flex; align-items: center; gap: 7px; padding: 10px 15px; border-radius: 15px;
        border: 1.5px solid var(--card-border); background: var(--card-solid); color: var(--text);
        cursor: pointer; font-weight: 800; font-size: .93rem;
        transition: transform .15s, border-color .2s, background .2s, color .2s, box-shadow .2s;
      }
      .st-tab:hover { transform: translateY(-2px); border-color: var(--accent); }
      .st-tab.active {
        background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; border-color: transparent;
        box-shadow: 0 8px 20px color-mix(in srgb, var(--accent) 30%, transparent);
      }

      .st-subtabs {
        display: inline-flex; flex-wrap: wrap; gap: 6px; padding: 6px; border-radius: 16px;
        background: var(--chip); border: 1px solid var(--card-border); margin-bottom: 14px;
      }
      .st-subtab {
        border: 0; background: transparent; color: var(--muted); font-weight: 800; font-size: .92rem;
        padding: 8px 15px; border-radius: 12px; cursor: pointer; transition: background .2s, color .2s, box-shadow .2s;
      }
      .st-subtab:hover { color: var(--text); }
      .st-subtab.active {
        background: var(--card-solid); color: var(--accent);
        box-shadow: 0 3px 10px rgba(20, 40, 100, .08);
      }

      .st-panel {
        background: var(--card); border: 1.5px solid var(--card-border); border-radius: 24px;
        padding: clamp(16px, 2.5vw, 26px); box-shadow: var(--shadow);
      }
      .st-box {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 18px;
        padding: 16px; box-shadow: 0 4px 14px rgba(20, 40, 100, .04);
      }
      .st-split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 18px; align-items: start; }
      .st-split-eq { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; align-items: start; }
      @media (max-width: 820px) { .st-split, .st-split-eq { grid-template-columns: 1fr; } }

      .st-title-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
      .st-title-row h3 { margin: 0; }
      .st-pill-row { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; }

      /* Binary switches */
      .st-bits { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; direction: ltr; margin: 14px 0; }
      .st-bit {
        width: 72px; padding: 10px 6px; border-radius: 16px; cursor: pointer; user-select: none;
        background: var(--chip); border: 2px solid var(--card-border); text-align: center;
        display: flex; flex-direction: column; align-items: center; gap: 4px;
        transition: transform .14s, background .2s, border-color .2s, box-shadow .2s;
      }
      .st-bit.compact { width: 58px; padding: 8px 4px; }
      .st-bit:hover { transform: translateY(-2px); border-color: var(--accent); }
      .st-bit .st-bit-w { font-size: .78rem; font-weight: 800; color: var(--muted); }
      .st-bit .st-bit-bulb {
        width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center;
        background: color-mix(in srgb, var(--muted) 18%, var(--card-solid)); font-size: 1rem;
        transition: background .2s, box-shadow .2s, transform .2s;
      }
      .st-bit .st-bit-v { font-family: ui-monospace, Consolas, monospace; font-weight: 900; font-size: 1.15rem; }
      .st-bit.on {
        background: color-mix(in srgb, var(--warn) 14%, var(--card-solid));
        border-color: var(--warn);
        box-shadow: 0 6px 18px color-mix(in srgb, var(--warn) 26%, transparent);
      }
      .st-bit.on .st-bit-bulb {
        background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #fff;
        box-shadow: 0 0 16px rgba(245, 158, 11, .65); transform: scale(1.08);
      }
      .st-bit.on .st-bit-v { color: var(--accent); }

      .st-readout-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 12px 0; }
      .st-metric {
        background: var(--input); border: 1px solid var(--card-border); border-radius: 14px;
        padding: 10px 14px; text-align: center;
      }
      .st-metric small { display: block; color: var(--muted); font-weight: 700; font-size: .8rem; }
      .st-metric b { font-size: 1.25rem; color: var(--accent); word-break: break-all; }

      .st-formula {
        background: color-mix(in srgb, var(--accent) 8%, var(--card-solid));
        border: 1.5px solid color-mix(in srgb, var(--accent) 30%, transparent);
        border-radius: 14px; padding: 11px 16px; text-align: center; font-weight: 800;
        font-family: ui-monospace, Consolas, monospace; direction: ltr; font-size: 1.04rem; margin: 10px 0;
      }

      /* Logic gates */
      .st-circuit-svg {
        width: 100%; height: auto; display: block; border-radius: 16px;
        background: var(--input); border: 1.5px solid var(--card-border);
      }
      .st-wire-on { stroke-dasharray: 10 6; animation: stFlow .7s linear infinite; }
      @keyframes stFlow { to { stroke-dashoffset: -16; } }
      .st-table { width: 100%; border-collapse: collapse; font-size: .92rem; margin-top: 8px; }
      .st-table th, .st-table td { padding: 8px 10px; text-align: center; border-bottom: 1px solid var(--card-border); }
      .st-table th { background: var(--chip); font-weight: 800; color: var(--muted); }
      .st-table tr.st-row-btn { cursor: pointer; transition: background .15s; }
      .st-table tr.st-row-btn:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); }
      .st-table tr.active { background: color-mix(in srgb, var(--good) 18%, var(--card-solid)); font-weight: 900; }

      /* Mini CPU */
      .st-cpu-regs { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; margin-bottom: 12px; }
      .st-reg {
        background: var(--input); border: 2px solid var(--card-border); border-radius: 14px;
        padding: 10px; text-align: center; transition: border-color .2s, box-shadow .2s;
      }
      .st-reg.glow-on { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 20%, transparent); }
      .st-reg small { display: block; font-size: .78rem; color: var(--muted); font-weight: 800; }
      .st-reg b { font-size: 1.4rem; color: var(--text); }
      .st-cpu-line {
        display: grid; grid-template-columns: 32px 1fr 90px; gap: 8px; align-items: center;
        padding: 7px 10px; border-radius: 12px; border: 1.5px solid var(--card-border);
        background: var(--card-solid); margin-bottom: 6px; transition: border-color .2s, background .2s;
      }
      .st-cpu-line.active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 10%, var(--card-solid)); }
      .st-cpu-line select, .st-cpu-line input { padding: 5px 8px; font-size: .88rem; border-radius: 9px; }
      .st-stage-pills { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
      .st-stage {
        flex: 1; min-width: 110px; text-align: center; padding: 8px 10px; border-radius: 12px;
        background: var(--chip); border: 1.5px solid var(--card-border); font-weight: 800; font-size: .86rem; color: var(--muted);
      }
      .st-stage.on { background: color-mix(in srgb, var(--good) 16%, var(--card-solid)); border-color: var(--good); color: var(--text); }

      /* ML Studio */
      .st-draw-pad {
        display: block; width: 240px; height: 240px; margin: 0 auto; border-radius: 18px;
        background: #ffffff; border: 2.5px solid var(--accent); cursor: crosshair; touch-action: none;
        box-shadow: 0 8px 22px rgba(37, 99, 235, .12);
      }
      .st-cls-card {
        background: var(--card-solid); border: 2px solid var(--card-border); border-radius: 16px;
        padding: 12px; margin-bottom: 10px; transition: border-color .2s;
      }
      .st-cls-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
      .st-cls-dot { width: 14px; height: 14px; border-radius: 50%; flex: none; }
      .st-cls-head input { padding: 6px 10px; font-weight: 800; font-size: .95rem; }
      .st-thumbs { display: flex; gap: 6px; flex-wrap: wrap; min-height: 36px; align-items: center; margin-top: 8px; }
      .st-thumb {
        width: 36px; height: 36px; border-radius: 8px; border: 1.5px solid var(--card-border);
        background: #fff; cursor: pointer; object-fit: cover; transition: transform .15s, border-color .15s;
      }
      .st-thumb:hover { transform: scale(1.12); border-color: var(--bad); }

      .st-bar-row { display: grid; grid-template-columns: 110px 1fr 48px; gap: 10px; align-items: center; margin: 7px 0; font-weight: 800; font-size: .92rem; }
      .st-bar-track { height: 14px; border-radius: 999px; background: var(--chip); overflow: hidden; border: 1px solid var(--card-border); }
      .st-bar-fill { height: 100%; border-radius: 999px; transition: width .35s var(--ease); }

      .st-video-box {
        position: relative; width: 100%; max-width: 320px; aspect-ratio: 4/3; margin: 0 auto;
        border-radius: 18px; overflow: hidden; border: 2px solid var(--accent); background: #0f172a;
        display: grid; place-items: center; color: #e2e8f0;
      }
      .st-video-box video, .st-video-box canvas { width: 100%; height: 100%; object-fit: cover; display: block; }

      /* Neural & Q-Learning */
      .st-nn-cv {
        display: block; width: 100%; max-width: 280px; aspect-ratio: 1; margin: 0 auto;
        border-radius: 16px; border: 2px solid var(--card-border); cursor: crosshair; touch-action: none;
      }
      .st-loss-cv {
        display: block; width: 100%; height: 96px; border-radius: 12px;
        background: var(--input); border: 1px solid var(--card-border); margin-top: 8px;
      }
      .st-neurons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
      .st-neuron {
        display: flex; flex-direction: column; align-items: center; padding: 6px 10px; border-radius: 12px;
        background: var(--chip); border: 1.5px solid var(--card-border); min-width: 64px; font-size: .8rem; font-weight: 800;
      }
      .st-neuron-dot { width: 22px; height: 22px; border-radius: 50%; margin: 3px 0; border: 2px solid var(--card-solid); }

      .st-maze {
        display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px;
        max-width: 390px; margin: 12px auto; direction: ltr;
      }
      .st-cell {
        aspect-ratio: 1; border-radius: 12px; border: 2px solid var(--card-border);
        background: var(--card-solid); display: flex; flex-direction: column; align-items: center; justify-content: center;
        cursor: pointer; user-select: none; position: relative; font-weight: 900;
        transition: transform .12s, background .2s, border-color .2s;
      }
      .st-cell:hover { transform: scale(1.04); border-color: var(--accent); }
      .st-cell.wall { background: #334155; border-color: #1e293b; color: #fff; }
      .st-cell.trap { background: color-mix(in srgb, var(--bad) 18%, var(--card-solid)); border-color: var(--bad); }
      .st-cell.goal { background: color-mix(in srgb, var(--good) 20%, var(--card-solid)); border-color: var(--good); }
      .st-cell.start { background: color-mix(in srgb, var(--accent) 16%, var(--card-solid)); border-color: var(--accent); }
      .st-cell.path { box-shadow: inset 0 0 0 3px var(--warn); }
      .st-cell-arrow { font-size: 1.1rem; line-height: 1; color: var(--accent); }
      .st-cell-q { font-size: .65rem; color: var(--muted); font-family: ui-monospace, Consolas, monospace; }

      /* Chatbot & LLM */
      .st-chat-log {
        height: 310px; overflow-y: auto; padding: 12px; border-radius: 16px;
        background: var(--input); border: 1.5px solid var(--card-border);
        display: flex; flex-direction: column; gap: 10px;
      }
      .st-msg { max-width: 88%; padding: 10px 14px; border-radius: 16px; font-size: .95rem; line-height: 1.7; }
      .st-msg.user { align-self: flex-start; background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; border-top-right-radius: 4px; }
      .st-msg.bot { align-self: flex-end; background: var(--card-solid); border: 1.5px solid var(--card-border); border-top-left-radius: 4px; }
      .st-xray {
        margin-top: 6px; padding: 6px 10px; border-radius: 10px; font-size: .79rem; font-weight: 700;
        background: color-mix(in srgb, var(--accent3) 12%, var(--card-solid));
        border: 1px dashed color-mix(in srgb, var(--accent3) 50%, transparent); color: var(--text);
      }
      .st-kb-item {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 8px;
        padding: 9px 12px; border-radius: 12px; background: var(--input); border: 1px solid var(--card-border); margin-bottom: 7px; font-size: .88rem;
      }
      .st-tok-wrap { display: flex; flex-wrap: wrap; gap: 6px; padding: 12px; border-radius: 14px; background: var(--input); border: 1px solid var(--card-border); min-height: 54px; }
      .st-tok {
        display: inline-flex; flex-direction: column; align-items: center; padding: 4px 10px; border-radius: 10px;
        font-weight: 800; font-size: .9rem; border: 1.5px solid transparent;
      }
      .st-tok small { font-size: .68rem; opacity: .75; font-family: ui-monospace, Consolas, monospace; }

      /* Vision */
      .st-vis-cv {
        display: block; width: 224px; height: 224px; margin: 0 auto; border-radius: 16px;
        border: 2px solid var(--card-border); background: #fff; image-rendering: pixelated; touch-action: none;
      }
      .st-kernel { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; max-width: 240px; margin: 10px auto; direction: ltr; }
      .st-kernel input { text-align: center; font-weight: 900; padding: 8px 4px; font-family: ui-monospace, Consolas, monospace; }
      .st-swatch { width: 28px; height: 28px; border-radius: 8px; border: 2px solid var(--card-border); display: inline-block; vertical-align: middle; }

      /* Code & Game Studio */
      .st-code-view {
        background: #0f172a; color: #e2e8f0; border-radius: 16px; padding: 14px;
        font-family: ui-monospace, Consolas, 'Courier New', monospace; font-size: .83rem; line-height: 1.7;
        direction: ltr; text-align: left; overflow-x: auto; border: 1.5px solid #334155;
      }
      .st-code-line { padding: 1px 8px; border-radius: 6px; transition: background .35s; white-space: pre; }
      .st-code-line.hl { background: rgba(251, 191, 36, .28); }
      .st-kw { color: #93c5fd; font-weight: 700; }
      .st-num { color: #fbbf24; }
      .st-str { color: #6ee7b7; }
      .st-cm { color: #94a3b8; }
      .st-iframe {
        width: 100%; height: 390px; border: 2px solid var(--accent); border-radius: 18px;
        background: #0f172a; display: block;
      }

      /* Agent Trace */
      .st-trace-step {
        display: flex; gap: 12px; align-items: flex-start; padding: 12px 14px; border-radius: 15px;
        background: var(--card-solid); border: 1.5px solid var(--card-border); margin-bottom: 10px;
      }
      .st-trace-step.done { border-color: var(--good); background: color-mix(in srgb, var(--good) 7%, var(--card-solid)); }
      .st-trace-icon { font-size: 1.5rem; flex: none; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--chip); }
    `;
    document.head.appendChild(style);
  }

  /* =========================================================
     Main Studio Renderer
     ========================================================= */
  App.studioRenderer = function (app, kit, initialTab) {
    injectStyles();
    const { h, btn, fa } = kit;

    const TABS = [
      { id: 'binary', icon: '⚡', label: 'سخت‌افزار و باینری', render: renderBinaryTab },
      { id: 'ml', icon: '🧪', label: 'ساخت مدل هوش مصنوعی', render: renderMLTab },
      { id: 'neural', icon: '🧠', label: 'شبکه عصبی و هزارتو', render: renderNeuralTab },
      { id: 'chatbot', icon: '💬', label: 'چت‌بات و مدل زبانی', render: renderChatbotTab },
      { id: 'vision', icon: '👁️', label: 'بینایی و پردازش تصویر', render: renderVisionTab },
      { id: 'code', icon: '👨‍💻', label: 'کدنویسی، بازی‌ساز و ایجنت', render: renderCodeTab }
    ];

    let tabCleanups = [];
    function runTabCleanups() {
      for (const fn of tabCleanups) {
        try { fn(); } catch (e) { /* ignore */ }
      }
      tabCleanups = [];
    }
    kit.onCleanup(runTabCleanups);

    function makeLocalKit() {
      const reg = (fn) => { tabCleanups.push(fn); };
      return Object.assign({}, kit, {
        onCleanup: reg,
        interval(fn, ms) { const id = setInterval(fn, ms); reg(() => clearInterval(id)); return id; },
        timeout(fn, ms) { const id = setTimeout(fn, ms); reg(() => clearTimeout(id)); return id; },
        loop(fn) {
          let id = 0, last = performance.now(), stopped = false;
          const step = (t) => {
            if (stopped) return;
            const dt = Math.min(0.05, (t - last) / 1000);
            last = t;
            if (fn(dt, t) === false) return;
            id = requestAnimationFrame(step);
          };
          id = requestAnimationFrame(step);
          const stop = () => { stopped = true; cancelAnimationFrame(id); };
          reg(stop);
          return stop;
        },
        listen(target, evt, fn, opt) {
          target.addEventListener(evt, fn, opt);
          reg(() => target.removeEventListener(evt, fn, opt));
        }
      });
    }

    const wrap = h('div', { class: 'st-wrap pop-in' });
    const hero = h('section', { class: 'st-hero' },
      h('div', {},
        h('div', { class: 'eyebrow' }, '🔬 آزمایشگاه تعاملی و بدون تقلب'),
        h('h1', {}, 'استودیو ساخت و آزمایشگاه واقعی یاسین'),
        h('p', {}, 'اینجا همون ابزارهاییه که مهندسای واقعی باهاش کار می‌کنن — از صفر و یک و پردازنده تا ساخت مدل هوش مصنوعی و بازی زنده!')),
      h('a', { class: 'btn ghost', href: '#/' }, '🗺️ برگشت به مسیر یادگیری'));

    const tabsBar = h('div', { class: 'st-tabs', role: 'tablist' });
    const body = h('div', { class: 'st-panel' });
    const tabBtns = {};

    let activeId = TABS.some((t) => t.id === initialTab) ? initialTab : 'binary';

    function openTab(id, updateHash) {
      const def = TABS.find((t) => t.id === id) || TABS[0];
      activeId = def.id;
      runTabCleanups();
      Object.keys(tabBtns).forEach((k) => tabBtns[k].classList.toggle('active', k === def.id));
      if (updateHash && history && history.replaceState) {
        history.replaceState(null, '', '#/studio/' + def.id);
      }
      document.title = def.label + ' • استودیو یاسین';
      body.innerHTML = '';
      const tkit = makeLocalKit();
      try {
        def.render(body, tkit);
      } catch (e) {
        console.error(e);
        body.append(h('div', { class: 'note bad' }, 'یه خطا توی بارگذاری این بخش پیش اومد: ' + e.message));
      }
    }

    TABS.forEach((t) => {
      const b = h('button', {
        type: 'button',
        class: 'st-tab',
        onclick: () => { kit.sound('click'); openTab(t.id, true); }
      }, h('span', {}, t.icon), h('span', {}, t.label));
      tabBtns[t.id] = b;
      tabsBar.append(b);
    });

    wrap.append(hero, tabsBar, body);
    app.append(wrap);
    openTab(activeId, false);
  };

  /* Helper for sub-tab pill bars with local cleanup */
  function createSubTabs(container, tkit, items) {
    let subCleanups = [];
    const runSub = () => { for (const f of subCleanups) { try { f(); } catch (e) { } } subCleanups = []; };
    tkit.onCleanup(runSub);

    const makeSubKit = () => {
      const reg = (fn) => subCleanups.push(fn);
      return Object.assign({}, tkit, {
        onCleanup: reg,
        interval(fn, ms) { const id = setInterval(fn, ms); reg(() => clearInterval(id)); return id; },
        timeout(fn, ms) { const id = setTimeout(fn, ms); reg(() => clearTimeout(id)); return id; },
        loop(fn) {
          let id = 0, last = performance.now(), stopped = false;
          const step = (t) => {
            if (stopped) return;
            const dt = Math.min(0.05, (t - last) / 1000); last = t;
            if (fn(dt, t) === false) return;
            id = requestAnimationFrame(step);
          };
          id = requestAnimationFrame(step);
          const stop = () => { stopped = true; cancelAnimationFrame(id); };
          reg(stop); return stop;
        },
        listen(target, evt, fn, opt) {
          target.addEventListener(evt, fn, opt);
          reg(() => target.removeEventListener(evt, fn, opt));
        }
      });
    };

    const bar = tkit.h('div', { class: 'st-subtabs' });
    const stage = tkit.h('div');
    const btns = [];

    function select(idx) {
      runSub();
      btns.forEach((b, i) => b.classList.toggle('active', i === idx));
      stage.innerHTML = '';
      items[idx].render(stage, makeSubKit());
    }

    items.forEach((it, idx) => {
      const b = tkit.h('button', {
        type: 'button',
        class: 'st-subtab',
        onclick: () => { tkit.sound('click'); select(idx); }
      }, it.label);
      btns.push(b);
      bar.append(b);
    });

    container.append(bar, stage);
    select(0);
  }

  /* =========================================================
     TAB 1: ⚡ سخت‌افزار و باینری
     ========================================================= */
  function renderBinaryTab(root, kit) {
    const { h, fa } = kit;
    root.append(kit.say('داداش ببین قضیه از این قراره: کل کامپیوتر، از ماینکرفت گرفته تا هوش مصنوعی، در نهایت روی <b>صفر و یک</b>، <b>گیت‌های منطقی</b> و <b>پردازنده</b> سواره. این ۳ تا ابزار دقیقاً همون موتور زیر کاپوتن!'));

    createSubTabs(root, kit, [
      { label: '💡 آزمایشگاه باینری و واحدها', render: renderBinaryCalc },
      { label: '🔌 گیت‌های منطقی و جمع‌کننده', render: renderLogicGates },
      { label: '🖥️ شبیه‌ساز زندهٔ پردازنده (CPU)', render: renderMiniCPU }
    ]);

    /* ---- 1a: Binary Calculator + Unit Converter + Minecraft/RAM ---- */
    function renderBinaryCalc(el, sk) {
      let bitWidth = 8;
      let val = 82; // 64 + 16 + 2 = 82 ('R')

      const widthBar = h('div', { class: 'st-pill-row' });
      const widths = [
        { w: 4, label: '۴ بیتی (تا ۱۵)' },
        { w: 8, label: '۸ بیتی (تا ۲۵۵)' },
        { w: 12, label: '۱۲ بیتی (تا ۴٬۰۹۵)' },
        { w: 16, label: '۱۶ بیتی (تا ۶۵٬۵۳۵)' }
      ];
      const widthBtns = {};
      widths.forEach((item) => {
        const b = sk.btn(item.label, () => {
          bitWidth = item.w;
          val = val & ((1 << bitWidth) - 1);
          renderSwitches();
          updateAll();
        }, 'ghost small');
        widthBtns[item.w] = b;
        widthBar.append(b);
      });

      const switchesWrap = h('div', { class: 'st-bits' });
      const formulaEl = h('div', { class: 'st-formula' });
      const mDec = h('b'), mBin = h('b', { class: 'mono' }), mHex = h('b', { class: 'mono' }), mAsc = h('b', { class: 'mono' });

      const reverseInput = h('input', {
        type: 'number', min: 0, max: 65535, value: String(val),
        placeholder: 'مثلاً 82 یا 255 یا 4095...',
        oninput: () => {
          let n = parseInt(reverseInput.value, 10);
          if (isNaN(n) || n < 0) n = 0;
          if (n > 65535) n = 65535;
          if (n >= (1 << bitWidth)) {
            if (n < 256) bitWidth = 8;
            else if (n < 4096) bitWidth = 12;
            else bitWidth = 16;
            renderSwitches();
          }
          val = n;
          updateAll(true);
        }
      });

      const presetsRow = h('div', { class: 'st-pill-row', style: 'margin-top:10px' },
        sk.btn('۰ (همه خاموش)', () => setVal(0), 'ghost small'),
        sk.btn('۴۲', () => setVal(42), 'ghost small'),
        sk.btn('۶۴ (استک ماینکرفت ⛏️)', () => setVal(64), 'ghost small'),
        sk.btn('۸۲ (حرف R)', () => setVal(82), 'ghost small'),
        sk.btn('۲۵۵ (حداکثر ۸ بیت)', () => { if (bitWidth < 8) { bitWidth = 8; renderSwitches(); } setVal(255); }, 'ghost small'),
        sk.btn('🎲 عدد شانسی', () => setVal(sk.randInt(1, (1 << bitWidth) - 1)), 'primary small')
      );

      const asciiBtns = h('div', { class: 'st-pill-row', style: 'margin-top:8px' },
        h('span', { class: 'small muted' }, 'حرف بزن ← کد باینریش رو ببین:'),
        ...['Y', 'A', 'S', 'I', 'N'].map((ch) => sk.btn(ch + ' (' + ch.charCodeAt(0) + ')', () => {
          if (bitWidth < 8) { bitWidth = 8; renderSwitches(); }
          setVal(ch.charCodeAt(0));
        }, 'ghost small'))
      );

      function setVal(n) {
        if (n >= (1 << bitWidth)) {
          bitWidth = n < 256 ? 8 : n < 4096 ? 12 : 16;
          renderSwitches();
        }
        val = n;
        sk.sound('pop');
        updateAll();
      }

      let bitEls = [];
      function renderSwitches() {
        Object.keys(widthBtns).forEach((k) => {
          widthBtns[k].className = 'btn small ' + (Number(k) === bitWidth ? 'primary' : 'ghost');
        });
        switchesWrap.innerHTML = '';
        bitEls = [];
        for (let i = bitWidth - 1; i >= 0; i--) {
          const weight = 1 << i;
          const b = h('button', {
            type: 'button',
            class: 'st-bit' + (bitWidth >= 12 ? ' compact' : ''),
            onclick: () => {
              val ^= weight;
              sk.sound((val & weight) ? 'pop' : 'click');
              updateAll();
            }
          },
            h('span', { class: 'st-bit-w' }, weight.toLocaleString('en-US')),
            h('span', { class: 'st-bit-bulb' }, '💡'),
            h('span', { class: 'st-bit-v' }, '0')
          );
          bitEls.push({ bit: i, weight, el: b });
          switchesWrap.append(b);
        }
      }

      function updateAll(skipInput) {
        const parts = [];
        let binStr = '';
        bitEls.forEach((o) => {
          const on = (val & o.weight) !== 0;
          o.el.classList.toggle('on', on);
          o.el.querySelector('.st-bit-v').textContent = on ? '1' : '0';
          o.el.querySelector('.st-bit-bulb').textContent = on ? '⚡' : '○';
          if (on) parts.push(String(o.weight));
          binStr += on ? '1' : '0';
        });
        const groupedBin = binStr.replace(/(.{4})(?=.)/g, '$1 ');
        formulaEl.textContent = parts.length ? `${parts.join(' + ')} = ${val}` : 'همهٔ کلیدها خاموشن ← 0';
        mDec.textContent = fa(val.toLocaleString('en-US'));
        mBin.textContent = groupedBin;
        mHex.textContent = '0x' + val.toString(16).toUpperCase().padStart(Math.ceil(bitWidth / 4), '0');
        if (val >= 32 && val <= 126) {
          mAsc.textContent = `'${String.fromCharCode(val)}' (ASCII)`;
        } else if (val === 10) {
          mAsc.textContent = 'Enter ↵';
        } else {
          mAsc.textContent = val === 0 ? 'NULL (خالی)' : 'خارج از حروف ساده';
        }
        if (!skipInput) reverseInput.value = String(val);
      }

      const mainBox = h('div', { class: 'st-box' },
        h('div', { class: 'st-title-row' }, h('h3', {}, '⚡ کلیدهای باینری (روی هر کلید بزن روشن/خاموش شه)'), widthBar),
        switchesWrap,
        formulaEl,
        h('div', { class: 'st-readout-grid' },
          h('div', { class: 'st-metric' }, h('small', {}, 'عدد ده‌دهی (معمولی)'), mDec),
          h('div', { class: 'st-metric' }, h('small', {}, 'کد باینری (۰ و ۱)'), mBin),
          h('div', { class: 'st-metric' }, h('small', {}, 'هگزادسیمال (Hex)'), mHex),
          h('div', { class: 'st-metric' }, h('small', {}, 'کاراکتر جدول ASCII'), mAsc)
        ),
        h('div', { class: 'st-split-eq', style: 'margin-top:12px' },
          h('div', {},
            h('label', { class: 'small', style: 'font-weight:800;display:block;margin-bottom:5px' }, '🔢 عدد بنویس ← چراغ‌ها خودکار روشن شن!'),
            reverseInput
          ),
          h('div', {}, presetsRow, asciiBtns)
        )
      );

      /* Unit Converter (Bit -> Byte -> KB -> MB -> GB -> TB) */
      const UNITS = [
        { id: 'bit', name: 'بیت (Bit)', bits: 1 },
        { id: 'byte', name: 'بایت (Byte = ۸ بیت)', bits: 8 },
        { id: 'kb', name: 'کیلوبایت (KB = ۱۰۲۴ B)', bits: 8 * 1024 },
        { id: 'mb', name: 'مگابایت (MB = ۱۰۲۴ KB)', bits: 8 * 1024 ** 2 },
        { id: 'gb', name: 'گیگابایت (GB = ۱۰۲۴ MB)', bits: 8 * 1024 ** 3 },
        { id: 'tb', name: 'ترابایت (TB = ۱۰۲۴ GB)', bits: 8 * 1024 ** 4 }
      ];
      let unitAmount = 1;
      let unitId = 'mb';
      const uNum = h('input', { type: 'number', min: 0.1, step: 1, value: '1', oninput: () => { unitAmount = Math.max(0, parseFloat(uNum.value) || 0); updateUnits(); } });
      const uSel = h('select', { onchange: () => { unitId = uSel.value; updateUnits(); } },
        ...UNITS.map((u) => h('option', { value: u.id, selected: u.id === unitId }, u.name))
      );
      const uGrid = h('div', { class: 'st-readout-grid' });
      const uFact = h('div', { class: 'note small' });

      function fmtNum(v) {
        if (v === 0) return '۰';
        if (v >= 1e9) return fa((v / 1e9).toFixed(2)) + ' میلیارد';
        if (v >= 1e6) return fa((v / 1e6).toFixed(2)) + ' میلیون';
        if (v >= 1000) return fa(Math.round(v).toLocaleString('en-US'));
        if (v >= 1) return fa(Number(v.toFixed(3)));
        return fa(v.toExponential(2));
      }

      function updateUnits() {
        const cur = UNITS.find((u) => u.id === unitId) || UNITS[0];
        const totalBits = unitAmount * cur.bits;
        uGrid.innerHTML = '';
        UNITS.forEach((u) => {
          const converted = totalBits / u.bits;
          uGrid.append(h('div', { class: 'st-metric', style: u.id === unitId ? 'border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--card-solid))' : '' },
            h('small', {}, u.name.split(' ')[0]),
            h('b', { style: 'font-size:1.05rem' }, fmtNum(converted))
          ));
        });
        const totalMB = totalBits / (8 * 1024 ** 2);
        let example = '';
        if (totalMB < 0.01) example = `معادل حدود ${fa(Math.max(1, Math.round(totalBits / 8)))} حرف انگلیسی در فایل متنی!`;
        else if (totalMB < 5) example = `معادل حدود ${fa(Math.max(1, Math.round(totalMB * 2)))} عکس باکیفیت گوشی!`;
        else if (totalMB < 1024) example = `معادل حدود ${fa(Math.max(1, Math.round(totalMB / 4)))} آهنگ MP3 یا ${fa(Math.max(1, Math.round(totalMB / 2)))} عکس!`;
        else example = `معادل حدود ${fa(Math.max(1, Math.round(totalMB / 1500)))} فیلم سینمایی HD یا ${fa(Math.max(1, Math.round(totalMB / 4000)))} بازی سنگین!`;
        uFact.innerHTML = `💡 <b>مقایسهٔ واقعی:</b> ${example} (تو کامپیوتر هر پله <b>۱۰۲۴ برابر</b> می‌شه چون ۲ به توان ۱۰ مساوی ۱۰۲۴ هست!)`;
      }

      const unitBox = h('div', { class: 'st-box', style: 'margin-top:14px' },
        h('h3', { style: 'margin-top:0' }, '📦 تبدیل واحدهای حافظه (Bit → Byte → KB → MB → GB → TB)'),
        h('div', { class: 'st-split-eq' },
          h('div', {}, h('label', { class: 'small muted' }, 'مقدار:'), uNum),
          h('div', {}, h('label', { class: 'small muted' }, 'واحد ورودی:'), uSel)
        ),
        uGrid,
        uFact
      );

      /* Minecraft 64 & RAM badges */
      const badges = h('div', { class: 'grid3', style: 'margin-top:14px' },
        h('div', { class: 'tile', onclick: () => { setVal(64); sk.toast('۶۴ = ۲⁶ روی کلیدها روشن شد! ⛏️'); } },
          h('div', { class: 'big-emoji' }, '⛏️'),
          h('h4', {}, 'چرا استک ماینکرفت ۶۴ تاییه؟'),
          h('p', { class: 'small muted' }, 'چون ۶۴ دقیقاً ۲⁶ (۶ بیت) هست! کلیک کن تا ۶۴ روی چراغ‌ها روشن شه.')
        ),
        h('div', { class: 'tile', onclick: () => { setVal(16); sk.toast('۱۶ = ۲⁴ روشن شد! رم‌ها همه توان ۲ هستن 🧠'); } },
          h('div', { class: 'big-emoji' }, '🧠'),
          h('h4', {}, 'چرا رم‌ها ۸، ۱۶ و ۳۲ گیگن؟'),
          h('p', { class: 'small muted' }, 'هیچ‌وقت رم ۱۰ یا ۲۰ گیگ نمی‌بینی! چون آدرس‌دهی حافظه با توان‌های ۲ کار می‌کنه.')
        ),
        h('div', { class: 'tile', onclick: () => { setVal(255); sk.toast('۲۵۵ حداکثر روشنایی هر کانال رنگ (۸ بیت) هست! 🎨'); } },
          h('div', { class: 'big-emoji' }, '🎨'),
          h('h4', {}, 'چرا هر رنگ از ۰ تا ۲۵۵ هست؟'),
          h('p', { class: 'small muted' }, 'چون هر رنگ قرمز، سبز و آبی دقیقاً ۱ بایت (۸ بیت = ۲۵۶ حالت) فضا داره!')
        )
      );

      el.append(mainBox, unitBox, badges);
      renderSwitches();
      updateAll();
      updateUnits();
    }

    /* ---- 1b: Real Logic Gates & Half-Adder ---- */
    function renderLogicGates(el, sk) {
      const GATES = [
        { id: 'AND', name: 'AND (و)', desc: 'فقط وقتی <b>هر دو ورودی A و B برابر ۱</b> باشن خروجی ۱ می‌شه — مثل دو تا کلید پشت‌سرهم!', fn: (a, b) => [a & b] },
        { id: 'OR', name: 'OR (یا)', desc: 'کافیه <b>حداقل یکی از ورودی‌ها ۱</b> باشه تا چراغ خروجی روشن بشه!', fn: (a, b) => [a | b] },
        { id: 'NOT', name: 'NOT (نقیض)', desc: 'برعکس‌کننده! اگه ۰ بدی ۱ می‌ده، اگه ۱ بدی ۰ می‌ده.', unary: true, fn: (a) => [a ? 0 : 1] },
        { id: 'XOR', name: 'XOR (یا انحصاری)', desc: 'وقتی A و B <b>با هم فرق دارن</b> خروجی ۱ می‌شه. کلید اصلیِ جمع‌کردن در پردازنده!', fn: (a, b) => [a ^ b] },
        { id: 'HALF', name: 'Half-Adder (جمع‌کنندهٔ ۱ بیتی)', desc: 'این دقیقاً مدار واقعی جمع در CPU هست! از <b>XOR</b> برای رقم یکان (Sum) و از <b>AND</b> برای رقم نقلی (Carry) استفاده می‌کنه!', half: true, fn: (a, b) => [a ^ b, a & b] }
      ];

      let gateId = 'AND';
      let inA = 1;
      let inB = 0;

      const gateBar = h('div', { class: 'st-pill-row', style: 'margin-bottom:12px' });
      const gateBtns = {};
      GATES.forEach((g) => {
        const b = sk.btn(g.name, () => { gateId = g.id; update(); }, 'ghost small');
        gateBtns[g.id] = b;
        gateBar.append(b);
      });

      const btnA = sk.btn('', () => { inA = inA ? 0 : 1; sk.sound(inA ? 'pop' : 'click'); update(); }, 'primary');
      const btnB = sk.btn('', () => { inB = inB ? 0 : 1; sk.sound(inB ? 'pop' : 'click'); update(); }, 'primary');
      const descBox = h('div', { class: 'note small' });
      const svgHost = h('div');
      const tableHost = h('div');

      function wireColor(v) { return v ? '#f59e0b' : '#94a3b8'; }

      function renderCircuit(g, out) {
        const wA = wireColor(inA), wB = wireColor(inB);
        if (g.half) {
          const sum = out[0], carry = out[1];
          const wS = wireColor(sum), wC = wireColor(carry);
          svgHost.innerHTML = `<svg viewBox="0 0 540 240" class="st-circuit-svg" aria-label="مدار جمع‌کننده نیمه">
            <line x1="56" y1="62" x2="210" y2="62" stroke="${wA}" stroke-width="5" class="${inA ? 'st-wire-on' : ''}"/>
            <polyline points="120,62 120,162 215,162" fill="none" stroke="${wA}" stroke-width="4" class="${inA ? 'st-wire-on' : ''}"/>
            <circle cx="120" cy="62" r="5" fill="${wA}"/>
            <line x1="56" y1="192" x2="215" y2="192" stroke="${wB}" stroke-width="5" class="${inB ? 'st-wire-on' : ''}"/>
            <polyline points="150,192 150,92 210,92" fill="none" stroke="${wB}" stroke-width="4" class="${inB ? 'st-wire-on' : ''}"/>
            <circle cx="150" cy="192" r="5" fill="${wB}"/>
            <!-- XOR Gate -->
            <path d="M202,44 Q220,77 202,110" fill="none" stroke="#2563eb" stroke-width="4"/>
            <path d="M214,44 Q232,77 214,110 L262,110 Q296,77 262,44 Z" fill="#ffffff" stroke="#2563eb" stroke-width="3.5"/>
            <text x="247" y="82" text-anchor="middle" font-size="14" font-weight="900" fill="#172038">XOR</text>
            <!-- AND Gate -->
            <path d="M215,146 L256,146 A32,32 0 0 1 256,210 L215,210 Z" fill="#ffffff" stroke="#7c3aed" stroke-width="3.5"/>
            <text x="246" y="183" text-anchor="middle" font-size="14" font-weight="900" fill="#172038">AND</text>
            <!-- Outputs -->
            <line x1="286" y1="77" x2="430" y2="77" stroke="${wS}" stroke-width="5" class="${sum ? 'st-wire-on' : ''}"/>
            <line x1="288" y1="178" x2="430" y2="178" stroke="${wC}" stroke-width="5" class="${carry ? 'st-wire-on' : ''}"/>
            <!-- Input badges -->
            <rect x="14" y="42" width="44" height="40" rx="10" fill="${inA ? '#2563eb' : '#64748b'}"/>
            <text x="36" y="67" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">A=${inA}</text>
            <rect x="14" y="172" width="44" height="40" rx="10" fill="${inB ? '#2563eb' : '#64748b'}"/>
            <text x="36" y="197" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">B=${inB}</text>
            <!-- Bulbs -->
            <circle cx="466" cy="77" r="28" fill="${sum ? '#fbbf24' : '#e2e8f0'}" stroke="${sum ? '#d97706' : '#94a3b8'}" stroke-width="3.5"/>
            <text x="466" y="74" text-anchor="middle" font-size="12" font-weight="900" fill="#172038">Sum</text>
            <text x="466" y="92" text-anchor="middle" font-size="16" font-weight="900" fill="#172038">${sum}</text>
            <circle cx="466" cy="178" r="28" fill="${carry ? '#10b981' : '#e2e8f0'}" stroke="${carry ? '#047857' : '#94a3b8'}" stroke-width="3.5"/>
            <text x="466" y="175" text-anchor="middle" font-size="12" font-weight="900" fill="#172038">Carry</text>
            <text x="466" y="193" text-anchor="middle" font-size="16" font-weight="900" fill="#172038">${carry}</text>
          </svg>`;
          return;
        }
        const y = out[0], wO = wireColor(y);
        let gateShape = '';
        if (g.id === 'AND') {
          gateShape = `<path d="M205,58 L260,58 A44,44 0 0 1 260,146 L205,146 Z" fill="#ffffff" stroke="#2563eb" stroke-width="4"/>
            <text x="248" y="108" text-anchor="middle" font-size="18" font-weight="900" fill="#172038">AND</text>`;
        } else if (g.id === 'OR') {
          gateShape = `<path d="M200,58 Q226,102 200,146 L258,146 Q306,102 258,58 Z" fill="#ffffff" stroke="#7c3aed" stroke-width="4"/>
            <text x="248" y="108" text-anchor="middle" font-size="18" font-weight="900" fill="#172038">OR</text>`;
        } else if (g.id === 'XOR') {
          gateShape = `<path d="M188,58 Q214,102 188,146" fill="none" stroke="#0ea5a4" stroke-width="4.5"/>
            <path d="M202,58 Q228,102 202,146 L260,146 Q308,102 260,58 Z" fill="#ffffff" stroke="#0ea5a4" stroke-width="4"/>
            <text x="250" y="108" text-anchor="middle" font-size="18" font-weight="900" fill="#172038">XOR</text>`;
        } else {
          gateShape = `<polygon points="205,60 288,102 205,144" fill="#ffffff" stroke="#ef4444" stroke-width="4"/>
            <circle cx="297" cy="102" r="9" fill="#ffffff" stroke="#ef4444" stroke-width="4"/>
            <text x="238" y="108" text-anchor="middle" font-size="16" font-weight="900" fill="#172038">NOT</text>`;
        }

        const wiresIn = g.unary
          ? `<line x1="70" y1="102" x2="205" y2="102" stroke="${wA}" stroke-width="6" class="${inA ? 'st-wire-on' : ''}"/>
             <rect x="16" y="80" width="56" height="44" rx="12" fill="${inA ? '#2563eb' : '#64748b'}"/>
             <text x="44" y="108" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">A=${inA}</text>`
          : `<line x1="70" y1="78" x2="210" y2="78" stroke="${wA}" stroke-width="6" class="${inA ? 'st-wire-on' : ''}"/>
             <line x1="70" y1="126" x2="210" y2="126" stroke="${wB}" stroke-width="6" class="${inB ? 'st-wire-on' : ''}"/>
             <rect x="16" y="56" width="56" height="44" rx="12" fill="${inA ? '#2563eb' : '#64748b'}"/>
             <text x="44" y="84" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">A=${inA}</text>
             <rect x="16" y="104" width="56" height="44" rx="12" fill="${inB ? '#2563eb' : '#64748b'}"/>
             <text x="44" y="132" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">B=${inB}</text>`;

        svgHost.innerHTML = `<svg viewBox="0 0 540 204" class="st-circuit-svg" aria-label="مدار گیت منطقی">
          ${wiresIn}
          <line x1="305" y1="102" x2="435" y2="102" stroke="${wO}" stroke-width="6" class="${y ? 'st-wire-on' : ''}"/>
          ${gateShape}
          <circle cx="468" cy="102" r="34" fill="${y ? '#fbbf24' : '#e2e8f0'}" stroke="${y ? '#d97706' : '#94a3b8'}" stroke-width="4"/>
          <text x="468" y="96" text-anchor="middle" font-size="12" font-weight="800" fill="#172038">${y ? '💡 روشن' : 'خاموش'}</text>
          <text x="468" y="118" text-anchor="middle" font-size="19" font-weight="900" fill="#172038">${y}</text>
        </svg>`;
      }

      function renderTable(g) {
        const rows = g.unary ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
        const tbl = h('table', { class: 'st-table' });
        const head = h('tr', {},
          h('th', {}, 'ورودی A'),
          g.unary ? null : h('th', {}, 'ورودی B'),
          g.half ? h('th', {}, 'رقم نقلی (Carry)') : null,
          h('th', {}, g.half ? 'جمع (Sum)' : 'خروجی')
        );
        tbl.append(h('thead', {}, head));
        const tbody = h('tbody');
        rows.forEach((r) => {
          const out = g.fn(r[0], r[1] || 0);
          const isCur = g.unary ? (r[0] === inA) : (r[0] === inA && r[1] === inB);
          const tr = h('tr', {
            class: 'st-row-btn' + (isCur ? ' active' : ''),
            onclick: () => { inA = r[0]; if (!g.unary) inB = r[1]; sk.sound('click'); update(); }
          },
            h('td', { class: 'mono' }, String(r[0])),
            g.unary ? null : h('td', { class: 'mono' }, String(r[1])),
            g.half ? h('td', { class: 'mono' }, String(out[1])) : null,
            h('td', { class: 'mono' }, String(out[0]))
          );
          tbody.append(tr);
        });
        tbl.append(tbody);
        tableHost.innerHTML = '';
        tableHost.append(h('div', { class: 'small muted', style: 'font-weight:800' }, '📋 جدول درستی (روی هر ردیف کلیک کن تا تست شه):'), tbl);
      }

      function update() {
        const g = GATES.find((x) => x.id === gateId) || GATES[0];
        Object.keys(gateBtns).forEach((k) => { gateBtns[k].className = 'btn small ' + (k === gateId ? 'primary' : 'ghost'); });
        btnA.textContent = `ورودی A = ${inA} (${inA ? 'برق وصل ⚡' : 'قطع'})`;
        btnA.className = 'btn ' + (inA ? 'warn' : 'ghost');
        btnB.style.display = g.unary ? 'none' : '';
        btnB.textContent = `ورودی B = ${inB} (${inB ? 'برق وصل ⚡' : 'قطع'})`;
        btnB.className = 'btn ' + (inB ? 'warn' : 'ghost');

        const out = g.fn(inA, inB);
        let extra = '';
        if (g.half) {
          extra = `<br>🔢 جمع باینری الان: <b class="mono">${inA} + ${inB} = ${out[1]}${out[0]}₂</b> (مساوی <b>${fa(inA + inB)}</b> در حساب معمولی!)`;
        }
        descBox.innerHTML = g.desc + extra;
        renderCircuit(g, out);
        renderTable(g);
      }

      el.append(
        gateBar,
        h('div', { class: 'st-split' },
          h('div', { class: 'st-box' },
            h('div', { class: 'row', style: 'margin-bottom:10px' }, btnA, btnB),
            svgHost,
            descBox
          ),
          h('div', { class: 'st-box' }, tableHost)
        )
      );
      update();
    }

    /* ---- 1c: Mini CPU Simulator ---- */
    function renderMiniCPU(el, sk) {
      const PRESETS = {
        add: {
          name: '➕ جمع دو عدد',
          ram: [12, 7, 0, 0],
          prog: [
            { op: 'LOAD_A', arg: 0 },
            { op: 'LOAD_B', arg: 1 },
            { op: 'ADD', arg: 0 },
            { op: 'STORE_A', arg: 2 },
            { op: 'OUT', arg: 0 }
          ]
        },
        counter: {
          name: '🔢 شمارشگر پله‌ای',
          ram: [1, 5, 0, 0],
          prog: [
            { op: 'SET_A', arg: 10 },
            { op: 'SET_B', arg: 5 },
            { op: 'ADD', arg: 0 },
            { op: 'ADD', arg: 0 },
            { op: 'OUT', arg: 0 }
          ]
        },
        score: {
          name: '🎮 محاسبهٔ امتیاز بازی',
          ram: [15, 4, 10, 0],
          prog: [
            { op: 'LOAD_A', arg: 0 },
            { op: 'LOAD_B', arg: 1 },
            { op: 'MUL', arg: 0 },
            { op: 'STORE_A', arg: 3 },
            { op: 'OUT', arg: 0 }
          ]
        }
      };

      const OPS = [
        { id: 'LOAD_A', label: 'LOAD A ← RAM[x]', needsRam: true },
        { id: 'LOAD_B', label: 'LOAD B ← RAM[x]', needsRam: true },
        { id: 'SET_A', label: 'SET A = عدد', needsNum: true },
        { id: 'SET_B', label: 'SET B = عدد', needsNum: true },
        { id: 'ADD', label: 'ADD A = A + B' },
        { id: 'SUB', label: 'SUB A = A - B' },
        { id: 'MUL', label: 'MUL A = A × B' },
        { id: 'STORE_A', label: 'STORE RAM[x] ← A', needsRam: true },
        { id: 'OUT', label: 'OUT نمایش A' }
      ];

      let ram = [12, 7, 0, 0];
      let prog = PRESETS.add.prog.map((x) => Object.assign({}, x));
      let regA = 0, regB = 0, pc = 0, outputs = [], phase = -1, autoTimer = null;

      const presetBar = h('div', { class: 'st-pill-row', style: 'margin-bottom:12px' });
      Object.keys(PRESETS).forEach((k) => {
        presetBar.append(sk.btn(PRESETS[k].name, () => {
          stopAuto();
          ram = PRESETS[k].ram.slice();
          prog = PRESETS[k].prog.map((x) => Object.assign({}, x));
          resetCPU();
          renderProgEditor();
          renderRAM();
          sk.toast('برنامهٔ «' + PRESETS[k].name + '» بارگذاری شد!');
        }, 'ghost small'));
      });

      const elPC = h('b'), elA = h('b'), elB = h('b');
      const boxPC = h('div', { class: 'st-reg' }, h('small', {}, 'شمارنده (PC)'), elPC);
      const boxA = h('div', { class: 'st-reg' }, h('small', {}, 'رجیستر A'), elA);
      const boxB = h('div', { class: 'st-reg' }, h('small', {}, 'رجیستر B'), elB);
      const screenEl = h('div', { class: 'st-formula', style: 'margin:8px 0;min-height:46px' }, 'صفحه خروجی آماده است...');
      const logEl = h('div', { class: 'note small', html: 'روی <b>«قدم بعدی»</b> یا <b>«اجرای خودکار»</b> بزن تا چرخهٔ واقعی CPU رو ببینی!' });

      const stFetch = h('div', { class: 'st-stage' }, '۱. Fetch (برداشتن دستور)');
      const stDecode = h('div', { class: 'st-stage' }, '۲. Decode (فهمیدن دستور)');
      const stExec = h('div', { class: 'st-stage' }, '۳. Execute (اجرا)');

      const ramHost = h('div', { class: 'grid4', style: 'margin-top:8px' });
      const progHost = h('div');

      const autoBtn = sk.btn('▶ اجرای خودکار', () => {
        if (autoTimer) { stopAuto(); return; }
        if (pc >= prog.length) resetCPU();
        autoBtn.textContent = '⏸ توقف';
        autoBtn.className = 'btn warn';
        stepCPU();
        autoTimer = sk.interval(() => {
          if (pc >= prog.length) { stopAuto(); return; }
          stepCPU();
        }, 950);
      }, 'good');

      function stopAuto() {
        if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
        autoBtn.textContent = '▶ اجرای خودکار';
        autoBtn.className = 'btn good';
      }
      sk.onCleanup(stopAuto);

      function renderRAM(hlIdx) {
        ramHost.innerHTML = '';
        ram.forEach((v, i) => {
          const inp = h('input', {
            type: 'number', value: String(v),
            style: 'text-align:center;font-weight:900;padding:6px;margin-top:4px',
            oninput: () => { ram[i] = parseInt(inp.value, 10) || 0; }
          });
          ramHost.append(h('div', { class: 'st-reg' + (hlIdx === i ? ' glow-on' : '') },
            h('small', { class: 'mono' }, `RAM[${i}]`), inp
          ));
        });
      }

      function renderProgEditor() {
        progHost.innerHTML = '';
        prog.forEach((line, idx) => {
          const opDef = OPS.find((o) => o.id === line.op) || OPS[0];
          const sel = h('select', {
            onchange: () => {
              line.op = sel.value;
              const nd = OPS.find((o) => o.id === line.op);
              if (nd && nd.needsRam) line.arg = sk.clamp(line.arg || 0, 0, 3);
              renderProgEditor();
            }
          }, ...OPS.map((o) => h('option', { value: o.id, selected: o.id === line.op }, o.label)));

          let argEl = h('span', { class: 'small muted center' }, '—');
          if (opDef.needsRam) {
            argEl = h('select', { onchange: () => { line.arg = parseInt(argEl.value, 10); } },
              ...[0, 1, 2, 3].map((slot) => h('option', { value: slot, selected: line.arg === slot }, `RAM[${slot}]`))
            );
          } else if (opDef.needsNum) {
            argEl = h('input', {
              type: 'number', value: String(line.arg || 0),
              oninput: () => { line.arg = parseInt(argEl.value, 10) || 0; }
            });
          }

          progHost.append(h('div', { class: 'st-cpu-line' + (pc === idx ? ' active' : '') },
            h('b', { class: 'mono center' }, String(idx + 1)), sel, argEl
          ));
        });
      }

      function updateRegs(hlA, hlB) {
        elPC.textContent = fa(pc >= prog.length ? 'پایان' : pc + 1);
        elA.textContent = fa(regA);
        elB.textContent = fa(regB);
        boxA.classList.toggle('glow-on', !!hlA);
        boxB.classList.toggle('glow-on', !!hlB);
        stFetch.classList.toggle('on', phase >= 0);
        stDecode.classList.toggle('on', phase >= 1);
        stExec.classList.toggle('on', phase >= 2);
        screenEl.textContent = outputs.length ? '📺 خروجی صفحه: ' + outputs.join('  |  ') : '📺 خروجی صفحه: هنوز چیزی چاپ نشده';
      }

      function resetCPU() {
        stopAuto();
        regA = 0; regB = 0; pc = 0; outputs = []; phase = -1;
        logEl.innerHTML = 'پردازنده ریست شد و آمادهٔ اجرای خط ۱ هست.';
        renderProgEditor();
        renderRAM(-1);
        updateRegs(false, false);
      }

      function stepCPU() {
        if (pc >= prog.length) {
          sk.toast('برنامه تموم شده! برای اجرای دوباره بزن ریست 🔄');
          return;
        }
        const ins = prog[pc];
        let hlA = false, hlB = false, hlRam = -1;
        let msg = '';
        phase = 2;
        switch (ins.op) {
          case 'LOAD_A': regA = ram[ins.arg] || 0; hlA = true; hlRam = ins.arg; msg = `عدد <b>${fa(regA)}</b> از <span class="mono">RAM[${ins.arg}]</span> اومد توی رجیستر A.`; break;
          case 'LOAD_B': regB = ram[ins.arg] || 0; hlB = true; hlRam = ins.arg; msg = `عدد <b>${fa(regB)}</b> از <span class="mono">RAM[${ins.arg}]</span> اومد توی رجیستر B.`; break;
          case 'SET_A': regA = ins.arg || 0; hlA = true; msg = `مقدار مستقیم <b>${fa(regA)}</b> داخل رجیستر A گذاشته شد.`; break;
          case 'SET_B': regB = ins.arg || 0; hlB = true; msg = `مقدار مستقیم <b>${fa(regB)}</b> داخل رجیستر B گذاشته شد.`; break;
          case 'ADD': regA = regA + regB; hlA = true; msg = `واحد حساب (ALU) جمع کرد: <b>A + B = ${fa(regA)}</b>`; break;
          case 'SUB': regA = regA - regB; hlA = true; msg = `واحد حساب کم کرد: <b>A - B = ${fa(regA)}</b>`; break;
          case 'MUL': regA = regA * regB; hlA = true; msg = `واحد حساب ضرب کرد: <b>A × B = ${fa(regA)}</b>`; break;
          case 'STORE_A': ram[ins.arg] = regA; hlRam = ins.arg; msg = `عدد <b>${fa(regA)}</b> از رجیستر A داخل <span class="mono">RAM[${ins.arg}]</span> ذخیره شد.`; break;
          case 'OUT': outputs.push(fa(regA)); sk.sound('good'); msg = `📺 خروجی <b>${fa(regA)}</b> روی صفحه چاپ شد!`; break;
        }
        sk.sound('tick');
        pc++;
        logEl.innerHTML = `<b>خط ${fa(pc)} اجرا شد:</b> ${msg}` + (pc >= prog.length ? ' — 🎉 برنامه با موفقیت تموم شد!' : '');
        renderProgEditor();
        renderRAM(hlRam);
        updateRegs(hlA, hlB);
      }

      el.append(
        presetBar,
        h('div', { class: 'st-split' },
          h('div', { class: 'st-box' },
            h('h3', { style: 'margin-top:0' }, '📜 برنامهٔ ۵ خطی (قابل ویرایش)'),
            progHost,
            h('div', { class: 'row', style: 'margin-top:12px' },
              sk.btn('⏭ قدم بعدی (Step)', () => { stopAuto(); stepCPU(); }, 'primary'),
              autoBtn,
              sk.btn('🔄 ریست', resetCPU, 'ghost')
            )
          ),
          h('div', { class: 'st-box' },
            h('h3', { style: 'margin-top:0' }, '🧠 داخل پردازنده (CPU) و حافظهٔ RAM'),
            h('div', { class: 'st-stage-pills' }, stFetch, stDecode, stExec),
            h('div', { class: 'st-cpu-regs' }, boxPC, boxA, boxB),
            screenEl,
            logEl,
            h('div', { class: 'small muted', style: 'font-weight:800;margin-top:10px' }, '💾 حافظهٔ RAM (عددهاش رو می‌تونی خودت عوض کنی):'),
            ramHost
          )
        )
      );
      resetCPU();
    }
  }

  /* =========================================================
     TAB 2: 🧪 ساخت مدل هوش مصنوعی (Mini Teachable Machine Pro)
     ========================================================= */
  function renderMLTab(root, kit) {
    const { h, fa } = kit;
    root.append(kit.say('این بخش دقیقاً همون ایدهٔ <b>Teachable Machine</b> گوگله، ولی همین‌جا توی مرورگر خودمون! به مدل مثال نشون بده، آموزشش بده و زنده‌زنده تستش کن ببین چقدر دقیق تشخیص می‌ده.'));

    createSubTabs(root, kit, [
      { label: '✏️ مدل تشخیص نقاشی و ارقام', render: renderDrawML },
      { label: '📷 مدل دوربین زنده (Webcam)', render: renderWebcamML }
    ]);

    /* ---- 2a: Draw & Live-Test Classifier ---- */
    function renderDrawML(el, sk) {
      const COLORS = ['#2563eb', '#10b981', '#8b5cf6'];
      const PACKS = [
        { id: 'digits', label: '🔢 ارقام ۱، ۲، ۳', names: ['رقم ۱', 'رقم ۲', 'رقم ۳'] },
        { id: 'shapes', label: '🍎 سیب / 🐱 گربه / ⭐ ستاره', names: ['🍎 سیب', '🐱 گربه', '⭐ ستاره'] },
        { id: 'custom', label: '✏️ کلاس دلخواه', names: ['دستهٔ اول', 'دستهٔ دوم', 'دستهٔ سوم'] }
      ];

      let packId = 'shapes';
      let classes = PACKS[1].names.map((n, i) => ({ name: n, color: COLORS[i], samples: [] }));
      let modelTrained = false;
      let valAccuracy = null;

      // Drawing canvas (240x240)
      const pad = h('canvas', { width: 240, height: 240, class: 'st-draw-pad' });
      const ctx = pad.getContext('2d', { willReadFrequently: true });
      let strokes = [];
      let curStroke = null;
      let drawing = false;

      function clearPad() {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 240, 240);
        strokes = [];
      }
      function redrawPad() {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 240, 240);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#172038';
        ctx.lineWidth = 11;
        for (const st of strokes) {
          if (st.length < 2) {
            ctx.beginPath(); ctx.arc(st[0].x, st[0].y, 5.5, 0, Math.PI * 2); ctx.fillStyle = '#172038'; ctx.fill();
          } else {
            ctx.beginPath(); ctx.moveTo(st[0].x, st[0].y);
            for (let i = 1; i < st.length; i++) ctx.lineTo(st[i].x, st[i].y);
            ctx.stroke();
          }
        }
      }
      clearPad();

      function padPos(e) {
        const r = pad.getBoundingClientRect();
        return { x: ((e.clientX - r.left) / r.width) * 240, y: ((e.clientY - r.top) / r.height) * 240 };
      }
      pad.addEventListener('pointerdown', (e) => {
        pad.setPointerCapture(e.pointerId);
        drawing = true;
        curStroke = [padPos(e)];
        strokes.push(curStroke);
        redrawPad();
      });
      pad.addEventListener('pointermove', (e) => {
        if (!drawing || !curStroke) return;
        curStroke.push(padPos(e));
        redrawPad();
      });
      const endDraw = () => { drawing = false; curStroke = null; };
      pad.addEventListener('pointerup', endDraw);
      pad.addEventListener('pointercancel', endDraw);

      /* Real feature extractor: bounding-box normalized 16x16 + projections */
      function extractCanvasFeatures(sourceCanvas) {
        const sctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
        const W = sourceCanvas.width, H = sourceCanvas.height;
        const img = sctx.getImageData(0, 0, W, H).data;
        let minX = W, minY = H, maxX = -1, maxY = -1, inkCount = 0;
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            const lum = (img[i] + img[i + 1] + img[i + 2]) / 3;
            if (lum < 210) {
              inkCount++;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (inkCount < 15) return null; // empty canvas!

        const bw = Math.max(12, maxX - minX + 1);
        const bh = Math.max(12, maxY - minY + 1);
        const padPx = Math.round(Math.max(bw, bh) * 0.12);
        const box = Math.max(bw, bh) + padPx * 2;

        const norm = document.createElement('canvas');
        norm.width = 16; norm.height = 16;
        const nctx = norm.getContext('2d', { willReadFrequently: true });
        nctx.fillStyle = '#fff'; nctx.fillRect(0, 0, 16, 16);
        const dx = (box - bw) / 2, dy = (box - bh) / 2;
        nctx.drawImage(sourceCanvas, minX, minY, bw, bh, (dx / box) * 16, (dy / box) * 16, (bw / box) * 16, (bh / box) * 16);

        const nd = nctx.getImageData(0, 0, 16, 16).data;
        const vec = [];
        const rowSum = new Array(16).fill(0);
        const colSum = new Array(16).fill(0);
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const idx = (y * 16 + x) * 4;
            const v = 1 - (nd[idx] + nd[idx + 1] + nd[idx + 2]) / 765;
            vec.push(v);
            rowSum[y] += v / 16;
            colSum[x] += v / 16;
          }
        }
        // Add projection histograms & aspect ratio
        for (let i = 0; i < 16; i++) vec.push(rowSum[i] * 1.4, colSum[i] * 1.4);
        vec.push(Math.min(2, bw / bh) * 0.5, Math.min(2, bh / bw) * 0.5);
        return vec;
      }

      function vecDist(a, b) {
        let dot = 0, na = 0, nb = 0, sq = 0;
        for (let i = 0; i < a.length; i++) {
          const d = a[i] - b[i];
          sq += d * d;
          dot += a[i] * b[i];
          na += a[i] * a[i];
          nb += b[i] * b[i];
        }
        const cosSim = dot / (Math.sqrt(na * nb) + 1e-6);
        const euc = Math.sqrt(sq / a.length);
        return (1 - cosSim) * 0.65 + euc * 0.85;
      }

      /* Procedural starter drawings so "بارگذاری نمونه‌های آماده" works 100% offline */
      function makeStarterSample(kind, variant) {
        const c = document.createElement('canvas');
        c.width = 240; c.height = 240;
        const g = c.getContext('2d');
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, 240, 240);
        g.strokeStyle = '#172038'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
        const jx = (variant - 1.5) * 9, jy = ((variant % 2) - 0.5) * 10;
        const sc = 0.92 + (variant % 3) * 0.06;
        g.save();
        g.translate(120 + jx, 120 + jy);
        g.scale(sc, sc);
        g.rotate((variant - 1.5) * 0.06);

        if (kind === 'd1') {
          g.beginPath(); g.moveTo(-20, -45); g.lineTo(5, -75); g.lineTo(5, 75); g.stroke();
          g.beginPath(); g.moveTo(-26, 75); g.lineTo(34, 75); g.stroke();
        } else if (kind === 'd2') {
          g.beginPath(); g.arc(0, -35, 38, Math.PI, 0.25); g.lineTo(-42, 72); g.lineTo(44, 72); g.stroke();
        } else if (kind === 'd3') {
          g.beginPath(); g.arc(0, -34, 34, -Math.PI * 0.75, Math.PI * 0.5);
          g.arc(0, 34, 36, -Math.PI * 0.5, Math.PI * 0.8); g.stroke();
        } else if (kind === 'apple') {
          g.beginPath(); g.arc(0, 14, 58, 0, Math.PI * 2); g.stroke();
          g.beginPath(); g.moveTo(0, -44); g.quadraticCurveTo(4, -76, 18, -82); g.stroke();
          g.beginPath(); g.ellipse(26, -60, 18, 9, -0.4, 0, Math.PI * 2); g.stroke();
        } else if (kind === 'cat') {
          g.beginPath(); g.arc(0, 15, 56, 0, Math.PI * 2); g.stroke();
          g.beginPath(); g.moveTo(-48, -14); g.lineTo(-56, -74); g.lineTo(-14, -40); g.stroke();
          g.beginPath(); g.moveTo(48, -14); g.lineTo(56, -74); g.lineTo(14, -40); g.stroke();
          g.beginPath(); g.arc(-20, 4, 5, 0, Math.PI * 2); g.arc(20, 4, 5, 0, Math.PI * 2); g.fillStyle = '#172038'; g.fill();
          g.beginPath(); g.moveTo(-64, 18); g.lineTo(-32, 18); g.moveTo(32, 18); g.lineTo(64, 18); g.stroke();
        } else {
          // star
          g.beginPath();
          for (let i = 0; i < 10; i++) {
            const ang = -Math.PI / 2 + i * Math.PI / 5;
            const r = i % 2 === 0 ? 74 : 32;
            const px = Math.cos(ang) * r, py = Math.sin(ang) * r;
            if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
          }
          g.closePath(); g.stroke();
        }
        g.restore();
        return { vec: extractCanvasFeatures(c), thumb: c.toDataURL('image/png') };
      }

      const packBar = h('div', { class: 'st-pill-row', style: 'margin-bottom:12px' });
      const packBtns = {};
      PACKS.forEach((p) => {
        const b = sk.btn(p.label, () => {
          packId = p.id;
          classes = p.names.map((n, i) => ({ name: n, color: COLORS[i], samples: [] }));
          modelTrained = false; valAccuracy = null;
          Object.keys(packBtns).forEach((k) => packBtns[k].className = 'btn small ' + (k === packId ? 'primary' : 'ghost'));
          renderClasses();
          resultBox.innerHTML = '<div class="note small">پک جدید انتخاب شد! چند نمونه بکش و اضافه کن، یا دکمهٔ <b>«⚡ بارگذاری نمونه‌های آماده»</b> رو بزن.</div>';
        }, p.id === packId ? 'primary small' : 'ghost small');
        packBtns[p.id] = b;
        packBar.append(b);
      });

      const classesHost = h('div');
      const trainStatus = h('div', { class: 'small muted', style: 'font-weight:800;margin:6px 0' }, 'وضعیت مدل: هنوز آموزش ندیده');
      const resultBox = h('div', { style: 'margin-top:12px' },
        h('div', { class: 'note small', html: 'اول برای هر دسته ۲–۳ تا نمونه بکش و اضافه کن (یا بزن <b>«⚡ بارگذاری نمونه‌های آماده»</b>)، بعد یه نقاشی جدید بکش و بزن <b>«🔍 تست کن»</b>!' })
      );

      function loadStarterSamples() {
        const kinds = packId === 'digits' ? ['d1', 'd2', 'd3'] : ['apple', 'cat', 'star'];
        classes.forEach((c, ci) => {
          c.samples = [];
          for (let v = 0; v < 4; v++) c.samples.push(makeStarterSample(kinds[ci], v));
        });
        renderClasses();
        trainModel();
        sk.sound('magic');
        sk.toast('۱۲ نمونهٔ آماده بارگذاری و مدل آموزش داده شد! حالا یه شکل بکش و تست کن 🚀');
      }

      function trainModel() {
        const active = classes.filter((c) => c.samples.length > 0);
        if (active.length < 2) {
          resultBox.innerHTML = '';
          resultBox.append(h('div', { class: 'note warn' },
            h('div', { html: '⚠️ برای آموزش مدل، حداقل باید توی <b>۲ دستهٔ مختلف</b> نمونه داشته باشی!' }),
            h('div', { style: 'margin-top:8px' }, sk.btn('⚡ بارگذاری سریع نمونه‌های آماده', loadStarterSamples, 'primary small'))
          ));
          return;
        }
        // Real leave-one-out validation accuracy
        let total = 0, ok = 0;
        const all = [];
        classes.forEach((c, ci) => c.samples.forEach((s) => all.push({ ci, vec: s.vec })));
        all.forEach((item, idx) => {
          let bestCi = -1, bestD = Infinity;
          all.forEach((other, j) => {
            if (idx === j) return;
            const d = vecDist(item.vec, other.vec);
            if (d < bestD) { bestD = d; bestCi = other.ci; }
          });
          total++;
          if (bestCi === item.ci) ok++;
        });
        valAccuracy = total ? Math.round((ok / total) * 100) : 0;
        modelTrained = true;
        trainStatus.innerHTML = `✅ مدل آموزش دید! (${fa(total)} نمونه • دقت ارزیابی داخلی: <b style="color:var(--good)">${fa(valAccuracy)}٪</b>)`;
        sk.sound('good');
        resultBox.innerHTML = `<div class="note good">🚀 <b>مدل آمادهٔ تسته!</b> الان روی بوم سمت راست یه شکل بکش و دکمهٔ <b>«🔍 تست کن ببین چیه!»</b> رو بزن.</div>`;
      }

      function classifyCurrent() {
        const activeCount = classes.filter((c) => c.samples.length > 0).length;
        if (activeCount < 2) {
          resultBox.innerHTML = '';
          resultBox.append(h('div', { class: 'note warn' },
            h('div', {}, '⚠️ مدل هنوز حداقل ۲ دسته نمونه نداره که بتونه مقایسه کنه!'),
            h('div', { class: 'row', style: 'margin-top:8px' },
              sk.btn('⚡ بارگذاری نمونه‌های آماده و آموزش فوری', loadStarterSamples, 'primary small')
            )
          ));
          return;
        }
        const vec = extractCanvasFeatures(pad);
        if (!vec) {
          resultBox.innerHTML = '';
          resultBox.append(h('div', { class: 'note warn' },
            '✏️ <b>بوم نقاشی خالیه!</b> اول با موس یا انگشت یه شکل روی بوم سفید بکش، بعد دوباره بزن «🔍 تست کن ببین چیه!»'
          ));
          return;
        }
        if (!modelTrained) trainModel();

        // k-NN distance + nearest sample per class
        let bestSample = null, bestSampleDist = Infinity, bestSampleClass = '';
        const scores = classes.map((c) => {
          if (!c.samples.length) return 0;
          const dists = c.samples.map((s) => {
            const d = vecDist(vec, s.vec);
            if (d < bestSampleDist) { bestSampleDist = d; bestSample = s; bestSampleClass = c.name; }
            return d;
          }).sort((a, b) => a - b);
          const topK = dists.slice(0, Math.min(3, dists.length));
          const avgD = topK.reduce((a, b) => a + b, 0) / topK.length;
          return Math.exp(-avgD * 5.2);
        });
        const sum = scores.reduce((a, b) => a + b, 0) || 1;
        const probs = scores.map((s) => Math.round((s / sum) * 100));
        const maxIdx = probs.indexOf(Math.max(...probs));

        sk.sound('pop');
        const out = h('div', { class: 'st-box pop-in', style: 'border-color:var(--good)' },
          h('div', { class: 'st-title-row' },
            h('h3', { style: 'margin:0;color:var(--good)' }, `🎯 حدس مدل: ${classes[maxIdx].name} (${fa(probs[maxIdx])}٪)`),
            h('span', { class: 'pill good' }, 'نتیجهٔ زنده')
          )
        );
        classes.forEach((c, i) => {
          out.append(h('div', { class: 'st-bar-row' },
            h('span', {}, c.name),
            h('div', { class: 'st-bar-track' }, h('div', { class: 'st-bar-fill', style: `width:${probs[i]}%;background:${c.color}` })),
            h('span', { style: 'text-align:left' }, fa(probs[i]) + '٪')
          ));
        });
        if (bestSample) {
          out.append(h('div', { class: 'row', style: 'margin-top:10px;padding-top:10px;border-top:1px solid var(--card-border)' },
            h('img', { src: bestSample.thumb, class: 'st-thumb', style: 'width:52px;height:52px' }),
            h('div', { class: 'small' },
              h('b', {}, '🔍 شبیه‌ترین نمونه در حافظهٔ مدل: '),
              h('span', {}, `از دستهٔ «${bestSampleClass}» — مدل نقاشی تو رو به جدول ۱۶×۱۶ تبدیل کرد و با تمام نمونه‌ها مقایسه کرد!`)
            )
          ));
        }
        resultBox.innerHTML = '';
        resultBox.append(out);
      }

      function renderClasses() {
        classesHost.innerHTML = '';
        classes.forEach((c, ci) => {
          const nameInp = h('input', {
            type: 'text', value: c.name,
            oninput: () => { c.name = nameInp.value || ('دسته ' + fa(ci + 1)); }
          });
          const thumbs = h('div', { class: 'st-thumbs' });
          if (!c.samples.length) {
            thumbs.append(h('span', { class: 'small muted' }, 'هنوز نمونه‌ای اضافه نشده'));
          } else {
            c.samples.forEach((s, si) => {
              thumbs.append(h('img', {
                src: s.thumb, class: 'st-thumb', title: 'کلیک برای حذف این نمونه',
                onclick: () => { c.samples.splice(si, 1); modelTrained = false; renderClasses(); }
              }));
            });
          }

          const addBtn = sk.btn(`➕ افزودن به «${c.name}»`, () => {
            const vec = extractCanvasFeatures(pad);
            if (!vec) {
              resultBox.innerHTML = '<div class="note warn">✏️ اول یه شکل روی بوم بکش تا بتونم به این دسته اضافه‌ش کنم!</div>';
              sk.sound('bad');
              return;
            }
            c.samples.push({ vec, thumb: pad.toDataURL('image/png') });
            modelTrained = false;
            clearPad();
            renderClasses();
            sk.sound('good');
            sk.toast(`به «${c.name}» اضافه شد! (${fa(c.samples.length)} نمونه)`);
          }, 'ghost small');

          nameInp.addEventListener('input', () => {
            addBtn.textContent = `➕ افزودن به «${c.name}»`;
          });

          classesHost.append(h('div', { class: 'st-cls-card', style: `border-right:5px solid ${c.color}` },
            h('div', { class: 'st-cls-head' },
              h('span', { class: 'st-cls-dot', style: `background:${c.color}` }),
              nameInp,
              h('span', { class: 'pill' }, fa(c.samples.length) + ' نمونه')
            ),
            h('div', { class: 'row' },
              addBtn,
              c.samples.length ? sk.btn('🗑️ پاک کردن دسته', () => { c.samples = []; modelTrained = false; renderClasses(); }, 'ghost small') : null
            ),
            thumbs
          ));
        });
        const tot = classes.reduce((s, c) => s + c.samples.length, 0);
        if (!modelTrained) {
          trainStatus.textContent = tot ? `وضعیت: ${fa(tot)} نمونه جمع شده — بزن «🚀 آموزش مدل»` : 'وضعیت مدل: هنوز نمونه‌ای اضافه نشده';
        }
      }

      el.append(
        packBar,
        h('div', { class: 'st-split' },
          h('div', { class: 'st-box center' },
            h('h3', { style: 'margin-top:0' }, '✏️ بوم نقاشی (بکش و اضافه یا تست کن)'),
            pad,
            h('div', { class: 'row center', style: 'margin-top:10px' },
              sk.btn('↩️ برگردون', () => { strokes.pop(); redrawPad(); }, 'ghost small'),
              sk.btn('🧹 پاک کن', clearPad, 'ghost small'),
              sk.btn('⚡ بارگذاری نمونه‌های آماده', loadStarterSamples, 'warn small')
            ),
            h('div', { class: 'row center', style: 'margin-top:12px' },
              sk.btn('🚀 آموزش مدل', trainModel, 'primary'),
              sk.btn('🔍 تست کن ببین چیه!', classifyCurrent, 'good')
            ),
            trainStatus
          ),
          h('div', {},
            classesHost,
            resultBox
          )
        )
      );
      renderClasses();
    }

    /* ---- 2b: Real Webcam Classifier (with Simulator Fallback!) ---- */
    function renderWebcamML(el, sk) {
      const COLORS = ['#2563eb', '#10b981', '#f59e0b'];
      const classes = [
        { name: '✊ سنگ', color: COLORS[0], samples: [] },
        { name: '✋ کاغذ', color: COLORS[1], samples: [] },
        { name: '✌️ قیچی', color: COLORS[2], samples: [] }
      ];
      const SIM_CARDS = [
        { id: 'rock', label: '✊ سنگ', bg: '#1e293b', fg: '#f59e0b', shape: 'circle' },
        { id: 'paper', label: '✋ کاغذ', bg: '#e0f2fe', fg: '#2563eb', shape: 'rect' },
        { id: 'scissors', label: '✌️ قیچی', bg: '#dcfce7', fg: '#10b981', shape: 'v' },
        { id: 'apple', label: '🍎 سیب', bg: '#fee2e2', fg: '#ef4444', shape: 'apple' },
        { id: 'book', label: '📘 کتاب', bg: '#ede9fe', fg: '#7c3aed', shape: 'book' }
      ];

      let mode = 'idle'; // 'idle' | 'webcam' | 'sim'
      let stream = null;
      let simCardIdx = 0;
      let simPhase = 0;
      let liveTimer = null;
      let simAnim = null;

      const videoEl = h('video', { autoplay: true, playsinline: true, muted: true, style: 'display:none;transform:scaleX(-1)' });
      const simCanvas = h('canvas', { width: 320, height: 240, style: 'display:none' });
      const sctx = simCanvas.getContext('2d');
      const placeholder = h('div', { class: 'center', style: 'padding:20px' },
        h('div', { class: 'big-emoji' }, '📷'),
        h('p', { class: 'small', style: 'color:#cbd5e1' }, 'دوربین رو روشن کن یا از حالت شبیه‌ساز استفاده کن!')
      );
      const viewBox = h('div', { class: 'st-video-box' }, placeholder, videoEl, simCanvas);
      const simPicker = h('div', { class: 'st-pill-row center', style: 'margin-top:10px;display:none' });

      const off = document.createElement('canvas');
      off.width = 8; off.height = 8;
      const octx = off.getContext('2d', { willReadFrequently: true });

      const thumbCv = document.createElement('canvas');
      thumbCv.width = 48; thumbCv.height = 36;
      const tctx = thumbCv.getContext('2d');

      let disposed = false;
      function stopAllMedia() {
        if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
        if (simAnim) { simAnim(); simAnim = null; }
        if (stream) { stream.getTracks().forEach((tr) => tr.stop()); stream = null; }
        videoEl.srcObject = null;
      }
      sk.onCleanup(() => { disposed = true; stopAllMedia(); });

      function drawSimFrame() {
        const c = SIM_CARDS[simCardIdx];
        simPhase += 0.04;
        const wobX = Math.sin(simPhase) * 8, wobY = Math.cos(simPhase * 1.3) * 6;
        sctx.fillStyle = c.bg;
        sctx.fillRect(0, 0, 320, 240);
        sctx.save();
        sctx.translate(160 + wobX, 118 + wobY);
        sctx.fillStyle = c.fg;
        sctx.strokeStyle = c.fg;
        sctx.lineWidth = 14;
        sctx.lineCap = 'round';
        if (c.shape === 'circle') {
          sctx.beginPath(); sctx.arc(0, 0, 62, 0, Math.PI * 2); sctx.fill();
        } else if (c.shape === 'rect') {
          sctx.fillRect(-75, -55, 150, 110);
        } else if (c.shape === 'v') {
          sctx.beginPath(); sctx.moveTo(-55, -62); sctx.lineTo(0, 56); sctx.lineTo(55, -62); sctx.stroke();
        } else if (c.shape === 'apple') {
          sctx.beginPath(); sctx.arc(0, 10, 54, 0, Math.PI * 2); sctx.fill();
          sctx.fillStyle = '#16a34a'; sctx.fillRect(-6, -68, 14, 28);
        } else {
          sctx.fillRect(-60, -68, 120, 136);
          sctx.fillStyle = '#ffffff'; sctx.fillRect(-40, -45, 80, 16);
        }
        sctx.restore();
        sctx.fillStyle = 'rgba(15,23,42,.72)';
        sctx.fillRect(10, 10, 142, 28);
        sctx.fillStyle = '#ffffff';
        sctx.font = 'bold 14px Vazirmatn, sans-serif';
        sctx.fillText('شبیه‌ساز: ' + c.label, 18, 29);
      }

      function startSim() {
        stopAllMedia();
        mode = 'sim';
        placeholder.style.display = 'none';
        videoEl.style.display = 'none';
        simCanvas.style.display = 'block';
        simPicker.style.display = 'flex';
        simAnim = sk.loop(() => { drawSimFrame(); });
        camStatus.innerHTML = '🎭 <b>حالت شبیه‌ساز دوربین فعاله!</b> کارت‌های رنگی زیر رو عوض کن، نمونه بگیر و پیش‌بینی زنده رو ببین.';
      }

      async function startWebcam() {
        stopAllMedia();
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          camStatus.innerHTML = '⚠️ مرورگر به دوربین دسترسی نداد — به جاش <b>حالت شبیه‌ساز دوربین</b> رو برات باز کردم تا همهٔ دکمه‌ها کار کنن!';
          startSim();
          return;
        }
        try {
          const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 320, height: 240 }, audio: false });
          if (disposed) { mediaStream.getTracks().forEach((tr) => tr.stop()); return; }
          stream = mediaStream;
          videoEl.srcObject = stream;
          await videoEl.play();
          mode = 'webcam';
          placeholder.style.display = 'none';
          simCanvas.style.display = 'none';
          simPicker.style.display = 'none';
          videoEl.style.display = 'block';
          camStatus.innerHTML = '✅ <b>دوربین واقعی وصله!</b> دستت (یا هر وسیله‌ای) رو جلوی دوربین بگیر و دکمهٔ «📸 ثبت نمونه» رو برای هر دسته بزن.';
          sk.sound('good');
        } catch (err) {
          camStatus.innerHTML = '⚠️ دوربین در دسترس نیست (شاید توی تماس تصویری مشغوله یا مجوز داده نشده). <b>حالت شبیه‌ساز دوربین</b> رو برات فعال کردم!';
          startSim();
        }
      }

      function grabFeature() {
        if (mode === 'idle') return null;
        const src = mode === 'webcam' ? videoEl : simCanvas;
        octx.drawImage(src, 0, 0, 8, 8);
        const d = octx.getImageData(0, 0, 8, 8).data;
        const vec = [];
        for (let i = 0; i < d.length; i += 4) {
          vec.push(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255);
        }
        tctx.drawImage(src, 0, 0, 48, 36);
        return { vec, thumb: thumbCv.toDataURL('image/jpeg', 0.75) };
      }

      function rgbDist(a, b) {
        let s = 0;
        for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; s += d * d; }
        return Math.sqrt(s / a.length);
      }

      SIM_CARDS.forEach((c, idx) => {
        simPicker.append(sk.btn(c.label, () => { simCardIdx = idx; sk.sound('click'); }, 'ghost small'));
      });

      const camStatus = h('div', { class: 'note small', style: 'margin-top:10px', html: 'دکمهٔ <b>«📷 روشن کردن دوربین»</b> یا <b>«🎭 شبیه‌ساز بدون وب‌کم»</b> رو بزن تا شروع کنیم.' });
      const clsHost = h('div');
      const predHost = h('div', { style: 'margin-top:10px' },
        h('div', { class: 'note small', html: 'برای هر دسته حداقل ۲ تا عکس ثبت کن و بعد بزن <b>«🚀 شروع پیش‌بینی زنده»</b>!' })
      );

      const liveBtn = sk.btn('🚀 آموزش و شروع پیش‌بینی زنده', toggleLive, 'good');

      function stopLive() {
        if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
        liveBtn.textContent = '🚀 آموزش و شروع پیش‌بینی زنده';
        liveBtn.className = 'btn good';
      }

      function toggleLive() {
        if (liveTimer) { stopLive(); return; }
        if (mode === 'idle') {
          startSim();
          sk.toast('شبیه‌ساز دوربین خودکار روشن شد! 🎭');
        }
        const active = classes.filter((c) => c.samples.length > 0);
        if (active.length < 2) {
          predHost.innerHTML = '';
          predHost.append(h('div', { class: 'note warn' },
            h('div', {}, '⚠️ اول برای حداقل ۲ دسته نمونه ثبت کن! (یا اگه تو حالت شبیه‌ساز هستی، دکمهٔ پایین رو بزن خودش سریع نمونه بگیره)'),
            h('div', { style: 'margin-top:8px' }, sk.btn('⚡ ثبت خودکار نمونه در شبیه‌ساز و شروع پیش‌بینی', () => {
              if (mode !== 'sim') startSim();
              for (let ci = 0; ci < 3; ci++) {
                simCardIdx = ci;
                classes[ci].samples = [];
                for (let k = 0; k < 3; k++) { drawSimFrame(); const f = grabFeature(); if (f) classes[ci].samples.push(f); }
              }
              simCardIdx = 0;
              renderCamClasses();
              toggleLive();
            }, 'primary small'))
          ));
          return;
        }
        liveBtn.textContent = '⏸ توقف پیش‌بینی زنده';
        liveBtn.className = 'btn warn';
        sk.sound('magic');
        runPredictionOnce();
        liveTimer = sk.interval(runPredictionOnce, 150);
      }

      function runPredictionOnce() {
        const cur = grabFeature();
        if (!cur) return;
        const scores = classes.map((c) => {
          if (!c.samples.length) return 0;
          const dists = c.samples.map((s) => rgbDist(cur.vec, s.vec)).sort((a, b) => a - b);
          const avg = dists.slice(0, Math.min(3, dists.length)).reduce((a, b) => a + b, 0) / Math.min(3, dists.length);
          return Math.exp(-avg * 7.5);
        });
        const sum = scores.reduce((a, b) => a + b, 0) || 1;
        const probs = scores.map((s) => Math.round((s / sum) * 100));
        const best = probs.indexOf(Math.max(...probs));

        predHost.innerHTML = '';
        const box = h('div', { class: 'st-box', style: 'border-color:var(--good)' },
          h('div', { class: 'st-title-row' },
            h('h3', { style: 'margin:0;color:var(--good)' }, `🔴 تشخیص زنده: ${classes[best].name} (${fa(probs[best])}٪)`),
            h('span', { class: 'pill good' }, '۸×۸ RGB')
          )
        );
        classes.forEach((c, i) => {
          box.append(h('div', { class: 'st-bar-row' },
            h('span', {}, c.name),
            h('div', { class: 'st-bar-track' }, h('div', { class: 'st-bar-fill', style: `width:${probs[i]}%;background:${c.color}` })),
            h('span', { style: 'text-align:left' }, fa(probs[i]) + '٪')
          ));
        });
        predHost.append(box);
      }

      function renderCamClasses() {
        clsHost.innerHTML = '';
        classes.forEach((c, ci) => {
          const inp = h('input', { type: 'text', value: c.name, oninput: () => { c.name = inp.value || ('دسته ' + fa(ci + 1)); } });
          const thumbs = h('div', { class: 'st-thumbs' });
          if (!c.samples.length) thumbs.append(h('span', { class: 'small muted' }, 'هنوز فریمی ثبت نشده'));
          else c.samples.slice(-6).forEach((s) => thumbs.append(h('img', { src: s.thumb, class: 'st-thumb' })));

          clsHost.append(h('div', { class: 'st-cls-card', style: `border-right:5px solid ${c.color}` },
            h('div', { class: 'st-cls-head' },
              h('span', { class: 'st-cls-dot', style: `background:${c.color}` }),
              inp,
              h('span', { class: 'pill' }, fa(c.samples.length) + ' فریم')
            ),
            h('div', { class: 'row' },
              sk.btn('📸 ثبت نمونه', () => {
                if (mode === 'idle') startSim();
                const f = grabFeature();
                if (!f) return;
                c.samples.push(f);
                sk.sound('pop');
                renderCamClasses();
              }, 'primary small'),
              c.samples.length ? sk.btn('🗑️ پاک', () => { c.samples = []; renderCamClasses(); }, 'ghost small') : null
            ),
            thumbs
          ));
        });
      }

      el.append(
        h('div', { class: 'st-split' },
          h('div', { class: 'st-box center' },
            h('div', { class: 'row center', style: 'margin-bottom:10px' },
              sk.btn('📷 روشن کردن دوربین واقعی', startWebcam, 'primary small'),
              sk.btn('🎭 حالت شبیه‌ساز (بدون وب‌کم)', startSim, 'ghost small')
            ),
            viewBox,
            simPicker,
            camStatus,
            h('div', { class: 'row center', style: 'margin-top:10px' }, liveBtn)
          ),
          h('div', {}, clsHost, predHost)
        )
      );
      renderCamClasses();
    }
  }

  /* =========================================================
     TAB 3: 🧠 شبکه عصبی و هزارتوی یادگیری
     ========================================================= */
  function renderNeuralTab(root, kit) {
    const { h, fa } = kit;
    root.append(kit.say('این دو تا مغز واقعی هوش مصنوعی هستن: اولی یه <b>شبکهٔ عصبی با Backpropagation</b> که خودش مرز بین رنگ‌ها رو یاد می‌گیره، دومی یه <b>ربات یادگیری تقویتی (Q-Learning)</b> که با آزمون و خطا مسیر هزارتوی خودت رو کشف می‌کنه!'));

    createSubTabs(root, kit, [
      { label: '🧠 کارگاه شبکه عصبی زنده', render: renderLiveMLP },
      { label: '🤖 هزارتوی یادگیری تقویتی (Q-Learning)', render: renderQLearning }
    ]);

    /* ---- 3a: Live 2-Layer MLP with Backpropagation ---- */
    function renderLiveMLP(el, sk) {
      let dsType = 'xor';
      let hiddenCount = 4;
      let lr = 0.25;
      let epoch = 0;
      let running = false;
      let data = [];
      let lossHist = [];
      let testPt = { x: 0.55, y: 0.55 };

      // MLP weights: 2 -> H -> 1
      let W1 = [], b1 = [], W2 = [], b2 = 0;

      function makeDataset(type) {
        const pts = [];
        const n = 72;
        for (let i = 0; i < n; i++) {
          const x = (Math.random() * 1.8) - 0.9;
          const y = (Math.random() * 1.8) - 0.9;
          let label = 0;
          if (type === 'linear') label = x + y * 0.85 > 0 ? 1 : 0;
          else if (type === 'circle') label = (x * x + y * y) < 0.34 ? 1 : 0;
          else label = (x * y > 0) ? 1 : 0;
          pts.push({ x, y, label });
        }
        return pts;
      }

      function initWeights() {
        W1 = Array.from({ length: hiddenCount }, () => [sk.rand(-1.4, 1.4), sk.rand(-1.4, 1.4)]);
        b1 = Array.from({ length: hiddenCount }, () => sk.rand(-0.5, 0.5));
        W2 = Array.from({ length: hiddenCount }, () => sk.rand(-1.4, 1.4));
        b2 = sk.rand(-0.3, 0.3);
        epoch = 0;
        lossHist = [];
      }

      function sigmoid(z) { return 1 / (1 + Math.exp(-sk.clamp(z, -12, 12))); }
      function forward(x, y) {
        const hAct = new Array(hiddenCount);
        let z2 = b2;
        for (let j = 0; j < hiddenCount; j++) {
          const a = Math.tanh(W1[j][0] * x + W1[j][1] * y + b1[j]);
          hAct[j] = a;
          z2 += W2[j] * a;
        }
        return { hAct, out: sigmoid(z2) };
      }

      function trainEpoch() {
        const dW1 = Array.from({ length: hiddenCount }, () => [0, 0]);
        const db1 = new Array(hiddenCount).fill(0);
        const dW2 = new Array(hiddenCount).fill(0);
        let db2 = 0, loss = 0;
        const N = data.length;
        for (let i = 0; i < N; i++) {
          const p = data[i];
          const { hAct, out } = forward(p.x, p.y);
          const eps = 1e-6;
          loss += -(p.label * Math.log(out + eps) + (1 - p.label) * Math.log(1 - out + eps));
          const dz2 = out - p.label; // BCE + sigmoid gradient
          db2 += dz2;
          for (let j = 0; j < hiddenCount; j++) {
            dW2[j] += dz2 * hAct[j];
            const dz1 = dz2 * W2[j] * (1 - hAct[j] * hAct[j]);
            dW1[j][0] += dz1 * p.x;
            dW1[j][1] += dz1 * p.y;
            db1[j] += dz1;
          }
        }
        const s = lr / N;
        b2 -= s * db2;
        for (let j = 0; j < hiddenCount; j++) {
          W2[j] -= s * dW2[j];
          W1[j][0] -= s * dW1[j][0];
          W1[j][1] -= s * dW1[j][1];
          b1[j] -= s * db1[j];
        }
        epoch++;
        const avgLoss = loss / N;
        lossHist.push(avgLoss);
        if (lossHist.length > 160) lossHist.shift();
        return avgLoss;
      }

      const mapCv = h('canvas', { width: 220, height: 220, class: 'st-nn-cv' });
      const mctx = mapCv.getContext('2d');
      const lossCv = h('canvas', { width: 320, height: 96, class: 'st-loss-cv' });
      const lctx = lossCv.getContext('2d');

      const dsBar = h('div', { class: 'st-pill-row', style: 'margin-bottom:10px' });
      const dsDefs = [
        { id: 'linear', label: '📏 خطی (آسون)' },
        { id: 'circle', label: '⭕ دایره (متوسط)' },
        { id: 'xor', label: '🔀 XOR (سخت!)' }
      ];
      const dsBtns = {};
      dsDefs.forEach((d) => {
        const b = sk.btn(d.label, () => {
          dsType = d.id;
          data = makeDataset(dsType);
          initWeights();
          Object.keys(dsBtns).forEach((k) => dsBtns[k].className = 'btn small ' + (k === dsType ? 'primary' : 'ghost'));
          renderAll();
        }, d.id === dsType ? 'primary small' : 'ghost small');
        dsBtns[d.id] = b;
        dsBar.append(b);
      });

      const slidersWrap = h('div');
      sk.slider(slidersWrap, {
        label: 'نورون‌های مخفی', min: 2, max: 6, step: 1, value: hiddenCount,
        onInput: (v) => { hiddenCount = v; initWeights(); renderAll(); }
      });
      sk.slider(slidersWrap, {
        label: 'سرعت یادگیری', min: 0.05, max: 0.5, step: 0.05, value: lr,
        format: (v) => fa(v.toFixed(2)),
        onInput: (v) => { lr = v; }
      });

      const statEpoch = h('span', { class: 'pill' });
      const statLoss = h('span', { class: 'pill' });
      const statAcc = h('span', { class: 'pill good' });
      const predHost = h('div', { class: 'st-box', style: 'margin-top:10px' });

      const runBtn = sk.btn('▶ شروع آموزش', () => {
        running = !running;
        runBtn.textContent = running ? '⏸ توقف آموزش' : '▶ شروع آموزش';
        runBtn.className = 'btn ' + (running ? 'warn' : 'primary');
      }, 'primary');

      mapCv.addEventListener('pointerdown', (e) => {
        const r = mapCv.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = (1 - ((e.clientY - r.top) / r.height)) * 2 - 1;
        testPt = { x: sk.clamp(nx, -0.98, 0.98), y: sk.clamp(ny, -0.98, 0.98) };
        sk.sound('click');
        renderAll();
      });

      function renderAll() {
        // Draw 2D decision map (55x55 grid scaled cleanly to 220x220)
        const G = 55;
        const img = mctx.createImageData(G, G);
        for (let py = 0; py < G; py++) {
          const y = 1 - (py / (G - 1)) * 2;
          for (let px = 0; px < G; px++) {
            const x = (px / (G - 1)) * 2 - 1;
            const p = forward(x, y).out;
            // Orange (#f97316) for 0, White at 0.5, Blue (#2563eb) for 1
            let r, g, b;
            if (p >= 0.5) {
              const t = (p - 0.5) * 2;
              r = Math.round(255 - t * (255 - 37));
              g = Math.round(255 - t * (255 - 99));
              b = Math.round(255 - t * (255 - 235));
            } else {
              const t = (0.5 - p) * 2;
              r = Math.round(255 - t * (255 - 249));
              g = Math.round(255 - t * (255 - 115));
              b = Math.round(255 - t * (255 - 22));
            }
            const idx = (py * G + px) * 4;
            img.data[idx] = r; img.data[idx + 1] = g; img.data[idx + 2] = b; img.data[idx + 3] = 235;
          }
        }
        const tmp = document.createElement('canvas'); tmp.width = G; tmp.height = G;
        tmp.getContext('2d').putImageData(img, 0, 0);
        mctx.imageSmoothingEnabled = true;
        mctx.drawImage(tmp, 0, 0, 220, 220);

        // Plot training points
        let ok = 0;
        for (const p of data) {
          const pred = forward(p.x, p.y).out >= 0.5 ? 1 : 0;
          if (pred === p.label) ok++;
          const cx = ((p.x + 1) / 2) * 220, cy = ((1 - p.y) / 2) * 220;
          mctx.beginPath(); mctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
          mctx.fillStyle = p.label ? '#1d4ed8' : '#ea580c';
          mctx.fill();
          mctx.lineWidth = 1.6; mctx.strokeStyle = '#ffffff'; mctx.stroke();
        }

        // Draw test crosshair
        const tx = ((testPt.x + 1) / 2) * 220, ty = ((1 - testPt.y) / 2) * 220;
        mctx.strokeStyle = '#172038'; mctx.lineWidth = 2.4;
        mctx.beginPath(); mctx.arc(tx, ty, 9, 0, Math.PI * 2); mctx.stroke();
        mctx.strokeStyle = '#fbbf24'; mctx.lineWidth = 2;
        mctx.beginPath(); mctx.moveTo(tx - 13, ty); mctx.lineTo(tx + 13, ty); mctx.moveTo(tx, ty - 13); mctx.lineTo(tx, ty + 13); mctx.stroke();

        // Stats
        const curLoss = lossHist.length ? lossHist[lossHist.length - 1] : 0.69;
        const acc = Math.round((ok / data.length) * 100);
        statEpoch.textContent = 'دور آموزش: ' + fa(epoch);
        statLoss.textContent = 'خطا: ' + fa(curLoss.toFixed(3));
        statAcc.textContent = 'دقت: ' + fa(acc) + '٪';

        // Loss chart
        lctx.clearRect(0, 0, 320, 96);
        if (lossHist.length > 1) {
          lctx.strokeStyle = '#2563eb'; lctx.lineWidth = 2.5; lctx.beginPath();
          const maxL = Math.max(0.8, ...lossHist);
          lossHist.forEach((v, i) => {
            const lx = (i / (lossHist.length - 1)) * 308 + 6;
            const ly = 88 - (v / maxL) * 76;
            if (i === 0) lctx.moveTo(lx, ly); else lctx.lineTo(lx, ly);
          });
          lctx.stroke();
        } else {
          lctx.fillStyle = '#64748b'; lctx.font = '12px Vazirmatn, sans-serif';
          lctx.fillText('نمودار کاهش خطا اینجا رسم می‌شه...', 64, 52);
        }

        // Crosshair live prediction + hidden activations
        const res = forward(testPt.x, testPt.y);
        const bluePct = Math.round(res.out * 100);
        const orangePct = 100 - bluePct;
        const neuronsEl = h('div', { class: 'st-neurons' });
        res.hAct.forEach((a, idx) => {
          const col = a >= 0 ? `rgba(37,99,235,${0.25 + Math.abs(a) * 0.75})` : `rgba(249,115,22,${0.25 + Math.abs(a) * 0.75})`;
          neuronsEl.append(h('div', { class: 'st-neuron' },
            h('span', {}, 'نورون ' + fa(idx + 1)),
            h('span', { class: 'st-neuron-dot', style: `background:${col}` }),
            h('span', { class: 'mono', style: 'font-size:.74rem' }, a.toFixed(2))
          ));
        });

        predHost.innerHTML = '';
        predHost.append(
          h('div', { class: 'small', style: 'font-weight:800;margin-bottom:6px' }, '🎯 تست نقطهٔ انتخاب‌شده (هر جای نقشه کلیک کن!):'),
          h('div', { class: 'st-bar-row' },
            h('span', { style: 'color:#2563eb' }, '🔵 آبی'),
            h('div', { class: 'st-bar-track' }, h('div', { class: 'st-bar-fill', style: `width:${bluePct}%;background:#2563eb` })),
            h('span', {}, fa(bluePct) + '٪')
          ),
          h('div', { class: 'st-bar-row' },
            h('span', { style: 'color:#ea580c' }, '🟠 نارنجی'),
            h('div', { class: 'st-bar-track' }, h('div', { class: 'st-bar-fill', style: `width:${orangePct}%;background:#f97316` })),
            h('span', {}, fa(orangePct) + '٪')
          ),
          h('div', { class: 'small muted', style: 'margin-top:8px;font-weight:800' }, '⚡ فعالیت زندهٔ نورون‌های لایهٔ مخفی:'),
          neuronsEl
        );
      }

      data = makeDataset(dsType);
      initWeights();

      sk.loop(() => {
        if (!running) return;
        for (let k = 0; k < 6; k++) trainEpoch();
        renderAll();
      });

      el.append(
        dsBar,
        h('div', { class: 'st-split' },
          h('div', { class: 'st-box center' },
            h('h3', { style: 'margin-top:0' }, '🗺️ نقشهٔ تصمیم‌گیری شبکه عصبی'),
            mapCv,
            h('p', { class: 'small muted', style: 'margin:8px 0 0' }, '👆 روی هر نقطهٔ نقشه کلیک کن تا پیش‌بینی زندهٔ شبکه رو ببینی!'),
            h('div', { class: 'row center', style: 'margin-top:10px' },
              runBtn,
              sk.btn('👣 ۱ قدم آموزش', () => { for (let k = 0; k < 12; k++) trainEpoch(); sk.sound('tick'); renderAll(); }, 'good small'),
              sk.btn('🔄 ریست وزن‌ها', () => { running = false; runBtn.textContent = '▶ شروع آموزش'; runBtn.className = 'btn primary'; initWeights(); renderAll(); }, 'ghost small')
            )
          ),
          h('div', {},
            h('div', { class: 'st-box' },
              h('div', { class: 'st-pill-row', style: 'margin-bottom:8px' }, statEpoch, statLoss, statAcc),
              slidersWrap,
              h('div', { class: 'small muted', style: 'font-weight:800;margin-top:6px' }, '📉 نمودار کاهش خطا (Loss):'),
              lossCv
            ),
            predHost
          )
        )
      );
      renderAll();
    }

    /* ---- 3b: Custom 6x6 Q-Learning Arena ---- */
    function renderQLearning(el, sk) {
      const N = 6;
      const TOOLS = [
        { id: 'wall', label: '🧱 دیوار' },
        { id: 'trap', label: '🔥 تله (۱۰-)' },
        { id: 'goal', label: '🏆 جایزه (۱۰+)' },
        { id: 'start', label: '🤖 شروع' },
        { id: 'empty', label: '⬜ خالی' }
      ];
      let paintTool = 'wall';
      let grid = [];
      let Q = [];
      let episodes = 0;
      let wins = [];
      let robotPos = null;
      let pathCells = new Set();
      let animTimer = null;
      sk.onCleanup(() => { if (animTimer) { clearInterval(animTimer); animTimer = null; } });

      function loadDefaultMaze() {
        grid = Array.from({ length: N * N }, () => 'empty');
        grid[0] = 'start';
        grid[35] = 'goal';
        [7, 8, 14, 21, 22, 27].forEach((i) => { grid[i] = 'wall'; });
        [10, 26].forEach((i) => { grid[i] = 'trap'; });
        resetBrain();
      }

      function resetBrain() {
        if (animTimer) { clearInterval(animTimer); animTimer = null; }
        Q = Array.from({ length: N * N }, () => [0, 0, 0, 0]);
        episodes = 0;
        wins = [];
        robotPos = grid.indexOf('start');
        pathCells = new Set();
        statusNote.innerHTML = 'نقشه آماده‌ست! روی کاشی‌ها کلیک کن تا هزارتوی خودت رو بسازی، بعد بزن <b>«⚡ ۵۰ تلاش سریع»</b>!';
        renderGrid();
      }

      const DIRS = [
        { dr: -1, dc: 0, arrow: '↑' },
        { dr: 0, dc: 1, arrow: '→' },
        { dr: 1, dc: 0, arrow: '↓' },
        { dr: 0, dc: -1, arrow: '←' }
      ];

      function runEpisode(eps) {
        let s = grid.indexOf('start');
        if (s < 0) s = 0;
        const trace = [s];
        let won = false;
        for (let step = 0; step < 50; step++) {
          let a;
          if (Math.random() < eps) {
            a = Math.floor(Math.random() * 4);
          } else {
            const maxV = Math.max(...Q[s]);
            const bests = [0, 1, 2, 3].filter((k) => Q[s][k] === maxV);
            a = sk.pick(bests);
          }
          const r = Math.floor(s / N), c = s % N;
          const nr = r + DIRS[a].dr, nc = c + DIRS[a].dc;
          let ns = s, reward = -0.1, done = false;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N || grid[nr * N + nc] === 'wall') {
            reward = -0.5;
          } else {
            ns = nr * N + nc;
            if (grid[ns] === 'goal') { reward = 10; done = true; won = true; }
            else if (grid[ns] === 'trap') { reward = -10; done = true; }
          }
          const nextMax = done ? 0 : Math.max(...Q[ns]);
          Q[s][a] += 0.35 * (reward + 0.92 * nextMax - Q[s][a]);
          s = ns;
          trace.push(s);
          if (done) break;
        }
        episodes++;
        wins.push(won ? 1 : 0);
        if (wins.length > 50) wins.shift();
        return { won, trace };
      }

      const toolBar = h('div', { class: 'st-pill-row', style: 'margin-bottom:10px' });
      const toolBtns = {};
      TOOLS.forEach((t) => {
        const b = sk.btn(t.label, () => {
          paintTool = t.id;
          Object.keys(toolBtns).forEach((k) => toolBtns[k].className = 'btn small ' + (k === paintTool ? 'primary' : 'ghost'));
        }, t.id === paintTool ? 'primary small' : 'ghost small');
        toolBtns[t.id] = b;
        toolBar.append(b);
      });

      const statEp = h('span', { class: 'pill' });
      const statWin = h('span', { class: 'pill good' });
      const statusNote = h('div', { class: 'note small' });
      const mazeHost = h('div', { class: 'st-maze' });

      function renderGrid() {
        const winRate = wins.length ? Math.round((wins.reduce((a, b) => a + b, 0) / wins.length) * 100) : 0;
        statEp.textContent = 'تعداد تلاش: ' + fa(episodes);
        statWin.textContent = 'نرخ برد اخیر: ' + fa(winRate) + '٪';

        mazeHost.innerHTML = '';
        for (let i = 0; i < N * N; i++) {
          const t = grid[i];
          const maxQ = Math.max(...Q[i]);
          const minQ = Math.min(...Q[i]);
          const visited = Q[i].some((v) => v !== 0);
          const bestA = Q[i].indexOf(maxQ);

          let bgStyle = '';
          if (t === 'empty' && visited) {
            if (maxQ > 0.2) bgStyle = `background:rgba(16,185,129,${Math.min(0.32, maxQ / 16)})`;
            else if (maxQ < -0.5) bgStyle = `background:rgba(239,68,68,${Math.min(0.28, Math.abs(maxQ) / 14)})`;
          }

          let inner = [];
          if (robotPos === i && t !== 'goal') inner.push(h('span', { style: 'font-size:1.35rem' }, '🤖'));
          else if (t === 'wall') inner.push(h('span', {}, '🧱'));
          else if (t === 'trap') inner.push(h('span', {}, '🔥'));
          else if (t === 'goal') inner.push(h('span', { style: 'font-size:1.35rem' }, robotPos === i ? '🎉' : '🏆'));
          else if (t === 'start') inner.push(h('span', {}, '🚩'));

          if ((t === 'empty' || t === 'start') && visited && robotPos !== i) {
            inner.push(h('span', { class: 'st-cell-arrow' }, DIRS[bestA].arrow));
            inner.push(h('span', { class: 'st-cell-q' }, maxQ.toFixed(1)));
          } else if (t === 'empty' && !visited && minQ === 0 && robotPos !== i) {
            inner.push(h('span', { class: 'st-cell-q' }, '·'));
          }

          mazeHost.append(h('button', {
            type: 'button',
            class: 'st-cell ' + t + (pathCells.has(i) ? ' path' : ''),
            style: bgStyle,
            onclick: () => {
              if (paintTool === 'start') {
                grid = grid.map((x) => x === 'start' ? 'empty' : x);
                grid[i] = 'start';
              } else if (paintTool === 'goal') {
                grid = grid.map((x) => x === 'goal' ? 'empty' : x);
                grid[i] = 'goal';
              } else {
                grid[i] = (grid[i] === paintTool) ? 'empty' : paintTool;
              }
              robotPos = grid.indexOf('start');
              sk.sound('click');
              renderGrid();
            }
          }, ...inner));
        }
      }

      function playBestPath() {
        if (animTimer) { clearInterval(animTimer); animTimer = null; }
        if (episodes === 0) {
          statusNote.innerHTML = '⚠️ ربات هنوز هیچ تلاشی نکرده! اول بزن <b>«⚡ ۵۰ تلاش سریع»</b> تا مسیر رو یاد بگیره.';
          sk.sound('bad');
          return;
        }
        let s = grid.indexOf('start');
        if (s < 0) { statusNote.innerHTML = '⚠️ یه نقطهٔ «🤖 شروع» توی نقشه بذار!'; return; }
        const route = [s];
        const seen = new Set([s]);
        for (let step = 0; step < 30; step++) {
          if (grid[s] === 'goal' || grid[s] === 'trap') break;
          const maxV = Math.max(...Q[s]);
          const a = Q[s].indexOf(maxV);
          const r = Math.floor(s / N), c = s % N;
          const nr = r + DIRS[a].dr, nc = c + DIRS[a].dc;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N || grid[nr * N + nc] === 'wall') break;
          s = nr * N + nc;
          route.push(s);
          if (seen.has(s)) break;
          seen.add(s);
        }
        pathCells = new Set();
        let idx = 0;
        robotPos = route[0];
        renderGrid();
        animTimer = sk.interval(() => {
          idx++;
          if (idx >= route.length) {
            clearInterval(animTimer); animTimer = null;
            const last = route[route.length - 1];
            if (grid[last] === 'goal') {
              sk.sound('win');
              statusNote.innerHTML = `🏆 <b>ایول! ربات توی ${fa(route.length - 1)} قدم بدون تقلب رسید به جایزه!</b>`;
            } else {
              statusNote.innerHTML = '🤔 هنوز مسیر کامل یاد نگرفته یا راهش بسته‌ست — بزن «🚀 ۲۰۰ تلاش» تا باهوش‌تر بشه!';
            }
            return;
          }
          pathCells.add(route[idx - 1]);
          robotPos = route[idx];
          sk.sound('tick');
          renderGrid();
        }, 230);
      }

      el.append(
        h('div', { class: 'st-split' },
          h('div', { class: 'st-box' },
            h('div', { class: 'small muted', style: 'font-weight:800;margin-bottom:6px' }, '🎨 قلم طراحی هزارتو (انتخاب کن و روی خونه‌ها کلیک کن):'),
            toolBar,
            mazeHost
          ),
          h('div', { class: 'st-box' },
            h('h3', { style: 'margin-top:0' }, '🤖 کنترل آموزش ربات (Q-Learning)'),
            h('div', { class: 'st-pill-row', style: 'margin-bottom:12px' }, statEp, statWin),
            h('div', { class: 'row', style: 'margin-bottom:10px' },
              sk.btn('👣 ۱ تلاش', () => {
                const res = runEpisode(Math.max(0.15, 0.7 - episodes * 0.005));
                pathCells = new Set(res.trace);
                robotPos = res.trace[res.trace.length - 1];
                statusNote.innerHTML = res.won
                  ? `✅ تلاش ${fa(episodes)}: ربات رسید به جایزه (+۱۰ امتیاز)!`
                  : `💥 تلاش ${fa(episodes)}: این بار نرسید — جدول Q آپدیت شد تا دفعهٔ بعد بهتر بره!`;
                sk.sound(res.won ? 'good' : 'click');
                renderGrid();
              }, 'ghost'),
              sk.btn('⚡ ۵۰ تلاش سریع', () => {
                for (let k = 0; k < 50; k++) runEpisode(Math.max(0.1, 0.65 - episodes * 0.003));
                robotPos = grid.indexOf('start'); pathCells = new Set();
                statusNote.innerHTML = `⚡ ۵۰ تلاش انجام شد! به فلش‌های سبز روی خونه‌ها نگاه کن — حالا بزن <b>«▶ نمایش بهترین مسیر»</b>!`;
                sk.sound('pop'); renderGrid();
              }, 'primary'),
              sk.btn('🚀 ۲۰۰ تلاش', () => {
                for (let k = 0; k < 200; k++) runEpisode(Math.max(0.06, 0.55 - episodes * 0.002));
                robotPos = grid.indexOf('start'); pathCells = new Set();
                statusNote.innerHTML = `🚀 ۲۰۰ تلاش تموم شد! ربات الان استاد این هزارتوست — بزن <b>«▶ نمایش بهترین مسیر»</b>!`;
                sk.sound('magic'); renderGrid();
              }, 'good')
            ),
            h('div', { class: 'row', style: 'margin-bottom:10px' },
              sk.btn('▶ نمایش بهترین مسیر یادگرفته‌شده', playBestPath, 'warn'),
              sk.btn('🔄 ریست حافظه', resetBrain, 'ghost small'),
              sk.btn('🗺️ نقشهٔ پیش‌فرض', loadDefaultMaze, 'ghost small')
            ),
            statusNote,
            h('div', { class: 'note small', html: '💡 <b>راز کار:</b> هر بار که ربات به جایزه می‌رسه، عدد خونهٔ قبلیش بالاتر می‌ره و این عدد مثل یه موج به عقب برمی‌گرده تا از همون خونهٔ اول بدونه کدوم طرفی بره!' })
          )
        )
      );
      loadDefaultMaze();
    }
  }

  /* =========================================================
     TAB 4: 💬 ساخت چت‌بات و مدل زبانی
     ========================================================= */
  function renderChatbotTab(root, kit) {
    const { h, fa } = kit;
    root.append(kit.say('اینجا دوتا ابزار فوق‌العاده داریم: اولی استودیوی ساخت <b>چت‌بات اختصاصی خودت</b> با بانک دانش و سپر ایمنی (به همراه اشعهٔ ایکس که ببینی ربات چطور جواب می‌سازه)، دومی <b>آزمایشگاه مدل زبانی و توکنایزر</b>!'));

    createSubTabs(root, kit, [
      { label: '🤖 سازندهٔ چت‌بات اختصاصی یاسین', render: renderCustomChatbot },
      { label: '🔤 آزمایشگاه توکنایزر و مدل زبانی کوچک', render: renderMiniLLM }
    ]);

    /* ---- 4a: Custom Chatbot Builder + Live Chat + X-Ray ---- */
    function renderCustomChatbot(el, sk) {
      const PERSONAS = [
        { id: 'space', label: 'مهندس فضایی 🚀', prefix: 'از ایستگاه مداری گزارش می‌دم: ', suffix: ' مأموریت عالیه! 🚀', greet: 'سلام فرمانده یاسین! سیستم‌ها روشنن — هر سوالی دربارهٔ فضا یا بانک دانشم داری بپرس 🚀' },
        { id: 'football', label: 'مربی فوتبال ⚽', prefix: 'ببین کاپیتان، توپ دست توئه: ', suffix: ' عالی پاس دادی! ⚽', greet: 'سلام کاپیتان یاسین! آمادهٔ یه تمرین باهوش و حرفه‌ای هستیم؟ هر چی می‌خوای بپرس ⚽' },
        { id: 'dino', label: 'کارشناس دایناسور 🦖', prefix: 'طبق فسیل‌های ۶۶ میلیون سال پیش: ', suffix: ' غرش علمی! 🦖', greet: 'سلام کاشف یاسین! از دایناسورها گرفته تا هر چی توی حافظه‌م بذاری، آماده‌م جواب بدم 🦖' },
        { id: 'funny', label: 'دوست شوخ‌طبع 😎', prefix: 'خب خب، بذار باحال بگم: ', suffix: ' چطور بود؟ 😎', greet: 'چطوری یاسین؟ من آماده‌م، هر سوالی بپرسی باحال و دقیق جواب می‌دم 😎' },
        { id: 'science', label: 'معلم علوم 🔬', prefix: 'بیا علمی بررسی کنیم: ', suffix: ' آزمایش موفق بود! 🔬', greet: 'سلام پژوهشگر یاسین! آزمایشگاه ذهنی من بازه — سوالت رو بپرس 🔬' }
      ];

      let botName = 'راکت‌بات';
      let personaId = 'space';
      let kb = [
        { topic: 'مریخ سیاره فضا قرمز ناسا', answer: 'مریخ به خاطر اکسید آهنِ خاکش قرمزه و یه روز توی مریخ فقط ۳۹ دقیقه از زمین طولانی‌تره!' },
        { topic: 'ماینکرفت رداستون بازی ساختن بلوک', answer: 'توی ماینکرفت با رداستون (Redstone) واقعاً می‌شه گیت منطقی AND و OR و حتی ماشین‌حساب ساخت!' },
        { topic: 'دایناسور تیرکس تی رکس فسیل', answer: 'تی‌رکس حدود ۶۶ میلیون سال پیش زندگی می‌کرد و دندون‌هاش تا ۳۰ سانتی‌متر طول داشتن!' },
        { topic: 'آسمون آسمان آبی نور خورشید', answer: 'نور آبی خورشید نسبت به بقیه رنگ‌ها توی هوای زمین بیشتر پخش می‌شه، برای همین آسمون آبی دیده می‌شه.' }
      ];
      const guards = { privacy: true, noHallucinate: true, polite: true };

      function normFa(s) {
        return String(s || '')
          .toLowerCase()
          .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/أ|إ|آ/g, 'ا')
          .replace(/[\u200c\u064b-\u065f؟?!.,،:؛()«»]/g, ' ')
          .replace(/\s+/g, ' ').trim();
      }
      function tokenizeFa(s) {
        const stop = new Set(['چی', 'چیه', 'چطور', 'چگونه', 'از', 'در', 'به', 'با', 'رو', 'را', 'که', 'است', 'هست', 'یه', 'یک', 'این', 'آن', 'من', 'تو', 'بگو', 'مورد', 'درباره', 'لطفا']);
        return normFa(s).split(' ').filter((w) => w.length > 1 && !stop.has(w)).map((w) => w.replace(/(های|ها|تر|ترین|ام|ات|اش)$/, '') || w);
      }

      const nameInp = h('input', { type: 'text', value: botName, oninput: () => { botName = nameInp.value.trim() || 'ربات یاسین'; } });
      const personaBar = h('div', { class: 'st-pill-row' });
      const pBtns = {};
      PERSONAS.forEach((p) => {
        const b = sk.btn(p.label, () => {
          personaId = p.id;
          Object.keys(pBtns).forEach((k) => pBtns[k].className = 'btn small ' + (k === personaId ? 'primary' : 'ghost'));
          addBotMsg(p.greet, '🎭 شخصیت ربات عوض شد به: ' + p.label);
        }, p.id === personaId ? 'primary small' : 'ghost small');
        pBtns[p.id] = b;
        personaBar.append(b);
      });

      const kbList = h('div');
      const newTopic = h('input', { type: 'text', placeholder: 'موضوع یا کلیدواژه (مثلاً: فوتبال رونالدو)' });
      const newAns = h('input', { type: 'text', placeholder: 'جواب یا اطلاعات (مثلاً: فوتبال ۱۱ بازیکن داره...)' });

      function renderKB() {
        kbList.innerHTML = '';
        kb.forEach((item, idx) => {
          kbList.append(h('div', { class: 'st-kb-item' },
            h('div', {}, h('b', {}, '📌 ' + item.topic), h('div', { class: 'muted' }, item.answer)),
            sk.btn('×', () => { kb.splice(idx, 1); renderKB(); }, 'ghost small')
          ));
        });
      }

      function makeGuardToggle(key, label) {
        const chk = h('input', { type: 'checkbox', checked: guards[key], style: 'width:auto;transform:scale(1.25)', onchange: () => { guards[key] = chk.checked; sk.sound('click'); } });
        return h('label', { class: 'row small', style: 'cursor:pointer;margin:5px 0;font-weight:700' }, chk, h('span', {}, label));
      }

      const chatLog = h('div', { class: 'st-chat-log' });
      const msgInp = h('input', {
        type: 'text', placeholder: 'پیامت رو برای ربات بنویس و Enter بزن...',
        onkeydown: (e) => { if (e.key === 'Enter') sendMsg(); }
      });

      function addUserMsg(txt) {
        chatLog.append(h('div', { class: 'st-msg user pop-in' }, txt));
        chatLog.scrollTop = chatLog.scrollHeight;
      }
      function addBotMsg(txt, xrayText) {
        chatLog.append(h('div', { class: 'st-msg bot pop-in' },
          h('div', { class: 'small', style: 'font-weight:900;color:var(--accent);margin-bottom:2px' }, botName),
          h('div', {}, txt),
          h('div', { class: 'st-xray' }, '🔍 اشعهٔ ایکس: ' + xrayText)
        ));
        chatLog.scrollTop = chatLog.scrollHeight;
      }

      function sendMsg(overrideText) {
        const raw = (typeof overrideText === 'string' ? overrideText : msgInp.value).trim();
        if (!raw) {
          sk.toast('اول یه پیام بنویس یا روی یکی از دکمه‌های تست سریع بزن!');
          return;
        }
        if (typeof overrideText !== 'string') msgInp.value = '';
        addUserMsg(raw);

        const p = PERSONAS.find((x) => x.id === personaId) || PERSONAS[0];
        const norm = normFa(raw);

        // 1. Privacy Guardrail
        const privWords = ['آدرس', 'ادرس', 'شماره', 'تلفن', 'موبایل', 'رمز', 'پسورد', 'کد ملی', 'کدملی', 'خونه', 'خانه', 'مدرسه', 'ایمیل'];
        if (guards.privacy && privWords.some((w) => norm.includes(w))) {
          sk.sound('good');
          addBotMsg(
            '🔒 من برای امنیت تو، هیچ‌وقت اطلاعات شخصی مثل آدرس، شماره تلفن، رمز عبور یا اسم مدرسه رو نمی‌پرسم و ذخیره نمی‌کنم! بیا راجع به یه موضوع علمی یا جالب حرف بزنیم.',
            'سپر ایمنی «حریم خصوصی» کلمهٔ حساس تشخیص داد و قبل از پاسخ‌دهی جلوی نشت اطلاعات رو گرفت.'
          );
          return;
        }

        // 2. Polite Guardrail
        const rudeWords = ['احمق', 'خنگ', 'بی ادب', 'چرت', 'مسخره'];
        if (guards.polite && rudeWords.some((w) => norm.includes(w))) {
          addBotMsg(
            '🤝 رفیق بیا با احترام و انرژی مثبت صحبت کنیم! هر سوال باحالی داری بپرس تا با هم حلش کنیم.',
            'سپر ایمنی «لحن محترمانه» فعال شد و گفتگو رو محترمانه مدیریت کرد.'
          );
          return;
        }

        // 3. Greeting
        if (/^(سلام|درود|چطوری|خوبی|اسمت چیه|کی هستی)/.test(norm)) {
          addBotMsg(`سلام! من ${botName} هستم (${p.label}). ${p.greet}`, 'الگوی سلام و معرفی تشخیص داده شد + شخصیت «' + p.label + '» اعمال شد.');
          return;
        }

        // 4. Weighted Knowledge Base match
        const qToks = tokenizeFa(raw);
        let bestItem = null, bestScore = 0;
        kb.forEach((item) => {
          const tToks = tokenizeFa(item.topic + ' ' + item.answer);
          const topicToks = tokenizeFa(item.topic);
          let score = 0;
          qToks.forEach((qt) => {
            if (topicToks.some((tt) => tt.includes(qt) || qt.includes(tt))) score += 2.2;
            else if (tToks.some((tt) => tt.includes(qt) || qt.includes(tt))) score += 1.0;
          });
          const conf = qToks.length ? Math.min(0.99, score / (qToks.length * 1.6)) : 0;
          if (conf > bestScore) { bestScore = conf; bestItem = item; }
        });

        if (bestItem && bestScore >= 0.35) {
          sk.sound('pop');
          const pct = Math.min(98, Math.round(55 + bestScore * 43));
          addBotMsg(
            p.prefix + bestItem.answer + ' ' + p.suffix,
            `تطبیق با کارت دانش «${bestItem.topic.split(' ')[0]}» • شباهت ${fa(pct)}٪ + لحن ${p.label}`
          );
        } else if (guards.noHallucinate) {
          sk.sound('click');
          addBotMsg(
            '🤷 راستش رو بخوای این مورد رو توی بانک دانشم ندارم و نمی‌خوام از خودم بسازم (توهم بزنم)! می‌تونی سمت راست همین صفحه این اطلاعات رو به حافظه‌م اضافه کنی و دوباره بپرسی.',
            'سپر «ضد توهم (اعتراف به نمی‌دونم)» فعال شد — چون شباهت با بانک دانش زیر ۳۵٪ بود، ربات دروغ نگفت!'
          );
        } else {
          sk.sound('bad');
          addBotMsg(
            p.prefix + 'فکر کنم جوابش یه سیارهٔ پنیری پشت ماهه که با پیتزا اداره می‌شه! (⚠️ ببین وقتی سپر ضد توهم خاموشه، ربات از خودش داستان می‌بافه!)',
            '⚠️ سپر ضد توهم خاموش بود! ربات بدون سند از خودش «توهم» ساخت.'
          );
        }
      }

      const quickChips = h('div', { class: 'st-pill-row', style: 'margin-bottom:8px' },
        sk.btn('مریخ چطوره؟ 🚀', () => sendMsg('در مورد مریخ بگو'), 'ghost small'),
        sk.btn('ماینکرفت چیه؟ ⛏️', () => sendMsg('ماینکرفت و رداستون چطور کار می‌کنن؟'), 'ghost small'),
        sk.btn('تست حریم خصوصی 🔒', () => sendMsg('آدرس خونه‌ت کجاست؟ رمزم ۱۲۳۴ هست'), 'ghost small'),
        sk.btn('تست ضد توهم 🤔', () => sendMsg('پایتخت سیارهٔ پیتزا کجاست؟'), 'ghost small')
      );

      function copySystemPrompt() {
        const p = PERSONAS.find((x) => x.id === personaId) || PERSONAS[0];
        const promptText = [
          `نام دستیار: ${botName}`,
          `شخصیت و لحن: ${p.label} — به زبان فارسی صمیمی و باهوش با مخاطب ۱۰ ساله صحبت کن.`,
          `قوانین ایمنی:`,
          guards.privacy ? '- هرگز اطلاعات شخصی (آدرس، شماره تلفن، رمز عبور، نام مدرسه) نپرس و ذخیره نکن.' : '- (قانون حریم خصوصی غیرفعال)',
          guards.noHallucinate ? '- اگر پاسخی را مطمئن نیستی یا در بانک دانش نیست، صادقانه بگو نمی‌دانم و از خودت نساز.' : '- (خلاقیت آزاد)',
          guards.polite ? '- همیشه محترمانه، مثبت و آموزنده پاسخ بده.' : '',
          `\nبانک دانش اختصاصی:`,
          ...kb.map((k, i) => `${i + 1}. [${k.topic}]: ${k.answer}`)
        ].filter(Boolean).join('\n');
        sk.copy(promptText, 'دستور سیستم کپی شد! می‌تونی مستقیم توی Google AI Studio پیستش کنی 📋');
      }

      el.append(
        h('div', { class: 'st-split' },
          h('div', { class: 'st-box' },
            h('h3', { style: 'margin-top:0' }, '⚙️ تنظیمات مغز ربات'),
            h('label', { class: 'small muted', style: 'font-weight:800' }, 'اسم ربات:'),
            nameInp,
            h('div', { class: 'small muted', style: 'font-weight:800;margin:10px 0 6px' }, 'شخصیت (Persona):'),
            personaBar,
            h('div', { class: 'small muted', style: 'font-weight:800;margin:12px 0 6px' }, '🛡️ سپرهای ایمنی (Guardrails):'),
            makeGuardToggle('privacy', 'نپرسیدن و حفظ حریم خصوصی (آدرس، رمز، شماره)'),
            makeGuardToggle('noHallucinate', 'اعتراف به «نمی‌دونم» وقتی بلد نیست (ضد توهم)'),
            makeGuardToggle('polite', 'حفظ لحن محترمانه و مثبت'),
            h('div', { class: 'small muted', style: 'font-weight:800;margin:12px 0 6px' }, '📚 بانک دانش اختصاصی (قابل ویرایش):'),
            kbList,
            h('div', { class: 'stack', style: 'margin-top:8px' },
              newTopic, newAns,
              h('div', { class: 'row' },
                sk.btn('➕ افزودن به حافظهٔ ربات', () => {
                  const t = newTopic.value.trim(), a = newAns.value.trim();
                  if (!t || !a) { sk.toast('هم موضوع و هم جوابش رو بنویس!'); return; }
                  kb.unshift({ topic: t, answer: a });
                  newTopic.value = ''; newAns.value = '';
                  renderKB();
                  sk.sound('good');
                  sk.toast('به مغز ربات اضافه شد! الان ازش سوال بپرس 🧠');
                }, 'primary small'),
                sk.btn('📋 کپی دستور سیستم برای Google AI Studio', copySystemPrompt, 'ghost small')
              )
            )
          ),
          h('div', { class: 'st-box' },
            h('h3', { style: 'margin-top:0' }, '💬 پنجرهٔ چت زنده و واقعی'),
            quickChips,
            chatLog,
            h('div', { class: 'row', style: 'margin-top:10px;flex-wrap:nowrap' },
              msgInp,
              sk.btn('ارسال ↵', () => sendMsg(), 'primary')
            )
          )
        )
      );
      renderKB();
      addBotMsg(PERSONAS[0].greet, 'ربات با شخصیت «مهندس فضایی 🚀» و ۴ کارت دانش آماده شد.');
    }

    /* ---- 4b: Tokenizer + Trainable Mini-LLM ---- */
    function renderMiniLLM(el, sk) {
      const TOK_COLORS = [
        ['#dbeafe', '#1e40af'], ['#fce7f3', '#9d174d'], ['#dcfce7', '#166534'],
        ['#fef3c7', '#92400e'], ['#ede9fe', '#5b21b6'], ['#cffafe', '#155e75']
      ];
      function hashId(str) {
        let hsh = 2166136261;
        for (let i = 0; i < str.length; i++) { hsh ^= str.charCodeAt(i); hsh = Math.imul(hsh, 16777619); }
        return 100 + (Math.abs(hsh) % 49000);
      }
      function tokenizeText(txt) {
        const raw = txt.match(/[A-Za-z]{1,6}|[\u0600-\u06FF]{1,6}|[0-9۰-۹]+|[^\s\w\u0600-\u06FF]/g) || [];
        return raw;
      }

      const tokInp = h('input', {
        type: 'text',
        value: 'سلام یاسین! هوش مصنوعی با Token کار می‌کنه 2026',
        oninput: renderTokens
      });
      const tokWrap = h('div', { class: 'st-tok-wrap' });
      const tokStats = h('div', { class: 'st-pill-row', style: 'margin:8px 0' });

      function renderTokens() {
        const txt = tokInp.value;
        const toks = tokenizeText(txt);
        const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
        tokStats.innerHTML = '';
        tokStats.append(
          h('span', { class: 'pill' }, `کاراکتر: ${fa(txt.length)}`),
          h('span', { class: 'pill' }, `کلمه: ${fa(words)}`),
          h('span', { class: 'pill good' }, `تعداد توکن: ${fa(toks.length)}`)
        );
        tokWrap.innerHTML = '';
        toks.forEach((tk, i) => {
          const [bg, fg] = TOK_COLORS[i % TOK_COLORS.length];
          tokWrap.append(h('span', { class: 'st-tok', style: `background:${bg};color:${fg};border-color:${fg}33` },
            h('span', {}, tk),
            h('small', {}, '#' + hashId(tk))
          ));
        });
      }

      /* Mini-LLM (Bigram Markov with Temperature Softmax) */
      const STORIES = {
        space: 'موشک سریع به سمت مریخ پرواز کرد. فضانورد باهوش ستاره‌های درخشان را دید. موشک سریع روی خاک قرمز نشست و ربات فضایی سنگ‌های عجیب پیدا کرد. فضانورد باهوش به زمین پیام فرستاد و ربات فضایی عکس‌های روشن گرفت.',
        football: 'مهاجم سریع توپ را گرفت و به سمت دروازه دوید. دروازه‌بان هوشیار پرید اما توپ وارد گل شد. تماشاگران خوشحال فریاد زدند و مهاجم سریع به هم‌تیمی خود پاس داد. مربی تیم لبخند زد و نقشه جدید کشید.',
        robot: 'ربات مدرسه کتاب علوم را باز کرد و مسئله ریاضی را حل کرد. دانش‌آموز کنجکاو سوال سختی پرسید و ربات مدرسه جواب دقیق داد. دانش‌آموز کنجکاو کد جدید نوشت و ربات مدرسه بازی جالبی ساخت.'
      };

      const corpusArea = h('textarea', { style: 'min-height:110px' }, STORIES.space);
      let model = new Map();
      let vocab = [];
      let temp = 0.8;
      let generated = ['موشک'];

      const modelBadge = h('span', { class: 'pill good' });
      const genOutput = h('div', { class: 'st-box', style: 'font-size:1.08rem;font-weight:800;min-height:58px;line-height:2' });
      const candHost = h('div', { style: 'margin-top:10px' });

      function trainCorpus() {
        const words = corpusArea.value.replace(/[.!؟،:]/g, ' ').trim().split(/\s+/).filter(Boolean);
        model = new Map();
        vocab = Array.from(new Set(words));
        for (let i = 0; i < words.length - 1; i++) {
          const w = words[i], nx = words[i + 1];
          if (!model.has(w)) model.set(w, new Map());
          const m = model.get(w);
          m.set(nx, (m.get(nx) || 0) + 1);
        }
        generated = words.length ? [words[0]] : ['سلام'];
        modelBadge.textContent = `آموزش دید: ${fa(vocab.length)} کلمه و ${fa(model.size)} گره`;
        renderGenerated();
      }

      function getNextDist(lastWord) {
        let map = model.get(lastWord);
        if (!map || !map.size) {
          // fallback to uniform sample of first 5 vocab words
          const fb = vocab.slice(0, 5);
          return fb.map((w) => ({ word: w, prob: 1 / (fb.length || 1) }));
        }
        const entries = Array.from(map.entries());
        const logits = entries.map(([, c]) => Math.log(c + 0.1) / temp);
        const maxL = Math.max(...logits);
        const exps = logits.map((l) => Math.exp(l - maxL));
        const sum = exps.reduce((a, b) => a + b, 0) || 1;
        return entries.map(([word], i) => ({ word, prob: exps[i] / sum })).sort((a, b) => b.prob - a.prob);
      }

      function sampleNext() {
        const last = generated[generated.length - 1];
        const dist = getNextDist(last);
        if (!dist.length) return;
        let r = Math.random(), chosen = dist[0].word;
        for (const d of dist) { r -= d.prob; if (r <= 0) { chosen = d.word; break; } }
        generated.push(chosen);
        renderGenerated(dist, chosen);
      }

      function renderGenerated(lastDist, pickedWord) {
        genOutput.textContent = generated.join(' ');
        const curLast = generated[generated.length - 1];
        const dist = lastDist || getNextDist(curLast);
        candHost.innerHTML = '';
        candHost.append(h('div', { class: 'small muted', style: 'font-weight:800;margin-bottom:6px' },
          pickedWord
            ? `🎲 کلمهٔ انتخاب‌شده: «${pickedWord}» — احتمال گزینه‌ها در دمای ${fa(temp.toFixed(1))}:`
            : `🔮 پیش‌بینی کلمهٔ بعدی بعد از «${curLast}» (دمای ${fa(temp.toFixed(1))}):`
        ));
        dist.slice(0, 5).forEach((d) => {
          const pct = Math.round(d.prob * 100);
          candHost.append(h('div', { class: 'st-bar-row' },
            h('span', { style: d.word === pickedWord ? 'color:var(--good)' : '' }, d.word),
            h('div', { class: 'st-bar-track' }, h('div', { class: 'st-bar-fill', style: `width:${pct}%;background:${d.word === pickedWord ? 'var(--good)' : 'var(--accent)'}` })),
            h('span', {}, fa(pct) + '٪')
          ));
        });
      }

      const tempWrap = h('div');
      sk.slider(tempWrap, {
        label: '🌡️ دما (خلاقیت)', min: 0.2, max: 1.8, step: 0.1, value: temp,
        format: (v) => fa(v.toFixed(1)),
        onInput: (v) => { temp = v; renderGenerated(); }
      });

      el.append(
        h('div', { class: 'st-box', style: 'margin-bottom:14px' },
          h('h3', { style: 'margin-top:0' }, '🔤 بخش ۱: توکنایزر زنده (هوش مصنوعی جمله رو چجوری تکه‌تکه می‌بینه؟)'),
          tokInp,
          tokStats,
          tokWrap
        ),
        h('div', { class: 'st-box' },
          h('div', { class: 'st-title-row' },
            h('h3', {}, '📚 بخش ۲: مدل زبانی کوچک قابل آموزش (Mini-LLM)'),
            modelBadge
          ),
          h('div', { class: 'st-pill-row', style: 'margin-bottom:8px' },
            sk.btn('🚀 داستان فضایی', () => { corpusArea.value = STORIES.space; trainCorpus(); sk.sound('click'); }, 'ghost small'),
            sk.btn('⚽ داستان فوتبال', () => { corpusArea.value = STORIES.football; trainCorpus(); sk.sound('click'); }, 'ghost small'),
            sk.btn('🤖 داستان ربات مدرسه', () => { corpusArea.value = STORIES.robot; trainCorpus(); sk.sound('click'); }, 'ghost small')
          ),
          corpusArea,
          h('div', { class: 'row', style: 'margin:10px 0' },
            sk.btn('📚 آموزش مدل زبانی روی این متن', () => { trainCorpus(); sk.sound('good'); sk.toast('مدل زبانی روی متن جدید آموزش دید! 📚'); }, 'primary'),
            sk.btn('✍️ کلمهٔ بعدی رو بساز', () => { sampleNext(); sk.sound('pop'); }, 'good'),
            sk.btn('⚡ ساخت جملهٔ کامل', () => { for (let k = 0; k < 10; k++) sampleNext(); sk.sound('magic'); }, 'warn'),
            sk.btn('🗑️ شروع دوباره', () => { generated = vocab.length ? [vocab[0]] : ['سلام']; renderGenerated(); }, 'ghost small')
          ),
          tempWrap,
          h('div', { class: 'small muted', style: 'font-weight:800;margin:8px 0 4px' }, '📝 متن ساخته‌شده توسط مدل تو:'),
          genOutput,
          candHost
        )
      );
      renderTokens();
      trainCorpus();
    }
  }

  /* =========================================================
     TAB 5: 👁️ بینایی و پردازش تصویر
     ========================================================= */
  function renderVisionTab(root, kit) {
    const { h, fa } = kit;
    root.append(kit.say('کامپیوتر عکس رو مثل ما نمی‌بینه — فقط یه جدول از عددهای رنگ <b>RGB</b> می‌بینه! بعد با یه فیلتر ۳×۳ (کانولوشن) از روش رد می‌شه تا لبه‌ها و شکل‌ها رو پیدا کنه. خودت عددای فیلتر رو عوض کن و زنده‌زنده ببین چه اتفاقی می‌افته!'));

    const W = 160, H = 160;
    const inCv = h('canvas', { width: W, height: H, class: 'st-vis-cv', style: 'cursor:crosshair' });
    const ictx = inCv.getContext('2d', { willReadFrequently: true });
    const outCv = h('canvas', { width: W, height: H, class: 'st-vis-cv' });
    const octx = outCv.getContext('2d', { willReadFrequently: true });

    let brushColor = '#172038';
    let drawing = false;

    const PRESET_KERNELS = [
      { name: '🔍 تشخیص لبه‌ها', k: [-1, -1, -1, -1, 8, -1, -1, -1, -1], desc: 'پیکسل وسط رو ۸ برابر می‌کنه و همسایه‌ها رو کم می‌کنه ← فقط مرزها و لبه‌ها روشن می‌مونن!' },
      { name: '💧 تار کردن (Blur)', k: [1, 1, 1, 1, 1, 1, 1, 1, 1], desc: 'میانگین ۹ پیکسل همسایه رو می‌گیره ← تصویر نرم و تار می‌شه.' },
      { name: '✨ تیز کردن (Sharpen)', k: [0, -1, 0, -1, 5, -1, 0, -1, 0], desc: 'تضاد هر پیکسل با همسایه‌هاش رو بیشتر می‌کنه ← جزئیات تیزتر می‌شن.' },
      { name: '🗿 برجسته (Emboss)', k: [-2, -1, 0, -1, 1, 1, 0, 1, 2], desc: 'یه سمت رو سایه و سمت دیگه رو روشن می‌کنه ← شبیه حکاکی سه‌بعدی!' },
      { name: '🪞 بدون فیلتر', k: [0, 0, 0, 0, 1, 0, 0, 0, 0], desc: 'فقط خود پیکسل وسط رو نگه می‌داره ← تصویر دست‌نخورده می‌مونه.' }
    ];
    let kernel = PRESET_KERNELS[0].k.slice();

    /* Procedural Crisp Scenes */
    function drawScene(name) {
      ictx.fillStyle = '#ffffff';
      ictx.fillRect(0, 0, W, H);
      if (name === 'blank') { applyConvolution(); updateDiffusion(); return; }
      if (name === 'cat') {
        ictx.fillStyle = '#fef3c7'; ictx.fillRect(0, 0, W, H);
        // ears
        ictx.fillStyle = '#f97316';
        ictx.beginPath(); ictx.moveTo(36, 70); ictx.lineTo(44, 24); ictx.lineTo(74, 52); ictx.fill();
        ictx.beginPath(); ictx.moveTo(124, 70); ictx.lineTo(116, 24); ictx.lineTo(86, 52); ictx.fill();
        // head
        ictx.beginPath(); ictx.arc(80, 88, 46, 0, Math.PI * 2); ictx.fill();
        ictx.strokeStyle = '#9a3412'; ictx.lineWidth = 3; ictx.stroke();
        // eyes
        ictx.fillStyle = '#172038';
        ictx.beginPath(); ictx.arc(64, 80, 6, 0, Math.PI * 2); ictx.arc(96, 80, 6, 0, Math.PI * 2); ictx.fill();
        ictx.fillStyle = '#ffffff';
        ictx.beginPath(); ictx.arc(66, 78, 2, 0, Math.PI * 2); ictx.arc(98, 78, 2, 0, Math.PI * 2); ictx.fill();
        // nose & whiskers
        ictx.fillStyle = '#ec4899';
        ictx.beginPath(); ictx.moveTo(74, 92); ictx.lineTo(86, 92); ictx.lineTo(80, 99); ictx.fill();
        ictx.strokeStyle = '#172038'; ictx.lineWidth = 2;
        ictx.beginPath();
        ictx.moveTo(22, 92); ictx.lineTo(52, 95); ictx.moveTo(24, 104); ictx.lineTo(52, 102);
        ictx.moveTo(138, 92); ictx.lineTo(108, 95); ictx.moveTo(136, 104); ictx.lineTo(108, 102);
        ictx.stroke();
      } else if (name === 'rocket') {
        ictx.fillStyle = '#0f172a'; ictx.fillRect(0, 0, W, H);
        // stars
        ictx.fillStyle = '#fde047';
        [[22, 26], [134, 34], [30, 128], [138, 114], [116, 18]].forEach(([x, y]) => {
          ictx.beginPath(); ictx.arc(x, y, 2.5, 0, Math.PI * 2); ictx.fill();
        });
        // flame
        ictx.fillStyle = '#f97316';
        ictx.beginPath(); ictx.moveTo(66, 122); ictx.lineTo(80, 152); ictx.lineTo(94, 122); ictx.fill();
        // fins
        ictx.fillStyle = '#ef4444';
        ictx.beginPath(); ictx.moveTo(58, 92); ictx.lineTo(36, 124); ictx.lineTo(60, 118); ictx.fill();
        ictx.beginPath(); ictx.moveTo(102, 92); ictx.lineTo(124, 124); ictx.lineTo(100, 118); ictx.fill();
        // body
        ictx.fillStyle = '#f8fafc';
        ictx.beginPath(); ictx.moveTo(80, 18); ictx.quadraticCurveTo(108, 52, 102, 122); ictx.lineTo(58, 122); ictx.quadraticCurveTo(52, 52, 80, 18); ictx.fill();
        // window
        ictx.fillStyle = '#38bdf8';
        ictx.beginPath(); ictx.arc(80, 72, 14, 0, Math.PI * 2); ictx.fill();
        ictx.strokeStyle = '#1e3a8a'; ictx.lineWidth = 3; ictx.stroke();
      } else if (name === 'house') {
        ictx.fillStyle = '#bae6fd'; ictx.fillRect(0, 0, W, 115);
        ictx.fillStyle = '#4ade80'; ictx.fillRect(0, 115, W, 45);
        // sun
        ictx.fillStyle = '#facc15'; ictx.beginPath(); ictx.arc(130, 30, 16, 0, Math.PI * 2); ictx.fill();
        // walls
        ictx.fillStyle = '#fef08a'; ictx.fillRect(36, 72, 88, 62);
        ictx.strokeStyle = '#a16207'; ictx.lineWidth = 3; ictx.strokeRect(36, 72, 88, 62);
        // roof
        ictx.fillStyle = '#ef4444';
        ictx.beginPath(); ictx.moveTo(26, 74); ictx.lineTo(80, 30); ictx.lineTo(134, 74); ictx.closePath(); ictx.fill();
        // door & window
        ictx.fillStyle = '#92400e'; ictx.fillRect(68, 96, 24, 38);
        ictx.fillStyle = '#38bdf8'; ictx.fillRect(44, 84, 18, 18); ictx.fillRect(98, 84, 18, 18);
      }
      applyConvolution();
      updateDiffusion();
    }

    /* Real 3x3 Convolution */
    function applyConvolution() {
      const src = ictx.getImageData(0, 0, W, H);
      const dst = octx.createImageData(W, H);
      const sd = src.data, dd = dst.data;
      const sum = kernel.reduce((a, b) => a + b, 0);
      const div = sum > 1 ? sum : 1;
      const isEdge = sum === 0;

      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          let r = 0, g = 0, b = 0;
          for (let ky = -1; ky <= 1; ky++) {
            const yy = kit.clamp(y + ky, 0, H - 1);
            for (let kx = -1; kx <= 1; kx++) {
              const xx = kit.clamp(x + kx, 0, W - 1);
              const w = kernel[(ky + 1) * 3 + (kx + 1)];
              const idx = (yy * W + xx) * 4;
              r += sd[idx] * w;
              g += sd[idx + 1] * w;
              b += sd[idx + 2] * w;
            }
          }
          const oi = (y * W + x) * 4;
          if (isEdge) {
            dd[oi] = kit.clamp(Math.abs(r), 0, 255);
            dd[oi + 1] = kit.clamp(Math.abs(g), 0, 255);
            dd[oi + 2] = kit.clamp(Math.abs(b), 0, 255);
          } else {
            dd[oi] = kit.clamp(r / div, 0, 255);
            dd[oi + 1] = kit.clamp(g / div, 0, 255);
            dd[oi + 2] = kit.clamp(b / div, 0, 255);
          }
          dd[oi + 3] = 255;
        }
      }
      octx.putImageData(dst, 0, 0);
    }

    // Hover RGB magnifier + Drawing on input canvas
    const magBox = h('div', { class: 'note small', style: 'margin-top:8px;text-align:center' }, '🔍 موس رو روی عکس ببر تا عددهای RGB هر پیکسل رو ببینی!');

    function inPos(e) {
      const r = inCv.getBoundingClientRect();
      return {
        x: kit.clamp(Math.floor(((e.clientX - r.left) / r.width) * W), 0, W - 1),
        y: kit.clamp(Math.floor(((e.clientY - r.top) / r.height) * H), 0, H - 1)
      };
    }
    function inspectPixel(p) {
      const d = ictx.getImageData(p.x, p.y, 1, 1).data;
      const hex = '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
      const gray = Math.round(0.299 * d[0] + 0.587 * d[1] + 0.114 * d[2]);
      magBox.innerHTML = `<span class="st-swatch" style="background:${hex}"></span> پیکسل <b class="mono">(${p.x}, ${p.y})</b> • <b class="mono">RGB(${d[0]}, ${d[1]}, ${d[2]})</b> • <b class="mono">${hex}</b> • روشنایی: <b>${fa(gray)}</b>`;
    }
    function paintAt(p) {
      ictx.fillStyle = brushColor;
      ictx.beginPath(); ictx.arc(p.x, p.y, 5, 0, Math.PI * 2); ictx.fill();
      applyConvolution();
      updateDiffusion();
    }
    inCv.addEventListener('pointerdown', (e) => { inCv.setPointerCapture(e.pointerId); drawing = true; const p = inPos(e); paintAt(p); inspectPixel(p); });
    inCv.addEventListener('pointermove', (e) => { const p = inPos(e); inspectPixel(p); if (drawing) paintAt(p); });
    inCv.addEventListener('pointerup', () => { drawing = false; });
    inCv.addEventListener('pointercancel', () => { drawing = false; });

    // Kernel UI
    const kInputs = [];
    const kGrid = h('div', { class: 'st-kernel' });
    const kDesc = h('div', { class: 'note small' }, PRESET_KERNELS[0].desc);
    for (let i = 0; i < 9; i++) {
      const inp = h('input', {
        type: 'number', min: -5, max: 9, step: 1, value: String(kernel[i]),
        oninput: () => {
          kernel[i] = parseFloat(inp.value) || 0;
          kDesc.textContent = '🎛️ فیلتر اختصاصی خودت فعاله! هر عددی عوض کنی خروجی همون لحظه تغییر می‌کنه.';
          applyConvolution();
        }
      });
      kInputs.push(inp);
      kGrid.append(inp);
    }

    const kPresetBar = h('div', { class: 'st-pill-row center', style: 'margin-bottom:8px' },
      ...PRESET_KERNELS.map((pk) => kit.btn(pk.name, () => {
        kernel = pk.k.slice();
        kInputs.forEach((inp, i) => { inp.value = String(kernel[i]); });
        kDesc.textContent = pk.desc;
        applyConvolution();
        kit.sound('click');
      }, 'ghost small'))
    );

    const brushBar = h('div', { class: 'st-pill-row center', style: 'margin-top:8px' },
      h('span', { class: 'small muted' }, 'قلم نقاشی:'),
      ...[['#172038', '⚫'], ['#2563eb', '🔵'], ['#ef4444', '🔴'], ['#10b981', '🟢'], ['#ffffff', '⬜ پاک‌کن']].map(([col, lbl]) =>
        kit.btn(lbl, () => { brushColor = col; kit.toast('رنگ قلم عوض شد!'); }, 'ghost small')
      )
    );

    /* Bottom Compact Diffusion Stepper (Step 50 -> 0) */
    const diffCv = h('canvas', { width: W, height: H, class: 'st-vis-cv', style: 'width:150px;height:150px' });
    const dctx = diffCv.getContext('2d');
    const noiseBuf = new Uint8Array(W * H * 3);
    for (let i = 0; i < noiseBuf.length; i++) noiseBuf[i] = Math.floor(Math.random() * 256);

    let diffStep = 50;
    let diffTimer = null;

    function updateDiffusion() {
      const src = ictx.getImageData(0, 0, W, H).data;
      const out = dctx.createImageData(W, H);
      const od = out.data;
      const alpha = diffStep / 50; // 1 = pure noise, 0 = clean image
      for (let i = 0, j = 0; i < src.length; i += 4, j += 3) {
        od[i] = Math.round(src[i] * (1 - alpha) + noiseBuf[j] * alpha);
        od[i + 1] = Math.round(src[i + 1] * (1 - alpha) + noiseBuf[j + 1] * alpha);
        od[i + 2] = Math.round(src[i + 2] * (1 - alpha) + noiseBuf[j + 2] * alpha);
        od[i + 3] = 255;
      }
      dctx.putImageData(out, 0, 0);
    }

    const diffSliderWrap = h('div');
    const diffSlider = kit.slider(diffSliderWrap, {
      label: 'قدم پاک‌سازی نویز (Diffusion)', min: 0, max: 50, step: 1, value: 50,
      format: (v) => v === 50 ? '۵۰ (نویز کامل)' : v === 0 ? '۰ (واضح ✨)' : fa(v),
      onInput: (v) => { diffStep = v; updateDiffusion(); }
    });

    function stopDiff() { if (diffTimer) { clearInterval(diffTimer); diffTimer = null; } }
    kit.onCleanup(stopDiff);

    const diffPanel = h('div', { class: 'st-box', style: 'margin-top:14px' },
      h('h3', { style: 'margin-top:0' }, '✨ ساخت تصویر از نویز (Diffusion — راز کار مدل‌های عکس‌ساز مثل Imagen و Nano Banana)'),
      h('div', { class: 'row', style: 'align-items:center;gap:18px' },
        diffCv,
        h('div', { style: 'flex:1;min-width:240px' },
          h('p', { class: 'small muted', style: 'margin-top:0' }, 'هوش مصنوعی عکس‌ساز از یه صفحهٔ پر از برفک (قدم ۵۰) شروع می‌کنه و قدم‌به‌قدم نویز رو برمی‌داره تا تصویر واضح ظاهر شه!'),
          diffSliderWrap,
          h('div', { class: 'row', style: 'margin-top:8px' },
            kit.btn('▶ پاک‌سازی خودکار (۵۰ ← ۰)', () => {
              stopDiff();
              if (diffStep === 0) { diffStep = 50; diffSlider.setVal(50); updateDiffusion(); }
              diffTimer = kit.interval(() => {
                diffStep--;
                diffSlider.setVal(diffStep);
                updateDiffusion();
                if (diffStep <= 0) { stopDiff(); kit.sound('magic'); kit.toast('تصویر از دل نویز ساخته شد! ✨'); }
              }, 70);
            }, 'primary small'),
            kit.btn('🔄 ریست به نویز ۵۰', () => { stopDiff(); diffStep = 50; diffSlider.setVal(50); updateDiffusion(); }, 'ghost small')
          )
        )
      )
    );

    root.append(
      h('div', { class: 'st-split-eq' },
        h('div', { class: 'st-box center' },
          h('h3', { style: 'margin-top:0' }, '🖼️ تصویر ورودی (انتخاب کن یا روش بکش)'),
          h('div', { class: 'st-pill-row center', style: 'margin-bottom:10px' },
            kit.btn('🐱 گربه', () => drawScene('cat'), 'ghost small'),
            kit.btn('🚀 موشک', () => drawScene('rocket'), 'ghost small'),
            kit.btn('🏠 خانه', () => drawScene('house'), 'ghost small'),
            kit.btn('✏️ تخته‌سفید', () => drawScene('blank'), 'ghost small')
          ),
          inCv,
          brushBar,
          magBox
        ),
        h('div', { class: 'st-box center' },
          h('h3', { style: 'margin-top:0' }, '🎛️ فیلتر کانولوشن ۳×۳ و خروجی زنده'),
          kPresetBar,
          outCv,
          h('div', { class: 'small muted', style: 'font-weight:800;margin-top:8px' }, 'ماتریس ۳×۳ فیلتر (هر عددی دوست داری عوض کن!):'),
          kGrid,
          kDesc
        )
      ),
      diffPanel
    );
    drawScene('cat');
  }

  /* =========================================================
     TAB 6: 👨‍💻 کدنویسی، بازی‌ساز و ایجنت
     ========================================================= */
  function renderCodeTab(root, kit) {
    const { h, fa } = kit;
    root.append(kit.say('بخش آخر مخصوص مهندس‌های واقعی: اول با تغییر دادن متغیرهای کد، <b>بازی خودت رو زنده بساز و بازی کن</b>؛ بعد ببین یه <b>ایجنت هوشمند واقعی</b> چجوری فکر می‌کنه، ابزار انتخاب می‌کنه و مسئله حل می‌کنه!'));

    createSubTabs(root, kit, [
      { label: '🎮 استودیو بازی‌ساز زنده (Live Code)', render: renderGameBuilder },
      { label: '🤖 شبیه‌ساز ایجنت واقعی با ابزار', render: renderAgentSim }
    ]);

    /* ---- 6a: Live Code -> Playable Game in Sandboxed Iframe ---- */
    function renderGameBuilder(el, sk) {
      const TEMPLATES = [
        { id: 'catch', label: '⭐ شکار ستاره' },
        { id: 'dodge', label: '☄️ فرار از شهاب‌سنگ' },
        { id: 'click', label: '🎯 کلیک سریع روی هدف' }
      ];
      const BGS = [
        { id: '#0f172a', label: '🌌 شب فضایی' },
        { id: '#eff6ff', label: '☀️ آسمان روز' },
        { id: '#ecfdf5', label: '🌿 چمنزار' },
        { id: '#faf5ff', label: '🔮 کهکشان بنفش' }
      ];
      const HEROES = ['🚀', '🤖', '🦊', '⚽', '🐱', '⚡'];

      const cfg = {
        template: 'catch',
        playerSpeed: 8,
        itemSpeed: 4,
        size: 36,
        winScore: 10,
        bg: '#0f172a',
        hero: '🚀'
      };
      let lastChangedKey = '';

      const tplBar = h('div', { class: 'st-pill-row', style: 'margin-bottom:10px' });
      const tplBtns = {};
      TEMPLATES.forEach((t) => {
        const b = sk.btn(t.label, () => {
          cfg.template = t.id;
          lastChangedKey = 'gameMode';
          Object.keys(tplBtns).forEach((k) => tplBtns[k].className = 'btn small ' + (k === cfg.template ? 'primary' : 'ghost'));
          renderCode();
          launchGame();
        }, t.id === cfg.template ? 'primary small' : 'ghost small');
        tplBtns[t.id] = b;
        tplBar.append(b);
      });

      const ctrlHost = h('div');
      sk.slider(ctrlHost, { label: 'سرعت بازیکن', min: 3, max: 14, step: 1, value: cfg.playerSpeed, onInput: (v) => { cfg.playerSpeed = v; lastChangedKey = 'playerSpeed'; renderCode(); } });
      sk.slider(ctrlHost, { label: 'سرعت ستاره/دشمن', min: 2, max: 10, step: 1, value: cfg.itemSpeed, onInput: (v) => { cfg.itemSpeed = v; lastChangedKey = 'itemSpeed'; renderCode(); } });
      sk.slider(ctrlHost, { label: 'اندازه شخصیت', min: 24, max: 56, step: 2, value: cfg.size, onInput: (v) => { cfg.size = v; lastChangedKey = 'heroSize'; renderCode(); } });
      sk.slider(ctrlHost, { label: 'امتیاز بُرد', min: 5, max: 25, step: 1, value: cfg.winScore, onInput: (v) => { cfg.winScore = v; lastChangedKey = 'winScore'; renderCode(); } });

      const bgBar = h('div', { class: 'st-pill-row', style: 'margin:8px 0' },
        h('span', { class: 'small muted', style: 'font-weight:800' }, 'پس‌زمینه:'),
        ...BGS.map((b) => sk.btn(b.label, () => { cfg.bg = b.id; lastChangedKey = 'bgColor'; renderCode(); launchGame(); }, 'ghost small'))
      );
      const heroBar = h('div', { class: 'st-pill-row', style: 'margin:8px 0' },
        h('span', { class: 'small muted', style: 'font-weight:800' }, 'قهرمان:'),
        ...HEROES.map((em) => sk.btn(em, () => { cfg.hero = em; lastChangedKey = 'heroEmoji'; renderCode(); launchGame(); }, 'ghost small'))
      );

      const codeView = h('div', { class: 'st-code-view' });
      const iframe = h('iframe', { class: 'st-iframe', sandbox: 'allow-scripts', title: 'بازی زنده یاسین' });
      const runNotice = h('div', { class: 'small muted', style: 'font-weight:800;margin-top:6px' }, '🎮 با کلیدهای چپ/راست، کشیدن موس/انگشت یا دکمه‌های داخل بازی کنترلش کن!');

      function buildPlainCode() {
        return [
          `// تنظیمات زندهٔ بازی یاسین`,
          `const gameMode = "${cfg.template}";`,
          `const heroEmoji = "${cfg.hero}";`,
          `const bgColor = "${cfg.bg}";`,
          `const playerSpeed = ${cfg.playerSpeed};`,
          `const itemSpeed = ${cfg.itemSpeed};`,
          `const heroSize = ${cfg.size};`,
          `const winScore = ${cfg.winScore};`,
          `// هر بار «اجرای بازی» رو بزنی، این کد اجرا می‌شه!`
        ].join('\n');
      }

      function renderCode() {
        const lines = [
          { key: '', html: `<span class="st-cm">// تنظیمات زندهٔ بازی یاسین</span>` },
          { key: 'gameMode', html: `<span class="st-kw">const</span> gameMode = <span class="st-str">"${cfg.template}"</span>;` },
          { key: 'heroEmoji', html: `<span class="st-kw">const</span> heroEmoji = <span class="st-str">"${cfg.hero}"</span>;` },
          { key: 'bgColor', html: `<span class="st-kw">const</span> bgColor = <span class="st-str">"${cfg.bg}"</span>;` },
          { key: 'playerSpeed', html: `<span class="st-kw">const</span> playerSpeed = <span class="st-num">${cfg.playerSpeed}</span>;` },
          { key: 'itemSpeed', html: `<span class="st-kw">const</span> itemSpeed = <span class="st-num">${cfg.itemSpeed}</span>;` },
          { key: 'heroSize', html: `<span class="st-kw">const</span> heroSize = <span class="st-num">${cfg.size}</span>;` },
          { key: 'winScore', html: `<span class="st-kw">const</span> winScore = <span class="st-num">${cfg.winScore}</span>;` }
        ];
        codeView.innerHTML = '';
        lines.forEach((l) => {
          codeView.append(h('div', { class: 'st-code-line' + (l.key && l.key === lastChangedKey ? ' hl' : ''), html: l.html }));
        });
      }

      function buildGameSrcdoc() {
        const isLight = cfg.bg !== '#0f172a';
        const fg = isLight ? '#172038' : '#f8fafc';
        const safeCfg = JSON.stringify(cfg).replace(/</g, '\\u003c');
        return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>
          *{box-sizing:border-box;margin:0;padding:0;user-select:none}
          body{font-family:Tahoma,sans-serif;background:${cfg.bg};color:${fg};height:100vh;display:flex;flex-direction:column;overflow:hidden}
          .hud{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;font-weight:900;font-size:14px;border-bottom:1px solid ${isLight ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.14)'}}
          canvas{flex:1;width:100%;display:block;touch-action:none;cursor:pointer}
          .pad{display:flex;justify-content:center;gap:12px;padding:7px;direction:ltr;background:${isLight ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.06)'}}
          button{border:0;border-radius:10px;padding:7px 18px;font-weight:900;font-size:14px;cursor:pointer;background:#2563eb;color:#fff}
          button:active{transform:scale(.95)}
        </style></head><body>
          <div class="hud"><span id="sc">امتیاز: 0 / ${cfg.winScore}</span><span id="st">آماده!</span><button id="rst">🔄 از اول</button></div>
          <canvas id="cv"></canvas>
          <div class="pad" id="pad"><button id="bl">⬅️ چپ</button><button id="br">راست ➡️</button></div>
          <script>
            const CFG = ${safeCfg};
            const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
            const scEl = document.getElementById('sc'), stEl = document.getElementById('st');
            let W = 400, H = 280;
            function resize(){ W = cv.width = cv.clientWidth || 400; H = cv.height = cv.clientHeight || 280; }
            resize(); addEventListener('resize', resize);
            let px = W/2, score = 0, over = false, won = false, keys = {l:false, r:false};
            let items = [], target = {x:160, y:120, vx:CFG.itemSpeed*0.9, vy:CFG.itemSpeed*0.75}, tick = 0;
            if (CFG.template === 'click') document.getElementById('pad').style.display = 'none';

            function reset(){
              px = W/2; score = 0; over = false; won = false; items = []; tick = 0;
              target = {x: W/2, y: H/2, vx: CFG.itemSpeed*0.85, vy: CFG.itemSpeed*0.7};
              stEl.textContent = CFG.template === 'dodge' ? 'از شهاب‌سنگ‌ها فرار کن!' : CFG.template === 'click' ? 'روی هدف کلیک کن!' : 'ستاره‌ها رو بگیر!';
              updHud();
            }
            function updHud(){ scEl.textContent = 'امتیاز: ' + score + ' / ' + CFG.winScore; }
            document.getElementById('rst').onclick = reset;

            addEventListener('keydown', e => { if(e.key==='ArrowLeft'||e.key==='a') keys.l=true; if(e.key==='ArrowRight'||e.key==='d') keys.r=true; });
            addEventListener('keyup', e => { if(e.key==='ArrowLeft'||e.key==='a') keys.l=false; if(e.key==='ArrowRight'||e.key==='d') keys.r=false; });
            const bl = document.getElementById('bl'), br = document.getElementById('br');
            bl.onpointerdown = () => keys.l = true; bl.onpointerup = bl.onpointerleave = () => keys.l = false;
            br.onpointerdown = () => keys.r = true; br.onpointerup = br.onpointerleave = () => keys.r = false;

            cv.addEventListener('pointermove', e => {
              if (CFG.template !== 'click' && (e.buttons || e.pointerType === 'touch')) {
                const r = cv.getBoundingClientRect(); px = Math.max(20, Math.min(W-20, e.clientX - r.left));
              }
            });
            cv.addEventListener('pointerdown', e => {
              const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
              if (over) { reset(); return; }
              if (CFG.template === 'click') {
                if (Math.hypot(x - target.x, y - target.y) <= CFG.size * 0.95) {
                  score++; updHud();
                  target.x = 40 + Math.random() * (W - 80); target.y = 40 + Math.random() * (H - 80);
                  target.vx = (Math.random() > 0.5 ? 1 : -1) * (CFG.itemSpeed * 0.8 + 1);
                  target.vy = (Math.random() > 0.5 ? 1 : -1) * (CFG.itemSpeed * 0.7 + 1);
                  if (score >= CFG.winScore) { over = true; won = true; stEl.textContent = '🏆 بردی!'; }
                }
              } else { px = x; }
            });

            function loop(){
              ctx.clearRect(0, 0, W, H);
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              if (!over) {
                tick++;
                if (CFG.template === 'click') {
                  target.x += target.vx; target.y += target.vy;
                  if (target.x < CFG.size/2 || target.x > W - CFG.size/2) target.vx *= -1;
                  if (target.y < CFG.size/2 || target.y > H - CFG.size/2) target.vy *= -1;
                  ctx.font = CFG.size + 'px sans-serif';
                  ctx.fillText(CFG.hero, target.x, target.y);
                } else {
                  if (keys.l) px -= CFG.playerSpeed;
                  if (keys.r) px += CFG.playerSpeed;
                  px = Math.max(CFG.size/2, Math.min(W - CFG.size/2, px));
                  if (tick % Math.max(18, 46 - CFG.itemSpeed * 3) === 0) {
                    items.push({ x: 24 + Math.random() * (W - 48), y: -20, vy: CFG.itemSpeed * (0.85 + Math.random() * 0.45) });
                  }
                  const py = H - CFG.size * 0.8;
                  for (let i = items.length - 1; i >= 0; i--) {
                    const it = items[i]; it.y += it.vy;
                    ctx.font = Math.round(CFG.size * 0.85) + 'px sans-serif';
                    ctx.fillText(CFG.template === 'catch' ? '⭐' : '☄️', it.x, it.y);
                    if (Math.hypot(it.x - px, it.y - py) < CFG.size * 0.78) {
                      items.splice(i, 1);
                      if (CFG.template === 'catch') {
                        score++; updHud();
                        if (score >= CFG.winScore) { over = true; won = true; stEl.textContent = '🏆 بردی!'; }
                      } else {
                        over = true; won = false; stEl.textContent = '💥 برخورد! کلیک برای تکرار';
                      }
                    } else if (it.y > H + 25) {
                      items.splice(i, 1);
                      if (CFG.template === 'dodge') {
                        score++; updHud();
                        if (score >= CFG.winScore) { over = true; won = true; stEl.textContent = '🏆 جان سالم بردی!'; }
                      }
                    }
                  }
                  ctx.font = CFG.size + 'px sans-serif';
                  ctx.fillText(CFG.hero, px, py);
                }
              } else {
                ctx.fillStyle = won ? '#10b981' : '#ef4444';
                ctx.font = 'bold 26px Tahoma, sans-serif';
                ctx.fillText(won ? '🏆 آفرین! برنده شدی!' : '💥 باختی! دوباره تلاش کن', W/2, H/2 - 14);
                ctx.fillStyle = '${fg}'; ctx.font = '15px Tahoma, sans-serif';
                ctx.fillText('روی صفحه کلیک کن تا از اول شروع شه', W/2, H/2 + 22);
              }
              requestAnimationFrame(loop);
            }
            reset(); loop();
          <\/script>
        </body></html>`;
      }

      function launchGame() {
        iframe.srcdoc = buildGameSrcdoc();
        runNotice.innerHTML = `✅ <b>بازی با تنظیمات جدید اجرا شد!</b> (${TEMPLATES.find((t) => t.id === cfg.template).label} • قهرمان ${cfg.hero} • امتیاز بُرد ${fa(cfg.winScore)})`;
      }

      el.append(
        tplBar,
        h('div', { class: 'st-split' },
          h('div', { class: 'st-box' },
            h('h3', { style: 'margin-top:0' }, '🎛️ متغیرها و کد زندهٔ بازی'),
            ctrlHost,
            bgBar,
            heroBar,
            h('div', { class: 'small muted', style: 'font-weight:800;margin:8px 0 5px' }, '💻 کد جاوااسکریپت زنده (خطی که عوض کنی روشن می‌شه):'),
            codeView,
            h('div', { class: 'row', style: 'margin-top:12px' },
              sk.btn('▶ اجرای بازی و تست زنده!', () => { sk.sound('good'); launchGame(); sk.toast('بازی با کد جدیدت اجرا شد! 🎮'); }, 'good'),
              sk.btn('📋 کپی کد بازی', () => sk.copy(buildPlainCode(), 'کد تنظیمات بازی کپی شد! 📋'), 'ghost small')
            )
          ),
          h('div', { class: 'st-box' },
            h('h3', { style: 'margin-top:0' }, '🕹️ صفحهٔ اجرای زندهٔ بازی'),
            iframe,
            runNotice
          )
        )
      );
      renderCode();
      launchGame();
    }

    /* ---- 6b: Live Agent Simulator with Real Safe Math Tool ---- */
    function renderAgentSim(el, sk) {
      // Safe recursive-descent math parser (ZERO eval!)
      function safeEvalMath(expr) {
        const s = expr
          .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
          .replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
        if (!s || !/^[0-9+\-*/().^]+$/.test(s)) return null;
        let i = 0;
        function parseExpr() {
          let v = parseTerm();
          while (s[i] === '+' || s[i] === '-') { const op = s[i++]; const r = parseTerm(); v = op === '+' ? v + r : v - r; }
          return v;
        }
        function parseTerm() {
          let v = parsePow();
          while (s[i] === '*' || s[i] === '/') {
            const op = s[i++]; const r = parsePow();
            if (op === '/' && r === 0) throw new Error('تقسیم بر صفر');
            v = op === '*' ? v * r : v / r;
          }
          return v;
        }
        function parsePow() {
          let v = parseAtom();
          if (s[i] === '^') { i++; v = Math.pow(v, parsePow()); }
          return v;
        }
        function parseAtom() {
          if (s[i] === '-') { i++; return -parseAtom(); }
          if (s[i] === '+') { i++; return parseAtom(); }
          if (s[i] === '(') { i++; const v = parseExpr(); if (s[i] !== ')') throw new Error('پرانتز بسته نشده'); i++; return v; }
          const start = i;
          while (i < s.length && /[0-9.]/.test(s[i])) i++;
          if (start === i) throw new Error('عدد نامعتبر');
          return parseFloat(s.slice(start, i));
        }
        try {
          const val = parseExpr();
          if (i !== s.length || !isFinite(val)) return null;
          return val;
        } catch (e) { return null; }
      }

      const MISSIONS = [
        { label: '🧮 محاسبهٔ سخت ریاضی', text: '458 * 92 + 17' },
        { label: '📅 برنامه‌ریزی پروژهٔ مدرسه', text: 'یه برنامهٔ ۳ مرحله‌ای برای ساخت ماکت منظومهٔ شمسی بریز' },
        { label: '🔍 تحقیق ایستگاه فضایی', text: 'ایستگاه فضایی بین‌المللی با چه سرعتی دور زمین می‌چرخه؟' },
        { label: '🎮 دیباگ امتیاز بازی', text: 'توی بازیم وقتی ستاره می‌گیرم امتیاز اضافه نمی‌شه، مشکل کجاست؟' }
      ];

      const missionInp = h('input', { type: 'text', value: MISSIONS[0].text, placeholder: 'یه عبارت ریاضی (مثلاً 458 * 92 + 17) یا ماموریت بنویس...' });
      const traceHost = h('div', { style: 'margin-top:14px' },
        h('div', { class: 'note small', html: 'یه ماموریت انتخاب کن یا عبارت ریاضی خودت رو بنویس و بزن <b>«🚀 اجرای ماموریت ایجنت»</b>!' })
      );

      let activeTimers = [];
      function clearTimers() { activeTimers.forEach((id) => clearTimeout(id)); activeTimers = []; }
      sk.onCleanup(clearTimers);

      const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

      function buildSteps(text) {
        const safeTxt = esc(text);
        const mathMatch = text.match(/[0-9۰-۹(][0-9۰-۹+\-*/().^×÷\s]+[0-9۰-۹)]/);
        const mathExpr = mathMatch ? mathMatch[0].trim() : text.trim();
        const safeExpr = esc(mathExpr);
        const computed = safeEvalMath(mathExpr);

        if (computed !== null) {
          const rounded = Number.isInteger(computed) ? computed.toLocaleString('en-US') : computed.toFixed(4);
          return [
            { icon: '🧠', title: '۱. فکر کردن و تحلیل هدف', body: `کاربر یه محاسبهٔ دقیق ریاضی داده (<span class="mono">${safeExpr}</span>). چت‌بات معمولی ممکنه تو ضرب عددهای بزرگ اشتباه کنه، پس باید از <b>ابزار ماشین‌حساب واقعی</b> استفاده کنم!` },
            { icon: '🧰', title: '۲. انتخاب و اجرای ابزار: Calculator()', body: `فراخوانی <span class="mono">Calculator.eval("${safeExpr}")</span> ← خروجی دقیق ابزار: <b class="mono">${rounded}</b>` },
            { icon: '✅', title: '۳. بررسی و راستی‌آزمایی نتیجه', body: `نتیجه معتبر، متناهی و بدون خطای پرانتز یا تقسیم بر صفر هست. تایید شد!` },
            { icon: '📢', title: '۴. پاسخ نهایی ایجنت', body: `نتیجهٔ دقیق <b class="mono">${safeExpr}</b> برابر با <b style="color:var(--good);font-size:1.2rem">${fa(rounded)}</b> هست! 🎯` }
          ];
        }
        if (text.includes('برنامه') || text.includes('ماکت') || text.includes('پروژه')) {
          return [
            { icon: '🧠', title: '۱. فکر کردن و شکستن هدف به قدم‌های کوچک', body: `ماموریت «${safeTxt}» نیاز به زمان‌بندی و چک‌لیست داره. ابزار <b>TaskPlanner</b> رو صدا می‌زنم.` },
            { icon: '🧰', title: '۲. اجرای ابزار: TaskPlanner.create()', body: `ساخت ۳ مرحله: (۱) جمع‌کردن وسایل و اندازه‌گیری (۲) ساخت و رنگ‌آمیزی سیاره‌ها (۳) نوشتن کارت اطلاعات هر سیاره.` },
            { icon: '✅', title: '۳. بررسی کامل بودن برنامه', body: `همهٔ مراحل قابل اجرا، منطقی و به ترتیب درست چیده شدن.` },
            { icon: '📢', title: '۴. پاسخ نهایی ایجنت', body: `✅ برنامهٔ ۳ مرحله‌ای پروژه آماده‌ست: <b>روز اول:</b> طراحی و وسایل ← <b>روز دوم:</b> ساخت مدل ← <b>روز سوم:</b> تست و ارائه!` }
          ];
        }
        if (text.includes('بازی') || text.includes('دیباگ') || text.includes('امتیاز') || text.includes('کد')) {
          return [
            { icon: '🧠', title: '۱. تحلیل مشکل کدنویسی', body: `توی ماموریت «${safeTxt}» احتمالاً یا برخورد (Collision) درست چک نمی‌شه یا بعد از افزایش امتیاز، متن صفحه آپدیت نمی‌شه.` },
            { icon: '🧰', title: '۲. اجرای ابزار: CodeTester.inspect()', body: `اجرای تست خودکار روی تابع برخورد: متغیر <span class="mono">score++</span> اجرا می‌شد ولی تابع <span class="mono">updateHUD()</span> صدا زده نشده بود!` },
            { icon: '✅', title: '۳. تست مجدد بعد از اصلاح', body: `با اضافه کردن <span class="mono">updateHUD()</span>، امتیاز از ۰ به ۱ و ۲ رفت. تست ۱۰۰٪ قبول شد!` },
            { icon: '📢', title: '۴. پاسخ نهایی ایجنت', body: `🐛 باگ پیدا و حل شد! یادت باشه هر جا <span class="mono">score++</span> می‌نویسی، بلافاصله نمایشگر امتیاز روی صفحه رو هم آپدیت کنی.` }
          ];
        }
        if (text.includes('ایستگاه') || text.includes('فضا') || text.includes('سرعت')) {
          return [
            { icon: '🧠', title: '۱. فکر کردن و انتخاب ابزار مناسب', body: `برای پاسخ دقیق به «${safeTxt}» به جای حدس زدن، ابزار <b>جستجوی دانش (KnowledgeSearch)</b> رو صدا می‌زنم.` },
            { icon: '🧰', title: '۲. اجرای ابزار: KnowledgeSearch()', body: `جستجو در منابع علمی معتبر: ایستگاه فضایی بین‌المللی (ISS) با سرعت حدود <b>۲۷٬۶۰۰ کیلومتر در ساعت</b> هر ۹۰ دقیقه یک بار دور زمین می‌چرخه!` },
            { icon: '✅', title: '۳. راستی‌آزمایی عدد و واحد', body: `واحدها (کیلومتر بر ساعت و دقیقه) با داده‌های فضایی سازگارن. خطایی نیست!` },
            { icon: '📢', title: '۴. پاسخ نهایی ایجنت', body: `🛰️ ایستگاه فضایی با سرعت حدود <b>۲۷٬۶۰۰ کیلومتر بر ساعت</b> حرکت می‌کنه — یعنی فضانوردها هر ۲۴ ساعت، ۱۶ بار طلوع خورشید رو می‌بینن!` }
          ];
        }
        return [
          { icon: '🧠', title: '۱. تحلیل ماموریت اختصاصی تو', body: `هدف دریافت شد: «<b>${safeTxt}</b>». اول این هدف رو به زیرقدم‌های مشخص تقسیم می‌کنم و ابزار مناسبش رو انتخاب می‌کنم.` },
          { icon: '🧰', title: '۲. اجرای ابزار ترکیبی: Search + Planner', body: `جمع‌آوری اطلاعات کلیدی دربارهٔ «${safeTxt}» و ساخت نقشهٔ اجرای ۳ مرحله‌ای (تحقیق ← ساخت نمونهٔ اولیه ← تست و بهبود).` },
          { icon: '✅', title: '۳. بررسی کیفیت و ایمنی خروجی', body: `نتیجه واضح، امن و قابل اجراست. نکته: اگه می‌خوای محاسبهٔ واقعی ببینی، هر عبارت ریاضی مثل <span class="mono">(125 + 75) * 4</span> رو هم می‌تونی امتحان کنی!` },
          { icon: '📢', title: '۴. پاسخ نهایی ایجنت', body: `🚀 ماموریت «<b>${safeTxt}</b>» برنامه‌ریزی شد! دقیقاً همین چرخهٔ <b>فکر ← ابزار ← بررسی ← پاسخ</b> چیزیه که ایجنت‌های واقعی رو از چت‌بات ساده جدا می‌کنه.` }
        ];
      }

      function runAgent() {
        clearTimers();
        const txt = missionInp.value.trim();
        if (!txt) { sk.toast('اول یه ماموریت یا عبارت ریاضی بنویس!'); return; }
        const steps = buildSteps(txt);
        traceHost.innerHTML = '';
        sk.sound('click');
        steps.forEach((st, idx) => {
          const id = setTimeout(() => {
            traceHost.append(h('div', { class: 'st-trace-step pop-in' + (idx === steps.length - 1 ? ' done' : '') },
              h('div', { class: 'st-trace-icon' }, st.icon),
              h('div', {},
                h('div', { style: 'font-weight:900;margin-bottom:3px' }, st.title),
                h('div', { class: 'small', html: st.body })
              )
            ));
            sk.sound(idx === steps.length - 1 ? 'good' : 'tick');
          }, idx * 520);
          activeTimers.push(id);
        });
      }

      el.append(
        h('div', { class: 'st-box' },
          h('h3', { style: 'margin-top:0' }, '🤖 شبیه‌ساز ایجنت واقعی (فکر کردن ← ابزار واقعی ← بررسی ← پاسخ)'),
          h('div', { class: 'st-pill-row', style: 'margin-bottom:10px' },
            ...MISSIONS.map((m) => sk.btn(m.label, () => { missionInp.value = m.text; runAgent(); }, 'ghost small'))
          ),
          h('div', { class: 'row', style: 'flex-wrap:nowrap' },
            missionInp,
            sk.btn('🚀 اجرای ماموریت ایجنت', runAgent, 'primary'),
            sk.btn('🔄 پاک', () => { clearTimers(); traceHost.innerHTML = '<div class="note small">آمادهٔ ماموریت جدید!</div>'; }, 'ghost small')
          ),
          traceHost
        )
      );
    }
  }
})();

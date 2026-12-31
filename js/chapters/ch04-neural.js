/* =========================================================
   مرحلهٔ ۴ — مغز مصنوعی (شبکهٔ عصبی — نسخهٔ ۲)
   ۴ درس تمیز، قدم‌به‌قدم و کاملاً تعاملی:
   1. neuron         — یه نورون مصنوعی چجوری تصمیم می‌گیره؟ (قاضی رأی‌گیری + ۲ چالش)
   2. network        — شبکهٔ عصبی واقعی (۹→۸→۳) با ذرات نورانی + تیم کارآگاه‌ها
   3. knobs          — یادگیری یعنی تنظیم خودکار پیچ‌ها (درّهٔ گرادیان + خط‌یابی MSE)
   4. train-drawings — همین‌جا مدل تشخیص نقاشی خودت رو بساز! (با نمونهٔ آماده + صفر کلیک مرده)
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  .ch4-toggles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:12px}
  @media (max-width:560px){.ch4-toggles{grid-template-columns:1fr}}
  .ch4-tog{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;border-radius:16px;
    border:2px solid var(--card-border);background:var(--chip);cursor:pointer;font-weight:800;color:var(--text);
    transition:all .18s;user-select:none}
  .ch4-tog:hover{transform:translateY(-2px);border-color:var(--accent)}
  .ch4-tog.on{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card-solid));
    box-shadow:0 0 0 3px color-mix(in srgb,var(--good) 20%,transparent)}
  .ch4-tog-pill{padding:2px 10px;border-radius:999px;font-size:.82rem;background:var(--card-solid);border:1px solid var(--card-border)}
  .ch4-tog.on .ch4-tog-pill{background:var(--good);color:#ffffff;border-color:var(--good)}
  .ch4-svg-wrap{background:var(--card-solid);border:1.5px solid var(--card-border);border-radius:18px;padding:8px;margin:10px 0;overflow:hidden}
  .ch4-formula{font-weight:800;text-align:center;padding:10px 14px;border-radius:14px;background:var(--chip);
    border:1.5px solid var(--card-border);font-size:.95rem;margin:8px 0}
  .ch4-challenges{display:grid;gap:10px;margin-top:10px}
  .ch4-ch-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:16px;
    background:var(--chip);border:2px solid var(--card-border);transition:border-color .2s,background .2s}
  .ch4-ch-row.solved{border-color:var(--good);background:color-mix(in srgb,var(--good) 12%,var(--card-solid))}
  .ch4-net-layout{display:grid;grid-template-columns:210px minmax(0,1fr);gap:16px;align-items:center}
  @media (max-width:740px){.ch4-net-layout{grid-template-columns:1fr}}
  .ch4-pad3{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;max-width:190px;margin:0 auto;direction:ltr}
  .ch4-px{aspect-ratio:1;border-radius:12px;border:2px solid var(--card-border);background:var(--chip);cursor:pointer;
    transition:transform .12s,background .18s,box-shadow .18s;display:grid;place-items:center;font-size:.82rem;font-weight:800;color:var(--muted)}
  .ch4-px:hover{transform:scale(1.06);border-color:var(--accent)}
  .ch4-px.on{background:linear-gradient(135deg,var(--accent),var(--accent2));border-color:transparent;color:#fff;
    box-shadow:0 4px 14px color-mix(in srgb,var(--accent) 42%,transparent)}
  .ch4-bars{display:grid;gap:8px;margin-top:10px}
  .ch4-bar-row{display:grid;grid-template-columns:108px 1fr 48px;gap:8px;align-items:center;font-weight:700;font-size:.92rem}
  .ch4-bar-track{height:15px;border-radius:999px;background:var(--chip);border:1px solid var(--card-border);overflow:hidden}
  .ch4-bar-fill{height:100%;border-radius:999px;transition:width .28s cubic-bezier(.2,.8,.2,1);background:linear-gradient(90deg,var(--accent),var(--accent3))}
  .ch4-bar-fill.win{background:linear-gradient(90deg,var(--good),var(--accent3))}
  .ch4-knobs-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:10px 0}
  @media (max-width:560px){.ch4-knobs-row{grid-template-columns:1fr}}
  .ch4-knob-box{padding:10px 14px;border-radius:16px;background:var(--chip);border:1.5px solid var(--card-border)}
  .ch4-mse-meter{height:15px;border-radius:999px;background:var(--chip);border:1px solid var(--card-border);overflow:hidden;margin:6px 0}
  .ch4-mse-meter i{display:block;height:100%;border-radius:999px;transition:width .22s,background .3s}
  .ch4-draw-grid{display:grid;grid-template-columns:minmax(0,305px) minmax(0,1fr);gap:16px;align-items:start}
  @media (max-width:760px){.ch4-draw-grid{grid-template-columns:1fr}}
  .ch4-draw-pad{border:3px solid var(--accent);border-radius:20px;box-shadow:0 8px 24px color-mix(in srgb,var(--accent) 22%,transparent);cursor:crosshair}
  .ch4-eye-wrap{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:8px;padding:7px 10px;
    border-radius:12px;background:var(--chip);border:1px solid var(--card-border);font-size:.84rem;color:var(--muted)}
  .ch4-eye-cv{width:44px;height:44px;border-radius:8px;border:1.5px solid var(--card-border);image-rendering:pixelated;background:#0f172a}
  .ch4-cls-card{padding:10px 12px;border-radius:16px;background:var(--card-solid);border:2px solid var(--card-border);
    margin-bottom:10px;cursor:pointer;transition:border-color .2s,box-shadow .2s}
  .ch4-cls-card.active{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 20%,transparent)}
  .ch4-cls-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
  .ch4-thumbs{display:flex;flex-wrap:wrap;gap:6px;min-height:38px;align-items:center}
  .ch4-thumb{position:relative;width:38px;height:38px;border-radius:8px;border:1.5px solid var(--card-border);background:#0f172a;overflow:hidden;cursor:pointer}
  .ch4-thumb img{width:100%;height:100%;display:block;image-rendering:pixelated}
  .ch4-thumb:hover::after{content:'×';position:absolute;inset:0;display:grid;place-items:center;background:rgba(239,68,68,.85);color:#fff;font-weight:900;font-size:1.1rem}
  .ch4-result-box{padding:14px 16px;border-radius:18px;background:var(--card-solid);border:2px solid var(--accent);margin-top:12px}
  .ch4-result-box.good{border-color:var(--good);background:color-mix(in srgb,var(--good) 9%,var(--card-solid))}
  .ch4-result-box.warn{border-color:var(--warn);background:color-mix(in srgb,var(--warn) 11%,var(--card-solid))}
  `;
  if (!document.getElementById('css-neural')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-neural', textContent: STYLE }));
  }

  /* Theme-aware canvas/SVG palette (v2: daylight, pastel = light; space = dark) */
  function themePal() {
    const cs = getComputedStyle(document.body);
    const get = (v, fb) => (cs.getPropertyValue(v) || '').trim() || fb;
    const isLight = document.body.dataset.theme !== 'space';
    return {
      isLight,
      bg: get('--card-solid', isLight ? '#ffffff' : '#151e47'),
      chip: get('--chip', isLight ? '#eef3ff' : 'rgba(255,255,255,.1)'),
      text: get('--text', isLight ? '#172038' : '#eef3ff'),
      muted: get('--muted', isLight ? '#5a6787' : '#a9b6e6'),
      border: get('--card-border', isLight ? 'rgba(37,99,235,.18)' : 'rgba(160,185,255,.22)'),
      accent: get('--accent', '#2563eb'),
      accent2: get('--accent2', '#7c3aed'),
      accent3: get('--accent3', '#0ea5a4'),
      good: get('--good', '#10b981'),
      bad: get('--bad', '#ef4444'),
      warn: get('--warn', '#f59e0b'),
      grid: isLight ? 'rgba(23,32,56,.08)' : 'rgba(255,255,255,.09)'
    };
  }

  function onThemeChange(kit, fn) {
    kit.listen(document, 'app:theme', () => kit.timeout(fn, 25));
  }

  /* =========================================================
     REGISTER CHAPTER 4
     ========================================================= */
  App.registerChapter({
    id: 'neural',
    num: 4,
    color: '#7c3aed',
    emoji: '🧠',
    cover: 'ch04.jpg',
    title: 'مغز مصنوعی (شبکه عصبی)',
    subtitle: 'از یه نورون تصمیم‌گیرنده تا شبکه‌ای که نقاشی‌های دست خودت رو می‌شناسه!',
    intro: 'داداش اینجا همون جاییه که زیرِ کاپوت هوش مصنوعی واقعی رو باز می‌کنیم! مهندسا از ساختار مغز انسان ایده گرفتن و <b>شبکهٔ عصبی</b> رو ساختن. از یه دونه نورون شروع می‌کنیم و آخرش همین‌جا مدل تشخیص نقاشی خودت رو آموزش می‌دی.',
    lessons: [

      /* -------------------------------------------------------
         LESSON 1: neuron — یه نورون مصنوعی چجوری تصمیم می‌گیره؟
         ------------------------------------------------------- */
      {
        id: 'neuron',
        emoji: '⚡',
        title: 'یه نورون مصنوعی چجوری تصمیم می‌گیره؟',
        desc: 'قاضی رأی‌گیری داخل مغز هوش مصنوعی: ورودی، وزن و آستانهٔ تصمیم',
        render(stage, kit) {
          const { h, svg, fa } = kit;
          kit.flow(stage, [
            // Slide 1: Analogy + Interactive Animated SVG Single Neuron
            (el) => {
              el.append(kit.say('توی مغز خودمون حدود <b>۸۶ میلیارد</b> نورون هست که به هم سیگنال می‌فرستن. یه <b>نورون مصنوعی</b> توی کامپیوتر دقیقاً مثل یه <b>قاضی رأی‌گیری</b> کار می‌کنه: ۳ تا سرنخ می‌گیره، به هر کدوم یه <b>وزن (اهمیت)</b> می‌ده، جمعشون می‌زنه و اگه به <b>آستانه (حد نصاب)</b> رسید، می‌گه: «بزن بریم فوتبال ⚽»!'));

              const inputs = [
                { emoji: '☀️', label: 'هوا آفتابیه؟', on: 1, w: 3 },
                { emoji: '📚', label: 'مشقام تموم شده؟', on: 1, w: 6 },
                { emoji: '🧑‍🤝‍🧑', label: 'دوستم میاد؟', on: 0, w: 3 }
              ];
              let threshold = 7;

              const w = h('div', { class: 'widget' });
              const togRow = h('div', { class: 'ch4-toggles' });
              const togEls = inputs.map((inp, idx) => {
                const pill = h('span', { class: 'ch4-tog-pill' });
                const b = h('button', {
                  type: 'button',
                  class: 'ch4-tog' + (inp.on ? ' on' : ''),
                  onclick: () => {
                    inp.on = inp.on ? 0 : 1;
                    kit.sound(inp.on ? 'pop' : 'click');
                    updateNeuron();
                  }
                }, h('span', {}, inp.emoji + ' ' + inp.label), pill);
                togRow.append(b);
                return { btn: b, pill, idx };
              });

              // Animated SVG Neuron
              const svgWrap = h('div', { class: 'ch4-svg-wrap' });
              const NS_W = 560, NS_H = 235;
              const inPts = [{ x: 86, y: 45 }, { x: 86, y: 118 }, { x: 86, y: 191 }];
              const midPt = { x: 295, y: 118 };
              const outPt = { x: 472, y: 118 };

              const wires = [], pulses = [], wLabels = [], inCircles = [], inTexts = [];
              const rootSvg = svg('svg', { viewBox: `0 0 ${NS_W} ${NS_H}`, width: '100%', style: 'display:block;max-height:245px' });

              for (let i = 0; i < 3; i++) {
                const p = inPts[i];
                const d = `M ${p.x + 28} ${p.y} C ${p.x + 110} ${p.y}, ${midPt.x - 105} ${midPt.y}, ${midPt.x - 46} ${midPt.y}`;
                const path = svg('path', { d, fill: 'none', 'stroke-linecap': 'round' });
                wires.push(path);
                rootSvg.append(path);

                const dot = svg('circle', { r: '6', fill: '#f59e0b', opacity: '0' });
                pulses.push({ dot, p, phase: i * 0.33 });
                rootSvg.append(dot);

                const lx = (p.x + midPt.x) / 2 - 6;
                const ly = (p.y + midPt.y) / 2 + (i === 0 ? -12 : i === 2 ? 16 : -12);
                const bg = svg('rect', { x: lx - 28, y: ly - 12, width: 56, height: 22, rx: 11, fill: 'var(--card-solid)', stroke: 'var(--card-border)', 'stroke-width': 1.5 });
                const tx = svg('text', { x: lx, y: ly + 3, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: 'var(--text)' });
                wLabels.push(tx);
                rootSvg.append(bg, tx);
              }

              const outWire = svg('line', { x1: midPt.x + 48, y1: midPt.y, x2: outPt.x - 46, y2: outPt.y, 'stroke-width': 6, 'stroke-linecap': 'round' });
              const outPulse = svg('circle', { r: '6.5', fill: '#10b981', opacity: '0' });
              rootSvg.append(outWire, outPulse);

              for (let i = 0; i < 3; i++) {
                const p = inPts[i];
                const g = svg('g', { style: 'cursor:pointer', onclick: () => { inputs[i].on = inputs[i].on ? 0 : 1; kit.sound(inputs[i].on ? 'pop' : 'click'); updateNeuron(); } });
                const c = svg('circle', { cx: p.x, cy: p.y, r: 25, 'stroke-width': 3 });
                const t = svg('text', { x: p.x, y: p.y + 8, 'text-anchor': 'middle', 'font-size': 21, text: inputs[i].emoji });
                const num = svg('text', { x: p.x - 42, y: p.y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: 'var(--muted)' });
                inCircles.push(c); inTexts.push(num);
                g.append(c, t, num); rootSvg.append(g);
              }

              const nGlow = svg('circle', { cx: midPt.x, cy: midPt.y, r: 54, opacity: '0.18' });
              const nBody = svg('circle', { cx: midPt.x, cy: midPt.y, r: 46, 'stroke-width': 4 });
              const nSumTxt = svg('text', { x: midPt.x, y: midPt.y - 4, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 900, fill: '#ffffff' });
              const nThrTxt = svg('text', { x: midPt.x, y: midPt.y + 18, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#ffffff', opacity: '0.92' });
              rootSvg.append(nGlow, nBody, nSumTxt, nThrTxt);

              const oRing = svg('circle', { cx: outPt.x, cy: outPt.y, r: 46, 'stroke-width': 4 });
              const oEmoji = svg('text', { x: outPt.x, y: outPt.y + 2, 'text-anchor': 'middle', 'font-size': 30 });
              const oLbl = svg('text', { x: outPt.x, y: outPt.y + 26, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900 });
              rootSvg.append(oRing, oEmoji, oLbl);
              svgWrap.append(rootSvg);

              function cubicPt(p0, p1, p2, p3, t) {
                const u = 1 - t;
                return {
                  x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
                  y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
                };
              }
              let firingNow = false, outPhase = 0;
              kit.loop((dt) => {
                for (let i = 0; i < 3; i++) {
                  const pl = pulses[i];
                  if (inputs[i].on && inputs[i].w > 0) {
                    pl.phase = (pl.phase + dt * (0.45 + inputs[i].w * 0.06)) % 1;
                    const p = pl.p;
                    const pt = cubicPt({ x: p.x + 28, y: p.y }, { x: p.x + 110, y: p.y }, { x: midPt.x - 105, y: midPt.y }, { x: midPt.x - 46, y: midPt.y }, pl.phase);
                    pl.dot.setAttribute('cx', pt.x.toFixed(1));
                    pl.dot.setAttribute('cy', pt.y.toFixed(1));
                    pl.dot.setAttribute('r', (3.5 + inputs[i].w * 0.35).toFixed(1));
                    pl.dot.setAttribute('opacity', '0.95');
                  } else {
                    pl.dot.setAttribute('opacity', '0');
                  }
                }
                if (firingNow) {
                  outPhase = (outPhase + dt * 1.1) % 1;
                  outPulse.setAttribute('cx', (midPt.x + 48 + outPhase * (outPt.x - 46 - (midPt.x + 48))).toFixed(1));
                  outPulse.setAttribute('cy', String(midPt.y));
                  outPulse.setAttribute('opacity', '0.95');
                } else {
                  outPulse.setAttribute('opacity', '0');
                }
              });

              const formulaEl = h('div', { class: 'ch4-formula' });
              const slidersBox = h('div', { class: 'stack' });
              inputs.forEach((inp) => kit.slider(slidersBox, {
                label: `وزن ${inp.emoji} ${inp.label.replace('؟', '')}`,
                min: 0, max: 10, step: 1, value: inp.w,
                onInput: (v) => { inp.w = v; updateNeuron(); }
              }));
              kit.slider(slidersBox, {
                label: '🎯 آستانه (حد نصاب)',
                min: 1, max: 20, step: 1, value: threshold,
                onInput: (v) => { threshold = v; updateNeuron(); }
              });

              function updateNeuron() {
                const pal = themePal();
                const sum = inputs.reduce((s, x) => s + x.on * x.w, 0);
                firingNow = sum >= threshold;

                togEls.forEach(({ btn, pill, idx }) => {
                  const on = !!inputs[idx].on;
                  btn.classList.toggle('on', on);
                  pill.textContent = on ? 'بله (۱)' : 'نه (۰)';
                });

                for (let i = 0; i < 3; i++) {
                  const inp = inputs[i], active = inp.on && inp.w > 0;
                  wires[i].setAttribute('stroke', active ? pal.good : pal.border);
                  wires[i].setAttribute('stroke-width', String(2 + inp.w * 0.9));
                  wires[i].setAttribute('opacity', active ? '0.95' : '0.5');
                  wLabels[i].textContent = `وزن ${fa(inp.w)}`;
                  inCircles[i].setAttribute('fill', inp.on ? pal.good : pal.bg);
                  inCircles[i].setAttribute('stroke', inp.on ? pal.good : pal.border);
                  inTexts[i].textContent = fa(inp.on);
                }

                nGlow.setAttribute('fill', firingNow ? pal.good : pal.accent);
                nBody.setAttribute('fill', firingNow ? pal.good : pal.accent);
                nBody.setAttribute('stroke', firingNow ? '#fff' : pal.border);
                nSumTxt.textContent = `جمع: ${fa(sum)}`;
                nThrTxt.textContent = `آستانه: ${fa(threshold)}`;

                outWire.setAttribute('stroke', firingNow ? pal.good : pal.border);
                oRing.setAttribute('fill', firingNow ? pal.good : pal.bg);
                oRing.setAttribute('stroke', firingNow ? pal.good : pal.border);
                oEmoji.textContent = firingNow ? '⚽' : '🏠';
                oLbl.textContent = firingNow ? 'بزن بریم!' : 'بمون خونه';
                oLbl.setAttribute('fill', firingNow ? '#ffffff' : pal.muted);

                formulaEl.innerHTML =
                  `(${fa(inputs[0].on)}×${fa(inputs[0].w)}) + (${fa(inputs[1].on)}×${fa(inputs[1].w)}) + (${fa(inputs[2].on)}×${fa(inputs[2].w)}) = <b>${fa(sum)}</b> ` +
                  (firingNow ? `≥ ${fa(threshold)} ← <b style="color:var(--good)">⚽ بریم فوتبال!</b>` : `< ${fa(threshold)} ← <b>🏠 بمونیم خونه</b>`);
              }

              updateNeuron();
              onThemeChange(kit, updateNeuron);
              w.append(togRow, svgWrap, formulaEl, slidersBox);
              el.append(w);
              kit.teacher(el, 'این دقیقاً همون «پرسپترون» (Perceptron) تاریخیه که پایهٔ تمام شبکه‌های عصبی امروزه.');
            },

            // Slide 2: 2 Fun Quick Challenges + Quiz
            (el, ctl) => {
              ctl.wait();
              let chSolved = 0, quizSolved = false;
              const checkUnlock = () => { if (chSolved >= 1 && quizSolved) ctl.unlock(); };

              el.append(kit.say('حالا ببینم مثل یه مهندس واقعی می‌تونی این نورون رو تنظیم کنی؟ دو تا چالش کوتاه برات گذاشتم — وزن‌ها و آستانه رو طوری بچین که توی همهٔ حالت‌ها درست تصمیم بگیره!'));

              const w = [3, 6, 3];
              let thr = 7;
              const evalN = (a, b, c) => (a * w[0] + b * w[1] + c * w[2]) >= thr;

              const slBox = h('div', { class: 'stack' });
              kit.slider(slBox, { label: 'وزن ☀️ هوا آفتابیه', min: 0, max: 10, step: 1, value: w[0], onInput: (v) => { w[0] = v; } });
              kit.slider(slBox, { label: 'وزن 📚 مشق تمومه', min: 0, max: 10, step: 1, value: w[1], onInput: (v) => { w[1] = v; } });
              kit.slider(slBox, { label: 'وزن 🧑‍🤝‍🧑 دوستم میاد', min: 0, max: 10, step: 1, value: w[2], onInput: (v) => { w[2] = v; } });
              kit.slider(slBox, { label: '🎯 آستانه (حد نصاب)', min: 1, max: 20, step: 1, value: thr, onInput: (v) => { thr = v; } });

              const challenges = [
                {
                  title: 'چالش ۱: طوری تنظیمش کن که بدون تموم کردن «📚 مشق» هیچ‌وقت نره فوتبال (و هر وقت مشق تموم شد بره)!',
                  test: () => {
                    for (let a = 0; a <= 1; a++) for (let b = 0; b <= 1; b++) for (let c = 0; c <= 1; c++) {
                      if (evalN(a, b, c) !== (b === 1)) return false;
                    }
                    return true;
                  },
                  hint: 'راهنمایی: وزن مشق رو بذار ۸، وزن دوتای دیگه رو بذار ۱ یا ۰، آستانه رو بذار ۵!'
                },
                {
                  title: 'چالش ۲: طوری تنظیمش کن که هر وقت حداقل ۲ تا از ۳ شرط برقرار بود بره فوتبال!',
                  test: () => {
                    for (let a = 0; a <= 1; a++) for (let b = 0; b <= 1; b++) for (let c = 0; c <= 1; c++) {
                      if (evalN(a, b, c) !== ((a + b + c) >= 2)) return false;
                    }
                    return true;
                  },
                  hint: 'راهنمایی: هر سه تا وزن رو مساوی بذار (مثلاً ۴، ۴، ۴) و آستانه رو بذار ۷ یا ۸!'
                }
              ];

              const chList = h('div', { class: 'ch4-challenges' });
              const chFeedback = h('div');

              challenges.forEach((ch) => {
                let done = false;
                const row = h('div', { class: 'ch4-ch-row' });
                const b = kit.btn('بررسی تنظیمات ✅', () => {
                  if (ch.test()) {
                    if (!done) {
                      done = true; chSolved++;
                      row.classList.add('solved');
                      b.textContent = '🎉 حل شد!'; b.className = 'btn good small';
                      kit.sound('win'); kit.xp(10, row);
                      if (chSolved === 2) kit.confetti(80);
                      checkUnlock();
                    }
                    chFeedback.innerHTML = '';
                    chFeedback.append(h('div', { class: 'ch4-result-box good pop-in' }, '🏆 دقیقاً! برای هر ۸ حالت ممکن تستش کردم و ۱۰۰٪ درست تصمیم گرفت!'));
                  } else {
                    kit.sound('bad');
                    chFeedback.innerHTML = '';
                    chFeedback.append(h('div', { class: 'ch4-result-box warn pop-in' }, '🤔 هنوز برای همهٔ ۸ حالت درست نیست! ' + ch.hint));
                  }
                }, 'primary small');
                row.append(h('span', { class: 'small', style: 'font-weight:700;flex:1;min-width:210px' }, ch.title), b);
                chList.append(row);
              });

              el.append(h('div', { class: 'widget' }, slBox, chList, chFeedback));

              kit.quizSet(el, [
                {
                  emoji: '⚖️',
                  q: 'توی یه نورون مصنوعی، بالا بودنِ «وزن» یه ورودی چه معنی‌ای داره؟',
                  options: [
                    'اون ورودی توی تصمیم‌گیری اهمیت بیشتری داره',
                    'اون ورودی باعث کند شدن کامپیوتر می‌شه',
                    'هیچ تأثیری روی جواب نداره'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! وزن یعنی قدرتِ رأی هر سرنخ در تصمیم نورون.',
                  hint: 'وقتی وزن «مشق» رو بردی بالا چی شد؟'
                },
                {
                  emoji: '🎯',
                  q: 'نورون چه زمانی خروجی «بله (۱)» می‌ده؟',
                  options: [
                    'وقتی جمع (ورودی × وزن) به آستانه برسه یا ازش رد شه',
                    'فقط وقتی همهٔ وزن‌ها صفر باشن',
                    'به‌صورت تصادفی'
                  ],
                  answer: 0,
                  explain: 'ایول! مقایسهٔ مجموع امتیازها با آستانه، قلبِ تصمیم‌گیری نورونه.',
                  hint: 'توی دایرهٔ وسط نورون، جمع رو با چی مقایسه می‌کردیم؟'
                }
              ], () => { quizSolved = true; checkUnlock(); });
            }
          ]);
        }
      },

      /* -------------------------------------------------------
         LESSON 2: network — شبکهٔ عصبی: وقتی هزاران نورون هم‌تیمی می‌شن
         ------------------------------------------------------- */
      {
        id: 'network',
        emoji: '🕸️',
        title: 'شبکهٔ عصبی: وقتی نورون‌ها هم‌تیمی می‌شن',
        desc: 'شبکهٔ ۳ لایه واقعی (۹ ← ۸ ← ۳) با جریان ذرات نورانی برای تشخیص الگوهای ۳×۳',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Slide 1: Real 9 -> 8 -> 3 Animated Neural Network
            (el, ctl) => {
              ctl.wait();
              let unlocked = false;
              const unlockNow = () => { if (!unlocked) { unlocked = true; ctl.unlock(); } };

              el.append(kit.say('یه نورون تنها فقط تصمیم‌های ساده می‌گیره. ولی وقتی نورون‌ها رو <b>لایه‌لایه</b> به هم وصل کنیم، می‌شه یه <b>شبکهٔ عصبی</b>! روی صفحهٔ ۳×۳ کلیک کن یا یکی از الگوهای آماده رو بزن تا ببینی سیگنال‌ها لایه‌به‌لایه چجوری رد می‌شن و شکل رو تشخیص می‌دن:'));

              let pixels = [0, 0, 0, 1, 1, 1, 0, 0, 0];
              const seenShapes = new Set(['h']);

              const HIDDEN = [
                { name: 'ردیف بالا', icon: '▀', w: [1.8, 1.8, 1.8, -0.6, -0.6, -0.6, -0.6, -0.6, -0.6], b: -2.6 },
                { name: 'ردیف وسط', icon: '▬', w: [-0.6, -0.6, -0.6, 1.8, 1.8, 1.8, -0.6, -0.6, -0.6], b: -2.6 },
                { name: 'ردیف پایین', icon: '▄', w: [-0.6, -0.6, -0.6, -0.6, -0.6, -0.6, 1.8, 1.8, 1.8], b: -2.6 },
                { name: 'ستون چپ', icon: '▌', w: [1.8, -0.6, -0.6, 1.8, -0.6, -0.6, 1.8, -0.6, -0.6], b: -2.6 },
                { name: 'ستون وسط', icon: '┃', w: [-0.6, 1.8, -0.6, -0.6, 1.8, -0.6, -0.6, 1.8, -0.6], b: -2.6 },
                { name: 'ستون راست', icon: '▐', w: [-0.6, -0.6, 1.8, -0.6, -0.6, 1.8, -0.6, -0.6, 1.8], b: -2.6 },
                { name: 'قطر ↘', icon: '╲', w: [1.8, -0.8, 0, -0.8, 1.8, -0.8, 0, -0.8, 1.8], b: -2.6 },
                { name: 'قطر ↙', icon: '╱', w: [0, -0.8, 1.8, -0.8, 1.8, -0.8, 1.8, -0.8, 0], b: -2.6 }
              ];
              const OUTS = [
                { id: 'h', emoji: '➖', label: 'خط افقی', w: [3.2, 3.2, 3.2, -1.5, -1.5, -1.5, -1.5, -1.5] },
                { id: 'v', emoji: '│', label: 'خط عمودی', w: [-1.5, -1.5, -1.5, 3.2, 3.2, 3.2, -1.5, -1.5] },
                { id: 'x', emoji: '❌', label: 'ضربدر', w: [-1.2, -1.2, -1.2, -1.2, -1.2, -1.2, 2.7, 2.7] }
              ];

              const sigmoid = (z) => 1 / (1 + Math.exp(-z));
              let hActs = new Array(8).fill(0), oProbs = [0.33, 0.33, 0.33], winnerIdx = 0, particles = [];

              const NW = 520, NH = 290;
              const { cv, ctx } = kit.canvas(NW, NH);
              const inPos = Array.from({ length: 9 }, (_, i) => ({ x: 60, y: 26 + i * 30 }));
              const hidPos = Array.from({ length: 8 }, (_, i) => ({ x: 255, y: 34 + i * 32 }));
              const outPos = Array.from({ length: 3 }, (_, i) => ({ x: 445, y: 74 + i * 74 }));

              function spawnWave() {
                for (let i = 0; i < 9; i++) {
                  if (!pixels[i]) continue;
                  for (let j = 0; j < 8; j++) {
                    if (HIDDEN[j].w[i] > 0.5) particles.push({ stage: 0, from: i, to: j, t: Math.random() * 0.1, speed: 1.5 + Math.random() * 0.3 });
                  }
                }
                for (let j = 0; j < 8; j++) {
                  if (hActs[j] > 0.45) {
                    for (let k = 0; k < 3; k++) {
                      if (OUTS[k].w[j] > 0.5) particles.push({ stage: 1, from: j, to: k, t: -0.35 - Math.random() * 0.1, speed: 1.5 + Math.random() * 0.25 });
                    }
                  }
                }
                if (particles.length > 90) particles = particles.slice(-90);
              }

              const pad3 = h('div', { class: 'ch4-pad3' });
              const pxBtns = pixels.map((_, idx) => {
                const b = h('button', {
                  type: 'button',
                  class: 'ch4-px',
                  onclick: () => { pixels[idx] = pixels[idx] ? 0 : 1; kit.sound(pixels[idx] ? 'pop' : 'click'); computeNet(true); }
                }, fa(idx + 1));
                pad3.append(b);
                return b;
              });

              const barWrap = h('div', { class: 'ch4-bars' });
              const barRows = OUTS.map((o) => {
                const fill = h('div', { class: 'ch4-bar-fill' }), pct = h('span', { style: 'text-align:left' });
                barWrap.append(h('div', { class: 'ch4-bar-row' }, h('span', {}, o.emoji + ' ' + o.label), h('div', { class: 'ch4-bar-track' }, fill), pct));
                return { fill, pct };
              });
              const verdictEl = h('div', { class: 'ch4-result-box good center' });

              function computeNet(burst = false) {
                const lit = pixels.reduce((s, v) => s + v, 0);
                for (let j = 0; j < 8; j++) {
                  let z = HIDDEN[j].b;
                  for (let i = 0; i < 9; i++) z += HIDDEN[j].w[i] * pixels[i];
                  hActs[j] = sigmoid(z);
                }
                const logits = OUTS.map((o) => o.w.reduce((s, wt, j) => s + wt * hActs[j], 0));
                const maxL = Math.max(...logits);
                const exps = logits.map((l) => Math.exp(l - maxL));
                const sumE = exps.reduce((s, v) => s + v, 0);
                oProbs = lit === 0 ? [0, 0, 0] : exps.map((e) => e / sumE);
                winnerIdx = oProbs.indexOf(Math.max(...oProbs));

                pxBtns.forEach((b, i) => b.classList.toggle('on', !!pixels[i]));
                barRows.forEach((r, k) => {
                  const p = Math.round(oProbs[k] * 100);
                  r.fill.style.width = p + '%';
                  r.fill.classList.toggle('win', lit > 0 && k === winnerIdx);
                  r.pct.textContent = fa(p) + '٪';
                });

                if (lit === 0) {
                  verdictEl.className = 'ch4-result-box warn center';
                  verdictEl.innerHTML = 'روی مربع‌های ۳×۳ کلیک کن یا یکی از الگوهای آماده رو بزن تا شبکه فعال شه!';
                } else {
                  const wOut = OUTS[winnerIdx];
                  const activeDet = HIDDEN.filter((_, j) => hActs[j] > 0.5).map((d) => d.name);
                  verdictEl.className = 'ch4-result-box good center';
                  verdictEl.innerHTML = `🧠 تشخیص شبکه: <b>${wOut.emoji} ${wOut.label}</b> (${fa(Math.round(oProbs[winnerIdx] * 100))}٪)` +
                    (activeDet.length ? ` • نورون‌های فعالِ لایهٔ وسط: <b>${activeDet.join('، ')}</b>` : '');
                  if (oProbs[winnerIdx] > 0.7) {
                    seenShapes.add(wOut.id);
                    if (seenShapes.size >= 2) unlockNow();
                  }
                }
                if (burst) spawnWave();
              }

              const setPreset = (arr, tag) => {
                pixels = arr.slice(); seenShapes.add(tag); kit.sound('magic'); computeNet(true);
                if (seenShapes.size >= 2) unlockNow();
              };

              const presets = h('div', { class: 'row center', style: 'margin-top:10px' },
                kit.btn('➖ افقی', () => setPreset([0, 0, 0, 1, 1, 1, 0, 0, 0], 'h'), 'ghost small'),
                kit.btn('│ عمودی', () => setPreset([0, 1, 0, 0, 1, 0, 0, 1, 0], 'v'), 'ghost small'),
                kit.btn('❌ ضربدر', () => setPreset([1, 0, 1, 0, 1, 0, 1, 0, 1], 'x'), 'ghost small'),
                kit.btn('🧹 پاک', () => { pixels.fill(0); kit.sound('click'); computeNet(false); }, 'ghost small')
              );

              let ambientTimer = 0;
              kit.loop((dt) => {
                const pal = themePal();
                ambientTimer += dt;
                if (ambientTimer > 1.35) { ambientTimer = 0; if (pixels.some((v) => v)) spawnWave(); }

                ctx.clearRect(0, 0, NW, NH); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, NW, NH);
                ctx.fillStyle = pal.muted; ctx.font = 'bold 11px Vazirmatn, sans-serif'; ctx.textAlign = 'center';
                ctx.fillText('ورودی (۹ پیکسل)', 60, 13);
                ctx.fillText('لایهٔ مخفی (۸ کارآگاه)', 255, 13);
                ctx.fillText('خروجی (۳ کلاس)', 445, 13);

                for (let i = 0; i < 9; i++) {
                  for (let j = 0; j < 8; j++) {
                    const wt = HIDDEN[j].w[i];
                    if (Math.abs(wt) < 0.4) continue;
                    const active = pixels[i] && wt > 0;
                    ctx.strokeStyle = active ? pal.accent3 : pal.grid;
                    ctx.globalAlpha = active ? 0.72 : 0.45;
                    ctx.lineWidth = active ? 2 : 0.8;
                    ctx.beginPath(); ctx.moveTo(inPos[i].x, inPos[i].y); ctx.lineTo(hidPos[j].x, hidPos[j].y); ctx.stroke();
                  }
                }
                for (let j = 0; j < 8; j++) {
                  for (let k = 0; k < 3; k++) {
                    const active = hActs[j] > 0.4 && OUTS[k].w[j] > 0;
                    ctx.strokeStyle = active ? pal.good : pal.grid;
                    ctx.globalAlpha = active ? (0.35 + hActs[j] * 0.65) : 0.35;
                    ctx.lineWidth = active ? 2.6 : 0.8;
                    ctx.beginPath(); ctx.moveTo(hidPos[j].x, hidPos[j].y); ctx.lineTo(outPos[k].x, outPos[k].y); ctx.stroke();
                  }
                }
                ctx.globalAlpha = 1;

                for (let idx = particles.length - 1; idx >= 0; idx--) {
                  const pt = particles[idx]; pt.t += dt * pt.speed;
                  if (pt.t > 1) { particles.splice(idx, 1); continue; }
                  if (pt.t < 0) continue;
                  const a = pt.stage === 0 ? inPos[pt.from] : hidPos[pt.from];
                  const b = pt.stage === 0 ? hidPos[pt.to] : outPos[pt.to];
                  ctx.beginPath(); ctx.arc(kit.lerp(a.x, b.x, pt.t), kit.lerp(a.y, b.y, pt.t), 4.2, 0, Math.PI * 2);
                  ctx.fillStyle = pt.stage === 0 ? pal.accent : pal.warn; ctx.fill();
                }

                for (let i = 0; i < 9; i++) {
                  const p = inPos[i], on = !!pixels[i];
                  ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
                  ctx.fillStyle = on ? pal.accent : pal.bg; ctx.fill();
                  ctx.strokeStyle = on ? pal.accent : pal.border; ctx.lineWidth = 2; ctx.stroke();
                  ctx.fillStyle = on ? '#fff' : pal.muted; ctx.font = 'bold 10px Vazirmatn, sans-serif';
                  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(fa(i + 1), p.x, p.y + 0.5);
                }

                for (let j = 0; j < 8; j++) {
                  const p = hidPos[j], act = hActs[j];
                  if (act > 0.45) {
                    ctx.save(); ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
                    ctx.fillStyle = pal.accent3; ctx.fill(); ctx.restore();
                  }
                  ctx.beginPath(); ctx.arc(p.x, p.y, 12.5, 0, Math.PI * 2);
                  ctx.fillStyle = act > 0.45 ? pal.accent3 : pal.bg; ctx.fill();
                  ctx.strokeStyle = act > 0.45 ? pal.accent3 : pal.border; ctx.lineWidth = 2; ctx.stroke();
                  ctx.fillStyle = act > 0.45 ? '#ffffff' : pal.muted; ctx.font = 'bold 11px sans-serif';
                  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(HIDDEN[j].icon, p.x, p.y + 1);
                }

                const litAny = pixels.some((v) => v);
                for (let k = 0; k < 3; k++) {
                  const p = outPos[k], prob = oProbs[k], isWin = litAny && k === winnerIdx;
                  if (isWin) {
                    ctx.save(); ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, Math.PI * 2);
                    ctx.fillStyle = pal.good; ctx.fill(); ctx.restore();
                  }
                  ctx.beginPath(); ctx.arc(p.x, p.y, 23, 0, Math.PI * 2);
                  ctx.fillStyle = isWin ? pal.good : pal.bg; ctx.fill();
                  ctx.strokeStyle = isWin ? pal.good : pal.border; ctx.lineWidth = isWin ? 3 : 2; ctx.stroke();
                  ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                  ctx.fillStyle = isWin ? '#ffffff' : pal.text; ctx.fillText(OUTS[k].emoji, p.x, p.y - 3);
                  ctx.font = 'bold 10px Vazirmatn, sans-serif'; ctx.fillText(fa(Math.round(prob * 100)) + '٪', p.x, p.y + 13);
                }
              });

              computeNet(true);

              el.append(h('div', { class: 'widget' },
                h('div', { class: 'ch4-net-layout' },
                  h('div', { class: 'center' }, h('div', { class: 'small muted', style: 'margin-bottom:6px' }, 'صفحهٔ ورودی ۳×۳:'), pad3, presets),
                  h('div', {}, cv, barWrap)),
                verdictEl
              ));
            },

            // Slide 2: Detective team layers + Studio button + Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('دیدی چجوری کار کرد؟ توی شبکه‌های عصبی عمیق (Deep Learning) هم دقیقاً همین <b>تیم کارآگاه لایه‌به‌لایه</b> کار می‌کنه:'));
              el.append(h('div', { class: 'grid3', style: 'margin-bottom:14px' },
                h('div', { class: 'card center' }, h('div', { class: 'big-emoji' }, '📐'), h('b', {}, 'لایه‌های اول: لبه‌ها'), h('p', { class: 'small muted' }, 'خط‌های صاف، کج و لبه‌های روشن/تاریک رو می‌بینن')),
                h('div', { class: 'card center' }, h('div', { class: 'big-emoji' }, '🧩'), h('b', {}, 'لایه‌های وسط: شکل‌ها'), h('p', { class: 'small muted' }, 'لبه‌ها رو ترکیب می‌کنن و گوش، چشم یا چرخ می‌سازن')),
                h('div', { class: 'card center' }, h('div', { class: 'big-emoji' }, '🎯'), h('b', {}, 'لایهٔ آخر: شیء کامل'), h('p', { class: 'small muted' }, 'از ترکیب شکل‌ها می‌فهمه کل تصویر گربه‌ست یا ماشین!'))
              ));
              el.append(h('div', { class: 'row center', style: 'margin:12px 0 18px' },
                h('a', { class: 'btn primary big', href: '#/studio/neural' }, '🔬 باز کردن استودیو شبکه عصبی زنده')));

              kit.quizSet(el, [
                {
                  emoji: '🕵️‍♂️',
                  q: 'چرا شبکه‌های عصبی چند تا لایه پشت سر هم دارن؟',
                  options: [
                    'لایه‌های اول چیزهای ساده مثل خط و لبه رو می‌بینن و لایه‌های بعدی اونا رو ترکیب می‌کنن تا شیء کامل رو بفهمن',
                    'فقط برای قشنگ‌تر شدن نمودارها',
                    'تا سرعت کامپیوتر رو بیارن پایین'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! هر لایه یه سطح بالاتر از لایهٔ قبلی رو می‌فهمه.',
                  hint: 'تیم ۳ مرحله‌ای «لبه ← شکل ← شیء کامل» رو یادت بیار!'
                },
                {
                  emoji: '❌',
                  q: 'وقتی روی صفحهٔ ۳×۳ ضربدر (❌) کشیدیم، کدوم نورون‌های لایهٔ وسط بیدار شدن؟',
                  options: [
                    'فقط نورون‌های ستون عمودی',
                    'دو تا نورونِ قطر (╲ و ╱) هم‌زمان روشن شدن و به خروجی ضربدر خبر دادن',
                    'هیچ نورونی روشن نشد'
                  ],
                  answer: 1,
                  explain: 'ایول! ترکیب دو قطر دقیقاً امضای ضربدره.',
                  hint: 'ضربدر از کدوم دو تا خط ساخته شده؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -------------------------------------------------------
         LESSON 3: knobs — یادگیری یعنی تنظیم خودکار پیچ‌ها
         ------------------------------------------------------- */
      {
        id: 'knobs',
        emoji: '🎛️',
        title: 'یادگیری یعنی تنظیم خودکار پیچ‌ها',
        desc: 'گرادیان دیسنت (سرازیر شدن در درّهٔ خطا) و تنظیم خودکار خط برای کم کردن خطا',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Slide 1: Foggy Error Valley (Real 1D Gradient Descent)
            (el, ctl) => {
              ctl.wait();
              let unlocked = false;
              const unlockNow = () => { if (!unlocked) { unlocked = true; ctl.unlock(); } };

              el.append(kit.say('سوال مهم: وقتی یه شبکه میلیون‌ها وزن داره، چجوری خودش پیچ‌ها رو تنظیم می‌کنه؟ با روشی به اسم <b>گرادیان دیسنت (Gradient Descent)</b>! فکر کن یه توپ توی درّهٔ مه‌آلوده و می‌خواد برسه به <b>کمترین خطا 🏆</b>. فقط شیب زیر پاش رو حس می‌کنه و یه قدم رو به پایین می‌ره!'));

              const W = 540, H = 260;
              const { cv, ctx } = kit.canvas(W, H);
              const WMIN = -1.25, WMAX = 1.55, WOPT = 0.2;
              const loss = (w) => (w - WOPT) * (w - WOPT) + 0.12;
              const grad = (w) => 2 * (w - WOPT);

              let wPos = -1.0, lr = 0.22, trail = [{ w: wPos, y: loss(wPos) }], steps = 0, autoId = null;
              const commentEl = h('div', { class: 'ch4-result-box center' });
              const setComment = (html, cls = 'ch4-result-box center') => { commentEl.className = cls; commentEl.innerHTML = html; };

              const px = (w) => 36 + ((w - WMIN) / (WMAX - WMIN)) * (W - 72);
              const py = (l) => H - 36 - (kit.clamp(l, 0, 2.5) / 2.5) * (H - 68);

              function drawHill() {
                const pal = themePal();
                ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);

                const fog = ctx.createLinearGradient(0, H - 85, 0, H);
                fog.addColorStop(0, 'rgba(37,99,235,0)');
                fog.addColorStop(1, pal.isLight ? 'rgba(37,99,235,.10)' : 'rgba(96,165,250,.15)');
                ctx.fillStyle = fog; ctx.fillRect(0, H - 85, W, 85);

                ctx.beginPath();
                for (let i = 0; i <= 120; i++) {
                  const w = WMIN + (i / 120) * (WMAX - WMIN);
                  const x = px(w), y = py(loss(w));
                  i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                }
                ctx.strokeStyle = pal.accent; ctx.lineWidth = 4; ctx.stroke();

                const ox = px(WOPT), oy = py(loss(WOPT));
                ctx.font = '21px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText('🏆', ox, oy + 19);
                ctx.fillStyle = pal.muted; ctx.font = 'bold 11px Vazirmatn, sans-serif';
                ctx.fillText('کمترین خطا', ox, oy + 36);

                if (trail.length > 1) {
                  ctx.save(); ctx.globalAlpha = 0.78; ctx.strokeStyle = pal.warn; ctx.lineWidth = 2.2; ctx.setLineDash([5, 4]);
                  ctx.beginPath();
                  trail.forEach((p, i) => {
                    const x = px(kit.clamp(p.w, WMIN, WMAX)), y = py(p.y);
                    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                  });
                  ctx.stroke(); ctx.restore();
                  for (let i = 0; i < trail.length - 1; i++) {
                    ctx.beginPath(); ctx.arc(px(kit.clamp(trail[i].w, WMIN, WMAX)), py(trail[i].y), 4, 0, Math.PI * 2);
                    ctx.fillStyle = pal.warn; ctx.fill();
                  }
                }

                const cw = kit.clamp(wPos, WMIN, WMAX), bx = px(cw), by = py(loss(cw));
                const g = grad(wPos);
                if (Math.abs(g) > 0.08 && wPos >= WMIN && wPos <= WMAX) {
                  const dir = g > 0 ? -1 : 1;
                  ctx.strokeStyle = pal.good; ctx.lineWidth = 3;
                  ctx.beginPath(); ctx.moveTo(bx, by - 25); ctx.lineTo(bx + dir * 26, by - 25); ctx.stroke();
                  ctx.fillStyle = pal.good;
                  ctx.beginPath(); ctx.moveTo(bx + dir * 31, by - 25); ctx.lineTo(bx + dir * 22, by - 31); ctx.lineTo(bx + dir * 22, by - 19); ctx.fill();
                }

                ctx.beginPath(); ctx.arc(bx, by - 8, 15, 0, Math.PI * 2);
                ctx.fillStyle = Math.abs(wPos - WOPT) < 0.06 ? pal.good : pal.accent2; ctx.fill();
                ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
                ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText('●', bx, by - 7);

                ctx.fillStyle = pal.text; ctx.font = 'bold 12px Vazirmatn, sans-serif'; ctx.textAlign = 'right';
                ctx.fillText(`قدم: ${fa(steps)}  •  میزان خطا: ${fa((loss(wPos) - 0.12).toFixed(2))}`, W - 16, 20);
              }

              function stopAuto() { if (autoId) { clearInterval(autoId); autoId = null; } }
              kit.onCleanup(stopAuto);

              function stepGD() {
                wPos = wPos - lr * grad(wPos);
                steps++;
                trail.push({ w: wPos, y: loss(wPos) });
                if (trail.length > 26) trail.shift();
                const err = Math.abs(wPos - WOPT);
                if (steps >= 3 || err < 0.06) unlockNow();

                if (Math.abs(wPos) > 1.65) {
                  stopAuto(); kit.sound('bad');
                  setComment('💥 <b>پرید بیرون از درّه!</b> اندازهٔ قدم (Learning Rate) زیادی بزرگ بود. کمش کن و «شروع دوباره» رو بزن.', 'ch4-result-box warn center pop-in');
                } else if (err < 0.045) {
                  stopAuto(); kit.sound('win'); kit.xp(8, cv);
                  setComment(`🏆 <b>عالی!</b> توی ${fa(steps)} قدم رسید به ته درّه (کمترین خطا). حالا نرخ یادگیری رو بذار روی ۱.۰۵ ببین چه اتفاقی می‌افته!`, 'ch4-result-box good center pop-in');
                } else if (lr > 0.78) {
                  kit.sound('pop');
                  setComment('⚡ قدمش خیلی بزرگه؛ داره از این طرف درّه می‌پره اون طرف!', 'ch4-result-box warn center');
                } else if (lr < 0.08) {
                  kit.sound('tick');
                  setComment('🐢 قدم‌ها خیلی ریزن — مسیر درسته ولی خیلی کند می‌رسه!', 'ch4-result-box center');
                } else {
                  kit.sound('pop');
                  setComment(`👣 قدم ${fa(steps)}: شیب زمین جهتِ سرازیری رو نشون داد و خطا کمتر شد!`, 'ch4-result-box center');
                }
                drawHill();
              }

              function resetHill() {
                stopAuto(); wPos = -1.0; trail = [{ w: wPos, y: loss(wPos) }]; steps = 0;
                setComment('توپ بالای تپه‌ست! بزن <b>«👣 یک قدم»</b> یا <b>«▶ حرکت خودکار»</b> و با اسلایدر نرخ یادگیری بازی کن.');
                drawHill();
              }

              const slWrap = h('div');
              kit.slider(slWrap, {
                label: 'نرخ یادگیری (اندازهٔ قدم)',
                min: 0.04, max: 1.12, step: 0.02, value: lr,
                format: (v) => fa(v.toFixed(2)),
                onInput: (v) => { lr = v; }
              });

              resetHill();
              onThemeChange(kit, drawHill);

              el.append(h('div', { class: 'widget' },
                cv, slWrap, commentEl,
                h('div', { class: 'row center', style: 'margin-top:10px' },
                  kit.btn('👣 یک قدم', () => { stopAuto(); stepGD(); }, 'primary'),
                  kit.btn('▶ حرکت خودکار', () => { if (autoId) { stopAuto(); return; } autoId = kit.interval(stepGD, 270); }, 'good'),
                  kit.btn('🔄 شروع دوباره', resetHill, 'ghost small'))
              ));
            },

            // Slide 2: Live 2D Line-Fitting with Real MSE Gradient Descent + Quiz
            (el, ctl) => {
              ctl.wait();
              let lineDone = false, quizDone = false;
              const checkUnlock = () => { if (lineDone && quizDone) ctl.unlock(); };

              el.append(kit.say('حالا همون گرادیان دیسنت رو زنده روی یه <b>خط یادگیرنده</b> ببین! این خط دو تا پیچ داره: <b>شیب (m)</b> و <b>ارتفاع (b)</b>. دکمهٔ <b>«🚀 یادگیری خودکار»</b> رو بزن و ببین چجوری پیچ‌ها خودشون می‌چرخن و خط قرمزهای خطا آب می‌شن:'));

              const W = 540, H = 250;
              const PAD = { l: 42, r: 18, t: 16, b: 28 }, PW = W - PAD.l - PAD.r, PH = H - PAD.t - PAD.b;
              const { cv, ctx } = kit.canvas(W, H);

              let pts = [], m = -0.45, b = 0.85, gdTimer = null, stepCnt = 0;
              kit.onCleanup(() => { if (gdTimer) clearInterval(gdTimer); });

              const msePill = h('span', { class: 'pill' }), mseFill = h('i');
              let slM, slB;

              function computeMSE() {
                let s = 0;
                for (const p of pts) { const e = (m * p.x + b) - p.y; s += e * e; }
                return s / pts.length;
              }

              function syncSliders() {
                if (slM && slM.setVal) slM.setVal(m.toFixed(2));
                if (slB && slB.setVal) slB.setVal(b.toFixed(2));
                const mse = computeMSE();
                const pct = kit.clamp(Math.round((mse / 0.22) * 100), 2, 100);
                msePill.textContent = `خطا (MSE): ${fa((mse * 100).toFixed(1))} • قدم: ${fa(stepCnt)}`;
                msePill.className = 'pill ' + (mse < 0.008 ? 'good' : mse > 0.06 ? 'bad' : '');
                mseFill.style.width = pct + '%';
                mseFill.style.background = mse < 0.008 ? 'var(--good)' : mse < 0.04 ? 'var(--warn)' : 'var(--bad)';
              }

              function newLineData() {
                if (gdTimer) { clearInterval(gdTimer); gdTimer = null; }
                const tm = kit.rand(0.55, 0.82), tb = kit.rand(0.08, 0.22);
                pts = Array.from({ length: 9 }, (_, i) => {
                  const x = 0.08 + (i / 8) * 0.84;
                  return { x, y: kit.clamp(tm * x + tb + kit.rand(-0.055, 0.055), 0.06, 0.94) };
                });
                m = -0.45; b = 0.85; stepCnt = 0;
                syncSliders(); drawLine();
              }

              function gdStep() {
                let dm = 0, db = 0;
                for (const p of pts) {
                  const err = (m * p.x + b) - p.y;
                  dm += (2 / pts.length) * err * p.x;
                  db += (2 / pts.length) * err;
                }
                m = kit.clamp(m - 0.28 * dm, -1.2, 1.5);
                b = kit.clamp(b - 0.28 * db, -0.3, 1.2);
                stepCnt++;
                syncSliders(); drawLine();
                const mse = computeMSE();
                if (mse < 0.007 || stepCnt >= 15) { lineDone = true; checkUnlock(); }
                if (mse < 0.0035 && gdTimer) {
                  clearInterval(gdTimer); gdTimer = null;
                  kit.sound('win'); kit.xp(10, cv);
                  kit.toast('🎯 پیچ‌ها عالی تنظیم شدن و خطا تقریباً صفر شد!');
                }
              }

              function drawLine() {
                const pal = themePal();
                ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
                const tx = (x) => PAD.l + x * PW, ty = (y) => PAD.t + (1 - y) * PH;
                ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
                for (let i = 1; i <= 4; i++) {
                  const x = PAD.l + (PW * i) / 5, y = PAD.t + (PH * i) / 5;
                  ctx.beginPath(); ctx.moveTo(x, PAD.t); ctx.lineTo(x, PAD.t + PH); ctx.stroke();
                  ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(PAD.l + PW, y); ctx.stroke();
                }
                ctx.strokeStyle = pal.border; ctx.lineWidth = 2; ctx.strokeRect(PAD.l, PAD.t, PW, PH);

                ctx.save(); ctx.beginPath(); ctx.rect(PAD.l, PAD.t, PW, PH); ctx.clip();
                ctx.strokeStyle = pal.bad; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
                for (const p of pts) {
                  ctx.beginPath(); ctx.moveTo(tx(p.x), ty(p.y)); ctx.lineTo(tx(p.x), ty(m * p.x + b)); ctx.stroke();
                }
                ctx.setLineDash([]);
                ctx.strokeStyle = pal.good; ctx.lineWidth = 3.5;
                ctx.beginPath(); ctx.moveTo(tx(0), ty(b)); ctx.lineTo(tx(1), ty(m + b)); ctx.stroke();
                ctx.restore();

                for (const p of pts) {
                  ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 6.5, 0, Math.PI * 2);
                  ctx.fillStyle = pal.accent; ctx.fill();
                  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
                }
              }

              const knobBoxM = h('div', { class: 'ch4-knob-box' }), knobBoxB = h('div', { class: 'ch4-knob-box' });
              slM = kit.slider(knobBoxM, { label: '🎛️ شیب (m)', min: -1.0, max: 1.4, step: 0.02, value: m, format: (v) => fa(v.toFixed(2)), onInput: (v) => { m = v; syncSliders(); drawLine(); if (computeMSE() < 0.008) { lineDone = true; checkUnlock(); } } });
              slB = kit.slider(knobBoxB, { label: '🎛️ ارتفاع (b)', min: -0.2, max: 1.1, step: 0.02, value: b, format: (v) => fa(v.toFixed(2)), onInput: (v) => { b = v; syncSliders(); drawLine(); if (computeMSE() < 0.008) { lineDone = true; checkUnlock(); } } });

              newLineData();
              onThemeChange(kit, drawLine);

              el.append(h('div', { class: 'widget' },
                h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', {}, 'خطای فعلی (طول خط‌های قرمز):'), msePill),
                h('div', { class: 'ch4-mse-meter' }, mseFill),
                cv,
                h('div', { class: 'ch4-knobs-row' }, knobBoxM, knobBoxB),
                h('div', { class: 'row center', style: 'margin-top:8px' },
                  kit.btn('🔧 ۱ قدم تنظیم', () => { if (gdTimer) { clearInterval(gdTimer); gdTimer = null; } kit.sound('tick'); gdStep(); }, 'ghost'),
                  kit.btn('🚀 یادگیری خودکار', () => { if (gdTimer) { clearInterval(gdTimer); gdTimer = null; return; } kit.sound('magic'); gdTimer = kit.interval(gdStep, 85); }, 'primary'),
                  kit.btn('🎲 نقطه‌های جدید', newLineData, 'ghost small'))
              ));

              kit.quizSet(el, [
                {
                  emoji: '📉',
                  q: 'توی گرادیان دیسنت، اگه «نرخ یادگیری (اندازهٔ قدم)» خیلی بزرگ باشه چی می‌شه؟',
                  options: [
                    'از روی ته درّه می‌پره اون ور و ممکنه اصلاً به جواب نرسه',
                    'خیلی دقیق و نرم می‌شینه روی کمترین خطا',
                    'داده‌ها خودبه‌خود حذف می‌شن'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! نرخ یادگیری زیادی بزرگ باعث پرش‌های شدید و خراب شدن آموزش می‌شه.',
                  hint: 'وقتی اسلایدر اسلاید قبل رو بردی روی ۱.۰۵ چه اتفاقی افتاد؟'
                },
                {
                  emoji: '🎛️',
                  q: 'وقتی می‌گیم هوش مصنوعی داره «آموزش می‌بینه»، واقعاً در حال انجام چه کاریه؟',
                  options: [
                    'داره وزن‌ها (پیچ‌ها) رو خودکار تنظیم می‌کنه تا خطا به کمترین مقدار برسه',
                    'داره اینترنت رو حفظ می‌کنه',
                    'داره سرعت فن لپ‌تاپ رو زیاد می‌کنه'
                  ],
                  answer: 0,
                  explain: 'ایول مهندس! کل آموزش شبکه‌های عصبی همین تنظیم خودکار میلیون‌ها وزن برای کاهش خطاست.',
                  hint: 'هدف خط سبز در برابر خط‌های قرمز چی بود؟'
                }
              ], () => { quizDone = true; checkUnlock(); });
            }
          ]);
        }
      },

      /* -------------------------------------------------------
         LESSON 4: train-drawings — همین‌جا مدل تشخیص نقاشی خودت رو بساز!
         ------------------------------------------------------- */
      {
        id: 'train-drawings',
        emoji: '🎨',
        title: 'همین‌جا مدل تشخیص نقاشی خودت رو بساز!',
        desc: 'به مدل واقعی یاد بده دایره، مثلث و ستاره رو تشخیص بده و زنده تستش کن!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Slide 1: Rock-solid in-lesson Drawing Classifier (zero dead clicks!)
            (el, ctl) => {
              ctl.wait();
              let unlocked = false, celebrated = false;
              const unlockNow = () => { if (!unlocked) { unlocked = true; ctl.unlock(); } };

              el.append(kit.say('داداش رسیدیم به بخش هیجان‌انگیز این فصل! اینجا یه مدل واقعی تشخیص نقاشی داریم. برای <b>⭕ دایره</b>، <b>🔺 مثلث</b> و <b>⭐ ستاره</b> نمونه بکش (یا بزن <b>«⚡ نمونهٔ آماده بریز»</b>)، بعد یه نقاشی جدید بکش و بزن <b>«🔍 تست کن چیه!»</b>.'));

              const STORE_KEY = 'ch4_drawings_v2';
              const DEFAULT_CLASSES = () => [
                { emoji: '⭕', name: 'دایره', samples: [] },
                { emoji: '🔺', name: 'مثلث', samples: [] },
                { emoji: '⭐', name: 'ستاره', samples: [] }
              ];

              const saved = kit.store.get(STORE_KEY, null);
              const validSaved = saved && Array.isArray(saved.classes) && saved.classes.length === 3 &&
                saved.classes.every((c) => c && typeof c.name === 'string' && typeof c.emoji === 'string' &&
                  Array.isArray(c.samples) && c.samples.every((s) => s && Array.isArray(s.v) && s.v.length === 400 && typeof s.t === 'string'));
              let classes = validSaved ? saved.classes : DEFAULT_CLASSES();
              let activeCls = 0;

              function persist() {
                kit.store.set(STORE_KEY, {
                  classes: classes.map((c) => ({ emoji: c.emoji, name: c.name, samples: c.samples.slice(-10) }))
                });
              }

              // Intentional dark drawing pad (#0f172a) with crisp high-contrast sky-blue ink (#38bdf8)
              const SIZE = 270, GRID = 20;
              const { cv, ctx, pos } = kit.canvas(SIZE, SIZE, { dpr: 1, class: 'ch4-draw-pad' });
              const eyeCv = h('canvas', { class: 'ch4-eye-cv', width: GRID, height: GRID });
              const eyeCtx = eyeCv.getContext('2d');

              let drawing = false, hasInk = false, lastPt = null;

              function clearPad() {
                ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, SIZE, SIZE);
                hasInk = false;
                eyeCtx.fillStyle = '#0f172a'; eyeCtx.fillRect(0, 0, GRID, GRID);
              }
              clearPad();

              function extractVectorFromCanvas(sourceCv, sourceCtx) {
                const img = sourceCtx.getImageData(0, 0, SIZE, SIZE).data;
                let minX = SIZE, minY = SIZE, maxX = -1, maxY = -1;
                for (let y = 0; y < SIZE; y++) {
                  for (let x = 0; x < SIZE; x++) {
                    const idx = (y * SIZE + x) * 4;
                    if (img[idx] + img[idx + 1] + img[idx + 2] > 140) {
                      if (x < minX) minX = x; if (x > maxX) maxX = x;
                      if (y < minY) minY = y; if (y > maxY) maxY = y;
                    }
                  }
                }
                if (maxX < minX) return null;

                const bw = Math.max(12, maxX - minX + 1), bh = Math.max(12, maxY - minY + 1);
                const side = Math.max(bw, bh), pad = 2, inner = GRID - pad * 2, scale = inner / side;
                const dw = bw * scale, dh = bh * scale;
                const dx = pad + (inner - dw) / 2, dy = pad + (inner - dh) / 2;

                eyeCtx.fillStyle = '#0f172a'; eyeCtx.fillRect(0, 0, GRID, GRID);
                eyeCtx.imageSmoothingEnabled = true;
                eyeCtx.drawImage(sourceCv, minX, minY, bw, bh, dx, dy, dw, dh);

                const rawData = eyeCtx.getImageData(0, 0, GRID, GRID).data;
                const raw = new Array(GRID * GRID);
                for (let i = 0; i < GRID * GRID; i++) {
                  raw[i] = Math.max(0, (rawData[i * 4] + rawData[i * 4 + 1] + rawData[i * 4 + 2]) / 3 - 25) / 230;
                }
                const vec = new Array(GRID * GRID).fill(0);
                let norm2 = 0;
                for (let y = 0; y < GRID; y++) {
                  for (let x = 0; x < GRID; x++) {
                    let s = 0, wsum = 0;
                    for (let oy = -1; oy <= 1; oy++) {
                      for (let ox = -1; ox <= 1; ox++) {
                        const nx = x + ox, ny = y + oy;
                        if (nx >= 0 && nx < GRID && ny >= 0 && ny < GRID) {
                          const wt = (ox === 0 && oy === 0) ? 4 : (ox === 0 || oy === 0 ? 2 : 1);
                          s += raw[ny * GRID + nx] * wt; wsum += wt;
                        }
                      }
                    }
                    const v = s / wsum;
                    vec[y * GRID + x] = v;
                    norm2 += v * v;
                  }
                }
                const norm = Math.sqrt(norm2) || 1;
                for (let i = 0; i < vec.length; i++) vec[i] = Number((vec[i] / norm).toFixed(4));
                return { vec, thumb: eyeCv.toDataURL('image/png') };
              }

              // Programmatic realistic starter samples (3 slightly varied samples per shape!)
              function seedStarterSamples() {
                const tmp = document.createElement('canvas');
                tmp.width = SIZE; tmp.height = SIZE;
                const tc = tmp.getContext('2d');
                const prep = () => {
                  tc.fillStyle = '#0f172a'; tc.fillRect(0, 0, SIZE, SIZE);
                  tc.strokeStyle = '#38bdf8'; tc.lineWidth = 14; tc.lineCap = 'round'; tc.lineJoin = 'round';
                };

                // 3 Circles
                const cSamples = [
                  { rx: 82, ry: 82, ox: 0, oy: 0 },
                  { rx: 74, ry: 88, ox: 6, oy: -4 },
                  { rx: 88, ry: 74, ox: -5, oy: 5 }
                ].map((o) => {
                  prep(); tc.beginPath();
                  tc.ellipse(SIZE / 2 + o.ox, SIZE / 2 + o.oy, o.rx, o.ry, 0, 0, Math.PI * 2);
                  tc.stroke();
                  const f = extractVectorFromCanvas(tmp, tc);
                  return { v: f.vec, t: f.thumb };
                });

                // 3 Triangles
                const tSamples = [
                  [{ x: 135, y: 42 }, { x: 222, y: 215 }, { x: 48, y: 215 }],
                  [{ x: 128, y: 50 }, { x: 214, y: 208 }, { x: 56, y: 218 }],
                  [{ x: 144, y: 48 }, { x: 226, y: 218 }, { x: 52, y: 208 }]
                ].map((pts) => {
                  prep(); tc.beginPath();
                  tc.moveTo(pts[0].x, pts[0].y); tc.lineTo(pts[1].x, pts[1].y); tc.lineTo(pts[2].x, pts[2].y); tc.closePath();
                  tc.stroke();
                  const f = extractVectorFromCanvas(tmp, tc);
                  return { v: f.vec, t: f.thumb };
                });

                // 3 Five-point Stars
                const sSamples = [
                  { R: 92, r: 38, rot: -Math.PI / 2 },
                  { R: 88, r: 42, rot: -Math.PI / 2 + 0.1 },
                  { R: 95, r: 35, rot: -Math.PI / 2 - 0.1 }
                ].map((o) => {
                  prep(); tc.beginPath();
                  for (let i = 0; i < 10; i++) {
                    const rad = i % 2 === 0 ? o.R : o.r;
                    const ang = o.rot + (i * Math.PI) / 5;
                    const x = SIZE / 2 + Math.cos(ang) * rad, y = SIZE / 2 + Math.sin(ang) * rad;
                    i === 0 ? tc.moveTo(x, y) : tc.lineTo(x, y);
                  }
                  tc.closePath(); tc.stroke();
                  const f = extractVectorFromCanvas(tmp, tc);
                  return { v: f.vec, t: f.thumb };
                });

                classes[0].samples = cSamples;
                classes[1].samples = tSamples;
                classes[2].samples = sSamples;
                persist();
                eyeCtx.fillStyle = '#0f172a'; eyeCtx.fillRect(0, 0, GRID, GRID);
                if (hasInk) extractVectorFromCanvas(cv, ctx);
                kit.sound('magic');
                renderClasses();
                resultArea.innerHTML = '';
                resultArea.append(h('div', { class: 'ch4-result-box good pop-in' },
                  '⚡ <b>۹ نمونهٔ آماده (۳ دایره، ۳ مثلث، ۳ ستاره) ریخته شد!</b> حالا روی صفحهٔ نقاشی یه شکل بکش و دکمهٔ <b>«🔍 تست کن چیه!»</b> رو بزن.'));
              }

              function classify(vec) {
                const all = [];
                classes.forEach((cl, ci) => {
                  for (const s of cl.samples) {
                    let dot = 0;
                    for (let i = 0; i < vec.length; i++) dot += vec[i] * s.v[i];
                    all.push({ ci, sim: dot });
                  }
                });
                if (!all.length) return null;
                all.sort((a, b) => b.sim - a.sim);
                const top = all.slice(0, Math.min(5, all.length));
                const scores = [0, 0, 0];
                for (const t of top) scores[t.ci] += Math.exp(t.sim * 6.5);
                const sum = scores.reduce((a, b) => a + b, 0) || 1;
                const probs = scores.map((s) => s / sum);
                return { best: probs.indexOf(Math.max(...probs)), probs };
              }

              function strokeLine(a, b) {
                ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
              }
              cv.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
                drawing = true; hasInk = true; lastPt = pos(e);
                strokeLine(lastPt, { x: lastPt.x + 0.1, y: lastPt.y + 0.1 });
              });
              cv.addEventListener('pointermove', (e) => {
                if (!drawing) return;
                const pt = pos(e); strokeLine(lastPt, pt); lastPt = pt;
              });
              const endDraw = () => {
                if (!drawing) return;
                drawing = false;
                extractVectorFromCanvas(cv, ctx);
              };
              cv.addEventListener('pointerup', endDraw);
              cv.addEventListener('pointercancel', endDraw);

              const classesCol = h('div');
              const addBtn = kit.btn('', addSample, 'primary');
              const resultArea = h('div', {},
                h('div', {
                  class: 'ch4-result-box', style: 'border-style:dashed',
                  html: '👈 روی بوم مشکی نقاشی بکش، یا با <b>«⚡ نمونهٔ آماده بریز»</b> سریع مدل رو پر کن و بعد بزن <b>«🔍 تست کن چیه!»</b>.'
                }));
              const totalPill = h('span', { class: 'pill' });

              const totalSamples = () => classes.reduce((s, c) => s + c.samples.length, 0);
              const trainedClassesCount = () => classes.filter((c) => c.samples.length > 0).length;

              function updateAddBtn() {
                const c = classes[activeCls];
                addBtn.textContent = `➕ ذخیره برای «${c.emoji} ${c.name}»`;
              }

              function renderClasses() {
                classesCol.innerHTML = '';
                totalPill.textContent = `کل نمونه‌ها: ${fa(totalSamples())}`;
                classes.forEach((cl, ci) => {
                  const thumbs = h('div', { class: 'ch4-thumbs' });
                  if (!cl.samples.length) {
                    thumbs.append(h('span', { class: 'small muted' }, 'خالیه — نقاشی بکش و «➕ ذخیره» بزن (یا نمونهٔ آماده بریز)'));
                  } else {
                    cl.samples.forEach((s, si) => {
                      thumbs.append(h('div', {
                        class: 'ch4-thumb', title: 'کلیک برای حذف',
                        onclick: (ev) => { ev.stopPropagation(); cl.samples.splice(si, 1); persist(); kit.sound('click'); renderClasses(); }
                      }, h('img', { src: s.t, alt: cl.name })));
                    });
                  }
                  classesCol.append(h('div', {
                    class: 'ch4-cls-card' + (ci === activeCls ? ' active' : ''),
                    onclick: () => { activeCls = ci; kit.sound('click'); renderClasses(); }
                  },
                    h('div', { class: 'ch4-cls-head' },
                      h('b', {}, `${cl.emoji} ${cl.name} (${fa(cl.samples.length)})`),
                      cl.samples.length >= 3 ? h('span', { class: 'pill good', style: 'font-size:.76rem' }, '✅ آماده') : null),
                    thumbs
                  ));
                });
                updateAddBtn();
              }

              function addSample() {
                if (!hasInk) {
                  kit.sound('bad');
                  resultArea.innerHTML = '';
                  resultArea.append(h('div', { class: 'ch4-result-box warn pop-in' },
                    '✏️ <b>بوم نقاشی خالیه!</b> اول با موس یا انگشت یه شکل روی صفحه بکش، بعد «➕ ذخیره» رو بزن.'));
                  return;
                }
                const feat = extractVectorFromCanvas(cv, ctx);
                if (!feat) return;
                if (classes[activeCls].samples.length >= 10) {
                  resultArea.innerHTML = '';
                  resultArea.append(h('div', { class: 'ch4-result-box warn pop-in' }, 'این دسته ۱۰ نمونه داره که کافیه — روی دستهٔ بعدی کلیک کن!'));
                  return;
                }
                const savedCls = classes[activeCls];
                savedCls.samples.push({ v: feat.vec, t: feat.thumb });
                persist(); kit.sound('pop'); clearPad();
                resultArea.innerHTML = '';
                resultArea.append(h('div', { class: 'ch4-result-box good pop-in' },
                  `✅ یک نمونه برای <b>${savedCls.emoji} ${savedCls.name}</b> ذخیره شد (الان ${fa(savedCls.samples.length)} نمونه داره).`));
                if (savedCls.samples.length === 3) {
                  const nextEmpty = classes.findIndex((c) => c.samples.length < 3);
                  if (nextEmpty >= 0) activeCls = nextEmpty;
                }
                renderClasses();
              }

              function doGuess() {
                resultArea.innerHTML = '';
                // Never dead-click if untrained!
                if (trainedClassesCount() < 2) {
                  kit.sound('bad');
                  resultArea.append(h('div', { class: 'ch4-result-box warn pop-in' },
                    h('b', {}, '⚠️ مدل هنوز نمونهٔ کافی برای تشخیص نداره!'),
                    h('p', { class: 'small', style: 'margin:6px 0 10px' }, 'یا برای حداقل ۲ تا از شکل‌ها نقاشی بکش و «➕ ذخیره» بزن، یا همین دکمهٔ زیر رو بزن تا برات ۹ نمونهٔ آماده بریزم:'),
                    kit.btn('⚡ نمونهٔ آماده بریز و ادامه بده', seedStarterSamples, 'primary small')
                  ));
                  return;
                }
                // Never dead-click if canvas is blank!
                if (!hasInk) {
                  kit.sound('bad');
                  resultArea.append(h('div', { class: 'ch4-result-box warn pop-in' },
                    '✏️ <b>صفحهٔ نقاشی خالیه!</b> اول روی کادر مشکی یه دایره ⭕، مثلث 🔺 یا ستاره ⭐ بکش و بعد دوباره <b>«🔍 تست کن چیه!»</b> رو بزن.'));
                  return;
                }

                const feat = extractVectorFromCanvas(cv, ctx);
                if (!feat) return;
                const res = classify(feat.vec);
                if (!res) return;

                const winC = classes[res.best];
                const winPct = Math.round(res.probs[res.best] * 100);
                kit.sound('magic');

                const bars = h('div', { class: 'ch4-bars' });
                classes.forEach((cl, i) => {
                  const p = Math.round(res.probs[i] * 100);
                  bars.append(h('div', { class: 'ch4-bar-row' },
                    h('span', {}, cl.emoji + ' ' + cl.name),
                    h('div', { class: 'ch4-bar-track' }, h('div', { class: 'ch4-bar-fill' + (i === res.best ? ' win' : ''), style: `width:${p}%` })),
                    h('span', { style: 'text-align:left' }, fa(p) + '٪')
                  ));
                });

                resultArea.append(h('div', { class: 'ch4-result-box good pop-in' },
                  h('div', { style: 'font-size:1.14rem;font-weight:900;text-align:center' },
                    `🤖 حدس مدل تو: ${winC.emoji} ${winC.name}! (${fa(winPct)}٪ مطمئنم)`),
                  bars,
                  h('div', { class: 'small muted center', style: 'margin-top:8px' },
                    'اگه اشتباه حدس زد، با «➕ ذخیره» همین نقاشی رو به نمونه‌هاش اضافه کن تا دفعهٔ بعد دقیق‌تر شه!')
                ));

                if (!celebrated && totalSamples() >= 4) {
                  celebrated = true;
                  kit.sound('win'); kit.confetti(110); kit.xp(20, resultArea);
                  unlockNow();
                }
              }

              renderClasses();

              const topTools = h('div', { class: 'row center', style: 'margin-bottom:12px' },
                kit.btn('⚡ نمونهٔ آماده بریز', seedStarterSamples, 'primary small'),
                kit.btn('🗑️ پاک کردن همهٔ نمونه‌ها', () => {
                  classes.forEach((c) => { c.samples = []; });
                  persist(); clearPad(); renderClasses();
                  resultArea.innerHTML = '';
                  resultArea.append(h('div', { class: 'ch4-result-box warn' }, 'همهٔ نمونه‌ها پاک شدن! نقاشی بکش یا بزن «⚡ نمونهٔ آماده بریز».'));
                }, 'ghost small'),
                totalPill
              );

              const leftBox = h('div', { class: 'center' },
                cv,
                h('div', { class: 'ch4-eye-wrap' }, eyeCv, h('span', {}, 'چشم مدل: نقاشی تو رو به ماتریس ۲۰×۲۰ عدد تبدیل می‌کنه!')),
                h('div', { class: 'row center', style: 'margin-top:10px' },
                  addBtn,
                  kit.btn('🔍 تست کن چیه!', doGuess, 'good'),
                  kit.btn('🧹 پاک کن', clearPad, 'ghost small'))
              );

              el.append(h('div', { class: 'widget' },
                topTools,
                h('div', { class: 'ch4-draw-grid' }, leftBox, h('div', {}, classesCol, resultArea))
              ));
            },

            // Slide 2: Try Real (Quick, Draw! & AutoDraw) + Studio button + Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('تو الان دقیقاً همون مدلی رو ساختی که پشت پروژه‌های معروف گوگل کار می‌کنه! دو تا ابزار واقعی و رایگان از گوگل هم می‌تونی الان تست کنی — و توی <b>استودیوی خودمون</b> هم می‌تونی مدل با <b>دوربین زنده و اعداد</b> بسازی!'));

              kit.tryReal(el, {
                name: 'Google Quick, Draw!',
                url: 'https://quickdraw.withgoogle.com/',
                emoji: '⚡',
                what: 'بازی معروف گوگل که تو ۲۰ ثانیه یه چیز می‌کشی و شبکهٔ عصبی گوگل (آموزش‌دیده با بیش از ۵۰ میلیون نقاشی!) زنده حدس می‌زنه چی کشیدی.',
                steps: [
                  'روی Let\'s Draw بزن و ببین چی ازت می‌خواد بکشی.',
                  'با موس سریع طرحش رو بکش و گوش کن هوش مصنوعی چجوری وسط کشیدن حدس می‌زنه!'
                ]
              });

              kit.tryReal(el, {
                name: 'Google AutoDraw',
                url: 'https://www.autodraw.com/',
                emoji: '✏️',
                what: 'هر طرح ساده و کج‌وکوله‌ای که بکشی، هوش مصنوعی سریع می‌فهمه منظورت چیه و نسخهٔ تمیز و گرافیکیش رو برات پیشنهاد می‌ده!',
                steps: [
                  'قلم AutoDraw رو انتخاب کن و یه دوچرخه، ماشین یا خونه بکش.',
                  'از نوار بالا طرح حرفه‌ای پیشنهادی رو انتخاب کن!'
                ]
              });

              el.append(h('div', { class: 'row center', style: 'margin:14px 0 18px' },
                h('a', { class: 'btn primary big', href: '#/studio/ml' }, '🔬 باز کردن استودیو کامل (دوربین زنده و تشخیص اعداد)')));

              kit.quizSet(el, [
                {
                  emoji: '👁️',
                  q: 'وقتی روی بوم نقاشی کشیدی، مدل قبل از تشخیص چیکارش کرد؟',
                  options: [
                    'تصویر رو برید، وسط‌چین کرد و به یه جدول ۲۰×۲۰ از عددها تبدیل کرد',
                    'اون رو چاپ کرد روی کاغذ',
                    'فقط رنگ قلم رو ذخیره کرد'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! به این کار می‌گن نرمال‌سازی تصویر و استخراج بردار ویژگی.',
                  hint: 'کادر کوچک «چشم مدل» زیر صفحهٔ نقاشی رو یادت بیار!'
                },
                {
                  emoji: '🎯',
                  q: 'اگه مدل نقاشی تو، یه ستارهٔ کمی کج رو اشتباه حدس زد، بهترین راه‌حل چیه؟',
                  options: [
                    'چند تا نمونهٔ متنوع‌تر از ستاره (کج، بزرگ، جمع‌وجور) به داده‌های آموزشش اضافه کنیم',
                    'صفحهٔ مانیتور رو خاموش و روشن کنیم',
                    'همهٔ نمونه‌های دایره رو پاک کنیم'
                  ],
                  answer: 0,
                  explain: 'دمت گرم مهندس! دقیقاً همون قانون طلایی: دادهٔ متنوع‌تر = مدل هوشمندتر.',
                  hint: 'قانون تنوع داده از مرحلهٔ ۳ رو یادت بیار!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      }
    ]
  });
})();

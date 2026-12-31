/* =========================================================
   مرحلهٔ ۵ — چجوری می‌بینه؟ (بینایی کامپیوتر)
   درس‌ها: ۱) عکس از نزدیک  ۲) ذره‌بین جادویی  ۳) از خط تا صورت
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  .ch5-split{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:16px;align-items:start}
  @media (max-width:760px){.ch5-split{grid-template-columns:1fr}}
  .ch5-cv-wrap{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px}
  .ch5-cv-wrap canvas{cursor:crosshair}
  .ch5-panel{background:color-mix(in srgb,var(--card-solid) 86%,transparent);border:1px solid var(--card-border);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
  .ch5-swatch-row{display:flex;align-items:center;gap:12px}
  .ch5-swatch{width:54px;height:54px;border-radius:14px;border:2px solid var(--card-border);flex:none;box-shadow:var(--shadow);transition:background .08s}
  .ch5-rgb-bars{display:grid;gap:6px}
  .ch5-bar-row{display:grid;grid-template-columns:64px 1fr 42px;gap:8px;align-items:center;font-size:.9rem;font-weight:700}
  .ch5-bar-track{height:12px;border-radius:999px;background:var(--chip);overflow:hidden;border:1px solid var(--card-border)}
  .ch5-bar-fill{height:100%;border-radius:999px;transition:width .1s}
  .ch5-numgrid{display:grid;gap:3px;width:100%;max-width:440px;margin:6px auto;direction:ltr}
  .ch5-numcell{border-radius:6px;padding:4px 2px;text-align:center;font-family:ui-monospace,Consolas,monospace;font-size:.66rem;line-height:1.25;font-weight:700;cursor:pointer;border:1px solid rgba(128,128,128,.25);transition:transform .12s}
  .ch5-numcell:hover,.ch5-numcell.sel{transform:scale(1.12);z-index:2;outline:2px solid var(--accent3)}
  .ch5-mission{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:14px;background:color-mix(in srgb,var(--accent) 12%,transparent);border:1px dashed color-mix(in srgb,var(--accent) 50%,transparent);font-size:.94rem}
  .ch5-lamp{width:110px;height:110px;border-radius:26px;border:3px solid var(--card-border);box-shadow:var(--shadow);transition:background .08s,box-shadow .15s;margin:0 auto}
  /* Lesson 2: convolution */
  .ch5-conv-demo{display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:center}
  @media (max-width:740px){.ch5-conv-demo{grid-template-columns:1fr;justify-items:center}}
  .ch5-mini-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;width:min(245px,100%);direction:ltr;margin:0 auto}
  .ch5-mini-cell{aspect-ratio:1;border-radius:6px;display:grid;place-items:center;font-family:ui-monospace,Consolas,monospace;font-size:.78rem;font-weight:800;border:1px solid var(--card-border);transition:transform .15s,box-shadow .15s}
  .ch5-mini-cell.win{outline:2px solid var(--warn);box-shadow:0 0 10px color-mix(in srgb,var(--warn) 60%,transparent)}
  .ch5-mini-cell.center{outline:3px solid var(--accent3);transform:scale(1.08);z-index:2}
  .ch5-kernel-box{display:grid;grid-template-columns:repeat(3,46px);gap:4px;justify-content:center;direction:ltr;margin:6px auto}
  .ch5-kcell{height:40px;border-radius:10px;display:grid;place-items:center;font-family:ui-monospace,Consolas,monospace;font-weight:800;font-size:.92rem;background:var(--chip);border:1px solid var(--card-border)}
  .ch5-kcell.pos{background:color-mix(in srgb,var(--good) 22%,transparent);border-color:var(--good)}
  .ch5-kcell.neg{background:color-mix(in srgb,var(--bad) 20%,transparent);border-color:var(--bad)}
  .ch5-draw-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}
  @media (max-width:680px){.ch5-draw-grid{grid-template-columns:1fr}}
  .ch5-cv-box{text-align:center;background:color-mix(in srgb,var(--card-solid) 75%,transparent);border:1px solid var(--card-border);border-radius:18px;padding:12px}
  .ch5-cv-box h4{margin:0 0 6px;font-size:1rem}
  .ch5-pal{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0}
  .ch5-dot{width:28px;height:28px;border-radius:50%;border:2px solid var(--card-border);cursor:pointer;transition:transform .12s}
  .ch5-dot.on{transform:scale(1.2);outline:3px solid var(--accent3)}
  /* Lesson 3: hierarchy + object detection */
  .ch5-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:14px}
  @media (max-width:680px){.ch5-steps{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .ch5-step-btn{padding:10px 8px;border-radius:16px;border:2px solid var(--card-border);background:var(--chip);cursor:pointer;text-align:center;font-weight:800;font-size:.9rem;transition:all .2s}
  .ch5-step-btn.on{border-color:var(--accent3);background:color-mix(in srgb,var(--accent3) 18%,var(--card));transform:translateY(-2px)}
  .ch5-svg-stage{width:100%;max-width:660px;margin:0 auto;display:block;border-radius:18px;background:var(--card-solid);border:1px solid var(--card-border);overflow:hidden}
  .ch5-scene-wrap{position:relative;max-width:720px;margin:10px auto;border-radius:20px;overflow:hidden;border:2px solid var(--card-border);background:var(--card-solid)}
  .ch5-scanline{position:absolute;top:0;bottom:0;width:6px;background:linear-gradient(180deg,transparent,var(--accent3),#fff,var(--accent3),transparent);box-shadow:0 0 22px 6px var(--accent3);pointer-events:none;opacity:0;left:0}
  .ch5-scanline.run{opacity:1;animation:ch5scan 1.35s ease-in-out forwards}
  @keyframes ch5scan{0%{left:0%}100%{left:100%}}
  .ch5-det-box{cursor:pointer;transition:opacity .3s}
  .ch5-det-box:hover rect{stroke-width:4}
  .ch5-trick-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  @media (max-width:740px){.ch5-trick-grid{grid-template-columns:1fr}}
  .ch5-trick-card{background:var(--card-solid);border:2px solid var(--card-border);border-radius:18px;padding:12px;text-align:center;display:flex;flex-direction:column;gap:8px;justify-content:space-between}
  .ch5-trick-card.revealed{border-color:var(--warn)}
  `;
  if (!document.getElementById('css-vision')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-vision', textContent: STYLE }));
  }

  function cssVar(name, fb) {
    return getComputedStyle(document.body).getPropertyValue(name).trim() || fb;
  }
  function onThemeChange(kit, fn) {
    const mo = new MutationObserver(() => fn());
    mo.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    kit.onCleanup(() => mo.disconnect());
  }

  /* ---------- Procedural scenes for Lesson 1 (no external images → untainted canvas!) ---------- */
  function drawSceneCat(ctx, w, h) {
    // Sunset gradient sky
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    sky.addColorStop(0, '#2b1e66');
    sky.addColorStop(0.45, '#d94f70');
    sky.addColorStop(1, '#ffb347');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Twinkling stars
    ctx.fillStyle = '#fff6cc';
    [[24, 20], [58, 14], [195, 22], [218, 42], [150, 16]].forEach(([sx, sy]) => {
      ctx.fillRect(sx, sy, 3, 3);
    });

    // Sun
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(192, 66, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(192, 66, 17, 0, Math.PI * 2); ctx.fill();

    // Rolling hills
    ctx.fillStyle = '#5a3d8a';
    ctx.beginPath(); ctx.moveTo(0, 132); ctx.quadraticCurveTo(65, 95, 145, 132); ctx.quadraticCurveTo(200, 112, w, 128); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    ctx.fillStyle = '#22b573';
    ctx.beginPath(); ctx.moveTo(0, 145); ctx.quadraticCurveTo(120, 124, w, 148); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();

    // Cute orange cat head
    const cx = 104, cy = 112;
    // Ears
    ctx.fillStyle = '#f78c2b';
    ctx.beginPath(); ctx.moveTo(cx - 42, cy - 16); ctx.lineTo(cx - 48, cy - 58); ctx.lineTo(cx - 12, cy - 38); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 42, cy - 16); ctx.lineTo(cx + 48, cy - 58); ctx.lineTo(cx + 12, cy - 38); ctx.fill();
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath(); ctx.moveTo(cx - 36, cy - 22); ctx.lineTo(cx - 41, cy - 48); ctx.lineTo(cx - 18, cy - 35); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 36, cy - 22); ctx.lineTo(cx + 41, cy - 48); ctx.lineTo(cx + 18, cy - 35); ctx.fill();

    // Face circle
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath(); ctx.ellipse(cx, cy, 48, 42, 0, 0, Math.PI * 2); ctx.fill();
    // Tabby stripes
    ctx.fillStyle = '#c95f14';
    ctx.fillRect(cx - 4, cy - 40, 8, 16);
    ctx.fillRect(cx - 18, cy - 37, 6, 13);
    ctx.fillRect(cx + 12, cy - 37, 6, 13);

    // Cheeks
    ctx.fillStyle = '#ffe5c4';
    ctx.beginPath(); ctx.ellipse(cx - 13, cy + 12, 14, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 13, cy + 12, 14, 11, 0, 0, Math.PI * 2); ctx.fill();

    // Eyes (bright emerald green)
    [-19, 19].forEach((dx) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(cx + dx, cy - 6, 11, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#18c964';
      ctx.beginPath(); ctx.arc(cx + dx, cy - 6, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#11162a';
      ctx.beginPath(); ctx.ellipse(cx + dx, cy - 6, 3.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx + dx - 3, cy - 9, 2.5, 0, Math.PI * 2); ctx.fill();
    });

    // Pink nose + smile
    ctx.fillStyle = '#ff5d8f';
    ctx.beginPath(); ctx.moveTo(cx - 7, cy + 4); ctx.lineTo(cx + 7, cy + 4); ctx.lineTo(cx, cy + 11); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a2610'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx - 6, cy + 13, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 6, cy + 13, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();

    // Whiskers
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    [-1, 1].forEach((s) => {
      ctx.beginPath(); ctx.moveTo(cx + s * 28, cy + 6); ctx.lineTo(cx + s * 56, cy + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * 28, cy + 12); ctx.lineTo(cx + s * 56, cy + 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * 26, cy + 18); ctx.lineTo(cx + s * 52, cy + 24); ctx.stroke();
    });

    // Blue collar + yellow bell
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(cx - 32, cy + 36, 64, 10);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(cx, cy + 46, 8, 0, Math.PI * 2); ctx.fill();
  }

  function drawScenePizzaBip(ctx, w, h) {
    // Bright blue sky + clouds
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    [[42, 34, 16], [58, 30, 18], [74, 35, 14], [182, 28, 15], [198, 26, 17]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
    // Green meadow
    ctx.fillStyle = '#22c55e'; ctx.fillRect(0, 126, w, h - 126);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(0, 152, w, h - 152);

    // Bip robot on left
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(36, 74, 58, 46);
    ctx.fillRect(46, 122, 38, 28);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(44, 82, 42, 28);
    ctx.fillStyle = '#38f9d7';
    ctx.beginPath(); ctx.arc(56, 94, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(74, 94, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(65, 62, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(65, 134, 6, 0, Math.PI * 2); ctx.fill();

    // Giant tasty pizza slice on right!
    ctx.fillStyle = '#d97706'; // crust
    ctx.beginPath(); ctx.moveTo(132, 66); ctx.lineTo(222, 84); ctx.lineTo(216, 98); ctx.lineTo(130, 82); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde047'; // cheese
    ctx.beginPath(); ctx.moveTo(132, 80); ctx.lineTo(216, 96); ctx.lineTo(156, 156); ctx.closePath(); ctx.fill();
    // Pepperoni + green peppers
    ctx.fillStyle = '#ef4444';
    [[156, 98], [184, 106], [164, 128]].forEach(([px, py]) => {
      ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#16a34a';
    [[174, 94], [148, 114], [176, 122]].forEach(([px, py]) => {
      ctx.fillRect(px - 5, py - 3, 10, 6);
    });
  }

  function describeColor(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx < 45) return 'مشکیِ شب 🌑';
    if (mn > 215) return 'سفیدِ برفی ❄️';
    if (mx - mn < 26) return 'خاکستریِ مه‌آلود 🌫️';
    if (r > 200 && g > 190 && b < 110) return 'زردِ آفتابی ☀️';
    if (r > 200 && g > 100 && g <= 190 && b < 100) return 'نارنجیِ گربه‌ای 🐱';
    if (r > 180 && g < 120 && b > 110) return 'صورتیِ باحال 🩷';
    if (r > 170 && g < 100 && b < 100) return 'قرمزِ پیتزایی 🍅';
    if (g > 140 && r < 120 && b < 130) return 'سبزِ چمنی 🌿';
    if (b > 150 && g > 150 && r < 110) return 'فیروزه‌ایِ رباتی 🤖';
    if (b > 130 && r < 110) return 'آبیِ آسمونی 💙';
    if (r > 90 && b > 110 && g < 110) return 'بنفشِ فضایی 🌌';
    return 'رنگِ ترکیبی 🎨';
  }

  /* ---------- Preset drawings for Lesson 2 (Filter Lab) ---------- */
  function drawPresetOnCanvas(ctx, w, h, kind) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    if (kind === 'cat') {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.moveTo(56, 86); ctx.lineTo(44, 34); ctx.lineTo(94, 62); ctx.fill();
      ctx.beginPath(); ctx.moveTo(164, 86); ctx.lineTo(176, 34); ctx.lineTo(126, 62); ctx.fill();
      ctx.beginPath(); ctx.arc(110, 118, 62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(88, 108, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(132, 108, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff5d8f';
      ctx.beginPath(); ctx.moveTo(100, 124); ctx.lineTo(120, 124); ctx.lineTo(110, 136); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(30, 120); ctx.lineTo(72, 126); ctx.moveTo(30, 140); ctx.lineTo(72, 136); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(190, 120); ctx.lineTo(148, 126); ctx.moveTo(190, 140); ctx.lineTo(148, 136); ctx.stroke();
    } else if (kind === 'house') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(34, 105); ctx.lineTo(110, 34); ctx.lineTo(186, 105); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.fillRect(52, 105, 116, 86);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(66, 122, 32, 32);
      ctx.fillStyle = '#78350f'; ctx.fillRect(118, 134, 34, 57);
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(178, 44, 18, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'rocket') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(110, 105, 30, 62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(84, 62); ctx.lineTo(110, 22); ctx.lineTo(136, 62); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(82, 132); ctx.lineTo(54, 166); ctx.lineTo(88, 158); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(138, 132); ctx.lineTo(166, 166); ctx.lineTo(132, 158); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(110, 96, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.moveTo(94, 164); ctx.lineTo(110, 204); ctx.lineTo(126, 164); ctx.closePath(); ctx.fill();
    }
  }

  /* ---------- Real 2D 3x3 Convolution on ImageData ---------- */
  const FILTERS = {
    edge: {
      name: 'لبه‌یاب ✨',
      desc: 'هرجا رنگ یهو عوض بشه (لبهٔ شکل‌ها) روشن میشه و جاهای یکنواخت تاریک میشن!',
      kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1],
      div: 1, bias: 0, edgeBoost: true
    },
    blur: {
      name: 'تار کن ☁️',
      desc: 'میانگین ۹ تا پیکسل همسایه رو می‌گیره؛ عکس نرم و تار میشه!',
      kernel: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      div: 9, bias: 0
    },
    sharpen: {
      name: 'تیز کن 🔪',
      desc: 'وسط رو قوی‌تر می‌کنه و همسایه‌ها رو کم می‌کنه تا خط‌ها تیزتر بشن!',
      kernel: [0, -1, 0, -1, 5, -1, 0, -1, 0],
      div: 1, bias: 0
    },
    emboss: {
      name: 'برجسته 🗿',
      desc: 'به عکس سایه و نور میده، انگار روی سنگ کنده‌کاری شده!',
      kernel: [-2, -1, 0, -1, 1, 1, 0, 1, 2],
      div: 1, bias: 128
    }
  };

  function applyConvolution(srcData, dstData, w, h, f, neonEdges) {
    const s = srcData.data, d = dstData.data;
    const k = f.kernel, div = f.div || 1, bias = f.bias || 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
          d[idx] = d[idx + 1] = d[idx + 2] = 0; d[idx + 3] = 255; continue;
        }
        let r = 0, g = 0, b = 0, ki = 0;
        for (let ky = -1; ky <= 1; ky++) {
          const row = (y + ky) * w;
          for (let kx = -1; kx <= 1; kx++) {
            const p = (row + (x + kx)) * 4;
            const wt = k[ki++];
            r += s[p] * wt; g += s[p + 1] * wt; b += s[p + 2] * wt;
          }
        }
        if (f.edgeBoost && neonEdges) {
          const mag = Math.min(255, Math.abs(r * 0.3 + g * 0.59 + b * 0.11));
          d[idx] = Math.min(255, mag * 0.25);
          d[idx + 1] = Math.min(255, mag * 1.15);
          d[idx + 2] = Math.min(255, mag * 0.95);
          d[idx + 3] = 255;
        } else {
          d[idx] = Math.max(0, Math.min(255, (f.edgeBoost ? Math.abs(r) : r / div) + bias));
          d[idx + 1] = Math.max(0, Math.min(255, (f.edgeBoost ? Math.abs(g) : g / div) + bias));
          d[idx + 2] = Math.max(0, Math.min(255, (f.edgeBoost ? Math.abs(b) : b / div) + bias));
          d[idx + 3] = 255;
        }
      }
    }
  }

  /* =========================================================
     REGISTER CHAPTER 5
     ========================================================= */
  App.registerChapter({
    id: 'vision',
    num: 5,
    color: '#ff9f43',
    emoji: '👁️',
    cover: 'ch05.jpg',
    title: 'چجوری می‌بینه؟',
    subtitle: 'از پیکسل‌های رنگی و ذره‌بین جادویی تا شناختن گربه و ماشین!',
    intro: 'داداش ببین قضیه از این قراره: گوشی چجوری توی یه عکس صورت آدم‌ها رو پیدا می‌کنه یا می‌فهمه این یه گربه‌ست نه یه توپ؟ چشم کامپیوتر اصلاً شبیه چشم ما نیست — بیا با هم بریم پشت صحنهٔ بینایی ماشین! 👁️✨',
    lessons: [
      /* -----------------------------------------------------
         LESSON 1: عکس از نزدیک (Pixels & RGB)
         ----------------------------------------------------- */
      {
        id: 'pixels-zoom',
        emoji: '🔍',
        title: 'عکس از نزدیک',
        desc: 'زوم کن توی عکس و ببین کامپیوتر به جای گربه چه عددهایی می‌بینه!',
        render(stage, kit) {
          const { h, fa, clamp } = kit;
          kit.flow(stage, [
            // Section 1: Intro
            (el) => {
              el.append(kit.say('داداش یادته توی مرحلهٔ اول دیدیم کامپیوتر همه‌چیز رو با <b>عدد</b> می‌فهمه؟ عکس هم براش یه جدول دقیق از مربع‌های رنگی به اسم <b>پیکسل</b>ه — همون چیزی که توی مانیتور گیمینگ و دوربین گوشی هم هست!'));
              el.append(kit.say('هر پیکسل مثل یه لامپ سه‌رنگه که ۳ تا کانال نوری توشه: <b>قرمز (R)</b>، <b>سبز (G)</b> و <b>آبی (B)</b>! با ترکیب این سه تا عدد از ۰ تا ۲۵۵، میلیون‌ها رنگ ساخته می‌شه! 🌈', { who: 'bip', mood: 'wow' }));
              kit.teacher(el, 'قبل از کلیک روی «ادامه بده»، از یاسین بپرس: «اگه صورتت رو خیلی خیلی نزدیکِ صفحهٔ تلویزیون ببری، تصویر چه شکلی میشه؟» (جواب: نقطه‌نقطه و مربّعی!)');
            },

            // Section 2: Interactive Zoom + Magnifier + Computer Numbers Grid
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('بیا خودمون با <b>ذره‌بین</b> بریم روی این تصویر! دستت یا موس رو روی عکس حرکت بده، زوم رو زیاد کن و آخرش دکمهٔ <b>«🔢 چشم کامپیوتر»</b> رو بزن تا ببینی دستیار بیپ واقعاً چی می‌بینه!'));

              const W = 240, H = 180;
              const pic = kit.canvas(W, H, { dpr: 1 });
              const mag = kit.canvas(180, 180, { dpr: 1 });
              let sceneName = 'cat';
              let zoom = 10;
              let px = 104, py = 106;
              let compMode = false;
              let numStyle = 'rgb'; // 'rgb' | 'gray'
              let imgData = null;

              const seenColors = new Set();
              let triedComp = false;
              let unlocked = false;

              const missionEl = h('div', { class: 'ch5-mission' });
              const updateMission = () => {
                const cCount = Math.min(3, seenColors.size);
                missionEl.innerHTML = '';
                missionEl.append(
                  h('span', {}, `🎯 ماموریت: ${fa(cCount)} از ${fa(3)} رنگ رو لمس کن ` + (cCount >= 3 ? '✅' : '')),
                  h('span', {}, `🔢 چشم کامپیوتر ` + (triedComp ? '✅' : '⬜'))
                );
                if (!unlocked && cCount >= 3 && triedComp) {
                  unlocked = true;
                  kit.sound('win');
                  kit.xp(10, missionEl);
                  kit.toast('ایول یاسین! راز پیکسل‌ها رو کشف کردی 🔍⭐');
                  ctl.unlock();
                }
              };

              const renderScene = () => {
                if (sceneName === 'cat') drawSceneCat(pic.ctx, W, H);
                else drawScenePizzaBip(pic.ctx, W, H);
                imgData = pic.ctx.getImageData(0, 0, W, H);
                updateInspector();
                if (compMode) renderNumGrid();
              };

              const swatch = h('div', { class: 'ch5-swatch' });
              const colorName = h('b', {}, '—');
              const coordTxt = h('div', { class: 'muted small' }, '');
              const rFill = h('div', { class: 'ch5-bar-fill', style: 'background:#ff4d6d;width:0%' });
              const gFill = h('div', { class: 'ch5-bar-fill', style: 'background:#22d39b;width:0%' });
              const bFill = h('div', { class: 'ch5-bar-fill', style: 'background:#3b82f6;width:0%' });
              const rVal = h('span', { class: 'mono' }, '0');
              const gVal = h('span', { class: 'mono' }, '0');
              const bVal = h('span', { class: 'mono' }, '0');

              const numGridWrap = h('div', { style: 'display:none;width:100%' });
              const numGrid = h('div', { class: 'ch5-numgrid' });

              function getRGB(x, y) {
                const cx = clamp(Math.floor(x), 0, W - 1);
                const cy = clamp(Math.floor(y), 0, H - 1);
                const i = (cy * W + cx) * 4;
                return [imgData.data[i], imgData.data[i + 1], imgData.data[i + 2]];
              }

              function drawMagnifier() {
                const ctx = mag.ctx;
                const mw = mag.w, mh = mag.h;
                ctx.clearRect(0, 0, mw, mh);
                // Number of pixels across depends on zoom (zoom 4..16 -> 19..7 cells odd)
                const cells = Math.max(5, Math.min(19, Math.round(23 - zoom) | 1));
                const half = Math.floor(cells / 2);
                const cellSize = mw / cells;
                for (let dy = -half; dy <= half; dy++) {
                  for (let dx = -half; dx <= half; dx++) {
                    const [r, g, b] = getRGB(px + dx, py + dy);
                    ctx.fillStyle = `rgb(${r},${g},${b})`;
                    ctx.fillRect((dx + half) * cellSize, (dy + half) * cellSize, cellSize + 0.5, cellSize + 0.5);
                  }
                }
                // Grid lines
                ctx.strokeStyle = 'rgba(255,255,255,0.22)';
                ctx.lineWidth = 1;
                for (let i = 0; i <= cells; i++) {
                  ctx.beginPath(); ctx.moveTo(i * cellSize, 0); ctx.lineTo(i * cellSize, mh); ctx.stroke();
                  ctx.beginPath(); ctx.moveTo(0, i * cellSize); ctx.lineTo(mw, i * cellSize); ctx.stroke();
                }
                // Center highlight
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 3;
                ctx.strokeRect(half * cellSize + 1, half * cellSize + 1, cellSize - 2, cellSize - 2);
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 1;
                ctx.strokeRect(half * cellSize - 1, half * cellSize - 1, cellSize + 2, cellSize + 2);
              }

              function drawReticleOnPic() {
                // Redraw clean pixels then tiny crosshair box
                pic.ctx.putImageData(imgData, 0, 0);
                pic.ctx.strokeStyle = '#ffffff';
                pic.ctx.lineWidth = 2;
                pic.ctx.strokeRect(px - 8, py - 8, 16, 16);
                pic.ctx.strokeStyle = '#000000';
                pic.ctx.lineWidth = 1;
                pic.ctx.strokeRect(px - 9, py - 9, 18, 18);
              }

              function updateInspector(fromUser) {
                if (!imgData) return;
                const [r, g, b] = getRGB(px, py);
                swatch.style.background = `rgb(${r},${g},${b})`;
                const cname = describeColor(r, g, b);
                colorName.textContent = cname;
                coordTxt.textContent = `مختصات پیکسل: (${fa(Math.floor(px))} ، ${fa(Math.floor(py))})`;
                rFill.style.width = (r / 255 * 100) + '%';
                gFill.style.width = (g / 255 * 100) + '%';
                bFill.style.width = (b / 255 * 100) + '%';
                rVal.textContent = fa(r);
                gVal.textContent = fa(g);
                bVal.textContent = fa(b);
                drawMagnifier();
                drawReticleOnPic();
                if (fromUser) {
                  seenColors.add(cname);
                  updateMission();
                }
              }

              function renderNumGrid() {
                numGrid.innerHTML = '';
                const cols = 8, rows = 6;
                numGrid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
                for (let gy = 0; gy < rows; gy++) {
                  for (let gx = 0; gx < cols; gx++) {
                    const sx = Math.floor((gx + 0.5) * (W / cols));
                    const sy = Math.floor((gy + 0.5) * (H / rows));
                    const [r, g, b] = getRGB(sx, sy);
                    const lum = Math.round(r * 0.3 + g * 0.59 + b * 0.11);
                    const textColor = lum > 135 ? '#111827' : '#f8fafc';
                    const cell = h('div', {
                      class: 'ch5-numcell',
                      style: `background:rgb(${r},${g},${b});color:${textColor}`,
                      html: numStyle === 'rgb' ? `${r}<br>${g}<br>${b}` : `${lum}`,
                      onclick: () => {
                        px = sx; py = sy;
                        kit.sound('tick');
                        numGrid.querySelectorAll('.ch5-numcell').forEach((c) => c.classList.remove('sel'));
                        cell.classList.add('sel');
                        updateInspector(true);
                      }
                    });
                    numGrid.append(cell);
                  }
                }
              }

              // Pointer events on picture canvas
              let dragging = false;
              const moveTo = (e) => {
                const p = pic.pos(e);
                px = clamp(Math.floor(p.x), 0, W - 1);
                py = clamp(Math.floor(p.y), 0, H - 1);
                updateInspector(true);
              };
              pic.cv.addEventListener('pointerdown', (e) => { dragging = true; pic.cv.setPointerCapture && pic.cv.setPointerCapture(e.pointerId); moveTo(e); kit.sound('tick'); });
              pic.cv.addEventListener('pointermove', (e) => { if (dragging || e.pointerType === 'mouse') moveTo(e); });
              kit.listen(window, 'pointerup', () => { dragging = false; });

              // Controls
              const btnCat = kit.btn('🐱 گربه در غروب', () => { sceneName = 'cat'; btnCat.classList.add('active'); btnPiz.classList.remove('active'); renderScene(); }, 'ghost small active');
              const btnPiz = kit.btn('🍕 بیپ و پیتزا', () => { sceneName = 'pizza'; btnPiz.classList.add('active'); btnCat.classList.remove('active'); renderScene(); }, 'ghost small');

              const btnMode = kit.btn('🔢 چشم کامپیوتر (عددها رو ببین!)', () => {
                compMode = !compMode;
                triedComp = true;
                kit.sound('magic');
                if (compMode) {
                  btnMode.textContent = '👁️ برگشت به چشم آدم';
                  btnMode.className = 'btn good small';
                  pic.cv.style.display = 'none';
                  numGridWrap.style.display = 'block';
                  renderNumGrid();
                } else {
                  btnMode.textContent = '🔢 چشم کامپیوتر (عددها رو ببین!)';
                  btnMode.className = 'btn primary small';
                  pic.cv.style.display = 'block';
                  numGridWrap.style.display = 'none';
                }
                updateMission();
              }, 'primary small');

              const btnNumToggle = kit.btn('تغییر به عدد روشنایی', () => {
                numStyle = numStyle === 'rgb' ? 'gray' : 'rgb';
                btnNumToggle.textContent = numStyle === 'rgb' ? 'تغییر به عدد روشنایی' : 'نمایش هر ۳ عدد R,G,B';
                renderNumGrid();
              }, 'ghost small');

              numGridWrap.append(
                h('div', { class: 'muted small center', style: 'margin-bottom:6px' }, 'کامپیوتر عکس رو این‌طوری می‌بینه — یه جدول از عدد! روی هر خونه بزن:'),
                numGrid,
                h('div', { class: 'row center', style: 'margin-top:8px' }, btnNumToggle)
              );

              const sliderWrap = h('div');
              kit.slider(sliderWrap, {
                label: '🔍 زوم ذره‌بین', min: 4, max: 16, step: 2, value: 10,
                format: (v) => '×' + fa(v),
                onInput: (v) => { zoom = v; drawMagnifier(); }
              });

              const leftCol = h('div', { class: 'ch5-cv-wrap' },
                h('div', { class: 'row center' }, btnCat, btnPiz, btnMode),
                pic.cv,
                numGridWrap,
                h('div', { class: 'muted small' }, '👆 دستت یا موس رو روی عکس بکش تا پیکسل‌هاش رو ببینی!')
              );

              const rightCol = h('div', { class: 'ch5-panel' },
                h('div', { class: 'center' }, h('b', {}, '🔎 نمای خیلی نزدیک (پیکسل‌ها)')),
                mag.cv,
                sliderWrap,
                h('div', { class: 'ch5-swatch-row' },
                  swatch,
                  h('div', {}, colorName, coordTxt)
                ),
                h('div', { class: 'ch5-rgb-bars' },
                  h('div', { class: 'ch5-bar-row' }, h('span', { style: 'color:#ff5d7a' }, 'قرمز R'), h('div', { class: 'ch5-bar-track' }, rFill), rVal),
                  h('div', { class: 'ch5-bar-row' }, h('span', { style: 'color:#22d39b' }, 'سبز G'), h('div', { class: 'ch5-bar-track' }, gFill), gVal),
                  h('div', { class: 'ch5-bar-row' }, h('span', { style: 'color:#5b8cff' }, 'آبی B'), h('div', { class: 'ch5-bar-track' }, bFill), bVal)
                )
              );

              el.append(h('div', { class: 'widget stack' }, missionEl, h('div', { class: 'ch5-split' }, leftCol, rightCol)));
              renderScene();
              updateMission();

              kit.teacher(el, 'بذار یاسین اول روی چشم سبز گربه، خورشید زرد و دماغ صورتی بزنه. بعد دکمهٔ «چشم کامپیوتر» رو بزنید و بگو: «ببین داداش، کامپیوتر اصلاً نمی‌دونه گربه چیه — فقط یه عالمه عدد از ۰ تا ۲۵۵ می‌بینه!»');
            },

            // Section 3: Mini RGB Mixer Challenge
            (el) => {
              el.append(kit.say('حالا یه چالش باحال! ببینیم می‌تونی با فقط ۳ تا چراغ <b>قرمز</b>، <b>سبز</b> و <b>آبی</b>، رنگ <b>زردِ آفتابی ☀️</b> بسازی؟ (یه راهنمایی: زرد توی نورِ کامپیوتر خیلی غافلگیرکننده‌ست!)'));
              let r = 80, g = 40, b = 180, solved = false;
              const lamp = h('div', { class: 'ch5-lamp' });
              const label = h('div', { class: 'center', style: 'font-weight:800' });
              const slBox = h('div', { style: 'max-width:460px;margin:0 auto;width:100%' });
              const upd = () => {
                lamp.style.background = `rgb(${r},${g},${b})`;
                lamp.style.boxShadow = `0 0 36px rgba(${r},${g},${b},0.65)`;
                label.textContent = `R=${fa(r)} • G=${fa(g)} • B=${fa(b)} ← ${describeColor(r, g, b)}`;
                if (!solved && r >= 200 && g >= 190 && b <= 80) {
                  solved = true;
                  kit.sound('win');
                  kit.confetti(70);
                  kit.xp(10, lamp);
                  kit.toast('آفرین یاسین! توی نورِ کامپیوتر قرمز + سبز میشه زرد! ☀️✨');
                }
              };
              kit.slider(slBox, { label: '🔴 قرمز (R)', min: 0, max: 255, value: r, onInput: (v) => { r = v; upd(); } });
              kit.slider(slBox, { label: '🟢 سبز (G)', min: 0, max: 255, value: g, onInput: (v) => { g = v; upd(); } });
              kit.slider(slBox, { label: '🔵 آبی (B)', min: 0, max: 255, value: b, onInput: (v) => { b = v; upd(); } });
              upd();
              el.append(h('div', { class: 'widget stack center' }, lamp, label, slBox));
            },

            // Section 4: Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('ببینیم این بخش رو چقدر خفن یاد گرفتی یاسین! ۲ تا سوال کوتاه:'));
              kit.quizSet(el, [
                {
                  emoji: '🔢',
                  q: 'وقتی یه عکسِ گربه رو می‌دیم به کامپیوتر، کامپیوتر واقعاً چی می‌بینه؟',
                  options: ['یه گربهٔ پشمالو که میو می‌کنه', 'یه جدول بزرگ از عددهای رنگی (پیکسل‌ها)', 'یه کتاب قصهٔ نوشته شده'],
                  answer: 1,
                  explain: 'دقیقاً! کامپیوتر فقط عددهای R و G و B هر پیکسل رو می‌بینه.',
                  hint: 'یادته دکمهٔ «چشم کامپیوتر» رو زدیم چی نشون داد؟'
                },
                {
                  emoji: '🌈',
                  q: 'رنگ هر پیکسل توی کامپیوتر از ترکیب کدوم ۳ تا نور ساخته میشه؟',
                  options: ['قرمز، سبز، آبی (RGB)', 'سفید، سیاه، قهوه‌ای', 'طلایی، نقره‌ای، بنفش'],
                  answer: 0,
                  explain: 'ایول! Red (قرمز)، Green (سبز) و Blue (آبی) — هر کدوم از ۰ تا ۲۵۵!',
                  hint: 'اسم سه تا اسلایدری که باهاش زرد ساختی یادت بیار!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -----------------------------------------------------
         LESSON 2: ذره‌بین جادویی (Convolution Filters + Optional Webcam)
         ----------------------------------------------------- */
      {
        id: 'filters',
        emoji: '🪄',
        title: 'ذره‌بین جادویی',
        desc: 'فیلتر ۳×۳ چجوری روی عکس سُر می‌خوره و لبه‌ها رو پیدا می‌کنه؟ (+ دید رباتی با دوربین!)',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Section 1: Sliding 3x3 Kernel Animation
            (el) => {
              el.append(kit.say('حالا که کامپیوتر عددهای پیکسل‌ها رو داره، چجوری از توی یه عالمه عدد بفهمه <b>لبه‌ها و خط‌های عکس</b> کجاست؟'));
              el.append(kit.say('رازِش یه <b>ذره‌بین جادویی ۳×۳</b>ه! (بهش میگن فیلتر یا کانولوشن). این ذره‌بین دونه به دونه روی کل عکس سُر می‌خوره، هر بار ۹ تا پیکسلِ همسایه رو در عددهای خودش ضرب و جمع می‌کنه و یه پیکسل جدید می‌سازه!', { who: 'bip', mood: 'think' }));

              // 7x7 simple input grid (a bright square shape in the middle)
              const gridIn = [
                [0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0],
                [0, 0, 9, 9, 9, 0, 0],
                [0, 0, 9, 9, 9, 0, 0],
                [0, 0, 9, 9, 9, 0, 0],
                [0, 0, 0, 0, 0, 0, 0],
                [0, 0, 0, 0, 0, 0, 0]
              ];
              const demoKernels = {
                edge: { name: 'لبه‌یاب ✨', k: [-1, -1, -1, -1, 8, -1, -1, -1, -1], div: 1 },
                blur: { name: 'تار کن ☁️', k: [1, 1, 1, 1, 1, 1, 1, 1, 1], div: 9 }
              };
              let mode = 'edge';
              let stepIdx = 0; // 0..24 for inner 5x5 cells (r=1..5, c=1..5)
              let playing = true;
              const outVals = Array.from({ length: 7 }, () => Array(7).fill(null));

              const inEl = h('div', { class: 'ch5-mini-grid' });
              const outEl = h('div', { class: 'ch5-mini-grid' });
              const kEl = h('div', { class: 'ch5-kernel-box' });
              const mathTxt = h('div', { class: 'note center small' });

              function calcAt(r, c) {
                const dk = demoKernels[mode];
                let sum = 0, ki = 0;
                for (let dr = -1; dr <= 1; dr++) {
                  for (let dc = -1; dc <= 1; dc++) {
                    sum += gridIn[r + dr][c + dc] * dk.k[ki++];
                  }
                }
                const v = mode === 'edge' ? Math.min(9, Math.max(0, Math.round(Math.abs(sum) / 5))) : Math.round(sum / dk.div);
                return { sum, v };
              }

              function renderMini() {
                const r = 1 + Math.floor(stepIdx / 5);
                const c = 1 + (stepIdx % 5);
                const { sum, v } = calcAt(r, c);
                outVals[r][c] = v;

                // Input grid
                inEl.innerHTML = '';
                for (let y = 0; y < 7; y++) {
                  for (let x = 0; x < 7; x++) {
                    const val = gridIn[y][x];
                    const inWin = Math.abs(y - r) <= 1 && Math.abs(x - c) <= 1;
                    const isC = y === r && x === c;
                    const bg = val > 0 ? `rgba(255,159,67,${0.25 + val * 0.08})` : 'var(--chip)';
                    inEl.append(h('div', {
                      class: 'ch5-mini-cell' + (inWin ? ' win' : '') + (isC ? ' center' : ''),
                      style: `background:${bg}`
                    }, fa(val)));
                  }
                }
                // Kernel box
                kEl.innerHTML = '';
                demoKernels[mode].k.forEach((wt) => {
                  kEl.append(h('div', { class: 'ch5-kcell ' + (wt > 0 ? 'pos' : wt < 0 ? 'neg' : '') }, wt > 0 ? '+' + fa(wt) : fa(wt)));
                });
                // Output grid
                outEl.innerHTML = '';
                for (let y = 0; y < 7; y++) {
                  for (let x = 0; x < 7; x++) {
                    const ov = outVals[y][x];
                    const isC = y === r && x === c;
                    const bg = ov == null ? 'var(--chip)' : `rgba(47,224,208,${ov / 9 * 0.85})`;
                    outEl.append(h('div', {
                      class: 'ch5-mini-cell' + (isC ? ' center' : ''),
                      style: `background:${bg}`
                    }, ov == null ? '·' : fa(ov)));
                  }
                }
                mathTxt.innerHTML = mode === 'edge'
                  ? `وسط (${fa(r)},${fa(c)}): جمع ضرب‌ها = <b>${fa(sum)}</b> ← خروجی: <b>${fa(v)}</b> ${v >= 5 ? '✨ اینجا لبه‌ست!' : v === 0 ? '🌑 وسطِ شکل یا خالی (لبه نیست)' : ''}`
                  : `وسط (${fa(r)},${fa(c)}): میانگین ۹ پیکسل = <b>${fa(v)}</b> ☁️`;
              }

              const resetMini = () => {
                for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) outVals[y][x] = null;
                stepIdx = 0;
                renderMini();
              };

              kit.interval(() => {
                if (!playing) return;
                stepIdx = (stepIdx + 1) % 25;
                if (stepIdx === 0) for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) outVals[y][x] = null;
                renderMini();
              }, 520);

              const btnPlay = kit.btn('⏸️ مکث', () => { playing = !playing; btnPlay.textContent = playing ? '⏸️ مکث' : '▶️ حرکت کن'; }, 'ghost small');
              const btnStep = kit.btn('👣 یک قدم جلو', () => { playing = false; btnPlay.textContent = '▶️ حرکت کن'; stepIdx = (stepIdx + 1) % 25; renderMini(); }, 'ghost small');
              const btnE = kit.btn('✨ فیلتر لبه‌یاب', () => { mode = 'edge'; btnE.classList.add('active'); btnB.classList.remove('active'); resetMini(); }, 'primary small active');
              const btnB = kit.btn('☁️ فیلتر تار کن', () => { mode = 'blur'; btnB.classList.add('active'); btnE.classList.remove('active'); resetMini(); }, 'ghost small');

              el.append(h('div', { class: 'widget stack' },
                h('div', { class: 'row center' }, btnE, btnB, btnPlay, btnStep),
                h('div', { class: 'ch5-conv-demo' },
                  h('div', { class: 'center' }, h('div', { class: 'small muted', style: 'margin-bottom:4px' }, '۱) عکس ورودی (یه مربّع)'), inEl),
                  h('div', { class: 'center' }, h('div', { class: 'small muted' }, '۲) ذره‌بین ۳×۳'), kEl, h('div', { class: 'muted small' }, '⬅️ خروجی')),
                  h('div', { class: 'center' }, h('div', { class: 'small muted', style: 'margin-bottom:4px' }, '۳) عکس جدید'), outEl)
                ),
                mathTxt
              ));
              renderMini();
              kit.teacher(el, 'بذار یاسین ببینه وقتی ذره‌بین لبه‌یاب میره دقیقاً وسطِ مربّع (جایی که همهٔ همسایه‌ها ۹ هستن)، جواب میشه صفر! فقط دورِ مربّع روشن میشه.');
            },

            // Section 2: Draw Your Own + Real Convolution Filters + Optional Live Webcam
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا نوبت توئه یاسین! 🎨 روی تخته یه نقاشی بکش (یا یکی از شکل‌های آماده رو بیار)، بعد دکمه‌های <b>ذره‌بین جادویی</b> رو بزن ببین چه بلایی سر نقاشیت میاد!'));

              const S = 220;
              const drawCv = kit.canvas(S, S, { dpr: 1 });
              const outCv = kit.canvas(S, S, { dpr: 1 });
              let activeFilter = 'edge';
              let brushColor = '#ffffff';
              let brushSize = 10;
              const triedFilters = new Set();
              let unlocked = false;

              const kPreview = h('div', { class: 'ch5-kernel-box' });
              const filterDesc = h('div', { class: 'muted small center' });
              let stopScan = null;

              function runFilter(slowScan) {
                if (stopScan) { stopScan(); stopScan = null; }
                const f = FILTERS[activeFilter];
                const src = drawCv.ctx.getImageData(0, 0, S, S);
                const dst = outCv.ctx.createImageData(S, S);
                applyConvolution(src, dst, S, S, f, activeFilter === 'edge');
                kPreview.innerHTML = '';
                f.kernel.forEach((wt) => {
                  kPreview.append(h('div', { class: 'ch5-kcell ' + (wt > 0 ? 'pos' : wt < 0 ? 'neg' : '') }, wt > 0 ? '+' + fa(wt) : fa(wt)));
                });
                filterDesc.textContent = f.desc;

                if (!slowScan) {
                  outCv.ctx.putImageData(dst, 0, 0);
                  return;
                }
                // Animated scan reveal!
                outCv.ctx.fillStyle = '#070b24';
                outCv.ctx.fillRect(0, 0, S, S);
                let row = 0;
                stopScan = kit.loop(() => {
                  const chunk = 6;
                  const hSlice = Math.min(chunk, S - row);
                  if (hSlice <= 0) { stopScan = null; return false; }
                  outCv.ctx.putImageData(dst, 0, 0, 0, row, S, hSlice);
                  // Glowing scanner bar
                  outCv.ctx.fillStyle = 'rgba(47,224,208,0.85)';
                  outCv.ctx.fillRect(0, row + hSlice - 2, S, 3);
                  row += chunk;
                  if (row >= S) { outCv.ctx.putImageData(dst, 0, 0); kit.sound('pop'); stopScan = null; return false; }
                });
              }

              // Drawing interaction
              let isDrawing = false, lastP = null;
              const startDraw = (e) => {
                isDrawing = true;
                drawCv.cv.setPointerCapture && drawCv.cv.setPointerCapture(e.pointerId);
                const p = drawCv.pos(e);
                lastP = p;
                drawCv.ctx.fillStyle = brushColor;
                drawCv.ctx.beginPath(); drawCv.ctx.arc(p.x, p.y, brushSize / 2, 0, Math.PI * 2); drawCv.ctx.fill();
                runFilter(false);
              };
              const moveDraw = (e) => {
                if (!isDrawing) return;
                const p = drawCv.pos(e);
                drawCv.ctx.strokeStyle = brushColor;
                drawCv.ctx.lineWidth = brushSize;
                drawCv.ctx.lineCap = 'round';
                drawCv.ctx.lineJoin = 'round';
                drawCv.ctx.beginPath(); drawCv.ctx.moveTo(lastP.x, lastP.y); drawCv.ctx.lineTo(p.x, p.y); drawCv.ctx.stroke();
                lastP = p;
                runFilter(false);
              };
              drawCv.cv.addEventListener('pointerdown', startDraw);
              drawCv.cv.addEventListener('pointermove', moveDraw);
              kit.listen(window, 'pointerup', () => { isDrawing = false; });

              // Color palette
              const colors = ['#ffffff', '#ff9f43', '#ff5d8f', '#38bdf8', '#22d39b', '#facc15', '#0f172a'];
              const pal = h('div', { class: 'ch5-pal' });
              colors.forEach((col, i) => {
                const d = h('button', {
                  class: 'ch5-dot' + (i === 0 ? ' on' : ''),
                  style: `background:${col}`,
                  title: 'رنگ قلم',
                  onclick: () => {
                    brushColor = col;
                    pal.querySelectorAll('.ch5-dot').forEach((x) => x.classList.remove('on'));
                    d.classList.add('on');
                    kit.sound('tick');
                  }
                });
                pal.append(d);
              });

              const fBtns = {};
              const checkUnlock = () => {
                if (!unlocked && triedFilters.size >= 2) {
                  unlocked = true;
                  kit.sound('good');
                  kit.xp(10, outCv.cv);
                  ctl.unlock();
                }
              };
              const filterBar = h('div', { class: 'row center' }, Object.keys(FILTERS).map((key) => {
                const b = kit.btn(FILTERS[key].name, () => {
                  activeFilter = key;
                  triedFilters.add(key);
                  Object.values(fBtns).forEach((x) => x.classList.remove('active'));
                  b.classList.add('active');
                  runFilter(true);
                  checkUnlock();
                }, key === 'edge' ? 'primary small active' : 'ghost small');
                fBtns[key] = b;
                return b;
              }));

              const presetBar = h('div', { class: 'row center' },
                kit.btn('🐱 گربه', () => { drawPresetOnCanvas(drawCv.ctx, S, S, 'cat'); runFilter(false); }, 'ghost small'),
                kit.btn('🏠 خونه', () => { drawPresetOnCanvas(drawCv.ctx, S, S, 'house'); runFilter(false); }, 'ghost small'),
                kit.btn('🚀 موشک', () => { drawPresetOnCanvas(drawCv.ctx, S, S, 'rocket'); runFilter(false); }, 'ghost small'),
                kit.btn('🧹 پاک کن', () => { drawCv.ctx.fillStyle = '#0f172a'; drawCv.ctx.fillRect(0, 0, S, S); runFilter(false); }, 'bad small')
              );

              // Initial preset so canvas is immediately exciting
              drawPresetOnCanvas(drawCv.ctx, S, S, 'cat');
              runFilter(false);

              el.append(h('div', { class: 'widget stack' },
                h('div', { class: 'center small muted' }, '🎯 حداقل ۲ تا فیلتر مختلف رو روی نقاشیت امتحان کن تا مرحلهٔ بعدی باز بشه!'),
                filterBar,
                h('div', { class: 'ch5-draw-grid' },
                  h('div', { class: 'ch5-cv-box' },
                    h('h4', {}, '✏️ نقاشی یاسین'),
                    drawCv.cv,
                    pal,
                    presetBar
                  ),
                  h('div', { class: 'ch5-cv-box' },
                    h('h4', {}, '🤖 دیدِ فیلترشده'),
                    outCv.cv,
                    h('div', { class: 'small muted', style: 'margin-top:6px' }, 'عددهای این ذره‌بین ۳×۳:'),
                    kPreview,
                    filterDesc
                  )
                )
              ));

              // Optional Live Webcam Robot Vision!
              const camBox = h('div', { class: 'widget stack center' });
              const camStatus = h('div', { class: 'muted small' }, 'اختیاری: اگه لپ‌تاپ دوربین داره، می‌تونی خودت رو با «دید رباتی» ببینی! (توی همون مرورگر می‌مونه و هیچ‌جا ذخیره نمیشه)');
              const camCv = kit.canvas(260, 195, { dpr: 1 });
              camCv.cv.style.display = 'none';
              const camOff = document.createElement('canvas');
              camOff.width = 260; camOff.height = 195;
              const camOffCtx = camOff.getContext('2d', { willReadFrequently: true });
              const camControls = h('div', { class: 'row center', style: 'display:none' });

              let camStream = null, camVideo = null, stopCamLoop = null, camMode = 'edge';
              function stopCam() {
                if (stopCamLoop) { stopCamLoop(); stopCamLoop = null; }
                if (camStream) { camStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} }); camStream = null; }
                if (camVideo) { camVideo.srcObject = null; camVideo = null; }
                camCv.cv.style.display = 'none';
                camControls.style.display = 'none';
                btnCam.textContent = '📹 روشن کردن دید رباتی (دوربین زنده)';
                btnCam.className = 'btn ghost';
              }
              kit.onCleanup(stopCam);

              const btnCam = kit.btn('📹 روشن کردن دید رباتی (دوربین زنده)', async () => {
                if (camStream) { stopCam(); camStatus.textContent = 'دوربین خاموش شد.'; return; }
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                  camStatus.textContent = 'این مرورگر دسترسی دوربین نداره — هیچ اشکالی نداره، با نقاشی بالا همین کار رو انجام دادیم! 🎨';
                  return;
                }
                camStatus.textContent = 'در حال وصل شدن به دوربین...';
                try {
                  camStream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 320 }, height: { ideal: 240 } }, audio: false });
                  camVideo = document.createElement('video');
                  camVideo.srcObject = camStream;
                  camVideo.muted = true;
                  camVideo.playsInline = true;
                  await camVideo.play();
                  camCv.cv.style.display = 'block';
                  camControls.style.display = 'flex';
                  btnCam.textContent = '⏹️ خاموش کردن دوربین';
                  btnCam.className = 'btn bad';
                  camStatus.textContent = '🤖 وای! دستت رو تکون بده ببین ربات چجوری لبه‌هات رو می‌بینه!';
                  kit.sound('magic');
                  stopCamLoop = kit.loop(() => {
                    if (!camVideo || camVideo.readyState < 2) return;
                    // Mirror horizontally for natural selfie feel
                    camOffCtx.save();
                    camOffCtx.scale(-1, 1);
                    camOffCtx.drawImage(camVideo, -260, 0, 260, 195);
                    camOffCtx.restore();
                    if (camMode === 'raw') {
                      camCv.ctx.drawImage(camOff, 0, 0);
                    } else {
                      const src = camOffCtx.getImageData(0, 0, 260, 195);
                      const dst = camCv.ctx.createImageData(260, 195);
                      applyConvolution(src, dst, 260, 195, FILTERS[camMode], camMode === 'edge');
                      camCv.ctx.putImageData(dst, 0, 0);
                    }
                  });
                } catch (err) {
                  stopCam();
                  camStatus.textContent = 'دوربین اجازه نگرفت یا الان توی تماس تصویری مشغوله — اصلاً اشکالی نداره! روی بوم نقاشی بالا کامل دیدیمش 😊';
                }
              }, 'ghost');

              [['edge', '🤖 لبه‌یاب نئونی'], ['emboss', '🗿 برجسته'], ['blur', '☁️ تار'], ['raw', '📷 عادی']].forEach(([m, lbl]) => {
                camControls.append(kit.btn(lbl, () => { camMode = m; }, 'ghost small'));
              });

              camBox.append(h('h3', {}, '📹 آزمایش اضافه: دیدِ رباتی زنده!'), camStatus, h('div', { class: 'row center' }, btnCam), camCv.cv, camControls);
              el.append(camBox);
              kit.teacher(el, 'نکته مهم برای تماس تصویری: چون دوربین لپ‌تاپ ممکنه توی تماس تصویری مشغول باشه، اگه باز نشد نگران نباش؛ پیام دوستانه نشون میده و نقاشی بالا دقیقاً همون الگوریتم رو زنده اجرا می‌کنه.');
            },

            // Section 3: AI Learns Its Own Magnifiers!
            (el) => {
              el.append(kit.say('حالا رازِ اصلی رو بشنو یاسین! 🤯 توی برنامه‌های قدیمی، آدم‌ها خودشون اون ۹ تا عددِ ذره‌بین رو می‌نوشتن.'));
              el.append(kit.say('ولی توی <b>هوش مصنوعی</b>، یادته مرحلهٔ ۴ پیچ‌های شبکهٔ عصبی رو می‌چرخوندیم؟ اینجا هوش مصنوعی <b>خودش صدها ذره‌بین جادویی اختراع می‌کنه</b>! یکی برای خط صاف، یکی برای گوشه، یکی برای چشم گربه، یکی برای چرخ ماشین! 🚀', { who: 'bip', mood: 'love' }));
            },

            // Section 4: Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🪄',
                  q: 'فیلتر «لبه‌یاب» توی عکس دنبال چی می‌گرده؟',
                  options: ['جاهایی که رنگ یهو عوض میشه (مرزِ شکل‌ها)', 'فقط رنگ قرمز رو پیدا می‌کنه', 'عکس رو پاک می‌کنه'],
                  answer: 0,
                  explain: 'آفرین! هرجا دو تا پیکسل کنار هم خیلی فرق داشته باشن، یعنی اونجا لبهٔ یه شکله.',
                  hint: 'وقتی فیلتر لبه‌یاب رو روی گربه یا موشک زدی، کدوم قسمت‌ها روشن موندن؟'
                },
                {
                  emoji: '🧠',
                  q: 'توی هوش مصنوعی بینایی، عددهای اون ذره‌بین‌های جادویی رو کی انتخاب می‌کنه؟',
                  options: ['یه نفر باید میلیون‌ها عدد رو با دست بنویسه', 'خود هوش مصنوعی با دیدن هزاران عکس، عددها رو یاد می‌گیره', 'شانسی و برای همیشه ثابت می‌مونن'],
                  answer: 1,
                  explain: 'دمت گرم! مثل پیچ‌های شبکهٔ عصبی توی مرحلهٔ ۴، هوش مصنوعی خودش بهترین ذره‌بین‌ها رو کشف می‌کنه!',
                  hint: 'یادته توی مرحلهٔ ۴ یادگیری یعنی چرخوندن پیچ‌ها؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -----------------------------------------------------
         LESSON 3: از خط تا صورت (Feature Hierarchy + Object Detection + Trick the AI)
         ----------------------------------------------------- */
      {
        id: 'see-objects',
        emoji: '🐱',
        title: 'از خط تا صورت',
        desc: 'چجوری چند تا خط ساده تبدیل میشن به چشم، چرخ، صورت و ماشین؟',
        render(stage, kit) {
          const { h, svg, fa } = kit;
          kit.flow(stage, [
            // Section 1: Interactive 4-layer Feature Hierarchy SVG Stepper
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('خب یاسین! هوش مصنوعی اول فقط خط و لبه می‌بینه. پس چجوری می‌فهمه کل عکس یه <b>گربه</b> یا یه <b>ماشینه</b>؟ پله‌پله، مثل ساختن لگو! 🧱'));

              let target = 'cat'; // 'cat' | 'car'
              let layer = 0;
              const visitedLayers = new Set([0]);
              let unlocked = false;

              const layersMeta = [
                { title: 'لایه ۱: لبه‌ها و خط‌ها', emoji: '📏', desc: 'اولین لایه فقط خط‌های کج، صاف و لبه‌های روشن و تاریک رو می‌بینه.' },
                { title: 'لایه ۲: شکل‌های ساده', emoji: '🔺', desc: 'لایهٔ دوم خط‌ها رو به هم وصل می‌کنه: مثلث، دایره، گوشه و منحنی!' },
                { title: 'لایه ۳: تیکه‌های مهم', emoji: '👀', desc: 'حالا از شکل‌ها، تیکه‌های آشنا می‌سازه: چشم، گوش، دماغ (یا چرخ و پنجره)!' },
                { title: 'لایه ۴: کلِ چیز!', emoji: '🎉', desc: 'آخرش همهٔ تیکه‌ها رو کنار هم می‌ذاره و با اطمینان میگه: «این یه گربه‌ست!»' }
              ];

              const stageBox = h('div');
              const caption = h('div', { class: 'note center' });

              function renderHierarchySVG() {
                const accent = cssVar('--accent', '#5b8cff');
                const accent2 = cssVar('--accent2', '#b06bff');
                const accent3 = cssVar('--accent3', '#2fe0d0');
                const warn = cssVar('--warn', '#ffc94d');
                const good = cssVar('--good', '#22d39b');
                const text = cssVar('--text', '#eef2ff');

                const s = svg('svg', { viewBox: '0 0 640 250', class: 'ch5-svg-stage' });

                // Progress pipeline arrows at top
                const cols = [85, 240, 395, 550];
                cols.forEach((cx, i) => {
                  const active = i <= layer;
                  const cur = i === layer;
                  s.append(svg('rect', {
                    x: cx - 64, y: 18, width: 128, height: 214, rx: 18,
                    fill: cur ? accent : 'none', 'fill-opacity': cur ? '0.16' : '0',
                    stroke: cur ? accent3 : active ? accent : 'rgba(150,160,200,0.25)',
                    'stroke-width': cur ? '3' : '1.5',
                    'stroke-dasharray': active ? 'none' : '5 5'
                  }));
                  s.append(svg('text', {
                    x: cx, y: 42, 'text-anchor': 'middle', fill: text,
                    'font-size': '13', 'font-weight': '800', text: `لایهٔ ${fa(i + 1)}`
                  }));
                  if (i < 3) {
                    s.append(svg('path', {
                      d: `M${cx + 68} 125 L${cx + 86} 125 M${cx + 80} 118 L${cx + 87} 125 L${cx + 80} 132`,
                      stroke: i < layer ? accent3 : 'rgba(150,160,200,0.35)', 'stroke-width': '3', fill: 'none', 'stroke-linecap': 'round'
                    }));
                  }
                });

                // Layer 1: Edges
                const g1 = svg('g', { opacity: layer >= 0 ? '1' : '0.25' });
                const edgeLines = target === 'cat'
                  ? [[55, 95, 72, 65], [72, 65, 90, 95], [100, 95, 118, 65], [48, 138, 120, 138], [58, 165, 110, 185]]
                  : [[42, 110, 126, 110], [45, 155, 125, 155], [60, 80, 110, 80], [50, 182, 78, 182], [95, 182, 123, 182]];
                edgeLines.forEach(([x1, y1, x2, y2]) => {
                  g1.append(svg('line', { x1, y1, x2, y2, stroke: accent3, 'stroke-width': '4', 'stroke-linecap': 'round' }));
                });
                g1.append(svg('text', { x: 85, y: 215, 'text-anchor': 'middle', fill: text, 'font-size': '12', text: 'خط‌ها و لبه‌ها' }));
                s.append(g1);

                // Layer 2: Simple shapes
                const g2 = svg('g', { opacity: layer >= 1 ? '1' : '0.2' });
                if (target === 'cat') {
                  g2.append(svg('polygon', { points: '198,108 212,72 228,108', fill: 'none', stroke: warn, 'stroke-width': '3.5' }));
                  g2.append(svg('polygon', { points: '252,108 268,72 282,108', fill: 'none', stroke: warn, 'stroke-width': '3.5' }));
                  g2.append(svg('circle', { cx: 240, cy: 150, r: 34, fill: 'none', stroke: accent2, 'stroke-width': '3.5' }));
                  g2.append(svg('circle', { cx: 226, cy: 145, r: 8, fill: 'none', stroke: accent3, 'stroke-width': '3' }));
                  g2.append(svg('circle', { cx: 254, cy: 145, r: 8, fill: 'none', stroke: accent3, 'stroke-width': '3' }));
                } else {
                  g2.append(svg('rect', { x: 194, y: 112, width: 92, height: 42, rx: 10, fill: 'none', stroke: warn, 'stroke-width': '3.5' }));
                  g2.append(svg('polygon', { points: '208,112 222,82 260,82 274,112', fill: 'none', stroke: accent2, 'stroke-width': '3.5' }));
                  g2.append(svg('circle', { cx: 216, cy: 162, r: 15, fill: 'none', stroke: accent3, 'stroke-width': '3.5' }));
                  g2.append(svg('circle', { cx: 266, cy: 162, r: 15, fill: 'none', stroke: accent3, 'stroke-width': '3.5' }));
                }
                g2.append(svg('text', { x: 240, y: 215, 'text-anchor': 'middle', fill: text, 'font-size': '12', text: 'مثلث و دایره' }));
                s.append(g2);

                // Layer 3: Recognizable parts
                const g3 = svg('g', { opacity: layer >= 2 ? '1' : '0.2' });
                if (target === 'cat') {
                  // Cat ears + eyes + nose
                  g3.append(svg('polygon', { points: '355,95 365,64 384,88', fill: '#ff9f43' }));
                  g3.append(svg('polygon', { points: '435,95 425,64 406,88', fill: '#ff9f43' }));
                  g3.append(svg('circle', { cx: 376, cy: 130, r: 11, fill: '#22c55e' }));
                  g3.append(svg('ellipse', { cx: 376, cy: 130, rx: 3.5, ry: 7, fill: '#111' }));
                  g3.append(svg('circle', { cx: 414, cy: 130, r: 11, fill: '#22c55e' }));
                  g3.append(svg('ellipse', { cx: 414, cy: 130, rx: 3.5, ry: 7, fill: '#111' }));
                  g3.append(svg('polygon', { points: '387,156 403,156 395,166', fill: '#ff5d8f' }));
                } else {
                  // Wheels + window + headlight
                  g3.append(svg('circle', { cx: 368, cy: 155, r: 18, fill: '#334155', stroke: '#cbd5e1', 'stroke-width': '4' }));
                  g3.append(svg('circle', { cx: 368, cy: 155, r: 6, fill: '#94a3b8' }));
                  g3.append(svg('circle', { cx: 422, cy: 155, r: 18, fill: '#334155', stroke: '#cbd5e1', 'stroke-width': '4' }));
                  g3.append(svg('circle', { cx: 422, cy: 155, r: 6, fill: '#94a3b8' }));
                  g3.append(svg('rect', { x: 364, y: 84, width: 62, height: 32, rx: 8, fill: '#38bdf8' }));
                  g3.append(svg('circle', { cx: 425, cy: 126, r: 7, fill: '#fde047' }));
                }
                g3.append(svg('text', { x: 395, y: 215, 'text-anchor': 'middle', fill: text, 'font-size': '12', text: target === 'cat' ? 'گوش و چشم و دماغ' : 'چرخ و پنجره و چراغ' }));
                s.append(g3);

                // Layer 4: Final Object!
                const g4 = svg('g', { opacity: layer >= 3 ? '1' : '0.2' });
                if (target === 'cat') {
                  g4.append(svg('polygon', { points: '512,112 510,70 538,94', fill: '#ff9f43' }));
                  g4.append(svg('polygon', { points: '588,112 590,70 562,94', fill: '#ff9f43' }));
                  g4.append(svg('circle', { cx: 550, cy: 132, r: 40, fill: '#ff9f43' }));
                  g4.append(svg('circle', { cx: 536, cy: 124, r: 7, fill: '#22c55e' }));
                  g4.append(svg('circle', { cx: 564, cy: 124, r: 7, fill: '#22c55e' }));
                  g4.append(svg('polygon', { points: '544,136 556,136 550,143', fill: '#ff5d8f' }));
                } else {
                  g4.append(svg('rect', { x: 500, y: 122, width: 100, height: 34, rx: 10, fill: '#ef4444' }));
                  g4.append(svg('polygon', { points: '514,122 528,94 574,94 586,122', fill: '#ef4444' }));
                  g4.append(svg('polygon', { points: '522,120 532,100 568,100 578,120', fill: '#38bdf8' }));
                  g4.append(svg('circle', { cx: 522, cy: 158, r: 14, fill: '#1e293b', stroke: '#cbd5e1', 'stroke-width': '3' }));
                  g4.append(svg('circle', { cx: 578, cy: 158, r: 14, fill: '#1e293b', stroke: '#cbd5e1', 'stroke-width': '3' }));
                }
                g4.append(svg('rect', { x: 500, y: 194, width: 100, height: 26, rx: 13, fill: good }));
                g4.append(svg('text', { x: 550, y: 211, 'text-anchor': 'middle', fill: '#052e16', 'font-size': '12', 'font-weight': '900', text: target === 'cat' ? 'گربه ۹۸٪! 🐱' : 'ماشین ۹۷٪! 🚗' }));
                s.append(g4);

                stageBox.innerHTML = '';
                stageBox.append(s);
                caption.innerHTML = `<b>${layersMeta[layer].emoji} ${layersMeta[layer].title}:</b> ${layersMeta[layer].desc}`;
              }

              const stepBtns = layersMeta.map((m, idx) => {
                const b = h('button', {
                  class: 'ch5-step-btn' + (idx === 0 ? ' on' : ''),
                  onclick: () => {
                    layer = idx;
                    visitedLayers.add(idx);
                    kit.sound('pop');
                    stepBtns.forEach((x, i) => x.classList.toggle('on', i === idx));
                    renderHierarchySVG();
                    if (!unlocked && visitedLayers.size === 4) {
                      unlocked = true;
                      kit.sound('good');
                      kit.xp(10, caption);
                      ctl.unlock();
                    }
                  }
                }, h('div', { style: 'font-size:1.3rem' }, m.emoji), h('div', {}, m.title));
                return b;
              });

              const btnCat = kit.btn('🐱 مسیر دیدنِ گربه', () => { target = 'cat'; btnCat.classList.add('active'); btnCar.classList.remove('active'); renderHierarchySVG(); }, 'primary small active');
              const btnCar = kit.btn('🚗 مسیر دیدنِ ماشین', () => { target = 'car'; btnCar.classList.add('active'); btnCat.classList.remove('active'); renderHierarchySVG(); }, 'ghost small');

              el.append(h('div', { class: 'widget stack' },
                h('div', { class: 'row center' }, btnCat, btnCar),
                h('div', { class: 'ch5-steps' }, stepBtns),
                stageBox,
                caption,
                h('div', { class: 'center muted small' }, '👆 روی هر ۴ تا لایه به ترتیب کلیک کن تا ببینی چجوری از خط به شکل کامل می‌رسه!')
              ));
              renderHierarchySVG();
              onThemeChange(kit, renderHierarchySVG);
            },

            // Section 2: Object Detection Bounding Boxes Demo
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا ببین ماشین‌های خودران و گوشی‌ها چجوری توی یه خیابون شلوغ، <b>همه چیز رو هم‌زمان</b> پیدا می‌کنن! دکمهٔ <b>«🔍 تشخیص بده!»</b> رو بزن!'));

              const items = [
                { id: 'car', label: 'ماشین', conf: 96, color: '#ff5d7a', x: 54, y: 184, w: 170, h: 92, note: 'چرخ‌های گرد + بدنهٔ مستطیلی + پنجره و چراغ!' },
                { id: 'cat', label: 'گربه', conf: 94, color: '#ff9f43', x: 266, y: 215, w: 72, h: 66, note: 'گوش‌های مثلثی + دمِ خمیده + سیبیل‌ها!' },
                { id: 'bike', label: 'دوچرخه', conf: 91, color: '#4cc9f0', x: 465, y: 176, w: 122, h: 96, note: 'دو تا چرخ بزرگ + فرمون + بدنهٔ مثلثی!' },
                { id: 'ball', label: 'توپ فوتبال', conf: 95, color: '#22d39b', x: 368, y: 232, w: 56, h: 52, note: 'دایرهٔ کامل + تیکه‌های سیاه و سفید!' },
                { id: 'tree', label: 'درخت', conf: 92, color: '#a78bfa', x: 586, y: 66, w: 102, h: 175, note: 'تنهٔ قهوه‌ایِ صاف + تاج سبزِ پُفکی!' }
              ];

              const scanLine = h('div', { class: 'ch5-scanline' });
              const infoBox = h('div', { class: 'note center' }, 'دکمهٔ «🔍 تشخیص بده!» رو بزن تا کادرهای هوش مصنوعی دور هر چیز کشیده بشه!');
              let detected = false;

              const sceneSvg = svg('svg', { viewBox: '0 0 700 300', style: 'width:100%;display:block' });
              // Sky & road
              sceneSvg.append(
                svg('rect', { x: 0, y: 0, width: 700, height: 178, fill: '#1e3a8a' }),
                svg('circle', { cx: 88, cy: 56, r: 28, fill: '#fde047' }),
                svg('ellipse', { cx: 240, cy: 58, rx: 40, ry: 18, fill: '#e0f2fe', opacity: '0.85' }),
                svg('ellipse', { cx: 430, cy: 48, rx: 46, ry: 20, fill: '#e0f2fe', opacity: '0.85' }),
                // Buildings
                svg('rect', { x: 160, y: 88, width: 85, height: 90, fill: '#334155' }),
                svg('rect', { x: 176, y: 104, width: 18, height: 20, fill: '#fef08a' }),
                svg('rect', { x: 210, y: 104, width: 18, height: 20, fill: '#fef08a' }),
                svg('rect', { x: 280, y: 74, width: 96, height: 104, fill: '#475569' }),
                svg('rect', { x: 298, y: 94, width: 20, height: 22, fill: '#bae6fd' }),
                svg('rect', { x: 336, y: 94, width: 20, height: 22, fill: '#bae6fd' }),
                // Grass & sidewalk & road
                svg('rect', { x: 0, y: 178, width: 700, height: 34, fill: '#22c55e' }),
                svg('rect', { x: 0, y: 212, width: 700, height: 88, fill: '#334155' }),
                svg('line', { x1: 0, y1: 256, x2: 700, y2: 256, stroke: '#facc15', 'stroke-width': '4', 'stroke-dasharray': '22 18' })
              );
              // Tree
              sceneSvg.append(
                svg('rect', { x: 626, y: 152, width: 22, height: 78, rx: 4, fill: '#78350f' }),
                svg('circle', { cx: 637, cy: 122, r: 42, fill: '#16a34a' }),
                svg('circle', { cx: 616, cy: 136, r: 26, fill: '#22c55e' }),
                svg('circle', { cx: 658, cy: 134, r: 26, fill: '#22c55e' })
              );
              // Car
              sceneSvg.append(
                svg('rect', { x: 68, y: 216, width: 142, height: 38, rx: 12, fill: '#ef4444' }),
                svg('polygon', { points: '88,216 106,190 174,190 192,216', fill: '#ef4444' }),
                svg('polygon', { points: '98,214 112,196 168,196 180,214', fill: '#7dd3fc' }),
                svg('circle', { cx: 102, cy: 256, r: 16, fill: '#0f172a', stroke: '#cbd5e1', 'stroke-width': '4' }),
                svg('circle', { cx: 178, cy: 256, r: 16, fill: '#0f172a', stroke: '#cbd5e1', 'stroke-width': '4' }),
                svg('circle', { cx: 204, cy: 228, r: 5, fill: '#fde047' })
              );
              // Cat
              sceneSvg.append(
                svg('ellipse', { cx: 302, cy: 254, rx: 18, ry: 14, fill: '#ff9f43' }),
                svg('circle', { cx: 294, cy: 236, r: 14, fill: '#ff9f43' }),
                svg('polygon', { points: '282,230 284,218 292,226', fill: '#ff9f43' }),
                svg('polygon', { points: '306,230 304,218 296,226', fill: '#ff9f43' }),
                svg('path', { d: 'M318 254 Q334 242 328 228', stroke: '#ff9f43', 'stroke-width': '5', fill: 'none', 'stroke-linecap': 'round' }),
                svg('circle', { cx: 290, cy: 235, r: 2.3, fill: '#111' }),
                svg('circle', { cx: 298, cy: 235, r: 2.3, fill: '#111' })
              );
              // Football
              sceneSvg.append(
                svg('circle', { cx: 396, cy: 258, r: 18, fill: '#ffffff', stroke: '#1e293b', 'stroke-width': '2' }),
                svg('polygon', { points: '396,249 404,255 401,264 391,264 388,255', fill: '#1e293b' })
              );
              // Bicycle
              sceneSvg.append(
                svg('circle', { cx: 492, cy: 244, r: 22, fill: 'none', stroke: '#e2e8f0', 'stroke-width': '4' }),
                svg('circle', { cx: 560, cy: 244, r: 22, fill: 'none', stroke: '#e2e8f0', 'stroke-width': '4' }),
                svg('path', { d: 'M492 244 L522 210 L554 212 L560 244 M522 210 L526 244 L492 244 M516 202 L530 202 M548 192 L562 192 L554 212', stroke: '#38bdf8', 'stroke-width': '4', fill: 'none', 'stroke-linecap': 'round' })
              );

              // Overlay group for bounding boxes
              const boxLayer = svg('g', {});
              sceneSvg.append(boxLayer);

              const btnDetect = kit.btn('🔍 تشخیص بده!', () => {
                if (detected) {
                  boxLayer.innerHTML = '';
                  detected = false;
                }
                detected = true;
                btnDetect.textContent = '🔄 اسکن دوباره';
                kit.sound('whoosh');
                scanLine.classList.remove('run');
                void scanLine.offsetWidth;
                scanLine.classList.add('run');
                infoBox.textContent = 'در حال اسکنِ کل تصویر... 📡';

                items.forEach((it, idx) => {
                  kit.timeout(() => {
                    kit.sound('pop');
                    const g = svg('g', {
                      class: 'ch5-det-box',
                      onclick: () => {
                        kit.sound('click');
                        infoBox.innerHTML = `🎯 <b>${it.label}</b> (اطمینان: <b>${fa(it.conf)}٪</b>) — هوش مصنوعی چی دید؟ ${it.note}`;
                      }
                    });
                    g.append(
                      svg('rect', { x: it.x, y: it.y, width: it.w, height: it.h, rx: 10, fill: it.color, 'fill-opacity': '0.13', stroke: it.color, 'stroke-width': '3' }),
                      svg('rect', { x: it.x, y: Math.max(4, it.y - 24), width: 106, height: 22, rx: 8, fill: it.color }),
                      svg('text', { x: it.x + 53, y: Math.max(19, it.y - 9), 'text-anchor': 'middle', fill: '#0b1024', 'font-size': '12', 'font-weight': '900', text: `${it.label} ${fa(it.conf)}٪` })
                    );
                    boxLayer.append(g);
                    if (idx === items.length - 1) {
                      kit.sound('good');
                      kit.xp(10, sceneSvg);
                      infoBox.innerHTML = '✅ همهٔ ۵ چیز پیدا شدن! روی هر کادر رنگی کلیک کن تا ببینی هوش مصنوعی از کجا فهمید!';
                      ctl.unlock();
                    }
                  }, 320 + idx * 240);
                });
              }, 'primary big');

              el.append(h('div', { class: 'widget stack' },
                h('div', { class: 'ch5-scene-wrap' }, sceneSvg, scanLine),
                h('div', { class: 'row center' }, btnDetect),
                infoBox
              ));
            },

            // Section 3: Trick the AI!
            (el) => {
              el.append(kit.say('ولی یاسین! هوش مصنوعی هیچ‌وقت اشتباه نمی‌کنه؟ نه بابا! 😜 بعضی وقتا خیلی بامزه گول می‌خوره! روی این ۳ تا عکس عجیب بزن ببین بیپ چی حدس می‌زنه:'));

              const tricks = [
                {
                  title: 'ابرِ گربه‌شکل ☁️',
                  draw: () => `<svg viewBox="0 0 180 110" width="100%" style="border-radius:12px;background:#38bdf8">
                    <circle cx="66" cy="64" r="24" fill="#fff"/><circle cx="102" cy="62" r="28" fill="#fff"/><circle cx="128" cy="70" r="18" fill="#fff"/>
                    <polygon points="82,42 88,20 100,40" fill="#fff"/><polygon points="106,40 118,20 122,44" fill="#fff"/>
                    <path d="M52 76 Q32 62 40 46" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>
                  </svg>`,
                  guess: '🐱 گربهٔ سفید (۷۹٪ مطمئنم!)',
                  why: 'هوش مصنوعی فقط دو تا گوش مثلثی و یه دم دید، فکر کرد ابرِ توی آسمون یه گربه‌ست! 😂'
                },
                {
                  title: 'گربهٔ قایم‌شده پشت مبل 🛋️',
                  draw: () => `<svg viewBox="0 0 180 110" width="100%" style="border-radius:12px;background:#334155">
                    <polygon points="122,46 130,26 140,46" fill="#ff9f43"/>
                    <path d="M40 52 Q26 30 46 24" stroke="#ff9f43" stroke-width="7" fill="none" stroke-linecap="round"/>
                    <rect x="26" y="44" width="128" height="52" rx="14" fill="#6366f1"/>
                    <rect x="18" y="60" width="22" height="36" rx="8" fill="#4f46e5"/>
                    <rect x="140" y="60" width="22" height="36" rx="8" fill="#4f46e5"/>
                  </svg>`,
                  guess: '🛋️ فقط مبل و بالش (۸۲٪)',
                  why: 'چون صورت گربه پشت مبل قایم شده بود، هوش مصنوعی اصلاً گربه رو ندید — ولی یه آدم از گوش و دمش می‌فهمه!'
                },
                {
                  title: 'کفشِ برعکس از زاویهٔ عجیب 👟',
                  draw: () => `<svg viewBox="0 0 180 110" width="100%" style="border-radius:12px;background:#1e293b">
                    <g transform="translate(90,56) rotate(165) translate(-90,-56)">
                      <rect x="44" y="42" width="92" height="28" rx="12" fill="#22c55e"/>
                      <rect x="42" y="64" width="96" height="10" rx="5" fill="#fff"/>
                      <rect x="96" y="30" width="38" height="22" rx="8" fill="#16a34a"/>
                    </g>
                  </svg>`,
                  guess: '🐢 لاک‌پشت سبز (۶۸٪)',
                  why: 'توی تمرین بیشتر عکس‌های کفش صاف بودن! وقتی یه چیز از زاویهٔ عجیب یا برعکس باشه، هوش مصنوعی قاطی می‌کنه!'
                }
              ];

              const grid = h('div', { class: 'ch5-trick-grid' });
              tricks.forEach((tr) => {
                const res = h('div', { class: 'small muted' }, 'حدس هوش مصنوعی رو ببین...');
                const card = h('div', { class: 'ch5-trick-card' },
                  h('b', {}, tr.title),
                  h('div', { html: tr.draw() }),
                  res,
                  kit.btn('🤖 هوش مصنوعی چی میگه؟', (e) => {
                    card.classList.add('revealed', 'pop-in');
                    kit.sound('bad');
                    res.innerHTML = `<div class="pill bad" style="margin:4px auto">${tr.guess}</div><p class="small" style="margin:6px 0 0">${tr.why}</p>`;
                    e.currentTarget.remove();
                  }, 'warn small')
                );
                grid.append(card);
              });

              el.append(h('div', { class: 'widget' }, grid));
              el.append(kit.say('برای همینه که همیشه میگیم هوش مصنوعی ابزار خیلی باحالیه ولی نباید چشم‌بسته بهش اعتماد کرد!', { who: 'bip', mood: 'happy' }));
            },

            // Section 4: Quiz + Try Real Tools
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🧱',
                  q: 'هوش مصنوعی چجوری می‌فهمه توی یه عکس «ماشین» هست؟',
                  options: ['اول لبه‌ها ← بعد شکل‌ها ← بعد چرخ و پنجره ← آخرش ماشین!', 'مستقیم اسم ماشین رو از روی هوا می‌خونه', 'از رنگ پس‌زمینه می‌فهمه'],
                  answer: 0,
                  explain: 'دقیقاً! لایه به لایه از چیزهای ساده به چیزهای بزرگ‌تر می‌رسه.',
                  hint: 'اون ۴ تا لایه‌ای که اول درس روشون کلیک کردی رو یادت بیار!'
                },
                {
                  emoji: '☁️',
                  q: 'چرا هوش مصنوعی بعضی وقتا ابرِ گربه‌شکل رو با گربه اشتباه می‌گیره؟',
                  options: ['چون چشمش ضعیفه و عینک می‌خواد', 'چون الگوهایی مثل گوش مثلثی رو می‌بینه ولی مثل آدم‌ها درک واقعی از «ابر» نداره', 'چون دوست داره با ما شوخی کنه'],
                  answer: 1,
                  explain: 'عالیه یاسین! هوش مصنوعی الگوها رو پیدا می‌کنه ولی مثل انسان دنیا رو واقعاً درک نمی‌کنه.',
                  hint: 'هوش مصنوعی دنبال الگوی خط و شکل می‌گرده.'
                }
              ], () => ctl.unlock());

              kit.tryReal(el, {
                name: 'Google Lens (لنز گوگل روی گوشی)',
                emoji: '📱',
                url: 'https://lens.google/',
                what: 'با گوشی خودت می‌تونی همین الان هوش مصنوعیِ بینایی واقعی رو روی وسایل خونه امتحان کنی!',
                steps: [
                  'اپلیکیشن <b>Google</b> رو روی گوشی باز کن و روی آیکون دوربین (<b>Lens</b>) بزن.',
                  'دوربین رو بگیر سمت یه <b>گلدون، اسباب‌بازی، کفش یا کتاب</b> و عکس بگیر.',
                  'ببین چجوری کادر می‌کشه و اسم دقیقش رو پیدا می‌کنه! حالا امتحان کن ببین می‌تونی با یه زاویهٔ عجیب گولش بزنی؟ 😜'
                ],
                tip: 'احمدرضا هم می‌تونه روی لپ‌تاپ سایت <a href="https://teachablemachine.withgoogle.com" target="_blank" rel="noopener">Teachable Machine</a> رو باز کنه و یه پیش‌نمایش از پروژهٔ تصویری نشون بده (توی مرحلهٔ ۱۳ با هم کامل می‌سازیمش!).'
              });
              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 می‌خوای خودت فیلتر ۳×۳ بسازی و تستش کنی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو بینایی می‌تونی عددهای ماتریس فیلتر رو دستی تغییر بدی و نتیجه رو زنده ببینی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/vision' }, '🔬 تمرین بیشتر در استودیو بینایی و فیلترها')
              ));
              kit.teacher(el, 'اگه وقت هست، توی تماس تصویری از یاسین بخواه یه وسیله از اتاقش بیاره جلوی دوربین و با Google Lens امتحانش کنید — بچه‌ها عاشق این لحظه‌ان!');
            }
          ]);
        }
      }
    ]
  });
})();

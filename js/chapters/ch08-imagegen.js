/* مرحلهٔ ۸ — چجوری عکس و فیلم می‌سازه؟ */
(function () {
  'use strict';

  const STYLE = `
  .ch8-stage{display:flex;flex-direction:column;align-items:center;gap:12px}
  .ch8-diff-wrap{position:relative;width:min(340px,100%);margin:0 auto}
  .ch8-diff-badge{position:absolute;top:10px;right:10px;padding:4px 12px;border-radius:999px;font-size:.82rem;font-weight:800;
    background:rgba(10,14,38,.78);color:#fff;border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(6px)}
  .ch8-guess-banner{padding:10px 16px;border-radius:14px;font-weight:800;text-align:center;width:min(420px,100%);
    background:color-mix(in srgb,var(--warn) 18%,var(--card-solid));border:2px dashed var(--warn)}
  .ch8-chips{display:flex;flex-wrap:wrap;gap:8px}
  .ch8-chip{padding:7px 13px;border-radius:14px;border:2px solid var(--card-border);background:var(--chip);cursor:pointer;
    font-weight:700;font-size:.94rem;transition:transform .15s,border-color .2s,background .2s;user-select:none}
  .ch8-chip:hover{transform:translateY(-2px);border-color:var(--accent)}
  .ch8-chip.on{border-color:#ff5d8f;background:color-mix(in srgb,#ff5d8f 22%,var(--card-solid));box-shadow:0 0 0 3px color-mix(in srgb,#ff5d8f 20%,transparent)}
  .ch8-group{margin:10px 0}
  .ch8-group-title{font-weight:800;font-size:.92rem;color:var(--muted);margin-bottom:6px;display:flex;align-items:center;gap:6px}
  .ch8-pot{border-radius:18px;padding:16px;border:2px solid color-mix(in srgb,#ff5d8f 55%,var(--card-border));
    background:linear-gradient(135deg,color-mix(in srgb,#ff5d8f 14%,var(--card-solid)),var(--card-solid));margin-top:14px}
  .ch8-prompt-box{background:var(--input);border:1px solid var(--card-border);border-radius:12px;padding:10px 14px;margin:8px 0;font-weight:700;line-height:1.8}
  .ch8-prompt-en{font-family:ui-monospace,Consolas,monospace;direction:ltr;text-align:left;font-size:.9rem;color:var(--muted)}
  .ch8-stars{font-size:1.2rem;letter-spacing:2px}
  .ch8-gal-card{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:20px;background:var(--card);border:1px solid var(--card-border);box-shadow:var(--shadow)}
  .ch8-gal-img{aspect-ratio:4 / 3;width:100%;border-radius:16px}
  .ch8-gal-img.fallback{aspect-ratio:4 / 3}
  .ch8-gal-prompt{font-size:.9rem;padding:8px 12px;border-radius:12px;background:var(--chip);border:1px dashed var(--card-border);line-height:1.7}
  .ch8-strip{display:flex;gap:8px;overflow-x:auto;padding:6px 2px;justify-content:center;flex-wrap:wrap}
  .ch8-thumb{width:64px;height:48px;border-radius:10px;border:2px solid var(--card-border);background:var(--card-solid);
    cursor:pointer;position:relative;overflow:hidden;padding:0;transition:transform .15s,border-color .2s;flex:none}
  .ch8-thumb canvas{width:100%;height:100%;display:block}
  .ch8-thumb.active{border-color:#ff5d8f;transform:scale(1.08);box-shadow:0 0 0 3px color-mix(in srgb,#ff5d8f 30%,transparent)}
  .ch8-thumb.playing{border-color:var(--good);box-shadow:0 0 0 3px color-mix(in srgb,var(--good) 35%,transparent)}
  .ch8-thumb-num{position:absolute;bottom:2px;right:4px;font-size:.68rem;font-weight:900;background:rgba(0,0,0,.6);color:#fff;padding:0 5px;border-radius:6px;line-height:1.4}
  .ch8-swatch{width:30px;height:30px;border-radius:50%;border:3px solid transparent;cursor:pointer;transition:transform .15s}
  .ch8-swatch:hover{transform:scale(1.12)}
  .ch8-swatch.on{border-color:var(--text);transform:scale(1.15)}
  .ch8-draw-wrap{position:relative;width:min(320px,100%);margin:0 auto}
  .ch8-case-card{border-radius:20px;padding:18px;background:var(--card-solid);border:2px solid var(--card-border);box-shadow:var(--shadow)}
  .ch8-case-art{width:100%;max-width:320px;margin:0 auto 12px;border-radius:16px;overflow:hidden;border:1px solid var(--card-border);background:var(--chip)}
  .ch8-case-art svg{display:block;width:100%;height:auto}
  .ch8-clue-box{margin-top:10px;padding:10px 14px;border-radius:14px;font-weight:700}
  .ch8-badge-card{border:2px solid var(--good);background:linear-gradient(135deg,color-mix(in srgb,var(--good) 16%,var(--card-solid)),var(--card-solid));text-align:center}
  .ch8-checklist{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;text-align:right;margin-top:10px}
  .ch8-check-item{padding:8px 12px;border-radius:12px;background:var(--chip);font-size:.9rem;font-weight:700}
  `;

  if (!document.getElementById('css-imagegen')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-imagegen', textContent: STYLE }));
  }

  /* ---------- Procedural pixel-art paintings for Lesson 1 (Diffusion) ---------- */
  function paintSunsetRobot(ctx, w, h) {
    // Sunset gradient sky
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75);
    sky.addColorStop(0, '#2a1b6e');
    sky.addColorStop(0.45, '#c84b89');
    sky.addColorStop(0.85, '#ff8e53');
    sky.addColorStop(1, '#ffd166');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    // Tiny stars
    ctx.fillStyle = '#fff9d6';
    [[28, 22], [65, 16], [110, 30], [210, 18], [248, 36], [175, 14]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x * (w / 280), y * (h / 200), 2, 0, 6.28); ctx.fill();
    });
    // Glowing sun
    const sx = w * 0.7, sy = h * 0.48;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 52);
    glow.addColorStop(0, '#fff7b2');
    glow.addColorStop(0.5, 'rgba(255,209,102,.65)');
    glow.addColorStop(1, 'rgba(255,142,83,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, 52, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#fff3a1';
    ctx.beginPath(); ctx.arc(sx, sy, 24, 0, 6.28); ctx.fill();
    // Distant mountains
    ctx.fillStyle = '#4a2b7c';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72); ctx.lineTo(w * 0.22, h * 0.42); ctx.lineTo(w * 0.46, h * 0.68);
    ctx.lineTo(w * 0.68, h * 0.46); ctx.lineTo(w * 0.9, h * 0.64); ctx.lineTo(w, h * 0.56);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    // Front mountain + snow cap
    ctx.fillStyle = '#2d1c59';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78); ctx.lineTo(w * 0.34, h * 0.5); ctx.lineTo(w * 0.62, h * 0.8);
    ctx.lineTo(w, h * 0.72); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    // Green hill foreground
    ctx.fillStyle = '#1fb881';
    ctx.beginPath();
    ctx.ellipse(w * 0.45, h * 0.98, w * 0.65, h * 0.26, 0, Math.PI, 0, false);
    ctx.fill();
    // Cute little robot waving on the hill
    const rx = w * 0.36, ry = h * 0.62;
    // Antenna
    ctx.strokeStyle = '#d8e6ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(rx, ry - 18); ctx.lineTo(rx, ry - 30); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(rx, ry - 32, 5, 0, 6.28); ctx.fill();
    // Body
    ctx.fillStyle = '#eef4ff';
    ctx.fillRect(rx - 14, ry + 12, 28, 22);
    // Heart on chest
    ctx.fillStyle = '#ff5d8f'; ctx.beginPath(); ctx.arc(rx, ry + 23, 4.5, 0, 6.28); ctx.fill();
    // Waving right arm
    ctx.strokeStyle = '#eef4ff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(rx + 15, ry + 18); ctx.lineTo(rx + 28, ry + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx - 15, ry + 18); ctx.lineTo(rx - 22, ry + 30); ctx.stroke();
    // Head
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(rx - 22, ry - 20, 44, 34, 12) : ctx.rect(rx - 22, ry - 20, 44, 34); ctx.fill();
    ctx.fillStyle = '#182152';
    ctx.fillRect(rx - 16, ry - 14, 32, 22);
    // Eyes & smile
    ctx.fillStyle = '#5cf2ff';
    ctx.beginPath(); ctx.arc(rx - 7, ry - 5, 4, 0, 6.28); ctx.arc(rx + 7, ry - 5, 4, 0, 6.28); ctx.fill();
    ctx.strokeStyle = '#5cf2ff'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(rx, ry + 1, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }

  function paintCat(ctx, w, h) {
    // Cozy teal background with polka dots
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#36b5c9'); bg.addColorStop(1, '#1d6f8a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc((i * 41 + 20) % w, (i * 33 + 18) % h, 10, 0, 6.28); ctx.fill(); }
    const cx = w * 0.5, cy = h * 0.56;
    // Body
    ctx.fillStyle = '#ff9642';
    ctx.beginPath(); ctx.ellipse(cx, cy + 48, 46, 38, 0, 0, 6.28); ctx.fill();
    // Ears
    ctx.fillStyle = '#ff9642';
    ctx.beginPath(); ctx.moveTo(cx - 42, cy - 16); ctx.lineTo(cx - 48, cy - 62); ctx.lineTo(cx - 10, cy - 36); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 42, cy - 16); ctx.lineTo(cx + 48, cy - 62); ctx.lineTo(cx + 10, cy - 36); ctx.fill();
    ctx.fillStyle = '#ffb8c6';
    ctx.beginPath(); ctx.moveTo(cx - 36, cy - 22); ctx.lineTo(cx - 41, cy - 50); ctx.lineTo(cx - 16, cy - 34); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 36, cy - 22); ctx.lineTo(cx + 41, cy - 50); ctx.lineTo(cx + 16, cy - 34); ctx.fill();
    // Head
    ctx.fillStyle = '#ffa858';
    ctx.beginPath(); ctx.ellipse(cx, cy - 6, 48, 40, 0, 0, 6.28); ctx.fill();
    // Forehead stripes
    ctx.fillStyle = '#d96b1f';
    ctx.fillRect(cx - 4, cy - 44, 8, 15);
    ctx.fillRect(cx - 16, cy - 41, 6, 12);
    ctx.fillRect(cx + 10, cy - 41, 6, 12);
    // Eyes
    ctx.fillStyle = '#1b1d36';
    ctx.beginPath(); ctx.arc(cx - 18, cy - 10, 8, 0, 6.28); ctx.arc(cx + 18, cy - 10, 8, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx - 15, cy - 13, 3, 0, 6.28); ctx.arc(cx + 21, cy - 13, 3, 0, 6.28); ctx.fill();
    // Nose & smile
    ctx.fillStyle = '#ff5d8f';
    ctx.beginPath(); ctx.moveTo(cx - 7, cy + 2); ctx.lineTo(cx + 7, cy + 2); ctx.lineTo(cx, cy + 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3d2415'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx - 7, cy + 12, 7, 0, Math.PI * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 7, cy + 12, 7, Math.PI * 0.15, Math.PI); ctx.stroke();
    // Whiskers
    ctx.strokeStyle = '#fff5e4'; ctx.lineWidth = 2;
    [[-26, 4, -58, -2], [-26, 10, -60, 12], [26, 4, 58, -2], [26, 10, 60, 12]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(cx + x1, cy + y1); ctx.lineTo(cx + x2, cy + y2); ctx.stroke();
    });
    // Collar
    ctx.fillStyle = '#ff4d7d'; ctx.fillRect(cx - 28, cy + 28, 56, 9);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(cx, cy + 38, 6, 0, 6.28); ctx.fill();
  }

  function paintRocket(ctx, w, h) {
    // Deep space
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#090d2e'); bg.addColorStop(1, '#221459');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // Stars & planet
    ctx.fillStyle = '#ffffff';
    [[24, 26], [56, 70], [42, 130], [220, 32], [238, 95], [190, 145], [88, 22]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x * (w / 260), y * (h / 180), 2.2, 0, 6.28); ctx.fill();
    });
    ctx.fillStyle = '#6c63ff'; ctx.beginPath(); ctx.arc(w * 0.82, h * 0.28, 20, 0, 6.28); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(w * 0.82, h * 0.28, 34, 8, -0.3, 0, 6.28); ctx.stroke();
    // Rocket centered & slightly tilted
    ctx.save();
    ctx.translate(w * 0.46, h * 0.5);
    ctx.rotate(-0.35);
    // Flame
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath(); ctx.moveTo(-14, 34); ctx.lineTo(0, 74); ctx.lineTo(14, 34); ctx.fill();
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath(); ctx.moveTo(-8, 34); ctx.lineTo(0, 58); ctx.lineTo(8, 34); ctx.fill();
    // Fins
    ctx.fillStyle = '#ff477e';
    ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(-42, 38); ctx.lineTo(-18, 34); ctx.fill();
    ctx.beginPath(); ctx.moveTo(22, 10); ctx.lineTo(42, 38); ctx.lineTo(18, 34); ctx.fill();
    // Hull
    ctx.fillStyle = '#f4f7ff';
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 46, 0, 0, 6.28); ctx.fill();
    // Red nose cone
    ctx.fillStyle = '#ff477e';
    ctx.beginPath(); ctx.moveTo(-17, -26); ctx.quadraticCurveTo(0, -58, 17, -26); ctx.closePath(); ctx.fill();
    // Window
    ctx.fillStyle = '#38d9f5'; ctx.beginPath(); ctx.arc(0, -4, 12, 0, 6.28); ctx.fill();
    ctx.strokeStyle = '#9aa8cc'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-4, -8, 3.5, 0, 6.28); ctx.fill();
    ctx.restore();
  }

  function paintTree(ctx, w, h) {
    // Bright sunny sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#5ec8ff'); bgSkyStop(sky);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    // Sun
    ctx.fillStyle = '#ffe052'; ctx.beginPath(); ctx.arc(w * 0.82, h * 0.22, 22, 0, 6.28); ctx.fill();
    // Fluffy cloud
    ctx.fillStyle = '#ffffff';
    [[48, 36, 16], [64, 32, 20], [82, 38, 15]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill(); });
    // Meadow
    ctx.fillStyle = '#4ad66d';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.98, w * 0.72, h * 0.28, 0, Math.PI, 0); ctx.fill();
    // Trunk
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(w * 0.45, h * 0.46, w * 0.1, h * 0.42);
    // Lush leafy canopy
    const cx = w * 0.5, cy = h * 0.4;
    ctx.fillStyle = '#1fa34a';
    [[0, -14, 42], [-34, 6, 32], [34, 6, 32], [-20, -24, 28], [22, -22, 28]].forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 6.28); ctx.fill();
    });
    ctx.fillStyle = '#38d36b';
    ctx.beginPath(); ctx.arc(cx - 10, cy - 16, 22, 0, 6.28); ctx.fill();
    // Red apples
    ctx.fillStyle = '#ff3b5c';
    [[-24, 8], [18, -4], [0, 14], [-10, -22], [28, 12]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 6, 0, 6.28); ctx.fill();
    });
  }
  function bgSkyStop(g) { g.addColorStop(1, '#c7f0ff'); }

  /* Blend clean ImageData and static noise buffer at diffusion step (0 = clean, 50 = pure static) */
  function renderDiffused(ctx, cleanData, noiseBuf, step) {
    const w = cleanData.width, h = cleanData.height;
    const out = ctx.createImageData(w, h);
    const src = cleanData.data, dst = out.data;
    const t = Math.pow(step / 50, 1.15); // noise weight 0..1
    const keep = 1 - t;
    // Slight coarse quantization at mid-high steps so foggy silhouettes emerge naturally
    const grain = step > 10 ? Math.min(1, step / 40) : 0;
    for (let i = 0; i < dst.length; i += 4) {
      dst[i] = src[i] * keep + noiseBuf[i] * t;
      dst[i + 1] = src[i + 1] * keep + noiseBuf[i + 1] * t;
      dst[i + 2] = src[i + 2] * keep + noiseBuf[i + 2] * t;
      dst[i + 3] = 255;
      if (grain > 0.65 && (i & 12) === 0) {
        dst[i] = Math.min(255, dst[i] * 0.96 + noiseBuf[i] * 0.04);
      }
    }
    ctx.putImageData(out, 0, 0);
  }

  function makeNoiseBuffer(len) {
    const buf = new Uint8ClampedArray(len);
    for (let i = 0; i < len; i += 4) {
      buf[i] = (Math.random() * 256) | 0;
      buf[i + 1] = (Math.random() * 256) | 0;
      buf[i + 2] = (Math.random() * 256) | 0;
      buf[i + 3] = 255;
    }
    return buf;
  }

  App.registerChapter({
    id: 'imagegen',
    num: 8,
    color: '#ff5d8f',
    emoji: '🎨',
    cover: 'ch08.jpg',
    title: 'چجوری عکس و فیلم می‌سازه؟',
    subtitle: 'از برفک تلویزیون تا نقاشی، فیلم و کشف عکس‌های ساختگی!',
    intro: 'یاسین جان! تو مرحلهٔ قبل دیدیم هوش مصنوعی چجوری <b>متن</b> می‌نویسه. حالا آماده شو ببینی چجوری <b>نقاشی می‌کشه، فیلم می‌سازه</b> و چجوری ما می‌تونیم مچ عکس‌های ساختگی رو بگیریم! 🎨🎬',
    lessons: [
      /* =====================================================
         درس ۱: از نویز تا نقاشی (Diffusion)
         ===================================================== */
      {
        id: 'diffusion',
        emoji: '🌫️',
        title: 'از نویز تا نقاشی',
        desc: 'چجوری هوش مصنوعی از برفکِ تلویزیون نقاشی درمیاره؟',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Intro & Analogy
            (el) => {
              el.append(kit.say('یاسین! وقتی به هوش مصنوعی می‌گی «یه نقاشی بکش»، فکر می‌کنی مثل ما مداد دستش می‌گیره و خط می‌کشه؟ نه داداش! روشش خیلی عجیب‌تر و باحال‌تره! 🤯'));
              el.append(kit.say('یه <b>مجسمه‌ساز</b> رو تصور کن که جلوش یه سنگ بزرگه و تیکه‌تیکه سنگ‌های اضافه رو می‌تراشه تا مجسمه معلوم بشه. یا مثل وقتی که <b>بخار شیشهٔ حمام</b> رو کم‌کم پاک می‌کنی تا بیرون رو ببینی! به این کار می‌گن <b>دیفیوژن (Diffusion)</b>.'));
              el.append(kit.say('اولش همه‌چی پر از <b>برفکِ تلویزیونه (نویز)</b> — بعد هوش مصنوعی قدم به قدم برفک‌ها رو پاک می‌کنه! 📺✨', { who: 'bip', mood: 'wow' }));
            },

            // 2. Interactive Denoise Studio
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('بیا خودت امتحانش کن! الان روی صفحه پر از برفکه (مرحلهٔ ۵۰). اسلایدر رو کم‌کم بیار سمت <b>صفر</b> یا دکمهٔ <b>«پاک کردن نویز»</b> رو بزن! وسط راه یه لحظه وایسا و حدس بزن تو عکس چیه! 👀'));

              const W = 280, H = 200;
              const off = document.createElement('canvas');
              off.width = W; off.height = H;
              paintSunsetRobot(off.getContext('2d'), W, H);
              const cleanData = off.getContext('2d').getImageData(0, 0, W, H);
              let noiseBuf = makeNoiseBuffer(cleanData.data.length);

              const c = kit.canvas(W, H, { dpr: 1 });
              const badge = h('div', { class: 'ch8-diff-badge' }, `مرحلهٔ ${fa(50)} • برفک خالص`);
              const guessBanner = h('div', { class: 'ch8-guess-banner' }, '📺 فعلاً فقط برفکه! شروع کن به پاک کردن نویز...');

              let step = 50;
              let playing = false;
              let stopPlay = null;
              let unlocked = false;

              function updateStatus(s) {
                if (s >= 42) {
                  badge.textContent = `مرحلهٔ ${fa(s)} • برفک خالص 📺`;
                  guessBanner.textContent = '📺 همه‌جا برفکه! هنوز هیچی معلوم نیست...';
                } else if (s >= 24) {
                  badge.textContent = `مرحلهٔ ${fa(s)} • داره یه چیزایی پیدا میشه 👀`;
                  guessBanner.textContent = '🤔 لحظهٔ حدس زدن! یاسین، می‌تونی حدس بزنی توی این بخار چیه؟ غروبه؟ کوهه؟ یه رباته؟';
                } else if (s >= 8) {
                  badge.textContent = `مرحلهٔ ${fa(s)} • تقریباً واضحه ✨`;
                  guessBanner.textContent = '😮 وااای داره کامل معلوم میشه! فقط یه کم دیگه نویز مونده...';
                } else {
                  badge.textContent = `مرحلهٔ ${fa(s)} • نقاشی کامل! 🎨`;
                  guessBanner.textContent = '🎉 ایول داداش! از دلِ برفک یه غروب خفن با دستیار بیپ درآوردی!';
                  if (!unlocked) {
                    unlocked = true;
                    kit.sound('win');
                    kit.xp(10, c.cv);
                    ctl.unlock();
                  }
                }
              }

              function drawStep(s) {
                step = kit.clamp(Math.round(s), 0, 50);
                renderDiffused(c.ctx, cleanData, noiseBuf, step);
                updateStatus(step);
              }

              const sliderHolder = h('div', { style: 'width:min(420px,100%)' });
              const inp = kit.slider(sliderHolder, {
                label: 'میزان نویز (برفک)',
                min: 0, max: 50, step: 1, value: 50,
                format: (v) => fa(v),
                onInput: (v) => {
                  if (playing) stopAnim();
                  drawStep(v);
                }
              });
              const valEl = sliderHolder.querySelector('.slider-val');
              const syncSlider = (v) => { inp.value = v; if (valEl) valEl.textContent = fa(v); };

              function stopAnim() {
                playing = false;
                if (stopPlay) { clearInterval(stopPlay); stopPlay = null; }
                playBtn.textContent = '▶ پاک کردن خودکار نویز';
              }

              const playBtn = kit.btn('▶ پاک کردن خودکار نویز', () => {
                if (playing) { stopAnim(); return; }
                if (step <= 2) { step = 50; syncSlider(50); drawStep(50); }
                playing = true;
                playBtn.textContent = '⏸ مکث (برای حدس زدن)';
                let pausedMid = false;
                stopPlay = kit.interval(() => {
                  if (!playing) return;
                  step = Math.max(0, step - 1);
                  syncSlider(step);
                  drawStep(step);
                  if (step % 5 === 0) kit.sound('tick');
                  if (step === 26 && !pausedMid) {
                    pausedMid = true;
                    kit.sound('pop');
                  }
                  if (step <= 0) stopAnim();
                }, 95);
              }, 'primary');

              const stepBtn = kit.btn('✨ یه قدم پاک کن (-۵)', () => {
                if (playing) stopAnim();
                const next = Math.max(0, step - 5);
                syncSlider(next);
                drawStep(next);
                kit.sound('pop');
              }, 'ghost');

              const resetBtn = kit.btn('📺 برفک جدید', () => {
                if (playing) stopAnim();
                noiseBuf = makeNoiseBuffer(cleanData.data.length);
                syncSlider(50);
                drawStep(50);
              }, 'ghost small');

              drawStep(50);

              el.append(
                h('div', { class: 'widget ch8-stage' },
                  h('div', { class: 'ch8-diff-wrap' }, c.cv, badge),
                  guessBanner,
                  sliderHolder,
                  h('div', { class: 'row center' }, playBtn, stepBtn, resetBtn))
              );
              kit.teacher(el, 'وقتی انیمیشن به حدود مرحلهٔ ۲۵ رسید، دکمهٔ «مکث» رو بزن و از یاسین بپرس: «حدس می‌زنی چیه؟ رنگاش چی می‌گن؟» بعد ادامه بده تا غافلگیر شه!');
            },

            // 3. Training idea + Prompt as a Hint (Same Noise → Different Targets)
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا یه سوال خفن: هوش مصنوعی از کجا یاد گرفت چجوری برفک رو پاک کنه؟ توی تمرین، میلیون‌ها عکس واقعی رو برمی‌دارن، کم‌کم روشون برفک می‌پاشن و به هوش مصنوعی می‌گن: <b>«حالا برعکسش کن و برفک رو پاک کن!»</b>'));
              el.append(kit.say('و می‌دونی <b>پرامپت (متنِ ما)</b> چه نقشی داره؟ مثل یه <b>سرنخ</b> توی گوشِ هوش مصنوعیه! این پایین رو ببین: از <b>دقیقاً همون یه دونه برفک</b>، بسته به اینکه چی ازش بخوای، عکس‌های کاملاً متفاوت درمیاره! 🪄'));

              const W = 260, H = 180;
              const targets = [
                { id: 'cat', label: '🐱 یه گربهٔ نارنجی', paint: paintCat, msg: 'میو! همون برفک تبدیل شد به یه گربهٔ نارنجی بامزه! 🐱' },
                { id: 'rocket', label: '🚀 یه موشک فضایی', paint: paintRocket, msg: 'بزن بریم فضا! همون برفک شد یه موشکِ در حال پرواز! 🚀' },
                { id: 'tree', label: '🌳 یه درختِ سیب', paint: paintTree, msg: 'به به! دقیقاً از همون برفک، یه درختِ سیبِ آفتابی دراومد! 🌳' }
              ];
              const targetImgs = {};
              targets.forEach((t) => {
                const oc = document.createElement('canvas'); oc.width = W; oc.height = H;
                t.paint(oc.getContext('2d'), W, H);
                targetImgs[t.id] = oc.getContext('2d').getImageData(0, 0, W, H);
              });
              const sharedNoise = makeNoiseBuffer(W * H * 4);

              const c2 = kit.canvas(W, H, { dpr: 1 });
              const badge2 = h('div', { class: 'ch8-diff-badge' }, '📺 برفکِ یکسان');
              const caption = h('div', { class: 'note' }, '👆 روی یکی از سرنخ‌ها (پرامپت‌ها) بزن تا ببینی از این برفک چی درمیاد! حداقل دوتاشون رو امتحان کن.');
              renderDiffused(c2.ctx, targetImgs.cat, sharedNoise, 50);

              let animId = null;
              const tried = new Set();
              let unlocked2 = false;
              const chipBtns = [];

              function runPrompt(t, btnEl) {
                if (animId) { clearInterval(animId); animId = null; }
                chipBtns.forEach((b) => b.classList.remove('on'));
                btnEl.classList.add('on');
                kit.sound('magic');
                let s = 50;
                renderDiffused(c2.ctx, targetImgs[t.id], sharedNoise, 50);
                badge2.textContent = `سرنخ: ${t.label} • مرحلهٔ ${fa(50)}`;
                caption.textContent = '✨ داره از همون برفک پاک‌سازی می‌کنه...';
                animId = kit.interval(() => {
                  s = Math.max(0, s - 2);
                  renderDiffused(c2.ctx, targetImgs[t.id], sharedNoise, s);
                  badge2.textContent = s > 0 ? `سرنخ: ${t.label} • مرحلهٔ ${fa(s)}` : `✅ آماده شد! (${t.label})`;
                  if (s <= 0) {
                    clearInterval(animId); animId = null;
                    caption.textContent = t.msg;
                    kit.sound('good');
                    tried.add(t.id);
                    if (tried.size >= 2 && !unlocked2) {
                      unlocked2 = true;
                      kit.xp(10, c2.cv);
                      ctl.unlock();
                    }
                  }
                }, 45);
              }

              const chipRow = h('div', { class: 'row center' }, targets.map((t) => {
                const b = h('button', { class: 'ch8-chip', text: t.label });
                b.onclick = () => runPrompt(t, b);
                chipBtns.push(b);
                return b;
              }));

              el.append(
                h('div', { class: 'widget ch8-stage' },
                  chipRow,
                  h('div', { class: 'ch8-diff-wrap' }, c2.cv, badge2),
                  caption)
              );
            },

            // 4. Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('ببینم داداش، راز نقاشی کشیدنِ هوش مصنوعی رو کامل گرفتی؟ دو تا سوال سریع! 🎯'));
              kit.quizSet(el, [
                {
                  emoji: '🌫️',
                  q: 'هوش مصنوعی با روش «دیفیوژن» چجوری یه عکس جدید می‌سازه؟',
                  options: [
                    'یه عکس از اینترنت کپی می‌کنه و روش خط می‌کشه',
                    'از برفک (نویز) شروع می‌کنه و قدم به قدم برفک‌ها رو پاک می‌کنه تا تصویر واضح بشه',
                    'با مداد واقعی روی کاغذ نقاشی می‌کشه'
                  ],
                  answer: 1,
                  explain: 'دقیقاً! مثل مجسمه‌ساز که سنگ‌های اضافه رو می‌تراشه، هوش مصنوعی هم کم‌کم نویز رو پاک می‌کنه.',
                  hint: 'یاد اون اسلایدری بیفت که از مرحلهٔ ۵۰ (برفک) آوردی روی صفر!'
                },
                {
                  emoji: '🪄',
                  q: 'نقشِ پرامپت (متنی که ما می‌نویسیم) توی ساخت عکس چیه؟',
                  options: [
                    'سرنخ می‌ده که هوش مصنوعی از دلِ برفک چه چیزی دربیاره',
                    'فقط اسمِ فایل عکس رو عوض می‌کنه',
                    'هیچ نقشی نداره، عکس‌ها همیشه شانسی‌ان'
                  ],
                  answer: 0,
                  explain: 'ایول! پرامپت مثل یه راهنما تو گوشِ هوش مصنوعی می‌گه: «این برفک رو تبدیل کن به گربه یا موشک!»',
                  hint: 'وقتی روی دکمه‌های 🐱 و 🚀 و 🌳 زدی، چی باعث شد از همون برفکِ یکسان، عکس‌های فرق‌دار دربیاد؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۲: آشپزخونهٔ پرامپت (Prompt Kitchen + Gallery)
         ===================================================== */
      {
        id: 'prompt-kitchen',
        emoji: '👨‍🍳',
        title: 'آشپزخونهٔ پرامپت',
        desc: 'با ترکیب موادِ جادویی، بهترین دستور نقاشی رو بپز!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Intro
            (el) => {
              el.append(kit.say('یاسین! نوشتن پرامپت برای ساخت عکس، دقیقاً مثل <b>پختن پیتزا</b>ست! 🍕 اگه فقط بگی «یه گربه بکش»، یه نون خالی تحویل می‌گیری.'));
              el.append(kit.say('ولی اگه بهش <b>موضوع، مکان، سبکِ نقاشی، نور و حس‌وحال</b> اضافه کنی، یه شاهکار تحویلت می‌ده! بیا بریم توی آشپزخونهٔ پرامپت! 👨‍🍳🎨'));
            },

            // 2. Interactive Prompt Kitchen
            (el, ctl) => {
              ctl.wait();
              const groups = [
                {
                  key: 'subject', title: '۱. موضوع (کی یا چی باشه؟)',
                  items: [
                    { emoji: '🐱', fa: 'یک گربهٔ فضانورد', en: 'an astronaut cat' },
                    { emoji: '🦖', fa: 'یک دایناسور سرآشپز', en: 'a dinosaur chef' },
                    { emoji: '🤖', fa: 'یک ربات نقاش بامزه', en: 'a cute painter robot' },
                    { emoji: '🐉', fa: 'یک اژدهای دوچرخه‌سوار', en: 'a cool dragon riding a bicycle' },
                    { emoji: '🦊', fa: 'یک روباه اسکیت‌باز', en: 'a skateboarding fox' }
                  ]
                },
                {
                  key: 'place', title: '۲. کجا باشه؟',
                  items: [
                    { emoji: '🌕', fa: 'روی سطح ماه', en: 'on the surface of the Moon' },
                    { emoji: '🍕', fa: 'توی یه پیتزافروشی شلوغ', en: 'in a cozy pizza kitchen' },
                    { emoji: '🌊', fa: 'توی یه شهر درخشان زیر آب', en: 'in a glowing underwater city' },
                    { emoji: '🌻', fa: 'وسط دشت گل‌های آفتابگردون', en: 'in a bright sunflower field' },
                    { emoji: '☁️', fa: 'توی قلعه‌ای روی ابرها', en: 'in a castle above the clouds' }
                  ]
                },
                {
                  key: 'style', title: '۳. چه سبکی؟',
                  items: [
                    { emoji: '🎨', fa: 'سبک نقاشی آبرنگ', en: 'watercolor painting style' },
                    { emoji: '🎬', fa: 'سبک انیمیشن سه‌بعدی پیکساری', en: '3D animated movie style' },
                    { emoji: '🧱', fa: 'ساخته‌شده از لگو', en: 'made of colorful toy bricks' },
                    { emoji: '👾', fa: 'پیکسلی مثل بازی‌های قدیمی', en: 'retro pixel art style' },
                    { emoji: '✏️', fa: 'طراحی با مدادرنگی', en: 'colored pencil illustration' }
                  ]
                },
                {
                  key: 'light', title: '۴. چه نوری؟',
                  items: [
                    { emoji: '🌅', fa: 'با نور طلایی غروب', en: 'warm golden sunset lighting' },
                    { emoji: '✨', fa: 'با نورهای نئونی درخشان', en: 'vibrant neon glowing lights' },
                    { emoji: '🌙', fa: 'زیر نور جادویی مهتاب', en: 'magical moonlight glow' },
                    { emoji: '☀️', fa: 'زیر آفتابِ شاد و روشن', en: 'bright sunny daylight' }
                  ]
                },
                {
                  key: 'mood', title: '۵. چه حس‌وحالی؟',
                  items: [
                    { emoji: '😄', fa: 'خیلی بامزه و خنده‌دار', en: 'funny and playful mood' },
                    { emoji: '🤩', fa: 'حماسی و قهرمانانه', en: 'epic cinematic atmosphere' },
                    { emoji: '🥰', fa: 'گرم و دوست‌داشتنی', en: 'cozy and heartwarming vibe' },
                    { emoji: '🔮', fa: 'مرموز و جادویی', en: 'mysterious magical feeling' }
                  ]
                }
              ];

              const sel = { subject: 0, place: 0, style: 1, light: 0, mood: 0 };
              const touched = new Set();
              let unlocked = false;
              const chipMap = {};

              const faBox = h('div', { class: 'ch8-prompt-box' });
              const enBox = h('div', { class: 'ch8-prompt-box ch8-prompt-en' });
              const meter = h('div', { class: 'ch8-stars' });
              const statusPill = h('span', { class: 'pill' }, `تغییر بده تا پرامپت خودت رو بسازی!`);

              function buildStrings() {
                const s = groups[0].items[sel.subject];
                const p = groups[1].items[sel.place];
                const st = groups[2].items[sel.style];
                const l = groups[3].items[sel.light];
                const m = groups[4].items[sel.mood];
                const faText = `${s.fa} ${p.fa}، به ${st.fa}، ${l.fa}، با حال‌وهوای ${m.fa}.`;
                const enText = `A detailed illustration of ${s.en} ${p.en}, ${st.en}, ${l.en}, ${m.en}, high quality.`;
                return { faText, enText, emojis: `${s.emoji} + ${p.emoji} + ${st.emoji} + ${l.emoji} + ${m.emoji}` };
              }

              function refresh() {
                groups.forEach((g) => {
                  chipMap[g.key].forEach((btn, idx) => btn.classList.toggle('on', sel[g.key] === idx));
                });
                const { faText, enText, emojis } = buildStrings();
                faBox.textContent = faText;
                enBox.textContent = enText;
                const stars = Math.min(5, Math.max(2, touched.size + 1));
                meter.textContent = '⭐'.repeat(stars) + '☆'.repeat(5 - stars) + '  ' + emojis;
                if (touched.size >= 3 && !unlocked) {
                  unlocked = true;
                  statusPill.className = 'pill good';
                  statusPill.textContent = '👨‍🍳 پرامپت سرآشپز آماده شد!';
                  kit.sound('good');
                  kit.xp(10, faBox);
                  kit.store.set('yasinPromptFa', faText);
                  kit.store.set('yasinPromptEn', enText);
                  ctl.unlock();
                } else if (unlocked) {
                  kit.store.set('yasinPromptFa', faText);
                  kit.store.set('yasinPromptEn', enText);
                } else {
                  statusPill.textContent = `${fa(touched.size)} از ${fa(3)} ماده رو عوض کردی — حداقل ۳ تا رو انتخاب کن!`;
                }
              }

              function copyText(txt, label) {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  navigator.clipboard.writeText(txt).then(() => kit.toast(`✅ ${label} کپی شد!`), () => fallbackCopy(txt, label));
                } else {
                  fallbackCopy(txt, label);
                }
              }
              function fallbackCopy(txt, label) {
                const ta = h('textarea', { style: 'position:fixed;opacity:0' }, txt);
                document.body.appendChild(ta); ta.select();
                try { document.execCommand('copy'); kit.toast(`✅ ${label} کپی شد!`); }
                catch (e) { kit.toast('متن رو با موس انتخاب کن و کپی کن!'); }
                ta.remove();
              }

              const kitchen = h('div', { class: 'widget' });
              groups.forEach((g) => {
                chipMap[g.key] = [];
                const row = h('div', { class: 'ch8-chips' }, g.items.map((it, idx) => {
                  const b = h('button', { class: 'ch8-chip' }, `${it.emoji} ${it.fa}`);
                  b.onclick = () => {
                    sel[g.key] = idx;
                    touched.add(g.key);
                    kit.sound('pop');
                    refresh();
                  };
                  chipMap[g.key].push(b);
                  return b;
                }));
                kitchen.append(h('div', { class: 'ch8-group' }, h('div', { class: 'ch8-group-title' }, g.title), row));
              });

              const randBtn = kit.btn('🎲 ترکیب شانسی!', () => {
                groups.forEach((g) => {
                  sel[g.key] = kit.randInt(0, g.items.length - 1);
                  touched.add(g.key);
                });
                kit.sound('magic');
                refresh();
              }, 'warn small');

              const copyFaBtn = kit.btn('📋 کپی فارسی', () => copyText(buildStrings().faText, 'پرامپت فارسی'), 'primary small');
              const copyEnBtn = kit.btn('📋 کپی انگلیسی', () => copyText(buildStrings().enText, 'پرامپت انگلیسی'), 'ghost small');

              kitchen.append(
                h('div', { class: 'ch8-pot' },
                  h('div', { class: 'row', style: 'justify-content:space-between' },
                    h('b', {}, '🍲 پرامپتِ آمادهٔ تو:'),
                    statusPill),
                  h('div', { style: 'margin:6px 0' }, meter),
                  h('div', { class: 'small muted' }, 'نسخهٔ فارسی:'),
                  faBox,
                  h('div', { class: 'small muted' }, 'نسخهٔ انگلیسی (برای ابزارهای انگلیسی):'),
                  enBox,
                  h('div', { class: 'row' }, copyFaBtn, copyEnBtn, randBtn))
              );
              refresh();
              el.append(kitchen);
              kit.teacher(el, 'بذار یاسین خودش ترکیب‌های خنده‌دار بسازه! بعد دکمهٔ «کپی فارسی» رو بزن تا چند لحظه دیگه با هم توی Gemini واقعی بسازیمش.');
            },

            // 3. Gallery of AI-made pictures
            (el) => {
              el.append(kit.say('ببین چند تا عکس خفن که دقیقاً با همین روش و با هوش مصنوعی ساخته شدن! زیر هر کدوم پرامپتش رو نوشتم تا ببینی چه موادی توش ریختن 👇'));

              const gallery = [
                {
                  file: 'gen-cat-astronaut.svg', emoji: '🐱‍🚀', title: 'گربهٔ فضانورد روی ماه',
                  prompt: '«یک گربهٔ فضانورد بامزه با لباس سفید روی ماه ایستاده، زمین توی آسمون معلومه، سبک انیمیشن سه‌بعدی، نور ستاره‌ها»',
                  tags: ['🐱 موضوع', '🌕 مکان', '🎬 سبک سه‌بعدی']
                },
                {
                  file: 'gen-dino-chef.svg', emoji: '🦖', title: 'دایناسور سرآشپز پیتزا',
                  prompt: '«یک دایناسور سبز با کلاه سرآشپز که توی آشپزخونه داره خمیر پیتزا می‌چرخونه، نور گرم و حال‌وهوای خنده‌دار»',
                  tags: ['🦖 موضوع', '🍕 مکان', '😄 حس باحال']
                },
                {
                  file: 'gen-underwater-city.svg', emoji: '🐠', title: 'شهر درخشان زیر اقیانوس',
                  prompt: '«یک شهر شیشه‌ای درخشان زیر آب با ماهی‌های نورانی و حباب‌های رنگین‌کمونی، نور نئونی و حس جادویی»',
                  tags: ['🌊 مکان', '✨ نور نئونی', '🔮 جادویی']
                },
                {
                  file: 'gen-dragon-bike.svg', emoji: '🐉', title: 'اژدهای دوچرخه‌سوار',
                  prompt: '«یک اژدهای آبی سوار دوچرخه وسط دشت گل‌های آفتابگردون، سبک نقاشی آبرنگ، نور آفتابی»',
                  tags: ['🐉 موضوع', '🌻 مکان', '🎨 آبرنگ']
                }
              ];

              const grid = h('div', { class: 'grid2' }, gallery.map((item) =>
                h('div', { class: 'ch8-gal-card' },
                  kit.img(item.file, item.title, item.emoji, 'ch8-gal-img'),
                  h('h3', { style: 'margin:0' }, item.title),
                  h('div', { class: 'ch8-gal-prompt' }, '💬 ', item.prompt),
                  h('div', { class: 'row', style: 'gap:6px' }, item.tags.map((t) => h('span', { class: 'tag', style: 'font-size:.8rem' }, t))))
              ));
              el.append(grid);
            },

            // 4. Try Real + Quiz
            (el, ctl) => {
              ctl.wait();
              const savedFa = kit.store.get('yasinPromptFa', 'یک گربهٔ فضانورد روی سطح ماه، به سبک انیمیشن سه‌بعدی، با نور طلایی غروب، خیلی بامزه و خنده‌دار.');
              kit.tryReal(el, {
                name: 'Gemini (عکس‌ساز Nano Banana) و Google Flow',
                emoji: '🍌🎨',
                url: 'https://gemini.google.com',
                what: 'حالا نوبت امتحان واقعیه! پرامپتی که یاسین توی آشپزخونه پخت رو می‌تونیم الان واقعی تبدیل به عکس کنیم!',
                steps: [
                  'احمدرضا روی لپ‌تاپِ خودش سایت <b>Gemini</b> رو باز می‌کنه (یاسین صفحه رو می‌بینه و فرمان می‌ده!).',
                  `این پرامپتی که ساختیم رو می‌نویسیم یا کپی می‌کنیم: <br><b>«بساز: ${savedFa}»</b>`,
                  'چند ثانیه صبر می‌کنیم تا عکس واقعی بسازه! بعد یه کلمه‌اش رو عوض می‌کنیم (مثلاً سبک آبرنگ یا لگو) و مقایسه می‌کنیم.',
                  'برای تبدیل ایده‌هات به فیلم کوتاه هم می‌تونیم بعدش بریم سراغ <b>Google Flow</b> (توی درس بعدی!).'
                ],
                tip: 'اگه نتیجه دقیقاً همونی نشد که یاسین می‌خواست، بگین: «رنگش رو روشن‌تر کن» یا «لبخندش رو بزرگ‌تر کن» — هوش مصنوعی بلده ویرایش هم بکنه!'
              });

              kit.quizSet(el, [
                {
                  emoji: '🍕',
                  q: 'کدوم پرامپت معمولاً یه نقاشی قشنگ‌تر و دقیق‌تر تحویل می‌ده؟',
                  options: [
                    '«سگ»',
                    '«یه توله‌سگ پشمالو با کلاه فضانوردی توی پارک، سبک نقاشی آبرنگ و نور آفتابی»',
                    '«یه چیز خوب بکش»'
                  ],
                  answer: 1,
                  explain: 'آفرین سرآشپز! هرچی جزئیاتِ موضوع، مکان، سبک و نور بهتر باشه، هوش مصنوعی دقیق‌تر می‌فهمه چی تو سرته.',
                  hint: 'کدوم یکی هم موضوع داره، هم مکان، هم سبک، هم نور؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۳: فیلم یعنی کلی عکس پشت سر هم (Video + Flipbook)
         ===================================================== */
      {
        id: 'video',
        emoji: '🎬',
        title: 'فیلم یعنی کلی عکس پشت سر هم',
        desc: 'خودت انیمیشن بساز و بفهم هوش مصنوعی چجوری فیلم می‌سازه!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Intro + Auto Procedural Flipbook Demo
            (el) => {
              el.append(kit.say('یاسین، یه راز سینمایی می‌دونستی؟ توی کارتون‌ها و فیلم‌ها، اصلاً هیچی واقعاً <b>حرکت نمی‌کنه</b>! 😮'));
              el.append(kit.say('فیلم فقط <b>کلی عکسِ جداجداست</b> که خیلی سریع پشت سر هم نشون داده می‌شن — حداقل <b>۲۴ عکس در هر ثانیه</b>! این پایین اسلایدر سرعت (FPS) رو کم و زیاد کن و ببین چطور عکس‌های جدا تبدیل به حرکت می‌شن 👇'));

              const W = 300, H = 175;
              const FRAMES = 8;
              const c = kit.canvas(W, H);
              let demoKind = 'ball'; // 'ball' | 'walk'
              let badConsistency = false;
              let fps = 3;
              let curFrame = 0;
              let accum = 0;

              function drawDemoFrame(ctx, w, h, f, kind, glitch) {
                ctx.clearRect(0, 0, w, h);
                // Soft sky/ground
                ctx.fillStyle = glitch ? ['#1a1340', '#2b1033', '#0b2b2e', '#33200a'][f % 4] : '#131b46';
                ctx.fillRect(0, 0, w, h);
                ctx.fillStyle = '#20b984';
                ctx.fillRect(0, h - 28, w, 28);
                // Frame number tag
                ctx.fillStyle = 'rgba(255,255,255,.75)';
                ctx.font = 'bold 12px sans-serif';
                ctx.fillText(`Frame ${f + 1}/${FRAMES}`, 10, 20);

                const p = f / FRAMES;
                const colors = ['#ff5d8f', '#ffd166', '#38d9f5', '#a78bfa', '#3ddc84', '#ff8e53'];
                const col = glitch ? colors[(f * 2 + 1) % colors.length] : '#ff5d8f';

                if (kind === 'ball') {
                  const x = 42 + p * (w - 84);
                  const bounce = Math.abs(Math.sin(p * Math.PI * 2));
                  const y = h - 48 - bounce * 88;
                  const rx = bounce < 0.15 ? 25 : 20;
                  const ry = bounce < 0.15 ? 16 : 20;
                  // Shadow
                  ctx.fillStyle = 'rgba(0,0,0,.35)';
                  ctx.beginPath(); ctx.ellipse(x, h - 26, 20 - bounce * 8, 5, 0, 0, 6.28); ctx.fill();
                  // Ball (or random shape if glitch!)
                  ctx.fillStyle = col;
                  if (glitch && f % 2 === 1) {
                    ctx.fillRect(x - 18, y - 18, 36, 36);
                  } else {
                    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.28); ctx.fill();
                  }
                  // Cute face on ball
                  ctx.fillStyle = '#fff';
                  ctx.beginPath(); ctx.arc(x - 6, y - 4, 3, 0, 6.28); ctx.arc(x + 6, y - 4, 3, 0, 6.28); ctx.fill();
                  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
                  ctx.beginPath(); ctx.arc(x, y + 2, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
                } else {
                  // Walking stick hero
                  const x = 44 + p * (w - 88);
                  const bob = Math.abs(Math.sin(p * Math.PI * 4)) * 6;
                  const swing = Math.sin(p * Math.PI * 4) * 18;
                  const headY = h - 98 - bob;
                  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
                  // Head
                  ctx.fillStyle = glitch ? colors[(f + 3) % colors.length] : '#ffd166';
                  ctx.beginPath(); ctx.arc(x, headY, glitch && f % 3 === 0 ? 19 : 13, 0, 6.28); ctx.fill();
                  // Body
                  ctx.beginPath(); ctx.moveTo(x, headY + 13); ctx.lineTo(x, headY + 46); ctx.stroke();
                  // Arms
                  ctx.beginPath(); ctx.moveTo(x, headY + 22); ctx.lineTo(x + swing, headY + 38); ctx.stroke();
                  ctx.beginPath(); ctx.moveTo(x, headY + 22); ctx.lineTo(x - swing, headY + 38); ctx.stroke();
                  // Legs
                  ctx.beginPath(); ctx.moveTo(x, headY + 46); ctx.lineTo(x - swing, h - 28); ctx.stroke();
                  ctx.beginPath(); ctx.moveTo(x, headY + 46); ctx.lineTo(x + swing, h - 28); ctx.stroke();
                }
              }

              // Filmstrip of 8 mini frames
              const thumbBtns = [];
              const strip = h('div', { class: 'ch8-strip' }, Array.from({ length: FRAMES }, (_, idx) => {
                const tc = document.createElement('canvas'); tc.width = 90; tc.height = 54;
                const btn = h('button', { class: 'ch8-thumb', title: 'فریم ' + fa(idx + 1) }, tc, h('span', { class: 'ch8-thumb-num' }, fa(idx + 1)));
                btn.onclick = () => { curFrame = idx; kit.sound('tick'); };
                thumbBtns.push({ btn, ctx: tc.getContext('2d'), w: 90, h: 54 });
                return btn;
              }));

              function redrawThumbs() {
                thumbBtns.forEach((t, idx) => drawDemoFrame(t.ctx, t.w, t.h, idx, demoKind, badConsistency));
              }
              redrawThumbs();

              const glitchNote = h('div', { class: 'note' }, '💡 سرعت رو بیار بالا (۱۲ تا ۲۴) تا حرکتِ نرم رو ببینی!');

              const sliderBox = h('div', { style: 'width:min(420px,100%)' });
              kit.slider(sliderBox, {
                label: 'سرعت (فریم در ثانیه)',
                min: 1, max: 24, step: 1, value: 3,
                format: (v) => fa(v) + ' FPS',
                onInput: (v) => {
                  fps = v;
                  if (v >= 14) glitchNote.textContent = badConsistency
                    ? '🤪 می‌بینی؟ چون ثبات (Consistency) خرابه، هر فریم رنگ و شکلش عوض می‌شه! ساخت ویدیو برای هوش مصنوعی برای همین سخته!'
                    : '🎬 ایول! با این سرعت مغزِ ما عکس‌های جدا رو به صورت یه فیلمِ نرم می‌بینه!';
                }
              });

              const bBall = kit.btn('⚽ توپ جهنده', () => { demoKind = 'ball'; bBall.classList.add('active'); bWalk.classList.remove('active'); redrawThumbs(); }, 'ghost small active');
              const bWalk = kit.btn('🏃 آدمک دونده', () => { demoKind = 'walk'; bWalk.classList.add('active'); bBall.classList.remove('active'); redrawThumbs(); }, 'ghost small');
              const bGlitch = kit.btn('🤪 خراب کردن ثبات رنگ و شکل!', () => {
                badConsistency = !badConsistency;
                bGlitch.className = 'btn small ' + (badConsistency ? 'bad' : 'warn');
                bGlitch.textContent = badConsistency ? '✅ برگردون به حالت سالم' : '🤪 خراب کردن ثبات رنگ و شکل!';
                redrawThumbs();
                glitchNote.textContent = badConsistency
                  ? '🤪 اوه اوه! ببین توپ/آدمک هی رنگ و شکلش عوض می‌شه! هوش مصنوعی ویدیوساز باید حواسش باشه گربه توی فریم ۵ یهو سگ نشه!'
                  : '✨ آفرین! الان همه‌چی ثبات داره و مثل فیلم واقعی شده!';
              }, 'warn small');

              kit.loop((dt) => {
                accum += dt;
                const stepTime = 1 / Math.max(1, fps);
                if (accum >= stepTime) {
                  accum %= stepTime;
                  curFrame = (curFrame + 1) % FRAMES;
                }
                drawDemoFrame(c.ctx, W, H, curFrame, demoKind, badConsistency);
                thumbBtns.forEach((t, idx) => t.btn.classList.toggle('playing', idx === curFrame));
              });

              el.append(
                h('div', { class: 'widget ch8-stage' },
                  h('div', { class: 'row center' }, bBall, bWalk, bGlitch),
                  c.cv,
                  strip,
                  sliderBox,
                  glitchNote)
              );
              kit.teacher(el, 'دکمهٔ «خراب کردن ثبات» رو بزن و به یاسین نشون بده چرا ویدیوسازی هوش مصنوعی خیلی سخت‌تر از عکس‌سازیه: باید همهٔ اشیا در هر ۲۴ فریمِ یک ثانیه ثابت بمونن.');
            },

            // 2. Interactive Flipbook Maker for Yasin!
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا نوبت کارگردانیه داداش! 🎥 یه دفترچهٔ ۶ فریمی برات گذاشتم. توی هر فریم یه طرح ساده بکش (مثلاً یه توپ یا موشک که کم‌کم می‌ره بالا) و بعد <b>پخش ▶</b> رو بزن تا انیمیشنِ خودت جون بگیره!'));

              const W = 280, H = 190, N = 6;
              const frames = Array.from({ length: N }, () => {
                const fc = document.createElement('canvas'); fc.width = W; fc.height = H;
                return fc;
              });
              const drawnFrames = new Set();
              let active = 0;
              let onion = true;
              let penColor = '#ff5d8f';
              let penSize = 5;
              let erasing = false;
              let isPlaying = false;
              let playFps = 5;
              let playTimer = null;
              let unlocked = false;

              const drawCv = kit.canvas(W, H, { dpr: 1 });

              const thumbs = [];
              const strip = h('div', { class: 'ch8-strip' }, frames.map((_, idx) => {
                const tc = document.createElement('canvas'); tc.width = W; tc.height = H;
                const b = h('button', { class: 'ch8-thumb' + (idx === 0 ? ' active' : '') }, tc, h('span', { class: 'ch8-thumb-num' }, fa(idx + 1)));
                b.onclick = () => { if (isPlaying) stopPlay(); selectFrame(idx); kit.sound('click'); };
                thumbs.push({ btn: b, ctx: tc.getContext('2d') });
                return b;
              }));

              const frameLabel = h('span', { class: 'pill' }, `فریم ${fa(1)} از ${fa(N)}`);

              function renderEditor() {
                drawCv.ctx.clearRect(0, 0, W, H);
                if (onion && active > 0 && !isPlaying) {
                  drawCv.ctx.save();
                  drawCv.ctx.globalAlpha = 0.28;
                  drawCv.ctx.drawImage(frames[active - 1], 0, 0);
                  drawCv.ctx.restore();
                }
                drawCv.ctx.drawImage(frames[active], 0, 0);
                thumbs.forEach((t, i) => {
                  t.ctx.clearRect(0, 0, W, H);
                  t.ctx.drawImage(frames[i], 0, 0);
                  t.btn.classList.toggle('active', !isPlaying && i === active);
                  t.btn.classList.toggle('playing', isPlaying && i === active);
                });
                frameLabel.textContent = isPlaying ? `▶ در حال پخش فریم ${fa(active + 1)}` : `فریم ${fa(active + 1)} از ${fa(N)}`;
              }

              function selectFrame(idx) {
                active = idx;
                renderEditor();
              }

              // Drawing with pointer events
              let drawing = false, lastPt = null;
              function strokeTo(pt) {
                const fctx = frames[active].getContext('2d');
                fctx.save();
                fctx.lineCap = 'round'; fctx.lineJoin = 'round';
                if (erasing) {
                  fctx.globalCompositeOperation = 'destination-out';
                  fctx.lineWidth = 18;
                } else {
                  fctx.strokeStyle = penColor;
                  fctx.lineWidth = penSize;
                }
                fctx.beginPath();
                fctx.moveTo(lastPt.x, lastPt.y);
                fctx.lineTo(pt.x, pt.y);
                fctx.stroke();
                fctx.restore();
                lastPt = pt;
                drawnFrames.add(active);
                renderEditor();
              }

              kit.listen(drawCv.cv, 'pointerdown', (e) => {
                if (isPlaying) return;
                e.preventDefault();
                try { drawCv.cv.setPointerCapture(e.pointerId); } catch (_) {}
                drawing = true;
                lastPt = drawCv.pos(e);
                strokeTo({ x: lastPt.x + 0.1, y: lastPt.y + 0.1 });
              });
              kit.listen(drawCv.cv, 'pointermove', (e) => {
                if (!drawing || isPlaying) return;
                e.preventDefault();
                strokeTo(drawCv.pos(e));
              });
              const endDraw = () => { drawing = false; lastPt = null; };
              kit.listen(drawCv.cv, 'pointerup', endDraw);
              kit.listen(drawCv.cv, 'pointercancel', endDraw);

              const flipStatus = h('div', { class: 'small muted center' }, '💡 توی حداقل ۲ فریم نقاشی بکش (یا نمونهٔ آماده رو بزن) و بعد دکمهٔ «پخش انیمیشن من» رو بزن!');

              function loadRocketStarter() {
                if (isPlaying) stopPlay();
                frames.forEach((fc, i) => {
                  const ctx = fc.getContext('2d');
                  ctx.clearRect(0, 0, W, H);
                  const y = H - 34 - i * 24;
                  const x = W / 2 + Math.sin(i * 1.1) * 14;
                  ctx.fillStyle = i % 2 ? '#ffd166' : '#ff7a3d';
                  ctx.beginPath(); ctx.moveTo(x - 10, y + 18); ctx.lineTo(x, y + 36); ctx.lineTo(x + 10, y + 18); ctx.fill();
                  ctx.fillStyle = '#4cc9f0';
                  ctx.beginPath(); ctx.ellipse(x, y, 14, 22, 0, 0, 6.28); ctx.fill();
                  ctx.fillStyle = '#ff5d8f';
                  ctx.beginPath(); ctx.moveTo(x - 11, y - 12); ctx.lineTo(x, y - 32); ctx.lineTo(x + 11, y - 12); ctx.fill();
                  ctx.fillStyle = '#fff';
                  ctx.beginPath(); ctx.arc(x, y - 2, 5, 0, 6.28); ctx.fill();
                  drawnFrames.add(i);
                });
                selectFrame(0);
              }

              function stopPlay() {
                isPlaying = false;
                if (playTimer) { clearInterval(playTimer); playTimer = null; }
                playBtn.textContent = '▶ پخش انیمیشن من!';
                playBtn.className = 'btn good';
                renderEditor();
              }
              function startPlay() {
                if (drawnFrames.size === 0) {
                  loadRocketStarter();
                  flipStatus.innerHTML = '🚀 چون فریم‌ها خالی بودن، نمونهٔ موشک رو برات لود کردم و پخشش کردم! می‌تونی روش تغییرات خودت رو بکشی!';
                  kit.toast('🚀 نمونهٔ موشک لود و پخش شد! می‌تونی روش نقاشی خودت رو بکشی!');
                }
                isPlaying = true;
                playBtn.textContent = '⏹ توقف';
                playBtn.className = 'btn bad';
                if (playTimer) clearInterval(playTimer);
                playTimer = kit.interval(() => {
                  active = (active + 1) % N;
                  renderEditor();
                }, Math.round(1000 / playFps));
                if (drawnFrames.size >= 2 && !unlocked) {
                  unlocked = true;
                  kit.sound('win');
                  kit.xp(15, drawCv.cv);
                  kit.toast('🎬 ایول کارگردان! اولین انیمیشنت زنده شد!');
                  ctl.unlock();
                }
              }

              const playBtn = kit.btn('▶ پخش انیمیشن من!', () => {
                if (isPlaying) stopPlay(); else startPlay();
              }, 'good');

              // Palette & tools (high contrast across all 3 themes)
              const paletteColors = ['#ff5d8f', '#ff9f1c', '#10b981', '#2563eb', '#9b5de5', '#ef4444'];
              const swatches = paletteColors.map((col, idx) => {
                const s = h('button', { class: 'ch8-swatch' + (idx === 0 ? ' on' : ''), style: `background:${col}`, title: 'رنگ قلم' });
                s.onclick = () => {
                  erasing = false; penColor = col;
                  swatches.forEach((x) => x.classList.remove('on')); s.classList.add('on');
                  eraserBtn.classList.remove('active');
                  kit.sound('click');
                };
                return s;
              });
              const eraserBtn = kit.btn('🧹 پاک‌کن', () => {
                erasing = !erasing;
                eraserBtn.classList.toggle('active', erasing);
              }, 'ghost small');

              const onionBtn = kit.btn('🧅 سایهٔ فریم قبلی: روشن', () => {
                onion = !onion;
                onionBtn.textContent = onion ? '🧅 سایهٔ فریم قبلی: روشن' : '🧅 سایهٔ فریم قبلی: خاموش';
                onionBtn.classList.toggle('active', onion);
                renderEditor();
              }, 'ghost small active');

              const copyPrevBtn = kit.btn('📋 کپی از فریم قبلی', () => {
                if (active === 0) {
                  flipStatus.textContent = '💡 الان روی فریم ۱ هستی — اول برو فریم ۲ تا بتونی فریم ۱ رو کپی کنی!';
                  kit.toast('الان روی فریم ۱ هستی — اول فریم ۲ رو انتخاب کن!');
                  return;
                }
                const fctx = frames[active].getContext('2d');
                fctx.clearRect(0, 0, W, H);
                fctx.drawImage(frames[active - 1], 0, 0);
                drawnFrames.add(active);
                renderEditor();
                kit.sound('pop');
              }, 'ghost small');

              const clearBtn = kit.btn('🗑️ پاک کردن این فریم', () => {
                frames[active].getContext('2d').clearRect(0, 0, W, H);
                renderEditor();
              }, 'ghost small');

              const starterBtn = kit.btn('✨ نمونهٔ آماده (موشک)', () => {
                loadRocketStarter();
                flipStatus.textContent = '🚀 موشک آماده شد! می‌تونی روش ستاره بکشی و «▶ پخش انیمیشن من» رو بزنی!';
                kit.sound('magic');
                kit.toast('🚀 موشک آماده شد! حالا پخش رو بزن!');
              }, 'ghost small');

              const fpsBox = h('div', { style: 'width:min(340px,100%)' });
              kit.slider(fpsBox, {
                label: 'سرعت پخش',
                min: 1, max: 12, step: 1, value: 5,
                format: (v) => fa(v) + ' FPS',
                onInput: (v) => {
                  playFps = v;
                  if (isPlaying) startPlay();
                }
              });

              el.append(
                h('div', { class: 'widget ch8-stage' },
                  h('div', { class: 'row center' }, frameLabel, onionBtn, starterBtn),
                  h('div', { class: 'ch8-draw-wrap' }, drawCv.cv),
                  h('div', { class: 'row center' }, swatches, eraserBtn, copyPrevBtn, clearBtn),
                  strip,
                  fpsBox,
                  h('div', { class: 'row center' }, playBtn),
                  flipStatus)
              );
              renderEditor();
            },

            // 3. Video AI + Try Real (Google Flow / Veo) + Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا تصور کن یه هوش مصنوعی ویدیوساز مثل <b>Veo</b> توی <b>Google Flow</b> چی کار می‌کنه! برای یه فیلمِ فقط <b>۸ ثانیه‌ای</b>، باید تقریباً <b>۲۰۰ تا عکس</b> بسازه که همه‌شون با هم هماهنگ باشن، نورشون درست باشه و حتی صدا هم داشته باشن! 🤯'));

              kit.tryReal(el, {
                name: 'Google Flow (با مدل Veo)',
                emoji: '🎬✨',
                url: 'https://labs.google/flow',
                what: 'احمدرضا می‌تونه روی لپ‌تاپش Google Flow رو باز کنه تا یه فیلم ۸ ثانیه‌ای واقعی با ایده‌ی یاسین بسازیم!',
                steps: [
                  'احمدرضا وارد <b>labs.google/flow</b> می‌شه و پروژهٔ جدید می‌سازه.',
                  'این پرامپتِ آماده رو امتحان کنین (یا ایده‌ی خودِ یاسین رو بدین):<br><span class="mono" style="display:block;margin-top:6px;padding:8px;border-radius:10px;background:var(--input)">A cute little orange cat wearing a tiny space helmet bouncing joyfully on the Moon in slow motion, Pixar 3D animation style, sparkling stars and Earth in the background, warm cinematic lighting</span>',
                  'فقط چند لحظه صبر کنین و فیلم ۸ ثانیه‌ای ساخته شده رو با هم تماشا کنین! 🍿'
                ],
                tip: 'از یاسین بپرس توی فیلم واقعی دقت کنه ببینه آیا شکل گربه و کلاهش از اول تا آخر ثابت موند یا نه!'
              });

              kit.quizSet(el, [
                {
                  emoji: '🎬',
                  q: 'یه فیلمِ یک‌ثانیه‌ای معمولاً از حدود چند تا عکسِ پشت سر هم ساخته شده؟',
                  options: [
                    'فقط ۲ تا عکس',
                    'حدود ۲۴ عکس یا بیشتر',
                    'فقط ۱ عکس ثابت'
                  ],
                  answer: 1,
                  explain: 'درسته! حدود ۲۴ فریم (عکس) در هر ثانیه باعث می‌شه چشم و مغزِ ما حرکتِ نرم ببینه.',
                  hint: 'وقتی اسلایدر FPS رو تا آخر بردی روی چه عددی خیلی نرم شد؟'
                },
                {
                  emoji: '🐱',
                  q: 'چرا ساختنِ فیلم برای هوش مصنوعی خیلی سخت‌تر از ساختنِ یه عکسه؟',
                  options: [
                    'چون باید ده‌ها عکس بسازه و رنگ و شکلِ چیزها (مثل گربه) رو توی همهٔ فریم‌ها ثابت نگه داره',
                    'چون هوش مصنوعی رنگ‌ها رو دوست نداره',
                    'چون فیلم‌ها همیشه سیاه‌وسفیدن'
                  ],
                  answer: 0,
                  explain: 'آفرین! حفظ ثبات (Consistency) بین فریم‌ها یکی از بزرگ‌ترین چالش‌های ویدیوی هوش مصنوعیه.',
                  hint: 'یاد اون دکمهٔ «خراب کردن ثبات» بیفت که توپ هی شکلش عوض می‌شد!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۴: واقعی یا ساختگی؟ (AI Detective + Deepfakes)
         ===================================================== */
      {
        id: 'real-or-fake',
        emoji: '🕵️',
        title: 'واقعی یا ساختگی؟',
        desc: 'کارآگاه شو و مچ عکس‌ها و ویدیوهای ساختگی رو بگیر!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Intro
            (el) => {
              el.append(kit.say('یاسین جان، الان هوش مصنوعی اون‌قدر حرفه‌ای شده که عکس‌ها و فیلم‌هاش بعضی وقتا <b>مو نمی‌زنه</b> با واقعیت! 😮'));
              el.append(kit.say('برای همین هر قهرمان هوش مصنوعی باید <b>کارآگاهِ دیجیتال 🕵️‍♂️</b> هم باشه! یعنی هر عکس و ویدیوی عجیبی دید، فوری باورش نکنه و اول سرنخ‌ها رو چک کنه!'));
            },

            // 2. Interactive AI Detective Game (6 Cases)
            (el, ctl) => {
              ctl.wait();
              const cases = [
                {
                  title: 'پروندهٔ ۱: پسرِ پیتزاخور 🍕',
                  desc: 'یه عکس خیلی باکیفیت از یه پسر خوشحال که یه تیکه پیتزا دستشه. ولی وقتی روی دستش زوم می‌کنی، <b>۶ تا انگشت</b> داره و یکی از انگشتاش رفته توی پنیر پیتزا!',
                  isAI: true,
                  clueTitle: 'سرنخ: دست‌ها و انگشت‌های عجیب 🖐️',
                  explain: 'کارِ هوش مصنوعیه! هوش مصنوعی خیلی وقتا توی شمردنِ انگشت‌ها یا وصل کردن دست به اشیا قاطی می‌کنه.',
                  svgArt: `<svg viewBox="0 0 280 140"><rect width="280" height="140" fill="#1d2452"/><circle cx="75" cy="70" r="34" fill="#ffd6a5"/><circle cx="64" cy="64" r="4" fill="#222"/><circle cx="86" cy="64" r="4" fill="#222"/><path d="M62 80 Q75 92 88 80" stroke="#222" stroke-width="3" fill="none"/><polygon points="145,42 225,75 155,108" fill="#ffb703" stroke="#d97706" stroke-width="4"/><circle cx="172" cy="68" r="6" fill="#e63946"/><circle cx="192" cy="78" r="6" fill="#e63946"/><g fill="#ffd6a5" stroke="#c7956d" stroke-width="2"><rect x="130" y="64" width="26" height="8" rx="4"/><rect x="128" y="73" width="28" height="8" rx="4"/><rect x="128" y="82" width="28" height="8" rx="4"/><rect x="129" y="91" width="26" height="8" rx="4"/><rect x="131" y="100" width="24" height="8" rx="4"/><rect x="134" y="109" width="20" height="7" rx="3"/></g><circle cx="144" cy="88" r="30" fill="none" stroke="#ff5d8f" stroke-width="3" stroke-dasharray="6 4"/></svg>`
                },
                {
                  title: 'پروندهٔ ۲: تابلوی مغازهٔ مرموز 🪧',
                  desc: 'عکس یه خیابون شیک با نورهای قشنگ. اما روی تابلوی مغازه‌ها به جای کلمه‌های واقعی، نوشته‌های ذوب‌شده و بی‌معنی مثل <b>«P1ZЖA 8ØP»</b> دیده می‌شه!',
                  isAI: true,
                  clueTitle: 'سرنخ: متن‌های ذوب‌شده و بی‌معنی 🔤',
                  explain: 'کارِ هوش مصنوعیه! بعضی مدل‌های عکس‌ساز وقتی می‌خوان توی پس‌زمینه متن بنویسن، حروف رو قاطی و کج‌وکوله می‌کنن.',
                  svgArt: `<svg viewBox="0 0 280 140"><rect width="280" height="140" fill="#181238"/><rect x="40" y="34" width="200" height="72" rx="14" fill="#2a1d5e" stroke="#ff5d8f" stroke-width="3"/><text x="140" y="78" text-anchor="middle" fill="#ffd166" font-size="26" font-family="monospace" font-weight="bold">P1ZЖA 8ØP</text><text x="140" y="124" text-anchor="middle" fill="#9fb0e8" font-size="12">؟؟ این دیگه چه کلمه‌ایه ؟؟</text></svg>`
                },
                {
                  title: 'پروندهٔ ۳: گربهٔ خیس زیر بارون 🌧️',
                  desc: 'یه عکس کمی تار که توی یه خبرگزاری معتبر چاپ شده؛ موهای گربه نامرتب و خیسه، سایه‌اش دقیقاً زیر پاشه و پنجه‌هاش کاملاً طبیعیه.',
                  isAI: false,
                  clueTitle: 'سرنخ: نقص‌های طبیعی + منبع معتبر 📷',
                  explain: 'این واقعیه! عکس‌های واقعی معمولاً یه کم نامرتبی و نقص طبیعی دارن، سایه‌هاشون درسته و منبعشون معلومه.',
                  svgArt: `<svg viewBox="0 0 280 140"><rect width="280" height="140" fill="#23374d"/><g stroke="#8ecae6" stroke-width="2" opacity=".5"><line x1="40" y1="10" x2="32" y2="35"/><line x1="100" y1="15" x2="92" y2="40"/><line x1="210" y1="12" x2="202" y2="37"/><line x1="250" y1="28" x2="242" y2="53"/></g><ellipse cx="140" cy="116" rx="46" ry="8" fill="rgba(0,0,0,.4)"/><ellipse cx="140" cy="90" rx="34" ry="26" fill="#c98a5b"/><circle cx="140" cy="58" r="22" fill="#c98a5b"/><polygon points="122,46 118,28 134,40" fill="#c98a5b"/><polygon points="158,46 162,28 146,40" fill="#c98a5b"/><circle cx="132" cy="56" r="3.5" fill="#111"/><circle cx="148" cy="56" r="3.5" fill="#111"/><rect x="10" y="10" width="90" height="20" rx="6" fill="rgba(34,211,155,.25)" stroke="#22d39b"/><text x="55" y="24" text-anchor="middle" fill="#aef7de" font-size="11">NEWS PHOTO</text></svg>`
                },
                {
                  title: 'پروندهٔ ۴: عروسک یا آدم؟ ✨',
                  desc: 'عکس یه آدم که پوستش مثل پلاستیک <b>بیش از حد صاف و براقه</b>! یه گوشواره‌اش ستاره‌ست و اون یکی گرده، و پس‌زمینه پشت سرش عجیب‌وغریب ذوب شده.',
                  isAI: true,
                  clueTitle: 'سرنخ: پوستِ بیش از حد بی‌نقص و چیزهای نامتقارن ✨',
                  explain: 'کارِ هوش مصنوعیه! پوستِ شبیه عروسک مومی و گوشواره‌ها یا عینک‌های نامتقارن از سرنخ‌های معروف عکس‌های ساختگی‌ان.',
                  svgArt: `<svg viewBox="0 0 280 140"><rect width="280" height="140" fill="#2d1945"/><circle cx="140" cy="70" r="40" fill="#ffe0c8"/><ellipse cx="126" cy="54" rx="14" ry="6" fill="#ffffff" opacity=".55"/><circle cx="126" cy="68" r="4.5" fill="#2b2140"/><circle cx="154" cy="68" r="4.5" fill="#2b2140"/><path d="M128 84 Q140 92 152 84" stroke="#e06d88" stroke-width="3" fill="none"/><polygon points="96,76 99,83 106,83 100,87 102,94 96,90 90,94 92,87 86,83 93,83" fill="#ffd166"/><circle cx="185" cy="84" r="7" fill="#38d9f5"/></svg>`
                },
                {
                  title: 'پروندهٔ ۵: توپِ جادویی روی استخر ⚽💧',
                  desc: 'ویدیویی که یه توپ فوتبال با سرعت می‌افته توی آب استخر، ولی <b>هیچ موج و قطره‌ای نمی‌پاشه</b> و سایهٔ توپ خلاف جهتِ نور خورشیده!',
                  isAI: true,
                  clueTitle: 'سرنخ: فیزیک غیرممکن و سایهٔ اشتباه ☀️',
                  explain: 'کارِ هوش مصنوعیه! هوش مصنوعی هنوز گاهی قوانین فیزیک (پاشیدن آب، جاذبه و جهت سایه‌ها) رو اشتباه درمیاره.',
                  svgArt: `<svg viewBox="0 0 280 140"><rect width="280" height="80" fill="#2d4c8c"/><rect y="80" width="280" height="60" fill="#1d9bf0"/><circle cx="42" cy="28" r="18" fill="#ffe052"/><circle cx="150" cy="76" r="20" fill="#ffffff" stroke="#111" stroke-width="2"/><polygon points="150,66 158,72 155,82 145,82 142,72" fill="#222"/><ellipse cx="115" cy="96" rx="22" ry="6" fill="rgba(0,0,0,.38)"/><text x="215" y="114" text-anchor="middle" fill="#fff" font-size="12">هیچ موجی نیست! 🤔</text></svg>`
                },
                {
                  title: 'پروندهٔ ۶: عکس کلاس درس از آلبوم مامان 📸',
                  desc: 'عکسی که مامان خودش روز جشن مدرسه گرفته: نوشته‌های روی تخته کاملاً خوانا و درسته، دست‌ها و سایه‌ها عادی‌ان و معلومه کی عکس رو گرفته.',
                  isAI: false,
                  clueTitle: 'سرنخ: منبع مشخص + نوشته‌های خوانا ✅',
                  explain: 'کاملاً واقعیه! هم نوشته‌های تخته معناداره، هم منبعِ عکس مشخص و قابل اعتماده.',
                  svgArt: `<svg viewBox="0 0 280 140"><rect width="280" height="140" fill="#3a2f4d"/><rect x="36" y="20" width="208" height="86" rx="8" fill="#1b4d3e" stroke="#b07d4f" stroke-width="6"/><text x="140" y="60" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="bold">2 + 2 = 4</text><text x="140" y="86" text-anchor="middle" fill="#ffd166" font-size="14">خوش اومدید!</text><text x="140" y="128" text-anchor="middle" fill="#d0c8e6" font-size="12">📷 عکسِ واقعی از آلبوم خانوادگی</text></svg>`
                }
              ];

              let idx = 0, score = 0, answered = false;
              const holder = h('div', { class: 'widget stack' });
              const prog = h('div', { class: 'row', style: 'justify-content:space-between' });
              const body = h('div');
              holder.append(prog, body);

              function renderCase() {
                answered = false;
                prog.innerHTML = '';
                prog.append(
                  h('span', { class: 'pill' }, `پرونده ${fa(idx + 1)} از ${fa(cases.length)}`),
                  h('span', { class: 'pill good' }, `امتیاز کارآگاه: ${fa(score)} ⭐`)
                );
                if (idx >= cases.length) {
                  body.innerHTML = '';
                  body.append(
                    h('div', { class: 'card ch8-badge-card pop-in' },
                      h('div', { class: 'big-emoji' }, '🕵️‍♂️🏅'),
                      h('h2', {}, `تبریک کارآگاه یاسین! (${fa(score)} از ${fa(cases.length)} درست!)`),
                      h('p', { html: 'تو نشانِ <b>«کارآگاه هوش مصنوعی»</b> رو گرفتی! این چک‌لیست همیشه همراهت باشه:' }),
                      h('div', { class: 'ch8-checklist' },
                        h('div', { class: 'ch8-check-item' }, '🖐️ دست‌ها و انگشت‌ها رو چک کن'),
                        h('div', { class: 'ch8-check-item' }, '🔤 نوشته‌های پس‌زمینه رو بخون'),
                        h('div', { class: 'ch8-check-item' }, '☀️ سایه‌ها و فیزیک رو بررسی کن'),
                        h('div', { class: 'ch8-check-item' }, '✨ پوستِ زیادی پلاستیکی؟ مشکوکه!'),
                        h('div', { class: 'ch8-check-item' }, '📰 از خودت بپرس: منبعش کیه؟')))
                  );
                  kit.sound('win');
                  kit.confetti(80);
                  ctl.unlock();
                  return;
                }
                const c = cases[idx];
                const fb = h('div');
                const nextBtn = kit.btn(idx === cases.length - 1 ? '🏅 گرفتن نشان کارآگاه!' : 'پروندهٔ بعدی ←', () => {
                  idx++; renderCase();
                }, 'primary');
                nextBtn.style.display = 'none';

                const bReal = kit.btn('📷 واقعیه!', () => vote(false, bReal), 'good');
                const bAI = kit.btn('🤖 کارِ هوش مصنوعیه!', () => vote(true, bAI), 'primary');

                function vote(guessAI, btnEl) {
                  if (answered) return;
                  answered = true;
                  const ok = guessAI === c.isAI;
                  if (ok) { score++; kit.sound('good'); kit.xp(8, btnEl); }
                  else { kit.sound('bad'); }
                  bReal.disabled = true; bAI.disabled = true;
                  fb.innerHTML = '';
                  fb.append(
                    h('div', { class: 'ch8-clue-box note ' + (ok ? 'good' : 'warn') + ' pop-in' },
                      h('div', {}, (ok ? '✅ آفرین کارآگاه! ' : '🔍 نزدیک بود! ') + c.clueTitle),
                      h('div', { class: 'small', style: 'margin-top:4px' }, c.explain))
                  );
                  nextBtn.style.display = 'inline-flex';
                }

                body.innerHTML = '';
                body.append(
                  h('div', { class: 'ch8-case-card pop-in' },
                    h('h3', { style: 'margin-top:0' }, c.title),
                    h('div', { class: 'ch8-case-art', html: c.svgArt }),
                    h('p', { html: c.desc }),
                    h('div', { class: 'row center' }, bReal, bAI),
                    fb,
                    h('div', { class: 'row center', style: 'margin-top:12px' }, nextBtn))
                );
              }

              renderCase();
              el.append(holder);
              kit.teacher(el, 'توی هر پرونده قبل از اینکه یاسین دکمه رو بزنه، ازش بپرس: «چیزی توی تصویر یا توضیحش مشکوک به نظرت میاد؟»');
            },

            // 3. Deepfakes + Golden Ethics Rule + SynthID
            (el) => {
              el.append(kit.say('یه کلمهٔ مهم دیگه هم هست: <b>دیپ‌فیک (Deepfake)</b> 🎭. یعنی وقتی کسی با هوش مصنوعی صورت یا صدای یه آدم واقعی رو می‌ذاره روی یه ویدیوی دیگه — طوری که انگار اون آدم یه حرفی زده که هیچ‌وقت نزده!'));
              el.append(
                h('div', { class: 'card', style: 'border:2px solid var(--bad);background:color-mix(in srgb,var(--bad) 10%,var(--card-solid))' },
                  h('h3', { style: 'margin-top:0' }, '🛡️ قانون طلایی قهرمان‌های هوش مصنوعی'),
                  h('p', { html: 'ما <b>هیچ‌وقت</b> بدون اجازه، از چهره یا صدای آدم‌های واقعی (دوستامون، معلم یا خانواده) عکس و فیلمِ ساختگی درست نمی‌کنیم و پخش نمی‌کنیم! عکس و فیلمِ هوش مصنوعی برای <b>خلاقیت و شادیه</b>، نه اذیت کردن بقیه.' }))
              );
              el.append(kit.say('خبر خوب چیه؟ شرکت‌هایی مثل گوگل یه چیز جادویی به اسم <b>SynthID (مُهر نامرئی)</b> ساختن! 🔍✨ وقتی هوش مصنوعی گوگل عکسی می‌سازه، یه امضای نامرئی توی پیکسل‌هاش می‌ذاره. چشم ما نمی‌بینتش، ولی کامپیوتر می‌تونه بفهمه: «هی! این عکس رو هوش مصنوعی ساخته!»'));
              el.append(kit.say('منم قول می‌دم همیشه وقتی نقاشی کشیدم، امضام رو بذارم تا کسی گول نخوره! 😇', { who: 'bip', mood: 'love' }));
            },

            // 4. Final Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🤯',
                  q: 'توی اینترنت یه ویدیوی خیلی عجیب می‌بینی که مثلاً یه دایناسور واقعی وسط خیابون راه می‌ره! بهترین کار چیه؟',
                  options: [
                    'فوری برای همه بفرستم و باور کنم',
                    'کارآگاه بشم: جزئیات و منبعش رو چک کنم و از یه بزرگ‌تر بپرسم',
                    'فکر کنم حتماً واقعیه چون توی اینترنته'
                  ],
                  answer: 1,
                  explain: 'دمت گرم کارآگاه! هرچی یه ویدیو عجیب‌تر باشه، بیشتر باید سرنخ‌ها و منبعش رو چک کنیم.',
                  hint: 'قانون کارآگاه دیجیتال چی بود؟'
                },
                {
                  emoji: '🔖',
                  q: 'واترمارک نامرئی (مثل SynthID گوگل) چیکار می‌کنه؟',
                  options: [
                    'یه امضای مخفی توی عکس‌های هوش مصنوعی می‌ذاره تا بشه فهمید ساختِ هوش مصنوعیه',
                    'عکس رو سیاه‌وسفید می‌کنه',
                    'عکس رو خودکار پاک می‌کنه'
                  ],
                  answer: 0,
                  explain: 'عالیه! مثل یه مُهر جادویی نامرئی توی پیکسل‌هاست که کمک می‌کنه بفهمیم عکس ساختِ هوش مصنوعیه.',
                  hint: 'چرا گوگل یه امضای نامرئی توی پیکسل‌ها می‌ذاره؟'
                }
              ], () => ctl.unlock());
              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 دوست داری با پیکسل‌ها و فیلترهای تصویر بیشتر آزمایش کنی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو بینایی می‌تونی فیلترهای واقعی تصویر رو زنده تست و ویرایش کنی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/vision' }, '🔬 تمرین بیشتر در استودیو بینایی و فیلترها')
              ));
              kit.teacher(el, 'تاکید کن که اگه یاسین توی یوتیوب یا گوشی یه ویدیوی عجیب دید که شک داشت واقعیه یا نه، همیشه می‌تونه نشون تو یا مامان/بابا بده تا با هم بررسی کنین.');
            }
          ]);
        }
      }
    ]
  });
})();

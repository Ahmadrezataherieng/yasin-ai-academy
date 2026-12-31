/* مرحلهٔ ۹ — چجوری کد می‌نویسه؟ */
(function () {
  'use strict';

  const STYLE = `
  .ch9-ide{display:grid;grid-template-columns:1.05fr .95fr;gap:14px;align-items:start}
  @media (max-width:820px){.ch9-ide{grid-template-columns:1fr}}
  .ch9-blocks{display:flex;flex-direction:column;gap:8px}
  .ch9-line{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px;border-radius:14px;
    background:var(--card-solid);border:1px solid var(--card-border);font-weight:700;font-size:.95rem}
  .ch9-line.loop-head{border-color:var(--accent2);background:color-mix(in srgb,var(--accent2) 14%,var(--card-solid))}
  .ch9-line.indent{margin-inline-start:18px;border-inline-start:4px solid var(--accent2)}
  .ch9-num{width:72px!important;padding:4px 8px!important;text-align:center;font-weight:800;border-radius:10px!important}
  .ch9-sel{width:auto!important;padding:4px 10px!important;border-radius:10px!important;font-weight:700}
  .ch9-codebox{background:#090e21;color:#e5eeff;border:1px solid var(--card-border);border-radius:16px;padding:12px 14px;
    font-family:ui-monospace,Consolas,'Courier New',monospace;direction:ltr;text-align:left;font-size:.86rem;line-height:1.68;
    overflow:auto;max-height:270px;white-space:pre;tab-size:2}
  .ch9-kw{color:#c792ea;font-weight:700}.ch9-fn{color:#82aaff}.ch9-str{color:#c3e88d}.ch9-numc{color:#f78c6c}.ch9-cm{color:#69799c}
  .ch9-dotcol{width:24px;height:24px;border-radius:50%;border:2px solid transparent;cursor:pointer;display:inline-block}
  .ch9-dotcol.on{border-color:#fff;box-shadow:0 0 0 2px var(--accent)}
  .ch9-split{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:stretch}
  @media (max-width:820px){.ch9-split{grid-template-columns:1fr}}
  .ch9-iframe-wrap{display:flex;flex-direction:column;gap:8px;background:var(--card-solid);border:2px solid var(--card-border);
    border-radius:18px;padding:10px;min-height:280px}
  .ch9-iframe{width:100%;height:245px;border:0;border-radius:12px;background:#0c1229}
  .ch9-thinking{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;
    background:color-mix(in srgb,var(--accent) 18%,var(--card-solid));border:1px solid var(--accent);font-weight:800}
  .ch9-var-chip{padding:6px 12px;border-radius:12px;border:2px solid var(--card-border);background:var(--chip);cursor:pointer;font-weight:700;font-size:.88rem}
  .ch9-var-chip.on{border-color:#3ddc84;background:color-mix(in srgb,#3ddc84 22%,var(--card-solid))}
  .ch9-bug-list{display:flex;flex-direction:column;gap:8px;margin:12px 0}
  .ch9-bug-line{display:flex;align-items:center;gap:10px;padding:11px 14px;border-radius:14px;border:2px solid var(--card-border);
    background:var(--card-solid);cursor:pointer;text-align:right;font-weight:700;transition:transform .15s,border-color .2s,background .2s}
  .ch9-bug-line:hover{transform:translateX(-4px);border-color:var(--accent)}
  .ch9-bug-line.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 15%,var(--card-solid))}
  .ch9-bug-line.found{border-color:var(--warn);background:color-mix(in srgb,var(--warn) 18%,var(--card-solid))}
  .ch9-bug-line.fixed{border-color:var(--good);background:color-mix(in srgb,var(--good) 18%,var(--card-solid))}
  .ch9-lnum{width:28px;height:28px;border-radius:8px;background:var(--chip);display:grid;place-items:center;font-size:.84rem;flex:none}
  .ch9-strike{text-decoration:line-through;opacity:.55;margin-inline-end:8px}
  .ch9-moth-card{display:grid;grid-template-columns:140px 1fr;gap:16px;align-items:center}
  @media (max-width:560px){.ch9-moth-card{grid-template-columns:1fr;text-align:center}}
  `;

  if (!document.getElementById('css-code')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-code', textContent: STYLE }));
  }

  /* ---------- Templates for Lesson 2 (Sandboxed AI Programmer) ---------- */
  const THEMES_APP = {
    neon: { name: 'نئونی ✨', bg: '#0c1026', accent: '#ff4791', accent2: '#38d9f5', text: '#ffffff' },
    sunny: { name: 'آفتابی ☀️', bg: '#fff5e4', accent: '#ff7a3d', accent2: '#22c3a6', text: '#2b2140' },
    galaxy: { name: 'کهکشانی 🌌', bg: '#150b36', accent: '#a78bfa', accent2: '#3ddc84', text: '#eef2ff' }
  };

  function buildSnippet(kind, themeKey, energy) {
    const th = THEMES_APP[themeKey] || THEMES_APP.neon;
    const big = energy === 'super';
    if (kind === 'colorbtn') {
      const colors = themeKey === 'sunny'
        ? "['#ff7a3d','#ff4f9a','#16b5a6','#ffb020','#5b8cff']"
        : "['#ff4791','#38d9f5','#3ddc84','#ffd166','#a78bfa']";
      const code = `<!doctype html>
<html><head><style>
body{margin:0;height:100vh;display:grid;place-items:center;
  background:${th.bg};color:${th.text};font-family:sans-serif;transition:background .35s}
button{border:0;border-radius:20px;padding:${big ? '20px 36px' : '14px 26px'};
  font-size:${big ? '22px' : '18px'};font-weight:bold;cursor:pointer;color:#fff;
  background:${th.accent};box-shadow:0 10px 25px rgba(0,0,0,.3);transition:transform .15s}
button:active{transform:scale(.92)}
#n{margin-top:12px;font-size:15px;opacity:.85;text-align:center}
</style></head><body>
<div>
  <button id="b">${big ? '🚀 بزن روم تا بترکونم!' : '🎨 رنگم رو عوض کن!'}</button>
  <div id="n">تعداد کلیک: 0</div>
</div>
<script>
const colors = ${colors};
let i = 0, count = 0;
const btn = document.getElementById('b');
const n = document.getElementById('n');
btn.onclick = () => {
  i = (i + 1) % colors.length;
  count++;
  btn.style.background = colors[i];
  btn.style.transform = 'scale(${big ? '1.14' : '1.06'})';
  setTimeout(() => btn.style.transform = 'scale(1)', 140);
  n.textContent = 'تعداد کلیک: ' + count + ' ✨';
};
</script></body></html>`;
      return code;
    }

    if (kind === 'stars') {
      const count = big ? 75 : 40;
      const code = `<!doctype html>
<html><head><style>
body{margin:0;overflow:hidden;background:${th.bg};font-family:sans-serif}
canvas{display:block;width:100vw;height:100vh;cursor:pointer}
.tip{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);
  color:${th.text};background:rgba(0,0,0,.35);padding:5px 12px;border-radius:99px;font-size:13px;pointer-events:none}
</style></head><body>
<canvas id="c"></canvas>
<div class="tip">✨ هرجا دوست داری کلیک کن تا شهاب‌سنگ بسازی!</div>
<script>
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W = cv.width = innerWidth, H = cv.height = innerHeight;
const stars = Array.from({length:${count}}, () => ({
  x: Math.random()*W, y: Math.random()*H, r: Math.random()*2.5+1,
  vy: Math.random()*${big ? 2.4 : 1.2} + 0.5, c: Math.random()>.5 ? '${th.accent}' : '${th.accent2}'
}));
const bursts = [];
cv.onclick = (e) => {
  for (let k=0; k<${big ? 18 : 10}; k++) {
    const a = Math.random()*6.28, s = Math.random()*4+1.5;
    bursts.push({x:e.clientX, y:e.clientY, vx:Math.cos(a)*s, vy:Math.sin(a)*s, life:40, c:k%2?'${th.accent}':'#ffd166'});
  }
};
function loop() {
  ctx.fillStyle = '${th.bg}33'; ctx.fillRect(0,0,W,H);
  for (const s of stars) {
    s.y += s.vy; if (s.y > H) { s.y = 0; s.x = Math.random()*W; }
    ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.28); ctx.fill();
  }
  for (let i=bursts.length-1; i>=0; i--) {
    const b = bursts[i]; b.x+=b.vx; b.y+=b.vy; b.life--;
    ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x,b.y,3,0,6.28); ctx.fill();
    if (b.life<=0) bursts.splice(i,1);
  }
  requestAnimationFrame(loop);
}
loop();
</script></body></html>`;
      return code;
    }

    if (kind === 'balloon') {
      const speed = big ? 2.3 : 1.3;
      const code = `<!doctype html>
<html><head><style>
body{margin:0;height:100vh;overflow:hidden;background:${th.bg};color:${th.text};font-family:sans-serif;user-select:none}
#hud{position:fixed;top:10px;right:12px;font-weight:bold;font-size:16px;background:rgba(0,0,0,.3);padding:5px 12px;border-radius:12px;color:#fff}
.bal{position:absolute;font-size:${big ? '46px' : '36px'};cursor:pointer;transition:transform .1s}
.bal:active{transform:scale(1.4)}
</style></head><body>
<div id="hud">🎈 امتیاز: 0</div>
<script>
let score = 0;
const hud = document.getElementById('hud');
const emojis = ['🎈','🎈','🎈','⭐'];
function spawn() {
  const b = document.createElement('div');
  b.className = 'bal';
  const isStar = Math.random() < 0.2;
  b.textContent = isStar ? '⭐' : '🎈';
  let x = Math.random() * (innerWidth - 50) + 10;
  let y = innerHeight + 20;
  b.style.left = x + 'px'; b.style.top = y + 'px';
  let popped = false;
  b.onpointerdown = () => {
    if (popped) return; popped = true;
    score += isStar ? 3 : 1;
    hud.textContent = '🎈 امتیاز: ' + score;
    b.textContent = '💥';
    setTimeout(() => b.remove(), 160);
  };
  document.body.appendChild(b);
  const t = setInterval(() => {
    if (popped) { clearInterval(t); return; }
    y -= ${speed} + Math.random()*1.2;
    b.style.top = y + 'px';
    if (y < -60) { clearInterval(t); b.remove(); }
  }, 24);
}
spawn(); spawn();
setInterval(spawn, ${big ? 650 : 950});
</script></body></html>`;
      return code;
    }

    // digital clock
    const code = `<!doctype html>
<html><head><style>
body{margin:0;height:100vh;display:grid;place-items:center;background:${th.bg};color:${th.text};font-family:monospace}
.box{text-align:center;padding:22px 30px;border-radius:22px;border:2px solid ${th.accent};
  box-shadow:0 0 30px ${th.accent}55;background:rgba(255,255,255,.06)}
#t{font-size:${big ? '44px' : '34px'};font-weight:900;color:${th.accent2};letter-spacing:2px}
#m{font-family:sans-serif;margin-top:8px;font-size:15px}
</style></head><body>
<div class="box">
  <div id="t">00:00:00</div>
  <div id="m">⏰ ساعتِ زندهٔ یاسین!</div>
</div>
<script>
function tick() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  document.getElementById('t').textContent =
    pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}
tick();
setInterval(tick, 1000);
</script></body></html>`;
    return code;
  }

  App.registerChapter({
    id: 'code',
    num: 9,
    color: '#3ddc84',
    emoji: '👨‍💻',
    cover: 'ch09.jpg',
    title: 'چجوری کد می‌نویسه؟',
    subtitle: 'زبان مخفی کامپیوترها، برنامه‌نویس هوشمند و شکار باگ!',
    intro: 'یاسین جان! یادته توی مرحلهٔ اول به رباتِ ساندویچ‌ساز دستور دادیم؟ حالا می‌خوایم یاد بگیریم <b>کُد (Code)</b> یعنی چی و چجوری هوش مصنوعی می‌تونه خودش برنامه و بازی بسازه! 💻🚀',
    lessons: [
      /* =====================================================
         درس ۱: کد یعنی چی؟ (Safe Mini-Language + Live JS)
         ===================================================== */
      {
        id: 'what-is-code',
        emoji: '📜',
        title: 'کد یعنی چی؟',
        desc: 'به زبان کامپیوتر دستور بده تا بیپ برات نقاشی بکشه!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Intro
            (el) => {
              el.append(kit.say('یاسین، تا حالا فکر کردی بازی‌هایی مثل ماینکرفت یا همین برنامه‌ای که الان جلوته چجوری کار می‌کنن؟ با <b>کُد (Code)</b>! 👨‍💻'));
              el.append(kit.say('کد مثل یه <b>دستور پختِ فوق‌العاده دقیق</b>ه که به زبونی نوشته شده که کامپیوتر می‌فهمه. کامپیوتر حدس نمی‌زنه — دقیقاً خط به خط هرچی بنویسی رو انجام می‌ده!'));
              el.append(kit.say('بیا به من دستور بده! هر عدد یا رنگی رو عوض کنی و دکمهٔ «اجرا» رو بزنی، من دقیقاً همون رو برات می‌کشم! 🤖✏️', { who: 'bip', mood: 'happy' }));
            },

            // 2. Interactive Safe Mini-Language Playground + Live JS Mirror
            (el, ctl) => {
              ctl.wait();
              const COLORS = [
                { name: 'صورتی', hex: '#ff5d8f' },
                { name: 'آبی فضایی', hex: '#2563eb' },
                { name: 'سبز نئونی', hex: '#10b981' },
                { name: 'نارنجی طلایی', hex: '#f59e0b' },
                { name: 'بنفش', hex: '#7c3aed' },
                { name: 'قرمز مرجانی', hex: '#ef4444' }
              ];
              const PRESETS = {
                square: { label: '🟦 مربع', color: '#2563eb', size: 5, rainbow: false, repeat: 4, steps: [{ op: 'forward', val: 95 }, { op: 'turn', val: 90 }] },
                star: { label: '⭐ ستاره', color: '#f59e0b', size: 5, rainbow: false, repeat: 5, steps: [{ op: 'forward', val: 110 }, { op: 'turn', val: 144 }] },
                flower: { label: '🌸 گلِ فضایی', color: '#ff5d8f', size: 4, rainbow: true, repeat: 12, steps: [{ op: 'forward', val: 70 }, { op: 'turn', val: 60 }, { op: 'forward', val: 45 }, { op: 'turn', val: 90 }] },
                spiral: { label: '🌀 مارپیچ', color: '#10b981', size: 4, rainbow: true, repeat: 16, steps: [{ op: 'forward', val: 65 }, { op: 'turn', val: 75 }] }
              };

              let prog = JSON.parse(JSON.stringify(PRESETS.square));
              let editedOrRan = 0;
              let unlocked = false;
              let stopDraw = null;

              const W = 320, H = 240;
              const cvObj = kit.canvas(W, H);
              const blocksBox = h('div', { class: 'ch9-blocks' });
              const jsBox = h('pre', { class: 'ch9-codebox' });
              const statusNote = h('div', { class: 'small muted center' }, '👇 عددها یا رنگ رو عوض کن و دکمهٔ «اجرا کن ▶» رو بزن!');

              // Safe DOM-based JS highlighter (no eval, no innerHTML with user strings)
              function renderJS() {
                jsBox.innerHTML = '';
                const add = (cls, txt) => jsBox.appendChild(cls ? h('span', { class: cls }, txt) : document.createTextNode(txt));
                add('ch9-cm', '// همین دستورها به زبان واقعی JavaScript:\n');
                add('ch9-fn', 'bip.color'); add(null, '('); add('ch9-str', `'${prog.color}'`); add(null, ');\n');
                add('ch9-fn', 'bip.size'); add(null, '('); add('ch9-numc', String(prog.size)); add(null, ');\n');
                if (prog.rainbow) { add('ch9-fn', 'bip.rainbow'); add(null, '('); add('ch9-kw', 'true'); add(null, ');\n'); }
                add('ch9-kw', 'for'); add(null, ' ('); add('ch9-kw', 'let'); add(null, ' i = '); add('ch9-numc', '0');
                add(null, '; i < '); add('ch9-numc', String(prog.repeat)); add(null, '; i++) {\n');
                prog.steps.forEach((st) => {
                  add(null, '  ');
                  add('ch9-fn', st.op === 'forward' ? 'bip.forward' : 'bip.turn');
                  add(null, '('); add('ch9-numc', String(st.val)); add(null, ');\n');
                });
                add(null, '}');
              }

              // Safe custom interpreter: converts prog -> array of drawing segments
              function compileProgram() {
                const segs = [];
                let x = W / 2, y = H / 2;
                let angle = -90; // start pointing up
                if (prog.repeat === 4 && prog.steps.length === 2 && prog.steps[1].val === 90) {
                  x = W / 2 - prog.steps[0].val / 2;
                  y = H / 2 + prog.steps[0].val / 2;
                } else if (prog.repeat === 5 && prog.steps[1] && prog.steps[1].val === 144) {
                  x = W / 2 - 50; y = H / 2 + 15; angle = 0;
                }
                const rep = kit.clamp(Math.round(prog.repeat), 1, 24);
                let stepIdx = 0;
                for (let r = 0; r < rep; r++) {
                  for (const st of prog.steps) {
                    const v = Number(st.val) || 0;
                    if (st.op === 'forward') {
                      const len = kit.clamp(v, 5, 160) * (prog.rainbow && rep > 12 ? (0.45 + (r / rep) * 0.85) : 1);
                      const rad = (angle * Math.PI) / 180;
                      const nx = x + Math.cos(rad) * len;
                      const ny = y + Math.sin(rad) * len;
                      const col = prog.rainbow ? COLORS[stepIdx % COLORS.length].hex : prog.color;
                      segs.push({ x1: x, y1: y, x2: nx, y2: ny, color: col, size: kit.clamp(prog.size, 1, 14), angle });
                      x = nx; y = ny; stepIdx++;
                    } else if (st.op === 'turn') {
                      angle += v;
                    }
                  }
                }
                return { segs, startX: segs[0] ? segs[0].x1 : W / 2, startY: segs[0] ? segs[0].y1 : H / 2 };
              }

              function drawBipCursor(ctx, x, y, angle) {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(((angle + 90) * Math.PI) / 180);
                // Little circular robot head with contrast outline for all themes
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#5b8cff';
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(0, 0, 10, 0, 6.28); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#182152';
                ctx.beginPath(); ctx.arc(0, -1, 7, 0, 6.28); ctx.fill();
                ctx.fillStyle = '#5cf2ff';
                ctx.beginPath(); ctx.arc(-3, -2, 2, 0, 6.28); ctx.arc(3, -2, 2, 0, 6.28); ctx.fill();
                ctx.restore();
              }

              function runProgram(withReward) {
                if (stopDraw) { stopDraw(); stopDraw = null; }
                const { segs, startX, startY } = compileProgram();
                const ctx = cvObj.ctx;
                let cur = 0, t = 0;

                if (!segs.length) {
                  ctx.clearRect(0, 0, W, H);
                  drawBipCursor(ctx, startX, startY, -90);
                  return;
                }

                const speed = Math.max(3.5, segs.length * 0.45);
                stopDraw = kit.loop((dt) => {
                  t += dt * speed;
                  while (t >= 1 && cur < segs.length) {
                    t -= 1; cur++;
                    if (cur % 2 === 0) kit.sound('tick');
                  }
                  ctx.clearRect(0, 0, W, H);
                  // Subtle grid
                  ctx.strokeStyle = 'rgba(150,170,255,0.09)';
                  ctx.lineWidth = 1;
                  for (let gx = 0; gx < W; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
                  for (let gy = 0; gy < H; gy += 32) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

                  // Completed segments
                  ctx.lineCap = 'round';
                  for (let i = 0; i < Math.min(cur, segs.length); i++) {
                    const s = segs[i];
                    ctx.strokeStyle = s.color; ctx.lineWidth = s.size;
                    ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
                  }
                  if (cur < segs.length) {
                    const s = segs[cur];
                    const px = kit.lerp(s.x1, s.x2, t);
                    const py = kit.lerp(s.y1, s.y2, t);
                    ctx.strokeStyle = s.color; ctx.lineWidth = s.size;
                    ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(px, py); ctx.stroke();
                    drawBipCursor(ctx, px, py, s.angle);
                  } else {
                    const last = segs[segs.length - 1];
                    drawBipCursor(ctx, last.x2, last.y2, last.angle);
                    kit.sound('magic');
                    if (withReward) {
                      editedOrRan++;
                      statusNote.textContent = `✨ بیپ ${fa(segs.length)} خط کشید! باز هم عددها رو عوض کن و ببین چی درمیاد!`;
                      if (editedOrRan >= 1 && !unlocked) {
                        unlocked = true;
                        kit.xp(12, cvObj.cv);
                        kit.toast('👨‍💻 ایول برنامه‌نویس! اولین کدهات رو اجرا کردی!');
                        ctl.unlock();
                      }
                    }
                    stopDraw = null;
                    return false;
                  }
                });
              }

              function renderBlocks() {
                blocksBox.innerHTML = '';

                // Line 1: Color + Rainbow
                const colorDots = COLORS.map((c) => {
                  const d = h('button', {
                    class: 'ch9-dotcol' + (prog.color === c.hex && !prog.rainbow ? ' on' : ''),
                    style: `background:${c.hex}`,
                    title: c.name
                  });
                  d.onclick = () => { prog.color = c.hex; prog.rainbow = false; renderBlocks(); renderJS(); kit.sound('click'); };
                  return d;
                });
                const rbBtn = kit.btn(prog.rainbow ? '🌈 رنگین‌کمون: روشن' : '🌈 رنگین‌کمون', () => {
                  prog.rainbow = !prog.rainbow; renderBlocks(); renderJS();
                }, 'ghost small' + (prog.rainbow ? ' active' : ''));
                blocksBox.append(h('div', { class: 'ch9-line' }, h('span', {}, '🎨 رنگ قلم:'), colorDots, rbBtn));

                // Line 2: Pen size
                const sizeInp = h('input', { type: 'number', class: 'ch9-num', min: 1, max: 14, value: prog.size });
                sizeInp.oninput = () => { prog.size = kit.clamp(+sizeInp.value || 4, 1, 14); renderJS(); };
                blocksBox.append(h('div', { class: 'ch9-line' }, h('span', {}, '✏️ ضخامت قلم:'), sizeInp));

                // Line 3: Repeat loop header
                const repInp = h('input', { type: 'number', class: 'ch9-num', min: 1, max: 24, value: prog.repeat });
                repInp.oninput = () => { prog.repeat = kit.clamp(+repInp.value || 1, 1, 24); renderJS(); };
                blocksBox.append(h('div', { class: 'ch9-line loop-head' }, h('span', {}, '🔁 تکرار کن'), repInp, h('span', {}, 'بار:')));

                // Indented loop steps
                prog.steps.forEach((st, idx) => {
                  const sel = h('select', { class: 'ch9-sel' },
                    h('option', { value: 'forward', selected: st.op === 'forward' }, '➡️ جلو برو (قدم)'),
                    h('option', { value: 'turn', selected: st.op === 'turn' }, '↪️ بچرخ (درجه)'));
                  sel.onchange = () => { st.op = sel.value; renderJS(); kit.sound('click'); };
                  const num = h('input', { type: 'number', class: 'ch9-num', min: 5, max: 360, value: st.val });
                  num.oninput = () => { st.val = kit.clamp(+num.value || 10, 1, 360); renderJS(); };
                  const del = prog.steps.length > 1
                    ? kit.btn('✖', () => { prog.steps.splice(idx, 1); renderBlocks(); renderJS(); }, 'ghost small')
                    : null;
                  blocksBox.append(h('div', { class: 'ch9-line indent' }, sel, num, del));
                });

                if (prog.steps.length < 5) {
                  blocksBox.append(kit.btn('+ اضافه کردن دستور جدید', () => {
                    prog.steps.push({ op: prog.steps.length % 2 === 0 ? 'forward' : 'turn', val: prog.steps.length % 2 === 0 ? 50 : 60 });
                    renderBlocks(); renderJS();
                  }, 'ghost small'));
                }
              }

              const presetRow = h('div', { class: 'row center', style: 'margin-bottom:10px' }, Object.keys(PRESETS).map((k) =>
                kit.btn(PRESETS[k].label, () => {
                  prog = JSON.parse(JSON.stringify(PRESETS[k]));
                  renderBlocks(); renderJS(); runProgram(true);
                }, 'ghost small')
              ));

              const runBtn = kit.btn('▶ اجرا کن!', () => runProgram(true), 'good big');

              renderBlocks();
              renderJS();
              runProgram(false);

              el.append(
                h('div', { class: 'widget' },
                  h('div', { class: 'small muted center', style: 'margin-bottom:6px' }, 'نمونه‌های آماده (یا خودت عددها رو تغییر بده!):'),
                  presetRow,
                  h('div', { class: 'ch9-ide' },
                    h('div', { class: 'stack' },
                      h('b', {}, '🧩 دستورهای تو (به فارسی):'),
                      blocksBox,
                      h('div', { class: 'row center' }, runBtn)),
                    h('div', { class: 'stack' },
                      h('b', {}, '🎨 نقاشیِ بیپ:'),
                      cvObj.cv,
                      h('b', {}, '💻 همون کد به زبان واقعی JavaScript:'),
                      jsBox)),
                  statusNote)
              );
              kit.teacher(el, 'به یاسین چالش بده: «می‌تونی عدد تکرار رو بذاری ۳ و چرخش رو بذاری ۱۲۰ تا مثلث بکشه؟» یا «اگه چرخش رو بذاری ۱۴۴ و تکرار رو ۵ چی می‌کشه؟» (ستاره!)');
            },

            // 3. Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('آفرین یاسین! دیدی هر عددی رو عوض می‌کنی، نقاشیِ بیپ فوری عوض می‌شه؟ یه سوال کوتاه از برنامه‌نویسی! 🎯'));
              kit.quizSet(el, [
                {
                  emoji: '📐',
                  q: 'اگه به بیپ بگیم ۳ بار تکرار کن: «جلو برو ۹۰» و «بچرخ ۱۲۰ درجه»، چه شکلی می‌کشه؟',
                  options: ['یه دایره', 'یه مثلث', 'یه خط صاف'],
                  answer: 1,
                  explain: 'دمت گرم مهندس! ۳ تا ضلع با چرخش ۱۲۰ درجه یه مثلث کامل می‌سازه!',
                  hint: '۳ تا ضلع داره — کدوم شکل ۳ ضلع داره؟'
                },
                {
                  emoji: '📜',
                  q: 'کُد (Code) دقیقاً یعنی چی؟',
                  options: [
                    'دستورهای دقیق و مرحله‌به‌مرحله به زبانی که کامپیوتر می‌فهمه',
                    'رمز وای‌فای خونه',
                    'فقط نقاشی‌های رنگی'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! کد مثل یه دستور پختِ دقیقه که به کامپیوتر می‌گه دقیقاً چیکار کنه.',
                  hint: 'توی اول درس، کد رو به چی تشبیه کردیم؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۲: هوش مصنوعی برنامه‌نویس (Typed Code + Sandboxed iframe)
         ===================================================== */
      {
        id: 'ai-programmer',
        emoji: '🤖',
        title: 'هوش مصنوعی برنامه‌نویس',
        desc: 'فقط به فارسی بگو چی می‌خوای، هوش مصنوعی کدش رو می‌نویسه و زنده اجرا می‌شه!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Intro
            (el) => {
              el.append(kit.say('یاسین! یادته توی مرحلهٔ ۷ دیدیم هوش مصنوعی با خوندن میلیون‌ها کتاب و متن یاد گرفت <b>کلمهٔ بعدی</b> رو حدس بزنه؟'));
              el.append(kit.say('حالا حدس بزن چی شده! بهش <b>میلیون‌ها فایل کُدِ واقعی</b> هم نشون دادن! پس دقیقاً همون‌طوری که جمله می‌سازه، یاد گرفته <b>تیکه‌های کد (Code Tokens)</b> رو هم پشت سر هم بنویسه! 🤯💻'));
            },

            // 2. Interactive AI Code Generator + Sandboxed Live Preview
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('اینجا یه شبیه‌سازِ هوش مصنوعی برنامه‌نویس داریم! یکی از درخواست‌ها رو انتخاب کن، ببین چطور فکر می‌کنه، کد واقعی می‌نویسه و همون لحظه <b>زنده توی کادر کنارش کار می‌کنه</b>! 👇'));

              const REQUESTS = [
                { id: 'colorbtn', emoji: '🎨', title: 'یه دکمه بساز که رنگش عوض شه' },
                { id: 'stars', emoji: '🌠', title: 'یه ستاره‌بارون بساز' },
                { id: 'balloon', emoji: '🎈', title: 'یه بازی کلیک روی بادکنک' },
                { id: 'clock', emoji: '⏰', title: 'یه ساعت دیجیتال بساز' }
              ];

              let curReq = null;
              let curTheme = 'neon';
              let curEnergy = 'normal';
              let typeTimer = null;
              let thinkTimer = null;
              let builtCount = 0;
              let unlocked = false;

              const statusRow = h('div', { class: 'row', style: 'justify-content:space-between;min-height:40px' });
              const codeOut = h('pre', { class: 'ch9-codebox', style: 'min-height:245px' }, '// روی یکی از کارت‌های بالا کلیک کن تا هوش مصنوعی برات کد بنویسه!');
              const iframe = h('iframe', {
                class: 'ch9-iframe',
                sandbox: 'allow-scripts',
                title: 'پیش‌نمایش زندهٔ برنامه'
              });
              const previewStatus = h('div', { class: 'small muted center' }, '🖥️ وقتی کد تموم شه، اینجا زنده اجرا می‌شه!');
              const skipBtn = kit.btn('⏩ سریع‌تر بنویس!', () => {}, 'ghost small');
              skipBtn.style.display = 'none';

              function stopTimers() {
                if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
                if (thinkTimer) { clearTimeout(thinkTimer); thinkTimer = null; }
              }

              function generate(reqId) {
                stopTimers();
                curReq = reqId;
                const fullCode = buildSnippet(reqId, curTheme, curEnergy);

                reqTiles.forEach((t) => t.el.classList.toggle('selected', t.id === reqId));
                statusRow.innerHTML = '';
                statusRow.append(h('div', { class: 'ch9-thinking pop-in' }, '🧠 هوش مصنوعی داره فکر می‌کنه...'));
                codeOut.textContent = '// در حال طراحی برنامه...';
                iframe.srcdoc = '<!doctype html><html><body style="margin:0;height:100vh;display:grid;place-items:center;background:#0c1229;color:#a8b3e6;font-family:sans-serif">⏳ در حال نوشتن کد...</body></html>';
                previewStatus.textContent = '⏳ صبر کن کدش تموم شه...';
                skipBtn.style.display = 'none';
                kit.sound('magic');

                const finishTyping = () => {
                  stopTimers();
                  codeOut.textContent = fullCode;
                  codeOut.scrollTop = codeOut.scrollHeight;
                  iframe.srcdoc = fullCode;
                  skipBtn.style.display = 'none';
                  statusRow.innerHTML = '';
                  statusRow.append(h('span', { class: 'pill good' }, '✅ کد آماده شد و زنده اجرا شد! امتحانش کن 👇'));
                  previewStatus.textContent = '🎮 بزن روش و با برنامه‌ای که ساخته شد بازی کن!';
                  kit.sound('good');
                  builtCount++;
                  if (builtCount >= 2 && !unlocked) {
                    unlocked = true;
                    kit.xp(15, iframe);
                    kit.toast('🚀 ایول! دیدی چطور با عوض کردن درخواست، کد هم عوض می‌شه!');
                    ctl.unlock();
                  }
                };

                skipBtn.onclick = finishTyping;

                thinkTimer = kit.timeout(() => {
                  statusRow.innerHTML = '';
                  statusRow.append(h('span', { class: 'pill' }, '⌨️ در حال تایپ کردن کد...'), skipBtn);
                  skipBtn.style.display = 'inline-flex';
                  let pos = 0;
                  codeOut.textContent = '';
                  typeTimer = kit.interval(() => {
                    pos = Math.min(fullCode.length, pos + 22);
                    codeOut.textContent = fullCode.slice(0, pos);
                    codeOut.scrollTop = codeOut.scrollHeight;
                    if (pos % 66 === 0) kit.sound('tick');
                    if (pos >= fullCode.length) finishTyping();
                  }, 24);
                }, 650);
              }

              const reqTiles = REQUESTS.map((r) => {
                const tile = h('div', { class: 'tile' },
                  h('span', { class: 'big-emoji', style: 'font-size:2.1rem' }, r.emoji),
                  h('b', { style: 'font-size:.94rem;display:block' }, r.title));
                tile.onclick = () => generate(r.id);
                return { id: r.id, el: tile };
              });

              // Variation controls ("تغییر درخواست")
              const themeChips = Object.keys(THEMES_APP).map((k) => {
                const b = h('button', { class: 'ch9-var-chip' + (k === curTheme ? ' on' : '') }, THEMES_APP[k].name);
                b.onclick = () => {
                  curTheme = k;
                  themeChips.forEach((x) => x.el.classList.toggle('on', x.k === k));
                  kit.sound('click');
                  generate(curReq || 'colorbtn');
                };
                return { k, el: b };
              });

              const energyChips = [
                { k: 'normal', label: '🙂 معمولی' },
                { k: 'super', label: '⚡ بزرگ و پرانرژی' }
              ].map((e) => {
                const b = h('button', { class: 'ch9-var-chip' + (e.k === curEnergy ? ' on' : '') }, e.label);
                b.onclick = () => {
                  curEnergy = e.k;
                  energyChips.forEach((x) => x.el.classList.toggle('on', x.k === e.k));
                  kit.sound('click');
                  generate(curReq || 'colorbtn');
                };
                return { k: e.k, el: b };
              });

              el.append(
                h('div', { class: 'widget stack' },
                  h('div', { class: 'grid4' }, reqTiles.map((t) => t.el)),
                  h('div', { class: 'row', style: 'gap:8px;padding:10px 12px;border-radius:14px;background:var(--chip)' },
                    h('b', { class: 'small' }, '🎛️ تغییر درخواست (رنگ و حال‌وهوا):'),
                    themeChips.map((x) => x.el),
                    energyChips.map((x) => x.el)),
                  statusRow,
                  h('div', { class: 'ch9-split' },
                    h('div', { class: 'stack' }, h('b', { class: 'small' }, '💻 کدی که هوش مصنوعی نوشت:'), codeOut),
                    h('div', { class: 'ch9-iframe-wrap' }, h('b', { class: 'small' }, '✨ پیش‌نمایش زنده (می‌تونی کلیک کنی!):'), iframe, previewStatus)),
                  h('div', { class: 'small muted center' }, '💡 حداقل ۲ برنامه بساز (یا رنگش رو عوض کن و دوباره بساز) تا بریم ادامه!'))
              );
              kit.teacher(el, 'بعد از اینکه یاسین مثلاً «بازی کلیک روی بادکنک» رو ساخت، ازش بخواه دکمهٔ «بزرگ و پرانرژی» یا «آفتابی» رو بزنه تا ببینه چطور با تغییر کوچیک توی درخواست، خط‌های کد تغییر می‌کنن!');
            },

            // 3. How it works + Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('باحال بود نه؟ 😍 هوش مصنوعی برای کدنویسی هم دقیقاً مثل متن‌نویسی <b>توکن به توکن</b> پیش‌بینی می‌کنه: بعد از <span class="mono">&lt;button</span> حدس می‌زنه <span class="mono">onclick=</span> بیاد!'));
              kit.quizSet(el, [
                {
                  emoji: '🤖',
                  q: 'هوش مصنوعی چجوری یاد گرفته برنامه و بازی کدنویسی کنه؟',
                  options: [
                    'با خوندن میلیون‌ها نمونه کد واقعی و تمرینِ حدس زدن تیکهٔ بعدی کد',
                    'یه برنامه‌نویس مخفی توی کامپیوتر قایم شده و سریع تایپ می‌کنه',
                    'فقط یه بازی بلده و همون رو تکرار می‌کنه'
                  ],
                  answer: 0,
                  explain: 'ایول! دقیقاً مثل متن، با دیدن میلیون‌ها نمونه کد، الگوهای برنامه‌نویسی رو یاد گرفته.',
                  hint: 'توی اول این درس، کدنویسی هوش مصنوعی رو به کدوم مرحلهٔ قبلی ربط دادیم؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۳: شکار باگ (1947 Moth + Bug Hunt + AI Fix + tryReal)
         ===================================================== */
      {
        id: 'bugs',
        emoji: '🐛',
        title: 'شکار باگ',
        desc: 'چرا به اشتباه توی کد می‌گن «حشره»؟ و چجوری پیداش کنیم؟',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Real 1947 Moth Story
            (el) => {
              el.append(kit.say('یاسین! می‌دونی چرا برنامه‌نویسا به اشتباه توی کد می‌گن <b>«باگ» (Bug یعنی حشره)</b>؟ این یه داستان کاملاً واقعیه! 🦋'));
              el.append(
                h('div', { class: 'card ch9-moth-card' },
                  h('div', {
                    html: `<svg viewBox="0 0 140 120" style="width:100%;max-width:140px;border-radius:14px;background:#1e1b3a;border:1px solid var(--card-border)">
                      <rect x="18" y="18" width="104" height="84" rx="10" fill="#2e2a54" stroke="#ffd166" stroke-width="2"/>
                      <line x1="35" y1="60" x2="105" y2="60" stroke="#9aa8cc" stroke-width="5"/>
                      <circle cx="48" cy="60" r="7" fill="#ffd166"/><circle cx="92" cy="60" r="7" fill="#ffd166"/>
                      <ellipse cx="70" cy="56" rx="7" ry="13" fill="#ff9f1c"/>
                      <ellipse cx="56" cy="54" rx="14" ry="9" fill="#ffd166" opacity=".88" transform="rotate(-20 56 54)"/>
                      <ellipse cx="84" cy="54" rx="14" ry="9" fill="#ffd166" opacity=".88" transform="rotate(20 84 54)"/>
                      <text x="70" y="94" text-anchor="middle" fill="#eef2ff" font-size="11" font-weight="bold">سال ۱۹۴۷ • 🦋</text>
                    </svg>`
                  }),
                  h('div', {},
                    h('h3', { style: 'margin-top:0' }, '🦋 داستان واقعیِ پروانهٔ سال ۱۹۴۷!'),
                    h('p', { html: 'سال ۱۹۴۷ یه کامپیوتر غول‌پیکر به اندازهٔ یه اتاقِ کامل یهو از کار افتاد! مهندسا درِ کامپیوتر رو باز کردن و دیدن یه <b>پروانهٔ واقعی</b> رفته بین کلیدهاش گیر کرده! پروانه رو چسبوندن توی دفترچه گزارش و نوشتن: <b>«اولین باگِ واقعی پیدا شد!»</b>' })))
              );
              el.append(kit.say('از اون موقع به بعد، به هر اشتباهی توی برنامه می‌گن <b>باگ</b>، و به پیدا کردن و درست کردنش می‌گن <b>دیباگ (شکار باگ)</b>! 🐛🔍', { who: 'bip', mood: 'think' }));
            },

            // 2. Interactive Bug Hunt Game (4 Puzzles + Ask AI Fix Animation)
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('آماده‌ای شکارچی باگ بشی؟ توی هر کدوم از این ۴ تا برنامه، <b>فقط یه خط اشتباه (باگ)</b> داره! روی خطِ اشتباه کلیک کن و بعد ببین هوش مصنوعی چجوری کمکت می‌کنه درستش کنی! 👇'));

              const PUZZLES = [
                {
                  title: 'مرحلهٔ ۱: رباتِ مسواک‌زن 🪥',
                  goal: 'هدف: ربات باید درست و تمیز مسواک بزنه.',
                  lines: [
                    '۱. مسواک رو بردار',
                    '۲. دهنت رو آب بکش و تموم!',
                    '۳. خمیردندون بزن روی مسواک',
                    '۴. دو دقیقه دندون‌ها رو مسواک بزن'
                  ],
                  bugIdx: 1,
                  fixedLine: '۲. خمیردندون رو بزن روی مسواک (آب کشیدن باید آخر از همه باشه!)',
                  aiExplain: '🤖 هوش مصنوعی: «آها! ترتیب خط‌ها اشتباه بود! ربات قبل از اینکه اصلاً مسواک بزنه دهنش رو شست! آب کشیدن باید بیاد آخرِ کار.»'
                },
                {
                  title: 'مرحلهٔ ۲: مربعِ کج‌وکوله 🟦',
                  goal: 'هدف: بیپ باید یه مربعِ صاف با زاویهٔ ۹۰ درجه بکشه.',
                  lines: [
                    'bip.color("blue")',
                    'تکرار کن ۴ بار:',
                    '   bip.forward(80)',
                    '   bip.turn(45)'
                  ],
                  bugIdx: 3,
                  fixedLine: '   bip.turn(90)   // زاویهٔ مربع ۹۰ درجه‌ست!',
                  aiExplain: '🤖 هوش مصنوعی: «باگِ عدد پیدا شد! با ۴۵ درجه مربع نمی‌شه، یه شکل باز و کج می‌شه. باید ۴۵ رو کنیم ۹۰!»'
                },
                {
                  title: 'مرحلهٔ ۳: امتیاز بازی فوتبال ⚽',
                  goal: 'هدف: هر وقت یاسین گل زد، ۱ امتیاز بهش اضافه شه.',
                  lines: [
                    'score = 0',
                    'وقتی توپ رفت توی گل:',
                    '   score = score - 1',
                    '   پخش صدای تشویق 👏'
                  ],
                  bugIdx: 2,
                  fixedLine: '   score = score + 1   // گل زدی! امتیاز اضافه شه ⚽',
                  aiExplain: '🤖 هوش مصنوعی: «ای وای! علامت منفی (-) گذاشته بودیم! هرچی گل می‌زدی امتیازت کم می‌شد! کردم + تا امتیازت بره بالا.»'
                },
                {
                  title: 'مرحلهٔ ۴: پرتاب سفینهٔ فضایی 🚀',
                  goal: 'هدف: سفینه با ایمنی کامل بره به فضا.',
                  lines: [
                    '۱. کلاه فضانوردی رو بپوش',
                    '۲. درِ سفینه رو باز بذار و پرواز کن!',
                    '۳. شمارش معکوس: ۳، ۲، ۱',
                    '۴. موتورها رو روشن کن'
                  ],
                  bugIdx: 1,
                  fixedLine: '۲. درِ سفینه رو محکم ببند و قفل کن! 🔒',
                  aiExplain: '🤖 هوش مصنوعی: «خطر فضایی! توی فضا که هوا نیست، نباید درِ سفینه باز باشه! درستش کردم تا در محکم بسته شه.»'
                }
              ];

              let cur = 0;
              let foundBug = false;
              let fixedBug = false;
              const holder = h('div', { class: 'widget stack' });
              const header = h('div', { class: 'row', style: 'justify-content:space-between' });
              const body = h('div');
              holder.append(header, body);

              function renderPuzzle() {
                foundBug = false; fixedBug = false;
                header.innerHTML = '';
                header.append(
                  h('span', { class: 'pill' }, `شکار باگ ${fa(cur + 1)} از ${fa(PUZZLES.length)}`),
                  h('span', { class: 'pill good' }, `باگ‌های شکارشده: ${fa(cur)} 🐛`)
                );

                if (cur >= PUZZLES.length) {
                  body.innerHTML = '';
                  body.append(
                    h('div', { class: 'card center pop-in', style: 'border:2px solid var(--good)' },
                      h('div', { class: 'big-emoji' }, '🐛🏆'),
                      h('h2', {}, 'همهٔ ۴ تا باگ رو شکار کردی یاسین!'),
                      h('p', { html: 'تو الان یه <b>شکارچی باگِ حرفه‌ای</b> شدی! یادت باشه: حتی هوش مصنوعی هم گاهی باگ می‌ذاره، پس همیشه برنامه‌هات رو <b>تست کن</b>!' }))
                  );
                  kit.sound('win');
                  kit.confetti(80);
                  ctl.unlock();
                  return;
                }

                const p = PUZZLES[cur];
                const fb = h('div');
                const actions = h('div', { class: 'row center' });
                const list = h('div', { class: 'ch9-bug-list' });
                const lineEls = [];

                p.lines.forEach((txt, idx) => {
                  const rowBtn = h('button', { class: 'ch9-bug-line' },
                    h('span', { class: 'ch9-lnum' }, fa(idx + 1)),
                    h('span', { class: 'ch9-ltxt' }, txt));
                  rowBtn.onclick = () => {
                    if (foundBug) return;
                    if (idx === p.bugIdx) {
                      foundBug = true;
                      rowBtn.classList.add('found');
                      kit.sound('good');
                      kit.xp(10, rowBtn);
                      fb.innerHTML = '';
                      fb.append(h('div', { class: 'note good pop-in' }, '🎯 ایول! دقیقاً مچ باگ رو گرفتی! حالا دکمهٔ پایین رو بزن تا از هوش مصنوعی بخوایم توضیح بده و درستش کنه!'));
                      showAiBtn();
                    } else {
                      rowBtn.classList.add('wrong', 'shake');
                      kit.sound('bad');
                      kit.timeout(() => rowBtn.classList.remove('shake'), 450);
                      fb.innerHTML = '';
                      fb.append(h('div', { class: 'note warn pop-in' }, '🤔 این خط که سالمه! یه بار دیگه با دقت خط‌ها رو بخون ببین کدوم یکی کار رو خراب می‌کنه!'));
                    }
                  };
                  lineEls.push(rowBtn);
                  list.append(rowBtn);
                });

                function showAiBtn() {
                  actions.innerHTML = '';
                  const askAiBtn = kit.btn('🤖 از هوش مصنوعی بپرس چجوری درستش کنه!', () => {
                    if (fixedBug) return;
                    fixedBug = true;
                    askAiBtn.disabled = true;
                    kit.sound('magic');
                    fb.innerHTML = '';
                    fb.append(h('div', { class: 'ch9-thinking pop-in' }, '🤖 هوش مصنوعی داره خطِ باگ‌دار رو تعمیر می‌کنه...'));
                    kit.timeout(() => {
                      const target = lineEls[p.bugIdx];
                      target.classList.remove('found');
                      target.classList.add('fixed', 'pop-in');
                      const txtEl = target.querySelector('.ch9-ltxt');
                      txtEl.innerHTML = '';
                      txtEl.append(
                        h('span', { class: 'ch9-strike' }, p.lines[p.bugIdx]),
                        h('span', {}, ' ✅ ' + p.fixedLine)
                      );
                      fb.innerHTML = '';
                      fb.append(h('div', { class: 'note good pop-in' }, p.aiExplain));
                      kit.sound('pop');
                      actions.innerHTML = '';
                      actions.append(kit.btn(cur === PUZZLES.length - 1 ? '🏆 گرفتن جایزهٔ شکارچی باگ!' : 'باگِ بعدی ←', () => {
                        cur++; renderPuzzle();
                      }, 'primary'));
                    }, 650);
                  }, 'primary');
                  actions.append(askAiBtn);
                }

                body.innerHTML = '';
                body.append(
                  h('div', { class: 'pop-in' },
                    h('h3', { style: 'margin:0 0 4px' }, p.title),
                    h('div', { class: 'small muted' }, p.goal),
                    list,
                    fb,
                    actions)
                );
              }

              renderPuzzle();
              el.append(holder);
              kit.teacher(el, 'توی هر مرحله از یاسین بخواه خط‌ها رو بلند بخونه و خودش حدس بزنه اگه ربات اینا رو دقیق اجرا کنه چه اتفاق خنده‌داری می‌افته!');
            },

            // 3. Crucial takeaway + Try Real (Gemini Canvas / AI Studio Build) + Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('یه نکتهٔ خیلی مهم یاسین: <b>هوش مصنوعی هم گاهی باگ درست می‌کنه!</b> 🤯 برای همین یه برنامه‌نویس باهوش هیچ‌وقت کد رو چشم‌بسته قبول نمی‌کنه — اول <b>تستش می‌کنه</b>، و اگه باگ داشت به هوش مصنوعی می‌گه: «فلان جاش خراب کار می‌کنه، بیا درستش کنیم!»'));

              kit.tryReal(el, {
                name: 'Gemini Canvas یا Google AI Studio (بخش Build)',
                emoji: '🎮💻',
                url: 'https://gemini.google.com',
                what: 'می‌تونیم همین الان با هوش مصنوعی واقعی یه مینی‌بازی مخصوصِ خود یاسین بسازیم و با هم بازی کنیم!',
                steps: [
                  'احمدرضا روی لپ‌تاپش <b>Gemini</b> (حالت <b>Canvas</b>) یا سایت <b>aistudio.google.com</b> (بخش <b>Build</b>) رو باز می‌کنه.',
                  'این پرامپت فارسی رو دقیقاً تایپ یا کپی کنین:<br><b>«یه بازی ساده و رنگارنگ بساز که توش یه گربهٔ فضایی با کلیدهای جهت‌نما حرکت کنه، ستاره‌ها رو جمع کنه و امتیاز بگیره، و وقتی به شهاب‌سنگ خورد بگه دوباره امتحان کن!»</b>',
                  'وقتی بازی ساخته شد، یاسین تستش کنه! اگه یه چیزی جالب نبود (مثلاً سرعت گربه کم بود)، به Gemini بگین: «سرعت گربه رو بیشتر کن و صدا بذار!»'
                ],
                tip: 'اگه توی بازی یه باگ کوچیک بود، اتفاقاً عالیه! همون لحظه به یاسین نشون بده چجوری به هوش مصنوعی می‌گیم باگ رو رفع کنه.'
              });

              kit.quizSet(el, [
                {
                  emoji: '🐛',
                  q: 'وقتی هوش مصنوعی برامون یه بازی یا برنامه می‌سازه، مهم‌ترین کاری که ما باید بکنیم چیه؟',
                  options: [
                    'اصلاً امتحانش نکنیم چون هوش مصنوعی هیچ‌وقت اشتباه نمی‌کنه',
                    'حتماً اجرا و تستش کنیم تا اگه باگ داشت پیداش کنیم و درستش کنیم',
                    'کامپیوتر رو خاموش کنیم'
                  ],
                  answer: 1,
                  explain: 'آفرین برنامه‌نویس! هوش مصنوعی کمکِ فوق‌العاده‌ایه، ولی تست کردن همیشه وظیفهٔ ماست!',
                  hint: 'آیا هوش مصنوعی هم ممکنه توی کد باگ بذاره؟'
                }
              ], () => ctl.unlock());
              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 می‌خوای همین الان بازی زنده بسازی و کدش رو تغییر بدی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو کدنویسی می‌تونی بازی واقعی بسازی، تنظیماتش رو عوض کنی و ایجنت اجرا کنی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/code' }, '🔬 ساخت بازی زنده و اجرای ایجنت در استودیو')
              ));
            }
          ]);
        }
      }
    ]
  });
})();

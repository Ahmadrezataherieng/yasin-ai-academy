/* =========================================================
   مرحلهٔ ۱ — کامپیوتر واقعاً چیه؟ (v2)
   درس‌ها: what • binary • pixels • algorithm
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  /* --- Lesson 1: Parts, IPO & Hidden Computers --- */
  .ch1-parts-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
  @media(max-width:740px){.ch1-parts-grid{grid-template-columns:1fr}}
  .ch1-part-card{display:flex;flex-direction:column;gap:8px;cursor:pointer;text-align:center;padding:16px}
  .ch1-part-demo{
    min-height:66px;border-radius:14px;background:var(--chip);border:1.5px solid var(--card-border);
    padding:8px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:.9rem
  }
  .ch1-ipo-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:14px}
  .ch1-ipo-chip{
    display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:14px;
    border:1.5px solid var(--card-border);background:var(--chip);cursor:pointer;font-weight:800;
    transition:transform .16s var(--ease),border-color .2s,background .2s
  }
  .ch1-ipo-chip:hover{transform:translateY(-2px);border-color:var(--accent);background:var(--card-solid)}
  .ch1-ipo-chip.used{border-color:var(--good);background:color-mix(in srgb,var(--good) 14%,var(--card-solid))}
  .ch1-ipo-stage{
    display:grid;grid-template-columns:1fr auto 1.15fr auto 1fr;gap:10px;align-items:center;
    padding:16px;border-radius:20px;background:var(--chip);border:1.5px solid var(--card-border)
  }
  @media(max-width:720px){.ch1-ipo-stage{grid-template-columns:1fr}.ch1-ipo-arrow{transform:rotate(90deg)}}
  .ch1-ipo-box{
    min-height:118px;border-radius:18px;padding:12px;display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:5px;text-align:center;background:var(--card-solid);border:2px dashed var(--card-border);
    transition:border-color .25s,box-shadow .25s,transform .25s
  }
  .ch1-ipo-box.active{border-style:solid;border-color:var(--accent);box-shadow:var(--glow);transform:scale(1.03)}
  .ch1-ipo-box.done{border-style:solid;border-color:var(--good);background:color-mix(in srgb,var(--good) 10%,var(--card-solid))}
  .ch1-ipo-core{border-style:solid;border-color:color-mix(in srgb,var(--accent2) 50%,var(--card-border))}
  .ch1-ipo-arrow{font-size:1.7rem;color:var(--accent);font-weight:900;text-align:center}
  .ch1-gear{font-size:2.3rem;display:inline-block}
  .ch1-gear.spinning{animation:spin .65s linear infinite}
  .ch1-label-mini{font-size:.76rem;font-weight:800;color:var(--muted)}
  .ch1-spot-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0}
  @media(max-width:680px){.ch1-spot-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .ch1-spot-tile{position:relative;padding:14px 10px}
  .ch1-spot-badge{position:absolute;top:8px;left:8px;font-size:.85rem;font-weight:800}

  /* --- Lesson 2: Progressive Binary Mastery --- */
  .ch1-onebulb-wrap{display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px 8px;text-align:center}
  .ch1-big-bulb{
    width:152px;height:152px;border-radius:50%;border:3px solid var(--card-border);background:var(--chip);
    cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
    transition:all .24s var(--ease);user-select:none
  }
  .ch1-big-bulb:hover{transform:scale(1.04);border-color:var(--accent)}
  .ch1-big-bulb .ic{font-size:3.5rem;filter:grayscale(1) opacity(.5);transition:all .24s}
  .ch1-big-bulb.on{
    border-color:var(--warn);
    background:radial-gradient(circle,#fffbeb 0%,#fde68a 60%,color-mix(in srgb,var(--warn) 35%,var(--card-solid)) 100%);
    box-shadow:0 0 0 10px color-mix(in srgb,var(--warn) 18%,transparent),0 12px 36px color-mix(in srgb,var(--warn) 48%,transparent)
  }
  .ch1-big-bulb.on .ic{filter:none;transform:scale(1.1)}
  .ch1-big-bit{
    font-family:ui-monospace,Consolas,monospace;font-size:2.4rem;font-weight:900;line-height:1;
    padding:6px 20px;border-radius:16px;background:var(--chip);border:1.5px solid var(--card-border);color:var(--muted)
  }
  .ch1-big-bit.on{background:var(--warn);color:#1e1b2e;border-color:var(--warn)}

  .ch1-base-cmp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:14px}
  @media(max-width:660px){.ch1-base-cmp{grid-template-columns:1fr}}
  .ch1-base-card{padding:14px 16px;border-radius:18px;background:var(--chip);border:1.5px solid var(--card-border)}
  .ch1-base-card.bin{border-color:color-mix(in srgb,var(--accent) 45%,transparent);background:color-mix(in srgb,var(--accent) 7%,var(--card-solid))}
  .ch1-places{display:flex;flex-wrap:wrap;gap:6px;direction:ltr;justify-content:center;margin-top:8px}
  .ch1-place-chip{
    padding:4px 10px;border-radius:10px;background:var(--card-solid);border:1.5px solid var(--card-border);
    font-weight:900;font-size:.9rem;font-family:ui-monospace,Consolas,monospace
  }
  .ch1-scale-box{
    padding:16px;border-radius:20px;background:var(--card-solid);border:1.5px solid var(--card-border);margin-top:12px
  }
  .ch1-weights-pan{
    display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;direction:ltr;margin:14px 0
  }
  .ch1-weight{
    padding:12px 6px;border-radius:16px;border:2px dashed var(--card-border);background:var(--chip);
    text-align:center;transition:all .24s var(--ease);opacity:.48;transform:translateY(-8px)
  }
  .ch1-weight.dropped{
    opacity:1;transform:translateY(0);border-style:solid;border-color:var(--good);
    background:color-mix(in srgb,var(--good) 14%,var(--card-solid));box-shadow:0 8px 18px color-mix(in srgb,var(--good) 20%,transparent)
  }
  .ch1-weight-num{font-size:1.5rem;font-weight:900;line-height:1.1}

  .ch1-bulbs{display:grid;gap:8px;direction:ltr;margin:14px 0}
  .ch1-bulbs.cols-3{grid-template-columns:repeat(3,minmax(0,1fr));max-width:390px;margin-inline:auto}
  .ch1-bulbs.cols-4{grid-template-columns:repeat(4,minmax(0,1fr));max-width:480px;margin-inline:auto}
  .ch1-bulbs.cols-8{grid-template-columns:repeat(8,minmax(0,1fr))}
  @media(max-width:640px){.ch1-bulbs.cols-8{grid-template-columns:repeat(4,minmax(0,1fr))}}
  .ch1-bulb{
    display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:18px;
    border:2px solid var(--card-border);background:var(--card-solid);cursor:pointer;user-select:none;
    transition:transform .16s var(--ease),box-shadow .22s,border-color .2s,background .2s
  }
  .ch1-bulb:hover{transform:translateY(-3px);border-color:var(--accent)}
  .ch1-bulb.locked{cursor:default}
  .ch1-bulb.locked:hover{transform:none}
  .ch1-bulb-icon{
    width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:1.65rem;
    background:var(--chip);filter:grayscale(1) opacity(.5);transition:all .22s var(--ease)
  }
  .ch1-bulb.on{
    border-color:var(--warn);background:color-mix(in srgb,var(--warn) 16%,var(--card-solid));
    box-shadow:0 6px 20px color-mix(in srgb,var(--warn) 34%,transparent)
  }
  .ch1-bulb.on .ch1-bulb-icon{
    background:radial-gradient(circle,#fffbeb 0%,#fcd34d 60%,rgba(252,211,77,.2) 100%);
    filter:none;transform:scale(1.08)
  }
  .ch1-bulb-val{font-size:.9rem;font-weight:900;color:var(--muted)}
  .ch1-bulb.on .ch1-bulb-val{color:var(--text)}
  .ch1-bulb-bit{
    font-family:ui-monospace,Consolas,monospace;font-size:1.05rem;font-weight:900;
    padding:1px 10px;border-radius:999px;background:var(--chip);color:var(--muted)
  }
  .ch1-bulb.on .ch1-bulb-bit{background:var(--warn);color:#1e1b2e}
  .ch1-eq-box{
    padding:12px 16px;border-radius:16px;background:var(--chip);border:1.5px solid var(--card-border);
    display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between
  }
  .ch1-bin-big{font-size:clamp(1.7rem,3.6vw,2.4rem);font-weight:900;color:var(--accent);line-height:1.15}
  .ch1-target-bar{
    display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;
    padding:12px 16px;border-radius:16px;margin-bottom:12px;
    background:color-mix(in srgb,var(--accent) 9%,var(--card-solid));
    border:1.5px solid color-mix(in srgb,var(--accent) 36%,transparent)
  }

  .ch1-rw-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:14px}
  @media(max-width:680px){.ch1-rw-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .ch1-rw-panel{padding:16px;border-radius:18px;background:var(--chip);border:1.5px solid var(--card-border)}
  .ch1-mc-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;max-width:300px;margin:10px auto}
  .ch1-mc-block{
    aspect-ratio:1;border-radius:6px;background:color-mix(in srgb,var(--good) 24%,var(--card-solid));
    border:1.5px solid color-mix(in srgb,var(--good) 55%,transparent);display:grid;place-items:center;font-size:.75rem;font-weight:800
  }
  .ch1-ascii-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:10px;margin-top:12px;direction:ltr}
  .ch1-ascii-card{
    background:var(--card-solid);border:1.5px solid var(--card-border);border-radius:16px;padding:10px;
    text-align:center;display:flex;flex-direction:column;align-items:center;gap:5px
  }
  .ch1-ascii-char{font-size:1.75rem;font-weight:900;color:var(--accent);line-height:1.1}
  .ch1-ascii-leds{display:flex;gap:3px;justify-content:center}
  .ch1-led{width:10px;height:10px;border-radius:50%;background:var(--chip);border:1px solid var(--card-border)}
  .ch1-led.on{background:var(--warn);border-color:var(--warn);box-shadow:0 0 8px var(--warn)}

  /* --- Lesson 3: Pixels & RGB --- */
  .ch1-palette{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:12px}
  .ch1-swatch{
    display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:14px;
    border:2px solid var(--card-border);background:var(--card-solid);cursor:pointer;font-weight:800;font-size:.9rem;
    transition:transform .15s,border-color .2s
  }
  .ch1-swatch.active{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 26%,transparent);transform:scale(1.04)}
  .ch1-swatch-dot{width:18px;height:18px;border-radius:6px;border:1px solid rgba(128,128,128,.35);display:inline-block}
  .ch1-pix-grid{
    display:grid;gap:2px;margin:10px auto;background:var(--card-border);padding:4px;border-radius:14px;
    touch-action:none;user-select:none;width:min(100%,380px);aspect-ratio:1
  }
  .ch1-pix-cell{
    border-radius:4px;display:grid;place-items:center;font-family:ui-monospace,Consolas,monospace;
    font-weight:800;font-size:clamp(.68rem,1.9vw,.85rem);cursor:pointer;background:var(--card-solid);color:var(--muted)
  }
  .ch1-pix-cell.code-only{background:var(--card-solid)!important;color:var(--accent)}
  .ch1-pix-cell.code-only.zero{color:var(--muted);opacity:.45}
  .ch1-rgb-box{display:grid;grid-template-columns:175px 1fr;gap:16px;align-items:center}
  @media(max-width:620px){.ch1-rgb-box{grid-template-columns:1fr}}
  .ch1-rgb-preview{
    height:164px;border-radius:20px;border:2px solid var(--card-border);box-shadow:var(--shadow);
    display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:10px;transition:background .08s
  }
  .ch1-subpixels{
    display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:96px;height:66px;
    padding:6px;border-radius:12px;background:#0f172a;border:2px solid rgba(255,255,255,.25);margin-bottom:8px
  }
  .ch1-subpixel{border-radius:6px;transition:opacity .08s,box-shadow .08s}

  /* --- Lesson 4: Sandwich & Maze --- */
  .ch1-sand-layout{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media(max-width:720px){.ch1-sand-layout{grid-template-columns:1fr}}
  .ch1-sand-col{background:var(--chip);border:1.5px solid var(--card-border);border-radius:18px;padding:12px}
  .ch1-step-btn{
    width:100%;text-align:right;margin:5px 0;padding:10px 12px;border-radius:13px;border:1.5px solid var(--card-border);
    background:var(--card-solid);cursor:pointer;font-weight:700;display:flex;align-items:center;justify-content:space-between;gap:8px;
    transition:transform .14s,border-color .2s
  }
  .ch1-step-btn:hover{border-color:var(--accent);transform:translateX(-2px)}
  .ch1-step-btn.picked{opacity:.42;pointer-events:none}
  .ch1-step-item{
    display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:var(--card-solid);
    border:1.5px solid var(--card-border);margin:5px 0;font-weight:700;font-size:.93rem
  }
  .ch1-step-item.running{border-color:var(--accent);box-shadow:var(--glow)}
  .ch1-step-num{width:25px;height:25px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:#fff;font-size:.82rem;flex:none}
  .ch1-sand-stage{
    margin-top:12px;padding:14px;border-radius:18px;background:var(--card-solid);border:2px solid var(--card-border);
    text-align:center;min-height:106px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px
  }
  .ch1-sand-visual{font-size:2.3rem;letter-spacing:4px;min-height:44px}

  .ch1-maze-wrap{display:grid;grid-template-columns:minmax(220px,330px) 1fr;gap:16px;align-items:start}
  @media(max-width:760px){.ch1-maze-wrap{grid-template-columns:1fr}}
  .ch1-maze-grid{
    display:grid;gap:4px;padding:8px;border-radius:18px;background:var(--chip);border:2px solid var(--card-border);
    direction:ltr;aspect-ratio:1;width:100%;max-width:330px;margin:0 auto
  }
  .ch1-maze-cell{
    border-radius:10px;background:var(--card-solid);border:1px solid var(--card-border);
    display:grid;place-items:center;font-size:clamp(1.2rem,3.4vw,1.7rem);transition:background .18s,transform .15s
  }
  .ch1-maze-cell.wall{background:color-mix(in srgb,var(--muted) 26%,var(--card-solid));border-color:transparent}
  .ch1-maze-cell.goal{background:color-mix(in srgb,var(--warn) 22%,var(--card-solid));border-color:var(--warn)}
  .ch1-maze-cell.bip-here{background:color-mix(in srgb,var(--accent) 22%,var(--card-solid));border-color:var(--accent);transform:scale(1.04)}
  .ch1-maze-cell.visited{background:color-mix(in srgb,var(--accent3) 14%,var(--card-solid))}
  .ch1-cmd-queue{
    display:flex;flex-wrap:wrap;gap:6px;min-height:54px;padding:10px;border-radius:14px;
    background:var(--chip);border:1.5px dashed var(--card-border);align-items:center
  }
  .ch1-cmd-chip{
    display:inline-flex;align-items:center;gap:4px;padding:6px 10px;border-radius:12px;cursor:pointer;
    background:color-mix(in srgb,var(--accent) 14%,var(--card-solid));border:1.5px solid color-mix(in srgb,var(--accent) 45%,transparent);
    font-weight:800;font-size:.94rem
  }
  .ch1-cmd-chip.active{background:var(--warn);color:#1e1b2e;border-color:var(--warn);transform:scale(1.08)}
  .ch1-dpad{display:grid;grid-template-columns:repeat(3,54px);gap:6px;justify-content:center;direction:ltr;margin:6px 0}
  .ch1-dpad button{
    height:46px;border-radius:13px;border:1.5px solid var(--card-border);background:var(--chip);
    font-size:1.3rem;cursor:pointer;font-weight:800;transition:transform .12s,border-color .18s
  }
  .ch1-dpad button:hover{border-color:var(--accent);background:var(--card-solid)}
  .ch1-dpad button:active{transform:scale(.92)}
  `;

  if (!document.getElementById('css-computer')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-computer', textContent: STYLE }));
  }

  App.registerChapter({
    id: 'computer',
    num: 1,
    color: '#2563eb',
    emoji: '💻',
    cover: 'ch01.jpg',
    title: 'کامپیوتر واقعاً چیه؟',
    subtitle: 'سخت‌افزار، راز صفر و یک و اعداد باینری، پیکسل‌ها و الگوریتم',
    intro: 'داداش قبل از اینکه بریم سراغ هوش مصنوعی، باید ببینیم زیر کاپوتِ خودِ کامپیوتر دقیقاً چه خبره! می‌خوام چیزایی بهت نشون بدم که خیلی از بزرگترا هم دلیل واقعیش رو نمی‌دونن.',
    lessons: [
      /* =====================================================
         درس ۱: کامپیوتر واقعاً چیه؟
         ===================================================== */
      {
        id: 'what',
        emoji: '⚙️',
        title: 'کامپیوتر واقعاً چیه؟',
        desc: 'CPU و RAM و Storage، چرخهٔ ورودی-پردازش-خروجی و کامپیوترهای مخفی دورمون',
        render(stage, kit) {
          const { h, fa } = kit;
          let alive = true;
          kit.onCleanup(() => { alive = false; });

          kit.flow(stage, [
            /* اسلاید ۱: CPU / RAM / Storage مثل میز کار و کارگاه */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('یاسین ببین قضیه از این قراره: کامپیوتر رو مثل یه <b>میز کار مهندسی</b> تصور کن. توش ۳ تا قطعهٔ اصلی هست که اگه این ۳ تا رو بشناسی، کل سخت‌افزار گوشی و لپ‌تاپ و کنسول بازی دستت میاد! روی هر ۳ تا کارت بزن تا تستشون کنیم 👇')
              );

              const tested = new Set();
              const summary = h('div', { class: 'note small center' }, '👆 روی هر ۳ تا قطعه (CPU، RAM و Storage) کلیک کن تا ببینی هر کدوم دقیقاً چه نقشی دارن.');

              function markTested(id, msg) {
                tested.add(id);
                summary.className = 'note good small pop-in';
                summary.innerHTML = msg;
                if (tested.size >= 2) ctl.unlock();
              }

              const cpuVal = h('b', { class: 'mono', style: 'font-size:1.08rem;color:var(--accent)' }, 'آمادهٔ تست');
              let cpuTimer = null;
              const cpuCard = h('button', {
                type: 'button',
                class: 'tile ch1-part-card',
                onclick: () => {
                  kit.sound('magic');
                  cpuCard.classList.add('on');
                  if (cpuTimer) clearInterval(cpuTimer);
                  let n = 0;
                  cpuTimer = kit.interval(() => {
                    n += kit.randInt(420, 1850);
                    cpuVal.textContent = fa(n) + ' عملیات!';
                    if (n > 18000) {
                      clearInterval(cpuTimer);
                      cpuTimer = null;
                      cpuVal.textContent = '⚡ میلیاردها عملیات در ثانیه!';
                    }
                  }, 60);
                  markTested('cpu', '🧠 <b>CPU (پردازنده):</b> مثل مهندس فوق‌سریعِ پشت میز که دستورها رو یکی‌یکی با سرعت برق حساب و اجرا می‌کنه.');
                }
              },
                h('span', { class: 'big-emoji' }, '🧠'),
                h('h3', {}, 'پردازنده (CPU)'),
                h('span', { class: 'tag' }, 'مغز محاسبه‌گر'),
                h('p', { class: 'small muted' }, 'دستورها رو با سرعت دیوانه‌وار حساب و اجرا می‌کنه.'),
                h('div', { class: 'ch1-part-demo' }, h('span', { class: 'small muted' }, 'کلیک کن تا اجرا شه:'), cpuVal)
              );

              let ramPower = true;
              const ramVal = h('b', {}, '🎮 بازی بازه • 🌐 مرورگر بازه');
              const ramCard = h('button', {
                type: 'button',
                class: 'tile ch1-part-card',
                onclick: () => {
                  ramPower = !ramPower;
                  kit.sound(ramPower ? 'pop' : 'bad');
                  ramCard.classList.add('on');
                  ramVal.textContent = ramPower
                    ? '🎮 بازی بازه • 🌐 مرورگر بازه (دسترسی فوری!)'
                    : '⚡ برق قطع شد! میز کار خالی شد 💨';
                  markTested('ram', '📋 <b>RAM (حافظهٔ موقت):</b> دقیقاً مثل <b>سطح میز کارته</b>! هر چی الان بازه روی میزه تا سریع بهش برسی، ولی برق بره پاک می‌شه.');
                }
              },
                h('span', { class: 'big-emoji' }, '📋'),
                h('h3', {}, 'رم (RAM)'),
                h('span', { class: 'tag' }, 'سطح میز کار'),
                h('p', { class: 'small muted' }, 'چیزایی که همین الان بازن روش قرار می‌گیرن؛ با قطع برق پاک می‌شه.'),
                h('div', { class: 'ch1-part-demo' }, h('span', { class: 'small muted' }, 'کلیک کن (تست قطع برق):'), ramVal)
              );

              let diskPower = true;
              const diskVal = h('b', {}, '🖼️ عکس‌ها • 🎮 بازی‌ها • 🎬 ویدیوها');
              const diskCard = h('button', {
                type: 'button',
                class: 'tile ch1-part-card',
                onclick: () => {
                  diskPower = !diskPower;
                  kit.sound('good');
                  diskCard.classList.add('on');
                  diskVal.textContent = diskPower
                    ? '🖼️ عکس‌ها • 🎮 بازی‌ها • 🎬 ویدیوها (ذخیره‌شده)'
                    : '🔌 دستگاه خاموشه... ولی فایل‌ها سالم تو کمد موندن! ✅';
                  markTested('storage', '🗄️ <b>Storage (حافظهٔ دائمی SSD):</b> مثل <b>کمد و قفسهٔ کارگاهه</b>! هر چی توش ذخیره کنی حتی بدون برق هم امن می‌مونه.');
                }
              },
                h('span', { class: 'big-emoji' }, '🗄️'),
                h('h3', {}, 'حافظهٔ دائمی (Storage)'),
                h('span', { class: 'tag' }, 'کمد و قفسهٔ فایل‌ها'),
                h('p', { class: 'small muted' }, 'برنامه‌ها و فایل‌هات حتی وقتی سیستم خاموشه توش امن می‌مونن.'),
                h('div', { class: 'ch1-part-demo' }, h('span', { class: 'small muted' }, 'کلیک کن (تست خاموش شدن):'), diskVal)
              );

              el.append(h('div', { class: 'widget' }, h('div', { class: 'ch1-parts-grid' }, cpuCard, ramCard, diskCard), summary));
              kit.teacher(el, 'از یاسین بپرس: «وقتی گوشی می‌گن ۸ گیگ رم داره و ۲۵۶ گیگ حافظه، الان می‌دونی فرق این دو تا چیه؟»');
            },

            /* اسلاید ۲: ماشین ورودی ← پردازش ← خروجی */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا ببین کل کارِ هر کامپیوتری — از گوشی تو تا ابرکامپیوترهای ناسا — فقط همین ۳ مرحله است: <b>ورودی ← پردازش ← خروجی</b>. یکی از ورودی‌های زیر رو بزن تا کل خط تولید رو زنده ببینی 👇')
              );

              const items = [
                { id: 'key', inE: '⌨️', inT: 'کلید پرش کیبورد', proc: 'محاسبهٔ سرعت و جاذبهٔ کاراکتر...', outE: '🦘🖥️', outT: 'کاراکتر روی مانیتور می‌پره!' },
                { id: 'pad', inE: '🎮', inT: 'دکمهٔ شوت دسته', proc: 'محاسبهٔ زاویه و قدرت شوت...', outE: '⚽🥅', outT: 'توپ می‌ره تو گل + دسته ویبره می‌ره!' },
                { id: 'mic', inE: '🎤', inT: 'صدات تو میکروفون', proc: 'تبدیل موج صدا به صفر و یک...', outE: '🔊🗣️', outT: 'صدات از بلندگوی طرف مقابل پخش می‌شه!' },
                { id: 'cam', inE: '📸', inT: 'دکمهٔ عکس گوشی', proc: 'تنظیم نور و تبدیل تصویر به پیکسل...', outE: '🖼️✅', outT: 'عکس شفاف تو گالری ذخیره می‌شه!' }
              ];

              const tried = new Set();
              let busy = false;

              const inBox = h('div', { class: 'ch1-ipo-box' },
                h('div', { class: 'ch1-label-mini' }, '۱. ورودی (Input)'),
                h('div', { class: 'big-emoji', style: 'font-size:2rem' }, '📥'),
                h('div', { class: 'small muted' }, 'یه ورودی از بالا انتخاب کن')
              );
              const gear = h('span', { class: 'ch1-gear' }, '⚙️');
              const procText = h('div', { class: 'small muted' }, 'منتظر فرمان...');
              const procBox = h('div', { class: 'ch1-ipo-box ch1-ipo-core' },
                h('div', { class: 'ch1-label-mini' }, '۲. پردازش (CPU)'),
                gear, procText
              );
              const outBox = h('div', { class: 'ch1-ipo-box' },
                h('div', { class: 'ch1-label-mini' }, '۳. خروجی (Output)'),
                h('div', { class: 'big-emoji', style: 'font-size:2rem' }, '📤'),
                h('div', { class: 'small muted' }, 'نتیجه اینجاست')
              );
              const counter = h('div', { class: 'center small muted', style: 'margin-top:10px' }, `امتحان کن: ${fa(0)} از ${fa(2)} ورودی`);

              const chips = h('div', { class: 'ch1-ipo-chips' });
              items.forEach((it) => {
                const c = h('button', {
                  type: 'button',
                  class: 'ch1-ipo-chip',
                  onclick: async () => {
                    if (busy) return;
                    busy = true;
                    kit.sound('whoosh');
                    inBox.className = 'ch1-ipo-box active pop-in';
                    inBox.innerHTML = `<div class="ch1-label-mini">۱. ورودی (Input)</div><div class="big-emoji" style="font-size:2.1rem">${it.inE}</div><b>${it.inT}</b>`;
                    outBox.className = 'ch1-ipo-box';
                    outBox.innerHTML = `<div class="ch1-label-mini">۳. خروجی (Output)</div><div class="big-emoji" style="font-size:1.9rem">⏳</div><div class="small muted">در حال پردازش...</div>`;
                    procBox.className = 'ch1-ipo-box ch1-ipo-core active';
                    gear.classList.add('spinning');
                    procText.textContent = it.proc;

                    await kit.sleep(320);
                    if (!alive) return;
                    kit.sound('tick');
                    await kit.sleep(340);
                    if (!alive) return;

                    gear.classList.remove('spinning');
                    procBox.className = 'ch1-ipo-box ch1-ipo-core';
                    procText.textContent = 'پردازش کامل شد ✅';
                    outBox.className = 'ch1-ipo-box done pop-in';
                    outBox.innerHTML = `<div class="ch1-label-mini">۳. خروجی (Output)</div><div class="big-emoji" style="font-size:2.1rem">${it.outE}</div><b>${it.outT}</b>`;
                    kit.sound('pop');

                    if (!tried.has(it.id)) {
                      tried.add(it.id);
                      c.classList.add('used');
                      kit.xp(4, c);
                    }
                    if (tried.size >= 2) {
                      counter.innerHTML = `✅ ایول! ${fa(tried.size)} ورودی رو تست کردی — می‌تونی بقیه رو هم ببینی یا بری قدم بعدی.`;
                      ctl.unlock();
                    } else {
                      counter.textContent = `عالی! یه ورودی دیگه هم تست کن (${fa(tried.size)} از ${fa(2)})`;
                    }
                    busy = false;
                  }
                }, it.inE + ' ' + it.inT);
                chips.append(c);
              });

              el.append(
                h('div', { class: 'widget' },
                  chips,
                  h('div', { class: 'ch1-ipo-stage' },
                    inBox, h('div', { class: 'ch1-ipo-arrow' }, '←'),
                    procBox, h('div', { class: 'ch1-ipo-arrow' }, '←'),
                    outBox
                  ),
                  counter
                )
              );
            },

            /* اسلاید ۳: کدوم دستگاه‌ها توشون کامپیوتر دارن؟ (۸ کارت تمیز) */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('یه نکتهٔ باحال: کامپیوتر فقط لپ‌تاپ نیست! خیلی از وسایل دورمون توشون یه پردازنده و حافظه دارن. روی <b>همهٔ وسایلی که فکر می‌کنی توشون کامپیوتر هست</b> کلیک کن و «بررسی جواب‌ها» رو بزن 👇')
              );

              const things = [
                { emoji: '📱', name: 'گوشی موبایل', has: true, why: 'بله! گوشی امروزی از کامپیوترِ فضاپیمای آپولو هم میلیون‌ها برابر قوی‌تره.' },
                { emoji: '🚗', name: 'ماشین مدرن', has: true, why: 'بله! ماشین‌های جدید ده‌ها پردازنده برای ترمز ABS، موتور و سیستم نقشه دارن.' },
                { emoji: '🧺', name: 'ماشین لباسشویی', has: true, why: 'بله! یه برد و پردازندهٔ اختصاصی دما، زمان و دورِ چرخش رو کنترل می‌کنه.' },
                { emoji: '🎮', name: 'کنسول بازی', has: true, why: 'صددرصد! کنسول بازی یه کامپیوتر فوق‌قویِ مخصوص پردازش گرافیک سه‌بعدیه.' },
                { emoji: '⌚', name: 'ساعت هوشمند', has: true, why: 'بله! یه کامپیوتر کامل روی مچ دستت که ضربان قلب و قدم‌ها رو پردازش می‌کنه.' },
                { emoji: '📡', name: 'مایکروویو', has: true, why: 'بله! یه تراشهٔ کنترلی زمان و توان گرم کردن رو دقیق مدیریت می‌کنه.' },
                { emoji: '🪑', name: 'صندلی چوبی', has: false, why: 'نه! صندلی فقط چوب و پیچه؛ هیچ مدار و پردازنده‌ای توش نیست.' },
                { emoji: '🪨', name: 'تکه سنگ', has: false, why: 'نه! البته جالبه بدونی سیلیکونِ داخل تراشه‌ها رو از شن و سنگ استخراج می‌کنن، ولی خودِ سنگ کامپیوتر نیست!' }
              ];

              const picked = new Set();
              let checked = false;
              const expBox = h('div', { class: 'note small' }, '👇 هر کدوم رو که فکر می‌کنی کامپیوتر داره انتخاب کن، بعد «بررسی جواب‌ها» رو بزن.');
              const grid = h('div', { class: 'ch1-spot-grid' });
              const tileEls = [];

              things.forEach((t, idx) => {
                const badge = h('span', { class: 'ch1-spot-badge' });
                const tile = h('button', {
                  type: 'button',
                  class: 'tile ch1-spot-tile',
                  onclick: () => {
                    kit.sound('click');
                    if (checked) {
                      expBox.className = 'note pop-in ' + (t.has ? 'good' : 'warn');
                      expBox.innerHTML = `<b>${t.emoji} ${t.name}:</b> ${t.why}`;
                      return;
                    }
                    if (picked.has(idx)) {
                      picked.delete(idx);
                      tile.classList.remove('selected');
                      badge.textContent = '';
                    } else {
                      picked.add(idx);
                      tile.classList.add('selected');
                      badge.textContent = '💻';
                    }
                  }
                }, badge, h('span', { class: 'big-emoji', style: 'font-size:2.2rem' }, t.emoji), h('b', { class: 'small' }, t.name));
                tileEls.push({ tile, badge, item: t });
                grid.append(tile);
              });

              const checkBtn = kit.btn('🔍 بررسی جواب‌ها', () => {
                if (picked.size === 0) {
                  kit.sound('bad');
                  expBox.className = 'note warn pop-in';
                  expBox.innerHTML = '👆 <b>اول چند تا دستگاه رو انتخاب کن!</b> روی کارت‌هایی که فکر می‌کنی توشون کامپیوتر هست کلیک کن تا علامت 💻 بگیرن، بعد دوباره این دکمه رو بزن.';
                  return;
                }
                checked = true;
                let correct = 0;
                tileEls.forEach(({ tile, badge, item }, i) => {
                  const ok = picked.has(i) === item.has;
                  if (ok) correct++;
                  tile.classList.remove('selected');
                  tile.classList.add(ok ? 'right' : 'wrong');
                  badge.textContent = item.has ? '💻✅' : '🚫';
                });
                if (correct >= 7) {
                  kit.sound('win'); kit.confetti(70); kit.xp(12, checkBtn);
                  expBox.className = 'note good pop-in';
                  expBox.innerHTML = `🔥 ایول! <b>${fa(correct)} از ${fa(things.length)}</b> درست! روی هر کارت کلیک کن تا توضیح دقیقش رو ببینی.`;
                } else {
                  kit.sound('good'); kit.xp(6, checkBtn);
                  expBox.className = 'note warn pop-in';
                  expBox.innerHTML = `👍 <b>${fa(correct)} از ${fa(things.length)}</b> درست شد! روی کارت‌های قرمز بزن تا ببینی کدوم‌ها غافلگیرکننده بودن.`;
                }
                checkBtn.disabled = true;
                ctl.unlock();
              }, 'primary');

              const resetBtn = kit.btn('🔄 تست دوباره', () => {
                checked = false;
                picked.clear();
                checkBtn.disabled = false;
                tileEls.forEach(({ tile, badge }) => { tile.className = 'tile ch1-spot-tile'; badge.textContent = ''; });
                expBox.className = 'note small';
                expBox.textContent = 'دوباره انتخاب کن و «بررسی جواب‌ها» رو بزن!';
              }, 'ghost small');

              el.append(h('div', { class: 'widget' }, grid, h('div', { class: 'row center' }, checkBtn, resetBtn), expBox));
            },

            /* اسلاید ۴: کوئیز ۲ سواله */
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('ببینیم این مفاهیم چقدر تمیز تو ذهنت نشسته — ۲ تا سوال سریع داریم:'));
              kit.quizSet(el, [
                {
                  emoji: '🎮',
                  q: 'وقتی دکمهٔ شوت روی دستهٔ بازی رو فشار می‌دی و بازیکن روی مانیتور شوت می‌زنه، فشار دادن دکمه چیه؟',
                  options: ['ورودی (Input)', 'خروجی (Output)', 'حافظهٔ دائمی (Storage)'],
                  answer: 0,
                  explain: 'دقیقاً! فرمانی که تو به سیستم می‌دی «ورودی» و تصویری که روی مانیتور می‌بینی «خروجی» هست.',
                  hint: 'دکمه داره دستور رو می‌فرسته داخل کنسول، پس کدوم مرحله است؟'
                },
                {
                  emoji: '🗄️',
                  q: 'فرق اصلی RAM با Storage چیه؟',
                  options: [
                    'RAM حافظهٔ موقتِ روی میز کاره و با قطع برق پاک می‌شه، ولی Storage فایل‌ها رو دائمی نگه می‌داره',
                    'RAM فقط برای عکسه و Storage فقط برای بازی',
                    'هیچ فرقی ندارن'
                  ],
                  answer: 0,
                  explain: 'ایول مهندس! دقیقاً همین تفاوت باعث می‌شه هم سرعت بالا داشته باشیم و هم فایل‌هامون گم نشه.',
                  hint: 'یادت میاد تو تست قطع برق، کدوم یکی خالی شد و کدوم یکی فایل‌ها رو نگه داشت؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۲: راز صفر و یک و اعداد ۱، ۲، ۴، ۸، ۱۶، ۳۲، ۶۴، ۱۲۸
         (SUPER DEEP, CRYSTAL CLEAR, PROGRESSIVE!)
         ===================================================== */
      {
        id: 'binary',
        emoji: '💡',
        title: 'راز صفر و یک و اعداد ۱، ۲، ۴، ۸، ۱۶، ۳۲، ۶۴، ۱۲۸',
        desc: 'چرا کامپیوتر فقط ۰ و ۱ می‌فهمه، چرا اعداد دو برابر می‌شن و ربطش به ماینکرفت و رم گوشی چیه!',
        render(stage, kit) {
          const { h, fa } = kit;
          let alive = true;
          kit.onCleanup(() => { alive = false; });

          kit.flow(stage, [
            /* ---------- اسلاید ۱: فقط ۱ چراغ! ---------- */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('داداش می‌خوام یه رازی بهت نشون بدم که خیلی از بزرگترا هم دلیلش رو نمی‌دونن! کامپیوتر نه فارسی بلده، نه انگلیسی، نه حتی عددهای ۲ تا ۹ رو. توی پردازنده‌اش میلیاردها کلید برق فوق‌ریز هست که فقط <b>۲ حالت</b> دارن: یا <b>برق قطع (<span class="mono">0</span>)</b> یا <b>برق وصل (<span class="mono">1</span>)</b> — چون فقط ۲ حالته، میلیاردها بار در ثانیه بدون هیچ قاطی کردنی کار می‌کنه! روی این کلید بزن 👇')
              );

              let isOn = false;
              let flips = 0;

              const bitBadge = h('div', { class: 'ch1-big-bit' }, '0');
              const stateText = h('b', { style: 'font-size:1.1rem' }, 'خاموش — برق قطع است (عدد ۰)');
              const unlockNote = h('div', { class: 'note small' }, '👆 همین یه دونه کلید رو بزن و ببین چی می‌شه!');

              const bulbBtn = h('button', {
                type: 'button',
                class: 'ch1-big-bulb',
                onclick: () => {
                  isOn = !isOn;
                  flips++;
                  kit.sound(isOn ? 'pop' : 'click');
                  bulbBtn.classList.toggle('on', isOn);
                  bitBadge.classList.toggle('on', isOn);
                  bitBadge.textContent = isOn ? '1' : '0';
                  stateText.textContent = isOn
                    ? 'روشن — برق وصل است (عدد ۱) ⚡'
                    : 'خاموش — برق قطع است (عدد ۰)';
                  if (flips === 1) {
                    kit.xp(5, bulbBtn);
                    unlockNote.className = 'note good pop-in';
                    unlockNote.innerHTML = '💡 <b>ایول!</b> به همین یه دونه چراغ که یا <b>۰</b> هست یا <b>۱</b>، مهندسا می‌گن یک <b>بیت (Bit)</b>. با ۱ بیت فقط ۲ تا عدد می‌شه ساخت: ۰ و ۱. حالا بریم قدم بعدی ببینیم با چند تا چراغ چجوری هر عددی می‌سازیم!';
                    ctl.unlock();
                  }
                }
              },
                h('span', { class: 'ic' }, '💡'),
                h('span', { class: 'small muted' }, 'کلیک کن')
              );

              el.append(
                h('div', { class: 'widget ch1-onebulb-wrap' },
                  bulbBtn,
                  bitBadge,
                  stateText,
                  unlockNote
                )
              );
              kit.teacher(el, 'تاکید کن: برق اگه بخواد ۱۰ تا سطح ولتاژ مختلف تشخیص بده، با یه ذره نویز قاطی می‌کنه؛ ولی «برق هست (۱) / برق نیست (۰)» سریع‌ترین و دقیق‌ترین سیستم جهانه.');
            },

            /* ---------- اسلاید ۲: چرا دقیقاً ۱، ۲، ۴، ۸، ۱۶، ۳۲، ۶۴، ۱۲۸؟ + ترازوی جادویی ---------- */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا سوالِ طلایی! <b>چرا عدد زیر چراغ‌ها دقیقاً ۱، ۲، ۴، ۸، ۱۶، ۳۲، ۶۴، ۱۲۸ انتخاب شده؟</b> ببین چقدر منطقیه: ما آدم‌ها چون ۱۰ تا انگشت داریم، هر جایگاه رو <b>×۱۰</b> می‌کنیم. کامپیوتر چون فقط ۲ حالت (<span class="mono">0</span> و <span class="mono">1</span>) داره، هر جایگاه رو <b>×۲ (دو برابر)</b> می‌کنه!')
              );

              const cmp = h('div', { class: 'ch1-base-cmp' },
                h('div', { class: 'ch1-base-card' },
                  h('b', {}, '🖐️🖐️ روش ما آدم‌ها (دهدهی — ×۱۰)'),
                  h('div', { class: 'small muted' }, '۱۰ رقم داریم (۰ تا ۹) ← هر خونه ۱۰ برابر قبلیه:'),
                  h('div', { class: 'ch1-places' },
                    ...[1000, 100, 10, 1].map((n) => h('span', { class: 'ch1-place-chip' }, fa(n)))
                  )
                ),
                h('div', { class: 'ch1-base-card bin' },
                  h('b', {}, '⚡ روش کامپیوتر (باینری — ×۲)'),
                  h('div', { class: 'small muted' }, 'فقط ۲ حالت داریم (۰ و ۱) ← هر خونه ۲ برابر قبلیه:'),
                  h('div', { class: 'ch1-places' },
                    ...[128, 64, 32, 16, 8, 4, 2, 1].map((n) => h('span', { class: 'ch1-place-chip' }, fa(n)))
                  )
                )
              );

              // Magic Weights Proof (0..15)
              const W4 = [8, 4, 2, 1];
              let targetVal = 11;
              let interacted = false;

              const targetDisp = h('span', { class: 'ch1-bin-big', style: 'font-size:1.85rem' }, fa(targetVal));
              const panWrap = h('div', { class: 'ch1-weights-pan' });
              const weightEls = W4.map((w) => {
                const box = h('div', { class: 'ch1-weight' },
                  h('div', { style: 'font-size:1.4rem' }, '⚖️'),
                  h('div', { class: 'ch1-weight-num' }, fa(w)),
                  h('div', { class: 'small muted' }, 'وزنه')
                );
                panWrap.append(box);
                return { w, box };
              });
              const eqLine = h('div', { class: 'note good center' });
              const sliderHost = h('div');

              function setScale(v, fromUser) {
                targetVal = kit.clamp(v, 0, 15);
                targetDisp.textContent = fa(targetVal);
                if (inp.setVal) inp.setVal(targetVal);
                const bits4 = targetVal.toString(2).padStart(4, '0');
                const used = [];
                weightEls.forEach(({ w, box }, i) => {
                  const on = bits4[i] === '1';
                  box.classList.toggle('dropped', on);
                  if (on) used.push(fa(w));
                });
                eqLine.innerHTML = used.length
                  ? `⚖️ وزنه‌های روی ترازو: <b>${used.join(' + ')} = ${fa(targetVal)}</b> &nbsp;•&nbsp; کد باینری: <span class="mono pill">${bits4}</span>`
                  : `⚖️ ترازو خالیه = <b>${fa(0)}</b> &nbsp;•&nbsp; کد باینری: <span class="mono pill">0000</span>`;
                if (fromUser) {
                  kit.sound('tick');
                  if (!interacted) {
                    interacted = true;
                    kit.xp(6, panWrap);
                    ctl.unlock();
                  }
                }
              }

              const inp = kit.slider(sliderHost, {
                label: 'عدد روی ترازو (۰ تا ۱۵):',
                min: 0, max: 15, value: targetVal,
                onInput: (v) => setScale(v, true)
              });

              const minusBtn = kit.btn('−', () => setScale(targetVal - 1, true), 'ghost small');
              const plusBtn = kit.btn('+', () => setScale(targetVal + 1, true), 'ghost small');

              const whyNote = h('div');
              const whyBtn = kit.btn('🤔 اگه وزنه‌ها ۱، ۲، ۳، ۴ بودن چی می‌شد؟', () => {
                kit.sound('pop');
                whyNote.innerHTML = '';
                whyNote.append(
                  h('div', { class: 'note warn pop-in small' },
                    h('b', {}, 'آزمایش عالیه! '),
                    'با وزنه‌های ۱، ۲، ۳، ۴ حداکثر فقط تا <b>۱۰</b> می‌تونی بسازی (نه ۱۵!)، تازه عدد ۳ رو دو جور مختلف می‌شه ساخت (هم ۳، هم ۱+۲) یعنی فضا هدر می‌ره! ولی با <b>۱، ۲، ۴، ۸</b> هر عددی از ۰ تا ۱۵ دقیقاً <b>یک راه منحصربه‌فرد</b> داره و هیچ حفره‌ای باقی نمی‌مونه! 🔥'
                  )
                );
                if (!interacted) { interacted = true; ctl.unlock(); }
              }, 'ghost small');

              setScale(targetVal, false);

              el.append(
                h('div', { class: 'widget' },
                  cmp,
                  h('div', { class: 'ch1-scale-box' },
                    h('div', { class: 'row', style: 'justify-content:space-between' },
                      h('b', {}, '⚖️ آزمایش ترازوی جادویی: هر عددی از ۰ تا ۱۵ انتخاب کن!'),
                      h('div', { class: 'row' }, minusBtn, targetDisp, plusBtn)
                    ),
                    sliderHost,
                    panWrap,
                    eqLine,
                    h('div', { class: 'row center', style: 'margin-top:10px' }, whyBtn),
                    whyNote
                  )
                )
              );
              kit.teacher(el, 'این ترازو همون اثبات شهودی پایه‌های ۲ هست! به یاسین بگو چند تا عدد پشت سر هم (مثل ۷، ۸، ۹، ۱۵) رو تست کنه تا ببینه هیچ عددی جا نمی‌افته.');
            },

            /* ---------- اسلاید ۳: تمرین پله‌پله (سطح ۱ ← سطح ۲ ← سطح ۳ + حالت برعکس!) ---------- */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا نوبت توئه مهندس! اول با <b>فقط ۳ چراغ</b> گرم می‌کنیم، بعد می‌ریم ۴ چراغ، بعد <b>۸ چراغ کامل (۱ بایت)</b> و آخرش هم <b>حالت برعکس</b> که تو عدد رو حدس می‌زنی! 👇')
              );

              const STAGES = [
                { id: 's1', name: 'سطح ۱ (۳ چراغ)', weights: [4, 2, 1], targets: [5, 7], cols: 'cols-3', desc: 'ساده شروع کنیم: فقط ۴، ۲، ۱' },
                { id: 's2', name: 'سطح ۲ (۴ چراغ)', weights: [8, 4, 2, 1], targets: [10, 13], cols: 'cols-4', desc: 'سن یاسین (۱۰) و عدد ۱۳ رو بساز!' },
                { id: 's3', name: 'سطح ۳ (۸ چراغ = ۱ بایت)', weights: [128, 64, 32, 16, 8, 4, 2, 1], targets: [25, 65, 100], cols: 'cols-8', desc: '۱ بایت کامل! ۲۵، ۶۵ و ۱۰۰ رو بساز' },
                { id: 'rev', name: '🔄 حالت برعکس (حدس بزن!)', weights: [128, 64, 32, 16, 8, 4, 2, 1], targets: [12, 37, 85, 146], cols: 'cols-8', reverse: true, desc: 'چراغ‌های روشن رو جمع بزن و عددش رو حدس بزن!' }
              ];

              let stIdx = 0;
              let chIdx = 0;
              let bits = [];
              let solvedStages = new Set();
              let revTarget = 12;

              const stageBar = h('div', { class: 'row center', style: 'margin-bottom:12px' });
              const targetBar = h('div', { class: 'ch1-target-bar' });
              const bulbsWrap = h('div', { class: 'ch1-bulbs' });
              const eqBox = h('div', { class: 'ch1-eq-box' });
              const revBox = h('div');
              const fb = h('div');

              function renderStageTabs() {
                stageBar.innerHTML = '';
                STAGES.forEach((st, idx) => {
                  const mark = solvedStages.has(st.id) ? '✅ ' : '';
                  stageBar.append(kit.btn(mark + st.name, () => loadStage(idx), idx === stIdx ? 'primary small' : 'ghost small'));
                });
              }

              function loadStage(idx) {
                stIdx = idx;
                chIdx = 0;
                const st = STAGES[stIdx];
                bits = new Array(st.weights.length).fill(0);
                fb.innerHTML = '';
                renderStageTabs();

                if (st.reverse) {
                  setupReverse(st.targets[0]);
                } else {
                  revBox.innerHTML = '';
                  renderBulbs(false);
                  renderTargetHeader();
                  updateEquation(false);
                }
              }

              function setupReverse(num) {
                const st = STAGES[stIdx];
                revTarget = num;
                fb.innerHTML = '';
                const bin = num.toString(2).padStart(st.weights.length, '0');
                bits = bin.split('').map(Number);

                targetBar.innerHTML = '';
                targetBar.append(
                  h('div', {},
                    h('b', {}, `🔄 چالش برعکس (${fa(chIdx + 1)} از ${fa(st.targets.length)}): این چراغ‌ها روشنن — عددش چنده؟`),
                    h('div', { class: 'small muted' }, 'عددِ زیرِ چراغ‌های روشن رو تو ذهنت جمع بزن و پایین وارد کن!')
                  ),
                  kit.btn('🎲 یه عدد دیگه', () => {
                    const nextNum = kit.randInt(6, 180);
                    setupReverse(nextNum);
                  }, 'ghost small')
                );

                renderBulbs(true);
                eqBox.innerHTML = '';
                eqBox.append(
                  h('div', {}, h('span', { class: 'small muted' }, 'کد باینری روی صفحه: '), h('span', { class: 'mono pill' }, bits.join(''))),
                  h('div', { class: 'small muted' }, 'جمع چراغ‌های روشن = ❓')
                );

                const guessInp = h('input', { type: 'number', min: 0, max: 255, placeholder: 'عدد رو اینجا بنویس (مثلاً 85)...', style: 'max-width:240px' });
                const checkGuess = () => {
                  const val = parseInt(guessInp.value, 10);
                  if (isNaN(val)) {
                    kit.sound('bad');
                    fb.innerHTML = '<div class="note warn pop-in">👆 اول یه عدد توی کادر بنویس (جمعِ عددِ زیر چراغ‌های روشن رو حساب کن) بعد دکمه رو بزن!</div>';
                    return;
                  }
                  const onVals = st.weights.filter((_, i) => bits[i]).map((w) => fa(w));
                  if (val === revTarget) {
                    kit.sound('win');
                    kit.xp(10, revBox);
                    solvedStages.add('rev');
                    ctl.unlock();
                    renderStageTabs();
                    fb.innerHTML = `<div class="note good pop-in">🎯 <b>دقیقاً درسته!</b> ${onVals.join(' + ')} = <b>${fa(revTarget)}</b>!</div>`;
                    if (chIdx < st.targets.length - 1) {
                      chIdx++;
                      kit.timeout(() => { if (alive && STAGES[stIdx].reverse) setupReverse(st.targets[chIdx]); }, 1200);
                    }
                  } else {
                    kit.sound('bad');
                    const hintDir = val < revTarget ? 'یکم بیشتره' : 'یکم کمتره';
                    fb.innerHTML = `<div class="note bad pop-in">🤔 نه دقیقاً! جواب از ${fa(val)} ${hintDir}. چراغ‌های روشن رو با هم جمع کن: <b>${onVals.join(' + ')}</b></div>`;
                  }
                };
                guessInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') checkGuess(); });

                revBox.innerHTML = '';
                revBox.append(
                  h('div', { class: 'row center', style: 'margin-top:12px' },
                    guessInp,
                    kit.btn('✅ بررسی جواب', checkGuess, 'primary')
                  )
                );
              }

              function renderTargetHeader() {
                const st = STAGES[stIdx];
                targetBar.innerHTML = '';
                if (chIdx >= st.targets.length) {
                  targetBar.append(
                    h('div', {},
                      h('b', {}, `🏆 ${st.name} تکمیل شد! حالا آزادانه هر عددی دوست داری بساز یا برو سطح بعدی!`),
                      h('div', { class: 'small muted' }, st.id === 's3' ? 'بزرگ‌ترین عددی که با ۸ بیت می‌شه ساخت ۲۵۵ هست!' : 'سطح بعدی رو از تب‌های بالا انتخاب کن.')
                    ),
                    stIdx < 3 ? kit.btn('رفتن به سطح بعدی ←', () => loadStage(stIdx + 1), 'good small') : null
                  );
                } else {
                  const target = st.targets[chIdx];
                  const ageTag = (st.id === 's2' && target === 10) ? ' (سن یاسین!)' : '';
                  targetBar.append(
                    h('div', {},
                      h('b', { style: 'font-size:1.08rem' }, `🎯 چالش ${fa(chIdx + 1)} از ${fa(st.targets.length)}: عدد ${fa(target)}${ageTag} رو بساز!`),
                      h('div', { class: 'small muted' }, 'از بزرگ‌ترین چراغی که از هدف کوچیک‌تر یا مساویه شروع کن و روشنش کن.')
                    ),
                    kit.btn('🧹 خاموش کردن همه', () => {
                      bits.fill(0);
                      renderBulbs(false);
                      updateEquation(false);
                      kit.sound('click');
                    }, 'ghost small')
                  );
                }
              }

              function renderBulbs(locked) {
                const st = STAGES[stIdx];
                bulbsWrap.className = 'ch1-bulbs ' + st.cols;
                bulbsWrap.innerHTML = '';
                st.weights.forEach((w, i) => {
                  const on = !!bits[i];
                  const b = h('button', {
                    type: 'button',
                    class: 'ch1-bulb' + (on ? ' on' : '') + (locked ? ' locked' : ''),
                    onclick: () => {
                      if (locked) return;
                      bits[i] = bits[i] ? 0 : 1;
                      kit.sound(bits[i] ? 'pop' : 'click');
                      renderBulbs(false);
                      updateEquation(true);
                    }
                  },
                    h('span', { class: 'ch1-bulb-icon' }, '💡'),
                    h('span', { class: 'ch1-bulb-val' }, fa(w)),
                    h('span', { class: 'ch1-bulb-bit' }, String(bits[i]))
                  );
                  bulbsWrap.append(b);
                });
              }

              function updateEquation(checkWin) {
                const st = STAGES[stIdx];
                let sum = 0;
                const terms = [];
                bits.forEach((b, i) => { if (b) { sum += st.weights[i]; terms.push(fa(st.weights[i])); } });
                const eqStr = terms.length ? `${terms.join(' + ')} = ${fa(sum)}` : 'همهٔ چراغ‌ها خاموشن = ۰';

                eqBox.innerHTML = '';
                eqBox.append(
                  h('div', {},
                    h('div', { class: 'small muted' }, 'معادلهٔ زندهٔ جمع:'),
                    h('b', { style: 'font-size:1.08rem' }, eqStr)
                  ),
                  h('div', { class: 'row' },
                    h('span', { class: 'mono pill' }, bits.join('')),
                    h('span', { class: 'ch1-bin-big' }, fa(sum))
                  )
                );

                if (checkWin && chIdx < st.targets.length && sum === st.targets[chIdx]) {
                  kit.sound('good');
                  kit.xp(10, eqBox);
                  fb.innerHTML = `<div class="note good pop-in">🔥 <b>عالی!</b> عدد <b>${fa(sum)}</b> ساخته شد: ${eqStr} &nbsp;(<span class="mono">${bits.join('')}</span>)</div>`;
                  chIdx++;
                  if (chIdx >= st.targets.length) {
                    solvedStages.add(st.id);
                    kit.sound('win');
                    kit.confetti(70);
                    ctl.unlock();
                    renderStageTabs();
                    renderTargetHeader();
                  } else {
                    kit.timeout(() => {
                      if (!alive || STAGES[stIdx].id !== st.id) return;
                      bits.fill(0);
                      renderBulbs(false);
                      renderTargetHeader();
                      updateEquation(false);
                    }, 950);
                  }
                }
              }

              loadStage(0);
              el.append(h('div', { class: 'widget' }, stageBar, targetBar, bulbsWrap, eqBox, revBox, fb));
            },

            /* ---------- اسلاید ۴: کاربرد اعداد توان ۲ توی دنیای واقعی (۴ دموی زنده) ---------- */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا باحال‌ترین بخشش! این اعداد <b>۲، ۴، ۸، ۱۶، ۳۲، ۶۴، ۱۲۸، ۲۵۶</b> فقط تو کتاب نیستن — همه جای دنیای واقعی و بازی‌هایی که هر روز می‌بینی هستن! روی هر ۴ تا کارت بزن و دموی زنده‌ش رو ببین 👇')
              );

              const visited = new Set();
              const tabsWrap = h('div', { class: 'ch1-rw-tabs' });
              const panel = h('div', { class: 'ch1-rw-panel' });
              const prog = h('div', { class: 'small muted center', style: 'margin-top:10px' });

              const ITEMS = [
                { id: 'mc', emoji: '🎮', title: 'استک ماینکرفت (۶۴)' },
                { id: 'mem', emoji: '📱', title: 'حافظهٔ گوشی و رم' },
                { id: 'rgb', emoji: '🎨', title: 'رنگ‌ها (۰ تا ۲۵۵)' },
                { id: 'ascii', emoji: '🔤', title: 'اسم خودت (ASCII)' }
              ];
              let activeId = 'mc';

              function updateProg() {
                if (visited.size >= 2) {
                  prog.innerHTML = `✅ <b>${fa(visited.size)} از ${fa(4)}</b> کاربرد واقعی رو دیدی! (پیشنهاد: هر ۴ تا رو ببین، به‌خصوص ASCII اسمت!)`;
                  ctl.unlock();
                } else {
                  prog.textContent = `روی حداقل ۲ تا کارت بزن تا دموهاش رو ببینی (${fa(visited.size)} از ${fa(4)})`;
                }
              }

              function renderTab(id) {
                activeId = id;
                visited.add(id);
                renderTabs();
                updateProg();
                panel.innerHTML = '';

                if (id === 'mc') {
                  let stackSize = 64;
                  const info = h('div', { class: 'note good small' });
                  const grid = h('div', { class: 'ch1-mc-grid' });
                  const drawStack = (n, exp, why) => {
                    stackSize = n;
                    info.innerHTML = `<b>استک ${fa(n)} تایی = ۲ به توان ${fa(exp)}</b> — ${why}`;
                    grid.innerHTML = '';
                    const show = Math.min(n, 64);
                    for (let i = 0; i < show; i++) grid.append(h('div', { class: 'ch1-mc-block' }, i === 0 ? '🧱' : ''));
                    if (n > 64) grid.append(h('div', { class: 'small muted center', style: 'grid-column:1/-1;margin-top:4px' }, `... و در مجموع ${fa(n)} بلوک (۴ تا استک ۶۴ تایی!)`));
                  };
                  drawStack(64, 6, 'چرا ماینکرفت ۵۰ یا ۱۰۰ نیست؟ چون ۶۴ دقیقاً با ۶ بیت ذخیره می‌شه و حافظه هدر نمی‌ره!');
                  panel.append(
                    h('h3', {}, '🎮 چرا استک‌های ماینکرفت ۶۴ تایی‌ان؟'),
                    h('p', { class: 'small' }, 'برنامه‌نویس ماینکرفت از اعدادِ توانِ ۲ استفاده کرده چون پردازنده باهاشون فوق‌العاده سریع‌تر کار می‌کنه:'),
                    h('div', { class: 'row center', style: 'margin:8px 0' },
                      kit.btn('❄️ گلوله برفی (۱۶)', () => { kit.sound('pop'); drawStack(16, 4, '۱۶ = ۲⁴ — دقیقاً یک‌چهارم استک ۶۴ تایی!'); }, 'ghost small'),
                      kit.btn('🧱 بلوک عادی (۶۴)', () => { kit.sound('pop'); drawStack(64, 6, '۶۴ = ۲⁶ — استاندارد معروف ماینکرفت!'); }, 'primary small'),
                      kit.btn('🏔️ ارتفاع قدیم دنیا (۲۵۶)', () => { kit.sound('pop'); drawStack(256, 8, '۲۵۶ = ۲⁸ — دقیقاً برابر ظرفیت یک بایتِ ۸ بیتی!'); }, 'ghost small')
                    ),
                    grid,
                    info
                  );
                } else if (id === 'mem') {
                  const UNITS = [
                    { name: 'بیت (Bit)', val: '۱ چراغ (۰ یا ۱)', eq: 'کوچک‌ترین واحد اطلاعات' },
                    { name: 'بایت (Byte)', val: '۸ بیت', eq: 'اندازهٔ ۱ حرف انگلیسی مثل A' },
                    { name: 'کیلوبایت (KB)', val: '۱٬۰۲۴ بایت (۲¹⁰)', eq: 'یه صفحه متن کوتاه' },
                    { name: 'مگابایت (MB)', val: '۱٬۰۲۴ کیلوبایت', eq: 'یه عکس باکیفیت یا آهنگ' },
                    { name: 'گیگابایت (GB)', val: '۱٬۰۲۴ مگابایت', eq: 'رم گوشی (۸، ۱۲، ۱۶) یا حافظه (۱۲۸، ۲۵۶، ۵۱۲)' },
                    { name: 'ترابایت (TB)', val: '۱٬۰۲۴ گیگابایت', eq: 'حافظهٔ ۱ ترابایتی گوشی‌های پرچم‌دار و لپ‌تاپ!' }
                  ];
                  let uIdx = 4;
                  const out = h('div', { class: 'note good pop-in' });
                  const slHost = h('div');
                  const updateU = (i) => {
                    uIdx = i;
                    const u = UNITS[i];
                    out.innerHTML = `<b style="font-size:1.1rem">📦 ${u.name}</b><br>مقدار: <b>${u.val}</b><br><span class="small muted">مثال واقعی: ${u.eq}</span>`;
                  };
                  kit.slider(slHost, {
                    label: 'سطح حافظه:', min: 0, max: UNITS.length - 1, value: uIdx,
                    format: (v) => UNITS[v].name.split(' ')[0],
                    onInput: (v) => { kit.sound('tick'); updateU(v); }
                  });
                  updateU(uIdx);
                  panel.append(
                    h('h3', {}, '📱 چرا گوشی‌ها ۱۲۸ یا ۲۵۶ یا ۵۱۲ گیگ‌ان (نه ۱۰۰ یا ۲۰۰)؟'),
                    h('p', { class: 'small', html: 'چون تراشه‌های حافظه هم دقیقاً با توان‌های ۲ ساخته می‌شن: <b>۸ ← ۱۶ ← ۳۲ ← ۶۴ ← ۱۲۸ ← ۲۵۶ ← ۵۱۲ ← ۱۰۲۴</b>! اسلایدر رو بکش تا پله‌های حافظه رو ببینی:' }),
                    slHost,
                    out
                  );
                } else if (id === 'rgb') {
                  let level = 200;
                  const bar = h('div', { style: 'height:54px;border-radius:14px;border:2px solid var(--card-border);margin:10px 0;transition:background .08s' });
                  const read = h('div', { class: 'note small center' });
                  const slHost = h('div');
                  const upd = (v) => {
                    level = v;
                    const bin = v.toString(2).padStart(8, '0');
                    bar.style.background = `rgb(${v}, ${Math.round(v * 0.45)}, 255)`;
                    read.innerHTML = `شدت کانال قرمز: <b>${fa(v)} از ۲۵۵</b> &nbsp;•&nbsp; کد ۸ بیتی: <span class="mono pill">${bin}</span>`;
                  };
                  kit.slider(slHost, { label: 'شدت رنگ (۰ تا ۲۵۵):', min: 0, max: 255, value: level, onInput: upd });
                  upd(level);
                  panel.append(
                    h('h3', {}, '🎨 ۸ بیت = ۲۵۶ سطح رنگ ← ۱۶.۷ میلیون رنگ!'),
                    h('p', { class: 'small', html: 'با ۸ بیت می‌شه از <b>۰ تا ۲۵۵</b> (جمعاً ۲۵۶ حالت) ساخت. هر پیکسل صفحهٔ گوشی برای قرمز، سبز و آبی هر کدوم ۸ بیت داره: <b>۲۵۶ × ۲۵۶ × ۲۵۶ = ۱۶٬۷۷۷٬۲۱۶ رنگ واقعی</b>!' }),
                    slHost, bar, read
                  );
                } else if (id === 'ascii') {
                  const inp = h('input', { type: 'text', class: 'ltr mono', value: 'YASIN', maxlength: 10, placeholder: 'مثلاً YASIN یا PRO' });
                  const grid = h('div', { class: 'ch1-ascii-list' });
                  const summary = h('div', { class: 'small muted', style: 'margin-top:8px' });
                  const errBox = h('div');

                  function encode(word) {
                    const clean = (word || '').toUpperCase().replace(/[^A-Z0-9 !?]/g, '').slice(0, 10);
                    errBox.innerHTML = '';
                    if (!clean) {
                      kit.sound('bad');
                      errBox.innerHTML = '<div class="note warn pop-in small">👆 یه کلمه با حروف انگلیسی بنویس (مثل <b class="mono">YASIN</b> یا <b class="mono">AI</b>) و دوباره «تبدیل» رو بزن!</div>';
                      return;
                    }
                    inp.value = clean;
                    grid.innerHTML = '';
                    kit.sound('pop');
                    for (const ch of clean) {
                      const code = ch.charCodeAt(0);
                      const bin = code.toString(2).padStart(8, '0');
                      grid.append(h('div', { class: 'ch1-ascii-card pop-in' },
                        h('div', { class: 'ch1-ascii-char' }, ch === ' ' ? '␣' : ch),
                        h('span', { class: 'tag' }, 'کد ' + fa(code)),
                        h('div', { class: 'ch1-ascii-leds' }, bin.split('').map((b) => h('span', { class: 'ch1-led' + (b === '1' ? ' on' : '') }))),
                        h('div', { class: 'mono small muted' }, bin)
                      ));
                    }
                    summary.innerHTML = `✨ کلمهٔ <b class="mono">${clean}</b> شد <b>${fa(clean.length)} بایت</b> = <b>${fa(clean.length * 8)} بیت</b> (صفر و یک)!`;
                  }

                  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') encode(inp.value); });
                  panel.append(
                    h('h3', {}, '🔤 اسمت چجوری با صفر و یک ذخیره می‌شه؟ (جدول ASCII)'),
                    h('p', { class: 'small', html: 'برای هر حرف یه عدد استاندارد تعریف شده (مثلاً <span class="mono">A = 65</span>). اسمت یا هر کلمه انگلیسی رو بنویس و کد ۸ بیتیش رو ببین:' }),
                    h('div', { class: 'row' },
                      h('div', { style: 'flex:1;min-width:170px' }, inp),
                      kit.btn('⚡ تبدیل به باینری', () => encode(inp.value), 'primary')
                    ),
                    h('div', { class: 'row', style: 'margin-top:8px' },
                      h('span', { class: 'small muted' }, 'سریع:'),
                      ...['YASIN', 'HERO', 'AI', 'CPU'].map((w) => kit.btn(w, () => encode(w), 'ghost small mono'))
                    ),
                    errBox, grid, summary
                  );
                  encode('YASIN');
                }
              }

              function renderTabs() {
                tabsWrap.innerHTML = '';
                ITEMS.forEach((it) => {
                  const seen = visited.has(it.id) && it.id !== activeId ? '✓ ' : '';
                  tabsWrap.append(kit.btn(`${seen}${it.emoji} ${it.title}`, () => { kit.sound('click'); renderTab(it.id); }, it.id === activeId ? 'primary small' : 'ghost small'));
                });
              }

              renderTab('mc');
              el.append(h('div', { class: 'widget' }, tabsWrap, panel, prog));
            },

            /* ---------- اسلاید ۵: کوئیز ۳ سواله + دکمهٔ مستقیم استودیو گیت منطقی و CPU ---------- */
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('خب مهندس، ببینیم راز باینری و اعداد توان ۲ رو کامل قفل کردی یا نه — ۳ تا سوال حرفه‌ای داریم:'));

              kit.quizSet(el, [
                {
                  emoji: '⚖️',
                  q: 'چرا جایگاه‌های باینری دقیقاً دو برابر می‌شن (۱، ۲، ۴، ۸، ۱۶، ۳۲، ۶۴، ۱۲۸) به جای ×۱۰؟',
                  options: [
                    'چون کلید برق توی کامپیوتر فقط ۲ حالت داره (۰ و ۱)، پس هر جایگاه ×۲ می‌شه',
                    'چون دانشمندها از عدد ۱۰ خوششون نمیومد',
                    'فقط برای بازی ماینکرفت اینجوری انتخاب شده'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! ما ۱۰ انگشت داریم (×۱۰)، کامپیوتر ۲ حالت برق داره (×۲)!',
                  hint: 'مقایسهٔ دست‌های ما (۱۰ انگشت) با کلید برق (۲ حالت) رو یادت بیار.'
                },
                {
                  emoji: '💡',
                  q: 'اگه چراغ‌های «۱۶»، «۸» و «۱» روشن باشن و بقیه خاموش، چه عددی ساخته شده؟',
                  options: ['۱۶۸۱', '۲۵', '۲۴'],
                  answer: 1,
                  explain: 'ایول! ۱۶ + ۸ + ۱ = ۲۵ — سریع و دقیق حساب کردی!',
                  hint: 'عدد چراغ‌های روشن رو با هم جمع کن: ۱۶ + ۸ + ۱.'
                },
                {
                  emoji: '📦',
                  q: 'یک «بایت (Byte)» چند بیت (صفر و یک) هست؟',
                  options: ['۴ بیت', '۸ بیت', '۱۰ بیت'],
                  answer: 1,
                  explain: 'دقیقاً! ۱ بایت = ۸ بیت (از ۰ تا ۲۵۵) — همون چیزی که یه حرف ASCII یا یک کانال رنگ RGB رو می‌سازه.',
                  hint: 'در سطح ۳ چند تا چراغ داشتیم که گفتیم می‌شه ۱ بایت کامل؟'
                }
              ], () => ctl.unlock());

              el.append(
                h('div', { class: 'card', style: 'margin-top:14px;border:2px solid color-mix(in srgb,var(--accent) 40%,transparent)' },
                  h('div', { class: 'row', style: 'justify-content:space-between' },
                    h('div', { style: 'flex:1;min-width:220px' },
                      h('h3', { style: 'margin:0 0 4px' }, '🔬 می‌خوای خودت گیت‌های منطقی و CPU بسازی؟'),
                      h('p', { class: 'small muted', style: 'margin:0' }, 'توی استودیو می‌تونی با همین صفر و یک‌ها گیت‌های AND / OR / XOR و جمع‌کنندهٔ واقعی بسازی!')
                    ),
                    h('a', { class: 'btn good', href: '#/studio/binary' }, '🔬 باز کردن استودیو گیت‌های منطقی و CPU ←')
                  )
                )
              );
            }
          ]);
        }
      },

      /* =====================================================
         درس ۳: عکس‌ها و رنگ‌ها چجوری عدد می‌شن؟
         ===================================================== */
      {
        id: 'pixels',
        emoji: '🎨',
        title: 'عکس‌ها و رنگ‌ها چجوری عدد می‌شن؟',
        desc: 'نقاشی پیکسلی ۱۰×۱۰، رمزگشایی عکس مخفی و آزمایشگاه RGB هشت‌بیتی',
        render(stage, kit) {
          const { h, fa } = kit;

          const PALETTE = [
            { code: 0, name: 'پاک‌کن', hex: '' },
            { code: 1, name: 'قرمز', hex: '#ef4444' },
            { code: 2, name: 'آبی', hex: '#2563eb' },
            { code: 3, name: 'زرد', hex: '#f59e0b' },
            { code: 4, name: 'سبز', hex: '#10b981' },
            { code: 5, name: 'بنفش', hex: '#7c3aed' }
          ];

          kit.flow(stage, [
            /* اسلاید ۱: ویرایشگر پیکسلی ۱۰×۱۰ با سوییچ نگاه انسان/کامپیوتر */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('خب دیدیم اعداد و حروف می‌شن صفر و یک. حالا عکس و بازی چجوری ذخیره می‌شن؟ هر تصویر روی صفحه از هزاران مربع ریز به اسم <b>پیکسل (Pixel)</b> ساخته شده. اینجا یه طرح بکش و بعد دکمهٔ <b>«👁️ نگاه کامپیوتر»</b> رو بزن ببین کامپیوتر دقیقاً چی می‌بینه 👇')
              );

              const N = 10;
              const data = new Array(N * N).fill(0);
              let activeColor = 2;
              let viewMode = 'human';
              let painting = false;
              let toggled = false;

              const palBar = h('div', { class: 'ch1-palette' });
              const swEls = [];
              PALETTE.forEach((p) => {
                const sw = h('button', {
                  type: 'button',
                  class: 'ch1-swatch' + (p.code === activeColor ? ' active' : ''),
                  onclick: () => {
                    activeColor = p.code;
                    swEls.forEach((x) => x.classList.remove('active'));
                    sw.classList.add('active');
                    kit.sound('click');
                  }
                },
                  h('span', { class: 'ch1-swatch-dot', style: p.hex ? `background:${p.hex}` : 'background:repeating-linear-gradient(45deg,var(--chip) 0 4px,transparent 4px 8px)' }),
                  `${p.name} (${fa(p.code)})`
                );
                swEls.push(sw);
                palBar.append(sw);
              });

              const grid = h('div', { class: 'ch1-pix-grid', style: `grid-template-columns:repeat(${N},1fr)` });
              const cells = [];

              function renderCell(i) {
                const c = cells[i], v = data[i];
                if (viewMode === 'computer') {
                  c.className = 'ch1-pix-cell code-only' + (v === 0 ? ' zero' : '');
                  c.style.background = '';
                  c.textContent = String(v);
                } else {
                  c.className = 'ch1-pix-cell';
                  c.style.background = PALETTE[v].hex || '';
                  c.textContent = '';
                }
              }
              function renderAll() { for (let i = 0; i < N * N; i++) renderCell(i); }
              function paint(i) {
                if (data[i] === activeColor) return;
                data[i] = activeColor;
                renderCell(i);
                kit.sound('tick');
              }

              for (let i = 0; i < N * N; i++) {
                const cell = h('div', { class: 'ch1-pix-cell', dataset: { idx: i } });
                cell.addEventListener('pointerdown', (e) => { e.preventDefault(); painting = true; paint(i); });
                cells.push(cell);
                grid.append(cell);
              }
              grid.addEventListener('pointermove', (e) => {
                if (!painting) return;
                const hit = document.elementFromPoint(e.clientX, e.clientY);
                if (hit && hit.dataset && hit.dataset.idx != null && grid.contains(hit)) paint(+hit.dataset.idx);
              });
              kit.listen(window, 'pointerup', () => { painting = false; });

              function loadStamp(rows) {
                for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) data[r * N + c] = +(rows[r][c] || 0);
                renderAll();
              }

              const STAMP_ROCKET = [
                '0000110000','0001111000','0002222000','0022332200','0022332200',
                '0022222200','0122222210','1102222011','0003113000','0000330000'
              ];
              const STAMP_BOLT = [
                '0000333300','0003333000','0033330000','0333333330','0000333300',
                '0003333000','0033330000','0333300000','0330000000','0000000000'
              ];

              const note = h('div', { class: 'note small center' }, '🎨 هر تغییری دوست داری رو نقاشی بزن، بعد دکمهٔ «👁️ نگاه کامپیوتر» رو امتحان کن!');
              const toggleBtn = kit.btn('👁️ نگاه کامپیوتر (عددها)', () => {
                viewMode = viewMode === 'human' ? 'computer' : 'human';
                toggleBtn.textContent = viewMode === 'computer' ? '🎨 نگاه انسان (رنگ‌ها)' : '👁️ نگاه کامپیوتر (عددها)';
                toggleBtn.className = 'btn ' + (viewMode === 'computer' ? 'warn' : 'primary');
                kit.sound('magic');
                renderAll();
                if (!toggled) {
                  toggled = true;
                  kit.xp(8, toggleBtn);
                  note.className = 'note good small center pop-in';
                  note.innerHTML = '🤯 دیدی؟ برای کامپیوتر، کل تصویر فقط یک <b>ماتریس از عددهاست</b>! برای همینه هوش مصنوعی می‌تونه روی عکس ریاضی انجام بده.';
                  ctl.unlock();
                }
              }, 'primary');

              loadStamp(STAMP_ROCKET);

              el.append(
                h('div', { class: 'widget' },
                  palBar, grid,
                  h('div', { class: 'row center', style: 'margin-top:12px' },
                    toggleBtn,
                    kit.btn('🚀 موشک', () => { loadStamp(STAMP_ROCKET); kit.sound('pop'); }, 'ghost small'),
                    kit.btn('⚡ صاعقه', () => { loadStamp(STAMP_BOLT); kit.sound('pop'); }, 'ghost small'),
                    kit.btn('🧹 پاک کن', () => { data.fill(0); renderAll(); kit.sound('click'); }, 'ghost small')
                  ),
                  note
                )
              );
            },

            /* اسلاید ۲: رمزگشایی عکس مخفی (قلب / موشک) */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا برعکسش! یه فایل تصویری به صورت عدد اومده دستمون. رنگِ هر عدد رو انتخاب کن و خونه‌های همون عدد رو پر کن تا تصویر مخفی ظاهر شه (خونه‌های <span class="mono">0</span> خالی می‌مونن) 👇')
              );

              const PUZZLES = [
                {
                  name: 'رمز ۱ ❤️ قلب',
                  size: 7,
                  colors: { 1: { name: 'قرمز', hex: '#ef4444' } },
                  grid: ['0110110', '1111111', '1111111', '1111111', '0111110', '0011100', '0001000'],
                  reveal: '❤️ تصویر رمزگشایی شد: قلب پیکسلی!'
                },
                {
                  name: 'رمز ۲ 🚀 موشک',
                  size: 7,
                  colors: { 1: { name: 'قرمز', hex: '#ef4444' }, 2: { name: 'آبی', hex: '#2563eb' }, 3: { name: 'زرد', hex: '#f59e0b' } },
                  grid: ['0001000', '0011100', '0023200', '0022200', '0122210', '0102010', '0003000'],
                  reveal: '🚀 تصویر رمزگشایی شد: موشک فضایی!'
                }
              ];

              let pIdx = 0, selColor = 1, userGrid = [], solvedNow = false, solvedAny = false, cellEls = [];
              const tabBar = h('div', { class: 'row center', style: 'margin-bottom:10px' });
              const palWrap = h('div', { class: 'ch1-palette' });
              const gridWrap = h('div', { class: 'ch1-pix-grid', style: 'max-width:310px' });
              const fb = h('div', { class: 'note small center' });

              function loadPuzzle(idx) {
                pIdx = idx;
                solvedNow = false;
                const p = PUZZLES[pIdx];
                selColor = 1;
                userGrid = new Array(p.size * p.size).fill(0);

                tabBar.innerHTML = '';
                PUZZLES.forEach((pz, i) => tabBar.append(kit.btn(pz.name, () => loadPuzzle(i), i === pIdx ? 'primary small' : 'ghost small')));

                const buildPal = () => {
                  palWrap.innerHTML = '';
                  Object.entries(p.colors).forEach(([code, info]) => {
                    const cNum = +code;
                    palWrap.append(h('button', {
                      type: 'button',
                      class: 'ch1-swatch' + (selColor === cNum ? ' active' : ''),
                      onclick: () => { selColor = cNum; kit.sound('click'); buildPal(); }
                    }, h('span', { class: 'ch1-swatch-dot', style: `background:${info.hex}` }), `${info.name} = ${fa(cNum)}`));
                  });
                  palWrap.append(kit.btn('⚡ پر کردن خودکار ۳ خونه', () => {
                    if (solvedNow) return;
                    const flat = p.grid.join('');
                    let filled = 0;
                    for (let i = 0; i < flat.length && filled < 3; i++) {
                      const need = +flat[i];
                      if (need !== 0 && userGrid[i] !== need) { userGrid[i] = need; filled++; }
                    }
                    kit.sound('pop');
                    drawCells();
                    checkWin();
                  }, 'ghost small'));
                };
                buildPal();

                gridWrap.style.gridTemplateColumns = `repeat(${p.size},1fr)`;
                gridWrap.innerHTML = '';
                cellEls = [];
                const flat = p.grid.join('');
                for (let i = 0; i < flat.length; i++) {
                  const need = +flat[i];
                  const cell = h('div', {
                    class: 'ch1-pix-cell',
                    onclick: () => {
                      if (solvedNow) return;
                      if (need === 0) {
                        kit.sound('bad');
                        cell.classList.add('shake');
                        kit.timeout(() => cell.classList.remove('shake'), 380);
                        fb.className = 'note warn small center';
                        fb.textContent = 'خونه‌های ۰ خالی می‌مونن — روی خونه‌های دارای عدد ۱، ۲ یا ۳ کلیک کن!';
                        return;
                      }
                      if (selColor !== need) {
                        kit.sound('bad');
                        cell.classList.add('shake');
                        kit.timeout(() => cell.classList.remove('shake'), 380);
                        fb.className = 'note warn small center';
                        fb.textContent = `این خونه عدد ${fa(need)} هست — اول رنگِ عدد ${fa(need)} رو از بالا انتخاب کن!`;
                        return;
                      }
                      userGrid[i] = selColor;
                      kit.sound('pop');
                      drawCells();
                      checkWin();
                    }
                  });
                  cellEls.push(cell);
                  gridWrap.append(cell);
                }
                fb.className = 'note small center';
                fb.textContent = 'روی خونه‌های غیرصفر کلیک کن تا عکس مخفی رو رمزگشایی کنی!';
                drawCells();
              }

              function drawCells() {
                const p = PUZZLES[pIdx];
                const flat = p.grid.join('');
                for (let i = 0; i < flat.length; i++) {
                  const need = +flat[i], cur = userGrid[i], cell = cellEls[i];
                  if (cur > 0) {
                    cell.style.background = p.colors[cur].hex;
                    cell.textContent = '';
                  } else {
                    cell.style.background = '';
                    cell.style.color = need === 0 ? 'var(--muted)' : 'var(--text)';
                    cell.textContent = solvedNow ? '' : String(need);
                  }
                }
              }

              function checkWin() {
                const p = PUZZLES[pIdx];
                const flat = p.grid.join('');
                let remain = 0;
                for (let i = 0; i < flat.length; i++) if (+flat[i] > 0 && userGrid[i] !== +flat[i]) remain++;
                if (remain === 0) {
                  solvedNow = true;
                  drawCells();
                  kit.sound('win');
                  kit.confetti(75);
                  if (!solvedAny) { solvedAny = true; kit.xp(12, gridWrap); ctl.unlock(); }
                  fb.className = 'note good small center pop-in';
                  fb.innerHTML = `🎉 <b>${p.reveal}</b> می‌تونی رمز دوم رو هم باز کنی یا بری قدم بعدی!`;
                } else {
                  fb.className = 'note small center';
                  fb.textContent = `عالی پیش می‌ری! فقط ${fa(remain)} پیکسل دیگه مونده...`;
                }
              }

              loadPuzzle(0);
              el.append(h('div', { class: 'widget' }, tabBar, palWrap, gridWrap, fb));
            },

            /* اسلاید ۳: میکسر رنگ RGB از ۰ تا ۲۵۵ (متصل به بایت ۸ بیتی درس قبل!) */
            (el) => {
              el.append(
                kit.say('یادت هست درس قبل دیدیم هر <b>۱ بایت (۸ بیت)</b> عددِ <b>۰ تا ۲۵۵</b> رو می‌سازه؟ توی صفحهٔ گوشی و مانیتور، هر پیکسل ۳ تا چراغ ریز <b>قرمز (R)</b>، <b>سبز (G)</b> و <b>آبی (B)</b> داره که هر کدوم دقیقاً ۱ بایت (۰ تا ۲۵۵) می‌گیرن! اسلایدرها رو تکون بده و ببین هم‌زمان کد باینریش چجوری عوض می‌شه 👇')
              );

              let R = 37, G = 99, B = 235;
              let yellowFound = false;

              const subR = h('div', { class: 'ch1-subpixel', style: 'background:#ff3b5c' });
              const subG = h('div', { class: 'ch1-subpixel', style: 'background:#10b981' });
              const subB = h('div', { class: 'ch1-subpixel', style: 'background:#3b82f6' });
              const rgbCode = h('div', { class: 'mono pill', style: 'background:rgba(15,23,42,.78);color:#fff;border-color:rgba(255,255,255,.25)' });
              const preview = h('div', { class: 'ch1-rgb-preview' },
                h('div', { class: 'small', style: 'background:rgba(15,23,42,.68);color:#fff;padding:1px 8px;border-radius:8px;margin-bottom:4px' }, 'زیر ذره‌بین 🔬'),
                h('div', { class: 'ch1-subpixels' }, subR, subG, subB),
                rgbCode
              );
              const slidersWrap = h('div', { class: 'stack' });
              const binLine = h('div', { class: 'note small center mono' });
              const mission = h('div', { class: 'note small', html: '🎯 <b>چالش:</b> توی نور (برعکس نقاشی با آبرنگ!) می‌تونی رنگ <b>زرد 💛</b> بسازی؟ (راهنمایی: قرمز و سبز رو زیاد کن، آبی رو کم!)' });

              function updateRGB() {
                preview.style.background = `rgb(${R},${G},${B})`;
                rgbCode.textContent = `RGB(${R}, ${G}, ${B})`;
                subR.style.opacity = Math.max(0.08, R / 255);
                subG.style.opacity = Math.max(0.08, G / 255);
                subB.style.opacity = Math.max(0.08, B / 255);
                binLine.innerHTML = `R: ${R.toString(2).padStart(8, '0')} &nbsp;|&nbsp; G: ${G.toString(2).padStart(8, '0')} &nbsp;|&nbsp; B: ${B.toString(2).padStart(8, '0')}`;

                if (!yellowFound && R >= 210 && G >= 195 && B <= 75) {
                  yellowFound = true;
                  kit.sound('win');
                  kit.xp(10, preview);
                  mission.className = 'note good pop-in';
                  mission.innerHTML = '💛 <b>ایول!</b> توی نورِ صفحه‌نمایش، ترکیب <b>قرمز + سبز = زرد</b> می‌شه! (همه ۲۵۵ = سفید، همه ۰ = سیاه)';
                }
              }

              kit.slider(slidersWrap, { label: '🔴 قرمز (R)', min: 0, max: 255, value: R, onInput: (v) => { R = v; updateRGB(); } });
              kit.slider(slidersWrap, { label: '🟢 سبز (G)', min: 0, max: 255, value: G, onInput: (v) => { G = v; updateRGB(); } });
              kit.slider(slidersWrap, { label: '🔵 آبی (B)', min: 0, max: 255, value: B, onInput: (v) => { B = v; updateRGB(); } });
              updateRGB();

              el.append(h('div', { class: 'widget' }, h('div', { class: 'ch1-rgb-box' }, preview, slidersWrap), binLine, mission));
            },

            /* اسلاید ۴: کوئیز */
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🖼️',
                  q: 'کامپیوتر وقتی یه عکس رو ذخیره می‌کنه، در واقع چی ذخیره کرده؟',
                  options: ['جدولی از پیکسل‌ها که رنگ هر کدوم با عددهای ۰ تا ۲۵۵ مشخص می‌شه', 'یه تکه کاغذ رنگی داخل هارد', 'فقط اسم عکس'],
                  answer: 0,
                  explain: 'دقیقاً! هر عکس یه ماتریس عدد از پیکسل‌هاست.',
                  hint: 'وقتی دکمهٔ «نگاه کامپیوتر» رو زدیم چی دیدیم؟'
                },
                {
                  emoji: '🌈',
                  q: 'چرا عدد هر کانال رنگ RGB از ۰ تا ۲۵۵ هست (نه مثلاً ۰ تا ۱۰۰)؟',
                  options: ['چون هر کانال رنگ با ۱ بایت (۸ بیت) ذخیره می‌شه و ۸ بیت از ۰ تا ۲۵۵ رو می‌سازه', 'چون ۲۵۵ عدد شانسیه', 'چون فقط رنگ آبی ۲۵۵ تاییه'],
                  answer: 0,
                  explain: 'ایول! همه چیز مثل تکه‌های پازل به هم وصله — باینری ۸ بیتی مستقیم شد پایهٔ رنگ‌های مانیتور!',
                  hint: 'یادت میاد جمع ۱+۲+۴+۸+۱۶+۳۲+۶۴+۱۲۸ چند می‌شد؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۴: الگوریتم: دستورالعمل دقیق برای کامپیوتر
         ===================================================== */
      {
        id: 'algorithm',
        emoji: '🧭',
        title: 'الگوریتم: دستورالعمل دقیق برای کامپیوتر',
        desc: 'ربات ساندویچ‌سازِ بدون حدس + پازل برنامه‌نویسی ۳ مرحله‌ای',
        render(stage, kit) {
          const { h, fa } = kit;
          let alive = true;
          kit.onCleanup(() => { alive = false; });

          kit.flow(stage, [
            /* اسلاید ۱: ربات ساندویچ‌ساز موبه‌مو */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('به یه لیستِ <b>قدم‌به‌قدم و دقیق</b> برای انجام یه کار می‌گن <b>الگوریتم (Algorithm)</b>. ولی یه نکتهٔ مهم: کامپیوتر معمولی <b>اصلاً حدس نمی‌زنه</b>! اگه یه قدم رو جا بندازی، نتیجه خراب یا خنده‌دار می‌شه. دستور ساخت ساندویچ رو برای ربات بچین و «اجرا کن» رو بزن 👇')
              );

              const CARDS = [
                { id: 'bread1', emoji: '🍞', text: 'نون اول رو بذار روی بشقاب' },
                { id: 'open', emoji: '📦', text: 'درِ بستهٔ پنیر رو باز کن' },
                { id: 'cheese', emoji: '🧀', text: 'یه ورق پنیر بذار روش' },
                { id: 'tomato', emoji: '🍅', text: 'برش گوجه رو بذار روش' },
                { id: 'bread2', emoji: '🥖', text: 'نون دوم رو بذار روی همه' },
                { id: 'serve', emoji: '🍽️', text: 'ساندویچ رو بیار سر میز' }
              ];

              let plan = [];
              let running = false;

              const bankList = h('div');
              const planList = h('div');
              const sandVisual = h('div', { class: 'ch1-sand-visual' }, '🤖🍽️');
              const sandMsg = h('div', { class: 'small' }, 'کارت‌ها رو از ستون راست انتخاب کن و «▶ اجرا کن» رو بزن!');
              const sandStage = h('div', { class: 'ch1-sand-stage' }, sandVisual, sandMsg);

              function renderSand() {
                bankList.innerHTML = '';
                CARDS.forEach((c) => {
                  const used = plan.includes(c.id);
                  bankList.append(h('button', {
                    type: 'button',
                    class: 'ch1-step-btn' + (used ? ' picked' : ''),
                    onclick: () => {
                      if (running || used) return;
                      plan.push(c.id);
                      kit.sound('click');
                      renderSand();
                    }
                  }, h('span', {}, c.emoji + ' ' + c.text), h('span', { class: 'muted' }, '＋')));
                });

                planList.innerHTML = '';
                if (!plan.length) {
                  planList.append(h('div', { class: 'small muted', style: 'padding:16px;text-align:center' }, 'لیست دستورهات خالیه — از ستون بغل کلیک کن تا اضافه شن.'));
                } else {
                  plan.forEach((id, i) => {
                    const c = CARDS.find((x) => x.id === id);
                    planList.append(h('div', { class: 'ch1-step-item', dataset: { step: i } },
                      h('span', { class: 'ch1-step-num' }, fa(i + 1)),
                      h('span', { style: 'flex:1' }, c.emoji + ' ' + c.text),
                      kit.btn('✕', () => { if (!running) { plan.splice(i, 1); renderSand(); } }, 'ghost small')
                    ));
                  });
                }
              }

              async function runSandwich() {
                if (running) return;
                if (plan.length === 0) {
                  kit.sound('bad');
                  sandStage.style.borderColor = 'var(--warn)';
                  sandVisual.textContent = '🤖❓';
                  sandMsg.innerHTML = '<b>لیست دستورهات خالیه!</b> اول از ستون «کارت‌های دستور» چند تا قدم اضافه کن (یا دکمهٔ «تست باگ خنده‌دار» رو بزن) و بعد اجرا کن!';
                  return;
                }
                running = true;
                sandStage.style.borderColor = 'var(--accent)';
                let hasBread1 = false, cheeseOpen = false, hasCheese = false, hasTomato = false, closedTop = false, served = false;
                let goof = '';
                const stack = [];

                sandVisual.textContent = '🤖⚡';
                sandMsg.textContent = 'ربات داره دستورها رو مو‌به‌مو اجرا می‌کنه...';

                for (let i = 0; i < plan.length; i++) {
                  if (!alive) return;
                  planList.querySelectorAll('.ch1-step-item').forEach((x) => x.classList.remove('running'));
                  const row = planList.querySelector(`[data-step="${i}"]`);
                  if (row) row.classList.add('running');
                  const id = plan[i];
                  kit.sound('tick');

                  if (id === 'bread1') { hasBread1 = true; stack.push('🍞'); sandMsg.textContent = 'نون اول رو گذاشت روی بشقاب...'; }
                  else if (id === 'open') { cheeseOpen = true; sandMsg.textContent = 'درِ بستهٔ پنیر باز شد!'; }
                  else if (id === 'cheese') {
                    if (!hasBread1) { goof = 'باگ! هنوز نون نذاشتی، ربات پنیر رو چسبوند مستقیم به میز! 😂'; stack.push('🪑🧀'); break; }
                    if (!cheeseOpen) { goof = 'باگ معروف! یادت رفت درِ پنیر رو باز کنی — ربات کل بستهٔ پلاستیکی رو گذاشت لای نون! 😂'; stack.push('📦🧀'); break; }
                    if (closedTop) { goof = 'باگ! نون دوم گذاشته شده بود، ربات پنیر رو گذاشت روی سقف ساندویچ!'; stack.push('🧀💨'); break; }
                    hasCheese = true; stack.push('🧀'); sandMsg.textContent = 'ورق پنیر رفت روی نون...';
                  } else if (id === 'tomato') {
                    if (!hasBread1) { goof = 'باگ! نون نبود، گوجه قل خورد افتاد زمین!'; stack.push('🍅💥'); break; }
                    if (closedTop) { goof = 'باگ! ساندویچ بسته بود، گوجه سر خورد افتاد!'; stack.push('🤖🍅'); break; }
                    hasTomato = true; stack.push('🍅'); sandMsg.textContent = 'گوجه چیده شد روش...';
                  } else if (id === 'bread2') {
                    if (!hasBread1) { goof = 'ربات فقط یه تیکه نون خالی گذاشت و ایستاد!'; stack.push('🥖❓'); break; }
                    closedTop = true; stack.push('🥖'); sandMsg.textContent = 'نون دوم رفت روی ساندویچ!';
                  } else if (id === 'serve') {
                    served = true;
                    if (!hasBread1 || !hasCheese || !hasTomato || !closedTop) {
                      goof = 'ساندویچ نصفه‌نیمه اومد سر میز! چند تا قدم جا افتاده.'; stack.push('🍽️❓'); break;
                    }
                    sandMsg.textContent = 'ساندویچ کامل اومد سر میز!';
                  }
                  sandVisual.textContent = stack.join(' ');
                  await kit.sleep(520);
                }

                if (!alive) return;
                planList.querySelectorAll('.ch1-step-item').forEach((x) => x.classList.remove('running'));

                if (goof) {
                  kit.sound('bad');
                  sandStage.style.borderColor = 'var(--bad)';
                  sandStage.classList.add('shake');
                  kit.timeout(() => sandStage.classList.remove('shake'), 420);
                  sandMsg.innerHTML = `<b>${goof}</b><br><span class="muted">دیدی؟ کامپیوتر اصلاً خودش حدس نمی‌زنه! ترتیب رو اصلاح کن و دوباره بزن.</span>`;
                } else if (hasBread1 && cheeseOpen && hasCheese && hasTomato && closedTop && served) {
                  kit.sound('win');
                  kit.confetti(80);
                  kit.xp(12, sandStage);
                  sandStage.style.borderColor = 'var(--good)';
                  sandVisual.textContent = '🤖✅ 🥪';
                  sandMsg.innerHTML = '<b style="color:var(--good)">🔥 بی‌نقص! الگوریتمت بدون حتی یه باگ اجرا شد!</b>';
                  ctl.unlock();
                } else {
                  kit.sound('bad');
                  sandStage.style.borderColor = 'var(--warn)';
                  sandMsg.innerHTML = '<b>هنوز همهٔ ۶ قدم رو کامل نکردی!</b> بقیهٔ کارت‌ها رو اضافه کن و دوباره اجرا بزن.';
                }
                running = false;
              }

              renderSand();
              el.append(
                h('div', { class: 'widget' },
                  h('div', { class: 'ch1-sand-layout' },
                    h('div', { class: 'ch1-sand-col' }, h('b', {}, '🃏 کارت‌های دستور (بزن اضافه شه):'), bankList),
                    h('div', { class: 'ch1-sand-col' }, h('b', {}, '📋 الگوریتم تو:'), planList)
                  ),
                  h('div', { class: 'row center', style: 'margin-top:12px' },
                    kit.btn('▶ اجرا کن!', runSandwich, 'primary'),
                    kit.btn('😂 تست باگ خنده‌دار', () => {
                      if (running) return;
                      plan = ['bread1', 'cheese', 'bread2'];
                      renderSand();
                      runSandwich();
                    }, 'ghost small'),
                    kit.btn('🧹 پاک کن', () => {
                      if (running) return;
                      plan = []; renderSand();
                      sandStage.style.borderColor = 'var(--card-border)';
                      sandVisual.textContent = '🤖🍽️';
                      sandMsg.textContent = 'دوباره بچین و اجرا کن!';
                    }, 'ghost small')
                  ),
                  sandStage
                )
              );
            },

            /* اسلاید ۲: پازل کدنویسی ۳ مرحله‌ای (جهت‌ها + حلقهٔ تکرار) */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا وقت کدنویسی واقعیه! به ربات دستور حرکت (بالا، پایین، راست، چپ و <b>تکرار ×۲ تا ×۵</b>) بده تا از دیوارها رد شه و برسه به <b>الماس 💎</b>. هر مرحله رو با کمترین تعداد دستور رد کن 👇')
              );

              const LEVELS = [
                { name: 'مرحله ۱ (شروع)', size: 5, map: ['.....', '.S..#', '###.#', '..#G.', '.....'], hint: '۲ تا راست، بعد ۲ تا پایین!' },
                { name: 'مرحله ۲ (زیگزاگ)', size: 5, map: ['S.#..', '.##.#', '....#', '.##..', '..#.G'], hint: '۲ تا پایین، ۳ تا راست، ۲ تا پایین، ۱ راست!' },
                { name: 'مرحله ۳ (قدرت تکرار 🔁)', size: 6, map: ['S.....', '#####.', '....#.', '.##.#.', '.G....', '......'], hint: 'تکرار رو بذار رو ×۵ و راست بزن، بعد ×۴ پایین، بعد ×۴ چپ — فقط با ۳ دستور!' }
              ];

              const DIRS = {
                U: { dr: -1, dc: 0, icon: '⬆️' },
                D: { dr: 1, dc: 0, icon: '⬇️' },
                L: { dr: 0, dc: -1, icon: '⬅️' },
                R: { dr: 0, dc: 1, icon: '➡️' }
              };

              let lvlIdx = 0, repeatCount = 1, cmds = [], running = false;
              let bipPos = { r: 0, c: 0 }, visited = new Set();
              const beaten = new Set();

              const lvlTabs = h('div', { class: 'row center', style: 'margin-bottom:10px' });
              const mazeGrid = h('div', { class: 'ch1-maze-grid' });
              const queueEl = h('div', { class: 'ch1-cmd-queue' });
              const statusEl = h('div', { class: 'note small' });
              const repBtns = [];

              function findChar(lv, ch) {
                for (let r = 0; r < lv.size; r++) {
                  const c = lv.map[r].indexOf(ch);
                  if (c !== -1) return { r, c };
                }
                return { r: 0, c: 0 };
              }

              function renderTabs() {
                lvlTabs.innerHTML = '';
                LEVELS.forEach((lv, i) => {
                  lvlTabs.append(kit.btn((beaten.has(i) ? '⭐ ' : '') + lv.name, () => { if (!running) loadLevel(i); }, i === lvlIdx ? 'primary small' : 'ghost small'));
                });
              }

              function renderMaze() {
                const lv = LEVELS[lvlIdx];
                mazeGrid.style.gridTemplateColumns = `repeat(${lv.size},1fr)`;
                mazeGrid.innerHTML = '';
                for (let r = 0; r < lv.size; r++) {
                  for (let c = 0; c < lv.size; c++) {
                    const ch = lv.map[r][c];
                    const isBip = bipPos.r === r && bipPos.c === c;
                    let cls = 'ch1-maze-cell', content = '';
                    if (ch === '#') { cls += ' wall'; content = '🧱'; }
                    else if (ch === 'G') { cls += ' goal'; content = '💎'; }
                    else if (visited.has(`${r},${c}`)) { cls += ' visited'; content = '·'; }
                    if (isBip) { cls += ' bip-here'; content = ch === 'G' ? '🤩💎' : '🤖'; }
                    mazeGrid.append(h('div', { class: cls }, content));
                  }
                }
              }

              function renderQueue(activeIdx = -1) {
                queueEl.innerHTML = '';
                if (!cmds.length) {
                  queueEl.append(h('span', { class: 'small muted' }, 'دستورهای حرکت اینجا ردیف می‌شن...'));
                  return;
                }
                cmds.forEach((cm, i) => {
                  const label = cm.count > 1 ? `${DIRS[cm.dir].icon} ×${fa(cm.count)}` : DIRS[cm.dir].icon;
                  queueEl.append(h('button', {
                    type: 'button',
                    class: 'ch1-cmd-chip' + (i === activeIdx ? ' active' : ''),
                    title: 'برای حذف بزن',
                    onclick: () => { if (!running) { cmds.splice(i, 1); kit.sound('click'); renderQueue(); } }
                  }, label));
                });
              }

              function loadLevel(i) {
                lvlIdx = i; cmds = []; visited.clear();
                bipPos = findChar(LEVELS[lvlIdx], 'S');
                visited.add(`${bipPos.r},${bipPos.c}`);
                statusEl.className = 'note small';
                statusEl.textContent = '💡 راهنمایی: ' + LEVELS[lvlIdx].hint;
                renderTabs(); renderMaze(); renderQueue();
              }

              function addCmd(dir) {
                if (running) return;
                if (cmds.length >= 14) {
                  statusEl.className = 'note warn small pop-in';
                  statusEl.textContent = 'برنامه خیلی طولانی شد — از دکمه‌های تکرار (×۲ تا ×۵) استفاده کن تا کوتاه شه!';
                  return;
                }
                cmds.push({ dir, count: repeatCount });
                kit.sound('click');
                renderQueue();
              }

              async function runProgram() {
                if (running) return;
                if (!cmds.length) {
                  kit.sound('bad');
                  statusEl.className = 'note warn pop-in small';
                  statusEl.innerHTML = '👆 <b>اول با فلش‌های جهت دستور بده!</b> بعد دوباره «▶ اجرا کن» رو بزن تا ربات حرکت کنه.';
                  return;
                }
                running = true;
                const lv = LEVELS[lvlIdx];
                bipPos = findChar(lv, 'S');
                visited.clear();
                visited.add(`${bipPos.r},${bipPos.c}`);
                renderMaze();

                let crashed = false, won = false;
                for (let ci = 0; ci < cmds.length; ci++) {
                  if (!alive) return;
                  const cm = cmds[ci], d = DIRS[cm.dir];
                  renderQueue(ci);
                  for (let s = 0; s < cm.count; s++) {
                    await kit.sleep(280);
                    if (!alive) return;
                    const nr = bipPos.r + d.dr, nc = bipPos.c + d.dc;
                    if (nr < 0 || nc < 0 || nr >= lv.size || nc >= lv.size || lv.map[nr][nc] === '#') {
                      crashed = true;
                      kit.sound('bad');
                      mazeGrid.classList.add('shake');
                      kit.timeout(() => mazeGrid.classList.remove('shake'), 400);
                      statusEl.className = 'note bad pop-in small';
                      statusEl.textContent = '💥 ربات خورد به دیوار! روی دستور اشتباه کلیک کن تا حذف شه و دوباره امتحان کن.';
                      break;
                    }
                    bipPos = { r: nr, c: nc };
                    visited.add(`${nr},${nc}`);
                    kit.sound('tick');
                    renderMaze();
                    if (lv.map[nr][nc] === 'G') { won = true; break; }
                  }
                  if (crashed || won) break;
                }
                if (!alive) return;
                renderQueue(-1);

                if (won) {
                  const first = !beaten.has(lvlIdx);
                  beaten.add(lvlIdx);
                  kit.sound('win'); kit.confetti(80);
                  if (first) kit.xp(12, mazeGrid);
                  renderTabs();
                  statusEl.className = 'note good pop-in small';
                  statusEl.innerHTML = lvlIdx < LEVELS.length - 1
                    ? '🔥 <b>ایول برنامه‌نویس!</b> رسید به الماس! برو مرحلهٔ بعدی از تب‌های بالا.'
                    : '🏆 <b>تموم شد!</b> هر ۳ مرحله رو مثل یه مهندس واقعی حل کردی!';
                  ctl.unlock();
                } else if (!crashed) {
                  kit.sound('bad');
                  statusEl.className = 'note warn pop-in small';
                  statusEl.textContent = 'هنوز نرسید به الماس — چند تا دستور دیگه اضافه کن و دوباره اجرا بزن!';
                }
                running = false;
              }

              const repRow = h('div', { class: 'row center', style: 'margin-bottom:6px' },
                h('span', { class: 'small muted' }, '🔁 تکرار:'),
                ...[1, 2, 3, 4, 5].map((n) => {
                  const b = kit.btn(n === 1 ? '×۱' : `×${fa(n)}`, () => {
                    repeatCount = n;
                    repBtns.forEach((x) => x.classList.remove('active'));
                    b.classList.add('active');
                  }, 'ghost small' + (n === 1 ? ' active' : ''));
                  repBtns.push(b);
                  return b;
                })
              );

              const dpad = h('div', { class: 'ch1-dpad' },
                h('span'), h('button', { type: 'button', onclick: () => addCmd('U'), title: 'بالا' }, '⬆️'), h('span'),
                h('button', { type: 'button', onclick: () => addCmd('L'), title: 'چپ' }, '⬅️'),
                h('button', { type: 'button', onclick: () => addCmd('D'), title: 'پایین' }, '⬇️'),
                h('button', { type: 'button', onclick: () => addCmd('R'), title: 'راست' }, '➡️')
              );

              const controls = h('div', { class: 'stack' },
                repRow, dpad,
                h('div', { class: 'small muted' }, 'کُد تو (روی هر دستور بزنی حذف می‌شه):'),
                queueEl,
                h('div', { class: 'row center' },
                  kit.btn('▶ اجرا کن!', runProgram, 'good'),
                  kit.btn('🧹 ریست', () => { if (!running) loadLevel(lvlIdx); }, 'ghost small')
                ),
                statusEl
              );

              loadLevel(0);
              el.append(h('div', { class: 'widget' }, lvlTabs, h('div', { class: 'ch1-maze-wrap' }, mazeGrid, controls)));
            },

            /* اسلاید ۳: کوئیز + پل به مرحلهٔ ۲ */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('عالی پیش رفتی یاسین! الان دقیق می‌دونی کامپیوتر معمولی فقط <b>الگوریتمِ ثابت</b> اجرا می‌کنه. توی مرحلهٔ بعدی می‌بینیم وقتی بخوایم سیستم <b>خودش یاد بگیره</b>، هوش مصنوعی از کجا وارد بازی می‌شه! 🚀')
              );
              kit.quizSet(el, [
                {
                  emoji: '🧭',
                  q: 'به یک لیست دستور قدم‌به‌قدم و دقیق برای انجام یک کار چی می‌گن؟',
                  options: ['الگوریتم (Algorithm)', 'پیکسل (Pixel)', 'حافظهٔ موقت (RAM)'],
                  answer: 0,
                  explain: 'دقیقاً! الگوریتم یعنی دستورالعمل دقیقِ مرحله‌به‌مرحله.',
                  hint: 'اسم همین درس چیه؟'
                },
                {
                  emoji: '🔁',
                  q: 'وقتی به جای ۵ بار زدنِ «راست»، از دستور «راست ×۵» استفاده می‌کنیم، به این مفهوم توی برنامه‌نویسی چی می‌گن؟',
                  options: ['حلقه یا تکرار (Loop)', 'خطای سخت‌افزار', 'پیکسل رنگی'],
                  answer: 0,
                  explain: 'ایول! حلقه (Loop) باعث می‌شه کدهامون کوتاه، تمیز و حرفه‌ای بشن.',
                  hint: 'دکمهٔ ×۵ برای «تکرار» یک حرکت بود.'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      }
    ]
  });
})();

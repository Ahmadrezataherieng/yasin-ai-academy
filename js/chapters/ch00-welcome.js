/* =========================================================
   مرحلهٔ ۰ — شروع ماجراجویی مهندسی (v2)
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  .ch0-boot-box{display:grid;place-items:center;gap:16px;padding:24px 14px;text-align:center}
  .ch0-power{
    width:118px;height:118px;border-radius:50%;border:0;cursor:pointer;font-size:2.9rem;color:#fff;
    background:linear-gradient(135deg,var(--accent),var(--accent2));
    box-shadow:0 0 0 10px color-mix(in srgb,var(--accent) 16%,transparent),0 14px 36px color-mix(in srgb,var(--accent) 40%,transparent);
    transition:transform .2s var(--ease),box-shadow .25s,filter .25s;animation:pulse 1.8s ease-in-out infinite
  }
  .ch0-power:hover{transform:scale(1.06)}
  .ch0-power.on{
    animation:none;transform:scale(.94);
    background:linear-gradient(135deg,var(--good),var(--accent3));
    box-shadow:0 0 0 8px color-mix(in srgb,var(--good) 18%,transparent),0 10px 26px color-mix(in srgb,var(--good) 35%,transparent)
  }
  .ch0-console{
    font-family:ui-monospace,Consolas,'Courier New',monospace;direction:ltr;text-align:left;
    width:min(540px,100%);min-height:142px;border-radius:16px;padding:14px 18px;
    background:#0f172a;color:#34d399;border:2px solid color-mix(in srgb,var(--accent) 35%,#1e293b);
    box-shadow:inset 0 2px 12px rgba(0,0,0,.35);font-size:.9rem;line-height:1.75;white-space:pre-wrap
  }
  .ch0-console .c-dim{color:#94a3b8}
  .ch0-console .c-hi{color:#38bdf8;font-weight:700}
  .ch0-console .c-ok{color:#4ade80;font-weight:700}
  .ch0-poll-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin-top:8px}
  .ch0-poll-grid .tile{padding:16px 12px;display:flex;flex-direction:column;align-items:center;gap:6px}
  .ch0-tracks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  @media(max-width:680px){.ch0-tracks{grid-template-columns:1fr}}
  .ch0-track-card{
    display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:18px;
    background:var(--card-solid);border:1.5px solid var(--card-border);box-shadow:var(--shadow)
  }
  .ch0-track-ic{
    width:46px;height:46px;border-radius:14px;flex:none;display:grid;place-items:center;font-size:1.55rem;
    background:color-mix(in srgb,var(--accent) 12%,var(--card-solid));border:1.5px solid color-mix(in srgb,var(--accent) 28%,transparent)
  }
  .ch0-studio-card{
    display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;
    padding:18px 20px;border-radius:20px;margin-top:14px;
    background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;
    box-shadow:0 12px 28px color-mix(in srgb,var(--accent) 28%,transparent)
  }
  .ch0-studio-card h3{margin:0 0 4px;color:#fff}
  .ch0-studio-card p{margin:0;opacity:.93;font-size:.94rem}
  .ch0-studio-card .btn{background:#fff;color:var(--accent)}
  `;

  if (!document.getElementById('css-welcome')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-welcome', textContent: STYLE }));
  }

  App.registerChapter({
    id: 'welcome',
    num: 0,
    color: '#2563eb',
    emoji: '⚡',
    cover: 'hero.jpg',
    title: 'شروع ماجراجویی مهندسی',
    subtitle: 'سیستم آزمایشگاه رو روشن کن، نظرت رو ثبت کن و نقشهٔ ۴ فصل رو ببین',
    intro: 'سلام یاسین! می‌خوایم مثل دو تا هم‌تیمی واقعی بریم پشت صحنهٔ کامپیوتر و هوش مصنوعی — بدون حرفای تئوری خشک، مستقیم با آزمایش و ساخت واقعی!',
    lessons: [{
      id: 'hello',
      emoji: '🚀',
      title: 'شروع ماجراجویی مهندسی',
      desc: 'راه‌اندازی آزمایشگاه، نظرسنجی شروع و آشنایی با مسیر ۴ فصلی + استودیو ساخت واقعی',
      render(stage, kit) {
        const { h, fa } = kit;
        let alive = true;
        kit.onCleanup(() => { alive = false; });

        kit.flow(stage, [
          /* ---------- اسلاید ۱: معرفی و روشن کردن سیستم ---------- */
          (el, ctl) => {
            ctl.wait();
            el.append(
              kit.say('سلام یاسین! من احمدرضام. از امروز می‌خوایم مثل دو تا هم‌تیمی واقعی بریم پشت صحنهٔ <b>کامپیوتر و هوش مصنوعی</b> — دقیقاً همون چیزایی که مهندسای واقعی باهاش کار می‌کنن، ولی طوری که از دقیقهٔ اول ببینی ماجرا از چه قراره! ⚡')
            );

            const statusBadge = h('span', { class: 'pill' }, '🔌 وضعیت سیستم: آمادهٔ روشن شدن');
            const consoleEl = h('div', { class: 'ch0-console' },
              h('span', { class: 'c-dim' }, '> YASIN_AI_LAB v2.0 — waiting for power switch...\n> Press [⏻] to boot the engineering console.')
            );
            const resultNote = h('div');
            let booting = false;
            let booted = false;

            const powerBtn = h('button', {
              type: 'button',
              class: 'ch0-power',
              title: 'روشن کردن سیستم',
              onclick: () => runBoot()
            }, '⏻');

            const rebootBtn = kit.btn('🔄 تست دوبارهٔ راه‌اندازی', () => runBoot(), 'ghost small');
            rebootBtn.style.display = 'none';

            async function runBoot() {
              if (booting) return;
              booting = true;
              powerBtn.classList.add('on');
              statusBadge.className = 'pill';
              statusBadge.textContent = '⚙️ در حال راه‌اندازی سیستم...';
              kit.sound('magic');
              consoleEl.innerHTML = '';

              const lines = [
                ['c-dim', '> POWER ON ...................... OK'],
                ['c-dim', '> CPU & BINARY ENGINE ........... READY'],
                ['c-hi',  '> AI STUDIO & LABS (6 TOOLS) .... ONLINE'],
                ['c-hi',  '> TEAM: YASIN + AHMADREZA ....... CONNECTED'],
                ['c-ok',  '> SYSTEM READY! LET\'S BUILD 🚀']
              ];

              for (const [cls, text] of lines) {
                if (!alive) return;
                const lineEl = h('div', { class: cls }, text);
                consoleEl.append(lineEl);
                kit.sound('tick');
                await kit.sleep(210);
              }
              if (!alive) return;

              booting = false;
              const firstTime = !booted;
              booted = true;
              statusBadge.className = 'pill good';
              statusBadge.textContent = '✅ سیستم آنلاین شد!';
              rebootBtn.style.display = 'inline-flex';
              kit.sound('win');
              if (firstTime) {
                kit.confetti(85);
                kit.xp(10, powerBtn);
              }
              resultNote.innerHTML = '';
              resultNote.append(
                h('div', { class: 'note good pop-in' },
                  h('b', {}, '🔥 ایول! آزمایشگاه مهندسی روشنه! '),
                  'حالا روی «قدم بعدی» بزن تا قبل از شروع یه سوال جالب ازت بپرسم.'
                )
              );
              ctl.unlock();
            }

            el.append(
              h('div', { class: 'widget ch0-boot-box' },
                statusBadge,
                powerBtn,
                h('div', { class: 'small muted' }, 'دکمهٔ پاور رو بزن تا سیستم آزمایشگاه بوت بشه'),
                consoleEl,
                rebootBtn,
                resultNote
              )
            );

            kit.teacher(el, 'دکمهٔ 🔍 بالا متن رو برای تماس تصویری بزرگ‌تر می‌کنه و 🎨 تم صفحه (روشن، پاستلی، شب کهکشانی) رو عوض می‌کنه. بذار یاسین خودش دکمهٔ پاور رو بزنه یا فرمان بوت رو بده!');
          },

          /* ---------- اسلاید ۲: نظرسنجی گرم‌کننده قبل از شروع ---------- */
          (el, ctl) => {
            ctl.wait();
            el.append(
              kit.say('قبل از اینکه بریم تو دلِ سیستم‌ها، یه سوال سریع: <b>الان به نظرت هوش مصنوعی دقیقاً چیه؟</b> جواب درست و غلط نداره — می‌خوام نظرت رو همین‌جا ذخیره کنم که آخر فصل ۴ با هم ببینیم دیدت چقدر عوض شده! 🎯')
            );

            const ideas = [
              ['🧠', 'یه مغز ریاضی داخل کامپیوتر'],
              ['🤖', 'ربات‌های هوشمند مثل فیلم‌ها'],
              ['💬', 'برنامه‌ای که حرف می‌زنه و جواب می‌ده'],
              ['⚡', 'یه فناوری پیچیده که خودکار یاد می‌گیره'],
              ['🔎', 'هنوز دقیق نمی‌دونم، اومدم کشفش کنم']
            ];

            const saved = kit.store.get('firstIdea', '');
            const out = h('div');
            const tiles = [];

            function showReaction(t, playSound) {
              if (playSound) kit.sound('pop');
              out.innerHTML = '';
              out.append(
                kit.say(`ثبت شد: <b>«${t}»</b>! انتخاب جالبیه داداش. یه رازِ مهندسی بهت بگم؟ هوش مصنوعی اصلاً جادو نیست — پشتش فقط <b>عدد</b>، <b>الگو</b> و <b>تمرینِ زیاد روی مثال‌هاست</b>. کم‌کم خودت همه‌ش رو با دستای خودت می‌سازی!`)
              );
              ctl.unlock();
            }

            const grid = h('div', { class: 'ch0-poll-grid' }, ideas.map(([e, t]) => {
              const tile = h('button', {
                type: 'button',
                class: 'tile' + (saved === t ? ' selected' : ''),
                onclick: () => {
                  tiles.forEach((x) => x.classList.remove('selected'));
                  tile.classList.add('selected');
                  kit.store.set('firstIdea', t);
                  kit.xp(5, tile);
                  showReaction(t, true);
                }
              }, h('span', { class: 'big-emoji', style: 'font-size:2.2rem' }, e), h('b', {}, t));
              tiles.push(tile);
              return tile;
            }));

            if (saved) showReaction(saved, false);

            el.append(h('div', { class: 'widget' }, grid), out);
          },

          /* ---------- اسلاید ۳: نقشهٔ ۴ فصل + تیزر استودیو ساخت واقعی ---------- */
          (el) => {
            el.append(
              kit.say('اینم نقشهٔ کامل ۴ فصلی که با هم می‌ریم جلو. هر فصل یه مرحلهٔ جدید از مغز کامپیوتر و هوش مصنوعی رو باز می‌کنه تا آخرش خودت مدل واقعی بسازی و تستش کنی:')
            );

            const tracks = [
              { emoji: '⚡', num: 'فصل ۱', title: 'کامپیوتر و پایه‌های هوشمند', desc: 'سخت‌افزار، راز صفر و یک (باینری)، پیکسل‌ها، الگوریتم و شناخت واقعی هوش مصنوعی.' },
              { emoji: '🧠', num: 'فصل ۲', title: 'هوش مصنوعی چجوری یاد می‌گیره؟', desc: 'یادگیری از داده، شبکه‌های عصبی، چجوری عکس می‌بینه و چجوری زبان رو می‌فهمه.' },
              { emoji: '🚀', num: 'فصل ۳', title: 'دنیای خلق کردن و ابزارهای مدرن', desc: 'تولید متن، تصویر، کدنویسی، عامل‌های هوشمند (AI Agents) و شناخت مدل‌های روز دنیا.' },
              { emoji: '🏆', num: 'فصل ۴', title: 'قهرمان امنیت و ساخت پروژهٔ واقعی', desc: 'قوانین امنیت و هوشیاری، ساخت پروژهٔ هوش مصنوعی خودت و گرفتن گواهی‌نامه!' }
            ];

            const trackGrid = h('div', { class: 'ch0-tracks' }, tracks.map((tr) =>
              h('div', { class: 'ch0-track-card' },
                h('div', { class: 'ch0-track-ic' }, tr.emoji),
                h('div', {},
                  h('div', { class: 'stop-num' }, tr.num),
                  h('h3', { style: 'margin:2px 0 4px' }, tr.title),
                  h('p', { class: 'small muted', style: 'margin:0' }, tr.desc)
                )
              )
            ));

            const studioTeaser = h('div', { class: 'ch0-studio-card' },
              h('div', { style: 'flex:1;min-width:220px' },
                h('h3', {}, '🔬 استودیو ساخت واقعی هم همین‌جا کنارمونه!'),
                h('p', {}, '۶ آزمایشگاه زنده: گیت‌های منطقی و CPU، ساخت مدل تصویری، شبکهٔ عصبی، هزارتوی یادگیری تقویتی، چت‌بات‌ساز و بازی‌ساز!')
              ),
              h('a', { class: 'btn', href: '#/studio' }, '🔬 باز کردن استودیو ←')
            );

            const rulesBox = h('div', { class: 'note', style: 'margin-top:14px' },
              h('b', {}, '🎮 قانون تیم ما: '),
              `هر درس = ۱ ستاره ⭐ • هر تمرین درست = امتیاز ⚡ • اشتباه کردن جزو کار مهندسیه (هوش مصنوعی هم از اشتباه یاد می‌گیره!) • هر جا سوالی داشتی بگو «داداش نگه دار، دوباره بگو!»`
            );

            el.append(h('div', { class: 'widget' }, trackGrid, studioTeaser, rulesBox));
          }
        ], { finishLabel: 'آماده‌ام! بریم فصل ۱ 🚀' });
      }
    }]
  });
})();

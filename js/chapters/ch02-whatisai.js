/* =========================================================
   مرحلهٔ ۲ — هوش مصنوعی واقعاً چیه؟ (v2)
   درس‌ها: rules-vs-learning • around-us • history • kinds
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  /* --- Lesson 1: Rules vs Learning --- */
  .ch2-rules-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
  @media(max-width:620px){.ch2-rules-list{grid-template-columns:1fr}}
  .ch2-rule-btn{
    text-align:right;padding:10px 12px;border-radius:14px;border:1.5px solid var(--card-border);
    background:var(--chip);cursor:pointer;font-weight:700;display:flex;align-items:center;gap:8px;
    transition:transform .15s,border-color .2s,background .2s
  }
  .ch2-rule-btn:hover{border-color:var(--accent);transform:translateY(-2px)}
  .ch2-rule-btn.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,var(--card-solid))}
  .ch2-test-card{
    margin-bottom:12px;padding:16px;border-radius:18px;background:var(--chip);
    border:2px solid var(--card-border);text-align:center;transition:border-color .25s,background .25s
  }
  .ch2-test-card.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 11%,var(--card-solid))}
  .ch2-test-card.fail{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 10%,var(--card-solid))}
  .ch2-test-card.warn{border-color:var(--warn);background:color-mix(in srgb,var(--warn) 12%,var(--card-solid))}
  .ch2-traits{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0}

  .ch2-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  @media(max-width:720px){.ch2-compare{grid-template-columns:1fr}}
  .ch2-comp-box{
    padding:16px;border-radius:20px;background:var(--chip);border:1.5px solid var(--card-border);
    display:flex;flex-direction:column;gap:10px
  }
  .ch2-comp-box.ai{
    border-color:color-mix(in srgb,var(--accent2) 50%,transparent);
    background:color-mix(in srgb,var(--accent2) 7%,var(--card-solid))
  }
  .ch2-pipe{
    display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;
    padding:10px 12px;border-radius:14px;background:var(--card-solid);border:1px solid var(--card-border);font-size:.9rem;font-weight:800
  }
  .ch2-meter{height:14px;border-radius:999px;background:var(--chip);overflow:hidden;border:1px solid var(--card-border)}
  .ch2-meter i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--accent2),var(--good));transition:width .45s var(--ease)}

  /* --- Lesson 2: Modern Room & City SVG + Sorter --- */
  .ch2-scene-wrap{border-radius:20px;overflow:hidden;border:1.5px solid var(--card-border);background:var(--card-solid)}
  .ch2-scene-svg{display:block;width:100%;height:auto}
  .ch2-hotspot{cursor:pointer;transition:filter .18s}
  .ch2-hotspot:hover{filter:brightness(1.12)}
  .ch2-hs-ring{animation:ch2pulse 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes ch2pulse{50%{transform:scale(1.22);opacity:.4}}
  .ch2-spot-list{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:10px}
  .ch2-spot-pill{
    padding:5px 11px;border-radius:999px;border:1.5px solid var(--card-border);background:var(--chip);
    cursor:pointer;font-size:.86rem;font-weight:700;transition:all .16s
  }
  .ch2-spot-pill.found{border-color:var(--good);background:color-mix(in srgb,var(--good) 14%,var(--card-solid))}
  .ch2-spot-pill.active{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 30%,transparent)}

  .ch2-sort-card{
    text-align:center;padding:22px 16px;border-radius:22px;background:var(--card-solid);
    border:2px solid var(--card-border);max-width:480px;margin:10px auto;box-shadow:var(--shadow)
  }

  /* --- Lesson 3: Timeline & Turing Test --- */
  .ch2-tl-strip{display:flex;gap:8px;overflow-x:auto;padding:6px 2px 12px;scrollbar-width:thin}
  .ch2-tl-node{
    flex:none;min-width:104px;padding:10px 12px;border-radius:16px;border:1.5px solid var(--card-border);
    background:var(--chip);cursor:pointer;text-align:center;transition:transform .16s,border-color .2s,background .2s
  }
  .ch2-tl-node:hover{transform:translateY(-2px);border-color:var(--accent)}
  .ch2-tl-node.cur{border-color:var(--accent2);background:color-mix(in srgb,var(--accent2) 14%,var(--card-solid));box-shadow:var(--glow)}
  .ch2-tl-node.seen{border-color:var(--good)}
  .ch2-tl-year{font-weight:900;color:var(--accent);font-size:.92rem}
  .ch2-tl-detail{padding:18px;border-radius:20px;background:var(--card-solid);border:1.5px solid var(--card-border);margin-top:8px}

  .ch2-curtains{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}
  @media(max-width:620px){.ch2-curtains{grid-template-columns:1fr}}
  .ch2-curtain{
    padding:16px;border-radius:18px;background:var(--chip);border:2px solid var(--card-border);cursor:pointer;
    text-align:right;display:flex;flex-direction:column;gap:8px;transition:transform .16s,border-color .2s
  }
  .ch2-curtain:hover{transform:translateY(-2px);border-color:var(--accent);background:var(--card-solid)}
  .ch2-curtain.right{border-color:var(--good);background:color-mix(in srgb,var(--good) 14%,var(--card-solid))}
  .ch2-curtain.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,var(--card-solid))}

  /* --- Lesson 4: Narrow vs General & 6-Card Myth Flipper --- */
  .ch2-skill-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:12px}
  @media(max-width:680px){.ch2-skill-grid{grid-template-columns:1fr}}
  .ch2-skill-card{padding:14px;border-radius:18px;background:var(--chip);border:1.5px solid var(--card-border);text-align:center}
  .ch2-myth-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:10px 0}
  @media(max-width:660px){.ch2-myth-grid{grid-template-columns:1fr}}
  .ch2-myth-card{
    padding:14px 16px;border-radius:18px;background:var(--card-solid);border:2px solid var(--card-border);
    display:flex;flex-direction:column;justify-content:space-between;gap:10px;transition:border-color .22s,background .22s
  }
  .ch2-myth-card.done-good{border-color:var(--good);background:color-mix(in srgb,var(--good) 10%,var(--card-solid))}
  .ch2-myth-card.done-warn{border-color:var(--warn);background:color-mix(in srgb,var(--warn) 10%,var(--card-solid))}
  `;

  if (!document.getElementById('css-whatisai')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-whatisai', textContent: STYLE }));
  }

  App.registerChapter({
    id: 'whatisai',
    num: 2,
    color: '#7c3aed',
    emoji: '🤖',
    cover: 'ch02.jpg',
    title: 'هوش مصنوعی واقعاً چیه؟',
    subtitle: 'فرق برنامهٔ معمولی با یادگیری، کجاها هست، تاریخچه و واقعیت‌ها',
    intro: 'یاسین، حالا که فهمیدی کامپیوترِ معمولی فقط دستورهای ثابت رو اجرا می‌کنه، وقتشه بریم سراغ سوال اصلی: پس چجوری یه سیستم می‌تونه خودش از مثال‌ها یاد بگیره و عکس و صدا رو تشخیص بده؟',
    lessons: [
      /* =====================================================
         درس ۱: برنامهٔ معمولی یا هوش مصنوعی؟
         ===================================================== */
      {
        id: 'rules-vs-learning',
        emoji: '🐱',
        title: 'برنامهٔ معمولی یا هوش مصنوعی؟',
        desc: 'چرا قانون‌نویسی دستی کم میاره و یادگیری از مثال چجوری جواب می‌ده',
        render(stage, kit) {
          const { h, fa } = kit;
          let alive = true;
          kit.onCleanup(() => { alive = false; });

          kit.flow(stage, [
            /* اسلاید ۱: قانون‌ساز گربه و سگ — نتیجه مستقیم بالای دکمهٔ تست! */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('بیا یه چالش مهندسی واقعی تست کنیم! فرض کن می‌خوای بدون هوش مصنوعی، فقط با <b>قانون‌های دستی</b> تشخیص بدی عکس بعدی <b>گربه‌ست 🐱</b> یا <b>سگ 🐶</b>. قانون‌هات رو انتخاب کن و دکمهٔ تست رو بزن ببین چقدر دووم میارن 👇')
              );

              const RULES = [
                { id: 'ears', label: 'گوش‌های نوک‌تیز ← گربه', votes: 'cat' },
                { id: 'whiskers', label: 'سبیل بلند ← گربه', votes: 'cat' },
                { id: 'furry', label: 'خز و پشم نرم ← گربه', votes: 'cat' },
                { id: 'bark', label: 'پارس می‌کنه ← سگ', votes: 'dog' },
                { id: 'tail', label: 'دم دراز ← گربه', votes: 'cat' },
                { id: 'snout', label: 'پوزهٔ کشیده ← سگ', votes: 'dog' }
              ];

              const CASES = [
                { emoji: '🐱', name: 'گربهٔ خانگیِ معمولی', real: 'cat', traits: ['ears', 'whiskers', 'furry', 'tail'], note: 'این یکی ساده بود؛ قانون‌هات درست حدس زدن!' },
                { emoji: '🐶', name: 'سگ طلاییِ معمولی', real: 'dog', traits: ['bark', 'snout'], note: 'عالی! این سگ معمولی رو هم درست تشخیص داد.' },
                { emoji: '🐺', name: 'سگ هاسکی!', real: 'dog', traits: ['ears', 'whiskers', 'furry', 'tail', 'snout'], note: 'بوم! هاسکی سگه ولی گوش نوک‌تیز و دم پشمالو داره — قانون‌های ثابتت شکست خوردن! 🤯' },
                { emoji: '🐱✨', name: 'گربهٔ بی‌مو (اسفینکس)!', real: 'cat', traits: ['ears', 'tail'], note: 'این واقعاً گربه‌ست ولی نه پشم داره نه سبیل! قانون‌های دستی اینجا قفل می‌کنن.' },
                { emoji: '🦊', name: 'روباه!', real: 'neither', traits: ['ears', 'whiskers', 'furry', 'tail', 'snout'], note: 'این اصلاً نه سگه نه گربه — روباهه! ولی تقریباً همهٔ ویژگی‌های قانون‌ها رو داره!' }
              ];

              const activeRules = new Set(['ears', 'furry', 'bark']);
              let caseIdx = -1;

              const testCard = h('div', { class: 'ch2-test-card' },
                h('div', { class: 'big-emoji', style: 'font-size:2.2rem' }, '🧪'),
                h('b', {}, 'آمادهٔ آزمایش قوانین!'),
                h('div', { class: 'small muted' }, 'دکمهٔ زیر رو بزن تا اولین عکس بیاد و همین‌جا نتیجه رو ببینی.')
              );

              const testBtn = kit.btn('🧪 تست قوانین روی عکس بعدی', () => runNextCase(), 'primary big');

              const rulesGrid = h('div', { class: 'ch2-rules-list' });
              RULES.forEach((r) => {
                const icon = h('span', {}, activeRules.has(r.id) ? '✅' : '⬜');
                const b = h('button', {
                  type: 'button',
                  class: 'ch2-rule-btn' + (activeRules.has(r.id) ? ' on' : ''),
                  onclick: () => {
                    if (activeRules.has(r.id)) activeRules.delete(r.id); else activeRules.add(r.id);
                    const on = activeRules.has(r.id);
                    b.classList.toggle('on', on);
                    icon.textContent = on ? '✅' : '⬜';
                    kit.sound('click');
                  }
                }, icon, h('span', {}, r.label));
                rulesGrid.append(b);
              });

              function judge(c) {
                let cat = 0, dog = 0;
                RULES.forEach((r) => {
                  if (activeRules.has(r.id) && c.traits.includes(r.id)) {
                    if (r.votes === 'cat') cat++; else dog++;
                  }
                });
                if (cat === 0 && dog === 0) return 'unknown';
                if (cat > dog) return 'cat';
                if (dog > cat) return 'dog';
                return 'tie';
              }

              const labelOf = (v) => v === 'cat' ? 'گربه 🐱' : v === 'dog' ? 'سگ 🐶' : v === 'tie' ? 'مساوی / قاطی کرد 🤯' : 'نامشخص 🤷';

              function runNextCase() {
                if (activeRules.size === 0) {
                  kit.sound('bad');
                  testCard.className = 'ch2-test-card warn pop-in';
                  testCard.innerHTML = '<b>⚠️ هیچ قانونی روشن نیست!</b><div class="small muted">حداقل ۱ قانون رو از پایین روشن کن و دوباره دکمهٔ تست رو بزن.</div>';
                  return;
                }
                caseIdx = (caseIdx + 1) % CASES.length;
                const c = CASES[caseIdx];
                const pred = judge(c);
                const ok = pred === c.real;

                kit.sound(ok ? 'good' : 'bad');
                testCard.className = 'ch2-test-card pop-in ' + (ok ? 'ok' : 'fail');
                testCard.innerHTML = '';
                testCard.append(
                  h('div', { class: 'small muted' }, `آزمایش ${fa(caseIdx + 1)} از ${fa(CASES.length)}`),
                  h('div', { class: 'big-emoji' }, c.emoji),
                  h('h3', { style: 'margin:4px 0' }, c.name),
                  h('div', { class: 'ch2-traits' }, c.traits.map((tid) => h('span', { class: 'tag' }, RULES.find((x) => x.id === tid).label.split('←')[0].trim()))),
                  h('div', { class: 'row center', style: 'margin:8px 0' },
                    h('span', { class: 'pill ' + (ok ? 'good' : 'bad') }, 'تشخیص قانون‌های تو: ' + labelOf(pred)),
                    h('span', { class: 'pill' }, 'واقعیت: ' + (c.real === 'neither' ? 'هیچ‌کدوم (روباه!)' : labelOf(c.real)))
                  ),
                  h('p', { class: 'small', style: 'margin-bottom:0' }, c.note)
                );

                if (caseIdx >= 2) {
                  testBtn.textContent = caseIdx < CASES.length - 1 ? '🧪 تست قوانین روی عکس بعدی' : '🔄 تست دوباره از اول';
                  ctl.unlock();
                }
              }

              el.append(
                h('div', { class: 'widget' },
                  testCard,
                  h('div', { class: 'row center', style: 'margin-bottom:14px' }, testBtn),
                  h('b', { class: 'small' }, '📜 قانون‌های دستی برنامهٔ تو (کلیک برای روشن/خاموش):'),
                  rulesGrid
                )
              );
              kit.teacher(el, 'تاکید کن که حتی اگه ۱۰۰ تا قانون دستی هم بنویسیم، باز دنیای واقعی پر از استثناست (هاسکی، گربه اسفینکس، روباه). برای همینه هوش مصنوعی اختراع شد!');
            },

            /* اسلاید ۲: مقایسهٔ انیمیشنی قانون‌نویسی در برابر یادگیری از مثال‌ها */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('دیدی چرا قانون‌نویسی دستی کم آورد؟ تو خودت وقتی یاد گرفتی سگ و گربه رو بشناسی، کسی برات فرمولِ گوش و دم ننوشت — فقط <b>صدها مثال دیدی</b> و مغزت خودش <b>الگوها</b> رو کشف کرد. هوش مصنوعی دقیقاً همین کار رو می‌کنه! تعداد مثال‌ها رو بالا ببر و ببین دقتش چجوری می‌پره بالا 👇')
              );

              const accBar = h('i', { style: 'width:40%' });
              const accLabel = h('b', { style: 'color:var(--accent)' }, fa(40) + '٪ دقت');
              const aiStatus = h('div', { class: 'small muted' }, 'هنوز مثالی ندیده — تقریباً شانسی حدس می‌زنه.');
              const stream = h('div', { class: 'row center', style: 'font-size:1.55rem;min-height:36px' }, '🐱 🐶 ❓');

              const STAGES = [
                { n: 10, acc: 56, icons: '🐱 🐶 🐱 🐶', msg: '۱۰ مثال دید: فقط حالت‌های خیلی ساده رو فهمید، هنوز روی هاسکی اشتباه می‌کنه.' },
                { n: 200, acc: 81, icons: '🐱 🐶 🐺 🐱 🐶 🦊', msg: '۲۰۰ مثال دید: الگوی چشم، پوزه و فرم صورت رو کم‌کم یاد گرفت!' },
                { n: 10000, acc: 97, icons: '🐱 🐶 🐺 🐱✨ 🦊 ✅', msg: '۱۰٬۰۰۰ مثال دید: الان حتی هاسکی و گربهٔ اسفینکس و روباه رو هم دقیق تشخیص می‌ده! 🔥' }
              ];
              let trained = false;

              const trainBtns = STAGES.map((st) => kit.btn(`📸 ${fa(st.n)} مثال`, async () => {
                kit.sound('magic');
                stream.textContent = '⏳ در حال آموزش روی مثال‌ها...';
                await kit.sleep(280);
                if (!alive) return;
                stream.textContent = st.icons;
                accBar.style.width = st.acc + '%';
                accLabel.textContent = fa(st.acc) + '٪ دقت';
                aiStatus.textContent = st.msg;
                kit.sound(st.acc > 90 ? 'win' : 'pop');
                if (st.acc > 90) { kit.confetti(70); kit.xp(10, accLabel); }
                if (!trained) { trained = true; ctl.unlock(); }
              }, 'primary small'));

              const comp = h('div', { class: 'ch2-compare' },
                h('div', { class: 'ch2-comp-box' },
                  h('h3', {}, '📜 برنامهٔ معمولی (قانون ثابت)'),
                  h('div', { class: 'ch2-pipe' }, h('span', {}, '🧑🏻‍💻 قانون دستی'), h('span', {}, '←'), h('span', {}, '💻 اجرا'), h('span', {}, '←'), h('span', {}, '📤 خروجی')),
                  h('p', { class: 'small muted' }, 'برای کارهای دقیق مثل ماشین‌حساب عالیه، ولی جلوی عکس و صدا و استثناها گیر می‌کنه.')
                ),
                h('div', { class: 'ch2-comp-box ai' },
                  h('h3', {}, '🧠 هوش مصنوعی (یادگیری از مثال)'),
                  h('div', { class: 'ch2-pipe' }, h('span', {}, '📸 مثال زیاد'), h('span', {}, '←'), h('span', {}, '🤖 کشف الگو'), h('span', {}, '←'), h('span', {}, '✨ تشخیص هوشمند')),
                  stream,
                  h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'small' }, 'دقت مدل:'), accLabel),
                  h('div', { class: 'ch2-meter' }, accBar),
                  aiStatus,
                  h('div', { class: 'row center' }, trainBtns)
                )
              );

              el.append(h('div', { class: 'widget' }, comp));
            },

            /* اسلاید ۳: Google Quick, Draw! + کوئیز */
            (el, ctl) => {
              ctl.wait();
              kit.tryReal(el, {
                name: 'Google Quick, Draw!',
                url: 'https://quickdraw.withgoogle.com',
                emoji: '✏️',
                what: 'یه بازی واقعی از آزمایشگاه هوش مصنوعی گوگل! فقط <b>۲۰ ثانیه</b> وقت داری یه شکل بکشی و مدلی که از <b>میلیون‌ها نقاشی آدم‌ها</b> یاد گرفته، زنده حدس می‌زنه چی می‌کشی!',
                steps: [
                  'سایت <b>Quick, Draw!</b> رو باز کنین (بدون نیاز به ثبت‌نام).',
                  'دکمهٔ <b>Let\'s Draw!</b> رو بزنین و شکل رو بکشین.',
                  'در پایان روی نقاشی‌هاتون کلیک کنین تا ببینین مدل از روی چه الگوهایی حدس زد!'
                ],
                tip: 'اگه کلمه انگلیسی بود، احمدرضا سریع ترجمه‌ش رو می‌گه تا تمرکزت رو نقاشی باشه.'
              });

              kit.quizSet(el, [
                {
                  emoji: '🧠',
                  q: 'فرق اصلی «برنامهٔ معمولی» با «هوش مصنوعی» چیه؟',
                  options: [
                    'در برنامهٔ معمولی انسان همهٔ قانون‌ها رو می‌نویسه، ولی هوش مصنوعی از روی مثال‌ها الگو یاد می‌گیره',
                    'هوش مصنوعی بدون برق کار می‌کنه',
                    'برنامهٔ معمولی فقط روی لپ‌تاپ اجرا می‌شه'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! این هستهٔ اصلی یادگیری ماشینی و هوش مصنوعیه.',
                  hint: 'تو مقایسهٔ اسلاید قبل، هوش مصنوعی چجوری به ۹۷٪ دقت رسید؟'
                },
                {
                  emoji: '📸',
                  q: 'برای اینکه یه مدل هوش مصنوعی عکس سگ و گربه رو دقیق بشناسه، به چی نیاز داره؟',
                  options: ['فقط ۲ تا عکس', 'هزاران عکس متنوع از نژادها و زاویه‌های مختلف', 'فقط یه خط قانون ثابت'],
                  answer: 1,
                  explain: 'ایول! دادهٔ بیشتر و متنوع‌تر = یادگیری قوی‌تر و خطای کمتر.',
                  hint: 'وقتی ۱۰٬۰۰۰ مثال نشونش دادیم چه اتفاقی افتاد؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۲: کجاها هوش مصنوعی قایم شده؟
         ===================================================== */
      {
        id: 'around-us',
        emoji: '🏙️',
        title: 'کجاها هوش مصنوعی قایم شده؟',
        desc: '۸ هوش مصنوعی واقعی تو خونه و شهر + بازی تشخیص سریع',
        render(stage, kit) {
          const { h, fa } = kit;

          kit.flow(stage, [
            /* اسلاید ۱: نقشهٔ SVG مدرن خونه و شهر با ۸ نقطهٔ کلیکی */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('خیلی‌ها فکر می‌کنن هوش مصنوعی فقط تو فیلم‌های علمی‌تخیلیه، ولی همین الان تو اتاق و گوشی خودت هم پر از هوش مصنوعیه! روی <b>۸ نقطهٔ روشن</b> توی این نقشهٔ خونه و شهر کلیک کن و کشفشون کن 👇')
              );

              const SPOTS = [
                { id: 'face', x: 110, y: 125, emoji: '📱', title: 'قفل چهرهٔ گوشی', desc: 'دوربین صورت تو رو تحلیل می‌کنه و حتی با عینک یا تغییر نور هم می‌شناستت.' },
                { id: 'yt', x: 245, y: 105, emoji: '📺', title: 'پیشنهاد ویدیو (YouTube)', desc: 'از ویدیوهایی که می‌بینی سلیقه‌ت رو یاد می‌گیره و ویدیوهای مرتبط رو جلو میاره.' },
                { id: 'cam', x: 380, y: 130, emoji: '📸', title: 'حالت شب دوربین', desc: 'تو تاریکی چند فریم می‌گیره و با هوش مصنوعی نویز رو حذف و نور رو بازسازی می‌کنه.' },
                { id: 'spam', x: 155, y: 220, emoji: '📧', title: 'فیلتر اسپم ایمیل', desc: 'ایمیل‌های کلاهبرداری و تبلیغاتی رو قبل از رسیدن به صندوق اصلی جدا می‌کنه.' },
                { id: 'game', x: 315, y: 215, emoji: '🎮', title: 'هوش مصنوعی بازی‌ها', desc: 'شخصیت‌ها و دشمن‌های داخل بازی تصمیم می‌گیرن کجا سنگر بگیرن یا چجوری واکنش بدن.' },
                { id: 'vac', x: 235, y: 295, emoji: '🧹', title: 'جاروبرقی رباتیک', desc: 'با سنسورها نقشهٔ اتاق رو می‌سازه، مبل و پله رو تشخیص می‌ده و مسیر بهینه می‌ره.' },
                { id: 'trans', x: 545, y: 125, emoji: '🌐', title: 'مترجم هوشمند', desc: 'معنی کل جمله رو می‌فهمه و بین زبان‌ها ترجمهٔ طبیعی تحویل می‌ده.' },
                { id: 'maps', x: 655, y: 240, emoji: '🗺️', title: 'پیش‌بینی ترافیک نقشه', desc: 'سرعت هزاران ماشین رو تحلیل می‌کنه و سریع‌ترین مسیر رو پیشنهاد می‌ده.' }
              ];

              const found = new Set();
              const infoBox = h('div', { class: 'note pop-in' }, '👆 روی یکی از دایره‌های درخشان توی نقشه (یا برچسب‌های زیرش) کلیک کن.');
              const prog = h('div', { class: 'center small muted', style: 'margin:8px 0' }, `کشف‌شده: ${fa(0)} از ${fa(SPOTS.length)} (حداقل ${fa(4)} تا پیدا کن)`);

              const sceneSvg = kit.svg('svg', { viewBox: '0 0 760 345', class: 'ch2-scene-svg', role: 'img', 'aria-label': 'نقشهٔ خونه و شهر هوش مصنوعی' },
                kit.svg('rect', { x: 0, y: 0, width: 760, height: 345, fill: 'var(--card-solid)' }),
                // Left: Modern Room
                kit.svg('rect', { x: 18, y: 20, width: 440, height: 305, rx: 22, fill: 'color-mix(in srgb, var(--accent) 9%, var(--card-solid))', stroke: 'var(--card-border)', 'stroke-width': 2 }),
                kit.svg('text', { x: 238, y: 50, 'text-anchor': 'middle', fill: 'var(--text)', 'font-size': 16, 'font-weight': 800, text: '🏠 فضای خونه و اتاق' }),
                kit.svg('rect', { x: 28, y: 264, width: 420, height: 50, rx: 12, fill: 'color-mix(in srgb, var(--accent2) 9%, var(--card-solid))' }),
                // Right: Smart City
                kit.svg('rect', { x: 474, y: 20, width: 268, height: 305, rx: 22, fill: 'color-mix(in srgb, var(--accent3) 10%, var(--card-solid))', stroke: 'var(--card-border)', 'stroke-width': 2 }),
                kit.svg('text', { x: 608, y: 50, 'text-anchor': 'middle', fill: 'var(--text)', 'font-size': 16, 'font-weight': 800, text: '🏙️ بیرون در شهر' }),
                kit.svg('rect', { x: 494, y: 118, width: 66, height: 132, rx: 10, fill: 'color-mix(in srgb, var(--accent) 18%, var(--card-solid))' }),
                kit.svg('rect', { x: 574, y: 84, width: 72, height: 166, rx: 10, fill: 'color-mix(in srgb, var(--accent2) 18%, var(--card-solid))' }),
                kit.svg('rect', { x: 658, y: 132, width: 66, height: 118, rx: 10, fill: 'color-mix(in srgb, var(--accent3) 20%, var(--card-solid))' }),
                kit.svg('rect', { x: 486, y: 256, width: 244, height: 56, rx: 12, fill: 'color-mix(in srgb, var(--text) 12%, var(--card-solid))' }),
                kit.svg('line', { x1: 500, y1: 284, x2: 716, y2: 284, stroke: 'var(--warn)', 'stroke-width': 3, 'stroke-dasharray': '14 10' })
              );

              const pillWrap = h('div', { class: 'ch2-spot-list' });
              const circleMap = new Map();
              const pillMap = new Map();

              function selectSpot(sp) {
                const first = !found.has(sp.id);
                found.add(sp.id);
                kit.sound(first ? 'pop' : 'click');
                if (first) kit.xp(3);
                const c = circleMap.get(sp.id);
                if (c) { c.bg.setAttribute('stroke', 'var(--good)'); c.ring.style.display = 'none'; }
                pillMap.forEach((p, id) => {
                  p.classList.toggle('active', id === sp.id);
                  if (found.has(id)) p.classList.add('found');
                });
                infoBox.className = 'note good pop-in';
                infoBox.innerHTML = `<b>${sp.emoji} ${sp.title}:</b> ${sp.desc}`;
                if (found.size === SPOTS.length) {
                  prog.innerHTML = `🏆 ایول! هر <b>${fa(SPOTS.length)}</b> مورد رو کشف کردی!`;
                  kit.sound('win'); kit.confetti(65);
                } else if (found.size >= 4) {
                  prog.innerHTML = `✅ عالی! <b>${fa(found.size)} از ${fa(SPOTS.length)}</b> کشف شد — می‌تونی بقیه رو هم ببینی یا بری قدم بعدی.`;
                  ctl.unlock();
                } else {
                  prog.textContent = `کشف‌شده: ${fa(found.size)} از ${fa(SPOTS.length)} (${fa(4 - found.size)} تای دیگه برای ادامه)`;
                }
              }

              SPOTS.forEach((sp) => {
                const ring = kit.svg('circle', { cx: sp.x, cy: sp.y, r: 28, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.5, class: 'ch2-hs-ring' });
                const bg = kit.svg('circle', { cx: sp.x, cy: sp.y, r: 24, fill: 'var(--card-solid)', stroke: 'var(--accent2)', 'stroke-width': 3 });
                const txt = kit.svg('text', { x: sp.x, y: sp.y + 8, 'text-anchor': 'middle', 'font-size': 23, text: sp.emoji });
                sceneSvg.append(kit.svg('g', { class: 'ch2-hotspot', onclick: () => selectSpot(sp) }, ring, bg, txt));
                circleMap.set(sp.id, { bg, ring });

                const pill = h('button', { type: 'button', class: 'ch2-spot-pill', onclick: () => selectSpot(sp) }, sp.emoji + ' ' + sp.title);
                pillMap.set(sp.id, pill);
                pillWrap.append(pill);
              });

              el.append(h('div', { class: 'widget' }, h('div', { class: 'ch2-scene-wrap' }, sceneSvg), prog, infoBox, pillWrap));
            },

            /* اسلاید ۲: بازی سریع «هوش مصنوعی یا برنامهٔ معمولی؟» (۸ کارت) */
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('چالش سریع! ۸ تا کارت پشت سر هم میاد — تشخیص بده کدومش <b>هوش مصنوعی داره</b> و کدومش فقط یه <b>برنامه یا وسیلهٔ معمولیه</b> 👇'));

              const DECK = [
                { emoji: '🧮', name: 'ماشین‌حساب ساده', isAI: false, exp: 'نه! فقط قانون‌های ثابت ریاضی رو اجرا می‌کنه و یادگیری نداره.' },
                { emoji: '⌨️', name: 'تصحیح خودکار کیبورد', isAI: true, exp: 'آره! از میلیون‌ها جمله یاد گرفته تا غلط‌های تایپی رو هوشمندانه حدس بزنه.' },
                { emoji: '💡', name: 'کلید برق دیوار', isAI: false, exp: 'نه! فقط جریان برق رو وصل و قطع می‌کنه.' },
                { emoji: '🌐', name: 'مترجم گوگل', isAI: true, exp: 'آره! با مدل‌های زبانی روی میلیون‌ها متن آموزش دیده.' },
                { emoji: '⏰', name: 'ساعت زنگ‌دار ساده', isAI: false, exp: 'نه! فقط روی یک ساعت ثابت زنگ می‌زنه.' },
                { emoji: '♟️', name: 'اپ شطرنج هوشمند', isAI: true, exp: 'آره! موقعیت صفحه رو تحلیل می‌کنه و بهترین حرکت‌ها رو یاد گرفته.' },
                { emoji: '🍞', name: 'توستر نون', isAI: false, exp: 'نه! فقط یه تایمر و المنت حرارتی ساده‌ست.' },
                { emoji: '🎵', name: 'پیشنهاد آهنگ بعدی', isAI: true, exp: 'آره! سلیقهٔ شنیداری تو رو از الگوهای پخش یاد می‌گیره.' }
              ];

              let idx = 0, score = 0, answered = false;
              const stat = h('div', { class: 'center small muted' });
              const cardBox = h('div', { class: 'ch2-sort-card' });
              const fbBox = h('div');

              function renderCard() {
                if (idx >= DECK.length) {
                  cardBox.innerHTML = '';
                  cardBox.append(
                    h('div', { class: 'big-emoji' }, '🏆'),
                    h('h3', {}, `دمت گرم! ${fa(score)} از ${fa(DECK.length)} درست!`),
                    h('p', { class: 'small muted' }, 'الان دقیق می‌دونی چه سیستمی یاد می‌گیره و چه سیستمی فقط قانون ثابت داره.'),
                    kit.btn('🔄 بازی دوباره', () => { idx = 0; score = 0; renderCard(); }, 'ghost small')
                  );
                  fbBox.innerHTML = '';
                  kit.sound('win'); kit.confetti(70);
                  ctl.unlock();
                  return;
                }
                answered = false;
                const item = DECK[idx];
                stat.innerHTML = `کارت <b>${fa(idx + 1)}</b> از <b>${fa(DECK.length)}</b> • درست: <b>${fa(score)}</b>`;
                fbBox.innerHTML = '';
                cardBox.innerHTML = '';
                cardBox.className = 'ch2-sort-card pop-in';

                const pick = (guessAI) => {
                  if (answered) return;
                  answered = true;
                  const ok = guessAI === item.isAI;
                  if (ok) { score++; kit.sound('good'); kit.xp(4, cardBox); }
                  else { kit.sound('bad'); cardBox.classList.add('shake'); }
                  fbBox.innerHTML = '';
                  fbBox.append(
                    h('div', { class: 'note pop-in ' + (ok ? 'good' : 'warn') }, h('b', {}, ok ? '✅ دقیقاً! ' : '🤔 نکته: '), item.exp),
                    h('div', { class: 'row center' }, kit.btn(idx < DECK.length - 1 ? 'کارت بعدی ←' : 'دیدن نتیجه 🏆', () => { idx++; renderCard(); }, 'primary'))
                  );
                };

                cardBox.append(
                  h('div', { class: 'big-emoji' }, item.emoji),
                  h('h3', {}, item.name),
                  h('div', { class: 'row center', style: 'margin-top:12px' },
                    kit.btn('🤖 هوش مصنوعی داره', () => pick(true), 'primary'),
                    kit.btn('⚙️ برنامه/وسیلهٔ معمولیه', () => pick(false), 'ghost')
                  )
                );
              }

              renderCard();
              el.append(h('div', { class: 'widget' }, stat, cardBox, fbBox));
            },

            /* اسلاید ۳: کوئیز */
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🗺️',
                  q: 'اپلیکیشن نقشه چجوری از هوش مصنوعی استفاده می‌کنه؟',
                  options: ['ترافیک رو پیش‌بینی می‌کنه و سریع‌ترین مسیر رو پیدا می‌کنه', 'فقط یه عکس ثابت از شهر نشون می‌ده', 'رنگ ماشین‌ها رو عوض می‌کنه'],
                  answer: 0,
                  explain: 'آفرین! از داده‌های ترافیک یاد می‌گیره کدوم خیابون خلوت‌تره.',
                  hint: 'توی نقشهٔ شهر روی آیکون 🗺️ چی دیدیم؟'
                },
                {
                  emoji: '🧮',
                  q: 'چرا یه ماشین‌حساب ساده هوش مصنوعی نیست؟',
                  options: ['چون صفحه‌ش سیاه‌وسفیده', 'چون فقط قانون‌های ثابت ریاضی رو اجرا می‌کنه و از مثال یاد نمی‌گیره', 'چون باتری می‌خوره'],
                  answer: 1,
                  explain: 'دقیقاً! سیستم بدون یادگیری، فقط یه برنامهٔ معمولیه.',
                  hint: 'آیا ماشین‌حساب با دیدن مثال‌های بیشتر بهتر می‌شه؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۳: داستان واقعی هوش مصنوعی
         ===================================================== */
      {
        id: 'history',
        emoji: '⏳',
        title: 'داستان واقعی هوش مصنوعی',
        desc: 'از آلن تورینگ ۱۹۵۰ تا جمینای و ایجنت‌های ۲۰۲۶ + بازی آزمون تورینگ',
        render(stage, kit) {
          const { h, fa } = kit;

          kit.flow(stage, [
            /* اسلاید ۱: خط زمان ۸ ایستگاه کلیدی (۱۹۵۰ تا ۲۰۲۶) */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('خیلی‌ها فکر می‌کنن هوش مصنوعی همین یکی دو سال پیش اختراع شده، ولی قصه‌ش بیش از <b>۷۵ ساله</b>! روی سال‌ها کلیک کن تا ۸ نقطهٔ عطف تاریخ هوش مصنوعی رو ببینیم 👇')
              );

              const EVENTS = [
                { year: '۱۹۵۰', emoji: '🧠', title: 'آلن تورینگ و آزمون تورینگ', story: 'ریاضی‌دان نابغه <b>آلن تورینگ</b> پرسید «آیا ماشین‌ها می‌تونن فکر کنن؟» و بازی معروف <b>آزمون تورینگ</b> رو طراحی کرد که اسلاید بعدی بازیش می‌کنیم!' },
                { year: '۱۹۵۶', emoji: '🎓', title: 'تولد اسم «هوش مصنوعی»', story: 'دانشمندا در کنفرانس دانشگاه دارتموث برای اولین بار اسم <b>Artificial Intelligence (هوش مصنوعی)</b> رو روی این شاخهٔ علمی گذاشتن.' },
                { year: '۱۹۹۷', emoji: '♟️', title: 'دیپ بلو (Deep Blue) در شطرنج', story: 'برای اولین بار یه کامپیوتر تونست قهرمان شطرنج جهان (گری کاسپاروف) رو شکست بده و دنیا رو شوکه کرد!' },
                { year: '۲۰۱۲', emoji: '👁️', title: 'انقلاب یادگیری عمیق (Deep Learning)', story: 'شبکه‌های عصبی عمیق در مسابقهٔ تشخیص تصویر (ImageNet) با اختلاف عظیمی برنده شدن و موج مدرن هوش مصنوعی شروع شد.' },
                { year: '۲۰۱۶', emoji: '⚫⚪', title: 'آلفاگو (AlphaGo) در بازی گو', story: 'بازی «گو» از شطرنج خیلی پیچیده‌تره. هوش مصنوعی گوگل (AlphaGo) قهرمان جهان رو برد و حرکت‌هایی زد که هیچ انسانی قبلاً ندیده بود!' },
                { year: '۲۰۱۷', emoji: '⚡', title: 'اختراع معماری ترنسفورمر (Transformer)', story: 'محقق‌های گوگل معماری <b>Transformer</b> رو ساختن — موتور اصلیِ همه‌چیزهایی که امروز می‌بینیم در فهم زبان و متن!' },
                { year: '۲۰۲۲', emoji: '💬', title: 'چت‌جی‌پی‌تی (ChatGPT)', story: 'برای اولین بار میلیون‌ها آدم در دنیا تونستن مستقیم و طبیعی با هوش مصنوعی چت کنن، کد بنویسن و سوال بپرسن.' },
                { year: '۲۰۲۳–۲۰۲۶', emoji: '🚀', title: 'جمینای (Gemini) و ایجنت‌های هوشمند (AI Agents)', story: 'مدل‌های چندرسانه‌ای مثل <b>Gemini</b> هم‌زمان متن، تصویر، ویدیو و کد می‌فهمن؛ و نسل جدید <b>AI Agents</b> خودشون برنامه‌ریزی می‌کنن و پروژه می‌سازن!' }
              ];

              let cur = 0;
              const seen = new Set([0]);
              const strip = h('div', { class: 'ch2-tl-strip' });
              const detail = h('div', { class: 'ch2-tl-detail' });
              const prog = h('div', { class: 'small muted center', style: 'margin-top:8px' });
              const nodeEls = [];

              function showEvent(i) {
                cur = i; seen.add(i);
                kit.sound('click');
                nodeEls.forEach((n, idx) => {
                  n.classList.toggle('cur', idx === cur);
                  n.classList.toggle('seen', seen.has(idx) && idx !== cur);
                });
                const ev = EVENTS[cur];
                const prevB = kit.btn('→ قبلی', () => { if (cur > 0) showEvent(cur - 1); }, 'ghost small');
                const nextB = kit.btn('بعدی ←', () => { if (cur < EVENTS.length - 1) showEvent(cur + 1); }, 'primary small');
                prevB.disabled = cur === 0;
                nextB.disabled = cur === EVENTS.length - 1;

                detail.innerHTML = '';
                detail.className = 'ch2-tl-detail pop-in';
                detail.append(
                  h('div', { class: 'row', style: 'justify-content:space-between' },
                    h('span', { class: 'pill' }, '📅 سال ' + ev.year),
                    h('span', { class: 'small muted' }, `${fa(cur + 1)} از ${fa(EVENTS.length)}`)
                  ),
                  h('div', { class: 'row', style: 'margin:8px 0' },
                    h('span', { class: 'big-emoji', style: 'font-size:2.4rem' }, ev.emoji),
                    h('h3', { style: 'margin:0' }, ev.title)
                  ),
                  h('p', { html: ev.story }),
                  h('div', { class: 'row', style: 'justify-content:space-between;margin-top:10px' }, prevB, nextB)
                );

                if (seen.size >= 4) {
                  prog.innerHTML = `✅ <b>${fa(seen.size)} از ${fa(EVENTS.length)}</b> ایستگاه رو دیدی (بقیش رو هم ببین، خیلی جذابه!)`;
                  ctl.unlock();
                } else {
                  prog.textContent = `دیده شده: ${fa(seen.size)} از ${fa(4)} ایستگاه برای ادامه`;
                }
              }

              EVENTS.forEach((ev, idx) => {
                const n = h('button', { type: 'button', class: 'ch2-tl-node', onclick: () => showEvent(idx) },
                  h('div', { style: 'font-size:1.6rem' }, ev.emoji),
                  h('div', { class: 'ch2-tl-year' }, ev.year)
                );
                nodeEls.push(n);
                strip.append(n);
              });

              showEvent(0);
              el.append(h('div', { class: 'widget' }, strip, detail, prog));
            },

            /* اسلاید ۲: بازی آزمون تورینگ (۳ راند) */
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا وقت <b>آزمون تورینگ</b>ه! پشت دو تا پرده، یه <b>آدم واقعی</b> و یه <b>بات</b> به یه سوال جواب دادن. توی ۳ راند تشخیص بده کدوم پرده <b>آدم واقعیه</b> 👇')
              );

              const ROUNDS = [
                {
                  q: '🍕 پیتزا بهتره یا همبرگر؟',
                  a: 'به عنوان یک سامانهٔ پردازش زبان، دستگاه گوارش ندارم؛ اما بر اساس آمار، هر دو غذای محبوبی محسوب می‌شوند.',
                  b: 'سخت شد! ولی پیتزا پپرونی داغ وقتی گرسنه‌ای هیچ رقیبی نداره 😋',
                  human: 'b',
                  why: 'پردهٔ B کاملاً مثل یه آدم با حس و سلیقه جواب داد، ولی پردهٔ A مثل رباتِ کتابی حرف زد!'
                },
                {
                  q: '🎮 اگه وسط بازی آنلاین نت قطع شه چیکار می‌کنی؟',
                  a: 'اول دو ثانیه به مانیتور زل می‌زنم، بعد می‌دوم سمت مودم ببینم چراغش چرا قرمز شده! 😂',
                  b: 'در صورت قطع اتصال شبکه، بررسی کابل اترنت و راه‌اندازی مجدد روتر توصیه می‌گردد.',
                  human: 'a',
                  why: 'آفرین! پردهٔ A تجربهٔ واقعیِ هر گیمریه، ولی پردهٔ B مثل دفترچه راهنمای مودم جواب داد!'
                },
                {
                  q: '⚽ دیروز بعد از مدرسه چیکار کردی؟',
                  a: 'با بچه‌ها رفتیم فوتبال، یه شوت زدم توپ افتاد پشت دیوار و ده دقیقه دنبالش بودیم 😅',
                  b: 'من دیروز عالی بودم! هر زمان دوست داشته باشی می‌تونم قوانین فوتبال یا تمرین‌های حرفه‌ای برات توضیح بدم!',
                  human: 'a',
                  why: 'دیدی؟ این باتِ مدرن (پردهٔ B) خیلی طبیعی حرف زد ولی هیچ خاطرهٔ واقعی از مدرسه و توپ نداره!'
                }
              ];

              let rIdx = 0, wins = 0, locked = false;
              const box = h('div', { class: 'widget' });

              function renderRound() {
                if (rIdx >= ROUNDS.length) {
                  box.innerHTML = '';
                  box.append(
                    h('div', { class: 'center stack' },
                      h('div', { class: 'big-emoji' }, '🕵️‍♂️🏆'),
                      h('h3', {}, `آزمون تورینگ تموم شد: ${fa(wins)} از ${fa(ROUNDS.length)} درست!`),
                      h('p', { class: 'small muted' }, 'بات‌های جدید انقدر طبیعی می‌نویسن که گاهی تشخیصشون سخته — پس همیشه باید حواسمون باشه با ماشین حرف می‌زنیم نه انسان!'),
                      kit.btn('🔄 بازی دوباره', () => { rIdx = 0; wins = 0; renderRound(); }, 'ghost small')
                    )
                  );
                  kit.sound('win');
                  ctl.unlock();
                  return;
                }
                locked = false;
                const rd = ROUNDS[rIdx];
                const fb = h('div');
                box.innerHTML = '';

                const cA = h('button', { type: 'button', class: 'ch2-curtain', onclick: () => choose('a', cA, cB, fb) },
                  h('span', { class: 'pill' }, '🎭 پردهٔ A'), h('div', {}, `«${rd.a}»`)
                );
                const cB = h('button', { type: 'button', class: 'ch2-curtain', onclick: () => choose('b', cB, cA, fb) },
                  h('span', { class: 'pill' }, '🎭 پردهٔ B'), h('div', {}, `«${rd.b}»`)
                );

                box.append(
                  h('div', { class: 'small muted center' }, `راند ${fa(rIdx + 1)} از ${fa(ROUNDS.length)}`),
                  h('h3', { class: 'center' }, 'سوال: ' + rd.q),
                  h('div', { class: 'center small muted', html: 'کدوم پرده <b>آدم واقعیه</b>؟ کلیک کن!' }),
                  h('div', { class: 'ch2-curtains' }, cA, cB),
                  fb
                );
              }

              function choose(side, pickedEl, otherEl, fb) {
                if (locked) return;
                locked = true;
                const rd = ROUNDS[rIdx];
                const ok = side === rd.human;
                if (ok) { wins++; kit.sound('good'); kit.xp(8, pickedEl); pickedEl.classList.add('right'); }
                else { kit.sound('bad'); pickedEl.classList.add('wrong', 'shake'); otherEl.classList.add('right'); }
                fb.append(
                  h('div', { class: 'note pop-in ' + (ok ? 'good' : 'warn') }, (ok ? '✅ ایول! ' : '😄 گول خوردی! ') + rd.why),
                  h('div', { class: 'row center' }, kit.btn(rIdx < ROUNDS.length - 1 ? 'راند بعدی ←' : 'دیدن نتیجه 🏆', () => { rIdx++; renderRound(); }, 'primary'))
                );
              }

              renderRound();
              el.append(box);
            },

            /* اسلاید ۳: کوئیز */
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🎓',
                  q: 'اسم «هوش مصنوعی» اولین بار چه سالی انتخاب شد؟',
                  options: ['سال ۱۹۵۶ در کنفرانس دارتموث', 'سال ۲۰۲۲ همراه با چت‌جی‌پی‌تی', 'سال ۱۹۹۷ در مسابقه شطرنج'],
                  answer: 0,
                  explain: 'دقیقاً! از ۱۹۵۶ به طور رسمی اسم این علم شد هوش مصنوعی.',
                  hint: 'دومین ایستگاه توی خط زمان بالا رو یادت بیار!'
                },
                {
                  emoji: '⚡',
                  q: 'معماری «ترنسفورمر (Transformer)» در سال ۲۰۱۷ باعث چه جهش بزرگی شد؟',
                  options: ['ساخت ماشین‌های پرنده', 'فهمیدن و تولید عمیق زبان و متن (پایهٔ Gemini و ChatGPT)', 'ساخت مانیتور رنگی'],
                  answer: 1,
                  explain: 'ایول! ترنسفورمر همون موتوریه که دنیای مدل‌های زبانی رو متحول کرد.',
                  hint: 'بعد از ۲۰۱۷ کدوم فناوری‌ها به وجود اومدن؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۴: هوش محدود، هوش عمومی و افسانه‌ها
         ===================================================== */
      {
        id: 'kinds',
        emoji: '🎭',
        title: 'هوش محدود، هوش عمومی و افسانه‌ها',
        desc: 'قهرمان تک‌کاره در برابر انسان + ۶ کارت افسانه یا واقعیت',
        render(stage, kit) {
          const { h, fa } = kit;

          kit.flow(stage, [
            /* اسلاید ۱: مقایسهٔ مهارت هوش محدود (Narrow AI) با انسان */
            (el) => {
              el.append(
                kit.say('همهٔ هوش مصنوعی‌هایی که امروز وجود دارن بهشون می‌گن <b>هوش محدود یا تک‌کاره (Narrow AI)</b> — یعنی تو تخصصِ خودشون فوق‌العاده‌ان، ولی یه کار دیگه بدی دستشون هنگ می‌کنن! کارهای زیر رو بزن و مقایسه کن 👇')
              );

              const TASKS = [
                {
                  name: '♟️ شطرنج',
                  chess: { pct: 100, msg: 'قهرمان جهان رو هم می‌برم!' },
                  trans: { pct: 0, msg: 'فقط می‌تونم اسم مهره‌ها رو ترجمه کنم!' },
                  human: { pct: 80, msg: 'با تمرین خیلی قوی می‌شم.' }
                },
                {
                  name: '🥪 ساندویچ ساختن',
                  chess: { pct: 0, msg: 'مهرهٔ رخ رو بذارم لای نون؟! 😂' },
                  trans: { pct: 0, msg: 'ترجمه‌ش می‌شه Sandwich ولی دست ندارم!' },
                  human: { pct: 95, msg: 'راحت درست می‌کنم!' }
                },
                {
                  name: '🚲 دوچرخه‌سواری',
                  chess: { pct: 0, msg: 'فقط صفحهٔ ۶۴ خونه‌ای می‌شناسم!' },
                  trans: { pct: 0, msg: 'تعادل و رکاب بلد نیستم!' },
                  human: { pct: 92, msg: 'تعادل می‌گیرم و می‌رونم!' }
                },
                {
                  name: '🌐 ترجمهٔ ۱۰۰ زبان در ۱ ثانیه',
                  chess: { pct: 0, msg: 'فقط حرکت‌های شطرنج بلدم!' },
                  trans: { pct: 98, msg: 'تو کمتر از یه ثانیه انجام می‌دم ⚡' },
                  human: { pct: 55, msg: 'چند زبان یاد می‌گیرم ولی نه ۱۰۰ تا در ۱ ثانیه!' }
                },
                {
                  name: '🤝 همدلی با دوست ناراحت',
                  chess: { pct: 0, msg: 'احساسات تو قوانین شطرنج نیست.' },
                  trans: { pct: 5, msg: 'جمله‌ش رو می‌سازم ولی واقعاً حسش نمی‌کنم.' },
                  human: { pct: 100, msg: 'واقعاً درکش می‌کنم و کنارشم.' }
                }
              ];

              const taskBar = h('div', { class: 'row center' });
              const cardsRow = h('div', { class: 'ch2-skill-grid' });

              function showTask(i) {
                const t = TASKS[i];
                kit.sound('pop');
                taskBar.querySelectorAll('button').forEach((b, idx) => { b.className = 'btn small ' + (idx === i ? 'primary' : 'ghost'); });
                cardsRow.innerHTML = '';
                [
                  { who: '♟️ هوش مصنوعی شطرنج', d: t.chess },
                  { who: '🌐 هوش مصنوعی مترجم', d: t.trans },
                  { who: '🧑🏻 یاسین (انسان)', d: t.human }
                ].forEach(({ who, d }) => {
                  cardsRow.append(h('div', { class: 'ch2-skill-card pop-in' },
                    h('b', {}, who),
                    h('div', { class: 'ch2-meter', style: 'margin:8px 0' }, h('i', { style: `width:${d.pct}%` })),
                    h('span', { class: 'tag' }, fa(d.pct) + '٪'),
                    h('p', { class: 'small muted', style: 'margin:6px 0 0' }, d.msg)
                  ));
                });
              }

              TASKS.forEach((t, i) => taskBar.append(kit.btn(t.name, () => showTask(i), i === 0 ? 'primary small' : 'ghost small')));
              showTask(0);

              el.append(
                h('div', { class: 'widget' }, taskBar, cardsRow),
                h('div', { class: 'note' },
                  h('b', {}, '🧠 پس هوش مصنوعی عمومی (AGI) چیه؟ '),
                  'سیستمی که مثل انسان بتونه هر کار جدیدی رو یاد بگیره و در دنیای واقعی انجام بده — این نوع هوش مصنوعی ',
                  h('b', {}, 'هنوز وجود نداره'),
                  ' و دانشمندها دارن روش تحقیق می‌کنن.'
                )
              );
            },

            /* اسلاید ۲: بازی ۶ کارتهٔ افسانه یا واقعیت */
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('خیلی از شایعه‌ها و فیلم‌ها دربارهٔ هوش مصنوعی اغراق می‌کنن. این <b>۶ کارت</b> رو بررسی کن و بگو کدومش <b>واقعیته</b> و کدومش <b>افسانه</b> 👇'));

              const CARDS = [
                { q: 'هوش مصنوعی زنده‌ست و مثل ما آگاهی داره.', fact: false, exp: 'افسانه! هوش مصنوعی فقط نرم‌افزار و ریاضیه که روی سرور اجرا می‌شه.' },
                { q: 'هوش مصنوعی احساسات واقعی داره (خوشحال یا قهر می‌شه).', fact: false, exp: 'افسانه! می‌تونه متن احساسی تولید کنه ولی هیچ حس واقعی نداره.' },
                { q: 'هوش مصنوعی ممکنه اشتباه کنه یا چیز غلطی رو با اعتمادبه‌نفس بگه.', fact: true, exp: 'واقعیت! بهش می‌گن توهم (Hallucination) — پس همیشه باید جواب مهمش رو چک کنیم.' },
                { q: 'هوش مصنوعی از روی داده‌ها و مثال‌های زیاد یاد می‌گیره.', fact: true, exp: 'واقعیت! کیفیت آموزشش مستقیم به کیفیت داده‌هاش بستگی داره.' },
                { q: 'هوش مصنوعی برای کار کردن به برق و کامپیوترهای قوی نیاز داره.', fact: true, exp: 'واقعیت! پشتش دیتاسنترهای بزرگ با تراشه‌های قدرتمند و مصرف برق واقعی هست.' },
                { q: 'وقتی سیستم خاموشه، هوش مصنوعی مخفیانه نقشه می‌کشه!', fact: false, exp: 'افسانه! وقتی برق و اجرا قطع باشه، فقط یه فایلِ پر از عدد بی‌حرکت روی دیسکه.' }
              ];

              const doneSet = new Set();
              let rightCount = 0;
              const stat = h('div', { class: 'center small muted', style: 'margin-bottom:8px' }, `بررسی‌شده: ${fa(0)} از ${fa(CARDS.length)}`);
              const grid = h('div', { class: 'ch2-myth-grid' });

              CARDS.forEach((c, idx) => {
                const body = h('div', { style: 'font-weight:800' }, `«${c.q}»`);
                const actions = h('div', { class: 'row center' });
                const card = h('div', { class: 'ch2-myth-card' }, body, actions);

                const answer = (guessFact) => {
                  if (doneSet.has(idx)) return;
                  doneSet.add(idx);
                  const ok = guessFact === c.fact;
                  if (ok) { rightCount++; kit.sound('good'); kit.xp(5, card); }
                  else { kit.sound('bad'); card.classList.add('shake'); }
                  card.classList.add(ok ? 'done-good' : 'done-warn');
                  actions.innerHTML = '';
                  actions.append(
                    h('div', { class: 'small pop-in', style: 'text-align:right;width:100%' },
                      h('span', { class: 'pill ' + (c.fact ? 'good' : 'bad'), style: 'margin-bottom:6px' }, c.fact ? '✅ واقعیت' : '🚫 افسانه'),
                      h('div', {}, (ok ? 'درست زدی! ' : 'رازش اینه: ') + c.exp)
                    )
                  );
                  stat.innerHTML = `بررسی‌شده: <b>${fa(doneSet.size)}</b> از <b>${fa(CARDS.length)}</b> • درست: <b>${fa(rightCount)}</b>`;
                  if (doneSet.size >= 4) ctl.unlock();
                  if (doneSet.size === CARDS.length) { kit.sound('win'); kit.confetti(70); }
                };

                actions.append(
                  kit.btn('✅ واقعیت', () => answer(true), 'good small'),
                  kit.btn('🚫 افسانه', () => answer(false), 'bad small')
                );
                grid.append(card);
              });

              el.append(h('div', { class: 'widget' }, stat, grid));
            },

            /* اسلاید ۳: Google Gemini + کپی پرامپت + کوئیز */
            (el, ctl) => {
              ctl.wait();
              const promptText = 'سلام! من یاسینم و ۱۰ سالمه. آیا تو واقعاً زنده هستی و احساسات داری، یا فقط یه مدل هوش مصنوعی هستی؟ کوتاه و مهندسی ولی ساده توضیح بده!';
              const tryCard = kit.tryReal(el, {
                name: 'Google Gemini',
                url: 'https://gemini.google.com',
                emoji: '✨',
                what: 'بیا مستقیم از خودِ <b>Gemini</b> بپرسیم آیا واقعاً احساسات داره یا نه، و جوابش رو با چیزی که یاد گرفتیم مقایسه کنیم!',
                steps: [
                  'روی دکمهٔ کپی زیر بزن و توی <b>Gemini</b> پیست کن.',
                  'جوابش رو با هم بخونیم ببینیم چقدر صادقانه توضیح می‌ده!'
                ],
                tip: 'یادت باشه: هیچ اطلاعات شخصی مثل فامیلی، آدرس یا شماره تلفن تو چت نمی‌نویسیم.'
              });
              tryCard.append(
                h('div', { class: 'row', style: 'margin-top:10px' },
                  kit.btn('📋 کپی کردن متن سوال', () => kit.copy(promptText, 'متن سوال کپی شد! 📋'), 'ghost small')
                )
              );

              kit.quizSet(el, [
                {
                  emoji: '♟️',
                  q: 'یه هوش مصنوعی که قهرمان شطرنج جهانه، می‌تونه خودش دوچرخه‌سواری هم یاد بگیره؟',
                  options: ['آره، چون شطرنج بلده پس همه‌چی بلده', 'نه! چون هوش مصنوعی محدود (تک‌کاره) هست و فقط برای شطرنج ساخته شده', 'فقط اگه کیبورد داشته باشه'],
                  answer: 1,
                  explain: 'دقیقاً! هوش محدود (Narrow AI) فقط در کار تخصصی خودش قویه.',
                  hint: 'توی جدول مهارت‌های اسلاید ۱، ربات شطرنج در دوچرخه‌سواری چند درصد گرفت؟'
                },
                {
                  emoji: '🤖',
                  q: 'کدوم جمله دربارهٔ هوش مصنوعی «واقعیت» داره؟',
                  options: ['هوش مصنوعی احساسات واقعی داره', 'هوش مصنوعی برای کار کردن به داده، کامپیوترهای قوی و برق نیاز داره و ممکنه گاهی اشتباه کنه', 'هوش مصنوعی هیچ‌وقت اشتباه نمی‌کنه'],
                  answer: 1,
                  explain: 'ایول یاسین! فصل اول کامل شد و مثل یه مهندس واقعی پایه‌های کامپیوتر و هوش مصنوعی رو یاد گرفتی! 🚀',
                  hint: 'یادت میاد توی کارت‌های واقعیت و افسانه کدوم‌ها سبز شدن؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      }
    ]
  });
})();

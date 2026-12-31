/* مرحلهٔ ۱۰ — کارهای بزرگ (ایجنت‌ها) */
(function () {
  'use strict';

  const STYLE = `
  .ch10-cmp{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media (max-width:640px){.ch10-cmp{grid-template-columns:1fr}}
  .ch10-cmp-card{padding:16px;border-radius:18px;background:var(--card-solid);border:2px solid var(--card-border)}
  .ch10-cmp-card.agent{border-color:#ffb020;background:linear-gradient(135deg,color-mix(in srgb,#ffb020 14%,var(--card-solid)),var(--card-solid))}
  .ch10-ring-wrap{position:relative;width:min(320px,100%);height:250px;margin:10px auto}
  .ch10-ring-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .ch10-node{position:absolute;width:98px;padding:7px 5px;border-radius:16px;text-align:center;font-weight:800;font-size:.84rem;
    background:var(--card-solid);border:2px solid var(--card-border);transform:translate(-50%,-50%);cursor:pointer;
    transition:transform .25s,border-color .25s,box-shadow .25s,background .25s}
  .ch10-node.on{border-color:#ffb020;background:color-mix(in srgb,#ffb020 24%,var(--card-solid));
    transform:translate(-50%,-50%) scale(1.1);box-shadow:0 0 24px color-mix(in srgb,#ffb020 45%,transparent)}
  .ch10-node-e{font-size:1.5rem;display:block;line-height:1.2}
  .ch10-plan-btn{display:flex;align-items:center;gap:10px;width:100%;padding:11px 14px;border-radius:14px;border:2px solid var(--card-border);
    background:var(--card-solid);cursor:pointer;text-align:right;font-weight:700;transition:transform .15s,border-color .2s,background .2s}
  .ch10-plan-btn:hover{transform:translateX(-4px);border-color:#ffb020}
  .ch10-plan-btn.picked{border-color:var(--accent3);background:color-mix(in srgb,var(--accent3) 14%,var(--card-solid))}
  .ch10-badge-num{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:900;background:var(--chip);flex:none}
  .ch10-plan-btn.picked .ch10-badge-num{background:var(--accent);color:#fff}
  .ch10-exec-row{display:flex;align-items:flex-start;gap:10px;padding:10px 14px;border-radius:14px;background:var(--chip);
    border:2px solid transparent;transition:border-color .25s,background .25s}
  .ch10-exec-row.run{border-color:#ffb020;background:color-mix(in srgb,#ffb020 15%,var(--card-solid))}
  .ch10-exec-row.fail{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 15%,var(--card-solid))}
  .ch10-exec-row.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 15%,var(--card-solid))}
  .ch10-tool-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:10px}
  .ch10-tool{padding:11px 8px;border-radius:16px;border:2px solid var(--card-border);background:var(--card-solid);cursor:pointer;
    text-align:center;font-weight:800;font-size:.9rem;transition:transform .15s,border-color .2s,background .2s;user-select:none}
  .ch10-tool:hover{transform:translateY(-3px);border-color:#ffb020}
  .ch10-tool.on{border-color:#ffb020;background:color-mix(in srgb,#ffb020 22%,var(--card-solid));box-shadow:0 0 0 3px color-mix(in srgb,#ffb020 24%,transparent)}
  .ch10-tool-e{font-size:1.9rem;display:block;line-height:1.25}
  .ch10-console{background:#090e21;color:#e6f0ff;border:1px solid var(--card-border);border-radius:16px;padding:14px;
    font-size:.92rem;line-height:1.8;min-height:175px;display:flex;flex-direction:column;gap:8px}
  .ch10-console .muted{color:#9fb2d9}
  .ch10-log{padding:7px 11px;border-radius:10px;background:rgba(255,255,255,.06);border-inline-start:4px solid #5b8cff}
  .ch10-log.tool{border-inline-start-color:#ffb020;background:rgba(255,176,32,.12)}
  .ch10-log.obs{border-inline-start-color:#2fe0d0;background:rgba(47,224,208,.12)}
  .ch10-log.done{border-inline-start-color:#3ddc84;background:rgba(61,220,132,.16)}
  .ch10-pitch{position:relative;border-radius:20px;padding:18px 12px;background:linear-gradient(135deg,#0f4c3a,#186b4e);
    border:2px solid rgba(255,255,255,.25);color:#fff;overflow:hidden}
  .ch10-pitch-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;position:relative;z-index:2}
  @media (max-width:640px){.ch10-pitch-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .ch10-player{padding:10px 8px;border-radius:16px;background:rgba(10,18,36,.58);border:2px solid rgba(255,255,255,.2);
    text-align:center;transition:transform .25s,border-color .25s,box-shadow .25s}
  .ch10-player.active{border-color:#ffd166;transform:scale(1.07);box-shadow:0 0 24px rgba(255,209,102,.65);background:rgba(255,176,32,.28)}
  .ch10-player.bug{border-color:#ff5d7a;box-shadow:0 0 24px rgba(255,93,122,.65)}
  .ch10-car-pipe{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:center}
  @media (max-width:620px){.ch10-car-pipe{grid-template-columns:1fr}}
  .ch10-car-box{padding:12px;border-radius:16px;background:var(--card-solid);border:2px solid var(--card-border);text-align:center;transition:border-color .25s,transform .25s}
  .ch10-car-box.lit{border-color:#ffb020;transform:scale(1.03)}
  .ch10-timeline{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
  @media (max-width:740px){.ch10-timeline{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .ch10-tstep{padding:10px 8px;border-radius:14px;border:2px solid var(--card-border);background:var(--card-solid);text-align:center;cursor:pointer;
    font-size:.86rem;font-weight:800;transition:transform .2s,border-color .2s,background .2s}
  .ch10-tstep.on{border-color:var(--good);background:color-mix(in srgb,var(--good) 18%,var(--card-solid));transform:translateY(-3px)}
  .ch10-reveal{border:2px solid #ffb020;background:linear-gradient(135deg,color-mix(in srgb,#ffb020 18%,var(--card-solid)),color-mix(in srgb,var(--accent2) 14%,var(--card-solid)))}
  `;

  if (!document.getElementById('css-agents')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-agents', textContent: STYLE }));
  }

  App.registerChapter({
    id: 'agents',
    num: 10,
    color: '#ffb020',
    emoji: '🚀',
    cover: 'ch10.jpg',
    title: 'کارهای بزرگ (ایجنت‌ها)',
    subtitle: 'وقتی هوش مصنوعی فقط حرف نمی‌زنه — خودش دست به کار میشه!',
    intro: 'یاسین جان! تا الان دیدیم هوش مصنوعی بلده <b>حرف بزنه، نقاشی بکشه و کد بنویسه</b>. حالا ببین وقتی بهش <b>ابزار و اجازهٔ کار کردن</b> می‌دیم چه غولی می‌شه: اسمش می‌شه <b>ایجنت (Agent)</b>! 🚀🤖',
    lessons: [
      /* =====================================================
         درس ۱: ایجنت چیه؟ (Loop + Surprise Birthday Mission)
         ===================================================== */
      {
        id: 'what-agent',
        emoji: '🧠',
        title: 'ایجنت چیه؟',
        desc: 'فرقِ چت‌بات با ایجنت و چرخهٔ فکر کن ← انجام بده ← چک کن!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Chatbot vs Agent comparison
            (el) => {
              el.append(kit.say('یاسین! فرض کن می‌خوای برای تولد مامان یه جشن سورپرایز بگیری! 🎂 ببین فرق یه <b>چت‌بات معمولی</b> با یه <b>ایجنت (Agent)</b> چیه:'));
              el.append(
                h('div', { class: 'ch10-cmp' },
                  h('div', { class: 'ch10-cmp-card' },
                    h('div', { class: 'big-emoji', style: 'font-size:2.4rem' }, '💬'),
                    h('h3', { style: 'margin:4px 0' }, 'چت‌بات معمولی'),
                    h('p', { class: 'small', html: 'فقط بهت <b>جواب و پیشنهاد</b> می‌ده: «پیشنهاد می‌کنم یه کیک بگیری و بادکنک باد کنی!» ولی خودش از جاش تکون نمی‌خوره!' })),
                  h('div', { class: 'ch10-cmp-card agent' },
                    h('div', { class: 'big-emoji', style: 'font-size:2.4rem' }, '🤖🚀'),
                    h('h3', { style: 'margin:4px 0' }, 'ایجنت (Agent)'),
                    h('p', { class: 'small', html: '<b>خودش دست به کار می‌شه!</b> برنامه‌ریزی می‌کنه، تقویم رو چک می‌کنه، قنادی پیدا می‌کنه، چک می‌کنه مشکلی نباشه و اگه به بن‌بست خورد راه دیگه پیدا می‌کنه!' })))
              );
              el.append(kit.say('یعنی چت‌بات مثل یه کتاب راهنماست، ولی ایجنت مثل یه <b>دستیار واقعیِ پرتلاش</b>ه! 💪', { who: 'bip', mood: 'wow' }));
            },

            // 2. Animated Circular Loop: فکر کن → انجام بده → چک کن → دوباره
            (el) => {
              el.append(kit.say('راز کار کردنِ هر ایجنت توی این <b>چرخهٔ جادویی ۴ مرحله‌ای</b>ه! روی هر مرحله کلیک کن یا ببین چطور دورِ دایره می‌چرخه 👇'));

              const PHASES = [
                { emoji: '🧠', title: '۱. فکر کن', x: '50%', y: '16%', desc: '🧠 فکر کن: هدف چیه؟ قدم بعدی چه کاریه و کدوم ابزار رو بردارم؟' },
                { emoji: '⚡', title: '۲. انجام بده', x: '81%', y: '52%', desc: '⚡ انجام بده: ایجنت واقعاً یه کاری انجام می‌ده (مثلاً جستجو می‌کنه یا کد اجرا می‌کنه).' },
                { emoji: '🔍', title: '۳. چک کن', x: '50%', y: '86%', desc: '🔍 چک کن: نتیجه رو می‌بینه! آیا کار درست انجام شد یا یه مشکلی پیش اومد؟' },
                { emoji: '🔄', title: '۴. دوباره!', x: '19%', y: '52%', desc: '🔄 دوباره: اگه کار تموم نشده یا خطا داشت، نقشه رو عوض می‌کنه و یه دور دیگه می‌ره!' }
              ];

              let cur = 0;
              let auto = true;
              const descBox = h('div', { class: 'note pop-in' }, PHASES[0].desc);
              const ringSvg = h('div', {
                class: 'ch10-ring-svg',
                html: `<svg viewBox="0 0 320 250" width="100%" height="100%">
                  <ellipse cx="160" cy="125" rx="108" ry="86" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="8 7" opacity=".55"/>
                  <text x="160" y="129" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="bold">چرخهٔ ایجنت 🔁</text>
                </svg>`
              });

              const nodeEls = PHASES.map((p, idx) => {
                const n = h('button', {
                  class: 'ch10-node' + (idx === 0 ? ' on' : ''),
                  style: `left:${p.x};top:${p.y}`
                }, h('span', { class: 'ch10-node-e' }, p.emoji), p.title);
                n.onclick = () => { auto = false; setPhase(idx); kit.sound('pop'); };
                return n;
              });

              function setPhase(i) {
                cur = i;
                nodeEls.forEach((n, idx) => n.classList.toggle('on', idx === i));
                descBox.textContent = PHASES[i].desc;
              }

              kit.interval(() => {
                if (!auto) return;
                setPhase((cur + 1) % PHASES.length);
              }, 1900);

              const ringWrap = h('div', { class: 'ch10-ring-wrap' }, ringSvg, nodeEls);
              el.append(h('div', { class: 'widget' }, ringWrap, descBox));
            },

            // 3. Interactive Mission: Surprise Birthday for Mom! (Order steps + Execution + Failure & Re-plan)
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا یه ماموریت واقعی داریم! 🎯 می‌خوایم به ایجنتِ بیپ بگیم: <b>«یه تولد سورپرایز برای مامان آماده کن!»</b> اول تو باید این ۴ قدم رو به <b>ترتیبِ درست</b> بچینی (از اول تا آخر روشون کلیک کن):'));

              const CORRECT_STEPS = [
                { id: 'cal', emoji: '📅', text: 'تقویم رو چک کن و ببین تولد مامان چه روزیه', tool: '📅 تقویم' },
                { id: 'cake', emoji: '🎂', text: 'از قنادی یه کیک شکلاتی سفارش بده', tool: '🌐 مرورگر + 🗺️ نقشه' },
                { id: 'decor', emoji: '🎈', text: 'بادکنک‌ها رو باد کن و اتاق رو تزئین کن', tool: '🎨 تزئینات' },
                { id: 'party', emoji: '🎉', text: 'وقتی مامان اومد چراغ رو روشن کن و بگو تولدت مبارک!', tool: '🎉 جشن' }
              ];
              // Fixed shuffled order so it's always genuinely out of order
              const SHUFFLED = [CORRECT_STEPS[2], CORRECT_STEPS[0], CORRECT_STEPS[3], CORRECT_STEPS[1]];

              let picked = [];
              let running = false;
              let doneMission = false;

              const planArea = h('div', { class: 'stack' });
              const feedback = h('div');
              const execArea = h('div', { class: 'stack', style: 'margin-top:12px' });

              function renderOrderUI() {
                planArea.innerHTML = '';
                SHUFFLED.forEach((st) => {
                  const pos = picked.indexOf(st.id);
                  const b = h('button', { class: 'ch10-plan-btn' + (pos >= 0 ? ' picked' : '') },
                    h('span', { class: 'ch10-badge-num' }, pos >= 0 ? fa(pos + 1) : '؟'),
                    h('span', {}, `${st.emoji} ${st.text}`));
                  b.onclick = () => {
                    if (running || doneMission) return;
                    if (pos >= 0) {
                      picked.splice(pos, 1);
                    } else {
                      picked.push(st.id);
                    }
                    kit.sound('click');
                    feedback.innerHTML = '';
                    renderOrderUI();
                  };
                  planArea.append(b);
                });

                const checkBtn = kit.btn('🚀 بفرست ایجنت انجامش بده!', verifyAndRun, 'primary');
                checkBtn.disabled = running;
                const clearBtn = kit.btn('🔄 چیدن دوباره', () => {
                  if (running || doneMission) return;
                  picked = []; feedback.innerHTML = ''; renderOrderUI();
                }, 'ghost small');
                planArea.append(h('div', { class: 'row center', style: 'margin-top:6px' }, checkBtn, clearBtn));
              }

              function verifyAndRun() {
                if (picked.length < 4) {
                  kit.sound('bad');
                  feedback.innerHTML = '';
                  feedback.append(h('div', { class: 'note warn pop-in' }, `👆 اول هر ۴ قدم بالا رو به ترتیب انتخاب کن! الان ${fa(picked.length)} از ${fa(4)} قدم رو چیدی.`));
                  kit.toast(`اول هر ۴ قدم رو به ترتیب انتخاب کن (${fa(picked.length)} از ${fa(4)})`);
                  return;
                }
                const ok = CORRECT_STEPS.every((s, idx) => picked[idx] === s.id);
                if (!ok) {
                  kit.sound('bad');
                  feedback.innerHTML = '';
                  feedback.append(h('div', { class: 'note warn pop-in' }, '🤔 نه هنوز! فکر کن: اول باید روز تولد رو از تقویم ببینی، بعد کیک بگیری، بعد تزئین کنی و آخرِ سر سورپرایز کنی! دکمهٔ «چیدن دوباره» رو بزن.'));
                  return;
                }
                running = true;
                kit.sound('magic');
                feedback.innerHTML = '';
                feedback.append(h('div', { class: 'note good pop-in' }, '✅ نقشه عالیه! حالا تماشا کن ایجنتِ بیپ چجوری با چرخهٔ «فکر کن ← انجام بده ← چک کن» انجامش می‌ده!'));
                renderOrderUI();
                runAgentSimulation();
              }

              function runAgentSimulation() {
                execArea.innerHTML = '';
                const logRows = [];
                const addRow = (cls, badge, txt) => {
                  const r = h('div', { class: 'ch10-exec-row pop-in ' + cls },
                    h('span', { class: 'pill', style: 'flex:none' }, badge),
                    h('div', { html: txt }));
                  execArea.append(r);
                  logRows.push(r);
                  return r;
                };

                const timeline = [
                  { t: 250, fn: () => { kit.sound('tick'); addRow('ok', '🧠 قدم ۱ ✅', '<b>تقویم چک شد:</b> تولد مامان فرداست! ابزار: 📅 تقویم.'); } },
                  { t: 1350, fn: () => { kit.sound('tick'); addRow('run', '⚡ قدم ۲', '<b>در حال سفارش کیک شکلاتی</b> از قنادی «بهار»...'); } },
                  { t: 2550, fn: () => { kit.sound('bad'); addRow('fail', '🔍 چک کن ❌', '<b>اوه! مشکل پیش اومد!</b> قنادی «بهار» امروز تعطیله! (یه چت‌بات معمولی اینجا جا می‌زنه، ولی ببین ایجنت چیکار می‌کنه...)'); } },
                  { t: 4000, fn: () => { kit.sound('magic'); addRow('run', '🔄 دوباره فکر کن', '<b>برنامه‌ریزی جدید (Re-plan):</b> اشکال نداره! با ابزار 🗺️ <b>نقشه</b> دنبال نزدیک‌ترین قنادیِ باز می‌گردم...'); } },
                  { t: 5400, fn: () => { kit.sound('good'); addRow('ok', '🎂 حل شد! ✅', 'قنادی «شادی» بازه! کیک شکلاتی با نوشتهٔ «تولدت مبارک مامان» سفارش داده شد!'); } },
                  { t: 6700, fn: () => { kit.sound('tick'); addRow('ok', '🎈 قدم ۳ ✅', 'بادکنک‌های رنگی و ریسهٔ نور توی پذیرایی نصب شدن!'); } },
                  { t: 7900, fn: () => {
                    kit.sound('win'); kit.confetti(90);
                    addRow('ok', '🎉 قدم ۴ ✅', '<b>سورپرایز کامل شد!</b> مامان خیلی خوشحال شد! 🎂✨');
                    doneMission = true; running = false;
                    kit.xp(15, execArea);
                    ctl.unlock();
                  } }
                ];
                timeline.forEach((ev) => kit.timeout(ev.fn, ev.t));
              }

              renderOrderUI();
              el.append(h('div', { class: 'widget' }, planArea, feedback, execArea));
              kit.teacher(el, 'وقتی قنادی اولی تعطیل درمیاد، مکث کن و از یاسین بپرس: «دیدی چی شد؟ ایجنت گیر نکرد — خودش فکر کرد و راه دوم رو پیدا کرد! به این می‌گن بازیابی از خطا (Re-planning).»');
            },

            // 4. Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🚀',
                  q: 'فرق اصلی یه «ایجنت» با یه «چت‌بات معمولی» چیه؟',
                  options: [
                    'چت‌بات فقط جواب می‌ده، ولی ایجنت می‌تونه برنامه‌ریزی کنه، با ابزارها کار انجام بده و نتیجه رو چک کنه',
                    'ایجنت فقط می‌تونه نقاشی بکشه',
                    'هیچ فرقی ندارن'
                  ],
                  answer: 0,
                  explain: 'آفرین! ایجنت هدف رو می‌گیره و خودش قدم به قدم با ابزارها کار رو پیش می‌بره.',
                  hint: 'توی مقایسهٔ اول درس، کدوم یکی خودش دست به کار می‌شد؟'
                },
                {
                  emoji: '🔄',
                  q: 'وقتی یه ایجنت وسط کار به مشکل می‌خوره (مثلاً قنادی تعطیله)، چیکار می‌کنه؟',
                  options: [
                    'خاموش می‌شه و قهر می‌کنه',
                    'نتیجه رو چک می‌کنه، دوباره فکر می‌کنه و یه راهِ جدید پیدا می‌کنه',
                    'صد بار همون کارِ اشتباه رو تکرار می‌کنه'
                  ],
                  answer: 1,
                  explain: 'دمت گرم! چرخهٔ «فکر کن ← انجام بده ← چک کن ← دوباره» باعث می‌شه ایجنت‌ها بتونن مشکل‌ها رو حل کنن.',
                  hint: 'توی ماموریت تولد مامان وقتی قنادی بهار تعطیل بود، بیپ چیکار کرد؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۲: جعبه‌ابزار ایجنت (Tools + Matching + Log Console)
         ===================================================== */
      {
        id: 'tools',
        emoji: '🧰',
        title: 'جعبه‌ابزار ایجنت',
        desc: 'ابزارهایی که به هوش مصنوعی قدرت‌های فراطبیعی می‌دن!',
        render(stage, kit) {
          const { h, fa } = kit;
          const TOOLS = [
            { id: 'search', emoji: '🔍', name: 'جستجو', tip: '🔍 جستجو: توی اینترنت می‌گرده تا خبرهای جدید و هوای امروز رو بفهمه!' },
            { id: 'calc', emoji: '🧮', name: 'ماشین‌حساب', tip: '🧮 ماشین‌حساب: ضرب و تقسیم‌های غول‌پیکر رو دقیقِ دقیق حساب می‌کنه!' },
            { id: 'map', emoji: '🗺️', name: 'نقشه', tip: '🗺️ نقشه: آدرس‌ها، نزدیک‌ترین پارک و مسیرِ رسیدن به هرجا رو پیدا می‌کنه!' },
            { id: 'cal', emoji: '📅', name: 'تقویم', tip: '📅 تقویم: می‌بینه چه روزهایی وقت خالی داری یا کی تولد داریم!' },
            { id: 'img', emoji: '🎨', name: 'عکس‌ساز', tip: '🎨 عکس‌ساز: هر نقاشی یا کارت دعوتی بخوای برات می‌سازه!' },
            { id: 'code', emoji: '💻', name: 'اجرای کد', tip: '💻 اجرای کد: کدها رو واقعاً اجرا می‌کنه ببینه درست کار می‌کنن یا باگ دارن!' },
            { id: 'web', emoji: '🌐', name: 'مرورگر', tip: '🌐 مرورگر: سایت‌ها رو باز می‌کنه، روشون کلیک می‌کنه و اطلاعات می‌خونه!' }
          ];

          kit.flow(stage, [
            // 1. Interactive Superpower Tool Shelf
            (el) => {
              el.append(kit.say('یاسین! یه مغزِ هوش مصنوعی به تنهایی فقط می‌تونه متن تولید کنه. ولی وقتی بهش <b>جعبه‌ابزار (Tools)</b> می‌دیم، هر ابزار براش مثل یه <b>قدرت فراطبیعی</b> می‌شه! 🦸‍♂️'));
              el.append(kit.say('روی هر کدوم از این ۷ تا ابزار کلیک کن تا ببینی چه قدرتی به ایجنت می‌ده 👇'));
              const info = h('div', { class: 'note' }, '👆 روی یکی از ابزارها بزن!');
              const grid = h('div', { class: 'ch10-tool-grid' }, TOOLS.map((t) => {
                const b = h('button', { class: 'ch10-tool' }, h('span', { class: 'ch10-tool-e' }, t.emoji), t.name);
                b.onclick = () => {
                  grid.querySelectorAll('.ch10-tool').forEach((x) => x.classList.remove('on'));
                  b.classList.add('on');
                  info.textContent = t.tip;
                  kit.sound('pop');
                };
                return b;
              }));
              el.append(h('div', { class: 'widget stack' }, grid, info));
            },

            // 2. Interactive Tool Matching Game (5 Missions)
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا نوبت توئه! برای هر ماموریت، ابزارِ (یا ابزارهای!) درست رو از جعبه‌ابزار انتخاب کن و دکمهٔ «بررسی کن» رو بزن! 🧰🎯'));

              const MISSIONS = [
                {
                  q: '«۲۳۴۵ × ۶۷۸ دقیقاً چند می‌شه؟»',
                  need: ['calc'],
                  explain: 'آفرین! مدل‌های زبانی تنها توی ضرب‌های بزرگ خیلی وقتا حدس اشتباه می‌زنن — ولی با ماشین‌حساب دقیق می‌گن: ۱٬۵۸۹٬۹۱۰!'
                },
                {
                  q: '«هوای فردای برلین آفتابیه یا بارونی؟»',
                  need: ['search'],
                  explain: 'دقیقاً! حافظهٔ هوش مصنوعی از گذشته است؛ برای هوای فردا باید از ابزارِ جستجو در اینترنت استفاده کنه!'
                },
                {
                  q: '«نزدیک‌ترین پارک برای فوتبال بازی کردن کجاست؟»',
                  need: ['map'],
                  explain: 'ایول! نقشه دقیقاً می‌دونه پارک‌ها کجان و چقدر تاشون راهه.'
                },
                {
                  q: '«یه کارت دعوت با عکس دایناسور بساز و ببین شنبه ساعت ۴ وقت خالی داریم؟» (نکته: ۲ تا ابزار لازمه!)',
                  need: ['img', 'cal'],
                  explain: 'هوشمندی داداش! هم عکس‌ساز برای کارت دعوت لازمه، هم تقویم برای چک کردن وقت خالیِ شنبه!'
                },
                {
                  q: '«این کد بازی رو اجرا کن ببین باگ داره یا نه!»',
                  need: ['code'],
                  explain: 'درسته! با ابزارِ اجرای کد، ایجنت خودش برنامه رو اجرا می‌کنه و خطاها رو می‌بینه.'
                }
              ];

              let mIdx = 0;
              const selected = new Set();
              const holder = h('div', { class: 'widget stack' });
              const top = h('div', { class: 'row', style: 'justify-content:space-between' });
              const qCard = h('div', { class: 'card', style: 'text-align:center;font-size:1.15rem;font-weight:800' });
              const toolRow = h('div', { class: 'ch10-tool-grid' });
              const fb = h('div');
              const actRow = h('div', { class: 'row center' });
              holder.append(top, qCard, toolRow, fb, actRow);

              function renderMission() {
                selected.clear();
                fb.innerHTML = '';
                actRow.innerHTML = '';
                top.innerHTML = '';
                top.append(
                  h('span', { class: 'pill' }, `ماموریت ${fa(Math.min(mIdx + 1, MISSIONS.length))} از ${fa(MISSIONS.length)}`),
                  h('span', { class: 'pill good' }, `حل‌شده: ${fa(mIdx)} ⭐`)
                );

                if (mIdx >= MISSIONS.length) {
                  qCard.innerHTML = '🏆 آفرین مهندس ابزار! همهٔ ماموریت‌ها رو با ابزارِ درست حل کردی!';
                  toolRow.innerHTML = '';
                  kit.sound('win');
                  kit.confetti(70);
                  ctl.unlock();
                  return;
                }

                const m = MISSIONS[mIdx];
                qCard.textContent = m.q;
                toolRow.innerHTML = '';
                TOOLS.forEach((t) => {
                  const b = h('button', { class: 'ch10-tool' }, h('span', { class: 'ch10-tool-e' }, t.emoji), t.name);
                  b.onclick = () => {
                    if (selected.has(t.id)) selected.delete(t.id);
                    else selected.add(t.id);
                    b.classList.toggle('on', selected.has(t.id));
                    kit.sound('click');
                  };
                  toolRow.append(b);
                });

                const checkBtn = kit.btn('✅ بررسی ابزارها', () => {
                  if (selected.size === 0) {
                    kit.sound('bad');
                    fb.innerHTML = '';
                    fb.append(h('div', { class: 'note warn pop-in' }, '🧰 اول حداقل یه ابزار از ردیف بالا انتخاب کن، بعد روی «بررسی ابزارها» بزن!'));
                    kit.toast('اول یه ابزار از بالا انتخاب کن! 🧰');
                    return;
                  }
                  const ok = selected.size === m.need.length && m.need.every((id) => selected.has(id));
                  if (ok) {
                    kit.sound('good');
                    kit.xp(10, checkBtn);
                    fb.innerHTML = '';
                    fb.append(h('div', { class: 'note good pop-in' }, '✅ ' + m.explain));
                    actRow.innerHTML = '';
                    actRow.append(kit.btn(mIdx === MISSIONS.length - 1 ? '🏆 تمام!' : 'ماموریت بعدی ←', () => {
                      mIdx++; renderMission();
                    }, 'primary'));
                  } else {
                    kit.sound('bad');
                    fb.innerHTML = '';
                    const hint = m.need.length > 1
                      ? `🤔 دقت کن! این ماموریت دقیقاً ${fa(m.need.length)} تا ابزار لازم داره.`
                      : '🤔 نه دقیقاً! یه بار دیگه متن ماموریت رو بخون ببین کدوم ابزار کارش همینه.';
                    fb.append(h('div', { class: 'note warn pop-in' }, hint));
                  }
                }, 'primary');
                actRow.append(checkBtn);
              }

              renderMission();
              el.append(holder);
              kit.teacher(el, 'توی ماموریت اول (۲۳۴۵ × ۶۷۸) یادآوری کن: هوش مصنوعی زبانی خودش ماشین‌حساب نیست، پس بهترین کارش اینه که «ماشین‌حساب رو صدا بزنه»!');
            },

            // 3. Simulated Live Agent Log Console
            (el) => {
              el.append(kit.say('بیا پشتِ صحنهٔ مغز یه ایجنت رو هم ببینیم! یکی از این ماموریت‌ها رو انتخاب کن تا خط‌به‌خط گزارشِ کارش رو ببینی 🖥️👇'));

              const TRACES = [
                {
                  label: '🍕 حساب کردن هزینهٔ پیتزا برای ۵ نفر',
                  logs: [
                    { cls: '', txt: '🧠 فکر: باید ببینم برای ۵ نفر چند تا پیتزا لازمه و قیمتش چقدر می‌شه.' },
                    { cls: 'tool', txt: '🧰 صدا زدن ابزار [🔍 جستجو]: «قیمت پیتزای متوسط در پیتزافروشی محل»' },
                    { cls: 'obs', txt: '👀 مشاهده: هر پیتزای متوسط ۱۲ یورو و هر پیتزا برای ۲ نفر کافیه ← ۳ پیتزا لازمه.' },
                    { cls: 'tool', txt: '🧰 صدا زدن ابزار [🧮 ماشین‌حساب]: 3 × 12 + 4 (پیک) = 40' },
                    { cls: 'done', txt: '✅ جواب نهایی: برای ۵ نفر ۳ تا پیتزا کافیه و با پیک می‌شه ۴۰ یورو! 🍕' }
                  ]
                },
                {
                  label: '🌦️ برنامه‌ریزی پیک‌نیک فردا',
                  logs: [
                    { cls: '', txt: '🧠 فکر: اول باید هوای فردا رو چک کنم و ببینم نزدیک‌ترین پارک کدومه.' },
                    { cls: 'tool', txt: '🧰 صدا زدن ابزار [🔍 جستجو]: «آب‌وهوای فردا»' },
                    { cls: 'obs', txt: '👀 مشاهده: فردا آفتابی، ۲۲ درجه! عالی برای پیک‌نیک ☀️' },
                    { cls: 'tool', txt: '🧰 صدا زدن ابزار [🗺️ نقشه]: «نزدیک‌ترین پارک با زمین چمن»' },
                    { cls: 'tool', txt: '🧰 صدا زدن ابزار [📅 تقویم]: «ثبت پیک‌نیک برای فردا ساعت ۴ بعدازظهر»' },
                    { cls: 'done', txt: '✅ جواب نهایی: همه‌چی آماده‌ست! فردا ساعت ۴ توی پارک سبز، هوا هم آفتابیه! 🧺' }
                  ]
                },
                {
                  label: '🎮 ساخت و تست یه مینی‌بازی',
                  logs: [
                    { cls: '', txt: '🧠 فکر: کد بازی پرش گربه رو می‌نویسم و بعد حتماً خودم تستش می‌کنم.' },
                    { cls: 'tool', txt: '🧰 صدا زدن ابزار [💻 اجرای کد]: اجرای فایل game.js' },
                    { cls: 'obs', txt: '👀 مشاهده: ای وای! خط ۱۲ خطا داد: گربه خیلی بالا می‌پره و از صفحه خارج می‌شه!' },
                    { cls: 'tool', txt: '🧰 صدا زدن ابزار [💻 اجرای کد]: اصلاح قدرت پرش و تست دوباره ← بدون خطا! ✅' },
                    { cls: 'done', txt: '✅ جواب نهایی: بازی سالم و بدون باگ آمادهٔ بازی کردنه! 🎮' }
                  ]
                }
              ];

              const consoleEl = h('div', { class: 'ch10-console' }, h('div', { class: 'muted small' }, '👆 یه ماموریت از بالا انتخاب کن تا لاگِ زندهٔ ایجنت رو ببینی...'));
              let activeTimers = [];

              function playTrace(tr) {
                activeTimers.forEach((id) => clearTimeout(id));
                activeTimers = [];
                consoleEl.innerHTML = '';
                kit.sound('magic');
                tr.logs.forEach((L, idx) => {
                  const id = kit.timeout(() => {
                    consoleEl.append(h('div', { class: 'ch10-log pop-in ' + L.cls }, L.txt));
                    kit.sound(idx === tr.logs.length - 1 ? 'good' : 'tick');
                  }, idx * 720);
                  activeTimers.push(id);
                });
              }

              const btnRow = h('div', { class: 'row center' }, TRACES.map((tr) => kit.btn(tr.label, () => playTrace(tr), 'ghost small')));
              el.append(h('div', { class: 'widget stack' }, btnRow, consoleEl));
            },

            // 4. Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🧮',
                  q: 'چرا بهتره ایجنت برای جوابِ «۲۳۴۵ × ۶۷۸» از ابزارِ ماشین‌حساب استفاده کنه به جای اینکه خودش حدس بزنه؟',
                  options: [
                    'چون مدل‌های زبانی تنها توی حساب‌کتاب‌های بزرگ ممکنه اشتباه کنن، ولی ماشین‌حساب همیشه ۱۰۰٪ دقیقه',
                    'چون ایجنت عددها رو دوست نداره',
                    'چون ماشین‌حساب رنگی‌تره'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! هر ابزاری برای کارِ خودش ساخته شده و ترکیبِ هوش مصنوعی + ابزار یعنی بهترین نتیجه!',
                  hint: 'مدل زبانی کلمه‌ها رو حدس می‌زنه، ولی ماشین‌حساب چیکار می‌کنه؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۳: تیم ایجنت‌ها و دنیای واقعی (Football Team + Waymo + Antigravity Reveal + Safety)
         ===================================================== */
      {
        id: 'teams-world',
        emoji: '🌍',
        title: 'تیم ایجنت‌ها و دنیای واقعی',
        desc: 'تیم فوتبالِ ایجنت‌ها، ماشین‌های خودران، یه راز بزرگ و قانون امنیت!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // 1. Multi-agent team as a football team
            (el) => {
              el.append(kit.say('یاسین! توی فوتبال هیچ‌کس هم‌زمان هم دروازه‌بان نیست، هم مدافع، هم مهاجم! هر بازیکن یه نقش تخصصی داره و به هم پاس می‌دن. ⚽'));
              el.append(kit.say('توی هوش مصنوعی هم می‌تونیم یه <b>تیم از ایجنت‌ها (Multi-Agent Team)</b> بسازیم که کارهای بزرگ رو به هم پاس بدن! دکمهٔ شروع مسابقه رو بزن ببین چجوری یه بازی می‌سازن 👇'));

              const PLAYERS = [
                { id: 'plan', emoji: '📋', role: 'برنامه‌ریز', sub: 'نقشه می‌کشه' },
                { id: 'res', emoji: '🔍', role: 'پژوهشگر', sub: 'ایده و اطلاعات میاره' },
                { id: 'code', emoji: '👨‍💻', role: 'برنامه‌نویس', sub: 'کد می‌نویسه' },
                { id: 'test', emoji: '🧪', role: 'آزمایش‌گر', sub: 'باگ‌ها رو می‌گیره' }
              ];

              const pEls = PLAYERS.map((p) =>
                h('div', { class: 'ch10-player' },
                  h('div', { style: 'font-size:2rem' }, p.emoji),
                  h('b', {}, p.role),
                  h('div', { style: 'font-size:.78rem;opacity:.85' }, p.sub))
              );
              const commentary = h('div', { class: 'note', style: 'margin-top:10px' }, '⚽ روی «شروع مسابقه!» بزن تا ببینی توپِ ماموریت چجوری بین ایجنت‌ها پاس داده می‌شه!');

              let timers = [];
              function playMatch() {
                timers.forEach((id) => clearTimeout(id)); timers = [];
                pEls.forEach((x) => { x.classList.remove('active', 'bug'); });
                const plays = [
                  { t: 100, i: 0, msg: '📋 برنامه‌ریز توپ رو گرفت: «می‌خوایم یه بازی فضایی بسازیم! ۳ مرحله داره!» ⚽' },
                  { t: 1400, i: 1, msg: '🔍 پاس به پژوهشگر: «بهترین ایده‌ها و صداهای فضایی رو پیدا کردم!» ⚽' },
                  { t: 2700, i: 2, msg: '👨‍💻 پاس به برنامه‌نویس: «عالیه! الان کد بازی رو می‌نویسم!» ⚽' },
                  { t: 4000, i: 3, bug: true, msg: '🧪 پاس به آزمایش‌گر: «صبر کن! 🚨 یه باگ پیدا کردم! سفینه از دیوار رد می‌شه! پاس برگشت به برنامه‌نویس!»' },
                  { t: 5500, i: 2, msg: '👨‍💻 برنامه‌نویس دوباره توپ رو گرفت: «دمت گرم آزمایش‌گر! دیوار رو درست کردم، بیا دوباره تست کن!»' },
                  { t: 6800, i: 3, msg: '🧪 آزمایش‌گر شوت می‌زنه به سمت دروازه: «تست کامل شد — صفر باگ! گُــــل! 🏆⚽»', win: true }
                ];
                plays.forEach((pl) => {
                  timers.push(kit.timeout(() => {
                    pEls.forEach((x) => x.classList.remove('active', 'bug'));
                    pEls[pl.i].classList.add(pl.bug ? 'bug' : 'active');
                    commentary.textContent = pl.msg;
                    kit.sound(pl.win ? 'win' : pl.bug ? 'bad' : 'pop');
                    if (pl.win) kit.confetti(60);
                  }, pl.t));
                });
              }

              el.append(
                h('div', { class: 'widget' },
                  h('div', { class: 'ch10-pitch' }, h('div', { class: 'ch10-pitch-grid' }, pEls)),
                  commentary,
                  h('div', { class: 'row center' }, kit.btn('⚽ شروع مسابقهٔ تیم ایجنت‌ها!', playMatch, 'good')))
              );
            },

            // 2. Multimodal + Robots & Self-Driving Cars (Waymo)
            (el) => {
              el.append(kit.say('هوش مصنوعی‌های جدید دیگه فقط متن نمی‌خونن — <b>چندحسی (Multimodal)</b> هستن: هم <b>می‌بینن 👁️</b>، هم <b>می‌شنون 👂</b>، هم <b>حرف می‌زنن 🗣️</b>، هم <b>نقاشی می‌کشن 🎨</b>!'));
              el.append(kit.say('حالا اگه به یه ایجنتِ چندحسی یه <b>بدن</b> بدیم چی می‌شه؟ می‌شه <b>ربات</b> یا <b>ماشین خودران</b> (مثل ماشین‌های واقعی <b>Waymo</b> که بدون راننده توی خیابون می‌رن)! امتحانش کن 👇'));

              const boxS = h('div', { class: 'ch10-car-box' }, h('div', { style: 'font-size:2rem' }, '👁️📡'), h('b', {}, '۱. حسگرها (چشم و رادار)'), h('div', { class: 'small muted' }, 'دوربین و لیزر خیابون رو می‌بینن'));
              const boxB = h('div', { class: 'ch10-car-box' }, h('div', { style: 'font-size:2rem' }, '🧠'), h('b', {}, '۲. مغزِ ایجنت'), h('div', { class: 'small muted' }, 'تصمیم می‌گیره چیکار کنه'));
              const boxM = h('div', { class: 'ch10-car-box' }, h('div', { style: 'font-size:2rem' }, '🛞'), h('b', {}, '۳. موتور و ترمز'), h('div', { class: 'small muted' }, 'فرمان و چرخ‌ها رو حرکت می‌ده'));
              const carStatus = h('div', { class: 'note' }, '🚗 یه وضعیتِ خیابون انتخاب کن تا ببینی ماشین خودران چجوری تصمیم می‌گیره!');

              const SCENARIOS = [
                { btn: '🚸 عابر پیاده اومد جلوی ماشین', s: 'دوربین و رادار یه عابر پیاده در ۱۰ متری دیدن!', b: 'خطر! باید با نرمی و فوری توقف کنم!', m: '🛑 ترمز فعال شد! ماشین کامل ایستاد تا عابر رد شه.' },
                { btn: '🔴 چراغ قرمز شد', s: 'دوربین رنگِ قرمزِ چراغ راهنمایی رو تشخیص داد!', b: 'قانون راهنمایی: پشت خط عابر صبر کن.', m: '⏸️ سرعت کم شد و پشت خط توقف کرد.' },
                { btn: '🟢 جاده باز و سبزه', s: 'مسیر خالیه و چراغ سبزه، سرعت مجاز ۵۰ تاست.', b: 'مسیر امنه! با سرعت مطمئن حرکت کن.', m: '🚗 موتورها روشن! ماشین آروم و ایمن راه افتاد.' }
              ];

              let cTimers = [];
              const scenBtns = SCENARIOS.map((sc) => kit.btn(sc.btn, () => {
                cTimers.forEach((id) => clearTimeout(id)); cTimers = [];
                [boxS, boxB, boxM].forEach((x) => x.classList.remove('lit'));
                kit.sound('click');
                boxS.classList.add('lit');
                boxS.lastChild.textContent = sc.s;
                carStatus.textContent = '👁️ حسگرها: ' + sc.s;
                cTimers.push(kit.timeout(() => {
                  boxB.classList.add('lit'); boxB.lastChild.textContent = sc.b;
                  carStatus.textContent = '🧠 مغز ایجنت: ' + sc.b;
                  kit.sound('tick');
                }, 600));
                cTimers.push(kit.timeout(() => {
                  boxM.classList.add('lit'); boxM.lastChild.textContent = sc.m;
                  carStatus.textContent = sc.m;
                  kit.sound('good');
                }, 1250));
              }, 'ghost small'));

              el.append(
                h('div', { class: 'widget stack' },
                  h('div', { class: 'row center' }, scenBtns),
                  h('div', { class: 'ch10-car-pipe' }, boxS, boxB, boxM),
                  carStatus)
              );
            },

            // 3. THE BIG REVEAL: This very app was built by Antigravity + Ahmadreza!
            (el) => {
              el.append(kit.say('وایسا وایسا یاسین! 🤩 می‌خوام یه <b>رازِ خیلی باحال</b> بهت بگم که احتمالاً دهنت باز می‌مونه!'));
              el.append(
                h('div', { class: 'card ch10-reveal pop-in' },
                  h('div', { class: 'row', style: 'justify-content:center;gap:14px' },
                    kit.mascot({ size: 78, mood: 'love', wave: true }),
                    h('div', { style: 'flex:1;min-width:210px' },
                      h('h2', { style: 'margin-top:0' }, '🤯 رازِ بزرگِ آکادمی یاسین!'),
                      h('p', { style: 'font-size:1.08rem', html: '<b>همین برنامه‌ای که الان داری باهاش یاد می‌گیری رو یه ایجنت هوش مصنوعی به اسم «Antigravity» با کمک احمدرضا ساخته!</b> 🚀' }))))
              );

              const BUILD_STEPS = [
                { emoji: '📋', title: '۱. برنامه‌ریزی', desc: 'احمدرضا و Antigravity نقشهٔ کل ۱۴ مرحله رو چیدن که برای یاسین شیرین و باحال باشه!' },
                { emoji: '💻', title: '۲. نوشتن کدها', desc: 'ایجنت فایل‌های HTML، CSS و JavaScript همهٔ بازی‌ها، کوییزها و انیمیشن‌ها رو نوشت!' },
                { emoji: '🎨', title: '۳. عکس و نقاشی', desc: 'برای هر مرحله عکس‌ها، بیپِ ربات و نقاشی‌های تعاملی طراحی شد!' },
                { emoji: '🧪', title: '۴. تست و رفع باگ', desc: 'توی مرورگر و روی صفحهٔ گوشی و لپ‌تاپ چک شد تا هیچ باگی نداشته باشه!' },
                { emoji: '🚀', title: '۵. آماده برای یاسین!', desc: 'و الان تو و داداشت دارین با هم توش سفر می‌کنین و یاد می‌گیرین! ❤️' }
              ];

              const tDesc = h('div', { class: 'note good' }, '👆 روی هر مرحله از داستان ساختِ این برنامه کلیک کن یا دکمهٔ «پخش داستان» رو بزن!');
              const tEls = BUILD_STEPS.map((st, idx) => {
                const b = h('button', { class: 'ch10-tstep' + (idx === 0 ? ' on' : '') },
                  h('div', { style: 'font-size:1.6rem' }, st.emoji), st.title);
                b.onclick = () => {
                  tEls.forEach((x, i) => x.classList.toggle('on', i === idx));
                  tDesc.textContent = st.desc;
                  kit.sound('pop');
                };
                return b;
              });

              let storyTimers = [];
              const playStory = kit.btn('▶ پخش داستان ساخت این برنامه!', () => {
                storyTimers.forEach((id) => clearTimeout(id));
                storyTimers = [];
                BUILD_STEPS.forEach((st, idx) => {
                  storyTimers.push(kit.timeout(() => {
                    tEls.forEach((x, i) => x.classList.toggle('on', i <= idx));
                    tDesc.textContent = st.desc;
                    kit.sound(idx === BUILD_STEPS.length - 1 ? 'win' : 'tick');
                    if (idx === BUILD_STEPS.length - 1) kit.confetti(70);
                  }, idx * 800));
                });
              }, 'primary small');

              el.append(h('div', { class: 'widget stack' }, h('div', { class: 'ch10-timeline' }, tEls), tDesc, h('div', { class: 'row center' }, playStory)));
              kit.teacher(el, 'این لحظهٔ خیلی قشنگیه! به یاسین بگو: «یادت باشه آخرِ این دوره (مرحلهٔ ۱۳) با هم یه بازی جدید هم با کمک ایجنت می‌سازیم!»');
            },

            // 4. Safety: "Should the agent ask permission first?" Interactive Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('یه قانون خیلی مهم قبل از تموم کردن این مرحله: چون ایجنت‌ها واقعاً می‌تونن کار انجام بدن، برای کارهای <b>مهم و غیرقابل برگشت</b> (مثل <b>خرید کردن 💳، پیام فرستادن ✉️، یا پاک کردن فایل‌ها 🗑️</b>) حتماً باید اول <b>از آدم‌ها اجازه بگیرن! ✋</b>'));
              el.append(kit.say('بیا امتحان کنیم! برای این ۵ تا کار، بگو ایجنت باید <b>اول اجازه بگیره ✋</b> یا <b>می‌تونه خودش انجام بده ✅</b>:'));

              const CASES = [
                { emoji: '💳', text: 'خرید یه بازی ۵۰ دلاری با کارت بانکی بابا', ask: true, why: 'حتماً باید اجازه بگیره! خرج کردن پول همیشه نیاز به اجازهٔ بزرگ‌ترها داره.' },
                { emoji: '🧮', text: 'حساب کردن جواب ۲۴ × ۱۷ با ماشین‌حساب', ask: false, why: 'بی‌خطره! می‌تونه خودش حساب کنه و جواب رو نشون بده.' },
                { emoji: '✉️', text: 'فرستادن یه ایمیل به معلم مدرسه از طرف تو', ask: true, why: 'حتماً باید اجازه بگیره! قبل از فرستادن هر پیامی به بقیه، آدم باید خودش متنش رو بخونه و تایید کنه.' },
                { emoji: '🗑️', text: 'پاک کردن عکس‌های قدیمی از کامپیوتر', ask: true, why: 'حتماً باید اجازه بگیره! فایل پاک‌شده ممکنه دیگه برنگرده!' },
                { emoji: '🌤️', text: 'چک کردن دمای هوای فردا در اینترنت', ask: false, why: 'بی‌خطره! فقط خوندنِ اطلاعات هواشناسیه و هیچ چیزی رو تغییر نمی‌ده.' }
              ];

              let cIdx = 0, okCount = 0, locked = false;
              const box = h('div', { class: 'widget stack' });
              const top = h('div', { class: 'row', style: 'justify-content:space-between' });
              const card = h('div', { class: 'card center' });
              const fb = h('div');
              const nxt = h('div', { class: 'row center' });
              box.append(top, card, fb, nxt);

              function renderSafety() {
                locked = false; fb.innerHTML = ''; nxt.innerHTML = '';
                top.innerHTML = '';
                top.append(
                  h('span', { class: 'pill' }, `موقعیت ${fa(Math.min(cIdx + 1, CASES.length))} از ${fa(CASES.length)}`),
                  h('span', { class: 'pill good' }, `پاسخ درست: ${fa(okCount)} 🛡️`)
                );

                if (cIdx >= CASES.length) {
                  card.innerHTML = '';
                  card.append(
                    h('div', { class: 'big-emoji' }, '🛡️🚀'),
                    h('h2', {}, `آفرین فرمانده یاسین! (${fa(okCount)} از ${fa(CASES.length)} درست!)`),
                    h('p', { html: 'تو الان همه‌چی دربارهٔ <b>ایجنت‌ها</b> می‌دونی و یاد گرفتی چطور کنترلشون دستِ ما آدم‌ها بمونه! آمادهٔ مرحلهٔ بعدی (باغ‌وحش مدل‌ها) هستی؟' })
                  );
                  kit.sound('win');
                  kit.confetti(90);
                  ctl.unlock();
                  return;
                }

                const c = CASES[cIdx];
                const bAsk = kit.btn('✋ باید اول اجازه بگیره!', () => answer(true, bAsk), 'warn');
                const bAuto = kit.btn('✅ می‌تونه خودش انجام بده', () => answer(false, bAuto), 'good');

                function answer(userAsk, btnEl) {
                  if (locked) return;
                  locked = true;
                  bAsk.disabled = true; bAuto.disabled = true;
                  const right = userAsk === c.ask;
                  if (right) { okCount++; kit.sound('good'); kit.xp(8, btnEl); }
                  else { kit.sound('bad'); }
                  fb.innerHTML = '';
                  fb.append(h('div', { class: 'note pop-in ' + (right ? 'good' : 'warn') }, (right ? '✅ آفرین! ' : '💡 دقت کن: ') + c.why));
                  nxt.append(kit.btn(cIdx === CASES.length - 1 ? '🏆 تمام!' : 'موقعیت بعدی ←', () => {
                    cIdx++; renderSafety();
                  }, 'primary'));
                }

                card.innerHTML = '';
                card.append(
                  h('div', { class: 'big-emoji', style: 'font-size:2.8rem' }, c.emoji),
                  h('h3', { style: 'margin:8px 0 14px' }, c.text),
                  h('div', { class: 'row center' }, bAsk, bAuto)
                );
              }

              renderSafety();
              el.append(box);
              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 آماده‌ای ایجنت و بازی‌ساز زنده رو توی استودیو تست کنی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو می‌تونی به ایجنت ماموریت بدی و هم‌زمان بازی زنده بسازی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/code' }, '🔬 ساخت بازی زنده و اجرای ایجنت در استودیو')
              ));
              kit.teacher(el, 'این قانون (انسان در حلقه / Human-in-the-loop) برای ایمنی خیلی مهمه و توی مرحلهٔ ۱۲ (قهرمان هوش مصنوعی امن) هم دوباره مرورش می‌کنیم.');
            }
          ]);
        }
      }
    ]
  });
})();

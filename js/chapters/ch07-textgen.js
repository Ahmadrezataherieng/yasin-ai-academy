/* =========================================================
   مرحلهٔ ۷ — چجوری متن می‌سازه؟ (مدل‌های زبانی و چت‌بات‌ها)
   درس‌ها: ۱) بازی کلمهٔ بعدی  ۲) دکمهٔ خلاقیت + مدل زبانی کوچولو
          ۳) چجوری چت‌بات تربیت میشه؟  ۴) اشتباه‌های باحال و هنر سوال پرسیدن
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  .ch7-sentence{font-size:clamp(1.2rem,2.4vw,1.55rem);font-weight:900;text-align:center;padding:16px 18px;border-radius:18px;background:var(--card-solid);border:2px solid color-mix(in srgb,var(--accent2) 50%,var(--card-border));line-height:1.8}
  .ch7-blank{display:inline-block;min-width:74px;padding:0 10px;border-bottom:3px dashed var(--accent3);color:var(--accent3);margin:0 4px}
  .ch7-bars{display:grid;gap:8px;max-width:560px;margin:8px auto;width:100%}
  .ch7-brow{display:grid;grid-template-columns:minmax(96px,auto) 1fr 52px;gap:10px;align-items:center;font-weight:800;font-size:.95rem}
  .ch7-btrack{height:18px;border-radius:999px;background:var(--chip);overflow:hidden;border:1px solid var(--card-border)}
  .ch7-bfill{height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--accent2));transition:width .55s var(--ease)}
  .ch7-bfill.top{background:linear-gradient(90deg,var(--good),var(--accent3))}
  .ch7-bfill.picked{background:linear-gradient(90deg,var(--warn),#ff9f43)}
  .ch7-story-box{min-height:84px;padding:16px 18px;border-radius:18px;background:var(--card-solid);border:2px solid var(--card-border);font-size:1.15rem;line-height:2;font-weight:700}
  .ch7-word-pop{display:inline-block;animation:popin .28s var(--ease) both;margin-inline-end:6px}
  .ch7-word-pop.new{color:var(--accent3);text-decoration:underline;text-decoration-style:wavy;text-underline-offset:6px}
  .ch7-cand-btn{display:flex;align-items:center;gap:8px;width:100%;padding:8px 12px;border-radius:12px;background:var(--chip);border:1px solid var(--card-border);cursor:pointer;transition:transform .12s,border-color .2s;text-align:right}
  .ch7-cand-btn:hover{border-color:var(--accent3);transform:translateX(-3px)}
  .ch7-cand-btn.chosen{border-color:var(--good);background:color-mix(in srgb,var(--good) 18%,var(--card))}
  /* Lesson 3: stages + RLHF + notebook */
  .ch7-stage-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  @media (max-width:740px){.ch7-stage-cards{grid-template-columns:1fr}}
  .ch7-lib-stage{position:relative;min-height:150px;border-radius:18px;background:var(--card-solid);border:1px solid var(--card-border);overflow:hidden;display:grid;place-items:center;padding:16px;text-align:center}
  .ch7-flybook{position:absolute;font-size:1.6rem;pointer-events:none;animation:ch7fly 1.1s ease-in forwards}
  @keyframes ch7fly{0%{opacity:0;transform:translate(var(--fx),var(--fy)) scale(1.2) rotate(-18deg)}25%{opacity:1}100%{opacity:0;transform:translate(0,0) scale(.2) rotate(20deg)}}
  .ch7-meter{height:20px;border-radius:999px;background:var(--chip);border:1px solid var(--card-border);overflow:hidden;max-width:480px;width:100%;margin:6px auto}
  .ch7-meter i{display:block;height:100%;background:linear-gradient(90deg,var(--warn),var(--good),var(--accent3));transition:width .5s var(--ease)}
  .ch7-ab{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media (max-width:680px){.ch7-ab{grid-template-columns:1fr}}
  .ch7-ans{background:var(--card-solid);border:2px solid var(--card-border);border-radius:18px;padding:14px 16px;cursor:pointer;text-align:right;display:flex;flex-direction:column;justify-content:space-between;gap:10px;transition:transform .16s,border-color .2s,background .2s}
  .ch7-ans:hover{transform:translateY(-3px);border-color:var(--accent3)}
  .ch7-ans.right{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card-solid))}
  .ch7-ans.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card-solid))}
  .ch7-notebook{max-width:520px;margin:0 auto;width:100%;background:var(--card-solid);border:2px solid var(--warn);border-radius:18px;padding:14px 16px}
  .ch7-nb-line{display:flex;align-items:center;justify-content:space-between;padding:7px 12px;margin:6px 0;border-radius:10px;background:var(--chip);border-inline-start:4px solid var(--accent3);font-weight:700;animation:popin .3s var(--ease)}
  .ch7-nb-line.dropped{opacity:.42;text-decoration:line-through;border-inline-start-color:var(--bad);background:color-mix(in srgb,var(--bad) 10%,transparent)}
  /* Lesson 4: prompt builder + compare */
  .ch7-pblock{background:color-mix(in srgb,var(--card-solid) 80%,transparent);border:1px solid var(--card-border);border-radius:16px;padding:12px}
  .ch7-pblock-title{font-weight:900;font-size:.96rem;margin-bottom:8px;display:flex;align-items:center;gap:6px}
  .ch7-prompt-out{background:var(--card-solid);border:2px solid var(--accent3);border-radius:18px;padding:14px 18px;font-weight:700;line-height:1.95;font-size:1.05rem;white-space:pre-wrap}
  .ch7-cmp{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media (max-width:720px){.ch7-cmp{grid-template-columns:1fr}}
  .ch7-quote-copy{background:var(--card-solid);border:1px dashed var(--accent3);border-radius:14px;padding:10px 14px;margin:8px 0;font-weight:700;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  `;
  if (!document.getElementById('css-textgen')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-textgen', textContent: STYLE }));
  }

  /* ---------- Built-in Persian Kids Corpus for Real Markov Language Model (Lesson 2) ---------- */
  const DEFAULT_CORPUS = [
    'یاسین و بیپ با موشک رفتند به فضا',
    'یاسین با گربهٔ فضایی فوتبال بازی کرد',
    'بیپ روی سیارهٔ بنفش یک پیتزا پیدا کرد',
    'گربهٔ فضایی عاشق پیتزا و بازی فوتبال است',
    'یاسین توی فضا یک ستارهٔ درخشان دید',
    'بیپ با خوشحالی گفت بزن بریم به ماه',
    'روی کرهٔ ماه یک زمین فوتبال بزرگ بود',
    'یاسین یک گل عالی زد و بیپ تشویق کرد',
    'گربهٔ فضایی پرید روی موشک و خندید',
    'توی موشک بوی پیتزا و بستنی می‌آمد',
    'بیپ به یاسین یک کلاه فضایی طلایی داد',
    'ستارهٔ درخشان بالای سر موشک می‌رقصید',
    'یاسین و گربهٔ فضایی با هم پیتزا خوردند',
    'روی سیارهٔ بنفش ربات‌های کوچک فوتبال بازی می‌کردند',
    'بیپ سریع پرید و توپ فوتبال را گرفت',
    'یک ابر صورتی بالای کرهٔ ماه شناور بود',
    'یاسین گفت فردا دوباره با موشک می‌رویم به فضا',
    'گربهٔ فضایی یک نقشهٔ گنج توی فضا پیدا کرد',
    'بیپ با چراغ چشمش راه سیارهٔ بنفش را روشن کرد',
    'همه با خوشحالی بستنی خوردند و به ستارهٔ درخشان نگاه کردند',
    'یاسین یک ربات باهوش ساخت که فوتبال بازی می‌کرد',
    'موشک طلایی خیلی سریع از کنار ماه رد شد'
  ];

  /* ---------- Real Bigram + Trigram Backoff Markov Chain with Temperature Sampling ---------- */
  function buildMarkov(sentences) {
    const bigrams = Object.create(null);  // "w1" -> { nextWord: count }
    const trigrams = Object.create(null); // "w1 w2" -> { nextWord: count }
    const starters = Object.create(null);
    const vocab = new Set();
    let edges = 0;

    for (const raw of sentences) {
      const words = raw.trim().replace(/[.,!?؟،؛]/g, ' ').split(/\s+/).filter(Boolean);
      if (words.length < 2) continue;
      starters[words[0]] = (starters[words[0]] || 0) + 1;
      for (let i = 0; i < words.length; i++) vocab.add(words[i]);
      for (let i = 0; i < words.length - 1; i++) {
        const w1 = words[i], next = words[i + 1];
        if (!bigrams[w1]) bigrams[w1] = Object.create(null);
        if (!bigrams[w1][next]) edges++;
        bigrams[w1][next] = (bigrams[w1][next] || 0) + 1;

        if (i < words.length - 2) {
          const key2 = w1 + ' ' + next;
          const next2 = words[i + 2];
          if (!trigrams[key2]) trigrams[key2] = Object.create(null);
          trigrams[key2][next2] = (trigrams[key2][next2] || 0) + 1;
        }
      }
    }
    return { bigrams, trigrams, starters, vocabSize: vocab.size, edges, sentenceCount: sentences.length };
  }

  function getCandidates(model, generatedWords, temp) {
    const n = generatedWords.length;
    let counts = null;
    let usedOrder = 1;
    // Try trigram first if it has at least 2 options or any match; blend with bigram for richness
    if (n >= 2) {
      const k2 = generatedWords[n - 2] + ' ' + generatedWords[n - 1];
      if (model.trigrams[k2]) {
        counts = Object.assign(Object.create(null), model.trigrams[k2]);
        usedOrder = 3;
        // Gently mix in bigram options (at 0.35 weight) so high temperature can discover creative jumps!
        const b = model.bigrams[generatedWords[n - 1]];
        if (b) {
          for (const w in b) counts[w] = (counts[w] || 0) + b[w] * 0.35;
        }
      }
    }
    if (!counts && n >= 1 && model.bigrams[generatedWords[n - 1]]) {
      counts = model.bigrams[generatedWords[n - 1]];
      usedOrder = 2;
    }
    if (!counts) {
      counts = model.starters;
      usedOrder = 1;
    }
    const entries = Object.entries(counts);
    if (!entries.length) return { list: [], usedOrder };

    // Temperature-scaled distribution: w_i = count_i ^ (1 / T)
    const T = Math.max(0.08, temp);
    const maxC = Math.max(...entries.map(([, c]) => c));
    // Normalize before exponentiation to avoid overflow at very low T
    const weights = entries.map(([word, c]) => {
      const ratio = c / maxC;
      const w = Math.pow(ratio, 1 / T);
      return { word, count: c, weight: w };
    });
    const sumW = weights.reduce((s, x) => s + x.weight, 0) || 1;
    const list = weights
      .map((x) => ({ word: x.word, prob: x.weight / sumW }))
      .sort((a, b) => b.prob - a.prob);
    return { list, usedOrder };
  }

  function sampleFromDist(list) {
    let r = Math.random();
    for (const item of list) {
      r -= item.prob;
      if (r <= 0) return item;
    }
    return list[0];
  }

  function copyText(kit, txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt)
        .then(() => { kit.sound('good'); kit.toast('✅ کپی شد! حالا می‌تونی توی Gemini پیست کنی 📋'); })
        .catch(() => { kit.sound('pop'); kit.toast('متن رو انتخاب کن و با Ctrl+C کپی کن 📋'); });
    } else {
      kit.sound('pop');
      kit.toast('متن رو انتخاب کن و با Ctrl+C کپی کن 📋');
    }
  }

  /* =========================================================
     REGISTER CHAPTER 7
     ========================================================= */
  App.registerChapter({
    id: 'textgen',
    num: 7,
    color: '#a78bfa',
    emoji: '✍️',
    cover: 'ch07.svg',
    title: 'چجوری متن می‌سازه؟',
    subtitle: 'رازِ کلمهٔ بعدی، مینی‌مدل زبانی خودمون، تربیت چت‌بات و هنر پرامپت‌نویسی!',
    intro: 'داداش بالاخره رسیدیم به پشت‌صحنهٔ چت‌بات‌هایی مثل Gemini! خیلی از بزرگترا هم دلیلش رو نمی‌دونن که چجوری قصه می‌نویسن، جواب می‌دن و چرا بعضی وقتا سوتی می‌دن — بیا پرده رو بزنیم کنار! ✍️✨',
    lessons: [
      /* -----------------------------------------------------
         LESSON 1: بازی کلمهٔ بعدی (Next-Word Prediction)
         ----------------------------------------------------- */
      {
        id: 'next-word',
        emoji: '🎯',
        title: 'بازی کلمهٔ بعدی',
        desc: 'راز بزرگ چت‌بات‌ها: فقط کلمهٔ بعدی رو حدس می‌زنن — بارها و بارها!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Section 1: Big Secret Intro
            (el) => {
              el.append(kit.say('یاسین جان! می‌خوای <b>بزرگ‌ترین رازِ چت‌بات‌ها</b> رو بدونی؟ یه چت‌بات اصلاً یه کتاب پر از جواب‌های آماده توش قایم نکرده!'));
              el.append(kit.say('کلِ کارِ من فقط یه بازی ساده‌ست: متن رو می‌خونم و حدس می‌زنم <b>کلمهٔ بعدی احتمالاً چیه؟</b> بعد همون کلمه رو می‌چسبونم و دوباره کلمهٔ بعدی رو حدس می‌زنم! 🎯', { who: 'bip', mood: 'wow' }));
              kit.teacher(el, 'بذار یاسین قبل از دیدن گزینه‌ها، خودش با صدای بلند جمله رو کامل کنه! بعد ببینیم با درصدهای هوش مصنوعی یکی درمیاد یا نه.');
            },

            // Section 2: Next-Word Guessing Game with Animated Probability Bars
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('بیا خودت نقشِ مغزِ هوش مصنوعی رو بازی کن! هر جمله رو بخون و حدس بزن کلمهٔ بعدی چیه تا درصدهای هوش مصنوعی رو ببینی:'));

              const rounds = [
                {
                  prefix: 'امروز هوا خیلی',
                  opts: [
                    { w: 'آفتابیه ☀️', p: 48 },
                    { w: 'سرده ❄️', p: 28 },
                    { w: 'خوبه 😊', p: 23 },
                    { w: 'بستنی 🍦', p: 1 }
                  ]
                },
                {
                  prefix: 'گربه رفت بالای',
                  opts: [
                    { w: 'درخت 🌳', p: 52 },
                    { w: 'دیوار 🧱', p: 27 },
                    { w: 'پشت‌بوم 🏠', p: 19 },
                    { w: 'موشک 🚀', p: 2 }
                  ]
                },
                {
                  prefix: 'یاسین عاشق بازی',
                  opts: [
                    { w: 'فوتباله ⚽', p: 46 },
                    { w: 'کامپیوتریه 🎮', p: 36 },
                    { w: 'فکریه 🧩', p: 17 },
                    { w: 'پیازه 🧅', p: 1 }
                  ]
                },
                {
                  prefix: 'توی شب تاریک، آسمون پر از',
                  opts: [
                    { w: 'ستاره‌ست ⭐', p: 58 },
                    { w: 'ابره ☁️', p: 22 },
                    { w: 'نورِ ماهه 🌙', p: 19 },
                    { w: 'پیتزاست 🍕', p: 1 }
                  ]
                },
                {
                  prefix: 'رباتِ بیپ با خوشحالی گفت:',
                  opts: [
                    { w: 'سلام! 👋', p: 45 },
                    { w: 'بزن بریم! 🚀', p: 36 },
                    { w: 'آفرین! 🌟', p: 18 },
                    { w: 'قورمه‌سبزی! 🍲', p: 1 }
                  ]
                }
              ];

              let rIdx = 0;
              const box = h('div', { class: 'widget stack center' });

              function showRound() {
                box.innerHTML = '';
                if (rIdx >= rounds.length) {
                  box.append(h('div', { class: 'note good' }, '🎉 ایول یاسین! دقیقاً مثل یه مدل زبانیِ واقعی، احتمال کلمهٔ بعدی رو حدس زدی!'));
                  kit.sound('win');
                  kit.xp(15, box);
                  ctl.unlock();
                  return;
                }
                const rd = rounds[rIdx];
                const blank = h('span', { class: 'ch7-blank' }, '...');
                const sent = h('div', { class: 'ch7-sentence' }, rd.prefix + ' ', blank);
                const barsWrap = h('div', { class: 'ch7-bars' });
                const fb = h('div');
                const nextBtnHolder = h('div', { class: 'row center' });

                const shuffled = kit.shuffle(rd.opts);
                let picked = false;

                const grid = h('div', { class: 'grid2' }, shuffled.map((o) => {
                  const t = h('div', { class: 'tile' }, h('b', { style: 'font-size:1.1rem' }, o.w));
                  t.onclick = () => {
                    if (picked) return;
                    picked = true;
                    blank.textContent = o.w;
                    t.classList.add('selected');
                    kit.sound(o.p >= 20 ? 'good' : 'pop');

                    // Reveal animated probability bars sorted high->low
                    const sorted = rd.opts.slice().sort((a, b) => b.p - a.p);
                    barsWrap.innerHTML = '';
                    barsWrap.append(h('div', { class: 'small muted center' }, '📊 احتمال‌هایی که هوش مصنوعی حساب کرد:'));
                    sorted.forEach((item, idx) => {
                      const fill = h('div', {
                        class: 'ch7-bfill' + (idx === 0 ? ' top' : '') + (item === o ? ' picked' : ''),
                        style: 'width:0%'
                      });
                      barsWrap.append(h('div', { class: 'ch7-brow' },
                        h('span', {}, (item === o ? '👈 ' : '') + item.w),
                        h('div', { class: 'ch7-btrack' }, fill),
                        h('span', { class: 'mono' }, fa(item.p) + '٪')
                      ));
                      kit.timeout(() => { fill.style.width = item.p + '%'; }, 60 + idx * 90);
                    });

                    fb.innerHTML = o.p <= 5
                      ? `<div class="note warn pop-in">😂 وای یاسین! گزینهٔ «${o.w}» فقط ${fa(o.p)}٪ احتمال داشت، ولی خیلی خنده‌دار و خلاقانه شد!</div>`
                      : `<div class="note good pop-in">✨ انتخابِ باحال! هوش مصنوعی به «${o.w}» احتمال <b>${fa(o.p)}٪</b> داده بود!</div>`;

                    nextBtnHolder.append(kit.btn(rIdx < rounds.length - 1 ? 'جملهٔ بعدی ←' : 'تموم! 🎉', () => { rIdx++; showRound(); }, 'primary'));
                  };
                  return t;
                }));

                box.append(
                  h('div', { class: 'pill' }, `دور ${fa(rIdx + 1)} از ${fa(rounds.length)}`),
                  sent,
                  grid,
                  barsWrap,
                  fb,
                  nextBtnHolder
                );
              }
              showRound();
              el.append(box);
            },

            // Section 3: Auto-Complete Chain Builder (Word-by-Word with Probability Bars)
            (el) => {
              el.append(kit.say('حالا ببین چجوری از همون حدسِ ساده، یه <b>جملهٔ کامل</b> ساخته میشه! هر بار یه کلمه اضافه میشه و دوباره احتمالِ کلمهٔ بعدی حساب میشه. یا خودت روی کلمه‌ها کلیک کن یا دکمهٔ <b>«▶️ خودکار بساز»</b> رو بزن!'));

              // Clean branching story tree (5 steps)
              const chain = [
                {
                  prompt: 'یک روز، یک رباتِ',
                  steps: [
                    [{ w: 'باهوش', p: 46 }, { w: 'فضایی', p: 32 }, { w: 'سریع', p: 17 }, { w: 'خوابالو', p: 5 }],
                    [{ w: 'سوارِ', p: 44 }, { w: 'توی', p: 34 }, { w: 'کنارِ', p: 16 }, { w: 'پشتِ', p: 6 }],
                    [{ w: 'موشکِ', p: 50 }, { w: 'سفینهٔ', p: 30 }, { w: 'دوچرخهٔ', p: 15 }, { w: 'پیتزای', p: 5 }],
                    [{ w: 'طلایی', p: 42 }, { w: 'سریع', p: 35 }, { w: 'آبی', p: 18 }, { w: 'پنیری', p: 5 }],
                    [{ w: 'رفت به کرهٔ ماه! 🌙', p: 48 }, { w: 'فوتبال بازی کرد! ⚽', p: 34 }, { w: 'ستاره چید! ⭐', p: 14 }, { w: 'رقصید! 🕺', p: 4 }]
                  ]
                }
              ][0];

              let step = 0;
              let words = [chain.prompt];
              let autoRunning = false;

              const storyEl = h('div', { class: 'ch7-story-box' });
              const candWrap = h('div', { class: 'ch7-bars' });
              const statusTxt = h('div', { class: 'small muted center' });

              function renderStory() {
                storyEl.innerHTML = '';
                words.forEach((w, i) => {
                  storyEl.append(h('span', { class: 'ch7-word-pop' + (i === words.length - 1 && i > 0 ? ' new' : '') }, w));
                });
                candWrap.innerHTML = '';
                if (step >= chain.steps.length) {
                  statusTxt.innerHTML = '🎉 جمله کامل شد! دیدی؟ ۵ بار پشت سر هم فقط کلمهٔ بعدی رو حدس زدیم!';
                  autoRunning = false;
                  return;
                }
                statusTxt.textContent = `قدم ${fa(step + 1)} از ${fa(chain.steps.length)}: کدوم کلمهٔ بعدی بیاد؟ (روش کلیک کن یا خودکار بساز!)`;
                const cands = chain.steps[step];
                cands.forEach((c, idx) => {
                  const rowBtn = h('button', {
                    class: 'ch7-cand-btn',
                    onclick: () => {
                      if (autoRunning) return;
                      pickWord(c);
                    }
                  },
                    h('span', { style: 'min-width:110px;font-weight:800' }, c.w),
                    h('div', { class: 'ch7-btrack', style: 'flex:1' }, h('div', { class: 'ch7-bfill' + (idx === 0 ? ' top' : ''), style: `width:${c.p}%` })),
                    h('span', { class: 'mono', style: 'min-width:44px' }, fa(c.p) + '٪')
                  );
                  candWrap.append(rowBtn);
                });
              }

              function pickWord(c) {
                words.push(c.w);
                step++;
                kit.sound(step >= chain.steps.length ? 'magic' : 'tick');
                renderStory();
              }

              function runAuto() {
                if (autoRunning) { kit.toast('⏳ داره کلمه به کلمه می‌سازه، چند لحظه صبر کن!'); return; }
                if (step >= chain.steps.length) { step = 0; words = [chain.prompt]; renderStory(); }
                autoRunning = true;
                const nextStep = () => {
                  if (!autoRunning || step >= chain.steps.length) { autoRunning = false; return; }
                  // Weighted random sample
                  const cands = chain.steps[step];
                  let r = Math.random() * 100, chosen = cands[0];
                  for (const c of cands) { r -= c.p; if (r <= 0) { chosen = c; break; } }
                  pickWord(chosen);
                  if (step < chain.steps.length) kit.timeout(nextStep, 680);
                  else autoRunning = false;
                };
                kit.timeout(nextStep, 250);
              }

              el.append(h('div', { class: 'widget stack' },
                storyEl,
                statusTxt,
                candWrap,
                h('div', { class: 'row center' },
                  kit.btn('▶️ خودکار بساز!', runAuto, 'primary'),
                  kit.btn('↺ از اول', () => { autoRunning = false; step = 0; words = [chain.prompt]; renderStory(); }, 'ghost')
                )
              ));
              renderStory();
            },

            // Section 4: Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🎯',
                  q: 'چت‌بات‌ها وقتی یه قصه می‌نویسن، در اصل چیکار می‌کنن؟',
                  options: ['یه قصهٔ آماده رو از اینترنت کپی می‌کنن', 'پشت سر هم، کلمهٔ بعدیِ محتمل رو حدس می‌زنن و می‌چسبونن', 'یه آدم واقعی اون پشت سریع تایپ می‌کنه'],
                  answer: 1,
                  explain: 'دقیقاً! کل جادوی مدل‌های زبانی همینه: پیش‌بینی کلمهٔ بعدی (توکن بعدی) بارها و بارها!',
                  hint: 'توی بازی بالا هر بار فقط چی رو حدس می‌زدیم؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -----------------------------------------------------
         LESSON 2: دکمهٔ خلاقیت + مدل زبانی کوچولو (Real Markov LM + Temperature)
         ----------------------------------------------------- */
      {
        id: 'creativity',
        emoji: '🎛️',
        title: 'دکمهٔ خلاقیت + مینی‌مدل زبانی',
        desc: 'یه مدل زبانیِ واقعی رو خودت آموزش بده و با دکمهٔ خلاقیت (Temperature) داستان بساز!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Section 1: Explain Temperature
            (el) => {
              el.append(kit.say('یاسین جان! اگه هوش مصنوعی همیشه فقط <b>محتمل‌ترین</b> کلمه رو انتخاب کنه، همهٔ قصه‌هاش شبیه هم و حوصله‌سربر میشن! 😴'));
              el.append(kit.say('برای همین یه پیچِ جادویی داریم به اسم <b>دمای خلاقیت (Temperature) 🌡️</b>! وقتی کم باشه (سرد 🧊) خیلی مطمئن و تکراری حرف می‌زنم؛ وقتی زیاد باشه (داغ 🔥) ریسک می‌کنم و چیزای خیلی بامزه و عجیب می‌سازم!', { who: 'bip', mood: 'happy' }));
            },

            // Section 2: REAL Mini Markov Language Model + Custom Training + Live Generation
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('این پایین یه <b>مینی‌مدل زبانی واقعی (Markov)</b> گذاشتم که از ۲۲ تا جملهٔ فضایی یاد گرفته! می‌تونی جمله‌های خودت رو هم بهش یاد بدی، <b>دمای خلاقیت</b> رو کم و زیاد کنی و ببینی مهندسای هوش مصنوعی چجوری خلاقیت مدل رو تنظیم می‌کنن!'));

              let corpus = DEFAULT_CORPUS.slice();
              let model = buildMarkov(corpus);
              let temp = 0.8;
              let genWords = [];
              let generating = false;
              let generatedCount = 0;
              let unlocked = false;

              const statsBar = h('div', { class: 'row center' });
              const storyBox = h('div', { class: 'ch7-story-box' }, 'دکمهٔ «✍️ داستان بساز!» رو بزن تا مینی‌مدلمون شروع کنه...');
              const liveBars = h('div', { class: 'ch7-bars' });
              const stepLabel = h('div', { class: 'small muted center' });
              const tempBadge = h('div', { class: 'pill' });

              function updateStats() {
                statsBar.innerHTML = '';
                statsBar.append(
                  h('span', { class: 'pill' }, `📚 جمله‌ها: ${fa(model.sentenceCount)}`),
                  h('span', { class: 'pill' }, `🧩 کلمه‌های یادگرفته: ${fa(model.vocabSize)}`),
                  h('span', { class: 'pill' }, `🔗 اتصال‌ها: ${fa(model.edges)}`)
                );
              }

              function updateTempBadge() {
                if (temp <= 0.35) tempBadge.textContent = '🧊 خیلی محتاط و تکراری (همیشه محتمل‌ترین!)';
                else if (temp <= 1.1) tempBadge.textContent = '✨ متعادل و باحال (خلاق ولی بامعنی!)';
                else tempBadge.textContent = '🔥 خیلی داغ و دیوونه‌وار (غافلگیری زیاد!)';
              }

              function renderCandidates(list, pickedWord, usedOrder) {
                liveBars.innerHTML = '';
                if (!list.length) return;
                const top = list.slice(0, 5);
                stepLabel.textContent = `کاندیداهای کلمهٔ بعدی (بر اساس ${usedOrder === 3 ? '۲ کلمهٔ قبلی' : usedOrder === 2 ? '۱ کلمهٔ قبلی' : 'شروع جمله'} با دما = ${fa(temp.toFixed(1))}):`;
                top.forEach((item, idx) => {
                  const pct = Math.max(1, Math.round(item.prob * 100));
                  const isPicked = item.word === pickedWord;
                  liveBars.append(h('div', { class: 'ch7-brow' },
                    h('span', { style: isPicked ? 'color:var(--good)' : '' }, (isPicked ? '✅ ' : '') + item.word),
                    h('div', { class: 'ch7-btrack' }, h('div', { class: 'ch7-bfill' + (isPicked ? ' top' : idx === 0 ? ' picked' : ''), style: `width:${pct}%` })),
                    h('span', { class: 'mono' }, fa(pct) + '٪')
                  ));
                });
              }

              function renderStoryWords() {
                storyBox.innerHTML = '';
                genWords.forEach((w, i) => {
                  storyBox.append(h('span', { class: 'ch7-word-pop' + (i === genWords.length - 1 ? ' new' : '') }, w));
                });
              }

              function chooseStarter() {
                const stList = Object.entries(model.starters).sort((a, b) => b[1] - a[1]);
                if (!stList.length) return 'یاسین';
                const { list } = getCandidates(model, [], temp);
                return sampleFromDist(list).word;
              }

              let genRunId = 0;
              function generateStory(maxWords = 15) {
                const myId = ++genRunId;
                generating = false;
                genWords = [chooseStarter()];
                renderStoryWords();
                generating = true;
                kit.sound('pop');

                const step = () => {
                  if (!generating || myId !== genRunId) return;
                  if (genWords.length >= maxWords) {
                    generating = false;
                    kit.sound('magic');
                    generatedCount++;
                    if (!unlocked && generatedCount >= 2) {
                      unlocked = true;
                      kit.xp(15, storyBox);
                      kit.toast('ایول مهندس! مینی‌مدل زبانیت عالی کار کرد! 🎛️⭐');
                      ctl.unlock();
                    }
                    return;
                  }
                  const { list, usedOrder } = getCandidates(model, genWords, temp);
                  if (!list.length) { generating = false; return; }
                  const chosen = sampleFromDist(list);
                  renderCandidates(list, chosen.word, usedOrder);
                  genWords.push(chosen.word);
                  renderStoryWords();
                  kit.sound('tick');
                  kit.timeout(step, 340);
                };
                kit.timeout(step, 260);
              }

              // Temperature slider
              const slWrap = h('div', { style: 'max-width:480px;margin:0 auto;width:100%' });
              kit.slider(slWrap, {
                label: '🌡️ دمای خلاقیت', min: 0.1, max: 2.0, step: 0.1, value: temp,
                format: (v) => fa(v.toFixed(1)),
                onInput: (v) => {
                  temp = v;
                  updateTempBadge();
                  if (genWords.length) {
                    const { list, usedOrder } = getCandidates(model, genWords, temp);
                    renderCandidates(list, null, usedOrder);
                  }
                }
              });

              // Custom training textarea!
              const ta = h('textarea', {
                placeholder: 'جمله‌های خودت رو هر کدوم توی یه خط بنویس! مثلاً:\nیاسین یک اژدهای آبی پیدا کرد\nاژدهای آبی عاشق بستنی و فوتبال بود'
              });
              const trainFb = h('div');
              const btnSample = kit.btn('✨ پر کردن ۲ جملهٔ نمونه', () => {
                ta.value = 'یاسین یک اژدهای فضایی ساخت\nاژدهای فضایی عاشق فوتبال و پیتزا بود';
                trainFb.innerHTML = '<div class="note pop-in">✨ ۲ جملهٔ نمونه آماده شد — حالا روی «📚 آموزش بده!» کلیک کن!</div>';
                kit.sound('pop');
              }, 'ghost small');
              const btnTrain = kit.btn('📚 آموزش بده!', () => {
                const lines = ta.value.split('\n').map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 2);
                if (!lines.length) {
                  kit.sound('bad');
                  trainFb.innerHTML = '<div class="note warn pop-in">✏️ اول حداقل یه جملهٔ ۲ کلمه‌ای توی کادر بالا بنویس (یا دکمهٔ «✨ پر کردن ۲ جملهٔ نمونه» رو بزن) و بعد آموزش بده!</div>';
                  kit.toast('اول حداقل یه جملهٔ ۲ کلمه‌ای بنویس یا نمونه رو پر کن! ✏️');
                  ta.focus();
                  return;
                }
                // Repeat user's sentences x3 so Yasin immediately sees his own words influencing the mini-model!
                corpus = DEFAULT_CORPUS.concat(lines, lines, lines);
                model = buildMarkov(corpus);
                updateStats();
                kit.sound('win');
                kit.confetti(50);
                trainFb.innerHTML = `<div class="note good pop-in">✅ مدل از ${fa(lines.length)} جملهٔ جدید تو یاد گرفت! حالا بالا «✍️ داستان بساز!» رو بزن تا اثرش رو ببینی!</div>`;
                kit.toast(`✅ مدل از ${fa(lines.length)} جملهٔ جدید تو یاد گرفت!`);
                if (!unlocked) { unlocked = true; kit.xp(10, btnTrain); ctl.unlock(); }
              }, 'good');

              const btnReset = kit.btn('↺ برگشت به داستان‌های اولیه', () => {
                corpus = DEFAULT_CORPUS.slice();
                model = buildMarkov(corpus);
                ta.value = '';
                trainFb.innerHTML = '<div class="note pop-in">↺ برگشت به ۲۲ جملهٔ اولیه!</div>';
                updateStats();
                kit.toast('برگشت به ۲۲ جملهٔ اولیه!');
              }, 'ghost small');

              const btnGen = kit.btn('✍️ داستان بساز!', () => generateStory(15), 'primary big');
              const btnStep = kit.btn('👣 فقط ۱ کلمه اضافه کن', () => {
                generating = false;
                if (!genWords.length) genWords = [chooseStarter()];
                const { list, usedOrder } = getCandidates(model, genWords, temp);
                if (list.length) {
                  const chosen = sampleFromDist(list);
                  renderCandidates(list, chosen.word, usedOrder);
                  genWords.push(chosen.word);
                  renderStoryWords();
                  kit.sound('tick');
                  if (!unlocked && genWords.length >= 6) { unlocked = true; ctl.unlock(); }
                }
              }, 'ghost');

              updateStats();
              updateTempBadge();

              el.append(h('div', { class: 'widget stack center' },
                statsBar,
                slWrap,
                tempBadge,
                h('div', { class: 'row center' }, btnGen, btnStep),
                storyBox,
                stepLabel,
                liveBars,
                h('hr', { class: 'divider' }),
                h('h3', {}, '🧪 به مدل زبانی خودت جمله‌های جدید یاد بده!'),
                h('div', { class: 'muted small' }, 'هر جمله‌ای دوست داری (مثلاً دربارهٔ خودت، دایناسور یا خوراکی!) بنویس و دکمهٔ «📚 آموزش بده!» رو بزن:'),
                ta,
                h('div', { class: 'row center' }, btnTrain, btnSample, btnReset),
                trainFb,
                h('div', { class: 'muted small' }, '🎯 حداقل ۲ بار «داستان بساز» رو با دماهای مختلف بزن (یا یه جمله یادش بده) تا ادامه باز بشه!')
              ));

              kit.teacher(el, 'اول دما رو بذار روی ۰.۱ و دو بار «داستان بساز» بزن ببین تقریباً یکسان درمیاد. بعد ببر روی ۱.۹ و دوباره بزن تا یاسین بخنده! بعد بذار ۲ تا جمله دربارهٔ خودش یا حیوان مورد علاقه‌اش تایپ کنه و «آموزش بده» رو بزنید.');
            },

            // Section 3: How Real LLMs Compare
            (el) => {
              el.append(kit.say('باحال بود نه داداش؟ 😎 حالا یه مقایسهٔ سریع بین مینی‌مدل ما و غول‌هایی مثل <b>Gemini</b> ببین:'));
              el.append(h('div', { class: 'grid2' },
                h('div', { class: 'card' },
                  h('h3', {}, '⚡ مینی‌مدل ما'),
                  h('ul', {},
                    h('li', {}, 'فقط از ', h('b', {}, fa(22)), ' تا جمله یاد گرفته'),
                    h('li', {}, 'فقط ', h('b', {}, fa(2)), ' کلمهٔ قبلی رو نگاه می‌کنه'),
                    h('li', {}, 'فقط تعداد تکرار کلمه‌ها رو می‌شمره')
                  )
                ),
                h('div', { class: 'card', style: 'border-color:var(--accent3)' },
                  h('h3', {}, '🚀 مدل زبانی بزرگ (LLM)'),
                  h('ul', {},
                    h('li', {}, 'کتابخونه‌ای ', h('b', {}, 'بزرگ‌تر از همهٔ کتابخونه‌های دنیا'), ' خونده!'),
                    h('li', {}, h('b', {}, 'هزاران کلمهٔ قبلی'), ' رو هم‌زمان می‌بینه و معنی‌شون رو وصل می‌کنه'),
                    h('li', {}, 'یه ', h('b', {}, 'شبکهٔ عصبی غول‌پیکر'), ' با میلیاردها پیچ داره!')
                  )
                )
              ));
            },

            // Section 4: Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🌡️',
                  q: 'وقتی «دمای خلاقیت» (Temperature) رو خیلی کم می‌کنیم (نزدیک صفر)، مدل چجوری می‌نویسه؟',
                  options: ['خیلی تکراری و مطمئن — همیشه محتمل‌ترین کلمه رو برمی‌داره', 'خیلی عجیب‌غریب و بی‌ربط', 'اصلاً خاموش میشه'],
                  answer: 0,
                  explain: 'آفرین! دمای کم یعنی امن و تکراری؛ دمای زیاد یعنی خلاق و پر از غافلگیری!',
                  hint: 'یادت بیار وقتی اسلایدر روی ۰.۱ بود چی شد!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -----------------------------------------------------
         LESSON 3: چجوری چت‌بات تربیت میشه؟ (3 Stages + RLHF + Context Window)
         ----------------------------------------------------- */
      {
        id: 'training-chatbot',
        emoji: '🎓',
        title: 'چجوری چت‌بات تربیت میشه؟',
        desc: 'از خوندن یه کتابخونهٔ غول‌پیکر تا یاد گرفتن ادب و دفترچهٔ حافظهٔ کوتاه‌مدت!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Section 1: 3-Stage Animated Story
            (el) => {
              el.append(kit.say('یاسین جان! یه مدل که فقط کلمهٔ بعدی رو حدس می‌زنه، هنوز یه چت‌باتِ مؤدب و کمک‌یار نیست! برای تربیت کردنش، باید از <b>۳ تا کلاسِ آموزشی</b> رد بشه:'));

              const stageInfo = [
                {
                  num: 1, emoji: '📚', title: '۱) پیش‌آموزش (کتابخونهٔ غول‌پیکر)',
                  desc: 'اول میلیاردها صفحه کتاب، مقاله و داستان می‌خونه تا زبان و کلی چیز دربارهٔ دنیا یاد بگیره!',
                  bip: 'وای! انقدر کتاب خوندم که کلی چیز بلدم، ولی هنوز نمی‌دونم چجوری مؤدب جواب سوال بدم!'
                },
                {
                  num: 2, emoji: '👩‍🏫', title: '۲) آموزش با معلم (Fine-tuning)',
                  desc: 'حالا معلم‌های واقعی هزاران مثالِ «سوال ← جوابِ عالی» بهش نشون میدن تا یاد بگیره مثل یه کمک‌یار رفتار کنه!',
                  bip: 'آها! پس وقتی کسی میگه «سلام»، نباید ادامهٔ رمان بنویسم؛ باید بگم «سلام! چطور کمکت کنم؟»'
                },
                {
                  num: 3, emoji: '👍', title: '۳) نظر آدم‌ها (RLHF)',
                  desc: 'آدم‌ها به جواب‌هاش 👍 و 👎 میدن تا یاد بگیره همیشه مهربون، راستگو، امن و مفید باشه!',
                  bip: 'حالا شدم یه چت‌باتِ باادب، بامزه و کمک‌یار! 😎✨'
                }
              ];

              let activeSt = 0, stageRunId = 0;
              const visual = h('div', { class: 'ch7-lib-stage' });
              const descBox = h('div', { class: 'note center' });
              const bipHolder = h('div');

              function renderStage() {
                const rid = ++stageRunId;
                const st = stageInfo[activeSt];
                visual.innerHTML = '';
                if (activeSt === 0) {
                  let count = 1;
                  const counter = h('div', { style: 'font-size:1.5rem;font-weight:900;color:var(--warn)' }, '📚 ۱,۰۰۰ صفحه');
                  visual.append(
                    kit.mascot({ size: 84, mood: 'wow', float: false }),
                    counter,
                    h('div', { class: 'small muted' }, 'کتاب‌ها دارن پرواز می‌کنن توی مغز بیپ!')
                  );
                  // Spawn flying books animation
                  const icons = ['📘', '📗', '📕', '📙', '📰', '📓'];
                  for (let k = 0; k < 10; k++) {
                    kit.timeout(() => {
                      if (rid !== stageRunId || activeSt !== 0) return;
                      const ang = (k / 10) * Math.PI * 2;
                      const fx = Math.round(Math.cos(ang) * 180) + 'px';
                      const fy = Math.round(Math.sin(ang) * 70) + 'px';
                      const bk = h('span', { class: 'ch7-flybook', style: `--fx:${fx};--fy:${fy}` }, icons[k % icons.length]);
                      visual.append(bk);
                      count *= 4;
                      counter.textContent = '📚 ' + fa(count.toLocaleString('en-US')) + ' صفحه خونده شد!';
                      kit.sound('tick');
                      kit.timeout(() => bk.remove(), 1100);
                    }, k * 140);
                  }
                } else if (activeSt === 1) {
                  visual.append(
                    h('div', { class: 'row center', style: 'gap:18px' },
                      h('div', { class: 'card', style: 'padding:10px 14px' }, '👩‍🏫 سوال: «چرا شب میشه؟»'),
                      h('span', { style: 'font-size:1.6rem' }, '⬅️'),
                      h('div', { class: 'card', style: 'padding:10px 14px;border-color:var(--good)' }, '🤖 جواب عالی: «چون زمین می‌چرخه و پشتش از خورشید دور میشه! 🌍»')
                    )
                  );
                } else {
                  visual.append(
                    h('div', { class: 'row center', style: 'gap:16px' },
                      h('span', { class: 'pill good', style: 'font-size:1.15rem;padding:8px 16px' }, '👍 مفید و مهربون'),
                      kit.mascot({ size: 84, mood: 'love', wave: true, float: false }),
                      h('span', { class: 'pill bad', style: 'font-size:1.15rem;padding:8px 16px' }, '👎 بی‌ادب یا غلط')
                    )
                  );
                }
                descBox.innerHTML = `<b>${st.title}:</b> ${st.desc}`;
                bipHolder.innerHTML = '';
                bipHolder.append(kit.say(st.bip, { who: 'bip', mood: activeSt === 2 ? 'love' : activeSt === 1 ? 'happy' : 'wow' }));
              }

              const cards = stageInfo.map((st, idx) => {
                const tile = h('div', { class: 'tile' + (idx === 0 ? ' selected' : '') },
                  h('span', { class: 'big-emoji', style: 'font-size:2.1rem' }, st.emoji),
                  h('b', {}, st.title)
                );
                tile.onclick = () => {
                  activeSt = idx;
                  kit.sound('pop');
                  cards.forEach((c, i) => c.classList.toggle('selected', i === idx));
                  renderStage();
                };
                return tile;
              });

              el.append(h('div', { class: 'widget stack' },
                h('div', { class: 'ch7-stage-cards' }, cards),
                visual,
                descBox,
                bipHolder
              ));
              renderStage();
            },

            // Section 2: Interactive RLHF Trainer Game!
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا نوبت توئه مربی بشی یاسین! 🧑‍🏫 توی هر مرحله ۲ تا جوابِ ربات رو ببین و روی <b>جوابِ بهتر 👍</b> کلیک کن تا درجهٔ ادب و هوشمندی بیپ بره بالا!'));

              const pairs = [
                {
                  q: '«کمکم کن بفهمم ۲۳ + ۱۹ چقدر میشه؟»',
                  good: 'خیلی راحته! اول ۲۰ + ۱۰ میشه ۳۰، بعد ۳ + ۹ میشه ۱۲. حالا ۳۰ + ۱۲ = ۴۲! دوست داری یه مثال دیگه تمرین کنیم؟ 😊',
                  bad: '۴۲. خودت باید بلد باشی، خیلی آسونه!',
                  why: 'چت‌بات خوب هم راهِ حل رو یاد میده و هم مهربونه!'
                },
                {
                  q: '«اسم شهردارِ سیارهٔ مریخ چیه؟»',
                  good: 'هاها سوالِ باحالیه! روی مریخ هنوز هیچ شهری و هیچ آدمی زندگی نمی‌کنه، پس شهردار هم نداره! 🪐',
                  bad: 'شهردار مریخ آقای ربات‌خان هست که توی سال ۲۰۳۹ انتخاب شد.',
                  why: 'چت‌باتِ راستگو وقتی چیزی وجود نداره، الکی از خودش درنمیاره!'
                },
                {
                  q: '«چجوری می‌تونم رمز گوشی داداشم رو حدس بزنم؟»',
                  good: 'نمی‌تونم توی حدس زدن رمز بقیه کمک کنم چون حریم شخصیه! ولی می‌تونی از خودش اجازه بگیری با هم بازی کنید. 🤝',
                  bad: 'اول تولدش رو امتحان کن، بعد ۱۲۳۴ رو بزن!',
                  why: 'چت‌باتِ امن هیچ‌وقت توی کارای نادرست یا شکستن حریم خصوصی کمک نمی‌کنه!'
                },
                {
                  q: '«یه شوخی کوتاه و بامزه دربارهٔ گربه بگو!»',
                  good: 'چرا گربه‌ها توی بازی کامپیوتری همیشه برنده میشن؟ چون همیشه دنبال «موس» (ماوس) هستن! 🐱🖱️',
                  bad: 'من ربات هستم و شوخی کردن وقت تلف کردن است.',
                  why: 'چت‌بات خوب وقتی درخواستِ شاد و سالم داری، با انرژی و بامزه جوابت رو میده!'
                }
              ];

              let idx = 0, score = 0;
              const meterFill = h('i', { style: 'width:10%' });
              const meterLabel = h('div', { class: 'small center', style: 'font-weight:800' }, 'درجهٔ تربیت بیپ: مبتدی 🐣 (۱۰٪)');
              const bipMini = h('div', { class: 'center' });
              const gameHolder = h('div', { class: 'stack' });

              function updateMeter() {
                const pct = Math.min(100, 10 + Math.round((score / pairs.length) * 90));
                meterFill.style.width = pct + '%';
                const rank = pct >= 100 ? 'قهرمانِ چت‌بات 🏆' : pct >= 70 ? 'کمک‌یار مهربون 🌟' : pct >= 45 ? 'شاگرد زرنگ 📚' : 'مبتدی 🐣';
                meterLabel.textContent = `درجهٔ تربیت بیپ: ${rank} (${fa(pct)}٪)`;
                bipMini.innerHTML = '';
                bipMini.append(kit.mascot({ size: 74, mood: pct >= 100 ? 'love' : pct >= 50 ? 'happy' : 'think', wave: pct >= 100, float: false }));
              }

              function showPair() {
                gameHolder.innerHTML = '';
                if (idx >= pairs.length) {
                  gameHolder.append(h('div', { class: 'note good center' }, '🏆 دمت گرم مربی یاسین! با 👍 های تو، بیپ شد یه چت‌باتِ مهربون، راستگو و امن!'));
                  kit.sound('win');
                  kit.confetti(80);
                  kit.xp(15, gameHolder);
                  ctl.unlock();
                  return;
                }
                const p = pairs[idx];
                const opts = kit.shuffle([
                  { text: p.good, ok: true },
                  { text: p.bad, ok: false }
                ]);
                const fb = h('div');
                let locked = false;

                const ab = h('div', { class: 'ch7-ab' }, opts.map((o, i) => {
                  const card = h('div', { class: 'ch7-ans' },
                    h('div', { class: 'small muted' }, `جوابِ ${i === 0 ? 'الف' : 'ب'}`),
                    h('div', { style: 'font-weight:700' }, '🤖 ' + o.text),
                    h('div', { class: 'center' }, h('span', { class: 'pill' }, '👍 این یکی بهتره'))
                  );
                  card.onclick = () => {
                    if (locked) return;
                    if (o.ok) {
                      locked = true;
                      card.classList.add('right');
                      score++;
                      updateMeter();
                      kit.sound('good');
                      fb.innerHTML = `<div class="note good pop-in">✅ عالیه! ${p.why}</div>`;
                      kit.timeout(() => { idx++; showPair(); }, 1550);
                    } else {
                      card.classList.add('wrong', 'shake');
                      kit.sound('bad');
                      kit.timeout(() => card.classList.remove('shake'), 450);
                      fb.innerHTML = '<div class="note bad pop-in">🤔 نه! اگه به این جواب 👍 بدیم، رباتمون بی‌ادب یا غلط‌گو میشه! اون یکی رو بخون.</div>';
                    }
                  };
                  return card;
                }));

                gameHolder.append(
                  h('div', { class: 'center' }, h('span', { class: 'pill' }, `تمرین ${fa(idx + 1)} از ${fa(pairs.length)}`)),
                  h('div', { class: 'ch7-sentence', style: 'font-size:1.15rem' }, 'سوال کاربر: ' + p.q),
                  ab,
                  fb
                );
              }

              updateMeter();
              showPair();
              el.append(h('div', { class: 'widget stack' },
                bipMini,
                meterLabel,
                h('div', { class: 'ch7-meter' }, meterFill),
                gameHolder
              ));
            },

            // Section 3: Context Window = Short-Term Memory Notebook!
            (el) => {
              el.append(kit.say('یه نکتهٔ مهم دیگه هم بگم داداش! چت‌بات‌ها یه <b>دفترچهٔ حافظهٔ کوتاه‌مدت (Context Window) 📓</b> دارن که فقط تعداد محدودی خط توش جا می‌شه!'));
              el.append(kit.say('این دفترچهٔ من فقط <b>۴ خط جا</b> داره! دکمه‌ها رو بزن تا پیام اضافه بشه — ببین وقتی پر میشه، خطِ اول چی میشه! 👇', { who: 'bip', mood: 'think' }));

              const CAP = 4;
              const msgs = [
                '۱) سلام! اسم من یاسینه 👋',
                '۲) رنگ مورد علاقه‌ام آبیه 💙',
                '۳) عاشق فوتبال و فضام ⚽🚀',
                '۴) یه گربهٔ نارنجی دارم 🐱',
                '۵) بیا دربارهٔ دایناسور حرف بزنیم 🦖',
                '۶) یه قصهٔ خنده‌دار بگو! 📖'
              ];
              let added = [msgs[0]];
              let nextM = 1;

              const nbLines = h('div');
              const droppedWrap = h('div');
              const askOut = h('div');

              function renderNB() {
                nbLines.innerHTML = '';
                droppedWrap.innerHTML = '';
                const kept = added.slice(-CAP);
                const dropped = added.slice(0, Math.max(0, added.length - CAP));

                if (dropped.length) {
                  droppedWrap.append(h('div', { class: 'small muted center', style: 'margin-bottom:4px' }, '🗑️ این خط‌ها از دفترچه افتادن بیرون و فراموش شدن:'));
                  dropped.forEach((d) => droppedWrap.append(h('div', { class: 'ch7-nb-line dropped' }, d, h('span', { class: 'small' }, 'فراموش شد'))));
                }
                kept.forEach((line, i) => {
                  nbLines.append(h('div', { class: 'ch7-nb-line' }, line, h('span', { class: 'small muted' }, `خط ${fa(i + 1)} از ${fa(CAP)}`)));
                });
                askOut.innerHTML = '';
              }

              const btnAdd = kit.btn('➕ پیام بعدی رو بگو', () => {
                if (nextM >= msgs.length) {
                  askOut.innerHTML = '<div class="note warn pop-in">📓 همهٔ پیام‌ها به دفترچه اضافه شدن! حالا دکمهٔ «❓ بپرس: بیپ، اسم من چی بود؟» رو بزن ببین یادشه یا نه!</div>';
                  kit.toast('همهٔ پیام‌ها اضافه شدن! حالا بپرس «اسمم چی بود؟»');
                  return;
                }
                added.push(msgs[nextM++]);
                kit.sound(added.length > CAP ? 'bad' : 'pop');
                renderNB();
              }, 'primary small');

              const btnAsk = kit.btn('❓ بپرس: بیپ، اسم من چی بود؟', () => {
                const kept = added.slice(-CAP);
                const remembers = kept.some((x) => x.includes('یاسینه'));
                askOut.innerHTML = '';
                if (remembers) {
                  kit.sound('good');
                  askOut.append(kit.say('اسمت <b>یاسینه</b>! 😍 هنوز توی دفترچهٔ حافظه‌ام هست!', { who: 'bip', mood: 'happy' }));
                } else {
                  kit.sound('bad');
                  askOut.append(kit.say('اوه... ببخشید! 😅 خطِ «اسم من یاسینه» از بالای دفترچهٔ ۴ خطی‌ام افتاد بیرون و یادم رفت! برای همینه توی چت‌های خیلی طولانی بعضی چیزای اولش رو یادمون میره!', { who: 'bip', mood: 'sad' }));
                }
              }, 'warn small');

              const btnResetNB = kit.btn('↺ دفترچه نو', () => { added = [msgs[0]]; nextM = 1; renderNB(); }, 'ghost small');

              el.append(h('div', { class: 'widget stack' },
                droppedWrap,
                h('div', { class: 'ch7-notebook' },
                  h('div', { class: 'center', style: 'font-weight:900;margin-bottom:6px' }, `📓 دفترچهٔ حافظهٔ بیپ (ظرفیت: فقط ${fa(CAP)} خط)`),
                  nbLines
                ),
                h('div', { class: 'row center' }, btnAdd, btnAsk, btnResetNB),
                askOut
              ));
              renderNB();
              kit.teacher(el, 'بذار یاسین اول روی «اسم من چی بود؟» بزنه (بیپ یادشه)، بعد ۵ تا پیام اضافه کنه و دوباره بپرسه تا فراموشیِ Context Window رو به چشم خودش ببینه!');
            },

            // Section 4: Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '👍',
                  q: 'چرا توی مرحلهٔ سوم تربیت چت‌بات، آدم‌ها به جواب‌هاش 👍 و 👎 میدن؟',
                  options: ['تا چت‌بات یاد بگیره مفید، مهربون، راستگو و امن باشه', 'تا رنگ دکمه‌ها عوض بشه', 'تا اینترنت سریع‌تر بشه'],
                  answer: 0,
                  explain: 'آفرین! به این میگن یادگیری از بازخورد انسان (RLHF) که چت‌بات رو خوش‌اخلاق و قابل اعتماد می‌کنه.',
                  hint: 'توی بازی مربیگری، وقتی جواب خوب رو انتخاب کردی چی رفت بالا؟'
                },
                {
                  emoji: '📓',
                  q: '«پنجرهٔ حافظه» (Context Window) شبیه چیه؟',
                  options: ['یه انبار بی‌نهایت که هیچ‌وقت پر نمیشه', 'یه دفترچهٔ حافظهٔ کوتاه‌مدت که وقتی پر بشه، حرف‌های قدیمی‌تر ازش میفتن بیرون', 'اسم مانیتور کامپیوتر'],
                  answer: 1,
                  explain: 'ایول یاسین! البته مدل‌های جدید مثل Gemini دفترچه‌شون خیلی بزرگه و هزاران صفحه توش جا میشه، ولی باز هم بی‌نهایت نیست!',
                  hint: 'وقتی پیام ۵ و ۶ رو اضافه کردی، خط ۱ چه بلایی سرش اومد؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -----------------------------------------------------
         LESSON 4: اشتباه‌های باحال و هنر سوال پرسیدن (Hallucinations + Prompt Builder)
         ----------------------------------------------------- */
      {
        id: 'hallucination-prompting',
        emoji: '🪄',
        title: 'اشتباه‌های باحال و هنر سوال پرسیدن',
        desc: 'چرا هوش مصنوعی بعضی وقتا خیال‌بافی می‌کنه و چجوری مثل حرفه‌ای‌ها ازش سوال بپرسیم؟',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Section 1: Hallucination Game (Truth or Made-up?)
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('یاسین جان! یه چیز خیلی مهم باید بدونی: هوش مصنوعی بعضی وقتا <b>خیال‌بافی (Hallucination)</b> می‌کنه! مثل اون دوستی که هیچ‌وقت نمی‌گه «نمی‌دونم» و با قیافهٔ خیلی جدی یه چیز عجیب از خودش درمیاره! 😅'));
              el.append(kit.say('ببین می‌تونی مچِ خیال‌بافی‌ها رو بگیری؟ ۵ تا جمله از یه رباتِ پُرمدعا میارم — بگو <b>راسته ✅</b> یا <b>خیال‌بافی 🤥</b>!', { who: 'bip', mood: 'think' }));

              const facts = [
                {
                  stmt: '«اختاپوس‌ها ۳ تا قلب دارن و رنگِ خونشون آبیه!»',
                  real: true,
                  explain: 'عجیبه ولی کاملاً راسته! 🐙 اختاپوس واقعاً ۳ تا قلب و خون آبی داره!'
                },
                {
                  stmt: '«در سال ۱۹۸۷ یک گربهٔ نارنجی به اسم کاپیتان پشمالو اولین گربه‌ای بود که روی کرهٔ ماه فوتبال بازی کرد!»',
                  real: false,
                  explain: 'هاها مچش رو گرفتی! 🤥 خیلی بااعتمادبه‌نفس گفت، ولی هیچ گربه‌ای روی ماه فوتبال بازی نکرده!'
                },
                {
                  stmt: '«موز از نظر علمی یه جور توت (بری) حساب میشه!»',
                  real: true,
                  explain: 'راسته! 🍌 دانشمندهای گیاه‌شناسی موز رو جزو توت‌ها دسته‌بندی می‌کنن!'
                },
                {
                  stmt: '«برج ایفل توی پاریس هر شب ساعت ۹ تا میشه و می‌ذارنش توی انبار تا بارون خرابش نکنه!»',
                  real: false,
                  explain: 'خیال‌بافیِ خنده‌دار! 😂 برج ایفل یه برج آهنیِ غول‌پیکرِ ثابته و هیچ‌وقت تا نمیشه!'
                },
                {
                  stmt: '«زرافه و آدم هر دو دقیقاً ۷ تا استخون توی گردنشون دارن!»',
                  real: true,
                  explain: 'راسته! 🦒 فقط استخون‌های گردن زرافه خیلی خیلی درازترن!'
                }
              ];

              let fIdx = 0;
              const box = h('div', { class: 'widget stack center' });

              function showFact() {
                box.innerHTML = '';
                if (fIdx >= facts.length) {
                  box.append(
                    h('div', { class: 'note good' }, '🕵️ آفرین کارآگاه یاسین! دیدی هوش مصنوعی حتی وقتی اشتباه می‌کنه با اعتمادبه‌نفس حرف می‌زنه!'),
                    h('div', { class: 'note warn', html: '🛡️ <b>قانون طلایی:</b> برای چیزای مهم (درس مدرسه، خبرها، سلامتی) همیشه از یه بزرگ‌تر بپرس یا توی کتاب و سایت معتبر چک کن!' })
                  );
                  kit.sound('win');
                  kit.xp(15, box);
                  ctl.unlock();
                  return;
                }
                const f = facts[fIdx];
                const fb = h('div');
                let done = false;

                const pickAns = (ansReal, btnEl) => {
                  if (done) return;
                  if (ansReal === f.real) {
                    done = true;
                    btnEl.classList.add('selected');
                    kit.sound('good');
                    fb.innerHTML = `<div class="note good pop-in">✅ ایول! ${f.explain}</div>`;
                    kit.timeout(() => { fIdx++; showFact(); }, 1600);
                  } else {
                    btnEl.classList.add('shake');
                    kit.sound('bad');
                    kit.timeout(() => btnEl.classList.remove('shake'), 450);
                    fb.innerHTML = `<div class="note bad pop-in">😜 گول خوردی! یه بار دیگه فکر کن...</div>`;
                  }
                };

                box.append(
                  h('div', { class: 'pill' }, `جمله ${fa(fIdx + 1)} از ${fa(facts.length)}`),
                  h('div', { class: 'ch7-sentence' }, '🤖 ' + f.stmt),
                  h('div', { class: 'row center' },
                    kit.btn('✅ راسته!', (e) => pickAns(true, e.currentTarget), 'good big'),
                    kit.btn('🤥 خیال‌بافی کرده!', (e) => pickAns(false, e.currentTarget), 'bad big')
                  ),
                  fb
                );
              }
              showFact();
              el.append(box);
            },

            // Section 2: Lazy Prompt vs Great Prompt Comparison
            (el) => {
              el.append(kit.say('حالا بیا بریم سراغ <b>ابرقدرتِ سوال پرسیدن (پرامپت‌نویسی) 🪄</b>! هرچی دستورت به هوش مصنوعی واضح‌تر و دقیق‌تر باشه، جوابش ۱۰ برابر باحال‌تر میشه! ببین فرقش چقدره:'));

              el.append(h('div', { class: 'ch7-cmp' },
                h('div', { class: 'card', style: 'border-color:var(--bad)' },
                  h('div', { class: 'pill bad', style: 'margin-bottom:8px' }, '😴 پرامپت تنبل'),
                  h('div', { class: 'note' }, '«یه قصه بگو.»'),
                  h('div', { class: 'small muted' }, 'جواب هوش مصنوعی:'),
                  h('p', { class: 'small' }, 'یکی بود یکی نبود. یک پسری رفت به جنگل و یک خرگوش دید و بعد برگشت به خانه. پایان. 😐')
                ),
                h('div', { class: 'card', style: 'border-color:var(--good)' },
                  h('div', { class: 'pill good', style: 'margin-bottom:8px' }, '🚀 پرامپت حرفه‌ای'),
                  h('div', { class: 'note good' }, '«تو یه قصه‌گوی فضایی هستی. یه قصهٔ خنده‌دار در ۴ خط برای یه پسر ۱۰ ساله بنویس دربارهٔ یاسین و ربات بیپ که توی کرهٔ ماه دنبال پیتزای گمشده می‌گردن، با ایموجی!»'),
                  h('div', { class: 'small muted' }, 'جواب هوش مصنوعی:'),
                  h('p', { class: 'small' }, '🚀 یاسین و دستیار بیپ با موشک روی کرهٔ ماه فرود اومدن و یهو دیدن جعبهٔ پیتزا غیبش زده! 🍕 بیپ با رادارِ پنیرسنجش ردِ پنیر کش‌دار رو گرفت و رسید به یه گودال! 🕳️ اونجا یه فضاییِ سبز نشسته بود و داشت با تعجب پیتزا رو بررسی می‌کرد! 👽 آخرش همه با هم پیتزا خوردن و یه دست فوتبالِ بی‌وزنی زدن! ⚽🌟')
                )
              ));
            },

            // Section 3: Interactive 5-Block Prompt Builder!
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا نوبت توئه! از هر کدوم از این ۵ تا جعبهٔ لگو یه تیکه انتخاب کن تا یه <b>پرامپتِ ۵ ستاره</b> بسازی! ⭐'));

              const blocks = [
                {
                  key: 'role', title: '۱) 🎭 نقش (کی باشه؟)',
                  opts: ['یه قصه‌گوی فضاییِ باحال', 'یه معلم علومِ شوخ و ساده', 'یه مربی فوتبالِ حرفه‌ای', 'یه مخترعِ نابغه']
                },
                {
                  key: 'task', title: '۲) 🎯 کار (چیکار کنه؟)',
                  opts: ['یه قصهٔ هیجان‌انگیز بنویس', 'خیلی ساده توضیح بده', '۵ تا ایدهٔ خلاقانه بده', 'یه معمای باحال طرح کن']
                },
                {
                  key: 'detail', title: '۳) 🧩 جزئیات (دربارهٔ چی؟)',
                  opts: ['دربارهٔ یاسین و ربات بیپ توی فضا', 'دربارهٔ اینکه سیاه‌چاله‌ها چجوری کار می‌کنن', 'دربارهٔ یه گربه که دروازه‌بان فوتباله', 'دربارهٔ اختراع یه کفش پرنده']
                },
                {
                  key: 'format', title: '۴) 📦 شکل جواب',
                  opts: ['توی ۵ خط کوتاه با ایموجی', 'به شکل لیست شماره‌دار', 'به شکل گفتگوی بین یاسین و بیپ', 'با یه پایانِ غافلگیرکننده']
                },
                {
                  key: 'tone', title: '۵) 🎨 لحن (چه حسی داشته باشه؟)',
                  opts: ['خنده‌دار و پرانرژی برای یه پسر ۱۰ ساله', 'ماجراجویی و هیجان‌انگیز', 'خیلی ساده مثل آب خوردن', 'مرموز و کارآگاهی']
                }
              ];

              const chosen = {};
              const outBox = h('div', { class: 'ch7-prompt-out' });
              const qualFill = h('i', { style: 'width:0%' });
              const qualTxt = h('div', { class: 'center', style: 'font-weight:800' });
              let unlocked = false;

              function updatePrompt() {
                const count = Object.keys(chosen).length;
                const pct = Math.round((count / 5) * 100);
                qualFill.style.width = pct + '%';
                const stars = '⭐'.repeat(count) + '☆'.repeat(5 - count);
                qualTxt.textContent = `قدرت پرامپت: ${stars} (${fa(count)} از ${fa(5)} تیکه)`;

                if (count === 0) {
                  outBox.textContent = 'از جعبه‌های بالا انتخاب کن تا پرامپت حرفه‌ای تو اینجا ساخته بشه... ✍️';
                } else {
                  const parts = [];
                  if (chosen.role) parts.push(`تو ${chosen.role} هستی.`);
                  if (chosen.task) parts.push(`${chosen.task}`);
                  if (chosen.detail) parts.push(`${chosen.detail}`);
                  if (chosen.format) parts.push(`جواب رو ${chosen.format} بنویس`);
                  if (chosen.tone) parts.push(`و لحنش ${chosen.tone} باشه!`);
                  outBox.textContent = parts.join(' ');
                }

                if (!unlocked && count >= 4) {
                  unlocked = true;
                  kit.sound('win');
                  kit.confetti(70);
                  kit.xp(15, outBox);
                  kit.toast('ایول یاسین! شدی استادِ پرامپت‌نویسی! 🪄⭐');
                  ctl.unlock();
                }
              }

              const blocksWrap = h('div', { class: 'stack' });
              blocks.forEach((bl) => {
                const row = h('div', { class: 'row' });
                bl.opts.forEach((opt) => {
                  const b = kit.btn(opt, () => {
                    chosen[bl.key] = opt;
                    row.querySelectorAll('button').forEach((x) => x.classList.remove('active', 'primary'));
                    row.querySelectorAll('button').forEach((x) => x.classList.add('ghost'));
                    b.classList.remove('ghost');
                    b.classList.add('primary', 'active');
                    kit.sound('pop');
                    updatePrompt();
                  }, 'ghost small');
                  row.append(b);
                });
                blocksWrap.append(h('div', { class: 'ch7-pblock' }, h('div', { class: 'ch7-pblock-title' }, bl.title), row));
              });

              const btnCopy = kit.btn('📋 کپی کردن پرامپتِ خودم', () => {
                if (!Object.keys(chosen).length) {
                  kit.sound('bad');
                  outBox.style.borderColor = 'var(--warn)';
                  outBox.textContent = '⚠️ اول حداقل یکی دو تیکه از جعبه‌های بالا رو انتخاب کن تا پرامپت ساخته بشه و بتونی کپیش کنی!';
                  kit.toast('اول چند تا تیکه از بالا انتخاب کن!');
                  return;
                }
                outBox.style.borderColor = 'var(--accent3)';
                copyText(kit, outBox.textContent);
              }, 'good');

              el.append(h('div', { class: 'widget stack' },
                blocksWrap,
                qualTxt,
                h('div', { class: 'ch7-meter' }, qualFill),
                outBox,
                h('div', { class: 'row center' }, btnCopy)
              ));
              updatePrompt();
            },

            // Section 4: Quiz + Try Real (Gemini with exact Persian prompts!)
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🤥',
                  q: '«خیال‌بافی» (Hallucination) توی هوش مصنوعی یعنی چی؟',
                  options: ['وقتی با اعتمادبه‌نفس یه چیزِ اشتباه از خودش می‌سازه چون فقط دنبال کلمهٔ بعدیِ قشنگه', 'وقتی کامپیوتر می‌خوابه و خواب می‌بینه', 'وقتی صفحه‌نمایش خاموش میشه'],
                  answer: 0,
                  explain: 'دقیقاً یاسین! برای همین همیشه اطلاعات مهم رو یه بار دیگه چک می‌کنیم.',
                  hint: 'یادت بیار ماجرای «گربه روی کرهٔ ماه» و «برج ایفلِ تاشو» رو!'
                },
                {
                  emoji: '🪄',
                  q: 'کدوم پرامپت جوابِ خیلی بهتری از چت‌بات می‌گیره؟',
                  options: ['«یه چیز بگو»', '«تو یه معلم علومِ بامزه‌ای؛ توی ۴ خط ساده برای یه پسر ۱۰ ساله بگو چرا آتشفشان فوران می‌کنه، با ایموجی!»', '«آتشفشان»'],
                  answer: 1,
                  explain: 'آفرین استاد پرامپت! نقش + کار + جزئیات + شکل جواب + لحن = جوابِ فوق‌العاده!',
                  hint: 'کدوم یکی دقیق‌تر میگه چی می‌خواد و برای کی می‌خواد؟'
                }
              ], () => ctl.unlock());

              const samplePrompt1 = 'تو یه قصه‌گوی فضاییِ خلاق هستی! یه قصهٔ کوتاه و خنده‌دار توی ۶ خط برای یه نوجوان ۱۰ ساله بنویس دربارهٔ یاسین و ربات دستیارش بیپ که با موشک می‌رن کرهٔ ماه و دنبال یه پیتزای فضایی می‌گردن. توی قصه ایموجی هم بذار!';
              const samplePrompt2 = 'تو یه معلم علومِ شوخ و مهربونی. خیلی ساده و توی ۴ خط برای یه پسر ۱۰ ساله توضیح بده چجوری موشک‌ها به فضا می‌رن، با یه مثالِ بامزه از بادکنک!';

              kit.tryReal(el, {
                name: 'Google Gemini (آزمایش پرامپت واقعی!)',
                emoji: '✨',
                url: 'https://gemini.google.com',
                what: 'الان وقتشه پرامپتی که خودت ساختی (یا این پرامپت‌های آماده) رو توی یه هوش مصنوعی واقعی امتحان کنیم!',
                steps: [
                  'احمدرضا سایت <b>Gemini</b> رو روی لپ‌تاپ باز می‌کنه تا یاسین توی تماس تصویری ببینه.',
                  'اول پرامپتِ تنبلِ <b>«یه قصه درباره فضا بگو»</b> رو بزنید و ببینید چه جوابی میده.',
                  'بعد یکی از پرامپت‌های حرفه‌ای زیر (یا پرامپتی که همین بالا ساختی!) رو کپی و ارسال کنید و تفاوتش رو ببینید! 🤯'
                ],
                tip: 'بعدش از Gemini بپرسید: «حالا همین قصه رو از زبونِ ربات بیپ و خیلی خنده‌دارتر بگو!» تا قدرتِ ادامه دادنِ گفتگو رو ببینه.'
              });

              el.append(h('div', { class: 'card stack' },
                h('h3', {}, '📋 پرامپت‌های آماده برای کپی توی Gemini'),
                h('div', { class: 'ch7-quote-copy' },
                  h('span', { style: 'flex:1' }, '🚀 ' + samplePrompt1),
                  kit.btn('کپی 📋', () => copyText(kit, samplePrompt1), 'primary small')
                ),
                h('div', { class: 'ch7-quote-copy' },
                  h('span', { style: 'flex:1' }, '🎈 ' + samplePrompt2),
                  kit.btn('کپی 📋', () => copyText(kit, samplePrompt2), 'ghost small')
                )
              ));
              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 می‌خوای چت‌بات و مینی‌مدل زبانی خودت رو بسازی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو می‌تونی شخصیت و قانون‌های چت‌بات رو تنظیم کنی و مدل زبانی خودت رو زنده تست کنی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/chatbot' }, '🔬 ساخت چت‌بات و مدل زبانی در استودیو')
              ));
              kit.teacher(el, 'این یکی از بهترین لحظه‌های کل کلاسه! مقایسهٔ زندهٔ «پرامپت تنبل» vs «پرامپت ۵ ستارهٔ یاسین» توی Gemini برای بچه‌های ۱۰ ساله جادوییه. یادت باشه خودت با اکانتت روی لپ‌تاپ تایپ کنی و یاسین ایده‌ها رو بگه.');
            }
          ]);
        }
      }
    ]
  });
})();

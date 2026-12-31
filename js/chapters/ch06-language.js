/* =========================================================
   مرحلهٔ ۶ — چجوری حرف ما رو می‌فهمه؟ (زبان و صدا)
   درس‌ها: ۱) تیکه تیکه کردن کلمه‌ها  ۲) نقشهٔ کلمه‌ها  ۳) گوش هوش مصنوعی
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  .ch6-tokens{display:flex;flex-wrap:wrap;gap:8px;min-height:68px;padding:12px;border-radius:16px;background:var(--card-solid);border:1px solid var(--card-border);align-items:center}
  .ch6-tok{display:inline-flex;flex-direction:column;align-items:center;padding:6px 11px;border-radius:13px;border:2px solid transparent;font-weight:800;line-height:1.35;cursor:pointer;transition:transform .15s,box-shadow .15s;animation:popin .28s var(--ease) both}
  .ch6-tok:hover{transform:translateY(-3px) scale(1.05);box-shadow:var(--shadow)}
  .ch6-tok small{font-family:ui-monospace,Consolas,monospace;font-size:.72rem;opacity:.85;direction:ltr}
  .ch6-stats{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
  .ch6-stat-box{background:var(--chip);border:1px solid var(--card-border);border-radius:14px;padding:8px 16px;text-align:center;min-width:110px}
  .ch6-stat-box b{display:block;font-size:1.35rem;color:var(--accent)}
  body[data-theme="space"] .ch6-stat-box b{color:var(--accent3)}
  /* Lesson 2: word map */
  .ch6-map-wrap{width:100%;max-width:740px;margin:0 auto;border-radius:20px;overflow:hidden;border:1px solid var(--card-border);background:var(--card-solid)}
  .ch6-map-svg{display:block;width:100%;height:auto;user-select:none}
  .ch6-wdot{cursor:pointer;transition:transform .15s}
  .ch6-arith-stage{width:100%;max-width:640px;margin:8px auto;border-radius:18px;overflow:hidden;border:1px solid var(--card-border);background:var(--card-solid)}
  .ch6-eq-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:14px;background:var(--chip);border:1px solid var(--card-border);font-weight:800;font-size:1rem}
  /* Lesson 3: ears & audio */
  .ch6-pipe{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;align-items:stretch}
  @media (max-width:720px){.ch6-pipe{grid-template-columns:1fr}}
  .ch6-pnode{background:var(--card-solid);border:2px solid var(--card-border);border-radius:16px;padding:12px 8px;text-align:center;transition:all .25s}
  .ch6-pnode.on{border-color:var(--accent3);background:color-mix(in srgb,var(--accent3) 18%,var(--card-solid));transform:translateY(-4px);box-shadow:var(--glow)}
  .ch6-pnode .big-emoji{font-size:2rem}
  .ch6-transcript{min-height:68px;padding:14px 16px;border-radius:16px;background:var(--card-solid);border:2px dashed var(--card-border);font-size:1.15rem;font-weight:700;text-align:center;display:grid;place-items:center}
  .ch6-transcript.live{border-color:var(--good);background:color-mix(in srgb,var(--good) 10%,var(--card-solid))}
  .ch6-rec-dot{display:inline-block;width:11px;height:11px;border-radius:50%;background:var(--bad);animation:pulse 1s infinite;margin-inline-end:6px}
  .ch6-slot-box{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}
  `;
  if (!document.getElementById('css-language')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-language', textContent: STYLE }));
  }

  function cssVar(name, fb) {
    return getComputedStyle(document.body).getPropertyValue(name).trim() || fb;
  }
  function onThemeChange(kit, fn) {
    const mo = new MutationObserver(() => fn());
    mo.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    kit.onCleanup(() => mo.disconnect());
  }

  /* ---------- Deterministic Token ID + Heuristic Persian/English BPE-like Tokenizer ---------- */
  function tokenId(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 100 + (Math.abs(h) % 49800);
  }

  const FA_PREFIXES = ['نمی\u200c', 'می\u200c', 'نمی', 'بی\u200c'];
  const FA_SUFFIXES = ['هایمان', 'هایتان', 'هایشان', 'هایم', 'هایت', 'هایش', 'هایی', 'ترین', 'های', 'ها', 'تر', 'مان', 'تان', 'شان', 'ستان', 'خانه', 'گاه', 'ام', 'ات', 'اش', 'ای', 'ان', 'ی'];
  const EN_PREFIXES = ['super', 'hyper', 'inter', 'under', 'over', 'anti', 'auto', 'pre', 'un', 're'];
  const EN_SUFFIXES = ['ization', 'tion', 'sion', 'ment', 'ness', 'able', 'ible', 'less', 'ful', 'ing', 'est', 'ous', 'ly', 'ed', 'er', 'es', 's'];

  function splitWordHeuristic(word) {
    // Pure Persian letters + ZWNJ
    if (/^[\u0600-\u06FF\u200c]+$/.test(word)) {
      let cur = word;
      const pre = [], suf = [];
      for (const p of FA_PREFIXES) {
        if (cur.startsWith(p) && cur.length - p.length >= 3) {
          pre.push(p.replace(/\u200c/g, ''));
          cur = cur.slice(p.length);
          break;
        }
      }
      // Up to 2 suffixes (e.g., کتاب + خانه + هایمان)
      for (let round = 0; round < 2; round++) {
        let matched = false;
        for (const s of FA_SUFFIXES) {
          const minStem = s.length === 1 ? 4 : 3;
          if (cur.endsWith(s) && cur.length - s.length >= minStem) {
            suf.unshift(s);
            cur = cur.slice(0, cur.length - s.length);
            matched = true;
            break;
          }
        }
        if (!matched) break;
      }
      // If stem is still very long (e.g. compound word >= 8 chars), split gently
      const stemParts = [];
      if (cur.length >= 9) {
        const mid = Math.ceil(cur.length / 2);
        stemParts.push(cur.slice(0, mid), cur.slice(mid));
      } else if (cur) {
        stemParts.push(cur);
      }
      return [...pre, ...stemParts, ...suf].filter(Boolean);
    }

    // English word subword heuristic
    if (/^[A-Za-z]+$/.test(word)) {
      let cur = word;
      const pre = [], suf = [];
      const low = cur.toLowerCase();
      for (const p of EN_PREFIXES) {
        if (low.startsWith(p) && cur.length - p.length >= 3) {
          pre.push(cur.slice(0, p.length));
          cur = cur.slice(p.length);
          break;
        }
      }
      for (const s of EN_SUFFIXES) {
        if (cur.toLowerCase().endsWith(s) && cur.length - s.length >= 3) {
          suf.unshift(cur.slice(cur.length - s.length));
          cur = cur.slice(0, cur.length - s.length);
          break;
        }
      }
      const chunks = [];
      if (cur.length >= 8) {
        for (let i = 0; i < cur.length; i += 4) chunks.push(cur.slice(i, i + 4));
      } else if (cur) {
        chunks.push(cur);
      }
      return [...pre, ...chunks, ...suf].filter(Boolean);
    }

    return [word];
  }

  function tokenize(text) {
    if (!text || !text.trim()) return [];
    // Match Persian words, English words, numbers, punctuation, or emojis
    const regex = /[\u0600-\u06FF\u200c]+|[A-Za-z]+|\d+|[.,!?؟،؛:()«»"\-+]|\p{Extended_Pictographic}/gu;
    const raw = text.match(regex) || [];
    const out = [];
    for (const piece of raw) {
      const subs = splitWordHeuristic(piece);
      for (const s of subs) {
        out.push({ text: s, id: tokenId(s.toLowerCase()) });
      }
    }
    return out;
  }

  /* ---------- Pre-baked 2D Word Embeddings Map (Lesson 2) ---------- */
  const CLUSTERS = {
    animals: { name: 'حیوانات 🐾', color: '#ff9f43' },
    food: { name: 'میوه و غذا 🍕', color: '#ff5d7a' },
    vehicles: { name: 'وسیله‌ها 🚗', color: '#4cc9f0' },
    feelings: { name: 'احساس‌ها 😊', color: '#22d39b' },
    sports: { name: 'ورزش‌ها ⚽', color: '#facc15' },
    space: { name: 'فضا 🚀', color: '#a78bfa' }
  };

  // Coordinates in 0..100 x 0..100 space (projected nicely onto SVG 700x430)
  const WORDS = [
    // Animals (top-left)
    { w: 'گربه', e: '🐱', c: 'animals', x: 14, y: 16 },
    { w: 'بچه‌گربه', e: '🐈', c: 'animals', x: 24, y: 12 },
    { w: 'سگ', e: '🐕', c: 'animals', x: 16, y: 29 },
    { w: 'توله‌سگ', e: '🐶', c: 'animals', x: 27, y: 25 },
    { w: 'شیر', e: '🦁', c: 'animals', x: 8, y: 23 },
    { w: 'دلفین', e: '🐬', c: 'animals', x: 22, y: 37 },
    // Space (top-right)
    { w: 'ماه', e: '🌙', c: 'space', x: 76, y: 14 },
    { w: 'ستاره', e: '⭐', c: 'space', x: 88, y: 18 },
    { w: 'خورشید', e: '☀️', c: 'space', x: 83, y: 29 },
    { w: 'سیاره', e: '🪐', c: 'space', x: 71, y: 25 },
    // Vehicles (middle-right, near space!)
    { w: 'موشک', e: '🚀', c: 'vehicles', x: 67, y: 42 },
    { w: 'هواپیما', e: '✈️', c: 'vehicles', x: 78, y: 49 },
    { w: 'ماشین', e: '🚗', c: 'vehicles', x: 85, y: 61 },
    { w: 'دوچرخه', e: '🚲', c: 'vehicles', x: 73, y: 65 },
    // Food & Fruits (bottom-left)
    { w: 'سیب', e: '🍎', c: 'food', x: 13, y: 66 },
    { w: 'موز', e: '🍌', c: 'food', x: 24, y: 63 },
    { w: 'هندوانه', e: '🍉', c: 'food', x: 17, y: 78 },
    { w: 'پیتزا', e: '🍕', c: 'food', x: 31, y: 76 },
    { w: 'سوشی', e: '🍣', c: 'food', x: 36, y: 88 },
    { w: 'بستنی', e: '🍦', c: 'food', x: 23, y: 90 },
    // Feelings (top-middle)
    { w: 'خوشحال', e: '😄', c: 'feelings', x: 46, y: 15 },
    { w: 'خندان', e: '😁', c: 'feelings', x: 56, y: 19 },
    { w: 'هیجان‌زده', e: '🤩', c: 'feelings', x: 49, y: 29 },
    { w: 'ناراحت', e: '😢', c: 'feelings', x: 41, y: 36 },
    // Sports (bottom-middle/right)
    { w: 'فوتبال', e: '⚽', c: 'sports', x: 52, y: 72 },
    { w: 'بسکتبال', e: '🏀', c: 'sports', x: 62, y: 79 },
    { w: 'شنا', e: '🏊', c: 'sports', x: 49, y: 86 },
    { w: 'دویدن', e: '🏃', c: 'sports', x: 60, y: 91 }
  ];

  /* =========================================================
     REGISTER CHAPTER 6
     ========================================================= */
  App.registerChapter({
    id: 'language',
    num: 6,
    color: '#4cc9f0',
    emoji: '👂',
    cover: 'ch06.jpg',
    title: 'چجوری حرف ما رو می‌فهمه؟',
    subtitle: 'تیکه‌تیکه کردن کلمه‌ها، نقشهٔ جادویی معنی‌ها و گوش هوش مصنوعی!',
    intro: 'داداش یادته دیدیم کامپیوتر فقط عدد می‌فهمه؟ پس وقتی براش فارسی می‌نویسی یا باهاش حرف می‌زنی، چجوری می‌فهمه منظورت چیه؟ اینجا همون ترفندهاییه که مهندسای واقعی توی مدل‌های زبانی استفاده می‌کنن! 👂✨',
    lessons: [
      /* -----------------------------------------------------
         LESSON 1: تیکه تیکه کردن کلمه‌ها (Tokens)
         ----------------------------------------------------- */
      {
        id: 'tokens',
        emoji: '🧩',
        title: 'تیکه تیکه کردن کلمه‌ها',
        desc: 'هوش مصنوعی جمله‌ها رو مثل لگو تیکه‌تیکه می‌کنه و به هر تیکه یه کد عددی میده!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Section 1: Intro
            (el) => {
              el.append(kit.say('یاسین جان! هوش مصنوعی وقتی یه جملهٔ فارسی یا انگلیسی می‌خونه، مثل ما کلمه به کلمه نمی‌خونه — اول جمله رو مثل <b>تیکه‌های لگو 🧩</b> خرد می‌کنه!'));
              el.append(kit.say('به هر تیکه میگن <b>توکن (Token)</b>! مثلاً کلمهٔ «گربه‌ها» میشه دو تا لگو: <b>«گربه»</b> + <b>«ها»</b>! بعد هر لگو یه شمارهٔ مخصوص (ID) می‌گیره تا منِ کامپیوتر بفهممش! 🔢', { who: 'bip', mood: 'happy' }));
              kit.teacher(el, 'توضیح تکمیلی برای خودت: توی مدل‌های واقعی مثل Gemini، به این کار Tokenization (مثل BPE) میگن؛ به همین خاطر کلمه‌های تکراری کوتاه یه توکن هستن و کلمه‌های طولانی یا پسوندها چند تیکه میشن.');
            },

            // Section 2: Interactive Tokenizer Playground + Record Challenge
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('بیا امتحانش کنیم! هر جمله‌ای دوست داری (فارسی یا انگلیسی!) این پایین بنویس تا ببینی چجوری تیکه‌تیکه میشه و چه عددهایی می‌گیره:'));

              const palette = ['#5b8cff', '#ff5d8f', '#22d39b', '#ff9f43', '#a78bfa', '#4cc9f0', '#facc15'];
              let numbersOnly = false;
              let challengeWon = false;
              let bestTokens = kit.store.get('ch6.bestTokens', 0);

              const ta = h('textarea', {
                placeholder: 'یه جملهٔ فارسی یا انگلیسی بنویس... مثلاً: گربه‌های فضایی پیتزا می‌خورند! 🍕',
                value: 'گربه‌های فضایی پیتزا می‌خورند! 🍕'
              });
              const chipsBox = h('div', { class: 'ch6-tokens' });
              const statWords = h('b', {}, '۰');
              const statTokens = h('b', {}, '۰');
              const statBest = h('b', {}, fa(bestTokens));
              const challengeNote = h('div', { class: 'note center' });

              function renderTokens() {
                const text = ta.value;
                const words = text.trim() ? text.trim().split(/\s+/) : [];
                const toks = tokenize(text);

                statWords.textContent = fa(words.length);
                statTokens.textContent = fa(toks.length);
                if (toks.length > bestTokens) {
                  bestTokens = toks.length;
                  kit.store.set('ch6.bestTokens', bestTokens);
                  statBest.textContent = fa(bestTokens);
                }

                chipsBox.innerHTML = '';
                if (!toks.length) {
                  chipsBox.append(h('span', { class: 'muted small' }, 'یه چیزی بنویس تا لگوهای توکنش ساخته بشن! 🧩'));
                } else {
                  toks.forEach((tk, idx) => {
                    const col = palette[idx % palette.length];
                    const chip = h('span', {
                      class: 'ch6-tok',
                      style: `background:color-mix(in srgb,${col} 22%,var(--card-solid));border-color:${col}`,
                      title: `توکن #${tk.id}`,
                      onclick: () => {
                        kit.sound('pop');
                        kit.toast(`توکن «${tk.text}» ← شمارهٔ عددی: <b>#${fa(tk.id)}</b>`);
                      }
                    },
                      h('span', {}, numbersOnly ? '#' + fa(tk.id) : tk.text),
                      h('small', {}, numbersOnly ? tk.text : '#' + fa(tk.id))
                    );
                    chipsBox.append(chip);
                  });
                }

                // Fun challenge check: >= 12 tokens in 5 words or fewer (or any custom typing >= 10 tokens)
                const okChallenge = words.length > 0 && words.length <= 5 && toks.length >= 12;
                if (okChallenge && !challengeWon) {
                  challengeWon = true;
                  kit.sound('win');
                  kit.confetti(80);
                  kit.xp(15, challengeNote);
                  ctl.unlock();
                }
                if (challengeWon) {
                  challengeNote.className = 'note good center';
                  challengeNote.innerHTML = `🏆 <b>ایول یاسین! چالش رو بردی!</b> رکوردِ تو: <b>${fa(bestTokens)}</b> توکن!`;
                } else {
                  challengeNote.className = 'note center';
                  challengeNote.innerHTML = `🏆 <b>چالش رکورددار:</b> سعی کن توی <b>۵ کلمه یا کمتر</b>، حداقل <b>${fa(12)} تا توکن</b> بسازی! (راهنمایی: از کلمه‌های طولانی با «می‌»، «هایمان»، «ترین»، ایموجی 🚀 و علامت تعجب !!! استفاده کن! الان: ${fa(words.length)} کلمه و ${fa(toks.length)} توکن)`;
                }
              }

              ta.addEventListener('input', () => { renderTokens(); });

              const presets = [
                'گربه‌های فضایی پیتزا می‌خورند! 🍕',
                'می‌خواستم کتابخانه‌هایمان را ببینیم',
                'Supercalifragilistic robot plays football! ⚽',
                'نمی‌دانستم خوشحال‌ترین گربه‌هایمان می‌پرند!!! 🚀🐱'
              ];
              const presetBar = h('div', { class: 'row center' }, presets.map((p, i) =>
                kit.btn(`مثال ${fa(i + 1)}`, () => {
                  ta.value = p;
                  kit.sound('click');
                  renderTokens();
                }, 'ghost small')
              ));

              const btnNum = kit.btn('🔢 فقط عددها رو ببین (دید کامپیوتر)', () => {
                numbersOnly = !numbersOnly;
                btnNum.classList.toggle('active', numbersOnly);
                btnNum.textContent = numbersOnly ? '🧩 برگشت به کلمه‌ها' : '🔢 فقط عددها رو ببین (دید کامپیوتر)';
                kit.sound('magic');
                renderTokens();
              }, 'primary small');

              const btnSkip = kit.btn('فعلاً ادامه بدم ←', () => {
                if (!challengeWon) {
                  challengeWon = true;
                  ctl.unlock();
                }
              }, 'ghost small');

              el.append(h('div', { class: 'widget stack' },
                presetBar,
                ta,
                h('div', { class: 'ch6-stats' },
                  h('div', { class: 'ch6-stat-box' }, statWords, h('span', { class: 'small muted' }, 'تعداد کلمه')),
                  h('div', { class: 'ch6-stat-box' }, statTokens, h('span', { class: 'small muted' }, 'تعداد توکن 🧩')),
                  h('div', { class: 'ch6-stat-box' }, statBest, h('span', { class: 'small muted' }, 'بیشترین رکورد 🏆'))
                ),
                h('div', { class: 'row center' }, btnNum),
                chipsBox,
                h('div', { class: 'muted small center' }, '💡 روی هر تیکه لگو کلیک کن تا شماره‌اش رو ببینی! دقت کن اگه یه تیکه مثل «ها» دو بار بیاد، دقیقاً همون شماره رو می‌گیره!'),
                challengeNote,
                h('div', { class: 'row center' }, btnSkip)
              ));
              renderTokens();
              kit.teacher(el, 'بذار یاسین کلمه‌های طولانی فارسی (مثل «نمی‌خواستم» یا «خوشحال‌ترین‌هایمان») یا یه کلمهٔ خیلی عجیب انگلیسی بنویسه تا ببینه چطور می‌شکنه. مثال ۴ خودش چالش ۱۲ توکن رو هم رد می‌کنه اگه یاسین خواست امتحان کنه.');
            },

            // Section 3: Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🧩',
                  q: '«توکن» توی هوش مصنوعی زبان چیه؟',
                  options: ['یه سکهٔ بازی توی شهر بازی', 'تیکه‌های کوچیکِ متن (مثل لگو) که بعداً تبدیل به عدد میشن', 'اسمِ کلیدِ روشن کردن کامپیوتر'],
                  answer: 1,
                  explain: 'آفرین! هر جمله اول به توکن‌های کوچیک تقسیم میشه و هر توکن یه شمارهٔ عددی می‌گیره.',
                  hint: 'یادته کلمهٔ «گربه‌ها» شد دو تا تیکه لگو؟'
                },
                {
                  emoji: '🔢',
                  q: 'چرا کامپیوتر کلمه‌ها رو تبدیل به شماره (ID) می‌کنه؟',
                  options: ['چون کامپیوتر فقط عدد می‌فهمه و با عددها ریاضی انجام میده', 'چون حروف فارسی رو دوست نداره', 'تا متن کوتاه‌تر بشه'],
                  answer: 0,
                  explain: 'دقیقاً یاسین! توی دل کامپیوتر همه چیز از عکس گرفته تا کلمه آخرش میشه عدد.',
                  hint: 'توی درس‌های قبلی هم دیدیم کامپیوتر تنها زبانی که می‌فهمه چیه؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -----------------------------------------------------
         LESSON 2: نقشهٔ کلمه‌ها (Embeddings + Odd-One-Out + Word Arithmetic)
         ----------------------------------------------------- */
      {
        id: 'word-map',
        emoji: '🗺️',
        title: 'نقشهٔ کلمه‌ها',
        desc: 'هر کلمه یه «آدرس خونه» روی نقشه داره — کلمه‌های هم‌معنی همسایه‌ان!',
        render(stage, kit) {
          const { h, svg, fa } = kit;
          kit.flow(stage, [
            // Section 1: Intro + Interactive 2D Semantic Map
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('یاسین جان! یه سوال باحال: کامپیوتر چجوری می‌فهمه <b>«گربه»</b> به <b>«سگ»</b> نزدیک‌تره تا به <b>«موشک»</b>؟'));
              el.append(kit.say('توی مغز هوش مصنوعی یه <b>نقشهٔ شهرِ کلمه‌ها</b> هست! (اسمش هست Embedding). هر کلمه یه <b>آدرسِ خونه</b> از چند تا عدد داره؛ کلمه‌هایی که معنیشون شبیه همه، توی این نقشه <b>همسایهٔ دیواربه‌دیوارن</b>! 🏘️', { who: 'bip', mood: 'wow' }));

              let selected = WORDS[0];
              let filterCluster = 'all';
              const clickedSet = new Set();
              let unlocked = false;

              const mapHolder = h('div', { class: 'ch6-map-wrap' });
              const info = h('div', { class: 'note center' }, '👆 روی هر کلمه‌ای روی نقشه کلیک کن تا ۳ تا همسایهٔ نزدیکش و «آدرس خونه‌اش» رو ببینی!');

              const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
              const px = (x) => 45 + x * 6.1;
              const py = (y) => 32 + y * 3.65;

              function renderMap() {
                const textCol = cssVar('--text', '#eef2ff');
                const mutedCol = cssVar('--muted', '#a8b3e6');
                const accent3 = cssVar('--accent3', '#2fe0d0');

                const s = svg('svg', { viewBox: '0 0 700 430', class: 'ch6-map-svg' });

                // Soft grid background
                for (let gx = 10; gx < 100; gx += 15) {
                  s.append(svg('line', { x1: px(gx), y1: 16, x2: px(gx), y2: 414, stroke: mutedCol, 'stroke-opacity': '0.12', 'stroke-width': '1' }));
                }
                for (let gy = 10; gy < 100; gy += 15) {
                  s.append(svg('line', { x1: 20, y1: py(gy), x2: 680, y2: py(gy), stroke: mutedCol, 'stroke-opacity': '0.12', 'stroke-width': '1' }));
                }

                // Soft neighborhood clouds
                const hulls = [
                  { c: 'animals', cx: 18, cy: 23, rx: 105, ry: 72 },
                  { c: 'space', cx: 79, cy: 22, rx: 90, ry: 55 },
                  { c: 'vehicles', cx: 76, cy: 54, rx: 92, ry: 60 },
                  { c: 'food', cx: 24, cy: 76, rx: 105, ry: 68 },
                  { c: 'feelings', cx: 48, cy: 25, rx: 78, ry: 58 },
                  { c: 'sports', cx: 56, cy: 82, rx: 78, ry: 52 }
                ];
                hulls.forEach((hl) => {
                  const cl = CLUSTERS[hl.c];
                  const dim = filterCluster !== 'all' && filterCluster !== hl.c;
                  s.append(svg('ellipse', {
                    cx: px(hl.cx), cy: py(hl.cy), rx: hl.rx, ry: hl.ry,
                    fill: cl.color, 'fill-opacity': dim ? '0.03' : '0.12',
                    stroke: cl.color, 'stroke-opacity': dim ? '0.12' : '0.4', 'stroke-dasharray': '5 5', 'stroke-width': '1.5'
                  }));
                });

                // Find 3 nearest neighbors of selected word
                const neighbors = WORDS
                  .filter((w) => w !== selected)
                  .map((w) => ({ w, d: dist(selected, w) }))
                  .sort((a, b) => a.d - b.d)
                  .slice(0, 3);
                const neighborSet = new Set(neighbors.map((n) => n.w));

                // Draw glowing lines to nearest neighbors
                neighbors.forEach((n, idx) => {
                  s.append(svg('line', {
                    x1: px(selected.x), y1: py(selected.y),
                    x2: px(n.w.x), y2: py(n.w.y),
                    stroke: accent3, 'stroke-width': idx === 0 ? '3.5' : '2.2',
                    'stroke-dasharray': idx === 0 ? 'none' : '6 4', 'stroke-opacity': '0.9'
                  }));
                });

                // Draw all word nodes
                WORDS.forEach((item) => {
                  const cl = CLUSTERS[item.c];
                  const isSel = item === selected;
                  const isNb = neighborSet.has(item);
                  const dim = filterCluster !== 'all' && filterCluster !== item.c && !isSel;
                  const x = px(item.x), y = py(item.y);

                  const g = svg('g', {
                    class: 'ch6-wdot',
                    opacity: dim ? '0.25' : '1',
                    onclick: () => {
                      selected = item;
                      clickedSet.add(item.w);
                      kit.sound('pop');
                      renderMap();
                      if (!unlocked && clickedSet.size >= 3) {
                        unlocked = true;
                        kit.sound('good');
                        kit.xp(10, info);
                        ctl.unlock();
                      }
                    }
                  });
                  if (isSel) {
                    g.append(svg('circle', { cx: x, cy: y, r: 17, fill: accent3, 'fill-opacity': '0.28' }));
                  }
                  g.append(svg('circle', {
                    cx: x, cy: y, r: isSel ? 9 : isNb ? 7.5 : 5.5,
                    fill: cl.color, stroke: isSel ? '#ffffff' : isNb ? accent3 : 'none', 'stroke-width': isSel ? '3' : '2'
                  }));
                  g.append(svg('text', {
                    x, y: y - (isSel ? 14 : 11), 'text-anchor': 'middle',
                    fill: isSel ? accent3 : textCol,
                    'font-size': isSel ? '14' : '12',
                    'font-weight': isSel || isNb ? '900' : '600',
                    text: `${item.e} ${item.w}`
                  }));
                  s.append(g);
                });

                mapHolder.innerHTML = '';
                mapHolder.append(s);

                const nbNames = neighbors.map((n) => `<b>${n.w.e} ${n.w.w}</b>`).join('، ');
                info.innerHTML = `📍 کلمهٔ <b>${selected.e} ${selected.w}</b> — محله: <b>${CLUSTERS[selected.c].name}</b> — آدرسِ خونه: <span class="ltr mono">(${fa(selected.x)}, ${fa(selected.y)})</span><br>نزدیک‌ترین همسایه‌هاش: ${nbNames}`;
              }

              // Cluster filter bar
              const filterBar = h('div', { class: 'row center' });
              const makeFilterBtn = (key, label) => {
                const b = kit.btn(label, () => {
                  filterCluster = key;
                  filterBar.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
                  b.classList.add('active');
                  renderMap();
                }, key === 'all' ? 'primary small active' : 'ghost small');
                return b;
              };
              filterBar.append(makeFilterBtn('all', 'همهٔ محله‌ها 🗺️'));
              Object.keys(CLUSTERS).forEach((k) => filterBar.append(makeFilterBtn(k, CLUSTERS[k].name)));

              el.append(h('div', { class: 'widget stack' },
                filterBar,
                mapHolder,
                info,
                h('div', { class: 'muted small center' }, '🎯 روی حداقل ۳ تا کلمه روی نقشه کلیک کن تا همسایه‌هاشون رو ببینی!')
              ));
              renderMap();
              onThemeChange(kit, renderMap);
              kit.teacher(el, 'دقت کن «موشک» نزدیکِ هم محلهٔ «فضا» و هم محلهٔ «وسیله‌ها» قرار گرفته! به یاسین نشونش بده و بپرس «چرا موشک بین این دو تا محله‌ست؟»');
            },

            // Section 2: Odd One Out Game!
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا یه بازی سریع روی همین نقشه! توی هر مرحله ۴ تا کلمه میارم — ۳ تاشون همسایه‌ان و یکیشون <b>غریبه‌ست</b> و خیلی از بقیه دوره. کدومه؟ 🕵️'));

              const rounds = [
                { opts: ['سیب 🍎', 'موز 🍌', 'هندوانه 🍉', 'موشک 🚀'], odd: 3, why: 'سیب و موز و هندوانه توی محلهٔ میوه‌ها کنار همن، ولی موشک اون سرِ نقشه توی وسیله‌های فضاییه!' },
                { opts: ['فوتبال ⚽', 'بسکتبال 🏀', 'بستنی 🍦', 'شنا 🏊'], odd: 2, why: 'فوتبال و بسکتبال و شنا همسایه‌های ورزشی‌ان؛ بستنی مال محلهٔ خوراکی‌هاست!' },
                { opts: ['ماه 🌙', 'گربه 🐱', 'ستاره ⭐', 'خورشید ☀️'], odd: 1, why: 'ماه و ستاره و خورشید توی فضا همسایه‌ان؛ گربه توی محلهٔ حیوانات زندگی می‌کنه!' }
              ];

              let rIdx = 0;
              const box = h('div', { class: 'widget stack center' });

              function showRound() {
                box.innerHTML = '';
                if (rIdx >= rounds.length) {
                  box.append(h('div', { class: 'note good' }, '🏆 آفرین یاسین! همهٔ کلمه‌های غریبه رو مثل یه هوش مصنوعیِ حرفه‌ای پیدا کردی!'));
                  kit.sound('win');
                  kit.xp(15, box);
                  ctl.unlock();
                  return;
                }
                const rd = rounds[rIdx];
                const fb = h('div');
                const grid = h('div', { class: 'grid4' }, rd.opts.map((txt, i) => {
                  const tile = h('div', { class: 'tile' }, h('b', { style: 'font-size:1.1rem' }, txt));
                  tile.onclick = () => {
                    if (grid.dataset.done) return;
                    if (i === rd.odd) {
                      grid.dataset.done = '1';
                      tile.classList.add('right');
                      kit.sound('good');
                      fb.innerHTML = `<div class="note good pop-in">✅ دقیقاً! ${rd.why}</div>`;
                      kit.timeout(() => { rIdx++; showRound(); }, 1500);
                    } else {
                      tile.classList.add('wrong', 'shake');
                      kit.sound('bad');
                      kit.timeout(() => tile.classList.remove('shake'), 450);
                      fb.innerHTML = '<div class="note bad pop-in">🤔 نه، این یکی همسایهٔ بقیه‌ست! دنبال اون یکی بگرد که مال یه محلهٔ دیگه‌ست.</div>';
                    }
                  };
                  return tile;
                }));
                box.append(
                  h('div', { class: 'pill' }, `مرحله ${fa(rIdx + 1)} از ${fa(rounds.length)}`),
                  h('h3', {}, 'کدوم کلمه از بقیه دوره و غریبه‌ست؟'),
                  grid,
                  fb
                );
              }
              showRound();
              el.append(box);
            },

            // Section 3: Word Arithmetic Animation!
            (el) => {
              el.append(kit.say('حالا جادویی‌ترین بخشِ نقشهٔ کلمه‌ها! 🤯 چون هر کلمه یه آدرسِ عددی داره، هوش مصنوعی می‌تونه کلمه‌ها رو با هم <b>جمع و تفریق</b> کنه!'));
              el.append(kit.say('مثلاً: از «پادشاه» قسمتِ «مرد» رو کم کن و «زن» اضافه کن... ببین روی نقشه دقیقاً میفته روی کی! 👇', { who: 'bip', mood: 'love' }));

              const analogies = [
                {
                  label: '👑 پادشاه − مرد + زن = ؟',
                  a: { w: 'پادشاه 👑', x: 155, y: 80 },
                  b: { w: 'مرد 👨', x: 155, y: 215 },
                  c: { w: 'زن 👩', x: 465, y: 215 },
                  d: { w: 'ملکه 👸', x: 465, y: 80 },
                  explain: 'حرکت از «مرد» به «زن» همون حرکت از «پادشاه» به «ملکه» روی نقشه‌ست!'
                },
                {
                  label: '🐈 گربه − بچه‌گربه + توله‌سگ = ؟',
                  a: { w: 'گربه 🐈', x: 155, y: 80 },
                  b: { w: 'بچه‌گربه 🐱', x: 155, y: 215 },
                  c: { w: 'توله‌سگ 🐶', x: 465, y: 215 },
                  d: { w: 'سگ 🐕', x: 465, y: 80 },
                  explain: 'تفاوتِ بزرگ و جوان توی گربه‌ها همون تفاوتِ بزرگ و جوان توی سگ‌هاست!'
                },
                {
                  label: '🍕 پیتزا − ایتالیا + ژاپن = ؟',
                  a: { w: 'پیتزا 🍕', x: 155, y: 80 },
                  b: { w: 'ایتالیا 🏛️', x: 155, y: 215 },
                  c: { w: 'ژاپن 🗻', x: 465, y: 215 },
                  d: { w: 'سوشی 🍣', x: 465, y: 80 },
                  explain: 'غذای معروفِ ایتالیا پیتزاست؛ پس همون فلش رو ببریم روی ژاپن می‌رسیم به سوشی!'
                }
              ];

              let curIdx = 0;
              let animStage = 0; // 0: start, 1: -B, 2: +C, 3: landed on D!
              const svgHolder = h('div', { class: 'ch6-arith-stage' });
              const eqOut = h('div', { class: 'center' });

              function drawArith() {
                const an = analogies[curIdx];
                const textCol = cssVar('--text', '#eef2ff');
                const accent = cssVar('--accent', '#5b8cff');
                const accent3 = cssVar('--accent3', '#2fe0d0');
                const good = cssVar('--good', '#22d39b');
                const bad = cssVar('--bad', '#ff5d7a');
                const warn = cssVar('--warn', '#ffc94d');

                const s = svg('svg', { viewBox: '0 0 620 280', style: 'width:100%;display:block' });

                // Guide parallelogram lines
                s.append(svg('line', { x1: an.b.x, y1: an.b.y, x2: an.c.x, y2: an.c.y, stroke: textCol, 'stroke-opacity': '0.18', 'stroke-dasharray': '6 6', 'stroke-width': '2' }));
                s.append(svg('line', { x1: an.a.x, y1: an.a.y, x2: an.b.x, y2: an.b.y, stroke: textCol, 'stroke-opacity': '0.18', 'stroke-dasharray': '6 6', 'stroke-width': '2' }));

                // Step 1 arrow: A -> B (subtract B / show relation)
                if (animStage >= 1) {
                  s.append(svg('line', { x1: an.a.x, y1: an.a.y + 14, x2: an.b.x, y2: an.b.y - 16, stroke: bad, 'stroke-width': '4', 'stroke-linecap': 'round' }));
                  s.append(svg('text', { x: an.a.x - 16, y: 152, 'text-anchor': 'end', fill: bad, 'font-size': '13', 'font-weight': '800', text: `− ${an.b.w}` }));
                }
                // Step 2 arrow: B -> C (add C)
                if (animStage >= 2) {
                  s.append(svg('line', { x1: an.b.x + 16, y1: an.b.y, x2: an.c.x - 16, y2: an.c.y, stroke: accent3, 'stroke-width': '4', 'stroke-linecap': 'round' }));
                  s.append(svg('text', { x: 310, y: an.b.y + 34, 'text-anchor': 'middle', fill: accent3, 'font-size': '13', 'font-weight': '800', text: `+ ${an.c.w}` }));
                }
                // Step 3 arrow: A -> D (final jump!)
                if (animStage >= 3) {
                  s.append(svg('line', { x1: an.a.x + 18, y1: an.a.y, x2: an.d.x - 22, y2: an.d.y, stroke: good, 'stroke-width': '5', 'stroke-linecap': 'round' }));
                  s.append(svg('polygon', { points: `${an.d.x - 18},${an.d.y} ${an.d.x - 32},${an.d.y - 9} ${an.d.x - 32},${an.d.y + 9}`, fill: good }));
                  s.append(svg('circle', { cx: an.d.x, cy: an.d.y, r: 28, fill: good, 'fill-opacity': '0.25' }));
                }

                // Draw the 4 points
                const pts = [
                  { p: an.a, col: warn, show: true },
                  { p: an.b, col: bad, show: true },
                  { p: an.c, col: accent, show: true },
                  { p: an.d, col: good, show: animStage >= 3 }
                ];
                pts.forEach(({ p, col, show }) => {
                  s.append(svg('circle', { cx: p.x, cy: p.y, r: show ? 12 : 10, fill: show ? col : 'none', stroke: col, 'stroke-width': '3', 'stroke-dasharray': show ? 'none' : '4 4' }));
                  s.append(svg('text', {
                    x: p.x, y: p.y - 20, 'text-anchor': 'middle',
                    fill: show ? textCol : warn, 'font-size': show ? '16' : '20', 'font-weight': '900',
                    text: show ? p.w : '؟'
                  }));
                });

                svgHolder.innerHTML = '';
                svgHolder.append(s);

                if (animStage >= 3) {
                  eqOut.innerHTML = `<div class="note good pop-in">✨ <b>${an.a.w} − ${an.b.w} + ${an.c.w} = ${an.d.w}</b><br><span class="small">${an.explain}</span></div>`;
                } else {
                  eqOut.innerHTML = `<div class="ch6-eq-pill">${an.a.w} − ${an.b.w} + ${an.c.w} = <b>؟</b></div>`;
                }
              }

              let animRunId = 0;
              const runAnim = () => {
                const rid = ++animRunId;
                animStage = 0; drawArith(); kit.sound('click');
                kit.timeout(() => { if (rid !== animRunId) return; animStage = 1; drawArith(); kit.sound('tick'); }, 450);
                kit.timeout(() => { if (rid !== animRunId) return; animStage = 2; drawArith(); kit.sound('tick'); }, 950);
                kit.timeout(() => { if (rid !== animRunId) return; animStage = 3; drawArith(); kit.sound('magic'); kit.xp(5, svgHolder); }, 1500);
              };

              const tabs = h('div', { class: 'row center' }, analogies.map((an, i) =>
                kit.btn(an.label, () => {
                  animRunId++;
                  curIdx = i; animStage = 0;
                  tabs.querySelectorAll('button').forEach((x, j) => x.classList.toggle('active', j === i));
                  drawArith();
                }, i === 0 ? 'ghost small active' : 'ghost small')
              ));

              el.append(h('div', { class: 'widget stack center' },
                tabs,
                svgHolder,
                h('div', { class: 'row center' }, kit.btn('▶️ حساب کن!', runAnim, 'primary')),
                eqOut
              ));
              drawArith();
              onThemeChange(kit, drawArith);
            },

            // Section 4: Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🗺️',
                  q: 'توی نقشهٔ کلمه‌های هوش مصنوعی، کدوم دو تا کلمه به هم نزدیک‌ترن؟',
                  options: ['«دوچرخه» و «بستنی»', '«سیب» و «هندوانه»', '«خورشید» و «فوتبال»'],
                  answer: 1,
                  explain: 'آفرین! سیب و هندوانه هر دو میوه‌ان، پس توی نقشهٔ معنی همسایه‌ان!',
                  hint: 'کدوم دو تا توی یه محله زندگی می‌کنن؟'
                },
                {
                  emoji: '👑',
                  q: 'اگه روی نقشهٔ کلمه‌ها حساب کنیم «پادشاه − مرد + زن»، به چی می‌رسیم؟',
                  options: ['ملکه 👸', 'موشک 🚀', 'پیتزا 🍕'],
                  answer: 0,
                  explain: 'ایول یاسین! این همون جادوی ریاضیِ کلمه‌ها (Embedding) هست!',
                  hint: 'همتای زنِ پادشاه کیه؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -----------------------------------------------------
         LESSON 3: گوش هوش مصنوعی (Sound Waves, Mic, Speech Recognition, Intent)
         ----------------------------------------------------- */
      {
        id: 'ears',
        emoji: '🎙️',
        title: 'گوش هوش مصنوعی',
        desc: 'صدا موجِ هواست — ببین کامپیوتر چجوری صدات رو می‌شنوه و منظورت رو می‌فهمه!',
        render(stage, kit) {
          const { h, fa, clamp } = kit;
          kit.flow(stage, [
            // Section 1: Sound is Waves! Mic Visualizer + Synthetic Fallback
            (el) => {
              el.append(kit.say('یاسین جان! تا حالا دیدی وقتی توی گوشی میگی «ساعت چنده؟» یا با Gemini حرف می‌زنی، صدات رو می‌فهمه؟'));
              el.append(kit.say('صدا در واقع <b>لرزش و موجِ هواست 〰️</b>! میکروفون این موج رو تبدیل به یه عالمه عدد می‌کنه تا من بشنومش! بیا همین الان موج صدات رو زنده ببینیم!', { who: 'bip', mood: 'happy' }));

              const viz = kit.canvas(540, 170, { dpr: 1 });
              let usingMic = false;
              let micStream = null, audioCtx = null, analyser = null, timeData = null, freqData = null;
              let synthFreq = 4, synthAmp = 60, synthPhase = 0;

              function stopMic() {
                usingMic = false;
                if (micStream) { micStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} }); micStream = null; }
                if (audioCtx) { try { audioCtx.close(); } catch (e) {} audioCtx = null; }
                analyser = null;
                btnMic.textContent = '🎙️ روشن کردن میکروفون واقعی';
                btnMic.className = 'btn primary small';
              }
              kit.onCleanup(stopMic);

              const micStatus = h('div', { class: 'muted small center' }, 'الان روی حالت «موجِ آزمایشی» هستی — اسلایدرها رو تکون بده یا دکمهٔ میکروفون رو بزن!');

              const btnMic = kit.btn('🎙️ روشن کردن میکروفون واقعی', async () => {
                if (usingMic) { stopMic(); micStatus.textContent = 'میکروفون خاموش شد — برگشتیم به موجِ آزمایشی.'; return; }
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                  micStatus.textContent = 'مرورگر دسترسی میکروفون نداره — هیچ اشکالی نداره، با اسلایدرهای موج پایین کامل می‌بینیمش! 🎛️';
                  return;
                }
                try {
                  micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
                  const AC = window.AudioContext || window.webkitAudioContext;
                  audioCtx = new AC();
                  const src = audioCtx.createMediaStreamSource(micStream);
                  analyser = audioCtx.createAnalyser();
                  analyser.fftSize = 256;
                  src.connect(analyser);
                  timeData = new Uint8Array(analyser.fftSize);
                  freqData = new Uint8Array(analyser.frequencyBinCount);
                  usingMic = true;
                  btnMic.textContent = '⏹️ خاموش کردن میکروفون';
                  btnMic.className = 'btn bad small';
                  micStatus.textContent = '🎙️ میکروفون روشنه! حرف بزن، سوت بزن یا دست بزن ببین موج‌ها چجوری می‌رقصن!';
                  kit.sound('magic');
                } catch (err) {
                  stopMic();
                  micStatus.textContent = 'اجازهٔ میکروفون داده نشد (یا توی تماس مشغوله) — اصلاً مشکلی نیست! از اسلایدرهای زیر و بمی و بلندی صدا استفاده کن 🎛️';
                }
              }, 'primary small');

              // Animation loop for waveform + frequency bars (high-contrast oscilloscope screen in all themes!)
              kit.loop((dt) => {
                const ctx = viz.ctx, W = viz.w, H = viz.h;
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(0, 0, W, H);
                ctx.strokeStyle = 'rgba(148,163,184,0.18)';
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();

                const barCount = 32;
                const barW = (W - 24) / barCount;

                if (usingMic && analyser) {
                  analyser.getByteFrequencyData(freqData);
                  analyser.getByteTimeDomainData(timeData);
                  // Frequency bars
                  for (let i = 0; i < barCount; i++) {
                    const v = freqData[i * 2] / 255;
                    const bh = Math.max(4, v * (H * 0.78));
                    ctx.fillStyle = `hsl(${185 + i * 5}, 90%, 60%)`;
                    ctx.fillRect(12 + i * barW + 2, H - bh - 6, barW - 4, bh);
                  }
                  // Waveform overlay
                  ctx.strokeStyle = '#ffffff';
                  ctx.lineWidth = 3;
                  ctx.beginPath();
                  for (let i = 0; i < timeData.length; i++) {
                    const x = (i / (timeData.length - 1)) * W;
                    const y = (timeData[i] / 255) * H;
                    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                  }
                  ctx.stroke();
                } else {
                  synthPhase += dt * (2.5 + synthFreq * 0.8);
                  const amp = (synthAmp / 100) * (H * 0.34);
                  // Synthetic frequency bars centered around synthFreq
                  const peakBin = Math.floor(clamp(synthFreq * 2.2, 2, barCount - 3));
                  for (let i = 0; i < barCount; i++) {
                    const distBin = Math.abs(i - peakBin);
                    const v = Math.exp(-distBin * distBin / 7) * (synthAmp / 100) * (0.85 + 0.15 * Math.sin(synthPhase * 2 + i));
                    const bh = Math.max(4, v * (H * 0.72));
                    ctx.fillStyle = `hsl(${185 + i * 5}, 88%, 58%)`;
                    ctx.fillRect(12 + i * barW + 2, H - bh - 6, barW - 4, bh);
                  }
                  // Synthetic sine waveform
                  ctx.strokeStyle = cssVar('--accent3', '#2fe0d0');
                  ctx.lineWidth = 3.5;
                  ctx.beginPath();
                  for (let x = 0; x <= W; x += 4) {
                    const t = (x / W) * Math.PI * 2 * synthFreq + synthPhase;
                    const y = H / 2 + Math.sin(t) * amp + Math.sin(t * 2.1) * amp * 0.18;
                    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                  }
                  ctx.stroke();
                }
              });

              const slWrap = h('div', { style: 'max-width:480px;margin:0 auto;width:100%' });
              const slAmp = kit.slider(slWrap, { label: '🔊 بلندی صدا', min: 10, max: 100, value: synthAmp, onInput: (v) => { synthAmp = v; } });
              const slFreq = kit.slider(slWrap, { label: '🎵 زیر و بمی (فرکانس)', min: 1, max: 12, value: synthFreq, onInput: (v) => { synthFreq = v; } });

              const presetSounds = h('div', { class: 'row center' },
                kit.btn('🥁 طبلِ بم', () => { stopMic(); synthFreq = 2; synthAmp = 90; slFreq.value = 2; slAmp.value = 90; slFreq.dispatchEvent(new Event('input')); slAmp.dispatchEvent(new Event('input')); kit.sound('bad'); }, 'ghost small'),
                kit.btn('🐦 سوتِ زیر', () => { stopMic(); synthFreq = 10; synthAmp = 70; slFreq.value = 10; slAmp.value = 70; slFreq.dispatchEvent(new Event('input')); slAmp.dispatchEvent(new Event('input')); kit.sound('pop'); }, 'ghost small'),
                kit.btn('🤖 بوق ربات', () => { stopMic(); synthFreq = 6; synthAmp = 82; slFreq.value = 6; slAmp.value = 82; slFreq.dispatchEvent(new Event('input')); slAmp.dispatchEvent(new Event('input')); kit.sound('beep'); }, 'ghost small')
              );

              el.append(h('div', { class: 'widget stack center' },
                viz.cv,
                h('div', { class: 'row center' }, btnMic),
                micStatus,
                slWrap,
                presetSounds
              ));
            },

            // Section 2: Animated Pipeline + Live Speech Recognition
            (el) => {
              el.append(kit.say('حالا ببین وقتی تو حرف می‌زنی، صدات از چه ایستگاه‌هایی رد میشه تا تبدیل به <b>معنی</b> بشه:'));

              const stages = [
                { e: '🗣️', t: '۱) صدا', sub: '«سلام بیپ!»' },
                { e: '〰️', t: '۲) موج هوا', sub: 'لرزش توی میکروفون' },
                { e: '🔢', t: '۳) عددها', sub: '[۰.۲ , ۰.۸ , -۰.۴]' },
                { e: '🧩', t: '۴) توکن‌ها', sub: '«سلام» + «بیپ»' },
                { e: '💡', t: '۵) معنی!', sub: 'یاسین داره سلام می‌کنه!' }
              ];
              const nodes = stages.map((st) => h('div', { class: 'ch6-pnode' },
                h('div', { class: 'big-emoji' }, st.e),
                h('b', { style: 'display:block' }, st.t),
                h('small', { class: 'muted' }, st.sub)
              ));
              let pipeRunId = 0;
              const runPipe = () => {
                const rid = ++pipeRunId;
                nodes.forEach((n) => n.classList.remove('on'));
                stages.forEach((_, i) => {
                  kit.timeout(() => {
                    if (rid !== pipeRunId) return;
                    nodes.forEach((n, j) => n.classList.toggle('on', j === i));
                    kit.sound(i === stages.length - 1 ? 'magic' : 'tick');
                  }, i * 480);
                });
              };
              el.append(h('div', { class: 'widget stack center' },
                h('div', { class: 'ch6-pipe' }, nodes),
                h('div', { class: 'row center' }, kit.btn('▶️ مسیر صدا رو ببین!', runPipe, 'primary small'))
              ));

              // Live Speech Recognition widget (graceful fallback if unavailable)
              const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
              const srBox = h('div', { class: 'widget stack center' });
              const transcript = h('div', { class: 'ch6-transcript' }, 'اینجا حرف‌هات تبدیل به متن میشه...');
              let lang = 'fa-IR';
              let rec = null, listening = false;

              const stopRec = () => {
                if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
                listening = false;
                transcript.classList.remove('live');
              };
              kit.onCleanup(stopRec);

              if (SR) {
                const langBar = h('div', { class: 'row center' });
                [['fa-IR', 'فارسی'], ['en-US', 'English'], ['de-DE', 'Deutsch']].forEach(([code, lbl]) => {
                  const b = kit.btn(lbl, () => {
                    lang = code;
                    langBar.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
                    b.classList.add('active');
                  }, code === 'fa-IR' ? 'ghost small active' : 'ghost small');
                  langBar.append(b);
                });

                const btnTalk = kit.btn('🎙️ حرف بزن!', () => {
                  if (listening) { stopRec(); btnTalk.textContent = '🎙️ حرف بزن!'; btnTalk.className = 'btn good'; return; }
                  try {
                    rec = new SR();
                    rec.lang = lang;
                    rec.interimResults = true;
                    rec.continuous = false;
                    listening = true;
                    btnTalk.textContent = '⏹️ گوش میدم... (بزن قطع بشه)';
                    btnTalk.className = 'btn bad';
                    transcript.classList.add('live');
                    transcript.innerHTML = '<span><i class="ch6-rec-dot"></i> الان حرف بزن یاسین...</span>';

                    rec.onresult = (ev) => {
                      let txt = '';
                      for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
                      transcript.textContent = '«' + txt + '»';
                    };
                    rec.onerror = (ev) => {
                      stopRec();
                      btnTalk.textContent = '🎙️ حرف بزن!'; btnTalk.className = 'btn good';
                      transcript.textContent = ev.error === 'not-allowed'
                        ? 'اجازهٔ میکروفون داده نشد — اشکالی نداره، روی جمله‌های آمادهٔ پایین بزن تا ببینی!'
                        : 'صدا شنیده نشد یا مرورگر از فایل محلی اجازه نداد — با دکمه‌های زیر امتحان کن 😊';
                    };
                    rec.onend = () => {
                      listening = false;
                      btnTalk.textContent = '🎙️ حرف بزن!'; btnTalk.className = 'btn good';
                      transcript.classList.remove('live');
                    };
                    rec.start();
                  } catch (e) {
                    stopRec();
                    transcript.textContent = 'تشخیص گفتار زنده اینجا در دسترس نبود — با دکمه‌های آزمایشی زیر امتحان کن!';
                  }
                }, 'good');

                srBox.append(
                  h('h3', {}, '🗣️ امتحان زنده: تبدیل صدای تو به متن!'),
                  langBar,
                  h('div', { class: 'row center' }, btnTalk),
                  transcript
                );
              } else {
                srBox.append(
                  h('h3', {}, '🗣️ تبدیل صدا به متن'),
                  h('div', { class: 'muted small' }, 'این مرورگر تشخیص گفتار داخلی نداره؛ ولی روی هر جمله زیر بزن تا ببینی چجوری صدا تبدیل به متن میشه:'),
                  transcript
                );
              }

              // Always-available quick test buttons (great fallback if file:// or busy mic!)
              const demoPhrases = ['بیپ، هوا فردا چطوره؟', 'یه قصهٔ فضایی تعریف کن!', 'ساعت هفت بیدارم کن!'];
              srBox.append(h('div', { class: 'row center' },
                h('span', { class: 'small muted' }, 'یا با این نمونه‌ها تست کن:'),
                demoPhrases.map((p) => kit.btn('🔊 ' + p, () => {
                  kit.sound('pop');
                  transcript.textContent = '«' + p + '» ← تبدیل شد به ' + fa(tokenize(p).length) + ' توکن 🧩';
                  runPipe();
                }, 'ghost small'))
              ));
              el.append(srBox);
            },

            // Section 3: Intent Understanding Game!
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا مرحلهٔ آخرِ فهمیدن: وقتی جمله تبدیل به متن شد، دستیار هوش مصنوعی باید بفهمه <b>منظورِ اصلی (Intent)</b> چیه و <b>جزئیاتش</b> چیه! بیا به بیپ کمک کن ۴ تا دستور رو بفهمه:'));

              const cmds = [
                {
                  said: '«هی بیپ، فردا هوا بارونیه؟»',
                  answer: 'weather',
                  slots: ['زمان: فردا', 'سوال: بارون'],
                  reply: 'بیپ فهمید: باید هواشناسیِ فردا رو چک کنه! 🌤️'
                },
                {
                  said: '«ساعت هفت صبح بیدارم کن!»',
                  answer: 'alarm',
                  slots: ['ساعت: ۷ صبح'],
                  reply: 'بیپ فهمید: باید زنگ هشدارِ ۷ صبح بذاره! ⏰'
                },
                {
                  said: '«یه قصهٔ فضایی دربارهٔ گربه بگو»',
                  answer: 'story',
                  slots: ['موضوع: فضا', 'شخصیت: گربه'],
                  reply: 'بیپ فهمید: وقت قصه‌گویی فضاییه! 📖🚀'
                },
                {
                  said: '«به مامان پیام بده رسیدم خونه»',
                  answer: 'msg',
                  slots: ['گیرنده: مامان', 'متن: رسیدم خونه'],
                  reply: 'بیپ فهمید: باید پیام بفرسته برای مامان! 💬'
                }
              ];
              const intents = [
                { id: 'weather', e: '🌤️', name: 'آب‌وهوا' },
                { id: 'alarm', e: '⏰', name: 'زنگ هشدار' },
                { id: 'story', e: '📖', name: 'قصه‌گویی' },
                { id: 'msg', e: '💬', name: 'ارسال پیام' }
              ];

              let cIdx = 0;
              const gameBox = h('div', { class: 'widget stack center' });

              function renderCmd() {
                gameBox.innerHTML = '';
                if (cIdx >= cmds.length) {
                  gameBox.append(h('div', { class: 'note good' }, '🎉 ایول یاسین! بیپ همهٔ دستورها و جزئیاتشون رو کامل فهمید!'));
                  kit.sound('win');
                  kit.xp(15, gameBox);
                  ctl.unlock();
                  return;
                }
                const cur = cmds[cIdx];
                const fb = h('div');
                const grid = h('div', { class: 'grid4' }, intents.map((it) => {
                  const tile = h('div', { class: 'tile' }, h('span', { class: 'big-emoji', style: 'font-size:2.1rem' }, it.e), h('b', {}, it.name));
                  tile.onclick = () => {
                    if (grid.dataset.done) return;
                    if (it.id === cur.answer) {
                      grid.dataset.done = '1';
                      tile.classList.add('right');
                      kit.sound('good');
                      fb.innerHTML = '';
                      fb.append(
                        h('div', { class: 'note good pop-in' },
                          h('div', {}, '✅ ' + cur.reply),
                          h('div', { class: 'ch6-slot-box' },
                            h('span', { class: 'pill good' }, '🎯 منظور: ' + it.name),
                            cur.slots.map((sl) => h('span', { class: 'pill' }, '🧩 ' + sl))
                          )
                        )
                      );
                      kit.timeout(() => { cIdx++; renderCmd(); }, 1600);
                    } else {
                      tile.classList.add('wrong', 'shake');
                      kit.sound('bad');
                      kit.timeout(() => tile.classList.remove('shake'), 450);
                      fb.innerHTML = '<div class="note bad pop-in">🤔 نه، یه بار دیگه جمله رو بخون ببین واقعاً چی می‌خواد!</div>';
                    }
                  };
                  return tile;
                }));
                gameBox.append(
                  h('div', { class: 'pill' }, `دستور ${fa(cIdx + 1)} از ${fa(cmds.length)}`),
                  h('div', { class: 'card', style: 'font-size:1.3rem;font-weight:900;border-color:var(--accent3)' }, '🗣️ ' + cur.said),
                  h('div', { class: 'muted small' }, 'منظورِ اصلیِ این دستور کدومه؟'),
                  grid,
                  fb
                );
              }
              renderCmd();
              el.append(gameBox);
            },

            // Section 4: Quiz + Try Real (Gemini Live)
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🎙️',
                  q: 'مسیری که صدای ما طی می‌کنه تا هوش مصنوعی بفهمتش کدومه؟',
                  options: ['صدا ← موج ← عدد ← توکن ← معنی', 'صدا ← عکس ← پیتزا', 'فقط بلندی صدا رو می‌شمره'],
                  answer: 0,
                  explain: 'عالیه یاسین! صدا اول موجِ هواست، میشه عدد، بعد میشه توکن و در نهایت معنی!',
                  hint: 'اون ۵ تا ایستگاهی که با هم انیمیشنش رو دیدیم یادت بیار!'
                },
                {
                  emoji: '🎯',
                  q: 'وقتی می‌گیم «ساعت ۸ یادم بنداز فوتبال داریم»، جزئیاتِ مهمش کدومان؟',
                  options: ['فقط کلمهٔ «داریم»', 'زمان (ساعت ۸) و کار (فوتبال)', 'اسم سازندهٔ گوشی'],
                  answer: 1,
                  explain: 'دمت گرم! دستیار هوش مصنوعی هم منظور (یادآور) و هم جزئیات (ساعت ۸ + فوتبال) رو جدا می‌کنه.',
                  hint: 'برای گذاشتن یادآور، دستیار باید چه چیزهایی رو بدونه؟'
                }
              ], () => ctl.unlock());

              kit.tryReal(el, {
                name: 'Gemini Live (گفتگوی صوتی زنده)',
                emoji: '🎙️',
                url: 'https://gemini.google.com',
                what: 'با Gemini روی گوشی می‌تونی عین یه دوست واقعی با صدا حرف بزنی و همون لحظه جواب بگیری!',
                steps: [
                  'احمدرضا اپلیکیشن <b>Gemini</b> رو روی گوشی باز می‌کنه و دکمهٔ <b>Live</b> (موج صدا با ستاره) رو می‌زنه.',
                  'یاسین ازش بپرس: <b>«سلام! من یاسینم، ۱۰ سالمه. می‌تونی خیلی کوتاه بگی چرا آسمون آبیه؟»</b>',
                  'می‌تونی حتی وسط حرفش بپری و سوال بعدی بپرسی — مثل یه مکالمهٔ واقعی! 🗣️✨'
                ],
                tip: 'اگه روی لپ‌تاپ هستید، می‌تونید توی سایت gemini.google.com روی آیکون میکروفون کنار کادر چت کلیک کنید و با صدا پیام بدید.'
              });
              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 آماده‌ای چت‌بات و مدل زبانی خودت رو بسازی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو می‌تونی چت‌بات واقعی طراحی کنی و همون لحظه باهاش چت کنی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/chatbot' }, '🔬 ساخت چت‌بات و مدل زبانی در استودیو')
              ));
              kit.teacher(el, 'توی مرحلهٔ بعد قراره ببینیم چت‌بات چجوری خودش متن و قصه تولید می‌کنه! قبل از رفتن به مرحلهٔ ۷ از یاسین بپرس: «الان می‌دونی چجوری حرفت رو می‌فهمه؛ به نظرت خودش چجوری جواب می‌نویسه؟»');
            }
          ]);
        }
      }
    ]
  });
})();

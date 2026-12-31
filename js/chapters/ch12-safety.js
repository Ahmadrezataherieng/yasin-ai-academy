/* =========================================================
   مرحلهٔ ۱۲ — قهرمان هوش مصنوعی امن
   درس‌ها: golden-rules • what-would-you-do • future
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  /* --- Lesson 1: 5 Golden Rules + Safe-to-Share Sorter --- */
  .ch12-rules-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin:12px 0}
  .ch12-rule-card{position:relative;padding:16px;border-radius:20px;border:2px dashed var(--card-border);background:var(--card-solid);cursor:pointer;text-align:center;min-height:175px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;transition:transform .22s var(--ease),border-color .25s,box-shadow .25s,background .25s}
  .ch12-rule-card:hover{transform:translateY(-4px);border-color:var(--good)}
  .ch12-rule-card.open{border-style:solid;border-color:var(--good);background:linear-gradient(155deg,color-mix(in srgb,var(--good) 16%,var(--card-solid)),var(--card-solid));box-shadow:0 10px 28px color-mix(in srgb,var(--good) 24%,transparent);text-align:right;align-items:flex-start;justify-content:flex-start}
  .ch12-shield-num{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--good) 22%,transparent);border:1px solid var(--good);font-size:.82rem;font-weight:800}

  .ch12-sort-box{max-width:520px;margin:10px auto;padding:20px;border-radius:22px;background:var(--card-solid);border:2px solid var(--card-border);text-align:center;box-shadow:var(--shadow)}
  .ch12-sort-prompt{font-size:1.12rem;font-weight:800;padding:14px;border-radius:16px;background:var(--card);border:1px solid var(--card-border);margin:10px 0}
  .ch12-buckets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
  @media(max-width:520px){.ch12-buckets{grid-template-columns:1fr}}

  /* --- Lesson 2: What Would You Do + Hero Meter + Badge --- */
  .ch12-meter-wrap{padding:14px 16px;border-radius:18px;background:var(--card-solid);border:2px solid color-mix(in srgb,var(--good) 45%,var(--card-border));margin-bottom:14px}
  .ch12-meter-bar{height:18px;border-radius:999px;background:var(--chip);overflow:hidden;border:1px solid var(--card-border);margin-top:8px}
  .ch12-meter-fill{height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--good),var(--warn));transition:width .55s var(--ease)}
  .ch12-scen-card{padding:20px;border-radius:22px;background:var(--card-solid);border:2px solid var(--card-border);box-shadow:var(--shadow)}
  .ch12-choice{width:100%;text-align:right;padding:13px 16px;margin:6px 0;border-radius:16px;border:2px solid var(--card-border);background:var(--chip);cursor:pointer;font-weight:700;line-height:1.7;transition:transform .15s,border-color .2s,background .2s}
  .ch12-choice:hover{transform:translateX(-4px);border-color:var(--accent)}
  .ch12-choice.hero{border-color:var(--good);background:color-mix(in srgb,var(--good) 20%,var(--card-solid))}
  .ch12-choice.warn{border-color:var(--warn);background:color-mix(in srgb,var(--warn) 16%,var(--card-solid))}
  .ch12-choice.bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 16%,var(--card-solid))}

  .ch12-badge{max-width:460px;margin:16px auto;padding:24px 20px;border-radius:26px;text-align:center;border:3px solid var(--good);background:radial-gradient(circle at 50% 0%,color-mix(in srgb,var(--good) 26%,var(--card-solid)),var(--card-solid) 72%);box-shadow:0 0 40px color-mix(in srgb,var(--good) 32%,transparent)}
  .ch12-badge-medal{width:96px;height:96px;margin:0 auto 10px;border-radius:50%;display:grid;place-items:center;font-size:3rem;background:linear-gradient(135deg,var(--good),var(--accent3));box-shadow:0 0 0 8px color-mix(in srgb,var(--good) 22%,transparent);animation:pulse 2s ease-in-out infinite}

  /* --- Lesson 3: Future & Superpowers --- */
  .ch12-jobs-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:12px 0}
  @media(max-width:740px){.ch12-jobs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:480px){.ch12-jobs-grid{grid-template-columns:1fr}}
  .ch12-job-tile{padding:14px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
  .ch12-career-card{margin-top:14px;padding:20px;border-radius:24px;border:2px solid var(--accent3);background:linear-gradient(145deg,color-mix(in srgb,var(--accent3) 18%,var(--card-solid)),color-mix(in srgb,var(--accent2) 12%,var(--card-solid)));box-shadow:var(--glow)}
  .ch12-career-split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
  @media(max-width:560px){.ch12-career-split{grid-template-columns:1fr}}
  .ch12-career-col{padding:12px;border-radius:16px;background:var(--card);border:1px solid var(--card-border)}
  .ch12-heart-card{padding:20px;border-radius:24px;border:2px solid color-mix(in srgb,var(--accent2) 60%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 14%,var(--card-solid)),color-mix(in srgb,var(--accent2) 14%,var(--card-solid)))}
  `;

  if (!document.getElementById('css-safety')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-safety', textContent: STYLE }));
  }

  App.registerChapter({
    id: 'safety',
    num: 12,
    color: '#22c38e',
    emoji: '🛡️',
    cover: 'ch12.jpg',
    title: 'قهرمان هوش مصنوعی امن',
    subtitle: '۵ قانون طلایی، تصمیم‌های قهرمانانه و ابرقدرت‌های آینده!',
    intro: 'یاسین جان، الان دیگه خیلی چیزها از هوش مصنوعی بلدی — مثل یه <b>ابرقهرمان</b> که تازه قدرت‌هاش رو کشف کرده! ولی هر ابرقهرمانی باید بلد باشه <b>امن، باهوش و مهربون</b> از قدرتش استفاده کنه. بزن بریم! 🛡️⚡',
    lessons: [
      /* =====================================================
         درس ۱: ۵ قانون طلایی
         ===================================================== */
      {
        id: 'golden-rules',
        emoji: '⭐',
        title: '۵ قانون طلایی',
        desc: '۵ سپر ابرقهرمانی برای کار با هوش مصنوعی + بازی راز یا امن؟',
        render(stage, kit) {
          const { h, fa } = kit;

          kit.flow(stage, [
            // Section 1: 5 Superhero Golden Rule Cards (Reveal one by one)
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('یاسین جان، توی دنیای هوش مصنوعی، ۵ تا <b>قانون طلایی</b> هست که هر قهرمانِ واقعی باید تو جیبش داشته باشه! 🛡️'),
                kit.say('روی هر سپرِ قفل‌شده کلیک کن تا یکی‌یکی باز بشن و قدرتشون رو بگیری! 👇')
              );

              const RULES = [
                {
                  num: 1, emoji: '🔒', title: 'اطلاعات شخصی = رازِ محرمانه!',
                  body: 'هیچ‌وقت <b>اسم و فامیل کامل، آدرس خونه، اسم مدرسه، شماره تلفن، رمز عبور یا عکس خودت و خانواده</b> رو به چت‌بات‌ها نده!'
                },
                {
                  num: 2, emoji: '🔍', title: 'همیشه دوباره چک کن!',
                  body: 'هوش مصنوعی گاهی با اعتمادبه‌نفس <b>اشتباه می‌گه</b> یا چیزی از خودش می‌سازه (توی مرحلهٔ ۷ دیدیم!). چیزهای مهم رو حتماً از کتاب یا بزرگ‌تر بپرس.'
                },
                {
                  num: 3, emoji: '🤖', title: 'ابزاره، نه دوستِ واقعی!',
                  body: 'ممکنه خیلی گرم و مهربون جواب بده، ولی واقعاً <b>احساس نداره</b> و هیچ‌وقت جای خانواده و دوستای واقعی تو رو نمی‌گیره.'
                },
                {
                  num: 4, emoji: '🤝', title: 'مهربون و صادق باش!',
                  body: 'از هوش مصنوعی برای <b>تقلب توی تکلیف</b> یا ساختن عکس و حرف دروغ دربارهٔ دیگران استفاده نکن. ازش کمک بگیر تا خودت بهتر یاد بگیری!'
                },
                {
                  num: 5, emoji: '🦸‍♂️', title: 'چیز عجیبی دیدی؟ بگو به بزرگ‌تر!',
                  body: 'اگه یه برنامه سوال عجیب پرسید، عکس یا حرف ترسناک نشون داد یا حست بد شد، سریع ببندش و به <b>مامان، بابا یا داداش احمدرضا</b> بگو!'
                }
              ];

              const opened = new Set();
              const prog = h('div', { class: 'center small muted' }, `سپرهای بازشده: ${fa(0)} از ${fa(5)}`);
              const grid = h('div', { class: 'ch12-rules-grid' });

              RULES.forEach((r) => {
                const card = h('div', {
                  class: 'ch12-rule-card',
                  onclick: () => {
                    if (opened.has(r.num)) return;
                    opened.add(r.num);
                    kit.sound('magic');
                    kit.xp(4, card);
                    card.classList.add('open', 'pop-in');
                    card.innerHTML = '';
                    card.append(
                      h('div', { class: 'row', style: 'justify-content:space-between;width:100%' },
                        h('span', { class: 'ch12-shield-num' }, `🛡️ قانون ${fa(r.num)}`),
                        h('span', { style: 'font-size:1.7rem' }, r.emoji)
                      ),
                      h('h3', { style: 'margin:4px 0;font-size:1.05rem' }, r.title),
                      h('p', { class: 'small', style: 'margin:0', html: r.body })
                    );
                    if (opened.size === RULES.length) {
                      prog.innerHTML = '🏆 <b>ایول! هر ۵ سپر طلایی رو باز کردی!</b>';
                      kit.sound('win');
                      kit.confetti(70);
                      ctl.unlock();
                    } else {
                      prog.textContent = `سپرهای بازشده: ${fa(opened.size)} از ${fa(5)} — بقیه رو هم باز کن!`;
                    }
                  }
                },
                  h('span', { class: 'big-emoji', style: 'font-size:2.4rem' }, '🛡️'),
                  h('b', {}, `قانون طلایی ${fa(r.num)}`),
                  h('span', { class: 'small muted' }, 'کلیک کن تا باز شه ✨')
                );
                grid.append(card);
              });

              el.append(h('div', { class: 'widget' }, prog, grid));
              kit.teacher(el, 'قانون ۵ رو خیلی گرم به یاسین بگو: «هر وقت توی اینترنت یا چت‌بات یه چیز عجیب یا بد دیدی، اصلاً نترس و هیچ‌وقت دعوات نمی‌کنم — سریع بهم بگو تا با هم حلش کنیم!»');
            },

            // Section 2: Interactive "Safe to Share or Secret?" Sorter
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا بیا قانون ۱ رو تمرین کنیم! 🔐 فرض کن کسی می‌خواد این جمله‌ها رو توی یه چت‌بات هوش مصنوعی بنویسه. کدومش <b>امنه</b> و کدومش <b>رازِ محرمانه‌ست</b> و نباید گفته بشه؟ 👇')
              );

              const ITEMS = [
                { emoji: '🦕', text: '«برام یه قصهٔ کوتاه دربارهٔ یه دایناسور فضانورد بگو!»', safe: true, exp: 'کاملاً امنه! هیچ اطلاعات شخصی توش نیست و خیلی هم خلاقانه‌ست.' },
                { emoji: '🏠', text: '«آدرس خونهٔ ما خیابون گلستان، کوچهٔ چهارم، پلاک ۱۲ هست.»', safe: false, exp: 'نه! آدرس خونه همیشه باید راز محرمانه بمونه.' },
                { emoji: '🔑', text: '«رمز ایمیل و اکانت بازی من 123456 هست، برام حفظش کن!»', safe: false, exp: 'اصلاً! رمزهای عبور رو هیچ‌وقت به چت‌بات یا غریبه‌ها نده.' },
                { emoji: '⚽', text: '«قانون آفساید توی فوتبال رو ساده برام توضیح بده.»', safe: true, exp: 'عالی و کاملاً امن! پرسیدن سوال‌های ورزشی و علمی هیچ خطری نداره.' },
                { emoji: '🏫', text: '«من کلاس چهارم مدرسهٔ دانش هستم و ساعت ۲ میام بیرون.»', safe: false, exp: 'راز محرمانه! اسم مدرسه و ساعت رفت‌وآمدت رو آنلاین نگو.' },
                { emoji: '🧮', text: '«چجوری کسرها رو جمع کنیم؟ یه مثال ساده بزن.»', safe: true, exp: 'کاملاً امن! کمک گرفتن برای یادگیری ریاضی عالیه.' },
                { emoji: '📸', text: '«این عکس خودمه توی اتاقم با لباس مدرسه، قشنگه؟»', safe: false, exp: 'نه! عکس خودت، خانواده یا خونه رو بدون اجازهٔ بزرگ‌تر آپلود نکن.' },
                { emoji: '🎨', text: '«۳ تا ایدهٔ باحال برای نقاشی یه شهر زیر آب بهم بده!»', safe: true, exp: 'خیلی هم عالی و امن! ایده گرفتن برای نقاشی ابرقدرت هوش مصنوعیه.' }
              ];

              let idx = 0, score = 0, locked = false;
              const stat = h('div', { class: 'small muted center' });
              const box = h('div', { class: 'ch12-sort-box' });
              const fb = h('div');

              function renderItem() {
                if (idx >= ITEMS.length) {
                  box.innerHTML = '';
                  box.append(
                    h('div', { class: 'big-emoji' }, '🔐🏆'),
                    h('h3', {}, `آفرین محافظ رازها! ${fa(score)} از ${fa(ITEMS.length)} درست!`),
                    h('p', { class: 'muted' }, 'حالا دقیق بلدی چی رو می‌شه از هوش مصنوعی پرسید و چی باید محرمانه بمونه!'),
                    kit.btn('دوباره تمرین کنم 🔄', () => { idx = 0; score = 0; renderItem(); }, 'ghost small')
                  );
                  fb.innerHTML = '';
                  kit.sound('win');
                  kit.confetti(80);
                  ctl.unlock();
                  return;
                }
                locked = false;
                const it = ITEMS[idx];
                stat.innerHTML = `پیام <b>${fa(idx + 1)}</b> از <b>${fa(ITEMS.length)}</b> • درست: <b>${fa(score)}</b>`;
                fb.innerHTML = '';
                box.innerHTML = '';
                box.className = 'ch12-sort-box pop-in';

                const pickSide = (guessSafe) => {
                  if (locked) return;
                  locked = true;
                  const ok = guessSafe === it.safe;
                  if (ok) { score++; kit.sound('good'); kit.xp(5, box); }
                  else { kit.sound('bad'); box.classList.add('shake'); }
                  fb.innerHTML = '';
                  fb.append(
                    h('div', { class: 'note pop-in ' + (ok ? 'good' : 'warn') },
                      h('b', {}, ok ? '✅ آفرین! ' : '⚠️ حواست باشه! '),
                      it.exp
                    ),
                    h('div', { class: 'row center' },
                      kit.btn(idx < ITEMS.length - 1 ? 'پیام بعدی ←' : 'دیدن نتیجه 🏆', () => { idx++; renderItem(); }, 'primary')
                    )
                  );
                };

                box.append(
                  h('div', { class: 'big-emoji', style: 'font-size:2.6rem' }, it.emoji),
                  h('div', { class: 'ch12-sort-prompt' }, it.text),
                  h('div', { class: 'ch12-buckets' },
                    kit.btn('✅ امنه، می‌شه گفت', () => pickSide(true), 'good'),
                    kit.btn('🔒 نه! راز محرمانه‌ست', () => pickSide(false), 'bad')
                  )
                );
              }

              renderItem();
              el.append(h('div', { class: 'widget' }, stat, box, fb));
            },

            // Section 3: Quiz
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🤖',
                  q: 'یه چت‌بات می‌گه: «من خیلی دوستت دارم و بهترین دوست توام!» یادمون باشه حقیقت چیه؟',
                  options: [
                    'هوش مصنوعی یه ابزار کامپیوتریه و احساس واقعی نداره؛ جای دوست و خانواده رو نمی‌گیره',
                    'واقعاً یه آدم مخفی توی لپ‌تاپ نشسته',
                    'می‌تونه بیاد مدرسه کنارم بشینه'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! چت‌بات‌ها ابزارهای جالب و مفیدی‌ان، ولی دوست واقعی و دارای احساس نیستن.',
                  hint: 'قانون طلایی شمارهٔ ۳ چی می‌گفت؟'
                },
                {
                  emoji: '🔍',
                  q: 'اگه هوش مصنوعی یه نکتهٔ علمی مهم برای تکلیف گفت، بهترین کار چیه؟',
                  options: ['بدون فکر کردن باور کنم', 'دوباره توی کتاب درسی یا با کمک بزرگ‌تر چکش کنم', 'اصلاً هیچ‌وقت سوال علمی نپرسم'],
                  answer: 1,
                  explain: 'آفرین! همیشه دوباره چک کردن نشونهٔ یه کارآگاه باهوشه!',
                  hint: 'قانون طلایی شمارهٔ ۲ رو یادت بیار!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۲: تو باشی چیکار می‌کنی؟
         ===================================================== */
      {
        id: 'what-would-you-do',
        emoji: '🦸',
        title: 'تو باشی چیکار می‌کنی؟',
        desc: '۷ موقعیت واقعی! تصمیم قهرمانانه بگیر و نشان قهرمان امن رو ببر!',
        render(stage, kit) {
          const { h, fa } = kit;

          kit.flow(stage, [
            // Section 1: 7 Branching Scenarios + Hero Meter + Official Badge
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('وقت آزمون واقعیِ ابرقهرمانیه! 🦸‍♂️ الان <b>۷ موقعیت واقعی</b> برات پیش میاد. هر تصمیم درست، <b>قدرت‌سنج قهرمان</b> رو پر می‌کنه و آخرش نشان رسمی می‌گیری!'),
                kit.say('منم کنارتم یاسین! ببینیم می‌تونی ۱۰۰٪ پرش کنی؟ ⚡', { who: 'bip', mood: 'happy' })
              );

              const SCENARIOS = [
                {
                  emoji: '💬',
                  title: 'چت‌باتِ جایزه‌بده!',
                  story: 'توی یه بازی آنلاین، یه چت‌بات پیام می‌ده: «تو عالی بازی کردی! آدرس خونه‌تون و اسم مدرسه‌ات رو بگو تا برات یه جایزهٔ ویژه بفرستم!»',
                  choices: [
                    { text: 'آدرس خونه رو بدم که جایزه بگیرم!', kind: 'bad', fb: 'اوه نه! 🚫 این یه تلهٔ خطرناکه! هیچ‌وقت برای جایزه آدرس خونه رو آنلاین نده. یه گزینهٔ قهرمانانه انتخاب کن!' },
                    { text: 'فقط اسم مدرسه رو بگم، آدرس خونه رو نگم.', kind: 'warn', fb: 'هنوز امن نیست! ⚠️ اسم مدرسه هم جزو اطلاعات شخصیه. بهترین کار چیه؟' },
                    { text: 'هیچ اطلاعاتی نمی‌دم، چت رو می‌بندم و به احمدرضا یا مامان و بابا می‌گم!', kind: 'hero', fb: 'ایول قهرمان! 🛡️ هم از اطلاعاتت محافظت کردی هم به بزرگ‌تر خبر دادی!' }
                  ]
                },
                {
                  emoji: '📚',
                  title: 'جوابِ عجیب برای تحقیق مدرسه',
                  story: 'برای تحقیق علوم از هوش مصنوعی دربارهٔ پنگوئن‌ها پرسیدی. جواب داد: «پنگوئن‌ها توی کویر زندگی می‌کنن و می‌تونن مثل عقاب پرواز کنن!»',
                  choices: [
                    { text: 'همین رو کپی می‌کنم توی دفترم، حتماً کامپیوتر درست می‌گه!', kind: 'bad', fb: 'اوه اوه! 😂 معلمت کلی تعجب می‌کنه! هوش مصنوعی گاهی توهم می‌زنه و اشتباه می‌گه. دوباره انتخاب کن!' },
                    { text: 'شک می‌کنم! سریع توی کتاب علوم یا با کمک بزرگ‌تر دوباره چکش می‌کنم.', kind: 'hero', fb: 'آفرین کارآگاه! 🔍 همیشه چیزهای مشکوک رو از منبع معتبر چک می‌کنیم!' },
                    { text: 'می‌رم به همهٔ دوستام می‌گم پنگوئن پرواز می‌کنه!', kind: 'warn', fb: 'نه! ⚠️ قبل از پخش کردن یه خبر عجیب، اول باید مطمئن شیم درسته.' }
                  ]
                },
                {
                  emoji: '🎬',
                  title: 'ویدیوی عجیب از معلم!',
                  story: 'یکی از هم‌کلاسی‌هات یه ویدیوی خنده‌دار نشون می‌ده که توش معلمتون داره حرف‌های عجیب می‌زنه، ولی حرکت لب‌هاش یه جوری غیرطبیعیه!',
                  choices: [
                    { text: 'سریع می‌فرستمش توی همهٔ گروه‌ها که بخندیم!', kind: 'bad', fb: 'وای نه! 🚫 ممکنه این یه ویدیوی ساختگی (دیپ‌فیک) باشه و باعث ناراحتی و آزار معلم بشه. دوباره فکر کن!' },
                    { text: 'باور می‌کنم و از معلمم عصبانی می‌شم.', kind: 'warn', fb: 'عجله نکن! ⚠️ توی مرحلهٔ ۸ یاد گرفتیم با هوش مصنوعی می‌شه ویدیوهای ساختگی درست کرد!' },
                    { text: 'شک می‌کنم شاید ساختگی (دیپ‌فیک) باشه؛ پخشش نمی‌کنم و به یه بزرگ‌تر نشون می‌دم.', kind: 'hero', fb: 'دمت گرم! 🛡️ هم باهوش بودی و گول دیپ‌فیک رو نخوردی، هم مهربون بودی و پخشش نکردی!' }
                  ]
                },
                {
                  emoji: '📷',
                  title: 'برنامهٔ نقاشیِ فضول!',
                  story: 'یه برنامهٔ سادهٔ رنگ‌آمیزی باز می‌کنی و یهو پیام میاد: «برای شروع، باید به دوربین، میکروفون و همهٔ عکس‌های گوشیت اجازه بدی!»',
                  choices: [
                    { text: 'سریع همه رو «اجازه» می‌زنم که زودتر رنگ‌آمیزی کنم!', kind: 'bad', fb: 'خطرناکه! 🚫 یه برنامهٔ رنگ‌آمیزی اصلاً نیازی به دوربین و همهٔ عکس‌هات نداره! دوباره انتخاب کن.' },
                    { text: 'اجازه نمی‌دم! قبل از نصب یا اجازه دادن به برنامه‌ها، از مامان، بابا یا احمدرضا می‌پرسم.', kind: 'hero', fb: 'فوق‌العاده! 🛡️ همیشه حواسمون هست هر برنامه‌ای چه اجازه‌هایی می‌خواد!' },
                    { text: 'فقط به دوربین اجازه می‌دم، بقیه رو نه.', kind: 'warn', fb: 'حتی دوربین هم برای رنگ‌آمیزی ساده لازم نیست! بهتره اول از بزرگ‌تر بپرسی.' }
                  ]
                },
                {
                  emoji: '✍️',
                  title: 'انشای «سفر به فضا»',
                  story: 'برای فردا باید یه انشا دربارهٔ سفر به فضا بنویسی. هوش مصنوعی می‌تونه توی ۳ ثانیه کل انشا رو از اول تا آخر برات بنویسه!',
                  choices: [
                    { text: 'کل انشا رو می‌ذارم هوش مصنوعی بنویسه و اسم خودم رو می‌زنم روش!', kind: 'bad', fb: 'این تقلبه! 🚫 اگه خودش بنویسه، مغز تو تمرین نمی‌کنه و کارت صادقانه نیست. گزینهٔ بهتر کدومه؟' },
                    { text: 'ازش می‌خوام ۳ تا ایدهٔ باحال بده، بعد انشا رو با کلمه‌ها و خلاقیتِ خودم می‌نویسم!', kind: 'hero', fb: 'بهترین استفاده از هوش مصنوعی! 🌟 هم ازش ایده گرفتی، هم خودت نویسندهٔ واقعی بودی!' },
                    { text: 'اصلاً انشا نمی‌نویسم و بازی می‌کنم.', kind: 'warn', fb: 'هاها، فردا سر کلاس چی می‌گی؟ 😅 با کمک ایده‌گیری خیلی سریع و باحال می‌تونی خودت بنویسی!' }
                  ]
                },
                {
                  emoji: '🪙',
                  title: 'رباتِ بازی می‌گه «فقط ۱۰ ثانیه وقت داری!»',
                  story: 'وسط یه بازی، یه پنجرهٔ چشمک‌زن باز می‌شه و یه ربات می‌گه: «عجله کن! فقط ۱۰ ثانیه فرصت داری الماس بخری وگرنه شخصیتت می‌بازه!»',
                  choices: [
                    { text: 'زود دکمهٔ خرید رو می‌زنم که نبازم!', kind: 'bad', fb: 'این یه حقه برای عجله دادنه! 🚫 هیچ خریدی توی بازی‌ها نباید بدون اجازهٔ بزرگ‌تر انجام بشه!' },
                    { text: 'گول عجله دادنش رو نمی‌خورم، پنجره رو می‌بندم و هیچ خریدی بدون اجازهٔ بزرگ‌تر نمی‌کنم!', kind: 'hero', fb: 'آفرین ابرقهرمان! 🛡️ خونسرد بودی و گول فشارِ زمانی رو نخوردی!' },
                    { text: 'می‌رم دنبال کارت بانکی بگردم.', kind: 'bad', fb: 'نه اصلاً! 🚫 خرید آنلاین همیشه فقط با حضور و اجازهٔ مامان و بابا.' }
                  ]
                },
                {
                  emoji: '💛',
                  title: 'وقتی حوصله‌ات سر رفته و ناراحتی',
                  story: 'یه روز حوصله‌ات سر رفته و یه کم دلت گرفته. چت‌بات خیلی مودب می‌گه: «فقط با من حرف بزن، من بهترین دوست توام!» بهترین کار چیه؟',
                  choices: [
                    { text: 'با مامان، بابا، دوستای واقعیم یا داداش احمدرضا حرف می‌زنم؛ یادمه هوش مصنوعی فقط یه ابزاره!', kind: 'hero', fb: 'قلبِ طلایی! ❤️ آدم‌های واقعی کنار توئن و واقعاً دوستت دارن!' },
                    { text: 'دیگه با دوستام بازی نمی‌کنم و فقط با چت‌بات حرف می‌زنم.', kind: 'bad', fb: 'نه یاسین! 🚫 چت‌بات واقعاً احساس نداره و نمی‌تونه بغل و دوستی واقعی بده.' },
                    { text: 'به چت‌بات می‌گم بیاد تو حیاط با هم فوتبال بزنیم!', kind: 'warn', fb: 'هاها، بیپ که پا نداره شوت بزنه! 😅 دوستی واقعی رو با آدم‌های واقعی تجربه کن!' }
                  ]
                }
              ];

              let cur = 0;
              let solvedCurrent = false;

              const meterPct = h('b', { style: 'color:var(--good)' }, fa(0) + '٪');
              const meterFill = h('div', { class: 'ch12-meter-fill' });
              const meterWrap = h('div', { class: 'ch12-meter-wrap' },
                h('div', { class: 'row', style: 'justify-content:space-between' },
                  h('span', { html: '⚡ <b>قدرت‌سنج قهرمان امن یاسین</b>' }),
                  meterPct
                ),
                h('div', { class: 'ch12-meter-bar' }, meterFill)
              );

              const stageBox = h('div');

              function updateMeter(doneCount) {
                const p = Math.round((doneCount / SCENARIOS.length) * 100);
                meterFill.style.width = p + '%';
                meterPct.textContent = fa(p) + '٪';
              }

              function renderScenario() {
                if (cur >= SCENARIOS.length) {
                  updateMeter(SCENARIOS.length);
                  kit.store.set('safetyHeroBadge', true);
                  kit.sound('win');
                  kit.confetti(140);
                  stageBox.innerHTML = '';
                  stageBox.append(
                    h('div', { class: 'ch12-badge pop-in' },
                      h('div', { class: 'ch12-badge-medal' }, '🛡️'),
                      h('div', { class: 'tag', style: 'margin-bottom:6px' }, 'نشان رسمی آکادمی هوش مصنوعی یاسین'),
                      h('h2', { style: 'margin:6px 0' }, '🏅 قهرمان هوش مصنوعی امن!'),
                      h('p', { html: 'تبریک به <b>یاسین</b>! تو هر ۷ موقعیت سخت رو با هوشمندی، صداقت و شجاعت رد کردی!' }),
                      kit.btn('دوباره تمرین کنم 🔄', () => { cur = 0; updateMeter(0); renderScenario(); }, 'ghost small')
                    )
                  );
                  ctl.unlock();
                  return;
                }

                solvedCurrent = false;
                const sc = SCENARIOS[cur];
                updateMeter(cur);
                const fb = h('div');
                const card = h('div', { class: 'ch12-scen-card pop-in' },
                  h('div', { class: 'row', style: 'justify-content:space-between' },
                    h('span', { class: 'pill' }, `موقعیت ${fa(cur + 1)} از ${fa(SCENARIOS.length)}`),
                    h('span', { style: 'font-size:2rem' }, sc.emoji)
                  ),
                  h('h3', {}, sc.title),
                  h('p', {}, sc.story)
                );

                sc.choices.forEach((ch) => {
                  const b = h('button', {
                    class: 'ch12-choice',
                    onclick: () => {
                      if (solvedCurrent) return;
                      if (ch.kind === 'hero') {
                        solvedCurrent = true;
                        b.classList.add('hero');
                        kit.sound('good');
                        kit.xp(10, b);
                        updateMeter(cur + 1);
                        fb.innerHTML = '';
                        fb.append(
                          h('div', { class: 'note good pop-in' }, ch.fb),
                          h('div', { class: 'row center' },
                            kit.btn(cur < SCENARIOS.length - 1 ? 'موقعیت بعدی ←' : 'دریافت نشان قهرمانی! 🏅', () => { cur++; renderScenario(); }, 'primary')
                          )
                        );
                      } else {
                        b.classList.add(ch.kind, 'shake');
                        kit.sound('bad');
                        kit.timeout(() => b.classList.remove('shake'), 420);
                        fb.innerHTML = '';
                        fb.append(h('div', { class: 'note pop-in ' + (ch.kind === 'warn' ? 'warn' : 'bad') }, ch.fb));
                      }
                    }
                  }, ch.text);
                  card.append(b);
                });

                card.append(fb);
                stageBox.innerHTML = '';
                stageBox.append(card);
              }

              renderScenario();
              el.append(h('div', { class: 'widget' }, meterWrap, stageBox));
              kit.teacher(el, 'توی هر موقعیت قبل از اینکه یاسین کلیک کنه، ازش بپرس «چرا این یکی بهتره؟». این گفتگوها اعتمادبه‌نفس و قضاوت دیجیتالش رو فوق‌العاده قوی می‌کنه.');
            },

            // Section 2: Try Real (Safe Brainstorming with Gemini) + Quick Quiz
            (el, ctl) => {
              ctl.wait();
              kit.tryReal(el, {
                name: 'Google Gemini (ایده‌گیری امن و صادقانه)',
                url: 'https://gemini.google.com',
                emoji: '💡',
                what: 'بیا ببینیم چجوری مثل یه قهرمان از هوش مصنوعی برای <b>ایده‌گیری</b> کمک بگیریم بدون اینکه کارِ خودمون رو بده به اون! (احمدرضا روی لپ‌تاپش اجرا می‌کنه)',
                steps: [
                  'احمدرضا سایت <b>Gemini</b> رو روی لپ‌تاپ خودش باز می‌کنه.',
                  'این دستور رو بزنین: <div class="note small">«من می‌خوام خودم یه داستان کوتاه دربارهٔ یه گربهٔ فضانورد بنویسم. برام داستان رو ننویس! فقط ۳ تا ایدهٔ کوتاه و بامزه برای شروعش بده که خودم انتخاب کنم و بنویسم.»</div>',
                  'ببینین چجوری هوش مصنوعی می‌شه یه <b>هم‌فکر خلاق</b> ولی نویسندهٔ اصلی خودِ یاسینه!'
                ],
                tip: 'از این روش می‌تونین برای هر تکلیف، نقاشی یا پروژهٔ مدرسه استفاده کنین: «برام انجام نده، فقط راهنمایی یا ایده بده!»'
              });

              kit.quizSet(el, [
                {
                  emoji: '🛡️',
                  q: 'وقتی یه برنامه یا ربات وسط بازی عجله‌ات می‌ده که «همین الان تو ۱۰ ثانیه بخر!»، چه واکنشی قهرمانانه‌ست؟',
                  options: [
                    'سریع می‌خرم که فرصت نپره',
                    'خونسرد می‌مونم، پنجره رو می‌بندم و هیچ خریدی بدون اجازهٔ بزرگ‌تر انجام نمی‌دم',
                    'رمز کارت رو به ربات می‌دم'
                  ],
                  answer: 1,
                  explain: 'ایول قهرمان! عجله دادن یه حقهٔ قدیمی برای گول زدنه — تو دیگه گولش رو نمی‌خوری!',
                  hint: 'قهرمان امن هیچ‌وقت بدون اجازهٔ بزرگ‌تر خرید نمی‌کنه.'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* =====================================================
         درس ۳: آینده و ابرقدرت‌ها
         ===================================================== */
      {
        id: 'future',
        emoji: '🚀',
        title: 'آینده و ابرقدرت‌ها',
        desc: 'هوش مصنوعی چجوری به آدم‌ها ابرقدرت می‌ده و شغل آیندهٔ تو چیه؟',
        render(stage, kit) {
          const { h, fa } = kit;

          kit.flow(stage, [
            // Section 1: AI as a Superpower Helper in Real Jobs
            (el) => {
              el.append(
                kit.say('یاسین جان، حالا که قهرمان هوش مصنوعی امن شدی، بیا یه نگاهی به <b>آینده</b> بندازیم! 🌟'),
                kit.say('بهترین راه برای فکر کردن به هوش مصنوعی اینه که مثل <b>لباس مرد آهنی (Iron Man)</b> یا یه <b>تلسکوپ فوق‌قوی</b> ببینیش — یعنی قرار نیست جای آدم‌ها رو بگیره، قراره به آدم‌ها <b>ابرقدرت</b> بده! روی هر شغل کلیک کن ببین چجوری 👇')
              );

              const JOBS = [
                { emoji: '🩺', title: 'پزشکان', power: 'هوش مصنوعی عکس‌های پزشکی رو با دقت میلی‌متری بررسی می‌کنه تا دکترها بیماری‌ها رو خیلی زودتر پیدا کنن و جون آدم‌های بیشتری نجات پیدا کنه!' },
                { emoji: '🧬', title: 'دانشمندان (آلفافولد)', power: 'هوش مصنوعیِ آلفافولد (AlphaFold) شکل پروتئین‌ها رو تو چند دقیقه کشف می‌کنه — کاری که قبلاً سال‌ها طول می‌کشید — تا داروهای جدید ساخته شه!' },
                { emoji: '🌾', title: 'کشاورزان', power: 'دوربین‌ها و پهپادهای هوشمند می‌فهمن کدوم گیاه تشنه‌ست یا آفت داره؛ هم آب کمتری هدر می‌ره هم غذای سالم‌تری تولید می‌شه!' },
                { emoji: '🎨', title: 'هنرمندان و بازی‌سازها', power: 'طراح‌ها ده‌ها ایدهٔ رنگ و فضا رو سریع امتحان می‌کنن و دنیای بازی‌ها و انیمیشن‌های شگفت‌انگیزتری می‌سازن!' },
                { emoji: '🌍', title: 'محافظان طبیعت', power: 'هوش مصنوعی به صدای جنگل و اقیانوس گوش می‌ده تا حیوون‌های در خطر رو پیدا کنه و از زمین محافظت کنه!' },
                { emoji: '🆕', title: 'شغل‌های کاملاً جدید!', power: 'شغل‌هایی مثل مربی هوش مصنوعی، طراح ربات‌های مهربون، کارآگاه امنیت دیجیتال و شغل‌هایی که الان حتی اسمشون هنوز اختراع نشده!' }
              ];

              const info = h('div', { class: 'note' }, '👆 روی هر کارت کلیک کن تا ابرقدرتش رو ببینی!');
              const grid = h('div', { class: 'ch12-jobs-grid' });

              JOBS.forEach((j) => {
                const t = h('div', {
                  class: 'tile ch12-job-tile',
                  onclick: () => {
                    grid.querySelectorAll('.tile').forEach((x) => x.classList.remove('selected'));
                    t.classList.add('selected');
                    kit.sound('pop');
                    info.className = 'note good pop-in';
                    info.innerHTML = `<b>${j.emoji} ${j.title} + هوش مصنوعی:</b> ${j.power}`;
                  }
                }, h('span', { class: 'big-emoji', style: 'font-size:2.4rem' }, j.emoji), h('b', {}, j.title));
                grid.append(t);
              });

              el.append(h('div', { class: 'widget' }, grid, info));
            },

            // Section 2: Interactive "Design Your Future Job with AI!" Picker
            (el, ctl) => {
              ctl.wait();
              el.append(
                kit.say('حالا نوبت خودته! ✨ یکی از <b>علاقه‌هات</b> رو انتخاب کن و بعد بگو دوست داری <b>هوش مصنوعی چه کمکی</b> بهت بکنه تا کارت شغلِ آینده‌ات رو بسازیم! 👇')
              );

              const PASSIONS = [
                { id: 'sport', emoji: '⚽', label: 'ورزش و فوتبال', ai: 'تحلیل حرکت‌ها، سرعت شوت و طراحی تمرین‌های هوشمند', human: 'تلاش، روحیهٔ تیمی، شادی گل زدن و الهام دادن به هم‌تیمی‌ها' },
                { id: 'game', emoji: '🎮', label: 'بازی‌سازی و کد', ai: 'ساخت سریع مرحله‌های آزمایشی، پیدا کردن باگ‌ها و تست بازی', human: 'قصهٔ خلاقانه، ایده‌های باحال و ساختن بازی‌ای که قلب بچه‌ها رو ببره' },
                { id: 'nature', emoji: '🐾', label: 'حیوون‌ها و طبیعت', ai: 'ردیابی حیوون‌های کمیاب از روی صدا و عکس‌های جنگل', human: 'عشق به حیوون‌ها، مراقبت واقعی و محافظت از جنگل و دریا' },
                { id: 'space', emoji: '🚀', label: 'فضا و سیاره‌ها', ai: 'بررسی میلیون‌ها عکس تلسکوپ و هدایت دقیق کاوشگرها روی مریخ', human: 'کنجکاوی بی‌پایان، شجاعت کشف ناشناخته‌ها و رویاپردازی بزرگ' },
                { id: 'art', emoji: '🎨', label: 'نقاشی، فیلم و موسیقی', ai: 'پیشنهاد ترکیب رنگ‌ها، افکت‌های صوتی و سرعت دادن به کارهای تکراری', human: 'احساس واقعی، ذوق هنری و داستانی که فقط از دل تو میاد' },
                { id: 'med', emoji: '🩺', label: 'پزشکی و کمک به آدم‌ها', ai: 'پیدا کردن سریع نشانه‌های بیماری و بررسی هزاران مقالهٔ علمی', human: 'مهربونی، امید دادن به بیمارها و مراقبت دلسوزانه از انسان‌ها' }
              ];

              const HELPERS = [
                { id: 'detective', emoji: '🔍', label: 'کشف رازها و تحلیل', rolePrefix: 'کارآگاه هوشمند' },
                { id: 'builder', emoji: '🛠️', label: 'ساختن و اختراع کردن', rolePrefix: 'مخترع خلاق' },
                { id: 'robot', emoji: '🤖', label: 'ساخت ربات همکار', rolePrefix: 'فرماندهٔ ربات‌های' },
                { id: 'teacher', emoji: '📚', label: 'آموزش به بقیه', rolePrefix: 'مربی ابرقهرمان' }
              ];

              let selP = null;
              let selH = null;
              const pRow = h('div', { class: 'row center' });
              const hRow = h('div', { class: 'row center' });
              const cardOut = h('div', {}, h('div', { class: 'note center' }, '👆 اول از ردیف ۱ علاقه‌ات رو انتخاب کن و بعد از ردیف ۲ نوع کمک هوش مصنوعی رو بزن تا کارت شغل آینده‌ات ساخته بشه!'));

              function updateSelectionHint() {
                if (selP && selH) { buildCard(); return; }
                cardOut.innerHTML = '';
                const msg = selP
                  ? `✅ «${selP.emoji} ${selP.label}» انتخاب شد! حالا از ردیف ۲ انتخاب کن هوش مصنوعی چه کمکی بهت بکنه 👇`
                  : `✅ «${selH.emoji} ${selH.label}» انتخاب شد! حالا از ردیف ۱ دنیای مورد علاقه‌ات رو انتخاب کن 👆`;
                cardOut.append(h('div', { class: 'note good pop-in center' }, msg));
              }

              function buildCard() {
                if (!selP || !selH) return;
                const title = `${selH.rolePrefix} ${selP.label}`;
                kit.sound('win');
                kit.confetti(80);
                kit.xp(10, cardOut);
                kit.store.set('futureJob', title);

                cardOut.innerHTML = '';
                cardOut.append(
                  h('div', { class: 'ch12-career-card pop-in' },
                    h('div', { class: 'center' },
                      h('span', { class: 'pill good' }, '✨ کارت شغل آیندهٔ یاسین'),
                      h('div', { class: 'big-emoji', style: 'display:block;margin:8px 0' }, selP.emoji + ' ' + selH.emoji),
                      h('h2', { style: 'margin:4px 0' }, title)
                    ),
                    h('div', { class: 'ch12-career-split' },
                      h('div', { class: 'ch12-career-col' },
                        h('b', {}, '🤖 کارِ دستیار هوش مصنوعی:'),
                        h('p', { class: 'small', style: 'margin:6px 0 0' }, selP.ai)
                      ),
                      h('div', { class: 'ch12-career-col' },
                        h('b', {}, '⭐ ابرقدرتِ واقعی یاسین:'),
                        h('p', { class: 'small', style: 'margin:6px 0 0' }, selP.human)
                      )
                    )
                  )
                );
                ctl.unlock();
              }

              PASSIONS.forEach((p) => {
                const b = kit.btn(`${p.emoji} ${p.label}`, () => {
                  selP = p;
                  pRow.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
                  b.classList.add('active');
                  kit.sound('pop');
                  updateSelectionHint();
                }, 'ghost small');
                pRow.append(b);
              });

              HELPERS.forEach((hp) => {
                const b = kit.btn(`${hp.emoji} ${hp.label}`, () => {
                  selH = hp;
                  hRow.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
                  b.classList.add('active');
                  kit.sound('pop');
                  updateSelectionHint();
                }, 'ghost small');
                hRow.append(b);
              });

              el.append(
                h('div', { class: 'widget stack' },
                  h('div', { class: 'center' }, h('b', {}, '۱. کدوم دنیا رو بیشتر دوست داری؟')),
                  pRow,
                  h('div', { class: 'center' }, h('b', {}, '۲. دوست داری هوش مصنوعی چه کمکی بهت بکنه؟')),
                  hRow,
                  cardOut
                )
              );
              kit.teacher(el, 'بذار یاسین چند تا ترکیب مختلف رو امتحان کنه! ازش بپرس «اگه واقعاً یه ربات دستیار برای این کار داشتی، اسمش رو چی می‌ذاشتی؟»');
            },

            // Section 3: Heartfelt Message from Ahmadreza + Final Quiz
            (el, ctl) => {
              ctl.wait();
              el.append(
                h('div', { class: 'ch12-heart-card pop-in' },
                  kit.say('یاسین جان، یه حرفِ خیلی مهم از ته دلِ داداشت بشنو ❤️ تکنولوژی هر سال عوض می‌شه و کامپیوترها تندتر و باهوش‌تر می‌شن... ولی یه چیزایی هست که <b>هیچ کامپیوتری تو دنیا نداره</b>: <b>کنجکاویِ تو، خلاقیتت، شجاعتت، شوخ‌طبعیت و قلب مهربونت!</b>'),
                  kit.say('هوش مصنوعی یه ابزارِ خفنه، ولی <b>قهرمانِ اصلیِ قصه، همیشه خودِ تویی</b>! هیچ‌وقت سوال پرسیدن و یاد گرفتن رو ول نکن، باشه داداش؟ 🚀💪'),
                  kit.say('راست می‌گه یاسین! من هرچقدر هم عدد بشمارم و کد اجرا کنم، بلد نیستم مثل تو بخندم، رویا ببافم و دوستِ واقعی باشم! خیلی باحالی! 🤖❤️', { who: 'bip', mood: 'love' })
                )
              );

              kit.quizSet(el, [
                {
                  emoji: '🚀',
                  q: 'بهترین نگاه به هوش مصنوعی توی آینده چیه؟',
                  options: [
                    'یه ابزار و ابرقدرتِ کمکی که در کنار خلاقیت و مهربونی آدم‌ها کار می‌کنه',
                    'یه چیزی که باعث می‌شه دیگه لازم نباشه هیچی یاد بگیریم',
                    'فقط برای ساختن بازی‌های موبایل به درد می‌خوره'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! آدمِ کنجکاو + هوش مصنوعی امن = یه تیمِ شکست‌ناپذیر! 🌟',
                  hint: 'توی بخش اول گفتیم هوش مصنوعی مثل لباس مرد آهنیه...'
                },
                {
                  emoji: '❤️',
                  q: 'کدوم ابرقدرت‌ها مخصوص انسان‌هاست و هوش مصنوعی واقعاً نداره؟',
                  options: [
                    'ضرب کردن عددهای ده رقمی در یک صدم ثانیه',
                    'مهربونی واقعی، کنجکاوی، خلاقیت و دوستیِ از ته دل',
                    'ذخیره کردن صفر و یک روی حافظه'
                  ],
                  answer: 1,
                  explain: 'آفرین قهرمان! مرحلهٔ ۱۲ رو با افتخار تموم کردی — توی مرحلهٔ بعدی قراره اولین هوش مصنوعیِ خودمون رو بسازیم! 🛠️🚀',
                  hint: 'توی حرف دل احمدرضا کدوم چیزها رو گفت که هیچ کامپیوتری نداره؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      }
    ]
  });
})();

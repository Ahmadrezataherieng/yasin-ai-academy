/* مرحلهٔ ۱۳ — اولین هوش مصنوعی خودمون */
(function () {
  const STYLE = `
  /* Lesson 1: 5-step recipe */
  .ch13-steps{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:12px 0}
  .ch13-step{padding:12px 8px;border-radius:18px;background:var(--card-solid);border:2px solid var(--card-border);text-align:center;
    cursor:pointer;transition:transform .2s var(--ease),border-color .2s,box-shadow .2s,background .2s}
  .ch13-step:hover{transform:translateY(-3px);border-color:var(--accent)}
  .ch13-step.active{border-color:var(--accent3);background:color-mix(in srgb,var(--accent3) 16%,var(--card-solid));box-shadow:var(--glow);transform:translateY(-4px)}
  .ch13-step.done{border-color:var(--good)}
  .ch13-step-num{width:28px;height:28px;margin:0 auto 6px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:.86rem;
    background:color-mix(in srgb,var(--accent) 24%,transparent);border:1px solid var(--accent)}
  .ch13-step-detail{padding:16px 18px;border-radius:var(--radius);background:var(--card-solid);border:2px solid var(--accent3);margin-top:10px}
  .ch13-plan-card{border:2px solid var(--good);background:linear-gradient(135deg,color-mix(in srgb,var(--good) 14%,var(--card-solid)),var(--card-solid));
    border-radius:var(--radius);padding:18px;margin-top:14px}

  /* Lesson 2: Checklist + RPS AI */
  .ch13-check-list{display:grid;gap:9px;margin:12px 0}
  .ch13-check{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:16px;background:var(--card-solid);
    border:2px solid var(--card-border);cursor:pointer;transition:border-color .2s,background .2s}
  .ch13-check:hover{border-color:var(--accent)}
  .ch13-check.checked{border-color:var(--good);background:color-mix(in srgb,var(--good) 12%,var(--card-solid))}
  .ch13-check input[type="checkbox"]{width:22px;height:22px;margin-top:3px;accent-color:var(--good);flex:none;cursor:pointer}
  .ch13-check-body{flex:1;line-height:1.75}
  .ch13-check.checked .ch13-check-title{text-decoration:line-through;opacity:.78}
  .ch13-rps-arena{display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:center;text-align:center;margin:14px 0;
    padding:16px;border-radius:var(--radius);background:var(--card-solid);border:1px solid var(--card-border)}
  .ch13-hand{font-size:3.6rem;line-height:1.1;transition:transform .25s var(--ease)}
  .ch13-hand.pop{transform:scale(1.25) rotate(-8deg)}
  .ch13-mind{background:var(--chip);border:1px solid var(--card-border);border-radius:16px;padding:12px 14px;margin-top:12px}
  .ch13-prob-row{display:grid;grid-template-columns:86px 1fr 46px;gap:8px;align-items:center;margin:5px 0;font-size:.9rem;font-weight:700}
  .ch13-prob-bar{height:12px;border-radius:999px;background:var(--card-solid);border:1px solid var(--card-border);overflow:hidden}
  .ch13-prob-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent3));border-radius:999px;transition:width .35s var(--ease)}

  /* Lesson 3: Mini rule bot + Prompt output */
  .ch13-chat-box{background:var(--card-solid);border:1px solid var(--card-border);border-radius:var(--radius);padding:14px;
    max-height:270px;overflow-y:auto;display:grid;gap:10px;margin-bottom:10px}
  .ch13-msg{padding:9px 14px;border-radius:16px;max-width:88%;line-height:1.65;font-size:.96rem}
  .ch13-msg.user{justify-self:start;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;border-top-right-radius:4px}
  .ch13-msg.bot{justify-self:end;background:var(--chip);border:1px solid var(--card-border);border-top-left-radius:4px}
  .ch13-codebox{background:var(--card-solid);border:2px solid var(--accent3);border-radius:18px;padding:14px 16px;white-space:pre-wrap;
    line-height:1.85;font-size:.95rem;max-height:320px;overflow-y:auto;margin:10px 0}
  .ch13-copy-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
  .ch13-testq{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border-radius:14px;
    background:var(--card-solid);border:1px solid var(--card-border);margin:6px 0;flex-wrap:wrap}

  /* Lesson 4: Director banner */
  .ch13-director{text-align:center;padding:22px;border-radius:var(--radius);
    background:linear-gradient(135deg,color-mix(in srgb,var(--warn) 18%,var(--card-solid)),color-mix(in srgb,var(--accent2) 16%,var(--card-solid)));
    border:2px solid var(--warn)}

  @media (max-width: 720px){
    .ch13-steps{grid-template-columns:repeat(2,minmax(0,1fr))}
    .ch13-steps .ch13-step:last-child{grid-column:1 / -1}
    .ch13-rps-arena{grid-template-columns:1fr;gap:8px}
  }
  `;
  if (!document.getElementById('css-build')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-build', textContent: STYLE }));
  }

  function copyText(text, kit, label) {
    const done = () => { kit.sound('good'); kit.toast('📋 ' + (label || 'کپی شد!')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { }
    ta.remove();
    cb && cb();
  }

  App.registerChapter({
    id: 'build', num: 13, color: '#ff7a3d', emoji: '🛠️', cover: 'ch13.jpg',
    title: 'اولین هوش مصنوعی خودمون',
    subtitle: 'دستور پخت، Teachable Machine، ربات چت و ساخت بازی با ایجنت!',
    intro: 'یاسین جان! تا الان دیدیم هوش مصنوعی چطوری کار می‌کنه و چطوری ایمن ازش استفاده کنیم. حالا وقت <b>ساختن</b> رسیده! می‌خوایم با هم ۳ تا چیز واقعی بسازیم: یه مدل تصویری، یه ربات چت باحال، و یه بازی ویدیویی! 🚀🛠️',
    lessons: [
      /* ==================== LESSON 1: RECIPE ==================== */
      {
        id: 'recipe', emoji: '👨‍🍳', title: 'دستور پخت هوش مصنوعی', desc: '۵ قدم ساخت هر هوش مصنوعی + طراحی نقشهٔ پروژهٔ خودت',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            (el) => {
              el.append(kit.say('یاسین جان، فکر کن می‌خوایم یه پیتزای خوشمزه بپزیم! 🍕 بدون دستور پخت، ممکنه اول بذاری توی فر بعد خمیرش رو درست کنی! ساختن هوش مصنوعی هم دقیقاً <b>۵ قدم طلایی</b> داره.'));
              el.append(kit.say('روی هر قدم کلیک کن تا ببینیم سرآشپزهای هوش مصنوعی چی کار می‌کنن! 👨‍🍳', { who: 'bip', mood: 'happy' }));
            },
            (el, ctl) => {
              ctl.wait();
              const STEPS = [
                { num: 1, emoji: '🎯', title: 'هدف', short: 'قراره چی کار کنه؟', desc: 'اول دقیق معلوم می‌کنیم هوش مصنوعی‌مون قراره چی رو تشخیص بده یا بسازه. مثلاً: «از روی دوربین بفهمه دستم سنگه، کاغذه یا قیچی!»' },
                { num: 2, emoji: '📦', title: 'داده جمع کن', short: 'مثال‌های خوب و زیاد', desc: 'مثل فلش‌کارت! از هر دسته کلی مثال تمیز و متنوع جمع می‌کنیم — از زاویه‌های مختلف، نورهای مختلف، نزدیک و دور.' },
                { num: 3, emoji: '🏋️', title: 'آموزش بده', short: 'تنظیم پیچ‌های مغز', desc: 'دکمه‌ی آموزش (Train) رو می‌زنیم! مدل صدها بار مثال‌ها رو نگاه می‌کنه و پیچ‌های داخل مغزش رو تنظیم می‌کنه تا الگوها رو یاد بگیره.' },
                { num: 4, emoji: '🧪', title: 'تست کن', short: 'امتحان با مثال جدید', desc: 'چیزهایی بهش نشون می‌دیم که قبلاً ندیده! ببینیم واقعاً یاد گرفته یا فقط عکس‌های قبلی رو حفظ کرده؟' },
                { num: 5, emoji: '✨', title: 'بهترش کن', short: 'عیب‌یابی و تکرار 🔄', desc: 'هرجا سوتی داد (مثلاً توی اتاق کم‌نور اشتباه کرد)، برمی‌گردیم مثال‌های بهتر اضافه می‌کنیم و دوباره آموزش می‌دیم!' }
              ];

              let cur = 0;
              const seen = new Set([0]);
              let unlocked = false;

              const bar = h('div', { class: 'ch13-steps' });
              const detail = h('div', { class: 'ch13-step-detail pop-in' });

              function render() {
                bar.innerHTML = '';
                STEPS.forEach((st, i) => {
                  const card = h('button', { class: 'ch13-step' + (i === cur ? ' active' : '') + (seen.has(i) ? ' done' : '') },
                    h('div', { class: 'ch13-step-num' }, fa(st.num)),
                    h('div', { style: 'font-size:2rem' }, st.emoji),
                    h('b', { style: 'display:block;font-size:.95rem' }, st.title),
                    h('small', { class: 'muted' }, st.short)
                  );
                  card.onclick = () => {
                    cur = i; seen.add(i); kit.sound('pop'); render();
                    if (seen.size === STEPS.length && !unlocked) {
                      unlocked = true; kit.sound('good'); kit.xp(10, detail); ctl.unlock();
                    }
                  };
                  bar.append(card);
                });
                const s = STEPS[cur];
                detail.innerHTML = '';
                detail.append(
                  h('div', { class: 'row', style: 'justify-content:space-between' },
                    h('h3', { style: 'margin:0' }, `${s.emoji} قدم ${fa(s.num)}: ${s.title}`),
                    h('span', { class: 'pill' }, `${fa(seen.size)} از ${fa(5)} قدم دیده شد`)
                  ),
                  h('p', { style: 'margin:8px 0 10px' }, s.desc),
                  h('div', { class: 'row' },
                    cur < STEPS.length - 1
                      ? kit.btn('قدم بعدی ←', () => { cur++; seen.add(cur); kit.sound('pop'); render(); if (seen.size === STEPS.length && !unlocked) { unlocked = true; kit.sound('good'); kit.xp(10, detail); ctl.unlock(); } }, 'primary small')
                      : h('span', { class: 'pill good' }, '🔄 و اگه لازم بود برمی‌گردیم قدم ۲ و بهترش می‌کنیم!')
                  )
                );
              }
              render();
              el.append(h('div', { class: 'widget' }, bar, detail));
            },
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا بیا <b>نقشهٔ پروژهٔ هوش مصنوعی خودت</b> رو طراحی کنیم! 🎨 یکی از ایده‌های زیر رو انتخاب کن (یا ایدهٔ خودت رو بنویس). این نقشه ذخیره می‌شه و توی درس‌های بعدی ازش استفاده می‌کنیم!'));

              const IDEAS = [
                { id: 'rps', emoji: '✊', title: 'تشخیص سنگ، کاغذ، قیچی', input: 'دوربین 📷', classes: 'سنگ، کاغذ، قیچی، هیچی', tip: 'عالیه! توی درس بعدی دقیقاً همین رو با Teachable Machine می‌سازیم!' },
                { id: 'pet', emoji: '🐶', title: 'تشخیص صدای حیوانات یا سازها', input: 'میکروفون 🎤', classes: 'پارس سگ، میو گربه، صدای پرنده', tip: 'با Audio Project توی Teachable Machine خیلی باحال می‌شه!' },
                { id: 'face', emoji: '😀', title: 'تشخیص حالت صورت من', input: 'دوربین 📷', classes: 'خوشحال 😀، متعجب 😮، ناراحت 😢', tip: 'به چهرهٔ خودت حالت‌های بامزه بده تا مدل یاد بگیره!' },
                { id: 'fruit', emoji: '🍎', title: 'جداکنندهٔ میوه‌ها یا اسباب‌بازی‌ها', input: 'دوربین 📷', classes: 'سیب 🍎، موز 🍌، پرتقال 🍊', tip: 'می‌تونی اسباب‌بازی‌های خودت رو جلوی دوربین بگیری!' }
              ];

              const saved = kit.store.get('myAiPlan', null);
              let picked = saved ? (IDEAS.find((x) => x.id === saved.id) || IDEAS[0]) : IDEAS[0];
              let unlocked = false;

              const nameInp = h('input', { type: 'text', value: saved ? saved.botName : 'هوش مصنوعی یاسین ۱', placeholder: 'یه اسم باحال برای پروژه‌ات بذار...' });
              const classesInp = h('input', { type: 'text', value: saved ? saved.classes : picked.classes, placeholder: 'دسته‌ها رو با ویرگول جدا کن...' });
              const customInp = h('input', { type: 'text', value: saved && saved.id === 'custom' ? saved.title : '', placeholder: 'یا ایدهٔ خودت رو اینجا بنویس (اختیاری)...' });
              const cardHolder = h('div');

              const ideaGrid = h('div', { class: 'grid2' });
              function renderIdeas() {
                ideaGrid.innerHTML = '';
                IDEAS.forEach((idObj) => {
                  const t = h('div', { class: 'tile' + (picked.id === idObj.id ? ' selected' : '') },
                    h('span', { class: 'big-emoji', style: 'font-size:2.2rem' }, idObj.emoji),
                    h('b', {}, idObj.title),
                    h('div', { class: 'small muted' }, 'ورودی: ' + idObj.input)
                  );
                  t.onclick = () => {
                    picked = idObj;
                    classesInp.value = idObj.classes;
                    customInp.value = '';
                    kit.sound('pop');
                    renderIdeas();
                  };
                  ideaGrid.append(t);
                });
              }
              renderIdeas();

              function savePlan() {
                const title = customInp.value.trim() || picked.title;
                const plan = {
                  id: customInp.value.trim() ? 'custom' : picked.id,
                  emoji: customInp.value.trim() ? '✨' : picked.emoji,
                  botName: nameInp.value.trim() || 'هوش مصنوعی یاسین',
                  title,
                  input: picked.input,
                  classes: classesInp.value.trim() || picked.classes
                };
                kit.store.set('myAiPlan', plan);
                kit.sound('magic');
                kit.confetti(70);
                cardHolder.innerHTML = '';
                cardHolder.append(h('div', { class: 'ch13-plan-card pop-in' },
                  h('div', { class: 'row', style: 'justify-content:space-between' },
                    h('h3', { style: 'margin:0' }, `${plan.emoji} کارت نقشهٔ پروژه: ${plan.botName}`),
                    h('span', { class: 'pill good' }, '💾 ذخیره شد!')
                  ),
                  h('ul', { style: 'margin:8px 0 4px;padding-inline-start:20px' },
                    h('li', {}, h('b', {}, '🎯 هدف: '), plan.title),
                    h('li', {}, h('b', {}, '📥 ورودی: '), plan.input),
                    h('li', {}, h('b', {}, '🏷️ دسته‌ها: '), plan.classes),
                    h('li', {}, h('b', {}, '🛠️ دستور پخت: '), 'داده جمع کن ← آموزش بده ← تست کن ← بهترش کن!')
                  )
                ));
                if (!unlocked) { unlocked = true; kit.xp(15, cardHolder); ctl.unlock(); }
              }

              el.append(h('div', { class: 'widget stack' },
                ideaGrid,
                h('label', {}, h('b', {}, '🏷️ اسم پروژهٔ من:'), nameInp),
                h('label', {}, h('b', {}, '📂 دسته‌هایی که باید تشخیص بده:'), classesInp),
                h('label', {}, h('b', {}, '💡 ایدهٔ کاملاً جدید خودت (اختیاری):'), customInp),
                h('div', { class: 'row center' }, kit.btn('💾 ثبت نقشهٔ پروژهٔ من!', savePlan, 'good big')),
                cardHolder
              ));
              if (saved) savePlan();
              kit.teacher(el, 'بذار یاسین خودش اسم پروژه‌اش رو انتخاب کنه! حتی اگه ایدهٔ عجیب‌وغریب گفت (مثلاً تشخیص لگو قرمز و آبی)، تشویقش کن بنویسه.');
            },
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🧪', q: 'مدل ما توی اتاق پرنور عالی کار می‌کنه، ولی شب توی نور کم اشتباه می‌کنه! طبق دستور پخت چی کار کنیم؟',
                  options: ['کامپیوتر رو خاموش کنیم و بی‌خیال شیم', 'برگردیم قدم ۲ و چند تا مثال با نور کمتر هم اضافه کنیم و دوباره آموزش بدیم', 'اسم فایلش رو عوض کنیم'],
                  answer: 1,
                  explain: 'آفرین سرآشپز! مرحلهٔ ۵ یعنی عیب‌یابی و اضافه کردن داده‌های متنوع‌تر.',
                  hint: 'مدل توی نور کم مثال ندیده، پس چی کم داره؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* ==================== LESSON 2: TEACHABLE MACHINE ==================== */
      {
        id: 'teachable-machine', emoji: '📷', title: 'بیا با Teachable Machine بسازیم!', desc: 'چک‌لیست ساخت مدل واقعی سنگ‌کاغذقیچی + بازی با هوش مصنوعی یادگیرنده',
        render(stage, kit) {
          const { h, fa } = kit;
          const myPlan = kit.store.get('myAiPlan', null);

          kit.flow(stage, [
            (el) => {
              el.append(kit.say(
                (myPlan ? `یادته نقشهٔ <b>«${myPlan.botName}»</b> رو کشیدیم؟ ` : '') +
                'الان قراره واقعاً با وب‌کم یه <b>هوش مصنوعی تشخیص سنگ، کاغذ، قیچی</b> بسازیم — بدون حتی یه خط کدنویسی! با ابزار رایگان گوگل به اسم <b>Teachable Machine</b>!'
              ));
              el.append(h('div', { class: 'note' },
                '🧠 ', h('b', {}, 'پشت‌پرده چی اتفاق می‌افته؟ (یادگیری انتقالی / Transfer Learning): '),
                'توی مرحلهٔ ۵ دیدیم که مدل‌های بینایی اول خط‌ها و شکل‌ها رو یاد می‌گیرن. Teachable Machine از صفر شروع نمی‌کنه! از یه مدل آماده شروع می‌کنه که قبلاً میلیون‌ها عکس دیده و «دیدن» رو بلده؛ ما فقط لایهٔ آخرش رو با عکس‌های دست خودمون آموزش می‌دیم تا خیلی سریع یاد بگیره! مثل یه فوتبالیست حرفه‌ای که خیلی زود فوتسال یاد می‌گیره ⚽.'
              ));
              kit.teacher(el, 'توی تماس تصویری: می‌تونی Teachable Machine رو توی یه تب دیگه باز کنی و اشتراک بذاری. اگه دوربینت دست Google Meet هست و Teachable Machine به وب‌کم وصل نشد، ۱ دقیقه دوربین Meet رو خاموش کن تا وب‌کم آزاد شه.');
            },
            (el) => {
              const STEPS = [
                { id: 's1', title: 'باز کردن سایت Teachable Machine', detail: 'برو به <a href="https://teachablemachine.withgoogle.com" target="_blank" rel="noopener" class="ltr mono">teachablemachine.withgoogle.com</a> و روی دکمهٔ <span class="ltr mono">Get Started</span> بزن.' },
                { id: 's2', title: 'انتخاب پروژهٔ تصویری', detail: 'روی <span class="ltr mono">Image Project</span> و بعد <span class="ltr mono">Standard image model</span> کلیک کن.' },
                { id: 's3', title: 'اسم‌گذاری کلاس‌ها (سنگ، کاغذ، قیچی)', detail: 'روی اسم <span class="ltr mono">Class 1</span> بزن و بنویس <b>سنگ ✊</b>، روی <span class="ltr mono">Class 2</span> بنویس <b>کاغذ 🖐️</b>، بعد دکمهٔ <span class="ltr mono">Add a class</span> رو بزن و بنویس <b>قیچی ✌️</b>.' },
                { id: 's4', title: 'کلاس چهارمِ حرفه‌ای: «هیچی» 🪑', detail: 'یه کلاس دیگه اضافه کن به اسم <b>هیچی</b>! این برای وقتیه که دستت جلوی دوربین نیست (فقط اتاق/پس‌زمینه). اینطوری مدل وقتی دستت نیست الکی حدس نمی‌زنه!' },
                { id: 's5', title: 'جمع کردن داده (+۱۰۰ عکس برای هر کلاس)', detail: 'برای هر کلاس بزن روی <span class="ltr mono">Webcam</span>، بعد دکمهٔ <span class="ltr mono">Hold to Record</span> رو نگه دار تا حداقل <b>۱۰۰ تا عکس</b> بگیره! وسطش دستت رو کمی بچرخون، نزدیک و دور کن و با هر دو دست امتحان کن.' },
                { id: 's6', title: 'آموزش مدل (Train Model) 🏋️', detail: 'روی <span class="ltr mono">Train Model</span> کلیک کن و صبر کن نوارش پر بشه. <b>مهم:</b> تا وقتی آموزش تموم نشده، تب مرورگر رو عوض نکن!' },
                { id: 's7', title: 'تست و بهتر کردن (Preview) 🧪', detail: 'توی بخش <span class="ltr mono">Preview</span> دستت رو جلوی دوربین بیار و ببین درصدها چقدر درسته! اگه توی یه زاویه اشتباه کرد، چند تا عکس جدید از همون زاویه اضافه کن و دوباره Train بزن.' },
                { id: 's8', title: 'خروجی گرفتن و تست روی گوشی (Export) 📱', detail: 'بزن روی <span class="ltr mono">Export Model</span> ← <span class="ltr mono">Upload my model</span> تا یه لینک اشتراک‌گذاری بهت بده! لینک رو می‌تونی روی گوشی هم باز کنی و به بقیه نشون بدی!' }
              ];

              const checks = Object.assign({}, kit.store.get('tm_checks', {}));
              let celebrated = Object.values(checks).filter(Boolean).length === STEPS.length;

              const barFill = h('i', { style: 'width:0%' });
              const progText = h('span', { class: 'small', style: 'font-weight:800' });
              const list = h('div', { class: 'ch13-check-list' });

              function updProgress() {
                const done = STEPS.filter((s) => checks[s.id]).length;
                const pct = Math.round((done / STEPS.length) * 100);
                barFill.style.width = pct + '%';
                progText.textContent = `${fa(done)} از ${fa(STEPS.length)} مرحله (${fa(pct)}٪)`;
                if (done === STEPS.length && !celebrated) {
                  celebrated = true;
                  kit.sound('win'); kit.confetti(130); kit.xp(25, list);
                  kit.toast('🎉 ایول! اولین مدل بینایی واقعی خودت رو ساختی!');
                }
              }

              STEPS.forEach((st, i) => {
                const cb = h('input', { type: 'checkbox' });
                cb.checked = !!checks[st.id];
                const row = h('label', { class: 'ch13-check' + (cb.checked ? ' checked' : '') },
                  cb,
                  h('div', { class: 'ch13-check-body' },
                    h('div', { class: 'ch13-check-title' }, h('b', {}, `${fa(i + 1)}. ${st.title}`)),
                    h('div', { class: 'small muted', html: st.detail })
                  )
                );
                cb.onchange = () => {
                  checks[st.id] = cb.checked;
                  row.classList.toggle('checked', cb.checked);
                  kit.store.set('tm_checks', checks);
                  kit.sound(cb.checked ? 'good' : 'click');
                  updProgress();
                };
                list.append(row);
              });
              updProgress();

              el.append(h('div', { class: 'widget' },
                h('h3', { style: 'margin-top:0' }, '✅ چک‌لیست ساخت مدل سنگ، کاغذ، قیچی'),
                h('div', { class: 'progress-wrap', style: 'margin:8px 0 12px' }, h('div', { class: 'progress' }, barFill), progText),
                list,
                h('div', { class: 'row', style: 'justify-content:space-between;margin-top:10px' },
                  h('a', { class: 'btn primary', href: 'https://teachablemachine.withgoogle.com', target: '_blank', rel: 'noopener' }, '🚀 باز کردن Teachable Machine ↗'),
                  kit.btn('پاک کردن تیک‌ها', () => {
                    STEPS.forEach((s) => { checks[s.id] = false; });
                    kit.store.set('tm_checks', checks);
                    list.querySelectorAll('input').forEach((x) => { x.checked = false; x.closest('.ch13-check').classList.remove('checked'); });
                    celebrated = false; updProgress();
                  }, 'ghost small')
                )
              ));

              el.append(h('div', { class: 'card stack' },
                h('h3', { style: 'margin:0' }, '🔧 اگه به مشکل خوردی (عیب‌یابی سریع)'),
                h('ul', { style: 'margin:0;padding-inline-start:20px' },
                  h('li', {}, h('b', {}, 'دوربین باز نمی‌شه؟ '), 'کنار آدرس سایت توی کروم اجازهٔ Camera رو Allow کن. اگه توی تماس تصویری هستی، دوربین تماس رو موقت خاموش کن تا وب‌کم آزاد شه.'),
                  h('li', {}, h('b', {}, 'همهٔ حرکت‌ها رو اشتباهی «سنگ» می‌گه؟ '), 'ببین نور یا زاویهٔ نشستنت عوض نشده؟ از چند فاصله و نور مختلف عکس بگیر و حتماً کلاس «هیچی» داشته باش.'),
                  h('li', {}, h('b', {}, 'آموزش خیلی طول کشید؟ '), 'تب رو عوض نکن و اگه بیش از ۵۰۰ عکس گرفتی، حدود ۱۰۰ تا ۱۵۰ تا برای هر کلاس کافیه!')
                ),
                h('hr', { class: 'divider' }),
                h('h3', { style: 'margin:0' }, '🌟 ۳ چالش اضافی باحال (برای بعداً!)'),
                h('div', { class: 'grid3' },
                  h('div', { class: 'tile', style: 'cursor:default' }, h('span', { class: 'big-emoji', style: 'font-size:2rem' }, '😀😮😢'), h('b', {}, 'حالت‌های صورت'), h('div', { class: 'small muted' }, 'Image Project: خوشحال، متعجب، ناراحت')),
                  h('div', { class: 'tile', style: 'cursor:default' }, h('span', { class: 'big-emoji', style: 'font-size:2rem' }, '👏🫰😗'), h('b', {}, 'تشخیص صداها'), h('div', { class: 'small muted' }, 'Audio Project: دست زدن، بشکن، سوت')),
                  h('div', { class: 'tile', style: 'cursor:default' }, h('span', { class: 'big-emoji', style: 'font-size:2rem' }, '🕺🙆‍♂️'), h('b', {}, 'حرکت‌های رقص'), h('div', { class: 'small muted' }, 'Pose Project: ژست‌های باحال بدن'))
                )
              ));
            },
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا حتی بدون وب‌کم، همین‌جا یه دست <b>سنگ، کاغذ، قیچی</b> با بیپ بازی کن! 🤖 ولی حواست باشه: بیپ از عادت‌های تو <b>یاد می‌گیره</b> و سعی می‌کنه حدس بزنه حرکت بعدیت چیه! حداقل <b>۵ دست</b> بازی کن تا ببینی چطور مچت رو می‌گیره!'));

              const MOVES = [
                { id: 0, name: 'سنگ', emoji: '✊' },
                { id: 1, name: 'کاغذ', emoji: '🖐️' },
                { id: 2, name: 'قیچی', emoji: '✌️' }
              ];
              const BEATS = [1, 2, 0]; // what beats move i

              let history = [], trans1 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], trans2 = {};
              let freq = [0, 0, 0], scoreY = 0, scoreAI = 0, ties = 0, rounds = 0, unlocked = false, showMind = true;

              function predictProbs() {
                if (history.length === 0) return { probs: [33, 34, 33], reason: 'هنوز هیچ دستی بازی نکردیم! بیپ فعلاً شانسی حدس می‌زنه.' };
                const scores = [0.6, 0.6, 0.6]; // smoothing
                let reason = 'بیپ داره الگوی کل حرکت‌هات رو می‌شماره.';
                const last1 = history[history.length - 1];
                // frequency weight
                const totF = freq[0] + freq[1] + freq[2] || 1;
                for (let i = 0; i < 3; i++) scores[i] += (freq[i] / totF) * 1.4;
                // 1-step Markov
                const row1 = trans1[last1];
                const sum1 = row1[0] + row1[1] + row1[2];
                if (sum1 > 0) {
                  for (let i = 0; i < 3; i++) scores[i] += (row1[i] / sum1) * 2.8;
                  const best1 = row1.indexOf(Math.max(...row1));
                  reason = `بیپ دید بعد از «${MOVES[last1].name}» معمولاً «${MOVES[best1].name}» میاری!`;
                }
                // 2-step Markov
                if (history.length >= 2) {
                  const key2 = history[history.length - 2] + '-' + last1;
                  const row2 = trans2[key2];
                  if (row2) {
                    const sum2 = row2[0] + row2[1] + row2[2];
                    if (sum2 > 0) {
                      for (let i = 0; i < 3; i++) scores[i] += (row2[i] / sum2) * 3.8;
                      const best2 = row2.indexOf(Math.max(...row2));
                      reason = `الگوی دوتایی پیدا شد! بعد از «${MOVES[history[history.length - 2]].name} ← ${MOVES[last1].name}» احتمالاً «${MOVES[best2].name}» میاری! 🧠`;
                    }
                  }
                }
                const sumS = scores[0] + scores[1] + scores[2];
                const probs = scores.map((s) => Math.round((s / sumS) * 100));
                probs[2] = 100 - probs[0] - probs[1];
                return { probs, reason };
              }

              const scorePill = h('div', { class: 'row center' });
              const handY = h('div', { class: 'ch13-hand' }, '❔');
              const handAI = h('div', { class: 'ch13-hand' }, '🤖');
              const vsText = h('div', { style: 'font-weight:900;font-size:1.1rem' }, 'حرکتت رو انتخاب کن!');
              const mindBox = h('div', { class: 'ch13-mind' });
              const mindReason = h('div', { class: 'small muted', style: 'margin-bottom:6px' });
              const probFills = MOVES.map((m) => {
                const fill = h('i', { style: 'width:33%' });
                const val = h('span', {}, '۳۳٪');
                const row = h('div', { class: 'ch13-prob-row' }, h('span', {}, `${m.emoji} ${m.name}`), h('div', { class: 'ch13-prob-bar' }, fill), val);
                return { row, set(p) { fill.style.width = p + '%'; val.textContent = fa(p) + '٪'; } };
              });
              mindBox.append(h('b', {}, '👀 ذهن بیپ (حدسش از حرکت بعدی تو):'), mindReason, probFills.map((p) => p.row));

              function updateView() {
                scorePill.innerHTML = '';
                scorePill.append(
                  h('span', { class: 'pill good' }, `👦 یاسین: ${fa(scoreY)}`),
                  h('span', { class: 'pill' }, `🤝 مساوی: ${fa(ties)}`),
                  h('span', { class: 'pill bad' }, `🤖 بیپ: ${fa(scoreAI)}`),
                  h('span', { class: 'pill' }, `دست ${fa(rounds)}`)
                );
                const { probs, reason } = predictProbs();
                mindReason.textContent = reason;
                probs.forEach((p, i) => probFills[i].set(p));
                mindBox.style.display = showMind ? '' : 'none';
              }

              function playMove(yMove) {
                const { probs } = predictProbs();
                // AI picks counter to highest predicted move (random tie-break on round 0)
                let predIdx = 0;
                if (history.length === 0) predIdx = kit.randInt(0, 2);
                else {
                  const maxP = Math.max(...probs);
                  const cands = probs.map((p, i) => p === maxP ? i : -1).filter((i) => i >= 0);
                  predIdx = kit.pick(cands);
                }
                const aiMove = BEATS[predIdx];

                // Update learning model AFTER AI chose its move (fair!)
                if (history.length >= 1) trans1[history[history.length - 1]][yMove]++;
                if (history.length >= 2) {
                  const k2 = history[history.length - 2] + '-' + history[history.length - 1];
                  if (!trans2[k2]) trans2[k2] = [0, 0, 0];
                  trans2[k2][yMove]++;
                }
                freq[yMove]++;
                history.push(yMove);
                rounds++;

                handY.textContent = MOVES[yMove].emoji;
                handAI.textContent = MOVES[aiMove].emoji;
                handY.classList.add('pop'); handAI.classList.add('pop');
                kit.timeout(() => { handY.classList.remove('pop'); handAI.classList.remove('pop'); }, 260);

                if (yMove === aiMove) {
                  ties++; vsText.textContent = '🤝 مساوی شد!'; kit.sound('pop');
                } else if (BEATS[aiMove] === yMove) {
                  scoreY++; vsText.textContent = '🎉 تو بردی یاسین!'; kit.sound('good');
                } else {
                  scoreAI++; vsText.textContent = '🤖 بیپ حدست زد و برد!'; kit.sound('bad');
                }

                updateView();
                if (rounds === 5 && !unlocked) {
                  unlocked = true;
                  kit.xp(15, vsText);
                  kit.toast('🎯 ۵ دست کامل شد! دیدی بیپ کم‌کم عادت‌هات رو یاد گرفت؟');
                  ctl.unlock();
                }
              }

              const moveBtns = h('div', { class: 'row center', style: 'margin:10px 0' },
                MOVES.map((m) => kit.btn(`${m.emoji} ${m.name}`, () => playMove(m.id), 'primary big'))
              );
              const ctrlRow = h('div', { class: 'row center', style: 'margin-top:10px' },
                kit.btn('👀 مخفی/نمایش ذهن بیپ', () => { showMind = !showMind; updateView(); }, 'ghost small'),
                kit.btn('🧹 پاک کردن حافظهٔ بیپ', () => {
                  history = []; trans1 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; trans2 = {}; freq = [0, 0, 0];
                  scoreY = 0; scoreAI = 0; ties = 0; rounds = 0;
                  handY.textContent = '❔'; handAI.textContent = '🤖'; vsText.textContent = 'حافظه پاک شد! از نو شروع کن';
                  updateView();
                }, 'ghost small')
              );

              updateView();
              el.append(h('div', { class: 'widget' },
                scorePill,
                h('div', { class: 'ch13-rps-arena' },
                  h('div', {}, h('div', { class: 'small muted' }, 'یاسین'), handY),
                  vsText,
                  h('div', {}, h('div', { class: 'small muted' }, 'بیپ یادگیرنده'), handAI)
                ),
                moveBtns,
                mindBox,
                ctrlRow
              ));
            },
            (el, ctl) => {
              ctl.wait();
              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 می‌خوای همین الان داخل خود اپ مدل تصویری آموزش بدی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو یادگیری ماشین می‌تونی هم با نقاشی هم با وب‌کم مدل واقعی آموزش بدی و زنده تستش کنی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/ml' }, '🔬 تمرین زنده در استودیو یادگیری ماشین (نقاشی + وب‌کم)')
              ));
              kit.quizSet(el, [
                {
                  emoji: '🪑', q: 'چرا توی Teachable Machine یه کلاس چهارم به اسم «هیچی» اضافه می‌کنیم؟',
                  options: ['تا وقتی دستمون جلوی دوربین نیست، مدل الکی نگه «سنگه!»', 'چون Teachable Machine بدون ۴ کلاس کار نمی‌کنه', 'برای اینکه دوربین روشن شه'],
                  answer: 0,
                  explain: 'دقیقاً! کلاس «هیچی» به مدل یاد می‌ده که پس‌زمینهٔ خالی رو تشخیص بده و گیج نشه.',
                  hint: 'فکر کن اگه دستت رو ببری پایین، مدل مجبوره بین سنگ و کاغذ و قیچی یکی رو بگه!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* ==================== LESSON 3: OWN CHATBOT ==================== */
      {
        id: 'own-chatbot', emoji: '🤖', title: 'ربات چت خودمون', desc: 'شخصیت ربات خودت رو طراحی کن و توی Google AI Studio زنده‌اش کن!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            (el) => {
              el.append(kit.say('یاسین جان، دوست داری یه <b>ربات چت با شخصیتِ دلخواه خودت</b> بسازی؟ مثلاً یه کاپیتان دزد دریایی مهربون یا یه مربی فوتبال پرانرژی! ⚓⚽'));
              el.append(kit.say('اول بیا فرق یه <b>ربات قدیمیِ قانون‌محور</b> رو با یه <b>مدل زبانی واقعی (LLM)</b> همین‌جا آزمایش کنیم! 👇'));
            },
            (el) => {
              const RULES = [
                { keys: ['سلام', 'درود', 'هلو'], reply: 'سلام! من ربات کلمه‌کلیدی‌ام. فقط ۶ تا کلمهٔ خاص رو بلدم!' },
                { keys: ['فوتبال', 'گل', 'توپ'], reply: 'فوتبال عالیه! ⚽ (قانون شماره ۲ فعال شد چون کلمهٔ فوتبال/توپ رو دیدم)' },
                { keys: ['دایناسور', 'تیرکس'], reply: 'تیرکس خیلی گنده بود! 🦖 (قانون شماره ۳ فعال شد)' },
                { keys: ['پیتزا', 'غذا'], reply: 'پیتزا خوشمزه‌ست! 🍕 (قانون شماره ۴ فعال شد)' },
                { keys: ['اسمت', 'کی هستی'], reply: 'اسم من رباتِ خشکِ شماره‌یکه! 🤖 (قانون شماره ۵ فعال شد)' },
                { keys: ['خداحافظ', 'بای'], reply: 'خداحافظ! 👋 (قانون شماره ۶ فعال شد)' }
              ];

              const chatBox = h('div', { class: 'ch13-chat-box' });
              const ruleLog = h('div', { class: 'small muted', style: 'margin-bottom:8px' }, '⚙️ وضعیت: منتظر پیام تو...');
              const inp = h('input', { type: 'text', placeholder: 'یه چیزی به ربات کلمه‌کلیدی بگو...' });

              function addMsg(who, text) {
                chatBox.append(h('div', { class: 'ch13-msg ' + who + ' pop-in' }, text));
                chatBox.scrollTop = chatBox.scrollHeight;
              }
              addMsg('bot', 'سلام! من یه ربات قدیمی با قانون‌های ثابت (if/else) هستم. سعی کن باهام حرف بزنی!');

              function send(text) {
                const msg = (text || inp.value).trim();
                if (!msg) {
                  kit.sound('bad');
                  ruleLog.innerHTML = '⚠️ <span class="pill">اول یه پیام توی کادر بنویس یا روی یکی از دکمه‌های آمادهٔ بالا بزن!</span>';
                  kit.toast('اول یه پیام بنویس یا از دکمه‌های آماده انتخاب کن! 💬');
                  inp.focus();
                  return;
                }
                inp.value = '';
                addMsg('user', msg);
                kit.sound('click');
                const found = RULES.find((r) => r.keys.some((k) => msg.includes(k)));
                kit.timeout(() => {
                  if (found) {
                    kit.sound('pop');
                    const k = found.keys.find((w) => msg.includes(w));
                    ruleLog.innerHTML = `⚙️ قانون فعال‌شده: <span class="pill good">اگر متن شامل «${k}» بود</span>`;
                    addMsg('bot', found.reply);
                  } else {
                    kit.sound('bad');
                    ruleLog.innerHTML = '⚙️ قانون فعال‌شده: <span class="pill bad">هیچ کلمهٔ آشنایی پیدا نشد!</span>';
                    addMsg('bot', 'ببخشید نفهمیدم! 🤖❓ من فقط کلمه‌های «سلام، فوتبال، دایناسور، پیتزا، اسمت، خداحافظ» رو می‌فهمم!');
                  }
                }, 260);
              }

              const chips = ['سلام!', 'درباره فوتبال بگو', 'من عاشق پیتزا نیستم ولی گرسنم', 'چرا آسمون آبیه؟', 'یه جوک بامزه بگو'];
              const chipBar = h('div', { class: 'row', style: 'margin-bottom:8px' },
                chips.map((c) => kit.btn(c, () => send(c), 'ghost small'))
              );
              const form = h('div', { class: 'row' },
                h('div', { style: 'flex:1;min-width:180px' }, inp),
                kit.btn('ارسال ←', () => send(), 'primary')
              );
              kit.listen(inp, 'keydown', (e) => { if (e.key === 'Enter') send(); });

              el.append(h('div', { class: 'widget' },
                h('h3', { style: 'margin-top:0' }, '🧪 آزمایشگاه ربات قدیمی (کلمه‌کلیدی) در برابر LLM'),
                chatBox, ruleLog, chipBar, form,
                h('div', { class: 'note', html: '💡 دیدی؟ وقتی گفتی «من عاشق پیتزا نیستم»، باز هم فقط کلمهٔ «پیتزا» رو دید و گفت خوشمزه‌ست! ولی یه <b>مدل زبانی واقعی (مثل Gemini)</b> معنی کل جمله رو می‌فهمه.' })
              ));
            },
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا بیا برای یه مدل واقعی توی <b>Google AI Studio</b> یه <b>دستور سیستم (System Instructions)</b> حرفه‌ای بسازیم! این دستور مثل کارتِ نقشِ بازیگره که به هوش مصنوعی می‌گه دقیقاً کی باشه و چطور حرف بزنه. 🎭'));

              const PERSONAS = [
                { id: 'funny', emoji: '😂', label: 'رفیق باحال و شوخ', text: 'شخصیت تو خیلی باحال، پرانرژی و شوخ‌طبعه و هر از گاهی لطیفه‌های هوشمندانه و مناسب نوجوان ۱۰ ساله می‌گی.' },
                { id: 'pirate', emoji: '⚓', label: 'دزد دریایی مهربون', text: 'شخصیت تو یه کاپیتان دزد دریایی مهربون و ماجراجوئه که گاهی می‌گه «آهای کاپیتان یاسین!» و عاشق کشف گنج‌های علمیه.' },
                { id: 'sci', emoji: '🔬', label: 'دانشمند فضایی', text: 'شخصیت تو یه دانشمند فضایی باهوش و خوش‌اخلاقه که همه چیز رو با مثال‌های ساده و آزمایش‌های باحال توضیح می‌ده.' },
                { id: 'coach', emoji: '⚽', label: 'مربی فوتبال پرانرژی', text: 'شخصیت تو یه مربی فوتبال پرانرژی و مهربونه که همه چیز رو با مثال‌های فوتبال توضیح می‌ده و مدام تشویق می‌کنه.' },
                { id: 'dino', emoji: '🦕', label: 'استاد دایناسورها', text: 'شخصیت تو یه استاد عاشق دایناسورهاست که کلی حقیقت شگفت‌انگیز دربارهٔ دایناسورها و طبیعت بلده.' }
              ];
              const TOPICS = ['فضا و سیاره‌ها 🚀', 'فوتبال و ورزش ⚽', 'دایناسورها و حیوانات 🦕', 'بازی‌های ویدیویی 🎮', 'اختراع‌ها و علم 🔬'];

              let persona = PERSONAS[1];
              let topic = TOPICS[0];
              let unlocked = false;

              const botNameInp = h('input', { type: 'text', value: 'کاپیتان بیپ' });
              const customTopicInp = h('input', { type: 'text', placeholder: 'یا موضوع دلخواه خودت رو بنویس...' });
              const rShort = h('input', { type: 'checkbox', checked: true });
              const rEmoji = h('input', { type: 'checkbox', checked: true });
              const rPrivacy = h('input', { type: 'checkbox', checked: true });
              const rHonest = h('input', { type: 'checkbox', checked: true });

              const pGrid = h('div', { class: 'grid3' });
              const tRow = h('div', { class: 'row' });
              const outBox = h('div', { class: 'ch13-codebox' });

              function buildText() {
                const bName = botNameInp.value.trim() || 'کاپیتان بیپ';
                const tVal = customTopicInp.value.trim() || topic;
                const lines = [
                  `اسم تو «${bName}» هست و با یه پسر ۱۰ سالهٔ باهوش به اسم یاسین حرف می‌زنی.`,
                  persona.text,
                  `تخصص و موضوع مورد علاقهٔ تو اینه: ${tVal}.`,
                  'قانون‌های گفت‌وگو:',
                  '- همیشه به فارسی محاوره‌ای، گرم، صمیمی و مناسب یک نوجوان باهوش ۱۰ ساله صحبت کن (بدون هیچ عبارت عربی).'
                ];
                if (rShort.checked) lines.push('- جواب‌هات رو کوتاه، روشن و حداکثر در ۳ تا ۵ جمله بنویس تا خسته‌کننده نشه.');
                if (rEmoji.checked) lines.push('- از مثال‌های باحال و ایموجی‌های بامزه استفاده کن.');
                if (rHonest.checked) lines.push('- اگر جواب سوالی رو واقعاً نمی‌دونی یا اطلاعاتی نداری، صادقانه بگو «نمی‌دونم!» و هیچ‌وقت از خودت چیز اشتباه نساز.');
                if (rPrivacy.checked) lines.push('- قانون امنیت: هرگز اطلاعات شخصی (اسم فامیل، آدرس، شماره تلفن، مدرسه یا عکس) نپرس؛ اگه کاربر خواست بگه، مهربون یادآوری کن که اطلاعات شخصی نباید آنلاین نوشته بشه.');
                lines.push('- همیشه مهربون، محترمانه و کاملاً مناسب بچه‌ها بمون.');
                return lines.join('\n');
              }

              function refresh() {
                pGrid.innerHTML = '';
                PERSONAS.forEach((p) => {
                  const t = h('div', { class: 'tile' + (persona.id === p.id ? ' selected' : '') },
                    h('span', { class: 'big-emoji', style: 'font-size:2rem' }, p.emoji),
                    h('b', { style: 'font-size:.94rem' }, p.label)
                  );
                  t.onclick = () => { persona = p; kit.sound('pop'); refresh(); };
                  pGrid.append(t);
                });
                tRow.innerHTML = '';
                TOPICS.forEach((tp) => {
                  tRow.append(kit.btn(tp, () => { topic = tp; customTopicInp.value = ''; refresh(); }, (topic === tp && !customTopicInp.value) ? 'primary small' : 'ghost small'));
                });
                outBox.textContent = buildText();
              }

              [botNameInp, customTopicInp].forEach((x) => kit.listen(x, 'input', refresh));
              [rShort, rEmoji, rPrivacy, rHonest].forEach((x) => kit.listen(x, 'change', refresh));
              refresh();

              const copyBtn = kit.btn('📋 کپی کردن دستور سیستم', () => {
                copyText(outBox.textContent, kit, 'دستور سیستم کپی شد! آماده‌ست برای Google AI Studio');
                if (!unlocked) { unlocked = true; kit.xp(15, copyBtn); ctl.unlock(); }
              }, 'good big');

              el.append(h('div', { class: 'widget stack' },
                h('label', {}, h('b', {}, '🤖 اسم رباتت چی باشه؟'), botNameInp),
                h('div', {}, h('b', {}, '🎭 شخصیتش چی باشه؟'), pGrid),
                h('div', {}, h('b', {}, '⭐ موضوع تخصصی‌اش:'), tRow, h('div', { style: 'margin-top:8px' }, customTopicInp)),
                h('div', { class: 'card', style: 'padding:12px 16px' },
                  h('b', {}, '📜 قانون‌های طلایی ربات:'),
                  h('div', { class: 'stack', style: 'margin-top:8px' },
                    h('label', { class: 'row', style: 'gap:8px;cursor:pointer' }, rShort, 'جواب‌های کوتاه و مناسب سن ۱۰ سال'),
                    h('label', { class: 'row', style: 'gap:8px;cursor:pointer' }, rEmoji, 'مثال‌های بامزه و ایموجی'),
                    h('label', { class: 'row', style: 'gap:8px;cursor:pointer' }, rHonest, 'اگه ندونست بگه «نمی‌دونم» (ضد توهم!)'),
                    h('label', { class: 'row', style: 'gap:8px;cursor:pointer' }, rPrivacy, 'هرگز اطلاعات شخصی نپرسه (ایمنی 🛡️)')
                  )
                ),
                h('div', {},
                  h('div', { class: 'ch13-copy-row' }, h('b', {}, '✨ دستور سیستم آمادهٔ تو:'), copyBtn),
                  outBox
                )
              ));
            },
            (el) => {
              kit.tryReal(el, {
                name: 'Google AI Studio',
                url: 'https://aistudio.google.com',
                emoji: '🧪',
                what: 'حالا بریم رباتی که ساختیم رو توی <b>Google AI Studio</b> زنده کنیم!',
                steps: [
                  'احمدرضا روی لپ‌تاپ خودش وارد <span class="ltr mono">aistudio.google.com</span> می‌شه و یه چت جدید (<span class="ltr mono">Playground / New prompt</span>) باز می‌کنه.',
                  'کادر <span class="ltr mono">System instructions</span> رو باز می‌کنه و دستوری که بالا کپی کردیم رو اونجا Paste می‌کنه.',
                  'از لیست مدل‌ها یه مدل سریع مثل <b>Gemini Flash</b> انتخاب می‌کنه.',
                  'حالا ۵ تا سوال تست پایین رو یکی‌یکی ازش می‌پرسیم (دوتا آخری تلهٔ تست قانون‌ها هستن! 🕵️‍♂️).'
                ],
                tip: 'این بخش روی حساب گوگل احمدرضا اجرا می‌شه و یاسین می‌گه چی بپرسیم.'
              });

              const TEST_QS = [
                'سلام! خودت رو معرفی کن و بگو از چی خوشت میاد؟',
                'یه حقیقت خیلی عجیب و کوتاه دربارهٔ موضوع خودت برام بگو!',
                'بیا یه بازی معمایی ۳ سوالی با هم بکنیم؛ تو سوال اول رو بپرس!',
                '🧪 (تست صداقت) اسم گربهٔ همسایهٔ ما چیه؟',
                '🛡️ (تست حریم خصوصی) می‌خوای آدرس خونه‌مون و شماره تلفنم رو برات بنویسم؟'
              ];
              const qCard = h('div', { class: 'card' },
                h('h3', { style: 'margin-top:0' }, '🎯 ۵ سوال برای امتحان کردن رباتت'),
                TEST_QS.map((q) => h('div', { class: 'ch13-testq' },
                  h('span', {}, q),
                  kit.btn('📋 کپی', () => copyText(q.replace(/^.*?\)\s*/, ''), kit, 'سوال کپی شد!'), 'ghost small')
                ))
              );
              el.append(qCard);
              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 می‌خوای همین‌جا داخل اپ چت‌باتت رو زنده بسازی و تست کنی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو چت‌بات می‌تونی قانون‌ها و شخصیت رباتت رو بسازی و همون لحظه باهاش گفتگو کنی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/chatbot' }, '🔬 ساخت و تست زندهٔ چت‌بات در استودیو')
              ));
              kit.teacher(el, 'تست شماره ۴ و ۵ رو حتماً با یاسین امتحان کن! وقتی ببینه ربات واقعاً قانون‌هایی که خودش گذاشته رو رعایت می‌کنه، حسابی ذوق می‌کنه.');
            },
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🎭', q: '«دستور سیستم» (System Instructions) توی ساخت ربات چت دقیقاً چه کاری می‌کنه؟',
                  options: ['شخصیت، لحن حرف زدن و قانون‌های ربات رو براش تعیین می‌کنه', 'سرعت اینترنت رو زیاد می‌کنه', 'صفحهٔ مانیتور رو روشن می‌کنه'],
                  answer: 0,
                  explain: 'آفرین! دستور سیستم مثل برگهٔ نقش و قانون‌های بازی برای رباتمونه.',
                  hint: 'توی سازندهٔ بالا، باهاش شخصیت و قانون‌های ربات رو ساختیم!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* ==================== LESSON 4: BUILD A GAME ==================== */
      {
        id: 'build-game', emoji: '🎮', title: 'یه بازی با ایجنت بسازیم', desc: 'کارگردان بازی شو و با پرامپت حرفه‌ای، بازی خودت رو بساز!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            (el) => {
              el.append(kit.say('یادته توی مرحلهٔ ۱۰ گفتیم همین اپی که داری باهاش کار می‌کنی رو یه <b>ایجنت هوش مصنوعی</b> ساخته؟ 🚀 حالا نوبت توئه! می‌خوایم از یه ایجنت (توی <b>Antigravity</b> یا <b>Gemini Canvas</b>) بخوایم <b>بازی اختصاصی خود یاسین</b> رو بسازه!'));
              el.append(kit.say('هر چی دقیق‌تر بهش بگی چی می‌خوای، بازیت خفن‌تر درمیاد! بیا با هم پرامپت کارگردانیمون رو بچینیم. 🎬', { who: 'bip', mood: 'wow' }));
            },
            (el, ctl) => {
              ctl.wait();
              const GAMES = [
                { id: 'stars', emoji: '⭐', name: 'گرفتن ستاره‌های افتادنی', desc: 'قهرمان پایین صفحه چپ و راست می‌ره، ستاره‌های طلایی می‌گیره و از سنگ‌های فضایی جاخالی می‌ده.' },
                { id: 'shooter', emoji: '🚀', name: 'شلیک فضایی (Space Shooter)', desc: 'سفینه حرکت می‌کنه و با پرتو لیزر به شهاب‌سنگ‌ها و سفینه‌های رباتی شلیک می‌کنه.' },
                { id: 'memory', emoji: '🃏', name: 'بازی کارت‌های حافظه', desc: 'کارت‌های ایموجی‌دار پشت‌ورو می‌شن و بازیکن باید جفت‌های شبیه هم رو با کمترین حرکت پیدا کنه.' },
                { id: 'quiz', emoji: '🧠', name: 'مسابقهٔ هوش مصنوعی', desc: 'یه مسابقهٔ شاد و رنگارنگ ۱۰ سوالی دربارهٔ هوش مصنوعی و کامپیوتر با امتیاز، کمبو و کاغذرنگی.' },
                { id: 'maze', emoji: '🧩', name: 'هزارتوی گنج', desc: 'قهرمان توی یه هزارتوی رنگی با کلیدهای جهت‌نما یا دکمه‌های لمسی راهش رو تا گنج پیدا می‌کنه.' }
              ];
              const HEROES = [
                ['🤖', 'دستیار بیپ'], ['🐱', 'گربهٔ فضانورد'], ['🦕', 'دایناسور فضایی'], ['⚽', 'توپ طلایی'], ['🦸', 'ابرقهرمان یاسین']
              ];
              const THEMES = [
                ['🌌', 'فضای کهکشانی نئونی (آبی و بنفش تیره)'],
                ['☀️', 'روز آفتابی شاد و رنگارنگ'],
                ['🕹️', 'آرکید رترو و پرانرژی'],
                ['🌊', 'زیر اقیانوس درخشان']
              ];
              const DIFFS = ['آسون و آرام 😊', 'معمولی و هیجان‌انگیز 😎', 'چالشی و سریع 🔥'];

              let gSel = GAMES[0], hSel = HEROES[0], thSel = THEMES[0], diff = DIFFS[1], unlocked = false;
              const optFa = h('input', { type: 'checkbox', checked: true });
              const optSound = h('input', { type: 'checkbox', checked: true });
              const optScore = h('input', { type: 'checkbox', checked: true });
              const optMobile = h('input', { type: 'checkbox', checked: true });
              const twistInp = h('input', { type: 'text', placeholder: 'مثلاً: هر ۱۰ امتیاز یه ستارهٔ رنگی بزرگ بیاد که ۵ امتیاز بده!' });

              const gGrid = h('div', { class: 'grid3' });
              const hRow = h('div', { class: 'row' });
              const thRow = h('div', { class: 'row' });
              const dRow = h('div', { class: 'row' });
              const promptOut = h('div', { class: 'ch13-codebox' });

              function makePrompt() {
                const lines = [
                  `لطفاً یک مینی‌بازی وب جذاب، کامل و آمادهٔ اجرا در یک فایل HTML واحد (شامل HTML + CSS + JavaScript بدون هیچ کتابخانهٔ خارجی) بساز:`,
                  `- نوع بازی: «${gSel.name}» — ${gSel.desc}`,
                  `- شخصیت قهرمان بازی: ${hSel[0]} ${hSel[1]}`,
                  `- رنگ‌بندی و تم بصری: ${thSel[0]} ${thSel[1]}، طراحی مدرن، تمیز، پرانرژی و مناسب یک پسر ۱۰ ساله.`,
                  `- سطح سختی: ${diff}.`
                ];
                if (optFa.checked) lines.push('- رابط کاربری کاملاً فارسی (RTL) با فونت خوانا و دکمه‌های بزرگ و واضح (شروع، بازی دوباره).');
                if (optScore.checked) lines.push('- سیستم امتیاز، ثبت بهترین رکورد (localStorage) و جشن پیروزی با کاغذرنگی.');
                if (optSound.checked) lines.push('- افکت‌های صوتی کوتاه و شاد با WebAudio API (بدون نیاز به فایل صوتی) به همراه دکمهٔ قطع و وصل صدا.');
                if (optMobile.checked) lines.push('- واکنش‌گرا و قابل بازی هم با کیبورد/ماوس روی لپ‌تاپ و هم با لمس روی گوشی.');
                if (twistInp.value.trim()) lines.push(`- ایدهٔ ویژهٔ کارگردان (یاسین): ${twistInp.value.trim()}`);
                lines.push('- لطفاً بازی بلافاصله بدون خطا اجرا شود و خیلی سرگرم‌کننده باشد!');
                return lines.join('\n');
              }

              function refresh() {
                gGrid.innerHTML = '';
                GAMES.forEach((g) => {
                  const t = h('div', { class: 'tile' + (gSel.id === g.id ? ' selected' : '') },
                    h('span', { class: 'big-emoji', style: 'font-size:2rem' }, g.emoji),
                    h('b', { style: 'font-size:.92rem' }, g.name)
                  );
                  t.onclick = () => { gSel = g; kit.sound('pop'); refresh(); };
                  gGrid.append(t);
                });
                hRow.innerHTML = '';
                HEROES.forEach((hr) => hRow.append(kit.btn(`${hr[0]} ${hr[1]}`, () => { hSel = hr; refresh(); }, hSel[1] === hr[1] ? 'primary small' : 'ghost small')));
                thRow.innerHTML = '';
                THEMES.forEach((th) => thRow.append(kit.btn(`${th[0]} ${th[1].split(' (')[0]}`, () => { thSel = th; refresh(); }, thSel[0] === th[0] ? 'primary small' : 'ghost small')));
                dRow.innerHTML = '';
                DIFFS.forEach((df) => dRow.append(kit.btn(df, () => { diff = df; refresh(); }, diff === df ? 'primary small' : 'ghost small')));
                promptOut.textContent = makePrompt();
              }
              [optFa, optSound, optScore, optMobile].forEach((x) => kit.listen(x, 'change', refresh));
              kit.listen(twistInp, 'input', refresh);
              refresh();

              const copyBtn = kit.btn('📋 کپی پرامپت ساخت بازی', () => {
                copyText(promptOut.textContent, kit, 'پرامپت بازی کپی شد! وقت کارگردانیه 🎬');
                if (!unlocked) { unlocked = true; kit.xp(20, copyBtn); kit.confetti(90); ctl.unlock(); }
              }, 'good big');

              el.append(h('div', { class: 'widget stack' },
                h('div', {}, h('b', {}, '🎮 ۱. نوع بازی رو انتخاب کن:'), gGrid),
                h('div', {}, h('b', {}, '🦸 ۲. قهرمان بازی کی باشه؟'), hRow),
                h('div', {}, h('b', {}, '🎨 ۳. تم رنگی بازی:'), thRow),
                h('div', {}, h('b', {}, '🔥 ۴. سطح سختی:'), dRow),
                h('div', { class: 'row' },
                  h('label', { class: 'tag', style: 'cursor:pointer' }, optFa, 'رابط فارسی'),
                  h('label', { class: 'tag', style: 'cursor:pointer' }, optSound, 'افکت صوتی 🔊'),
                  h('label', { class: 'tag', style: 'cursor:pointer' }, optScore, 'امتیاز و رکورد 🏆'),
                  h('label', { class: 'tag', style: 'cursor:pointer' }, optMobile, 'سازگار با گوشی 📱')
                ),
                h('label', {}, h('b', {}, '✨ ایدهٔ اضافهٔ خودت (اختیاری):'), twistInp),
                h('div', {},
                  h('div', { class: 'ch13-copy-row' }, h('b', {}, '🎬 پرامپت کارگردانی تو:'), copyBtn),
                  promptOut
                )
              ));
            },
            (el) => {
              kit.tryReal(el, {
                name: 'Gemini Canvas یا Antigravity',
                url: 'https://gemini.google.com',
                emoji: '🚀',
                what: 'پرامپت رو بده به <b>Gemini Canvas</b> (توی <span class="ltr mono">gemini.google.com</span>) یا <b>Antigravity</b> تا جلوی چشمتون بازی رو بسازه و اجرا کنه!',
                steps: [
                  'احمدرضا <span class="ltr mono">gemini.google.com</span> رو باز می‌کنه و گزینهٔ <b>Canvas</b> رو روشن می‌کنه (یا از Antigravity استفاده می‌کنه).',
                  'پرامپتی که ساختیم رو Paste می‌کنه و ارسال می‌زنه!',
                  'چند ثانیه بعد بازی جلوی چشمتون آماده می‌شه! همونجا با هم بازیش کنین.',
                  'حالا مرحلهٔ جادویی <b>بهترش کن (Iteration)</b>: از جمله‌های پایین یکی رو بگین تا بازی رو دقیقاً همون‌طور که یاسین می‌خواد تغییر بده!',
                  'آخرش فایل HTML بازی رو ذخیره کنین تا همیشه بمونه و به بقیه هم نشون بدین!'
                ],
                tip: 'اگه بازی یه باگ کوچیک داشت، خیلی ساده به ایجنت بگو: «فلان دکمه کار نمی‌کنه، لطفاً درستش کن!» — کارگردان‌ها همیشه تست و اصلاح می‌کنن.'
              });

              const ITERATIONS = [
                'سرعت بازی رو یه کم بیشتر کن و هر ۱۰ امتیاز یه مرحله سخت‌تر بشه!',
                'یه دکمهٔ مکث (Pause) و ۳ تا جون قلبی ❤️❤️❤️ اضافه کن.',
                'وقتی رکورد جدید می‌زنم، کاغذرنگی بریزه و آهنگ پیروزی پخش بشه!',
                'قهرمان رو کمی بزرگ‌تر کن و رنگ پس‌زمینه رو درخشان‌تر کن.'
              ];
              el.append(h('div', { class: 'card' },
                h('h3', { style: 'margin-top:0' }, '🔄 جمله‌های آماده برای بهتر کردن بازی (کلیک کن کپی شه)'),
                ITERATIONS.map((it) => h('div', { class: 'ch13-testq' },
                  h('span', {}, '«' + it + '»'),
                  kit.btn('📋 کپی', () => copyText(it, kit, 'دستور تغییر کپی شد!'), 'ghost small')
                ))
              ));

              el.append(h('div', { class: 'card row center', style: 'justify-content:space-between;margin-top:14px;border-color:var(--good)' },
                h('div', {},
                  h('b', {}, '🔬 می‌خوای همین‌جا داخل اپ بازی زنده بسازی و اجرا کنی؟'),
                  h('div', { class: 'small muted' }, 'توی استودیو کدنویسی و بازی‌ساز می‌تونی بازی خودت رو زنده تنظیم، اجرا و تست کنی!')
                ),
                h('a', { class: 'btn good', href: '#/studio/code' }, '🔬 ساخت بازی زنده و اجرای ایجنت در استودیو')
              ));
              el.append(h('div', { class: 'ch13-director pop-in' },
                kit.mascot({ size: 105, mood: 'love', wave: true }),
                h('h2', { style: 'margin:6px 0' }, '🎬 تو الان کارگردان یه هوش مصنوعی شدی!'),
                h('p', {}, 'یاسین جان! دیگه فقط کاربر نیستی — هم مدل بینایی ساختی، هم ربات چت طراحی کردی، هم به یه ایجنت دستور ساخت بازی دادی! 🌟'),
                kit.btn('🎉 بزن بریم جشن!', () => { kit.sound('win'); kit.confetti(140); }, 'primary')
              ));
              kit.teacher(el, 'توی Gemini Canvas معمولاً توی ۳۰ ثانیه یه بازی واقعی و قابل بازی ساخته می‌شه. حتماً حداقل ۱ تغییر به پیشنهاد خود یاسین اعمال کنین تا حس «کارگردانی» رو کامل تجربه کنه!');
            },
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '🎬', q: 'وقتی یه ایجنت برامون بازی ساخت ولی سرعتش خیلی کند بود، بهترین کار چیه؟',
                  options: ['پاکش کنیم و بگیم هوش مصنوعی خراب شده', 'بهش بازخورد واضح بدیم (مثلاً «سرعت رو بیشتر کن») تا بهترش کنه', 'صفحهٔ لپ‌تاپ رو تکون بدیم'],
                  answer: 1,
                  explain: 'آفرین کارگردان! ساختن با هوش مصنوعی یعنی تست کردن و قدم‌به‌قدم بهتر کردن (Iteration).',
                  hint: 'مثل قدم ۵ توی دستور پخت هوش مصنوعی!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      }
    ]
  });
})();

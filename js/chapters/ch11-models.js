/* مرحلهٔ ۱۱ — باغ‌وحش مدل‌ها */
(function () {
  const STYLE = `
  /* Filter bar */
  .ch11-filters{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:14px}
  .ch11-progress{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}

  /* Zoo 3D Flip Cards */
  .ch11-zoo{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
  .ch11-card-wrap{perspective:1000px;min-height:305px;cursor:pointer;user-select:none}
  .ch11-card{position:relative;width:100%;height:100%;min-height:305px;transform-style:preserve-3d;transition:transform .6s var(--ease)}
  .ch11-card-wrap.flipped .ch11-card{transform:rotateY(180deg)}
  .ch11-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:var(--radius);
    background:var(--card-solid);border:2px solid var(--card-border);padding:16px;display:flex;flex-direction:column;justify-content:space-between;
    box-shadow:var(--shadow);transition:border-color .2s,box-shadow .2s;overflow:hidden}
  .ch11-card-wrap:hover .ch11-face{border-color:var(--accent)}
  .ch11-card-wrap.seen .ch11-front{border-color:color-mix(in srgb,var(--good) 70%,var(--card-border))}
  .ch11-front{align-items:center;text-align:center;justify-content:center;gap:8px}
  .ch11-creature{font-size:3.5rem;line-height:1.1;transition:transform .3s var(--ease);filter:drop-shadow(0 6px 14px rgba(0,0,0,.25))}
  .ch11-card-wrap:hover .ch11-creature{transform:scale(1.12) rotate(-4deg)}
  .ch11-seen-badge{position:absolute;top:10px;left:10px;font-size:.82rem;background:color-mix(in srgb,var(--good) 24%,transparent);
    border:1px solid var(--good);border-radius:999px;padding:1px 9px;font-weight:800}
  .ch11-back{transform:rotateY(180deg);gap:8px;font-size:.9rem;line-height:1.6;border-color:var(--accent3);overflow-y:auto;
    background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 12%,var(--card-solid)),var(--card-solid))}
  .ch11-back-head{display:flex;align-items:center;gap:8px;font-weight:900;font-size:1rem}

  /* Input -> Output Pipe Animation */
  .ch11-pipe{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;background:var(--chip);
    border:1px solid var(--card-border);border-radius:14px;padding:8px 8px;margin:2px 0;text-align:center;font-size:.82rem}
  .ch11-pipe-node{background:var(--card-solid);border:1px solid var(--card-border);border-radius:10px;padding:5px 6px;font-weight:800;line-height:1.35}
  .ch11-pipe-track{position:relative;width:48px;height:14px;border-radius:999px;background:color-mix(in srgb,var(--accent) 22%,var(--card-solid));
    border:1px solid color-mix(in srgb,var(--accent3) 55%,transparent);overflow:hidden}
  .ch11-pipe-dot{position:absolute;top:2px;right:-10px;width:8px;height:8px;border-radius:50%;background:var(--accent3);
    box-shadow:0 0 8px var(--accent3);animation:ch11flow 1.4s linear infinite}
  .ch11-pipe-dot.d2{animation-delay:.7s;background:var(--warn);box-shadow:0 0 8px var(--warn)}
  @keyframes ch11flow{0%{right:-10px;opacity:.2}20%{opacity:1}80%{opacity:1}100%{right:48px;opacity:.2}}
  .ch11-ex{display:flex;flex-wrap:wrap;gap:5px;margin-top:auto}
  .ch11-ex span{font-size:.78rem;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--accent2) 20%,transparent);
    border:1px solid color-mix(in srgb,var(--accent2) 45%,transparent);font-weight:700}

  /* Lesson 2: Brain Size Lab */
  .ch11-lab{display:grid;grid-template-columns:230px 1fr;gap:18px;align-items:center}
  .ch11-brain-stage{position:relative;display:grid;place-items:center;min-height:220px;border-radius:var(--radius);
    background:radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 72%),var(--card-solid);
    border:1px solid var(--card-border);overflow:hidden;padding:14px;text-align:center}
  .ch11-brain-orb{display:grid;place-items:center;border-radius:50%;transition:width .45s var(--ease),height .45s var(--ease),box-shadow .45s;
    background:radial-gradient(circle at 35% 30%,var(--accent3),var(--accent) 62%,var(--accent2));color:#fff;font-size:2.2rem}
  .ch11-home-tag{margin-top:10px;font-weight:800;font-size:.9rem}
  .ch11-meters{display:grid;gap:10px}
  .ch11-meter-row{display:grid;grid-template-columns:130px 1fr 48px;gap:10px;align-items:center;font-size:.92rem;font-weight:700}
  .ch11-bar{height:13px;border-radius:999px;background:var(--chip);border:1px solid var(--card-border);overflow:hidden}
  .ch11-bar i{display:block;height:100%;border-radius:999px;transition:width .45s var(--ease),background .35s}
  .ch11-scale-box{margin-top:12px;padding:12px 16px;border-radius:16px;background:var(--chip);border:1px solid var(--card-border);
    display:flex;align-items:center;gap:12px;flex-wrap:wrap}

  /* Lesson 2: Fast vs Deep Thinking Demo */
  .ch11-think-box{background:var(--card-solid);border:2px solid var(--card-border);border-radius:var(--radius);padding:16px;margin-top:12px}
  .ch11-thought-chain{display:grid;gap:8px;margin:10px 0}
  .ch11-thought-step{padding:8px 12px;border-radius:12px;background:color-mix(in srgb,var(--accent2) 13%,transparent);
    border:1px dashed color-mix(in srgb,var(--accent2) 45%,transparent);font-size:.94rem}
  .ch11-answer-box{padding:12px 16px;border-radius:14px;font-weight:800;margin-top:10px}
  .ch11-answer-box.fast{background:color-mix(in srgb,var(--bad) 15%,transparent);border:2px solid var(--bad)}
  .ch11-answer-box.deep{background:color-mix(in srgb,var(--good) 16%,transparent);border:2px solid var(--good)}

  /* Lesson 3: Match Game */
  .ch11-hud{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-bottom:14px;
    padding:10px 14px;border-radius:16px;background:var(--card-solid);border:1px solid var(--card-border)}
  .ch11-match-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .ch11-col{display:grid;gap:10px;align-content:start}
  .ch11-col-title{font-weight:900;text-align:center;font-size:.95rem;color:var(--muted);margin-bottom:2px}
  .ch11-mcard{display:flex;align-items:center;gap:10px;text-align:right;width:100%;padding:12px 14px;border-radius:16px;
    background:var(--card-solid);border:2px solid var(--card-border);cursor:pointer;font-weight:700;line-height:1.5;
    transition:transform .16s var(--ease),border-color .2s,background .2s,opacity .3s}
  .ch11-mcard:hover:not(.matched){transform:translateY(-2px);border-color:var(--accent)}
  .ch11-mcard.picked{border-color:var(--accent3);background:color-mix(in srgb,var(--accent3) 18%,var(--card-solid));box-shadow:var(--glow)}
  .ch11-mcard.matched{border-color:var(--good);background:color-mix(in srgb,var(--good) 16%,var(--card-solid));opacity:.68;cursor:default}
  .ch11-mcard.oops{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 16%,var(--card-solid))}
  .ch11-mcard-emoji{font-size:1.75rem;flex:none}

  @media (max-width: 720px){
    .ch11-lab{grid-template-columns:1fr}
    .ch11-meter-row{grid-template-columns:110px 1fr 42px;font-size:.86rem}
    .ch11-match-grid{grid-template-columns:1fr}
  }
  `;
  if (!document.getElementById('css-models')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-models', textContent: STYLE }));
  }

  const ZOO_MODELS = [
    {
      id: 'llm', cat: 'creative', emoji: '🦜', creature: 'طوطی سخنگو', name: 'مدل زبانی (LLM)',
      input: 'متن و سوال 💬', output: 'جواب، داستان، کد ✍️',
      desc: 'میلیاردها کتاب و صفحهٔ وب خونده! می‌تونه باهات گپ بزنه، قصه بگه، ترجمه کنه و حتی کد بنویسه.',
      examples: ['Gemini', 'ChatGPT', 'Claude']
    },
    {
      id: 'image', cat: 'creative', emoji: '🦚', creature: 'طاووس نقاش', name: 'مدل عکس‌ساز',
      input: 'توضیح متنی 📝', output: 'نقاشی و عکس 🖼️',
      desc: 'براش می‌نویسی «گربهٔ فضانورد روی ماه» و از دل نقطه‌های برفکی، یه عکس خفن می‌سازه!',
      examples: ['Nano Banana (Imagen)', 'Midjourney']
    },
    {
      id: 'video', cat: 'creative', emoji: '🎬', creature: 'اختاپوس کارگردان', name: 'مدل فیلم‌ساز',
      input: 'متن یا عکس 📷', output: 'ویدیوی متحرک 🎥',
      desc: 'عین یه کارگردان! کلی عکس پشت‌سرهم (فریم) می‌سازه تا یه فیلم کوتاه با حرکت طبیعی درست بشه.',
      examples: ['Veo (توی Google Flow)', 'Sora']
    },
    {
      id: 'music', cat: 'creative', emoji: '🐳', creature: 'نهنگ آهنگساز', name: 'مدل موسیقی‌ساز',
      input: 'سبک و حال‌وهوا 🎧', output: 'آهنگ و ملودی 🎵',
      desc: 'بهش می‌گی «یه آهنگ شاد برای بازی فضایی بساز» و برات ساز و ریتم و ملودی می‌چینه!',
      examples: ['Lyria']
    },
    {
      id: 'voice', cat: 'senses', emoji: '🦇', creature: 'خفاش خوش‌صدا', name: 'مدل صدا و گفتار',
      input: 'صدا ⇄ متن 🎙️', output: 'متن ⇄ صدای طبیعی 🔊',
      desc: 'هم گوش داره (حرف تو رو می‌نویسه)، هم حنجره (متن رو با صدای طبیعی و بااحساس می‌خونه)!',
      examples: ['Gemini Live', 'Whisper']
    },
    {
      id: 'vision', cat: 'senses', emoji: '🦅', creature: 'عقاب تیزبین', name: 'مدل بینایی و تشخیص',
      input: 'عکس یا دوربین 📷', output: 'اسم و جای چیزها 🔍',
      desc: 'یه عکس می‌بینه و سریع می‌گه: «این یه سگه، کنارش توپه، پشتش درخته!»',
      examples: ['Google Lens', 'YOLO']
    },
    {
      id: 'game', cat: 'science', emoji: '🦊', creature: 'روباه شطرنج‌باز', name: 'مدل بازی‌کن',
      input: 'وضعیت بازی ♟️', output: 'بهترین حرکت 🏆',
      desc: 'میلیون‌ها بار با خودش بازی و تمرین کرده تا استراتژی‌های باورنکردنی توی شطرنج و گو پیدا کنه.',
      examples: ['AlphaGo', 'AlphaZero']
    },
    {
      id: 'science', cat: 'science', emoji: '🦉', creature: 'جغد دانشمند', name: 'مدل علمی (پروتئین)',
      input: 'زنجیرهٔ پروتئین 🧬', output: 'شکل سه‌بعدی 🔬',
      desc: 'شکل سه‌بعدی پروتئین‌های بدن رو حدس می‌زنه تا دانشمندها داروهای جدید بسازن؛ جایزهٔ نوبل ۲۰۲۴ گرفت! 🏆',
      examples: ['AlphaFold']
    },
    {
      id: 'robot', cat: 'world', emoji: '🦾', creature: 'ربات کاربلد', name: 'مغز ربات‌ها',
      input: 'دوربین و حسگر 🤖', output: 'حرکت دست و پا ✋',
      desc: 'فقط روی صفحه نیست! یاد می‌گیره لیوان برداره، راه بره و وسایل رو با دقت جابه‌جا کنه.',
      examples: ['Gemini Robotics', 'Atlas']
    },
    {
      id: 'car', cat: 'world', emoji: '🐆', creature: 'یوزپلنگ راننده', name: 'ماشین خودران',
      input: 'دوربین و رادار 📡', output: 'فرمون و ترمز امن 🚗',
      desc: 'هم‌زمان خیابون، عابرها و چراغ قرمز رو می‌بینه و تصمیم می‌گیره کجا بپیچه یا وایسه.',
      examples: ['Waymo']
    },
    {
      id: 'rec', cat: 'world', emoji: '🐬', creature: 'دلفین باهوش', name: 'مدل پیشنهادهنده',
      input: 'سلیقهٔ قبلی تو ⭐', output: 'پیشنهاد بعدی 📺',
      desc: 'می‌بینه چه ویدیوهایی رو تا آخر دیدی و حدس می‌زنه ویدیو یا آهنگ بعدی که خوشت میاد چیه.',
      examples: ['YouTube', 'Spotify']
    },
    {
      id: 'multi', cat: 'senses', emoji: '🐉', creature: 'اژدهای همه‌کاره', name: 'مدل چندوجهی (همه‌کاره)',
      input: 'متن+عکس+صدا+فیلم 🌈', output: 'جواب‌های جورواجور ✨',
      desc: 'ابرقدرت ترکیبی! هم‌زمان می‌تونه عکست رو ببینه، صدات رو بشنوه، متنت رو بخونه و جوابت رو بده.',
      examples: ['Gemini']
    }
  ];

  App.registerChapter({
    id: 'models', num: 11, color: '#5ad1ff', emoji: '🗂️', cover: 'ch11.jpg',
    title: 'باغ‌وحش مدل‌ها',
    subtitle: 'از طاووس نقاش تا جغد دانشمند — هر هوش مصنوعی چه کاری بلده؟',
    intro: 'داداش خیلیا فکر می‌کنن هوش مصنوعی فقط همون چت‌باته! ولی راستش مهندسای هوش مصنوعی با یه <b>باغ‌وحش بزرگ از مدل‌های تخصصی</b> کار می‌کنن که هر کدوم یه ابرقدرت جدا دارن. بزن بریم ببینیمشون! 🦁🚀',
    lessons: [
      /* ==================== LESSON 1: KINDS ==================== */
      {
        id: 'kinds', emoji: '🦁', title: 'انواع مدل‌ها', desc: 'با ۱۲ تا از معروف‌ترین موجودات باغ‌وحش هوش مصنوعی آشنا شو',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            (el) => {
              el.append(kit.say('خوش اومدی به <b>باغ‌وحش مدل‌های هوش مصنوعی</b>! 🦁 هر مدل مثل یه حیوون باحاله: یه جور <b>غذا (ورودی)</b> می‌خوره و یه جور <b>هنرنمایی (خروجی)</b> تحویل می‌ده.'));
              el.append(kit.say('روی هر کارت کلیک کن تا برگرده و ببینی چه ورودی می‌گیره و چه خروجی می‌سازه! 🤖', { who: 'bip', mood: 'wow' }));
              kit.teacher(el, 'قبل از اینکه روی هر کارت کلیک کنین، اسم حیوون و ایموجیش رو نشون بده و از یاسین بپرس: «حدس می‌زنی این یکی چه کاری بلده؟»');
            },
            (el, ctl) => {
              ctl.wait();
              const seen = new Set();
              const need = 6;
              let unlocked = false;
              let activeCat = 'all';

              const progPill = h('span', { class: 'pill' }, `🔍 دیدی: ${fa(0)} از ${fa(ZOO_MODELS.length)}`);
              const hintPill = h('span', { class: 'muted small' }, `حداقل ${fa(need)} کارت رو برگردون تا ادامه باز بشه!`);
              const grid = h('div', { class: 'ch11-zoo' });

              const cats = [
                ['all', '🌟 همه (' + fa(12) + ')'],
                ['creative', '🎨 خلاقیت و هنر'],
                ['senses', '👁️ حواس و همه‌کاره'],
                ['science', '🧬 بازی و علم'],
                ['world', '🚗 دنیای واقعی']
              ];
              const filterBar = h('div', { class: 'ch11-filters' });

              function renderFilters() {
                filterBar.innerHTML = '';
                cats.forEach(([id, label]) => {
                  const b = kit.btn(label, () => { activeCat = id; renderFilters(); renderCards(); }, activeCat === id ? 'primary small' : 'ghost small');
                  filterBar.append(b);
                });
              }

              function renderCards() {
                grid.innerHTML = '';
                const list = activeCat === 'all' ? ZOO_MODELS : ZOO_MODELS.filter((m) => m.cat === activeCat);
                list.forEach((m) => {
                  const isSeen = seen.has(m.id);
                  const wrap = h('div', { class: 'ch11-card-wrap' + (isSeen ? ' seen' : '') });
                  const badge = h('span', { class: 'ch11-seen-badge', style: isSeen ? '' : 'display:none' }, '✓ دیدی');
                  const front = h('div', { class: 'ch11-face ch11-front' },
                    badge,
                    h('div', { class: 'ch11-creature' }, m.emoji),
                    h('b', { style: 'font-size:1.06rem' }, m.name),
                    h('span', { class: 'tag' }, m.creature),
                    h('small', { class: 'muted' }, '👆 روش بزن تا برگرده')
                  );
                  const pipe = h('div', { class: 'ch11-pipe' },
                    h('div', { class: 'ch11-pipe-node' }, h('div', { class: 'muted', style: 'font-size:.7rem' }, 'ورودی'), m.input),
                    h('div', { class: 'ch11-pipe-track', title: 'پردازش مدل' },
                      h('span', { class: 'ch11-pipe-dot' }),
                      h('span', { class: 'ch11-pipe-dot d2' })),
                    h('div', { class: 'ch11-pipe-node' }, h('div', { class: 'muted', style: 'font-size:.7rem' }, 'خروجی'), m.output)
                  );
                  const back = h('div', { class: 'ch11-face ch11-back' },
                    h('div', { class: 'ch11-back-head' }, h('span', { style: 'font-size:1.4rem' }, m.emoji), h('span', {}, m.name)),
                    pipe,
                    h('div', {}, m.desc),
                    h('div', { class: 'ch11-ex' }, m.examples.map((ex) => h('span', { class: 'ltr' }, ex)))
                  );
                  const card = h('div', { class: 'ch11-card' }, front, back);
                  wrap.append(card);
                  wrap.onclick = () => {
                    wrap.classList.toggle('flipped');
                    kit.sound('pop');
                    if (!seen.has(m.id)) {
                      seen.add(m.id);
                      wrap.classList.add('seen');
                      badge.style.display = '';
                      progPill.textContent = `🔍 دیدی: ${fa(seen.size)} از ${fa(ZOO_MODELS.length)}`;
                      if (seen.size === need && !unlocked) {
                        unlocked = true;
                        kit.sound('good');
                        kit.xp(10, progPill);
                        hintPill.textContent = '🎉 آفرین! ادامه باز شد (می‌تونی بقیه رو هم ببینی!)';
                        progPill.className = 'pill good';
                        ctl.unlock();
                      } else if (seen.size === ZOO_MODELS.length) {
                        kit.sound('win');
                        kit.confetti(80);
                        kit.xp(15, progPill);
                        kit.toast('🏆 ایول! همهٔ ۱۲ موجود باغ‌وحش رو دیدی!');
                      }
                    }
                  };
                  grid.append(wrap);
                });
              }

              renderFilters();
              renderCards();
              el.append(h('div', { class: 'widget' },
                h('div', { class: 'ch11-progress' }, progPill, hintPill),
                filterBar,
                grid
              ));
            },
            (el) => {
              el.append(kit.say('دیدیش؟ جغد دانشمند یعنی <b>AlphaFold</b> اون‌قدر کارش مهم بود که سازنده‌هاش <b>جایزهٔ نوبل شیمی ۲۰۲۴</b> رو بردن! 🏅 یعنی هوش مصنوعی فقط برای بازی و چت نیست؛ داره به علم و پزشکی هم کمک می‌کنه.'));
              kit.tryReal(el, {
                name: 'Gemini همه‌کاره (Multimodal) و Google Lens',
                url: 'https://gemini.google.com',
                emoji: '🐉',
                what: 'بیا قدرت یه مدل <b>همه‌کاره</b> رو واقعی ببینیم! یه عکس بهش نشون می‌دیم و دربارهٔ عکس ازش سوال می‌پرسیم.',
                steps: [
                  'احمدرضا روی لپ‌تاپ خودش <span class="ltr mono">gemini.google.com</span> رو باز می‌کنه.',
                  'عکس یه اسباب‌بازی، نقاشی یا گیاه رو آپلود می‌کنه (یا با Google Lens روی گوشی نگاهش می‌کنه).',
                  'این سوال رو می‌پرسیم: <b>«این عکس چیه؟ یه داستان کوتاه و بامزه ۳ خطی دربارهٔ این شخصیت برای یه پسر ۱۰ ساله بگو!»</b>'
                ],
                tip: 'این ابزار روی حساب احمدرضا اجرا می‌شه. حواستون باشه عکس چهره یا اطلاعات شخصی آپلود نکنین.'
              });
            },
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('ببینم موجودات باغ‌وحش رو خوب شناختی یا نه! سه تا سوال سریع داریم:'));
              kit.quizSet(el, [
                {
                  emoji: '🦉', q: 'کدوم هوش مصنوعی شکل سه‌بعدی پروتئین‌ها رو کشف کرد و جایزهٔ نوبل ۲۰۲۴ گرفت؟',
                  options: ['AlphaFold (مدل علمی)', 'Lyria (مدل موسیقی)', 'Waymo (ماشین خودران)'],
                  answer: 0,
                  explain: 'آفرین! AlphaFold معمای ۵۰ سالهٔ شکل پروتئین‌ها رو حل کرد تا دانشمندها داروهای بهتری بسازن.',
                  hint: 'یادت بیاد کدوم حیوون «جغد دانشمند» بود!'
                },
                {
                  emoji: '🐉', q: 'به مدلی که هم‌زمان متن، عکس، صدا و فیلم رو با هم می‌فهمه چی می‌گن؟',
                  options: ['مدل تک‌کاره', 'مدل چندوجهی (همه‌کاره / Multimodal)', 'مدل ماشین‌حساب'],
                  answer: 1,
                  explain: 'دقیقاً! مثل Gemini که هم می‌خونه، هم می‌بینه، هم می‌شنوه.',
                  hint: 'اژدهای همه‌کاره چند تا حس رو با هم داشت!'
                },
                {
                  emoji: '🎬', q: 'اگه بخوایم یه فیلم کوتاه متحرک از روی متن بسازیم، کدوم مدل به دردمون می‌خوره؟',
                  options: ['مدل فیلم‌ساز مثل Veo در Google Flow', 'مدل پیشنهادهندهٔ YouTube', 'مدل شطرنج‌باز AlphaZero'],
                  answer: 0,
                  explain: 'ایول! مدل‌های فیلم‌ساز مثل Veo از روی توصیف متنی برامون ویدیو می‌سازن.',
                  hint: 'اختاپوس کارگردان توی باغ‌وحش کی بود؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* ==================== LESSON 2: BIG VS SMALL ==================== */
      {
        id: 'big-small', emoji: '⚖️', title: 'مدل بزرگ، مدل کوچیک', desc: 'چرا بعضیا توی گوشی جا می‌شن و بعضیا یه ساختمون پُر از تراشه می‌خوان؟',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            (el) => {
              el.append(kit.say('یادته توی مرحلهٔ مغز مصنوعی گفتیم مدل‌ها یه عالمه <b>پیچ تنظیم (پارامتر)</b> دارن؟ 🎛️ حالا هر چی تعداد این پیچ‌ها بیشتر باشه، مدل <b>بزرگ‌تر</b> می‌شه!'));
              el.append(kit.say('ولی صبر کن یاسین! همیشه بزرگ‌تر به معنی «بهتر برای هر کاری» نیست! بذار با آزمایشگاه اندازهٔ مغز ببینیم چرا. 👇'));
              kit.teacher(el, 'تشبیه خوب برای یاسین: برای رفتن تا سر کوچه و نون خریدن، دوچرخه (مدل کوچیک) خیلی سریع‌تر و راحت‌تر از هواپیما (مدل غول‌پیکر) هست!');
            },
            (el, ctl) => {
              ctl.wait();
              const TIERS = [
                {
                  name: 'مینی‌مدل حسگر ⌚', params: '۱۰ میلیون پیچ', home: '⌚ ساعت هوشمند و حسگرها',
                  orb: 64, icon: '⌚', smarts: 20, speed: 98, privacy: 100, energy: 8,
                  compare: '۱۰ میلیون پیچ ≈ تعداد دانه‌های شن توی یه سطل شن! 🪣',
                  note: 'فقط یه کار خیلی سریع بلده، مثل تشخیص جملهٔ «هی گوگل» یا شمردن قدم‌ها. تقریباً هیچ باتری‌ای مصرف نمی‌کنه!'
                },
                {
                  name: 'مدل توی گوشی (مثل Gemini Nano) 📱', params: '۳ میلیارد پیچ', home: '📱 مستقیم داخل گوشی تو (آفلاین!)',
                  orb: 90, icon: '📱', smarts: 52, speed: 88, privacy: 98, energy: 22,
                  compare: '۳ میلیارد پیچ ≈ همهٔ دانه‌های شن توی یه وان حمام پر! 🛁',
                  note: 'عالی برای خلاصه کردن پیام و کمک‌های سریع بدون اینترنت! چون از گوشی بیرون نمی‌ره، کاملاً خصوصیه 🔒.'
                },
                {
                  name: 'مدل متوسط (لپ‌تاپ قوی) 💻', params: '۳۰ میلیارد پیچ', home: '💻 کامپیوتر قوی خانگی',
                  orb: 116, icon: '💻', smarts: 72, speed: 70, privacy: 80, energy: 45,
                  compare: '۳۰ میلیارد پیچ ≈ دانه‌های شن توی یه استخر بادی بزرگ! 🏊',
                  note: 'داستان‌های خوب می‌نویسه و کدنویسی سبک انجام می‌ده، ولی روی گوشی معمولی جا نمی‌شه.'
                },
                {
                  name: 'مدل بزرگ ابری ☁️', params: '۲۰۰ میلیارد پیچ', home: '🏢 دیتاسنتر (توی ابر اینترنت)',
                  orb: 144, icon: '☁️', smarts: 90, speed: 55, privacy: 45, energy: 78,
                  compare: '۲۰۰ میلیارد پیچ ≈ تعداد کل ستاره‌های کهکشان راه شیری! 🌌',
                  note: 'خیلی باهوشه و کلی زبان و علم بلده! ولی اینترنت می‌خواد و روی سرورهای بزرگ اجرا می‌شه.'
                },
                {
                  name: 'غول ابری دیتاسنتر 🚀', params: 'بیش از ۱ تریلیون پیچ!', home: '🏢⚡ ساختمون بزرگ با هزاران تراشه',
                  orb: 172, icon: '🏢', smarts: 100, speed: 38, privacy: 35, energy: 98,
                  compare: '۱ تریلیون پیچ ≈ ۱۰۰۰ میلیارد! اگه هر ثانیه یه پیچ بشماری، بیشتر از ۳۱ هزار سال طول می‌کشه! ⏳',
                  note: 'استاد مسائل خیلی سخت علمی و برنامه‌نویسی، ولی کلی برق و خنک‌کننده توی دیتاسنتر مصرف می‌کنه!'
                }
              ];

              const visited = new Set([1]);
              let unlocked = false;

              const orb = h('div', { class: 'ch11-brain-orb' }, '📱');
              const homeTag = h('div', { class: 'ch11-home-tag' });
              const titleEl = h('h3', { style: 'margin:0 0 4px' });
              const paramsPill = h('span', { class: 'pill' });
              const noteEl = h('p', { class: 'small', style: 'margin:8px 0 0' });
              const scaleText = h('div', { style: 'flex:1;font-weight:700' });

              function makeMeter(label, colorVar) {
                const fill = h('i', { style: `width:50%;background:var(${colorVar})` });
                const val = h('span', { class: 'small', style: 'text-align:center' }, '۵۰٪');
                const row = h('div', { class: 'ch11-meter-row' }, h('span', {}, label), h('div', { class: 'ch11-bar' }, fill), val);
                return { row, set(v) { fill.style.width = v + '%'; val.textContent = fa(v) + '٪'; } };
              }

              const mSmart = makeMeter('🧠 هوشمندی', '--accent');
              const mSpeed = makeMeter('⚡ سرعت پاسخ', '--good');
              const mPriv = makeMeter('🔒 آفلاین و خصوصی', '--accent3');
              const mEnergy = makeMeter('🔌 مصرف برق/هزینه', '--warn');

              const statusHint = h('div', { class: 'muted small center', style: 'margin-top:8px' }, 'اسلایدر رو تکون بده و حداقل ۳ اندازهٔ مختلف رو ببین!');

              function updateTier(idx) {
                const t = TIERS[idx];
                orb.style.width = t.orb + 'px';
                orb.style.height = t.orb + 'px';
                orb.style.fontSize = Math.round(t.orb * 0.42) + 'px';
                orb.style.boxShadow = `0 0 ${Math.round(t.orb * 0.4)}px color-mix(in srgb, var(--accent) 55%, transparent)`;
                orb.textContent = t.icon;
                homeTag.textContent = t.home;
                titleEl.textContent = t.name;
                paramsPill.textContent = '🎛️ ' + t.params;
                noteEl.textContent = t.note;
                scaleText.textContent = t.compare;
                mSmart.set(t.smarts);
                mSpeed.set(t.speed);
                mPriv.set(t.privacy);
                mEnergy.set(t.energy);

                visited.add(idx);
                if (visited.size >= 3 && !unlocked) {
                  unlocked = true;
                  kit.sound('good');
                  kit.xp(10, statusHint);
                  statusHint.textContent = '✅ عالی! تفاوت مدل کوچیک و بزرگ رو کامل دیدی!';
                  ctl.unlock();
                }
              }

              const sliderHolder = h('div');
              kit.slider(sliderHolder, {
                label: '🎛️ اندازهٔ مدل:',
                min: 0, max: 4, step: 1, value: 1,
                format: (v) => ['خیلی کوچیک', 'گوشی', 'متوسط', 'بزرگ', 'غول ابری'][v],
                onInput: (v) => { kit.sound('tick'); updateTier(v); }
              });
              updateTier(1);

              const lab = h('div', { class: 'ch11-lab' },
                h('div', { class: 'ch11-brain-stage' }, orb, homeTag),
                h('div', {},
                  h('div', { class: 'row', style: 'justify-content:space-between;margin-bottom:8px' }, titleEl, paramsPill),
                  h('div', { class: 'ch11-meters' }, mSmart.row, mSpeed.row, mPriv.row, mEnergy.row),
                  noteEl
                )
              );

              el.append(h('div', { class: 'widget' },
                sliderHolder,
                lab,
                h('div', { class: 'ch11-scale-box' }, h('span', { style: 'font-size:1.7rem' }, '🤯'), scaleText),
                statusHint
              ));
              el.append(h('div', { class: 'note', html: '⚡ <b>نکتهٔ مهم دربارهٔ برق و دیتاسنتر: </b>مدل‌های غول‌پیکر توی ساختمون‌های بزرگی به اسم <b>دیتاسنتر</b> با هزاران تراشهٔ مخصوص کار می‌کنن که کلی برق مصرف می‌کنن و داغ می‌شن! برای همین مهندس‌ها خیلی تلاش می‌کنن مدل‌های کوچیک‌تر و کم‌مصرف‌تر هم بسازن که روی گوشی خودمون کار کنن.' }));
            },
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('یه چیز خفن دیگه هم تازه مد شده: <b>مدل‌های متفکر (Thinking Models)</b>! 🧠 این مدل‌ها قبل از جواب دادن، یه چند ثانیه بیشتر فکر می‌کنن و جوابشون رو چک می‌کنن — درست مثل وقتی تو مشق ریاضی‌ت رو یه بار دیگه چک می‌کنی تا سوتی ندی!'));

              const RIDDLES = [
                {
                  q: '🍓 توی کلمهٔ «توت‌فرنگی» چند تا حرف «ت» هست؟',
                  fastAns: '⚡ جواب سریع (۰.۳ ثانیه): یه دونه «ت» هست! ... اوپس، عجله کردم! 😅',
                  steps: [
                    '🔍 بذار حرف به حرف بشمارم: ت - و - ت - ف - ر - ن - گ - ی',
                    '👆 اولی: «ت» (شد ۱) ... سومی: «ت» (شد ۲)',
                    '✅ یه بار دیگه چک کنم: تـ و تـ فـ ر نـ گـ ی ← دقیقاً ۲ تا «ت»!'
                  ],
                  deepAns: '🧠 جواب عمیق (۲.۵ ثانیه): دقیقاً ۲ تا حرف «ت» توی «توت‌فرنگی» هست! ✅'
                },
                {
                  q: '🐌 یه حلزون هر روز ۳ متر از دیوار بالا میره، شب ۲ متر سر می‌خوره پایین. دیوار ۵ متری رو چند روزه به بالای بالاش می‌رسه؟',
                  fastAns: '⚡ جواب سریع (۰.۳ ثانیه): خب روزی ۱ متر جلو میره، پس ۵ روزه! ... وای صبر کن، اشتباه شد! 🙈',
                  steps: [
                    '📅 روز ۱: میره تا ۳، شب برمی‌گرده روی ۱ متر.',
                    '📅 روز ۲: از ۱ میره تا ۴، شب برمی‌گرده روی ۲ متر.',
                    '📅 روز ۳: از ۲ میره ۳ متر بالا ← می‌رسه به ۵ متر و دیگه به قله رسیده! سر نمی‌خوره!'
                  ],
                  deepAns: '🧠 جواب عمیق (۲.۸ ثانیه): روز سوم به قلهٔ ۵ متری می‌رسه! نه روز پنجم! 🏆'
                },
                {
                  q: '🍕 اگه ۵ تا ربات توی ۵ دقیقه ۵ تا پیتزا بپزن، ۱۰۰ تا ربات توی ۵ دقیقه چند تا پیتزا می‌پزن؟',
                  fastAns: '⚡ جواب سریع (۰.۲ ثانیه): ۵۰۰ تا؟ یا ۱۰۰ دقیقه؟ وای قاطی کردم! 😵‍💫',
                  steps: [
                    '🤖 ۵ تا ربات هم‌زمان کار می‌کنن و توی ۵ دقیقه ۵ تا پیتزا درمیاد.',
                    '💡 یعنی هر ۱ ربات توی ۵ دقیقه، ۱ پیتزا می‌پزه!',
                    '🧮 پس ۱۰۰ تا ربات هم‌زمان توی همون ۵ دقیقه، ۱۰۰ تا پیتزا می‌پزن!'
                  ],
                  deepAns: '🧠 جواب عمیق (۲.۴ ثانیه): ۱۰۰ تا پیتزا! چون هم‌زمان می‌پزن! 🍕✅'
                }
              ];

              let curRiddle = 0, mode = 'fast', triedFast = false, triedDeep = false, unlocked = false;
              let runToken = 0;

              const riddleBtns = h('div', { class: 'row center', style: 'margin-bottom:10px' });
              const qText = h('div', { style: 'font-weight:900;font-size:1.1rem;text-align:center;margin:8px 0' });
              const modeBar = h('div', { class: 'row center', style: 'margin:10px 0' });
              const output = h('div');
              const hint = h('div', { class: 'muted small center', style: 'margin-top:8px' }, 'هر دو حالت «فکر سریع» و «فکر عمیق» رو امتحان کن!');

              function renderPickers() {
                riddleBtns.innerHTML = '';
                RIDDLES.forEach((r, i) => {
                  riddleBtns.append(kit.btn('معمای ' + fa(i + 1), () => { curRiddle = i; renderPickers(); runDemo(mode); }, curRiddle === i ? 'primary small' : 'ghost small'));
                });
                qText.textContent = RIDDLES[curRiddle].q;
              }

              function renderModes() {
                modeBar.innerHTML = '';
                modeBar.append(
                  kit.btn('⚡ فکر سریع', () => { mode = 'fast'; renderModes(); runDemo('fast'); }, mode === 'fast' ? 'warn' : 'ghost'),
                  kit.btn('🧠 فکر عمیق (چک دوباره)', () => { mode = 'deep'; renderModes(); runDemo('deep'); }, mode === 'deep' ? 'good' : 'ghost')
                );
              }

              function checkUnlock() {
                if (triedFast && triedDeep && !unlocked) {
                  unlocked = true;
                  kit.sound('good');
                  kit.xp(10, hint);
                  hint.textContent = '🎉 آفرین! دیدی وقتی هوش مصنوعی بیشتر فکر می‌کنه، توی معماها چقدر دقیق‌تر می‌شه!';
                  ctl.unlock();
                }
              }

              function runDemo(m) {
                const token = ++runToken;
                const r = RIDDLES[curRiddle];
                output.innerHTML = '';
                if (m === 'fast') {
                  triedFast = true;
                  const loading = h('div', { class: 'muted center' }, '⚡ در حال جواب دادن فوری...');
                  output.append(loading);
                  kit.timeout(() => {
                    if (token !== runToken) return;
                    output.innerHTML = '';
                    kit.sound('bad');
                    output.append(
                      h('div', { class: 'ch11-answer-box fast pop-in' }, r.fastAns),
                      kit.say('وای! خواستم تند جواب بدم، گول معما رو خوردم! بذار دکمهٔ «فکر عمیق» رو بزنیم! 😅', { who: 'bip', mood: 'sad' })
                    );
                    checkUnlock();
                  }, 380);
                } else {
                  triedDeep = true;
                  const chain = h('div', { class: 'ch11-thought-chain' },
                    h('div', { class: 'small muted' }, '🧠 بیپ داره توی ذهنش قدم‌به‌قدم چک می‌کنه...'));
                  output.append(chain);
                  r.steps.forEach((st, idx) => {
                    kit.timeout(() => {
                      if (token !== runToken) return;
                      kit.sound('tick');
                      chain.append(h('div', { class: 'ch11-thought-step pop-in' }, st));
                    }, (idx + 1) * 650);
                  });
                  kit.timeout(() => {
                    if (token !== runToken) return;
                    kit.sound('good');
                    output.append(h('div', { class: 'ch11-answer-box deep pop-in' }, r.deepAns));
                    checkUnlock();
                  }, (r.steps.length + 1) * 650);
                }
              }

              renderPickers();
              renderModes();
              el.append(h('div', { class: 'widget' },
                riddleBtns,
                h('div', { class: 'ch11-think-box' }, qText, modeBar, output),
                hint
              ));
              kit.teacher(el, 'اگه Gemini بازه، می‌تونی همین معمای «توت‌فرنگی» یا «حلزون» رو بدی به مدل سریع (Flash) و بعد به مدل متفکر (Thinking) و تفاوتشون رو زنده نشون بدی.');
            },
            (el, ctl) => {
              ctl.wait();
              kit.quizSet(el, [
                {
                  emoji: '📱', q: 'مزیت اصلی یه مدل کوچیک روی خود گوشی (مثل Gemini Nano) چیه؟',
                  options: ['سریع و آفلاینه و حریم خصوصی بیشتری داره', 'از همهٔ مدل‌های دیتاسنتر باهوش‌تره', 'یه ساختمون کامل برق مصرف می‌کنه'],
                  answer: 0,
                  explain: 'دقیقاً! چون مستقیم توی گوشی کار می‌کنه، بدون اینترنت هم جواب می‌ده و حرفات جای دیگه نمی‌ره.',
                  hint: 'اسلایدر رو یادت بیار وقتی روی «گوشی» بود!'
                },
                {
                  emoji: '🧠', q: '«مدل‌های متفکر» (Thinking Models) چطوری توی معماهای سخت بهتر عمل می‌کنن؟',
                  options: ['شانسی یه عدد می‌پرن می‌گن', 'قبل از جواب نهایی، قدم‌به‌قدم فکر می‌کنن و چک می‌کنن', 'اصلاً جواب نمی‌دن'],
                  answer: 1,
                  explain: 'آفرین یاسین! مثل چک کردن دوبارهٔ مشق ریاضی، یه کم بیشتر وقت می‌ذارن ولی دقیق‌تر جواب می‌دن.',
                  hint: 'توی دمو دیدیم قبل از جواب چی نشون داد!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* ==================== LESSON 3: MATCH GAME ==================== */
      {
        id: 'match-game', emoji: '🎯', title: 'بازی جورچین مدل‌ها', desc: '۱۰ تا ماموریت رو بده دست مدل درستش و رکورد بزن!',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            (el) => {
              el.append(kit.say('حالا وقت یه <b>مسابقهٔ باحال</b> رسیده! 🎮 ۱۰ تا کار مختلف داریم. تو باید هر کار رو وصل کنی به <b>مدل درستش</b>. استرس نداره — تایمر فقط برای رکورد گرفتن خودمونه!'));
              el.append(kit.say('اگه چند تا پشت سر هم درست وصل کنی، <b>کمبو 🔥</b> می‌گیری و امتیازت دو برابر می‌شه! آماده‌ای؟', { who: 'bip', mood: 'love' }));
            },
            (el, ctl) => {
              ctl.wait();
              const ROUNDS = [
                [
                  { id: 'poem', taskEmoji: '✍️', task: 'یه شعر بامزه دربارهٔ گربهٔ فضانورد بنویس', modelEmoji: '🦜', model: 'مدل زبانی (LLM)' },
                  { id: 'pic', taskEmoji: '🎨', task: 'یه عکس کارتونی از دایناسور آشپز بساز', modelEmoji: '🦚', model: 'مدل عکس‌ساز (Imagen)' },
                  { id: 'vid', taskEmoji: '🎬', task: 'یه ویدیوی ۸ ثانیه‌ای از موشک فضایی بساز', modelEmoji: '🎥', model: 'مدل فیلم‌ساز (Veo)' },
                  { id: 'song', taskEmoji: '🎵', task: 'یه آهنگ شاد برای بازی ویدیویی بساز', modelEmoji: '🐳', model: 'مدل موسیقی‌ساز (Lyria)' },
                  { id: 'bird', taskEmoji: '🐦', task: 'از روی عکس بگو این پرنده چیه', modelEmoji: '🦅', model: 'مدل بینایی و تشخیص' }
                ],
                [
                  { id: 'chess', taskEmoji: '♟️', task: 'توی شطرنج قهرمان جهان رو ببر', modelEmoji: '🦊', model: 'مدل بازی‌کن (AlphaZero)' },
                  { id: 'prot', taskEmoji: '🧬', task: 'شکل سه‌بعدی یه پروتئین رو کشف کن', modelEmoji: '🦉', model: 'مدل دانشمند (AlphaFold)' },
                  { id: 'drive', taskEmoji: '🚗', task: 'یه ماشین رو امن توی خیابون برون', modelEmoji: '🐆', model: 'ماشین خودران (Waymo)' },
                  { id: 'rec', taskEmoji: '📺', task: 'ویدیوی بعدی که خوشت میاد رو پیشنهاد بده', modelEmoji: '🐬', model: 'مدل پیشنهادهنده' },
                  { id: 'trans', taskEmoji: '🌐', task: 'یه داستان انگلیسی رو به فارسی ترجمه کن', modelEmoji: '🦜', model: 'مدل زبانی (LLM)' }
                ]
              ];

              const wrap = h('div', { class: 'widget' });
              el.append(wrap);

              let round = 0, score = 0, combo = 0, bestCombo = 0, totalMatched = 0, seconds = 0;
              let pickedTask = null, pickedModel = null, finished = false, unlocked = false;

              const scoreEl = h('span', { class: 'pill' });
              const comboEl = h('span', { class: 'pill' });
              const timeEl = h('span', { class: 'pill' });
              const progEl = h('span', { class: 'pill' });
              const fbEl = h('div', { style: 'min-height:36px;margin-top:12px' });
              const board = h('div');

              function updateHud() {
                scoreEl.textContent = `⚡ امتیاز: ${fa(score)}`;
                comboEl.textContent = combo >= 2 ? `🔥 کمبو ×${fa(combo)}` : `🎯 کمبو: ${fa(combo)}`;
                comboEl.className = combo >= 2 ? 'pill good' : 'pill';
                const m = Math.floor(seconds / 60), s = seconds % 60;
                timeEl.textContent = `⏱️ ${fa(m)}:${fa(String(s).padStart(2, '0'))}`;
                progEl.textContent = `مرحله ${fa(round + 1)} از ${fa(ROUNDS.length)} • ${fa(totalMatched)}/${fa(10)}`;
              }

              kit.interval(() => {
                if (!finished) { seconds++; updateHud(); }
              }, 1000);

              function startGame() {
                round = 0; score = 0; combo = 0; bestCombo = 0; totalMatched = 0; seconds = 0; finished = false;
                fbEl.innerHTML = '';
                renderRound();
              }

              function renderRound() {
                pickedTask = null; pickedModel = null;
                const pairs = ROUNDS[round];
                const tasks = kit.shuffle(pairs);
                const models = kit.shuffle(pairs);
                const matchedIds = new Set();
                const taskBtns = {}, modelBtns = {};

                const colTasks = h('div', { class: 'ch11-col' }, h('div', { class: 'ch11-col-title' }, '📋 ماموریت (اول یکی انتخاب کن)'));
                const colModels = h('div', { class: 'ch11-col' }, h('div', { class: 'ch11-col-title' }, '🦁 مدل مناسبش'));

                function tryMatch() {
                  if (!pickedTask || !pickedModel) return;
                  const tId = pickedTask, mId = pickedModel;
                  const tb = taskBtns[tId], mb = modelBtns[mId];
                  pickedTask = null; pickedModel = null;
                  tb.classList.remove('picked'); mb.classList.remove('picked');

                  if (tId === mId) {
                    matchedIds.add(tId);
                    totalMatched++;
                    combo++;
                    bestCombo = Math.max(bestCombo, combo);
                    const pts = 10 + (combo >= 2 ? (combo - 1) * 5 : 0);
                    score += pts;
                    tb.classList.add('matched'); mb.classList.add('matched');
                    kit.sound(combo >= 3 ? 'magic' : 'good');
                    kit.xp(5, mb);
                    fbEl.innerHTML = '';
                    fbEl.append(h('div', { class: 'note good pop-in', style: 'margin:0' },
                      `✅ آفرین! +${fa(pts)} امتیاز` + (combo >= 2 ? ` (🔥 ${fa(combo)} تا پشت سر هم!)` : '')));
                    updateHud();

                    if (matchedIds.size === pairs.length) {
                      if (round < ROUNDS.length - 1) {
                        round++;
                        kit.timeout(() => {
                          kit.sound('whoosh');
                          kit.toast('🚀 دور اول عالی بود! بریم سراغ ۵ ماموریت بعدی!');
                          renderRound();
                        }, 850);
                      } else {
                        finished = true;
                        const prevBest = kit.store.get('ch11_matchBest', 0);
                        if (score > prevBest) kit.store.set('ch11_matchBest', score);
                        kit.sound('win');
                        kit.confetti(130);
                        board.innerHTML = '';
                        board.append(h('div', { class: 'card center pop-in', style: 'border:2px solid var(--good)' },
                          kit.mascot({ size: 100, mood: 'love', wave: true }),
                          h('h3', {}, '🏆 ایول یاسین! همهٔ ۱۰ ماموریت رو جفت کردی!'),
                          h('div', { class: 'row center', style: 'margin:10px 0' },
                            h('span', { class: 'pill good' }, `⚡ امتیاز کل: ${fa(score)}`),
                            h('span', { class: 'pill' }, `🔥 بهترین کمبو: ×${fa(bestCombo)}`),
                            h('span', { class: 'pill' }, `🏆 رکورد تو: ${fa(Math.max(score, prevBest))}`)
                          ),
                          kit.btn('🔄 بازی دوباره برای رکورد بهتر', startGame, 'ghost')
                        ));
                        if (!unlocked) { unlocked = true; ctl.unlock(); }
                      }
                    }
                  } else {
                    combo = 0;
                    tb.classList.add('oops', 'shake'); mb.classList.add('oops', 'shake');
                    kit.sound('bad');
                    kit.timeout(() => { tb.classList.remove('oops', 'shake'); mb.classList.remove('oops', 'shake'); }, 520);
                    fbEl.innerHTML = '';
                    fbEl.append(h('div', { class: 'note bad pop-in', style: 'margin:0' }, '😅 نه دقیقاً! ببین این کار به چی نیاز داره: متن، عکس، فیلم، صدا، بازی، علم یا رانندگی؟'));
                    updateHud();
                  }
                }

                tasks.forEach((p) => {
                  const b = h('button', { class: 'ch11-mcard' },
                    h('span', { class: 'ch11-mcard-emoji' }, p.taskEmoji),
                    h('span', {}, p.task));
                  b.onclick = () => {
                    if (matchedIds.has(p.id)) return;
                    kit.sound('click');
                    Object.values(taskBtns).forEach((x) => x.classList.remove('picked'));
                    pickedTask = p.id; b.classList.add('picked');
                    tryMatch();
                  };
                  taskBtns[p.id] = b; colTasks.append(b);
                });

                models.forEach((p) => {
                  const b = h('button', { class: 'ch11-mcard' },
                    h('span', { class: 'ch11-mcard-emoji' }, p.modelEmoji),
                    h('span', {}, p.model));
                  b.onclick = () => {
                    if (matchedIds.has(p.id)) return;
                    kit.sound('click');
                    Object.values(modelBtns).forEach((x) => x.classList.remove('picked'));
                    pickedModel = p.id; b.classList.add('picked');
                    tryMatch();
                  };
                  modelBtns[p.id] = b; colModels.append(b);
                });

                board.innerHTML = '';
                board.append(h('div', { class: 'ch11-match-grid pop-in' }, colTasks, colModels));
                updateHud();
              }

              wrap.append(
                h('div', { class: 'ch11-hud' }, progEl, scoreEl, comboEl, timeEl),
                board,
                fbEl
              );
              startGame();
              kit.teacher(el, 'بذار یاسین ماموریت رو بلند بخونه و خودش بگه کدوم مدل باید انجامش بده. روی گوشی، ماموریت‌ها بالا و مدل‌ها پایین نشون داده می‌شن.');
            },
            (el) => {
              el.append(kit.say('دمت گرم یاسین! 🌟 الان دیگه مثل یه متخصص واقعی می‌دونی توی باغ‌وحش هوش مصنوعی کدوم مدل به درد چه کاری می‌خوره و فرق مدل کوچیک و بزرگ چیه!'));
            }
          ]);
        }
      }
    ]
  });
})();

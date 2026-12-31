/* مرحلهٔ ۱۴ — آزمون بزرگ و گواهی‌نامه */
(function () {
  const STYLE = `
  /* Game-show Big Quiz */
  .ch14-hud{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:12px 16px;
    border-radius:18px;background:var(--card-solid);border:1px solid var(--card-border);margin-bottom:14px}
  .ch14-lives{font-size:1.3rem;letter-spacing:2px}
  .ch14-qstage{display:grid;grid-template-columns:110px 1fr;gap:16px;align-items:center;padding:18px;border-radius:var(--radius);
    background:var(--card-solid);border:2px solid var(--card-border);box-shadow:var(--shadow)}
  .ch14-bip-col{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
  .ch14-qbadge{display:inline-flex;align-items:center;gap:6px;font-size:.82rem;font-weight:800;padding:3px 11px;border-radius:999px;
    background:color-mix(in srgb,var(--accent2) 22%,transparent);border:1px solid color-mix(in srgb,var(--accent2) 50%,transparent);margin-bottom:8px}
  .ch14-visual{font-size:clamp(2.2rem,5vw,3.1rem);text-align:center;padding:12px;border-radius:16px;margin:8px 0 12px;
    background:color-mix(in srgb,var(--accent) 12%,var(--chip));border:1px dashed color-mix(in srgb,var(--accent) 45%,transparent);letter-spacing:4px}
  .ch14-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:12px}
  .ch14-opt{text-align:right;padding:13px 16px;border-radius:16px;background:var(--chip);border:2px solid var(--card-border);
    cursor:pointer;font-weight:700;line-height:1.65;transition:transform .15s var(--ease),border-color .2s,background .2s}
  .ch14-opt:hover:not([disabled]){transform:translateY(-2px);border-color:var(--accent)}
  .ch14-opt.right{border-color:var(--good);background:color-mix(in srgb,var(--good) 24%,transparent)}
  .ch14-opt.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 16%,transparent);opacity:.72}
  .ch14-compare{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0}
  .ch14-cmp-card{padding:16px;border-radius:18px;background:var(--card-solid);border:2px solid var(--card-border)}
  .ch14-cmp-card.now{border-color:var(--good);background:color-mix(in srgb,var(--good) 10%,var(--card-solid))}

  /* Certificate Studio */
  .ch14-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-bottom:18px}
  .ch14-cert-outer{position:relative;max-width:860px;margin:0 auto;padding:16px;border-radius:26px;
    background:linear-gradient(135deg,#ffd166,#ff9f1c 35%,#ffe89c 55%,#d49b24);box-shadow:0 22px 60px rgba(0,0,0,.4)}
  .ch14-cert{position:relative;background:#fffdf6;color:#211a36;border-radius:18px;padding:clamp(22px,4vw,44px) clamp(18px,4vw,48px);
    border:3px solid #c99220;outline:2px dashed #e2b84a;outline-offset:-12px;text-align:center;overflow:hidden}
  .ch14-cert::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.08;
    background:radial-gradient(circle at 20% 20%,#ffd166 0,transparent 42%),radial-gradient(circle at 80% 80%,#5b8cff 0,transparent 45%)}
  .ch14-corner{position:absolute;width:54px;height:54px;pointer-events:none;opacity:.85}
  .ch14-c-tl{top:16px;left:16px}.ch14-c-tr{top:16px;right:16px;transform:scaleX(-1)}
  .ch14-c-bl{bottom:16px;left:16px;transform:scaleY(-1)}.ch14-c-br{bottom:16px;right:16px;transform:scale(-1,-1)}
  .ch14-cert-kicker{font-size:.9rem;font-weight:800;color:#996515;letter-spacing:.5px}
  .ch14-cert-title{font-size:clamp(1.55rem,3.6vw,2.4rem);font-weight:900;color:#1e1638;margin:4px 0 8px}
  .ch14-cert-name{display:inline-block;font-size:clamp(2rem,5vw,3.2rem);font-weight:900;color:#b87400;
    padding:4px 32px;margin:8px 0 12px;border-bottom:3px double #d49b24;line-height:1.35}
  .ch14-cert-body{max-width:600px;margin:0 auto 18px;font-size:1.05rem;line-height:1.95;color:#33284f}
  .ch14-cert-stats{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:14px 0 22px}
  .ch14-cert-stat{padding:6px 14px;border-radius:999px;background:#fff5d6;border:1.5px solid #e0b23d;color:#4a3408;font-weight:800;font-size:.92rem}
  .ch14-cert-foot{display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:center;margin-top:20px;padding-top:16px;border-top:1.5px solid #ecd693}
  .ch14-sig-name{font-size:1.35rem;font-weight:900;color:#2c2250;margin-top:4px}
  .ch14-sig-line{width:140px;height:2px;background:#c99220;margin:4px auto}
  .ch14-seal{width:96px;height:96px;margin:0 auto;filter:drop-shadow(0 6px 12px rgba(180,120,10,.35))}

  @media (max-width: 720px){
    .ch14-qstage{grid-template-columns:1fr;text-align:center}
    .ch14-compare{grid-template-columns:1fr}
    .ch14-cert-foot{grid-template-columns:1fr;gap:14px}
  }
  @media print {
    body.ch14-cert-page * { visibility: hidden !important; }
    body.ch14-cert-page .ch14-cert-outer, body.ch14-cert-page .ch14-cert-outer * { visibility: visible !important; }
    body.ch14-cert-page .ch14-cert-outer {
      position: fixed !important; top: 10mm !important; left: 10mm !important; right: 10mm !important; bottom: auto !important;
      margin: 0 !important; max-width: none !important; box-shadow: none !important;
      -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
    }
    body.ch14-cert-page .ch14-cert { width: 100% !important; }
  }
  `;
  if (!document.getElementById('css-final')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-final', textContent: STYLE }));
  }

  const QUESTIONS = [
    {
      ch: 'مرحله ۱ • کامپیوتر', type: '🎯 چهارگزینه‌ای',
      q: 'هر کامپیوتر توی دنیا سه تا کار اصلی رو به ترتیب انجام می‌ده. کدوم درسته؟',
      visual: '⌨️  ⬅️  ⚙️  ⬅️  🖥️',
      options: ['ورودی ← پردازش ← خروجی', 'خروجی ← خوابیدن ← ورودی', 'نقاشی ← پختن ← پرواز'],
      answer: 0,
      explain: 'آفرین! از ماشین‌حساب تا گوشی هوشمند، همه ورودی می‌گیرن، پردازش می‌کنن و خروجی می‌دن.'
    },
    {
      ch: 'مرحله ۱ • کامپیوتر', type: '🖼️ سوال تصویری',
      q: 'توی دنیای کامپیوترها، این لامپ‌های خاموش و روشن نشونهٔ چیه؟',
      visual: '⚫ 💡 ⚫ 💡 💡 ⚫',
      options: ['کد دودویی (صفر و یک)', 'چراغ‌راهنمایی خیابون', 'رنگین‌کمون'],
      answer: 0,
      explain: 'دقیقاً! کامپیوتر همهٔ حرف‌ها، عکس‌ها و صداها رو با صفر (خاموش) و یک (روشن) ذخیره می‌کنه.'
    },
    {
      ch: 'مرحله ۱ • الگوریتم', type: '✅❌ درست یا غلط',
      q: 'درست یا غلط؟ «الگوریتم یعنی یه دستورالعمل دقیق و قدم‌به‌قدم که حتی یه رباتِ حرف‌گوش‌کن هم بتونه دقیق اجراش کنه.»',
      options: ['✅ درسته!', '❌ غلطه!'],
      answer: 0,
      explain: 'صددرصد درسته! یادته ربات ساندویچ‌ساز اگه دقیق نمی‌گفتی نون رو باز کن، کره رو می‌مالید روی نایلون!'
    },
    {
      ch: 'مرحله ۲ • هوش مصنوعی', type: '🎯 چهارگزینه‌ای',
      q: 'فرق اصلی برنامهٔ معمولی با هوش مصنوعی چیه؟',
      options: [
        'برنامهٔ معمولی فقط قانون‌های ثابت رو اجرا می‌کنه، ولی هوش مصنوعی از روی مثال‌ها یاد می‌گیره',
        'هوش مصنوعی توی فضا زندگی می‌کنه',
        'برنامهٔ معمولی برق نمی‌خواد'
      ],
      answer: 0,
      explain: 'ایول! برای تشخیص گربه از سگ نمی‌شه هزار تا قانون ثابت نوشت، پس به هوش مصنوعی هزاران عکس مثال نشون می‌دیم.'
    },
    {
      ch: 'مرحله ۲ • افسانه‌ها', type: '✅❌ درست یا غلط',
      q: 'درست یا غلط؟ «هوش مصنوعی واقعاً زنده است، احساسات داره و اگه بهش سلام نکنیم ناراحت می‌شه.»',
      options: ['✅ درسته!', '❌ غلطه!'],
      answer: 1,
      explain: 'آفرین کارآگاه! هوش مصنوعی فقط ریاضی و کده؛ زنده نیست و احساس واقعی نداره (هرچند مودب بودن همیشه قشنگه!).'
    },
    {
      ch: 'مرحله ۳ • یادگیری', type: '🖼️ سوال تصویری',
      q: 'رباتی که هر وقت به کوکی می‌رسه امتیاز می‌گیره و هر وقت می‌خوره به دیوار امتیاز کم می‌کنه، با کدوم روش یاد می‌گیره؟',
      visual: '🤖 ➡️ 🧱 (-۱)   |   🤖 ➡️ 🍪 (+۱۰)',
      options: ['یادگیری تقویتی (پاداش و جریمه)', 'یادگیری با نقاشی کشیدن', 'حفظ کردن دیکشنری'],
      answer: 0,
      explain: 'دقیقاً! مثل تربیت یه توله‌سگ با تشویقی — بهش می‌گن یادگیری تقویتی (Reinforcement Learning).'
    },
    {
      ch: 'مرحله ۳ • داده‌ها', type: '🎯 چهارگزینه‌ای',
      q: 'اگه به یه هوش مصنوعی فقط عکس سیب‌های قرمز نشون بدیم، وقتی یه سیب سبز ببینه چی می‌شه؟',
      options: ['شاید نفهمه سیبه، چون داده‌های آموزشیش یک‌طرفه و ناقص بودن!', 'حتماً رنگش رو قرمز می‌کنه', 'هیچ فرقی نمی‌کنه'],
      answer: 0,
      explain: 'درسته! دادهٔ بد یا ناقص باعث «سوگیری» (Bias) می‌شه؛ هر چی مثال‌ها متنوع‌تر باشن، مدل باهوش‌تر می‌شه.'
    },
    {
      ch: 'مرحله ۳ • حفظ vs فهمیدن', type: '🎯 چهارگزینه‌ای',
      q: 'اگه یه هوش مصنوعی فقط عکس‌های تمرین رو بدون فهمیدنِ الگو حفظ کنه و توی عکس‌های جدید سوتی بده، به این مشکل چی می‌گن؟',
      options: ['بیش‌برازش (Overfitting — حفظ کردن به جای فهمیدن)', 'توربو شارژ', 'بیدار شدن ربات'],
      answer: 0,
      explain: 'آفرین! برای همین همیشه با عکس‌های جدید (دادهٔ تست) امتحانش می‌کنیم.'
    },
    {
      ch: 'مرحله ۴ • مغز مصنوعی', type: '🖼️ سوال تصویری',
      q: 'وقتی شبکهٔ عصبی در حال «آموزش دیدن» هست، داخل مغزش دقیقاً چه اتفاقی می‌افته؟',
      visual: '🎛️ 🎚️ 🎛️  ➡️  تنظیمِ هزاران پیچ!',
      options: ['وزن‌ها و پیچ‌های تنظیمش رو کم‌کم عوض می‌کنه تا خطاش کمتر شه', 'توش آب می‌ریزن تا رشد کنه', 'حروف الفبا رو پاک می‌کنه'],
      answer: 0,
      explain: 'ایول! یادگیری شبکهٔ عصبی یعنی چرخوندن پیچ‌های تنظیم (وزن‌ها/پارامترها) تا جواب‌ها دقیق‌تر بشن.'
    },
    {
      ch: 'مرحله ۵ • بینایی', type: '🔢 کدوم اول میاد؟',
      q: 'یه هوش مصنوعی بینایی وقتی می‌خواد چهرهٔ یه گربه رو توی عکس بشناسه، به چه ترتیبی می‌بینه؟',
      options: [
        'اول پیکسل‌ها و خط‌ها ← بعد شکل‌های ساده (مثلث گوش) ← آخرش کل گربه! 🐱',
        'اول اسم گربه رو می‌پرسه ← بعد پیکسل می‌سازه',
        'همه‌چی رو سیاه‌سفید پاک می‌کنه'
      ],
      answer: 0,
      explain: 'آفرین تیزبین! لایه‌های اول خط و لبه رو می‌بینن و لایه‌های آخر از ترکیبشون صورت و گربه رو می‌فهمن.'
    },
    {
      ch: 'مرحله ۶ • زبان', type: '🎯 چهارگزینه‌ای',
      q: 'مدل‌های زبانی قبل از اینکه جملهٔ ما رو بفهمن، متن رو به تکه‌های کوچیک به چه اسمی می‌شکنن؟',
      options: ['توکن (Token)', 'آجر (Brick)', 'پیتزا (Pizza)'],
      answer: 0,
      explain: 'دقیقاً! متن به «توکن» تبدیل می‌شه و بعد هر توکن تبدیل به عدد می‌شه تا کامپیوتر بفهمه.'
    },
    {
      ch: 'مرحله ۷ • ساخت متن', type: '🎯 چهارگزینه‌ای',
      q: 'وقتی یه چت‌بات هوش مصنوعی با اعتمادبه‌نفس کامل یه اطلاعات غلط از خودش درمیاره، بهش چی می‌گن؟',
      options: ['توهم هوش مصنوعی (Hallucination)', 'آپدیت طلایی', 'رمز مخفی'],
      answer: 0,
      explain: 'درسته! چون مدل زبانی کلمهٔ بعدی رو حدس می‌زنه، گاهی چیزهای غلط می‌سازه؛ پس همیشه باید چک کنیم!'
    },
    {
      ch: 'مرحله ۸ • عکس و فیلم', type: '🖼️ سوال تصویری',
      q: 'مدل‌های عکس‌ساز جدید چطوری یه نقاشی رو می‌سازن؟',
      visual: '📺 برفک ⬅️ 🌫️ مبهم ⬅️ 🐱🚀 عکس واضح!',
      options: ['از برفک (نویز) شروع می‌کنن و قدم‌به‌قدم تمیزش می‌کنن (انتشار / Diffusion)', 'یه آدم پشت صفحه تندتند نقاشی می‌کشه', 'از اینترنت کپی می‌کنن'],
      answer: 0,
      explain: 'ایول هنرمند! به این روش باحال می‌گن «انتشار» یا Diffusion.'
    },
    {
      ch: 'مرحله ۸ • فیلم', type: '✅❌ درست یا غلط',
      q: 'درست یا غلط؟ «ویدیو در واقع یه عالمه عکس (فریم) هست که خیلی سریع پشت سر هم نشون داده می‌شن، مثل دفترچهٔ ورق‌زدنی (Flipbook)!»',
      options: ['✅ درسته!', '❌ غلطه!'],
      answer: 0,
      explain: 'آفرین! هر ثانیه ویدیو معمولاً ۲۴ یا ۳۰ تا عکس پشت سر همه!'
    },
    {
      ch: 'مرحله ۹ • کدنویسی', type: '🎯 چهارگزینه‌ای',
      q: 'اگه توی یه برنامه اشتباهی وجود داشته باشه که باعث شه درست کار نکنه، برنامه‌نویس‌ها به اون اشتباه چی می‌گن؟',
      options: ['باگ (Bug — سوسک! 🐞)', 'گنج (Treasure)', 'استیکر'],
      answer: 0,
      explain: 'درسته! پیدا کردن و درست کردنش رو هم می‌گن «دیباگ کردن» (Debugging).'
    },
    {
      ch: 'مرحله ۱۰ • ایجنت‌ها', type: '🔢 کدوم اول میاد؟',
      q: 'یه «ایجنت هوش مصنوعی» (AI Agent) چرخهٔ کارش چجوریه؟',
      visual: '🤔 ⬅️ 🛠️ ⬅️ 🔍',
      options: ['فکر کن ← با ابزار عمل کن ← نتیجه رو چک کن!', 'فقط یه جمله بگو و بخواب', 'چشم‌بسته همه دکمه‌ها رو بزن'],
      answer: 0,
      explain: 'آفرین! ایجنت می‌تونه از ابزارها (مثل جست‌وجو یا ماشین‌حساب) استفاده کنه و کار خودش رو چک کنه.'
    },
    {
      ch: 'مرحله ۱۱ • باغ‌وحش مدل‌ها', type: '🖼️ سوال تصویری',
      q: 'کدوم جفت کاملاً درسته؟',
      visual: '🦉 AlphaFold = 🧬   |   📱 Gemini Nano = 🔒',
      options: [
        'AlphaFold شکل پروتئین‌ها رو کشف می‌کنه و Gemini Nano روی خود گوشی آفلاین کار می‌کنه',
        'AlphaFold رانندگی می‌کنه و Gemini Nano پیتزا می‌پزه',
        'هر دو فقط بازی شطرنج بلدن'
      ],
      answer: 0,
      explain: 'حافظهٔ فوق‌العاده‌ای داری یاسین! AlphaFold نوبل ۲۰۲۴ گرفت و Gemini Nano کوچیک و آفلاینه.'
    },
    {
      ch: 'مرحله ۱۲ • ایمنی', type: '🛡️ قانون طلایی',
      q: 'کدوم یکی از این چیزها رو نباید هیچ‌وقت به یه هوش مصنوعی آنلاین بدی؟',
      options: [
        'اسم کامل، آدرس خونه، شماره تلفن و رمز عبور',
        'سوال دربارهٔ دایناسورها',
        'ایده برای یه داستان فضایی'
      ],
      answer: 0,
      explain: 'قهرمان ایمنی! اطلاعات شخصی همیشه مثل گنج خصوصی می‌مونن و هیچ‌وقت آنلاین داده نمی‌شن.'
    },
    {
      ch: 'مرحله ۱۳ • ساخت هوش مصنوعی', type: '🔢 کدوم اول میاد؟',
      q: 'توی دستور پخت ۵ مرحله‌ای ساخت هوش مصنوعی، کدوم کارها باید قبل از «آموزش دادن (Train)» انجام بشن؟',
      options: [
        '۱. مشخص کردن هدف و ۲. جمع کردن داده‌های خوب',
        'اول چاپ کردن گواهی‌نامه',
        'اول خراب کردن وب‌کم'
      ],
      answer: 0,
      explain: 'دقیقاً! بدون هدف مشخص و داده‌های تمیز، مدل هیچی یاد نمی‌گیره.'
    },
    {
      ch: 'مرحله ۱۳ • ساخت ربات', type: '✅❌ درست یا غلط',
      q: 'درست یا غلط؟ «اگه با هوش مصنوعی یه بازی ساختیم و یه چیزیش رو دوست نداشتیم، می‌تونیم بهش بگیم تغییرش بده و بهترش کنه!»',
      options: ['✅ درسته!', '❌ غلطه!'],
      answer: 0,
      explain: 'آفرین کارگردان! تست کردن و بهتر کردن (Iteration) راز ساختن بهترین پروژه‌هاست!'
    }
  ];

  function getPersianDate() {
    try {
      return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
    } catch (e) {
      return new Date().toLocaleDateString('fa-IR');
    }
  }

  function cornerSVG(cls) {
    return `<svg class="ch14-corner ${cls}" viewBox="0 0 60 60" fill="none" aria-hidden="true">
      <path d="M6 54 V14 C6 9 9 6 14 6 H54" stroke="#c99220" stroke-width="3" stroke-linecap="round"/>
      <path d="M14 44 V18 C14 15 15 14 18 14 H44" stroke="#e2b84a" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="14" cy="14" r="3.5" fill="#c99220"/>
      <path d="M24 24 L27 19 L30 24 L35 27 L30 30 L27 35 L24 30 L19 27 Z" fill="#e2b84a"/>
    </svg>`;
  }

  function goldSealSVG() {
    return `<svg class="ch14-seal" viewBox="0 0 110 110" aria-hidden="true">
      <defs>
        <radialGradient id="sealGold" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#fff3b0"/>
          <stop offset="45%" stop-color="#ffd166"/>
          <stop offset="100%" stop-color="#c4820e"/>
        </radialGradient>
      </defs>
      <path d="M40 78 L34 106 L48 98 L55 108 L62 98 L76 106 L70 78 Z" fill="#d97706"/>
      <polygon points="55,6 63,14 74,10 78,21 89,21 89,32 99,36 95,47 103,55 95,63 99,74 89,78 89,89 78,89 74,99 63,95 55,103 47,95 36,99 32,89 21,89 21,78 11,74 15,63 7,55 15,47 11,36 21,32 21,21 32,21 36,10 47,14" fill="url(#sealGold)" stroke="#a86d08" stroke-width="2"/>
      <circle cx="55" cy="55" r="31" fill="none" stroke="#fff3b0" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M55 31 L60 45 L75 45 L63 54 L67 68 L55 59 L43 68 L47 54 L35 45 L50 45 Z" fill="#fff9db" stroke="#a86d08" stroke-width="1.5"/>
      <text x="55" y="80" text-anchor="middle" font-size="11" font-weight="900" fill="#5e3a00">۱۰۰٪ قهرمان</text>
    </svg>`;
  }

  App.registerChapter({
    id: 'final', num: 14, color: '#ffd166', emoji: '🏆', cover: 'ch14.jpg',
    title: 'آزمون بزرگ و گواهی‌نامه',
    subtitle: 'مسابقهٔ قهرمانی از کل سفر + گواهی‌نامهٔ رسمی با اسم یاسین!',
    intro: 'وای یاسین جان! به <b>ایستگاه آخر سفر</b> رسیدیم! 🎉 اول یه مسابقهٔ هیجان‌انگیز ۲۰ سوالی از همهٔ چیزهایی که یاد گرفتی داریم، و بعدش <b>گواهی‌نامهٔ رسمی کارآگاه هوش مصنوعی</b> با اسم خودت و تاریخ امروز! 🏆',
    lessons: [
      /* ==================== LESSON 1: BIG QUIZ ==================== */
      {
        id: 'big-quiz', emoji: '🎯', title: 'آزمون بزرگ قهرمانی', desc: '۲۰ سوال جورواجور از کل سفر + مقایسه با اولین نظرت',
        render(stage, kit) {
          const { h, fa } = kit;
          const prevBest = kit.store.get('finalQuizBest', null);

          kit.flow(stage, [
            (el) => {
              el.append(kit.say('وقت <b>مسابقهٔ بزرگ قهرمانی</b> رسیده یاسین! 🏆 ۲۰ تا سوال بامزه و جورواجور از کل سفرمون آماده کردم. ۳ تا قلب ❤️❤️❤️ داری — ولی نترس! هیچ «گیم‌اوری» نداریم؛ اگه قلبت تموم شه بیپ دوباره پرش می‌کنه تا یاد بگیری و بری جلو!'));
              if (prevBest != null) {
                el.append(h('div', { class: 'note good', html: `🏅 بهترین رکورد قبلی تو توی آزمون بزرگ: <b>${fa(prevBest)} از ${fa(QUESTIONS.length)}</b>! ببینیم می‌تونی رکوردت رو بشکنی؟` }));
              }
              kit.teacher(el, 'این آزمون رو مثل یه مسابقه تلویزیونی اجرا کن! سوال‌ها رو با هیجان بخون و وقتی کمبو می‌زنه تشویقش کن.');
            },
            (el, ctl) => {
              ctl.wait();
              const wrap = h('div', { class: 'widget' });
              el.append(wrap);

              let idx = 0, lives = 3, streak = 0, bestStreak = 0, firstTryRight = 0, score = 0;
              let missedThisQ = false, solvedThisQ = false, unlocked = false;

              const progFill = h('i', { style: 'width:0%' });
              const countEl = h('span', { class: 'pill' });
              const livesEl = h('span', { class: 'ch14-lives' });
              const streakEl = h('span', { class: 'pill' });
              const scoreEl = h('span', { class: 'pill' });
              const body = h('div');

              function updateHud() {
                const pct = Math.round((idx / QUESTIONS.length) * 100);
                progFill.style.width = pct + '%';
                countEl.textContent = `سوال ${fa(Math.min(idx + 1, QUESTIONS.length))} از ${fa(QUESTIONS.length)}`;
                livesEl.textContent = '❤️'.repeat(lives) + '🤍'.repeat(3 - lives);
                streakEl.textContent = streak >= 2 ? `🔥 کمبو ×${fa(streak)}` : `🔥 پشت‌سرهم: ${fa(streak)}`;
                streakEl.className = streak >= 2 ? 'pill good' : 'pill';
                scoreEl.textContent = `⚡ ${fa(score)}`;
              }

              function startQuiz() {
                idx = 0; lives = 3; streak = 0; bestStreak = 0; firstTryRight = 0; score = 0;
                renderQ();
              }

              function renderQ() {
                if (idx >= QUESTIONS.length) { showResult(); return; }
                missedThisQ = false; solvedThisQ = false;
                const q = QUESTIONS[idx];
                updateHud();

                const bipHolder = h('div', { class: 'ch14-bip-col' }, kit.mascot({ size: 84, mood: 'think', float: false }), h('small', { class: 'muted' }, 'بیپ'));
                const fb = h('div', { style: 'margin-top:12px' });
                const nextHolder = h('div', { class: 'row center', style: 'margin-top:12px' });
                const optsBox = h('div', { class: 'ch14-opts' });

                function setBip(mood, msg) {
                  bipHolder.innerHTML = '';
                  bipHolder.append(kit.mascot({ size: 84, mood, wave: mood === 'love', float: false }), h('small', { class: 'muted' }, msg || 'بیپ'));
                }

                q.options.forEach((optText, oIdx) => {
                  const b = h('button', { class: 'ch14-opt' }, optText);
                  b.onclick = () => {
                    if (solvedThisQ) return;
                    if (oIdx === q.answer) {
                      solvedThisQ = true;
                      b.classList.add('right');
                      optsBox.querySelectorAll('button').forEach((x) => { x.disabled = true; });
                      if (!missedThisQ) {
                        firstTryRight++;
                        streak++;
                        bestStreak = Math.max(bestStreak, streak);
                        const pts = 10 + (streak >= 3 ? 5 : 0);
                        score += pts;
                        kit.xp(5, b);
                      } else {
                        score += 5;
                      }
                      kit.sound(streak >= 3 ? 'magic' : 'good');
                      setBip(streak >= 3 ? 'love' : 'wow', streak >= 3 ? 'فوق‌العاده! 🔥' : 'آفرین! ✨');
                      fb.innerHTML = '';
                      fb.append(h('div', { class: 'note good pop-in', style: 'margin:0' }, '✅ ' + q.explain));
                      nextHolder.innerHTML = '';
                      nextHolder.append(kit.btn(idx === QUESTIONS.length - 1 ? 'دیدن نتیجهٔ قهرمانی 🏆' : 'سوال بعدی ←', () => { idx++; renderQ(); }, 'primary big'));
                      updateHud();
                    } else {
                      missedThisQ = true;
                      streak = 0;
                      lives = Math.max(0, lives - 1);
                      b.classList.add('wrong', 'shake');
                      b.disabled = true;
                      kit.sound('bad');
                      setBip('sad', 'دوباره بزن!');
                      if (lives === 0) {
                        lives = 3;
                        fb.innerHTML = '';
                        fb.append(h('div', { class: 'note warn pop-in', style: 'margin:0' }, '💖 هیچ اشکالی نداره قهرمان! اینجا «گیم‌اور» نداریم — بیپ قلب‌هات رو دوباره پر کرد! یه گزینهٔ دیگه رو امتحان کن.'));
                      } else {
                        fb.innerHTML = '';
                        fb.append(h('div', { class: 'note bad pop-in', style: 'margin:0' }, '🤔 نه دقیقاً! یه بار دیگه فکر کن و گزینهٔ درست رو بزن.'));
                      }
                      updateHud();
                    }
                  };
                  optsBox.append(b);
                });

                body.innerHTML = '';
                body.append(h('div', { class: 'ch14-qstage pop-in' },
                  bipHolder,
                  h('div', {},
                    h('div', { class: 'row', style: 'gap:6px;margin-bottom:6px' },
                      h('span', { class: 'ch14-qbadge' }, q.type),
                      h('span', { class: 'tag small' }, q.ch)
                    ),
                    h('div', { style: 'font-weight:900;font-size:1.12rem;line-height:1.7' }, q.q),
                    q.visual ? h('div', { class: 'ch14-visual' }, q.visual) : null,
                    optsBox,
                    fb,
                    nextHolder
                  )
                ));
              }

              function showResult() {
                progFill.style.width = '100%';
                const pct = Math.round((firstTryRight / QUESTIONS.length) * 100);
                const stars = pct >= 85 ? 3 : pct >= 60 ? 2 : 1;
                const oldBest = kit.store.get('finalQuizBest', 0);
                if (firstTryRight > oldBest) kit.store.set('finalQuizBest', firstTryRight);
                kit.sound('win');
                kit.confetti(160);
                body.innerHTML = '';
                body.append(h('div', { class: 'card center pop-in', style: 'border:2px solid var(--warn)' },
                  kit.mascot({ size: 115, mood: 'love', wave: true }),
                  h('div', { style: 'font-size:2.5rem;margin:4px 0' }, '⭐'.repeat(stars) + '☆'.repeat(3 - stars)),
                  h('h2', {}, '🏆 ایول یاسین! آزمون بزرگ قهرمانی تموم شد!'),
                  h('p', { html: `از ${fa(QUESTIONS.length)} سوال، <b>${fa(firstTryRight)} تا</b> رو همون بار اول درست زدی (${fa(pct)}٪)!` }),
                  h('div', { class: 'row center', style: 'margin:12px 0' },
                    h('span', { class: 'pill good' }, `⚡ امتیاز آزمون: ${fa(score)}`),
                    h('span', { class: 'pill' }, `🔥 بهترین کمبو: ×${fa(bestStreak)}`),
                    h('span', { class: 'pill' }, `🏅 بهترین رکورد: ${fa(Math.max(firstTryRight, oldBest))}/${fa(QUESTIONS.length)}`)
                  ),
                  kit.btn('🔄 بازی دوباره برای رکورد ۱۰۰٪', startQuiz, 'ghost')
                ));
                if (!unlocked) { unlocked = true; kit.xp(30, body); ctl.unlock(); }
              }

              wrap.append(
                h('div', { class: 'ch14-hud' }, countEl, livesEl, streakEl, scoreEl),
                h('div', { class: 'progress', style: 'margin-bottom:14px' }, progFill),
                body
              );
              startQuiz();
            },
            (el, ctl) => {
              ctl.wait();
              const firstIdea = kit.store.get('firstIdea', null);
              el.append(kit.say('حالا یه لحظهٔ خیلی قشنگ! 💫 یادته توی <b>درس اولِ اولِ سفر</b> ازت پرسیدم «به نظرت هوش مصنوعی چیه؟» حالا بعد از این همه آزمایش و ساختن، <b>الان به نظرت هوش مصنوعی چیه؟</b>'));

              const NEW_IDEAS = [
                ['🧠', 'برنامه‌ای که با عدد و مثال الگوها رو یاد می‌گیره!'],
                ['🛠️', 'یه ابزار ابرقهرمانی که به آدم‌ها کمک می‌کنه ولی زنده نیست!'],
                ['🎨', 'همکار خلاق برای ساختن متن، عکس، کد و بازی — با حواس‌جمع و ایمنی!'],
                ['🚀', 'دنیایی از مدل‌های مختلف که خودمون هم می‌تونیم بسازیمش!']
              ];

              const customInp = h('input', { type: 'text', placeholder: 'یا جملهٔ قشنگ خودت رو اینجا بنویس...' });
              const cmpBox = h('div');
              let unlocked = false;

              function chooseNew(text) {
                kit.store.set('finalIdea', text);
                kit.sound('magic');
                cmpBox.innerHTML = '';
                cmpBox.append(
                  h('div', { class: 'ch14-compare pop-in' },
                    h('div', { class: 'ch14-cmp-card' },
                      h('div', { class: 'small muted' }, '🕰️ روز اول سفر گفته بودی:'),
                      h('b', { style: 'display:block;margin-top:6px;font-size:1.05rem' }, firstIdea ? `«${firstIdea}»` : 'تازه داشتی قدم اول رو می‌ذاشتی! 🚀')
                    ),
                    h('div', { class: 'ch14-cmp-card now' },
                      h('div', { class: 'small muted' }, '🌟 الان به عنوان کارآگاه هوش مصنوعی می‌گی:'),
                      h('b', { style: 'display:block;margin-top:6px;font-size:1.05rem' }, `«${text}»`)
                    )
                  ),
                  kit.say('ببین چقدر پیشرفت کردی داداش! واقعاً بهت افتخار می‌کنم یاسین جان! ❤️ بریم درس بعدی تا <b>گواهی‌نامهٔ رسمیت</b> رو بگیری!')
                );
                if (!unlocked) { unlocked = true; kit.xp(15, cmpBox); ctl.unlock(); }
              }

              const grid = h('div', { class: 'grid2' }, NEW_IDEAS.map(([em, tx]) => {
                const t = h('div', { class: 'tile' }, h('span', { class: 'big-emoji', style: 'font-size:2rem' }, em), h('b', {}, tx));
                t.onclick = () => {
                  grid.querySelectorAll('.tile').forEach((x) => x.classList.remove('selected'));
                  t.classList.add('selected');
                  chooseNew(tx);
                };
                return t;
              }));

              el.append(h('div', { class: 'widget stack' },
                grid,
                h('div', { class: 'row' },
                  h('div', { style: 'flex:1;min-width:180px' }, customInp),
                  kit.btn('ثبت جملهٔ خودم ✨', () => {
                    const val = customInp.value.trim();
                    if (!val) {
                      kit.sound('bad');
                      cmpBox.innerHTML = '<div class="note warn pop-in">✍️ اول جملهٔ خودت رو توی کادر بنویس یا یکی از ۴ کارت بالا رو انتخاب کن!</div>';
                      kit.toast('اول جملهٔ خودت رو بنویس یا یکی از کارت‌ها رو انتخاب کن!');
                      customInp.focus();
                      return;
                    }
                    chooseNew(val);
                  }, 'primary')
                ),
                cmpBox
              ));
            }
          ], { finishLabel: 'تموم! بریم سراغ گواهی‌نامه 🏆' });
        }
      },

      /* ==================== LESSON 2: CERTIFICATE ==================== */
      {
        id: 'certificate', emoji: '📜', title: 'گواهی‌نامهٔ قهرمانی', desc: 'گواهی‌نامهٔ رسمی قابل چاپ با اسم یاسین و تاریخ شمسی',
        render(stage, kit) {
          const { h, fa } = kit;
          document.body.classList.add('ch14-cert-page');
          kit.onCleanup(() => document.body.classList.remove('ch14-cert-page'));
          kit.flow(stage, [
            (el) => {
              el.append(kit.say('یاسین جان! تبریک می‌گم قهرمان! 🎉🏆 تو از صفر شروع کردی، راز کامپیوتر و مغز مصنوعی و ساخت عکس و کد و ایجنت‌ها رو کشف کردی و اولین هوش مصنوعی خودت رو هم ساختی!'));
              el.append(kit.say('این گواهی‌نامهٔ طلایی مخصوص خودته مهندس! می‌تونی اسمت رو چک کنی و با دکمهٔ چاپ، به صورت PDF ذخیره کنی یا پرینت بگیری! 🏆', { who: 'bip', mood: 'love' }));

              const stats = kit.stats();
              const bestQuiz = kit.store.get('finalQuizBest', null);
              const savedName = kit.store.get('certName', 'یاسین');
              const persianDate = getPersianDate();

              const TITLES = [
                'گواهی‌نامهٔ کارآگاه هوش مصنوعی',
                'گواهی‌نامهٔ مهندس جوان هوش مصنوعی',
                'گواهی‌نامهٔ فرماندهٔ استودیوی هوش مصنوعی'
              ];
              let titleIdx = 0;

              const nameInp = h('input', { type: 'text', value: savedName, placeholder: 'اسم روی گواهی‌نامه...' });
              const titleSel = h('select', {}, TITLES.map((t, i) => h('option', { value: i }, t)));

              const certTitleEl = h('h2', { class: 'ch14-cert-title' }, TITLES[0]);
              const certNameEl = h('div', { class: 'ch14-cert-name' }, savedName);

              kit.listen(nameInp, 'input', () => {
                const v = nameInp.value.trim() || 'یاسین';
                certNameEl.textContent = v;
                kit.store.set('certName', v);
              });
              kit.listen(titleSel, 'change', () => {
                titleIdx = +titleSel.value;
                certTitleEl.textContent = TITLES[titleIdx];
                kit.sound('pop');
              });

              const certInner = h('div', { class: 'ch14-cert', id: 'ch14-cert' },
                h('div', { html: cornerSVG('ch14-c-tl') + cornerSVG('ch14-c-tr') + cornerSVG('ch14-c-bl') + cornerSVG('ch14-c-br') }),
                h('div', { style: 'margin:0 auto 4px' }, kit.mascot({ size: 78, mood: 'love', wave: true, float: false })),
                h('div', { class: 'ch14-cert-kicker' }, '✨ آکادمی هوش مصنوعی یاسین ✨'),
                certTitleEl,
                h('div', { class: 'ch14-cert-body', style: 'margin-bottom:4px' }, 'بدین‌وسیله با افتخار گواهی می‌شود که قهرمان کنجکاو و خلاق'),
                certNameEl,
                h('p', { class: 'ch14-cert-body' },
                  'سفر بزرگ «هوش مصنوعی از صفر تا ساخت» را با هوشیاری، پشتکار و لبخند به پایان رساند و حالا می‌داند کامپیوترها چطور فکر می‌کنند، چطور یاد می‌گیرند، و چطور باید هوشمندانه و امن از هوش مصنوعی استفاده کرد و آن را ساخت! 🚀'
                ),
                h('div', { class: 'ch14-cert-stats' },
                  h('span', { class: 'ch14-cert-stat' }, `⭐ درس‌های کامل‌شده: ${fa(stats.done)} از ${fa(stats.total)}`),
                  h('span', { class: 'ch14-cert-stat' }, `⚡ امتیاز کل: ${fa(stats.xp)}`),
                  bestQuiz != null ? h('span', { class: 'ch14-cert-stat' }, `🏆 رکورد آزمون بزرگ: ${fa(bestQuiz)} از ${fa(QUESTIONS.length)}`) : null
                ),
                h('div', { class: 'ch14-cert-foot' },
                  h('div', {},
                    h('div', { style: 'font-size:.86rem;color:#6c5b8c' }, 'امضای مربی و داداش بزرگ'),
                    h('div', { class: 'ch14-sig-name' }, 'احمدرضا'),
                    h('div', { class: 'ch14-sig-line' })
                  ),
                  h('div', { html: goldSealSVG() }),
                  h('div', {},
                    h('div', { style: 'font-size:.86rem;color:#6c5b8c' }, 'تاریخ صدور'),
                    h('div', { class: 'ch14-sig-name', style: 'font-size:1.1rem' }, persianDate),
                    h('div', { class: 'ch14-sig-line' })
                  )
                )
              );

              const certOuter = h('div', { class: 'ch14-cert-outer pop-in' }, certInner);

              const controls = h('div', { class: 'widget ch14-controls' },
                h('label', { style: 'flex:1;min-width:170px' }, h('b', {}, '✏️ اسم روی گواهی‌نامه:'), nameInp),
                h('label', { style: 'flex:1;min-width:210px' }, h('b', {}, '🏅 عنوان گواهی‌نامه:'), titleSel),
                h('div', { class: 'row' },
                  kit.btn('🖨️ چاپ / ذخیره PDF', () => { kit.sound('click'); window.print(); }, 'primary big'),
                  kit.btn('🎉 جشن دوباره!', () => { kit.sound('win'); kit.confetti(180); }, 'good')
                )
              );

              el.append(controls, certOuter);
              kit.timeout(() => { kit.sound('win'); kit.confetti(160); }, 300);
              kit.teacher(el, 'توی پنجرهٔ چاپ کروم می‌تونی روی «Als PDF speichern» بزنی و گواهی‌نامهٔ یاسین رو با رنگ کامل ذخیره کنی و بفرستی برای خودش و مامان و بابا تا پرینت بگیرن یا قابش کنن! 🏆');
            }
          ], { finishLabel: '🏆 پایان سفر قهرمانی!' });
        }
      }
    ]
  });
})();

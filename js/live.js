/* =========================================================
   آکادمی هوش مصنوعی یاسین — Live Sync Engine + Teacher Cockpit + Student Room (v3)
   - Dual-Transport Sync: BroadcastChannel + localStorage (0ms local)
     & ntfy.sh HTTPS POST + SSE (cross-device Germany <-> Iran)
   - Global Live Overlay for #/show/... and joined student sessions
   - Route #/teacher : اتاق فرمان حرفه‌ای معلم (مخصوص احمدرضا)
   - Route #/join/<roomId> : صفحهٔ اختصاصی گوشی یاسین + نوار واکنش سریع
   ========================================================= */
(function () {
  'use strict';

  const App = window.App;
  const kit = App && App.kit;
  if (!App || !kit) return;

  const LS_STATE_KEY = 'yasinAI.liveState';
  const LS_PKT_KEY = 'yasinAI.livePacket';
  const SS_JOIN_KEY = 'yasinAI.joinedRoom';
  const SS_TIMER_KEY = 'yasinAI.teacherTimer';
  const CHANNEL_NAME = 'yasinAI.live.v3';
  const NTFY_BASE = 'https://ntfy.sh/yasinai_';
  const IS_EMBEDDED = (function () {
    try { return window.self !== window.top; } catch (e) { return true; }
  })();

  const STUDIOS = [
    { id: 'binary', label: '⚡ باینری/CPU', route: '#/studio/binary' },
    { id: 'ml', label: '🧪 ساخت مدل', route: '#/studio/ml' },
    { id: 'neural', label: '🧠 شبکه عصبی', route: '#/studio/neural' },
    { id: 'chatbot', label: '💬 چت‌بات', route: '#/studio/chatbot' },
    { id: 'vision', label: '👁️ بینایی', route: '#/studio/vision' },
    { id: 'code', label: '👨‍💻 بازی‌ساز', route: '#/studio/code' }
  ];

  const REACTIONS = [
    { code: 'gotit', emoji: '🔥', label: 'فهمیدم!' },
    { code: 'question', emoji: '✋', label: 'سوال دارم!' },
    { code: 'again', emoji: '🤔', label: 'یه بار دیگه' },
    { code: 'next', emoji: '⚡', label: 'بریم بعدی!' }
  ];

  const PRESET_BANNERS = [
    'صدات یه لحظه قطع شد 🎤',
    'آفرین دقیقاً درست گفتی! 🔥',
    'بیا یه استراحت ۲ دقیقه‌ای کنیم ☕'
  ];

  const TEACHER_FAQS = [
    {
      q: 'آیا هوش مصنوعی زنده‌ست و احساس داره؟',
      a: 'نه داداش، هوش مصنوعی هیچ احساس، قلب یا آگاهی نداره؛ فقط یه برنامهٔ ریاضی خیلی سریع و باحاله که الگوها رو از روی میلیون‌ها مثال یاد گرفته. حتی وقتی می‌گه «خوشحالم»، داره بهترین کلمهٔ بعدی رو حساب می‌کنه، نه اینکه واقعاً ذوق کنه!'
    },
    {
      q: 'ممکنه از آدما باهوش‌تر شه و دنیا رو بگیره؟',
      a: 'توی کارهای خاص مثل شطرنج یا پیدا کردن الگو خیلی سریع‌تر از ماست، ولی اراده، هدف و تصمیم‌گیریِ واقعی نداره. کلید خاموش و قوانینش همیشه دست مهندس‌ها و آدماست؛ مثل هواپیما که تندتر از ما پرواز می‌کنه ولی خلبانش ماییم!'
    },
    {
      q: 'چرا توی ماینکرفت استک‌ها ۶۴ تایی‌ان؟',
      a: 'چون کامپیوترها همه‌چیز رو با توان‌های ۲ می‌شمارن: ۲، ۴، ۸، ۱۶، ۳۲، ۶۴! ۶۴ دقیقاً ۲ به توان ۶ هست و توی حافظهٔ باینری خیلی تمیز و بهینه جا می‌گیره؛ به خاطر همین هم استک ماینکرفت ۶۴ تاییه، هم رم‌ها ۱۶ یا ۳۲ گیگ‌ان!'
    },
    {
      q: 'اگه برای مشق از هوش مصنوعی کمک بگیرم تقلبه؟',
      a: 'اگه فقط جوابش رو کپی کنی، مغز خودت تمرین نمی‌کنه و به ضرر خودته. ولی اگه ازش بخوای مثل یه معلم برات مرحله‌به‌مرحله توضیح بده یا ازت سوال بپرسه تا خودت حلش کنی، اون‌وقت یه کمک‌خلبان درجه‌یکه!'
    },
    {
      q: 'هوش مصنوعی واقعاً می‌فهمه یا فقط حدس می‌زنه؟',
      a: 'در اصل یه حدس‌زن فوق‌العاده حرفه‌ای بر اساس آمار و الگوهاست! هر چی داده‌های تمرینش بهتر باشه حدس‌هاش دقیق‌تر می‌شه، ولی چون «درک واقعی» مثل انسان نداره، گاهی با اعتمادبه‌نفس کامل اشتباه می‌کنه و باید همیشه خودمون چکش کنیم.'
    },
    {
      q: 'چطور خودمون یه بازی یا اپ واقعی بسازیم؟',
      a: 'دقیقاً از همین استودیوها شروع می‌کنیم: اول ایدهٔ بازی رو روی کاغذ می‌کشیم، بعد با کدهای ساده (HTML و JavaScript) یه نسخهٔ کوچیک و قابل‌بازی می‌سازیم و هر جلسه یه قابلیت جدید بهش اضافه می‌کنیم!'
    }
  ];

  const RESCUE_CARDS = [
    {
      id: 'cam',
      emoji: '📷',
      title: 'دوربین توی تماس مشغوله',
      tip: 'توی تماس تصویری، مرورگر بعضی وقت‌ها اجازه نمی‌ده همزمان از وب‌کم استفاده شه. راحت توی استودیو ۲ روی حالت «نقاشی / شبیه‌ساز» بزن و با ماوس یا لمس، مدل رو آموزش بدین!',
      actions: [{ label: '🧪 رفتن به استودیو ۲ (ساخت مدل)', route: '#/studio/ml' }]
    },
    {
      id: 'tired',
      emoji: '🔋',
      title: 'یاسین خسته شد یا حواسش پرت شد',
      tip: 'یه زنگ تفریح ۲ دقیقه‌ای هیجان‌انگیز بزن! یا یه راند سریع دوئل با داوری بابا بذار، یا یه کلمهٔ رمزی توی «نامهٔ مخفی باینری» براش بفرست تا رمزگشایی کنه.',
      actions: [
        { label: '🏆 دوئل با بابا', route: '#/duel' },
        { label: '✉️ نامهٔ مخفی', route: '#/secret' }
      ]
    },
    {
      id: 'audio',
      emoji: '🎤',
      title: 'صدا قطع شد یا اینترنت لگ زد',
      tip: 'اصلاً نگران نشو! با یه کلیک پیام فوری روی صفحهٔ یاسین بفرست تا بدونه خطت وصله و تا صدا برگرده، یه دقیقه صبر کنه.',
      actions: [{ label: '💬 ارسال فوری «صدات قطع شد 🎤»', banner: 'صدات یه لحظه قطع شد 🎤' }]
    },
    {
      id: 'hardq',
      emoji: '🧠',
      title: 'یه سوال خیلی سخت پرسید',
      tip: 'بهترین جوابِ یه مهندس واقعی اینه: «ایول چه سوال خفنی! منم دقیقش رو الان حفظ نیستم؛ بیا مثل دو تا کارآگاه با هم تستش کنیم و جوابش رو پیدا کنیم!» این کار اعتمادبه‌نفسش رو چند برابر می‌کنه.',
      actions: []
    }
  ];

  const CHECKLIST_ITEMS = [
    { id: 'c1', text: 'پردهٔ نمایش تمیز (#/show) رو توی تب جدا برای اسکرین‌شیر باز کردم' },
    { id: 'c2', text: 'لینک گوشی یاسین رو فرستادم و وضعیت اتصال سبز شد' },
    { id: 'c3', text: 'صدا، تم روشن و اندازهٔ متن (🔍) رو چک کردم' },
    { id: 'c4', text: 'بابا برای داوری بخش دوئل آماده‌ست 🏆' }
  ];

  /* =========================================================
     Scoped Styles (<style id="css-live">, .lv-* prefix)
     ========================================================= */
  function injectStyles() {
    if (document.getElementById('css-live')) return;
    const style = document.createElement('style');
    style.id = 'css-live';
    style.textContent = `
      /* ---------- Shared Live Utility & Layout ---------- */
      .lv-wrap { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
      .lv-header {
        display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
        padding: clamp(16px, 2.5vw, 24px); border-radius: 24px;
        background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 11%, var(--card-solid)), color-mix(in srgb, var(--accent2) 9%, var(--card-solid)));
        border: 1.5px solid var(--card-border); box-shadow: var(--shadow);
      }
      .lv-header-title { min-width: 0; flex: 1 1 260px; }
      .lv-header-title h1 { margin: 0 0 4px; font-size: clamp(1.35rem, 2.8vw, 1.95rem); }
      .lv-header-title p { margin: 0; color: var(--muted); font-size: .95rem; }
      .lv-header-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }

      .lv-timer {
        display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 16px;
        background: var(--card-solid); border: 1.5px solid var(--card-border); box-shadow: 0 4px 12px rgba(20, 40, 100, .06);
      }
      .lv-timer-val {
        font-weight: 900; font-size: 1.12rem; min-width: 58px; text-align: center;
        color: var(--accent); font-variant-numeric: tabular-nums;
      }
      .lv-timer-btn {
        border: 1px solid var(--card-border); background: var(--chip); color: var(--text);
        border-radius: 10px; padding: 4px 9px; font-weight: 800; font-size: .84rem; cursor: pointer;
        transition: transform .14s, border-color .2s, background .2s;
      }
      .lv-timer-btn:hover { border-color: var(--accent); transform: translateY(-1px); }
      .lv-timer-btn.active { background: var(--good); color: #fff; border-color: transparent; }

      .lv-grid {
        display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, .88fr);
        gap: 18px; align-items: start;
      }
      .lv-col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
      @media (max-width: 920px) { .lv-grid { grid-template-columns: 1fr; } }

      .lv-card {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 22px;
        padding: clamp(15px, 2.3vw, 22px); box-shadow: var(--shadow); min-width: 0;
      }
      .lv-card select { max-width: 100%; }
      .lv-card-head {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        margin-bottom: 12px;
      }
      .lv-card-head h2 { margin: 0; font-size: 1.15rem; display: flex; align-items: center; gap: 8px; }

      .lv-status-pill {
        display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 999px;
        font-size: .84rem; font-weight: 800; background: var(--chip); border: 1.5px solid var(--card-border);
        color: var(--text); max-width: 100%;
      }
      .lv-status-pill.online {
        background: color-mix(in srgb, var(--good) 14%, var(--card-solid));
        border-color: color-mix(in srgb, var(--good) 55%, transparent);
        color: color-mix(in srgb, var(--good) 75%, var(--text));
      }
      .lv-status-pill.offline {
        background: color-mix(in srgb, var(--warn) 16%, var(--card-solid));
        border-color: color-mix(in srgb, var(--warn) 55%, transparent);
        color: color-mix(in srgb, var(--warn) 65%, var(--text));
      }

      .lv-link-box {
        display: flex; align-items: center; gap: 8px; padding: 10px 13px; border-radius: 14px;
        background: var(--input); border: 1.5px solid var(--card-border);
        font-family: ui-monospace, Consolas, 'Courier New', monospace; font-size: .86rem;
        direction: ltr; text-align: left; word-break: break-all; overflow-wrap: anywhere;
        margin: 10px 0 12px; color: var(--text); user-select: all;
      }

      .lv-btn-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }

      .lv-reactions-box {
        margin-top: 14px; padding: 12px 14px; border-radius: 16px;
        background: var(--chip); border: 1px solid var(--card-border);
      }
      .lv-reactions-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        font-size: .88rem; font-weight: 800; color: var(--muted); margin-bottom: 8px;
      }
      .lv-reaction-list { display: flex; flex-direction: column; gap: 6px; }
      .lv-reaction-item {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 7px 11px; border-radius: 12px; background: var(--card-solid);
        border: 1px solid var(--card-border); font-size: .92rem; font-weight: 800;
        animation: lvPop .3s var(--ease) both;
      }
      .lv-reaction-item.fresh {
        border-color: var(--accent);
        background: color-mix(in srgb, var(--accent) 10%, var(--card-solid));
      }
      .lv-reaction-time { font-size: .78rem; color: var(--muted); font-weight: 700; white-space: nowrap; }

      /* Quick studio jump chips */
      .lv-jump-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
        gap: 8px; margin: 12px 0;
      }
      .lv-jump-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        padding: 9px 10px; border-radius: 13px; cursor: pointer; font-weight: 800; font-size: .88rem;
        background: var(--chip); border: 1.5px solid var(--card-border); color: var(--text);
        transition: transform .14s, border-color .2s, background .2s, color .2s;
        text-align: center; min-width: 0;
      }
      .lv-jump-btn:hover { transform: translateY(-2px); border-color: var(--accent); background: var(--card-solid); }
      .lv-jump-btn.active {
        background: linear-gradient(135deg, var(--accent), var(--accent2));
        color: #fff; border-color: transparent;
      }

      .lv-remote-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
        margin-top: 12px; padding: 10px 12px; border-radius: 15px;
        background: var(--chip); border: 1px solid var(--card-border);
      }
      .lv-slide-pill {
        font-weight: 900; font-size: .92rem; color: var(--accent); padding: 4px 12px;
        border-radius: 999px; background: var(--card-solid); border: 1px solid var(--card-border);
      }

      /* Live Mini Preview */
      .lv-preview-wrap {
        margin-top: 12px; border-radius: 16px; overflow: hidden;
        border: 1.5px solid var(--card-border); background: var(--chip);
      }
      .lv-preview-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 7px 12px; font-size: .82rem; font-weight: 800; color: var(--muted);
        border-bottom: 1px solid var(--card-border); background: var(--card-solid);
      }
      .lv-preview-frame-box {
        position: relative; width: 100%; aspect-ratio: 16 / 10; overflow: hidden; background: var(--bg);
      }
      .lv-preview-iframe {
        position: absolute; top: 0; left: 0; width: 166.66%; height: 166.66%;
        border: 0; transform: scale(.6); transform-origin: top left;
        background: var(--bg);
      }

      /* Magic Controls */
      .lv-turn-toggle {
        width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 13px 16px; border-radius: 16px; cursor: pointer; font-weight: 800;
        background: var(--chip); border: 2px solid var(--card-border); color: var(--text);
        transition: border-color .2s, background .2s, transform .14s; text-align: right;
      }
      .lv-turn-toggle:hover { border-color: var(--accent); transform: translateY(-1px); }
      .lv-turn-toggle.on {
        background: color-mix(in srgb, var(--good) 15%, var(--card-solid));
        border-color: var(--good);
      }
      .lv-switch {
        width: 48px; height: 26px; border-radius: 999px; flex: none; position: relative;
        background: color-mix(in srgb, var(--muted) 35%, transparent); transition: background .2s;
      }
      .lv-switch::after {
        content: ''; position: absolute; top: 3px; right: 3px; width: 20px; height: 20px;
        border-radius: 50%; background: #fff; box-shadow: 0 2px 5px rgba(0, 0, 0, .2);
        transition: transform .2s var(--ease);
      }
      .lv-turn-toggle.on .lv-switch { background: var(--good); }
      .lv-turn-toggle.on .lv-switch::after { transform: translateX(-22px); }

      .lv-cheer-btn {
        width: 100%; padding: 14px 18px; border-radius: 17px; border: 0; cursor: pointer;
        font-weight: 900; font-size: 1.02rem; color: #1f172a;
        background: linear-gradient(135deg, #fbbf24, #f59e0b, #fb923c);
        box-shadow: 0 8px 22px rgba(245, 158, 11, .32);
        transition: transform .15s var(--ease), filter .2s;
      }
      .lv-cheer-btn:hover { transform: translateY(-2px); filter: brightness(1.05); }
      .lv-cheer-btn:active { transform: scale(.97); }

      .lv-banner-form { display: flex; flex-direction: column; gap: 9px; margin-top: 12px; }
      .lv-banner-input-row { display: flex; gap: 8px; align-items: stretch; }
      .lv-banner-input-row input { flex: 1; min-width: 0; }
      @media (max-width: 480px) { .lv-banner-input-row { flex-direction: column; } }
      .lv-preset-row { display: flex; flex-wrap: wrap; gap: 6px; }
      .lv-chip-btn {
        padding: 6px 11px; border-radius: 999px; border: 1.5px solid var(--card-border);
        background: var(--chip); color: var(--text); font-size: .84rem; font-weight: 700;
        cursor: pointer; transition: border-color .18s, background .18s, transform .14s;
      }
      .lv-chip-btn:hover { border-color: var(--accent); background: var(--card-solid); transform: translateY(-1px); }

      /* Scoreboard Card */
      .lv-score-grid {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin: 10px 0 14px;
      }
      .lv-score-box {
        padding: 14px 10px; border-radius: 18px; text-align: center;
        background: var(--chip); border: 1.5px solid var(--card-border);
      }
      .lv-score-box.yasin {
        background: color-mix(in srgb, var(--accent) 9%, var(--card-solid));
        border-color: color-mix(in srgb, var(--accent) 32%, transparent);
      }
      .lv-score-box.ahmad {
        background: color-mix(in srgb, var(--accent2) 9%, var(--card-solid));
        border-color: color-mix(in srgb, var(--accent2) 32%, transparent);
      }
      .lv-score-name { font-weight: 900; font-size: .98rem; margin-bottom: 6px; }
      .lv-score-ctrl { display: flex; align-items: center; justify-content: center; gap: 10px; }
      .lv-score-num {
        font-size: 2rem; font-weight: 900; line-height: 1.1; min-width: 40px;
        color: var(--text);
      }
      .lv-score-btn {
        width: 36px; height: 36px; border-radius: 12px; border: 1.5px solid var(--card-border);
        background: var(--card-solid); color: var(--text); font-size: 1.25rem; font-weight: 900;
        cursor: pointer; display: grid; place-items: center;
        transition: transform .13s, border-color .18s, background .18s;
      }
      .lv-score-btn:hover { border-color: var(--accent); transform: scale(1.06); }
      .lv-score-btn:active { transform: scale(.93); }

      /* FAQ Pills & Rescue Cards */
      .lv-faq-list { display: flex; flex-direction: column; gap: 8px; }
      .lv-faq-item {
        border-radius: 15px; border: 1.5px solid var(--card-border);
        background: var(--chip); overflow: hidden; transition: border-color .2s;
      }
      .lv-faq-item.open { border-color: var(--accent); background: var(--card-solid); }
      .lv-faq-q {
        width: 100%; border: 0; background: transparent; padding: 11px 14px;
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        text-align: right; font-weight: 800; font-size: .93rem; cursor: pointer; color: var(--text);
      }
      .lv-faq-chev { font-size: .82rem; color: var(--muted); transition: transform .2s; flex: none; }
      .lv-faq-item.open .lv-faq-chev { transform: rotate(180deg); color: var(--accent); }
      .lv-faq-a {
        display: none; padding: 0 14px 12px; font-size: .91rem; line-height: 1.8;
        color: var(--muted); border-top: 1px dashed var(--card-border); padding-top: 10px;
      }
      .lv-faq-item.open .lv-faq-a { display: block; animation: lvPop .25s var(--ease); }

      .lv-rescue-grid { display: grid; grid-template-columns: 1fr; gap: 9px; }
      .lv-rescue-card {
        padding: 12px 14px; border-radius: 16px; background: var(--chip);
        border: 1.5px solid var(--card-border); transition: border-color .2s;
      }
      .lv-rescue-card:hover { border-color: var(--accent3); }
      .lv-rescue-head { font-weight: 900; font-size: .95rem; display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
      .lv-rescue-tip { font-size: .89rem; color: var(--muted); margin: 0 0 8px; line-height: 1.75; }

      /* Checklist */
      .lv-check-list { display: flex; flex-direction: column; gap: 8px; }
      .lv-check-item {
        display: flex; align-items: flex-start; gap: 10px; padding: 9px 12px; border-radius: 13px;
        background: var(--chip); border: 1.5px solid var(--card-border); cursor: pointer;
        font-size: .91rem; font-weight: 700; transition: border-color .2s, background .2s;
      }
      .lv-check-item.done {
        background: color-mix(in srgb, var(--good) 11%, var(--card-solid));
        border-color: color-mix(in srgb, var(--good) 45%, transparent);
        text-decoration: line-through; color: var(--muted);
      }
      .lv-check-item input { width: 19px; height: 19px; margin-top: 4px; accent-color: var(--good); flex: none; cursor: pointer; }

      /* ---------- Global Live Overlay (Show Mode & Joined Student) ---------- */
      .lv-overlay-hud {
        position: fixed; top: 68px; left: 50%; transform: translateX(-50%); z-index: 82;
        display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px;
        width: max-content; max-width: calc(100vw - 20px); pointer-events: none;
      }
      .lv-hud-pill {
        pointer-events: auto; display: inline-flex; align-items: center; gap: 7px;
        padding: 6px 14px; border-radius: 999px; font-weight: 900; font-size: .88rem;
        background: color-mix(in srgb, var(--card-solid) 94%, transparent);
        border: 1.5px solid var(--card-border); color: var(--text);
        box-shadow: 0 8px 24px rgba(15, 23, 42, .14);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      }
      .lv-hud-pill.turn-yasin {
        background: linear-gradient(135deg, #059669, #10b981); color: #fff; border-color: transparent;
      }
      .lv-hud-pill.turn-watch {
        background: color-mix(in srgb, var(--card-solid) 95%, transparent); color: var(--muted);
      }
      .lv-hud-pill.score {
        background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; border-color: transparent;
      }
      .lv-hud-pill.bump { animation: lvBump .42s var(--ease); }

      .lv-float-banner {
        position: fixed; top: 112px; left: 50%; transform: translateX(-50%); z-index: 88;
        width: min(640px, calc(100vw - 24px)); display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 13px 18px; border-radius: 18px;
        background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff;
        box-shadow: 0 14px 36px rgba(37, 99, 235, .34); font-weight: 800; font-size: 1rem;
        animation: lvDrop .35s var(--ease) both;
      }
      .lv-float-banner-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
      .lv-float-close {
        width: 32px; height: 32px; border-radius: 10px; border: 0; cursor: pointer; flex: none;
        background: rgba(255, 255, 255, .22); color: #fff; font-weight: 900; font-size: 1rem;
      }
      .lv-float-close:hover { background: rgba(255, 255, 255, .35); }

      .lv-cheer-banner {
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 95;
        padding: 20px 30px; border-radius: 26px; text-align: center; max-width: calc(100vw - 32px);
        background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #172038;
        border: 3px solid #fff; box-shadow: 0 22px 60px rgba(245, 158, 11, .45);
        font-size: clamp(1.25rem, 3.6vw, 1.85rem); font-weight: 900; pointer-events: none;
        animation: lvCheerPop .45s var(--ease) both;
      }

      /* ---------- Student Join Page (#/join/<roomId>) ---------- */
      .lv-join-shell {
        max-width: 560px; margin: clamp(12px, 4vw, 36px) auto; text-align: center;
      }
      .lv-join-card {
        background: var(--card-solid); border: 2px solid var(--card-border); border-radius: 28px;
        padding: clamp(22px, 4vw, 36px); box-shadow: var(--shadow);
        display: flex; flex-direction: column; align-items: center; gap: 14px;
      }
      .lv-join-card h1 { margin: 0; font-size: clamp(1.65rem, 4.5vw, 2.2rem); }
      .lv-join-card p { margin: 0; color: var(--muted); font-size: 1.02rem; max-width: 440px; }
      .lv-join-code-pill {
        display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px;
        background: var(--chip); border: 1.5px solid var(--card-border); font-weight: 800; font-size: .9rem;
      }
      .lv-join-input {
        max-width: 320px; text-align: center; font-weight: 800; font-size: 1.05rem;
        direction: ltr; letter-spacing: .04em;
      }

      /* ---------- Persistent Bottom Student Reaction Dock ---------- */
      body.lv-joined #app { padding-bottom: 136px; }
      .lv-student-dock {
        position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%); z-index: 90;
        width: min(680px, calc(100vw - 16px));
        background: color-mix(in srgb, var(--card-solid) 95%, transparent);
        border: 1.5px solid var(--card-border); border-radius: 22px;
        padding: 9px 11px; box-shadow: 0 14px 36px rgba(15, 23, 42, .22);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        display: flex; flex-direction: column; gap: 7px;
      }
      .lv-dock-top {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
        font-size: .82rem; font-weight: 800; padding: 0 4px;
      }
      .lv-dock-status { display: inline-flex; align-items: center; gap: 6px; color: var(--good); }
      .lv-dock-leave {
        border: 1px solid var(--card-border); background: var(--chip); color: var(--muted);
        border-radius: 999px; padding: 3px 10px; font-size: .78rem; font-weight: 800; cursor: pointer;
      }
      .lv-dock-leave:hover { border-color: var(--bad); color: var(--bad); }
      .lv-dock-btns {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px;
      }
      .lv-dock-btn {
        border: 1.5px solid var(--card-border); background: var(--chip); color: var(--text);
        border-radius: 14px; padding: 9px 6px; cursor: pointer; font-weight: 800; font-size: .86rem;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
        transition: transform .13s, border-color .18s, background .18s; line-height: 1.3;
      }
      .lv-dock-btn span.lv-dock-em { font-size: 1.25rem; line-height: 1; }
      .lv-dock-btn:hover { border-color: var(--accent); background: var(--card-solid); transform: translateY(-2px); }
      .lv-dock-btn:active { transform: scale(.94); }
      .lv-dock-btn.sent {
        border-color: var(--good);
        background: color-mix(in srgb, var(--good) 18%, var(--card-solid));
      }

      @keyframes lvPop { from { opacity: 0; transform: translateY(6px) scale(.98); } }
      @keyframes lvDrop { from { opacity: 0; transform: translate(-50%, -14px); } }
      @keyframes lvBump { 40% { transform: scale(1.14); } }
      @keyframes lvCheerPop {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(.65); }
        70% { opacity: 1; transform: translate(-50%, -50%) scale(1.06); }
        100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
      }

      @media (max-width: 640px) {
        .lv-overlay-hud { top: 102px; }
        .lv-float-banner { top: 144px; font-size: .92rem; padding: 11px 14px; }
        .lv-dock-btn { padding: 8px 4px; font-size: .78rem; }
        .lv-jump-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
    document.head.appendChild(style);
  }

  /* =========================================================
     Helpers
     ========================================================= */
  function randomToken(len) {
    const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
    let out = '';
    try {
      const buf = new Uint8Array(len);
      crypto.getRandomValues(buf);
      for (let i = 0; i < len; i++) out += alphabet[buf[i] % alphabet.length];
      return out;
    } catch (e) {
      for (let i = 0; i < len; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
      return out;
    }
  }

  function generateRoomId() {
    return 'ya-' + randomToken(8);
  }

  function cleanRoomId(raw) {
    if (!raw) return '';
    let s = String(raw).trim();
    const joinMatch = s.match(/#\/(?:join|y)\/([a-zA-Z0-9_-]+)/);
    if (joinMatch) s = joinMatch[1];
    s = s.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
    return s;
  }

  function baseAppUrl() {
    return location.href.split('#')[0];
  }

  function normalizeRoute(route) {
    if (!route || typeof route !== 'string') return '#/l/welcome/hello';
    let r = route.trim();
    if (!r.startsWith('#')) r = '#' + (r.startsWith('/') ? r : '/' + r);
    if (r.startsWith('#/show/')) r = '#/' + r.slice(7);
    if (r === '#/show') r = '#/';
    return r;
  }

  function toShowHash(route) {
    const r = normalizeRoute(route);
    if (r === '#/' || r === '#') return '#/show/';
    return '#/show/' + r.replace(/^#\/?/, '');
  }

  function formatDuration(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n) => (n < 10 ? '0' + n : String(n));
    return kit.fa(hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`);
  }

  function formatClockNow() {
    const d = new Date();
    const pad = (n) => (n < 10 ? '0' + n : String(n));
    return kit.fa(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
  }

  /* =========================================================
     Dual-Transport Live Sync Engine (window.LiveSync)
     ========================================================= */
  const senderId = 'tab_' + randomToken(8);
  let pktSeq = 0;
  const seenIds = new Set();
  const seenQueue = [];
  const listeners = new Set();
  const statusListeners = new Set();

  function markSeen(id) {
    if (!id) return false;
    if (seenIds.has(id)) return true;
    seenIds.add(id);
    seenQueue.push(id);
    if (seenQueue.length > 160) {
      const old = seenQueue.shift();
      seenIds.delete(old);
    }
    return false;
  }

  function defaultState() {
    return {
      roomId: generateRoomId(),
      targetRoute: '#/l/welcome/hello',
      slide: 0,
      yasinTurn: false,
      yasinScore: 0,
      ahmadScore: 0,
      banner: '',
      updatedAt: Date.now()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(LS_STATE_KEY);
      if (!raw) {
        const fresh = defaultState();
        saveStateObj(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      const merged = Object.assign(defaultState(), parsed || {});
      merged.roomId = cleanRoomId(merged.roomId) || generateRoomId();
      merged.targetRoute = normalizeRoute(merged.targetRoute);
      merged.slide = Math.max(0, Number(merged.slide) || 0);
      merged.yasinTurn = !!merged.yasinTurn;
      merged.yasinScore = Math.max(0, parseInt(merged.yasinScore, 10) || 0);
      merged.ahmadScore = Math.max(0, parseInt(merged.ahmadScore, 10) || 0);
      merged.banner = typeof merged.banner === 'string' ? merged.banner : '';
      return merged;
    } catch (e) {
      return defaultState();
    }
  }

  function saveStateObj(st) {
    try { localStorage.setItem(LS_STATE_KEY, JSON.stringify(st)); } catch (e) { }
  }

  let liveState = loadState();
  let joinedRoom = '';
  try { joinedRoom = cleanRoomId(sessionStorage.getItem(SS_JOIN_KEY) || ''); } catch (e) { }
  if (joinedRoom && joinedRoom !== liveState.roomId) {
    liveState.roomId = joinedRoom;
    saveStateObj(liveState);
  }

  let bc = null;
  try {
    if (typeof BroadcastChannel === 'function') {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (ev) => {
        if (ev && ev.data) handleIncomingPacket(ev.data, 'local');
      };
    }
  } catch (e) { bc = null; }

  let sse = null;
  let sseRoom = '';
  let sseRetryTimer = null;
  let onlineState = navigator.onLine === false ? 'offline' : 'connecting';
  let peerSeenAt = 0;

  function emitStatus() {
    const st = getStatus();
    statusListeners.forEach((fn) => { try { fn(st); } catch (e) { } });
  }

  function getStatus() {
    return {
      local: true,
      online: onlineState,
      joined: !!joinedRoom,
      roomId: liveState.roomId,
      peerSeenAt
    };
  }

  function statusText(st) {
    const s = st || getStatus();
    if (s.online === 'connected') return '🟢 همگام‌سازی محلی فعال • 🌐 آنلاین متصل';
    if (s.online === 'connecting') return '🟡 همگام‌سازی محلی فعال • 🌐 در حال اتصال...';
    return '🟡 همگام‌سازی محلی فعال (آفلاین)';
  }

  function closeSSE() {
    if (sseRetryTimer) { clearTimeout(sseRetryTimer); sseRetryTimer = null; }
    if (sse) {
      try { sse.close(); } catch (e) { }
      sse = null;
    }
  }

  function openSSE(roomId) {
    const clean = cleanRoomId(roomId);
    if (!clean) return;
    if (sse && sseRoom === clean && sse.readyState !== 2) return;
    closeSSE();
    sseRoom = clean;

    if (typeof EventSource !== 'function' || navigator.onLine === false) {
      onlineState = 'offline';
      emitStatus();
      return;
    }

    onlineState = 'connecting';
    emitStatus();

    try {
      const url = NTFY_BASE + encodeURIComponent(clean) + '/sse';
      const es = new EventSource(url);
      sse = es;

      es.onopen = () => {
        if (sse !== es) return;
        onlineState = 'connected';
        emitStatus();
      };

      es.onmessage = (ev) => {
        if (sse !== es || !ev || !ev.data) return;
        try {
          const outer = JSON.parse(ev.data);
          if (!outer || outer.event !== 'message' || typeof outer.message !== 'string') return;
          const pkt = JSON.parse(outer.message);
          handleIncomingPacket(pkt, 'online');
        } catch (e) { /* ignore non-JSON or heartbeat payloads */ }
      };

      es.onerror = () => {
        if (sse !== es) return;
        onlineState = 'offline';
        emitStatus();
        if (es.readyState === 2) {
          closeSSE();
          sseRetryTimer = setTimeout(() => {
            if (liveState.roomId === clean && navigator.onLine !== false) openSSE(clean);
          }, 9000);
        }
      };
    } catch (e) {
      onlineState = 'offline';
      emitStatus();
    }
  }

  window.addEventListener('online', () => {
    if (liveState.roomId) openSSE(liveState.roomId);
  });
  window.addEventListener('offline', () => {
    onlineState = 'offline';
    closeSSE();
    emitStatus();
  });

  window.addEventListener('storage', (ev) => {
    if (!ev || !ev.newValue) return;
    if (ev.key === LS_PKT_KEY) {
      try {
        const pkt = JSON.parse(ev.newValue);
        handleIncomingPacket(pkt, 'storage');
      } catch (e) { }
    } else if (ev.key === LS_STATE_KEY) {
      try {
        const next = JSON.parse(ev.newValue);
        if (next && next.roomId === liveState.roomId && (next.updatedAt || 0) > (liveState.updatedAt || 0)) {
          liveState = Object.assign(liveState, next);
          refreshOverlay();
        }
      } catch (e) { }
    }
  });

  function applyPacketToState(type, payload) {
    const p = payload || {};
    let changed = false;
    switch (type) {
      case 'goto':
        if (p.route) {
          liveState.targetRoute = normalizeRoute(p.route);
          liveState.slide = Math.max(0, Number(p.slide) || 0);
          changed = true;
        }
        break;
      case 'slide':
        if (typeof p.slide === 'number') {
          liveState.slide = Math.max(0, Math.floor(p.slide));
          changed = true;
        }
        break;
      case 'turn':
        liveState.yasinTurn = !!p.yasinTurn;
        changed = true;
        break;
      case 'scores':
        if (typeof p.yasinScore === 'number') liveState.yasinScore = Math.max(0, Math.floor(p.yasinScore));
        if (typeof p.ahmadScore === 'number') liveState.ahmadScore = Math.max(0, Math.floor(p.ahmadScore));
        changed = true;
        break;
      case 'banner':
        liveState.banner = typeof p.text === 'string' ? p.text.trim() : '';
        changed = true;
        break;
      case 'pong':
        if (p.state && typeof p.state === 'object') {
          if (p.state.targetRoute) liveState.targetRoute = normalizeRoute(p.state.targetRoute);
          if (typeof p.state.slide === 'number') liveState.slide = Math.max(0, Math.floor(p.state.slide));
          if (typeof p.state.yasinTurn === 'boolean') liveState.yasinTurn = p.state.yasinTurn;
          if (typeof p.state.yasinScore === 'number') liveState.yasinScore = Math.max(0, Math.floor(p.state.yasinScore));
          if (typeof p.state.ahmadScore === 'number') liveState.ahmadScore = Math.max(0, Math.floor(p.state.ahmadScore));
          if (typeof p.state.banner === 'string') liveState.banner = p.state.banner;
          changed = true;
        }
        break;
      default:
        break;
    }
    if (changed) {
      liveState.updatedAt = Date.now();
      saveStateObj(liveState);
    }
  }

  function dispatchEventObj(evt) {
    listeners.forEach((fn) => {
      try { fn(evt); } catch (e) { }
    });
  }

  function handleIncomingPacket(pkt, via) {
    if (!pkt || typeof pkt !== 'object') return;
    if (pkt.senderId === senderId) return;
    if (pkt.roomId && pkt.roomId !== liveState.roomId) return;
    if (markSeen(pkt.id)) return;

    peerSeenAt = Date.now();
    applyPacketToState(pkt.type, pkt.payload);

    // If we are the Teacher Cockpit and a student pings, reply with our full live state!
    if (pkt.type === 'ping' && isTeacherRoute()) {
      sendEvent('pong', { role: 'teacher', state: getState() });
    }

    const evt = {
      type: pkt.type,
      payload: pkt.payload || {},
      roomId: pkt.roomId || liveState.roomId,
      senderId: pkt.senderId,
      at: pkt.at || Date.now(),
      remote: true,
      via
    };

    handleOverlayEvent(evt);
    dispatchEventObj(evt);
    emitStatus();
  }

  function postOnline(packet) {
    if (typeof fetch !== 'function' || navigator.onLine === false) return;
    try {
      const url = NTFY_BASE + encodeURIComponent(packet.roomId);
      fetch(url, {
        method: 'POST',
        body: JSON.stringify(packet)
      }).then((res) => {
        if (res && res.ok && onlineState !== 'connected') {
          onlineState = 'connected';
          emitStatus();
        }
      }).catch(() => {
        // Silent graceful fallback to local sync
      });
    } catch (e) { /* offline-safe */ }
  }

  function sendEvent(type, payload) {
    const p = payload || {};
    applyPacketToState(type, p);

    const packet = {
      id: `${senderId}_${++pktSeq}_${Date.now()}`,
      senderId,
      roomId: liveState.roomId,
      type,
      payload: p,
      at: Date.now()
    };
    markSeen(packet.id);

    // 1. Local BroadcastChannel (0ms)
    if (bc) {
      try { bc.postMessage(packet); } catch (e) { }
    }
    // 2. LocalStorage fallback trigger for cross-tab browsers without BC
    try { localStorage.setItem(LS_PKT_KEY, JSON.stringify(packet)); } catch (e) { }
    // 3. Internet ntfy.sh transport (cross-device)
    postOnline(packet);

    const evt = {
      type,
      payload: p,
      roomId: liveState.roomId,
      senderId,
      at: packet.at,
      remote: false,
      via: 'self'
    };
    handleOverlayEvent(evt);
    dispatchEventObj(evt);
    return packet;
  }

  function getState() {
    return Object.assign({}, liveState);
  }

  function setScores(y, a) {
    const yScore = Math.max(0, parseInt(y, 10) || 0);
    const aScore = Math.max(0, parseInt(a, 10) || 0);
    sendEvent('scores', { yasinScore: yScore, ahmadScore: aScore });
    return getState();
  }

  function connectRoom(roomId) {
    const clean = cleanRoomId(roomId);
    if (!clean) return liveState.roomId;
    if (liveState.roomId !== clean) {
      liveState.roomId = clean;
      liveState.updatedAt = Date.now();
      saveStateObj(liveState);
    }
    openSSE(clean);
    emitStatus();
    return clean;
  }

  function newRoom() {
    const id = generateRoomId();
    liveState.roomId = id;
    liveState.banner = '';
    liveState.updatedAt = Date.now();
    saveStateObj(liveState);
    openSSE(id);
    emitStatus();
    return id;
  }

  function joinAsStudent(roomId) {
    const clean = connectRoom(roomId || liveState.roomId);
    joinedRoom = clean;
    try { sessionStorage.setItem(SS_JOIN_KEY, clean); } catch (e) { }
    document.body.classList.add('lv-joined');
    mountStudentDock();
    refreshOverlay();
    sendEvent('ping', { role: 'student' });
    emitStatus();
    return clean;
  }

  function leaveStudent() {
    joinedRoom = '';
    try { sessionStorage.removeItem(SS_JOIN_KEY); } catch (e) { }
    document.body.classList.remove('lv-joined');
    unmountStudentDock();
    refreshOverlay();
    emitStatus();
  }

  function isJoined() {
    return !!joinedRoom;
  }

  function on(fn) {
    if (typeof fn !== 'function') return () => { };
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function onStatus(fn) {
    if (typeof fn !== 'function') return () => { };
    statusListeners.add(fn);
    return () => statusListeners.delete(fn);
  }

  function isTeacherRoute() {
    return (location.hash || '').startsWith('#/teacher');
  }

  function isJoinRoute() {
    const h = location.hash || '';
    return h.startsWith('#/join') || h.startsWith('#/y');
  }

  function isLiveOverlayActive() {
    if (isTeacherRoute() || isJoinRoute()) return false;
    return !!(App.showMode || joinedRoom);
  }

  /* =========================================================
     Global Live Overlay + Persistent Student Reaction Dock
     ========================================================= */
  let hudEl = null;
  let hudTurnEl = null;
  let hudScoreEl = null;
  let bannerEl = null;
  let bannerTextEl = null;
  let cheerEl = null;
  let cheerTimer = null;
  let dockEl = null;
  let dockStatusEl = null;
  let pendingSlide = null;
  let bannerDismissedText = '';

  function ensureOverlayNodes() {
    injectStyles();
    if (!hudEl) {
      hudTurnEl = kit.h('span', { class: 'lv-hud-pill turn-watch' });
      hudScoreEl = kit.h('span', { class: 'lv-hud-pill score', style: 'display:none' });
      hudEl = kit.h('div', { class: 'lv-overlay-hud', id: 'lv-overlay-hud', style: 'display:none' }, hudTurnEl, hudScoreEl);
      document.body.appendChild(hudEl);
    }
    if (!bannerEl) {
      bannerTextEl = kit.h('div', { class: 'lv-float-banner-text' });
      const closeBtn = kit.h('button', {
        type: 'button',
        class: 'lv-float-close',
        title: 'بستن پیام',
        onclick: () => {
          bannerDismissedText = liveState.banner;
          bannerEl.style.display = 'none';
        }
      }, '✕');
      bannerEl = kit.h('div', { class: 'lv-float-banner', id: 'lv-float-banner', style: 'display:none' }, bannerTextEl, closeBtn);
      document.body.appendChild(bannerEl);
    }
  }

  function refreshOverlay(bumpScore) {
    ensureOverlayNodes();
    const active = isLiveOverlayActive();
    hudEl.style.display = active ? 'flex' : 'none';

    if (!active) {
      bannerEl.style.display = 'none';
      return;
    }

    if (liveState.yasinTurn) {
      hudTurnEl.className = 'lv-hud-pill turn-yasin';
      hudTurnEl.textContent = '🎮 نوبت یاسین: کنترل بازه!';
    } else {
      hudTurnEl.className = 'lv-hud-pill turn-watch';
      hudTurnEl.textContent = '👀 حالت تماشا';
    }

    if (liveState.yasinScore > 0 || liveState.ahmadScore > 0) {
      hudScoreEl.style.display = 'inline-flex';
      hudScoreEl.textContent = `🏆 یاسین ${kit.fa(liveState.yasinScore)} — ${kit.fa(liveState.ahmadScore)} احمدرضا`;
      if (bumpScore) {
        hudScoreEl.classList.remove('bump');
        void hudScoreEl.offsetWidth;
        hudScoreEl.classList.add('bump');
      }
    } else {
      hudScoreEl.style.display = 'none';
    }

    if (liveState.banner && liveState.banner !== bannerDismissedText) {
      bannerTextEl.textContent = '💬 پیام فوری احمدرضا: ' + liveState.banner;
      bannerEl.style.display = 'flex';
    } else {
      bannerEl.style.display = 'none';
    }
  }

  function triggerRemoteCheer() {
    if (!isLiveOverlayActive()) return;
    kit.confetti(160);
    if (!IS_EMBEDDED) kit.sound('win');
    if (cheerEl) cheerEl.remove();
    clearTimeout(cheerTimer);
    cheerEl = kit.h('div', { class: 'lv-cheer-banner' }, '🎉 آفرین یاسین! از طرف احمدرضا!');
    document.body.appendChild(cheerEl);
    cheerTimer = setTimeout(() => {
      if (cheerEl) { cheerEl.remove(); cheerEl = null; }
    }, 4200);
  }

  function applyPendingSlide() {
    if (pendingSlide == null) return;
    const targetSlide = pendingSlide;
    pendingSlide = null;
    requestAnimationFrame(() => {
      document.dispatchEvent(new CustomEvent('app:goto-slide', { detail: { slide: targetSlide } }));
    });
  }

  function navigateToSyncedShow(route, slide) {
    const showHash = toShowHash(route);
    if (typeof slide === 'number') pendingSlide = Math.max(0, Math.floor(slide));
    if (location.hash === showHash) {
      applyPendingSlide();
    } else {
      location.hash = showHash;
    }
  }

  function handleOverlayEvent(evt) {
    if (!isLiveOverlayActive()) return;
    const p = evt.payload || {};

    switch (evt.type) {
      case 'goto':
        navigateToSyncedShow(p.route || liveState.targetRoute, typeof p.slide === 'number' ? p.slide : 0);
        break;
      case 'slide':
        if (typeof p.slide === 'number') {
          document.dispatchEvent(new CustomEvent('app:goto-slide', { detail: { slide: Math.max(0, Math.floor(p.slide)) } }));
        }
        break;
      case 'cheer':
        triggerRemoteCheer();
        break;
      case 'banner':
        bannerDismissedText = '';
        refreshOverlay();
        if (liveState.banner && !IS_EMBEDDED) kit.sound('magic');
        break;
      case 'scores':
        refreshOverlay(true);
        break;
      case 'turn':
        refreshOverlay();
        if (liveState.yasinTurn && !IS_EMBEDDED) kit.sound('good');
        break;
      case 'pong':
        refreshOverlay();
        if (joinedRoom && p.state && p.state.targetRoute) {
          navigateToSyncedShow(p.state.targetRoute, typeof p.state.slide === 'number' ? p.state.slide : 0);
        }
        break;
      default:
        break;
    }
  }

  function mountStudentDock() {
    if (IS_EMBEDDED) return;
    injectStyles();
    if (dockEl) {
      updateDockStatus();
      return;
    }
    dockStatusEl = kit.h('span', { class: 'lv-dock-status' });
    const leaveBtn = kit.h('button', {
      type: 'button',
      class: 'lv-dock-leave',
      onclick: () => {
        kit.sound('click');
        leaveStudent();
        kit.toast('از کلاس زنده خارج شدی 👋');
        kit.go('#/');
      }
    }, 'خروج از کلاس زنده');

    const btnsRow = kit.h('div', { class: 'lv-dock-btns' }, REACTIONS.map((rx) => {
      const b = kit.h('button', {
        type: 'button',
        class: 'lv-dock-btn',
        onclick: () => {
          kit.sound('pop');
          sendEvent('reaction', { code: rx.code, emoji: rx.emoji, label: rx.label, at: Date.now() });
          b.classList.add('sent');
          kit.toast(`${rx.emoji} «${rx.label}» برای احمدرضا فرستاده شد!`);
          setTimeout(() => b.classList.remove('sent'), 750);
        }
      }, kit.h('span', { class: 'lv-dock-em' }, rx.emoji), kit.h('span', {}, rx.label));
      return b;
    }));

    dockEl = kit.h('div', { class: 'lv-student-dock', id: 'lv-student-dock' },
      kit.h('div', { class: 'lv-dock-top' }, dockStatusEl, leaveBtn),
      btnsRow
    );
    document.body.appendChild(dockEl);
    updateDockStatus();
  }

  function updateDockStatus() {
    if (!dockStatusEl) return;
    const st = getStatus();
    if (st.online === 'connected') {
      dockStatusEl.textContent = '🟢 وصل به کلاس احمدرضا • آنلاین';
      dockStatusEl.style.color = 'var(--good)';
    } else if (st.online === 'connecting') {
      dockStatusEl.textContent = '🟡 در حال اتصال به کلاس احمدرضا...';
      dockStatusEl.style.color = 'var(--warn)';
    } else {
      dockStatusEl.textContent = '🟢 وصل به کلاس احمدرضا (محلی)';
      dockStatusEl.style.color = 'var(--good)';
    }
  }

  function unmountStudentDock() {
    if (dockEl) {
      dockEl.remove();
      dockEl = null;
      dockStatusEl = null;
    }
  }

  onStatus(() => {
    updateDockStatus();
  });

  document.addEventListener('app:route', () => {
    if (joinedRoom && !isTeacherRoute() && !isJoinRoute()) {
      document.body.classList.add('lv-joined');
      mountStudentDock();
    } else if (isTeacherRoute() || isJoinRoute()) {
      document.body.classList.remove('lv-joined');
      unmountStudentDock();
    }
    refreshOverlay();
    applyPendingSlide();
  });

  // Connect SSE immediately for active room
  openSSE(liveState.roomId);

  /* Expose window.LiveSync API */
  window.LiveSync = {
    getState,
    getStatus,
    statusText,
    setScores,
    sendEvent,
    on,
    onStatus,
    connectRoom,
    newRoom,
    joinAsStudent,
    leaveStudent,
    isJoined,
    toShowHash,
    normalizeRoute
  };

  /* =========================================================
     Route 1: Teacher Cockpit (#/teacher)
     ========================================================= */
  const reactionLog = [];

  App.teacherRenderer = function (app, kit) {
    injectStyles();
    document.title = 'اتاق فرمان معلم • آکادمی هوش مصنوعی یاسین';
    const { h, fa } = kit;

    // Session Timer state (persisted in sessionStorage for current browser session)
    let timerState = { elapsed: 0, running: false, startedAt: 0 };
    try {
      const savedT = JSON.parse(sessionStorage.getItem(SS_TIMER_KEY) || 'null');
      if (savedT && typeof savedT.elapsed === 'number') timerState = savedT;
    } catch (e) { }
    function saveTimer() {
      try { sessionStorage.setItem(SS_TIMER_KEY, JSON.stringify(timerState)); } catch (e) { }
    }
    function getElapsedSec() {
      if (!timerState.running) return timerState.elapsed;
      return timerState.elapsed + Math.floor((Date.now() - timerState.startedAt) / 1000);
    }

    const timerValEl = h('span', { class: 'lv-timer-val' }, formatDuration(getElapsedSec()));
    const timerToggleBtn = h('button', {
      type: 'button',
      class: 'lv-timer-btn' + (timerState.running ? ' active' : ''),
      onclick: () => {
        kit.sound('click');
        if (timerState.running) {
          timerState.elapsed = getElapsedSec();
          timerState.running = false;
          timerState.startedAt = 0;
        } else {
          timerState.running = true;
          timerState.startedAt = Date.now();
        }
        saveTimer();
        updateTimerUI();
      }
    }, timerState.running ? '⏸ مکث' : '▶ شروع');

    const timerResetBtn = h('button', {
      type: 'button',
      class: 'lv-timer-btn',
      title: 'صفر کردن زمان جلسه',
      onclick: () => {
        kit.sound('click');
        timerState = { elapsed: 0, running: false, startedAt: 0 };
        saveTimer();
        updateTimerUI();
      }
    }, '🔄 صفر');

    function updateTimerUI() {
      timerValEl.textContent = formatDuration(getElapsedSec());
      timerToggleBtn.textContent = timerState.running ? '⏸ مکث' : '▶ شروع';
      timerToggleBtn.classList.toggle('active', timerState.running);
    }
    kit.interval(updateTimerUI, 1000);

    // Header bar
    const header = h('section', { class: 'lv-header' },
      h('div', { class: 'lv-header-title' },
        h('h1', {}, '🎛️ اتاق فرمان معلم (مخصوص احمدرضا)'),
        h('p', {}, 'از اینجا صفحهٔ یاسین رو زنده کنترل کن، تشویق بفرست و امتیاز دوئل رو همزمان آپدیت کن.')
      ),
      h('div', { class: 'lv-header-actions' },
        h('div', { class: 'lv-timer', title: 'تایمر زندهٔ جلسه' }, '⏱️', timerValEl, timerToggleBtn, timerResetBtn),
        h('a', { class: 'btn ghost small', href: 'guide.html', target: '_blank', rel: 'noopener' }, '📘 راهنمای ۸ جلسه'),
        kit.btn('🔄 ریست پیشرفت یاسین (شروع از صفر)', () => {
          if (confirm('مطمئنی همهٔ ستاره‌ها و امتیازهای یاسین پاک بشه و از صفر شروع کنیم؟')) {
            App.resetProgress();
            kit.toast('پیشرفت یاسین از صفر تنظیم شد 🔄');
          }
        }, 'ghost small')
      )
    );

    /* ---------- LEFT COLUMN ---------- */
    // 1. Dual-Device Connection Card
    const statusPill = h('span', { class: 'lv-status-pill' });
    const roomBadge = h('span', { class: 'pill mono' });
    const linkBox = h('div', { class: 'lv-link-box' });
    const reactionListEl = h('div', { class: 'lv-reaction-list' });
    const clearReactionsBtn = h('button', {
      type: 'button',
      class: 'linklike small',
      onclick: () => {
        reactionLog.length = 0;
        renderReactions();
      }
    }, 'پاک کردن');

    function studentJoinUrl() {
      return baseAppUrl() + '#/join/' + liveState.roomId;
    }

    function updateConnectionUI() {
      const st = getStatus();
      statusPill.textContent = statusText(st);
      statusPill.className = 'lv-status-pill ' + (st.online === 'connected' ? 'online' : 'offline');
      roomBadge.textContent = liveState.roomId;
      linkBox.textContent = studentJoinUrl();
    }

    function renderReactions() {
      reactionListEl.innerHTML = '';
      if (!reactionLog.length) {
        reactionListEl.appendChild(h('div', { class: 'muted small' }, 'هنوز واکنشی از گوشی یاسین نیومده. وقتی دکمه‌های پایین گوشیش رو بزنه، اینجا فوری زنگ می‌خوره!'));
        return;
      }
      reactionLog.slice(0, 6).forEach((item, idx) => {
        reactionListEl.appendChild(
          h('div', { class: 'lv-reaction-item' + (idx === 0 ? ' fresh' : '') },
            h('span', {}, `${item.emoji} ${item.label}`),
            h('span', { class: 'lv-reaction-time' }, item.time)
          )
        );
      });
    }

    const connectCard = h('section', { class: 'lv-card' },
      h('div', { class: 'lv-card-head' },
        h('h2', {}, '📡 اتصال دو دستگاه (لپ‌تاپ احمدرضا ↔ گوشی یاسین)'),
        roomBadge
      ),
      h('div', { style: 'margin-bottom:8px' }, statusPill),
      h('div', { class: 'muted small' }, 'این لینک اختصاصی رو برای گوشی یا تبلت یاسین بفرست تا زنده به کلاس وصل بشه:'),
      linkBox,
      h('div', { class: 'lv-btn-row' },
        kit.btn('📋 کپی لینک برای گوشی یاسین', () => {
          kit.copy(studentJoinUrl(), 'لینک گوشی یاسین کپی شد! 📋');
        }, 'primary'),
        kit.btn('📺 باز کردن پردهٔ نمایش تمیز (برای اسکرین‌شیر)', () => {
          const url = baseAppUrl() + toShowHash(liveState.targetRoute);
          window.open(url, '_blank');
          kit.toast('پردهٔ نمایش تمیز توی تب جدید باز شد 📺');
        }, 'good'),
        kit.btn('🔄 ساخت اتاق جدید', () => {
          newRoom();
          reactionLog.length = 0;
          updateConnectionUI();
          renderReactions();
          updatePreviewSrc();
          kit.toast('اتاق جدید ساخته شد! لینک جدید رو برای یاسین بفرست 🔄');
        }, 'ghost small')
      ),
      h('div', { class: 'lv-reactions-box' },
        h('div', { class: 'lv-reactions-head' },
          h('span', {}, '💬 واکنش‌های زنده از گوشی یاسین'),
          clearReactionsBtn
        ),
        reactionListEl
      )
    );

    // 2. Quick Lesson / Studio Picker + Live Broadcast + Slide Remote + Mini Preview
    const selectEl = h('select', { 'aria-label': 'انتخاب درس یا استودیو' });

    const specialGroup = h('optgroup', { label: '⚡ بخش‌های ویژه و استودیوها' },
      h('option', { value: '#/' }, '🗺️ صفحهٔ اصلی مسیر یادگیری'),
      h('option', { value: '#/movie' }, '🎬 کارگاه فیلم ماشین زمان یاسین (پروژه مدرسه!)'),
      ...STUDIOS.map((st) => h('option', { value: st.route }, `🔬 استودیو: ${st.label}`)),
      h('option', { value: '#/duel' }, '🏆 صحنهٔ دوئل خانوادگی (با بابا)'),
      h('option', { value: '#/secret' }, '✉️ نامهٔ مخفی باینری')
    );
    selectEl.appendChild(specialGroup);

    (App.chapters || []).forEach((ch) => {
      const grp = h('optgroup', {
        label: (ch.num === 0 ? 'شروع' : 'مرحله ' + fa(ch.num)) + ': ' + ch.emoji + ' ' + ch.title
      });
      grp.appendChild(h('option', { value: '#/c/' + ch.id }, `📚 فهرست مرحله: ${ch.title}`));
      (ch.lessons || []).forEach((l, idx) => {
        grp.appendChild(h('option', { value: `#/l/${ch.id}/${l.id}` }, `${fa(idx + 1)}. ${l.emoji || '📘'} ${l.title}`));
      });
      selectEl.appendChild(grp);
    });

    const quickTargets = [
      { label: '🎬 فیلم ماشین زمان', route: '#/movie' },
      ...STUDIOS.map((s) => ({ label: s.label, route: s.route })),
      { label: '🏆 دوئل', route: '#/duel' },
      { label: '✉️ نامهٔ مخفی', route: '#/secret' }
    ];

    const jumpBtns = [];
    const jumpGrid = h('div', { class: 'lv-jump-grid' }, quickTargets.map((item) => {
      const b = h('button', {
        type: 'button',
        class: 'lv-jump-btn',
        onclick: () => {
          kit.sound('whoosh');
          selectEl.value = item.route;
          broadcastRoute(item.route, 0);
        }
      }, item.label);
      jumpBtns.push({ el: b, route: item.route });
      return b;
    }));

    const slidePill = h('span', { class: 'lv-slide-pill' });

    function updateRouteControlsUI() {
      const curRoute = normalizeRoute(liveState.targetRoute);
      if (Array.from(selectEl.options).some((o) => o.value === curRoute)) {
        selectEl.value = curRoute;
      }
      jumpBtns.forEach((jb) => jb.el.classList.toggle('active', jb.route === curRoute));
      slidePill.textContent = 'اسلاید ' + fa((liveState.slide || 0) + 1);
    }

    let previewOpen = window.innerWidth >= 960;
    let previewIframe = null;
    const previewContainer = h('div');
    const previewToggleBtn = kit.btn('', () => {
      previewOpen = !previewOpen;
      renderPreviewBox();
    }, 'ghost small');

    function updatePreviewSrc() {
      if (!previewIframe) return;
      const target = baseAppUrl() + toShowHash(liveState.targetRoute);
      if (previewIframe.dataset.lastSrc !== target) {
        previewIframe.dataset.lastSrc = target;
        previewIframe.src = target;
      }
    }

    function renderPreviewBox() {
      previewContainer.innerHTML = '';
      previewToggleBtn.textContent = previewOpen ? '🙈 بستن پیش‌نمایش زنده' : '👁️ نمایش پیش‌نمایش زنده';
      if (!previewOpen) {
        previewIframe = null;
        return;
      }
      const initSrc = baseAppUrl() + toShowHash(liveState.targetRoute);
      previewIframe = h('iframe', {
        class: 'lv-preview-iframe',
        title: 'پیش‌نمایش زندهٔ صفحهٔ یاسین',
        src: initSrc,
        dataset: { lastSrc: initSrc }
      });
      previewContainer.appendChild(
        h('div', { class: 'lv-preview-wrap' },
          h('div', { class: 'lv-preview-bar' },
            h('span', {}, '📺 پیش‌نمایش کوچک زنده (دقیقاً همون چیزی که یاسین می‌بینه)'),
            h('a', { class: 'linklike', href: toShowHash(liveState.targetRoute), target: '_blank', rel: 'noopener' }, 'باز کردن بزرگ ↗')
          ),
          h('div', { class: 'lv-preview-frame-box' }, previewIframe)
        )
      );
    }

    function broadcastRoute(route, slide) {
      const clean = normalizeRoute(route);
      sendEvent('goto', { route: clean, slide: typeof slide === 'number' ? slide : 0 });
      updateRouteControlsUI();
      updatePreviewSrc();
      kit.toast('📡 روی صفحهٔ یاسین پخش شد!');
    }

    const prevSlideBtn = kit.btn('← اسلاید قبل', () => {
      const next = Math.max(0, (liveState.slide || 0) - 1);
      sendEvent('slide', { slide: next });
      updateRouteControlsUI();
    }, 'ghost small');

    const nextSlideBtn = kit.btn('اسلاید بعد →', () => {
      const next = (liveState.slide || 0) + 1;
      sendEvent('slide', { slide: next });
      updateRouteControlsUI();
    }, 'primary small');

    const pickerCard = h('section', { class: 'lv-card' },
      h('div', { class: 'lv-card-head' },
        h('h2', {}, '🎯 انتخاب سریع درس یا استودیو (پخش زنده)'),
        previewToggleBtn
      ),
      selectEl,
      jumpGrid,
      h('div', { class: 'lv-btn-row', style: 'margin-top:6px' },
        kit.btn('📡 بفرست روی صفحهٔ یاسین!', () => {
          broadcastRoute(selectEl.value, 0);
        }, 'primary big')
      ),
      h('div', { class: 'lv-remote-bar' },
        h('span', { class: 'small', style: 'font-weight:800' }, '🎮 ریموت اسلایدهای درس:'),
        h('div', { class: 'lv-btn-row' }, prevSlideBtn, slidePill, nextSlideBtn)
      ),
      previewContainer
    );

    // 3. Magic Call Buttons (Turn toggle, Remote Cheer, Instant Banner)
    const turnLabel = h('span');
    const turnToggleBtn = h('button', {
      type: 'button',
      class: 'lv-turn-toggle',
      onclick: () => {
        const nextVal = !liveState.yasinTurn;
        sendEvent('turn', { yasinTurn: nextVal });
        kit.sound(nextVal ? 'good' : 'click');
        updateTurnUI();
        kit.toast(nextVal ? '🎮 نوبت یاسین روشن شد!' : '👀 برگشت به حالت تماشا');
      }
    }, turnLabel, h('span', { class: 'lv-switch', 'aria-hidden': 'true' }));

    function updateTurnUI() {
      turnToggleBtn.classList.toggle('on', !!liveState.yasinTurn);
      turnLabel.textContent = liveState.yasinTurn
        ? '🎮 نوبت یاسین: کنترل دست خودشه!'
        : '👀 فقط تماشا (نوبت توضیح احمدرضا)';
    }

    const cheerBtn = h('button', {
      type: 'button',
      class: 'lv-cheer-btn',
      onclick: () => {
        kit.sound('win');
        sendEvent('cheer', { from: 'احمدرضا' });
        kit.toast('🎉 تشویق و باران ستاره روی صفحهٔ یاسین رفت!');
      }
    }, '🎉 بفرست تشویق و باران ستاره روی صفحهٔ یاسین!');

    const bannerInput = h('input', {
      type: 'text',
      placeholder: 'پیام فوری برای روی صفحهٔ یاسین بنویس (مثلاً اگه صدا قطع شد)...',
      value: liveState.banner || ''
    });

    function sendBannerText(txt) {
      const clean = String(txt || '').trim();
      bannerInput.value = clean;
      sendEvent('banner', { text: clean });
      if (clean) {
        kit.sound('magic');
        kit.toast('💬 پیام روی صفحهٔ یاسین نمایش داده شد!');
      } else {
        kit.toast('بنر از صفحهٔ یاسین پاک شد.');
      }
    }

    bannerInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendBannerText(bannerInput.value);
      }
    });

    const magicCard = h('section', { class: 'lv-card stack' },
      h('div', { class: 'lv-card-head', style: 'margin-bottom:4px' },
        h('h2', {}, '✨ دکمه‌های جادویی وسط تماس')
      ),
      turnToggleBtn,
      cheerBtn,
      h('div', { class: 'lv-banner-form' },
        h('div', { class: 'small', style: 'font-weight:800' }, '💬 پیام فوری روی صفحهٔ یاسین (اگه صدا قطع شد):'),
        h('div', { class: 'lv-banner-input-row' },
          bannerInput,
          kit.btn('ارسال روی صفحه', () => sendBannerText(bannerInput.value), 'primary small'),
          kit.btn('پاک کن', () => sendBannerText(''), 'ghost small')
        ),
        h('div', { class: 'lv-preset-row' }, PRESET_BANNERS.map((msg) =>
          h('button', {
            type: 'button',
            class: 'lv-chip-btn',
            onclick: () => sendBannerText(msg)
          }, msg)
        ))
      )
    );

    /* ---------- RIGHT COLUMN ---------- */
    // 1. Live Duel Scoreboard (with Dad as Judge)
    const yScoreEl = h('span', { class: 'lv-score-num' });
    const aScoreEl = h('span', { class: 'lv-score-num' });

    function updateScoreUI() {
      yScoreEl.textContent = fa(liveState.yasinScore || 0);
      aScoreEl.textContent = fa(liveState.ahmadScore || 0);
    }

    const duelCard = h('section', { class: 'lv-card' },
      h('div', { class: 'lv-card-head' },
        h('h2', {}, '🏆 تابلوی زندهٔ دوئل (با داوری بابا!)'),
        h('span', { class: 'pill' }, 'همگام زنده')
      ),
      h('div', { class: 'lv-score-grid' },
        h('div', { class: 'lv-score-box yasin' },
          h('div', { class: 'lv-score-name' }, '⚡ یاسین'),
          h('div', { class: 'lv-score-ctrl' },
            h('button', {
              type: 'button', class: 'lv-score-btn', title: 'کم کردن امتیاز یاسین',
              onclick: () => { kit.sound('click'); setScores(Math.max(0, liveState.yasinScore - 1), liveState.ahmadScore); }
            }, '−'),
            yScoreEl,
            h('button', {
              type: 'button', class: 'lv-score-btn', title: 'اضافه کردن امتیاز یاسین',
              onclick: () => { kit.sound('good'); setScores(liveState.yasinScore + 1, liveState.ahmadScore); }
            }, '+')
          )
        ),
        h('div', { class: 'lv-score-box ahmad' },
          h('div', { class: 'lv-score-name' }, '🧑🏻‍💻 احمدرضا'),
          h('div', { class: 'lv-score-ctrl' },
            h('button', {
              type: 'button', class: 'lv-score-btn', title: 'کم کردن امتیاز احمدرضا',
              onclick: () => { kit.sound('click'); setScores(liveState.yasinScore, Math.max(0, liveState.ahmadScore - 1)); }
            }, '−'),
            aScoreEl,
            h('button', {
              type: 'button', class: 'lv-score-btn', title: 'اضافه کردن امتیاز احمدرضا',
              onclick: () => { kit.sound('pop'); setScores(liveState.yasinScore, liveState.ahmadScore + 1); }
            }, '+')
          )
        )
      ),
      h('div', { class: 'lv-btn-row', style: 'justify-content:space-between' },
        kit.btn('🔄 صفر کردن امتیازها', () => {
          setScores(0, 0);
          kit.toast('امتیازهای دوئل صفر شد 🔄');
        }, 'ghost small'),
        h('a', { class: 'btn primary small', href: '#/duel' }, 'باز کردن صحنهٔ دوئل بزرگ ←')
      )
    );

    // 2. Quick FAQ ("اگه یاسین پرسید...")
    const faqList = h('div', { class: 'lv-faq-list' }, TEACHER_FAQS.map((item) => {
      const box = h('div', { class: 'lv-faq-item' });
      const qBtn = h('button', {
        type: 'button',
        class: 'lv-faq-q',
        onclick: () => {
          kit.sound('click');
          box.classList.toggle('open');
        }
      }, h('span', {}, '❓ ' + item.q), h('span', { class: 'lv-faq-chev' }, '▾'));
      const aDiv = h('div', { class: 'lv-faq-a' }, item.a);
      box.append(qBtn, aDiv);
      return box;
    }));

    const faqCard = h('section', { class: 'lv-card' },
      h('div', { class: 'lv-card-head' },
        h('h2', {}, '💡 اگه یاسین پرسید... (جواب‌های آمادهٔ برادرانه)')
      ),
      faqList
    );

    // 3. Rescue Cards ("اگه وسط تماس گیر کردی...")
    const rescueCard = h('section', { class: 'lv-card' },
      h('div', { class: 'lv-card-head' },
        h('h2', {}, '🛠️ اگه وسط تماس گیر کردی...')
      ),
      h('div', { class: 'lv-rescue-grid' }, RESCUE_CARDS.map((rc) =>
        h('div', { class: 'lv-rescue-card' },
          h('div', { class: 'lv-rescue-head' }, h('span', {}, rc.emoji), h('span', {}, rc.title)),
          h('p', { class: 'lv-rescue-tip' }, rc.tip),
          rc.actions.length ? h('div', { class: 'lv-btn-row' }, rc.actions.map((act) =>
            kit.btn(act.label, () => {
              if (act.route) {
                selectEl.value = act.route;
                broadcastRoute(act.route, 0);
              } else if (act.banner) {
                sendBannerText(act.banner);
              }
            }, 'ghost small')
          )) : null
        )
      ))
    );

    // 4. Pre-Call Checklist (persisted in kit.store)
    const savedChecks = Object.assign({}, kit.store.get('teacherChecklist', {}));
    const checkCountPill = h('span', { class: 'pill' });
    const checkItemsEl = h('div', { class: 'lv-check-list' });

    function updateCheckCount() {
      const done = CHECKLIST_ITEMS.filter((c) => savedChecks[c.id]).length;
      checkCountPill.textContent = `${fa(done)} از ${fa(CHECKLIST_ITEMS.length)}`;
      checkCountPill.className = 'pill' + (done === CHECKLIST_ITEMS.length ? ' good' : '');
    }

    CHECKLIST_ITEMS.forEach((item) => {
      const cb = h('input', { type: 'checkbox' });
      cb.checked = !!savedChecks[item.id];
      const lbl = h('label', { class: 'lv-check-item' + (cb.checked ? ' done' : '') }, cb, h('span', {}, item.text));
      cb.addEventListener('change', () => {
        kit.sound(cb.checked ? 'good' : 'click');
        savedChecks[item.id] = cb.checked;
        lbl.classList.toggle('done', cb.checked);
        kit.store.set('teacherChecklist', savedChecks);
        updateCheckCount();
      });
      checkItemsEl.appendChild(lbl);
    });

    const checklistCard = h('section', { class: 'lv-card' },
      h('div', { class: 'lv-card-head' },
        h('h2', {}, '✅ چک‌لیست قبل از زنگ'),
        checkCountPill
      ),
      checkItemsEl
    );

    // Assemble 2-column cockpit
    const wrap = h('div', { class: 'lv-wrap' },
      header,
      h('div', { class: 'lv-grid' },
        h('div', { class: 'lv-col' }, connectCard, pickerCard, magicCard),
        h('div', { class: 'lv-col' }, duelCard, faqCard, rescueCard, checklistCard)
      )
    );
    app.appendChild(wrap);

    // Initial UI sync
    updateConnectionUI();
    renderReactions();
    updateRouteControlsUI();
    renderPreviewBox();
    updateTurnUI();
    updateScoreUI();
    updateCheckCount();

    // Subscribe to LiveSync updates with automatic cleanup!
    kit.onCleanup(on((evt) => {
      if (evt.type === 'scores') updateScoreUI();
      if (evt.type === 'turn') updateTurnUI();
      if (evt.type === 'goto' || evt.type === 'slide') {
        updateRouteControlsUI();
        if (evt.type === 'goto') updatePreviewSrc();
      }
      if (evt.type === 'reaction' && evt.remote) {
        const p = evt.payload || {};
        reactionLog.unshift({
          emoji: p.emoji || '💬',
          label: p.label || 'واکنش از یاسین',
          time: formatClockNow()
        });
        if (reactionLog.length > 10) reactionLog.length = 10;
        renderReactions();
        kit.sound(p.code === 'question' ? 'magic' : 'pop');
        kit.toast(`📱 یاسین: ${p.emoji || ''} ${p.label || ''}`, 3200);
      }
      if (evt.type === 'ping' && evt.remote) {
        reactionLog.unshift({
          emoji: '📱',
          label: 'یاسین وصل شد به کلاس!',
          time: formatClockNow()
        });
        if (reactionLog.length > 10) reactionLog.length = 10;
        renderReactions();
        kit.sound('good');
        kit.toast('🟢 یاسین الان وصل شد به کلاس!', 2800);
      }
    }));

    kit.onCleanup(onStatus(() => {
      updateConnectionUI();
    }));
  };

  /* =========================================================
     Route 2: Student Live Room (#/join/<roomId>)
     ========================================================= */
  App.joinRenderer = function (app, kit, roomIdParam) {
    injectStyles();
    document.title = 'کلاس زندهٔ احمدرضا • آکادمی هوش مصنوعی یاسین';
    const { h } = kit;

    const cleanId = cleanRoomId(roomIdParam);
    const shell = h('section', { class: 'lv-join-shell' });

    if (!cleanId) {
      // No room ID in URL — let Yasin type or paste room code
      const codeInput = h('input', {
        type: 'text',
        class: 'lv-join-input',
        placeholder: 'ya-xxxxxxxx',
        autocomplete: 'off',
        spellcheck: 'false'
      });

      const connectFromInput = () => {
        const parsed = cleanRoomId(codeInput.value);
        if (!parsed) {
          kit.sound('bad');
          kit.toast('کد اتاق رو بنویس یا پیست کن (مثلاً ya-xxxxxxxx)');
          codeInput.focus();
          return;
        }
        kit.sound('magic');
        joinAsStudent(parsed);
        navigateToSyncedShow(liveState.targetRoute, liveState.slide);
      };

      codeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          connectFromInput();
        }
      });

      const card = h('div', { class: 'lv-join-card pop-in' },
        kit.mascot({ size: 108, mood: 'happy', wave: true }),
        h('h1', {}, 'سلام یاسین! 👋'),
        h('p', {}, 'کد اتاق کلاس احمدرضا رو اینجا بنویس (یا همون لینکی که برات فرستاده رو پیست کن) تا مستقیم وصل بشی به کلاس زنده!'),
        codeInput,
        kit.btn('🚀 وصل شو به کلاس احمدرضا!', connectFromInput, 'primary big'),
        h('a', { class: 'linklike small', href: '#/' }, 'یا برو به صفحهٔ اصلی آکادمی')
      );
      shell.appendChild(card);
      app.appendChild(shell);
      return;
    }

    // Room ID present: warm up LiveSync right away!
    connectRoom(cleanId);

    const statusBadge = h('span', { class: 'lv-status-pill' });
    function updateJoinStatus() {
      const st = getStatus();
      statusBadge.textContent = statusText(st);
      statusBadge.className = 'lv-status-pill ' + (st.online === 'connected' ? 'online' : 'offline');
    }
    updateJoinStatus();
    kit.onCleanup(onStatus(updateJoinStatus));

    const connectBtn = kit.btn('🚀 وصل شو به کلاس احمدرضا!', () => {
      kit.sound('magic');
      joinAsStudent(cleanId);
      kit.toast('🟢 وصل شدی به کلاس زندهٔ احمدرضا! بزن بریم 🚀');
      navigateToSyncedShow(liveState.targetRoute, liveState.slide);
    }, 'primary big');

    const card = h('div', { class: 'lv-join-card pop-in' },
      kit.mascot({ size: 112, mood: 'love', wave: true }),
      h('h1', {}, 'سلام یاسین! 👋'),
      h('p', {}, 'کلاس زندهٔ احمدرضا آماده‌ست. دکمه رو بزن تا وصل بشی و هر چی روی لپ‌تاپ احمدرضا باز می‌شه اینجا هم همزمان ببینی!'),
      h('div', { class: 'lv-join-code-pill' },
        h('span', {}, '🔑 کد کلاس:'),
        h('span', { class: 'mono' }, cleanId)
      ),
      statusBadge,
      connectBtn,
      h('a', { class: 'linklike small', href: '#/' }, 'بازگشت به صفحهٔ اصلی')
    );

    shell.appendChild(card);
    app.appendChild(shell);
  };
})();

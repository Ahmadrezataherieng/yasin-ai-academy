/* =========================================================
   مرحلهٔ ۳ — چجوری یاد می‌گیره؟ (یادگیری ماشین واقعی — نسخهٔ ۲)
   ۴ درس تمیز، قدم‌به‌قدم و کاملاً تعاملی:
   1. features     — ۱ چیه؟ سیب چیه؟ گربه چیه؟ (ویژگی‌های عددی + ماتریس ۵×۵)
   2. supervised   — یادگیری با نظارت (فلش‌کارت + آزمایشگاه زنده kNN میوه‌ها)
   3. three-ways   — بدون نظارت (K-Means) + تقویتی (Q-Learning) + جدول مقایسه
   4. data-overfit — سوگیری داده (Bias) + حفظ کردن در برابر فهمیدن (Overfitting)
   ========================================================= */
(function () {
  'use strict';

  const STYLE = `
  .ch3-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin-bottom:12px}
  .ch3-chip-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:14px;cursor:pointer;
    border:2px solid var(--card-border);background:var(--chip);font-weight:800;color:var(--text);
    transition:transform .15s,border-color .2s,background .2s,box-shadow .2s}
  .ch3-chip-btn:hover{transform:translateY(-2px);border-color:var(--accent)}
  .ch3-chip-btn.active{border-color:var(--fc,var(--accent));background:color-mix(in srgb,var(--fc,var(--accent)) 16%,var(--card-solid));
    box-shadow:0 0 0 3px color-mix(in srgb,var(--fc,var(--accent)) 22%,transparent)}
  .ch3-feat-grid{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr);gap:18px;align-items:center;margin-top:12px}
  @media (max-width:700px){.ch3-feat-grid{grid-template-columns:1fr}}
  .ch3-preview-box{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
    padding:18px 14px;border-radius:18px;background:var(--chip);border:1.5px solid var(--card-border);text-align:center;min-height:210px}
  .ch3-px5{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:170px;direction:ltr;margin:4px auto}
  .ch3-px5-cell{aspect-ratio:1;border-radius:8px;border:1.5px solid var(--card-border);background:var(--card-solid);
    display:grid;place-items:center;font-family:ui-monospace,Consolas,monospace;font-size:.82rem;font-weight:900;color:var(--muted);
    cursor:pointer;transition:transform .12s,background .18s,color .18s,border-color .18s;user-select:none}
  .ch3-px5-cell:hover{transform:scale(1.07);border-color:var(--accent)}
  .ch3-px5-cell.on{background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;border-color:transparent;
    box-shadow:0 4px 12px color-mix(in srgb,var(--accent) 34%,transparent)}
  .ch3-px5-cell.readonly{cursor:default}
  .ch3-px5-cell.readonly:hover{transform:none}
  .ch3-fbar-list{display:grid;gap:9px}
  .ch3-fbar-row{display:grid;grid-template-columns:120px 1fr 52px;gap:10px;align-items:center;font-weight:700;font-size:.92rem}
  .ch3-fbar-track{height:14px;border-radius:999px;background:var(--chip);border:1px solid var(--card-border);overflow:hidden}
  .ch3-fbar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--accent3));transition:width .35s cubic-bezier(.2,.8,.2,1)}
  .ch3-vec-strip{margin-top:12px;padding:10px 14px;border-radius:14px;background:var(--chip);border:1px solid var(--card-border);
    font-size:.86rem;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between}
  .ch3-knn-layout{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start}
  @media (max-width:780px){.ch3-knn-layout{grid-template-columns:1fr}}
  .ch3-panel{background:var(--chip);border:1.5px solid var(--card-border);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
  .ch3-verdict{padding:12px 14px;border-radius:14px;background:var(--card-solid);border:2px solid var(--card-border);font-size:.95rem}
  .ch3-verdict.good{border-color:var(--good);background:color-mix(in srgb,var(--good) 10%,var(--card-solid))}
  .ch3-verdict.warn{border-color:var(--warn);background:color-mix(in srgb,var(--warn) 12%,var(--card-solid))}
  .ch3-verdict.accent{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 9%,var(--card-solid))}
  .ch3-fc-card{display:grid;place-items:center;gap:10px;padding:24px 16px;border-radius:20px;background:var(--card-solid);
    border:2px solid var(--card-border);min-height:195px;text-align:center}
  .ch3-fc-emoji{font-size:4rem;line-height:1.1}
  .ch3-qwrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;align-items:start}
  @media (max-width:760px){.ch3-qwrap{grid-template-columns:1fr}}
  .ch3-stat-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:8px}
  .ch3-stat{background:var(--chip);border:1px solid var(--card-border);border-radius:14px;padding:8px 6px;text-align:center}
  .ch3-stat b{display:block;font-size:1.12rem;line-height:1.3}
  .ch3-stat small{color:var(--muted);font-size:.78rem}
  .ch3-table-wrap{overflow-x:auto;margin:12px 0;border-radius:18px;border:1.5px solid var(--card-border);background:var(--card-solid)}
  .ch3-table{width:100%;border-collapse:collapse;min-width:520px;font-size:.94rem}
  .ch3-table th,.ch3-table td{padding:11px 14px;text-align:right;border-bottom:1px solid var(--card-border)}
  .ch3-table th{background:var(--chip);font-weight:900;color:var(--accent)}
  .ch3-table tr:last-child td{border-bottom:0}
  .ch3-meter{height:16px;border-radius:999px;background:var(--chip);border:1px solid var(--card-border);overflow:hidden;margin:8px 0}
  .ch3-meter i{display:block;height:100%;border-radius:999px;transition:width .5s cubic-bezier(.2,.8,.2,1),background .35s}
  .ch3-deck{display:grid;grid-template-columns:repeat(auto-fill,minmax(126px,1fr));gap:10px;margin:10px 0}
  .ch3-acard{position:relative;padding:10px 8px;border-radius:16px;background:var(--card-solid);border:2px solid var(--card-border);
    text-align:center;cursor:pointer;transition:transform .16s,border-color .2s,box-shadow .2s;user-select:none}
  .ch3-acard:hover{transform:translateY(-3px);border-color:var(--accent)}
  .ch3-acard.picked{border-color:var(--good);background:color-mix(in srgb,var(--good) 11%,var(--card-solid))}
  .ch3-acard.res-ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 11%,var(--card-solid));cursor:default}
  .ch3-acard.res-bad{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 11%,var(--card-solid));cursor:default}
  .ch3-acard-name{font-weight:800;font-size:.86rem;line-height:1.4;margin-top:4px}
  .ch3-acard-sub{font-size:.76rem;color:var(--muted);margin-top:2px}
  .ch3-tag-corner{position:absolute;top:6px;left:6px;font-size:.72rem;font-weight:800;padding:1px 7px;border-radius:999px;
    background:var(--chip);border:1px solid var(--card-border)}
  .ch3-tag-corner.cat{background:color-mix(in srgb,var(--good) 20%,var(--card-solid));border-color:var(--good)}
  .ch3-tag-corner.notcat{background:color-mix(in srgb,var(--accent) 18%,var(--card-solid));border-color:var(--accent)}
  .ch3-score-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0}
  @media (max-width:540px){.ch3-score-row{grid-template-columns:1fr}}
  `;
  if (!document.getElementById('css-learning')) {
    document.head.appendChild(Object.assign(document.createElement('style'), { id: 'css-learning', textContent: STYLE }));
  }

  /* Theme-aware canvas palette (v2: daylight, pastel = light; space = dark) */
  function themePal() {
    const cs = getComputedStyle(document.body);
    const get = (v, fb) => (cs.getPropertyValue(v) || '').trim() || fb;
    const isLight = document.body.dataset.theme !== 'space';
    return {
      isLight,
      bg: get('--card-solid', isLight ? '#ffffff' : '#151e47'),
      text: get('--text', isLight ? '#172038' : '#eef3ff'),
      muted: get('--muted', isLight ? '#5a6787' : '#a9b6e6'),
      border: get('--card-border', isLight ? 'rgba(37,99,235,.16)' : 'rgba(160,185,255,.22)'),
      accent: get('--accent', '#2563eb'),
      accent2: get('--accent2', '#7c3aed'),
      accent3: get('--accent3', '#0ea5a4'),
      good: get('--good', '#10b981'),
      bad: get('--bad', '#ef4444'),
      warn: get('--warn', '#f59e0b'),
      grid: isLight ? 'rgba(23,32,56,.08)' : 'rgba(255,255,255,.09)'
    };
  }

  function onThemeChange(kit, fn) {
    kit.listen(document, 'app:theme', () => kit.timeout(fn, 25));
  }

  /* Crisp SVG animal cards for Bias lab */
  function animalSVG(kind, coat, opts = {}) {
    const bg = opts.bg || 'rgba(37,99,235,.07)';
    const eyeCol = coat === '#1f2433' ? '#fde047' : '#172038';
    const nose = kind === 'cat' ? '#f472b6' : kind === 'fox' ? '#1c1c28' : '#2d2438';
    if (kind === 'cat') {
      return `<svg viewBox="0 0 80 72" width="66" height="60" aria-hidden="true">
        <rect x="4" y="4" width="72" height="64" rx="16" fill="${bg}"/>
        <polygon points="18,32 14,10 34,20" fill="${coat}" stroke="#0002" stroke-width="1.5"/>
        <polygon points="62,32 66,10 46,20" fill="${coat}" stroke="#0002" stroke-width="1.5"/>
        <polygon points="20,27 18,15 30,21" fill="#f9a8d4" opacity=".7"/>
        <polygon points="60,27 62,15 50,21" fill="#f9a8d4" opacity=".7"/>
        <ellipse cx="40" cy="40" rx="${opts.hairless ? 20 : 23}" ry="${opts.hairless ? 21 : 20}" fill="${coat}" stroke="#0002" stroke-width="1.5"/>
        ${opts.stripe ? '<path d="M34 21 v8 M40 20 v10 M46 21 v8" stroke="#c2410c" stroke-width="2.6" stroke-linecap="round"/>' : ''}
        ${opts.hairless ? '<path d="M32 27 Q40 24 48 27 M34 31 Q40 29 46 31" stroke="#b98a8a" stroke-width="1.5" fill="none"/>' : ''}
        <circle cx="31" cy="39" r="3.6" fill="${eyeCol}"/><circle cx="49" cy="39" r="3.6" fill="${eyeCol}"/>
        <circle cx="32.2" cy="37.8" r="1.2" fill="#fff"/><circle cx="50.2" cy="37.8" r="1.2" fill="#fff"/>
        <polygon points="40,46 36.5,42.5 43.5,42.5" fill="${nose}"/>
        <path d="M36 50 Q40 53 44 50" stroke="${coat === '#1f2433' ? '#cbd5ff' : '#3a2d45'}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M14 42 L26 44 M14 47 L26 47 M66 42 L54 44 M66 47 L54 47" stroke="${coat === '#1f2433' ? '#9aa6d6' : '#554762'}" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`;
    }
    if (kind === 'fox') {
      return `<svg viewBox="0 0 80 72" width="66" height="60" aria-hidden="true">
        <rect x="4" y="4" width="72" height="64" rx="16" fill="${bg}"/>
        <polygon points="16,33 13,8 35,22" fill="${coat}"/><polygon points="64,33 67,8 45,22" fill="${coat}"/>
        <polygon points="19,28 17,13 30,22" fill="#2a1e2e"/><polygon points="61,28 63,13 50,22" fill="#2a1e2e"/>
        <polygon points="40,59 16,35 40,20 64,35" fill="${coat}"/>
        <polygon points="40,59 23,41 40,44 57,41" fill="#fff6ea"/>
        <circle cx="31" cy="36" r="3.2" fill="#1b1b2a"/><circle cx="49" cy="36" r="3.2" fill="#1b1b2a"/>
        <circle cx="40" cy="54" r="3.6" fill="#1b1b2a"/>
      </svg>`;
    }
    if (kind === 'dog') {
      return `<svg viewBox="0 0 80 72" width="66" height="60" aria-hidden="true">
        <rect x="4" y="4" width="72" height="64" rx="16" fill="${bg}"/>
        <ellipse cx="18" cy="38" rx="8" ry="16" fill="${opts.ear || '#5a3a22'}" transform="rotate(14 18 38)"/>
        <ellipse cx="62" cy="38" rx="8" ry="16" fill="${opts.ear || '#5a3a22'}" transform="rotate(-14 62 38)"/>
        <ellipse cx="40" cy="39" rx="22" ry="20" fill="${coat}" stroke="#0002" stroke-width="1.5"/>
        <ellipse cx="40" cy="48" rx="12" ry="8" fill="#f7e7d4" opacity=".88"/>
        <circle cx="31" cy="35" r="3.5" fill="${eyeCol}"/><circle cx="49" cy="35" r="3.5" fill="${eyeCol}"/>
        <circle cx="32" cy="34" r="1.1" fill="#fff"/><circle cx="50" cy="34" r="1.1" fill="#fff"/>
        <ellipse cx="40" cy="45" rx="4.5" ry="3.2" fill="#231c2c"/>
        <path d="M35 51 Q40 56 45 51" stroke="#3a2d45" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>`;
    }
    if (kind === 'rabbit') {
      return `<svg viewBox="0 0 80 72" width="66" height="60" aria-hidden="true">
        <rect x="4" y="4" width="72" height="64" rx="16" fill="${bg}"/>
        <ellipse cx="30" cy="19" rx="6" ry="15" fill="${coat}" stroke="#0002" stroke-width="1.2"/>
        <ellipse cx="50" cy="19" rx="6" ry="15" fill="${coat}" stroke="#0002" stroke-width="1.2"/>
        <ellipse cx="30" cy="20" rx="3" ry="10" fill="#fbcfe8"/><ellipse cx="50" cy="20" rx="3" ry="10" fill="#fbcfe8"/>
        <ellipse cx="40" cy="44" rx="20" ry="17" fill="${coat}" stroke="#0002" stroke-width="1.4"/>
        <circle cx="32" cy="41" r="3.2" fill="#1e293b"/><circle cx="48" cy="41" r="3.2" fill="#1e293b"/>
        <ellipse cx="40" cy="47" rx="3" ry="2.2" fill="#f472b6"/>
        <path d="M36 52 Q40 55 44 52" stroke="#475569" stroke-width="1.8" fill="none"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 80 72" width="66" height="60" aria-hidden="true">
      <rect x="4" y="4" width="72" height="64" rx="16" fill="${bg}"/>
      <circle cx="22" cy="21" r="8" fill="#1c2030"/><circle cx="58" cy="21" r="8" fill="#1c2030"/>
      <ellipse cx="40" cy="41" rx="22" ry="19" fill="#f7f9ff" stroke="#0002" stroke-width="1.4"/>
      <ellipse cx="30" cy="39" rx="6.5" ry="5.5" fill="#1c2030" transform="rotate(-15 30 39)"/>
      <ellipse cx="50" cy="39" rx="6.5" ry="5.5" fill="#1c2030" transform="rotate(15 50 39)"/>
      <circle cx="30" cy="38" r="2" fill="#fff"/><circle cx="50" cy="38" r="2" fill="#fff"/>
      <ellipse cx="40" cy="46" rx="4" ry="2.6" fill="#1c2030"/>
      <path d="M36 51 Q40 54 44 51" stroke="#1c2030" stroke-width="2" fill="none"/>
    </svg>`;
  }

  /* =========================================================
     REGISTER CHAPTER 3
     ========================================================= */
  App.registerChapter({
    id: 'learning',
    num: 3,
    color: '#0ea5a4',
    emoji: '📚',
    cover: 'ch03.jpg',
    title: 'چجوری یاد می‌گیره؟',
    subtitle: 'از تبدیل دنیا به عدد تا ۳ روش واقعی یادگیری ماشین و خطاهای معروفش',
    intro: 'داداش ببین قضیه از این قراره: کامپیوتر نه چشم داره نه مغزِ زنده، ولی می‌تونه از <b>مثال‌ها</b> یاد بگیره! توی این مرحله از صفرِ صفر می‌ریم جلو: اول می‌بینیم اصلاً «سیب»، «گربه» و «عدد ۱ و ۲ و ۳» برای کامپیوتر یعنی چی، بعد با هر ۳ روش یادگیری واقعی کار می‌کنیم.',
    lessons: [

      /* -------------------------------------------------------
         LESSON 1: features — ۱ چیه؟ سیب چیه؟ گربه چیه؟
         ------------------------------------------------------- */
      {
        id: 'features',
        emoji: '🔢',
        title: '۱ چیه؟ سیب چیه؟ گربه چیه؟',
        desc: 'کامپیوتر چشم نداره — ببین چجوری هر چیز و هر عددی رو به ویژگی‌های عددی تبدیل می‌کنه!',
        render(stage, kit) {
          const { h, fa } = kit;
          const ITEMS = [
            {
              id: 'apple', type: 'obj', label: '🍎 سیب', emoji: '🍎', title: 'سیب قرمز',
              desc: 'کامپیوتر مزهٔ سیب رو نمی‌فهمه؛ فقط ویژگی‌های عددیش رو می‌بینه:',
              feats: [
                { name: 'قرمزی رنگ', val: 95, txt: '۹۵٪' },
                { name: 'اندازه', val: 35, txt: 'متوسط (۳۵)' },
                { name: 'گوش تیز', val: 0, txt: 'نداره (۰)' },
                { name: 'تعداد پا', val: 0, txt: '۰ پا' },
                { name: 'شیرینی', val: 85, txt: '۸۵٪' }
              ],
              vec: '[۰.۹۵, ۰.۳۵, ۰, ۰, ۰.۸۵]'
            },
            {
              id: 'cat', type: 'obj', label: '🐱 گربه', emoji: '🐱', title: 'گربه',
              desc: 'برای کامپیوتر، گربه یعنی این ترکیب مشخص از عددها:',
              feats: [
                { name: 'گوش تیز', val: 100, txt: 'داره (۱)' },
                { name: 'سبیل بلند', val: 100, txt: 'داره (۱)' },
                { name: 'تعداد پا', val: 80, txt: '۴ پا' },
                { name: 'پارس کردن', val: 0, txt: 'نه (۰)' },
                { name: 'اندازه', val: 50, txt: 'متوسط (۵۰)' }
              ],
              vec: '[۱, ۱, ۴, ۰, ۰.۵۰]'
            },
            {
              id: 'dog', type: 'obj', label: '🐶 سگ', emoji: '🐶', title: 'سگ',
              desc: 'ببین سگ با گربه توی تعداد پا شبیهه، ولی توی بقیهٔ عددها فرق داره:',
              feats: [
                { name: 'گوش تیز', val: 20, txt: 'افتاده (۰.۲)' },
                { name: 'سبیل بلند', val: 15, txt: 'کم (۰.۱۵)' },
                { name: 'تعداد پا', val: 80, txt: '۴ پا' },
                { name: 'پارس کردن', val: 100, txt: 'بله (۱)' },
                { name: 'اندازه', val: 75, txt: 'بزرگ‌تر (۷۵)' }
              ],
              vec: '[۰.۲, ۰.۱۵, ۴, ۱, ۰.۷۵]'
            },
            {
              id: 'd1', type: 'digit', label: 'عدد ۱', title: 'عدد «۱» برای کامپیوتر',
              desc: 'کامپیوتر شکل «۱» رو مثل یه جدول ۵×۵ پیکسل می‌بینه: هر خونه یا خاموشه (۰) یا روشنه (۱)! روی خونه‌ها کلیک کن تا تغییرش رو ببینی:',
              grid: [
                0, 0, 1, 0, 0,
                0, 1, 1, 0, 0,
                0, 0, 1, 0, 0,
                0, 0, 1, 0, 0,
                0, 1, 1, 1, 0
              ],
              summary: 'یه خط عمودی صاف دقیقاً وسط جدول • بدون خمیدگی'
            },
            {
              id: 'd2', type: 'digit', label: 'عدد ۲', title: 'عدد «۲» برای کامپیوتر',
              desc: 'توی جدول ۵×۵، «۲» بالای خمیده و یه خط افقی صاف در پایین داره:',
              grid: [
                0, 1, 1, 1, 0,
                1, 0, 0, 0, 1,
                0, 0, 1, 1, 0,
                0, 1, 0, 0, 0,
                1, 1, 1, 1, 1
              ],
              summary: 'قوس بالا + خط مورب وسط + کف افقی کامل در پایین'
            },
            {
              id: 'd3', type: 'digit', label: 'عدد ۳', title: 'عدد «۳» برای کامپیوتر',
              desc: 'توی جدول ۵×۵، «۳» دو تا قوس به سمت راست داره و سمت چپش بازه:',
              grid: [
                1, 1, 1, 1, 0,
                0, 0, 0, 0, 1,
                0, 1, 1, 1, 0,
                0, 0, 0, 0, 1,
                1, 1, 1, 1, 0
              ],
              summary: 'سه خط افقی (بالا، وسط، پایین) وصل به ستون راست'
            }
          ];

          kit.flow(stage, [
            // Slide 1: Feature Card Explorer (Objects + 5x5 Digit Pixel Matrix)
            (el, ctl) => {
              ctl.wait();
              let unlocked = false;
              const visited = new Set(['apple']);
              let curId = 'apple';
              let activeGrid = null;

              el.append(kit.say('یاسین قبل از هر چیز یه سوال اساسی: کامپیوتر اصلاً از کجا می‌فهمه <b>«سیب 🍎»</b> چیه، <b>«گربه 🐱»</b> چیه یا <b>«عدد ۲»</b> چیه؟ نه چشم داره، نه خاطره! مهندسا اول هر چیزی رو به یه <b>کارت ویژگی‌های عددی (Features)</b> تبدیل می‌کنن. روی دکمه‌های پایین بزن و خودت ببین!'));

              const tabBar = h('div', { class: 'ch3-toolbar' });
              const body = h('div');

              function renderItem() {
                const it = ITEMS.find((x) => x.id === curId) || ITEMS[0];
                tabBar.innerHTML = '';
                ITEMS.forEach((x) => {
                  const b = h('button', {
                    type: 'button',
                    class: 'ch3-chip-btn' + (x.id === curId ? ' active' : ''),
                    onclick: () => {
                      curId = x.id;
                      activeGrid = x.grid ? x.grid.slice() : null;
                      visited.add(x.id);
                      kit.sound('click');
                      renderItem();
                      const hasObj = visited.has('apple') || visited.has('cat') || visited.has('dog');
                      const hasDig = visited.has('d1') || visited.has('d2') || visited.has('d3');
                      if (!unlocked && visited.size >= 3 && hasObj && hasDig) {
                        unlocked = true;
                        ctl.unlock();
                      }
                    }
                  }, x.label);
                  tabBar.append(b);
                });

                body.innerHTML = '';
                if (it.type === 'obj') {
                  const bars = h('div', { class: 'ch3-fbar-list' }, it.feats.map((f) =>
                    h('div', { class: 'ch3-fbar-row' },
                      h('span', {}, f.name),
                      h('div', { class: 'ch3-fbar-track' }, h('div', { class: 'ch3-fbar-fill', style: `width:${f.val}%` })),
                      h('span', { class: 'small', style: 'text-align:left' }, f.txt)
                    )
                  ));
                  body.append(
                    h('p', { class: 'small muted', style: 'margin:0 0 8px' }, it.desc),
                    h('div', { class: 'ch3-feat-grid' },
                      h('div', { class: 'ch3-preview-box' },
                        h('div', { class: 'big-emoji' }, it.emoji),
                        h('b', { style: 'font-size:1.15rem' }, it.title),
                        h('span', { class: 'pill' }, 'تبدیل به ۵ عدد')),
                      h('div', {},
                        bars,
                        h('div', { class: 'ch3-vec-strip' },
                          h('span', { class: 'muted' }, 'بردار عددی (Feature Vector):'),
                          h('b', { class: 'mono', style: 'color:var(--accent)' }, it.vec)))
                    )
                  );
                } else {
                  if (!activeGrid) activeGrid = it.grid.slice();
                  const gridEl = h('div', { class: 'ch3-px5' });
                  const countLit = () => activeGrid.reduce((s, v) => s + v, 0);
                  const vecOut = h('div', { class: 'mono', style: 'font-size:.82rem;color:var(--accent);word-break:break-all;text-align:left' });
                  const statBar = h('div', { class: 'ch3-fbar-list' });

                  function drawGrid() {
                    gridEl.innerHTML = '';
                    activeGrid.forEach((v, idx) => {
                      const cell = h('button', {
                        type: 'button',
                        class: 'ch3-px5-cell' + (v ? ' on' : ''),
                        onclick: () => {
                          activeGrid[idx] = activeGrid[idx] ? 0 : 1;
                          kit.sound(activeGrid[idx] ? 'pop' : 'click');
                          drawGrid();
                        }
                      }, fa(v));
                      gridEl.append(cell);
                    });
                    const lit = countLit();
                    const topLit = activeGrid.slice(0, 10).reduce((s, v) => s + v, 0);
                    const botLit = activeGrid.slice(15, 25).reduce((s, v) => s + v, 0);
                    const midCol = [2, 7, 12, 17, 22].reduce((s, i) => s + activeGrid[i], 0);
                    statBar.innerHTML = '';
                    [
                      { name: 'پیکسل روشن', val: Math.round((lit / 25) * 100), txt: `${fa(lit)} از ۲۵` },
                      { name: 'نور نیمهٔ بالا', val: Math.round((topLit / 10) * 100), txt: `${fa(topLit)} خونه` },
                      { name: 'نور نیمهٔ پایین', val: Math.round((botLit / 10) * 100), txt: `${fa(botLit)} خونه` },
                      { name: 'ستون وسط', val: Math.round((midCol / 5) * 100), txt: `${fa(midCol)} از ۵` }
                    ].forEach((f) => {
                      statBar.append(h('div', { class: 'ch3-fbar-row' },
                        h('span', {}, f.name),
                        h('div', { class: 'ch3-fbar-track' }, h('div', { class: 'ch3-fbar-fill', style: `width:${f.val}%` })),
                        h('span', { class: 'small', style: 'text-align:left' }, f.txt)
                      ));
                    });
                    vecOut.textContent = '[' + activeGrid.join(',') + ']';
                  }
                  drawGrid();

                  body.append(
                    h('p', { class: 'small muted', style: 'margin:0 0 8px' }, it.desc),
                    h('div', { class: 'ch3-feat-grid' },
                      h('div', { class: 'ch3-preview-box' },
                        gridEl,
                        h('div', { class: 'small muted' }, 'روی هر پیکسل بزن تا ۰ و ۱ بشه!'),
                        kit.btn('↩️ شکل اصلی', () => { activeGrid = it.grid.slice(); drawGrid(); }, 'ghost small')),
                      h('div', {},
                        h('div', { class: 'note', style: 'margin-top:0' }, '🔎 ', h('b', {}, it.summary)),
                        statBar,
                        h('div', { class: 'ch3-vec-strip' },
                          h('span', { class: 'muted' }, '۲۵ عدد صفر و یک:'),
                          vecOut))
                    )
                  );
                }
              }

              renderItem();
              el.append(h('div', { class: 'widget' }, tabBar, body));
              kit.teacher(el, 'تأکید کن روی همین یک نکتهٔ طلایی: برای هوش مصنوعی، «گربه» یا «عدد ۲» هیچ فرقی با یه لیست عدد نداره! اول یه عدد و یه شیء رو با هم مقایسه کنید.');
            },

            // Slide 2: Interactive mini-game "کارآگاه ویژگی‌ها"
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا بیا خودت جای مغز کامپیوتر بشین! 🕵️‍♂️ من هیچ عکسی نشونت نمی‌دم؛ فقط <b>کارت ویژگی‌های عددی</b> یا <b>جدول ۰ و ۱</b> رو می‌ذارم جلوت. ببین می‌تونی درست تشخیص بدی چیه؟'));

              const ROUNDS = [
                {
                  kind: 'obj',
                  clues: ['گوش تیز: ۱ (بله)', 'سبیل بلند: ۱ (بله)', 'تعداد پا: ۴', 'پارس کردن: ۰ (نه)'],
                  options: ['🍎 سیب', '🐱 گربه', '🐶 سگ', '🚗 ماشین'],
                  ans: 1,
                  explain: 'دقیقاً! گوش تیز + سبیل + ۴ پا + بدون پارس = 🐱 گربه. کامپیوتر هم دقیقاً از روی همین عددها می‌فهمه!'
                },
                {
                  kind: 'grid',
                  grid: [
                    0, 1, 1, 1, 0,
                    1, 0, 0, 0, 1,
                    0, 0, 1, 1, 0,
                    0, 1, 0, 0, 0,
                    1, 1, 1, 1, 1
                  ],
                  options: ['عدد ۱', 'عدد ۲', 'عدد ۳', 'عدد ۰'],
                  ans: 1,
                  explain: 'ایول! قوس بالا و کف افقی کامل پایین یعنی عدد ۲!'
                },
                {
                  kind: 'obj',
                  clues: ['قرمزی رنگ: ۹۵٪', 'شیرینی: ۸۵٪', 'گرد بودن: ۹۰٪', 'تعداد پا: ۰'],
                  options: ['🍋 لیمو', '🐱 گربه', '🍎 سیب', '⚽ توپ'],
                  ans: 2,
                  explain: 'دقیقاً! قرمز + شیرین + گرد + بدون پا = 🍎 سیب!'
                },
                {
                  kind: 'grid',
                  grid: [
                    1, 1, 1, 1, 0,
                    0, 0, 0, 0, 1,
                    0, 1, 1, 1, 0,
                    0, 0, 0, 0, 1,
                    1, 1, 1, 1, 0
                  ],
                  options: ['عدد ۱', 'عدد ۲', 'عدد ۳', 'عدد ۷'],
                  ans: 2,
                  explain: 'عالی! سه خط افقی وصل به سمت راست یعنی عدد ۳ — الان دقیقاً مثل یه مدل واقعی فکر کردی!'
                }
              ];

              let roundIdx = 0;
              let score = 0;
              let locked = false;

              const w = h('div', { class: 'widget' });
              const headRow = h('div', { class: 'row', style: 'justify-content:space-between;margin-bottom:10px' });
              const clueBox = h('div');
              const optsBox = h('div', { class: 'grid2', style: 'margin-top:12px' });
              const fbBox = h('div', { style: 'margin-top:12px' });

              function renderRound() {
                locked = false;
                fbBox.innerHTML = '';
                if (roundIdx >= ROUNDS.length) {
                  headRow.innerHTML = '';
                  clueBox.innerHTML = '';
                  optsBox.innerHTML = '';
                  clueBox.append(
                    h('div', { class: 'ch3-verdict good center pop-in' },
                      h('div', { class: 'big-emoji' }, '🏆'),
                      h('h3', {}, `دمت گرم! ${fa(score)} از ${fa(ROUNDS.length)} پرونده رو مثل کامپیوتر حل کردی!`),
                      h('p', { class: 'small', html: 'پس راز اول رو گرفتی: قبل از یادگیری، هر چیزی (عکس، عدد، صدا) اول تبدیل می‌شه به <b>ویژگی‌های عددی</b>.' }),
                      kit.btn('🔄 دوباره بازی کن', () => { roundIdx = 0; score = 0; renderRound(); }, 'ghost small'))
                  );
                  ctl.unlock();
                  return;
                }

                const r = ROUNDS[roundIdx];
                headRow.innerHTML = '';
                headRow.append(
                  h('span', { class: 'pill' }, `پرونده ${fa(roundIdx + 1)} از ${fa(ROUNDS.length)}`),
                  h('span', { class: 'pill good' }, `امتیاز: ${fa(score)} از ${fa(ROUNDS.length)}`)
                );

                clueBox.innerHTML = '';
                if (r.kind === 'obj') {
                  clueBox.append(
                    h('div', { class: 'ch3-panel' },
                      h('b', {}, '📊 داده‌هایی که کامپیوتر می‌بینه (فقط عدد!):'),
                      h('div', { class: 'row' }, r.clues.map((c) => h('span', { class: 'pill', style: 'background:var(--card-solid)' }, c)))
                    )
                  );
                } else {
                  const g = h('div', { class: 'ch3-px5' }, r.grid.map((v) =>
                    h('div', { class: 'ch3-px5-cell readonly' + (v ? ' on' : '') }, fa(v))
                  ));
                  clueBox.append(
                    h('div', { class: 'ch3-panel center' },
                      h('b', {}, '🔢 جدول پیکسل ۵×۵ که کامپیوتر می‌بینه — این کدوم عدده؟'),
                      g
                    )
                  );
                }

                optsBox.innerHTML = '';
                r.options.forEach((lbl, idx) => {
                  const b = h('button', {
                    type: 'button',
                    class: 'tile',
                    style: 'font-weight:800;font-size:1.04rem',
                    onclick: () => {
                      if (locked) return;
                      if (idx === r.ans) {
                        locked = true;
                        score++;
                        b.classList.add('right');
                        kit.sound('good');
                        kit.xp(6, b);
                        fbBox.innerHTML = '';
                        fbBox.append(h('div', { class: 'ch3-verdict good pop-in' },
                          h('div', {}, '✅ ' + r.explain),
                          h('div', { style: 'margin-top:8px' },
                            kit.btn(roundIdx < ROUNDS.length - 1 ? 'پروندهٔ بعدی ←' : 'دیدن نتیجه 🏆', () => { roundIdx++; renderRound(); }, 'primary small'))
                        ));
                      } else {
                        b.classList.add('wrong', 'shake');
                        kit.sound('bad');
                        kit.timeout(() => b.classList.remove('shake'), 420);
                        fbBox.innerHTML = '';
                        fbBox.append(h('div', { class: 'ch3-verdict warn pop-in' }, '🤔 نه دقیقاً! به تک‌تک عددها یا خونه‌های روشن جدول دوباره دقت کن و یه گزینهٔ دیگه بزن.'));
                      }
                    }
                  }, lbl);
                  optsBox.append(b);
                });
              }

              renderRound();
              w.append(headRow, clueBox, optsBox, fbBox);
              el.append(w);
            },

            // Slide 3: Quick 2-question quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('خیلی خوب پیش اومدی! دو تا سوال سریع تا مطمئن شیم پایهٔ کار کاملاً جا افتاده:'));
              kit.quizSet(el, [
                {
                  emoji: '🔢',
                  q: 'کامپیوتر چجوری فرق «گربه» و «سگ» یا «عدد ۱» و «عدد ۲» رو می‌فهمه؟',
                  options: [
                    'اول هر کدوم رو به ویژگی‌های عددی یا جدول پیکسل‌های ۰ و ۱ تبدیل می‌کنه',
                    'از طریق وب‌کم با چشم واقعی نگاه می‌کنه و مثل انسان خاطره‌ش رو یاد میاره',
                    'فقط اسم فارسیشون رو می‌خونه'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! کل دنیای یادگیری ماشین روی تبدیل چیزهای واقعی به ویژگی‌های عددی (Features) سواره.',
                  hint: 'یادت بیاد توی اسلاید ۱ هر شیء و هر عدد تبدیل به چی شد؟'
                },
                {
                  emoji: '🧩',
                  q: 'توی جدول پیکسل ۵×۵ برای عدد «۱»، عدد ۱ داخل هر خونه یعنی چی؟',
                  options: [
                    'اون خونه خاموش و سفیده',
                    'اون خونه روشن و بخشی از شکل عدده',
                    'یعنی جدول خراب شده'
                  ],
                  answer: 1,
                  explain: 'ایول! ۱ یعنی پیکسل روشنه (جزو خط عدد هست) و ۰ یعنی خاموشه.',
                  hint: 'توی جدول ۵×۵ کدوم خونه‌ها رنگی و روشن بودن؟'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -------------------------------------------------------
         LESSON 2: supervised — یادگیری با نظارت (Supervised) چیه؟
         ------------------------------------------------------- */
      {
        id: 'supervised',
        emoji: '🍎',
        title: 'یادگیری با نظارت (Supervised) چیه؟',
        desc: 'آموزش با مثال و برچسب (Label) + آزمایشگاه زندهٔ تشخیص میوه‌ها با الگوریتم واقعی kNN',
        render(stage, kit) {
          const { h, fa, clamp } = kit;
          kit.flow(stage, [
            // Slide 1: Crystal-clear explanation + 3-card interactive flashcard warm-up
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('حالا که می‌دونیم هر میوه یه سری ویژگی عددی داره، بریم سراغ پرکاربردترین روش هوش مصنوعی: <b>یادگیری با نظارت (Supervised Learning)</b>. قضیه خیلی ساده‌ست: دقیقاً مثل <b>فلش‌کارت با معلم</b>! یه مثال نشون می‌دی و <b>برچسب (Label)</b> درستش رو می‌چسبونی روش.'));

              const cards = [
                { emoji: '🍎', name: 'میوهٔ ۱', clue: 'اندازه: متوسط • رنگ: قرمز • طعم: شیرین', ans: 'سیب' },
                { emoji: '🍊', name: 'میوهٔ ۲', clue: 'اندازه: بزرگ • رنگ: نارنجی • طعم: ملس', ans: 'پرتقال' },
                { emoji: '🍋', name: 'میوهٔ ۳', clue: 'اندازه: جمع‌وجور • رنگ: زرد/سبز • طعم: ترش', ans: 'لیمو' }
              ];
              let idx = 0;
              let done = false;

              const w = h('div', { class: 'widget' });
              const prog = h('div', { class: 'small muted center', style: 'margin-bottom:8px' });
              const box = h('div', { class: 'ch3-fc-card' });
              const fb = h('div', { style: 'margin-top:10px' });

              function renderCard() {
                box.innerHTML = '';
                if (!done) {
                  const c = cards[idx];
                  prog.textContent = `تمرین سریع معلم‌بودن: کارت ${fa(idx + 1)} از ${fa(cards.length)} — برچسب (Label) درست رو بزن:`;
                  box.append(
                    h('div', { class: 'ch3-fc-emoji pop-in' }, c.emoji),
                    h('b', { style: 'font-size:1.08rem' }, c.name),
                    h('div', { class: 'pill' }, c.clue),
                    h('div', { class: 'row center', style: 'margin-top:4px' },
                      [
                        { lbl: '🍎 سیب', val: 'سیب' },
                        { lbl: '🍊 پرتقال', val: 'پرتقال' },
                        { lbl: '🍋 لیمو', val: 'لیمو' }
                      ].map((opt) => kit.btn(opt.lbl, () => {
                        if (opt.val === c.ans) {
                          kit.sound('good');
                          fb.innerHTML = '';
                          fb.append(h('div', { class: 'ch3-verdict good pop-in' }, `✅ برچسب «${opt.lbl}» ثبت شد! مدل ویژگی‌های این مثال رو با برچسبش ذخیره کرد.`));
                          idx++;
                          if (idx >= cards.length) {
                            done = true;
                            kit.xp(8, box);
                            ctl.unlock();
                          }
                          renderCard();
                        } else {
                          kit.sound('bad');
                          fb.innerHTML = '';
                          fb.append(h('div', { class: 'ch3-verdict warn pop-in' }, `🤔 مطمئنی ${c.emoji} «${opt.val}»ـه؟ اگه برچسب غلط بدیم، مدل اشتباه یاد می‌گیره! دوباره بزن.`));
                        }
                      }, 'primary'))
                    )
                  );
                } else {
                  prog.textContent = '🎉 مدل از مثال‌های برچسب‌دار تو یاد گرفت!';
                  box.append(
                    h('div', { class: 'ch3-fc-emoji pop-in' }, '🍏 ❓'),
                    h('b', {}, 'حالا یه میوهٔ جدید اومد: «گرد • شیرین • متوسط»'),
                    h('div', { class: 'pill good' }, '🤖 پیش‌بینی مدل: 🍎 سیب! (بر اساس شباهت ویژگی‌ها)'),
                    h('p', { class: 'small muted', style: 'margin:0' }, 'اسلاید بعدی می‌ریم داخل آزمایشگاه واقعی ۲بعدی که با چشم ببینی مرز تصمیم‌گیری چجوری ساخته می‌شه!')
                  );
                }
              }

              renderCard();
              w.append(prog, box, fb);
              el.append(w);
            },

            // Slide 2: Live Supervised ML Lab — 2D Fruit World (Real kNN!)
            (el, ctl) => {
              ctl.wait();
              let unlocked = false;
              const unlockNow = () => { if (!unlocked) { unlocked = true; ctl.unlock(); } };

              el.append(kit.say('این همون الگوریتم واقعی <b>kNN (نزدیک‌ترین همسایه‌ها)</b>ـه! روی نقشه ۶ تا مثال آماده گذاشتم تا همین الان کار کنه. می‌تونی میوهٔ جدید روی نقشه بکاری، عدد <b>k</b> رو عوض کنی و دکمهٔ <b>«🔍 تست با میوهٔ جدید (❓)»</b> رو بزنی!'));

              const CLASSES = [
                { id: 0, emoji: '🍎', name: 'سیب', color: '#ef4444', rgb: [239, 68, 68] },
                { id: 1, emoji: '🍊', name: 'پرتقال', color: '#f59e0b', rgb: [245, 158, 11] },
                { id: 2, emoji: '🍋', name: 'لیمو', color: '#10b981', rgb: [16, 185, 129] }
              ];

              const starterPoints = () => [
                { x: 0.76, y: 0.80, c: 0 },
                { x: 0.64, y: 0.70, c: 0 },
                { x: 0.56, y: 0.44, c: 1 },
                { x: 0.74, y: 0.34, c: 1 },
                { x: 0.22, y: 0.24, c: 2 },
                { x: 0.32, y: 0.18, c: 2 }
              ];

              let points = starterPoints();
              let selectedClass = 0;
              let kVal = 3;
              let mystery = null; // { x, y, aiGuess, neighbors, votes }

              const W = 480, H = 320;
              const PAD = { l: 48, r: 16, t: 16, b: 40 };
              const PW = W - PAD.l - PAD.r;
              const PH = H - PAD.t - PAD.b;
              const toCanvas = (nx, ny) => ({ x: PAD.l + nx * PW, y: PAD.t + (1 - ny) * PH });
              const toNorm = (cx, cy) => ({ x: clamp((cx - PAD.l) / PW, 0.03, 0.97), y: clamp(1 - (cy - PAD.t) / PH, 0.03, 0.97) });

              function knnPredict(nx, ny, k) {
                if (!points.length) return null;
                const kk = Math.min(k, points.length);
                const sorted = points
                  .map((p) => ({ p, d: Math.hypot(p.x - nx, p.y - ny) }))
                  .sort((a, b) => a.d - b.d)
                  .slice(0, kk);
                const votes = [0, 0, 0], dSum = [0, 0, 0];
                for (const s of sorted) { votes[s.p.c]++; dSum[s.p.c] += s.d; }
                let best = 0;
                for (let c = 1; c < 3; c++) {
                  if (votes[c] > votes[best] || (votes[c] === votes[best] && votes[c] > 0 && dSum[c] < dSum[best])) best = c;
                }
                return { cls: best, neighbors: sorted, votes };
              }

              const { cv, ctx, pos } = kit.canvas(W, H);
              cv.style.cursor = 'crosshair';

              const countPill = h('span', { class: 'pill' });
              const verdictBox = h('div', { class: 'ch3-verdict accent' },
                '👆 روی نقشه کلیک کن تا میوه اضافه کنی، یا مستقیم دکمهٔ «🔍 تست با میوهٔ جدید» رو بزن تا ببینی مدل چجوری تصمیم می‌گیره!');

              const classBtns = CLASSES.map((cl) =>
                h('button', {
                  type: 'button',
                  class: 'ch3-chip-btn' + (cl.id === selectedClass ? ' active' : ''),
                  style: `--fc:${cl.color}`,
                  onclick: () => {
                    selectedClass = cl.id;
                    kit.sound('click');
                    classBtns.forEach((b, i) => b.classList.toggle('active', i === cl.id));
                  }
                }, cl.emoji + ' ' + cl.name)
              );

              function updateCount() { countPill.textContent = `مثال‌ها: ${fa(points.length)}`; }

              function showMysteryVerdict(extraNote = '') {
                if (!mystery) return;
                const cl = CLASSES[mystery.aiGuess];
                const voteStr = CLASSES
                  .map((c, i) => mystery.votes[i] > 0 ? `${fa(mystery.votes[i])} تا ${c.emoji}` : null)
                  .filter(Boolean).join(' • ');
                verdictBox.className = 'ch3-verdict good pop-in';
                verdictBox.innerHTML =
                  (extraNote ? `<div class="small" style="margin-bottom:6px;color:var(--accent)">${extraNote}</div>` : '') +
                  `<div style="font-size:1.08rem;font-weight:900">🤖 نتیجهٔ مدل: ${cl.emoji} ${cl.name}!</div>` +
                  `<div class="small" style="margin-top:4px">مدل به <b>${fa(mystery.neighbors.length)} همسایهٔ نزدیک‌تر</b> وصل شد (${voteStr}) و با رأی اکثریت تصمیم گرفت!</div>`;
              }

              function runMysteryTest() {
                let extraNote = '';
                if (points.length === 0) {
                  points = starterPoints();
                  updateCount();
                  extraNote = '⚡ چون نقشه خالی بود، ۶ مثال آماده برات ریختم و تست رو اجرا کردم:';
                }
                let mx = 0.5, my = 0.5;
                for (let tries = 0; tries < 24; tries++) {
                  const tx = kit.rand(0.14, 0.88), ty = kit.rand(0.14, 0.88);
                  const minD = Math.min(...points.map((p) => Math.hypot(p.x - tx, p.y - ty)));
                  if (minD > 0.1) { mx = tx; my = ty; break; }
                }
                const res = knnPredict(mx, my, kVal);
                mystery = { x: mx, y: my, aiGuess: res.cls, neighbors: res.neighbors, votes: res.votes };
                kit.sound('magic');
                kit.xp(5, verdictBox);
                showMysteryVerdict(extraNote);
                unlockNow();
                draw();
              }

              const kWrap = h('div');
              kit.slider(kWrap, {
                label: 'تعداد همسایه‌ها (k)',
                min: 1, max: 7, step: 1, value: kVal,
                onInput: (v) => {
                  kVal = v;
                  if (mystery && points.length > 0) {
                    const res = knnPredict(mystery.x, mystery.y, kVal);
                    mystery.aiGuess = res.cls; mystery.neighbors = res.neighbors; mystery.votes = res.votes;
                    showMysteryVerdict();
                  }
                  draw();
                }
              });

              function draw() {
                const pal = themePal();
                ctx.clearRect(0, 0, W, H);
                ctx.fillStyle = pal.bg;
                ctx.fillRect(0, 0, W, H);

                // Decision regions
                if (points.length > 0) {
                  const step = 7;
                  const alpha = pal.isLight ? 0.2 : 0.24;
                  for (let gx = 0; gx < PW; gx += step) {
                    const nx = (gx + step * 0.5) / PW;
                    for (let gy = 0; gy < PH; gy += step) {
                      const ny = 1 - (gy + step * 0.5) / PH;
                      const kk = Math.min(kVal, points.length);
                      const bestD = new Array(kk).fill(Infinity);
                      const bestC = new Array(kk).fill(0);
                      for (let i = 0; i < points.length; i++) {
                        const p = points[i];
                        const d2 = (p.x - nx) * (p.x - nx) + (p.y - ny) * (p.y - ny);
                        if (d2 < bestD[kk - 1]) {
                          let j = kk - 1;
                          while (j > 0 && d2 < bestD[j - 1]) { bestD[j] = bestD[j - 1]; bestC[j] = bestC[j - 1]; j--; }
                          bestD[j] = d2; bestC[j] = p.c;
                        }
                      }
                      const votes = [0, 0, 0], dSum = [0, 0, 0];
                      for (let j = 0; j < kk; j++) { votes[bestC[j]]++; dSum[bestC[j]] += bestD[j]; }
                      let win = 0;
                      for (let c = 1; c < 3; c++) {
                        if (votes[c] > votes[win] || (votes[c] === votes[win] && votes[c] > 0 && dSum[c] < dSum[win])) win = c;
                      }
                      const rgb = CLASSES[win].rgb;
                      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
                      ctx.fillRect(PAD.l + gx, PAD.t + gy, Math.min(step, PW - gx), Math.min(step, PH - gy));
                    }
                  }
                }

                // Grid & Border
                ctx.strokeStyle = pal.grid;
                ctx.lineWidth = 1;
                for (let i = 1; i <= 4; i++) {
                  const x = PAD.l + (PW * i) / 5, y = PAD.t + (PH * i) / 5;
                  ctx.beginPath(); ctx.moveTo(x, PAD.t); ctx.lineTo(x, PAD.t + PH); ctx.stroke();
                  ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(PAD.l + PW, y); ctx.stroke();
                }
                ctx.strokeStyle = pal.border;
                ctx.lineWidth = 2;
                ctx.strokeRect(PAD.l, PAD.t, PW, PH);

                // Axis labels
                ctx.fillStyle = pal.muted;
                ctx.font = 'bold 12px Vazirmatn, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('ریز ◀  اندازهٔ میوه  ▶ درشت', PAD.l + PW / 2, H - 12);
                ctx.save();
                ctx.translate(18, PAD.t + PH / 2);
                ctx.rotate(-Math.PI / 2);
                ctx.fillText('ترش/سبز ◀  شیرینی و رنگ  ▶ شیرین/قرمز', 0, 0);
                ctx.restore();

                // Glowing lines to k nearest neighbors
                if (mystery) {
                  const mc = toCanvas(mystery.x, mystery.y);
                  for (const nb of mystery.neighbors) {
                    const nc = toCanvas(nb.p.x, nb.p.y);
                    ctx.save();
                    ctx.setLineDash([6, 4]);
                    ctx.strokeStyle = CLASSES[nb.p.c].color;
                    ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.moveTo(mc.x, mc.y); ctx.lineTo(nc.x, nc.y); ctx.stroke();
                    ctx.restore();
                    ctx.beginPath();
                    ctx.arc(nc.x, nc.y, 19, 0, Math.PI * 2);
                    ctx.strokeStyle = CLASSES[nb.p.c].color;
                    ctx.lineWidth = 3;
                    ctx.stroke();
                  }
                }

                // Points
                for (const p of points) {
                  const pt = toCanvas(p.x, p.y);
                  const cl = CLASSES[p.c];
                  ctx.beginPath(); ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
                  ctx.fillStyle = pal.bg; ctx.fill();
                  ctx.lineWidth = 3; ctx.strokeStyle = cl.color; ctx.stroke();
                  ctx.font = '17px sans-serif';
                  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                  ctx.fillText(cl.emoji, pt.x, pt.y + 1);
                }

                // Mystery fruit
                if (mystery) {
                  const mc = toCanvas(mystery.x, mystery.y);
                  ctx.beginPath(); ctx.arc(mc.x, mc.y, 19, 0, Math.PI * 2);
                  ctx.fillStyle = CLASSES[mystery.aiGuess].color; ctx.fill();
                  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
                  ctx.font = 'bold 18px Vazirmatn, sans-serif';
                  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                  ctx.fillStyle = '#ffffff';
                  ctx.fillText('❓', mc.x, mc.y + 1);
                }
              }

              cv.addEventListener('pointerdown', (e) => {
                const pt = pos(e);
                if (pt.x < PAD.l || pt.x > PAD.l + PW || pt.y < PAD.t || pt.y > PAD.t + PH) return;
                const n = toNorm(pt.x, pt.y);
                points.push({ x: n.x, y: n.y, c: selectedClass });
                kit.sound('pop');
                updateCount();
                if (mystery) {
                  const res = knnPredict(mystery.x, mystery.y, kVal);
                  mystery.aiGuess = res.cls; mystery.neighbors = res.neighbors; mystery.votes = res.votes;
                  showMysteryVerdict();
                } else {
                  verdictBox.className = 'ch3-verdict accent';
                  verdictBox.innerHTML = `✅ یه ${CLASSES[selectedClass].emoji} <b>${CLASSES[selectedClass].name}</b> اضافه شد و مرز رنگی نقشه زنده آپدیت شد! حالا بزن «🔍 تست با میوهٔ جدید».`;
                }
                draw();
              });

              updateCount();
              onThemeChange(kit, draw);
              draw();

              const rightPanel = h('div', { class: 'ch3-panel' },
                h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', {}, 'کنترل آزمایشگاه'), countPill),
                kit.btn('🔍 تست با میوهٔ جدید (❓)', runMysteryTest, 'good big'),
                verdictBox,
                kWrap,
                h('div', { class: 'row' },
                  kit.btn('↩️ برگرد', () => {
                    if (points.length) {
                      points.pop(); updateCount();
                      if (!points.length) { mystery = null; verdictBox.className = 'ch3-verdict warn'; verdictBox.textContent = 'نقشه خالی شد! کلیک کن تا مثال بذاری یا «تست» بزن تا نمونهٔ آماده بریزه.'; }
                      else if (mystery) { const r = knnPredict(mystery.x, mystery.y, kVal); mystery.aiGuess = r.cls; mystery.neighbors = r.neighbors; mystery.votes = r.votes; showMysteryVerdict(); }
                      draw();
                    }
                  }, 'ghost small'),
                  kit.btn('🧹 پاک کن', () => {
                    points = []; mystery = null; updateCount();
                    verdictBox.className = 'ch3-verdict warn';
                    verdictBox.textContent = 'نقشه پاک شد. روی نقشه کلیک کن یا بزن «✨ نمونهٔ آماده».';
                    draw();
                  }, 'ghost small'),
                  kit.btn('✨ نمونهٔ آماده', () => {
                    points = starterPoints(); mystery = null; updateCount();
                    verdictBox.className = 'ch3-verdict accent';
                    verdictBox.textContent = '۶ نمونهٔ استاندارد چیده شد! حالا «🔍 تست با میوهٔ جدید» رو بزن.';
                    draw();
                  }, 'ghost small')
                ),
                h('a', { class: 'btn primary', href: '#/studio/ml', style: 'margin-top:4px' }, '🔬 ساخت مدل واقعی با نقاشی یا دوربین در استودیو')
              );

              el.append(h('div', { class: 'widget' },
                h('div', { class: 'ch3-toolbar' }, h('span', { class: 'small muted' }, 'انتخاب میوه برای کاشت روی نقشه:'), classBtns),
                h('div', { class: 'ch3-knn-layout' }, h('div', {}, cv), rightPanel)
              ));
              kit.teacher(el, 'تغییر عدد k بین ۱ و ۷ به یاسین نشون می‌ده چرا تکیه کردن فقط به ۱ مثال ممکنه حساس باشه و پرسیدن از چند همسایه مرز تصمیم رو منطقی‌تر می‌کنه.');
            },

            // Slide 3: Try Real + 2-question quiz
            (el, ctl) => {
              ctl.wait();
              kit.tryReal(el, {
                name: 'AI for Oceans (Code.org)',
                url: 'https://code.org/oceans',
                emoji: '🐠',
                what: 'یه آزمایشگاه واقعی و رایگان که توش با برچسب زدن مثال‌ها به یه ربات زیردریایی یاد می‌دی <b>ماهی‌ها</b> رو از <b>زباله‌ها</b> تشخیص بده.',
                steps: [
                  'صفحه رو باز کن و مرحلهٔ اول رو بزن.',
                  'حدود ۲۰ تا ۳۰ مثال رو برچسب بزن (ماهی یا زباله).',
                  'بعد روی <b>Continue</b> بزن و ببین مدل بر اساس مثال‌های تو چقدر دقیق جداشون می‌کنه!'
                ],
                tip: 'ببین وقتی مثال‌های کم می‌دی خطاش بیشتره، وقتی مثال‌های متنوع می‌دی دقتش می‌ره بالا!'
              });
              kit.quizSet(el, [
                {
                  emoji: '🏷️',
                  q: 'توی «یادگیری با نظارت (Supervised)»، به مدل چه چیزی برای آموزش می‌دیم؟',
                  options: [
                    'مثال‌ها همراه با برچسبِ (Label) درستِ هر کدوم',
                    'هیچ مثالی نمی‌دیم، خودش از هوا حدس می‌زنه',
                    'فقط یه لیست کلمه بدون معنی'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! وجود برچسب درست کنار هر مثال همون چیزیه که اسمش شده «با نظارت».',
                  hint: 'توی تمرین فلش‌کارت اول درس، زیر هر میوه چی می‌زدیم؟'
                },
                {
                  emoji: '🔍',
                  q: 'توی الگوریتم kNN وقتی k روی ۳ باشه و نزدیک‌ترین ۳ همسایهٔ یه نقطه جدید، دو تا 🍎 و یه 🍊 باشن، مدل چه تصمیمی می‌گیره؟',
                  options: [
                    '🍎 سیب، چون ۲ رأی در برابر ۱ رأی داره',
                    '🍊 پرتقال، چون رنگش روشن‌تره',
                    '🍋 لیمو، به‌صورت تصادفی'
                  ],
                  answer: 0,
                  explain: 'ایول! kNN دقیقاً از نزدیک‌ترین همسایه‌ها رأی‌گیری می‌کنه.',
                  hint: 'تعداد رأی هر میوه بین ۳ همسایهٔ نزدیک رو بشمار!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -------------------------------------------------------
         LESSON 3: three-ways — بدون نظارت و تقویتی چیه؟ (مقایسهٔ ۳ روش)
         ------------------------------------------------------- */
      {
        id: 'three-ways',
        emoji: '🎮',
        title: 'بدون نظارت و تقویتی چیه؟',
        desc: 'کشف گروه‌ها بدون برچسب (K-Means)، یادگیری مثل گیمر (Q-Learning) و مقایسهٔ ۳ روش',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Slide 1: Unsupervised Learning — Real K-Means
            (el, ctl) => {
              ctl.wait();
              let unlocked = false;
              const unlockNow = () => { if (!unlocked) { unlocked = true; ctl.unlock(); } };

              el.append(kit.say('حالا دومین روش: <b>یادگیری بدون نظارت (Unsupervised Learning)</b>! اینجا <b>هیچ برچسبی</b> و <b>هیچ معلمی</b> نیست. فکر کن ۳۰ تا قطعه لگو، توپ و میوه رو قاطی ریختن روی میز و می‌گن: «خودت ببین کدوما به هم نزدیکن و دسته‌بندیشون کن!»'));

              const W = 520, H = 290;
              const { cv, ctx, pos } = kit.canvas(W, H);
              cv.style.cursor = 'pointer';

              const GCOLORS = ['#ef4444', '#10b981', '#2563eb', '#f59e0b'];
              let kGroups = 3, dots = [], centers = [], stepPhase = 'assign', stepNum = 0, converged = false, autoRunning = false, gliding = false;
              kit.onCleanup(() => { autoRunning = false; gliding = false; });

              const statusEl = h('div', { class: 'ch3-verdict accent' });
              const setStatus = (html, cls = 'ch3-verdict accent') => { statusEl.className = cls; statusEl.innerHTML = html; };

              function initCenters() {
                centers = [];
                for (let i = 0; i < kGroups; i++) centers.push({ x: kit.rand(0.18, 0.82), y: kit.rand(0.18, 0.82) });
                stepPhase = 'assign'; stepNum = 0; converged = false;
                setStatus('نقطه‌ها هنوز بی‌رنگ و بدون برچسبن! بزن <b>«👣 قدم بعدی»</b> یا <b>«▶ اجرای خودکار»</b> تا ستاره‌ها (★) گروه‌ها رو کشف کنن.');
                drawKM();
              }

              function makeClusteredDots() {
                gliding = false; autoRunning = false; dots = [];
                const seeds = [{ x: 0.22, y: 0.28 }, { x: 0.78, y: 0.30 }, { x: 0.50, y: 0.76 }, { x: 0.24, y: 0.76 }];
                for (let g = 0; g < kGroups; g++) {
                  const s = seeds[g % seeds.length];
                  const cx = s.x + kit.rand(-0.06, 0.06), cy = s.y + kit.rand(-0.06, 0.06);
                  for (let i = 0; i < 11; i++) {
                    dots.push({ x: kit.clamp(cx + kit.rand(-0.12, 0.12), 0.07, 0.93), y: kit.clamp(cy + kit.rand(-0.12, 0.12), 0.09, 0.91), g: -1 });
                  }
                }
                initCenters();
              }

              function doStep() {
                if (gliding) return;
                if (converged) {
                  setStatus('🎉 گروه‌بندی کامل شده! می‌تونی «🎲 پخش جدید» بزنی یا روی صفحه نقطه اضافه کنی.', 'ch3-verdict good');
                  return;
                }
                if (stepPhase === 'assign') {
                  let changed = 0;
                  for (const d of dots) {
                    let best = 0, bestD = Infinity;
                    centers.forEach((c, ci) => { const dist = Math.hypot(d.x - c.x, d.y - c.y); if (dist < bestD) { bestD = dist; best = ci; } });
                    if (d.g !== best) changed++;
                    d.g = best;
                  }
                  stepNum++;
                  stepPhase = 'move';
                  kit.sound('pop');
                  if (changed === 0 && stepNum > 1) {
                    converged = true; kit.sound('good');
                    setStatus(`✅ تموم شد! توی ${fa(stepNum)} قدم، مدل <b>بدون هیچ برچسبی</b> ${fa(kGroups)} گروه تمیز پیدا کرد!`, 'ch3-verdict good');
                    unlockNow();
                  } else {
                    setStatus(`قدم ${fa(stepNum)}: هر نقطه رنگِ نزدیک‌ترین ستاره (★) رو گرفت! دوباره بزن تا ستاره‌ها بیان دقیقاً وسط گروهشون.`);
                  }
                  drawKM();
                } else {
                  let maxMove = 0;
                  const oldPos = centers.map((c) => ({ x: c.x, y: c.y }));
                  const targets = centers.map((c, ci) => {
                    const mine = dots.filter((d) => d.g === ci);
                    if (!mine.length) return { x: c.x, y: c.y };
                    const nx = mine.reduce((s, d) => s + d.x, 0) / mine.length;
                    const ny = mine.reduce((s, d) => s + d.y, 0) / mine.length;
                    maxMove = Math.max(maxMove, Math.hypot(nx - c.x, ny - c.y));
                    return { x: nx, y: ny };
                  });
                  stepPhase = 'assign'; gliding = true; kit.sound('whoosh');
                  let t = 0;
                  kit.loop((dt) => {
                    if (!gliding) return false;
                    t = Math.min(1, t + dt * 4.8);
                    const e = 1 - Math.pow(1 - t, 3);
                    for (let i = 0; i < centers.length; i++) {
                      centers[i].x = kit.lerp(oldPos[i].x, targets[i].x, e);
                      centers[i].y = kit.lerp(oldPos[i].y, targets[i].y, e);
                    }
                    drawKM();
                    if (t >= 1) {
                      gliding = false;
                      if (maxMove < 0.004) {
                        converged = true; kit.sound('good');
                        setStatus(`✅ عالی! مراکز دیگه جابه‌جا نشدن و همهٔ ${fa(kGroups)} گروه بدون معلم جدا شدن!`, 'ch3-verdict good');
                        unlockNow();
                      } else {
                        setStatus('ستاره‌ها اومدن وسط گروهشون! ⭐ یه قدم دیگه بزن ببینیم گروه کسی عوض می‌شه؟');
                      }
                      return false;
                    }
                  });
                }
              }

              function drawKM() {
                const pal = themePal();
                ctx.clearRect(0, 0, W, H);
                ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
                ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
                for (let x = 44; x < W; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
                for (let y = 44; y < H; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

                for (const d of dots) {
                  if (d.g >= 0 && centers[d.g]) {
                    const c = centers[d.g];
                    ctx.strokeStyle = GCOLORS[d.g % GCOLORS.length] + '44';
                    ctx.lineWidth = 1.4;
                    ctx.beginPath(); ctx.moveTo(d.x * W, d.y * H); ctx.lineTo(c.x * W, c.y * H); ctx.stroke();
                  }
                }
                for (const d of dots) {
                  const col = d.g >= 0 ? GCOLORS[d.g % GCOLORS.length] : pal.muted;
                  ctx.beginPath(); ctx.arc(d.x * W, d.y * H, 7.5, 0, Math.PI * 2);
                  ctx.fillStyle = col; ctx.fill();
                  ctx.strokeStyle = pal.isLight ? '#fff' : '#0b1129'; ctx.lineWidth = 2; ctx.stroke();
                }
                centers.forEach((c, i) => {
                  const cx = c.x * W, cy = c.y * H, col = GCOLORS[i % GCOLORS.length];
                  ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fillStyle = col + '2e'; ctx.fill();
                  ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
                  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
                  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif';
                  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                  ctx.fillText('★', cx, cy + 1);
                });
              }

              cv.addEventListener('pointerdown', (e) => {
                const p = pos(e);
                dots.push({ x: kit.clamp(p.x / W, 0.04, 0.96), y: kit.clamp(p.y / H, 0.06, 0.94), g: -1 });
                converged = false; stepPhase = 'assign'; kit.sound('pop');
                setStatus('نقطهٔ جدید اضافه شد! دوباره «👣 قدم بعدی» بزن تا گروهش مشخص شه.');
                drawKM();
              });

              const kBtns = [2, 3, 4].map((kv) => kit.btn(`${fa(kv)} گروه`, () => {
                kGroups = kv;
                kBtns.forEach((x, idx) => x.classList.toggle('active', [2, 3, 4][idx] === kv));
                makeClusteredDots();
              }, 'ghost small' + (kv === kGroups ? ' active' : '')));

              const runAuto = () => {
                if (autoRunning) return;
                if (converged) makeClusteredDots();
                autoRunning = true;
                let guard = 0;
                const tick = () => {
                  if (!autoRunning || converged || guard++ > 14) { autoRunning = false; return; }
                  doStep();
                  kit.timeout(tick, 420);
                };
                tick();
              };

              makeClusteredDots();
              onThemeChange(kit, drawKM);

              el.append(h('div', { class: 'widget' },
                h('div', { class: 'ch3-toolbar' }, h('span', { class: 'small muted' }, 'تعداد گروه‌ها (K-Means):'), kBtns),
                cv,
                statusEl,
                h('div', { class: 'row center', style: 'margin-top:10px' },
                  kit.btn('👣 قدم بعدی (یافتن گروه‌ها)', () => { autoRunning = false; doStep(); }, 'primary'),
                  kit.btn('▶ اجرای خودکار', runAuto, 'good'),
                  kit.btn('🎲 پخش جدید', makeClusteredDots, 'ghost small'))
              ));
              kit.teacher(el, 'مثال واقعی: اسپاتیفای و یوتیوب با همین ایدهٔ بدون نظارت، کاربرایی با سلیقهٔ مشابه یا آهنگ‌های هم‌سبک رو کنار هم گروه‌بندی می‌کنن.');
            },

            // Slide 2: Reinforcement Learning — Real 5x5 Q-Learning Grid
            (el, ctl) => {
              ctl.wait();
              let unlocked = false;
              const unlockNow = () => { if (!unlocked) { unlocked = true; ctl.unlock(); } };

              el.append(kit.say('روش سوم دقیقاً شبیه گیمرهاست: <b>یادگیری تقویتی (Reinforcement Learning)</b>! هیچ نقشه‌ای به ربات نمی‌دیم؛ خودش امتحان می‌کنه: رسیدن به جام <b>+۱۰ امتیاز 🏆</b>، رفتن توی تله <b>-۱۰ جریمه 🔥</b>. اول ۱ تلاش بزن، بعد «⚡ ۵۰ تمرین سریع» رو بزن و تغییر امتیاز رو ببین!'));

              const N = 5, START = { r: 0, c: 0 }, GOAL = { r: 4, c: 4 };
              const HAZARDS = new Set(['1,1', '1,3', '3,1', '3,3']);
              const Q_INIT = 0.2;
              const DIRS = [{ dr: -1, dc: 0, arrow: '↑' }, { dr: 0, dc: 1, arrow: '→' }, { dr: 1, dc: 0, arrow: '↓' }, { dr: 0, dc: -1, arrow: '←' }];

              let Q, episodes, wins, eps, scoreHistory, agentPos, animating, alive = true;
              kit.onCleanup(() => { alive = false; animating = false; });

              const isHazard = (r, c) => HAZARDS.has(r + ',' + c);
              const isGoal = (r, c) => r === GOAL.r && c === GOAL.c;

              function bestAction(r, c) {
                const arr = Q[r][c];
                const maxV = Math.max(...arr);
                const ties = [];
                for (let a = 0; a < 4; a++) if (Math.abs(arr[a] - maxV) < 1e-6) ties.push(a);
                return kit.pick(ties);
              }

              function stepEnv(r, c, a) {
                const nr = kit.clamp(r + DIRS[a].dr, 0, N - 1);
                const nc = kit.clamp(c + DIRS[a].dc, 0, N - 1);
                if (isGoal(nr, nc)) return { nr, nc, reward: 10, done: true, won: true };
                if (isHazard(nr, nc)) return { nr, nc, reward: -10, done: true, won: false };
                return { nr, nc, reward: (nr === r && nc === c) ? -0.8 : -0.15, done: false, won: false };
              }

              function runEpisodeData(greedyOnly = false) {
                let r = START.r, c = START.c, total = 0, won = false;
                const path = [{ r, c }];
                const alpha = 0.55, gamma = 0.92;
                const maxSteps = greedyOnly ? 24 : 60;
                for (let step = 0; step < maxSteps; step++) {
                  const a = (!greedyOnly && Math.random() < eps) ? kit.randInt(0, 3) : bestAction(r, c);
                  const res = stepEnv(r, c, a);
                  total += res.reward;
                  if (!greedyOnly) {
                    const maxNext = res.done ? 0 : Math.max(...Q[res.nr][res.nc]);
                    Q[r][c][a] += alpha * (res.reward + gamma * maxNext - Q[r][c][a]);
                  }
                  r = res.nr; c = res.nc; path.push({ r, c });
                  if (res.done) { won = res.won; break; }
                }
                if (!greedyOnly) {
                  episodes++;
                  if (won) wins++;
                  eps = Math.max(0.08, eps * 0.95);
                  scoreHistory.push(total);
                  if (scoreHistory.length > 160) scoreHistory.shift();
                }
                return { path, total, won };
              }

              const GW = 300, GH = 300;
              const gridCv = kit.canvas(GW, GH);
              const CW = 260, CH = 150;
              const chartCv = kit.canvas(CW, CH);

              const stEp = h('b', {}, '۰'), stWin = h('b', {}, '۰'), stCur = h('b', {}, '—');
              const qMsg = h('div', { class: 'ch3-verdict accent' }, 'آمادهٔ شروع! بزن «🐾 ۱ تلاش» یا «⚡ ۵۰ تمرین سریع».');

              function updateStats() {
                stEp.textContent = fa(episodes);
                stWin.textContent = fa(wins);
                const last = scoreHistory.length ? scoreHistory[scoreHistory.length - 1].toFixed(1) : '—';
                stCur.textContent = last === '—' ? '—' : fa(last);
              }

              function resetQ() {
                Q = Array.from({ length: N }, () => Array.from({ length: N }, () => [Q_INIT, Q_INIT, Q_INIT, Q_INIT]));
                episodes = 0; wins = 0; eps = 0.75; scoreHistory = [];
                agentPos = { r: START.r, c: START.c }; animating = false;
                updateStats(); drawGrid(); drawChart();
              }

              function drawGrid() {
                const pal = themePal(), c = gridCv.ctx, cell = GW / N;
                c.clearRect(0, 0, GW, GH); c.fillStyle = pal.bg; c.fillRect(0, 0, GW, GH);
                for (let r = 0; r < N; r++) {
                  for (let col = 0; col < N; col++) {
                    const x = col * cell, y = r * cell;
                    const maxQ = Math.max(...Q[r][col]), minQ = Math.min(...Q[r][col]);
                    const visited = Q[r][col].some((v) => Math.abs(v - Q_INIT) > 0.001);
                    let fill = pal.isLight ? 'rgba(37,99,235,.04)' : 'rgba(255,255,255,.04)';
                    if (isGoal(r, col)) fill = 'rgba(16,185,129,.28)';
                    else if (isHazard(r, col)) fill = 'rgba(239,68,68,.24)';
                    else if (visited) {
                      if (maxQ > Q_INIT + 0.15) fill = `rgba(16,185,129,${kit.clamp(maxQ / 9.5, 0.12, 0.45)})`;
                      else if (minQ < -1) fill = `rgba(239,68,68,${kit.clamp(-maxQ / 9, 0.08, 0.28)})`;
                    }
                    c.fillStyle = fill; c.fillRect(x + 3, y + 3, cell - 6, cell - 6);
                    c.strokeStyle = pal.border; c.lineWidth = 1.5; c.strokeRect(x + 3, y + 3, cell - 6, cell - 6);

                    if (!isGoal(r, col) && !isHazard(r, col) && visited) {
                      c.fillStyle = maxQ > 0 ? pal.good : pal.muted;
                      c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
                      c.fillText(DIRS[bestAction(r, col)].arrow, x + cell / 2, y + cell / 2 + 2);
                    }
                    if (isGoal(r, col) || isHazard(r, col)) {
                      c.font = '25px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
                      c.fillText(isGoal(r, col) ? '🏆' : '🔥', x + cell / 2, y + cell / 2 + 2);
                    }
                  }
                }
                const bx = agentPos.c * cell + cell / 2, by = agentPos.r * cell + cell / 2;
                c.beginPath(); c.arc(bx, by, cell * 0.36, 0, Math.PI * 2);
                c.fillStyle = pal.accent; c.fill();
                c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
                c.font = '22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
                c.fillText('🤖', bx, by + 1);
              }

              function drawChart() {
                const pal = themePal(), c = chartCv.ctx;
                c.clearRect(0, 0, CW, CH); c.fillStyle = pal.bg; c.fillRect(0, 0, CW, CH);
                const pad = { l: 34, r: 10, t: 22, b: 18 }, pw = CW - pad.l - pad.r, ph = CH - pad.t - pad.b;
                const yOf = (v) => pad.t + (1 - (kit.clamp(v, -14, 12) + 14) / 26) * ph;
                const y0 = yOf(0);
                c.strokeStyle = pal.grid; c.lineWidth = 1;
                c.beginPath(); c.moveTo(pad.l, y0); c.lineTo(pad.l + pw, y0); c.stroke();
                c.strokeStyle = pal.border; c.strokeRect(pad.l, pad.t, pw, ph);
                c.fillStyle = pal.muted; c.font = 'bold 11px Vazirmatn, sans-serif';
                c.textAlign = 'center'; c.fillText('رشد امتیاز در طول تمرین', CW / 2, 13);
                c.textAlign = 'right';
                c.fillText('+۱۰', pad.l - 4, yOf(10) + 4); c.fillText('۰', pad.l - 4, y0 + 4); c.fillText('-۱۰', pad.l - 4, yOf(-10) + 4);

                if (scoreHistory.length < 2) {
                  c.textAlign = 'center'; c.fillText('بعد از تمرین نمودار رسم می‌شه', pad.l + pw / 2, pad.t + ph / 2);
                  return;
                }
                c.strokeStyle = pal.good; c.lineWidth = 2.6; c.beginPath();
                scoreHistory.forEach((_, i) => {
                  const from = Math.max(0, i - 5);
                  let s = 0; for (let j = from; j <= i; j++) s += scoreHistory[j];
                  const avg = s / (i - from + 1);
                  const x = pad.l + (i / (scoreHistory.length - 1)) * pw, y = yOf(avg);
                  i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
                });
                c.stroke();
              }

              async function animatePath(path, won, msgGood, msgBad) {
                if (animating) return;
                animating = true;
                for (const pt of path) {
                  if (!alive) return;
                  agentPos = pt; drawGrid(); kit.sound('tick');
                  await kit.sleep(105);
                }
                if (!alive) return;
                animating = false;
                kit.sound(won ? 'good' : 'bad');
                qMsg.className = won ? 'ch3-verdict good pop-in' : 'ch3-verdict warn pop-in';
                qMsg.innerHTML = won ? msgGood : msgBad;
                if (won) unlockNow();
              }

              const btnOne = kit.btn('🐾 ۱ تلاش', async () => {
                if (animating) return;
                const res = runEpisodeData(false);
                updateStats(); drawChart();
                await animatePath(
                  res.path, res.won,
                  `🏆 ایول! رسید به جام (+۱۰) — جمع امتیاز: ${fa(res.total.toFixed(1))}`,
                  `🔥 خورد به تله (-۱۰) — ولی ارزش اون خونه تو حافظه‌ش منفی شد تا دفعهٔ بعد دورش بزنه!`
                );
              }, 'ghost');

              const btn50 = kit.btn('⚡ ۵۰ تمرین سریع', async () => {
                if (animating) return;
                animating = true; kit.sound('magic');
                for (let b = 0; b < 10; b++) {
                  if (!alive) return;
                  for (let j = 0; j < 5; j++) runEpisodeData(false);
                  updateStats(); drawGrid(); drawChart();
                  await kit.sleep(45);
                }
                if (!alive) return;
                animating = false; agentPos = { r: START.r, c: START.c }; drawGrid();
                qMsg.className = 'ch3-verdict good pop-in';
                qMsg.innerHTML = `🚀 بعد از ${fa(episodes)} تمرین، فلش‌های سبز مسیر قهرمانی رو پیدا کردن! حالا بزن «▶ نمایش مسیر قهرمان».`;
                kit.sound('good'); kit.xp(10, gridCv.cv); unlockNow();
              }, 'primary');

              const btnBest = kit.btn('▶ نمایش مسیر قهرمان', async () => {
                if (animating) return;
                let autoNote = '';
                if (episodes < 15) {
                  for (let j = 0; j < 40; j++) runEpisodeData(false);
                  updateStats(); drawGrid(); drawChart();
                  autoNote = '⚡ چون هنوز تمرین کافی نبود، ۴۰ دور سریع تمرینش دادم و حالا مسیر قهرمان رو می‌بینی: ';
                }
                const res = runEpisodeData(true);
                await animatePath(
                  res.path, res.won,
                  `${autoNote}🏆 بدون یه دونه اشتباه، توی ${fa(res.path.length - 1)} قدم مستقیم رسید به جام!`,
                  'هنوز کامل بهینه نشده! یه بار دیگه «⚡ ۵۰ تمرین سریع» بزن.'
                );
              }, 'good');

              resetQ();
              onThemeChange(kit, () => { drawGrid(); drawChart(); });

              const rightCol = h('div', { class: 'stack' },
                h('div', { class: 'ch3-stat-grid' },
                  h('div', { class: 'ch3-stat' }, stEp, h('small', {}, 'تلاش‌ها')),
                  h('div', { class: 'ch3-stat' }, stWin, h('small', {}, 'بردها 🏆')),
                  h('div', { class: 'ch3-stat' }, stCur, h('small', {}, 'آخرین امتیاز'))
                ),
                chartCv.cv,
                qMsg
              );

              el.append(h('div', { class: 'widget' },
                h('div', { class: 'ch3-qwrap' }, h('div', {}, gridCv.cv), rightCol),
                h('div', { class: 'row center', style: 'margin-top:12px' },
                  btnOne, btn50, btnBest,
                  kit.btn('🔄 از اول', () => { resetQ(); qMsg.className = 'ch3-verdict accent'; qMsg.textContent = 'حافظه پاک شد! دوباره تمرینش بده.'; }, 'ghost small'),
                  h('a', { class: 'btn ghost small', href: '#/studio/neural' }, '🧩 ساخت هزارتوی اختصاصی در استودیو'))
              ));
            },

            // Slide 3: Super clean comparison table + 3-question matching quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('ببین کل دنیای یادگیری ماشین توی همین <b>۳ روش اصلی</b> خلاصه می‌شه! این جدول رو یه نگاه بنداز، بعد ۳ تا مثال واقعی رو به روش درستش وصل کن:'));
              el.append(h('div', { class: 'ch3-table-wrap' },
                h('table', { class: 'ch3-table' },
                  h('thead', {}, h('tr', {},
                    h('th', {}, 'روش یادگیری'),
                    h('th', {}, 'برچسب / معلم داره؟'),
                    h('th', {}, 'چجوری یاد می‌گیره؟'),
                    h('th', {}, 'مثال واقعی')
                  )),
                  h('tbody', {},
                    h('tr', {}, h('td', {}, h('b', {}, '۱. با نظارت (Supervised)')), h('td', {}, '✅ بله، مثال + جواب درست'), h('td', {}, 'الگوی بین ویژگی و برچسب رو یاد می‌گیره'), h('td', {}, 'تشخیص عکس، اسپم ایمیل، دست‌خط')),
                    h('tr', {}, h('td', {}, h('b', {}, '۲. بدون نظارت (Unsupervised)')), h('td', {}, '❌ نه، فقط دادهٔ خام'), h('td', {}, 'خودش چیزهای شبیه هم رو گروه‌بندی می‌کنه'), h('td', {}, 'پیشنهاد آهنگ، دسته‌بندی مشتری‌ها')),
                    h('tr', {}, h('td', {}, h('b', {}, '۳. تقویتی (Reinforcement)')), h('td', {}, '🎮 با امتیاز (+ و -)'), h('td', {}, 'آزمون‌وخطا می‌کنه تا بیشترین امتیاز رو بگیره'), h('td', {}, 'بازی شطرنج/گو، راه رفتن ربات‌ها'))
                  )
                )
              ));
              kit.quizSet(el, [
                {
                  emoji: '🩺',
                  q: 'پزشک‌ها ۱۰ هزار عکس رادیولوژی با برچسب «سالم» یا «نیاز به بررسی» به مدل می‌دن. این کدوم روشه؟',
                  options: ['با نظارت (Supervised)', 'بدون نظارت (Unsupervised)', 'تقویتی (Reinforcement)'],
                  answer: 0,
                  explain: 'دقیقاً! چون هر مثال برچسب درست خودش رو داره.',
                  hint: 'ببین برچسب جواب درست کنار داده‌ها هست یا نه!'
                },
                {
                  emoji: '🎵',
                  q: 'یه سرویس موسیقی بدون اینکه کسی ژانرها رو بنویسه، آهنگ‌های شبیه هم رو خودش توی ۴ گروه می‌چینه. این کدومه؟',
                  options: ['با نظارت', 'بدون نظارت (Unsupervised)', 'تقویتی'],
                  answer: 1,
                  explain: 'ایول! دقیقاً مثل K-Means که بدون هیچ برچسبی گروه‌ها رو پیدا کرد.',
                  hint: 'اینجا هیچ معلمی اسم گروه‌ها رو نداده!'
                },
                {
                  emoji: '🤖',
                  q: 'یه ربات یاد می‌گیره تو بازی ماشین‌سواری نره تو دیوار: هر ثانیه روی جاده +۱ امتیاز، برخورد به دیوار -۱۰ امتیاز. این چیه؟',
                  options: ['با نظارت', 'بدون نظارت', 'تقویتی (Reinforcement)'],
                  answer: 2,
                  explain: 'دقیقاً! یادگیری از طریق پاداش و جریمه همون یادگیری تقویتی‌یه.',
                  hint: 'کلیدواژهٔ اصلیش «امتیاز» و «جریمه» است!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      },

      /* -------------------------------------------------------
         LESSON 4: data-overfit — دادهٔ خوب، سوگیری و حفظ کردن در برابر فهمیدن
         ------------------------------------------------------- */
      {
        id: 'data-overfit',
        emoji: '⚖️',
        title: 'دادهٔ خوب، سوگیری و حفظ کردن',
        desc: 'چرا دادهٔ یک‌طرفه مدل رو فریب می‌ده (Bias) و فرق فهمیدن با حفظ کردن (Overfitting) چیه؟',
        render(stage, kit) {
          const { h, fa } = kit;
          kit.flow(stage, [
            // Slide 1: Data Bias — Interactive Cat Detector
            (el, ctl) => {
              ctl.wait();
              let unlocked = false;
              const unlockNow = () => { if (!unlocked) { unlocked = true; ctl.unlock(); } };

              el.append(kit.say('می‌خوام یه چیزی بهت نشون بدم که خیلی از بزرگترا هم دلیلش رو نمی‌دونن: <b>سوگیری داده (Bias)</b>! توی بستهٔ اول، همهٔ گربه‌های تمرین ما فقط <b>نارنجی</b> هستن. دکمهٔ <b>«🧪 آموزش و تست روی حیوانات جدید»</b> رو بزن ببین چه اتفاقی می‌افته!'));

              const TRAIN_ROUND1 = [
                { id: 'oc1', name: 'گربه نارنجی راه‌راه', cat: true, kind: 'cat', coat: '#f97316', opts: { stripe: true }, f: [1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0] },
                { id: 'oc2', name: 'گربه نارنجی ساده', cat: true, kind: 'cat', coat: '#fb923c', opts: {}, f: [0.95, 0.0, 0.1, 0.0, 1.0, 1.0, 1.0] },
                { id: 'oc3', name: 'گربه نارنجی روشن', cat: true, kind: 'cat', coat: '#fdba74', opts: { stripe: true }, f: [1.0, 0.0, 0.0, 0.0, 0.9, 1.0, 1.0] },
                { id: 'd1', name: 'سگ قهوه‌ای', cat: false, kind: 'dog', coat: '#9c6644', opts: { ear: '#5c3a21' }, f: [0.0, 0.9, 0.0, 0.0, 1.0, 0.2, 0.3] },
                { id: 'r1', name: 'خرگوش سفید', cat: false, kind: 'rabbit', coat: '#f4f6fb', opts: {}, f: [0.0, 0.0, 1.0, 0.0, 1.0, 0.8, 0.7] },
                { id: 'p1', name: 'پاندا', cat: false, kind: 'panda', coat: '#ffffff', opts: {}, f: [0.0, 0.5, 0.7, 0.3, 0.6, 0.2, 0.2] }
              ];
              const TRAIN_EXTRA = [
                { id: 'bc1', name: 'گربه سیاه', cat: true, kind: 'cat', coat: '#1f2433', opts: {}, f: [0.0, 1.0, 0.0, 0.0, 1.0, 1.0, 1.0] },
                { id: 'wc1', name: 'گربه سفید', cat: true, kind: 'cat', coat: '#f3f6ff', opts: {}, f: [0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0] },
                { id: 'hc1', name: 'گربه بی‌مو (اسفینکس)', cat: true, kind: 'cat', coat: '#e6b8b8', opts: { hairless: true }, f: [0.0, 0.0, 0.1, 1.0, 0.0, 1.0, 1.0] },
                { id: 'fx1', name: 'روباه نارنجی (گربه نیست)', cat: false, kind: 'fox', coat: '#ea580c', opts: {}, f: [1.0, 0.0, 0.1, 0.0, 1.0, 1.0, 0.1] }
              ];
              const TEST_SET = [
                { id: 't1', name: 'گربه نارنجی', cat: true, kind: 'cat', coat: '#f97316', opts: { stripe: true }, f: [1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0] },
                { id: 't2', name: 'گربه سیاه', cat: true, kind: 'cat', coat: '#1f2433', opts: {}, f: [0.0, 1.0, 0.0, 0.0, 1.0, 1.0, 1.0] },
                { id: 't3', name: 'گربه سفید', cat: true, kind: 'cat', coat: '#f3f6ff', opts: {}, f: [0.0, 0.0, 1.0, 0.0, 1.0, 1.0, 1.0] },
                { id: 't4', name: 'گربه بی‌مو', cat: true, kind: 'cat', coat: '#e6b8b8', opts: { hairless: true }, f: [0.0, 0.0, 0.1, 1.0, 0.0, 1.0, 1.0] },
                { id: 't5', name: 'روباه نارنجی', cat: false, kind: 'fox', coat: '#ea580c', opts: {}, f: [1.0, 0.0, 0.1, 0.0, 1.0, 1.0, 0.1] },
                { id: 't6', name: 'سگ سیاه', cat: false, kind: 'dog', coat: '#2b2d3b', opts: { ear: '#161722' }, f: [0.0, 1.0, 0.0, 0.0, 1.0, 0.1, 0.2] }
              ];

              function trainAndPredict(pickedItems) {
                const cats = pickedItems.filter((x) => x.cat);
                const nots = pickedItems.filter((x) => !x.cat);
                if (!cats.length || !nots.length) return null;
                const D = cats[0].f.length;
                const meanC = new Array(D).fill(0);
                for (const x of cats) for (let i = 0; i < D; i++) meanC[i] += x.f[i] / cats.length;
                const weights = new Array(D).fill(1);
                for (let i = 0; i < D; i++) {
                  const varC = cats.reduce((s, x) => s + Math.pow(x.f[i] - meanC[i], 2), 0) / cats.length;
                  weights[i] = 1 / (0.25 + varC * 5.0);
                }
                const results = TEST_SET.map((t) => {
                  let bestD = Infinity, predCat = false;
                  for (const tr of pickedItems) {
                    let d = 0;
                    for (let i = 0; i < D; i++) d += weights[i] * Math.pow(t.f[i] - tr.f[i], 2);
                    if (d < bestD) { bestD = d; predCat = tr.cat; }
                  }
                  return { item: t, predCat, ok: predCat === t.cat };
                });
                const acc = Math.round((results.filter((r) => r.ok).length / results.length) * 100);
                return { results, acc };
              }

              const picked = new Set(TRAIN_ROUND1.map((x) => x.id));
              let extraUnlocked = false;

              const w = h('div', { class: 'widget' });
              const deck1El = h('div', { class: 'ch3-deck' });
              const extraWrap = h('div');
              const resWrap = h('div');

              function renderCard(item) {
                const isOn = picked.has(item.id);
                return h('div', {
                  class: 'ch3-acard' + (isOn ? ' picked' : ''),
                  onclick: () => {
                    if (picked.has(item.id)) picked.delete(item.id); else picked.add(item.id);
                    kit.sound('click');
                    renderDecks();
                  }
                },
                  h('span', { class: 'ch3-tag-corner ' + (item.cat ? 'cat' : 'notcat') }, item.cat ? '🐱 گربه' : '❌ غیرگربه'),
                  h('div', { html: animalSVG(item.kind, item.coat, item.opts), style: 'margin-top:14px' }),
                  h('div', { class: 'ch3-acard-name' }, item.name),
                  h('div', { class: 'ch3-acard-sub' }, isOn ? '✅ در تمرین' : 'کلیک برای انتخاب')
                );
              }

              function renderDecks() {
                deck1El.innerHTML = '';
                TRAIN_ROUND1.forEach((it) => deck1El.append(renderCard(it)));
                extraWrap.innerHTML = '';
                if (extraUnlocked) {
                  extraWrap.append(
                    h('div', { class: 'ch3-verdict good pop-in', style: 'margin-top:10px' },
                      h('div', { html: '✨ <b>بستهٔ داده‌های متنوع باز شد!</b> گربه‌های سیاه، سفید، بی‌مو و روباه رو اضافه کن و دوباره تست بزن:' }),
                      h('div', { style: 'margin-top:8px' },
                        kit.btn('⚡ انتخاب همهٔ نمونه‌های متنوع و تست دوباره', () => {
                          TRAIN_EXTRA.forEach((x) => picked.add(x.id));
                          renderDecks();
                          runTest();
                        }, 'good small'))),
                    h('div', { class: 'ch3-deck' }, TRAIN_EXTRA.map((it) => renderCard(it)))
                  );
                }
              }

              function runTest() {
                const allItems = extraUnlocked ? [...TRAIN_ROUND1, ...TRAIN_EXTRA] : TRAIN_ROUND1;
                const selected = allItems.filter((x) => picked.has(x.id));
                const out = trainAndPredict(selected);
                resWrap.innerHTML = '';
                if (!out) {
                  kit.sound('bad');
                  resWrap.append(h('div', { class: 'ch3-verdict warn pop-in', style: 'margin-top:12px' },
                    '⚠️ برای آموزش، باید حداقل یک کارت «🐱 گربه» و یک کارت «❌ غیرگربه» انتخاب شده باشه! روی کارت‌ها کلیک کن و دوباره تست بزن.'));
                  return;
                }
                const barColor = out.acc >= 85 ? 'var(--good)' : out.acc >= 60 ? 'var(--warn)' : 'var(--bad)';
                const meter = h('div', { class: 'ch3-meter' }, h('i', { style: `width:${out.acc}%;background:${barColor}` }));
                const grid = h('div', { class: 'ch3-deck' }, out.results.map((r) =>
                  h('div', { class: 'ch3-acard ' + (r.ok ? 'res-ok' : 'res-bad') },
                    h('div', { html: animalSVG(r.item.kind, r.item.coat, r.item.opts) }),
                    h('div', { class: 'ch3-acard-name' }, r.item.name),
                    h('div', { class: 'ch3-acard-sub', style: 'font-weight:800;color:var(--text)' },
                      `حدس مدل: ${r.predCat ? '🐱 گربه' : '❌ نه'} ${r.ok ? '✅' : '💥'}`)
                  )
                ));

                let comment;
                if (out.acc < 80) {
                  kit.sound('bad');
                  comment = h('div', { class: 'ch3-verdict warn pop-in' },
                    h('b', {}, `💥 دقت فقط ${fa(out.acc)}٪ شد! `),
                    'مدل فکر کرده «نارنجی بودن» شرط گربه بودنه — پس به روباه نارنجی گفته گربه و گربهٔ سیاه و سفید رو نشناخته! حالا نمونه‌های متنوع بالا رو اضافه کن و دوباره تست بزن.');
                  if (!extraUnlocked) { extraUnlocked = true; renderDecks(); }
                } else {
                  kit.sound('win');
                  kit.confetti(80);
                  kit.xp(12, resWrap);
                  comment = h('div', { class: 'ch3-verdict good pop-in' },
                    h('b', {}, `🏆 دقت پرید روی ${fa(out.acc)}٪! `),
                    'وقتی داده متنوع شد، مدل فهمید رنگ مهم نیست؛ ویژگی‌های واقعی (گوش تیز و سبیل) مهمن!');
                  unlockNow();
                }

                resWrap.append(
                  h('div', { class: 'divider' }),
                  h('div', { class: 'row', style: 'justify-content:space-between' },
                    h('b', {}, 'نتیجهٔ امتحان روی ۶ حیوان جدید:'),
                    h('span', { class: 'pill ' + (out.acc >= 85 ? 'good' : 'bad') }, `دقت: ${fa(out.acc)}٪`)
                  ),
                  meter,
                  comment,
                  grid
                );
              }

              renderDecks();
              w.append(
                h('div', { class: 'small muted' }, 'کارت‌های تمرین مدل (کلیک برای اضافه یا حذف):'),
                deck1El,
                extraWrap,
                h('div', { class: 'row center', style: 'margin-top:12px' }, kit.btn('🧪 آموزش و تست روی حیوانات جدید', runTest, 'primary big')),
                resWrap
              );
              el.append(w);
            },

            // Slide 2: Overfitting vs Generalization
            (el, ctl) => {
              ctl.wait();
              let unlocked = false;
              const unlockNow = () => { if (!unlocked) { unlocked = true; ctl.unlock(); } };

              el.append(kit.say('حالا تلهٔ دوم: <b>حفظ کردن (Overfitting) در برابر فهمیدن</b>! این نقطه‌های آبی رابطهٔ «ساعت تمرین فوتبال» و «تعداد گل‌ها» هستن. خط زیگزاگی تک‌تک نقطه‌های تمرین رو حفظ کرده (خطا صفر!) — ولی بزن <b>«🎁 امتحان با نقطه‌های جدید!»</b> ببین تو مسابقهٔ واقعی کی برنده می‌شه!'));

              function solveLinear(A, b) {
                const n = b.length, M = A.map((row, i) => [...row, b[i]]);
                for (let i = 0; i < n; i++) {
                  let maxRow = i;
                  for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[maxRow][i])) maxRow = r;
                  [M[i], M[maxRow]] = [M[maxRow], M[i]];
                  const piv = M[i][i] || 1e-12;
                  for (let c = i; c <= n; c++) M[i][c] /= piv;
                  for (let r = 0; r < n; r++) {
                    if (r === i) continue;
                    const f = M[r][i];
                    for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
                  }
                }
                return M.map((row) => row[n]);
              }

              function fitPoly(pts, deg, ridge = 1e-7) {
                const m = deg + 1, A = Array.from({ length: m }, () => new Array(m).fill(0)), b = new Array(m).fill(0);
                for (const p of pts) {
                  const u = p.x * 2 - 1, pows = [1];
                  for (let k = 1; k <= 2 * deg; k++) pows.push(pows[k - 1] * u);
                  for (let i = 0; i < m; i++) {
                    b[i] += p.y * pows[i];
                    for (let j = 0; j < m; j++) A[i][j] += pows[i + j];
                  }
                }
                for (let i = 0; i < m; i++) A[i][i] += ridge;
                const coef = solveLinear(A, b);
                return (x) => { const u = x * 2 - 1; let y = 0, pu = 1; for (let i = 0; i < coef.length; i++) { y += coef[i] * pu; pu *= u; } return y; };
              }

              let trainPts = [], testPts = [], fnSimple = null, fnWiggly = null;
              let mode = 'both', showTest = false;

              function makeData() {
                const slope = kit.rand(0.50, 0.62), intercept = kit.rand(0.16, 0.24);
                const trueY = (x) => intercept + slope * x;
                const xs = [0.08, 0.21, 0.35, 0.50, 0.64, 0.78, 0.92];
                const noises = [0.05, -0.09, 0.11, -0.08, 0.10, -0.09, 0.04];
                trainPts = xs.map((x, i) => ({ x, y: kit.clamp(trueY(x) + noises[i] * kit.rand(0.85, 1.15), 0.10, 0.90) }));
                const testXs = [0.15, 0.28, 0.43, 0.57, 0.71, 0.85];
                testPts = testXs.map((x) => ({ x, y: kit.clamp(trueY(x) + kit.rand(-0.04, 0.04), 0.10, 0.90) }));
                fnSimple = fitPoly(trainPts, 1, 1e-6);
                fnWiggly = fitPoly(trainPts, 6, 1e-9);
                showTest = false;
                updateUI();
              }

              const W = 540, H = 300;
              const PAD = { l: 46, r: 18, t: 18, b: 36 }, PW = W - PAD.l - PAD.r, PH = H - PAD.t - PAD.b;
              const tx = (x) => PAD.l + x * PW, ty = (y) => PAD.t + (1 - y) * PH;
              const { cv, ctx } = kit.canvas(W, H);
              const scoreBox = h('div', { class: 'ch3-score-row' });
              const noteBox = h('div');

              const mae = (fn, pts) => pts.reduce((s, p) => s + Math.abs(fn(p.x) - p.y), 0) / pts.length;

              function drawCurve(fn, col, width) {
                ctx.save(); ctx.beginPath(); ctx.rect(PAD.l, PAD.t, PW, PH); ctx.clip();
                ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath();
                for (let i = 0; i <= 140; i++) {
                  const x = i / 140, px = tx(x), py = ty(fn(x));
                  i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                }
                ctx.stroke(); ctx.restore();
              }

              function drawOF() {
                const pal = themePal();
                ctx.clearRect(0, 0, W, H); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
                ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
                for (let i = 1; i <= 4; i++) {
                  const x = PAD.l + (PW * i) / 5, y = PAD.t + (PH * i) / 5;
                  ctx.beginPath(); ctx.moveTo(x, PAD.t); ctx.lineTo(x, PAD.t + PH); ctx.stroke();
                  ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(PAD.l + PW, y); ctx.stroke();
                }
                ctx.strokeStyle = pal.border; ctx.lineWidth = 2; ctx.strokeRect(PAD.l, PAD.t, PW, PH);

                ctx.fillStyle = pal.muted; ctx.font = 'bold 12px Vazirmatn, sans-serif';
                ctx.textAlign = 'center'; ctx.fillText('ساعت تمرین فوتبال ⚽ ▶', PAD.l + PW / 2, H - 10);
                ctx.save(); ctx.translate(16, PAD.t + PH / 2); ctx.rotate(-Math.PI / 2);
                ctx.fillText('تعداد گل‌ها 🥅 ▶', 0, 0); ctx.restore();

                if (showTest) {
                  const errFn = mode === 'simple' ? fnSimple : fnWiggly;
                  ctx.save(); ctx.beginPath(); ctx.rect(PAD.l, PAD.t, PW, PH); ctx.clip();
                  ctx.strokeStyle = mode === 'simple' ? pal.good : pal.bad;
                  ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
                  for (const p of testPts) {
                    ctx.beginPath(); ctx.moveTo(tx(p.x), ty(p.y));
                    ctx.lineTo(tx(p.x), ty(kit.clamp(errFn(p.x), -0.1, 1.1))); ctx.stroke();
                  }
                  ctx.restore();
                }

                if (mode === 'wiggly' || mode === 'both') drawCurve(fnWiggly, pal.bad, 3);
                if (mode === 'simple' || mode === 'both') drawCurve(fnSimple, pal.good, 3.4);

                for (const p of trainPts) {
                  ctx.beginPath(); ctx.arc(tx(p.x), ty(p.y), 6.5, 0, Math.PI * 2);
                  ctx.fillStyle = pal.accent; ctx.fill();
                  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
                }
                if (showTest) {
                  for (const p of testPts) {
                    const px = tx(p.x), py = ty(p.y);
                    ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2);
                    ctx.fillStyle = pal.warn; ctx.fill();
                    ctx.strokeStyle = '#172038'; ctx.lineWidth = 2; ctx.stroke();
                    ctx.fillStyle = '#172038'; ctx.font = 'bold 11px sans-serif';
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', px, py + 1);
                  }
                }
              }

              const btnBoth = kit.btn('👀 هر دو کنار هم', () => { mode = 'both'; updateUI(); }, 'ghost small active');
              const btnWig = kit.btn('〰️ فقط منحنی زیگزاگی (حفظ‌کار)', () => { mode = 'wiggly'; updateUI(); }, 'ghost small');
              const btnSim = kit.btn('📏 فقط خط صاف (فهمیدن)', () => { mode = 'simple'; updateUI(); }, 'ghost small');

              function updateUI() {
                btnBoth.classList.toggle('active', mode === 'both');
                btnWig.classList.toggle('active', mode === 'wiggly');
                btnSim.classList.toggle('active', mode === 'simple');

                const trW = Math.round(mae(fnWiggly, trainPts) * 100);
                const trS = Math.round(mae(fnSimple, trainPts) * 100);
                const teW = Math.round(mae(fnWiggly, testPts) * 100);
                const teS = Math.round(mae(fnSimple, testPts) * 100);

                scoreBox.innerHTML = '';
                scoreBox.append(
                  h('div', { class: 'ch3-stat' },
                    h('small', {}, '〰️ منحنی زیگزاگی (Overfit)'),
                    h('b', { style: 'color:var(--good)' }, `خطای تمرین: ${fa(trW)}`),
                    h('b', { style: showTest ? 'color:var(--bad)' : 'color:var(--muted)' },
                      showTest ? `خطای نقطه‌های جدید: ${fa(teW)} 💥` : 'امتحان: هنوز باز نشده 🔒')),
                  h('div', { class: 'ch3-stat' },
                    h('small', {}, '📏 خط صاف (الگوی واقعی)'),
                    h('b', { style: 'color:var(--accent)' }, `خطای تمرین: ${fa(trS)}`),
                    h('b', { style: showTest ? 'color:var(--good)' : 'color:var(--muted)' },
                      showTest ? `خطای نقطه‌های جدید: ${fa(teS)} 🏆` : 'امتحان: هنوز باز نشده 🔒'))
                );

                noteBox.innerHTML = '';
                if (!showTest) {
                  noteBox.append(h('div', {
                    class: 'ch3-verdict accent',
                    html: 'ببین! منحنی قرمز از همهٔ نقطه‌های تمرین رد شده و خطاش صفره. بزن <b>«🎁 امتحان با نقطه‌های جدید!»</b> ببین کدوم مدل روی داده‌های جدید واقعاً کار می‌کنه!'
                  }));
                } else {
                  noteBox.append(h('div', {
                    class: 'ch3-verdict good pop-in',
                    html: `🎁 <b>نتیجهٔ امتحان واقعی:</b> روی ستاره‌های جدید ★، منحنی زیگزاگی خطاش شد <b>${fa(teW)}</b> و خراب کرد، ولی خط صاف فقط <b>${fa(teS)}</b> خطا داشت! مدل خوب الگو رو می‌فهمه، نه اینکه تمرین رو حفظ کنه.`
                  }));
                }
                drawOF();
              }

              makeData();
              onThemeChange(kit, drawOF);

              el.append(h('div', { class: 'widget' },
                h('div', { class: 'ch3-toolbar' }, btnBoth, btnWig, btnSim),
                cv,
                scoreBox,
                noteBox,
                h('div', { class: 'row center', style: 'margin-top:10px' },
                  kit.btn('🎁 امتحان با نقطه‌های جدید!', () => {
                    showTest = true; kit.sound('magic'); kit.xp(10, cv); unlockNow(); updateUI();
                  }, 'primary big'),
                  kit.btn('🎲 دادهٔ جدید', makeData, 'ghost small'))
              ));
            },

            // Slide 3: 2-question quiz
            (el, ctl) => {
              ctl.wait();
              el.append(kit.say('دو تا سوال آخر این مرحله تا ببینیم دو تا تلهٔ بزرگ هوش مصنوعی کامل تو ذهنت مونده یا نه:'));
              kit.quizSet(el, [
                {
                  emoji: '🐈‍⬛',
                  q: 'چرا مدل تشخیص گربه اولش به روباه نارنجی گفت گربه و گربهٔ سیاه رو نشناخت؟',
                  options: [
                    'چون داده‌های تمرینش تنوع نداشت و فقط گربهٔ نارنجی دیده بود (سوگیری داده)',
                    'چون دوربینش سیاه‌وسفید بود',
                    'چون گربهٔ سیاه خیلی سریع می‌دوه'
                  ],
                  answer: 0,
                  explain: 'دقیقاً! هر وقت دادهٔ تمرین یک‌طرفه باشه، مدل دچار سوگیری (Bias) می‌شه.',
                  hint: 'توی اسلاید ۱ همهٔ گربه‌های بستهٔ اول چه رنگی بودن؟'
                },
                {
                  emoji: '📈',
                  q: 'اگه مدلی روی مثال‌های تمرین ۱۰۰٪ درست جواب بده ولی روی داده‌های جدید خیلی خطا کنه، چه اتفاقی افتاده؟',
                  options: [
                    'مدل بیش از حد باهوش شده',
                    'فقط مثال‌های تمرین رو حفظ کرده و الگوی اصلی رو نفهمیده (Overfitting)',
                    'سرعت اینترنت کم شده'
                  ],
                  answer: 1,
                  explain: 'ایول! به این می‌گن بیش‌برازش (Overfitting) و برای همین مهندسا همیشه بخشی از داده رو برای تست کنار می‌ذارن.',
                  hint: 'رفتار منحنی زیگزاگی روی ستاره‌های زرد امتحان رو یادت بیار!'
                }
              ], () => ctl.unlock());
            }
          ]);
        }
      }
    ]
  });
})();

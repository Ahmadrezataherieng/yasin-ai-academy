/* =========================================================
   آکادمی هوش مصنوعی یاسین — کارگاه و موتور ساخت فیلم سفر در زمان (v3)
   4 Tabs inside #/movie:
   1. watch     — 🎥 فیلم نمونهٔ آماده: سفر در زمان یاسین!
   2. builder   — 🎬 موتور کارگردانی و ساخت فیلم من (با عکس واقعی یاسین!)
   3. realguide — 🛠️ راهنمای دقیق ساخت واقعی با چهره و بدن یاسین
   4. buildai   — 🤖 اگه خودمون بخوایم یه هوش مصنوعی فیلم‌ساز بسازیم چطوریه؟
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Scoped Movie Workshop Styles (.mv-*) ---------- */
  function injectStyles() {
    if (document.getElementById('css-movie')) return;
    const style = document.createElement('style');
    style.id = 'css-movie';
    style.textContent = `
      .mv-wrap { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
      .mv-hero {
        display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
        padding: 20px 24px; border-radius: 24px;
        background: linear-gradient(135deg,
          color-mix(in srgb, var(--accent) 13%, var(--card-solid)),
          color-mix(in srgb, var(--accent2) 11%, var(--card-solid)),
          color-mix(in srgb, var(--warn) 9%, var(--card-solid)));
        border: 1.5px solid var(--card-border); box-shadow: var(--shadow);
      }
      .mv-hero h1 { margin: 4px 0; font-size: clamp(1.38rem, 2.8vw, 1.98rem); }
      .mv-hero p { margin: 0; color: var(--muted); font-size: .96rem; max-width: 720px; }

      .mv-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
      .mv-tab {
        display: inline-flex; align-items: center; gap: 7px; padding: 10px 15px; border-radius: 15px;
        border: 1.5px solid var(--card-border); background: var(--card-solid); color: var(--text);
        cursor: pointer; font-weight: 800; font-size: .91rem; text-align: right;
        transition: transform .15s, border-color .2s, background .2s, color .2s, box-shadow .2s;
      }
      .mv-tab:hover { transform: translateY(-2px); border-color: var(--accent); }
      .mv-tab.active {
        background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; border-color: transparent;
        box-shadow: 0 8px 20px color-mix(in srgb, var(--accent) 30%, transparent);
      }

      .mv-panel {
        background: var(--card); border: 1.5px solid var(--card-border); border-radius: 24px;
        padding: clamp(14px, 2.4vw, 24px); box-shadow: var(--shadow); min-width: 0;
      }
      .mv-box {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 18px;
        padding: 16px; box-shadow: 0 4px 14px rgba(20, 40, 100, .04); min-width: 0;
      }
      .mv-section-title {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        margin: 0 0 12px;
      }
      .mv-section-title h2, .mv-section-title h3 { margin: 0; }

      /* Cinema Theater */
      .mv-theater {
        position: relative; border-radius: 22px; overflow: hidden;
        background: #090e1f; border: 2px solid color-mix(in srgb, var(--accent) 35%, var(--card-border));
        box-shadow: 0 18px 42px rgba(10, 20, 55, .22);
      }
      .mv-stage-wrap {
        position: relative; width: 100%; background: #070b18;
        display: flex; align-items: center; justify-content: center; overflow: hidden;
      }
      .mv-stage-wrap.vertical { padding: 10px 0; background: radial-gradient(circle at center, #141c38, #060914); }
      .mv-canvas {
        display: block; width: 100%; height: auto; max-width: 100%;
      }
      .mv-stage-wrap.vertical .mv-canvas {
        width: auto; max-width: min(360px, 92%); max-height: 560px; border-radius: 16px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, .55);
      }
      .mv-subtitle-bar {
        background: linear-gradient(180deg, #0d142c, #080d1e); color: #f8fafc;
        padding: 12px 18px; border-top: 1px solid rgba(148, 163, 184, .18);
        display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      }
      .mv-sub-badge {
        display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px; border-radius: 999px;
        background: rgba(59, 130, 246, .22); border: 1px solid rgba(96, 165, 250, .45);
        color: #93c5fd; font-size: .82rem; font-weight: 800; white-space: nowrap;
      }
      .mv-sub-text {
        flex: 1; min-width: 200px; font-weight: 700; font-size: 1.02rem; line-height: 1.7; color: #ffffff;
      }
      .mv-progress-track {
        height: 6px; width: 100%; background: rgba(148, 163, 184, .22); overflow: hidden;
      }
      .mv-progress-fill {
        height: 100%; width: 0%; background: linear-gradient(90deg, #38bdf8, #818cf8, #fbbf24);
        transition: width .08s linear;
      }
      .mv-controls {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        padding: 12px 16px; background: var(--card-solid); border-top: 1px solid var(--card-border);
      }

      /* Filmstrip */
      .mv-filmstrip {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin-top: 14px;
      }
      @media (max-width: 780px) { .mv-filmstrip { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 440px) { .mv-filmstrip { grid-template-columns: 1fr; } }
      .mv-thumb {
        display: flex; flex-direction: column; gap: 6px; padding: 9px; border-radius: 16px;
        background: var(--card-solid); border: 2px solid var(--card-border); cursor: pointer;
        text-align: right; transition: transform .15s, border-color .2s, box-shadow .2s;
      }
      .mv-thumb:hover { transform: translateY(-2px); border-color: var(--accent); }
      .mv-thumb.active {
        border-color: var(--accent);
        background: color-mix(in srgb, var(--accent) 10%, var(--card-solid));
        box-shadow: 0 6px 18px color-mix(in srgb, var(--accent) 22%, transparent);
      }
      .mv-thumb-art {
        height: 62px; border-radius: 10px; overflow: hidden; position: relative;
        display: grid; place-items: center; font-size: 1.7rem; color: #fff;
      }
      .mv-thumb-art img {
        position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      }
      .mv-thumb-num {
        position: absolute; top: 5px; right: 6px; z-index: 2; padding: 1px 7px; border-radius: 999px;
        background: rgba(10, 16, 36, .78); color: #fff; font-size: .72rem; font-weight: 800;
      }
      .mv-thumb-title { font-size: .82rem; font-weight: 800; line-height: 1.45; }

      /* End-screen overlay */
      .mv-end-overlay {
        position: absolute; inset: 0; z-index: 8; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 12px; padding: 20px; text-align: center;
        background: rgba(8, 13, 30, .86); backdrop-filter: blur(8px); color: #fff;
        animation: popin .35s var(--ease) both;
      }
      .mv-end-overlay h3 { margin: 0; font-size: clamp(1.2rem, 2.5vw, 1.75rem); color: #fff; }
      .mv-end-overlay p { margin: 0; color: #cbd5e1; max-width: 520px; }

      /* Privacy badge & Upload boxes */
      .mv-privacy {
        display: flex; align-items: center; gap: 10px; padding: 11px 16px; border-radius: 15px;
        background: color-mix(in srgb, var(--good) 14%, var(--card-solid));
        border: 1.5px solid var(--good); color: var(--text); font-weight: 800; font-size: .92rem;
        margin-bottom: 14px;
      }
      .mv-upload-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
      @media (max-width: 680px) { .mv-upload-grid { grid-template-columns: 1fr; } }
      .mv-upload-card {
        border: 2px dashed color-mix(in srgb, var(--accent) 40%, var(--card-border));
        border-radius: 18px; padding: 14px; background: var(--input);
        display: flex; flex-direction: column; gap: 10px; align-items: center; text-align: center;
        transition: border-color .2s, background .2s;
      }
      .mv-upload-card.has-img {
        border-style: solid; border-color: var(--good);
        background: color-mix(in srgb, var(--good) 7%, var(--card-solid));
      }
      .mv-upload-preview {
        width: 110px; height: 110px; border-radius: 50%; overflow: hidden;
        background: var(--card-solid); border: 3px solid var(--accent);
        display: grid; place-items: center; font-size: 2.3rem; flex: none;
      }
      .mv-upload-preview.tall { border-radius: 16px; width: 96px; height: 124px; }
      .mv-upload-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .mv-file-inp { display: none; }

      /* Character Sheet */
      .mv-char-sheet {
        display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
        padding: 14px 16px; border-radius: 18px; margin-top: 14px;
        background: linear-gradient(135deg,
          color-mix(in srgb, var(--accent) 8%, var(--card-solid)),
          color-mix(in srgb, var(--accent3) 8%, var(--card-solid)));
        border: 1.5px solid color-mix(in srgb, var(--accent) 30%, var(--card-border));
      }
      .mv-char-avatars { display: flex; gap: 10px; align-items: center; flex: none; }
      .mv-char-badge {
        width: 66px; height: 66px; border-radius: 50%; overflow: hidden; border: 3px solid var(--accent);
        background: var(--card-solid); display: grid; place-items: center; font-size: 1.8rem;
      }
      .mv-char-badge.rect { border-radius: 14px; width: 58px; height: 74px; border-color: var(--accent2); }
      .mv-char-badge img { width: 100%; height: 100%; object-fit: cover; display: block; }

      /* Chips & Fields */
      .mv-field-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 12px; }
      @media (max-width: 680px) { .mv-field-grid { grid-template-columns: 1fr; } }
      .mv-field label { display: block; font-weight: 800; font-size: .88rem; margin-bottom: 5px; color: var(--text); }
      .mv-chips { display: flex; flex-wrap: wrap; gap: 7px; margin: 6px 0 8px; }
      .mv-chip {
        padding: 7px 13px; border-radius: 999px; border: 1.5px solid var(--card-border);
        background: var(--chip); color: var(--text); font-weight: 800; font-size: .86rem; cursor: pointer;
        transition: transform .13s, background .2s, border-color .2s, color .2s;
      }
      .mv-chip:hover { transform: translateY(-1px); border-color: var(--accent); }
      .mv-chip.active {
        background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; border-color: transparent;
      }
      .mv-check-toggle {
        display: inline-flex; align-items: center; gap: 9px; cursor: pointer; font-weight: 800;
        padding: 9px 14px; border-radius: 13px; background: var(--chip); border: 1.5px solid var(--card-border);
        margin-top: 12px; user-select: none;
      }
      .mv-check-toggle input { width: 18px; height: 18px; accent-color: var(--accent); cursor: pointer; }

      /* Scene editor cards */
      .mv-scene-grid { display: grid; gap: 12px; margin-bottom: 16px; }
      .mv-scene-card {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 16px;
        padding: 13px 15px; display: flex; flex-direction: column; gap: 8px;
      }
      .mv-scene-head {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      }
      .mv-scene-head select { width: auto; min-width: 190px; padding: 6px 10px; font-size: .88rem; font-weight: 700; }

      /* Prompt code blocks */
      .mv-prompt-card {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 18px;
        padding: 15px; display: flex; flex-direction: column; gap: 10px;
      }
      .mv-prompt-code {
        background: #0f172a; color: #e2e8f0; border: 1.5px solid #334155; border-radius: 14px;
        padding: 12px 14px; font-family: ui-monospace, Consolas, 'Courier New', monospace;
        font-size: .84rem; line-height: 1.7; direction: ltr; text-align: left;
        white-space: pre-wrap; word-break: break-word; overflow-x: auto;
      }
      .mv-narr-box {
        background: color-mix(in srgb, var(--warn) 10%, var(--card-solid));
        border: 1.5px solid color-mix(in srgb, var(--warn) 38%, transparent);
        border-radius: 13px; padding: 10px 14px; font-size: .94rem;
      }

      /* Recording indicator */
      .mv-rec-pill {
        display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border-radius: 999px;
        background: color-mix(in srgb, var(--bad) 18%, var(--card-solid)); border: 1.5px solid var(--bad);
        color: var(--bad); font-weight: 900; font-size: .86rem;
      }
      .mv-rec-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--bad); animation: pulse 1s infinite; }

      /* Guide tables & recipes */
      .mv-recipe-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 12px 0; }
      @media (max-width: 760px) { .mv-recipe-grid { grid-template-columns: 1fr; } }
      .mv-recipe-card {
        background: var(--input); border: 1.5px solid var(--card-border); border-radius: 16px; padding: 14px;
      }
      .mv-table-wrap { width: 100%; overflow-x: auto; border-radius: 15px; border: 1.5px solid var(--card-border); margin: 12px 0; }
      .mv-table { width: 100%; border-collapse: collapse; min-width: 480px; background: var(--card-solid); font-size: .93rem; }
      .mv-table th, .mv-table td { padding: 11px 14px; text-align: right; border-bottom: 1px solid var(--card-border); }
      .mv-table th { background: var(--chip); font-weight: 900; color: var(--accent); }
      .mv-table tr:last-child td { border-bottom: 0; }

      /* Checklist */
      .mv-checklist { display: grid; gap: 9px; margin-top: 12px; }
      .mv-check-item {
        display: flex; align-items: flex-start; gap: 11px; padding: 12px 14px; border-radius: 15px;
        background: var(--card-solid); border: 1.5px solid var(--card-border); cursor: pointer;
        transition: border-color .2s, background .2s;
      }
      .mv-check-item.done {
        border-color: var(--good);
        background: color-mix(in srgb, var(--good) 9%, var(--card-solid));
      }
      .mv-check-item input { width: 20px; height: 20px; margin-top: 4px; accent-color: var(--good); cursor: pointer; flex: none; }

      /* Build AI Pipeline */
      .mv-pipe {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin: 14px 0;
      }
      @media (max-width: 860px) { .mv-pipe { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 480px) { .mv-pipe { grid-template-columns: 1fr; } }
      .mv-pipe-node {
        position: relative; padding: 14px 12px; border-radius: 18px; cursor: pointer;
        background: var(--card-solid); border: 2px solid var(--card-border); text-align: center;
        display: flex; flex-direction: column; align-items: center; gap: 6px;
        transition: transform .16s, border-color .2s, box-shadow .2s, background .2s;
      }
      .mv-pipe-node:hover { transform: translateY(-3px); border-color: var(--accent); }
      .mv-pipe-node.active {
        border-color: var(--accent);
        background: color-mix(in srgb, var(--accent) 11%, var(--card-solid));
        box-shadow: 0 8px 22px color-mix(in srgb, var(--accent) 24%, transparent);
      }
      .mv-pipe-node.sim-lit {
        border-color: var(--good);
        background: color-mix(in srgb, var(--good) 14%, var(--card-solid));
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--good) 28%, transparent);
        transform: translateY(-3px);
      }
      .mv-pipe-icon { font-size: 1.95rem; }
      .mv-pipe-title { font-weight: 900; font-size: .88rem; line-height: 1.45; }
      .mv-pipe-sub { font-size: .76rem; color: var(--muted); font-weight: 700; }

      .mv-sim-log {
        background: #0b1224; color: #dbeafe; border: 1.5px solid #1e3a5f; border-radius: 16px;
        padding: 14px; font-family: ui-monospace, Consolas, 'Courier New', monospace;
        font-size: .82rem; line-height: 1.75; direction: ltr; text-align: left;
        min-height: 170px; max-height: 310px; overflow-y: auto; white-space: pre-wrap; word-break: break-word;
      }
      .mv-sim-line { padding: 2px 0; animation: popin .25s var(--ease) both; }
      .mv-sim-ok { color: #34d399; font-weight: 700; }
      .mv-sim-hi { color: #fbbf24; font-weight: 700; }
      .mv-sim-cy { color: #38bdf8; }

      @media (max-width: 600px) {
        .mv-tab { flex: 1 1 auto; justify-content: center; font-size: .85rem; padding: 9px 11px; }
        .mv-controls { justify-content: center; }
        .mv-scene-head select { width: 100%; }
      }
    `;
    document.head.appendChild(style);
  }

  /* ---------- Utilities ---------- */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Memory-only photo state (strictly local, NEVER uploaded or saved to disk) */
  const memoryPhotos = {
    faceUrl: null,
    faceImg: null,
    bodyUrl: null,
    bodyImg: null
  };

  /* Preload sample scene images with graceful fallback to procedural Canvas art */
  const watchImgs = Array.from({ length: 5 }, (_, i) => {
    const rec = { img: new Image(), ok: false, tried: false };
    rec.img.onload = () => { rec.ok = true; rec.tried = true; };
    rec.img.onerror = () => { rec.ok = false; rec.tried = true; };
    rec.img.src = `assets/img/movie-s${i + 1}.jpg`;
    return rec;
  });

  /* ---------- Sample Movie Data (Tab 1) ---------- */
  const SAMPLE_SCENES = [
    {
      num: 1,
      icon: '⚙️',
      grad: 'linear-gradient(135deg,#0f172a,#1d4ed8)',
      title: 'صحنه ۱: ساخت ماشین زمان در اتاق',
      shortTitle: 'ساخت ماشین زمان',
      sub: 'شب شده و اتاق یاسین پر از نقشه‌های مهندسیه... با فشردن دکمهٔ شروع، چرخ‌دنده‌های ماشین زمان با جرقه‌های آبی روشن می‌شن!',
      theme: 'room-start'
    },
    {
      num: 2,
      icon: '🌀',
      grad: 'linear-gradient(135deg,#312e81,#d97706)',
      title: 'صحنه ۲: تونل زمان و هزاران سال به عقب!',
      shortTitle: 'تونل طلایی زمان',
      sub: 'چرخ‌دنده‌ها می‌چرخن و تونل طلایی زمان باز می‌شه! ساعت‌ها و ستاره‌ها دور سر یاسین به عقب برمی‌گردن — ۲۵۰۰ سال به عقب!',
      theme: 'tunnel'
    },
    {
      num: 3,
      icon: '🏛️',
      grad: 'linear-gradient(135deg,#92400e,#f59e0b)',
      title: 'صحنه ۳: فرود در تخت جمشیدِ ۲۵۰۰ سال پیش!',
      shortTitle: 'فرود در تخت جمشید',
      sub: 'نور طلایی آفتاب روی ستون‌های باشکوه تخت جمشید افتاده. معمارهای باستان با تعجب به کپسول درخشان یاسین نگاه می‌کنن!',
      theme: 'persepolis'
    },
    {
      num: 4,
      icon: '🍕',
      grad: 'linear-gradient(135deg,#7c2d12,#ea580c)',
      title: 'صحنه ۴: لحظهٔ بامزهٔ داستان!',
      shortTitle: 'پیتزا برای شاه باستان!',
      sub: 'یاسین با لبخند یه تکه پیتزای داغ و یه هولوگرام آینده به شاه باستان نشون می‌ده — شاه اول شوکه می‌شه و بعد می‌گه: «این اختراع معرکه‌ست!»',
      theme: 'funny-twist'
    },
    {
      num: 5,
      icon: '🐐',
      grad: 'linear-gradient(135deg,#065f46,#0284c7)',
      title: 'صحنه ۵: بازگشت به خونه با یه سوغاتی عجیب!',
      shortTitle: 'بازگشت با سوغاتی',
      sub: 'یاسین با موفقیت به اتاقش برمی‌گرده... ولی روی میزش یه جام باستانی هست و کنار ماشین زمان، یه بز کوهی کوچولوی بازیگوش جا مونده!',
      theme: 'return-home'
    }
  ];

  /* ---------- Presets for Tab 2 (Movie Builder) ---------- */
  const MACHINES = [
    { id: 'pomegranate', label: 'ماشین زمان اناری برنزی 🏺', fa: 'ماشین زمان اناری برنزی', en: 'an ornate bronze and deep ruby-red pomegranate-shaped time machine with spinning brass gears and a glowing sapphire glass cockpit' },
    { id: 'capsule', label: 'کپسول فضایی نقره‌ای 🚀', fa: 'کپسول فضایی نقره‌ای', en: 'a sleek brushed-silver sci-fi time travel capsule with glowing cyan energy rings and a panoramic glass hatch' },
    { id: 'hourglass', label: 'ساعت شنی غول‌پیکر ⏳', fa: 'ساعت شنی غول‌پیکر جادویی', en: 'a giant glowing golden-framed hourglass time machine filled with shimmering floating starlight sand' },
    { id: 'booth', label: 'اتاقک چوبی اسرارآمیز 🚪', fa: 'اتاقک چوبی اسرارآمیز', en: 'a mysterious carved walnut-wood time travel booth with glowing turquoise runes and brass dials inside' }
  ];

  const DESTINATIONS = [
    { id: 'persepolis', label: 'تخت جمشید ۲۵۰۰ سال پیش 🏛️', fa: 'تخت جمشید ۲۵۰۰ سال پیش', en: 'ancient Persepolis 2500 years ago with towering carved stone Apadana columns, grand staircases, and warm golden sunset light', visual: 'persepolis' },
    { id: 'dinos', label: 'عصر دایناسورها 🦖', fa: 'عصر دایناسورها', en: 'a lush prehistoric Jurassic valley 70 million years ago with giant ferns, gentle towering dinosaurs, and a misty volcanic horizon', visual: 'dinos' },
    { id: 'pyramids', label: 'اهرام مصر ۴۵۰۰ سال پیش 🏜️', fa: 'اهرام مصر ۴۵۰۰ سال پیش', en: 'ancient Egypt 4500 years ago as gleaming white limestone pyramids rise above golden desert dunes beside the Nile', visual: 'pyramids' },
    { id: 'silkroad', label: 'جادهٔ ابریشم باستان 🐪', fa: 'جادهٔ ابریشم باستان', en: 'a vibrant ancient Silk Road caravanserai bazaar with woven lanterns, camel caravans, and snow-capped mountains at sunset', visual: 'silkroad' }
  ];

  const TWISTS = [
    { id: 'pizza', label: 'دادن پیتزا به شاه باستان 🍕', fa: 'دادن پیتزای داغ به شاه باستان', en: 'cheerfully offering a hot cheesy slice of pizza to an amazed ancient king who smiles in delight', icon: '🍕' },
    { id: 'selfie', label: 'سلفی گرفتن با دایناسور 📸', fa: 'سلفی گرفتن با یه دایناسور بامزه', en: 'taking a hilarious selfie while a friendly curious dinosaur peeks right over his shoulder', icon: '📸' },
    { id: 'map', label: 'پیدا کردن نقشهٔ گنج 🗺️', fa: 'پیدا کردن نقشهٔ گنج پنهان', en: 'discovering a glowing ancient treasure map hidden behind a carved stone relief', icon: '🗺️' },
    { id: 'glitch', label: 'خراب شدن موقت ماشین زمان ⚡', fa: 'خراب شدن موقت ماشین زمان و تعمیر فوری با هوش', en: 'fixing a funny sparking glitch in the time machine control panel just before the portal closes', icon: '⚡' }
  ];

  const STYLES = [
    { id: 'live4k', label: 'فیلم واقعی سینمایی 4K (چهره و بدن واقعی یاسین!) 🎥', en: 'photorealistic 4K live-action feature film, natural skin and fabric textures, Hollywood anamorphic lens, rich cinematic lighting, lifelike physics' },
    { id: 'pixar3d', label: 'انیمیشن سه‌بعدی پیکساری 🎨', en: 'high-end 3D animated feature film style, expressive character design, rich subsurface lighting, vibrant cinematic colors, crisp 4K render' },
    { id: 'adventure', label: 'فیلم ماجراجویی هالیوودی ✨', en: 'epic Hollywood family adventure movie cinematography, dramatic golden-hour rim lighting, sweeping crane shots, volumetric light beams, IMAX 4K clarity' }
  ];

  const SHOTS = [
    { id: 'Wide Shot', label: 'Wide Shot (نمای باز سینمایی)', en: 'Slow cinematic wide establishing shot with gentle push-in' },
    { id: 'Medium Shot', label: 'Medium Shot (نمای متوسط قهرمان)', en: 'Smooth medium shot framing the hero clearly from waist up' },
    { id: 'Close-Up', label: 'Close-Up (نمای نزدیک و احساسی)', en: 'Expressive cinematic close-up with shallow depth of field' },
    { id: 'Tracking Shot', label: 'Tracking Shot (دوربین همراه حرکت)', en: 'Dynamic smooth steadicam tracking shot following the hero in motion' }
  ];

  /* Simple Persian-to-English outfit helper */
  function autoTranslateOutfit(faText) {
    const t = String(faText || '').trim();
    if (!t) return 'a red and navy-blue hoodie, dark blue jeans, and clean white sneakers';
    if (/^[a-zA-Z0-9,.\- ']+$/.test(t)) return t;
    const dict = [
      [/هودی قرمز و سرمه‌ای/g, 'a red and navy-blue hoodie'],
      [/هودی قرمز/g, 'a bright red hoodie'],
      [/هودی آبی/g, 'a royal blue hoodie'],
      [/هودی سبز/g, 'an emerald green hoodie'],
      [/هودی مشکی/g, 'a black hoodie'],
      [/هودی زرد/g, 'a sunny yellow hoodie'],
      [/هودی/g, 'a cozy hoodie'],
      [/کاپشن/g, 'a stylish jacket'],
      [/تی‌شرت|تیشرت/g, 'a casual t-shirt'],
      [/پیراهن/g, 'a collared shirt'],
      [/شلوار جین/g, 'dark blue jeans'],
      [/شلوار ورزشی/g, 'sporty joggers'],
      [/شلوار/g, 'comfortable pants'],
      [/کتونی سفید/g, 'clean white sneakers'],
      [/کتونی/g, 'athletic sneakers'],
      [/کفش/g, 'shoes'],
      [/کلاه/g, 'a baseball cap'],
      [/کوله‌پشتی|کوله پشتی/g, 'a small adventure backpack'],
      [/عینک/g, 'glasses'],
      [/قرمز/g, 'red'],
      [/سرمه‌ای/g, 'navy-blue'],
      [/آبی/g, 'blue'],
      [/سبز/g, 'green'],
      [/زرد/g, 'yellow'],
      [/نارنجی/g, 'orange'],
      [/سفید/g, 'white'],
      [/مشکی/g, 'black'],
      [/طوسی/g, 'gray']
    ];
    let out = t;
    let hits = 0;
    for (const [rx, rep] of dict) {
      if (rx.test(out)) { hits++; out = out.replace(rx, rep); }
    }
    if (hits === 0) return 'a red and navy-blue hoodie, dark blue jeans, and clean white sneakers';
    out = out.replace(/،/g, ', ').replace(/\s+و\s+/g, ', ').replace(/[\u0600-\u06FF]+/g, '').replace(/\s+,/g, ',').replace(/,+/g, ',').replace(/^[\s,]+|[\s,]+$/g, '');
    return out || 'a red and navy-blue hoodie, dark blue jeans, and clean white sneakers';
  }

  function buildDefaultScenes(cfg) {
    const hero = cfg.heroName || 'یاسین';
    return [
      {
        title: 'صحنه ۱: روشن شدن ماشین زمان',
        shot: 'Medium Shot',
        narrationFa: `توی اتاق ${hero}، ${cfg.machineFa} با جرقه‌های آبی روشن می‌شه و شمارش معکوس سفر در زمان شروع می‌شه!`
      },
      {
        title: 'صحنه ۲: پرواز توی تونل زمان',
        shot: 'Tracking Shot',
        narrationFa: `${hero} وارد تونل درخشان زمان می‌شه؛ ساعت‌ها و ستاره‌ها دورش می‌چرخن و هزاران سال به عقب پرواز می‌کنه!`
      },
      {
        title: 'صحنه ۳: فرود در مقصد باستانی',
        shot: 'Wide Shot',
        narrationFa: `درِ ماشین زمان باز می‌شه و ${hero} وسط ${cfg.destFa} قدم می‌ذاره؛ همه با شگفتی نگاهش می‌کنن!`
      },
      {
        title: 'صحنه ۴: لحظهٔ بامزه و اوج داستان',
        shot: 'Close-Up',
        narrationFa: `بامزه‌ترین لحظهٔ سفر! ${hero} وسط این ماجرا، ماجرای ${cfg.twistFa} رو رقم می‌زنه و همه می‌خندن!`
      },
      {
        title: 'صحنه ۵: بازگشت به خونه با سوغاتی',
        shot: 'Wide Shot',
        narrationFa: `${hero} سالم به اتاقش برمی‌گرده، ولی یه سوغاتی عجیب از ${cfg.destFa} همراهش اومده که تا همیشه یادش می‌مونه!`
      }
    ];
  }

  /* ---------- Synthesized WebAudio Cinematic Scene Cues ---------- */
  const MovieAudio = {
    ctx: null,
    get() {
      if (!App.state().sound) return null;
      if (!this.ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        this.ctx = new C();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    tone(freq, dur, type, vol, delay, slideTo) {
      const c = this.get();
      if (!c) return;
      const t = c.currentTime + (delay || 0);
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.05);
    },
    playCue(sceneIdx) {
      if (!App.state().sound) return;
      try {
        if (sceneIdx === 0) {
          // Sci-fi machine power-up
          this.tone(180, 0.45, 'sawtooth', 0.04, 0, 540);
          this.tone(360, 0.35, 'triangle', 0.06, 0.12, 720);
          this.tone(880, 0.25, 'sine', 0.05, 0.28);
        } else if (sceneIdx === 1) {
          // Time warp golden shimmer
          [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.055, i * 0.06, f * 1.12));
        } else if (sceneIdx === 2) {
          // Majestic ancient brass-like fifth chord
          this.tone(220, 0.7, 'triangle', 0.08, 0);
          this.tone(330, 0.7, 'triangle', 0.06, 0.06);
          this.tone(440, 0.65, 'sine', 0.06, 0.12);
        } else if (sceneIdx === 3) {
          // Playful comedic bounce
          [523, 659, 587, 784].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.075, i * 0.09));
        } else {
          // Warm triumphant homecoming chord
          [261.6, 329.6, 392, 523.2].forEach((f, i) => this.tone(f, 0.6, 'sine', 0.065, i * 0.08));
        }
      } catch (e) { /* ignore */ }
    }
  };

  /* ---------- Rich Procedural Cinematic Canvas Scene Renderer ---------- */
  function drawStarfield(ctx, w, h, t, count, color) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const sx = ((i * 197.3) % 1) * w;
      const sy = ((i * 311.7) % 1) * (h * 0.62);
      const tw = 0.4 + 0.6 * Math.sin(t * 2.5 + i * 1.7);
      ctx.globalAlpha = tw * 0.85;
      ctx.fillStyle = color || '#e0f2fe';
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 2.2 : 1.2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGear(ctx, cx, cy, r, teeth, angle, fill, stroke) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rad = i % 2 === 0 ? r : r * 0.78;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = stroke;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.restore();
  }

  function rrect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, rad);
      return;
    }
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawTimeMachinePod(ctx, cx, cy, scale, t, machineId) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Portal halo behind pod
    const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 125);
    aura.addColorStop(0, 'rgba(56, 189, 248, 0.65)');
    aura.addColorStop(0.5, 'rgba(99, 102, 241, 0.28)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 125 + Math.sin(t * 4) * 8, 0, Math.PI * 2);
    ctx.fill();

    // Spinning gears flanking
    drawGear(ctx, -64, 18, 28, 10, t * 1.4, '#d97706', '#fde68a');
    drawGear(ctx, 64, -14, 24, 9, -t * 1.8, '#b45309', '#fcd34d');
    drawGear(ctx, 56, 36, 18, 8, t * 2.2, '#f59e0b', '#fef3c7');

    // Main body by machine style
    if (machineId === 'hourglass') {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-52, -74, 104, 12);
      ctx.fillRect(-52, 62, 104, 12);
      const hg = ctx.createLinearGradient(0, -62, 0, 62);
      hg.addColorStop(0, 'rgba(251,191,36,0.85)');
      hg.addColorStop(0.5, 'rgba(56,189,248,0.85)');
      hg.addColorStop(1, 'rgba(251,191,36,0.9)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(-42, -62); ctx.lineTo(42, -62); ctx.lineTo(10, 0); ctx.lineTo(42, 62);
      ctx.lineTo(-42, 62); ctx.lineTo(-10, 0); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 3; ctx.stroke();
    } else if (machineId === 'capsule') {
      const cap = ctx.createLinearGradient(-48, -68, 48, 68);
      cap.addColorStop(0, '#e2e8f0');
      cap.addColorStop(0.5, '#94a3b8');
      cap.addColorStop(1, '#334155');
      ctx.fillStyle = cap;
      ctx.beginPath();
      rrect(ctx, -48, -72, 96, 144, 44);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.stroke();
    } else if (machineId === 'booth') {
      const wd = ctx.createLinearGradient(-48, -72, 48, 72);
      wd.addColorStop(0, '#92400e');
      wd.addColorStop(1, '#451a03');
      ctx.fillStyle = wd;
      ctx.beginPath();
      rrect(ctx, -48, -74, 96, 148, 12);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke();
    } else {
      // Pomegranate bronze pod (default)
      const bodyGrad = ctx.createRadialGradient(-16, -24, 10, 0, 0, 74);
      bodyGrad.addColorStop(0, '#ef4444');
      bodyGrad.addColorStop(0.55, '#991b1b');
      bodyGrad.addColorStop(1, '#450a0a');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 6, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4; ctx.stroke();
      // Pomegranate crown
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(-22, -52); ctx.lineTo(-14, -74); ctx.lineTo(-4, -58); ctx.lineTo(0, -78);
      ctx.lineTo(5, -58); ctx.lineTo(15, -74); ctx.lineTo(22, -52); ctx.closePath();
      ctx.fill();
    }

    // Glowing cockpit core
    const core = ctx.createRadialGradient(0, 4, 4, 0, 4, 34);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.45, '#38bdf8');
    core.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 4, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3; ctx.stroke();

    // Electric arcs
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const a = t * 2.4 + k * 1.57;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
      ctx.lineTo(Math.cos(a + 0.25) * 62, Math.sin(a + 0.25) * 62);
      ctx.lineTo(Math.cos(a + 0.1) * 86, Math.sin(a + 0.1) * 86);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawProceduralScene(ctx, w, h, sceneIdx, localT, opts) {
    const destVisual = (opts && opts.destVisual) || 'persepolis';
    const machineId = (opts && opts.machineId) || 'pomegranate';
    const twistIcon = (opts && opts.twistIcon) || '🍕';

    if (sceneIdx === 0) {
      // Scene 1: Yasin's night bedroom + glowing time machine
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#091026');
      bg.addColorStop(0.62, '#172554');
      bg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Night window with stars & moon
      const wx = w * 0.08, wy = h * 0.1, ww = w * 0.28, wh = h * 0.36;
      ctx.fillStyle = '#060c1f';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; ctx.strokeRect(wx, wy, ww, wh);
      ctx.save();
      ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
      drawStarfield(ctx, wx + ww, wy + wh, localT, 28, '#bae6fd');
      // Glowing full moon
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(wx + ww * 0.72, wy + wh * 0.32, 18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Floor & engineering desk
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      ctx.fillStyle = '#334155';
      ctx.fillRect(w * 0.06, h * 0.62, w * 0.26, h * 0.035);
      // Blueprint paper glow
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(w * 0.09, h * 0.56, w * 0.17, h * 0.06);
      ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 1.5; ctx.strokeRect(w * 0.09, h * 0.56, w * 0.17, h * 0.06);

      // Time machine centerpiece
      drawTimeMachinePod(ctx, w * 0.56, h * 0.52, Math.min(w, h) / 420, localT, machineId);

      // Sparks
      for (let i = 0; i < 24; i++) {
        const ang = localT * 1.8 + i * 0.85;
        const rad = 50 + ((localT * 65 + i * 19) % 150);
        const px = w * 0.56 + Math.cos(ang) * rad;
        const py = h * 0.52 + Math.sin(ang) * rad * 0.7;
        ctx.fillStyle = i % 2 ? '#38bdf8' : '#fde047';
        ctx.globalAlpha = Math.max(0.1, 1 - rad / 200);
        ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (sceneIdx === 1) {
      // Scene 2: Golden Time Vortex Tunnel with spinning antique clocks
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      bg.addColorStop(0, '#fef9c3');
      bg.addColorStop(0.24, '#f59e0b');
      bg.addColorStop(0.55, '#4338ca');
      bg.addColorStop(1, '#090b22');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Concentric warp rings
      for (let i = 0; i < 12; i++) {
        const prog = ((localT * 0.75 + i / 12) % 1);
        const r = prog * Math.max(w, h) * 0.65;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 2 + prog * 5;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.5, r, r * 0.68, localT * 0.35 + i * 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Warp starlight streaks
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + localT * 0.25;
        const r1 = 35 + ((localT * 180 + i * 31) % 240);
        const r2 = r1 + 38;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + Math.cos(a) * r1, h * 0.5 + Math.sin(a) * r1 * 0.72);
        ctx.lineTo(w * 0.5 + Math.cos(a) * r2, h * 0.5 + Math.sin(a) * r2 * 0.72);
        ctx.stroke();
      }

      // Orbiting antique clocks
      for (let c = 0; c < 5; c++) {
        const a = localT * 0.9 + c * 1.25;
        const dist = Math.min(w, h) * (0.28 + (c % 2) * 0.11);
        const cx = w * 0.5 + Math.cos(a) * dist * 1.2;
        const cy = h * 0.5 + Math.sin(a) * dist * 0.75;
        const cr = 20 + (c % 3) * 6;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = 'rgba(254, 243, 199, 0.92)';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, cr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Hands spinning backwards!
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-localT * 5 + c) * cr * 0.65, Math.sin(-localT * 5 + c) * cr * 0.65); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-localT * 1.4 + c) * cr * 0.45, Math.sin(-localT * 1.4 + c) * cr * 0.45); ctx.stroke();
        ctx.restore();
      }
      drawTimeMachinePod(ctx, w * 0.5, h * 0.5, Math.min(w, h) / 620, localT * 1.8, machineId);
    } else if (sceneIdx === 2) {
      // Scene 3: Landing in Destination (Persepolis / Dinos / Pyramids / Silk Road)
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.74);
      if (destVisual === 'dinos') {
        sky.addColorStop(0, '#0284c7'); sky.addColorStop(0.6, '#7dd3fc'); sky.addColorStop(1, '#fef08a');
      } else if (destVisual === 'pyramids') {
        sky.addColorStop(0, '#c2410c'); sky.addColorStop(0.5, '#f59e0b'); sky.addColorStop(1, '#fde68a');
      } else if (destVisual === 'silkroad') {
        sky.addColorStop(0, '#4c1d95'); sky.addColorStop(0.55, '#db2777'); sky.addColorStop(1, '#fdba74');
      } else {
        sky.addColorStop(0, '#7c2d12'); sky.addColorStop(0.45, '#ea580c'); sky.addColorStop(0.85, '#fbbf24'); sky.addColorStop(1, '#fef3c7');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Golden setting sun + volumetric rays
      const sunX = w * 0.52, sunY = h * 0.44;
      const sunG = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, w * 0.34);
      sunG.addColorStop(0, 'rgba(255,251,235,0.95)');
      sunG.addColorStop(0.35, 'rgba(251,191,36,0.45)');
      sunG.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = sunG;
      ctx.beginPath(); ctx.arc(sunX, sunY, w * 0.34, 0, Math.PI * 2); ctx.fill();

      // Distant mountains
      ctx.fillStyle = destVisual === 'dinos' ? '#166534' : 'rgba(120, 53, 15, 0.42)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.lineTo(w * 0.18, h * 0.46);
      ctx.lineTo(w * 0.38, h * 0.62);
      ctx.lineTo(w * 0.62, h * 0.42);
      ctx.lineTo(w * 0.85, h * 0.58);
      ctx.lineTo(w, h * 0.48);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.fill();

      // Landmark silhouette
      if (destVisual === 'pyramids') {
        ctx.fillStyle = '#b45309';
        ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.76); ctx.lineTo(w * 0.28, h * 0.34); ctx.lineTo(w * 0.48, h * 0.76); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.moveTo(w * 0.42, h * 0.76); ctx.lineTo(w * 0.67, h * 0.26); ctx.lineTo(w * 0.92, h * 0.76); ctx.closePath(); ctx.fill();
      } else if (destVisual === 'dinos') {
        // Long-neck dinosaur silhouette
        ctx.fillStyle = '#14532d';
        ctx.beginPath();
        ctx.ellipse(w * 0.25, h * 0.68, 52, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 14; ctx.strokeStyle = '#14532d'; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(w * 0.29, h * 0.64); ctx.quadraticCurveTo(w * 0.34, h * 0.44, w * 0.38, h * 0.38); ctx.stroke();
        ctx.beginPath(); ctx.arc(w * 0.39, h * 0.37, 11, 0, Math.PI * 2); ctx.fill();
      } else {
        // Persepolis majestic Apadana stone columns
        const colXs = [0.1, 0.22, 0.34, 0.72, 0.84];
        colXs.forEach((rx, idx) => {
          const cx = w * rx;
          const colH = h * (idx === 2 ? 0.38 : 0.46);
          const colW = w * 0.036;
          const topY = h * 0.74 - colH;
          const cg = ctx.createLinearGradient(cx - colW / 2, 0, cx + colW / 2, 0);
          cg.addColorStop(0, '#78350f'); cg.addColorStop(0.5, '#d97706'); cg.addColorStop(1, '#451a03');
          ctx.fillStyle = cg;
          ctx.fillRect(cx - colW / 2, topY, colW, colH);
          // Capital (double bull crown)
          ctx.fillStyle = '#92400e';
          ctx.fillRect(cx - colW * 0.9, topY - 12, colW * 1.8, 12);
          ctx.fillRect(cx - colW * 0.75, h * 0.74 - 12, colW * 1.5, 12);
        });
      }

      // Stone plaza / ground
      ctx.fillStyle = destVisual === 'dinos' ? '#15803d' : '#78350f';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);

      // Glowing landing portal ring & time machine
      ctx.save();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(w * 0.54, h * 0.8, 92, 18, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      drawTimeMachinePod(ctx, w * 0.54, h * 0.61, Math.min(w, h) / 560, localT, machineId);
    } else if (sceneIdx === 3) {
      // Scene 4: Funny Twist Moment inside ancient hall
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#451a03');
      bg.addColorStop(0.5, '#7c2d12');
      bg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Warm torch glows
      [0.14, 0.86].forEach((rx) => {
        const tg = ctx.createRadialGradient(w * rx, h * 0.34, 6, w * rx, h * 0.34, 110);
        tg.addColorStop(0, 'rgba(253, 224, 71, 0.9)');
        tg.addColorStop(0.5, 'rgba(249, 115, 22, 0.35)');
        tg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.arc(w * rx, h * 0.34, 110, 0, Math.PI * 2); ctx.fill();
      });

      // Radiant rotating rays behind the funny prop
      ctx.save();
      ctx.translate(w * 0.5, h * 0.48);
      ctx.rotate(localT * 0.45);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = i % 2 ? 'rgba(251,191,36,0.14)' : 'rgba(56,189,248,0.12)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-28, -h * 0.55); ctx.lineTo(28, -h * 0.55); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Glowing holographic pedestal
      const holo = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, 105);
      holo.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
      holo.addColorStop(0.6, 'rgba(245, 158, 11, 0.28)');
      holo.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = holo;
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, 105, 0, Math.PI * 2); ctx.fill();

      // Centerpiece twist emblem
      ctx.save();
      ctx.translate(w * 0.5, h * 0.48 + Math.sin(localT * 4) * 7);
      ctx.font = `${Math.round(Math.min(w, h) * 0.24)}px "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(twistIcon, 0, 0);
      ctx.restore();
    } else {
      // Scene 5: Homecoming to bedroom with glowing souvenir & cute little ibex
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(0.5, '#1e3a8a');
      bg.addColorStop(1, '#064e3b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      drawStarfield(ctx, w, h, localT, 34, '#a7f3d0');

      // Fading turquoise portal ring
      ctx.save();
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.72)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.46, 86 + Math.sin(localT * 3) * 6, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Cozy floor & desk
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);

      // Ancient golden souvenir goblet on desk
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.58); ctx.lineTo(w * 0.4, h * 0.58); ctx.lineTo(w * 0.385, h * 0.69);
      ctx.lineTo(w * 0.355, h * 0.69); ctx.closePath(); ctx.fill();
      ctx.fillRect(w * 0.345, h * 0.71, w * 0.05, 7);

      // Cute little mountain ibex & sparkles
      ctx.save();
      ctx.font = `${Math.round(Math.min(w, h) * 0.19)}px "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐐', w * 0.64, h * 0.63 + Math.abs(Math.sin(localT * 4.5)) * -10);
      ctx.font = `${Math.round(Math.min(w, h) * 0.11)}px "Segoe UI Emoji", sans-serif`;
      ctx.fillText('🏺', w * 0.37, h * 0.55);
      ctx.restore();
    }
  }

  /* Overlay sparkling time-portal particles on any scene */
  function drawPortalSparkles(ctx, w, h, t) {
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const px = ((i * 83.7 + t * 24 * (i % 2 ? 1 : -0.7)) % w + w) % w;
      const py = ((i * 57.1 - t * 18) % h + h) % h;
      const alpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 2.2 + i));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#7dd3fc' : '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* Draw uploaded real face cameo neatly inside the live preview Canvas */
  function drawHeroCameo(ctx, w, h, t, faceImg, heroName) {
    if (!faceImg) return;
    const rad = Math.round(Math.min(w, h) * 0.125);
    const cx = w - rad - 24;
    const cy = Math.round(h * 0.23) + Math.sin(t * 2.6) * 4;

    ctx.save();
    // Holographic outer ring
    const ring = ctx.createRadialGradient(cx, cy, rad * 0.85, cx, cy, rad + 12);
    ring.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
    ring.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = ring;
    ctx.beginPath(); ctx.arc(cx, cy, rad + 12, 0, Math.PI * 2); ctx.fill();

    // Circular clipped portrait (center-crop)
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    const iw = faceImg.naturalWidth || faceImg.width || 1;
    const ih = faceImg.naturalHeight || faceImg.height || 1;
    const sc = Math.max((rad * 2) / iw, (rad * 2) / ih);
    const dw = iw * sc, dh = ih * sc;
    ctx.drawImage(faceImg, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();

    // Gold/cyan cinema border
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();

    // Name tag pill under cameo
    const label = `⭐ ${heroName || 'یاسین'}`;
    ctx.font = '800 14px Vazirmatn, Tahoma, sans-serif';
    const tw = Math.max(76, ctx.measureText(label).width + 20);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    rrect(ctx, cx - tw / 2, cy + rad - 8, tw, 24, 12);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + rad + 4);
    ctx.restore();
  }

  /* Draw wrapped Persian subtitles directly on Canvas (essential for .webm recording!) */
  function drawCanvasSubtitle(ctx, w, h, sceneBadge, text) {
    ctx.save();
    const barH = Math.max(66, Math.round(h * 0.165));
    const grad = ctx.createLinearGradient(0, h - barH - 22, 0, h);
    grad.addColorStop(0, 'rgba(7, 11, 24, 0)');
    grad.addColorStop(0.28, 'rgba(7, 11, 24, 0.84)');
    grad.addColorStop(1, 'rgba(7, 11, 24, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h - barH - 22, w, barH + 22);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top-right badge
    ctx.font = '800 14px Vazirmatn, Tahoma, sans-serif';
    const bText = sceneBadge;
    const bw = ctx.measureText(bText).width + 24;
    ctx.fillStyle = 'rgba(37, 99, 235, 0.88)';
    ctx.beginPath(); rrect(ctx, 16, 16, bw, 30, 15); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(bText, 16 + bw / 2, 31);

    // Subtitle lines (simple word wrap)
    const fontSize = w < 500 ? 15 : 18;
    ctx.font = `700 ${fontSize}px Vazirmatn, Tahoma, sans-serif`;
    const maxW = w - 44;
    const words = String(text || '').split(' ');
    const lines = [];
    let cur = '';
    for (const wd of words) {
      const test = cur ? cur + ' ' + wd : wd;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = wd;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    const showLines = lines.slice(0, 2);
    ctx.fillStyle = '#ffffff';
    const baseY = h - (showLines.length === 1 ? barH * 0.44 : barH * 0.62);
    showLines.forEach((ln, idx) => {
      ctx.fillText(ln, w / 2, baseY + idx * (fontSize + 9));
    });
    ctx.restore();
  }

  /* =========================================================
     Main Movie Workshop Renderer (`App.movieRenderer`)
     ========================================================= */
  App.movieRenderer = function (app, kit, initialTab) {
    injectStyles();
    const { h, fa, btn, say, teacher, copy, toast, sound, confetti, xp, store, tryReal } = kit;

    const TABS = [
      { id: 'watch', label: '🎥 فیلم نمونهٔ آماده: سفر در زمان یاسین!', render: renderWatchTab },
      { id: 'builder', label: '🎬 موتور کارگردانی و ساخت فیلم من (با عکس واقعی یاسین!)', render: renderBuilderTab },
      { id: 'realguide', label: '🛠️ راهنمای دقیق ساخت واقعی با چهره و بدن یاسین (مدل‌ها و تنظیمات)', render: renderRealGuideTab },
      { id: 'buildai', label: '🤖 اگه خودمون بخوایم یه هوش مصنوعی فیلم‌ساز بسازیم چطوریه؟', render: renderBuildAiTab }
    ];

    /* Persistent Builder Config */
    function loadConfig() {
      const saved = store.get('movie.cfg', null);
      const base = {
        heroName: 'یاسین',
        outfitFa: 'هودی قرمز و سرمه‌ای، شلوار جین و کتونی سفید',
        outfitEn: 'a red and navy-blue hoodie, dark blue jeans, and clean white sneakers',
        appearanceEn: '10-year-old boy, short dark hair, bright curious smile',
        showFaceInPreview: true,
        machineId: MACHINES[0].id,
        machineFa: MACHINES[0].fa,
        machineEn: MACHINES[0].en,
        destId: DESTINATIONS[0].id,
        destFa: DESTINATIONS[0].fa,
        destEn: DESTINATIONS[0].en,
        destVisual: DESTINATIONS[0].visual,
        twistId: TWISTS[0].id,
        twistFa: TWISTS[0].fa,
        twistEn: TWISTS[0].en,
        twistIcon: TWISTS[0].icon,
        styleId: STYLES[0].id,
        styleEn: STYLES[0].en,
        aspect: '16:9',
        scenes: null
      };
      const merged = Object.assign(base, saved || {});
      if (!Array.isArray(merged.scenes) || merged.scenes.length !== 5) {
        merged.scenes = buildDefaultScenes(merged);
      }
      return merged;
    }

    const cfg = loadConfig();
    function saveConfig() { store.set('movie.cfg', cfg); }

    /* Tab lifecycle cleanup */
    let tabCleanups = [];
    function runTabCleanups() {
      for (const fn of tabCleanups) {
        try { fn(); } catch (e) { /* ignore */ }
      }
      tabCleanups = [];
    }
    kit.onCleanup(runTabCleanups);

    function makeLocalKit() {
      const reg = (fn) => { tabCleanups.push(fn); };
      return Object.assign({}, kit, {
        onCleanup: reg,
        interval(fn, ms) { const id = setInterval(fn, ms); reg(() => clearInterval(id)); return id; },
        timeout(fn, ms) { const id = setTimeout(fn, ms); reg(() => clearTimeout(id)); return id; },
        loop(fn) {
          let id = 0, last = performance.now(), stopped = false;
          const step = (t) => {
            if (stopped) return;
            const dt = Math.min(0.05, (t - last) / 1000);
            last = t;
            if (fn(dt, t) === false) return;
            id = requestAnimationFrame(step);
          };
          id = requestAnimationFrame(step);
          const stop = () => { stopped = true; cancelAnimationFrame(id); };
          reg(stop);
          return stop;
        },
        listen(target, evt, fn, opt) {
          target.addEventListener(evt, fn, opt);
          reg(() => target.removeEventListener(evt, fn, opt));
        }
      });
    }

    /* Shell layout */
    const wrap = h('div', { class: 'mv-wrap' });
    const hero = h('section', { class: 'mv-hero' },
      h('div', {},
        h('div', { class: 'eyebrow' }, '🎬 پروژهٔ ویژهٔ مدرسه • کارگاه سینمای هوش مصنوعی'),
        h('h1', {}, 'کارگاه و موتور ساخت فیلم ', h('span', { class: 'grad' }, 'سفر در زمان یاسین')),
        h('p', {}, 'اول فیلم نمونه رو ببین، بعد با عکس واقعی خودت فیلم‌نامه و ویدیو بساز، راهنمای Google Flow و Veo 3.1 رو یاد بگیر و ببین یه هوش مصنوعی فیلم‌ساز چجوری ساخته می‌شه!')
      ),
      h('div', { class: 'row' },
        h('a', { class: 'btn ghost small', href: '#/' }, '🗺️ مسیر یادگیری'),
        h('a', { class: 'btn ghost small', href: '#/studio' }, '🔬 ۶ استودیو')
      )
    );

    const tabsBar = h('div', { class: 'mv-tabs', role: 'tablist' });
    const panel = h('section', { class: 'mv-panel' });
    const tabBtns = {};

    let currentTab = TABS.some((t) => t.id === initialTab) ? initialTab : 'watch';

    function switchTab(id) {
      const tab = TABS.find((t) => t.id === id) || TABS[0];
      currentTab = tab.id;
      runTabCleanups();
      Object.keys(tabBtns).forEach((k) => {
        tabBtns[k].classList.toggle('active', k === tab.id);
        tabBtns[k].setAttribute('aria-selected', k === tab.id ? 'true' : 'false');
      });
      const prefix = App.showMode ? '#/show/movie/' : '#/movie/';
      try { history.replaceState(null, '', prefix + tab.id); } catch (e) { /* ignore */ }
      panel.innerHTML = '';
      document.title = 'کارگاه فیلم سفر در زمان • آکادمی یاسین';
      tab.render(panel, makeLocalKit());
    }

    TABS.forEach((t) => {
      const b = h('button', {
        type: 'button',
        role: 'tab',
        class: 'mv-tab',
        onclick: () => { sound('click'); switchTab(t.id); }
      }, t.label);
      tabBtns[t.id] = b;
      tabsBar.append(b);
    });

    wrap.append(hero, tabsBar, panel);
    app.append(wrap);
    switchTab(currentTab);

    /* =========================================================
       TAB 1 — 🎥 فیلم نمونهٔ آماده: سفر در زمان یاسین!
       ========================================================= */
    function renderWatchTab(el, lk) {
      el.append(say('یاسین! قبل از اینکه خودت بشی کارگردان، بذار یه <b>فیلم کوتاه ۵ صحنه‌ای نمونه</b> ببینیم که دقیقاً ایدهٔ سفر در زمان رو نشون می‌ده. هر صحنه رو می‌تونی از نوار پایین هم انتخاب کنی!'));

      const SCENE_DUR = 5.0; // seconds per scene
      let curIdx = 0;
      let elapsed = 0;
      let playing = true;
      let ended = false;
      let lastCued = -1;

      const W = 800, H = 450;
      const cv = h('canvas', { class: 'mv-canvas', width: W, height: H });
      const ctx = cv.getContext('2d');

      const progFill = h('div', { class: 'mv-progress-fill' });
      const subBadge = h('span', { class: 'mv-sub-badge' }, 'صحنه ۱ از ۵');
      const subText = h('div', { class: 'mv-sub-text' }, SAMPLE_SCENES[0].sub);
      const endOverlay = h('div', { class: 'mv-end-overlay', style: 'display:none' },
        h('div', { style: 'font-size:2.6rem' }, '🎬✨'),
        h('h3', {}, 'پایان فیلم نمونه — حالا نوبت کارگردانی خود یاسینه! 🎬'),
        h('p', {}, 'می‌تونی همین الان عکس واقعی خودت رو اضافه کنی، ماشین زمان و مقصدتو عوض کنی و ویدیوی پیش‌نمایش و پرامپت‌های هالیوودی خودت رو بسازی!'),
        h('div', { class: 'row center' },
          btn('🎬 بزن بریم موتور کارگردانی!', () => { xp(10); switchTab('builder'); }, 'good big'),
          btn('🔄 پخش دوبارهٔ فیلم نمونه', () => { goScene(0, true); }, 'ghost')
        )
      );

      const stageWrap = h('div', { class: 'mv-stage-wrap' }, cv, endOverlay);
      const playBtn = btn('⏸ مکث', () => {
        if (ended) { goScene(0, true); return; }
        playing = !playing;
        updatePlayBtn();
        if (playing) MovieAudio.playCue(curIdx);
      }, 'primary');

      function updatePlayBtn() {
        playBtn.textContent = ended ? '🔄 پخش دوباره' : (playing ? '⏸ مکث' : '▶ پخش فیلم');
      }

      const thumbEls = [];
      function syncUI() {
        const sc = SAMPLE_SCENES[curIdx];
        subBadge.textContent = `صحنه ${fa(curIdx + 1)} از ${fa(SAMPLE_SCENES.length)} • ${sc.shortTitle}`;
        subText.textContent = sc.sub;
        thumbEls.forEach((th, i) => th.classList.toggle('active', i === curIdx));
        endOverlay.style.display = ended ? 'flex' : 'none';
        updatePlayBtn();
      }

      function goScene(idx, autoPlay) {
        curIdx = Math.max(0, Math.min(SAMPLE_SCENES.length - 1, idx));
        elapsed = 0;
        ended = false;
        if (autoPlay !== undefined) playing = autoPlay;
        lastCued = curIdx;
        MovieAudio.playCue(curIdx);
        syncUI();
      }

      const controls = h('div', { class: 'mv-controls' },
        h('div', { class: 'row' },
          playBtn,
          btn('⏮ صحنه قبل', () => goScene(curIdx > 0 ? curIdx - 1 : SAMPLE_SCENES.length - 1, playing), 'ghost small'),
          btn('⏭ صحنه بعد', () => goScene((curIdx + 1) % SAMPLE_SCENES.length, playing), 'ghost small')
        ),
        btn('📸 بذار عکس واقعی یاسین رو توی همین فیلم ببینیم!', () => switchTab('builder'), 'good')
      );

      const theater = h('div', { class: 'mv-theater' },
        stageWrap,
        h('div', { class: 'mv-progress-track' }, progFill),
        h('div', { class: 'mv-subtitle-bar' }, subBadge, subText),
        controls
      );

      // 5-thumbnail filmstrip
      const strip = h('div', { class: 'mv-filmstrip' });
      SAMPLE_SCENES.forEach((sc, idx) => {
        const art = h('div', { class: 'mv-thumb-art', style: `background:${sc.grad}` },
          h('span', { class: 'mv-thumb-num' }, fa(idx + 1)),
          h('span', {}, sc.icon)
        );
        const im = h('img', { src: `assets/img/movie-s${idx + 1}.jpg`, alt: sc.shortTitle, loading: 'lazy' });
        im.onerror = () => im.remove();
        art.append(im);

        const th = h('button', {
          type: 'button',
          class: 'mv-thumb' + (idx === 0 ? ' active' : ''),
          onclick: () => { sound('click'); goScene(idx, true); }
        }, art, h('div', { class: 'mv-thumb-title' }, sc.title));
        thumbEls.push(th);
        strip.append(th);
      });

      el.append(theater, strip);
      teacher(el, 'توی تماس تصویری با یاسین اول همین فیلم ۵ صحنه‌ای رو پخش کنین و ازش بپرسین: «اگه تو جای کارگردان بودی، ماشین زمانت چه شکلی بود و کجا می‌رفتی؟» بعد دکمهٔ سبز رو بزنین تا برین تب ۲.');

      // 60fps cinema render loop
      let globalT = 0;
      lk.loop((dt) => {
        globalT += dt;
        if (playing && !ended) {
          elapsed += dt;
          if (elapsed >= SCENE_DUR) {
            if (curIdx < SAMPLE_SCENES.length - 1) {
              curIdx++;
              elapsed = 0;
              if (lastCued !== curIdx) {
                lastCued = curIdx;
                MovieAudio.playCue(curIdx);
              }
              syncUI();
            } else {
              elapsed = SCENE_DUR;
              playing = false;
              ended = true;
              sound('magic');
              syncUI();
            }
          }
        }

        const totalPct = ((curIdx + Math.min(1, elapsed / SCENE_DUR)) / SAMPLE_SCENES.length) * 100;
        progFill.style.width = totalPct.toFixed(1) + '%';

        // Ken Burns zoom & pan
        const p = Math.min(1, elapsed / SCENE_DUR);
        const zoom = 1.0 + p * 0.1;
        const panX = (curIdx % 2 === 0 ? 1 : -1) * (p - 0.5) * 26;
        const panY = (p - 0.5) * -14;

        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.translate(W / 2 + panX, H / 2 + panY);
        ctx.scale(zoom, zoom);
        ctx.translate(-W / 2, -H / 2);

        const imgRec = watchImgs[curIdx];
        if (imgRec && imgRec.ok) {
          const iw = imgRec.img.naturalWidth || W;
          const ih = imgRec.img.naturalHeight || H;
          const sc = Math.max(W / iw, H / ih);
          const dw = iw * sc, dh = ih * sc;
          ctx.drawImage(imgRec.img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        } else {
          drawProceduralScene(ctx, W, H, curIdx, globalT, { destVisual: 'persepolis', machineId: 'pomegranate', twistIcon: '🍕' });
        }
        ctx.restore();

        // Time-portal sparkle particles & cinema vignette
        drawPortalSparkles(ctx, W, H, globalT);
        const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.65);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(5,9,22,0.45)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);

        // Smooth golden portal flash transition at scene entry
        if (elapsed < 0.45) {
          const f = 1 - elapsed / 0.45;
          ctx.fillStyle = `rgba(253, 224, 71, ${(f * 0.42).toFixed(3)})`;
          ctx.fillRect(0, 0, W, H);
        }

        // Top cinema corner badge
        ctx.save();
        ctx.fillStyle = 'rgba(8, 13, 30, 0.72)';
        ctx.beginPath(); rrect(ctx, 14, 14, 178, 30, 15); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.font = '800 13px Vazirmatn, Tahoma, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🎬 صحنه ${fa(curIdx + 1)} از ۵`, 103, 29);
        ctx.restore();
      });

      syncUI();
    }

    /* =========================================================
       TAB 2 — 🎬 موتور کارگردانی و ساخت فیلم من (با عکس واقعی یاسین!)
       ========================================================= */
    function renderBuilderTab(el, lk) {
      el.append(say('خوش اومدی به صندلی کارگردانی یاسین! 🎬 این پایین اول عکس واقعی خودت رو بذار، بعد ماشین زمان و مقصدت رو انتخاب کن تا هم <b>فیلم پیش‌نمایش خودت</b> رو بسازی و دانلود کنی، هم <b>پرامپت‌های دقیق هالیوودی</b> آمادهٔ کپی بشن!'));

      /* ---------- Section 1: Actor & Local Real Photos ---------- */
      const sec1 = h('div', { class: 'mv-box', style: 'margin-bottom:16px' });
      sec1.append(
        h('div', { class: 'mv-section-title' }, h('h3', {}, '📸 بخش ۱ — بازیگر اصلی: آپلود عکس واقعی یاسین (چهره و بدن!)')),
        h('div', { class: 'mv-privacy' }, h('span', { style: 'font-size:1.3rem' }, '🔒'), h('span', {}, 'حریم خصوصی ۱۰۰٪: عکس یاسین فقط روی همین دستگاه دیده می‌شه و به هیچ سروری آپلود نمی‌شه!'))
      );

      const facePreview = h('div', { class: 'mv-upload-preview' });
      const bodyPreview = h('div', { class: 'mv-upload-preview tall' });
      const faceCard = h('div', { class: 'mv-upload-card' });
      const bodyCard = h('div', { class: 'mv-upload-card' });

      const sheetFace = h('div', { class: 'mv-char-badge' });
      const sheetBody = h('div', { class: 'mv-char-badge rect' });
      const sheetMeta = h('div', { style: 'flex:1;min-width:200px' });

      function refreshPhotoUI() {
        facePreview.innerHTML = '';
        sheetFace.innerHTML = '';
        if (memoryPhotos.faceUrl) {
          facePreview.append(h('img', { src: memoryPhotos.faceUrl, alt: 'چهرهٔ یاسین' }));
          sheetFace.append(h('img', { src: memoryPhotos.faceUrl, alt: 'چهرهٔ یاسین' }));
          faceCard.classList.add('has-img');
        } else {
          facePreview.textContent = '🧑🏻';
          sheetFace.textContent = '🧑🏻';
          faceCard.classList.remove('has-img');
        }

        bodyPreview.innerHTML = '';
        sheetBody.innerHTML = '';
        if (memoryPhotos.bodyUrl) {
          bodyPreview.append(h('img', { src: memoryPhotos.bodyUrl, alt: 'عکس قدی یاسین' }));
          sheetBody.append(h('img', { src: memoryPhotos.bodyUrl, alt: 'عکس قدی یاسین' }));
          bodyCard.classList.add('has-img');
        } else {
          bodyPreview.textContent = '🧍🏻';
          sheetBody.textContent = '🧍🏻';
          bodyCard.classList.remove('has-img');
        }

        sheetMeta.innerHTML = '';
        sheetMeta.append(
          h('div', { style: 'font-weight:900;font-size:1.05rem;margin-bottom:3px' }, `🪪 شناسنامهٔ بازیگر هالیوودی (Ingredient 1): ${cfg.heroName || 'یاسین'}`),
          h('div', { class: 'small muted', html: `<b>لباس ثابت در کل فیلم:</b> ${esc(cfg.outfitFa)}` }),
          h('div', { class: 'small mono', style: 'margin-top:4px;color:var(--accent)' }, `${cfg.appearanceEn} • wearing ${cfg.outfitEn}`)
        );
      }

      function handlePhotoUpload(kind, file) {
        if (!file || !file.type.startsWith('image/')) {
          toast('لطفاً یه فایل عکس (JPG یا PNG) انتخاب کن!');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const url = reader.result;
          const im = new Image();
          im.onload = () => {
            if (kind === 'face') {
              memoryPhotos.faceUrl = url;
              memoryPhotos.faceImg = im;
              toast('✅ عکس چهرهٔ یاسین اضافه شد! الان توی پیش‌نمایش زندهٔ فیلم دیده می‌شه 🌟');
            } else {
              memoryPhotos.bodyUrl = url;
              memoryPhotos.bodyImg = im;
              toast('✅ عکس قدی یاسین به شناسنامهٔ بازیگر (Ingredient 1) اضافه شد!');
            }
            sound('good');
            refreshPhotoUI();
          };
          im.src = url;
        };
        reader.readAsDataURL(file);
      }

      const faceInp = h('input', { type: 'file', accept: 'image/*', class: 'mv-file-inp', onchange: (e) => { if (e.target.files[0]) handlePhotoUpload('face', e.target.files[0]); e.target.value = ''; } });
      const bodyInp = h('input', { type: 'file', accept: 'image/*', class: 'mv-file-inp', onchange: (e) => { if (e.target.files[0]) handlePhotoUpload('body', e.target.files[0]); e.target.value = ''; } });

      faceCard.append(
        facePreview,
        h('div', { style: 'font-weight:900' }, 'عکس ۱: چهره / پرترهٔ واضح یاسین'),
        h('div', { class: 'small muted' }, 'توی نشان بازیگر و پیش‌نمایش زندهٔ فیلم نمایش داده می‌شه!'),
        faceInp,
        h('div', { class: 'row center' },
          btn('📤 انتخاب عکس چهره', () => faceInp.click(), 'primary small'),
          btn('🗑️ حذف', () => { memoryPhotos.faceUrl = null; memoryPhotos.faceImg = null; refreshPhotoUI(); toast('عکس چهره پاک شد.'); }, 'ghost small')
        )
      );

      bodyCard.append(
        bodyPreview,
        h('div', { style: 'font-weight:900' }, 'عکس ۲: عکس قدی با لباس مشخص (اختیاری)'),
        h('div', { class: 'small muted' }, 'توی کارت Character Sheet نشون داده می‌شه (عالی برای Ingredient 1 در Google Flow!).'),
        bodyInp,
        h('div', { class: 'row center' },
          btn('📤 انتخاب عکس قدی', () => bodyInp.click(), 'primary small'),
          btn('🗑️ حذف', () => { memoryPhotos.bodyUrl = null; memoryPhotos.bodyImg = null; refreshPhotoUI(); toast('عکس قدی پاک شد.'); }, 'ghost small')
        )
      );

      const heroInp = h('input', { type: 'text', value: cfg.heroName, placeholder: 'مثلاً یاسین' });
      const outfitFaInp = h('input', { type: 'text', value: cfg.outfitFa, placeholder: 'هودی قرمز و سرمه‌ای، شلوار جین و کتونی سفید' });
      const outfitEnInp = h('input', { type: 'text', value: cfg.outfitEn, class: 'ltr mono', placeholder: 'red and navy-blue hoodie, jeans, white sneakers' });
      const appearInp = h('input', { type: 'text', value: cfg.appearanceEn, class: 'ltr mono', placeholder: '10-year-old boy, short dark hair, bright curious smile' });

      const faceToggleInp = h('input', { type: 'checkbox', checked: cfg.showFaceInPreview });
      faceToggleInp.onchange = () => { cfg.showFaceInPreview = faceToggleInp.checked; saveConfig(); };

      sec1.append(
        h('div', { class: 'mv-upload-grid' }, faceCard, bodyCard),
        h('div', { class: 'mv-char-sheet' },
          h('div', { class: 'mv-char-avatars' }, sheetFace, sheetBody),
          sheetMeta
        ),
        h('div', { class: 'mv-field-grid' },
          h('div', { class: 'mv-field' }, h('label', {}, 'اسم قهرمان فیلم:'), heroInp),
          h('div', { class: 'mv-field' }, h('label', {}, 'لباس ثابت در کل فیلم (فارسی):'), outfitFaInp),
          h('div', { class: 'mv-field' }, h('label', {}, 'ترجمهٔ خودکار انگلیسی لباس (برای پرامپت Veo):'), outfitEnInp),
          h('div', { class: 'mv-field' }, h('label', {}, 'قد و ویژگی‌های ظاهری کوتاه (انگلیسی):'), appearInp)
        ),
        h('label', { class: 'mv-check-toggle' }, faceToggleInp, '✨ نمایش چهرهٔ یاسین روی پیش‌نمایش زندهٔ فیلم')
      );

      /* ---------- Section 2: World Settings ---------- */
      const sec2 = h('div', { class: 'mv-box', style: 'margin-bottom:16px' });
      sec2.append(h('div', { class: 'mv-section-title' }, h('h3', {}, '⚙️ بخش ۲ — تنظیمات دنیای فیلم (با ۱ کلیک کل فیلم‌نامه و پرامپت‌ها آپدیت می‌شن!)')));

      const machineCustomInp = h('input', { type: 'text', value: cfg.machineFa, placeholder: 'یا شکل دلخواه ماشین زمانت رو بنویس...' });
      const destCustomInp = h('input', { type: 'text', value: cfg.destFa, placeholder: 'یا مقصد دلخواهت در تاریخ رو بنویس...' });
      const twistCustomInp = h('input', { type: 'text', value: cfg.twistFa, placeholder: 'یا اتفاق بامزهٔ خودت رو بنویس...' });

      const machineChipsWrap = h('div', { class: 'mv-chips' });
      const destChipsWrap = h('div', { class: 'mv-chips' });
      const twistChipsWrap = h('div', { class: 'mv-chips' });
      const styleChipsWrap = h('div', { class: 'mv-chips' });
      const aspectChipsWrap = h('div', { class: 'mv-chips' });

      const machineChipBtns = [];
      const destChipBtns = [];
      const twistChipBtns = [];
      const styleChipBtns = [];
      const aspectChipBtns = [];

      function syncScenesFromSettings() {
        const fresh = buildDefaultScenes(cfg);
        cfg.scenes = cfg.scenes.map((old, i) => ({
          title: fresh[i].title,
          shot: old.shot || fresh[i].shot,
          narrationFa: fresh[i].narrationFa
        }));
      }

      let renderScenesEditor = () => {};
      let renderPrompts = () => {};
      let updatePreviewAspect = () => {};

      function onWorldChanged(syncNarrations) {
        if (syncNarrations) syncScenesFromSettings();
        saveConfig();
        refreshPhotoUI();
        renderScenesEditor();
        renderPrompts();
        updatePreviewAspect();
      }

      MACHINES.forEach((m) => {
        const b = h('button', {
          type: 'button',
          class: 'mv-chip' + (cfg.machineId === m.id ? ' active' : ''),
          onclick: () => {
            sound('click');
            cfg.machineId = m.id; cfg.machineFa = m.fa; cfg.machineEn = m.en;
            machineCustomInp.value = m.fa;
            machineChipBtns.forEach((x) => x.el.classList.toggle('active', x.id === m.id));
            onWorldChanged(true);
          }
        }, m.label);
        machineChipBtns.push({ id: m.id, el: b });
        machineChipsWrap.append(b);
      });

      DESTINATIONS.forEach((d) => {
        const b = h('button', {
          type: 'button',
          class: 'mv-chip' + (cfg.destId === d.id ? ' active' : ''),
          onclick: () => {
            sound('click');
            cfg.destId = d.id; cfg.destFa = d.fa; cfg.destEn = d.en; cfg.destVisual = d.visual;
            destCustomInp.value = d.fa;
            destChipBtns.forEach((x) => x.el.classList.toggle('active', x.id === d.id));
            onWorldChanged(true);
          }
        }, d.label);
        destChipBtns.push({ id: d.id, el: b });
        destChipsWrap.append(b);
      });

      TWISTS.forEach((tw) => {
        const b = h('button', {
          type: 'button',
          class: 'mv-chip' + (cfg.twistId === tw.id ? ' active' : ''),
          onclick: () => {
            sound('click');
            cfg.twistId = tw.id; cfg.twistFa = tw.fa; cfg.twistEn = tw.en; cfg.twistIcon = tw.icon;
            twistCustomInp.value = tw.fa;
            twistChipBtns.forEach((x) => x.el.classList.toggle('active', x.id === tw.id));
            onWorldChanged(true);
          }
        }, tw.label);
        twistChipBtns.push({ id: tw.id, el: b });
        twistChipsWrap.append(b);
      });

      STYLES.forEach((st) => {
        const b = h('button', {
          type: 'button',
          class: 'mv-chip' + (cfg.styleId === st.id ? ' active' : ''),
          onclick: () => {
            sound('click');
            cfg.styleId = st.id; cfg.styleEn = st.en;
            styleChipBtns.forEach((x) => x.el.classList.toggle('active', x.id === st.id));
            onWorldChanged(false);
          }
        }, st.label);
        styleChipBtns.push({ id: st.id, el: b });
        styleChipsWrap.append(b);
      });

      [
        { id: '16:9', label: '🖥️ 16:9 (افقی — عالی برای لپ‌تاپ و تختهٔ مدرسه)' },
        { id: '9:16', label: '📱 9:16 (عمودی — عالی برای گوشی)' }
      ].forEach((ar) => {
        const b = h('button', {
          type: 'button',
          class: 'mv-chip' + (cfg.aspect === ar.id ? ' active' : ''),
          onclick: () => {
            sound('click');
            cfg.aspect = ar.id;
            aspectChipBtns.forEach((x) => x.el.classList.toggle('active', x.id === ar.id));
            onWorldChanged(false);
          }
        }, ar.label);
        aspectChipBtns.push({ id: ar.id, el: b });
        aspectChipsWrap.append(b);
      });

      heroInp.oninput = () => { cfg.heroName = heroInp.value.trim() || 'یاسین'; onWorldChanged(true); };
      outfitFaInp.oninput = () => {
        cfg.outfitFa = outfitFaInp.value.trim() || 'هودی قرمز و سرمه‌ای، شلوار جین و کتونی سفید';
        cfg.outfitEn = autoTranslateOutfit(cfg.outfitFa);
        outfitEnInp.value = cfg.outfitEn;
        onWorldChanged(false);
      };
      outfitEnInp.oninput = () => { cfg.outfitEn = outfitEnInp.value.trim() || 'casual adventure outfit'; onWorldChanged(false); };
      appearInp.oninput = () => { cfg.appearanceEn = appearInp.value.trim() || '10-year-old boy, bright curious smile'; onWorldChanged(false); };

      machineCustomInp.oninput = () => {
        cfg.machineId = 'custom';
        cfg.machineFa = machineCustomInp.value.trim() || 'ماشین زمان اختصاصی';
        cfg.machineEn = `a custom sci-fi time machine inspired by "${cfg.machineFa}" with glowing cyan energy panels and intricate brass gears`;
        machineChipBtns.forEach((x) => x.el.classList.remove('active'));
        onWorldChanged(true);
      };
      destCustomInp.oninput = () => {
        cfg.destId = 'custom';
        cfg.destFa = destCustomInp.value.trim() || 'سرزمین باستانی اسرارآمیز';
        cfg.destEn = `an awe-inspiring historical era representing "${cfg.destFa}" with rich ancient architecture and dramatic golden sunlight`;
        destChipBtns.forEach((x) => x.el.classList.remove('active'));
        onWorldChanged(true);
      };
      twistCustomInp.oninput = () => {
        cfg.twistId = 'custom';
        cfg.twistFa = twistCustomInp.value.trim() || 'اتفاق بامزهٔ غیرمنتظره';
        cfg.twistEn = `a funny, heartwarming surprise moment featuring "${cfg.twistFa}" that makes everyone laugh in amazement`;
        twistChipBtns.forEach((x) => x.el.classList.remove('active'));
        onWorldChanged(true);
      };

      sec2.append(
        h('div', { class: 'mv-field', style: 'margin-bottom:12px' }, h('label', {}, '۱. شکل ماشین زمان:'), machineChipsWrap, machineCustomInp),
        h('div', { class: 'mv-field', style: 'margin-bottom:12px' }, h('label', {}, '۲. مقصد چند هزار سال پیش:'), destChipsWrap, destCustomInp),
        h('div', { class: 'mv-field', style: 'margin-bottom:12px' }, h('label', {}, '۳. اتفاق اصلی و بامزه:'), twistChipsWrap, twistCustomInp),
        h('div', { class: 'mv-field', style: 'margin-bottom:12px' }, h('label', {}, '۴. سبک تصویری فیلم:'), styleChipsWrap),
        h('div', { class: 'mv-field' }, h('label', {}, '۵. نسبت تصویر فیلم:'), aspectChipsWrap)
      );

      /* ---------- Section 3: 5-Scene Editor + Live Preview Theater + .webm Recorder ---------- */
      const sec3 = h('div', { class: 'mv-box', style: 'margin-bottom:16px' });
      const scenesEditorWrap = h('div', { class: 'mv-scene-grid' });

      renderScenesEditor = function () {
        scenesEditorWrap.innerHTML = '';
        cfg.scenes.forEach((sc, idx) => {
          const shotSel = h('select', {}, SHOTS.map((sh) => h('option', { value: sh.id, selected: sc.shot === sh.id }, sh.label)));
          shotSel.onchange = () => { sc.shot = shotSel.value; saveConfig(); renderPrompts(); };

          const ta = h('textarea', { style: 'min-height:64px', value: sc.narrationFa });
          ta.oninput = () => { sc.narrationFa = ta.value; saveConfig(); renderPrompts(); };

          scenesEditorWrap.append(
            h('div', { class: 'mv-scene-card' },
              h('div', { class: 'mv-scene-head' },
                h('b', {}, `🎞️ ${sc.title}`),
                h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'زاویه دوربین:'), shotSel)
              ),
              ta
            )
          );
        });
      };

      /* Live Preview Canvas + Recorder */
      const pvCv = h('canvas', { class: 'mv-canvas', width: 800, height: 450 });
      const pvCtx = pvCv.getContext('2d');
      const pvStageWrap = h('div', { class: 'mv-stage-wrap' }, pvCv);
      const pvProgFill = h('div', { class: 'mv-progress-fill' });
      const pvStatusBadge = h('span', { class: 'mv-sub-badge' }, 'آمادهٔ پخش پیش‌نمایش');
      const pvSubText = h('div', { class: 'mv-sub-text' }, cfg.scenes[0].narrationFa);
      const recPill = h('span', { class: 'mv-rec-pill', style: 'display:none' }, h('i', { class: 'mv-rec-dot' }), h('span', {}, 'در حال ضبط...'));

      // Timeline segments: Title (2s) + 5 scenes (2.4s each = 12s) + Credits (1.6s) = 15.6s
      const SEG_TITLE = 2.0;
      const SEG_SCENE = 2.4;
      const SEG_CREDITS = 1.6;
      const TOTAL_DUR = SEG_TITLE + 5 * SEG_SCENE + SEG_CREDITS;

      let pvTime = 0;
      let pvPlaying = true;
      let pvLastSeg = -1;
      let activeRecorder = null;
      let isRecording = false;

      updatePreviewAspect = function () {
        if (isRecording) return;
        if (cfg.aspect === '9:16') {
          pvCv.width = 450; pvCv.height = 800;
          pvStageWrap.classList.add('vertical');
        } else {
          pvCv.width = 800; pvCv.height = 450;
          pvStageWrap.classList.remove('vertical');
        }
      };

      function drawPreviewFrame(t) {
        const W = pvCv.width, H = pvCv.height;
        pvCtx.clearRect(0, 0, W, H);

        if (t < SEG_TITLE) {
          // Opening Title Card
          const p = t / SEG_TITLE;
          const bg = pvCtx.createLinearGradient(0, 0, W, H);
          bg.addColorStop(0, '#090e26'); bg.addColorStop(0.55, '#1e3a8a'); bg.addColorStop(1, '#312e81');
          pvCtx.fillStyle = bg; pvCtx.fillRect(0, 0, W, H);
          drawPortalSparkles(pvCtx, W, H, t * 2);

          pvCtx.save();
          pvCtx.globalAlpha = Math.min(1, p * 2.5);
          pvCtx.direction = 'rtl';
          pvCtx.textAlign = 'center';
          pvCtx.textBaseline = 'middle';
          pvCtx.fillStyle = '#38bdf8';
          pvCtx.font = `800 ${W < 500 ? 18 : 22}px Vazirmatn, Tahoma, sans-serif`;
          pvCtx.fillText('🎬 استودیوی فیلم‌سازی یاسین تقدیم می‌کند', W / 2, H * 0.34);

          pvCtx.fillStyle = '#fef08a';
          pvCtx.font = `900 ${W < 500 ? 30 : 44}px Vazirmatn, Tahoma, sans-serif`;
          pvCtx.fillText(`سفر در زمان ${cfg.heroName || 'یاسین'}`, W / 2, H * 0.48);

          pvCtx.fillStyle = '#e2e8f0';
          pvCtx.font = `700 ${W < 500 ? 16 : 20}px Vazirmatn, Tahoma, sans-serif`;
          pvCtx.fillText(`مقصد: ${cfg.destFa}`, W / 2, H * 0.62);
          pvCtx.restore();

          if (cfg.showFaceInPreview && memoryPhotos.faceImg) {
            drawHeroCameo(pvCtx, W, H, t, memoryPhotos.faceImg, cfg.heroName);
          }
          pvStatusBadge.textContent = 'تیتراژ آغازین';
          pvSubText.textContent = `سفر در زمان ${cfg.heroName || 'یاسین'} — مقصد: ${cfg.destFa}`;
          return;
        }

        if (t >= SEG_TITLE + 5 * SEG_SCENE) {
          // End Credits Card
          const bg = pvCtx.createLinearGradient(0, 0, W, H);
          bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#1e1b4b');
          pvCtx.fillStyle = bg; pvCtx.fillRect(0, 0, W, H);
          drawPortalSparkles(pvCtx, W, H, t * 2);

          pvCtx.save();
          pvCtx.direction = 'rtl';
          pvCtx.textAlign = 'center';
          pvCtx.textBaseline = 'middle';
          pvCtx.fillStyle = '#34d399';
          pvCtx.font = `900 ${W < 500 ? 28 : 38}px Vazirmatn, Tahoma, sans-serif`;
          pvCtx.fillText('✨ پایان پیش‌نمایش فیلم ✨', W / 2, H * 0.38);

          pvCtx.fillStyle = '#ffffff';
          pvCtx.font = `800 ${W < 500 ? 18 : 23}px Vazirmatn, Tahoma, sans-serif`;
          pvCtx.fillText(`کارگردان و قهرمان: ${cfg.heroName || 'یاسین'} • مشاور فنی: احمدرضا`, W / 2, H * 0.54);

          pvCtx.fillStyle = '#93c5fd';
          pvCtx.font = `700 ${W < 500 ? 14 : 17}px Vazirmatn, Tahoma, sans-serif`;
          pvCtx.fillText('ساخته‌شده در آکادمی هوش مصنوعی یاسین ⚡', W / 2, H * 0.66);
          pvCtx.restore();

          pvStatusBadge.textContent = 'تیتراژ پایانی';
          pvSubText.textContent = `کارگردان: ${cfg.heroName || 'یاسین'} • مشاور فنی: احمدرضا`;
          return;
        }

        // Scene 0..4
        const rel = t - SEG_TITLE;
        const scIdx = Math.min(4, Math.floor(rel / SEG_SCENE));
        const scElapsed = rel - scIdx * SEG_SCENE;
        const p = Math.min(1, scElapsed / SEG_SCENE);
        const sc = cfg.scenes[scIdx];

        // Camera motion by shot type
        let zoom = 1.0 + p * 0.08;
        let panX = 0, panY = 0;
        if (sc.shot === 'Close-Up') { zoom = 1.15 + p * 0.1; }
        else if (sc.shot === 'Tracking Shot') { zoom = 1.08; panX = (p - 0.5) * 44; }
        else if (sc.shot === 'Wide Shot') { zoom = 1.0 + p * 0.05; panY = (p - 0.5) * -12; }
        else { zoom = 1.06 + p * 0.06; panX = (p - 0.5) * -18; }

        pvCtx.save();
        pvCtx.translate(W / 2 + panX, H / 2 + panY);
        pvCtx.scale(zoom, zoom);
        pvCtx.translate(-W / 2, -H / 2);
        drawProceduralScene(pvCtx, W, H, scIdx, t, {
          destVisual: cfg.destVisual,
          machineId: cfg.machineId,
          twistIcon: cfg.twistIcon
        });
        pvCtx.restore();

        drawPortalSparkles(pvCtx, W, H, t);

        if (cfg.showFaceInPreview && memoryPhotos.faceImg) {
          drawHeroCameo(pvCtx, W, H, t, memoryPhotos.faceImg, cfg.heroName);
        }

        // Portal flash transition at scene start
        if (scElapsed < 0.32) {
          const f = 1 - scElapsed / 0.32;
          pvCtx.fillStyle = `rgba(56, 189, 248, ${(f * 0.38).toFixed(3)})`;
          pvCtx.fillRect(0, 0, W, H);
        }

        // Burn subtitles onto canvas for crisp preview AND .webm recording
        drawCanvasSubtitle(pvCtx, W, H, `صحنه ${fa(scIdx + 1)} از ۵ • ${sc.shot}`, sc.narrationFa);

        pvStatusBadge.textContent = `صحنه ${fa(scIdx + 1)} از ۵ • ${sc.shot}`;
        pvSubText.textContent = sc.narrationFa;

        if (pvLastSeg !== scIdx && pvPlaying) {
          pvLastSeg = scIdx;
          if (!isRecording) MovieAudio.playCue(scIdx);
        }
      }

      const pvPlayBtn = btn('⏸ مکث', () => {
        pvPlaying = !pvPlaying;
        pvPlayBtn.textContent = pvPlaying ? '⏸ مکث' : '▶ پخش پیش‌نمایش فیلم من';
      }, 'primary');

      function jumpPreviewScene(delta) {
        const curSc = pvTime < SEG_TITLE ? 0 : Math.min(4, Math.floor((pvTime - SEG_TITLE) / SEG_SCENE));
        const nextSc = (curSc + delta + 5) % 5;
        pvTime = SEG_TITLE + nextSc * SEG_SCENE + 0.02;
        pvLastSeg = nextSc;
        MovieAudio.playCue(nextSc);
        drawPreviewFrame(pvTime);
      }

      const recBtn = btn('🎥 ضبط و دانلود ویدیوی پیش‌نمایش (.webm)', startRecording, 'good');

      function stopActiveRecorder() {
        if (activeRecorder && activeRecorder.state !== 'inactive') {
          try { activeRecorder.stop(); } catch (e) { /* ignore */ }
        }
        activeRecorder = null;
        isRecording = false;
        recPill.style.display = 'none';
        recBtn.disabled = false;
      }
      lk.onCleanup(stopActiveRecorder);

      function startRecording() {
        if (isRecording) return;
        if (typeof MediaRecorder === 'undefined' || !pvCv.captureStream) {
          toast('مرورگر این دستگاه از ضبط مستقیم WebM پشتیبانی نمی‌کنه — با Chrome یا Edge روی لپ‌تاپ امتحان کن! 💡', 3600);
          return;
        }
        const mimes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
        const mimeType = mimes.find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
        try {
          const stream = pvCv.captureStream(24);
          const chunks = [];
          const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
          activeRecorder = mr;
          isRecording = true;
          pvTime = 0;
          pvPlaying = true;
          pvPlayBtn.textContent = '⏸ مکث';
          recBtn.disabled = true;
          recPill.style.display = 'inline-flex';
          toast('🔴 ضبط ویدیوی ۱۵ ثانیه‌ای شروع شد! تا پایان تیتراژ صبر کن...');
          sound('magic');

          mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
          mr.onstop = () => {
            isRecording = false;
            recPill.style.display = 'none';
            recBtn.disabled = false;
            if (!chunks.length) return;
            const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = h('a', { href: url, download: 'yasin-time-machine-preview.webm' });
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            confetti(100);
            xp(20);
            sound('win');
            toast('🎉 ویدیوی پیش‌نمایش (yasin-time-machine-preview.webm) دانلود شد!', 3400);
          };
          mr.start(200);
        } catch (err) {
          isRecording = false;
          recPill.style.display = 'none';
          recBtn.disabled = false;
          toast('ضبط ویدیو توی این مرورگر ممکن نشد: ' + err.message, 3200);
        }
      }

      lk.loop((dt) => {
        if (pvPlaying) {
          pvTime += dt;
          if (pvTime >= TOTAL_DUR) {
            if (isRecording && activeRecorder && activeRecorder.state === 'recording') {
              activeRecorder.stop();
            }
            pvTime = 0;
            pvLastSeg = -1;
          }
        }
        pvProgFill.style.width = ((pvTime / TOTAL_DUR) * 100).toFixed(1) + '%';
        if (isRecording) {
          const pct = Math.min(100, Math.round((pvTime / TOTAL_DUR) * 100));
          recPill.lastChild.textContent = `در حال ضبط... ${fa(pct)}٪`;
        }
        drawPreviewFrame(pvTime);
      });

      const pvTheater = h('div', { class: 'mv-theater', style: 'margin-bottom:16px' },
        pvStageWrap,
        h('div', { class: 'mv-progress-track' }, pvProgFill),
        h('div', { class: 'mv-subtitle-bar' }, pvStatusBadge, pvSubText),
        h('div', { class: 'mv-controls' },
          h('div', { class: 'row' },
            pvPlayBtn,
            btn('⏮ قبلی', () => jumpPreviewScene(-1), 'ghost small'),
            btn('⏭ بعدی', () => jumpPreviewScene(1), 'ghost small'),
            recPill
          ),
          recBtn
        )
      );

      sec3.append(
        h('div', { class: 'mv-section-title' },
          h('h3', {}, '🎞️ بخش ۳ — پیش‌نمایش زندهٔ فیلم من + ویرایش ۵ صحنه و دانلود ویدیو (.webm)'),
          btn('🔄 بازنشانی متن صحنه‌ها طبق تنظیمات بالا', () => { syncScenesFromSettings(); saveConfig(); renderScenesEditor(); renderPrompts(); toast('متن هر ۵ صحنه هماهنگ شد!'); }, 'ghost small')
        ),
        pvTheater,
        scenesEditorWrap
      );

      /* ---------- Section 4: Pro Hollywood Prompts (Veo 3.1 + Nano Banana) ---------- */
      const sec4 = h('div', { class: 'mv-box' });
      const promptsHost = h('div', { class: 'stack' });

      function buildIngredient2Prompt() {
        return `Product & concept design photograph of ${cfg.machineEn}, standing in a softly lit studio against a clean neutral dark-blue backdrop, crisp metallic reflections, glowing sapphire energy details, photorealistic 4K, centered full-view object sheet, ${cfg.aspect} aspect ratio. No text or watermark.`;
      }

      function buildScenePrompt(idx) {
        const sc = cfg.scenes[idx];
        const shotObj = SHOTS.find((s) => s.id === sc.shot) || SHOTS[0];
        const heroDesc = `a ${cfg.appearanceEn} wearing ${cfg.outfitEn} (use Ingredient 1 for exact consistent face, hair, body proportions, and clothing)`;
        const actions = [
          `Inside a cozy night-time bedroom full of sketches and gadgets, ${heroDesc} excitedly presses a glowing button on ${cfg.machineEn} (Ingredient 2). Swirling sapphire sparks illuminate his amazed face as the gears spin up. Native audio: warm mechanical gear whirring, crisp sci-fi hum, gentle electric crackle, exciting orchestral buildup.`,
          `Inside a breathtaking golden-and-cyan time vortex tunnel, ${heroDesc} rides safely inside ${cfg.machineEn} (Ingredient 2) as luminous antique clocks and starlight trails whirl backward around him. Native audio: sweeping futuristic time-warp whoosh, shimmering chimes, cinematic adventure score.`,
          `The hatch of ${cfg.machineEn} (Ingredient 2) opens onto ${cfg.destEn}. ${heroDesc} steps out onto the sunlit ancient ground, looking around in pure awe as distant ancient bystanders gasp in wonder. Native audio: warm desert wind, echoing ancient ambience, majestic brass-and-strings arrival chord.`,
          `In the heart of ${cfg.destEn}, ${heroDesc} creates the funniest unforgettable moment of the journey: ${cfg.twistEn}. Warm golden light highlights genuine joyful expressions. Native audio: lively cheerful reaction, subtle playful rhythmic percussion, crisp ambient room sound.`,
          `Back in his cozy bedroom with a fading turquoise time portal ring behind ${cfg.machineEn} (Ingredient 2), ${heroDesc} grins proudly beside a glowing ancient souvenir from ${cfg.destEn} and a cute tiny mischievous mountain ibex peeking next to his desk. Native audio: gentle portal power-down chime, cozy room ambience, funny soft goat bleat, heartwarming triumphant ending chord.`
        ];
        return `[Scene ${idx + 1}/5 | ${cfg.aspect} | 8s | Google Flow Veo 3.1 — Ingredients to Video]\nStyle: ${cfg.styleEn}.\nCamera: ${shotObj.en}.\nAction & Continuity: ${actions[idx]}\nNo on-screen text, no subtitles, no watermark.`;
      }

      renderPrompts = function () {
        promptsHost.innerHTML = '';
        const ing2 = buildIngredient2Prompt();
        const allScenePrompts = cfg.scenes.map((_, i) => buildScenePrompt(i));

        // Card 0: Ingredient 2 (Time Machine image)
        promptsHost.append(
          h('div', { class: 'mv-prompt-card' },
            h('div', { class: 'mv-section-title', style: 'margin-bottom:4px' },
              h('b', {}, '🧩 کارت ۰: پرامپت ساخت تصویر ماشین زمان (Ingredient 2 — برای Gemini / Nano Banana)'),
              btn('📋 کپی پرامپت ماشین زمان', () => copy(ing2, 'پرامپت ماشین زمان (Ingredient 2) کپی شد! 📋'), 'primary small')
            ),
            h('div', { class: 'mv-prompt-code' }, ing2)
          )
        );

        // Cards 1..5
        cfg.scenes.forEach((sc, idx) => {
          const eng = allScenePrompts[idx];
          promptsHost.append(
            h('div', { class: 'mv-prompt-card' },
              h('div', { class: 'mv-section-title', style: 'margin-bottom:2px' },
                h('b', {}, `🎬 ${sc.title} (${sc.shot})`),
                h('div', { class: 'row' },
                  btn('📋 کپی پرامپت انگلیسی', () => { copy(eng, `پرامپت انگلیسی صحنه ${fa(idx + 1)} کپی شد! 📋`); xp(5); }, 'primary small'),
                  btn('🎙️ کپی نریشن فارسی', () => copy(sc.narrationFa, `نریشن فارسی صحنه ${fa(idx + 1)} کپی شد!`), 'ghost small')
                )
              ),
              h('div', { class: 'mv-prompt-code' }, eng),
              h('div', { class: 'mv-narr-box', html: `<b>🎙️ متن نریشن فارسی برای ضبط با صدای خودِ ${esc(cfg.heroName || 'یاسین')}:</b><br>${esc(sc.narrationFa)}` })
            )
          );
        });

        const fullScript = [
          `=== فیلم‌نامه و پرامپت‌های پروژهٔ «سفر در زمان ${cfg.heroName || 'یاسین'}» ===`,
          `قهرمان: ${cfg.heroName} (${cfg.appearanceEn})`,
          `لباس ثابت (Ingredient 1): ${cfg.outfitFa} | ${cfg.outfitEn}`,
          `ماشین زمان (Ingredient 2): ${cfg.machineFa}`,
          `مقصد: ${cfg.destFa}`,
          `اتفاق بامزه: ${cfg.twistFa}`,
          `نسبت تصویر: ${cfg.aspect}`,
          '',
          '--- کارت ۰: پرامپت ساخت تصویر ماشین زمان (Nano Banana / Imagen) ---',
          ing2,
          '',
          ...cfg.scenes.map((sc, i) => [
            `--- ${sc.title} ---`,
            allScenePrompts[i],
            `نریشن فارسی: ${sc.narrationFa}`,
            ''
          ].join('\n'))
        ].join('\n');

        promptsHost.append(
          h('div', { class: 'row center', style: 'margin-top:8px' },
            btn('📋 کپی کل فیلم‌نامه و همهٔ ۵ پرامپت یکجا', () => { copy(fullScript, 'کل فیلم‌نامه + همهٔ ۵ پرامپت هالیوودی کپی شد! 🚀'); confetti(70); xp(15); }, 'good big'),
            btn('🛠️ رفتن به راهنمای ساخت واقعی در Google Flow ←', () => switchTab('realguide'), 'primary')
          )
        );
      };

      sec4.append(
        h('div', { class: 'mv-section-title' }, h('h3', {}, '✨ بخش ۴ — خروجی پرامپت‌های حرفه‌ای آمادهٔ کپی (برای Veo 3.1 و Nano Banana!)')),
        promptsHost
      );

      el.append(sec1, sec2, sec3, sec4);
      refreshPhotoUI();
      updatePreviewAspect();
      renderScenesEditor();
      renderPrompts();
    }

    /* =========================================================
       TAB 3 — 🛠️ راهنمای دقیق ساخت واقعی با چهره و بدن یاسین
       ========================================================= */
    function renderRealGuideTab(el) {
      el.append(say('اینجا نقشهٔ دقیق و واقعی کارگردانیه! با اکانت <b>Google AI Pro</b> (که ماهانه ۱٬۰۰۰ کردیت <b>Google Flow</b> + <b>Gemini Nano Banana</b> داره)، دقیقاً اینجوری هم چهره و هم بدن یاسین رو در کل فیلم واقعی و ثابت نگه می‌دارین:'));

      // Method 1: Ingredients to Video in Google Flow (Veo 3.1)
      const m1 = h('div', { class: 'mv-box', style: 'margin-bottom:16px' },
        h('h3', { style: 'margin-top:0;color:var(--accent)' }, '🥇 روش ۱ (بهترین — Ingredients to Video در Google Flow با مدل Veo 3.1)'),
        h('p', { html: 'راز ثابت ماندن چهره، لباس و ماشین زمان در هر ۵ صحنه اینه که به جای نوشتن متن خالی، توی <b>Google Flow</b> حالت <b>Ingredients to Video</b> رو انتخاب کنین و این ۳ مادهٔ اولیه (Ingredient) رو بهش بدین:' }),
        h('div', { class: 'mv-recipe-grid' },
          h('div', { class: 'mv-recipe-card' },
            h('div', { style: 'font-size:1.8rem' }, '🧑🏻'),
            h('b', {}, 'Ingredient 1: بازیگر (یاسین)'),
            h('p', { class: 'small muted', style: 'margin-bottom:0' }, 'یک عکس پرترهٔ واضح از چهره + یک عکس قدی ایستاده از یاسین جلوی دیوار ساده با نور روز و لباس ثابت (مثلاً هودی قرمز + شلوار جین).')
          ),
          h('div', { class: 'mv-recipe-card' },
            h('div', { style: 'font-size:1.8rem' }, '🏺'),
            h('b', {}, 'Ingredient 2: ماشین زمان'),
            h('p', { class: 'small muted', style: 'margin-bottom:0' }, 'تصویر ماشین زمانی که با «کارت ۰» در Gemini (Nano Banana) یا خود Flow ساختین تا شکلش در کل فیلم عوض نشه!')
          ),
          h('div', { class: 'mv-recipe-card' },
            h('div', { style: 'font-size:1.8rem' }, '🏛️'),
            h('b', {}, 'Ingredient 3: پس‌زمینهٔ مقصد'),
            h('p', { class: 'small muted', style: 'margin-bottom:0' }, 'عکس پس‌زمینهٔ تخت جمشید در نور طلایی غروب (یا هر مقصدی که یاسین انتخاب کرده) تا نور و معماری صحنه‌ها یکدست بمونه.')
          )
        ),
        h('h4', { style: 'margin:14px 0 6px' }, '🎛️ جدول تنظیمات دقیق مدل‌ها در Google Flow'),
        h('div', { class: 'mv-table-wrap' },
          h('table', { class: 'mv-table' },
            h('thead', {}, h('tr', {}, h('th', {}, 'تنظیم'), h('th', {}, 'مقدار پیشنهادی'), h('th', {}, 'چرا؟'))),
            h('tbody', {},
              h('tr', {}, h('td', {}, h('b', {}, 'تست سریع و تمرین')), h('td', { class: 'mono' }, 'Veo 3.1 Fast'), h('td', {}, 'سریع‌تر تولید می‌کنه و کردیت کمتری از ۱٬۰۰۰ کردیت ماهانه مصرف می‌کنه!')),
              h('tr', {}, h('td', {}, h('b', {}, 'رندر نهایی صحنه‌های اصلی')), h('td', { class: 'mono' }, 'Veo 3.1 Quality'), h('td', {}, 'بالاترین کیفیت سینمایی + صدای محیطی خودکار (Native Audio)!')),
              h('tr', {}, h('td', {}, h('b', {}, 'نسبت تصویر (Aspect Ratio)')), h('td', { class: 'mono' }, '16:9'), h('td', {}, 'بهترین حالت برای نمایش روی لپ‌تاپ و ویدئوپرژکتور کلاس مدرسه.')),
              h('tr', {}, h('td', {}, h('b', {}, 'طول هر کلیپ')), h('td', {}, '۸ ثانیه (۵ کلیپ = ۴۰ ثانیه)'), h('td', {}, 'دقیقاً به اندازهٔ یک فیلم کوتاه هیجان‌انگیز و استاندارد مدرسه!')),
              h('tr', {}, h('td', {}, h('b', {}, 'ترفند اتصال بدون پرش صحنه‌ها')), h('td', { class: 'mono' }, 'Last Frame → First Frame'), h('td', {}, 'از Scene Extension استفاده کنین تا فریم آخر هر کلیپ بشه شروع کلیپ بعدی!'))
            )
          )
        )
      );

      // Method 2: Hollywood Real-Body Trick (Zero filter issues!)
      const m2 = h('div', { class: 'mv-box', style: 'margin-bottom:16px;border-color:color-mix(in srgb,var(--warn) 48%,var(--card-border))' },
        h('h3', { style: 'margin-top:0' }, '🌟 روش ۲ (ترفند طلایی هالیوودی — ۱۰۰٪ چهره و بدن واقعی یاسین بدون هیچ فیلتری!)'),
        h('div', { class: 'note warn', html: '<b>نکتهٔ صادقانه و خیلی مهم:</b> بعضی وقت‌ها فیلترهای ایمنی مدل‌های ویدیویی روی عکس مستقیمِ کودک سخت‌گیری می‌کنن و اجازهٔ تولید ویدیو نمی‌دن. این ترفند واقعیِ سینمایی نه تنها این مشکل رو ۱۰۰٪ حل می‌کنه، بلکه نتیجه رو از هر مدل دیگری طبیعی‌تر و واقعی‌تر می‌کنه:' }),
        h('ol', { class: 'try-steps' },
          h('li', { html: 'با گوشی از یاسین جلوی یک دیوار ساده با نور خوب، <b>۵ تا ۱۰ ثانیه فیلم واقعی</b> بگیرین (وقتی داره دست تکون می‌ده، با تعجب اطراف رو نگاه می‌کنه یا پیتزا دستشه!).' }),
          h('li', { html: 'توی <b>Google Flow (Veo 3.1)</b> صحنه‌های خالیِ ماشین زمان، تونل زمان و تخت جمشیدِ ۲۵۰۰ سال پیش رو بسازین (بدون هیچ محدودیت فیلتری!).' }),
          h('li', { html: 'توی <b>Microsoft Clipchamp</b> (که از قبل روی ویندوز ۱۱ نصب هست!) یا <b>CapCut</b> (رایگان)، دکمهٔ <b>حذف خودکار پس‌زمینه (AI Background Removal)</b> رو روی فیلم واقعی یاسین بزنین تا یاسین با چهره، حرکت و بدن ۱۰۰٪ واقعی خودش بیاد وسط تخت جمشید و کنار ماشین زمان!' })
        )
      );

      // Method 3: 3D Animation Character Sheet
      const m3 = h('div', { class: 'mv-box', style: 'margin-bottom:16px' },
        h('h3', { style: 'margin-top:0' }, '🎨 روش ۳ (سبک انیمیشن سه‌بعدی پیکساری با چهرهٔ خودِ یاسین!)'),
        h('p', { html: 'اگه دوست دارین فیلم حالت انیمیشن سینمایی داشته باشه، اول توی <b>Gemini (Nano Banana)</b> از روی عکس یاسین یک <b>Character Sheet انیمیشن سه‌بعدی</b> بسازین که دقیقاً مو، چشم، لبخند و لباس خود یاسین رو داشته باشه؛ بعد اون تصویر رو به عنوان <b>Ingredient 1</b> وارد <b>Google Flow</b> کنین تا توی هر ۵ صحنه کاراکترِ انیمیشنی یاسین عیناً یکسان بمونه!' })
      );

      // 6-step Persistent Checklist
      const STEPS = [
        '۱) گرفتن ۲ عکس تمیز از یاسین (پرتره + قدی) یا ۵ ثانیه فیلم واقعی جلوی دیوار ساده با نور خوب',
        '۲) ساخت عکس ماشین زمان (Ingredient 2) در Gemini (Nano Banana) با کپی کردن «کارت ۰» از تب ۲',
        '۳) ساخت ۵ کلیپ ۸ ثانیه‌ای در Google Flow با Veo 3.1 Fast (تست) و Veo 3.1 Quality (نهایی)',
        '۴) ضبط نریشن فارسی با صدای خودِ یاسین (روی گوشی یا لپ‌تاپ — این کار فیلم رو ۱۰۰ برابر جذاب‌تر می‌کنه!)',
        '۵) چسباندن کلیپ‌ها + نریشن + زیرنویس + موسیقی در Microsoft Clipchamp یا CapCut و خروجی MP4',
        '۶) تماشای اکران خانوادگی با بابا و تحویل فایل نهایی به معلم مدرسه! 🏆'
      ];

      const checkState = Object.assign({}, store.get('movie.checklist', {}));
      const checkBox = h('div', { class: 'mv-box', style: 'margin-bottom:16px' });
      const checkBadge = h('span', { class: 'pill good' });
      const checkProg = h('div', { class: 'progress', style: 'margin:8px 0 4px' }, h('i', { style: 'width:0%' }));
      const checkListEl = h('div', { class: 'mv-checklist' });

      function updateChecklistProgress(celebrate) {
        const doneCount = STEPS.filter((_, i) => !!checkState[i]).length;
        const pct = Math.round((doneCount / STEPS.length) * 100);
        checkBadge.textContent = `${fa(doneCount)} از ${fa(STEPS.length)} قدم انجام شد (${fa(pct)}٪)`;
        checkProg.firstChild.style.width = pct + '%';
        if (celebrate && doneCount === STEPS.length) {
          confetti(120);
          sound('win');
          xp(25);
          toast('🏆 ایول کارگردان! همهٔ ۶ قدم پروژهٔ فیلم مدرسه تکمیل شد!');
        }
      }

      STEPS.forEach((label, idx) => {
        const inp = h('input', { type: 'checkbox', checked: !!checkState[idx] });
        const item = h('label', { class: 'mv-check-item' + (checkState[idx] ? ' done' : '') }, inp, h('span', {}, label));
        inp.onchange = () => {
          checkState[idx] = inp.checked;
          item.classList.toggle('done', inp.checked);
          store.set('movie.checklist', checkState);
          sound(inp.checked ? 'good' : 'click');
          updateChecklistProgress(inp.checked);
        };
        checkListEl.append(item);
      });

      checkBox.append(
        h('div', { class: 'mv-section-title' }, h('h3', {}, '✅ چک‌لیست عملی ۶ قدمه (از عکاسی تا تحویل فایل .mp4 به معلم مدرسه!)'), checkBadge),
        checkProg,
        checkListEl
      );
      updateChecklistProgress(false);

      el.append(m1, m2, m3, checkBox);

      // Direct Try-Real Links
      const linksWrap = h('div', { class: 'grid3' });
      tryReal(linksWrap, {
        emoji: '🎬',
        name: 'Google Flow (Veo 3.1)',
        what: 'استودیوی رسمی ساخت ویدیوی سینمایی گوگل با قابلیت <b>Ingredients to Video</b> و صدای محیطی خودکار.',
        url: 'https://labs.google/flow',
        tip: 'پرامپت‌های انگلیسی تب ۲ رو مستقیم اینجا کپی کن!'
      });
      tryReal(linksWrap, {
        emoji: '✨',
        name: 'Google Gemini (Nano Banana)',
        what: 'برای ساخت عکس ماشین زمان (Ingredient 2)، پس‌زمینهٔ تخت جمشید یا Character Sheet سه‌بعدی یاسین.',
        url: 'https://gemini.google.com',
        tip: 'کارت ۰ توی تب ۲ آمادهٔ کپی برای اینجاست.'
      });
      tryReal(linksWrap, {
        emoji: '🧪',
        name: 'Google AI Studio',
        what: 'محیط مهندسی برای گرفتن کلید Gemini API و تست پرامپت‌های JSON (برای وقتی که بخوایم اپ فیلم‌ساز خودمون رو بسازیم!).',
        url: 'https://aistudio.google.com',
        tip: 'توی تب ۴ می‌بینی چجوری با API اینجا هوش مصنوعی فیلم‌ساز خودمون رو وصل کنیم!'
      });
      el.append(linksWrap);
    }

    /* =========================================================
       TAB 4 — 🤖 اگه خودمون بخوایم یه هوش مصنوعی فیلم‌ساز بسازیم چطوریه؟
       ========================================================= */
    function renderBuildAiTab(el, lk) {
      el.append(say('سؤال مهندسیِ خیلی باحالیه! 😎 بذار بدون هیچ حرف اضافه و کاملاً واقعی ببینیم <b>پشت‌پردهٔ یک هوش مصنوعی فیلم‌ساز چجوری کار می‌کنه</b> و خودِ ما دقیقاً چطور می‌تونیم نسخهٔ اختصاصی خودمون رو بسازیم!'));

      const BLOCKS = [
        {
          id: 'llm',
          icon: '📝',
          title: '۱. مغز کارگردان',
          sub: 'LLM — مثل Gemini',
          yasin: 'این بخش مثل نویسنده و کارگردان فیلمه! ایدهٔ کوتاه تو (مثلاً «یاسین با ماشین زمان می‌ره تخت جمشید») رو می‌گیره و تبدیلش می‌کنه به فیلم‌نامهٔ ۵ صحنه‌ای، زاویهٔ دوربین و دستور دقیق برای بقیهٔ هوش مصنوعی‌ها.',
          tech: 'یک مدل زبانی بزرگ (Gemini) با خروجی ساختاریافته (Structured JSON Output) ایدهٔ خام کاربر را به آرایه‌ای از صحنه‌ها شامل prompt انگلیسی، camera_motion، lighting، duration و narration_fa تبدیل می‌کند.'
        },
        {
          id: 'id',
          icon: '🧬',
          title: '۲. قفل‌کنندهٔ چهره و بدن',
          sub: 'Identity Encoder / IP-Adapter / LoRA',
          yasin: 'اگه این بخش نباشه، توی هر صحنه شکل قهرمان فیلم عوض می‌شه! این بلوک عکس یاسین رو تبدیل می‌کنه به یک «کد عددی اثرانگشت‌مانند» تا کل سیستم یادش بمونه چهره و لباس یاسین دقیقاً چطوریه.',
          tech: 'مدل‌های Identity Encoder (مثل IP-Adapter FaceID یا وزن‌های سبک LoRA) تصویر چهره و لباس را به یک بردار ریاضی (Face & Body Embedding Vector مثل [0.84, -0.21, ...]) نگاشت می‌کنند و به لایه‌های Cross-Attention تزریق می‌کنند.'
        },
        {
          id: 'img',
          icon: '🎨',
          title: '۳. نقاش فریم اول',
          sub: 'Image Diffusion — Nano Banana / Imagen',
          yasin: 'قبل از اینکه تصویر شروع به حرکت کنه، این بخش مثل یک نقاش حرفه‌ای از نویز و برفک شروع می‌کنه و فریم اولِ هر صحنه رو با کیفیت بالا و نورپردازی قشنگ نقاشی می‌کنه!',
          tech: 'مدل Latent Image Diffusion (مانند Imagen / Nano Banana) با شرطی‌شدن روی متن صحنه و بردار هویت، فریم کلیدی (Keyframe) اولیه را در فضای نهفته (Latent Space) نویززُدایی و رندر می‌کند.'
        },
        {
          id: 'vid',
          icon: '🎞️',
          title: '۴. موتور حرکت در زمان',
          sub: 'Video Diffusion — مثل Veo',
          yasin: 'اینجا جادوی اصلی اتفاق می‌افته! به جای اینکه فقط یک عکس بکشه، «بُعد زمان» رو هم می‌فهمه و ۲۴ فریم در هر ثانیه می‌سازه تا حرکت باد، نور، لبخند و دوربین کاملاً طبیعی و روان باشه.',
          tech: 'معماری Spatio-Temporal Diffusion Transformer (DiT — مشابه Veo) روی تکه‌های سه‌بعدی فضا-زمان (X, Y, Time) عمل می‌کند تا پیوستگی اشیا، فیزیک نور و حرکت دوربین را در ۱۹۲ فریم (۸ ثانیه × ۲۴ فریم) حفظ کند.'
        },
        {
          id: 'edit',
          icon: '🔊',
          title: '۵. تدوین‌گر و صداگذار',
          sub: 'Audio Model + FFmpeg',
          yasin: 'در قدم آخر، صدای محیط و موسیقی ساخته می‌شه، هر ۵ کلیپ مثل تکه‌های لگو پشت سر هم چسبونده می‌شن، زیرنویس فارسی می‌ره زیرش و فایل نهایی فیلم (MP4) آمادهٔ پخش می‌شه!',
          tech: 'مدل تولید صدای همگام (Native Audio / Foley) باند صوتی را می‌سازد و سپس خط لولهٔ خودکار FFmpeg پنج کلیپ، صدای نریشن فارسی، زیرنویس ASS/SRT و تیتراژ را بدون افت کیفیت در یک فایل .mp4 نهایی رندر (Mux) می‌کند.'
        }
      ];

      /* 1. Interactive 5-Block Architecture */
      const pipeBox = h('div', { class: 'mv-box', style: 'margin-bottom:16px' });
      const pipeGrid = h('div', { class: 'mv-pipe' });
      const detailWrap = h('div', { class: 'grid2', style: 'margin-top:12px' });
      const nodeEls = [];

      function showBlockDetail(idx) {
        const b = BLOCKS[idx];
        nodeEls.forEach((n, i) => n.classList.toggle('active', i === idx));
        detailWrap.innerHTML = '';
        detailWrap.append(
          h('div', { class: 'note', style: 'margin:0' },
            h('div', { style: 'font-weight:900;margin-bottom:4px' }, `🧒 توضیح ساده برای یاسین — ${b.icon} ${b.title}`),
            h('p', { style: 'margin:0' }, b.yasin)
          ),
          h('div', { class: 'note good', style: 'margin:0' },
            h('div', { style: 'font-weight:900;margin-bottom:4px' }, `🧑🏻‍💻 توضیح مهندسی برای احمدرضا — ${b.sub}`),
            h('p', { style: 'margin:0' }, b.tech)
          )
        );
      }

      BLOCKS.forEach((b, idx) => {
        const node = h('button', {
          type: 'button',
          class: 'mv-pipe-node' + (idx === 0 ? ' active' : ''),
          onclick: () => { sound('click'); showBlockDetail(idx); }
        },
          h('div', { class: 'mv-pipe-icon' }, b.icon),
          h('div', { class: 'mv-pipe-title' }, b.title),
          h('div', { class: 'mv-pipe-sub mono' }, b.sub)
        );
        nodeEls.push(node);
        pipeGrid.append(node);
      });

      pipeBox.append(
        h('div', { class: 'mv-section-title' },
          h('h3', {}, '🧩 معماری تعاملی یک «هوش مصنوعی فیلم‌ساز» (روی هر بلوک کلیک کن!)'),
          h('span', { class: 'pill' }, '۵ بلوک اصلی از ایده تا MP4')
        ),
        pipeGrid,
        detailWrap
      );
      showBlockDetail(0);

      /* 2. Honest Comparison: Train from Scratch vs Build via API */
      const compareBox = h('div', { class: 'grid2', style: 'margin-bottom:16px' },
        h('div', { class: 'mv-box', style: 'border-color:color-mix(in srgb,var(--bad) 38%,var(--card-border))' },
          h('h3', { style: 'margin-top:0' }, '🏗️ راه ۱ — آموزش مدل ویدیویی از صفر (چرا توی خونه ممکن نیست؟)'),
          h('p', { html: 'آموزش دادن یک مدل تولید ویدیو مثل <b>Veo</b> از صفر، نیاز به <b>میلیون‌ها ساعت ویدیوی برچسب‌خورده</b>، <b>هزاران کارت گرافیک دیتاسنتر (TPU / H100)</b> و <b>میلیون‌ها دلار هزینهٔ برق و سرور</b> داره.' }),
          h('div', { class: 'note warn', style: 'margin-bottom:0', html: '<b>واقعیت سخت‌افزاری (RTX 4050 لپ‌تاپ):</b> روی کارت گرافیک لپ‌تاپ نمی‌شه یک مدل ویدیویی مثل Veo رو از صفر آموزش داد — اما می‌شه یه <b>LoRA سبک چهره برای عکس‌های ثابت</b> رو تست کرد و دقیقاً فهمید آموزش شبکه عصبی چجوری کار می‌کنه!' })
        ),
        h('div', { class: 'mv-box', style: 'border-color:color-mix(in srgb,var(--good) 48%,var(--card-border))' },
          h('h3', { style: 'margin-top:0;color:var(--good)' }, '🚀 راه ۲ — ساخت اپلیکیشن کارگردان هوشمند خودمون با API (کاملاً عملی در ۱ روز!)'),
          h('p', { html: 'دقیقاً کاری که استارتاپ‌های واقعی فیلم‌سازی انجام می‌دن! خودِ احمدرضا و یاسین می‌تونن توی یک روز یک وب‌اپ واقعی بسازن که:' }),
          h('ol', { class: 'try-steps', style: 'margin-bottom:0' },
            h('li', { html: 'از کاربر <b>عکس + ایدهٔ کوتاه</b> می‌گیره.' }),
            h('li', { html: 'با <b>Gemini API</b> (کلید رایگان/حرفه‌ای از <b>Google AI Studio</b>) خودکار فیلم‌نامه و پرامپت‌های <b>JSON</b> می‌سازه.' }),
            h('li', { html: 'پرامپت‌ها و عکس مرجع رو به <b>Imagen / Veo API</b> (در Gemini API یا Vertex AI) می‌فرسته و ۵ کلیپ ویدیویی تحویل می‌گیره.' }),
            h('li', { html: 'با <b>FFmpeg</b> همهٔ کلیپ‌ها، نریشن فارسی و زیرنویس رو خودکار به یک فایل <b>.mp4</b> می‌چسبونه!' })
          )
        )
      );

      /* 3. Interactive Pipeline Simulator */
      const simBox = h('div', { class: 'mv-box' });
      const simLog = h('div', { class: 'mv-sim-log' },
        h('div', { class: 'mv-sim-line mv-sim-cy' }, '// Ready! Click the button above to simulate running Yasin\'s movie idea through all 5 AI blocks.')
      );

      let simTimers = [];
      function clearSimTimers() {
        simTimers.forEach((id) => clearTimeout(id));
        simTimers = [];
        nodeEls.forEach((n) => n.classList.remove('sim-lit'));
      }
      lk.onCleanup(clearSimTimers);

      function runPipelineSimulation() {
        clearSimTimers();
        simLog.innerHTML = '';
        sound('magic');

        const steps = [
          {
            block: 0,
            cls: 'mv-sim-cy',
            text: `[1/5 LLM Director — Gemini]\n  Input: hero="${cfg.heroName}", machine="${cfg.machineFa}", dest="${cfg.destFa}", twist="${cfg.twistFa}"\n  Tokens generated: 418 → Structured JSON storyboard (5 scenes, aspect=${cfg.aspect}) ✓`
          },
          {
            block: 1,
            cls: 'mv-sim-hi',
            text: `[2/5 Identity Encoder — Face & Outfit Lock]\n  Source: ${memoryPhotos.faceUrl ? 'REAL_PHOTO_UPLOADED.jpg (local)' : 'character_sheet_yasin.png'}\n  Face Embedding Vector (512-dim): [0.84, -0.21, 0.67, -0.43, 0.91, 0.12, ...]\n  Outfit Lock: "${cfg.outfitEn}" → Consistency Score: 98.4% ✓`
          },
          {
            block: 2,
            cls: 'mv-sim-cy',
            text: `[3/5 Keyframe Image Diffusion — Nano Banana / Imagen]\n  Denoising 28 steps... Generating 5 high-res keyframes (${cfg.aspect === '9:16' ? '576x1024' : '1024x576'})\n  Scene_1_key.png ... Scene_5_key.png rendered ✓`
          },
          {
            block: 3,
            cls: 'mv-sim-hi',
            text: `[4/5 Video Diffusion Transformer — Veo 3.1]\n  3D Space-Time Attention: 24fps × 8s = 192 frames/clip × 5 clips (960 total frames)\n  Camera physics + golden lighting + native ambient audio synthesized ✓`
          },
          {
            block: 4,
            cls: 'mv-sim-ok',
            text: `[5/5 Auto Editor — FFmpeg Muxer]\n  ffmpeg -f concat -i clips.txt -i yasin_narration_fa.wav -vf subtitles=fa.ass -c:v libx264 yasin_time_machine_final.mp4\n  🎉 RENDER COMPLETE! Output: yasin_time_machine_final.mp4 (40.0s • 1080p • 24fps • Ready for School!)`
          }
        ];

        steps.forEach((st, idx) => {
          const id = setTimeout(() => {
            nodeEls.forEach((n, i) => n.classList.toggle('sim-lit', i <= st.block));
            showBlockDetail(st.block);
            const line = h('div', { class: 'mv-sim-line ' + st.cls }, st.text);
            simLog.append(line);
            simLog.scrollTop = simLog.scrollHeight;
            sound(idx === steps.length - 1 ? 'win' : 'tick');
            if (idx === steps.length - 1) {
              confetti(90);
              xp(15);
              toast('🎬 شبیه‌سازی خط لولهٔ هوش مصنوعی فیلم‌ساز با موفقیت انجام شد!');
            }
          }, idx * 780);
          simTimers.push(id);
        });
      }

      const starterArchPrompt = `Build a clean local web app called "Yasin AI Movie Director" using Node.js + Vite:
1. Frontend: Upload local hero reference photo (stored locally only), choose Time Machine, Historical Destination, Funny Twist, and Aspect Ratio (16:9 or 9:16).
2. Backend Step 1 (Gemini API via Google AI Studio key in .env): Generate a structured JSON 5-scene storyboard with Hollywood English prompts, camera shots, native audio cues, and Persian narration.
3. Backend Step 2 (Imagen / Veo API): Generate Ingredient 2 (time machine image) and 5 coherent 8-second video clips using the reference ingredients.
4. Backend Step 3 (FFmpeg): Concatenate the 5 clips, overlay Persian narration audio and RTL subtitles, and export final_movie.mp4.
Keep UI clean, responsive, and never commit API keys or personal photos to Git.`;

      simBox.append(
        h('div', { class: 'mv-section-title' },
          h('h3', {}, '⚡ آزمایشگاه شبیه‌ساز خط لوله (پروژهٔ فعلی یاسین رو از توی ۵ بلوک عبور بده!)'),
          h('div', { class: 'row' },
            btn('▶ شبیه‌سازی ساخت فیلم توسط هوش مصنوعی ما!', runPipelineSimulation, 'primary'),
            btn('🔄 پاک کردن لاگ', () => { clearSimTimers(); simLog.innerHTML = '<div class="mv-sim-line mv-sim-cy">// Ready for next simulation!</div>'; }, 'ghost small')
          )
        ),
        h('div', { class: 'note small', html: `<b>ایدهٔ فعال از تب ۲:</b> قهرمان: <b>${esc(cfg.heroName)}</b> • ماشین زمان: <b>${esc(cfg.machineFa)}</b> • مقصد: <b>${esc(cfg.destFa)}</b> • اتفاق بامزه: <b>${esc(cfg.twistFa)}</b>` }),
        simLog,
        h('hr', { class: 'divider' }),
        h('div', { class: 'mv-section-title', style: 'margin-bottom:6px' },
          h('b', {}, '🧑‍💻 پرامپت معماری آماده (اگه بعداً خواستین توی Antigravity نسخهٔ واقعیِ متصل به Gemini + Veo API رو بسازین!):'),
          btn('📋 کپی پرامپت معماری اپلیکیشن', () => copy(starterArchPrompt, 'پرامپت ساخت اپلیکیشن فیلم‌ساز واقعی کپی شد! 📋'), 'good small')
        ),
        h('div', { class: 'mv-prompt-code' }, starterArchPrompt)
      );

      el.append(pipeBox, compareBox, simBox);
    }
  };
})();

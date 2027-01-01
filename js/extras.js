/* =========================================================
   آکادمی هوش مصنوعی یاسین — Extras v3
   1. App.duelRenderer   (#/duel   — دوئل بزرگ خانوادگی با داوری بابا)
   2. App.secretRenderer (#/secret — نامهٔ مخفی باینری با چراغ‌های صفر و یک)
   Zero external libraries • Works offline & on GitHub Pages
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Scoped Styles (.ex-*) ---------- */
  function injectStyles() {
    if (document.getElementById('css-extras')) return;
    const style = document.createElement('style');
    style.id = 'css-extras';
    style.textContent = `
      .ex-wrap { display: flex; flex-direction: column; gap: 16px; max-width: 100%; overflow-x: clip; }

      /* Hero & Headers */
      .ex-hero {
        display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
        padding: clamp(16px, 2.6vw, 26px); border-radius: 24px;
        background: linear-gradient(135deg,
          color-mix(in srgb, var(--accent) 12%, var(--card-solid)),
          color-mix(in srgb, var(--accent2) 9%, var(--card-solid)));
        border: 1.5px solid var(--card-border); box-shadow: var(--shadow);
      }
      .ex-hero h1 { margin: 0 0 4px; font-size: clamp(1.38rem, 2.8vw, 1.95rem); }
      .ex-hero p { margin: 0; color: var(--muted); font-size: .96rem; }

      .ex-badge {
        display: inline-flex; align-items: center; gap: 6px; padding: 5px 13px; border-radius: 999px;
        background: var(--chip); border: 1.5px solid var(--card-border); font-weight: 800; font-size: .84rem;
        white-space: nowrap;
      }
      .ex-badge.judge {
        background: linear-gradient(135deg,
          color-mix(in srgb, var(--warn) 22%, var(--card-solid)),
          color-mix(in srgb, var(--warn) 10%, var(--card-solid)));
        border-color: var(--warn); color: var(--text);
        box-shadow: 0 4px 14px color-mix(in srgb, var(--warn) 22%, transparent);
      }
      .ex-badge.live {
        background: color-mix(in srgb, var(--good) 15%, var(--card-solid));
        border-color: var(--good); color: var(--text);
      }

      /* Mode / Section Tabs */
      .ex-tabs {
        display: flex; gap: 8px; flex-wrap: wrap;
      }
      .ex-tab {
        flex: 1 1 170px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        padding: 11px 16px; border-radius: 16px; border: 1.5px solid var(--card-border);
        background: var(--card-solid); color: var(--text); cursor: pointer; font-weight: 800; font-size: .94rem;
        transition: transform .15s, border-color .2s, background .2s, color .2s, box-shadow .2s;
      }
      .ex-tab:hover { transform: translateY(-2px); border-color: var(--accent); }
      .ex-tab.active {
        background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #fff; border-color: transparent;
        box-shadow: 0 8px 20px color-mix(in srgb, var(--accent) 30%, transparent);
      }

      .ex-panel {
        background: var(--card); border: 1.5px solid var(--card-border); border-radius: 24px;
        padding: clamp(15px, 2.4vw, 26px); box-shadow: var(--shadow);
      }
      .ex-box {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 18px;
        padding: clamp(13px, 2vw, 18px);
      }

      /* ---------- DUEL SCOREBOARD ---------- */
      .ex-scoreboard {
        position: relative; overflow: hidden;
        padding: clamp(16px, 2.5vw, 24px); border-radius: 26px;
        background:
          radial-gradient(420px 240px at 90% 0%, color-mix(in srgb, var(--warn) 18%, transparent), transparent 65%),
          radial-gradient(420px 240px at 10% 100%, color-mix(in srgb, var(--accent) 15%, transparent), transparent 65%),
          var(--card-solid);
        border: 2px solid color-mix(in srgb, var(--accent) 26%, var(--card-border));
        box-shadow: var(--shadow);
      }
      .ex-sb-top {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        flex-wrap: wrap; margin-bottom: 16px;
      }
      .ex-sb-grid {
        display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        gap: 14px; align-items: stretch;
      }
      .ex-player {
        position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px;
        padding: 16px 14px; border-radius: 20px; text-align: center;
        background: var(--chip); border: 2px solid var(--card-border);
        transition: transform .2s, border-color .25s, box-shadow .25s, background .25s;
      }
      .ex-player.p-yasin {
        background: linear-gradient(180deg, color-mix(in srgb, var(--accent3) 12%, var(--card-solid)), var(--card-solid));
        border-color: color-mix(in srgb, var(--accent3) 38%, var(--card-border));
      }
      .ex-player.p-ahmad {
        background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 12%, var(--card-solid)), var(--card-solid));
        border-color: color-mix(in srgb, var(--accent) 38%, var(--card-border));
      }
      .ex-player.leading {
        border-color: var(--warn);
        box-shadow: 0 8px 24px color-mix(in srgb, var(--warn) 22%, transparent);
      }
      .ex-player-crown {
        min-height: 24px; font-size: .82rem; font-weight: 900; color: var(--warn);
        display: inline-flex; align-items: center; gap: 4px;
      }
      .ex-player-name { font-size: 1.18rem; font-weight: 900; display: flex; align-items: center; gap: 7px; }
      .ex-score-num {
        font-size: clamp(2.4rem, 5.2vw, 3.4rem); font-weight: 900; line-height: 1;
        padding: 8px 22px; border-radius: 18px; min-width: 94px;
        background: var(--input); border: 1.5px solid var(--card-border);
        color: var(--text); transition: transform .2s;
      }
      .ex-score-num.bump { animation: exBump .45s var(--ease); }
      @keyframes exBump { 35% { transform: scale(1.24); } }
      .ex-vs {
        align-self: center; display: grid; place-items: center;
        width: 58px; height: 58px; border-radius: 50%; font-weight: 900; font-size: 1.05rem;
        background: linear-gradient(135deg, var(--warn), #f97316); color: #fff;
        box-shadow: 0 8px 20px color-mix(in srgb, var(--warn) 38%, transparent);
        letter-spacing: 1px; user-select: none;
      }
      .ex-sb-actions {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        flex-wrap: wrap; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--card-border);
      }
      .ex-sb-log { font-size: .88rem; color: var(--muted); font-weight: 700; }

      /* ---------- DUEL MODE 1: BINARY SPEED ---------- */
      .ex-diff-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
      .ex-diff-btn {
        border: 1.5px solid var(--card-border); background: var(--chip); color: var(--text);
        border-radius: 13px; padding: 8px 14px; font-weight: 800; font-size: .88rem; cursor: pointer;
        transition: border-color .2s, background .2s, color .2s, transform .15s;
      }
      .ex-diff-btn:hover { border-color: var(--accent); transform: translateY(-1px); }
      .ex-diff-btn.active {
        background: var(--accent); color: #fff; border-color: transparent;
        box-shadow: 0 5px 14px color-mix(in srgb, var(--accent) 30%, transparent);
      }

      .ex-target-bar {
        display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px;
        align-items: center; margin-bottom: 16px;
      }
      .ex-target-card {
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
        padding: 16px; border-radius: 20px; text-align: center;
        background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 12%, var(--card-solid)), color-mix(in srgb, var(--accent2) 9%, var(--card-solid)));
        border: 2px solid color-mix(in srgb, var(--accent) 32%, var(--card-border));
      }
      .ex-target-card small { color: var(--muted); font-weight: 800; font-size: .88rem; }
      .ex-target-val { font-size: clamp(2.2rem, 5vw, 3.2rem); font-weight: 900; line-height: 1.1; color: var(--accent); }

      .ex-timer-card {
        display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 20px;
        background: var(--card-solid); border: 1.5px solid var(--card-border);
      }
      .ex-timer-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .ex-timer-val { font-size: 1.45rem; font-weight: 900; color: var(--text); }
      .ex-timer-val.urgent { color: var(--bad); animation: pulse .7s infinite; }
      .ex-timer-track { height: 10px; border-radius: 999px; background: var(--chip); overflow: hidden; border: 1px solid var(--card-border); }
      .ex-timer-fill { height: 100%; width: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--good), var(--accent)); transition: width .25s linear, background .25s; }
      .ex-timer-fill.urgent { background: linear-gradient(90deg, var(--bad), var(--warn)); }

      .ex-bulbs {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); gap: 9px;
        direction: ltr; margin: 14px 0;
      }
      .ex-bulb {
        display: flex; flex-direction: column; align-items: center; gap: 5px;
        padding: 12px 6px; border-radius: 18px; cursor: pointer; user-select: none;
        background: var(--card-solid); border: 2px solid var(--card-border);
        transition: transform .14s, background .2s, border-color .2s, box-shadow .2s;
      }
      .ex-bulb:hover { transform: translateY(-3px); border-color: var(--accent); }
      .ex-bulb:active { transform: scale(.95); }
      .ex-bulb-w { font-size: .82rem; font-weight: 800; color: var(--muted); }
      .ex-bulb-orb {
        width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center;
        background: var(--chip); border: 1.5px solid var(--card-border); font-size: 1.15rem;
        transition: background .2s, box-shadow .2s, transform .2s, border-color .2s;
      }
      .ex-bulb-bit { font-family: ui-monospace, Consolas, monospace; font-size: 1.2rem; font-weight: 900; color: var(--muted); }
      .ex-bulb.on {
        background: color-mix(in srgb, var(--warn) 16%, var(--card-solid));
        border-color: var(--warn);
        box-shadow: 0 8px 20px color-mix(in srgb, var(--warn) 26%, transparent);
      }
      .ex-bulb.on .ex-bulb-orb {
        background: radial-gradient(circle at 35% 30%, #fef08a, #f59e0b);
        border-color: #f59e0b; color: #fff;
        box-shadow: 0 0 18px rgba(245, 158, 11, .75); transform: scale(1.08);
      }
      .ex-bulb.on .ex-bulb-bit { color: var(--accent); }

      .ex-eq-box {
        display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
        padding: 13px 18px; border-radius: 16px;
        background: var(--input); border: 1.5px solid var(--card-border); margin: 12px 0;
      }
      .ex-eq-math { font-weight: 900; font-size: 1.08rem; color: var(--text); }
      .ex-win-banner {
        padding: 16px 18px; border-radius: 20px; margin-top: 12px;
        background: color-mix(in srgb, var(--good) 14%, var(--card-solid));
        border: 2px solid var(--good);
        display: flex; flex-direction: column; gap: 12px; align-items: center; text-align: center;
      }
      .ex-win-banner h3 { margin: 0; color: var(--text); }

      /* ---------- DUEL MODE 2: AI DETECTIVE ---------- */
      .ex-q-card {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 22px;
        padding: clamp(16px, 2.5vw, 24px);
      }
      .ex-q-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
      .ex-q-text { font-size: clamp(1.1rem, 2.2vw, 1.32rem); font-weight: 900; margin: 6px 0 16px; line-height: 1.6; }
      .ex-q-opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .ex-q-opt {
        text-align: right; cursor: pointer; padding: 13px 16px; border-radius: 16px;
        background: var(--chip); border: 2px solid var(--card-border); font-weight: 800; line-height: 1.6;
        transition: transform .15s, border-color .2s, background .2s;
      }
      .ex-q-opt:hover { transform: translateY(-2px); border-color: var(--accent); background: var(--card-solid); }
      .ex-q-opt.right { border-color: var(--good); background: color-mix(in srgb, var(--good) 18%, var(--card-solid)); }
      .ex-q-opt.wrong { border-color: var(--bad); background: color-mix(in srgb, var(--bad) 14%, var(--card-solid)); }
      .ex-q-opt.dim { opacity: .55; }
      .ex-q-fb { margin-top: 14px; padding: 14px 16px; border-radius: 16px; font-weight: 700; line-height: 1.75; }
      .ex-q-fb.good { background: color-mix(in srgb, var(--good) 13%, var(--card-solid)); border: 1.5px solid var(--good); }
      .ex-q-fb.bad { background: color-mix(in srgb, var(--bad) 11%, var(--card-solid)); border: 1.5px solid var(--bad); }

      /* ---------- DUEL MODE 3: PROMPT CHALLENGE ---------- */
      .ex-prompt-stage {
        padding: clamp(18px, 2.8vw, 28px); border-radius: 22px; text-align: center;
        background: linear-gradient(135deg,
          color-mix(in srgb, var(--accent2) 12%, var(--card-solid)),
          color-mix(in srgb, var(--warn) 10%, var(--card-solid)));
        border: 2px solid color-mix(in srgb, var(--accent2) 32%, var(--card-border));
        margin-bottom: 16px;
      }
      .ex-prompt-emoji { font-size: clamp(2.5rem, 5vw, 3.4rem); display: block; margin-bottom: 6px; }
      .ex-prompt-text { font-size: clamp(1.12rem, 2.2vw, 1.38rem); font-weight: 900; line-height: 1.7; margin: 6px 0 0; }

      .ex-rubric-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 14px 0; }
      .ex-rubric-card {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 16px;
        padding: 12px; text-align: center; display: flex; flex-direction: column; gap: 6px; align-items: center;
      }
      .ex-rubric-stars { display: flex; gap: 4px; justify-content: center; }
      .ex-star-btn {
        border: 1px solid var(--card-border); background: var(--chip); border-radius: 10px;
        width: 34px; height: 34px; cursor: pointer; font-size: 1rem;
        transition: transform .15s, background .2s, border-color .2s;
      }
      .ex-star-btn:hover { transform: scale(1.1); border-color: var(--warn); }
      .ex-star-btn.on { background: color-mix(in srgb, var(--warn) 24%, var(--card-solid)); border-color: var(--warn); }

      /* ---------- TROPHY MODAL ---------- */
      .ex-modal-backdrop {
        position: fixed; inset: 0; z-index: 120; padding: 16px;
        background: rgba(15, 23, 42, .62); backdrop-filter: blur(8px);
        display: grid; place-items: center; animation: fadein .25s both;
      }
      .ex-modal {
        width: min(520px, 100%); max-height: 92vh; overflow-y: auto;
        background: var(--card-solid); border: 2px solid var(--warn); border-radius: 28px;
        padding: clamp(20px, 3vw, 30px); text-align: center;
        box-shadow: 0 24px 64px rgba(0, 0, 0, .35); animation: popin .35s var(--ease) both;
      }
      .ex-modal-trophy { font-size: 4rem; line-height: 1.1; display: block; margin-bottom: 6px; }

      /* ---------- SECRET BINARY MESSENGER ---------- */
      .ex-chips { display: flex; gap: 7px; flex-wrap: wrap; margin: 8px 0 12px; }
      .ex-chip {
        border: 1.5px solid var(--card-border); background: var(--chip); color: var(--text);
        border-radius: 999px; padding: 6px 13px; font-weight: 800; font-size: .86rem; cursor: pointer;
        transition: transform .15s, border-color .2s, background .2s;
      }
      .ex-chip:hover { transform: translateY(-2px); border-color: var(--accent); background: var(--card-solid); }

      .ex-field-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr); gap: 12px; }
      .ex-field label { display: flex; justify-content: space-between; align-items: center; font-weight: 800; font-size: .9rem; margin-bottom: 6px; }

      .ex-lamp-board {
        background: var(--card-solid); border: 1.5px solid var(--card-border); border-radius: 20px;
        padding: 14px; display: flex; flex-direction: column; gap: 8px;
      }
      .ex-lamp-head {
        display: grid; grid-template-columns: 74px minmax(0, 1fr) 118px; gap: 10px;
        align-items: center; padding: 0 6px 8px; border-bottom: 1px solid var(--card-border);
        font-size: .78rem; font-weight: 800; color: var(--muted);
      }
      .ex-lamp-weights {
        display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 5px;
        direction: ltr; text-align: center;
      }
      .ex-byte-row {
        display: grid; grid-template-columns: 74px minmax(0, 1fr) 118px; gap: 10px;
        align-items: center; padding: 8px 6px; border-radius: 14px;
        background: var(--input); border: 1.5px solid transparent; cursor: pointer;
        transition: border-color .2s, background .2s, transform .15s;
      }
      .ex-byte-row:hover { border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
      .ex-byte-row.active-scan {
        border-color: var(--warn);
        background: color-mix(in srgb, var(--warn) 16%, var(--card-solid));
        box-shadow: 0 4px 16px color-mix(in srgb, var(--warn) 24%, transparent);
      }
      .ex-byte-row.decoded {
        border-color: color-mix(in srgb, var(--good) 45%, transparent);
        background: color-mix(in srgb, var(--good) 8%, var(--card-solid));
      }
      .ex-char-pill {
        display: inline-flex; flex-direction: column; align-items: center; justify-content: center;
        min-height: 36px; padding: 4px 6px; border-radius: 11px;
        background: var(--card-solid); border: 1px solid var(--card-border);
        font-weight: 900; font-size: .96rem; text-align: center; line-height: 1.2;
      }
      .ex-char-pill small { font-size: .68rem; color: var(--muted); font-weight: 700; }
      .ex-leds {
        display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 5px;
        direction: ltr; align-items: center; justify-items: center;
      }
      .ex-led {
        width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center;
        font-family: ui-monospace, Consolas, monospace; font-size: .74rem; font-weight: 900;
        background: var(--chip); border: 1.5px solid var(--card-border); color: var(--muted);
        transition: transform .18s, background .2s, box-shadow .2s;
      }
      .ex-led.on {
        background: radial-gradient(circle at 35% 30%, #fef08a, #f59e0b);
        border-color: #d97706; color: #1e1b2e;
        box-shadow: 0 0 11px rgba(245, 158, 11, .72);
      }
      .ex-byte-meta {
        display: flex; flex-direction: column; align-items: flex-end; gap: 2px;
        font-size: .78rem; color: var(--muted); font-weight: 800; text-align: left;
      }
      .ex-byte-meta .mono { font-size: .76rem; color: var(--text); }

      .ex-link-box {
        padding: 12px 14px; border-radius: 14px; background: var(--input);
        border: 1.5px dashed color-mix(in srgb, var(--accent) 45%, var(--card-border));
        font-size: .84rem; word-break: break-all; margin-top: 10px;
      }

      /* Sealed Envelope & Decode Output */
      .ex-envelope {
        padding: clamp(16px, 2.4vw, 24px); border-radius: 22px;
        background: linear-gradient(135deg,
          color-mix(in srgb, var(--accent) 10%, var(--card-solid)),
          color-mix(in srgb, var(--accent3) 10%, var(--card-solid)));
        border: 2px solid color-mix(in srgb, var(--accent) 30%, var(--card-border));
      }
      .ex-decoded-box {
        min-height: 76px; display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 16px; border-radius: 18px; margin: 14px 0; text-align: center;
        background: var(--card-solid); border: 2px dashed var(--card-border);
        transition: border-color .25s, background .25s;
      }
      .ex-decoded-box.unlocked {
        border-style: solid; border-color: var(--good);
        background: color-mix(in srgb, var(--good) 11%, var(--card-solid));
      }
      .ex-decoded-msg {
        font-size: clamp(1.35rem, 3.2vw, 2rem); font-weight: 900; letter-spacing: .5px;
        word-break: break-word; color: var(--text);
      }

      .ex-mission-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 10px 0 14px; }
      .ex-mission-card {
        text-align: right; cursor: pointer; padding: 12px 14px; border-radius: 16px;
        background: var(--card-solid); border: 1.5px solid var(--card-border);
        display: flex; flex-direction: column; gap: 4px;
        transition: transform .15s, border-color .2s, box-shadow .2s;
      }
      .ex-mission-card:hover { transform: translateY(-2px); border-color: var(--accent); box-shadow: var(--shadow); }
      .ex-mission-card.active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 9%, var(--card-solid)); }

      /* Manual Engineering Challenge */
      .ex-eng-card {
        background: linear-gradient(135deg,
          color-mix(in srgb, var(--warn) 10%, var(--card-solid)),
          var(--card-solid));
        border: 2px solid color-mix(in srgb, var(--warn) 42%, var(--card-border));
        border-radius: 22px; padding: clamp(15px, 2.4vw, 22px);
      }
      .ex-eng-lamps {
        display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px;
        direction: ltr; margin: 12px 0;
      }
      .ex-eng-lamp {
        display: flex; flex-direction: column; align-items: center; gap: 4px;
        padding: 9px 4px; border-radius: 14px; background: var(--card-solid);
        border: 1.5px solid var(--card-border);
      }
      .ex-eng-lamp.on {
        border-color: var(--warn); background: color-mix(in srgb, var(--warn) 18%, var(--card-solid));
      }
      .ex-eng-lamp small { font-size: .72rem; font-weight: 800; color: var(--muted); }
      .ex-eng-opts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
      .ex-eng-opt {
        padding: 10px; border-radius: 14px; cursor: pointer; font-weight: 900; font-size: 1.1rem;
        background: var(--card-solid); border: 2px solid var(--card-border); text-align: center;
        transition: transform .15s, border-color .2s, background .2s;
      }
      .ex-eng-opt:hover { transform: translateY(-2px); border-color: var(--accent); }
      .ex-eng-opt.selected { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, var(--card-solid)); }
      .ex-eng-opt.right { border-color: var(--good); background: color-mix(in srgb, var(--good) 18%, var(--card-solid)); }
      .ex-eng-opt.wrong { border-color: var(--bad); background: color-mix(in srgb, var(--bad) 14%, var(--card-solid)); }

      .ex-ascii-ref {
        display: flex; flex-wrap: wrap; gap: 6px; justify-content: center;
        padding: 10px; border-radius: 14px; background: var(--input); border: 1px solid var(--card-border);
        font-size: .82rem; font-weight: 800; direction: ltr;
      }
      .ex-ascii-ref span {
        padding: 3px 8px; border-radius: 8px; background: var(--card-solid); border: 1px solid var(--card-border);
      }

      /* ---------- Responsive (390px phone safe, ZERO overflow) ---------- */
      @media (max-width: 720px) {
        .ex-target-bar { grid-template-columns: 1fr; }
        .ex-q-opts { grid-template-columns: 1fr; }
        .ex-rubric-grid { grid-template-columns: 1fr; }
        .ex-field-grid { grid-template-columns: 1fr; }
        .ex-mission-grid { grid-template-columns: 1fr; }
      }
      @media (max-width: 620px) {
        .ex-sb-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .ex-vs { grid-column: 1 / -1; order: -1; width: 46px; height: 46px; font-size: .9rem; margin: 0 auto -4px; }
        .ex-player { padding: 12px 10px; }
        .ex-player-name { font-size: 1.02rem; }
        .ex-player .btn { width: 100%; padding: 9px 10px; font-size: .88rem; }
        .ex-bulbs { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; }
        .ex-bulb { padding: 9px 4px; }
        .ex-bulb-orb { width: 32px; height: 32px; font-size: 1rem; }

        .ex-lamp-head { display: none; }
        .ex-byte-row { grid-template-columns: minmax(0, 1fr) auto; gap: 8px; padding: 9px; }
        .ex-leds { grid-column: 1 / -1; order: 3; gap: 4px; }
        .ex-led { width: 100%; max-width: 30px; height: 26px; font-size: .72rem; }
        .ex-eng-lamps { gap: 4px; }
        .ex-eng-lamp { padding: 7px 2px; }
        .ex-eng-lamp small { font-size: .66rem; }
        .ex-eng-opts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
    document.head.appendChild(style);
  }

  /* ---------- Small Helpers ---------- */
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toEnDigits(str) {
    return String(str || '')
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  }

  function byteToBits(b) {
    const out = [];
    for (let i = 7; i >= 0; i--) out.push((b >> i) & 1);
    return out;
  }

  function byteMathString(b, fa) {
    const weights = [128, 64, 32, 16, 8, 4, 2, 1];
    const parts = [];
    for (let i = 0; i < 8; i++) if ((b >> (7 - i)) & 1) parts.push(fa(weights[i]));
    return (parts.length ? parts.join(' + ') : fa(0)) + ' = ' + fa(b);
  }

  function textToByteRows(text) {
    const enc = new TextEncoder();
    const rows = [];
    const chars = Array.from(String(text || ''));
    chars.forEach((ch, ci) => {
      const bytes = enc.encode(ch);
      for (let bi = 0; bi < bytes.length; bi++) {
        rows.push({
          char: ch,
          charIndex: ci,
          byteIndex: bi,
          byteTotal: bytes.length,
          byte: bytes[bi],
          bits: byteToBits(bytes[bi])
        });
      }
    });
    return rows;
  }

  /* ---------- UTF-8 Safe Base64URL Secret Codec ---------- */
  function encodeSecret(from, msg) {
    const cleanFrom = String(from || 'مأمور یاسین').trim().slice(0, 28) || 'مأمور یاسین';
    const cleanMsg = String(msg || '').trim().slice(0, 40);
    const json = JSON.stringify({ f: cleanFrom, m: cleanMsg });
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function extractSecretPayload(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    const hashIdx = s.indexOf('#/secret/');
    if (hashIdx !== -1) s = s.slice(hashIdx + '#/secret/'.length);
    else {
      const slashIdx = s.indexOf('/secret/');
      if (slashIdx !== -1) s = s.slice(slashIdx + '/secret/'.length);
    }
    s = s.split(/[?#\s]/)[0].trim();
    return s;
  }

  function decodeSecret(raw) {
    try {
      let b64 = extractSecretPayload(raw);
      if (!b64) return null;
      b64 = b64.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const text = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(text);
      const msg = typeof parsed.m === 'string' ? parsed.m : (typeof parsed.msg === 'string' ? parsed.msg : '');
      const from = typeof parsed.f === 'string' ? parsed.f : (typeof parsed.from === 'string' ? parsed.from : 'مأمور ناشناس');
      if (!msg.trim()) return null;
      return { from: from.slice(0, 28), msg: msg.slice(0, 40) };
    } catch (e) {
      return null;
    }
  }

  function buildSecretUrl(payload) {
    const base = location.href.split('#')[0];
    return base + '#/secret/' + payload;
  }

  /* =========================================================
     DATA: 18 AI Detective Questions & 10 Creative Prompt Challenges
     ========================================================= */
  const DETECTIVE_QUESTIONS = [
    {
      topic: '⚡ باینری و توان‌های ۲',
      q: 'اگه چراغ‌های ۳۲، ۸ و ۲ روشن باشن و بقیه خاموش، عدد باینری ما چنده؟',
      options: ['۴۲', '۳۸', '۴۴', '۴۰'],
      answer: 0,
      comment: 'دقیقاً ۴۲! ۳۲ + ۸ می‌شه ۴۰، به علاوه ۲ می‌شه ۴۲ — سریع‌تر از ماشین‌حساب!'
    },
    {
      topic: '🎮 ماینکرفت و مهندسی',
      q: 'چرا توی ماینکرفت هر استکِ کامل دقیقاً ۶۴ تاست نه ۵۰ یا ۱۰۰ تا؟',
      options: ['چون ۶۴ یکی از توان‌های ۲ هست (۲ به توان ۶) و با باینری جفت‌وجور می‌شه', 'چون سازندهٔ بازی از عدد ۵۰ خوشش نمی‌اومد', 'چون صفحه‌کلید فقط تا ۶۴ می‌شمره', 'شانسی انتخاب شده'],
      answer: 0,
      comment: 'ایول! ۱، ۲، ۴، ۸، ۱۶، ۳۲، ۶۴ — دنیای کامپیوترها عاشق توان‌های ۲ هست!'
    },
    {
      topic: '💡 بیت و بایت',
      q: 'یک «بایت» (Byte) یعنی ۸ تا چراغ صفر و یک کنار هم. با یک بایت چند حالت مختلف می‌شه ساخت؟',
      options: ['۸ حالت', '۶۴ حالت', '۲۵۶ حالت (از ۰ تا ۲۵۵)', '۱۰۰۰ حالت'],
      answer: 2,
      comment: 'فوق‌العاده! هر چراغ ۲ حالت داره و ۲×۲×۲×۲×۲×۲×۲×۲ می‌شه ۲۵۶ حالت!'
    },
    {
      topic: '📚 یادگیری با نظارت',
      q: 'وقتی هزار تا عکسِ برچسب‌خوردهٔ «گربه» و «سگ» می‌دیم به هوش مصنوعی تا یاد بگیره، اسم این روش چیه؟',
      options: ['یادگیری با نظارت (Supervised)', 'یادگیری خواب‌آلود', 'رمزنگاری باینری', 'پخش تصادفی'],
      answer: 0,
      comment: 'درست زدی! چون مثل معلم بالای سرش برچسب جواب درست رو بهش نشون می‌دیم.'
    },
    {
      topic: '🧩 یادگیری بدون نظارت',
      q: 'اگه یه سبد پر از لگوهای مختلف بدون هیچ برچسبی بدیم به هوش مصنوعی و خودش شبیه‌ها رو کنار هم بچینه، این چیه؟',
      options: ['کدنویسی دستی', 'یادگیری بدون نظارت (Unsupervised)', 'جستجوی اینترنتی', 'تعمیر سخت‌افزار'],
      answer: 1,
      comment: 'آفرین! خودش بدون معلم، الگو و شباهت‌ها رو کشف و دسته‌بندی کرد.'
    },
    {
      topic: '🎮 یادگیری تقویتی (RL)',
      q: 'هوش مصنوعی بازی‌ها چجوری بدون اینکه کسی تک‌تک حرکت‌ها رو یادش بده، قهرمان بازی می‌شه؟',
      options: ['با جایزه برای کار خوب و جریمه برای اشتباه (یادگیری تقویتی)', 'فقط دفترچه راهنما رو می‌خونه', 'از حریف تقلب می‌کنه', 'شانسی دکمه‌ها رو می‌زنه و هیچ‌وقت عوض نمی‌کنه'],
      answer: 0,
      comment: 'دقیقاً! هزاران بار بازی می‌کنه، از امتیازها درس می‌گیره و هر بار حرفه‌ای‌تر می‌شه!'
    },
    {
      topic: '🧠 شبکه عصبی',
      q: 'توی یک شبکه عصبی مصنوعی، «وزن» (Weight) روی سیم‌های بین نورون‌ها چه نقشی داره؟',
      options: ['مشخص می‌کنه کامپیوتر چند کیلوئه', 'مشخص می‌کنه هر سرنخ چقدر مهم و اثرگذاره', 'فقط رنگ سیم رو عوض می‌کنه', 'سرعت اینترنت رو اندازه می‌گیره'],
      answer: 1,
      comment: 'ایول مهندس! کل «یاد گرفتنِ» شبکه عصبی یعنی تنظیم کردنِ همین وزن‌ها تا جواب دقیق بشه!'
    },
    {
      topic: '🎯 بیش‌برازش (Overfitting)',
      q: 'اگه هوش مصنوعی فقط عکس‌های تمرین رو طوطی‌وار حفظ کنه ولی توی عکس جدید خراب کنه، چی شده؟',
      options: ['خیلی باهوش شده', 'دچار حفظ کردنِ زیاد یا Overfitting شده', 'باتریش تموم شده', 'مانیتورش خاموش شده'],
      answer: 1,
      comment: 'آفرین! مثل شاگردی که فقط جواب صفحهٔ ۵ کتاب رو حفظ کرده ولی سوالِ شبیهش رو بلد نیست.'
    },
    {
      topic: '👁️ بینایی کامپیوتر',
      q: 'وقتی دوربین گوشی از صورت تو عکس می‌گیره، مغز کامپیوتر در واقع چی می‌بینه؟',
      options: ['یه جدول بزرگ از عددهای رنگ (پیکسل‌های قرمز، سبز و آبی)', 'یه نقاشی آبرنگ واقعی', 'فقط اسم تو رو می‌بینه', 'هیچی، حدس می‌زنه'],
      answer: 0,
      comment: 'درسته! هر عکس یعنی هزاران پیکسل کوچولو که هر کدوم فقط ۳ تا عدد RGB هستن!'
    },
    {
      topic: '🔤 توکن‌ها (Tokens)',
      q: 'مدل‌های زبانی مثل Gemini وقتی جمله‌های ما رو می‌خونن، اول متن رو به چی تیکه‌تیکه می‌کنن؟',
      options: ['به پیکسل', 'به «توکن» (کلمه‌ها یا تیکه‌های کوچیکِ کلمه) و عدد', 'به فایل موسیقی', 'به عکس'],
      answer: 1,
      comment: 'دقیقاً! هر تیکه متن می‌شه یک توکن عددی تا شبکه عصبی بتونه باهاش حساب‌وکتاب کنه.'
    },
    {
      topic: '✍️ تولید متن',
      q: 'کار اصلی مغز یه مدل زبانی بزرگ موقع جواب دادن به سوال تو چیه؟',
      options: ['جستجو توی پوشهٔ عکس‌ها', 'حدس زدن هوشمندانهٔ بهترین کلمه (توکن) بعدی، یکی‌یکی!', 'تماس تلفنی با یه آدم پشت پرده', 'کپی کردن کل اینترنت یکجا'],
      answer: 1,
      comment: 'ایول! کلمه به کلمه و با سرعت برق بهترین ادامهٔ ممکن رو پیش‌بینی می‌کنه.'
    },
    {
      topic: '🌡️ دما (Temperature)',
      q: 'اگه تنظیمِ «دما» (Temperature) رو توی هوش مصنوعی ببریم بالا، جواب‌هاش چطوری می‌شن؟',
      options: ['خلاقانه‌تر، عجیب‌تر و غیرقابل‌پیش‌بینی‌تر', 'لپ‌تاپ واقعاً داغ می‌شه', 'همیشه دقیقاً یک جملهٔ تکراری می‌گه', 'فقط عدد می‌نویسه'],
      answer: 0,
      comment: 'عالی! دمای پایین = جواب دقیق و مطمئن؛ دمای بالا = ایده‌های خلاقانه و باحال!'
    },
    {
      topic: '🎨 ساخت عکس (Diffusion)',
      q: 'مدل‌های عکس‌ساز (مثل Nano Banana و Diffusion) چطوری یه عکس جدید خلق می‌کنن؟',
      options: ['از اینترنت کپی می‌کنن و فقط اسمش رو عوض می‌کنن', 'از یک صفحه برفکِ تصادفی شروع می‌کنن و قدم‌به‌قدم نویزش رو پاک می‌کنن تا عکس واضح بسازن', 'یه نقاش کوچیک داخل سرور می‌کشه', 'فقط دو تا عکس قدیمی رو می‌چسبونن به هم'],
      answer: 1,
      comment: 'دمت گرم! مثل مجسمه‌سازی که از یه سنگِ برفکی، آروم‌آروم تصویرِ پرامپت تو رو درمیاره!'
    },
    {
      topic: '🌀 توهم هوش مصنوعی',
      q: 'وقتی یه چت‌بات با اعتمادبه‌نفس کامل یه اطلاعات اشتباه و ساختگی می‌گه، مهندس‌ها بهش چی می‌گن؟',
      options: ['توهم (Hallucination)', 'آپدیت جدید', 'حالت توربو', 'باینری کامل'],
      answer: 0,
      comment: 'آفرین کارآگاه! برای همین همیشه چیزهای مهم علمی رو دوباره بررسی می‌کنیم.'
    },
    {
      topic: '🐛 باگ در کدنویسی',
      q: 'چرا به اشتباه و خطا توی برنامهٔ کامپیوتری می‌گن «باگ» (Bug یعنی حشره)؟',
      options: ['چون قدیم‌ها یه پروانهٔ واقعی رفته بود لای قطعات یه کامپیوتر غول‌پیکر و خرابش کرده بود!', 'چون برنامه‌نویس‌ها از حشره‌ها خوششون میاد', 'چون کیبورد شکل حشره بود', 'هیچ دلیلی نداره'],
      answer: 0,
      comment: 'دقیقاً! سال ۱۹۴۷ یه پروانه واقعی رفت توی کامپیوتر Mark II و تیمش چسبوندنش توی دفترچه گزارش!'
    },
    {
      topic: '🤖 ایجنت هوشمند (Agent)',
      q: 'فرق اصلی یک «ایجنت هوش مصنوعی» (AI Agent) با یک چت‌باتِ فقط-متنی چیه؟',
      options: ['ایجنت فقط رنگش آبیه', 'ایجنت می‌تونه برنامه‌ریزی کنه، از ابزارها استفاده کنه و چند قدم پشت سر هم کار رو انجام بده', 'ایجنت اصلاً متن نمی‌فهمه', 'هیچ فرقی ندارن'],
      answer: 1,
      comment: 'ایول! چت‌بات فقط حرف می‌زنه، ولی ایجنت می‌تونه مثل دستیارِ واقعی دست‌به‌کار بشه!'
    },
    {
      topic: '🕵️ دیپ‌فیک (Deepfake)',
      q: 'اگه توی اینترنت ویدیویی دیدی که یه آدم معروف یه حرفِ خیلی عجیب می‌زنه، کار هوشمندانه چیه؟',
      options: ['فوراً برای همه بفرستی', 'شک کنی که شاید با هوش مصنوعی (دیپ‌فیک) ساخته شده و از منبع معتبر چک کنی', 'گوشی رو خاموش کنی برای همیشه', 'صددرصد باورش کنی چون ویدیوئه'],
      answer: 1,
      comment: 'آفرین! کارآگاه واقعی هیچ‌وقت فقط چون یه چیزی ویدیوئه سریع باورش نمی‌کنه.'
    },
    {
      topic: '🛡️ امنیت و حریم خصوصی',
      q: 'کدوم مورد رو هیچ‌وقت نباید توی چتِ هوش مصنوعی بنویسیم؟',
      options: ['ایده برای داستان علمی-تخیلی', 'رمز عبور، آدرس خونه، شماره تماس یا اطلاعات بانکی خانواده', 'سوال دربارهٔ دایناسورها', 'تمرین ریاضی و برنامه‌نویسی'],
      answer: 1,
      comment: 'صددرصد درست! قانون طلایی مهندس‌ها: اطلاعات شخصی و رمزها همیشه مخفی می‌مونن!'
    }
  ];

  const PROMPT_CHALLENGES = [
    {
      emoji: '⏳',
      tag: 'سفر در زمان و تاریخ',
      text: 'یه ماشین زمانِ اناری ساختی که می‌ره تخت جمشید و برای شاه پیتزا می‌بره! بهترین پرامپت ساخت فیلمش رو بگو!'
    },
    {
      emoji: '⚽',
      tag: 'ورزش در فضا',
      text: 'یه ربات دروازه‌بان که توپ‌های شهاب‌سنگی رو توی استادیومِ مریخ می‌گیره!'
    },
    {
      emoji: '🐱',
      tag: 'کارآگاه شهری',
      text: 'یه کارآگاه گربهٔ هوشمند توی کوچهٔ قدیمی تهران که با ذره‌بین هولوگرامی معما حل می‌کنه!'
    },
    {
      emoji: '📱',
      tag: 'اختراع اپلیکیشن',
      text: 'اختراع یه اپلیکیشن هوشمند که به بچه‌های ۱۰ ساله کمک کنه ریاضی رو مثل بازی ماجراجویی یاد بگیرن!'
    },
    {
      emoji: '🧊',
      tag: 'دنیای ماینکرفت',
      text: 'طراحی یه استک ۶۴تایی جادویی جدید برای ماینکرفت که با هوش مصنوعی کار کنه و خودش قلعه بسازه!'
    },
    {
      emoji: '🐉',
      tag: 'فانتزی ایرانی',
      text: 'یه اژدهای زعفرانیِ مهربون که بالای قلهٔ دماوند با پهپادهای نوری مسابقهٔ پرواز می‌ده!'
    },
    {
      emoji: '🌊',
      tag: 'اقیانوس فضایی',
      text: 'یه زیردریاییِ شبیه سمندرِ نئونی که توی اقیانوسِ قمرِ مشتری دنبال شهر گمشدهٔ ربات‌ها می‌گرده!'
    },
    {
      emoji: '👟',
      tag: 'گجت ورزشی آینده',
      text: 'یه کفش کتونی هوشمند که هر وقت توپ فوتبال سمتت میاد، بهترین مسیر شوت رو با لیزر روی زمین نشون می‌ده!'
    },
    {
      emoji: '📚',
      tag: 'شهر خیالی',
      text: 'یه کتابخونهٔ پرنده توی آسمون شیراز که هر کتابش وقتی باز می‌شه تبدیل به یه دنیای سه‌بعدی قابل بازی می‌شه!'
    },
    {
      emoji: '🍕',
      tag: 'آشپزی کهکشانی',
      text: 'یه ربات سرآشپز کوچولو که می‌خواد خفن‌ترین کباب-پیتزای کهکشان رو برای جشن خانوادگی با بابا درست کنه!'
    }
  ];

  const SECRET_MISSIONS = [
    {
      id: 'm1',
      title: 'مأموریت ۱: رمز انگلیسی سریع',
      badge: 'آسون • ۱ بایت برای هر حرف',
      from: 'احمدرضا 🧑🏻‍💻',
      msg: 'YASIN AI HERO!'
    },
    {
      id: 'm2',
      title: 'مأموریت ۲: رمز فارسی UTF-8',
      badge: 'باحال • ۲ بایت برای هر حرف فارسی',
      from: 'احمدرضا 🧑🏻‍💻',
      msg: 'یاسین مهندس آینده!'
    },
    {
      id: 'm3',
      title: 'مأموریت ۳: جایزهٔ خانوادگی',
      badge: 'ویژه • فارسی + ایموجی',
      from: 'بابا و احمدرضا 👑',
      msg: 'پیتزا جایزهٔ قهرمان! 🍕'
    }
  ];

  const ENGINEERING_CHALLENGES = [
    { char: 'A', code: 65, opts: ['A', 'B', 'E', 'H'], hint: 'اولین حرف الفبای انگلیسی!' },
    { char: 'I', code: 73, opts: ['G', 'I', 'K', 'L'], hint: 'حرف نهم انگلیسی: ۶۵ + ۸ = ۷۳!' },
    { char: 'H', code: 72, opts: ['F', 'H', 'J', 'M'], hint: 'فقط دو تا چراغ روشنه: ۶۴ و ۸!' },
    { char: '5', code: 53, opts: ['3', '5', '7', '9'], hint: 'رقم ۰ کدش ۴۸ هست، ۵ تا برو جلو!' },
    { char: 'K', code: 75, opts: ['I', 'J', 'K', 'N'], hint: 'دو تا بیشتر از I (۷۳)!' },
    { char: '1', code: 49, opts: ['0', '1', '2', '4'], hint: 'یه دونه بعد از صفر (۴۸)!' },
    { char: 'M', code: 77, opts: ['K', 'M', 'O', 'P'], hint: '۶۴ + ۸ + ۴ + ۱ = ۷۷!' },
    { char: 'Y', code: 89, opts: ['W', 'X', 'Y', 'Z'], hint: 'اولین حرف اسم یاسین به انگلیسی!' }
  ];

  /* =========================================================
     PART 1: App.duelRenderer (#/duel)
     ========================================================= */
  App.duelRenderer = function (app, kit) {
    injectStyles();
    const { h, fa, btn, pick, shuffle } = kit;
    document.title = '🏆 دوئل بزرگ خانوادگی با داوری بابا • آکادمی یاسین';

    /* ---------- Persistent + LiveSync Score State ---------- */
    const STORE_KEY = 'duel.v3';
    const saved = kit.store.get(STORE_KEY, null);
    const lsInit = window.LiveSync && typeof window.LiveSync.getState === 'function' ? window.LiveSync.getState() : null;
    let score = {
      yasin: lsInit && typeof lsInit.yasinScore === 'number' ? lsInit.yasinScore : (saved && typeof saved.yasin === 'number' ? saved.yasin : 0),
      ahmadreza: lsInit && typeof lsInit.ahmadScore === 'number' ? lsInit.ahmadScore : (saved && typeof saved.ahmadreza === 'number' ? saved.ahmadreza : 0),
      history: saved && Array.isArray(saved.history) ? saved.history.slice(-30) : []
    };

    function persistScore() {
      kit.store.set(STORE_KEY, score);
    }

    function broadcastScore(reason) {
      const payload = {
        type: 'duel-score',
        yasin: score.yasin,
        ahmadreza: score.ahmadreza,
        reason: reason || '',
        ts: Date.now()
      };
      document.dispatchEvent(new CustomEvent('app:duel-score', { detail: payload }));
      const ls = window.LiveSync;
      if (!ls) return;
      try {
        if (typeof ls.setScores === 'function') ls.setScores(score.yasin, score.ahmadreza);
        else if (typeof ls.sendEvent === 'function') ls.sendEvent('scores', { yasinScore: score.yasin, ahmadScore: score.ahmadreza });
      } catch (e) { }
    }

    function isLiveConnected() {
      const ls = window.LiveSync;
      if (!ls) return false;
      return true;
    }

    /* ---------- Root Layout ---------- */
    const wrap = h('div', { class: 'ex-wrap pop-in' });

    const hero = h('section', { class: 'ex-hero' },
      h('div', {},
        h('div', { class: 'row', style: 'margin-bottom:6px' },
          h('span', { class: 'ex-badge judge' }, '⚖️ داور رسمی مسابقه: بابا!'),
          h('span', { class: 'ex-badge' }, '🏆 ۳ راند هیجان‌انگیز')),
        h('h1', {}, '🏆 دوئل بزرگ خانوادگی: یاسین در برابر احمدرضا!'),
        h('p', {}, 'هر راند یه چالش واقعی هوش مصنوعی و باینریه — بابا امتیاز می‌ده و آخرش جام قهرمانی رو می‌بریم!')),
      h('div', { class: 'row' },
        h('a', { class: 'btn ghost small', href: '#/' }, '🗺️ مسیر یادگیری'),
        h('a', { class: 'btn ghost small', href: '#/secret' }, '✉️ نامهٔ مخفی')));

    /* ---------- Giant Vibrant Scoreboard ---------- */
    const liveBadge = h('span', { class: 'ex-badge' });
    const yasinCrown = h('div', { class: 'ex-player-crown' });
    const ahmadCrown = h('div', { class: 'ex-player-crown' });
    const yasinNum = h('div', { class: 'ex-score-num' }, fa(score.yasin));
    const ahmadNum = h('div', { class: 'ex-score-num' }, fa(score.ahmadreza));
    const logEl = h('div', { class: 'ex-sb-log' }, 'آمادهٔ شروع! هر وقت امتیاز گرفتید، بابا دکمه رو بزنه ⚖️');

    const yasinCard = h('div', { class: 'ex-player p-yasin' },
      yasinCrown,
      h('div', { class: 'ex-player-name' }, '🧑🏻 یاسین'),
      yasinNum,
      btn('🏅 +۱ امتیاز برای یاسین', (e) => awardPoint('yasin', 'امتیاز مستقیم بابا', e.currentTarget), 'good'));

    const ahmadCard = h('div', { class: 'ex-player p-ahmad' },
      ahmadCrown,
      h('div', { class: 'ex-player-name' }, '🧑🏻‍💻 احمدرضا'),
      ahmadNum,
      btn('🏅 +۱ امتیاز برای احمدرضا', (e) => awardPoint('ahmadreza', 'امتیاز مستقیم بابا', e.currentTarget), 'primary'));

    const undoBtn = btn('↩️ برگشت آخرین امتیاز', () => {
      if (!score.history.length) {
        kit.toast('هنوز امتیازی ثبت نشده که برگردونیم!');
        return;
      }
      const last = score.history.pop();
      if (last.who === 'yasin') score.yasin = Math.max(0, score.yasin - (last.delta || 1));
      else score.ahmadreza = Math.max(0, score.ahmadreza - (last.delta || 1));
      persistScore();
      renderScoreboard(null, 'برگشت آخرین امتیاز ↩️');
      broadcastScore('undo');
      kit.sound('pop');
      kit.toast('آخرین امتیاز برگشت داده شد ↩️');
    }, 'ghost small');

    const resetBtn = btn('🔄 صفر کردن امتیازها', () => {
      if (score.yasin === 0 && score.ahmadreza === 0 && !score.history.length) {
        kit.toast('امتیازها همین الان هم صفر هستن!');
        return;
      }
      if (!confirm('امتیازهای یاسین و احمدرضا صفر بشه و مسابقه از نو شروع بشه؟')) return;
      score = { yasin: 0, ahmadreza: 0, history: [] };
      persistScore();
      renderScoreboard(null, 'مسابقه از صفر شروع شد! آماده باشید 🔥');
      broadcastScore('reset');
      kit.sound('whoosh');
      kit.toast('تابلو صفر شد — راند جدید شروع! 🚀');
    }, 'ghost small');

    const celebrateBtn = btn('🏆 اعلام برنده و جشن!', () => openTrophyModal(), 'warn');

    const scoreboard = h('section', { class: 'ex-scoreboard' },
      h('div', { class: 'ex-sb-top' },
        h('span', { class: 'ex-badge judge' }, '⚖️ داور رسمی مسابقه: بابا!'),
        liveBadge),
      h('div', { class: 'ex-sb-grid' },
        yasinCard,
        h('div', { class: 'ex-vs', 'aria-hidden': 'true' }, 'VS'),
        ahmadCard),
      h('div', { class: 'ex-sb-actions' },
        logEl,
        h('div', { class: 'row' }, undoBtn, resetBtn, celebrateBtn)));

    function renderScoreboard(bumpedWho, customLog) {
      yasinNum.textContent = fa(score.yasin);
      ahmadNum.textContent = fa(score.ahmadreza);
      if (bumpedWho === 'yasin') {
        yasinNum.classList.remove('bump'); void yasinNum.offsetWidth; yasinNum.classList.add('bump');
      } else if (bumpedWho === 'ahmadreza') {
        ahmadNum.classList.remove('bump'); void ahmadNum.offsetWidth; ahmadNum.classList.add('bump');
      }

      const yLead = score.yasin > score.ahmadreza;
      const aLead = score.ahmadreza > score.yasin;
      const tie = score.yasin === score.ahmadreza && score.yasin > 0;
      yasinCard.classList.toggle('leading', yLead);
      ahmadCard.classList.toggle('leading', aLead);
      yasinCrown.textContent = yLead ? '👑 پیشتاز مسابقه!' : (tie ? '🤝 شانه به شانه!' : '');
      ahmadCrown.textContent = aLead ? '👑 پیشتاز مسابقه!' : (tie ? '🤝 شانه به شانه!' : '');
      undoBtn.disabled = score.history.length === 0;

      if (customLog) {
        logEl.textContent = customLog;
      } else if (score.history.length) {
        const last = score.history[score.history.length - 1];
        const whoLabel = last.who === 'yasin' ? 'یاسین' : 'احمدرضا';
        logEl.textContent = `آخرین امتیاز: ${whoLabel} (+${fa(last.delta || 1)} • ${last.reason || 'رای بابا'})`;
      } else {
        logEl.textContent = 'آمادهٔ شروع! هر وقت امتیاز گرفتید، بابا دکمه رو بزنه ⚖️';
      }

      const connected = isLiveConnected();
      liveBadge.className = 'ex-badge' + (connected ? ' live' : '');
      liveBadge.textContent = connected ? '🟢 همگام‌سازی زنده فعال' : (window.LiveSync ? '📡 آمادهٔ اتصال زنده' : '📺 تابلوی زندهٔ دوئل');
    }

    function awardPoint(who, reason, anchorEl) {
      if (who === 'yasin') score.yasin += 1;
      else score.ahmadreza += 1;
      score.history.push({ who, delta: 1, reason: reason || 'رای بابا', ts: Date.now() });
      if (score.history.length > 30) score.history.shift();
      persistScore();
      renderScoreboard(who);
      broadcastScore(reason);
      kit.sound('win');
      kit.confetti(55);
      if (who === 'yasin') kit.xp(5, anchorEl || yasinNum);
      kit.toast(who === 'yasin' ? '🏅 +۱ امتیاز خفن برای یاسین!' : '🏅 +۱ امتیاز برای احمدرضا!');
    }

    function applyRemoteScore(d) {
      if (!d || typeof d.yasin !== 'number' || typeof d.ahmadreza !== 'number') return;
      if (d.yasin === score.yasin && d.ahmadreza === score.ahmadreza) return;
      const bumped = d.yasin > score.yasin ? 'yasin' : (d.ahmadreza > score.ahmadreza ? 'ahmadreza' : null);
      score.yasin = Math.max(0, d.yasin);
      score.ahmadreza = Math.max(0, d.ahmadreza);
      persistScore();
      renderScoreboard(bumped, '📡 امتیاز از دستگاهِ همگام‌سازی‌شده به‌روز شد!');
      if (bumped) kit.sound('pop');
    }

    kit.listen(document, 'live:duel-score', (e) => applyRemoteScore(e.detail));
    kit.listen(document, 'livesync:duel', (e) => applyRemoteScore(e.detail));
    kit.listen(document, 'livesync:status', () => renderScoreboard());
    if (window.LiveSync && typeof window.LiveSync.on === 'function') {
      try {
        const off = window.LiveSync.on((ev) => {
          if (!ev) return;
          if (ev.type === 'scores' || ev.type === 'state' || ev.type === 'status') {
            const st = window.LiveSync.getState();
            if (st) applyRemoteScore({ yasin: st.yasinScore, ahmadreza: st.ahmadScore });
            renderScoreboard();
          }
        });
        if (typeof off === 'function') kit.onCleanup(off);
      } catch (e) { }
    }
    kit.listen(window, 'storage', (e) => {
      if (e.key === 'yasinAI.v2' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          const remote = parsed && parsed.data && parsed.data[STORE_KEY];
          if (remote) applyRemoteScore(remote);
        } catch (err) { }
      }
    });

    /* ---------- Trophy Celebration Modal ---------- */
    let activeModal = null;
    function closeTrophyModal() {
      if (activeModal) { activeModal.remove(); activeModal = null; }
    }
    kit.onCleanup(closeTrophyModal);

    function openTrophyModal() {
      closeTrophyModal();
      kit.sound('win');
      kit.confetti(190);
      const y = score.yasin, a = score.ahmadreza;
      let title, subtitle, trophyEmoji;
      if (y === 0 && a === 0) {
        trophyEmoji = '🎬';
        title = 'هنوز مسابقه گرم نشده!';
        subtitle = 'حداقل یه راند بازی کنید تا بابا اولین امتیازها رو بده، بعد جشن قهرمانی بگیریم!';
      } else if (y > a) {
        trophyEmoji = '🏆';
        title = 'قهرمان دوئل خانوادگی: یاسین! 🔥';
        subtitle = `یاسین با نتیجهٔ ${fa(y)} در برابر ${fa(a)} و با تایید داور رسمی (بابا) برندهٔ بزرگ امروز شد! دمت گرم مهندس!`;
        kit.xp(20);
      } else if (a > y) {
        trophyEmoji = '🏆';
        title = 'قهرمان این دور: احمدرضا! ⚡';
        subtitle = `احمدرضا با نتیجهٔ ${fa(a)} در برابر ${fa(y)} جلو افتاد — یاسین، وقت انتقام توی راند بعدیه!`;
      } else {
        trophyEmoji = '🤝';
        title = 'مساوی افسانه‌ای! هر دو قهرمانید! 🌟';
        subtitle = `چه رقابت نفس‌گیری! نتیجه دقیقاً ${fa(y)} بر ${fa(a)} مساوی شد — بابا می‌تونه یه راند طلایی نهایی بذاره!`;
        kit.xp(10);
      }

      const backdrop = h('div', {
        class: 'ex-modal-backdrop',
        onclick: (e) => { if (e.target === backdrop) closeTrophyModal(); }
      },
        h('div', { class: 'ex-modal' },
          h('span', { class: 'ex-modal-trophy' }, trophyEmoji),
          kit.mascot({ size: 84, mood: 'love', wave: true }),
          h('h2', {}, title),
          h('p', { class: 'muted' }, subtitle),
          h('div', { class: 'note good center', html: `⚖️ نتیجهٔ رسمی با تایید بابا: <b>یاسین ${fa(y)}</b> — <b>احمدرضا ${fa(a)}</b>` }),
          h('div', { class: 'row center', style: 'margin-top:16px' },
            btn('🎉 هورا! ادامهٔ مسابقه', () => closeTrophyModal(), 'primary big'),
            btn('🔄 مسابقهٔ جدید از صفر', () => {
              score = { yasin: 0, ahmadreza: 0, history: [] };
              persistScore();
              renderScoreboard(null, 'مسابقهٔ جدید از صفر شروع شد! 🔥');
              broadcastScore('reset');
              closeTrophyModal();
            }, 'ghost'))));
      activeModal = backdrop;
      document.body.appendChild(backdrop);
    }

    /* ---------- Mode Tabs & Stage ---------- */
    const MODES = [
      { id: 'binary', label: '⚡ راند ۱: سرعت باینری' },
      { id: 'detective', label: '🕵️ راند ۲: کارآگاه هوش مصنوعی' },
      { id: 'prompt', label: '🎨 راند ۳: چالش خلاقیت و پرامپت' }
    ];
    let currentMode = 'binary';
    let modeCleanup = null;

    const tabsWrap = h('div', { class: 'ex-tabs' });
    const tabBtns = {};
    const panel = h('section', { class: 'ex-panel' });

    MODES.forEach((m) => {
      const b = h('button', {
        type: 'button', class: 'ex-tab',
        onclick: () => { kit.sound('click'); setMode(m.id); }
      }, m.label);
      tabBtns[m.id] = b;
      tabsWrap.append(b);
    });

    function clearModeCleanup() {
      if (typeof modeCleanup === 'function') {
        try { modeCleanup(); } catch (e) { }
        modeCleanup = null;
      }
    }
    kit.onCleanup(clearModeCleanup);

    function setMode(id) {
      clearModeCleanup();
      currentMode = id;
      MODES.forEach((m) => tabBtns[m.id].classList.toggle('active', m.id === id));
      panel.innerHTML = '';
      if (id === 'binary') renderBinaryRound(panel);
      else if (id === 'detective') renderDetectiveRound(panel);
      else renderPromptRound(panel);
    }

    /* ---------- MODE 1: Binary Speed Challenge ---------- */
    function renderBinaryRound(container) {
      const DIFFS = [
        { id: 'easy', label: 'آسون (۱ تا ۱۵ — ۴ چراغ)', bits: 4, max: 15 },
        { id: 'med', label: 'متوسط (۱ تا ۶۳ — ۶ چراغ)', bits: 6, max: 63 },
        { id: 'pro', label: 'حرفه‌ای (۱ تا ۲۵۵ — ۸ چراغ)', bits: 8, max: 255 }
      ];
      let diff = DIFFS[1];
      let target = 0;
      let bitStates = [];
      let solved = false;
      let secondsLeft = 20;
      let timerId = null;

      function stopTimer() {
        if (timerId) { clearInterval(timerId); timerId = null; }
      }
      modeCleanup = stopTimer;

      const diffRow = h('div', { class: 'ex-diff-row' });
      const diffBtns = {};
      DIFFS.forEach((d) => {
        const b = h('button', {
          type: 'button', class: 'ex-diff-btn' + (d === diff ? ' active' : ''),
          onclick: () => {
            kit.sound('click');
            diff = d;
            DIFFS.forEach((x) => diffBtns[x.id].classList.toggle('active', x === diff));
            newRound();
          }
        }, d.label);
        diffBtns[d.id] = b;
        diffRow.append(b);
      });

      const targetValEl = h('div', { class: 'ex-target-val' });
      const hintBox = h('div', { class: 'small muted', style: 'min-height:22px;font-weight:700' });
      const timerValEl = h('div', { class: 'ex-timer-val' }, fa(20) + ' ثانیه');
      const timerFillEl = h('div', { class: 'ex-timer-fill' });
      const timerToggleBtn = btn('▶ شروع تایمر ۲۰ ثانیه', () => toggleTimer(), 'primary small');
      const timerResetBtn = btn('↺ ریست', () => resetTimer(), 'ghost small');

      const bulbsWrap = h('div', { class: 'ex-bulbs' });
      const eqMathEl = h('div', { class: 'ex-eq-math' });
      const eqDiffPill = h('span', { class: 'pill' });
      const winSlot = h('div');

      function updateTimerUI() {
        timerValEl.textContent = fa(secondsLeft) + ' ثانیه';
        const urgent = secondsLeft <= 5 && secondsLeft > 0;
        timerValEl.classList.toggle('urgent', urgent || secondsLeft === 0);
        timerFillEl.classList.toggle('urgent', urgent || secondsLeft === 0);
        timerFillEl.style.width = (secondsLeft / 20) * 100 + '%';
        timerToggleBtn.textContent = timerId ? '⏸ توقف تایمر' : (secondsLeft === 0 ? '▶ دوباره ۲۰ ثانیه' : '▶ شروع تایمر ۲۰ ثانیه');
      }

      function resetTimer() {
        stopTimer();
        secondsLeft = 20;
        updateTimerUI();
      }

      function toggleTimer() {
        if (timerId) {
          stopTimer();
          updateTimerUI();
          return;
        }
        if (secondsLeft <= 0) secondsLeft = 20;
        updateTimerUI();
        timerId = kit.interval(() => {
          secondsLeft--;
          if (secondsLeft > 0 && secondsLeft <= 5) kit.sound('tick');
          if (secondsLeft <= 0) {
            secondsLeft = 0;
            stopTimer();
            kit.sound('bad');
            kit.toast('⏰ وقت ۲۰ ثانیه تموم شد! بابا داوری می‌کنه!');
          }
          updateTimerUI();
        }, 1000);
        updateTimerUI();
      }

      function weightsForDiff() {
        const all = [128, 64, 32, 16, 8, 4, 2, 1];
        return all.slice(8 - diff.bits);
      }

      function currentSum() {
        const ws = weightsForDiff();
        let s = 0;
        for (let i = 0; i < ws.length; i++) if (bitStates[i]) s += ws[i];
        return s;
      }

      function renderBulbs() {
        const ws = weightsForDiff();
        bulbsWrap.innerHTML = '';
        ws.forEach((w, idx) => {
          const on = !!bitStates[idx];
          const b = h('button', {
            type: 'button',
            class: 'ex-bulb' + (on ? ' on' : ''),
            'aria-pressed': on ? 'true' : 'false',
            onclick: () => {
              bitStates[idx] = !bitStates[idx];
              kit.sound(bitStates[idx] ? 'pop' : 'click');
              renderBulbs();
              updateEquation();
            }
          },
            h('span', { class: 'ex-bulb-w' }, fa(w)),
            h('span', { class: 'ex-bulb-orb' }, on ? '💡' : '⚫'),
            h('span', { class: 'ex-bulb-bit' }, on ? fa(1) : fa(0)));
          bulbsWrap.append(b);
        });
      }

      function updateEquation() {
        const ws = weightsForDiff();
        const active = [];
        let sum = 0;
        for (let i = 0; i < ws.length; i++) {
          if (bitStates[i]) { active.push(fa(ws[i])); sum += ws[i]; }
        }
        eqMathEl.textContent = (active.length ? active.join(' + ') : fa(0)) + ' = ' + fa(sum);

        if (sum === target) {
          eqDiffPill.className = 'pill good';
          eqDiffPill.textContent = '🎯 دقیقاً مساوی عدد هدف!';
          if (!solved) {
            solved = true;
            stopTimer();
            updateTimerUI();
            kit.sound('win');
            kit.confetti(95);
            kit.xp(10, targetValEl);
            showWinBanner();
          }
        } else if (sum < target) {
          eqDiffPill.className = 'pill';
          eqDiffPill.textContent = `هنوز ${fa(target - sum)} تا کم داری ⬆️`;
        } else {
          eqDiffPill.className = 'pill bad';
          eqDiffPill.textContent = `${fa(sum - target)} تا بیشتر شد! ⬇️`;
        }
      }

      function showWinBanner() {
        winSlot.innerHTML = '';
        winSlot.append(
          h('div', { class: 'ex-win-banner pop-in' },
            h('h3', {}, `🎯 دقیقاً درست شد! (${fa(target)}) — بابا امتیاز رو بده!`),
            h('div', { class: 'row center' },
              btn('🏅 +۱ یاسین', (e) => { awardPoint('yasin', `سرعت باینری (${fa(target)})`, e.currentTarget); newRound(); }, 'good'),
              btn('🏅 +۱ احمدرضا', (e) => { awardPoint('ahmadreza', `سرعت باینری (${fa(target)})`, e.currentTarget); newRound(); }, 'primary'),
              btn('عدد بعدی 🎲', () => newRound(), 'ghost'))));
      }

      function newRound() {
        stopTimer();
        solved = false;
        winSlot.innerHTML = '';
        hintBox.textContent = '';
        const prev = target;
        let next = kit.randInt(1, diff.max);
        if (next === prev && diff.max > 2) next = (next % diff.max) + 1;
        target = next;
        bitStates = new Array(diff.bits).fill(false);
        targetValEl.textContent = fa(target);
        secondsLeft = 20;
        updateTimerUI();
        renderBulbs();
        updateEquation();
      }

      container.append(
        kit.say('ببینیم کی سریع‌تر چراغ‌های صفر و یک رو روشن می‌کنه تا دقیقاً به عدد هدف برسه! هر وقت درست شد، <b>بابا</b> امتیاز راند رو می‌ده!', { who: 'ahmadreza' }),
        diffRow,
        h('div', { class: 'ex-target-bar' },
          h('div', { class: 'ex-target-card' },
            h('small', {}, '🎯 عدد هدفی که باید با چراغ‌ها بسازی:'),
            targetValEl,
            hintBox),
          h('div', { class: 'ex-timer-card' },
            h('div', { class: 'ex-timer-head' },
              h('span', { class: 'small muted', style: 'font-weight:800' }, '⏱️ تایمر اختیاری سرعت'),
              timerValEl),
            h('div', { class: 'ex-timer-track' }, timerFillEl),
            h('div', { class: 'row' }, timerToggleBtn, timerResetBtn))),
        bulbsWrap,
        h('div', { class: 'ex-eq-box' }, eqMathEl, eqDiffPill),
        winSlot,
        h('div', { class: 'row center', style: 'margin-top:14px' },
          btn('🎲 عدد جدید', () => { kit.sound('whoosh'); newRound(); }, 'primary'),
          btn('🌑 خاموش کردن همه', () => {
            bitStates = new Array(diff.bits).fill(false);
            solved = false; winSlot.innerHTML = '';
            renderBulbs(); updateEquation();
          }, 'ghost'),
          btn('💡 راهنمای اولین چراغ', () => {
            const ws = weightsForDiff();
            const biggest = ws.find((w) => w <= target);
            hintBox.textContent = biggest ? `💡 نکته: بزرگ‌ترین چراغِ کمتر یا مساوی ${fa(target)}، چراغِ ${fa(biggest)} هست!` : '';
          }, 'ghost small')));

      newRound();
    }

    /* ---------- MODE 2: AI Detective Quiz Deck (18 Questions) ---------- */
    function renderDetectiveRound(container) {
      let deck = shuffle(DETECTIVE_QUESTIONS);
      let idx = 0;

      const cardSlot = h('div');

      function renderQuestion() {
        const q = deck[idx];
        let answered = false;
        cardSlot.innerHTML = '';

        const fb = h('div');
        const optsWrap = h('div', { class: 'ex-q-opts' });
        const optBtns = [];

        q.options.forEach((optText, oi) => {
          const b = h('button', {
            type: 'button',
            class: 'ex-q-opt',
            onclick: () => {
              if (answered) return;
              answered = true;
              const isRight = oi === q.answer;
              optBtns.forEach((ob, k) => {
                if (k === q.answer) ob.classList.add('right');
                else if (k === oi && !isRight) ob.classList.add('wrong');
                else ob.classList.add('dim');
              });
              if (isRight) {
                kit.sound('good');
                kit.confetti(40);
                kit.xp(10, b);
                fb.className = 'ex-q-fb good pop-in';
                fb.innerHTML = `✅ <b>ایول! دقیقاً درست زدی!</b> — ${q.comment}`;
              } else {
                kit.sound('bad');
                b.classList.add('shake');
                kit.timeout(() => b.classList.remove('shake'), 450);
                fb.className = 'ex-q-fb bad pop-in';
                fb.innerHTML = `🤔 <b>نزدیک بود!</b> جواب درست «<b>${q.options[q.answer]}</b>» بود — ${q.comment}`;
              }
            }
          }, `${fa(oi + 1)}. ${optText}`);
          optBtns.push(b);
          optsWrap.append(b);
        });

        const nextQuestion = () => {
          idx++;
          if (idx >= deck.length) {
            deck = shuffle(DETECTIVE_QUESTIONS);
            idx = 0;
            kit.toast('🎉 کل ۱۸ سوال رو دوره کردیم — کارت‌ها دوباره بر خوردن!');
          }
          kit.sound('whoosh');
          renderQuestion();
        };

        const card = h('div', { class: 'ex-q-card pop-in' },
          h('div', { class: 'ex-q-meta' },
            h('span', { class: 'ex-badge' }, q.topic),
            h('span', { class: 'pill' }, `سوال ${fa(idx + 1)} از ${fa(deck.length)}`)),
          h('div', { class: 'ex-q-text' }, q.q),
          optsWrap,
          fb,
          h('hr', { class: 'divider' }),
          h('div', { class: 'row', style: 'justify-content:space-between' },
            h('div', { class: 'row' },
              btn('🏅 +۱ یاسین', (e) => awardPoint('yasin', 'کارآگاه هوش مصنوعی', e.currentTarget), 'good small'),
              btn('🏅 +۱ احمدرضا', (e) => awardPoint('ahmadreza', 'کارآگاه هوش مصنوعی', e.currentTarget), 'primary small')),
            h('div', { class: 'row' },
              btn('🔀 بر زدن دوباره', () => { deck = shuffle(DETECTIVE_QUESTIONS); idx = 0; renderQuestion(); kit.toast('سوال‌ها از نو بر خوردن 🔀'); }, 'ghost small'),
              btn('سوال بعدی 🎲', nextQuestion, 'primary'))));

        cardSlot.append(card);
      }

      container.append(
        kit.say('وقت آزمایشِ کارآگاه هوش مصنوعیه! ۱۸ تا سوال سرعتی و چالشی از کل درس‌ها داریم — هر کی زودتر و دقیق‌تر جواب داد، <b>بابا</b> امتیازش رو بزنه!', { who: 'ahmadreza' }),
        cardSlot);

      renderQuestion();
    }

    /* ---------- MODE 3: Creative Prompt Challenge (10 Iranian/Sci-Fi Scenarios) ---------- */
    function renderPromptRound(container) {
      let deck = PROMPT_CHALLENGES.slice();
      let idx = 0;
      let rubric = { creativity: 0, details: 0, fun: 0 };

      const stageSlot = h('div');

      function renderChallenge() {
        const ch = deck[idx];
        rubric = { creativity: 0, details: 0, fun: 0 };
        stageSlot.innerHTML = '';

        const totalRubricEl = h('span', { class: 'pill' }, `جمع داوری بابا: ${fa(0)} از ${fa(9)} ⭐`);
        const ideaInput = h('textarea', {
          placeholder: 'اختیاری: احمدرضا می‌تونه ایده و پرامپتی که یاسین می‌گه رو اینجا تایپ کنه تا مستقیم کپی کنیم توی Gemini یا Google Flow!'
        });

        function makeRubricCard(key, title, desc) {
          const starsWrap = h('div', { class: 'ex-rubric-stars' });
          const starBtns = [];
          for (let s = 1; s <= 3; s++) {
            const sb = h('button', {
              type: 'button',
              class: 'ex-star-btn',
              title: `${fa(s)} ستاره`,
              onclick: () => {
                rubric[key] = s;
                kit.sound('pop');
                starBtns.forEach((b, k) => b.classList.toggle('on', k < s));
                const sum = rubric.creativity + rubric.details + rubric.fun;
                totalRubricEl.textContent = `جمع داوری بابا: ${fa(sum)} از ${fa(9)} ⭐`;
              }
            }, '⭐');
            starBtns.push(sb);
            starsWrap.append(sb);
          }
          return h('div', { class: 'ex-rubric-card' },
            h('strong', {}, title),
            h('span', { class: 'small muted' }, desc),
            starsWrap);
        }

        const copyPromptBtn = btn('📋 کپی پرامپت برای تست توی Gemini / Flow', () => {
          const typed = ideaInput.value.trim();
          const finalText = typed
            ? `چالش خلاقیت: ${ch.text}\n\nپرامپت پیشنهادی:\n${typed}`
            : `برای این ایده یک تصویر/ویدیوی سینمایی، شاد و پرجزئیات بساز:\n${ch.text}`;
          kit.copy(finalText, 'پرامپت کپی شد! بزن توی Gemini یا Google Flow تستش کن ✨');
          kit.sound('magic');
        }, 'primary');

        const nextBtn = btn('🎲 چالش بعدی', () => {
          idx = (idx + 1) % deck.length;
          kit.sound('whoosh');
          renderChallenge();
        }, 'ghost');

        const shuffleBtn = btn('🔀 چالش تصادفی', () => {
          const next = kit.randInt(0, deck.length - 1);
          idx = next === idx ? (idx + 1) % deck.length : next;
          kit.sound('whoosh');
          renderChallenge();
        }, 'ghost small');

        stageSlot.append(
          h('div', { class: 'ex-prompt-stage pop-in' },
            h('div', { class: 'row center', style: 'margin-bottom:8px' },
              h('span', { class: 'ex-badge' }, `چالش ${fa(idx + 1)} از ${fa(deck.length)}`),
              h('span', { class: 'ex-badge' }, ch.tag)),
            h('span', { class: 'ex-prompt-emoji' }, ch.emoji),
            h('p', { class: 'ex-prompt-text' }, ch.text)),

          h('div', { class: 'ex-box' },
            h('div', { class: 'row', style: 'justify-content:space-between;margin-bottom:6px' },
              h('strong', {}, '⚖️ معیار داوری بابا (روی ستاره‌ها کلیک کن!):'),
              totalRubricEl),
            h('div', { class: 'ex-rubric-grid' },
              makeRubricCard('creativity', '💡 خلاقیت', 'ایده چقدر تازه و شگفت‌انگیزه؟'),
              makeRubricCard('details', '🎯 جزئیات واضح', 'رنگ، مکان، زاویه و حسش رو گفت؟'),
              makeRubricCard('fun', '😂 بامزگی و هیجان', 'چقدر باعث خنده و ذوق شد؟')),
            h('div', { style: 'margin-top:12px' },
              h('label', { style: 'display:block;font-weight:800;margin-bottom:6px;font-size:.9rem' }, '✍️ یادداشت سریع پرامپت (اختیاری):'),
              ideaInput),
            h('div', { class: 'row', style: 'margin-top:12px;justify-content:space-between' },
              h('div', { class: 'row' }, copyPromptBtn),
              h('div', { class: 'row' }, shuffleBtn, nextBtn)),
            h('hr', { class: 'divider' }),
            h('div', { class: 'row center' },
              h('span', { class: 'small muted', style: 'font-weight:800' }, 'رای نهایی بابا برای این چالش:'),
              btn('🏅 +۱ یاسین', (e) => awardPoint('yasin', 'چالش خلاقیت پرامپت', e.currentTarget), 'good'),
              btn('🏅 +۱ احمدرضا', (e) => awardPoint('ahmadreza', 'چالش خلاقیت پرامپت', e.currentTarget), 'primary'))));
      }

      container.append(
        kit.say('این راند مالِ تخیل و مهندسی پرامپته! هم یاسین و هم احمدرضا برای این سوژه یه پرامپت خفن می‌سازن و <b>بابا</b> با ۳ تا معیار برنده رو انتخاب می‌کنه!', { who: 'ahmadreza' }),
        stageSlot);

      renderChallenge();
    }

    renderScoreboard();
    wrap.append(hero, scoreboard, tabsWrap, panel);
    app.append(wrap);
    setMode('binary');
  };

  /* =========================================================
     PART 2: App.secretRenderer (#/secret & #/secret/<payload>)
     ========================================================= */
  App.secretRenderer = function (app, kit, payload) {
    injectStyles();
    const { h, fa, btn } = kit;
    document.title = '✉️ نامهٔ مخفی باینری • آکادمی یاسین';

    const cleanUrlPayload = extractSecretPayload(payload || '');
    let activeTab = cleanUrlPayload ? 'decode' : 'encode';
    let currentDecodePayload = cleanUrlPayload || encodeSecret(SECRET_MISSIONS[0].from, SECRET_MISSIONS[0].msg);
    let composeState = {
      from: 'مأمور یاسین 🕵️',
      msg: 'SALAM BABA',
      secretOnly: false
    };

    let tabCleanup = null;
    function clearTabCleanup() {
      if (typeof tabCleanup === 'function') {
        try { tabCleanup(); } catch (e) { }
        tabCleanup = null;
      }
    }
    kit.onCleanup(clearTabCleanup);

    const wrap = h('div', { class: 'ex-wrap pop-in' });

    const hero = h('section', { class: 'ex-hero' },
      h('div', {},
        h('div', { class: 'row', style: 'margin-bottom:6px' },
          h('span', { class: 'ex-badge' }, '💡 رمزنگاری واقعی UTF-8 باینری'),
          h('span', { class: 'ex-badge' }, '🔗 لینک قابل اشتراک بدون سرور')),
        h('h1', {}, '✉️ نامهٔ مخفی باینری با چراغ‌های صفر و یک!'),
        h('p', {}, 'پیام فارسی یا انگلیسیت رو به ردیف چراغ‌های ۰ و ۱ تبدیل کن، لینکش رو بفرست برای بابا یا داداش تا لامپ به لامپ رمزگشایی کنن!')),
      h('div', { class: 'row' },
        h('a', { class: 'btn ghost small', href: '#/' }, '🗺️ مسیر یادگیری'),
        h('a', { class: 'btn ghost small', href: '#/duel' }, '🏆 دوئل با بابا')));

    const tabsWrap = h('div', { class: 'ex-tabs' });
    const encodeTabBtn = h('button', {
      type: 'button', class: 'ex-tab',
      onclick: () => { kit.sound('click'); setTab('encode'); }
    }, '✍️ نوشتن نامهٔ مخفی و تبدیل به لامپ‌ها');
    const decodeTabBtn = h('button', {
      type: 'button', class: 'ex-tab',
      onclick: () => { kit.sound('click'); setTab('decode'); }
    }, '🔍 باز کردن و رمزگشایی نامهٔ مخفی');
    tabsWrap.append(encodeTabBtn, decodeTabBtn);

    const panel = h('section', { class: 'ex-panel' });

    function setTab(tab) {
      clearTabCleanup();
      activeTab = tab;
      encodeTabBtn.classList.toggle('active', tab === 'encode');
      decodeTabBtn.classList.toggle('active', tab === 'decode');
      panel.innerHTML = '';
      if (tab === 'encode') renderEncodeTab(panel);
      else renderDecodeTab(panel);
    }

    /* ---------- Shared Lamp Row Builder ---------- */
    function buildLampBoardHeader() {
      const weights = [128, 64, 32, 16, 8, 4, 2, 1];
      return h('div', { class: 'ex-lamp-head' },
        h('span', {}, 'کاراکتر'),
        h('div', { class: 'ex-lamp-weights' }, weights.map((w) => h('span', {}, fa(w)))),
        h('span', { style: 'text-align:left' }, 'کد عددی و بیت‌ها'));
    }

    function buildByteRow(row, opts = {}) {
      const hideChar = !!opts.hideChar;
      const charTitle = hideChar
        ? '🔒 ؟'
        : (row.char === ' ' ? '␣' : row.char);
      const subLabel = row.byteTotal > 1
        ? `بایت ${fa(row.byteIndex + 1)}/${fa(row.byteTotal)}`
        : (hideChar ? 'مخفی' : '۱ بایت');

      const charPill = h('div', { class: 'ex-char-pill' },
        h('span', {}, charTitle),
        h('small', {}, subLabel));

      const leds = h('div', { class: 'ex-leds' },
        row.bits.map((bit, bi) => {
          const w = [128, 64, 32, 16, 8, 4, 2, 1][bi];
          return h('span', {
            class: 'ex-led' + (bit ? ' on' : ''),
            title: `چراغ ${fa(w)}: ${bit ? 'روشن (۱)' : 'خاموش (۰)'}`
          }, bit ? fa(1) : fa(0));
        }));

      const meta = h('div', { class: 'ex-byte-meta' },
        h('span', {}, hideChar ? 'کد: 🔒' : `کد: ${fa(row.byte)}`),
        h('span', { class: 'mono' }, row.bits.join('')));

      const rowEl = h('div', {
        class: 'ex-byte-row',
        title: 'کلیک کن تا جمع چراغ‌های این ردیف رو ببینی',
        onclick: () => {
          kit.sound('beep');
          if (opts.onRowClick) opts.onRowClick(row);
        }
      }, charPill, leds, meta);

      return { rowEl, charPill, meta };
    }

    /* ---------- TAB A: Encoder ---------- */
    function renderEncodeTab(container) {
      const fromInput = h('input', {
        type: 'text', maxlength: '28', value: composeState.from,
        placeholder: 'مثلاً: مأمور یاسین 🕵️',
        oninput: () => { composeState.from = fromInput.value; updateLinkPreview(); }
      });

      const countLabel = h('span', { class: 'small muted' });
      const msgInput = h('input', {
        type: 'text', maxlength: '40', value: composeState.msg,
        placeholder: 'پیام مخفی (فارسی یا انگلیسی — مثلاً SALAM BABA)',
        oninput: () => {
          composeState.msg = msgInput.value.slice(0, 40);
          renderVisualizer();
          updateLinkPreview();
        }
      });

      const STARTERS = ['SALAM BABA', 'YASIN PRO', 'سلام داداش!', 'پیتزا میخوای؟ 🍕'];
      const chipsWrap = h('div', { class: 'ex-chips' },
        STARTERS.map((text) => h('button', {
          type: 'button', class: 'ex-chip',
          onclick: () => {
            kit.sound('pop');
            composeState.msg = text;
            msgInput.value = text;
            renderVisualizer();
            updateLinkPreview();
          }
        }, text)));

      const modeToggleBtn = btn('', () => {
        composeState.secretOnly = !composeState.secretOnly;
        kit.sound('magic');
        updateToggleText();
        renderVisualizer();
      }, 'ghost small');

      function updateToggleText() {
        modeToggleBtn.textContent = composeState.secretOnly
          ? '👁️ نمایش همراه با حروف'
          : '🔒 نمایش فقط لامپ‌ها (حالت رمز واقعی)';
      }

      const rowMathBanner = h('div', { class: 'note', style: 'margin:8px 0 0' },
        '💡 روی هر ردیفِ لامپ کلیک کن تا جمعِ توان‌های ۲ (۱۲۸ تا ۱) رو دقیق ببینی!');
      const boardWrap = h('div', { class: 'ex-lamp-board' });
      const statsPill = h('span', { class: 'pill' });
      const linkBox = h('div', { class: 'ex-link-box mono', style: 'display:none' });

      function renderVisualizer() {
        const txt = composeState.msg;
        const chars = Array.from(txt);
        countLabel.textContent = `${fa(chars.length)} از ${fa(40)} کاراکتر`;
        const rows = textToByteRows(txt);
        statsPill.textContent = `${fa(rows.length)} بایت = ${fa(rows.length * 8)} چراغ`;

        boardWrap.innerHTML = '';
        boardWrap.append(buildLampBoardHeader());
        if (!rows.length) {
          boardWrap.append(h('div', { class: 'center muted', style: 'padding:22px 10px;font-weight:700' },
            'یه پیام بالا بنویس یا یکی از دکمه‌های آماده رو بزن تا چراغ‌های باینری روشن بشن! 💡'));
          return;
        }
        rows.forEach((r) => {
          const built = buildByteRow(r, {
            hideChar: composeState.secretOnly,
            onRowClick: (clicked) => {
              const charDesc = composeState.secretOnly ? '🔒 (مخفی)' : (clicked.char === ' ' ? 'فاصله (Space)' : `«${escHtml(clicked.char)}»`);
              rowMathBanner.innerHTML = `⚡ ردیف ${charDesc}: <b>${byteMathString(clicked.byte, fa)}</b> <span class="mono">(${clicked.bits.join('')})</span>`;
            }
          });
          boardWrap.append(built.rowEl);
        });
      }

      function updateLinkPreview() {
        const cleanMsg = composeState.msg.trim();
        if (!cleanMsg) { linkBox.style.display = 'none'; return; }
        const code = encodeSecret(composeState.from, cleanMsg);
        linkBox.textContent = buildSecretUrl(code);
      }

      const copyLinkBtn = btn('🔗 ساخت و کپی لینک نامهٔ مخفی!', () => {
        const cleanMsg = composeState.msg.trim();
        if (!cleanMsg) {
          kit.sound('bad');
          kit.toast('اول یه پیام مخفی بنویس مأمور! ✍️');
          msgInput.focus();
          return;
        }
        const code = encodeSecret(composeState.from, cleanMsg);
        const url = buildSecretUrl(code);
        linkBox.textContent = url;
        linkBox.style.display = 'block';
        kit.sound('magic');
        kit.copy(url, 'لینک نامهٔ مخفی کپی شد! بفرست برای بابا یا داداش 🔗✨');
      }, 'primary big');

      const previewBtn = btn('👀 پیش‌نمایش دقیقاً همون‌طوری که گیرنده می‌بینه', () => {
        const cleanMsg = composeState.msg.trim();
        if (!cleanMsg) {
          kit.sound('bad');
          kit.toast('اول یه پیام مخفی بنویس تا پیش‌نمایشش رو ببینی!');
          return;
        }
        currentDecodePayload = encodeSecret(composeState.from, cleanMsg);
        kit.sound('whoosh');
        setTab('decode');
      }, 'good');

      updateToggleText();
      renderVisualizer();
      updateLinkPreview();

      container.append(
        kit.say('هر حرفی که می‌نویسی، توی حافظهٔ کامپیوتر تبدیل می‌شه به ردیف ۸تایی از چراغ‌های صفر و یک! حروف انگلیسی <b>۱ بایت</b> و حروف فارسی (UTF-8) <b>۲ بایت</b> می‌شن — امتحان کن و ببین!', { who: 'ahmadreza' }),
        h('div', { class: 'ex-box' },
          h('div', { class: 'ex-field-grid' },
            h('div', { class: 'ex-field' },
              h('label', {}, h('span', {}, '🕵️ اسم مأمور (فرستنده)')),
              fromInput),
            h('div', { class: 'ex-field' },
              h('label', {}, h('span', {}, '🔐 پیام مخفی تو (فارسی یا انگلیسی)'), countLabel),
              msgInput)),
          h('div', { class: 'small muted', style: 'margin-top:10px;font-weight:800' }, '⚡ پیام‌های آمادهٔ سریع:'),
          chipsWrap,
          h('div', { class: 'row', style: 'margin-top:10px' }, copyLinkBtn, previewBtn),
          linkBox),
        h('div', { class: 'row', style: 'justify-content:space-between;margin:14px 0 8px' },
          h('div', { class: 'row' },
            h('strong', {}, '💡 نمایشگر زندهٔ لامپ‌های باینری'),
            statsPill),
          modeToggleBtn),
        boardWrap,
        rowMathBanner);
    }

    /* ---------- TAB B: Decoder + Built-in Missions + Engineering Challenge ---------- */
    function renderDecodeTab(container) {
      let decodeTimerIds = [];
      let decoding = false;
      let revealedSet = new Set();

      function stopDecodeAnim() {
        decoding = false;
        decodeTimerIds.forEach((id) => clearTimeout(id));
        decodeTimerIds = [];
      }
      tabCleanup = stopDecodeAnim;

      const envelopeSlot = h('div');

      /* 3 Built-in Missions */
      const missionCards = {};
      const missionGrid = h('div', { class: 'ex-mission-grid' },
        SECRET_MISSIONS.map((m) => {
          const code = encodeSecret(m.from, m.msg);
          const card = h('button', {
            type: 'button',
            class: 'ex-mission-card',
            onclick: () => {
              kit.sound('pop');
              currentDecodePayload = code;
              renderEnvelope(code);
              highlightMissions();
            }
          },
            h('strong', {}, '💌 ' + m.title),
            h('span', { class: 'small muted' }, 'از طرف: ' + m.from),
            h('span', { class: 'ex-badge', style: 'align-self:flex-start;margin-top:4px;font-size:.76rem' }, m.badge));
          missionCards[code] = card;
          return card;
        }));

      function highlightMissions() {
        Object.keys(missionCards).forEach((c) => {
          missionCards[c].classList.toggle('active', c === currentDecodePayload);
        });
      }

      /* Manual Paste Box */
      const pasteInput = h('input', {
        type: 'text',
        placeholder: 'لینک کامل نامهٔ مخفی (#/secret/...) یا کدش رو اینجا پیست کن...'
      });
      const openPasteBtn = btn('🔓 باز کردن این لینک/کد', () => {
        const raw = pasteInput.value.trim();
        const dec = decodeSecret(raw);
        if (!dec) {
          kit.sound('bad');
          kit.toast('این لینک یا کد معتبر نبود — مطمئن شو کامل کپی شده! 🔍');
          return;
        }
        currentDecodePayload = extractSecretPayload(raw);
        kit.sound('magic');
        renderEnvelope(currentDecodePayload);
        highlightMissions();
        kit.toast('📩 نامهٔ مخفی بارگذاری شد! حالا بزن روی دکمهٔ رمزگشایی!');
      }, 'primary small');

      /* Render Envelope for currentDecodePayload */
      function renderEnvelope(code) {
        stopDecodeAnim();
        envelopeSlot.innerHTML = '';

        const data = decodeSecret(code);
        if (!data) {
          envelopeSlot.append(
            h('div', { class: 'note bad' },
              '❌ این کد نامهٔ مخفی خراب یا ناقص بود! یکی از ۳ مأموریت آماده بالا رو انتخاب کن یا یه نامهٔ جدید بساز.'));
          return;
        }

        const rows = textToByteRows(data.msg);
        const chars = Array.from(data.msg);
        const statusPill = h('span', { class: 'pill' }, '🔒 قفل‌شده — آمادهٔ رمزگشایی');
        const mathTicker = h('div', { class: 'note', style: 'margin:10px 0' },
          '📡 سیگنال دریافت شد! دکمهٔ «شروع رمزگشایی لامپ به لامپ» رو بزن تا کامپیوتر بیت به بیت معنیش رو پیدا کنه.');

        const decodedBox = h('div', { class: 'ex-decoded-box' });
        const decodedLabel = h('small', { class: 'muted', style: 'font-weight:800' }, 'متن رمزگشایی‌شده:');
        const decodedMsgEl = h('div', { class: 'ex-decoded-msg' }, '🔒 '.repeat(Math.min(6, Math.max(3, chars.length))).trim());
        decodedBox.append(decodedLabel, decodedMsgEl);

        const board = h('div', { class: 'ex-lamp-board' }, buildLampBoardHeader());
        const builtRows = rows.map((r) => {
          const b = buildByteRow(r, {
            hideChar: true,
            onRowClick: (clicked) => {
              mathTicker.innerHTML = `💡 محاسبهٔ این ردیف: <b>${byteMathString(clicked.byte, fa)}</b> <span class="mono">(${clicked.bits.join('')})</span>`;
            }
          });
          board.append(b.rowEl);
          return { row: r, ui: b };
        });

        function revealRowUI(idx) {
          const item = builtRows[idx];
          if (!item) return;
          const r = item.row;
          item.ui.rowEl.classList.remove('active-scan');
          item.ui.rowEl.classList.add('decoded');
          const chDisp = r.char === ' ' ? '␣' : r.char;
          const sub = r.byteTotal > 1 ? `بایت ${fa(r.byteIndex + 1)}/${fa(r.byteTotal)}` : '۱ بایت';
          item.ui.charPill.innerHTML = '';
          item.ui.charPill.append(h('span', {}, chDisp), h('small', {}, sub));
          item.ui.meta.innerHTML = '';
          item.ui.meta.append(h('span', {}, `کد: ${fa(r.byte)}`), h('span', { class: 'mono' }, r.bits.join('')));
        }

        function finishReveal() {
          stopDecodeAnim();
          builtRows.forEach((_, i) => revealRowUI(i));
          decodedBox.classList.add('unlocked');
          decodedMsgEl.textContent = data.msg;
          statusPill.className = 'pill good';
          statusPill.textContent = '🔓 کاملاً رمزگشایی شد!';
          mathTicker.className = 'note good';
          mathTicker.innerHTML = `🎉 <b>مأموریت کامل شد!</b> ${fa(rows.length)} بایت (${fa(rows.length * 8)} چراغ صفر و یک) تبدیل شدن به پیامِ واقعی از طرف <b>${escHtml(data.from)}</b>!`;
          startBtn.disabled = false;
          startBtn.textContent = '🔄 دوباره رمزگشایی کن';
          kit.sound('win');
          kit.confetti(110);
          if (!revealedSet.has(code)) {
            revealedSet.add(code);
            kit.xp(10, decodedBox);
          }
        }

        function resetLocked() {
          stopDecodeAnim();
          decodedBox.classList.remove('unlocked');
          decodedMsgEl.textContent = '🔒 '.repeat(Math.min(6, Math.max(3, chars.length))).trim();
          statusPill.className = 'pill';
          statusPill.textContent = '🔒 قفل‌شده — آمادهٔ رمزگشایی';
          mathTicker.className = 'note';
          mathTicker.textContent = '📡 دوباره قفل شد! آماده برای رمزگشایی لامپ به لامپ.';
          builtRows.forEach(({ row, ui }) => {
            ui.rowEl.classList.remove('active-scan', 'decoded');
            ui.charPill.innerHTML = '';
            ui.charPill.append(h('span', {}, '🔒 ؟'), h('small', {}, row.byteTotal > 1 ? `بایت ${fa(row.byteIndex + 1)}/${fa(row.byteTotal)}` : 'مخفی'));
            ui.meta.innerHTML = '';
            ui.meta.append(h('span', {}, 'کد: 🔒'), h('span', { class: 'mono' }, row.bits.join('')));
          });
          startBtn.disabled = false;
          startBtn.textContent = '⚡ شروع رمزگشایی لامپ به لامپ!';
        }

        function startStepByStep() {
          resetLocked();
          decoding = true;
          startBtn.disabled = true;
          statusPill.className = 'pill';
          statusPill.textContent = '⚡ در حال رمزگشایی...';

          let revealedChars = '';
          const stepMs = rows.length > 26 ? 130 : (rows.length > 14 ? 210 : 300);

          function step(i) {
            if (!decoding) return;
            if (i >= builtRows.length) {
              finishReveal();
              return;
            }
            const cur = builtRows[i];
            cur.ui.rowEl.classList.add('active-scan');
            kit.sound('tick');
            mathTicker.innerHTML = `⚡ بایت ${fa(i + 1)} از ${fa(rows.length)}: <b>${byteMathString(cur.row.byte, fa)}</b>`;

            const t1 = kit.timeout(() => {
              if (!decoding) return;
              revealRowUI(i);
              if (cur.row.byteIndex === cur.row.byteTotal - 1) {
                revealedChars += cur.row.char;
                decodedMsgEl.textContent = revealedChars + (i < builtRows.length - 1 ? ' ▌' : '');
              }
              const t2 = kit.timeout(() => step(i + 1), Math.round(stepMs * 0.45));
              decodeTimerIds.push(t2);
            }, Math.round(stepMs * 0.55));
            decodeTimerIds.push(t1);
          }

          step(0);
        }

        const startBtn = btn('⚡ شروع رمزگشایی لامپ به لامپ!', startStepByStep, 'primary big');
        const instantBtn = btn('⏩ رمزگشایی فوری', finishReveal, 'ghost small');
        const replyBtn = btn('✍️ جواب بده با نامهٔ مخفی!', () => {
          composeState.msg = '';
          setTab('encode');
        }, 'good small');

        envelopeSlot.append(
          h('div', { class: 'ex-envelope pop-in' },
            h('div', { class: 'row', style: 'justify-content:space-between;margin-bottom:8px' },
              h('strong', { style: 'font-size:1.12rem' }, `📩 پیام رمزنگاری‌شده از طرف ${data.from}!`),
              statusPill),
            h('p', { class: 'small muted', style: 'margin:0 0 12px' },
              `این پیام شامل ${fa(rows.length)} بایت (${fa(rows.length * 8)} چراغ صفر و یک) هست. اول فقط چراغ‌هاش رو می‌بینی!`),
            h('div', { class: 'row' }, startBtn, instantBtn, replyBtn),
            decodedBox,
            mathTicker,
            board));
      }

      /* ---------- Manual Engineering Challenge ---------- */
      let engIdx = 0;
      let engSolvedCount = kit.store.get('secret.engSolved', 0);
      const engSlot = h('div');

      function renderEngChallenge() {
        const ch = ENGINEERING_CHALLENGES[engIdx];
        const bits = byteToBits(ch.code);
        const weights = [128, 64, 32, 16, 8, 4, 2, 1];
        let pickedChar = null;
        let solved = false;
        engSlot.innerHTML = '';

        const sumInput = h('input', {
          type: 'text', inputmode: 'numeric',
          placeholder: 'مثلاً ۶۵',
          style: 'max-width:150px;text-align:center;font-weight:900'
        });
        const fbEl = h('div');
        const optBtns = [];

        const optsWrap = h('div', { class: 'ex-eng-opts' },
          ch.opts.map((o) => {
            const b = h('button', {
              type: 'button', class: 'ex-eng-opt mono',
              onclick: () => {
                if (solved) return;
                pickedChar = o;
                kit.sound('click');
                optBtns.forEach((x) => x.classList.toggle('selected', x === b));
              }
            }, o);
            optBtns.push(b);
            return b;
          }));

        const checkBtn = btn('✅ بررسی رمزگشایی دستی!', () => {
          if (solved) return;
          const typedNum = parseInt(toEnDigits(sumInput.value).trim(), 10);
          if (Number.isNaN(typedNum)) {
            kit.sound('bad');
            fbEl.className = 'note warn pop-in';
            fbEl.textContent = '🔢 اول جمع چراغ‌های روشن رو توی کادر عدد بنویس!';
            sumInput.focus();
            return;
          }
          if (!pickedChar) {
            kit.sound('bad');
            fbEl.className = 'note warn pop-in';
            fbEl.textContent = '🔤 حالا از جدول راهنما ببین این عدد کدوم حرفه و انتخابش کن!';
            return;
          }
          if (typedNum === ch.code && pickedChar === ch.char) {
            solved = true;
            engSolvedCount++;
            kit.store.set('secret.engSolved', engSolvedCount);
            optBtns.forEach((x) => { if (x.textContent === ch.char) x.classList.add('right'); });
            kit.sound('win');
            kit.confetti(85);
            kit.xp(15, checkBtn);
            fbEl.className = 'note good pop-in';
            fbEl.innerHTML = `🏆 <b>ایول مهندس رمزنگار!</b> دقیقاً درست حساب کردی: <b>${byteMathString(ch.code, fa)}</b> ← حرف <b>«${ch.char}»</b>! نشان ویژه +۱۵ امتیاز گرفتی ⚡`;
          } else if (typedNum !== ch.code) {
            kit.sound('bad');
            fbEl.className = 'note bad pop-in';
            fbEl.innerHTML = `🤔 جمع چراغ‌های روشن دقیقاً ${fa(typedNum)} نمی‌شه! فقط عددهای بالای چراغ‌های <b>روشن (۱)</b> رو با هم جمع کن.`;
          } else {
            kit.sound('bad');
            fbEl.className = 'note bad pop-in';
            fbEl.innerHTML = `🎯 جمع چراغ‌ها (${fa(ch.code)}) کاملاً درسته! فقط توی جدول ASCII دوباره چک کن عدد ${fa(ch.code)} کدوم حرفه — 💡 ${ch.hint}`;
          }
        }, 'good');

        const nextEngBtn = btn('چالش مهندسی بعدی 🎲', () => {
          engIdx = (engIdx + 1) % ENGINEERING_CHALLENGES.length;
          kit.sound('whoosh');
          renderEngChallenge();
        }, 'ghost small');

        engSlot.append(
          h('div', { class: 'ex-eng-card pop-in' },
            h('div', { class: 'row', style: 'justify-content:space-between;margin-bottom:8px' },
              h('strong', { style: 'font-size:1.08rem' }, '🛠️ حالت رمزگشایی دستی (چالش مهندسی با امتیاز اضافه!)'),
              h('span', { class: 'ex-badge judge' }, `🏅 حل‌شده: ${fa(engSolvedCount)}`)),
            h('p', { class: 'small muted', style: 'margin:0 0 8px' },
              'این دفعه بدون دکمهٔ خودکار! خودت جمع چراغ‌های روشن رو حساب کن و از روی جدول ASCII بگو این کدوم حرف یا رقمه:'),
            h('div', { class: 'ex-eng-lamps' },
              bits.map((bit, bi) => h('div', { class: 'ex-eng-lamp' + (bit ? ' on' : '') },
                h('small', {}, fa(weights[bi])),
                h('span', { class: 'ex-led' + (bit ? ' on' : '') }, bit ? fa(1) : fa(0))))),
            h('div', { class: 'ex-ascii-ref' },
              h('span', {}, '0 = ' + fa(48)),
              h('span', {}, '1 = ' + fa(49)),
              h('span', {}, '5 = ' + fa(53)),
              h('span', {}, 'A = ' + fa(65)),
              h('span', {}, 'H = ' + fa(72)),
              h('span', {}, 'I = ' + fa(73)),
              h('span', {}, 'K = ' + fa(75)),
              h('span', {}, 'M = ' + fa(77)),
              h('span', {}, 'Y = ' + fa(89))),
            h('div', { class: 'row', style: 'margin:14px 0 10px' },
              h('span', { style: 'font-weight:800' }, '۱) جمع چراغ‌های روشن چنده؟'),
              sumInput),
            h('div', { style: 'margin-bottom:10px' },
              h('div', { style: 'font-weight:800;margin-bottom:8px' }, '۲) این عدد کدوم حرف یا رقمه؟'),
              optsWrap),
            h('div', { class: 'row', style: 'margin-top:12px' }, checkBtn, nextEngBtn),
            fbEl));
      }

      container.append(
        h('div', { class: 'small muted', style: 'font-weight:800' }, '📬 ۳ مأموریت مخفی آماده از طرف احمدرضا و بابا:'),
        missionGrid,
        envelopeSlot,
        h('div', { class: 'ex-box', style: 'margin-top:16px' },
          h('strong', { style: 'display:block;margin-bottom:8px;font-size:.94rem' }, '🔗 لینک نامهٔ مخفی گرفتی؟ اینجا پیست کن:'),
          h('div', { class: 'row' },
            h('div', { style: 'flex:1;min-width:200px' }, pasteInput),
            openPasteBtn)),
        h('div', { style: 'margin-top:16px' }, engSlot));

      renderEnvelope(currentDecodePayload);
      highlightMissions();
      renderEngChallenge();
    }

    wrap.append(hero, tabsWrap, panel);
    app.append(wrap);
    setTab(activeTab);
  };
})();

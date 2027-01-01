// Style of the pages in this folder; put in only when one of them is open.
const CSS = `
.nameh2 .lights.byte { gap: min(1.6vw, 14px); padding: 10px 10px 14px; }
.nameh2 .lights.byte i { width: min(9vw, 46px); height: min(9vw, 46px); }
.nameh2 .lights.byte b { font-size: clamp(15px, 4.2vw, 24px); }
.nameh2 .big { font: 400 clamp(40px, 11vw, 70px)/1.1 Lalezar, Vazirmatn; color: var(--ink); } .nameh2 .big b { color: var(--hot); }
.nameh2 .so-far { font: 700 clamp(20px, 6vw, 32px)/1.3 ui-monospace, Consolas, monospace; text-align: center; overflow-wrap: anywhere; max-width: 100%; } .nameh2 .so-far .now { background: #ffc04d; color: #2a1703; border-radius: 6px; }
.nameh2 .abc.latin { display: grid; grid-template-columns: repeat(7, 1fr); width: min(100%, 560px); } .nameh2 .abc.latin b { font-family: Vazirmatn, sans-serif; } .nameh2 .abc.latin i { color: #dbe8ff; font-size: 14px; }
.nameh2 .bin { font: 600 15px/1.7 ui-monospace, Consolas, monospace; text-align: center; max-width: min(100%, 560px); max-height: 32vh; overflow: auto; user-select: text; -webkit-user-select: text; } .nameh2 .bin:empty { display: none; }
.nameh2 .row { gap: 10px; } .nameh2 .btn { min-height: 48px; }
.guide { height: 100%; overflow: auto; background: linear-gradient(#d3efff, #effaff); color: #17233f; padding: 24px 16px 60px; line-height: 1.9; font-size: 17px; }
.guide.inside { height: auto; padding: 0; background: none; font-size: 16px; } .guide.inside details { background: #eef4fb; padding: 0; border: 0; } .guide.inside h2 { margin-top: 28px; }
.guide > * { max-width: 760px; margin-inline: auto; }
.guide h1 { font: 400 clamp(36px, 7vw, 56px)/1.3 Lalezar, Vazirmatn; color: #b3261e; }
.guide h2 { font: 400 30px/1.4 Lalezar, Vazirmatn; margin-top: 38px; }
.guide h3 { font: 400 23px/1.4 Lalezar, Vazirmatn; margin-top: 22px; color: #1c5cb0; }
.guide .now { background: #ffc04d; border-radius: 20px; padding: 14px 20px; margin-top: 16px; } .guide .now b { font: 400 26px/1.4 Lalezar, Vazirmatn; display: block; }
.guide details { background: #fff; border-radius: 16px; margin-top: 10px; box-shadow: 0 3px 0 #17233f14; } .guide details[data-done] { opacity: .72; }
.guide summary { cursor: pointer; display: flex; align-items: center; gap: 12px; padding: 10px 16px; min-height: 56px; font-weight: 750; list-style: none; } .guide summary::-webkit-details-marker { display: none; } .guide summary em { margin-inline-start: auto; font-style: normal; font-weight: 500; font-size: 15px; color: #4b5a7a; white-space: nowrap; }
.guide summary i { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: #1c5cb0; color: #fff; font-style: normal; } .guide [data-done] summary i { background: #1d7a4f; }
.guide .in { padding: 0 18px 16px; } .guide .in p { margin-top: 8px; } .guide .in p b { color: #b3261e; }
.guide button, .guide a.go { font: 700 16px/1.4 Vazirmatn; min-height: 46px; padding: 8px 18px; border-radius: 12px; background: #1c5cb0; color: #fff; cursor: pointer; margin: 10px 0 0 8px; } .guide button:disabled { background: #6c7a96; cursor: default; }
.guide a { color: #1c5cb0; } .guide ol, .guide ul { padding-inline-start: 1.5em; } .guide ol { list-style: persian; } .guide li { margin-top: 6px; }
.guide label.tick { display: flex; gap: 12px; align-items: start; padding: 9px 0; cursor: pointer; } .guide label.tick input { flex: none; width: 24px; height: 24px; margin-top: 4px; }
.guide table { border-collapse: collapse; width: 100%; margin-top: 10px; background: #fff; border-radius: 12px; overflow: hidden; } .guide :is(td, th) { padding: 8px 12px; text-align: start; border-bottom: 1px solid #17233f1a; }
.guide pre { white-space: pre-wrap; overflow-wrap: anywhere; max-height: 180px; overflow: auto; background: #eef4fb; border-radius: 10px; padding: 10px; font: 13px/1.6 ui-monospace, Consolas, monospace; margin-top: 8px; }
.guide bdi { font-weight: 700; }
`;
export function extraStyle() {
  if (document.querySelector('style[data-extra]')) return;
  const s = document.createElement('style');
  s.dataset.extra = '';
  s.textContent = CSS;
  document.head.append(s);
}

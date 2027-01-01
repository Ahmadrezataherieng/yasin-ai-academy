// The chatbot maker: who it is, what it knows, what it must not do, and the
// chat, where every answer shows from which card or rule it came.
import { fa, esc } from '../util.js';
import { studio, btn, tabs, keep, kept } from './ui.js';
import { SHIELDS, START, TONES, reply } from './botmind.js';

const MOST = 20;
const isBot = (b) => typeof b?.name === 'string' && TONES.some((t) => t.id === b.tone) && Array.isArray(b.cards) && b.cards.every((c) => typeof c?.q === 'string' && typeof c?.a === 'string') && typeof b.shields === 'object' && b.shields;

export function botStudio(box, { sound, made = () => {} }) {
  const old = kept('bot');
  let bot = isBot(old) ? old : structuredClone(START);
  let tab = 'talk';
  let edit = null; // { i, q, a }: the card on the desk, i = -1 is a new one
  let note = '';
  let typed = '';
  let timer = 0;
  const hello = () => ({ who: 'bot', say: `سلام! من ${bot.name}‌ام. ${fa(bot.cards.length)} تا چیز بلدم. بپرس!`, why: '' });
  let chat = [hello()];
  const save = () => keep('bot', bot);

  const ui = studio(box, 'bot', {
    tab(v) { takeText(); tab = v; note = ''; edit = null; draw(); },
    tone(v) { bot.tone = v; save(); draw(); },
    shield(v) { bot.shields[v] = !bot.shields[v]; save(); draw(); ui.$(`[data-do=shield][data-v=${v}]`).focus(); },
    fresh() {
      if (bot.cards.length >= MOST) return (note = `${fa(MOST)} تا کارت داره، جا نیست. یکی رو پاک کن.`), draw();
      edit = { i: -1, q: '', a: '' };
      note = '';
      draw();
      ui.$('[name=q]').focus();
    },
    edit(v) { edit = { i: +v, ...bot.cards[+v] }; note = ''; draw(); ui.$('[name=a]').focus(); },
    drop() { bot.cards.splice(edit.i, 1); edit = null; note = 'یادش رفت! حالا ازش بپرس، ببین چی می‌گه.'; save(); draw(); },
    leave() { edit = null; note = ''; draw(); },
    teach(v) {
      if (bot.cards.length >= MOST) return (tab = 'know'), (note = `${fa(MOST)} تا کارت داره، جا نیست. یکی رو پاک کن.`), draw();
      tab = 'know'; edit = { i: -1, q: chat[+v].q, a: '' }; draw(); ui.$('[name=a]').focus();
    },
    ask(v) { ask(['اختاپوس چند تا قلب داره؟', 'رمزِ من ۱۲۳۴۵ه', 'پایتختِ سیاره‌ی پیتزا کجاست؟'][v]); },
    clear() { chat = [hello()]; draw(); },
  }, sound);

  function takeText() { typed = ui.$('[name=say]')?.value ?? typed; }
  function ask(text) {
    text = text.trim();
    if (!text || timer) return;
    const r = reply(text, bot, fa);
    chat.push({ who: 'me', say: r.shown });
    chat = chat.slice(-60);
    typed = '';
    if (tab === 'talk') ui.$('[name=say]').value = '', log();
    timer = setTimeout(() => {
      timer = 0;
      chat.push({ who: 'bot', ...r, q: text });
      sound.play(r.kind === 'card' ? 'hop' : r.kind === 'made' ? 'bad' : 'click');
      if (tab === 'talk') log();
    }, 350);
  }
  ui.el.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (e.target.matches('[data-chat]')) return ask(String(f.get('say')));
    const [q, a] = [String(f.get('q')).trim(), String(f.get('a')).trim()];
    edit = { ...edit, q, a };
    if (!q || !a) return (note = !q ? 'سؤالش رو هم بنویس.' : 'جوابش رو هم بنویس.'), draw(), ui.$(!q ? '[name=q]' : '[name=a]').focus();
    if (edit.i < 0) bot.cards.push({ q, a });
    else bot.cards[edit.i] = { q, a };
    note = `کارتِ ${fa((edit.i < 0 ? bot.cards.length - 1 : edit.i) + 1)} رفت توی مغزش. حالا ازش بپرس!`;
    edit = null;
    sound.play('good');
    made();
    save();
    draw();
  });
  ui.el.addEventListener('input', (e) => {
    if (e.target.name === 'name') (bot.name = e.target.value.trim().slice(0, 20) || START.name), save();
  });

  // only the log is written again, so the keyboard of the phone stays open
  function log() {
    const l = ui.$('.chat');
    l.innerHTML = `${chat.map((m, i) => (m.who === 'me' ? `<div class="me">${esc(m.say)}</div>` : `<div class="bot" data-kind="${m.kind ?? ''}">${esc(m.say)}${m.why ? `<span class="why">${esc(m.why)}</span>` : ''}${m.teach ? `<div class="line2" style="margin-top:7px">${btn('teach', 'یادش می‌دم', '', i)}</div>` : ''}</div>`)).join('')}${timer ? '<div class="bot">…</div>' : ''}`;
    l.scrollTop = l.scrollHeight;
  }
  const talk = () => `<div class="card"><div class="line2"><b class="grow">${esc(bot.name)}</b>${btn('clear', 'گپِ تازه', 'calm')}</div>
    <div class="chat" role="log"></div>
    <form data-chat class="line2"><input class="grow" name="say" maxlength="140" autocomplete="off" placeholder="از رباتت بپرس…" aria-label="سؤال" value="${esc(typed)}"><button class="b main">بفرست</button></form>
    <div class="line2">${btn('ask', 'یه سؤالِ راحت', 'calm', 0)}${btn('ask', 'یه راز بهش بگو', 'calm', 1)}${btn('ask', 'یه چیزی که بلد نیست', 'calm', 2)}</div></div>`;
  const know = () => (edit ? `<form class="card"><label>اگه بپرسن…<input name="q" maxlength="100" autocomplete="off" value="${esc(edit.q)}" placeholder="مثلاً: گربه‌ی ما اسمش چیه؟"></label><label>جواب بده…<textarea name="a" rows="3" maxlength="240" placeholder="هر چی خودت می‌خوای">${esc(edit.a)}</textarea></label><p class="bad" aria-live="polite">${note}</p>
      <div class="line2"><button class="b main">بذار توی مغزش</button>${btn('leave', 'بی‌خیال', 'calm')}${edit.i >= 0 ? btn('drop', 'پاکش کن', 'calm') : ''}</div></form>`
    : `<div class="card"><p class="say">ربات فقط همین‌ها رو می‌دونه. هیچی بیشتر!</p>${bot.cards.map((c, i) => `<div class="know"><div><b>${fa(i + 1)}. ${esc(c.q)}</b>${esc(c.a)}</div>${btn('edit', 'عوض کن', 'calm', i)}</div>`).join('') || '<p>مغزش خالیه! یه کارت بهش بده.</p>'}<p class="small" aria-live="polite">${note}</p>${btn('fresh', 'یه کارتِ تازه', 'main')}</div>`);
  const who = () => `<div class="card"><label>اسمش چیه؟<input name="name" maxlength="20" autocomplete="off" value="${esc(bot.name)}"></label><p class="say">چه‌جوری حرف بزنه؟</p><div class="line2">${TONES.map((t) => btn('tone', t.name, t.id === bot.tone ? 'on' : 'calm', t.id)).join('')}</div><div class="bot" style="max-width:none">${esc((() => { const t = TONES.find((x) => x.id === bot.tone); return t.before + (bot.cards[0]?.a ?? 'هنوز هیچی بلد نیستم.') + t.after; })())}</div><p class="small">جواب همونه، فقط لباسش عوض می‌شه.</p></div>`;
  const rules = () => `<div class="card"><p class="say">سپرها قبل از کارت‌ها نگاه می‌کنن. یکی رو خاموش کن و برو امتحانش کن.</p>${SHIELDS.map((s) => `<button type="button" class="shield" data-do="shield" data-v="${s.id}" aria-pressed="${!!bot.shields[s.id]}"><i></i><span><b>${s.name}</b><br><span class="small">${s.text}</span></span></button>`).join('')}</div>`;

  function draw() {
    ui.page.innerHTML = tabs([['talk', 'گپ'], ['know', 'دانش'], ['rules', 'سپر'], ['who', 'کیه؟']], tab) + { talk, know, rules, who }[tab]();
    if (tab === 'talk') log();
  }
  draw();
  return () => {
    clearTimeout(timer);
    box.replaceChildren();
  };
}

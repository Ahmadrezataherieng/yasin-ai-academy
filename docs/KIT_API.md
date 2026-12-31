# Yasin AI Academy — Lesson Authoring Guide (KIT API)

Static app, no build step, no external JS libraries. Opened via `index.html` (file:// or `python -m http.server`).
Each chapter = one file in `js/chapters/chNN-name.js` that calls `App.registerChapter({...})`.
Read `js/core.js` and `css/style.css` once to understand available helpers and classes. Look at `js/chapters/ch00-welcome.js` as the reference example.

## Audience & voice (MOST IMPORTANT)
- Learner: **Yasin, ~10 years old**. Teacher: his big brother **Ahmadreza (احمدرضا)** who reads the text aloud while screen-sharing in a video call.
- ALL learner-facing text is **Persian (Farsi), warm, colloquial/spoken (محاوره‌ای)**, written **in Ahmadreza's voice speaking directly to Yasin** ("یاسین جان، ببین...", "داداش، حدس بزن...", "می‌دونستی...؟"). Short sentences. Super concrete, funny, creative analogies from a 10-year-old's world (football, games, Minecraft-style worlds, pizza, school, pets, cartoons, toys, candy). Explain hard ideas "مثل آب خوردن".
- Bip (بیپ) is the friendly robot mascot; he can occasionally say short funny lines via `kit.say(html,{who:'bip', mood})`.
- **Hard red lines:** ZERO Arabic text/phrases (normal Persian words are fine), NO religious/Islamic or political symbols, NO flags (anywhere, including emoji flags). Don't ask the child for personal data. Correct science — simplified but never wrong.
- Use Persian digits in UI text via `kit.fa(n)`.
- Every lesson must be **interactive** (click/drag/draw/type/slider) with real visual feedback + animation, and include at least one small exercise/quiz. Avoid walls of text: each `say()` bubble ≤ ~3 short sentences.
- Add `kit.teacher(el, html)` notes (hidden unless teacher mode is on) with tips for Ahmadreza: what to ask Yasin, what to show, which real AI to open.
- Where relevant add `kit.tryReal(el, {...})` cards pointing to real, free, kid-safe tools (e.g. Google Quick, Draw! https://quickdraw.withgoogle.com , AutoDraw https://www.autodraw.com , Teachable Machine https://teachablemachine.withgoogle.com , Gemini https://gemini.google.com , Google AI Studio https://aistudio.google.com , Google Flow https://labs.google/flow , Semantris https://research.google.com/semantris , Code.org AI for Oceans https://code.org/oceans , Machine Learning for Kids https://machinelearningforkids.co.uk , Google Arts & Culture experiments). Note in steps that Ahmadreza drives the account-based tools (Gemini/Flow/AI Studio) on HIS laptop, Yasin watches. Never recommend Google Jules or Firebase Studio. Gemini "Gems" are deprecated — don't recommend them.

## Chapter file shape
```js
(function () {
  const { h, fa } = App.kit;            // optional destructuring
  App.registerChapter({
    id: 'learning', num: 3, color: '#22c3a6', emoji: '📚', cover: 'ch03.jpg',
    title: 'چجوری یاد می‌گیره؟', subtitle: 'یه جمله کوتاه زیر عنوان',
    intro: 'متن کوتاه از زبان احمدرضا برای صفحهٔ مرحله (HTML مجاز)',
    lessons: [
      { id: 'examples', emoji: '🍎', title: 'یادگیری با مثال', desc: 'توضیح یک‌خطی', render(stage, kit) {
          kit.flow(stage, [
            (el) => { el.append(kit.say('سلام یاسین! ...')); },
            (el, ctl) => { ctl.wait(); /* build widget; when child finishes task: */ /* ctl.unlock(); */ },
            (el, ctl) => { ctl.wait(); kit.quizSet(el, [ {q:'...', options:['a','b','c'], answer:1, explain:'...', hint:'...'} ], () => ctl.unlock()); }
          ]);
      } }
    ]
  });
})();
```
Lesson ids are url slugs (latin, no spaces). Chapter `cover` images available: `ch01.jpg` … `ch14.jpg` except ch07 (missing → emoji fallback is automatic). Gallery images `gen-cat-astronaut.jpg, gen-dino-chef.jpg, gen-underwater-city.jpg, gen-dragon-bike.jpg` MAY be added later — always use `kit.img(name, alt, fallbackEmoji)` which auto-falls back to the emoji.

## kit API (second arg of render)
- `kit.h(tag, props, ...children)` DOM builder. props: `class`, `style` (string|object), `html`, `text`, `onclick`/`oninput`/… functions, `dataset`, any attribute. Children: strings/nodes/arrays.
- `kit.svg(tag, attrs, ...children)` SVG element builder.
- `kit.flow(stage, sections, opts?)` step-by-step reveal. Each section `(el, ctl)`. A "ادامه بده ←" button appears after each section automatically. Call `ctl.wait()` synchronously to hide it until the child completes a task, then `ctl.unlock()` (shows the button) or `ctl.next()` (auto-advance). After the last section, the completion card (stars, XP, confetti, next-lesson button) is shown automatically. Opts: `{nextLabel, finishLabel}`.
- `kit.say(html, {who:'ahmadreza'|'bip', mood:'happy'|'wow'|'think'|'sad'|'love'})` → speech bubble element (append it yourself).
- `kit.mascot({size, mood, wave, float})` → animated SVG robot element.
- `kit.teacher(el, html)` → appends a teacher-only note.
- `kit.btn(label, onClick, cls)` cls: `'primary'|'ghost'|'good'|'bad'|'warn'` + optional `' big'`/`' small'`.
- `kit.slider(el, {label, min, max, step, value, onInput(v), format(v), fireInit})` → returns `<input type=range>`.
- `kit.img(fileName, alt, fallbackEmoji, extraClass)` → `<div class="kit-img">` wrapper (set size via style/CSS).
- `kit.tryReal(el, {name, url, emoji, what, steps:[html...], tip})`.
- `kit.quiz(el, {q, options:[html], answer:index, explain, hint, emoji}, onCorrect)`; `kit.quizSet(el, questions, onAllDone)`.
- `kit.canvas(w, h, {dpr})` → `{cv, ctx, w, h, dpr, pos(evt)}`; ctx is pre-scaled so draw in logical w×h units. `pos(e)` gives logical coords for mouse/touch/pointer events. If you need `getImageData`, create with `{dpr:1}` so pixel coords = logical coords. NEVER draw `assets/img/*` images onto a canvas you read pixels from (file:// taints the canvas) — only read pixels of things you drew yourself.
- Lifecycle (auto-cleaned when navigating away — ALWAYS use these instead of raw timers): `kit.interval(fn, ms)`, `kit.timeout(fn, ms)`, `kit.loop((dt, t) => { ...; return false to stop })` (rAF), `kit.listen(target, evt, fn)`, `kit.onCleanup(fn)` (e.g. stop webcam/mic tracks).
- `kit.sound(name)`: `'click'|'tick'|'pop'|'beep'|'good'|'bad'|'whoosh'|'magic'|'win'`. `kit.confetti()`. `kit.xp(n, anchorEl)` add XP. `kit.toast(html)`.
- `kit.store.get(key, default)` / `kit.store.set(key, value)` persistent small data (localStorage).
- Utils: `kit.fa, sleep, rand, randInt, pick, clamp, lerp, shuffle`.

## CSS classes available (style.css)
Layout: `card`, `widget` (panel for interactive area), `row`, `row center`, `center`, `stack`, `grid2`, `grid3`, `grid4`, `gridauto`, `divider`.
Text: `muted`, `small`, `big-emoji`, `grad` (gradient text), `ltr`, `mono` (code; LTR), `kbd`, `tag`, `pill`, `pill good`, `pill bad`.
Boxes: `note`, `note good|bad|warn`.
Interactive: `tile` (big clickable choice card; states `on`, `selected`, `right`, `wrong`), `btn …`, `quiz-*`.
Animation: `pop-in`, `shake`, `float`, `spin`, `pulse`, `glow`, `fade-in`.
Theme CSS variables (use them, never hardcode a light/dark-only palette): `--bg --card --card-solid --card-border --text --muted --accent --accent2 --accent3 --good --bad --warn --chip --input --shadow --glow`. Read them in canvas via `getComputedStyle(document.body).getPropertyValue('--accent')`. The app has 3 themes (dark space, light sunny, dark arcade) — your UI must look good in all three.
You may add chapter-specific CSS by injecting ONE `<style>` element (id `css-<chapterId>`, only once) from your chapter file; prefix all selectors with a chapter-specific class (e.g. `.ch3-…`) to avoid collisions.

## Quality bar
- Must work in Chrome desktop (~1100–1200px) AND phone width (~390px): use `%`/grid, wrap rows, canvases are responsive via `kit.canvas`. Support pointer events (mouse + touch: use `pointerdown/move/up`).
- RTL layout: the page is `dir=rtl`. For code/numbers sequences that must be LTR, use class `ltr`/`mono`.
- No console errors. No external network fetches (other than links). No libraries.
- Make it genuinely delightful: animations, sounds, emoji art, SVG/canvas visuals, instant feedback, small celebrations. Real working mini-algorithms (kNN, k-means, Q-learning, Markov chains, convolution, etc.) where the lesson calls for it — not fake.
- Keep each chapter file self-contained. Size guideline: as long as needed for quality (typically 400–900 lines per chapter).
- When done, run `node --check <yourfile>` to verify syntax.

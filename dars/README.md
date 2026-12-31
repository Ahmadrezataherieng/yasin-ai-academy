# dars: the light, combined course (part 1)

One file, `index.html`, five faces (the part after `#`):

| Address | Who | What |
|---|---|---|
| `#teacher` | Ahmadreza's laptop | what to say, what to press, answers, clock, live preview |
| `#show` | big monitor | opened by the teacher window |
| `#y=<room>` | Yasin's phone | follows live: page, clicks, letters, pointer |
| `#preview` | inside the teacher window | small copy that can be used like the show |
| `#solo` | anybody | the lesson alone |

- `src/state.js` is the whole lesson as one object and actions. Every device draws the same state, so a new screen starts there.
- `src/content.js` holds every word (show and teacher notes). `src/stage/` is the 3D computer. `src/link.js` connects windows and devices.
- `src/script.js`: the exact words for the call, one "beat" per state (say, hear, next). Lines starting with `>` are stage directions. `src/stops.js`: the six stations of a key press; a slow trip waits at each one until `hop`.
- `relay/` is the small Cloudflare Worker `yasin-dars` on dars.ahmadreza.de. It forwards tiny messages; the room name is the hash of the teacher's key. The page is read from this repository at `PAGE_REF`.

```sh
npm ci && npm run build            # writes index.html
node --test test/state.test.mjs test/time.test.mjs
npx wrangler dev -c relay/wrangler.jsonc --port 8787   # local relay, then:
node relay/relay.test.mjs && node test/browser.mjs     # three windows at once
node test/follow.mjs                                   # does the phone always follow?
node test/pictures.mjs /tmp/pic 390 780                # pictures of single moments
node test/time-pictures.mjs /tmp/pic 390 780           # the same for the time machine
```

Every build carries its time as a version (`build.mjs`). A phone or show window that is older than the teacher window renews itself; an older teacher window gets a button. If two teacher windows are open, the one that is used leads.

## The time machine (`src/time/`)

A second lesson in the same page: `state.lesson` is `'box'` or `'time'`, everything of the time machine lives in `state.t` and its actions start with `t.`.

| File | What |
|---|---|
| `state.js` | screens, jobs in the four times, choices of the director, actions |
| `mind.js` | a real, tiny word classifier (softmax) that learns from eight examples on every device |
| `kit.js`, `machine.js`, `places.js`, `stage.js` | the 3D world: machine and hero, five places, flight, camera, the 26 second film |
| `film.js` | titles and look of the film, sound made in code, saving it as a video |
| `words.js`, `script.js` | words on the screen and the English prompts; exact words for the teacher, notes |
| `panel.js`, `teach.js` | buttons in the show and in the teacher window |

`#solo&lesson=time` opens the lesson alone. A fresh teacher window starts with it.

## Zero and one (`src/bits/`)

The third lesson, `state.lesson === 'bits'`; its state is `state.b`, its actions start with `b.`. Same form as the time machine: `state.js` (five screens: lamps, numbers, magic trick, letters, picture), `stage.js` (one board, always the same 80 light bulbs), `panel.js` (words in the show), `teach.js` and `script.js` (buttons, exact words and notes of the teacher). Test: `test/bits.test.mjs`, pictures: `test/bits-pictures.mjs`.

## How a machine learns (`src/ai/`)

The fourth lesson, `state.lesson === 'ai'`; its state is `state.a`, its actions start with `a.`. Five screens: rules that fail, supervised (six drawings named by the child, then a real exam), unsupervised (heaps), reward (penalty kicks at a hidden star), drawing.

- `mind.js` is real learning, calculated on every device from the same seed: a network 196-20-3, k-means on two measurements, a robot with one knob. `drawings.js`: 600 drawings from Google's Quick, Draw! dataset (CC BY 4.0).
- `art.js`, `robot.js`, `stage.js`: pictures, the robot, the cork wall and the pitch. Strokes are shown at once on the device that draws (`wetInk`) and sent in bundles (`a.ink`).
- `panel.js`, `teach.js`, `script.js` as in the other lessons. Test: `test/ai.test.mjs`, pictures: `test/ai-pictures.mjs`.

## How an AI talks (`src/talk/`)

The fifth lesson, `state.lesson === 'talk'`; its state is `state.w`, its actions start with `w.`. The robot's name stays in `state.a.name` and goes along from lesson to lesson. Five screens: finish the sentence, reading (counting), writing word by word, pieces (tokens), making things up.

- `mind.js` is a real, tiny language model: counts of the next word after 1 to 3 words from 30 sentences plus the child's own, temperature, dice that are the same on every device, and real byte pair encoding.
- `stage.js`: a station at dusk; board = sentence, crates = possible next words, train = chosen words. `stage.told` is how many words of the story are out; the panel waits for it.
- `panel.js`, `teach.js`, `script.js` as in the other lessons. A form in the show with `data-send` sends its text as that action. Test: `test/talk.test.mjs`, pictures: `test/talk-pictures.mjs`.

## How an AI paints and films (`src/paint/`)

The sixth lesson, `state.lesson === 'paint'`; its state is `state.p`, its actions start with `p.`. Five screens: riddles under the snow, the painter's class, painting, film, detective and safe use. Its last beat announces the duel with school questions.

- `mind.js` is a real, small diffusion model (32 x 32 dots, eight words, about 240,000 numbers in `weights.js`, trained on Google's Quick, Draw! drawings, CC BY 4.0). The same number gives the same snow, so every device paints the same picture.
- `painter.js` runs it in its own thread. `build.mjs` packs `worker.js` without the weights; the page hands them over, so they are in the file only once. `stage.step` is how many looks are on the canvas; the panel waits for it.
- `frames.js`: three films painted beforehand by the same model with `node test/make-film.mjs` (about a minute), each once from one snow and once from twelve.
- A sketch with the finger uses `paper()` in `show.js` like the fourth lesson, action `p.ink`. Test: `test/paint.test.mjs`, pictures: `test/paint-pictures.mjs`.

## The duel (`src/duel/`)

Yasin against his brother with questions a school may ask, `state.lesson === 'duel'`; its state is `state.d`, its actions start with `d.`. Five screens: ring (warm-up), computer round, AI round, nine cards to explain, certificate.

- `questions.js` holds every question, reason, joke and golden answer. Add questions there; nothing else has to change.
- Both lock an answer (`d.lock`, `w` 0 = Yasin, 1 = brother) and nobody sees it before `d.open`. A phone is always player 0 (`link.js`). Entering the duel switches the phone's turn on. The duel has its own points (`scoreOf`); the judge's plus and minus go there.
- `paper.js` draws the board, the certificate and the sheet of golden answers, and saves them as pictures (`data-paper`). `stage.js` is the ring with rope, players and pool.
- Test: `test/duel.test.mjs`, pictures: `test/duel-pictures.mjs`.

A new lesson needs: its name in `LESSONS`, an entry in `screensOf`, `goTo` and `reduce` (`state.js`), its defaults in `restore` (`link.js`), a world and a panel in `show.js`, and beats, controls, notes and a name in `LESSON_NAMES` in `teacher.js`; one door in `main.js`; the relay takes at most 4000 bytes per message (tested in `test/ai.test.mjs`).

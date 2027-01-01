# dars: the light, combined course

One file, `index.html`, five faces (the part after `#`):

| Address | Who | What |
|---|---|---|
| `#teacher` | Ahmadreza's laptop | what to say, what to press, answers, clock, live preview |
| `#show` | big monitor | opened by the teacher window |
| `#y=<room>` | Yasin's phone | follows live: page, clicks, letters, pointer |
| `#preview` | inside the teacher window | small copy that can be used like the show |
| `#solo` | anybody | the lesson alone |

- `src/state.js` is the whole lesson as one object and actions. Every device draws the same state, so a new screen starts there.
- `src/script.js`, `src/content.js`: words that belong to every lesson (hello, help, before the call). Each lesson folder holds its own `state.js`, `panel.js` (show), `teach.js` (buttons), `script.js` (exact words: one "beat" per state with say, hear, next; lines starting with `>` are stage directions). `src/stage/` builds the 3D computer and room. `src/link.js` connects windows and devices; phones only get the part of the state that belongs to the lesson (`forPhones`).
- `relay/` is the small Cloudflare Worker `yasin-dars` on dars.ahmadreza.de. It forwards tiny messages; the room name is the hash of the teacher's key. The page is read from this repository at `PAGE_REF`.

```sh
npm ci && npm run build            # writes index.html
node --test test/*.test.mjs
npx wrangler dev -c relay/wrangler.jsonc --port 8787   # local relay, then:
node relay/relay.test.mjs && node test/browser.mjs     # three windows at once
node test/follow.mjs                                   # does the phone always follow?
node test/pc.mjs                                       # builds the computer and the game with real hands, with 3D (about 2 min)
node test/bits.mjs                                     # the secret letter with real hands, and its link
node test/ai.mjs                                       # his own AI, taught and played by hand, and its link
node test/talk.mjs                                     # the robot with his voice, its film and its link
node test/pictures.mjs /tmp/pic 390 780                # pictures of single moments of the computer lesson
node test/film.mjs /tmp/pic [pictures for the painter]  # the time machine film: three windows, made-up painter and microphone
node test/news.mjs                                     # the strange newspaper: three windows, made-up painter, the saved page
```

Every build carries its time as a version (`build.mjs`). A phone or show window that is older than the teacher window renews itself; an older teacher window gets a button. If two teacher windows are open, the one that is used leads.

## The teacher window (`src/teacher.js`, `src/panel/`)

One thing, one place. Right: what to say, what to watch for, the green button (the next step inside the lesson, also Enter), what to know. Left: the curtain, the turn, the small copy, and below it only what the copy does not have. Bottom: one page back, the dots of the lesson, and the only way to the next lesson (`[data-leave]`; in the middle of a lesson it asks once).

- **Curtain**: `state.hold`, action `{type:'hold'}`. The phone and the big monitor show a curtain and no sound, the phone's actions are refused; the lesson goes on behind it. It stays down from lesson to lesson and is up after a reload.
- **Nothing twice**: the small copy reports its visible buttons (`Show.report`, message `has`); `unique()` hides the same `data-act` / `data-send` in `.do`, and what the green button does. So a lesson may keep its full `teach.js`.
- A beat whose `next` is an action `lesson` shows «this lesson is over» and lights the button at the bottom; Enter never changes the lesson.
- **A new lesson** needs: its id in `LESSONS` and `screensOf` (`state.js`), its name in `LESSON_NAMES` (`names.js`), its beat, notes and controls in `teacher.js`. The family line is taken from the last page only, `site` of a note goes to the guide.
- **Places for other parts**: `[data-slot="share"]` in the header for the screen button; «راهنما» opens the guide (`src/extra/guide.js`), with the texts to copy and the outside links (`src/panel/guide.js`) at its end.
- Test: `test/panel.mjs` (with the local relay).

## His computer screen on Yasin's phone (`src/share/`)

The button «صفحه‌ام رو نشون بده» in the teacher window (`[data-slot="share"]`). The phone opens the picture over the lesson by itself and goes back when it ends.

- The way: our own relay, a second pair of sockets on `/screen` in the same room. No direct connection (WebRTC) on purpose: it needs UDP or a paid in-between server, and both are the first things to fail in Iran. Nothing new to sign up for. The relay stores no picture; the newest still image only stays in its memory.
- `worker.js` takes the pictures (the teacher window is hidden while he shows something else, a worker is not slowed down) and encodes VP9 with a fixed sharpness. `wire.js` has the pieces and `Pace`: the next picture leaves only when the earlier ones have arrived, so a weak line gets fewer pictures, never blurred text or a long queue. When the screen stands still it is sent once more, sharper.
- `viewer.js`: fingers and buttons to make it bigger. A phone without the decoder gets still images; a line that refuses sockets asks for them by plain requests.
- No sound (they talk in their call). The teacher needs Chrome or Edge on the computer.
- **The relay changed too**: to go live, upload `relay/worker.js` as well as the new `PAGE_REF`. With the old relay the button says «خطِ تصویر وصل نشد».
- Tests: `test/share.test.mjs`, `relay/relay.test.mjs`, `test/share.mjs` (real screen capture over a good, a weak and a filtered line; halves with `ONLY=video` and `ONLY=plain`).

## The help button (`src/call/`)
Yasin's phone has one button «کمک» at the bottom left, over the curtain and the shared screen, also with «only watch». Five choices in `words.js`. The teacher window shows a red row (and a tone and the tab title) until «دیدم» is pressed.
- Phone to teacher: `{k:'act', a:{type:'help', id, what, ago}}`, again every 4 seconds until it is answered, for one minute. `inbox.js` keeps one line for each kind and ignores copies and calls older than 3 minutes.
- Teacher to phone: `help: {got, seen}` beside the lesson in the state message, so it also arrives through `/state`. It is not a part of the lesson state. The relay is unchanged.
- «Does he still see it?» `watch.js` decides, `lost.js` shows it above the lesson with a tone and in the tab title: his own line gone, Yasin gone, another app or a dark phone, an old page. The phone says every 5 seconds `{k:'seen', v:-1, id, have, page, taps, vis, slow}`. The device that is pressed most counts, so a TV may come and go. Times are at the top of `watch.js`. Tests: `test/watch.test.mjs`, `test/lost.mjs` (40 s).
- The sign (`sign.js`): a picture beside the page number on the phone and above the small copy in the teacher window. Same call and same page = same picture.
- Tests: `test/call.test.mjs`, `test/call.mjs` (35 s, local relay); the last part looks for buttons and words under it on every page.

## Push to talk (`src/voice/`)
For when the call drops out: «حرف بزن» in the teacher window (over the small copy) and on Yasin's phone (right beside «کمک»). One tap starts, one tap sends, at most 90 seconds. The other side plays the voice when all of it is there: a little late, never broken up.
- Everything goes over plain requests to `/voice` of the relay (**relay/worker.js and the page belong together, publish both**), also where live lines are blocked. The voice goes out while it is spoken, in pieces counted in bytes; after a break it goes on from the last byte. `{k:'voice', id, from, size, end, mark}` on the live line, and `voices` in `/state`, say what is there. The relay keeps a voice two minutes in memory and never writes it.
- Opus, one channel, 48 kHz, 96 kbit/s at the start; 128 on a good line, down to 32 on a bad one (`nextRate`). Phones that know no webm (`can` in `seen`) get mp4. Loudness is brought up when it is played.
- Nothing plays while the microphone is open; what was cut off plays again afterwards. The marks got, wait, play, done are what the speaker reads. «wait» = the phone wants a tap before it may play.
- Tests: `test/voice.test.mjs`, `relay/relay.test.mjs`, `test/voice.mjs` (made-up microphone; `ONLY=good` 40 s, `ONLY=weak` 2 min, side by side), `test/voice-places.mjs` (covers no button on any page).

## The live call (`src/live/`)
«زنگ بزن» in the teacher window rings on Yasin's phone; he taps «جواب بده» and both can speak at once. During the call «حرف بزن» is hidden (one holder of the microphone), its place on the phone is taken by the bar of the call. «حرف بزن» stays the fallback for lines and phones that cannot.
- Over the relay first: path `/call`, a socket of its own (**relay/worker.js and the page belong together, publish both**). The relay only passes messages on, nothing is kept. The ring is `{k:'ring', on, id}` on the live line and `ring` in `/state`; `id` is the phone that answered, the newest answer wins. The phone says no with `act` of type `nocall` (`no`, `line`, `old`, `mic`).
- `wire.js`: 60 ms of Opus in one message, 16 to 96 kbit/s by how late the answers come (`Pace`). Never more than about a second is on the way: what would only come later is left out. `Buffer` waits 80 to 900 ms before the loudspeaker, more on a bad line, and leaves out quiet moments when it is behind.
- `direct.js`: WebRTC beside it, free STUN without key, no TURN. Each side listens there only after three good seconds and tells the other, whose relay sound then rests; when it gets bad the relay takes over.
- Cost: both sides together send about 33 messages a second, counted 20 to 1: one hour is about 6000 requests and 450 GB-s of Durable Objects, of 100,000 and 13,000 free each day (looked up 1.1.2027).
- Needs WebCodecs audio: Chrome, Edge, Samsung Internet, Firefox 130, Safari and iPhone from 26. Others get a hint to «حرف بزن».
- Not tried: real phones, a real line from Iran, the echo canceller with loudspeakers, a second recording in a lesson during a call on an iPhone.
- Tests: `test/live.test.mjs`, `relay/relay.test.mjs`, `test/live.mjs` (`ONLY=good`, `ONLY=weak`, side by side, about 60 s each).

## The time machine film (`src/time/`)

The first lesson of the call, `state.lesson === 'time'`; its state is `state.t`, its actions start with `t.`. One goal: a film of five scenes that Yasin directs, fills up a film strip and is kept as a file. Five screens: `cast` (machine, hero, look), `shots` (his sentence, its English prompt, the picture), `voice`, `show` (premiere, stars, save), `mind` (the machine's own chatbot with three rules).

- `state.js` reducers and the plan of the film · `words.js` everything that is asked, all prompts and the orders to copy · `panel.js` words in the show · `teach.js`, `script.js` the teacher's buttons, exact words and notes · `scenes.js` five scenes painted in code (used when there is no AI picture) · `film.js` draws the film for a moment T, its music, and the recorder · `stage.js` big picture and strip · `voice.js` microphone · `sheet.js` page for school.
- The painter is the Worker `yasin-film` (`film/`) at `/ai`, at most 24 pictures a day for everybody, tests too. Only the teacher window calls it (`src/studio.js`); `window.DARS_AI` names another address. If it fails or the day is used up: ready scenes, a photo of a drawing on paper, or a picture or clip from the laptop (button, drop, paste).
- Pictures and voices are not in the state, only their ids. `src/media.js` keeps them in IndexedDB and sends them in pieces through the relay as messages that it does not store; a window that misses one asks for it.
- The hero is always a drawn figure made from Yasin's words, never from a photo of him.
- In this lesson the phone may press from the start (`turn`), when it is left that is switched off again.
- Tests: `test/time.test.mjs`, `test/film.mjs`.

## His own computer and game (`src/pc/`)

The second lesson, `state.lesson === 'box'`; its state is `state.c`, its actions start with `c.`. Yasin builds a computer by hand, then a game for it, and leaves with a link to that game. Five screens: `build` (switch on, see what is wrong, find the missing part), `make` (draw the hero, 16 x 16 dots), `rules` (six when-then rules; a missing one is simply not done), `power` (RAM forgets the game, SSD does not), `gift` (name, match, link).

- `state.js` reducers, `missing(c)` = the trouble of the machine · `sprites.js` pictures as 128 letters · `game.js` the game itself, its picture, and the code in the link · `words.js` parts and rules · `stage.js` 3D, carrying, monitor · `gift.js` the page behind `#bazi=…`: only the game, no 3D.
- Whoever touches the field first plays (`c.claim`). Only that device counts; the others get `point` messages with `g` about eleven times a second. A carried part is a `point` with `c`.
- The link holds the whole game (`1.<hero>.<choices and rules>.<name>`). Links that are out there must keep working: a new format gets a new first number in `readGift`.
- In this lesson the phone may press from the start; when it is left that is switched off again. The teacher window keeps the last game in `localStorage` (`dars-pc`).
- Tests: `test/pc.test.mjs`, `test/pc.mjs`, pictures: `test/pictures.mjs`.

## Zero and one (`src/bits/`)

The third lesson, `state.lesson === 'bits'`; its state is `state.b`, its actions start with `b.`. Yasin builds a machine for secret messages and leaves with a letter as a link. Five screens: `wire` (one lamp says yes or no, a third message has no room, two lamps hold his own four), `code` (every Persian letter is its number in the alphabet; ی = 32 does not fit on five lamps), `name` (his name goes out letter by letter, a secret word comes back and he reads it), `stamp` (his seal, 8 x 8 lamps, three colours), `letter` (he writes, his brother decodes, link).

- `letters.js` the alphabet, `plain()` (what of a text can be sent), the code in the link · `state.js` reducers, `wallOf()` = the rows of lamps · `stage.js` one board, always the same 80 bulbs · `letter.js` the page behind `#nameh=…`, without 3D: read, then answer with an own letter; `#nameh` alone starts with writing.
- What is still secret is never written in a window: the wall shows «؟», the phone of the writer has no table.
- The link holds everything (`1.<letters>.<seal><colour>.<name>`). Links that are out there must keep working: a new format gets a new first number in `readLetter`. It is a game, not real encryption; the notes say so.
- In this lesson the phone may press from the start.
- Tests: `test/bits.test.mjs`, `test/bits.mjs` (three windows and the link, about 4 min), pictures: `test/bits-pictures.mjs`.

## The numbers of the computer (`src/num/`)

`state.lesson === 'num'`, after "zero and one"; its state is `state.n`, its actions start with `n.`. Ten screens, one idea each: `grow` (what must the next lamp be worth? 3 leaves a hole, 1 makes a number twice, only the double is right) · `ten` (we open a new place at 10, the computer at 2) · `scale` (weights 1, 2, 4, 8) · `make` (3, 4, 8 lamps, then his own number) · `byte` (255, and one more is zero) · `color` (three bytes) · `fold` (paper folded 42 times is higher than the moon) · `phone` (which storage size is a fake?) · `units` (bit to terabyte, 1000 cubes are one cube) · `badge` (his card as a picture, without the answer).

- `stage.js` extends the board of bulbs of `src/bits/stage.js` with its own plans (`planOf`) and adds scale, paper, phones, cubes. `pick()` says what a press on the picture does. `card.js` draws the card; the phone shares it, the laptop downloads it.
- Examples are only things everybody knows (paper, clock, phone), seen from a surprising side. No games or brands he may not know.
- Tests: `test/num.test.mjs`, `test/num.mjs` (three windows, a real finger, the card; about 1 min), pictures: `test/num-pictures.mjs`.

## The studios (`src/lab/`, `src/lab2/`)

`#lab` is the shelf, `#lab=<id>` one studio. For Yasin alone, between the calls: not mirrored, no state in the lesson, nothing asks the net. `frame.js` is the shared frame (shape of a studio at its top; stars and own work stay in `localStorage`, `labStars()` reads them), `studios.js` the list. Here: `gates` (seven tasks up to an adder and an own alarm), `cpu` (fetch, understand, do; ten boxes he can rewrite), `net` (real backpropagation on taste), `maze` (real Q-learning). `logic.js` and `mind.js` hold what is computed, without drawing.

- Tests: `test/lab.test.mjs`, `test/lab.mjs` (solves every task by hand on phone and laptop, about 40 s), pictures: `test/lab-pictures.mjs`.

## His own AI (`src/ai/`)

The fourth lesson, `state.lesson === 'ai'`; its state is `state.a`, its actions start with `a.`. He invents three secret signs and teaches a robot to read them; at the end the robot guards a castle with them, and he can send it as a link. Five screens: `sign` (pick powers, draw the signs, an untaught brain only guesses) · `teach` (learn from three examples, test, tell the truth; every test becomes an example) · `fool` (a turned sign, a stranger, the fourth answer "none of them", a box with drawings of other people) · `game` (six monsters, draw what they fear, the robot fires when the hand rests) · `gift` (the link, and the three ways of learning).

- `mind.js` is real learning, calculated on every device from the same seed and the same examples: a network 196-20-4. So the state holds only the examples (67 letters each), never the 4,024 numbers, and every window gets the same brain. `drawings.js`: 114 drawings from Google's Quick, Draw! dataset (CC BY 4.0); those that look like one of his signs stay out of the box.
- `signs.js`: the six powers and ready signs for the green button. `monster.js`, `robot.js`, `art.js`, `stage.js`: pictures and 3D. Strokes are shown at once on the device that draws (`wetInk`) and sent in bundles (`a.ink`).
- `#jadu=1.<three powers><box 0/1>.<examples>.<name>` opens his robot and the game for anybody, without an account. Old links must keep working: the first number is the format. Changing `mind.js` changes what a link knows, so the unit test checks that it still reads the signs.
- His phone may press from the start; that stays on for the lessons after it. The last robot is kept in the teacher's browser (`dars-ai`).
- Tests: `test/ai.test.mjs`, `test/ai.mjs` (three windows, a real finger, the link; several minutes, run it in the background), pictures: `test/ai-pictures.mjs`.

## The robot that talks (`src/talk/`)

The fifth lesson, `state.lesson === 'talk'`; its state is `state.w`, its actions start with `w.`. Yasin writes four everyday sentences, lends the robot his voice, and it mixes them into sentences nobody ever said, mostly nonsense. Seven screens: `guess` (two half sentences) · `book` (twelve blanks: who, went into, did what) · `voice` (every different piece once) · `talk` (next piece by chance, he says whether it makes sense; a liked sentence counts once more) · `sense` (which piece does not fit? then the smarter robot, and why) · `fake` (it answers what it cannot know; Yasin sets traps for his brother: written or made? a secret family word) · `gift` (the radio show as a film, and a link).

- `mind.js` is a real, tiny language model: it counts how often a piece stands in each place and never looks at the others, so 4 sentences become up to 64, on purpose without sense. `speech()` gives the times of the pieces; every window computes the same.
- `sense.js`: the smarter robot. It counts for real too: about 400 everyday sentences (the list `READ`) tell how often a deed stood with a place. Percentages on the wall are these counts. Words it has never read: it says that it does not know, it never guesses. A sentence he wrote himself is never called strange. New places and deeds: one line in `READ`.
- `mouth.js`: one press, then piece after piece; it hears by itself when he is done. The state holds only name, from, to; the sound goes through `media.js`. Without a voice the robot beeps.
- `stage.js`: the studio; `told` = pieces that are out, `air` = the running show. Each window plays the show to its own end (`w.stop` with an id), so a slow laptop still keeps the whole film. `show.js`: `say`, `onair`, `record3d`.
- Only a phone (and `#solo`) shows whether a trap is real. The voice is never in the link and never on the server.
- `#radio=1.<base64url of name and twelve pieces>`; old links must keep working: the first number is the format.
- Book and voice survive a visit to another lesson; "درس از اول" clears them.
- Tests: `test/talk.test.mjs`, `test/talk.mjs` (three windows, a pretended microphone, the film, the link; about 3 min), pictures: `test/talk-pictures.mjs`.

## The strange newspaper (`src/paint/`)

The sixth lesson, `state.lesson === 'paint'`; its state is `state.p`, its actions start with `p.`. Goal: the front page of Yasin's own newspaper, with a photo of a creature that he invented and drew. Six screens: `snow` (his secret drawing, only on his phone, is wiped free step by step) · `find` (the small painter finds a word in pure snow) · `make` (animal, extra, name, drawing with colours, photo, one change) · `news` (where, what it did, the page) · `check` (three news from the world: true or made? who says so?) · `gift` (the red stamp «made up», save and share). Its last beat announces the duel.

- `mind.js` is a real, small diffusion model (32 x 32 dots, about 240,000 numbers in `weights.js`, trained on Google's Quick, Draw! drawings, CC BY 4.0). `painter.js` runs it in its own thread; `build.mjs` packs `worker.js` without the weights, the page hands them over. `SEEDS` in `words.js` are snows that give a good drawing.
- `ink.js`: finger strokes as short text on a grid of 64 x 64, so that a whole drawing fits into one message. `news.js`: draws the newspaper, the clippings, the stamp and the blurred "photo".
- The big painter is `src/studio.js` (see the film lesson): the drawing goes along as the reference image, at most `MAX_PICTURES` orders in a lesson. Without it: the blurred photo made from his drawing (`OWN`), or a picture from the laptop (button, paste) with a ready order for Gemini.
- Who may see the secret drawing: `mine` in `stage.js` (the phone and `#solo`); the teacher and show windows only say that he is drawing.
- Tests: `test/paint.test.mjs`, `test/news.mjs` (three windows, real touch, made-up painter), pictures: `test/paint-pictures.mjs`.

## Six short lessons: text, agents, safety (`src/lang/`)

`words` (pieces, numbers, map of meaning) · `heat` (chance, temperature, «I do not know») · `bug` (order, endless loop, >=, halving, testing what an AI wrote) · `agent` (think, do, look; tools; limits) · `zoo` (one page: which AI for which job, names only in the teacher's notes) · `safe` (deepfake, second way to check, private things, hidden orders). Five pages each. The one that is on has its state in `state.l`, actions start with `l.`.

- One file per lesson: `on` (rules), `scene` (a plain list of cards, pictures, bars, lines, robots), `panel` (words), `beat` and `notes` (teacher). `index.js` joins them to the course, `stage.js` draws any scene in 3D. A new page needs no 3D code.
- Tests: `test/lang.test.mjs`; pictures of all moments on one sheet per lesson: `node test/lang-pictures.mjs /tmp/p 390 780 [lesson]`.

## The duel (`src/duel/`)

Yasin against his brother, `state.lesson === 'duel'`; its state is `state.d`, its actions start with `d.`. No a, b, c: both do the same small task at the same time, each on his own screen, and at the end Yasin leaves with a quiz of his own as a link. Six screens: `ring` (he fills the pool) · `comp` and `ai` (five tasks each: switch lamps on, find the right ones, tap in order) · `trap` (he picks one of three offered questions, his brother answers) · `oral` (six cards, one for each thing he made in the lessons; on his brother's cards he looks for the mistake; what he taps gives the points) · `cert` (splash, link, certificate, sheet for school).

- `questions.js` holds every task, idea, card and word. Add tasks there; nothing else has to change. `move()` in `state.js` is the rule for one tap.
- First = 2 points, second = 1: when his brother is first, Yasin still finishes. His brother starts five seconds later, a wrong tap waits 2.5 seconds. Only `clock.js`, next to the real state, ends the waiting (`d.warm`).
- Nobody in the family judges knowledge (owner's word, 1.1.2027): every question is in `BANK`, `check` or `catch` with its answer, the app counts. While his brother thinks, only Yasin's phone shows the answer. The father only gives stars for imagination (`wild`). One thing on the screen at a time: offer, question, answer (`d.see`), and on a card: explain, then the question (`d.told`).
- A phone is always player 0 (`link.js`). The duel has its own points (`scoreOf`); the judge's plus and minus go there. `ver` keeps old duels in a browser from being continued.
- `quiz.js` is the page behind `#mosabeghe=2.<base64url of name and places in BANK>`: three tasks, then the questions he picked, without 3D; `#mosabeghe` alone starts with picking. Old links (`1.`, own sentences) keep working. `BANK` only grows at the end, because links hold places.
- `paper.js` draws the board, the certificate and the sheet, and saves them as pictures (`data-paper`). `stage.js` is the ring with rope, players and pool.
- Tests: `test/duel.test.mjs`, `test/duel.mjs` (three windows, a real finger, the link; about 1 min), pictures: `test/duel-pictures.mjs`.

## The guide, the second letter, the creativity round (`src/extra/`)

- `guide.js`: where to start and how far to go, for the brother only. In the teacher window («راهنما») and alone behind `#rahnama`. `plan.js` is its data: one row per call (why, closing question, good answer, homework) and the list of what Yasin knows at the end; **a new lesson needs a row there**, rows without a lesson in `LESSONS` stay hidden. Its ticks stay in the browser (`dars-rahnama`). It also holds the steps for Veo in Google Flow with the order and the picture of every scene; prices are Google's of November 2026.
- `ascii.js`: secret letter, stage 2, behind `#nameh2=1.<base64url of the text>.<name>`; real ASCII bytes, lamp 32 turns A into a. Old links must keep working: the first number is the format. `#nameh2` alone starts with the trick, then writing. Sent by the brother after the numbers lesson.
- `wild.js`: screen `wild` of the duel, state `d.m`. A mad question, both write in secret, the father gives one to three stars, each a point; two rounds. Nobody's window shows an answer before both are there (tested).
- Tests: `test/extra.test.mjs`, `test/extra.mjs`.

## Studios B (`src/lab2/`)

Four pages inside the frame of `src/lab/frame.js` (`#lab=draw`, `bot`, `filter`, `game`), for Yasin alone, without the teacher. Each exports `open(box, { sound, made })` and returns a function that stops everything; `made()` (optional) is called when he has really made something: a trained model, a card, a solved job, a won game. Nothing is sent anywhere; drawings, bot, filter and code stay in the browser (`dars-lab2-*`), photos are never kept.

- `draw.js` the model maker: 2 to 5 names, drawn or from the camera, percent live. `net.js` is a real network with back-propagation; the line is its real error, the exam asks only about examples that a second network never saw.
- `bot.js`, `botmind.js` the chatbot: shields first, then the cards. An answer names the card and the words of the question that stand on it; no invented percent. Without the shield "I do not know" it glues two cards together and says so.
- `filter.js`, `kernel.js` the 3 x 3 filter with a magnifier that writes the true sum of one dot, and three jobs.
- `game.js`, `run.js` the game maker: three short games in real JavaScript. Every `let name = value` line is a knob. The code runs in a worker without net and is stopped when a loop never ends; errors come in Persian with their line.
- Tests: `test/lab2.test.mjs`, `test/lab2.mjs` (phone and laptop, no relay needed, about 20 s, a folder as argument for pictures).


## The short lessons on learning and seeing (`src/learn/`)

Six lessons of five or six screens: `see` (what 1, an apple and a cat are for a computer) · `ways` (supervised, unsupervised, reinforcement) · `fair` (bias) · `over` (overfitting) · `net` (neuron, weights, layers) · `eye` (filters, edges, faces). They share `state.learn`, which only holds the open screen, and actions that start with `learn.`.

- One file per lesson. A screen is an object with `start`, `on` (its actions), `panel`, `beat`, `note` and `draw`; `index.js` knows nothing else. `quiz()` in `kit.js` makes a whole quiz screen.
- `stage.js` is a flat picture, always 120 x 100, drawn with `pen.js`; `pen.hit()` notes while drawing what can be pressed. `math.js` holds the real sums (k-means, logistic regression, curve fitting, filters, face score).
- Tests: `test/learn.test.mjs`; pictures and a check for too much text: `test/learn-pictures.mjs`.

The story: `src/way/story.js` makes one series out of the lessons («رازِ نقاشِ بی‌چشم», Yasin plays the lead). One row is one episode of day 1 or 2: its lesson, pages to skip, his role, the first and last sentence, the surprise, the clue. The map, the teacher window and the guide read it. Lessons in no row are extras (`extra: true` in `way/list.js`): the way, the total of stars and «next lesson» pass them. A new lesson goes into a row or into the land `more`; `test/story.test.mjs` checks that order and list agree.

A new lesson needs: its name in `LESSONS`, an entry in `screensOf`, `goTo` and `reduce` (`state.js`), its defaults in `restore` (`link.js`), a world and a panel in `show.js`, and beats, controls, notes and a name in `LESSON_NAMES` in `names.js`; one door in `main.js`; the relay takes at most 4000 bytes per message (tested in `test/ai.test.mjs`).

## Between two calls (`src/lab/alone.js`)

When the relay says that the teacher window is gone, Yasin's phone opens the studios by itself over the lesson (5 s after a cold start, 12 s in the middle of a call) and goes back by itself when the teacher window is there again. Lessons stay for the call.

- **Locks**: «قفل‌ها» at the top of every teacher page, with the number of what is locked. `state.g.lock` = ids of `way/list.js`, action `m.lock`, kept with the stars. The phone keeps the closed studios in `dars-locks`, so they stay closed without a call. A closed lesson has a lock on the map and «next lesson» skips it; the list on top still opens it.
- **The question from last time**: `state.m.re`, actions `m.recap`, `m.skip`. Offered once when a call starts with stars from an earlier one; about the lesson he finished last (`state.g.last`), another question each time (`state.g.re`).
- **Help when he is stuck**: `src/panel/stuck.js`, one line per page, shown only in the teacher window after a minute without any change while he may press. A new page needs its line there.
- **Only this lesson from the start**: `{ type: 'reset', one: true }`; also takes the stars of this lesson, never those of others.
- Tests: `test/alone.test.mjs`, `test/alone.mjs` (with the local relay).

## The way (`src/way/`)

`state.lesson === 'way'`, the first page of a call; its state is `state.m`, actions start with `m.`. Three screens: `map` (lands with stops, stars, points), `quiz` (the big quiz), `papers` (certificate from his brother, sheet for school).

- `list.js` is the one list of all lessons and studios: map, stars, quiz and school sheet come from it. `questions.js`: the tasks of the quiz; only lessons he was in are asked, at most 24.
- `state.g` holds what he reached. It outlives every lesson (`reduce` in `src/state.js`) and is kept in the teacher's browser (`keep.js`, `dars-way`). Studios write their stars into `dars-labs`; a phone brings its own along when the map is open.
- `paper.js` draws both pages and makes the PDF. They only say what he really finished. The beads around the seal are his first name in UTF-8.
- `desk.js`: the editor of the two pages in the teacher window: names, signature, and every text with its worked-out value and a way back to it. All of it stays in `localStorage` of the laptop (`dars-names`, own texts under `text`), never in the state or in this public repository. The list of fields comes from the drawing itself: a new text in `paper.js` goes through `T(id, label, value, longest)` and is editable. Long texts get smaller; below 8 units the editor warns.
- **Giving**: until «بده به یاسین» everybody but `#solo` sees a waiting page, also the small copy and the monitor. The press makes two JPEGs (200 dpi), puts their ids into `state.m.give` and sends them over the live line in pieces; the relay passes them on and stores nothing. The phone keeps them (IndexedDB), makes the PDF itself and answers `got`. A change afterwards needs another press. A phone whose line refuses sockets does not get them (as with all pictures): then he sends the PDF himself.
- Tests: `test/way.test.mjs`, `test/way.mjs` (three windows, a real finger, both files; about 30 s), pictures: `test/way-pictures.mjs`.

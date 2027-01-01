# Handover: bright version of dars (state 2027-01-01, 10:50 Berlin)

Branch `claude/project-thread-t0xp1l` (PR 19; the parts of PRs 16 to 29 are contained in it). **Live on dars.ahmadreza.de since 14:54 (1.1.2027): `37edb3b3d80786bb1de9ddac53690e602e78c506`, Worker version `ee51c66c-7d31-4e77-9f11-ba7d6f64b132`.** Before that (roll back to this): page `fec5abb81421a4c0d53bd9077048e65790ce6999`, Worker version `ebb40890-0539-41d4-855a-261efa9083f1`.
Contained: PRs 16 to 33 and the read-aloud script (`src/panel/coach/`). Checked on the live site in a fresh room: same page, help, live call directly and over the relay. Not tried: real phones, a line from Iran. Open: a read-aloud script for the extras.
The rest of this file up to «Publish» describes the morning of 1.1.2027. `main` holds another app (Antigravity, commit `ab85e24`); this branch does not touch it.

## Done
- Bright theme for all seven lessons, the first page and the link pages. Each lesson has one colour: the variables at the top of `src/style.css` (`--pane --btn --hot --cool --well`). The 3D scenes are day scenes now. Dark is only what is a real screen or a lamp board.
- Another `#…` in an open tab opens that page (`hashchange` in `src/main.js`).
- Fields in the small copy of the teacher window are not cut off.
- First page on a phone can be scrolled to its first button.
- The line «نقاشِ اینترنتی وصل نیست» is replaced by a neutral one. The 404 on `/ai/media?id=none` is only the "are you there?" question of `src/studio.js` and means the painter answers. The ready pictures are inside the page and need no server.
- Half-spaces: the source has them (about 1,900), no missing ones were found by a search or in the pictures.

## Tested
- `node --test test/*.test.mjs`: 56 passed.
- `test/bright.mjs` (new: hash, contrast at least 4.5, small copy, first page): OK. It was not run against the old version.
- `test/browser.mjs`, `test/follow.mjs` with the local relay: OK.
- Looked at pictures of nearly all moments at 390x780 of ai, bits, duel, paint, talk, box.

- All three-window tests with the local relay (bits, duel, talk, pc, film, news, ai): OK, 2 to 5 minutes each.
- Live: teacher window and a second browser as phone through all seven lessons, no script errors, painter answers (no picture was made).

## Not tested
- A real phone and a real call; the real painter; most moments at 1366x768 were not looked at one by one.

## Run the tests
```sh
cd dars && npm ci && npm run build && node --test test/*.test.mjs
export NODE_PATH=$(npm root -g)              # playwright
node test/bright.mjs
npx wrangler dev -c relay/wrangler.jsonc --port 8787 &   # then the tests above
node test/ai-pictures.mjs /tmp/pic 390 780   # also bits-, duel-, paint-, talk-pictures, pictures (computer)
```

## Publish and roll back
The page is read from this repository at the commit in the binding `PAGE_REF` of the Cloudflare Worker `yasin-dars`. Push, then PATCH `/workers/scripts/yasin-dars/settings` with BOTH bindings: `PAGE_REF` = new full commit, and `ROOMS` = Durable Object class `Room` (leaving it out removes it). Check live with `#teacher` and a second browser on the phone link. Read `PAGE_REF` first and write the old value down.
Roll back page and Worker together: POST `/workers/scripts/yasin-dars/deployments` with the version before the live one (top of this file) at 100 %. When `relay/worker.js` changed, upload it with PUT and both bindings. Never publish during a lesson.

## Comparison with the version on main
- Better there: 15 chapters, and six studios in `js/studio.js`: gates and CPU, drawing model, neural network, maze, chatbot, image filters, game maker. Opened in a browser without script errors; only the neural network was started (error falls). The others were not tried by hand.
- Better here: the phone follows every click and stroke. There only page, slide, turn, points and short messages travel, and through the public service ntfy.sh. Here are also the exact words for the teacher.
- Advice: keep dars as the base and bring those studios in.

## Tests are slow?
Without a graphics card the 3D pictures are slow. Run a copy of `index.html` with `devicePixelRatio` 0.3 and at most three tests at once. `test/lab.mjs`: the maze step can fail by chance, the robot walks at random.

Tone: two cool brothers in one team, not childish. No button without a reaction.

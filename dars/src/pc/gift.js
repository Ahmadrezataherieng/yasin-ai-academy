// What a friend sees who opens the link: only the game, big and quick, no 3D.
import { Game, RULES, drawGame, has } from './game.js';
import { RULE } from './words.js';
import { fa, esc, Sound } from '../util.js';

export function giftPage(root, { game: cfg, name }) {
  document.title = name;
  root.className = 'gift';
  root.innerHTML = `<h1>${esc(name)}</h1><canvas width="900" height="900"></canvas>
    <p class="by">یاسین این بازی رو خودش ساخت: قهرمانش رو کشید و قانون‌هاش رو نوشت.</p>
    <div class="row"><button class="btn main" data-start>شروع</button><details><summary>قانون‌های بازی</summary><ul>${RULE.filter((_, i) => has(cfg.r, RULES[i])).map((x) => `<li>وقتی <b>${x.when}</b>، ${x.then}.</li>`).join('') || '<li>هنوز هیچ قانونی نداره!</li>'}</ul></details></div>`;
  const canvas = root.querySelector('canvas');
  const g = canvas.getContext('2d');
  const button = root.querySelector('[data-start]');
  const sound = new Sound();
  const key = `dars-rekord-${[...JSON.stringify([cfg, name])].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7)}`;
  let best = 0;
  try {
    best = +localStorage.getItem(key) || 0;
  } catch {}
  let game = null;
  let last = 0;
  const begin = () => {
    sound.start();
    game = new Game(cfg);
    window.dars = { game };
    button.textContent = 'از اول';
  };
  button.addEventListener('click', begin);
  const steer = (e) => {
    const r = canvas.getBoundingClientRect();
    if (game) game.want = (e.clientX - r.left) / r.width;
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (!game || (game.over && performance.now() - game.ended > 600)) begin();
    steer(e);
  });
  canvas.addEventListener('pointermove', steer);
  addEventListener('keydown', (e) => {
    const way = { ArrowLeft: -0.24, ArrowRight: 0.24 }[e.key];
    if (way && game) e.preventDefault(), (game.want = Math.min(0.94, Math.max(0.06, game.x + way)));
  });
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (game && !game.over) {
      const [s, l] = [game.score, game.lives];
      for (let left = dt; left > 0; left -= 1 / 60) game.step(Math.min(left, 1 / 60));
      if (game.score > s) sound.play('hop');
      if (game.lives < l) sound.play('bad');
      if (game.over) {
        game.ended = now;
        best = Math.max(best, game.score);
        try {
          localStorage.setItem(key, best);
        } catch {}
      }
    }
    drawGame(g, cfg, game, 0, 0, 900, !game ? 'بزن تا شروع شه' : game.over ? `${fa(game.score)} امتیاز! رکوردت: ${fa(best)}` : '');
  };
  requestAnimationFrame(loop);
}

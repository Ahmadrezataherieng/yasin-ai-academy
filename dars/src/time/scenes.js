// Five scenes of cut paper, drawn in code: the ready-made pictures of the film
// and the whole sample film. Every scene moves a little by itself (t = seconds)
// and has real depth: near layers slide faster than far ones (pan, -1 to 1).
const W = 1600;
const H = 900;
const TAU = Math.PI * 2;
const wave = (t, speed = 1, phase = 0) => Math.sin(t * speed + phase);

/** Numbers that look like chance but are the same everywhere. */
const dice = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

const fade = (g, y0, y1, ...colors) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  colors.forEach((c, i) => f.addColorStop(i / (colors.length - 1), c));
  return f;
};
const glow = (g, x, y, r, color, power = 1) => {
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha *= power;
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, color);
  f.addColorStop(0.35, `${color}66`);
  f.addColorStop(1, `${color}00`);
  g.fillStyle = f;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
};
/** One sheet of paper: its shadow falls on everything behind it. */
const sheet = (g, color, draw, { depth = 14, dark = 0.45 } = {}) => {
  g.save();
  g.shadowColor = `rgba(4, 6, 20, ${dark})`;
  g.shadowBlur = depth * 1.6 * g.k;
  g.shadowOffsetY = depth * 0.5 * g.k;
  g.fillStyle = color;
  g.beginPath();
  draw(g);
  g.fill();
  g.restore();
};
const shape = (g, color, draw) => {
  g.fillStyle = color;
  g.beginPath();
  draw(g);
  g.fill();
};
const line = (g, color, width, draw) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  draw(g);
  g.stroke();
};
const at = (g, x, y, s, draw, turn = 0) => {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (turn) g.rotate(turn);
  draw(g);
  g.restore();
};
const ridge = (seed, y, height, step) => (g) => {
  const rnd = dice(seed);
  g.moveTo(-300, H + 60);
  g.lineTo(-300, y);
  for (let x = -300; x <= W + 300; x += step) g.quadraticCurveTo(x + step * 0.25, y - height * rnd(), x + step, y - height * rnd() * 0.6);
  g.lineTo(W + 300, H + 60);
};
const stars = (g, t, n, bottom, seed = 5) => {
  const rnd = dice(seed);
  for (let i = 0; i < n; i++) {
    const [x, y, r] = [rnd() * W, rnd() * bottom, 1.2 + rnd() * 2.6];
    g.globalAlpha = 0.45 + 0.5 * Math.abs(wave(t, 0.7 + rnd(), i));
    shape(g, '#fff1cf', () => g.arc(x, y, r, 0, TAU));
  }
  g.globalAlpha = 1;
};
const dust = (g, t, n, color, { seed = 9, up = 12, size = 3 } = {}) => {
  const rnd = dice(seed);
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [rnd(), rnd(), rnd()];
    const y = ((b * H - t * up * (0.4 + c)) % H + H) % H;
    g.globalAlpha = 0.18 + 0.5 * c * Math.abs(wave(t, 0.9, i));
    shape(g, color, () => g.arc(a * W + 26 * wave(t, 0.4, i), y, size * (0.4 + c), 0, TAU));
  }
  g.globalAlpha = 1;
};

// ---- who and what ----

/** The hero: goggles, a long red scarf, a coat that is too big. Feet at 0,0, about 200 tall. */
export function hero(g, t, { arm = 0, other = 0.35, look = 1, shine = null } = {}) {
  g.save();
  g.scale(look, 1);
  const wind = (x) => 9 * wave(t, 4, x) + 5 * wave(t, 6.3, x * 1.7);
  sheet(g, '#c8372d', () => {
    g.moveTo(-6, -122);
    g.bezierCurveTo(-46, -132 + wind(0), -78, -112 + wind(1), -118, -126 + wind(2));
    g.lineTo(-112, -100 + wind(2.2));
    g.bezierCurveTo(-74, -90 + wind(1.2), -44, -106 + wind(0.3), -4, -100);
  }, { depth: 5 });
  const boot = (x) => sheet(g, '#3a2417', () => { g.roundRect(x - 11, -34, 22, 34, 6); g.roundRect(x - 11, -13, 33, 13, 6); }, { depth: 3 });
  boot(-15);
  boot(14);
  sheet(g, '#7a4d24', () => g.roundRect(-46, -112, 30, 56, 9), { depth: 5 }); // backpack
  const sleeve = (turn, front) => at(g, front ? 8 : 2, -104, 1, () => {
    sheet(g, front ? '#e09a3a' : '#a86a22', () => g.roundRect(-9, -4, 19, 54, 9), { depth: 4 });
    shape(g, '#f0c49a', () => g.arc(0, 54, 9, 0, TAU));
  }, -turn);
  sleeve(other, false);
  sheet(g, fade(g, -118, -24, '#f0b04c', '#c9812a'), () => { // coat
    g.moveTo(-20, -114);
    g.lineTo(21, -114);
    g.quadraticCurveTo(30, -70, 38, -24);
    g.quadraticCurveTo(2, -16, -36, -24);
    g.quadraticCurveTo(-29, -70, -20, -114);
  }, { depth: 6 });
  line(g, '#8a531a', 3, () => { g.moveTo(4, -106); g.lineTo(6, -25); });
  for (const y of [-88, -66, -44]) shape(g, '#5a3413', () => g.arc(-4, y, 3.2, 0, TAU));
  sleeve(arm, true);
  sheet(g, '#c8372d', () => g.roundRect(-25, -128, 49, 21, 10), { depth: 4 });
  sheet(g, '#f0c49a', () => { g.ellipse(2, -154, 31, 32, 0, 0, TAU); }, { depth: 5 });
  sheet(g, '#2a1a14', () => { // hair
    g.moveTo(-31, -144);
    g.bezierCurveTo(-46, -192, -8, -204, 12, -194);
    g.lineTo(18, -203);
    g.lineTo(24, -189);
    g.quadraticCurveTo(38, -184, 35, -164);
    g.quadraticCurveTo(12, -176, -12, -168);
    g.quadraticCurveTo(-21, -158, -22, -142);
  }, { depth: 3 });
  line(g, '#5a3413', 7, () => { g.moveTo(-31, -170); g.quadraticCurveTo(2, -186, 35, -174); });
  for (const x of [0, 24]) {
    shape(g, '#c98f2d', () => g.arc(x, -180, 12.5, 0, TAU));
    shape(g, '#7ff3e4', () => g.arc(x, -180, 8.5, 0, TAU));
    shape(g, '#ffffffcc', () => g.arc(x + 3, -183, 2.7, 0, TAU));
  }
  const shut = Math.sin(t * 1.3) > 0.985;
  for (const x of [8, 24]) shape(g, '#2a1a14', () => g.ellipse(x, -152, 3.4, shut ? 0.7 : 4.8, 0, 0, TAU));
  shape(g, '#e59a7a', () => g.arc(0, -142, 5, 0, TAU));
  line(g, '#8a3b2a', 3, () => g.arc(16, -144, 8, 0.25, 2.2));
  if (shine) { // the phone in the hand
    const [x, y] = [8 + Math.sin(arm) * 62, -104 + Math.cos(arm) * 62];
    at(g, x, y, 1, () => {
      shape(g, '#1a2030', () => g.roundRect(-11, -20, 22, 38, 4));
      shape(g, shine, () => g.roundRect(-8, -16, 16, 30, 2));
    }, 0.12);
    glow(g, x, y, 150, shine, 0.85);
  }
  g.restore();
}

/** The machine: a brass and turquoise egg with a round window, three rings and a lamp. Ground at 0,0, about 330 tall. */
export function machine(g, t, { power = 1, rider = false, tilt = 0, legs = true } = {}) {
  g.save();
  g.rotate(tilt);
  const cy = -178;
  const ring = (rx, ry, turn, front) => {
    g.save();
    g.translate(0, cy);
    g.rotate(turn);
    line(g, front ? '#f0c25a' : '#9a6b22', 11, () => g.ellipse(0, 0, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : TAU));
    const a = t * (1 + power * 2);
    for (let i = 0; i < 5; i++) {
      const q = (a + (i * TAU) / 5) % TAU;
      if ((q < Math.PI) === front) shape(g, '#fff0b8', () => g.arc(rx * Math.cos(q), ry * Math.sin(q), 7, 0, TAU));
    }
    g.restore();
  };
  glow(g, 0, cy, 420, '#ffb84a', 0.5 * power);
  ring(186, 44, -0.22, false);
  ring(168, 50, 0.42, false);
  if (legs) for (const x of [-1, 1]) {
    line(g, '#8a5a1c', 13, () => { g.moveTo(x * 62, -76); g.lineTo(x * 104, -12); });
    line(g, '#c98f2d', 6, () => { g.moveTo(x * 60, -76); g.lineTo(x * 102, -14); });
    sheet(g, '#c98f2d', () => g.ellipse(x * 106, -7, 27, 9, 0, 0, TAU), { depth: 4 });
  }
  sheet(g, fade(g, cy - 150, cy + 130, '#3fc7bb', '#1d8a86', '#0d4a52'), () => { // egg
    g.moveTo(0, cy - 142);
    g.bezierCurveTo(92, cy - 138, 122, cy - 30, 116, cy + 20);
    g.bezierCurveTo(110, cy + 92, 56, cy + 122, 0, cy + 122);
    g.bezierCurveTo(-56, cy + 122, -110, cy + 92, -116, cy + 20);
    g.bezierCurveTo(-122, cy - 30, -92, cy - 138, 0, cy - 142);
  }, { depth: 16 });
  shape(g, '#ffffff2b', () => { g.moveTo(-88, cy - 40); g.bezierCurveTo(-82, cy - 100, -46, cy - 126, -18, cy - 128); g.bezierCurveTo(-52, cy - 104, -70, cy - 70, -72, cy - 34); });
  line(g, '#0d4a5288', 3, () => { g.moveTo(-112, cy + 44); g.quadraticCurveTo(0, cy + 84, 112, cy + 44); });
  for (let i = -4; i <= 4; i++) shape(g, '#f0c25a', () => g.arc(i * 25, cy + 88 - i * i * 1.6, 4.4, 0, TAU));
  sheet(g, '#c98f2d', () => g.arc(0, cy - 18, 71, 0, TAU), { depth: 6 });
  shape(g, '#f7d98a', () => g.arc(0, cy - 18, 61, 0, TAU));
  const inside = g.createRadialGradient(0, cy, 6, 0, cy - 18, 56);
  inside.addColorStop(0, '#fff3c4');
  inside.addColorStop(1, power > 0.3 ? '#ff9d2e' : '#7a4a1a');
  shape(g, inside, () => g.arc(0, cy - 18, 54, 0, TAU));
  if (rider) {
    g.save();
    g.beginPath();
    g.arc(0, cy - 18, 54, 0, TAU);
    g.clip();
    at(g, -2, cy + 108, 0.86, () => hero(g, t, { arm: 2.5 + 0.25 * wave(t, 9) }));
    g.restore();
  }
  shape(g, '#ffffff66', () => { g.arc(0, cy - 18, 50, 3.5, 4.5); g.arc(0, cy - 18, 41, 4.5, 3.5, true); });
  line(g, '#c98f2d', 7, () => { g.moveTo(0, cy - 140); g.lineTo(0, cy - 176); });
  const blink = 0.65 + 0.35 * wave(t, 5);
  shape(g, '#ffdf7a', () => g.arc(0, cy - 186, 14, 0, TAU));
  glow(g, 0, cy - 186, 130, '#ffcf5a', power * blink);
  ring(168, 50, 0.42, true);
  ring(186, 44, -0.22, true);
  glow(g, 0, cy - 18, 190, '#ffb84a', 0.42 * power * blink);
  g.restore();
}

/** A guard of Persepolis: tall fluted crown, curled beard, long folded robe, spear. Feet at 0,0, about 300 tall. */
function guard(g, t, { fright = 0 } = {}) {
  g.save();
  g.rotate(-0.06 * fright + 0.006 * wave(t, 18) * fright);
  const spear = 104;
  line(g, '#6b3d1a', 8, () => { g.moveTo(spear, 6); g.lineTo(spear + 6, -372); });
  sheet(g, '#d9dce0', () => { g.moveTo(spear + 6, -432); g.lineTo(spear + 21, -386); g.lineTo(spear + 6, -366); g.lineTo(spear - 9, -386); }, { depth: 3 });
  for (const x of [-26, 22]) sheet(g, '#5a2c17', () => g.roundRect(x - 26, -14, 46, 14, 7), { depth: 3 });
  sheet(g, fade(g, -228, 0, '#d8892c', '#a3501f'), () => {
    g.moveTo(-44, -222);
    g.lineTo(44, -222);
    g.quadraticCurveTo(56, -100, 62, -10);
    g.quadraticCurveTo(0, 4, -62, -10);
    g.quadraticCurveTo(-56, -100, -44, -222);
  }, { depth: 9 });
  for (let i = -3; i <= 3; i++) line(g, '#7a3514aa', 3, () => { g.moveTo(i * 6, -112); g.quadraticCurveTo(i * 13, -60, i * 17, -10); });
  for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) { // the round flowers known from the glazed bricks
    const [x, y] = [i * 26, -200 + r * 27];
    shape(g, '#f7e3b5', () => g.arc(x, y, 8, 0, TAU));
    shape(g, '#2b7f86', () => g.arc(x, y, 3.4, 0, TAU));
  }
  shape(g, '#2b7f86', () => g.rect(-51, -122, 102, 13));
  shape(g, '#f0c25a', () => g.rect(-51, -110, 102, 4));
  shape(g, '#2b7f86', () => { g.moveTo(-61, -30); g.quadraticCurveTo(0, -16, 61, -30); g.lineTo(62, -12); g.quadraticCurveTo(0, 2, -62, -12); });
  sheet(g, '#c47425', () => { // arm with the spear
    g.moveTo(30, -218);
    g.quadraticCurveTo(76, -214, 110, -172);
    g.lineTo(96, -148);
    g.quadraticCurveTo(66, -172, 34, -168);
  }, { depth: 5 });
  shape(g, '#a8683f', () => g.arc(106, -160, 13, 0, TAU));
  at(g, -36, -206, 1, () => { // the other arm goes up in fright
    sheet(g, '#c47425', () => g.roundRect(-14, -4, 28, 82, 13), { depth: 5 });
    shape(g, '#a8683f', () => g.arc(0, 84, 13, 0, TAU));
    for (const q of [-0.6, 0, 0.6]) line(g, '#a8683f', 6, () => { g.moveTo(0, 84); g.lineTo(Math.sin(q) * 25, 84 + Math.cos(q) * 25); });
  }, 0.35 + 1.75 * fright);
  sheet(g, '#a8683f', () => g.ellipse(-4, -258, 34, 38, 0, 0, TAU), { depth: 5 });
  sheet(g, '#1d1412', () => { // beard and hair in curls
    g.moveTo(26, -286);
    g.quadraticCurveTo(48, -262, 38, -232);
    g.quadraticCurveTo(26, -226, 20, -240);
    g.quadraticCurveTo(10, -198, -22, -200);
    g.quadraticCurveTo(-46, -206, -39, -250);
    g.quadraticCurveTo(-26, -238, 2, -244);
    g.quadraticCurveTo(18, -254, 18, -286);
  }, { depth: 3 });
  for (let i = 0; i < 9; i++) line(g, '#4a332c', 2.4, () => g.arc(-27 + (i % 3) * 17 + (i > 5 ? 5 : 0), -232 + Math.floor(i / 3) * 11, 4.6, 0, 4.4));
  shape(g, '#5a1f14', () => g.ellipse(-17, -243, 7, 2.5 + 7 * fright, 0, 0, TAU));
  for (const x of [-27, -6]) {
    shape(g, '#fff6e4', () => g.ellipse(x, -266, 7.5, 5 + 4 * fright, 0, 0, TAU));
    shape(g, '#1d1412', () => g.arc(x - 2.4, -265, 3.5, 0, TAU));
    line(g, '#1d1412', 4, () => { g.moveTo(x - 9, -279 - 7 * fright); g.lineTo(x + 8, -281 - 7 * fright); });
  }
  sheet(g, fade(g, -350, -284, '#f0c25a', '#c98f2d'), () => { g.moveTo(-42, -284); g.lineTo(-50, -344); g.lineTo(42, -344); g.lineTo(34, -284); }, { depth: 6 });
  for (let i = -3; i <= 3; i++) line(g, '#8a5a1c', 3, () => { g.moveTo(-4 + i * 11, -288); g.lineTo(-4 + i * 13, -341); });
  g.restore();
}

/** Front half of a bull that carries the roof. */
const bull = (g, color) => sheet(g, color, () => {
  g.moveTo(0, 0);
  g.lineTo(0, -44);
  g.quadraticCurveTo(28, -50, 44, -66);
  g.lineTo(42, -88);
  g.quadraticCurveTo(52, -80, 56, -72);
  g.quadraticCurveTo(66, -70, 72, -60);
  g.lineTo(94, -44);
  g.quadraticCurveTo(95, -34, 82, -34);
  g.quadraticCurveTo(70, -35, 64, -28);
  g.quadraticCurveTo(62, -16, 66, -8);
  g.lineTo(82, -8);
  g.lineTo(82, 0);
}, { depth: 5 });

/** A column, foot at 0,0. */
function column(g, height, light, dark, { bulls = true } = {}) {
  sheet(g, dark, () => { g.moveTo(-42, 0); g.quadraticCurveTo(-38, -34, -25, -46); g.lineTo(25, -46); g.quadraticCurveTo(38, -34, 42, 0); }, { depth: 7 });
  const f = g.createLinearGradient(-24, 0, 24, 0);
  [dark, light, light, dark].forEach((c, i) => f.addColorStop(i / 3, c));
  sheet(g, f, () => { g.moveTo(-24, -46); g.lineTo(-19, -height); g.lineTo(19, -height); g.lineTo(24, -46); }, { depth: 9 });
  for (let i = -2; i <= 2; i++) line(g, `${dark}99`, 2.4, () => { g.moveTo(i * 9, -48); g.lineTo(i * 7.4, -height); });
  if (!bulls) return;
  sheet(g, light, () => g.roundRect(-28, -height - 40, 56, 42, 8), { depth: 4 });
  for (const y of [8, 24]) line(g, dark, 3, () => { g.moveTo(-26, -height - y); g.lineTo(26, -height - y); });
  for (const s of [1, -1]) {
    g.save();
    g.translate(0, -height - 38);
    g.scale(s, 1);
    bull(g, light);
    shape(g, dark, () => g.arc(68, -52, 3.4, 0, TAU));
    g.restore();
  }
}

// ---- the five scenes ----

function yard(g, t, p) {
  g.fillStyle = fade(g, 0, H, '#131a4a', '#2c2f7a', '#7a4a8c', '#d8785a');
  g.fillRect(-300, 0, W + 600, H);
  stars(g, t, 90, 520);
  at(g, 1270 - p * 14, 190, 1, () => {
    glow(g, 0, 0, 330, '#ffe9b0', 0.55);
    sheet(g, '#fff0c4', () => g.arc(0, 0, 74, 0, TAU), { depth: 5 });
    for (const [x, y, r] of [[-24, -18, 14], [22, 12, 19], [-10, 34, 9]]) shape(g, '#f0d79a', () => g.arc(x, y, r, 0, TAU));
  });
  g.save(); g.translate(-p * 26, 0); sheet(g, '#4a3a80', ridge(3, 590, 190, 190)); g.restore();
  g.save(); g.translate(-p * 46, 0); // the small town
  const rnd = dice(12);
  for (let x = -140; x < W + 200; x += 118) {
    const h = 90 + rnd() * 130;
    sheet(g, '#2f2a66', () => { g.rect(x, 700 - h, 122, 300); if (rnd() > 0.55) g.arc(x + 61, 700 - h, 40, Math.PI, 0); }, { depth: 9 });
    for (let k = 0; k < 2; k++) if (rnd() > 0.35) shape(g, rnd() > 0.25 ? '#ffc45a' : '#5a5298', () => g.roundRect(x + 22 + k * 46, 726 - h, 24, 34, [12, 12, 2, 2]));
  }
  g.restore();
  g.save(); g.translate(-p * 78, 0); // our house
  sheet(g, '#1f1d50', () => { g.rect(-300, 330, 640, 600); g.rect(-300, 306, 664, 30); }, { depth: 18 });
  sheet(g, '#ffb84a', () => g.roundRect(120, 420, 120, 160, [60, 60, 4, 4]), { depth: 2 });
  line(g, '#1f1d50', 8, () => { g.moveTo(180, 420); g.lineTo(180, 580); g.moveTo(120, 500); g.lineTo(240, 500); });
  glow(g, 180, 500, 230, '#ffb84a', 0.6);
  shape(g, '#1f1d50', () => g.arc(210, 538, 17, 0, TAU)); // somebody is watching
  shape(g, '#1f1d50', () => g.ellipse(210, 580, 27, 26, 0, Math.PI, 0));
  g.restore();
  g.save(); g.translate(-p * 100, 0);
  sheet(g, '#262259', ridge(31, 742, 34, 210), { depth: 18 });
  glow(g, 930, 770, 520, '#ffab3d', 0.55);
  at(g, 930, 800, 1.42, () => machine(g, t, { power: 0.9 + 0.1 * wave(t, 3) }));
  at(g, 610, 806, 1.18, () => hero(g, t, { arm: 1.75 + 0.16 * wave(t, 3), other: -0.25 }));
  g.restore();
  g.save(); g.translate(-p * 170, 0); // leaves right in front of the camera
  for (const [x, y, s, a] of [[60, 930, 2.1, -0.3], [250, 960, 1.6, 0.25], [1490, 940, 2.2, 0.3], [1310, 975, 1.5, -0.2]]) at(g, x, y, s, () => {
    for (let i = -3; i <= 3; i++) sheet(g, '#0c0d2c', () => { g.moveTo(0, 0); g.quadraticCurveTo(i * 26 - 12, -74, i * 38, -118 + Math.abs(i) * 17); g.quadraticCurveTo(i * 24 + 13, -58, 5, 0); }, { depth: 5 });
  }, a + 0.03 * wave(t, 1.1, x));
  g.restore();
  dust(g, t, 40, '#ffd98a', { up: 16 });
}

const YEARS = ['۲۰۲۷', '۱۹۶۹', '۱۵۰۰', '۱۰۰۰', '۶۰۰', '۰', '۳۰۰-', '۵۰۰-'];
function tunnel(g, t, p) {
  const [cx, cy] = [W / 2 + 60 * wave(t, 0.5) - p * 40, H / 2 - 20 + 30 * wave(t, 0.7)];
  g.fillStyle = '#fff3c4';
  g.fillRect(-300, -50, W + 600, H + 100);
  const colors = ['#0c2348', '#113a63', '#125a78', '#17807f', '#2fa88e', '#86cf8f', '#e6d36a', '#ffc04d'];
  const n = 13;
  for (let i = n - 1; i >= -1; i--) { // each sheet has a hole, and we fly through them
    const z = i - ((t * 0.85) % 1);
    const r = 1180 * Math.pow(0.735, z + 1);
    const turn = (i - Math.floor(t * 0.85) * -1) * 0.5 + t * 0.16;
    const id = i + Math.floor(t * 0.85);
    const [x, y] = [W / 2 + (cx - W / 2) * Math.min(1, z / 6), H / 2 + (cy - H / 2) * Math.min(1, z / 6)];
    const near = Math.max(0, Math.min(1, z + 1));
    g.globalAlpha = near;
    sheet(g, colors[Math.max(0, Math.min(7, Math.round(z * 0.95)))], () => {
      g.rect(-400, -300, W + 800, H + 600);
      const teeth = 9 + ((id * 7) % 5);
      for (let k = teeth * 6; k >= 0; k--) {
        const a = (k / (teeth * 6)) * TAU;
        const q = r * (1 + 0.085 * Math.sin(a * teeth + turn * 3) + 0.03 * Math.sin(a * 3 + id));
        const [px, py] = [x + q * Math.cos(a + turn), y + q * 0.8 * Math.sin(a + turn)];
        k === teeth * 6 ? g.moveTo(px, py) : g.lineTo(px, py);
      }
      g.closePath();
    }, { depth: 26, dark: 0.6 });
    if (id % 2 === 0 && z > 0.2 && z < 7) { // years rush by
      const a = id * 2.1 + t * 0.12;
      at(g, x + r * 1.1 * Math.cos(a), y + r * 0.87 * Math.sin(a), r / 470, () => {
        g.font = '400 74px Lalezar, Vazirmatn';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.direction = 'rtl';
        g.fillStyle = '#fff3c4d8';
        g.fillText(YEARS[(((id / 2) | 0) % 8 + 8) % 8], 0, 0);
      }, 0.3 * Math.sin(id));
    } else if (z > 0.2 && z < 7) { // and clocks
      const a = id * 2.1 + 1.4 - t * 0.12;
      at(g, x + r * 1.1 * Math.cos(a), y + r * 0.87 * Math.sin(a), r / 520, () => {
        sheet(g, '#f3ead6', () => g.arc(0, 0, 60, 0, TAU), { depth: 8 });
        line(g, '#c98f2d', 9, () => g.arc(0, 0, 60, 0, TAU));
        for (let k = 0; k < 12; k++) line(g, '#12322f', 4, () => { g.moveTo(47 * Math.cos(k * TAU / 12), 47 * Math.sin(k * TAU / 12)); g.lineTo(52 * Math.cos(k * TAU / 12), 52 * Math.sin(k * TAU / 12)); });
        line(g, '#12322f', 6, () => { g.moveTo(0, 0); g.lineTo(28 * Math.cos(-t * 1.3), 28 * Math.sin(-t * 1.3)); g.moveTo(0, 0); g.lineTo(43 * Math.cos(-t * 9), 43 * Math.sin(-t * 9)); });
      }, 0.4 * Math.sin(id * 3));
    }
    g.globalAlpha = 1;
  }
  glow(g, cx, cy, 520, '#ffe08a', 0.75);
  const rnd = dice(77);
  for (let i = 0; i < 46; i++) { // light streaks
    const a = rnd() * TAU;
    const q = ((rnd() + t * (0.5 + rnd() * 0.5)) % 1) ** 2;
    const [r0, r1] = [130 + q * 900, 150 + q * 1060];
    line(g, `rgba(255, 246, 214, ${0.75 * q})`, 1.5 + 5 * q, () => { g.moveTo(cx + r0 * Math.cos(a), cy + r0 * 0.8 * Math.sin(a)); g.lineTo(cx + r1 * Math.cos(a), cy + r1 * 0.8 * Math.sin(a)); });
  }
  at(g, W / 2 - 30 + 46 * wave(t, 1.1) - p * 90, 690 + 22 * wave(t, 1.7), 1.5, () => machine(g, t * 1.6, { rider: true, tilt: 0.2 * wave(t, 1.3), legs: false }));
}

function palace(g, t, p) {
  g.fillStyle = fade(g, 0, 760, '#1c4a7a', '#4a86a3', '#f2b266', '#f7d58c');
  g.fillRect(-300, 0, W + 600, H);
  glow(g, 1090 - p * 8, 420, 640, '#ffd27a', 0.9);
  sheet(g, '#fff0c4', () => g.arc(1090 - p * 8, 420, 92, 0, TAU), { depth: 3, dark: 0.1 });
  g.save(); g.translate(-p * 16, 0);
  for (const [x, y, s] of [[240, 170, 1], [820, 110, 0.7], [1400, 210, 0.9]]) at(g, x + 14 * t, y, s, () => sheet(g, '#ffe7bd', () => { g.ellipse(0, 0, 130, 21, 0, 0, TAU); g.ellipse(-34, -19, 62, 23, 0, 0, TAU); g.ellipse(42, -14, 50, 19, 0, 0, TAU); }, { depth: 9, dark: 0.22 }));
  sheet(g, '#c9785a', ridge(8, 560, 260, 260), { dark: 0.3 });
  g.restore();
  g.save(); g.translate(-p * 30, 0); sheet(g, '#a8574a', ridge(21, 620, 170, 200), { dark: 0.35 }); g.restore();
  g.save(); g.translate(-p * 46, 0); // far hall, roof already on
  for (let i = 0; i < 6; i++) at(g, 660 + i * 118, 690, 0.72, () => column(g, 400, '#e8b87a', '#a86a44'));
  sheet(g, '#8a4a34', () => { g.rect(580, 288, 760, 34); g.rect(600, 262, 720, 30); }, { depth: 10 });
  for (let i = 0; i < 18; i++) sheet(g, '#c98452', () => { g.moveTo(604 + i * 40, 262); g.lineTo(604 + i * 40, 244); g.lineTo(612 + i * 40, 244); g.lineTo(612 + i * 40, 230); g.lineTo(624 + i * 40, 230); g.lineTo(624 + i * 40, 244); g.lineTo(632 + i * 40, 244); g.lineTo(632 + i * 40, 262); }, { depth: 2 });
  g.restore();
  g.save(); g.translate(-p * 70, 0); // terrace with stairs
  sheet(g, '#d99a5e', () => { g.moveTo(400, 960); g.lineTo(400, 690); g.lineTo(1960, 690); g.lineTo(1960, 960); }, { depth: 14 });
  sheet(g, '#c4814a', () => { g.moveTo(190, 960); for (let i = 0; i <= 9; i++) { g.lineTo(190 + i * 40, 900 - i * 23); g.lineTo(230 + i * 40, 900 - i * 23); } g.lineTo(600, 960); }, { depth: 10 });
  for (let i = 0; i < 13; i++) at(g, 660 + i * 74, 760, 0.55, () => { // little people carved in the wall
    shape(g, '#a8683f', () => { g.arc(0, -96, 15, 0, TAU); g.rect(-13, -128, 26, 24); g.moveTo(-20, -80); g.lineTo(20, -80); g.lineTo(30, 0); g.lineTo(-30, 0); });
    line(g, '#a8683f', 5, () => { g.moveTo(31, 0); g.lineTo(31, -138); });
  });
  line(g, '#a8683f', 5, () => { g.moveTo(600, 772); g.lineTo(1960, 772); });
  g.restore();
  g.save(); g.translate(-p * 104, 0); // big columns, one still being built
  at(g, 1480, 860, 1.42, () => column(g, 480, '#f0c78c', '#a8643c'));
  at(g, 1180, 830, 1.12, () => column(g, 300, '#f0c78c', '#a8643c', { bulls: false }));
  for (const x of [1090, 1270]) line(g, '#6b3d1a', 11, () => { g.moveTo(x, 836); g.lineTo(x, 380); });
  for (const y of [720, 600, 480]) { line(g, '#6b3d1a', 9, () => { g.moveTo(1074, y); g.lineTo(1288, y); }); line(g, '#6b3d1a88', 6, () => { g.moveTo(1090, y); g.lineTo(1270, y + 118); }); }
  const lift = 330 + 16 * wave(t, 0.8);
  line(g, '#4a2a12', 4, () => { g.moveTo(1180, 230); g.lineTo(1180, lift); });
  line(g, '#6b3d1a', 12, () => { g.moveTo(1070, 380); g.lineTo(1180, 226); g.lineTo(1290, 380); });
  sheet(g, '#f0c78c', () => g.roundRect(1152, lift, 56, 62, 5), { depth: 6 });
  for (const [x, y, c, s] of [[1130, 594, '#2b7f86', 1], [1232, 714, '#c8372d', -1], [1120, 474, '#f0c25a', 1]]) at(g, x, y, 0.62, () => { // workers
    g.scale(s, 1);
    sheet(g, c, () => { g.moveTo(-15, -78); g.lineTo(15, -78); g.lineTo(23, 0); g.lineTo(-23, 0); }, { depth: 3 });
    shape(g, '#8a5230', () => g.arc(0, -94, 16, 0, TAU));
    shape(g, '#3a2018', () => g.arc(0, -100, 17, Math.PI, 0));
    line(g, '#8a5230', 8, () => { g.moveTo(8, -70); g.lineTo(34, -96 + 9 * wave(t, 5, x)); });
  });
  g.restore();
  g.save(); g.translate(-p * 126, 0);
  sheet(g, '#8a4a30', ridge(44, 842, 22, 240), { depth: 16 });
  glow(g, 330, 800, 330, '#ffcf6a', 0.5);
  at(g, 330, 868, 1.02, () => machine(g, t, { power: 0.8, tilt: -0.05 }));
  for (let i = 0; i < 6; i++) { // landing dust
    g.globalAlpha = 0.3;
    shape(g, '#f7d9a8', () => g.arc(190 + i * 58 + 8 * wave(t, 0.8, i), 872 + (i % 2) * 7, 30 + 11 * wave(t, 0.6, i * 2), 0, TAU));
  }
  g.globalAlpha = 1;
  at(g, 640, 872, 1.1, () => hero(g, t, { arm: 2.5 + 0.35 * wave(t, 6), other: -2.3 - 0.3 * wave(t, 6.4) }));
  g.restore();
  dust(g, t, 34, '#fff0c4', { up: 8 });
}

function meeting(g, t, p) {
  g.fillStyle = fade(g, 0, H, '#140d2e', '#3a1a48', '#8a2f3a', '#e0702f');
  g.fillRect(-300, 0, W + 600, H);
  stars(g, t, 60, 400, 8);
  g.save(); g.translate(-p * 34, 0);
  for (let i = 0; i < 8; i++) at(g, 60 + i * 212, 800, 1, () => column(g, 520, '#7a3a48', '#4a1f38'));
  sheet(g, '#4a1f38', () => { g.rect(-300, 126, W + 600, 46); g.rect(-300, 96, W + 600, 24); }, { depth: 16 });
  g.restore();
  g.save(); g.translate(-p * 62, 0);
  for (const x of [210, 1420]) { // the great gate, and fire bowls
    sheet(g, '#5a2636', () => { g.rect(x - 116, 180, 232, 700); g.rect(x - 140, 150, 280, 44); }, { depth: 20 });
    for (let k = 0; k < 3; k++) for (let i = -1; i <= 1; i++) { shape(g, '#8a4048', () => g.arc(x + i * 66, 250 + k * 64, 22, 0, TAU)); for (let q = 0; q < 8; q++) shape(g, '#c4705a', () => g.arc(x + i * 66 + 13 * Math.cos(q * TAU / 8), 250 + k * 64 + 13 * Math.sin(q * TAU / 8), 5, 0, TAU)); }
  }
  g.restore();
  g.save(); g.translate(-p * 82, 0);
  sheet(g, '#3a1626', ridge(3, 806, 12, 300), { depth: 18 });
  for (const x of [430, 1236]) {
    line(g, '#c98f2d', 13, () => { g.moveTo(x, 760); g.lineTo(x - 40, 832); g.moveTo(x, 760); g.lineTo(x + 40, 832); });
    glow(g, x, 670, 390, '#ff8a2e', 0.7 + 0.1 * wave(t, 11, x));
    for (const [c, s] of [['#e0502a', 1], ['#ff9a35', 0.7], ['#ffe08a', 0.4]]) at(g, x, 742, s, () => shape(g, c, () => {
      const f = (k) => 13 * wave(t, 9 + k, x + k);
      g.moveTo(-50, 0);
      g.bezierCurveTo(-62, -58, -20 + f(0), -76, -22 + f(1), -134);
      g.bezierCurveTo(6, -110, 8 + f(2), -90, 10, -78);
      g.bezierCurveTo(22, -90, 26 + f(3), -104, 25 + f(3), -116);
      g.bezierCurveTo(60, -60, 62, -30, 50, 0);
    }));
    sheet(g, '#c98f2d', () => { g.moveTo(x - 66, 730); g.lineTo(x + 66, 730); g.quadraticCurveTo(x + 48, 776, x, 776); g.quadraticCurveTo(x - 48, 776, x - 66, 730); }, { depth: 7 });
  }
  const scare = 0.75 + 0.25 * wave(t, 2.2);
  at(g, 980, 868, 1.72, () => guard(g, t, { fright: scare }));
  at(g, 650, 872, 1.56, () => hero(g, t, { arm: 1.72 + 0.05 * wave(t, 2), other: -0.4, shine: '#8ff4ff' }));
  glow(g, 800, 640, 330, '#7fe9ff', 0.5);
  g.restore();
  dust(g, t, 60, '#ffb45a', { up: 60, size: 3.4 });
}

function dawn(g, t, p) {
  g.fillStyle = fade(g, 0, 820, '#3a6aa8', '#8a9cc9', '#f2a9a0', '#ffd88a');
  g.fillRect(-300, 0, W + 600, H);
  stars(g, t, 16, 190, 2);
  const rise = 560 - Math.min(60, t * 7);
  g.save(); // sun rays of paper
  g.translate(620 - p * 8, rise);
  for (let i = 0; i < 18; i++) { g.rotate(TAU / 18); g.globalAlpha = 0.2; shape(g, '#fff3c4', () => { g.moveTo(0, 0); g.lineTo(1300, -86); g.lineTo(1300, 86); }); }
  g.globalAlpha = 1;
  g.restore();
  glow(g, 620 - p * 8, rise, 560, '#ffe9a0', 0.9);
  sheet(g, '#fff3c4', () => g.arc(620 - p * 8, rise, 104, 0, TAU), { depth: 3, dark: 0.1 });
  g.save(); g.translate(-p * 26, 0); sheet(g, '#b57a9a', ridge(3, 590, 190, 190), { dark: 0.3 }); g.restore();
  g.save(); g.translate(-p * 46, 0);
  const rnd = dice(12);
  for (let x = -140; x < W + 200; x += 118) { const h = 90 + rnd() * 130; sheet(g, '#8a5a86', () => { g.rect(x, 700 - h, 122, 300); if (rnd() > 0.55) g.arc(x + 61, 700 - h, 40, Math.PI, 0); }, { depth: 9, dark: 0.3 }); }
  for (let i = 0; i < 6; i++) { const [x, y] = [260 + i * 70 + t * 24, 250 + (i % 3) * 42 - i * 9]; line(g, '#3a3a66', 5, () => { const f = 13 * wave(t, 8, i); g.moveTo(x - 21, y - f); g.quadraticCurveTo(x - 7, y - 9, x, y + 4); g.quadraticCurveTo(x + 7, y - 9, x + 21, y - f); }); }
  g.restore();
  g.save(); g.translate(-p * 78, 0);
  sheet(g, '#6a4676', () => { g.rect(1210, 330, 720, 600); g.rect(1186, 306, 760, 30); }, { depth: 18, dark: 0.35 });
  sheet(g, '#ffd98a', () => g.roundRect(1330, 420, 120, 160, [60, 60, 4, 4]), { depth: 2 });
  line(g, '#6a4676', 8, () => { g.moveTo(1390, 420); g.lineTo(1390, 580); g.moveTo(1330, 500); g.lineTo(1450, 500); });
  sheet(g, '#3f2a56', () => g.roundRect(1520, 560, 130, 300, [65, 65, 0, 0]), { depth: 4 });
  g.restore();
  g.save(); g.translate(-p * 100, 0);
  sheet(g, '#4a7a62', ridge(31, 742, 34, 210), { depth: 18 });
  for (let i = 0; i < 7; i++) { // tired smoke
    const q = (t * 0.22 + i / 7) % 1;
    g.globalAlpha = 0.5 * (1 - q);
    shape(g, '#f7e9dc', () => g.arc(462 + 46 * wave(q * 7, 1, i), 392 - q * 300, 20 + 62 * q, 0, TAU));
  }
  g.globalAlpha = 1;
  at(g, 450, 806, 1.32, () => machine(g, t * 0.35, { power: 0.28, tilt: 0.09 }));
  at(g, 860, 812, 1.3, () => hero(g, t, { arm: 2.75 + 0.12 * wave(t, 5), other: -0.2 }));
  const [hx, hy] = [860 + 1.3 * (8 + Math.sin(2.75 + 0.12 * wave(t, 5)) * 76), 812 + 1.3 * (-104 + Math.cos(2.75 + 0.12 * wave(t, 5)) * 76)];
  glow(g, hx, hy - 20, 190, '#ffe08a', 0.8);
  at(g, hx, hy, 1, () => { // a small golden cup from back then
    sheet(g, fade(g, -50, 0, '#ffe08a', '#c98f2d'), () => { g.moveTo(-25, -50); g.lineTo(25, -50); g.quadraticCurveTo(21, -8, 6, -4); g.lineTo(15, 8); g.lineTo(-15, 8); g.lineTo(-6, -4); g.quadraticCurveTo(-21, -8, -25, -50); }, { depth: 5 });
    line(g, '#8a5a1c', 3, () => { g.moveTo(-23, -36); g.lineTo(23, -36); });
  });
  g.restore();
  g.save(); g.translate(-p * 170, 0);
  for (const [x, y, s, a, c] of [[60, 930, 2.1, -0.3, '#e0502a'], [250, 960, 1.6, 0.25, '#ffc04d'], [1490, 940, 2.2, 0.3, '#e0502a'], [1310, 975, 1.5, -0.2, '#ffc04d']]) at(g, x, y, s, () => {
    for (let i = -3; i <= 3; i++) { sheet(g, '#1f4a42', () => { g.moveTo(0, 0); g.quadraticCurveTo(i * 26 - 12, -74, i * 38, -118 + Math.abs(i) * 17); g.quadraticCurveTo(i * 24 + 13, -58, 5, 0); }, { depth: 5 }); if (i % 2) for (let q = 0; q < 6; q++) shape(g, c, () => g.arc(i * 38 + 8 * Math.cos(q), -118 + Math.abs(i) * 17 + 8 * Math.sin(q), 6, 0, TAU)); }
  }, a + 0.03 * wave(t, 1.1, x));
  g.restore();
  dust(g, t, 26, '#fff3c4', { up: 14 });
}

const SCENES = [yard, tunnel, palace, meeting, dawn];

let grain;
/** Tiny fibres, so that it looks like paper and not like plastic. */
function fibres(g) {
  if (!grain) {
    grain = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
    const c = grain.getContext('2d');
    const data = c.createImageData(256, 256);
    const rnd = dice(4);
    for (let i = 0; i < data.data.length; i += 4) { const v = rnd() * 255; data.data.set([v, v, v, 20], i); }
    c.putImageData(data, 0, 0);
  }
  g.save();
  g.globalCompositeOperation = 'overlay';
  g.fillStyle = g.createPattern(grain, 'repeat');
  g.fillRect(0, 0, W, H);
  g.restore();
}

/** Draws scene i (0 to 4) so that it fills the box, at second t. */
export function drawScene(g, i, t, { x, y, w, h }, pan = 0) {
  const k = Math.max(w / W, h / H);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.translate(x + (w - W * k) / 2, y + (h - H * k) / 2);
  g.scale(k, k);
  g.k = Math.abs(g.getTransform().a); // shadows do not follow the scale by themselves
  SCENES[i](g, t, pan);
  fibres(g);
  g.restore();
}

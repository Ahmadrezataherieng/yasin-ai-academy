// Everything printed on a part is painted here, so the lesson needs no picture files.
import * as THREE from 'three';

function canvas(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  return c;
}

function texture(c, colour = true) {
  const t = new THREE.CanvasTexture(c);
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function random(seed) {
  let x = seed;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

/** Copper roads on a circuit board. */
function traces(g, w, h, rnd, colour, n) {
  g.strokeStyle = colour;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    let x = rnd() * w;
    let y = rnd() * h;
    const lanes = 1 + ((rnd() * 7) | 0);
    let horizontal = rnd() > 0.5;
    const steps = [];
    for (let k = 0; k < 4; k++) {
      const len = (0.05 + rnd() * 0.22) * w * (rnd() > 0.5 ? 1 : -1);
      steps.push(horizontal ? [len, 0] : [0, len]);
      const d = Math.abs(len) * 0.25;
      steps.push([d * Math.sign(len), d * (rnd() > 0.5 ? 1 : -1)]);
      horizontal = !horizontal;
    }
    for (let l = 0; l < lanes; l++) {
      g.lineWidth = 1.3;
      g.beginPath();
      let px = x + l * 4.5;
      let py = y + l * 4.5;
      g.moveTo(px, py);
      for (const [dx, dy] of steps) g.lineTo((px += dx), (py += dy));
      g.stroke();
      g.fillStyle = colour;
      g.beginPath();
      g.arc(px, py, 2.8, 0, 7);
      g.fill();
    }
  }
}

export function boardTexture() {
  return texture(
    canvas(1024, 1280, (g, w, h) => {
      const rnd = random(11);
      g.fillStyle = '#16211f';
      g.fillRect(0, 0, w, h);
      traces(g, w, h, rnd, '#2c423d', 90);
      traces(g, w, h, rnd, '#3c5a50', 26);
      g.fillStyle = '#cfd8d2';
      g.font = '600 15px monospace';
      for (let i = 0; i < 110; i++) g.fillText('RCLUQ'[(rnd() * 5) | 0] + ((rnd() * 900) | 0), rnd() * w, rnd() * h);
      for (let i = 0; i < 420; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const s = 4 + rnd() * 5;
        g.fillStyle = '#b9bcb8';
        g.fillRect(x - 3, y, s * 2 + 6, s);
        g.fillStyle = rnd() > 0.5 ? '#3a2c20' : '#0c0c0d';
        g.fillRect(x, y, s * 2, s);
      }
    }),
  );
}

export function pcbTexture(base, line, w = 512, h = 256, seed = 3) {
  return texture(
    canvas(w, h, (g) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      traces(g, w, h, random(seed), line, 26);
    }),
  );
}

export function goldFingers(n = 40) {
  return texture(
    canvas(1024, 64, (g, w, h) => {
      g.fillStyle = '#10241c';
      g.fillRect(0, 0, w, h);
      const s = w / n;
      for (let i = 0; i < n; i++) {
        if (i === ((n * 0.45) | 0)) continue;
        const grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#f2cf7a');
        grad.addColorStop(1, '#b98a2e');
        g.fillStyle = grad;
        g.fillRect(i * s + s * 0.17, 4, s * 0.66, h - 8);
      }
    }),
  );
}

export function wood(base = '#6a4a35', dark = '#3f2818', w = 1024, h = 512, seed = 5, wave = 1) {
  const t = texture(
    canvas(w, h, (g) => {
      const rnd = random(seed);
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 240; i++) {
        g.strokeStyle = rnd() > 0.4 ? dark : '#8d6a4d';
        g.globalAlpha = 0.05 + rnd() * 0.16;
        g.lineWidth = 0.6 + rnd() * 3;
        const y = rnd() * h;
        const a = rnd() * 10 * wave;
        const f = 0.002 + rnd() * 0.004;
        g.beginPath();
        for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * f * 6.28 + i) * a);
        g.stroke();
      }
      g.globalAlpha = 1;
    }),
  );
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function lidTexture() {
  return texture(
    canvas(512, 512, (g, w, h) => {
      g.fillStyle = '#c9ccd0';
      g.fillRect(0, 0, w, h);
      const rnd = random(8);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(60,66,74,.10)';
        g.fillRect(0, rnd() * h, w, 1);
      }
      g.fillStyle = '#3b4048';
      g.textAlign = 'center';
      g.font = '800 128px Vazirmatn, sans-serif';
      g.fillText('CPU', w / 2, 250);
      g.font = '600 34px monospace';
      g.fillText('8 CORE   5.0 GHz', w / 2, 318);
      g.fillText('A1395  YASIN', w / 2, 366);
    }),
  );
}

export function label(lines, { w = 512, h = 256, bg = '#f3efe4', ink = '#22262b', size = 64 } = {}) {
  return texture(
    canvas(w, h, (g) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = ink;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.direction = 'rtl';
      lines.forEach((line, i) => {
        const s = i ? size * 0.42 : size;
        g.font = `${i ? 600 : 800} ${s}px Vazirmatn, sans-serif`;
        g.fillText(line, w / 2, h * (lines.length === 1 ? 0.53 : 0.38 + i * 0.32));
      });
    }),
  );
}

/** Letters printed on glowing chips: what RAM or SSD holds right now. */
export function chipLetters(n) {
  const c = canvas(1024, 160, () => {});
  const t = texture(c);
  return {
    texture: t,
    write(text, on) {
      const g = c.getContext('2d');
      const s = c.width / n;
      const letters = [...(text ?? '')];
      g.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < n; i++) {
        const ch = letters[n - 1 - i]; // Persian: the first letter sits on the right
        g.fillStyle = ch && on ? '#ffc04d' : '#141517';
        g.beginPath();
        g.roundRect(i * s + s * 0.09, 8, s * 0.82, c.height - 16, 9);
        g.fill();
        if (ch && on) {
          g.fillStyle = '#2a1703';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = '800 104px Vazirmatn, sans-serif';
          g.fillText(ch, i * s + s / 2, c.height * 0.47);
        } else {
          g.fillStyle = '#5b6067';
          g.textAlign = 'center';
          g.font = '600 17px monospace';
          g.fillText('1G8-32', i * s + s / 2, c.height * 0.55);
        }
      }
      t.needsUpdate = true;
    },
  };
}

const KEY_ROWS = ['ضصثقفغعهخحجچ', 'شسیبلاتنمکگ', 'ظطزرذدپو.'];

/** Where a letter sits on the keyboard: x and row, in key widths. */
export function keySpot(ch) {
  const letter = { آ: 'ا', أ: 'ا', ي: 'ی', ك: 'ک' }[ch] ?? ch;
  for (let r = 0; r < KEY_ROWS.length; r++) {
    const i = [...KEY_ROWS[r]].indexOf(letter);
    if (i >= 0) return { row: r + 1, col: i + 1 };
  }
  return ch === ' ' ? { row: 4, col: 6 } : { row: 0, col: 1 + ((ch.codePointAt(0) ?? 0) % 11) };
}

export function keyLegends() {
  return texture(
    canvas(1400, 500, (g, w, h) => {
      g.fillStyle = '#ffe9c4';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 46px Vazirmatn, sans-serif';
      const cw = w / 14;
      const rh = h / 5;
      [...'۱۲۳۴۵۶۷۸۹۰'].forEach((d, i) => g.fillText(d, (i + 1.5) * cw, rh * 0.5));
      KEY_ROWS.forEach((row, r) => [...row].forEach((ch, i) => g.fillText(ch, (i + 1.5) * cw, rh * (r + 1.45))));
    }),
  );
}

/** The picture on the monitor of the scene. */
export function screenPicture() {
  const c = canvas(1280, 720, () => {});
  const t = texture(c);
  return {
    texture: t,
    draw({ text = '', on = true, note = '' }) {
      const g = c.getContext('2d');
      const { width: w, height: h } = c;
      if (!on) {
        g.fillStyle = '#050607';
        g.fillRect(0, 0, w, h);
      } else {
        const sky = g.createLinearGradient(0, 0, w, h);
        sky.addColorStop(0, '#0f6a63');
        sky.addColorStop(1, '#f29b4b');
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#fffaf0';
        g.beginPath();
        g.roundRect(90, 80, w - 180, h - 160, 30);
        g.fill();
        for (const [i, col] of ['#e5644e', '#f2b63d', '#3fa66b'].entries()) {
          g.fillStyle = col;
          g.beginPath();
          g.arc(140 + i * 44, 126, 13, 0, 7);
          g.fill();
        }
        g.textBaseline = 'middle';
        g.direction = 'rtl';
        if (text) {
          g.fillStyle = '#12322f';
          g.textAlign = 'center';
          g.font = '800 250px Vazirmatn, sans-serif';
          const m = g.measureText(text).width;
          if (m > w - 260) g.font = `800 ${(250 * (w - 260)) / m}px Vazirmatn, sans-serif`;
          g.fillText(text, w / 2, h * 0.54);
        } else if (note) {
          g.fillStyle = '#8b8574';
          g.textAlign = 'center';
          g.font = '700 74px Vazirmatn, sans-serif';
          g.fillText(note, w / 2, h * 0.54);
        }
      }
      t.needsUpdate = true;
    },
  };
}

/** A soft round light. */
export function glowTexture() {
  return texture(
    canvas(128, 128, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      r.addColorStop(0, 'rgba(255,255,255,1)');
      r.addColorStop(0.25, 'rgba(255,255,255,.45)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, w, w);
    }),
  );
}

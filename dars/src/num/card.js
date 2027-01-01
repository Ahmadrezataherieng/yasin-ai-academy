// Yasin's card with his number in lamps, as a picture. The answer is not on it.
import { glow } from './state.js';
import { fa } from '../util.js';

export async function cardPicture(n) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [1600, 1000];
  await Promise.all(['400 60px Lalezar', '700 30px Vazirmatn'].map((f) => document.fonts.load(f, 'یاسین'))).catch(() => {});
  const g = c.getContext('2d');
  const light = `rgb(${glow(n.rgb).join(' ')})`;
  g.fillStyle = '#12233f';
  g.fillRect(0, 0, 1600, 1000);
  g.strokeStyle = light;
  g.lineWidth = 14;
  g.beginPath();
  g.roundRect(40, 40, 1520, 920, 60);
  g.stroke();
  g.direction = 'rtl';
  g.textAlign = 'center';
  const write = (text, y, font, color) => ((g.font = font), (g.fillStyle = color), g.fillText(text, 800, y, 1400));
  write(`کارتِ رمزیِ ${n.nm}`, 230, '400 130px Lalezar', '#fff');
  for (let i = 0; i < 8; i++) {
    const x = 1360 - i * 160;
    const on = (n.id >> i) & 1;
    g.save();
    if (on) (g.shadowColor = light), (g.shadowBlur = 90);
    g.beginPath();
    g.arc(x, 500, 62, 0, 7);
    g.fillStyle = on ? light : '#1d3357';
    g.fill();
    g.restore();
    g.lineWidth = 6;
    g.strokeStyle = on ? '#fff' : '#4a648f';
    g.stroke();
    g.font = '400 62px Lalezar';
    g.fillStyle = on ? '#fff' : '#8fa6cc';
    g.fillText(fa(1 << i), x, 665);
  }
  write('عددِ من چنده؟', 805, '400 92px Lalezar', '#ffd36a');
  write('عددِ لامپ‌های روشن رو جمع کن.', 890, '700 44px Vazirmatn', '#cfdcf2');
  return new Promise((done) => c.toBlob(done, 'image/png'));
}

/** To the share sheet of a phone, or as a download. */
export async function saveCard(n, share) {
  const blob = await cardPicture(n);
  const file = new File([blob], 'kart-yasin.png', { type: 'image/png' });
  if (share && navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file] });
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

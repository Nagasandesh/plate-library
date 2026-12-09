import type { PlateContext, PlateRenderer } from '../../types';
import {
  breathe,
  field,
  fillRoundRect,
  fillV,
  glow,
  grain,
  marquee,
  mulberry32,
  orbit,
  pass,
  rgba,
  vignette,
  wave,
  wrap01,
} from '../kit';

const bokeh = field(12, 111);
const nodes = field(26, 112);
const coins = field(14, 113);
const glyphs = field(28, 114);
const candles = (() => {
  const rnd = mulberry32(4);
  return Array.from({ length: 24 }, () => ({
    up: rnd() > 0.48,
    body: 0.18 + rnd() * 0.45,
    wick: 0.05 + rnd() * 0.2,
  }));
})();
const shelf = (() => {
  const rnd = mulberry32(19);
  return Array.from({ length: 22 }, () => ({
    w: 10 + rnd() * 16,
    h: 0.08 + rnd() * 0.08,
    col: ['#8d4d42', '#2f4f6f', '#d8c4a0', '#3d6b4f', '#c8c8c8'][(rnd() * 5) | 0],
  }));
})();

function podcast(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#221c28'],
    [1, '#121016'],
  ]);
  for (const p of bokeh) {
    const x = w * (p.x + wave(t, 1, p.p) * 0.02);
    const y = h * (p.y + wave(t, 1, p.p + 1) * 0.02);
    glow(ctx, x, y, 30 + p.r * 50, p.k > 0.66 ? '#c9845a' : p.k > 0.33 ? '#3a2a4a' : '#8fd0c4', 0.45);
  }
  const mx = w * 0.22;
  const my = h * 0.48;
  ctx.strokeStyle = '#c8c2ba';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(mx, my + 20);
  ctx.lineTo(mx, h * 0.86);
  ctx.stroke();
  ctx.fillStyle = '#2a2a2e';
  fillRoundRect(ctx, mx - 16, my - 36, 32, 58, 12, '#1a1a1e', '#d0cdc6', 2);
  ctx.fillStyle = '#c9845a';
  ctx.fillRect(mx - 10, my - 8, 20, 8);
  vignette(c, 0.4);
}

function routeMap(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#10202b';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1e4d5c';
  ctx.beginPath();
  ctx.moveTo(w * 0.42, h * 0.2);
  ctx.bezierCurveTo(w * 0.7, h * 0.15, w * 0.85, h * 0.4, w * 0.75, h * 0.6);
  ctx.bezierCurveTo(w * 0.62, h * 0.85, w * 0.4, h * 0.75, w * 0.48, h * 0.45);
  ctx.bezierCurveTo(w * 0.52, h * 0.3, w * 0.35, h * 0.28, w * 0.42, h * 0.2);
  ctx.fill();
  ctx.fillStyle = '#245e58';
  ctx.beginPath();
  ctx.ellipse(w * 0.78, h * 0.3, w * 0.06, h * 0.08, 0.4, 0, Math.PI * 2);
  ctx.fill();
  const pts: Array<[number, number]> = [
    [0.5, 0.3],
    [0.62, 0.38],
    [0.7, 0.52],
    [0.6, 0.66],
  ];
  ctx.strokeStyle = '#e7d7b1';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  ctx.lineDashOffset = -pass(t, 1) * 14;
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = w * p[0];
    const y = h * p[1];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  const pin = pts[Math.min(pts.length - 1, Math.floor(pass(t, 1) * pts.length * 0.999))];
  const pulse = 0.6 + 0.4 * wave(t, 2);
  glow(ctx, w * pin[0], h * pin[1], 16, '#e07a5f', 0.8);
  ctx.fillStyle = '#e07a5f';
  ctx.beginPath();
  ctx.arc(w * pin[0], h * pin[1], 5 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e7d7b1';
  ctx.font = `${Math.max(12, h * 0.04)}px Outfit, sans-serif`;
  ctx.fillText('RIDGE', w * 0.52, h * 0.26);
  ctx.fillText('PORT', w * 0.66, h * 0.7);
}

function candlestick(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#0c1a28'],
    [1, '#071018'],
  ]);
  const top = h * 0.16;
  const bot = h * 0.72;
  ctx.strokeStyle = 'rgba(140,170,190,0.18)';
  for (let i = 0; i < 5; i++) {
    const y = top + ((bot - top) * i) / 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const gap = w / 14;
  const off = pass(t, 1) * gap * candles.length;
  const mid = (top + bot) / 2;
  for (let i = -1; i < 20; i++) {
    const candle = candles[(i + 40) % candles.length];
    const x = i * gap - (off % (gap * candles.length)) + gap;
    const dir = candle.up ? 1 : -1;
    const body = (bot - top) * candle.body * 0.35;
    const y1 = mid - dir * body * 0.2;
    const y2 = y1 - dir * body;
    ctx.strokeStyle = candle.up ? '#2ecc71' : '#eb5c5c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, Math.min(y1, y2) - (bot - top) * candle.wick);
    ctx.lineTo(x, Math.max(y1, y2) + (bot - top) * candle.wick);
    ctx.stroke();
    ctx.fillStyle = candle.up ? '#2ecc71' : '#eb5c5c';
    ctx.fillRect(x - gap * 0.22, Math.min(y1, y2), gap * 0.44, Math.max(2, Math.abs(y2 - y1)));
  }
  ctx.strokeStyle = '#f5b942';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const x = (i / 15) * w;
    const y = mid - Math.sin(i * 0.45 + pass(t, 1) * Math.PI * 2) * h * 0.08 - i * 1.2;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  vignette(c, 0.3);
}

function network(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#071422'],
    [1, '#061018'],
  ]);
  const pts = nodes.map((p) => {
    const o = orbit(t, 1, p.p);
    return {
      x: w * (0.12 + p.x * 0.76 + o.x * 0.03),
      y: h * (0.12 + p.y * 0.76 + o.y * 0.04),
      gold: p.k > 0.86,
    };
  });
  ctx.lineWidth = 1;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i].x - pts[j].x;
      const dy = pts[i].y - pts[j].y;
      const d = Math.hypot(dx, dy);
      const max = Math.min(w, h) * 0.28;
      if (d > max) continue;
      ctx.strokeStyle = rgba('#7ef0e4', (1 - d / max) * 0.45);
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      ctx.lineTo(pts[j].x, pts[j].y);
      ctx.stroke();
    }
  }
  for (const p of pts) {
    ctx.fillStyle = p.gold ? '#f5b942' : '#d8fff8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.gold ? 4 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  vignette(c, 0.35);
}

function lattice(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, w, h);
  const step = Math.max(18, Math.round(Math.min(w, h) / 16));
  for (let y = step; y < h; y += step) {
    for (let x = step; x < w; x += step) {
      const pulse = 0.3 + 0.7 * (0.5 + 0.5 * wave(t, 1, x * 0.01 + y * 0.02));
      ctx.fillStyle = rgba('#7ee0ff', 0.25 + pulse * 0.5);
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const y = -20 + pass(t, 1) * (h + 40);
  const g = ctx.createLinearGradient(0, y - 16, 0, y + 16);
  g.addColorStop(0, 'rgba(126,224,255,0)');
  g.addColorStop(0.5, 'rgba(126,224,255,0.35)');
  g.addColorStop(1, 'rgba(126,224,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y - 16, w, 32);
  vignette(c, 0.4);
}

function news(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#1a2a40'],
    [1, '#0e1724'],
  ]);
  const y = h * 0.78;
  ctx.fillStyle = '#081018';
  ctx.fillRect(0, y, w, h - y);
  ctx.fillStyle = '#c8102e';
  ctx.fillRect(0, y, w * 0.16, h - y);
  ctx.fillStyle = '#fff';
  ctx.font = `600 ${Math.max(12, h * 0.035)}px Outfit, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText('LIVE', w * 0.035, y + (h - y) / 2);
  const blink = 0.4 + 0.6 * (0.5 + 0.5 * wave(t, 2));
  ctx.fillStyle = rgba('#fff', blink);
  ctx.beginPath();
  ctx.arc(w * 0.018, y + (h - y) / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(w * 0.17, y, w * 0.83, h - y);
  ctx.clip();
  marquee(
    ctx,
    '   MARKETS STEADY     DISPATCH FROM THE COAST     SCORES LEVEL AT THE BREAK     ',
    y + (h - y) / 2,
    `500 ${Math.max(13, h * 0.038)}px Outfit, sans-serif`,
    '#f4f6f8',
    t,
    w,
    1,
  );
  ctx.restore();
}

function cloudBreak(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#16324f'],
    [0.45, '#f0b429'],
    [1, '#fff8ee'],
  ]);
  const cx = w * 0.5;
  const cy = h * 0.32;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((pass(t, 1) * Math.PI * 2) / 12);
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.fillStyle = 'rgba(255,244,214,0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.max(w, h), -12);
    ctx.lineTo(Math.max(w, h), 12);
    ctx.fill();
  }
  ctx.restore();
  glow(ctx, cx, cy, 50, '#fff8ee', 0.9);
  const open = 0.08 + 0.06 * wave(t, 1);
  ctx.fillStyle = '#f7f1e6';
  ctx.beginPath();
  ctx.ellipse(w * (0.32 - open), h * 0.7, w * 0.28, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * (0.7 + open), h * 0.72, w * 0.3, h * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();
}

function money(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#0c2418'],
    [1, '#07140f'],
  ]);
  glow(ctx, w * 0.5, 0, w * 0.4, '#e6b34d', 0.25);
  ctx.font = `600 ${Math.max(14, h * 0.04)}px sans-serif`;
  ctx.textAlign = 'center';
  for (const p of glyphs) {
    const y = wrap01(p.y + pass(t, 2) * (0.45 + p.v * 0.4)) * (h + 40) - 20;
    const x = w * (p.x + wave(t, 1, p.p) * 0.02);
    ctx.fillStyle = rgba(p.k > 0.7 ? '#14b8a6' : '#e6b34d', 0.25 + p.a * 0.35);
    ctx.fillText(p.k > 0.5 ? '$' : 'Rs', x, y);
  }
  for (const p of coins) {
    const y = wrap01(p.y + pass(t, 2) * 0.7) * (h + 40) - 20;
    const x = w * p.x;
    const sx = 0.2 + 0.8 * Math.abs(wave(t, 2, p.p));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, 1);
    ctx.fillStyle = '#e6b34d';
    ctx.beginPath();
    ctx.arc(0, 0, 8 + p.r * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a87420';
    ctx.font = '700 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 0);
    ctx.restore();
  }
  ctx.textAlign = 'left';
  vignette(c, 0.35);
}

function keywords(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#0c1824'],
    [1, '#071018'],
  ]);
  const lines = [
    'COMPOUND   ·   SIP   ·   BUDGET   ·   ',
    'INDEX   ·   NET WORTH   ·   TAX   ·   ',
    'EMERGENCY   ·   CREDIT   ·   FIRE   ·   ',
    'INFLATION   ·   SAVE   ·   HOLD   ·   ',
  ];
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.1);
  ctx.beginPath();
  ctx.rect(-w, -h, w * 2, h * 2);
  ctx.clip();
  lines.forEach((line, i) => {
    const y = (i - 1.5) * h * 0.18;
    const size = Math.max(20, h * 0.065);
    const gold = i === 1;
    marquee(
      ctx,
      line,
      y,
      `${gold ? 700 : 600} ${size}px Outfit, sans-serif`,
      gold ? 'rgba(245,185,66,0.92)' : 'rgba(143,208,196,0.55)',
      t,
      w * 1.6,
      gold ? 1 : 2,
    );
  });
  ctx.restore();
}

function split(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#12304c'],
    [1, '#0c1c30'],
  ]);
  const vertical = c.aspect === '9:16';
  const x = vertical ? w * 0.08 : w * 0.5;
  const y = vertical ? h * 0.06 : h * 0.14;
  const bw = vertical ? w * 0.84 : w * 0.42;
  const bh = vertical ? h * 0.34 : h * 0.72;
  fillRoundRect(ctx, x, y, bw, bh, 18, 'rgba(14,30,52,0.92)', 'rgba(255,255,255,0.2)', 1.5);
  ctx.fillStyle = '#fff';
  ctx.font = `600 ${Math.max(16, bh * 0.08)}px Outfit, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.fillText('The 50/30/20 rule', x + 20, y + 18);
  const rows = [
    ['Needs', 0.5, '#14b8a6'],
    ['Wants', 0.3, '#6ea8d4'],
    ['Savings', 0.2, '#f5b942'],
  ] as const;
  rows.forEach((row, i) => {
    const ry = y + bh * (0.32 + i * 0.2);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = `500 ${Math.max(12, bh * 0.05)}px Outfit, sans-serif`;
    ctx.fillText(row[0], x + 20, ry);
    const width = (bw - 40) * row[1] * (0.9 + 0.1 * wave(t, 1, i));
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x + 20, ry + 22, bw - 40, 8);
    ctx.fillStyle = row[2];
    ctx.fillRect(x + 20, ry + 22, width, 8);
  });
}

function paper(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#eee7d8';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(80,120,160,0.18)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  grain(c, 0.05, 2);
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 8; i++) {
    pts.push([w * (0.12 + i * 0.06), h * (0.7 - i * 0.04 - Math.sin(i) * 0.03)]);
  }
  ctx.strokeStyle = '#243446';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.28);
  ctx.lineTo(w * 0.1, h * 0.78);
  ctx.lineTo(w * 0.62, h * 0.78);
  ctx.stroke();
  ctx.strokeStyle = '#1e8c50';
  ctx.lineWidth = 4;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  ctx.stroke();
  const u = pass(t, 1) * (pts.length - 1);
  const i0 = Math.min(pts.length - 2, Math.floor(u));
  const f = u - i0;
  const dx = pts[i0][0] + (pts[i0 + 1][0] - pts[i0][0]) * f;
  const dy = pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * f;
  ctx.fillStyle = '#c48a2a';
  ctx.beginPath();
  ctx.arc(dx, dy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c48a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.36, 22, 0, Math.PI * 1.6);
  ctx.stroke();
  ctx.font = `700 ${Math.max(18, h * 0.05)}px sans-serif`;
  ctx.fillStyle = '#c48a2a';
  ctx.fillText('Rs', w * 0.72 - 10, h * 0.36 + 6);
  void breathe;
}

function studio(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  const z = 1 + 0.06 * breathe(t);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(z, z);
  ctx.translate(-w / 2, -h / 2);
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, '#3a4254');
  wall.addColorStop(1, '#1a1e28');
  ctx.fillStyle = wall;
  ctx.fillRect(-w, -h, w * 3, h * 3);
  const X0 = w * 0.06;
  const Y0 = h * 0.08;
  const X1 = w * 0.46;
  const Y1 = h * 0.58;
  const sky = ctx.createLinearGradient(0, Y0, 0, Y1);
  sky.addColorStop(0, '#102848');
  sky.addColorStop(1, '#3a4468');
  ctx.fillStyle = sky;
  ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  let bx = X0;
  const rnd = mulberry32(7);
  while (bx < X1) {
    const bw = w * (0.03 + rnd() * 0.04);
    const bh = (Y1 - Y0) * (0.3 + rnd() * 0.6);
    ctx.fillStyle = '#10141e';
    ctx.fillRect(bx, Y1 - bh, bw, bh);
    bx += bw + 4;
  }
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 8;
  ctx.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
  ctx.fillStyle = '#102428';
  ctx.fillRect(w * 0.52, h * 0.18, w * 0.22, h * 0.22);
  ctx.strokeStyle = '#3ecf8e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.54, h * 0.36);
  ctx.lineTo(w * 0.6, h * 0.28);
  ctx.lineTo(w * 0.66, h * 0.32);
  ctx.lineTo(w * 0.72, h * 0.22);
  ctx.stroke();
  let sy = h * 0.2;
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = '#6b4a32';
    ctx.fillRect(w * 0.8, sy, w * 0.2, 6);
    let x = w * 0.82;
    shelf.slice(k * 4, k * 4 + 4).forEach((book) => {
      ctx.fillStyle = book.col;
      ctx.fillRect(x, sy - h * book.h, book.w, h * book.h);
      x += book.w + 2;
    });
    sy += h * 0.16;
  }
  ctx.fillStyle = '#234833';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.7, 26, 12, -0.6, 0, Math.PI * 2);
  ctx.ellipse(w * 0.56, h * 0.66, 20, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1614';
  ctx.fillRect(0, h * 0.82, w, h * 0.2);
  glow(ctx, w * 0.86, h * 0.16, 40, '#ffd0a1', 0.55);
  ctx.restore();
  vignette(c, 0.25);
}

export const broadcastPlates: Record<string, PlateRenderer> = {
  'podcast-studio-blur': podcast,
  'documentary-route-map': routeMap,
  'candlestick-chart': candlestick,
  'data-network': network,
  'tech-ai-lattice': lattice,
  'news-ticker': news,
  'motivational-cloud-break': cloudBreak,
  'money-rain': money,
  'kinetic-keywords': keywords,
  'split-screen-infographic': split,
  'paper-doodle': paper,
  'virtual-studio-pushin': studio,
};

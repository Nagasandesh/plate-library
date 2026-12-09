import type { PlateContext, PlateRenderer } from '../../types';
import {
  field,
  fillRoundRect,
  fillV,
  glow,
  pass,
  phase,
  rgba,
  vignette,
  wave,
  wrap01,
} from '../kit';

const bokeh = field(34, 4);
const dust = field(28, 11);

function aurora(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#061224'],
    [0.55, '#082033'],
    [1, '#03080f'],
  ]);
  const bands = [
    { y: 0.3, amp: 0.065, freq: 2.1, col: '#2ee6d6', a: 0.55, cyc: 1, wide: 0.1 },
    { y: 0.44, amp: 0.08, freq: 1.5, col: '#3dff9a', a: 0.38, cyc: 1, wide: 0.08 },
    { y: 0.56, amp: 0.05, freq: 2.7, col: '#3d7dff', a: 0.42, cyc: 2, wide: 0.09 },
    { y: 0.22, amp: 0.04, freq: 1.2, col: '#f5d27a', a: 0.28, cyc: 1, wide: 0.035 },
  ];
  ctx.lineCap = 'round';
  for (const b of bands) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const u = x / w;
      const y =
        h *
        (b.y +
          Math.sin(u * Math.PI * 2 * b.freq + phase(t) * Math.PI * 2 * b.cyc) * b.amp +
          Math.sin(u * Math.PI * 2 * b.freq * 2.2 - phase(t) * Math.PI * 2 * b.cyc) * b.amp * 0.28);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(b.col, b.a * 0.35);
    ctx.lineWidth = h * b.wide;
    ctx.stroke();
    ctx.strokeStyle = rgba(b.col, b.a);
    ctx.lineWidth = h * b.wide * 0.28;
    ctx.stroke();
  }
  glow(ctx, w * (0.5 + 0.18 * wave(t, 1)), h * 0.18, w * 0.22, '#14b8a6', 0.16);
  vignette(c, 0.5);
}

function blueprint(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#071525'],
    [1, '#04101c'],
  ]);
  const sp = Math.max(26, Math.round(w / 16));
  const off = pass(t, 1) * sp;
  ctx.lineWidth = 1;
  for (let i = -1; i < w / sp + 2; i++) {
    const x = i * sp + off;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(127,231,255,0.55)' : 'rgba(127,231,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  const offy = pass(t, 1) * sp;
  for (let j = -1; j < h / sp + 2; j++) {
    const y = j * sp + (offy % sp);
    ctx.strokeStyle = j % 4 === 0 ? 'rgba(127,231,255,0.45)' : 'rgba(127,231,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const hz = h * (c.aspect === '9:16' ? 0.42 : 0.6);
  ctx.strokeStyle = 'rgba(180,245,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, hz);
  ctx.lineTo(w, hz);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(127,231,255,0.4)';
  const vp = w * 0.5;
  for (let k = -10; k <= 10; k++) {
    ctx.beginPath();
    ctx.moveTo(vp, hz);
    ctx.lineTo(vp + k * w * 0.16, h + 20);
    ctx.stroke();
  }
  for (let j = 0; j < 9; j++) {
    const z = wrap01(j / 9 + pass(t, 1));
    const y = hz + (h - hz) * (0.08 + z * z);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(214,246,255,0.8)';
  const mx = wrap01(0.22 + pass(t, 1)) * w;
  const my = h * 0.22;
  ctx.beginPath();
  ctx.moveTo(mx - 10, my);
  ctx.lineTo(mx + 10, my);
  ctx.moveTo(mx, my - 10);
  ctx.lineTo(mx, my + 10);
  ctx.stroke();
  glow(ctx, w * 0.5, hz, w * 0.3, '#1fa2c4', 0.12);
  vignette(c, 0.45);
}

function glass(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#0a1626'],
    [1, '#071018'],
  ]);
  const orbs: Array<[string, number, number, number, number]> = [
    ['#14b8a6', 0.22, 0.32, 0.1, 0.06],
    ['#f5b942', 0.74, 0.24, 0.08, 0.05],
    ['#3d7dff', 0.62, 0.72, 0.09, 0.07],
    ['#3dff9a', 0.3, 0.78, 0.07, 0.05],
  ];
  for (let i = 0; i < orbs.length; i++) {
    const [col, cx, cy, ax, ay] = orbs[i];
    const x = w * (cx + ax * wave(t, 1, i));
    const y = h * (cy + ay * wave(t, 1, i + 1.7));
    glow(ctx, x, y, Math.min(w, h) * 0.28, col, 0.55);
  }
  const cards =
    c.aspect === '9:16'
      ? [
          [0.1, 0.08, 0.8, 0.16],
          [0.16, 0.27, 0.68, 0.1],
        ]
      : [
          [0.06, 0.16, 0.3, 0.34],
          [0.18, 0.56, 0.24, 0.26],
          [0.4, 0.14, 0.16, 0.2],
        ];
  cards.forEach((card, i) => {
    const x = w * (card[0] + 0.012 * wave(t, 1, i));
    const y = h * (card[1] + 0.015 * wave(t, 1, i + 0.6));
    const cw = w * card[2];
    const ch = h * card[3];
    fillRoundRect(ctx, x, y, cw, ch, Math.min(cw, ch) * 0.12, 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.35)', 1.5);
    ctx.strokeStyle = 'rgba(245,185,66,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let q = 0; q < 16; q++) {
      const px = x + cw * 0.14 + (cw * 0.72 * q) / 15;
      const py = y + ch * 0.72 - ch * 0.4 * (q / 15) ** 1.2 - wave(t, 2, q) * 3;
      if (q === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  });
  vignette(c, 0.35);
}

function bokehPlate(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#0c1c32'],
    [1, '#050b14'],
  ]);
  glow(ctx, w * 0.2, h * 0.2, w * 0.3, '#14b8a6', 0.15);
  for (const p of bokeh) {
    const y = wrap01(p.y - pass(t, 2) * (0.45 + p.v * 0.4)) * (h + 80) - 40;
    const x = w * (p.x + wave(t, 1, p.p) * 0.03);
    const r = (6 + p.r * (p.k > 0.75 ? 48 : 22)) * (Math.min(w, h) / 320);
    const col = p.k > 0.72 ? '#f5b942' : p.k > 0.4 ? '#bffaf3' : '#7d8cff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(col, 0.08 + p.a * 0.12);
    ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.strokeStyle = rgba(col, 0.45 + p.a * 0.3);
    ctx.stroke();
  }
  vignette(c, 0.4);
}

function navySweep(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#12243f'],
    [0.5, '#0c1830'],
    [1, '#08101f'],
  ]);
  ctx.strokeStyle = 'rgba(232,238,248,0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(w * 0.06, h * 0.08, w * 0.88, h * 0.84);
  ctx.strokeStyle = 'rgba(212,180,131,0.7)';
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.86);
  ctx.lineTo(w * 0.28, h * 0.86);
  ctx.stroke();
  const band = -w * 0.8 + pass(t, 1) * w * 2.6;
  ctx.save();
  ctx.translate(band, h * 0.2);
  ctx.rotate(-0.55);
  const g = ctx.createLinearGradient(0, 0, w * 0.22, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, -h, w * 0.22, h * 3);
  ctx.restore();
  vignette(c, 0.35);
}

function daylight(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#f7f9fc'],
    [0.6, '#e7eef6'],
    [1, '#f3e6d4'],
  ]);
  const breatheX = 0.5 + 0.02 * wave(t, 1);
  glow(ctx, w * breatheX, h * 0.08, Math.min(w, h) * 0.55, '#fff4e2', 0.9);
  ctx.strokeStyle = 'rgba(143,184,216,0.45)';
  ctx.lineWidth = Math.max(6, w * 0.012);
  const wx = w * 0.12;
  const wy = h * 0.1;
  const ww = w * 0.34;
  const wh = h * 0.42;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
  for (const p of dust) {
    const y = wrap01(p.y - pass(t, 1) * 0.5) * h;
    const x = w * (0.18 + p.x * 0.3 + wave(t, 1, p.p) * 0.01);
    ctx.fillStyle = rgba('#ffffff', 0.35 + p.a * 0.4);
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}

function geometric(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#152232'],
    [1, '#0d151d'],
  ]);
  const cx = w * (c.aspect === '9:16' ? 0.5 : 0.32);
  const cy = h * 0.5;
  const base = Math.min(w, h) * 0.28;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(phase(t) * Math.PI * 2);
  ctx.strokeStyle = 'rgba(224,177,90,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, base, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,245,248,0.55)';
  ctx.setLineDash([4, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, base * 1.28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = i % 3 === 0 ? '#e0b15a' : 'rgba(242,245,248,0.7)';
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * base * 0.82, Math.sin(a) * base * 0.82);
    ctx.lineTo(Math.cos(a) * base * 0.95, Math.sin(a) * base * 0.95);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(29,78,137,0.9)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, base * (0.45 + 0.04 * wave(t, 2)), 0, Math.PI * 2);
  ctx.stroke();
  glow(ctx, cx, cy, base * 0.8, '#1d4e89', 0.2);
  vignette(c, 0.4);
}

export const classicPlates: Record<string, PlateRenderer> = {
  'aurora-gradient': aurora,
  'blueprint-grid': blueprint,
  glassmorphism: glass,
  'bokeh-particles': bokehPlate,
  'corporate-navy-sweep': navySweep,
  'clean-daylight-studio': daylight,
  'geometric-confidence': geometric,
};

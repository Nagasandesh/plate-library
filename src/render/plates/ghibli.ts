import type { PlateContext, PlateRenderer } from '../../types';
import { field, fillCloud, fillHill, fillV, glow, pass, rgba, vignette, wave, wrap01 } from '../kit';

const skyClouds = [
  { x: 0.15, y: 0.22, s: 0.28, lap: 1 },
  { x: 0.55, y: 0.16, s: 0.36, lap: 1 },
  { x: 0.82, y: 0.28, s: 0.22, lap: 1 },
];
const farClouds = [
  { x: 0.1, y: 0.2, s: 0.34, lap: 1 },
  { x: 0.42, y: 0.28, s: 0.5, lap: 1 },
  { x: 0.78, y: 0.18, s: 0.4, lap: 1 },
];
const midClouds = [
  { x: 0.2, y: 0.38, s: 0.28, lap: 2 },
  { x: 0.62, y: 0.42, s: 0.32, lap: 2 },
];
const motes = field(24, 61);
const flies = field(12, 62);
const blades = Array.from({ length: 90 }, (_, i) => i);

function painterly(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#8ecae6'],
    [0.55, '#f6e7c1'],
    [0.78, '#f3d7a1'],
    [1, '#c9d7a4'],
  ]);
  glow(ctx, w * 0.72, h * 0.34, Math.min(w, h) * 0.28, '#fff4d2', 0.85);
  ctx.fillStyle = '#fff8ee';
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.34, Math.min(w, h) * 0.045, 0, Math.PI * 2);
  ctx.fill();
  for (const cl of skyClouds) {
    const x = wrap01(cl.x - pass(t, cl.lap) * 0.35) * w;
    fillCloud(ctx, x, h * cl.y, Math.min(w, h) * cl.s, 'rgba(255,250,242,0.92)');
    fillCloud(ctx, x + w, h * cl.y, Math.min(w, h) * cl.s, 'rgba(255,250,242,0.92)');
    fillCloud(ctx, x - w, h * cl.y, Math.min(w, h) * cl.s, 'rgba(255,250,242,0.92)');
  }
  fillHill(ctx, w, h, 0.72, 18, 0.004, 0.4, '#a9c48a');
  fillHill(ctx, w, h, 0.8, 22, 0.006, 1.2, '#7da87b');
  fillHill(ctx, w, h, 0.9, 16, 0.01, 0.2, '#3f6b45');
  ctx.strokeStyle = 'rgba(40,50,60,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const x = w * (0.18 + i * 0.22) + pass(t, 1) * w * 0.04;
    const y = h * (0.42 + (i % 2) * 0.05);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8, y - 4, x + 14, y + 2);
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 6, y + 5, x + 12, y + 3);
    ctx.stroke();
  }
}

function drifting(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#9fd4ee'],
    [0.7, '#f3f7fb'],
    [1, '#f7e1b5'],
  ]);
  for (const cl of farClouds) {
    const x = wrap01(cl.x - pass(t, 1)) * w;
    const s = Math.min(w, h) * cl.s;
    fillCloud(ctx, x, h * cl.y, s, 'rgba(255,250,243,0.95)');
    fillCloud(ctx, x - w, h * cl.y, s, 'rgba(255,250,243,0.95)');
    fillCloud(ctx, x + w, h * cl.y, s, 'rgba(255,250,243,0.95)');
  }
  for (const cl of midClouds) {
    const x = wrap01(cl.x - pass(t, 2) * 0.5) * w;
    const s = Math.min(w, h) * cl.s;
    fillCloud(ctx, x, h * cl.y, s, 'rgba(255,255,255,0.9)');
    fillCloud(ctx, x - w, h * cl.y, s, 'rgba(255,255,255,0.9)');
  }
}

function meadow(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#f3e2b0'],
    [0.35, '#d7efc4'],
    [1, '#8fbc6a'],
  ]);
  glow(ctx, w * 0.8, h * 0.12, w * 0.3, '#fff6d8', 0.7);
  fillHill(ctx, w, h, 0.48, 20, 0.005, 0.5, '#c5d7a4');
  const ground = h * 0.58;
  ctx.fillStyle = '#6ea354';
  ctx.fillRect(0, ground, w, h - ground);
  ctx.strokeStyle = '#3f6b34';
  ctx.lineWidth = 1.4;
  for (const i of blades) {
    const x = (i / blades.length) * w;
    const len = h * (0.08 + ((i * 17) % 10) / 80);
    const sway = wave(t, 1, i * 0.35) * (8 + (i % 5));
    ctx.strokeStyle = i % 4 === 0 ? '#5f8f45' : '#2f6a32';
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.quadraticCurveTo(x + sway * 0.3, h - len * 0.55, x + sway, h - len);
    ctx.stroke();
  }
  const flowers = [
    [0.18, 0.72, '#e07a5f'],
    [0.42, 0.8, '#f2f6e8'],
    [0.66, 0.7, '#f2d16b'],
  ] as const;
  for (const [fx, fy, col] of flowers) {
    ctx.fillStyle = col;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(w * fx + Math.cos(a) * 6, h * fy + Math.sin(a) * 6, 4, 3, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2d16b';
    ctx.beginPath();
    ctx.arc(w * fx, h * fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function warmLight(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(0, 0, w, h);
  const wx = w * 0.12;
  const wy = h * 0.12;
  const ww = w * (c.aspect === '9:16' ? 0.7 : 0.42);
  const wh = h * 0.46;
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();
  fillV(
    { ...c, h: wy + wh },
    [
      [0, '#87b8d8'],
      [1, '#f6e7c4'],
    ],
  );
  fillCloud(ctx, wx + ww * 0.4 + wave(t, 1) * 10, wy + wh * 0.35, ww * 0.35, 'rgba(255,255,255,0.85)');
  ctx.restore();
  ctx.strokeStyle = '#3d2818';
  ctx.lineWidth = 10;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh * 0.55);
  ctx.lineTo(wx + ww, wy + wh * 0.55);
  ctx.stroke();
  const shaft = 0.75 + 0.25 * wave(t, 1);
  ctx.fillStyle = rgba('#ffc46b', 0.18 * shaft);
  ctx.beginPath();
  ctx.moveTo(wx + ww * 0.2, wy + wh);
  ctx.lineTo(wx + ww * 0.85, wy + wh);
  ctx.lineTo(w * 0.78, h);
  ctx.lineTo(w * 0.2, h);
  ctx.fill();
  for (const p of motes) {
    const y = wrap01(p.y - pass(t, 1) * 0.4) * h;
    const x = w * (0.25 + p.x * 0.5);
    if (y < wy + wh * 0.5) continue;
    ctx.fillStyle = rgba('#fff4d8', 0.35 + p.a * 0.4);
    ctx.fillRect(x, y, 1.6, 1.6);
  }
}

function lanterns(c: PlateContext): void {
  const { ctx, w, h, t } = c;
  fillV(c, [
    [0, '#15243f'],
    [0.55, '#1e3354'],
    [1, '#0e1a2e'],
  ]);
  for (let i = 0; i < 20; i++) {
    const x = ((i * 97) % 100) / 100;
    const y = ((i * 53) % 40) / 100;
    ctx.fillStyle = rgba('#f4c7a1', 0.4 + 0.4 * wave(t, 1, i));
    ctx.fillRect(w * x, h * y, 1.5, 1.5);
  }
  fillHill(ctx, w, h, 0.72, 24, 0.006, 0.3, '#0e1a2e');
  ctx.strokeStyle = 'rgba(244,199,161,0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 8) {
    const y = h * 0.48 + Math.sin(x * 0.02 + phaseTurns(t)) * 8;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const x = w * (0.12 + i * 0.18);
    const y = h * 0.5 + wave(t, 1, i) * 6;
    glow(ctx, x, y, 28, '#ffb347', 0.65);
    ctx.fillStyle = '#f4c7a1';
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,40,20,0.5)';
    ctx.stroke();
  }
  for (const p of flies) {
    const x = w * wrap01(p.x + pass(t, 1) * (p.k > 0.5 ? 0.2 : -0.15));
    const y = h * (0.35 + p.y * 0.3 + wave(t, 2, p.p) * 0.02);
    ctx.fillStyle = rgba('#fff1c9', 0.4 + 0.6 * (0.5 + 0.5 * wave(t, 3, p.p)));
    ctx.fillRect(x, y, 2, 2);
  }
  vignette(c, 0.35);
}

function phaseTurns(t: number): number {
  return ((t % 4) / 4) * Math.PI * 2;
}

export const ghibliPlates: Record<string, PlateRenderer> = {
  'ghibli-painterly-sky': painterly,
  'ghibli-drifting-clouds': drifting,
  'ghibli-grass-meadow': meadow,
  'ghibli-warm-light': warmLight,
  'ghibli-lantern-dusk': lanterns,
};

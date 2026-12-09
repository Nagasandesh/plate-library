import type { Aspect, PresenterPos, PresenterStyle } from '../types';
import { drawPresenter, renderPlate } from '../render/index';

export interface PreviewOptions {
  styleId: string;
  aspect: Aspect;
  presenter: boolean;
  presenterStyle: PresenterStyle;
  presenterPos: PresenterPos;
  quality: 'card' | 'detail';
}

export interface PreviewHandle {
  update(next: Partial<PreviewOptions>): void;
  restart(): void;
  setActive(active: boolean): void;
  destroy(): void;
}

interface Job extends PreviewOptions {
  canvas: HTMLCanvasElement;
  t0: number;
  visible: boolean;
  active: boolean;
  ro: ResizeObserver;
  io: IntersectionObserver | null;
}

const jobs = new Set<Job>();
let raf = 0;
let loopOn = false;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fit(job: Job): void {
  const canvas = job.canvas;
  const cssW = canvas.clientWidth;
  const cssH = canvas.clientHeight;
  if (cssW < 2 || cssH < 2) return;
  const dpr = Math.min(window.devicePixelRatio || 1, job.quality === 'detail' ? 1.75 : 1.25);
  const cap = job.quality === 'detail' ? 1400 : 720;
  let w = Math.round(cssW * dpr);
  let h = Math.round(cssH * dpr);
  const scale = Math.min(1, cap / Math.max(w, h));
  w = Math.max(2, Math.round(w * scale));
  h = Math.max(2, Math.round(h * scale));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
}

function paint(job: Job, t: number): void {
  const ctx = job.canvas.getContext('2d');
  if (!ctx) return;
  const w = job.canvas.width;
  const h = job.canvas.height;
  if (w < 2 || h < 2) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.imageSmoothingEnabled = true;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  try {
    renderPlate(job.styleId, { ctx, w, h, t, aspect: job.aspect });
  } catch (err) {
    ctx.restore();
    ctx.fillStyle = '#3a1020';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    ctx.font = '14px sans-serif';
    ctx.fillText(job.styleId, 12, 24);
    console.error(job.styleId, err);
    return;
  }
  ctx.restore();
  if (job.presenter) {
    ctx.imageSmoothingEnabled = true;
    drawPresenter(ctx, w, h, t, job.aspect, job.presenterStyle, job.presenterPos);
  }
}

function frame(now: number): void {
  let any = false;
  for (const job of jobs) {
    if (!job.visible || !job.active) continue;
    any = true;
    fit(job);
    const t = reduceMotion ? 1.4 : ((now - job.t0) / 1000) % 4;
    paint(job, t);
  }
  if (any && !document.hidden && !reduceMotion) raf = requestAnimationFrame(frame);
  else loopOn = false;
}

function ensure(): void {
  if (loopOn || reduceMotion || document.hidden) return;
  loopOn = true;
  raf = requestAnimationFrame(frame);
}

let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = performance.now();
    cancelAnimationFrame(raf);
    loopOn = false;
    return;
  }
  const dt = performance.now() - hiddenAt;
  for (const job of jobs) job.t0 += dt;
  ensure();
});

export function mountPreview(canvas: HTMLCanvasElement, options: PreviewOptions, forceVisible = false): PreviewHandle {
  const job: Job = {
    ...options,
    canvas,
    t0: performance.now(),
    visible: forceVisible,
    active: true,
    ro: undefined as unknown as ResizeObserver,
    io: null,
  };
  job.ro = new ResizeObserver(() => {
    if (!job.visible) return;
    fit(job);
    if (reduceMotion) paint(job, 1.4);
  });
  job.ro.observe(canvas);
  if (!forceVisible) {
    job.io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          job.visible = entry.isIntersecting;
          if (job.visible) {
            fit(job);
            ensure();
            if (reduceMotion) paint(job, 1.4);
          }
        }
      },
      { rootMargin: '180px' },
    );
    job.io.observe(canvas);
  } else {
    ensure();
    if (reduceMotion) {
      requestAnimationFrame(() => {
        fit(job);
        paint(job, 1.4);
      });
    }
  }
  jobs.add(job);
  return {
    update(next) {
      Object.assign(job, next);
      fit(job);
      if (reduceMotion && job.visible) paint(job, 1.4);
      ensure();
    },
    restart() {
      job.t0 = performance.now();
      ensure();
    },
    setActive(active) {
      job.active = active;
      job.visible = active;
      if (active) ensure();
    },
    destroy() {
      job.ro.disconnect();
      job.io?.disconnect();
      jobs.delete(job);
    },
  };
}

export async function recordLoop(canvas: HTMLCanvasElement, seconds = 4): Promise<Blob> {
  const candidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mime = candidates.find((type) => MediaRecorder.isTypeSupported(type));
  if (!mime) throw new Error('This browser cannot record a webm from the canvas.');
  const stream = canvas.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5_000_000 });
  const chunks: Blob[] = [];
  const done = new Promise<Blob>((resolve, reject) => {
    rec.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    rec.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
    rec.onerror = () => reject(new Error('Recording failed'));
  });
  rec.start();
  await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  rec.stop();
  return done;
}

export function canRecord(): boolean {
  if (typeof MediaRecorder === 'undefined') return false;
  return ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].some((type) =>
    MediaRecorder.isTypeSupported(type),
  );
}

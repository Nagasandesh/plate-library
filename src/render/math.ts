export const LOOP = 4;

export function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** 0..1 position inside the 4s loop. */
export function phase(t: number): number {
  const p = (t % LOOP) / LOOP;
  return p < 0 ? p + 1 : p;
}

/** Angle that completes one turn per loop. Multiply by an integer for extra turns. */
export function ang(t: number): number {
  return phase(t) * Math.PI * 2;
}

/** Sine that completes an integer number of cycles every 4 seconds. */
export function wave(t: number, cycles: number, offset = 0): number {
  return Math.sin(ang(t) * cycles + offset);
}

export function wrap01(v: number): number {
  return ((v % 1) + 1) % 1;
}

/**
 * Wrapped progress. `laps` must be an integer so the value matches at both ends of the loop.
 */
export function pass(t: number, laps = 1): number {
  return wrap01(phase(t) * laps);
}

/** 0 at both loop endpoints, 1 in the middle. */
export function breathe(t: number, cycles = 1): number {
  return 0.5 - 0.5 * Math.cos(ang(t) * cycles);
}

/**
 * Hop envelope: 0 at both ends of each lap, with a spring wobble on the way up.
 * `offset` is added in lap units (0..1 staggers the beat).
 */
export function hop(t: number, laps = 1, offset = 0): number {
  const p = wrap01(phase(t) * laps + offset);
  const env = Math.sin(p * Math.PI);
  const wobble = Math.sin(p * Math.PI * 5) * Math.exp(-2.4 * p);
  return env * (1 + 0.4 * wobble);
}

export function orbit(t: number, cycles: number, offset = 0): { x: number; y: number } {
  const a = ang(t) * cycles + offset;
  return { x: Math.cos(a), y: Math.sin(a) };
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Speck {
  x: number;
  y: number;
  r: number;
  a: number;
  p: number;
  v: number;
  k: number;
}

export function field(n: number, seed: number): Speck[] {
  const rnd = mulberry32(seed);
  const out: Speck[] = [];
  for (let i = 0; i < n; i++) {
    out.push({
      x: rnd(),
      y: rnd(),
      r: rnd(),
      a: 0.35 + rnd() * 0.65,
      p: rnd() * Math.PI * 2,
      v: 0.35 + rnd() * 0.9,
      k: rnd(),
    });
  }
  return out;
}

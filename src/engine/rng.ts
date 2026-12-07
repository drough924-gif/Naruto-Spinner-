// Random number helpers: a fair source for spins and a seeded one for stable derived details.

export type Rng = () => number;

/** Mulberry32: small, fast, good-quality seeded PRNG. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Uniform random in [0,1) from the platform's cryptographic source when available. */
export const fair: Rng = () => {
  const c = (globalThis as any).crypto;
  if (c && c.getRandomValues) {
    const u = new Uint32Array(1);
    c.getRandomValues(u);
    return u[0] / 4294967296;
  }
  return Math.random();
};

export function hashStr(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function newSeed(): number {
  return Math.floor(fair() * 4294967295) >>> 0;
}

/** Weighted pick. Returns the chosen index, or -1 when every weight is 0. */
export function weightedIndex(weights: number[], rng: Rng = fair): number {
  let total = 0;
  for (const w of weights) total += w > 0 ? w : 0;
  if (total <= 0) return -1;
  let r = rng() * total;
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i] > 0 ? weights[i] : 0;
    if (r < w) return i;
    r -= w;
  }
  // Floating point fallback: last positive weight.
  for (let i = weights.length - 1; i >= 0; i--) if (weights[i] > 0) return i;
  return -1;
}

export function pick<T>(arr: readonly T[], rng: Rng = fair): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function pickWeighted<T>(arr: readonly T[], weight: (t: T) => number, rng: Rng = fair): T | undefined {
  const i = weightedIndex(arr.map(weight), rng);
  return i < 0 ? undefined : arr[i];
}

export function range(rng: Rng, lo: number, hi: number): number {
  return lo + rng() * (hi - lo);
}

export function irange(rng: Rng, lo: number, hi: number): number {
  return Math.floor(lo + rng() * (hi - lo + 1));
}

/** Approximately normal value in [-1, 1] (sum of uniforms). */
export function bell(rng: Rng): number {
  return (rng() + rng() + rng() - 1.5) / 1.5;
}

export function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample<T>(arr: readonly T[], n: number, rng: Rng): T[] {
  return shuffle(arr.slice(), rng).slice(0, Math.max(0, n));
}

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

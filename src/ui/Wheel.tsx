// Canvas wheel drawn as a sealing circle. Spins to a predetermined slice; supports early stop.
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { Rarity } from '../engine/types';
import { RARITY_INFO } from '../engine/rarity';
import { hexMix } from './format';
import { tick } from './sfx';

export interface Slice {
  id: string;
  label: string;
  rarity: Rarity;
  frac: number; // display fraction (min visible angle applied)
  ex?: boolean;
}

export interface WheelHandle {
  spinTo(id: string, ms: number): Promise<void>;
  stop(): void;
  isSpinning(): boolean;
  burst(r: Rarity): void;
}

const TAU = Math.PI * 2;
const INK = '#17121c';
const RED = '#e2412b';
const PAPER = '#efe2c8';

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

interface Props {
  slices: Slice[];
  resultId?: string;
  hub?: string;
  reduced: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  life: number;
  color: string;
  s: number;
}

export const Wheel = forwardRef<WheelHandle, Props>(function Wheel({ slices, resultId, hub, reduced }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const st = useRef({
    rot: 0,
    from: 0,
    to: 0,
    t0: 0,
    dur: 0,
    spinning: false,
    resolve: null as null | (() => void),
    targetId: '' as string,
    lastIdx: -1,
    size: 400,
    raf: 0,
    particles: [] as Particle[],
    glyphs: [] as { a: number; r: number; len: number; tan: boolean }[],
  });
  const data = useRef({ slices, resultId, hub });
  data.current = { slices, resultId, hub };

  // Slice angles in wheel coordinates, starting at the pointer.
  const bounds = () => {
    const out: { start: number; end: number }[] = [];
    let a = 0;
    for (const s of data.current.slices) {
      out.push({ start: a, end: a + s.frac * TAU });
      a += s.frac * TAU;
    }
    return out;
  };

  const indexAtPointer = (rot: number) => {
    const b = bounds();
    const a = (((-rot) % TAU) + TAU) % TAU;
    return b.findIndex((x) => a >= x.start && a < x.end);
  };

  const draw = () => {
    const cv = canvas.current;
    if (!cv) return;
    const g = cv.getContext('2d');
    if (!g) return;
    const S = st.current.size;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, S, S);
    const cx = S / 2;
    const cy = S / 2 + S * 0.02;
    const R = S * 0.46;
    const rot = st.current.rot;
    const { slices: sl, resultId: rid, hub: hubText } = data.current;
    const b = bounds();

    // Outer seal ring.
    g.beginPath();
    g.arc(cx, cy, R + S * 0.012, 0, TAU);
    g.fillStyle = '#0d0a10';
    g.fill();
    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.fillStyle = '#231b2a';
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = 'rgba(239,226,200,.22)';
    g.stroke();
    // Glyph strokes of the sealing formula, rotating with the wheel.
    g.save();
    g.translate(cx, cy);
    g.rotate(rot);
    g.strokeStyle = 'rgba(239,226,200,.35)';
    g.lineWidth = Math.max(1, S * 0.003);
    for (const gl of st.current.glyphs) {
      const r = R * gl.r;
      const x = Math.cos(gl.a) * r;
      const y = Math.sin(gl.a) * r;
      g.beginPath();
      if (gl.tan) {
        g.moveTo(x - Math.sin(gl.a) * gl.len * S, y + Math.cos(gl.a) * gl.len * S);
        g.lineTo(x + Math.sin(gl.a) * gl.len * S, y - Math.cos(gl.a) * gl.len * S);
      } else {
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(gl.a) * gl.len * S, y + Math.sin(gl.a) * gl.len * S);
      }
      g.stroke();
    }
    g.restore();

    // Slices.
    const inner = R * 0.86;
    const hubR = R * 0.2;
    sl.forEach((s, i) => {
      const a0 = b[i].start + rot - Math.PI / 2;
      const a1 = b[i].end + rot - Math.PI / 2;
      const col = RARITY_INFO[s.rarity].color;
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, inner, a0, a1);
      g.closePath();
      g.fillStyle = hexMix(col, INK, i % 2 ? 0.62 : 0.5);
      g.fill();
      if (s.ex) {
        g.save();
        g.clip();
        g.strokeStyle = 'rgba(239,226,200,.16)';
        g.lineWidth = 2;
        for (let k = -S; k < S; k += 9) {
          g.beginPath();
          g.moveTo(cx + k, cy - S);
          g.lineTo(cx + k + S, cy + S);
          g.stroke();
        }
        g.restore();
      }
      g.strokeStyle = 'rgba(13,10,16,.9)';
      g.lineWidth = sl.length > 40 ? 0.6 : 1.2;
      g.stroke();
      // Rarity rim.
      g.beginPath();
      g.arc(cx, cy, inner - S * 0.006, a0, a1);
      g.strokeStyle = col;
      g.lineWidth = S * 0.012;
      g.stroke();
    });

    // Highlight the current result at the pointer.
    if (rid && !st.current.spinning) {
      const i = sl.findIndex((s) => s.id === rid);
      if (i >= 0) {
        const a0 = b[i].start + rot - Math.PI / 2;
        const a1 = b[i].end + rot - Math.PI / 2;
        g.save();
        g.beginPath();
        g.moveTo(cx, cy);
        g.arc(cx, cy, inner, a0, a1);
        g.closePath();
        g.fillStyle = 'rgba(239,226,200,.16)';
        g.fill();
        g.lineWidth = 2.5;
        g.strokeStyle = PAPER;
        g.stroke();
        g.restore();
      }
    }

    // Labels.
    const fs = Math.max(10, Math.min(15, S * 0.03));
    g.font = `600 ${fs}px "Zen Kaku Gothic New", system-ui, sans-serif`;
    g.textBaseline = 'middle';
    sl.forEach((s, i) => {
      const ang = b[i].end - b[i].start;
      if (ang * inner < fs * 1.15) return;
      const mid = (b[i].start + b[i].end) / 2 + rot - Math.PI / 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(mid);
      const maxW = inner - hubR - S * 0.05;
      let t = s.label;
      while (g.measureText(t).width > maxW && t.length > 3) t = t.slice(0, -2);
      if (t !== s.label) t = t.trimEnd() + '…';
      g.textAlign = 'right';
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillText(t, inner - S * 0.03 + 1, 1);
      g.fillStyle = '#f6eee0';
      g.fillText(t, inner - S * 0.03, 0);
      g.restore();
    });

    // Hub: a small seal.
    g.beginPath();
    g.arc(cx, cy, hubR, 0, TAU);
    g.fillStyle = '#120e15';
    g.fill();
    g.lineWidth = S * 0.01;
    g.strokeStyle = RED;
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, hubR * 0.72, 0, TAU);
    g.lineWidth = 1.5;
    g.strokeStyle = 'rgba(239,226,200,.35)';
    g.stroke();
    g.save();
    g.translate(cx, cy);
    g.rotate(rot * 0.5);
    g.strokeStyle = 'rgba(226,65,43,.7)';
    g.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      g.rotate(TAU / 4);
      g.beginPath();
      g.moveTo(hubR * 0.74, 0);
      g.lineTo(hubR * 0.95, 0);
      g.stroke();
    }
    g.restore();
    if (hubText) {
      g.fillStyle = PAPER;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const hs = Math.max(11, hubR * 0.42);
      g.font = `900 ${hs}px "Zen Kaku Gothic New", system-ui, sans-serif`;
      g.fillText(hubText, cx, cy + 1);
    }

    // Pointer: a vermilion blade from the top.
    const pw = S * 0.045;
    const top = cy - R - S * 0.03;
    g.beginPath();
    g.moveTo(cx - pw, top);
    g.lineTo(cx + pw, top);
    g.lineTo(cx, top + S * 0.1);
    g.closePath();
    g.fillStyle = RED;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#0d0a10';
    g.stroke();
    g.beginPath();
    g.arc(cx, top, pw * 0.55, 0, TAU);
    g.fillStyle = '#0d0a10';
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = RED;
    g.stroke();

    // Paper-seal particles.
    for (const p of st.current.particles) {
      g.save();
      g.globalAlpha = Math.max(0, p.life);
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.fillStyle = p.color;
      g.fillRect(-p.s / 2, -p.s * 0.7, p.s, p.s * 1.4);
      g.restore();
    }
  };

  const loop = (now: number) => {
    const s = st.current;
    s.raf = 0;
    if (s.spinning) {
      const t = s.dur > 0 ? Math.min(1, (now - s.t0) / s.dur) : 1;
      s.rot = s.from + (s.to - s.from) * easeOut(t);
      const idx = indexAtPointer(s.rot);
      if (idx !== s.lastIdx) {
        s.lastIdx = idx;
        if (t < 1) tick();
      }
      if (t >= 1) {
        s.spinning = false;
        const r = s.resolve;
        s.resolve = null;
        r?.();
      }
    }
    if (s.particles.length) {
      for (const p of s.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.vx *= 0.985;
        p.a += p.va;
        p.life -= 0.012;
      }
      s.particles = s.particles.filter((p) => p.life > 0);
    }
    draw();
    if (s.spinning || s.particles.length) s.raf = requestAnimationFrame(loop);
  };

  const kick = () => {
    if (!st.current.raf) st.current.raf = requestAnimationFrame(loop);
  };

  // Rotation that puts a slice's centre (with a little jitter) under the pointer.
  const rotFor = (id: string, jitter = 0) => {
    const b = bounds();
    const i = data.current.slices.findIndex((s) => s.id === id);
    if (i < 0) return st.current.rot;
    const w = b[i].end - b[i].start;
    const c = b[i].start + w / 2 + jitter * w * 0.36;
    return -c;
  };

  useImperativeHandle(ref, () => ({
    spinTo(id, ms) {
      const s = st.current;
      if (s.resolve) s.resolve();
      const target = rotFor(id, Math.random() * 2 - 1);
      const now = s.rot;
      const base = (((target - now) % TAU) + TAU) % TAU;
      if (ms <= 0 || reduced) {
        s.rot = now + base;
        s.spinning = false;
        draw();
        return Promise.resolve();
      }
      const turns = Math.max(2, Math.round(ms / 700));
      s.from = now;
      s.to = now + base + turns * TAU;
      s.t0 = performance.now();
      s.dur = ms;
      s.spinning = true;
      s.targetId = id;
      kick();
      return new Promise<void>((res) => (s.resolve = res));
    },
    stop() {
      const s = st.current;
      if (!s.spinning) return;
      const now = performance.now();
      const remaining = s.to - s.rot;
      if (remaining < TAU * 0.6) return;
      s.from = s.rot;
      s.to = s.rot + ((((s.to - s.rot) % TAU) + TAU) % TAU) + (remaining > TAU * 2 ? TAU : 0);
      s.t0 = now;
      s.dur = 750;
    },
    isSpinning: () => st.current.spinning,
    burst(r) {
      if (reduced) return;
      const tier = RARITY_INFO[r].tier;
      if (tier < 2) return;
      const S = st.current.size;
      const n = 14 + tier * 9;
      const col = RARITY_INFO[r].color;
      const glow = RARITY_INFO[r].glow;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        const v = (1.5 + Math.random() * 4.5) * (S / 420);
        st.current.particles.push({
          x: S / 2,
          y: S * 0.12,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 2,
          a: Math.random() * TAU,
          va: (Math.random() - 0.5) * 0.3,
          life: 0.8 + Math.random() * 0.5,
          color: i % 3 === 0 ? PAPER : i % 2 ? col : glow,
          s: (4 + Math.random() * 5) * (S / 420),
        });
      }
      kick();
    },
  }));

  // Size the canvas to its box.
  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const fit = () => {
      const S = Math.max(220, Math.min(el.clientWidth, 620));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      st.current.size = S;
      cv.width = Math.round(S * dpr);
      cv.height = Math.round(S * dpr);
      cv.style.width = `${S}px`;
      cv.style.height = `${S}px`;
      // Glyph ring of the seal.
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const glyphs: { a: number; r: number; len: number; tan: boolean }[] = [];
      const n = 72;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const k = 1 + Math.floor(rnd() * 3);
        for (let j = 0; j < k; j++) glyphs.push({ a: a + (rnd() - 0.5) * 0.04, r: 0.89 + rnd() * 0.08, len: 0.006 + rnd() * 0.012, tan: rnd() < 0.5 });
      }
      st.current.glyphs = glyphs;
      draw();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    fit();
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When idle, show the current result at the pointer.
  useEffect(() => {
    const s = st.current;
    if (s.spinning) return;
    if (resultId) s.rot = rotFor(resultId);
    s.lastIdx = indexAtPointer(s.rot);
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slices, resultId, hub]);

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  // Redraw once web fonts arrive so labels use the right face.
  useEffect(() => {
    let live = true;
    try {
      const f = (document as any).fonts;
      const redraw = () => live && !st.current.spinning && draw();
      void f?.ready?.then(redraw);
      // Canvas text never triggers font loading, so ask for the glyphs it needs explicitly.
      void Promise.all([
        f?.load?.('900 20px "Zen Kaku Gothic New"', '命運0123456789'),
        f?.load?.('600 16px "Zen Kaku Gothic New"', 'AaĀāŌōŪūĪī–…'),
      ])
        .then(redraw)
        .catch(() => undefined);
    } catch {
      /* fonts API unavailable */
    }
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="wheel-box" ref={box}>
      <canvas ref={canvas} role="img" aria-label={`Wheel with ${slices.length} outcomes`} />
    </div>
  );
});

/** Display fractions: true probability, but every possible slice gets at least a sliver. */
export function toSlices<T extends { id: string; label: string; rarity: Rarity; p: number; isEx?: boolean }>(opts: T[]): Slice[] {
  const live = opts.filter((o) => o.p > 0);
  const minFrac = live.length > 50 ? 0.0035 : 0.006;
  const raw = live.map((o) => Math.max(o.p, minFrac));
  const tot = raw.reduce((a, x) => a + x, 0);
  return live.map((o, i) => ({ id: o.id, label: o.label, rarity: o.rarity, frac: raw[i] / tot, ex: o.isEx }));
}

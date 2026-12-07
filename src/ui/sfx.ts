// Tiny WebAudio sound kit: wheel ticks, landing chords by rarity, UI clicks. No audio files needed.
import type { Rarity } from '../engine/types';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
let volume = 0.6;
let lastTick = 0;

function ac(): AudioContext | null {
  if (muted) return null;
  try {
    if (!ctx) {
      const C = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext | undefined;
      if (!C) return null;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = volume * 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function setAudio(m: boolean, v: number) {
  muted = m;
  volume = v;
  if (master) master.gain.value = v * 0.5;
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, delay = 0, slide?: number) {
  const a = ac();
  if (!a || !master) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Wooden click as the pointer passes a slice edge. */
export function tick() {
  const now = performance.now();
  if (now - lastTick < 28) return;
  lastTick = now;
  tone(1300 + Math.random() * 200, 0.035, 'square', 0.05);
}

export function click() {
  tone(520, 0.06, 'triangle', 0.08);
}

const CHORDS: Record<Rarity, number[]> = {
  common: [392],
  uncommon: [392, 494],
  rare: [440, 554, 659],
  epic: [466, 587, 698, 880],
  legendary: [523, 659, 784, 1047],
  mythical: [311, 392, 466, 622, 932],
  divine: [523, 659, 784, 988, 1319],
  unique: [415, 554, 740, 988, 1245],
};

export function land(r: Rarity) {
  const notes = CHORDS[r];
  const big = notes.length >= 4;
  tone(110, 0.25, 'sine', 0.18, 0, 55);
  notes.forEach((f, i) => tone(f, big ? 0.9 : 0.45, i % 2 ? 'triangle' : 'sine', big ? 0.09 : 0.11, 0.04 + i * (big ? 0.07 : 0.05)));
  if (r === 'mythical' || r === 'divine' || r === 'unique') tone(1760, 1.2, 'sine', 0.04, 0.45, 2637);
}

export function success() {
  tone(660, 0.08, 'triangle', 0.08);
  tone(990, 0.12, 'triangle', 0.07, 0.06);
}

export function fail() {
  tone(220, 0.12, 'sawtooth', 0.04);
}

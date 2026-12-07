// Balance check: generate many characters and print distributions.
// Usage: npm run sim -- [count] [mode] [era]
declare const process: { argv: string[] };
import { newCharacter, spinAll, DEFAULT_SETTINGS } from '../src/engine/generator';
import { compute, CLASSES } from '../src/engine/calc';
import { Ctx } from '../src/engine/ctx';
import type { EraId, StartMode } from '../src/engine/types';

const N = Number(process.argv[2] ?? 3000);
const mode = (process.argv[3] ?? 'random') as StartMode;
const era = (process.argv[4] ?? 'random') as EraId | 'random';
const settings = { ...DEFAULT_SETTINGS, prob: mode === 'chaos' ? ('random' as const) : ('lore' as const) };

const cls: Record<string, number> = {};
const tally: Record<string, Record<string, number>> = {};
const overall: number[] = [];
const byRank: Record<string, number[]> = {};
let exceptions = 0;
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const ch = newCharacter({ mode, era, prob: settings.prob });
  spinAll(ch, settings);
  const r = compute(ch);
  const c = new Ctx(ch);
  overall.push(r.overall);
  cls[r.cls.label] = (cls[r.cls.label] ?? 0) + 1;
  (byRank[c.rank.id] ??= []).push(r.overall);
  for (const k of ['clan', 'dojutsuMethod', 'dojutsu', 'kekkeiGenkai', 'tailedBeast', 'sage', 'sharinganStage', 'era', 'rank']) {
    const v = ch.results[k]?.optionId ?? '—';
    (tally[k] ??= {})[v] = (tally[k][v] ?? 0) + 1;
  }
  exceptions += Object.values(ch.results).filter((x) => x.exception).length;
}
const pct = (x: number) => `${((100 * x) / N).toFixed(2)}%`;
overall.sort((a, b) => a - b);
const q = (p: number) => overall[Math.floor(p * (N - 1))];
console.log(`${N} characters, mode ${mode}, era ${era}, ${Date.now() - t0} ms`);
console.log(`overall: min ${overall[0]} p10 ${q(0.1)} p50 ${q(0.5)} p90 ${q(0.9)} p99 ${q(0.99)} max ${overall[N - 1]}`);
console.log('classification:', CLASSES.map((k) => `${k.label} ${pct(cls[k.label] ?? 0)}`).join(' | '));
for (const [rk, arr] of Object.entries(byRank).sort((a, b) => b[1].length - a[1].length)) {
  arr.sort((a, b) => a - b);
  console.log(`  rank ${rk.padEnd(15)} n=${String(arr.length).padStart(5)} median ${arr[Math.floor(arr.length / 2)]} p90 ${arr[Math.floor(arr.length * 0.9)]}`);
}
for (const [k, t] of Object.entries(tally)) {
  const top = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([id, n]) => `${id} ${pct(n)}`);
  console.log(`${k}: ${top.join(', ')}`);
}
console.log(`exceptions per character: ${(exceptions / N).toFixed(3)}`);

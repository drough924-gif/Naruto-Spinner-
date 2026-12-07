import type { Mod, Rarity, Source, StatKey } from '../engine/types';
import { statLabel } from '../engine/stats';
import { RARITY_INFO } from '../engine/rarity';

const SHORT: Partial<Record<StatKey, string>> = {
  res: 'Reserves', ctl: 'Control', regen: 'Regen', eff: 'Efficiency', out: 'Output', prec: 'Precision', stam: 'Stamina', endu: 'Endurance', exh: 'Exhaustion res.',
  int: 'Intelligence', biq: 'Battle IQ', aiq: 'Academic IQ', tac: 'Tactics', strat: 'Strategy', rea: 'Reaction', per: 'Perception', cre: 'Creativity', lead: 'Leadership',
  will: 'Willpower', mres: 'Mental res.', gres: 'Genjutsu res.', adapt: 'Adaptability', exp: 'Experience', pot: 'Potential',
  str: 'Strength', spd: 'Speed', refl: 'Reflexes', flex: 'Flexibility', dur: 'Durability', vit: 'Vitality',
  tai: 'Taijutsu', nin: 'Ninjutsu', gen: 'Genjutsu', buki: 'Bukijutsu', ken: 'Kenjutsu', shuri: 'Shurikenjutsu',
  fuin: 'Fūinjutsu', med: 'Medical', sens: 'Sensory', bar: 'Barrier', summ: 'Summoning', st: 'Space–time', sage: 'Senjutsu', forb: 'Forbidden',
  fire: 'Fire', wind: 'Wind', lightning: 'Lightning', earth: 'Earth', water: 'Water', yin: 'Yin', yang: 'Yang',
  kind: 'Kindness', aggr: 'Aggression', conf: 'Confidence', disc: 'Discipline', loyal: 'Loyalty', amb: 'Ambition', pat: 'Patience', humor: 'Humour', emo: 'Emotional control', team: 'Teamwork',
  grow: 'Growth', learn: 'Learning', train: 'Training', talent: 'Talent',
};

export const short = (k: StatKey) => SHORT[k] ?? statLabel(k);

export function modChip(m: Mod): string {
  const v = Math.round(m.v * 10) / 10;
  return `${v >= 0 ? '+' : '−'}${Math.abs(v)}${m.pct ? '%' : ''} ${short(m.s)}`;
}

export function pct(p: number): string {
  if (p <= 0) return '0%';
  const v = p * 100;
  if (v >= 10) return `${v.toFixed(1)}%`;
  if (v >= 1) return `${v.toFixed(2)}%`;
  if (v >= 0.01) return `${v.toFixed(3)}%`;
  return `${v.toPrecision(2)}%`;
}

/** "1 in N" helper for very rare results. */
export function oneIn(p: number): string {
  if (p <= 0) return 'impossible';
  if (p >= 0.5) return `${pct(p)}`;
  const n = 1 / p;
  return n >= 1000 ? `1 in ${Math.round(n).toLocaleString()}` : `1 in ${n.toFixed(n < 10 ? 1 : 0)}`;
}

export const SOURCE_LABEL: Record<Source, string> = {
  manga: 'Manga',
  anime: 'Anime',
  film: 'Film',
  novel: 'Novel',
  databook: 'Databook',
  boruto: 'Boruto',
  'boruto-anime': 'Boruto anime',
  game: 'Game',
  original: 'Original',
  mixed: 'Mixed',
};

export const rc = (r: Rarity) => RARITY_INFO[r].color;
export const rl = (r: Rarity) => RARITY_INFO[r].label;

export function hexMix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const [r1, g1, b1] = ch(pa);
  const [r2, g2, b2] = ch(pb);
  const m = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${m(r1, r2)},${m(g1, g2)},${m(b1, b2)})`;
}

export function timeAgo(t: number): string {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(t).toLocaleDateString();
}

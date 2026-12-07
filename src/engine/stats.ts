import type { Mod, StatKey } from './types';

export interface StatMeta {
  key: StatKey;
  label: string;
  group: StatGroup;
  desc?: string;
}

export type StatGroup = 'chakra' | 'mind' | 'body' | 'combat' | 'special' | 'nature' | 'personality' | 'growth';

export const STAT_GROUPS: { id: StatGroup; label: string }[] = [
  { id: 'chakra', label: 'Chakra system' },
  { id: 'body', label: 'Physical' },
  { id: 'mind', label: 'Mind & attributes' },
  { id: 'combat', label: 'Core combat arts' },
  { id: 'special', label: 'Specialised arts' },
  { id: 'nature', label: 'Nature mastery' },
  { id: 'personality', label: 'Personality' },
  { id: 'growth', label: 'Growth' },
];

const S = (key: StatKey, label: string, group: StatGroup, desc?: string): StatMeta => ({ key, label, group, desc });

export const STATS: StatMeta[] = [
  S('res', 'Chakra reserves', 'chakra', 'Total chakra the body can hold'),
  S('ctl', 'Chakra control', 'chakra', 'Ability to mould exactly the right amount'),
  S('regen', 'Chakra regeneration', 'chakra'),
  S('eff', 'Chakra efficiency', 'chakra', 'How little chakra is wasted per technique'),
  S('out', 'Chakra output', 'chakra', 'Raw force a technique can be pushed to'),
  S('prec', 'Chakra precision', 'chakra'),
  S('stam', 'Stamina', 'chakra'),
  S('endu', 'Physical endurance', 'chakra'),
  S('exh', 'Exhaustion resistance', 'chakra'),

  S('str', 'Strength', 'body'),
  S('spd', 'Speed', 'body'),
  S('refl', 'Reflexes', 'body'),
  S('flex', 'Flexibility', 'body'),
  S('dur', 'Durability', 'body'),
  S('vit', 'Vitality', 'body', 'Life force, healing and longevity'),

  S('int', 'Intelligence', 'mind'),
  S('biq', 'Battle IQ', 'mind'),
  S('aiq', 'Academic IQ', 'mind'),
  S('tac', 'Tactical intelligence', 'mind'),
  S('strat', 'Strategic intelligence', 'mind'),
  S('rea', 'Reaction speed', 'mind'),
  S('per', 'Perception', 'mind'),
  S('cre', 'Creativity', 'mind'),
  S('lead', 'Leadership', 'mind'),
  S('will', 'Willpower', 'mind'),
  S('mres', 'Mental resistance', 'mind'),
  S('gres', 'Genjutsu resistance', 'mind'),
  S('adapt', 'Adaptability', 'mind'),
  S('exp', 'Experience', 'mind'),
  S('pot', 'Potential', 'mind'),

  S('tai', 'Taijutsu', 'combat'),
  S('nin', 'Ninjutsu', 'combat'),
  S('gen', 'Genjutsu', 'combat'),
  S('buki', 'Bukijutsu', 'combat'),
  S('ken', 'Kenjutsu', 'combat'),
  S('shuri', 'Shurikenjutsu', 'combat'),

  S('fuin', 'Fūinjutsu', 'special'),
  S('med', 'Medical ninjutsu', 'special'),
  S('sens', 'Sensory', 'special'),
  S('bar', 'Barrier ninjutsu', 'special'),
  S('summ', 'Summoning', 'special'),
  S('st', 'Space–time ninjutsu', 'special'),
  S('sage', 'Senjutsu', 'special'),
  S('forb', 'Forbidden techniques', 'special'),

  S('fire', 'Fire Release', 'nature'),
  S('wind', 'Wind Release', 'nature'),
  S('lightning', 'Lightning Release', 'nature'),
  S('earth', 'Earth Release', 'nature'),
  S('water', 'Water Release', 'nature'),
  S('yin', 'Yin Release', 'nature'),
  S('yang', 'Yang Release', 'nature'),

  S('kind', 'Kindness', 'personality'),
  S('aggr', 'Aggression', 'personality'),
  S('conf', 'Confidence', 'personality'),
  S('disc', 'Discipline', 'personality'),
  S('loyal', 'Loyalty', 'personality'),
  S('amb', 'Ambition', 'personality'),
  S('pat', 'Patience', 'personality'),
  S('humor', 'Humour', 'personality'),
  S('emo', 'Emotional control', 'personality'),
  S('team', 'Teamwork', 'personality'),

  S('grow', 'Growth rate', 'growth'),
  S('learn', 'Learning speed', 'growth'),
  S('train', 'Training efficiency', 'growth'),
  S('talent', 'Natural talent', 'growth'),
];

export const STAT_KEYS = STATS.map((s) => s.key);
export const STAT_BY_KEY: Record<string, StatMeta> = Object.fromEntries(STATS.map((s) => [s.key, s]));
export const statLabel = (k: StatKey) => STAT_BY_KEY[k]?.label ?? k;

/** Friendly aliases accepted by the mod parser. */
const ALIAS: Record<string, StatKey> = {
  chakra: 'res',
  reserves: 'res',
  control: 'ctl',
  light: 'lightning',
  lightn: 'lightning',
  speed: 'spd',
  strength: 'str',
  iq: 'int',
};

/**
 * Parse a compact modifier string: "int+10 biq+15 eff-5 res+10%".
 * Unknown keys throw at load time, so data typos are caught immediately.
 */
export function m(spec: string | undefined | null): Mod[] {
  if (!spec) return [];
  const out: Mod[] = [];
  for (const tok of spec.trim().split(/\s+/)) {
    if (!tok) continue;
    const mt = /^([a-zA-Z]+)([+-]\d+(?:\.\d+)?)(%?)$/.exec(tok);
    if (!mt) throw new Error(`Bad modifier token "${tok}" in "${spec}"`);
    const raw = mt[1];
    const key = (STAT_BY_KEY[raw] ? raw : ALIAS[raw]) as StatKey | undefined;
    if (!key) throw new Error(`Unknown stat "${raw}" in "${spec}"`);
    out.push({ s: key, v: parseFloat(mt[2]), pct: mt[3] === '%' || undefined });
  }
  return out;
}

export function modText(mod: Mod): string {
  const sign = mod.v >= 0 ? '+' : '';
  return `${sign}${mod.v}${mod.pct ? '%' : ''} ${statLabel(mod.s)}`;
}

export function scaleMods(mods: Mod[], f: number): Mod[] {
  return mods.map((x) => ({ ...x, v: Math.round(x.v * f) })).filter((x) => x.v !== 0);
}

/** Smooth soft cap: identity in the middle, compresses toward 0 and 100. Prevents stacked bonuses from breaking the scale. */
export function softcap(x: number): number {
  if (x > 72) return 72 + 28 * (1 - Math.exp(-(x - 72) / 32));
  if (x < 12) return 12 * Math.exp((x - 12) / 12);
  return x;
}

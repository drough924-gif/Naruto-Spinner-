// Stat calculation: base stats, modifiers, synergies, soft caps, final power and classification.
import type { Character, Mod, Nature, Rarity, SourcedMod, StatKey } from './types';
import { STATS, STAT_KEYS, softcap } from './stats';
import { seeded, hashStr, pickWeighted, clamp } from './rng';
import { Ctx } from './ctx';
import { STEPS, STEP_BY_ID, NATURES, natureWeight, mm, EYE_COUNTS, KG_MASTERY } from './steps';
import { isActive } from './generator';
import { AGE_BRACKETS } from '../data/ranks';
import { EYE_MASTERY, EYE_CONDITIONS, EYE_COMPAT, TRANSPLANT_RESULTS } from '../data/dojutsu';
import { WEAPON_QUALITY } from '../data/combat';
import { TRAINER_BONDS } from '../data/allies';
import { BEAST_BONDS } from '../data/powers';
import { RARITY_INFO } from './rarity';

export interface StatLine {
  key: StatKey;
  base: number;
  flat: number;
  pct: number;
  syn: number;
  growth: number;
  raw: number;
  final: number;
  sources: SourcedMod[];
}

export interface Synergy {
  id: string;
  label: string;
  desc: string;
  mods: Mod[];
  negative?: boolean;
}

export interface PowerCat {
  id: string;
  label: string;
  value: number;
  desc: string;
}

export interface Classification {
  id: string;
  label: string;
  rarity: Rarity;
  desc: string;
  min: number;
}

export interface Computed {
  stats: Record<StatKey, StatLine>;
  v: (k: StatKey) => number;
  natures: Nature[];
  kgNatures: Nature[];
  synergies: Synergy[];
  powSources: { label: string; pow: number }[];
  powSum: number;
  arsenal: number;
  power: PowerCat[];
  overall: number;
  cls: Classification;
  mult: { eye: number; kg: number; weapon: number; trainer: number; beast: number };
  ageBracket: (typeof AGE_BRACKETS)[number];
}

export const CLASSES: Classification[] = [
  { id: 'academy', label: 'Academy level', rarity: 'common', min: 0, desc: 'Still mastering the basics.' },
  { id: 'genin', label: 'Genin level', rarity: 'common', min: 21, desc: 'A capable beginner.' },
  { id: 'chunin', label: 'Chūnin level', rarity: 'uncommon', min: 30, desc: 'A dependable squad leader.' },
  { id: 'jonin', label: 'Jōnin level', rarity: 'rare', min: 39, desc: 'An elite ninja who can handle A-rank missions.' },
  { id: 'elite', label: 'Elite Jōnin level', rarity: 'epic', min: 47, desc: 'Among the strongest of their village.' },
  { id: 'kage', label: 'Kage level', rarity: 'legendary', min: 53, desc: 'Strong enough to lead a hidden village.' },
  { id: 'highkage', label: 'Strong Kage level', rarity: 'legendary', min: 59, desc: 'Among the strongest Kage in history.' },
  { id: 'legend', label: 'Legendary (Sannin) level', rarity: 'mythical', min: 65, desc: 'A name that ends wars.' },
  { id: 'god', label: 'God level', rarity: 'divine', min: 72, desc: 'Comparable to the Sage of Six Paths, Madara or the Ōtsutsuki. Requires a godlike arsenal, not just high stats.' },
];

/** Classification uses the overall score; God level also needs an arsenal of godlike abilities. */
export function classify(overall: number, arsenal = 100): Classification {
  let c = CLASSES[0];
  for (const k of CLASSES) if (overall >= k.min && (k.id !== 'god' || arsenal >= 75)) c = k;
  return c;
}

const EYE_STEPS = ['dojutsu', 'sharinganStage', 'msAbility1', 'msAbility2', 'susanoo', 'byakuganType', 'eyeSpecial', 'secondDojutsu'];

const byId = <T extends { id: string }>(arr: T[], id?: string): T | undefined => arr.find((x) => x.id === id);

export function multipliers(c: Ctx) {
  let eye = byId(EYE_MASTERY, c.id('eyeMastery'))?.mult ?? 0.85;
  if (c.transplanted) {
    eye *= byId(EYE_CONDITIONS, c.id('eyeCondition'))?.mult ?? 1;
    eye *= byId(EYE_COMPAT, c.id('eyeCompat'))?.mult ?? 1;
    eye *= byId(TRANSPLANT_RESULTS, c.id('transplantResult'))?.mult ?? 1;
    eye *= byId(EYE_COUNTS, c.id('eyeCount'))?.mult ?? 1;
  }
  const kg = byId(KG_MASTERY, c.id('kgMastery'))?.mult ?? 0.65;
  const weapon = c.weapon?.fixed ? 1 : byId(WEAPON_QUALITY, c.id('weaponQuality'))?.mult ?? 1;
  const trainer = byId(TRAINER_BONDS, c.id('trainerBond'))?.compat ?? 1;
  const ctl = byId(BEAST_BONDS, c.id('beastBond'))?.control ?? 35;
  const beast = 0.35 + (ctl / 100) * 0.8;
  return { eye, kg, weapon, trainer, beast };
}

function scalePos(mods: Mod[], f: number): Mod[] {
  if (f === 1) return mods;
  return mods.map((x) => (x.v > 0 && !x.pct ? { ...x, v: Math.round(x.v * f * 10) / 10 } : x));
}

/** Extra natures beyond the two rolled ones, chosen deterministically by seed and affinity. */
export function natureList(c: Ctx): { natures: Nature[]; kgNatures: Nature[] } {
  const count = c.natureCount;
  const list: Nature[] = [];
  if (c.nature1) list.push(c.nature1);
  if (count >= 2 && c.nature2 && !list.includes(c.nature2)) list.push(c.nature2);
  if (count >= 7) {
    for (const n of NATURES) if (!list.includes(n)) list.push(n);
  } else {
    const rng = seeded(c.char.baseSeed ^ hashStr('natures'));
    const basics: Nature[] = ['fire', 'wind', 'lightning', 'earth', 'water'];
    while (list.length < Math.min(count, 5) + (list.some((n) => n === 'yin' || n === 'yang') ? 1 : 0)) {
      const left = basics.filter((n) => !list.includes(n));
      if (!left.length) break;
      list.push(pickWeighted(left, (n) => natureWeight(c, n), rng)!);
    }
  }
  const kgNatures = (c.kg?.natures ?? []).filter((n) => !list.includes(n));
  return { natures: list, kgNatures };
}

interface SynDef {
  id: string;
  label: string;
  desc: string;
  mods: string;
  negative?: boolean;
  test: (c: Ctx, natures: Nature[]) => boolean;
}

const SEVEN = ['samehada', 'kubikiribocho', 'kiba', 'hiramekarei', 'shibuki', 'nuibari', 'kabutowari'];

export const SYNERGIES: SynDef[] = [
  { id: 'uchiha_fire', label: 'Uchiha flame', desc: 'Uchiha blood and Fire Release: the clan’s signature.', mods: 'fire+6 nin+2', test: (c, n) => c.hasClan('uchiha') && n.includes('fire') },
  { id: 'byakugan_gentle', label: 'All-seeing Gentle Fist', desc: 'Byakugan plus Gentle Fist: every tenketsu is a target.', mods: 'tai+8 prec+6', test: (c) => c.eye?.family === 'byakugan' && c.is('taijutsuStyle', 'gentle') },
  { id: 'toad_sage', label: 'Mount Myōboku disciple', desc: 'Toad contract and Toad Sage Mode reinforce each other.', mods: 'sage+6 summ+4', test: (c) => c.summon?.id === 'toad' && ['toad', 'perfect'].includes(c.sage?.id ?? '') },
  { id: 'snake_sage', label: 'Ryūchi Cave disciple', desc: 'Snake contract and Snake Sage Mode.', mods: 'sage+6 regen+4', test: (c) => c.summon?.id === 'snake' && c.sage?.id === 'snake' },
  { id: 'uzumaki_vessel', label: 'Uzumaki vessel', desc: 'Uzumaki life force makes the strongest jinchūriki.', mods: 'res+8 vit+6 will+4', test: (c) => c.hasClan('uzumaki') && !!c.beast },
  { id: 'senju_wood', label: 'Heir of the First', desc: 'Senju blood with Wood Release: the bloodline as it was meant to be.', mods: 'earth+6 water+6 vit+4', test: (c) => c.hasClan('senju') && c.kg?.id === 'wood' },
  { id: 'kiri_swords', label: 'Seven Swordsmen tradition', desc: 'A Kiri shinobi bearing one of the Seven Swords.', mods: 'ken+8 aggr+3', test: (c) => c.vkey === 'kiri' && SEVEN.includes(c.weapon?.id ?? '') },
  { id: 'suna_puppet', label: 'Sand puppet corps', desc: 'Suna’s puppet tradition.', mods: 'buki+6 ctl+4', test: (c) => c.vkey === 'suna' && c.is('fightingStyle', 'puppet') },
  { id: 'indra_asura', label: 'Indra and Asura reunited', desc: 'Uchiha and Senju chakra in one body: the path to the Rinnegan.', mods: 'pot+8 yin+4 yang+4 vit+4', test: (c) => c.indraAsura.indra && c.indraAsura.asura && !c.hasClan('hagoromo') && !c.hasClan('otsutsuki') },
  { id: 'slug_medic', label: 'Katsuyu’s healer', desc: 'Slug contract and medical ninjutsu.', mods: 'med+8 vit+3', test: (c) => c.summon?.id === 'slug' && c.is('fightingStyle', 'medical') },
  { id: 'copy_ninja', label: 'Copy ninja lineage', desc: 'A transplanted Sharingan trained by Kakashi.', mods: 'nin+6 lightning+4', test: (c) => c.transplanted && c.eye?.family === 'sharingan' && c.is('trainer', 'kakashi') },
  { id: 'nara_lazy', label: 'Troublesome genius', desc: 'A lazy Nara mind is a strategic weapon.', mods: 'strat+8 tac+4', test: (c) => c.hasClan('nara') && c.is('personality', 'lazygenius') },
  { id: 'inuzuka_dog', label: 'Ninken partnership', desc: 'Inuzuka and dog summons fight as one.', mods: 'tai+6 per+4', test: (c) => c.hasClan('inuzuka') && c.summon?.id === 'dog' },
  { id: 'sarutobi_monkey', label: 'Monkey King’s contract', desc: 'Sarutobi bond with Enma’s clan.', mods: 'summ+6 buki+4', test: (c) => c.hasClan('sarutobi') && c.summon?.id === 'monkey' },
  { id: 'akimichi_expansion', label: 'Akimichi expansion arts', desc: 'Clan body arts with the expansion taijutsu.', mods: 'str+8 dur+4', test: (c) => c.hasClan('akimichi') && c.is('taijutsuStyle', 'expansion') },
  { id: 'lightning_armor', label: 'Raikage’s armour', desc: 'Lightning chakra armour with a lightning affinity.', mods: 'spd+6 refl+4', test: (c, n) => c.is('taijutsuStyle', 'lightning_armor') && n.includes('lightning') },
  { id: 'gates_body', label: 'Gate master', desc: 'A body built for the Eight Gates, trained in their style.', mods: 'tai+8 spd+6 vit-3', test: (c) => c.hasTrait('gates') && c.is('taijutsuStyle', 'gates') },
  { id: 'eye_genjutsu', label: 'Eyes of illusion', desc: 'A Sharingan user who specialises in genjutsu.', mods: 'gen+6 yin+3', test: (c) => c.eye?.family === 'sharingan' && c.is('fightingStyle', 'genjutsu') },
  { id: 'wood_sage', label: 'Wood and nature', desc: 'Wood Release fed by natural energy.', mods: 'sage+6 earth+3 water+3', test: (c) => c.kg?.id === 'wood' && !!c.sage },
  { id: 'control_medic', label: 'Born medic', desc: 'Perfect chakra control applied to medicine.', mods: 'med+6 prec+3', test: (c) => c.hasTrait('control') && c.is('fightingStyle', 'medical') },
  { id: 'black_flames', label: 'Black flames', desc: 'Amaterasu fuelled by a Fire affinity.', mods: 'fire+4 out+3', test: (c, n) => (c.is('msAbility1', 'amaterasu', 'kagutsuchi') || c.is('msAbility2', 'amaterasu', 'kagutsuchi')) && n.includes('fire') },
  { id: 'iron_sand', label: 'Kazekage lineage', desc: 'Magnet Release within Sunagakure.', mods: 'nin+4 dur+4', test: (c) => c.kg?.id === 'magnet' && c.vkey === 'suna' },
  { id: 'sensor_eye', label: 'Perfect sensor', desc: 'A sensor ninja with a perception dōjutsu.', mods: 'sens+6 per+4', test: (c) => c.is('fightingStyle', 'sensor') && ['byakugan', 'other'].includes(c.eye?.family ?? '') },
  { id: 'beast_partner', label: 'True partnership', desc: 'Full partnership with a tailed beast.', mods: 'res+6 regen+4', test: (c) => !!c.beast && c.is('beastBond', 'partners') },
  // Anti-synergies (drawbacks of power)
  { id: 'multi_eye', label: 'Ocular instability', desc: 'Two dōjutsu fight over one chakra network.', mods: 'vit-6 eff-6 emo-4', negative: true, test: (c) => !!c.secondEye },
  { id: 'foreign_sharingan', label: 'Foreign Sharingan strain', desc: 'A non-Uchiha body cannot deactivate a transplanted Sharingan: a constant drain.', mods: 'res-8 eff-8 stam-6', negative: true, test: (c) => c.eye?.family === 'sharingan' && !c.hasClan('uchiha') && !c.genes.has('sharingan') },
  { id: 'foreign_byakugan', label: 'Foreign Byakugan strain', desc: 'The eye was not made for this body.', mods: 'eff-4 res-3', negative: true, test: (c) => c.eye?.family === 'byakugan' && !c.hasClan('hyuga') && !c.hasClan('otsutsuki') && !c.hasClan('hamura') },
  { id: 'foreign_rinnegan', label: 'Rinnegan drain', desc: 'The Rinnegan devours the life force of a body without Senju vitality.', mods: 'vit-8 res-6', negative: true, test: (c) => c.eye?.family === 'rinnegan' && !(c.indraAsura.asura) },
  { id: 'beast_curse', label: 'Clashing chakra', desc: 'Tailed-beast chakra and a Curse Mark fight inside one body.', mods: 'mres-8 emo-6 vit-4', negative: true, test: (c) => !!c.beast && c.experiment === 'curse_mark' },
  { id: 'wood_reject', label: 'Cell rejection', desc: 'Wood Release without Senju blood: the cells may overtake the host.', mods: 'vit-6 eff-6', negative: true, test: (c) => c.kg?.id === 'wood' && !c.hasClan('senju') },
  { id: 'ms_blindness', label: 'Mangekyō blindness', desc: 'Every use of the Mangekyō darkens the user’s vision.', mods: 'per-3 eff-3', negative: true, test: (c) => c.stage === 'ms' },
  { id: 'hostile_temper', label: 'Rage feedback', desc: 'A hostile beast feeds on a short temper.', mods: 'emo-6 mres-4', negative: true, test: (c) => c.is('beastBond', 'hostile') && c.is('flaw', 'temper') },
  { id: 'medic_control', label: 'Shaky hands', desc: 'Poor chakra control undermines medical ninjutsu.', mods: 'med-6', negative: true, test: (c) => c.is('flaw', 'bad_control') && c.is('fightingStyle', 'medical') },
  { id: 'gates_frail', label: 'Body cannot take the Gates', desc: 'A frail body pays dearly for opening the Gates.', mods: 'vit-8 dur-4', negative: true, test: (c) => (c.hasTrait('gates') || c.is('taijutsuStyle', 'gates')) && c.is('flaw', 'frail', 'illness') },
];

const cache = new WeakMap<Character, { sig: string; val: Computed }>();

/** Cheap signature of everything that affects stats, so in-place mutation invalidates the cache. */
function signature(char: Character): string {
  let s = '';
  for (const k in char.results) {
    const r = char.results[k];
    s += `${k}:${r.optionId}:${r.picks?.join(',') ?? ''};`;
  }
  const g = char.growth;
  s += `#${g?.years}#${g?.rank ?? ''}#${g?.mods.map((x) => x.s + x.v).join(',')}`;
  return s;
}

export function compute(char: Character): Computed {
  const sig = signature(char);
  const hit = cache.get(char);
  if (hit && hit.sig === sig) return hit.val;
  const c = new Ctx(char);
  const T = c.baseTier; // promotions from training change the title, not the base; growth gains carry the improvement
  const age = c.age;
  const bracket = AGE_BRACKETS.find((a) => age >= a.min && age <= a.max) ?? AGE_BRACKETS[AGE_BRACKETS.length - 1];
  const rng = seeded(char.baseSeed);
  const n = (r: number) => (rng() * 2 - 1) * r;
  const { natures, kgNatures } = natureList(c);
  const mult = multipliers(c);

  const base: Record<string, number> = {};
  const group = (k: StatKey) => STATS.find((s) => s.key === k)!.group;
  const clanPot = c.clan.potential ?? 60;
  for (const k of STAT_KEYS) {
    const g = group(k);
    let v = 0;
    if (['tai', 'nin', 'gen', 'buki', 'ken', 'shuri'].includes(k)) v = 4 + T * 0.78 + n(9) + (k === 'tai' ? bracket.phys : 0);
    else if (g === 'special') v = 1 + T * 0.22 + n(6);
    else if (g === 'body') v = 10 + T * 0.66 + n(9) + bracket.phys;
    else if (g === 'chakra') v = 10 + T * 0.62 + n(8) + (['stam', 'endu'].includes(k) ? bracket.phys * 0.5 : 0);
    else if (k === 'biq' || k === 'rea') v = 8 + T * 0.75 + n(8) + bracket.ment;
    else if (k === 'lead') v = 10 + T * 0.5 + n(8) + bracket.ment * 0.5;
    else if (k === 'exp') v = 4 + T * 0.55 + Math.max(0, age - 12) * 0.7 + n(5);
    else if (k === 'pot') v = 42 + (clanPot - 60) * 0.4 + n(10);
    else if (g === 'mind') v = 24 + T * 0.42 + n(11) + bracket.ment;
    else if (g === 'nature') {
      const i = natures.indexOf(k as Nature);
      if (i === 0) v = 18 + T * 0.66;
      else if (i === 1) v = 10 + T * 0.52;
      else if (i > 1) v = 10 + T * 0.3;
      else if (kgNatures.includes(k as Nature)) v = 8 + T * 0.25;
      else if (k === 'yin' || k === 'yang') v = 6 + T * 0.12;
      else v = 2;
      v += n(4);
    } else if (g === 'personality') v = 35 + n(15);
    else if (g === 'growth') v = 35 + n(15);
    base[k] = Math.max(0, v);
  }

  // Collect modifiers.
  const sources: SourcedMod[] = [];
  const push = (mods: Mod[], from: string) => {
    for (const x of mods) sources.push({ ...x, from });
  };
  const powSources: { label: string; pow: number }[] = [];
  for (const s of STEPS) {
    const r = char.results[s.id];
    if (!r || !isActive(s, char, c)) continue;
    let mods = r.mods;
    let f = 1;
    if (EYE_STEPS.includes(s.id)) f = mult.eye;
    else if (s.id === 'kekkeiGenkai') f = mult.kg;
    else if (s.id === 'weapon') f = mult.weapon;
    else if (s.id === 'trainer') f = mult.trainer;
    else if (s.id === 'tailedBeast') f = mult.beast;
    mods = scalePos(mods, f);
    push(mods, STEP_BY_ID[s.id].title + (s.kind === 'multi' ? '' : `: ${r.label}`));
    let pw = r.pow ?? 0;
    if (s.kind === 'multi') {
      const rar = (r.extra?.rarities ?? {}) as Record<string, Rarity>;
      pw = Object.values(rar).reduce((a, x) => a + ({ rare: 1, epic: 2, legendary: 4, mythical: 6, divine: 8, unique: 6 } as any)[x] || 0, 0);
    }
    if (pw > 0) powSources.push({ label: `${s.title}: ${r.label}`, pow: Math.round(pw * f * 10) / 10 });
  }
  // Synergies.
  const synergies: Synergy[] = SYNERGIES.filter((s) => s.test(c, natures)).map((s) => ({ id: s.id, label: s.label, desc: s.desc, mods: mm(s.mods), negative: s.negative }));
  const growthMods = char.growth?.mods ?? [];

  // No-ninjutsu caps.
  const capNin = c.is('flaw', 'no_ninjutsu');

  const stats = {} as Record<StatKey, StatLine>;
  for (const k of STAT_KEYS) {
    const srcs = sources.filter((x) => x.s === k);
    const flat = srcs.filter((x) => !x.pct).reduce((a, x) => a + x.v, 0);
    const pct = srcs.filter((x) => x.pct).reduce((a, x) => a + x.v, 0);
    const syn = synergies.reduce((a, s) => a + s.mods.filter((x) => x.s === k).reduce((b, x) => b + x.v, 0), 0);
    const gr = growthMods.filter((x) => x.s === k).reduce((a, x) => a + x.v, 0);
    let raw = (base[k] + flat) * (1 + pct / 100) + syn + gr;
    if (capNin && ['nin', 'gen', 'fire', 'wind', 'lightning', 'earth', 'water'].includes(k)) raw = Math.min(raw, 8);
    const fin = clamp(Math.round(softcap(raw)), 1, 100);
    stats[k] = { key: k, base: Math.round(base[k]), flat, pct, syn, growth: gr, raw: Math.round(raw), final: fin, sources: srcs };
  }
  const v = (k: StatKey) => stats[k].final;

  const powSum = powSources.reduce((a, x) => a + x.pow, 0) + synergies.filter((s) => !s.negative).length * 1.5;
  const arsenal = 100 * (1 - Math.exp(-powSum / 55));

  const natVals = natures.map((x) => v(x)).sort((a, b) => b - a);
  const topNat = natVals.length ? (natVals[0] + (natVals[1] ?? natVals[0] * 0.6)) / 2 : 5;

  const W = (pairs: [number, number][]) => Math.round(pairs.reduce((a, [x, w]) => a + x * w, 0));
  const nin = W([[v('nin'), 0.45], [topNat, 0.2], [v('ctl'), 0.15], [v('out'), 0.1], [v('cre'), 0.1]]);
  const tai = W([[v('tai'), 0.5], [v('str'), 0.15], [v('spd'), 0.15], [v('refl'), 0.1], [v('flex'), 0.1]]);
  const gen = W([[v('gen'), 0.55], [v('ctl'), 0.15], [v('per'), 0.1], [v('yin'), 0.1], [v('int'), 0.1]]);
  const intel = W([[v('int'), 0.3], [v('aiq'), 0.15], [v('tac'), 0.2], [v('strat'), 0.2], [v('cre'), 0.15]]);
  const spd = W([[v('spd'), 0.6], [v('rea'), 0.25], [v('refl'), 0.15]]);
  const str = W([[v('str'), 0.75], [v('tai'), 0.1], [v('out'), 0.15]]);
  const dur = W([[v('dur'), 0.5], [v('endu'), 0.2], [v('vit'), 0.2], [v('will'), 0.1]]);
  const chak = W([[v('res'), 0.6], [v('regen'), 0.2], [v('stam'), 0.2]]);
  const ctl = W([[v('ctl'), 0.6], [v('prec'), 0.25], [v('eff'), 0.15]]);
  const biq = W([[v('biq'), 0.6], [v('tac'), 0.2], [v('adapt'), 0.1], [v('exp'), 0.1]]);
  const pot = W([[v('pot'), 0.7], [v('learn'), 0.15], [v('grow'), 0.15]]);
  const arts = [nin, tai, gen].sort((a, b) => b - a);
  const overall = Math.round(
    0.18 * arts[0] + 0.07 * arts[1] + 0.1 * spd + 0.06 * str + 0.09 * dur + 0.12 * chak + 0.07 * ctl + 0.13 * biq + 0.06 * intel + 0.12 * arsenal,
  );

  const power: PowerCat[] = [
    { id: 'nin', label: 'Ninjutsu', value: nin, desc: 'Ninjutsu skill, elemental mastery, control and output.' },
    { id: 'tai', label: 'Taijutsu', value: tai, desc: 'Hand-to-hand skill, strength, speed and reflexes.' },
    { id: 'gen', label: 'Genjutsu', value: gen, desc: 'Illusion skill, control, perception and Yin.' },
    { id: 'int', label: 'Intelligence', value: intel, desc: 'Intellect, tactics, strategy and creativity.' },
    { id: 'spd', label: 'Speed', value: spd, desc: 'Movement speed, reaction and reflexes.' },
    { id: 'str', label: 'Strength', value: str, desc: 'Raw physical and chakra-enhanced strength.' },
    { id: 'dur', label: 'Durability', value: dur, desc: 'Toughness, endurance, vitality and will.' },
    { id: 'chakra', label: 'Chakra', value: chak, desc: 'Reserves, regeneration and stamina.' },
    { id: 'ctl', label: 'Chakra Control', value: ctl, desc: 'Control, precision and efficiency.' },
    { id: 'biq', label: 'Battle IQ', value: biq, desc: 'Combat intelligence, tactics, adaptability and experience.' },
    { id: 'pot', label: 'Potential', value: pot, desc: 'How far they can still grow.' },
    { id: 'arsenal', label: 'Arsenal', value: Math.round(arsenal), desc: 'Bloodlines, eyes, beasts, sage arts, weapons and summons, scaled by mastery.' },
  ];

  const out: Computed = {
    stats,
    v,
    natures,
    kgNatures,
    synergies,
    powSources: powSources.sort((a, b) => b.pow - a.pow),
    powSum,
    arsenal,
    power,
    overall,
    cls: classify(overall, arsenal),
    mult,
    ageBracket: bracket,
  };
  cache.set(char, { sig, val: out });
  return out;
}

export function budgetOf(rarity: Rarity): number {
  return RARITY_INFO[rarity].budget;
}

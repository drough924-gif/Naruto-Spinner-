// Growth simulation: years of training, promotions, evolutions and special training arcs.
import type { Character, GrowthEvent, Mod, Rarity, Settings, StatKey } from './types';
import { fair, pick, clamp, type Rng } from './rng';
import { Ctx, STAGE_ORDER } from './ctx';
import { compute } from './calc';
import { STATS } from './stats';
import { STEP_BY_ID, STEPS, KG_MASTERY, mm } from './steps';
import { weighStep, resultFrom, revalidate, nextPending, decide, applyResult, isActive } from './generator';
import { RANK_BY_ID } from '../data/ranks';
import { EYE_MASTERY } from '../data/dojutsu';
import { BEAST_BONDS } from '../data/powers';
import { JUTSU } from '../data/jutsu';
import { jutsuTags, knownJutsu, reqOk } from './details';

export type Focus = 'balanced' | 'ninjutsu' | 'taijutsu' | 'genjutsu' | 'chakra' | 'mind' | 'specialist';

export const FOCI: { id: Focus; label: string; stats: StatKey[] }[] = [
  { id: 'balanced', label: 'Balanced', stats: ['nin', 'tai', 'gen', 'res', 'ctl', 'spd', 'str', 'dur', 'biq', 'int'] },
  { id: 'ninjutsu', label: 'Ninjutsu & natures', stats: ['nin', 'out', 'ctl', 'cre', 'fire', 'wind', 'lightning', 'earth', 'water'] },
  { id: 'taijutsu', label: 'Taijutsu & body', stats: ['tai', 'str', 'spd', 'refl', 'dur', 'endu', 'flex'] },
  { id: 'genjutsu', label: 'Genjutsu & mind', stats: ['gen', 'yin', 'ctl', 'per', 'gres', 'int'] },
  { id: 'chakra', label: 'Chakra & control', stats: ['res', 'ctl', 'regen', 'eff', 'prec', 'stam'] },
  { id: 'mind', label: 'Tactics & leadership', stats: ['biq', 'tac', 'strat', 'lead', 'int', 'adapt'] },
  { id: 'specialist', label: 'Speciality arts', stats: ['med', 'fuin', 'sens', 'bar', 'summ', 'st', 'sage', 'buki', 'ken', 'shuri'] },
];

const PHYSICAL: StatKey[] = ['str', 'spd', 'refl', 'flex', 'stam', 'endu'];
const GENERAL: StatKey[] = STATS.filter((x) => !['personality', 'growth'].includes(x.group)).map((x) => x.key);

function addMods(char: Character, mods: Mod[]) {
  const g = char.growth;
  for (const x of mods) {
    const cur = g.mods.find((y) => y.s === x.s && !y.pct);
    if (cur) cur.v = Math.round((cur.v + x.v) * 10) / 10;
    else g.mods.push({ s: x.s, v: Math.round(x.v * 10) / 10 });
  }
}

function event(char: Character, text: string, kind: GrowthEvent['kind'], rarity?: Rarity) {
  const c = new Ctx(char);
  char.growth.events.push({ year: char.growth.years, age: c.age, text, kind, rarity });
}

/** Replace a step's result with another option, recording the original. */
function evolve(char: Character, settings: Settings, stepId: string, optionId: string, note: string): boolean {
  const step = STEP_BY_ID[stepId];
  if (!step) return false;
  const opts = weighStep(step, char, { ...settings, exceptions: true });
  const o = opts.find((x) => x.id === optionId);
  if (!o) return false;
  const prev = char.results[stepId];
  if (prev && !(stepId in char.growth.overrides)) char.growth.overrides[stepId] = prev.optionId;
  const res = resultFrom(step, { ...o, p: 1 }, char, fair);
  res.prob = 1;
  if (prev?.extra && !res.extra) res.extra = prev.extra;
  char.results[stepId] = res;
  char.history.unshift({ stepId, title: step.title, label: res.label, rarity: res.rarity, prob: 1, kind: 'training', note, at: Date.now() });
  char.growth.unlocked.push(`${step.title}: ${res.label}`);
  revalidate(char, settings, 0);
  // Newly unlocked wheels (e.g. Mangekyō techniques, Susanoo) are spun automatically.
  for (let i = 0; i < 20; i++) {
    const p = nextPending(char);
    if (!p) break;
    applyResult(char, settings, decide(p, char, settings), 'training');
  }
  return true;
}

function stepUp(char: Character, settings: Settings, stepId: string, table: { id: string }[], note: string): string | undefined {
  const cur = char.results[stepId]?.optionId;
  const i = table.findIndex((x) => x.id === cur);
  if (i < 0 || i >= table.length - 1) return undefined;
  const next = table[i + 1].id;
  return evolve(char, settings, stepId, next, note) ? next : undefined;
}

function tryPromotion(char: Character, rng: Rng): void {
  const c = new Ctx(char);
  const r = c.rank;
  if (!r.next) return;
  const next = RANK_BY_ID[r.next];
  if (!next) return;
  const comp = compute(char);
  const need = next.tier * 0.8;
  if (comp.overall >= need && rng() < 0.45 && c.age >= 10) {
    char.growth.rank = next.id;
    event(char, `Promoted to ${next.label}.`, 'promotion', next.rarity);
  }
}

const YEAR_EVENTS: { text: string; mods: string; kind: GrowthEvent['kind']; w: number }[] = [
  { text: 'A string of hard missions sharpened their instincts.', mods: 'biq+2 exp+3', kind: 'event', w: 10 },
  { text: 'Badly injured on a mission; months of recovery.', mods: 'dur+1 will+2 spd-1', kind: 'setback', w: 5 },
  { text: 'A rival’s defeat pushed them to train harder.', mods: 'will+2 train+1', kind: 'event', w: 6 },
  { text: 'Studied forbidden archives in secret.', mods: 'forb+2 aiq+2', kind: 'event', w: 2 },
  { text: 'Lost a comrade in battle.', mods: 'will+2 emo-2', kind: 'setback', w: 4 },
  { text: 'Led a squad for the first time.', mods: 'lead+3 team+2', kind: 'event', w: 5 },
  { text: 'Spent the year on chakra-control drills.', mods: 'ctl+2 eff+2', kind: 'gain', w: 6 },
  { text: 'Fell ill with a chakra fever.', mods: 'res-1 vit-1', kind: 'setback', w: 2 },
  { text: 'Earned the respect of a feudal lord.', mods: 'lead+1 conf+2', kind: 'event', w: 3 },
  { text: 'Infiltrated an enemy organisation.', mods: 'tac+2 per+2', kind: 'event', w: 3 },
];


/** Simulate a number of years of training. Mutates the character. */
export function trainYears(char: Character, settings: Settings, years: number, focus: Focus = 'balanced', rng: Rng = fair): void {
  for (let y = 0; y < years; y++) {
    char.growth.years += 1;
    const c = new Ctx(char);
    const comp = compute(char);
    const age = c.age;
    const v = comp.v;
    const compat = (char.results.trainerBond && STEP_BY_ID.trainerBond.options!(c).find((o) => o.id === char.results.trainerBond.optionId)?.data?.compat) || 1;
    const rate = (1.2 + 4.2 * (v('grow') / 100) * (0.55 + v('train') / 180) * (0.6 + v('learn') / 250)) * compat * (c.mode === 'growth' ? 1.35 : 1);
    const maxPot = 62 + v('pot') * 0.4;
    const focusStats = FOCI.find((f) => f.id === focus)!.stats;
    const gains: Mod[] = [];
    for (const k of GENERAL) {
      const cur = v(k);
      const room = Math.max(0, 1 - cur / maxPot);
      const inFocus = focusStats.includes(k);
      let g = rate * room * (0.6 + rng() * 0.8) * (0.55 + (inFocus ? (focus === 'balanced' ? 0.7 : 1.5) : 0));
      if (k === 'exp' || k === 'pot') continue;
      if (PHYSICAL.includes(k)) g *= age < 18 ? 1.3 : age > 40 ? 0.4 : 1;
      if (['fire', 'wind', 'lightning', 'earth', 'water', 'yin', 'yang'].includes(k) && !comp.natures.includes(k as any)) g *= 0.15;
      if (['fuin', 'med', 'sens', 'bar', 'summ', 'st', 'sage', 'forb'].includes(k) && !inFocus) g *= 0.3;
      if (g > 0.15) gains.push({ s: k, v: g });
    }
    if (age > 42) for (const k of PHYSICAL) gains.push({ s: k, v: -(0.3 + (age - 42) * 0.05) });
    gains.push({ s: 'exp', v: 2 + rng() * 2 }, { s: 'pot', v: -(0.5 + rng() * 0.6) }, { s: 'biq', v: 0.6 + rng() });
    addMods(char, gains);
    const total = gains.filter((x) => x.v > 0).reduce((a, x) => a + x.v, 0);
    event(char, `Year of ${FOCI.find((f) => f.id === focus)!.label.toLowerCase()} training: +${total.toFixed(0)} stat points.`, 'gain');

    if (rng() < 0.55) {
      const e = YEAR_EVENTS[Math.floor(rng() * YEAR_EVENTS.length)];
      addMods(char, mm(e.mods));
      event(char, e.text, e.kind);
    }
    // Natural evolutions.
    const c2 = new Ctx(char);
    if (c2.eye?.family === 'sharingan' && !c2.transplanted && ['none', 't1', 't2'].includes(c2.stage) && rng() < (c2.stage === 'none' ? 0.3 : 0.25)) {
      const next = STAGE_ORDER[STAGE_ORDER.indexOf(c2.stage) + 1];
      if (evolve(char, settings, 'sharinganStage', next, 'Matured through battle')) event(char, `Sharingan matured: ${char.results.sharinganStage.label}.`, 'unlock', char.results.sharinganStage.rarity);
    } else if (c2.eye?.family === 'sharingan' && c2.stage === 't3' && c2.is('eyeEvolution', 'ms_potential') && rng() < 0.07) {
      if (evolve(char, settings, 'sharinganStage', 'ms', 'Awakened through loss')) event(char, 'The death of someone precious awakened the Mangekyō Sharingan.', 'unlock', 'legendary');
    }
    if (c2.eye && rng() < 0.12) {
      const up = stepUp(char, settings, 'eyeMastery', EYE_MASTERY, 'Training');
      if (up) event(char, `Eye mastery improved: ${char.results.eyeMastery.label}.`, 'unlock');
    }
    if (c2.kg && rng() < 0.12) {
      const up = stepUp(char, settings, 'kgMastery', KG_MASTERY, 'Training');
      if (up) event(char, `${c2.kg.name} mastery improved: ${char.results.kgMastery.label}.`, 'unlock');
    }
    if (c2.beast && rng() < 0.08) {
      const up = stepUp(char, settings, 'beastBond', BEAST_BONDS, 'Bonding');
      if (up) event(char, `Bond with ${c2.beast.label} deepened: ${char.results.beastBond.label}.`, 'unlock');
    }
    if (!c2.sage && c2.summon?.sage && c2.hasTrait('sage_potential') && rng() < 0.08) {
      if (evolve(char, settings, 'sage', c2.summon.sage, 'Sage training')) event(char, `Learned ${char.results.sage.label.replace(' potential', '')}.`, 'unlock', 'epic');
    }
    if (rng() < 0.35) learnJutsu(char, rng);
    tryPromotion(char, rng);
  }
}

function learnJutsu(char: Character, rng: Rng): string | undefined {
  const c = new Ctx(char);
  const comp = compute(char);
  const tags = jutsuTags(c, comp);
  const known = new Set(knownJutsu(char, c, comp).map((j) => j.name));
  const cands = JUTSU.filter((j) => !known.has(j.n) && reqOk(j.req, tags) && Object.entries(j.min).every(([k, need]) => comp.v(k as StatKey) >= need - 2));
  if (!cands.length) return undefined;
  const j = pick(cands, rng);
  char.growth.extraJutsu.push(j.n);
  event(char, `Learned ${j.n} (${j.r}-rank).`, 'gain');
  return j.n;
}

// ── Special training arcs ────────────────────────────────────────────────
export interface Arc {
  id: string;
  label: string;
  desc: string;
  rarity: Rarity;
  available: (c: Ctx) => boolean;
  why: string;
  run: (char: Character, settings: Settings, rng: Rng) => string;
}

export const ARCS: Arc[] = [
  {
    id: 'sage',
    label: 'Sage training',
    desc: 'A year in a sage animal’s sacred land, learning to gather natural energy.',
    rarity: 'epic',
    why: 'Needs a sage animal contract (toad, snake or slug) and no Sage Mode yet.',
    available: (c) => !c.sage && !!c.summon?.sage,
    run: (char, settings, rng) => {
      const c = new Ctx(char);
      const chance = 0.25 + (c.hasTrait('sage_potential') ? 0.35 : 0) + compute(char).v('ctl') / 300;
      if (rng() < chance) {
        const target = rng() < 0.25 && c.summon!.sage === 'toad' ? 'perfect' : rng() < 0.6 ? c.summon!.sage! : 'imperfect';
        evolve(char, settings, 'sage', target, 'Sage training arc');
        return `Success: mastered ${char.results.sage.label.replace(' potential', '')}.`;
      }
      addMods(char, mm('sage+4 sens+2'));
      return 'Failed to balance natural energy (and nearly turned to stone), but learned to sense it: +4 Senjutsu.';
    },
  },
  {
    id: 'gates',
    label: 'Eight Gates training',
    desc: 'Brutal taijutsu training to force open the Inner Gates.',
    rarity: 'rare',
    why: 'Needs Taijutsu of 40 or more.',
    available: (c) => compute(c.char).v('tai') >= 40,
    run: (char, _s, rng) => {
      const gate = clamp(Math.floor(compute(char).v('tai') / 12) + (rng() < 0.3 ? 1 : 0), 1, 8);
      addMods(char, mm(`tai+${3 + gate} spd+${2 + gate} str+2 vit-${Math.ceil(gate / 2)}`));
      return `Opened up to Gate ${gate} (${['Opening', 'Healing', 'Life', 'Pain', 'Limit', 'View', 'Wonder', 'Death'][gate - 1]}). The body paid the price.`;
    },
  },
  {
    id: 'trauma',
    label: 'Mangekyō trauma',
    desc: 'A devastating loss. For an Uchiha with a mature Sharingan, it can awaken the Mangekyō.',
    rarity: 'legendary',
    why: 'Needs a Sharingan at the three-tomoe stage.',
    available: (c) => c.eye?.family === 'sharingan' && c.stage === 't3',
    run: (char, settings, rng) => {
      const c = new Ctx(char);
      const chance = (c.is('eyeEvolution', 'ms_potential') ? 0.55 : 0.12) * (c.transplanted ? 0.6 : 1);
      addMods(char, mm('emo-4 will+3'));
      if (rng() < chance) {
        evolve(char, settings, 'sharinganStage', 'ms', 'Awakened through loss');
        return 'The grief was unbearable, and the eye changed: the Mangekyō Sharingan has awakened.';
      }
      return 'The loss left a scar on the heart, but the eye did not change.';
    },
  },
  {
    id: 'eternal',
    label: 'Eternal Mangekyō transplant',
    desc: 'Transplant a blood relative’s Mangekyō to end the blindness forever.',
    rarity: 'mythical',
    why: 'Needs Uchiha blood and an active Mangekyō Sharingan.',
    available: (c) => c.stage === 'ms' && c.hasClan('uchiha'),
    run: (char, settings, rng) => {
      if (rng() < 0.7) {
        evolve(char, settings, 'sharinganStage', 'ems', 'Relative’s Mangekyō transplanted');
        return 'A sibling’s eyes became their own: the Eternal Mangekyō Sharingan.';
      }
      addMods(char, mm('per-3'));
      return 'The surgery failed. The relative’s eyes were lost, and vision worsened.';
    },
  },
  {
    id: 'bloodline',
    label: 'Unlock bloodline',
    desc: 'Push a dormant inherited gene into awakening.',
    rarity: 'epic',
    why: 'Needs an inherited bloodline gene that has not manifested yet.',
    available: (c) => (!c.kg && [...c.kgGenes].length > 0) || (c.method === 'none' && [...c.genes].some((g) => ['sharingan', 'byakugan', 'ketsuryugan'].includes(g))),
    run: (char, settings, rng) => {
      const c = new Ctx(char);
      if (rng() > 0.45) {
        addMods(char, mm('pot+2 will+2'));
        return 'The blood stirred but did not awaken. Next time, perhaps.';
      }
      if (!c.kg && c.kgGenes.size) {
        const id = [...c.kgGenes].find((x) => x !== 'any');
        if (id && evolve(char, settings, 'kekkeiGenkai', id, 'Bloodline awakened')) return `Awakened ${char.results.kekkeiGenkai.label}!`;
      }
      const g = [...c.genes].find((x) => ['sharingan', 'byakugan', 'ketsuryugan'].includes(x));
      if (g) {
        evolve(char, settings, 'dojutsuMethod', g === 'byakugan' ? 'born' : 'inherited', 'Bloodline awakened');
        if (char.results.dojutsu?.optionId !== g) evolve(char, settings, 'dojutsu', g, 'Bloodline awakened');
        return `The ${char.results.dojutsu?.label ?? g} awakened!`;
      }
      return 'Something awakened, but it has no name yet.';
    },
  },
  {
    id: 'eyemaster',
    label: 'Ocular mastery',
    desc: 'A year devoted to mastering the eye.',
    rarity: 'rare',
    why: 'Needs a dōjutsu that is not yet fully mastered.',
    available: (c) => !!c.eye && !c.is('eyeMastery', 'perfect'),
    run: (char, settings) => {
      const up = stepUp(char, settings, 'eyeMastery', EYE_MASTERY, 'Ocular mastery arc');
      return up ? `Eye mastery rose to ${char.results.eyeMastery.label}.` : 'No further progress.';
    },
  },
  {
    id: 'kgmaster',
    label: 'Bloodline mastery',
    desc: 'Train the kekkei genkai to its limits.',
    rarity: 'rare',
    why: 'Needs a kekkei genkai that is not yet transcendent.',
    available: (c) => !!c.kg && !c.is('kgMastery', 'perfect'),
    run: (char, settings) => {
      const up = stepUp(char, settings, 'kgMastery', KG_MASTERY, 'Bloodline mastery arc');
      return up ? `Mastery rose to ${char.results.kgMastery.label}.` : 'No further progress.';
    },
  },
  {
    id: 'beast',
    label: 'Tailed beast reconciliation',
    desc: 'Face the beast inside and try to earn its trust.',
    rarity: 'epic',
    why: 'Needs a tailed beast that is not yet a full partner.',
    available: (c) => !!c.beast && !c.is('beastBond', 'partners'),
    run: (char, settings, rng) => {
      if (rng() < 0.6) {
        stepUp(char, settings, 'beastBond', BEAST_BONDS, 'Reconciliation arc');
        return `The beast listened. Bond: ${char.results.beastBond.label}.`;
      }
      addMods(char, mm('emo-2 will+3'));
      return 'The beast lashed out. The seal held, barely.';
    },
  },
  {
    id: 'nature',
    label: 'Learn a new nature',
    desc: 'Train a new chakra nature from scratch.',
    rarity: 'uncommon',
    why: 'Needs fewer than five natures.',
    available: (c) => c.natureCount < 5,
    run: (char, settings) => {
      const c = new Ctx(char);
      const ids = ['n1', 'n2', 'n3', 'n4', 'n5'];
      const i = ids.indexOf(c.id('natureCount') ?? 'n1');
      evolve(char, settings, 'natureCount', ids[Math.min(4, i + 1)], 'Nature training arc');
      return `Now commands ${new Ctx(char).natureCount} chakra natures.`;
    },
  },
  {
    id: 'jutsu',
    label: 'Master a new technique',
    desc: 'Spend a year perfecting a technique beyond their current repertoire.',
    rarity: 'uncommon',
    why: 'Always available.',
    available: () => true,
    run: (char, _s, rng) => {
      const n = learnJutsu(char, rng);
      return n ? `Mastered ${n}.` : 'No new technique is within reach yet.';
    },
  },
  {
    id: 'kage',
    label: 'Kage succession trial',
    desc: 'Stand before the council and the daimyō to claim the village’s highest title.',
    rarity: 'mythical',
    why: 'Needs Kage Candidate rank (or Elite Jōnin) and a Kage-level overall power.',
    available: (c) => ['kage_candidate', 'elite'].includes(c.rank.id) && compute(c.char).overall >= 53,
    run: (char, _s, rng) => {
      const comp = compute(char);
      if (rng() < (comp.overall - 45) / 25) {
        char.growth.rank = 'kage';
        event(char, 'Named Kage of the village.', 'promotion', 'mythical');
        return 'Success: they now lead the village as its Kage.';
      }
      return 'The council chose another. For now.';
    },
  },
];

export function runArc(char: Character, settings: Settings, arcId: string, rng: Rng = fair): string {
  const arc = ARCS.find((a) => a.id === arcId)!;
  const msg = arc.run(char, settings, rng);
  event(char, `${arc.label}: ${msg}`, 'arc', arc.rarity);
  trainYears(char, settings, 1, 'balanced', rng);
  return msg;
}

export function resetGrowth(char: Character, settings: Settings): void {
  for (const [stepId, optId] of Object.entries(char.growth.overrides)) {
    const step = STEP_BY_ID[stepId];
    const o = weighStep(step, char, { ...settings, exceptions: true }).find((x) => x.id === optId);
    if (o) char.results[stepId] = { ...resultFrom(step, { ...o, p: 1 }, char), prob: char.results[stepId]?.prob ?? 1 };
  }
  // Steps auto-spun during training are removed if no longer active.
  char.growth = { years: 0, mods: [], events: [], overrides: {}, extraJutsu: [], unlocked: [] };
  revalidate(char, settings, 0);
  for (const s of STEPS) if (char.results[s.id] && !isActive(s, char)) delete char.results[s.id];
}


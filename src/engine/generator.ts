// Weighted spinning, probability modes, dampening, validation and character lifecycle.
import type { Character, EraId, HistoryEntry, Mod, Option, Rarity, Result, RollItem, Settings, Setup } from './types';
import { RARITY_INFO, LEGENDARY_MODE_MULT, DEFAULT_RARITY_MULT, maxRarity } from './rarity';
import { fair, newSeed, weightedIndex, type Rng } from './rng';
import { Ctx } from './ctx';
import { STEPS, STEP_BY_ID, STEP_INDEX, type StepDef } from './steps';

export interface WOption extends Option {
  /** Final weight after mode, rarity, dampening and exception rules. */
  w: number;
  /** Probability of landing on this slice (0-1). */
  p: number;
  /** True when this slice is only reachable as a lore exception. */
  isEx: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  prob: 'lore',
  speed: 'normal',
  muted: false,
  volume: 0.6,
  dampening: true,
  exceptions: true,
  autoAdvance: true,
  rarityMult: { ...DEFAULT_RARITY_MULT },
  optionMult: {},
};

export function exceptionsAllowed(char: Character, settings: Settings): boolean {
  return settings.exceptions || char.setup.mode === 'chaos';
}

/** Sum of rarity budgets from earlier power steps: used to make stacked rare results progressively less likely. */
export function powerBudget(char: Character, beforeStep: string): number {
  const idx = STEP_INDEX[beforeStep] ?? STEPS.length;
  let b = 0;
  for (const s of STEPS) {
    if (STEP_INDEX[s.id] >= idx) break;
    if (!s.power) continue;
    const r = char.results[s.id];
    if (!r) continue;
    if (s.kind === 'multi') {
      for (const it of r.picks ?? []) {
        const rar = (r.extra?.rarities?.[it] as Rarity) ?? 'common';
        b += RARITY_INFO[rar].budget * 0.5;
      }
    } else b += RARITY_INFO[r.rarity].budget;
  }
  return b;
}

export function dampFactor(char: Character, settings: Settings): number {
  if (!settings.dampening || char.setup.mode === 'chaos' || settings.prob === 'random') return 1;
  return char.setup.mode === 'legendary' ? 0.9 : 0.75;
}

export function weighStep(step: StepDef, char: Character, settings: Settings, ctx = new Ctx(char)): WOption[] {
  if (!step.options) return [];
  const raw = step.options(ctx);
  const allowEx = exceptionsAllowed(char, settings);
  const prob = settings.prob;
  const legendary = char.setup.mode === 'legendary';
  const damp = dampFactor(char, settings);
  const budget = step.power && damp < 1 ? powerBudget(char, step.id) : 0;

  const out: WOption[] = raw.map((o) => {
    let base = o.weight;
    let isEx = false;
    if (base <= 0 && o.exWeight && allowEx) {
      base = o.exWeight;
      isEx = true;
    }
    if (base <= 0) return { ...o, w: 0, p: 0, isEx };
    let w = base;
    if (prob === 'balanced') w = Math.sqrt(base);
    else if (prob === 'random') w = isEx ? 0.35 : 1;
    else if (prob === 'custom') w = base * (settings.rarityMult[o.rarity] ?? 1) * (settings.optionMult[`${step.id}:${o.id}`] ?? 1);
    if (legendary && prob !== 'random') w *= LEGENDARY_MODE_MULT[o.rarity];
    if (budget > 0) {
      const tier = RARITY_INFO[o.rarity].tier;
      if (tier >= 3) w *= Math.pow(damp, budget * ((tier - 2) / 2));
    }
    return { ...o, w, p: 0, isEx };
  });
  const total = out.reduce((a, o) => a + o.w, 0);
  for (const o of out) o.p = total > 0 ? o.w / total : 0;
  return out;
}

export function isActive(step: StepDef, char: Character, ctx = new Ctx(char)): boolean {
  return !step.when || step.when(ctx);
}

export function activeSteps(char: Character): StepDef[] {
  const ctx = new Ctx(char);
  return STEPS.filter((s) => isActive(s, char, ctx));
}

export function nextPending(char: Character): StepDef | undefined {
  const ctx = new Ctx(char);
  return STEPS.find((s) => isActive(s, char, ctx) && !char.results[s.id]);
}

export function rollItems(step: StepDef, char: Character): RollItem[] {
  return step.rolls ? step.rolls(new Ctx(char)) : [];
}

/** Decide a result without changing the character. The UI animates toward it. */
export function decide(step: StepDef, char: Character, settings: Settings, rng: Rng = fair): Result {
  const ctx = new Ctx(char);
  if (step.kind === 'multi') {
    const items = rollItems(step, char);
    const rolls: Record<string, number> = {};
    const picks: string[] = [];
    const rarities: Record<string, Rarity> = {};
    let rarity: Rarity = 'common';
    const mods: Mod[] = [];
    const mult = char.setup.mode === 'legendary' ? 1.6 : char.setup.mode === 'chaos' ? 1 : 1;
    for (const it of items) {
      const roll = rng();
      rolls[it.id] = roll;
      const chance = char.setup.mode === 'chaos' || settings.prob === 'random' ? 0.5 : Math.min(0.98, it.chance * (it.rarity === 'common' ? 1 : mult));
      if (roll < chance) {
        picks.push(it.id);
        rarities[it.id] = it.rarity;
        rarity = maxRarity(rarity, it.rarity);
        mods.push(...it.mods);
      }
    }
    return {
      stepId: step.id,
      optionId: picks.length ? `x${picks.length}` : 'none',
      label: picks.length ? `${picks.length} of ${items.length} traits inherited` : 'Nothing inherited',
      rarity,
      mods,
      prob: 1,
      picks,
      rolls,
      extra: { rarities },
      at: Date.now(),
    };
  }
  const opts = weighStep(step, char, settings, ctx);
  let i = weightedIndex(opts.map((o) => o.w), rng);
  if (i < 0) i = Math.max(0, opts.findIndex((o) => o.weight > 0 || o.exWeight));
  const o = opts[i] ?? opts[0];
  return resultFrom(step, o, char, rng, ctx);
}

export function resultFrom(step: StepDef, o: WOption, char: Character, rng: Rng = fair, ctx = new Ctx(char)): Result {
  return {
    stepId: step.id,
    optionId: o.id,
    label: o.label,
    rarity: o.rarity,
    mods: o.mods,
    prob: o.p,
    exception: o.isEx || o.exception ? o.exception ?? 'Lore exception' : undefined,
    pow: o.pow,
    extra: step.extra ? step.extra(ctx, o, rng) : undefined,
    at: Date.now(),
  };
}

function hist(char: Character, e: Omit<HistoryEntry, 'at'>): void {
  char.history.unshift({ ...e, at: Date.now() });
  if (char.history.length > 300) char.history.length = 300;
}

/** Validate every result after a change: inactive steps are removed, results whose slice vanished are cleared. Locked results stay and are flagged. */
export function revalidate(char: Character, settings: Settings, fromIdx = 0): string[] {
  const cleared: string[] = [];
  const allowEx = exceptionsAllowed(char, settings);
  for (let i = fromIdx; i < STEPS.length; i++) {
    const s = STEPS[i];
    const r = char.results[s.id];
    if (!r) continue;
    const ctx = new Ctx(char);
    const locked = !!char.locks[s.id];
    if (!isActive(s, char, ctx)) {
      if (locked) {
        r.exception = r.exception ?? 'Locked result kept although earlier results no longer call for this wheel.';
        continue;
      }
      delete char.results[s.id];
      cleared.push(s.id);
      continue;
    }
    if (s.kind === 'multi') {
      const ids = new Set(rollItems(s, char).map((x) => x.id));
      if ((r.picks ?? []).some((p) => !ids.has(p))) {
        if (locked) r.exception = r.exception ?? 'Locked inheritance no longer matches the clan.';
        else {
          delete char.results[s.id];
          cleared.push(s.id);
        }
      }
      continue;
    }
    const opt = s.options!(ctx).find((o) => o.id === r.optionId);
    const valid = !!opt && (opt.weight > 0 || (!!opt.exWeight && allowEx));
    if (!valid) {
      if (locked) {
        r.exception = r.exception ?? 'Locked result kept although it no longer fits the lore.';
      } else {
        delete char.results[s.id];
        cleared.push(s.id);
      }
    }
  }
  return cleared;
}

export function applyResult(char: Character, settings: Settings, res: Result, kind: HistoryEntry['kind'] = 'spin'): string[] {
  const step = STEP_BY_ID[res.stepId];
  const prev = char.results[res.stepId];
  char.results[res.stepId] = res;
  hist(char, { stepId: res.stepId, title: step.title, label: res.label, rarity: res.rarity, prob: res.prob, kind: prev ? 'reroll' : kind, note: res.exception });
  const cleared = revalidate(char, settings, STEP_INDEX[res.stepId] + 1);
  if (cleared.length) hist(char, { stepId: res.stepId, title: 'Consistency check', label: `${cleared.length} later result${cleared.length > 1 ? 's' : ''} no longer fit and will be re-spun`, rarity: 'common', prob: 1, kind: 'system' });
  return cleared;
}

export function spinStep(char: Character, settings: Settings, stepId: string, rng: Rng = fair): Result {
  const step = STEP_BY_ID[stepId];
  const res = decide(step, char, settings, rng);
  applyResult(char, settings, res);
  return res;
}

/** Spin every pending wheel in order. */
export function spinAll(char: Character, settings: Settings, rng: Rng = fair, max = 200): void {
  for (let n = 0; n < max; n++) {
    const s = nextPending(char);
    if (!s) return;
    spinStep(char, settings, s.id, rng);
  }
}

/** Clear all unlocked results so they can be spun again. */
export function clearUnlocked(char: Character, settings: Settings): void {
  for (const id of Object.keys(char.results)) if (!char.locks[id]) delete char.results[id];
  revalidate(char, settings);
  hist(char, { stepId: '', title: 'Reroll', label: 'All unlocked results cleared', rarity: 'common', prob: 1, kind: 'system' });
}

export function setLock(char: Character, stepId: string, lock: boolean): void {
  if (lock) char.locks[stepId] = true;
  else delete char.locks[stepId];
  const step = STEP_BY_ID[stepId];
  const r = char.results[stepId];
  hist(char, { stepId, title: step?.title ?? stepId, label: r?.label ?? '—', rarity: r?.rarity ?? 'common', prob: r?.prob ?? 1, kind: lock ? 'lock' : 'unlock' });
}

export function newCharacter(setup: Setup): Character {
  const char: Character = {
    id: `c${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
    seed: newSeed(),
    identitySeed: newSeed(),
    baseSeed: newSeed(),
    createdAt: Date.now(),
    setup,
    results: {},
    locks: {},
    growth: { years: 0, mods: [], events: [], overrides: {}, extraJutsu: [], unlocked: [] },
    history: [],
  };
  if (setup.era !== 'random') {
    const step = STEP_BY_ID.era;
    const opts = weighStep(step, char, DEFAULT_SETTINGS);
    const o = opts.find((x) => x.id === setup.era)!;
    char.results.era = { ...resultFrom(step, { ...o, p: 1 }, char), prob: 1 };
    char.locks.era = true;
    hist(char, { stepId: 'era', title: 'Era', label: o.label, rarity: o.rarity, prob: 1, kind: 'system', note: 'Chosen at the start' });
  }
  return char;
}

export function progress(char: Character): { done: number; total: number } {
  const act = activeSteps(char);
  return { done: act.filter((s) => char.results[s.id]).length, total: act.length };
}

export function eraOf(char: Character): EraId {
  return new Ctx(char).era;
}

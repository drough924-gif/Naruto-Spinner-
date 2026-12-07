// Core shared types for the generator engine.

export type Rarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythical'
  | 'divine'
  | 'unique';

/** Where a piece of lore comes from. Shown as a badge so canon and invented content are never confused. */
export type Source =
  | 'manga'
  | 'anime'
  | 'film'
  | 'novel'
  | 'databook'
  | 'boruto'
  | 'boruto-anime'
  | 'game'
  | 'original'
  | 'mixed';

export type EraId = 'warring' | 'founding' | 'part1' | 'shippuden' | 'boruto';
export type Nature = 'fire' | 'wind' | 'lightning' | 'earth' | 'water' | 'yin' | 'yang';
export type StartMode = 'random' | 'growth' | 'prime' | 'era' | 'chaos' | 'legendary';
export type ProbMode = 'lore' | 'balanced' | 'random' | 'custom';

export type StatKey =
  // chakra
  | 'res' | 'ctl' | 'regen' | 'eff' | 'out' | 'prec' | 'stam' | 'endu' | 'exh'
  // mind
  | 'int' | 'biq' | 'aiq' | 'tac' | 'strat' | 'rea' | 'per' | 'cre' | 'lead' | 'will'
  | 'mres' | 'gres' | 'adapt' | 'exp' | 'pot'
  // body
  | 'str' | 'spd' | 'refl' | 'flex' | 'dur' | 'vit'
  // disciplines
  | 'tai' | 'nin' | 'gen' | 'buki' | 'ken' | 'shuri' | 'fuin' | 'med' | 'sens' | 'bar'
  | 'summ' | 'st' | 'sage' | 'forb'
  // natures
  | 'fire' | 'wind' | 'lightning' | 'earth' | 'water' | 'yin' | 'yang'
  // personality
  | 'kind' | 'aggr' | 'conf' | 'disc' | 'loyal' | 'amb' | 'pat' | 'humor' | 'emo' | 'team'
  // growth
  | 'grow' | 'learn' | 'train' | 'talent';

export interface Mod {
  s: StatKey;
  v: number;
  pct?: boolean;
}

export interface SourcedMod extends Mod {
  from: string;
}

/** One slice of a wheel. Weight is the lore weight in the current context. */
export interface Option {
  id: string;
  label: string;
  rarity: Rarity;
  weight: number;
  mods: Mod[];
  desc?: string;
  source?: Source;
  /** Weight used only when lore exceptions are allowed and normal weight is 0. */
  exWeight?: number;
  /** Explanation shown when the option is rolled as an unusual exception. */
  exception?: string;
  /** Arsenal power contribution (0-40) for the final power calculation. */
  pow?: number;
  /** Counts toward the rare-result dampening budget. */
  power?: boolean;
  tags?: string[];
  data?: any;
}

/** One entry on a multi-roll board (e.g. clan inheritance): each item rolls independently. */
export interface RollItem {
  id: string;
  label: string;
  rarity: Rarity;
  chance: number; // 0..1
  mods: Mod[];
  desc?: string;
  source?: Source;
  kind?: string;
  origin?: string;
  data?: any;
}

export interface Result {
  stepId: string;
  optionId: string;
  label: string;
  rarity: Rarity;
  mods: Mod[];
  /** Probability (0-1) the result had when it was rolled. */
  prob: number;
  exception?: string;
  /** Arsenal power of the rolled option. */
  pow?: number;
  /** Extra rolled details (age in years, eye range, donor name, ...). */
  extra?: Record<string, any>;
  /** For multi-roll steps: ids of items that succeeded, plus the raw rolls. */
  picks?: string[];
  rolls?: Record<string, number>;
  at: number;
}

export interface HistoryEntry {
  stepId: string;
  title: string;
  label: string;
  rarity: Rarity;
  prob: number;
  at: number;
  kind: 'spin' | 'reroll' | 'lock' | 'unlock' | 'training' | 'system';
  note?: string;
}

export interface GrowthEvent {
  year: number;
  age: number;
  text: string;
  rarity?: Rarity;
  kind: 'gain' | 'event' | 'promotion' | 'unlock' | 'setback' | 'arc';
}

export interface Growth {
  years: number;
  mods: Mod[];
  events: GrowthEvent[];
  rank?: string; // rank option id override after promotions
  overrides: Record<string, string>; // stepId -> optionId (evolved results)
  extraJutsu: string[];
  unlocked: string[]; // labels of unlocked abilities
}

export interface Setup {
  mode: StartMode;
  era: EraId | 'random';
  prob: ProbMode;
}

export interface Character {
  id: string;
  seed: number;
  identitySeed: number;
  baseSeed: number;
  createdAt: number;
  customName?: string;
  setup: Setup;
  results: Record<string, Result>;
  locks: Record<string, boolean>;
  growth: Growth;
  history: HistoryEntry[];
}

export interface Settings {
  prob: ProbMode;
  speed: 'cinematic' | 'normal' | 'fast' | 'instant';
  muted: boolean;
  volume: number;
  dampening: boolean;
  exceptions: boolean;
  /** Move to the next wheel automatically after a result lands. */
  autoAdvance: boolean;
  rarityMult: Record<Rarity, number>;
  optionMult: Record<string, number>; // `${stepId}:${optionId}` -> multiplier
}

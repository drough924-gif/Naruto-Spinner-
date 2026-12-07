import type { EraId, Rarity, StartMode, ProbMode } from '../engine/types';

export interface Era {
  id: EraId;
  name: string;
  short: string;
  rarity: Rarity;
  weight: number;
  desc: string;
  mods: string;
  events: { name: string; minAge: number; desc: string }[];
}

export const ERAS: Era[] = [
  {
    id: 'warring',
    name: 'Warring States Period',
    short: 'Warring States',
    rarity: 'rare',
    weight: 10,
    desc: 'Before hidden villages existed. Clans sell their strength to feudal lords; Senju and Uchiha wage a century-long blood feud and children die on battlefields.',
    mods: 'biq+5 exp+8 aggr+8 kind-4 will+3 aiq-4',
    events: [
      { name: 'Senju–Uchiha border skirmishes', minAge: 8, desc: 'Fought as a child soldier in the endless clan wars.' },
      { name: 'Hired by a feudal lord', minAge: 12, desc: 'Served as a mercenary in a daimyō’s war.' },
      { name: 'Hagoromo shrine pilgrimage', minAge: 16, desc: 'Visited ancient sites linked to the Sage of Six Paths.' },
      { name: 'Clan truce negotiations', minAge: 20, desc: 'Witnessed the first fragile talks between warring clans.' },
    ],
  },
  {
    id: 'founding',
    name: 'Hidden Village Founding Era',
    short: 'Founding Era',
    rarity: 'rare',
    weight: 12,
    desc: 'Hashirama Senju and Madara Uchiha found Konohagakure; the five great villages rise, the tailed beasts are distributed, and the First Shinobi World War breaks out.',
    mods: 'exp+5 lead+4 loyal+4',
    events: [
      { name: 'Founding of Konohagakure', minAge: 8, desc: 'Lived through the alliance of the Senju and Uchiha.' },
      { name: 'Battle at the Valley of the End', minAge: 14, desc: 'Felt the land shake as the founders clashed.' },
      { name: 'First Shinobi World War', minAge: 12, desc: 'Fought as the new villages turned on each other.' },
      { name: 'Distribution of the tailed beasts', minAge: 18, desc: 'Watched the bijū handed out as tools of deterrence.' },
    ],
  },
  {
    id: 'part1',
    name: 'Naruto (Part I)',
    short: 'Part I',
    rarity: 'common',
    weight: 30,
    desc: 'Generations of the village system. The Chūnin Exams, Orochimaru’s Sand–Sound invasion of Konoha, the Sasuke retrieval mission and the first stirrings of the Akatsuki.',
    mods: '',
    events: [
      { name: 'Second Shinobi World War', minAge: 45, desc: 'An old veteran of the Second War.' },
      { name: 'Third Shinobi World War', minAge: 22, desc: 'Fought in the Third War, when Konoha’s Yellow Flash ruled the battlefield.' },
      { name: 'Nine-Tails attack on Konoha', minAge: 14, desc: 'Survived the night the Nine-Tails rampaged.' },
      { name: 'Uchiha clan massacre', minAge: 16, desc: 'Remembers the night the Uchiha district fell silent.' },
      { name: 'Chūnin Exams in Konoha', minAge: 12, desc: 'Took part in or witnessed the fateful exams.' },
      { name: 'Konoha Crush (Sand–Sound invasion)', minAge: 10, desc: 'Fought during Orochimaru’s invasion.' },
    ],
  },
  {
    id: 'shippuden',
    name: 'Naruto Shippūden',
    short: 'Shippūden',
    rarity: 'common',
    weight: 30,
    desc: 'The Akatsuki hunts jinchūriki across the continent, Pain levels Konoha, and the Allied Shinobi Forces face Madara, Obito and Kaguya in the Fourth Shinobi World War.',
    mods: 'exp+4 will+3',
    events: [
      { name: 'Third Shinobi World War', minAge: 26, desc: 'A veteran of the Third War.' },
      { name: 'Akatsuki jinchūriki hunt', minAge: 14, desc: 'Crossed paths with the Akatsuki.' },
      { name: 'Pain’s assault on Konoha', minAge: 12, desc: 'Survived Konoha’s destruction by the Six Paths of Pain.' },
      { name: 'Fourth Shinobi World War', minAge: 14, desc: 'Fought in the Allied Shinobi Forces against the reanimated dead and the White Zetsu army.' },
      { name: 'Infinite Tsukuyomi', minAge: 6, desc: 'Was trapped in the Infinite Tsukuyomi’s dream.' },
    ],
  },
  {
    id: 'boruto',
    name: 'Boruto Era',
    short: 'Boruto',
    rarity: 'uncommon',
    weight: 22,
    desc: 'An age of peace and technology: trains, television, Scientific Ninja Tools. New threats emerge from the Ōtsutsuki clan, the organisation Kara and the Karma seal.',
    mods: 'aiq+5 cre+4 exp-4 aggr-3',
    events: [
      { name: 'Fourth Shinobi World War', minAge: 28, desc: 'A war veteran of the previous generation.' },
      { name: 'Momoshiki Ōtsutsuki’s attack', minAge: 12, desc: 'Witnessed the Ōtsutsuki assault on the Chūnin Exams.' },
      { name: 'Kara’s offensive', minAge: 12, desc: 'Fought against Kara’s Inner members.' },
      { name: 'Isshiki Ōtsutsuki crisis', minAge: 14, desc: 'Lived through Isshiki’s threat to the world.' },
      { name: 'Shinju and Code crisis', minAge: 14, desc: 'Endured the era of the God Trees and Code’s rampage.' },
    ],
  },
];

export const ERA_BY_ID = Object.fromEntries(ERAS.map((e) => [e.id, e])) as Record<EraId, Era>;

export interface StartModeInfo {
  id: StartMode;
  name: string;
  desc: string;
  effects: string[];
  defaultProb?: ProbMode;
}

export const START_MODES: StartModeInfo[] = [
  {
    id: 'random',
    name: 'Brand-new shinobi',
    desc: 'A fully randomised character using lore-based odds.',
    effects: ['Lore probabilities', 'Any age, rank and bloodline'],
  },
  {
    id: 'growth',
    name: 'Starts weak, grows strong',
    desc: 'An Academy student or fresh genin with high growth potential and a long road ahead.',
    effects: ['Young age and low rank favoured', 'Higher potential and growth rate', 'Training simulator unlocked from the start'],
  },
  {
    id: 'prime',
    name: 'In their prime',
    desc: 'A seasoned shinobi at the height of their power: experienced, ranked and battle-hardened.',
    effects: ['Ages 20–45 favoured', 'Jōnin and above favoured', 'Lower remaining potential'],
  },
  {
    id: 'era',
    name: 'From a specific era',
    desc: 'Lock the timeline first. Clans, villages, trainers, tailed beasts and events follow that era’s lore.',
    effects: ['Pick an era below', 'Era-appropriate trainers and history'],
  },
  {
    id: 'chaos',
    name: 'No restrictions',
    desc: 'Every slice is equally likely and lore restrictions become possible exceptions. Expect the impossible.',
    effects: ['Completely random probabilities', 'Lore exceptions allowed and flagged', 'No rarity dampening'],
    defaultProb: 'random',
  },
  {
    id: 'legendary',
    name: 'Legendary or rare',
    desc: 'Fate leans toward the extraordinary. Rare, epic and legendary results are far more likely.',
    effects: ['Rare results ×1.5 to ×8', 'Common results suppressed', 'Weaker rarity dampening'],
  },
];

import type { EraId, Rarity } from '../engine/types';

export const AGE_BRACKETS = [
  { id: 'child', label: 'Child (8–11)', min: 8, max: 11, rarity: 'uncommon' as Rarity, w: 6, phys: -8, ment: -6, desc: 'Still growing; enormous room to improve.', mods: 'pot+10 exp-12 str-6 dur-4 grow+8' },
  { id: 'young', label: 'Young teen (12–14)', min: 12, max: 14, rarity: 'common' as Rarity, w: 22, phys: -4, ment: -3, desc: 'Genin age: the classic start of a shinobi story.', mods: 'pot+7 exp-8 grow+6' },
  { id: 'teen', label: 'Teen (15–17)', min: 15, max: 17, rarity: 'common' as Rarity, w: 22, phys: -1, ment: -1, desc: 'Coming into their power.', mods: 'pot+4 exp-4 grow+4' },
  { id: 'youngadult', label: 'Young adult (18–24)', min: 18, max: 24, rarity: 'common' as Rarity, w: 20, phys: 1, ment: 1, desc: 'Fast, strong and still learning.', mods: 'pot+1 grow+1' },
  { id: 'adult', label: 'Adult (25–34)', min: 25, max: 34, rarity: 'common' as Rarity, w: 16, phys: 2, ment: 3, desc: 'The physical and mental prime.', mods: 'pot-2 exp+6 grow-2' },
  { id: 'veteran', label: 'Veteran (35–49)', min: 35, max: 49, rarity: 'uncommon' as Rarity, w: 9, phys: 0, ment: 5, desc: 'Experience begins to outweigh raw speed.', mods: 'pot-6 exp+12 spd-2 grow-5 tac+4' },
  { id: 'elder', label: 'Elder (50–69)', min: 50, max: 69, rarity: 'rare' as Rarity, w: 4, phys: -5, ment: 6, desc: 'A seasoned survivor; the body is slowing.', mods: 'pot-10 exp+18 spd-6 str-4 stam-6 grow-8 strat+6' },
  { id: 'ancient', label: 'Ancient (70+)', min: 70, max: 99, rarity: 'epic' as Rarity, w: 1, phys: -10, ment: 6, desc: 'A living legend of a bygone age.', mods: 'pot-14 exp+24 spd-10 str-8 stam-10 vit-6 grow-12 strat+8' },
];

export interface Rank {
  id: string;
  label: string;
  rarity: Rarity;
  tier: number;
  ageW: number[];
  mods: string;
  desc: string;
  eras: EraId[];
  next?: string;
  missions: [number, number, number, number, number]; // D C B A S per year of service at this rank
  title?: boolean;
}

const MODERN: EraId[] = ['founding', 'part1', 'shippuden', 'boruto'];
const WAR: EraId[] = ['warring'];

export const RANKS: Rank[] = [
  { id: 'academy', label: 'Academy Student', rarity: 'common', tier: 10, ageW: [100, 30, 3, 0.5, 0, 0, 0, 0], mods: 'exp-6 lead-4', desc: 'Still learning the basics: Clone, Transformation and Substitution.', eras: MODERN, next: 'genin', missions: [0, 0, 0, 0, 0] },
  { id: 'genin', label: 'Genin', rarity: 'common', tier: 22, ageW: [12, 100, 60, 15, 5, 3, 1, 0.5], mods: 'exp-2', desc: 'A ninja of the lowest rank, assigned to a three-man cell.', eras: MODERN, next: 'chunin', missions: [18, 3, 0.4, 0.05, 0] },
  { id: 'chunin', label: 'Chūnin', rarity: 'uncommon', tier: 34, ageW: [0.5, 15, 70, 60, 30, 20, 10, 5], mods: 'exp+3 lead+4 tac+3', desc: 'A squad leader trusted with C- and B-rank missions.', eras: MODERN, next: 'special', missions: [6, 10, 4, 0.6, 0.05] },
  { id: 'special', label: 'Special Jōnin (Tokubetsu Jōnin)', rarity: 'uncommon', tier: 44, ageW: [0, 1, 10, 35, 40, 35, 15, 8], mods: 'exp+6 tac+4', desc: 'Jōnin-level skill in one specialty (interrogation, Intelligence, proctoring).', eras: MODERN, next: 'jonin', missions: [2, 8, 6, 2, 0.2] },
  { id: 'jonin', label: 'Jōnin', rarity: 'rare', tier: 52, ageW: [0, 1, 12, 45, 70, 60, 30, 15], mods: 'exp+8 lead+8 tac+5', desc: 'Elite ninja who lead squads and take A-rank missions.', eras: MODERN, next: 'elite', missions: [0.5, 4, 8, 5, 0.8] },
  { id: 'elite', label: 'Elite Jōnin', rarity: 'epic', tier: 58, ageW: [0, 0.1, 2, 10, 25, 30, 20, 10], mods: 'exp+10 lead+10 tac+6 strat+4', desc: 'The village’s best; feared in the Bingo Book.', eras: MODERN, next: 'kage_candidate', missions: [0, 2, 6, 7, 2] },
  { id: 'anbu', label: 'ANBU operative', rarity: 'rare', tier: 54, ageW: [0, 1, 10, 30, 25, 12, 3, 1], mods: 'exp+8 tac+6 emo+6 kind-3', desc: 'Masked special operations: assassination, sabotage, protection of the Kage.', eras: ['founding', 'part1', 'shippuden', 'boruto'], next: 'anbu_captain', missions: [0, 2, 9, 8, 1.5] },
  { id: 'anbu_captain', label: 'ANBU Captain', rarity: 'epic', tier: 60, ageW: [0, 0.1, 1.5, 6, 10, 8, 3, 1], mods: 'exp+10 lead+8 tac+8 emo+6', desc: 'Leads ANBU squads in the village’s darkest missions.', eras: ['founding', 'part1', 'shippuden', 'boruto'], next: 'kage_candidate', missions: [0, 1, 6, 9, 3] },
  { id: 'kage_candidate', label: 'Kage Candidate', rarity: 'legendary', tier: 64, ageW: [0, 0, 0.3, 2, 5, 6, 3, 1], mods: 'exp+12 lead+12 strat+8', desc: 'Considered worthy of the village’s highest title.', eras: MODERN, next: 'kage', missions: [0, 1, 5, 8, 3] },
  { id: 'kage', label: 'Kage', rarity: 'mythical', tier: 72, ageW: [0, 0, 0.02, 0.3, 1.2, 2.5, 3, 2], mods: 'exp+14 lead+16 strat+10 will+6', desc: 'Leader of a hidden village and its strongest shinobi.', eras: MODERN, missions: [0, 0.5, 3, 6, 4] },
  { id: 'sannin', label: 'Sannin-level shinobi', rarity: 'mythical', tier: 76, ageW: [0, 0, 0.05, 0.3, 1, 1.5, 1.5, 1], mods: 'exp+14 lead+8 will+6', desc: 'A legend on the level of the Legendary Three Ninja.', eras: MODERN, title: true, missions: [0, 0.5, 3, 6, 4] },
  { id: 'legendary', label: 'Legendary Shinobi', rarity: 'divine', tier: 80, ageW: [0, 0, 0.01, 0.1, 0.4, 0.8, 1, 1.5], mods: 'exp+16 lead+10 will+8 conf+6', desc: 'A once-in-an-era shinobi whose name alone ends wars.', eras: MODERN, title: true, missions: [0, 0.5, 2, 6, 5] },
  { id: 'missing', label: 'Missing-nin', rarity: 'rare', tier: 0, ageW: [0, 1, 6, 12, 14, 12, 6, 3], mods: 'exp+6 adapt+6 loyal-10 aggr+4', desc: 'Abandoned their village; hunted by hunter-nin and listed in the Bingo Book.', eras: ['founding', 'part1', 'shippuden', 'boruto'], missions: [0, 2, 5, 4, 1] },
  // Warring States
  { id: 'w_child', label: 'Clan child soldier', rarity: 'common', tier: 16, ageW: [100, 80, 10, 0, 0, 0, 0, 0], mods: 'exp+4 aggr+4 kind-2', desc: 'Children fought and died on the battlefield in this age.', eras: WAR, next: 'w_warrior', missions: [0, 4, 2, 0.4, 0] },
  { id: 'w_warrior', label: 'Clan warrior', rarity: 'common', tier: 34, ageW: [5, 40, 80, 70, 50, 30, 10, 3], mods: 'exp+6 aggr+4', desc: 'A full fighting member of the clan.', eras: WAR, next: 'w_elite', missions: [0, 4, 6, 2, 0.2] },
  { id: 'w_elite', label: 'Clan elite', rarity: 'rare', tier: 50, ageW: [0, 2, 15, 35, 45, 35, 12, 4], mods: 'exp+8 lead+6 tac+4', desc: 'One of the clan’s finest; commands warbands.', eras: WAR, next: 'w_champion', missions: [0, 2, 6, 5, 1] },
  { id: 'w_champion', label: 'Clan champion', rarity: 'epic', tier: 60, ageW: [0, 0.2, 2, 8, 14, 12, 5, 1], mods: 'exp+10 lead+8 will+4', desc: 'The clan’s chosen duellist and battlefield terror.', eras: WAR, next: 'w_head', missions: [0, 1, 5, 7, 2] },
  { id: 'w_head', label: 'Clan head', rarity: 'legendary', tier: 68, ageW: [0, 0, 0.2, 2, 6, 10, 8, 3], mods: 'exp+12 lead+16 strat+8', desc: 'Leader of an entire clan.', eras: WAR, next: 'w_legend', missions: [0, 0.5, 3, 6, 3] },
  { id: 'w_legend', label: 'Legendary clan leader', rarity: 'divine', tier: 78, ageW: [0, 0, 0.02, 0.4, 1, 1.2, 0.8, 0.4], mods: 'exp+14 lead+14 will+8', desc: 'A Hashirama- or Madara-class legend of the age.', eras: WAR, title: true, missions: [0, 0.5, 2, 6, 5] },
  { id: 'w_merc', label: 'Mercenary', rarity: 'uncommon', tier: 38, ageW: [0, 10, 30, 40, 40, 30, 10, 3], mods: 'exp+6 adapt+6 loyal-6', desc: 'Sells their blade to the highest bidder.', eras: WAR, next: 'w_elite', missions: [0, 5, 6, 2, 0.3] },
  { id: 'w_exile', label: 'Exiled clan warrior', rarity: 'rare', tier: 0, ageW: [0, 2, 10, 20, 20, 15, 6, 2], mods: 'exp+6 adapt+8 loyal-8 team-4', desc: 'Cast out of their clan and hunted by it.', eras: WAR, missions: [0, 3, 5, 3, 0.5] },
];

export const RANK_BY_ID: Record<string, Rank> = Object.fromEntries(RANKS.map((r) => [r.id, r]));

export const PROGRESSION = ['academy', 'genin', 'chunin', 'special', 'jonin', 'elite', 'kage_candidate', 'kage'];
export const WAR_PROGRESSION = ['w_child', 'w_warrior', 'w_elite', 'w_champion', 'w_head', 'w_legend'];

export const TALENTS: { id: string; label: string; rarity: Rarity; w: number; mods: string; desc: string }[] = [
  { id: 'deadlast', label: 'Dead last', rarity: 'uncommon', w: 10, mods: 'pot+4 grow+6 will+8 talent-14 learn-8 conf-4', desc: 'Bottom of the class, but stubbornness has broken stronger limits.' },
  { id: 'late', label: 'Late bloomer', rarity: 'uncommon', w: 14, mods: 'pot+8 grow+10 talent-6 learn-2', desc: 'Slow to start, frightening once it clicks.' },
  { id: 'average', label: 'Average aptitude', rarity: 'common', w: 34, mods: '', desc: 'Neither gifted nor hopeless.' },
  { id: 'hardworker', label: 'Genius of hard work', rarity: 'uncommon', w: 14, mods: 'train+14 will+8 grow+6 talent-4', desc: 'Hard work closes the gap with talent.' },
  { id: 'gifted', label: 'Gifted', rarity: 'rare', w: 14, mods: 'pot+6 talent+10 learn+8 grow+4', desc: 'Things come easily.' },
  { id: 'prodigy', label: 'Prodigy', rarity: 'epic', w: 6, mods: 'pot+10 talent+16 learn+12 grow+6 int+4', desc: 'Graduates years early and stuns the instructors.' },
  { id: 'generational', label: 'Once-in-a-generation genius', rarity: 'legendary', w: 1.6, mods: 'pot+16 talent+22 learn+16 grow+8 int+6 biq+4', desc: 'A genius the village will speak of for decades.' },
  { id: 'prophecy', label: 'Child of prophecy', rarity: 'divine', w: 0.25, mods: 'pot+22 talent+18 grow+16 will+12 res+6', desc: 'The great toad sage foretold a child who would change the world.' },
];

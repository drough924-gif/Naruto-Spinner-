import type { Rarity } from './types';

export const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'divine', 'unique'];

export const RARITY_INFO: Record<Rarity, { label: string; color: string; glow: string; base: number; tier: number; budget: number }> = {
  common: { label: 'Common', color: '#9aa3ad', glow: '#c9d1d9', base: 100, tier: 0, budget: 0 },
  uncommon: { label: 'Uncommon', color: '#4cc46a', glow: '#7cf09a', base: 40, tier: 1, budget: 0 },
  rare: { label: 'Rare', color: '#3d8bff', glow: '#7fb3ff', base: 15, tier: 2, budget: 0.35 },
  epic: { label: 'Epic', color: '#a45cff', glow: '#c99bff', base: 6, tier: 3, budget: 0.8 },
  legendary: { label: 'Legendary', color: '#ff9a1f', glow: '#ffc56b', base: 2, tier: 4, budget: 1.6 },
  mythical: { label: 'Mythical', color: '#ff3b3b', glow: '#ff8a7a', base: 0.8, tier: 5, budget: 2.4 },
  divine: { label: 'Divine', color: '#ffe7a3', glow: '#fff6d6', base: 0.2, tier: 6, budget: 3.2 },
  unique: { label: 'Unique', color: '#ff5fd2', glow: '#9ef6ff', base: 0.1, tier: 7, budget: 2.6 },
};

export const rarityTier = (r: Rarity) => RARITY_INFO[r].tier;
export const rarityColor = (r: Rarity) => RARITY_INFO[r].color;
export const rarityLabel = (r: Rarity) => RARITY_INFO[r].label;

/** Default lore weight for a rarity when data gives no explicit weight. */
export const W = (r: Rarity) => RARITY_INFO[r].base;

export const LEGENDARY_MODE_MULT: Record<Rarity, number> = {
  common: 0.3,
  uncommon: 0.55,
  rare: 1.5,
  epic: 3,
  legendary: 6,
  mythical: 8,
  divine: 7,
  unique: 7,
};

export const DEFAULT_RARITY_MULT: Record<Rarity, number> = {
  common: 1,
  uncommon: 1,
  rare: 1,
  epic: 1,
  legendary: 1,
  mythical: 1,
  divine: 1,
  unique: 1,
};

export function maxRarity(a: Rarity, b: Rarity): Rarity {
  return rarityTier(a) >= rarityTier(b) ? a : b;
}

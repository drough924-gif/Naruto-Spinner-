import type { EraId, Rarity } from '../engine/types';

export interface SocialEntry {
  id: string;
  label: string;
  rarity: Rarity;
  mods: string;
  desc: string;
  eras?: EraId[];
  rogueOnly?: boolean;
  minAge?: number;
  negative?: boolean;
}

const S = (id: string, label: string, rarity: Rarity, mods: string, desc: string, extra: Partial<SocialEntry> = {}): SocialEntry => ({ id, label, rarity, mods, desc, ...extra });

export const BONDS: SocialEntry[] = [
  S('rival', 'Childhood rival', 'common', 'will+6 train+4', 'A rival who has pushed them since the Academy.'),
  S('orphaned', 'Lost their parents young', 'common', 'will+6 emo-4', 'Grew up with a hole where a family should be.'),
  S('sibling', 'Protective older sibling', 'common', 'will+4 loyal+4', 'An older sibling who would die for them.'),
  S('betrayed', 'Betrayed by a teammate', 'uncommon', 'team-6 per+4 emo-2', 'Someone they trusted sold them out.'),
  S('mentor_death', 'Mentor died protecting them', 'uncommon', 'will+8 emo-4', 'Their teacher’s last act was to save them.'),
  S('unrequited', 'Unrequited love', 'common', 'emo-4 will+4', 'Loves someone who looks elsewhere.'),
  S('enemy', 'Sworn enemy of a missing-nin', 'uncommon', 'aggr+6 will+4', 'A rogue ninja who took something from them.'),
  S('feud', 'Clan feud', 'uncommon', 'aggr+4 loyal+4', 'Their family has hated another for generations.'),
  S('friend_rogue', 'Best friend turned rogue', 'rare', 'will+8 emo-6', 'Their closest friend abandoned the village.'),
  S('summon_raised', 'Raised in a summoning realm', 'rare', 'summ+8 sage+4 team-2', 'Spent childhood years among summoned beasts.'),
  S('adoptive', 'Adoptive family', 'common', 'loyal+6 kind+4', 'Taken in by people who chose them.'),
  S('cell', 'Inseparable three-man cell', 'common', 'team+8 loyal+4', 'Their squad is their family.'),
  S('massacre', 'Sole survivor of a massacre', 'rare', 'will+10 emo-8 aggr+4', 'Everyone else died that night.'),
  S('pact', 'Political marriage pact', 'uncommon', 'lead+4 emo+2', 'Promised to another family for an alliance.'),
  S('bodyguard', 'Sworn bodyguard of a Kage', 'rare', 'loyal+8 per+4', 'Guards the village leader with their life.'),
  S('secret_sibling', 'Secret sibling', 'rare', 'per+4 will+4', 'A sibling they never knew existed.'),
];

export const REPUTATIONS: SocialEntry[] = [
  S('unknown', 'Unknown', 'common', '', 'Few outside their squad know their name.'),
  S('respected', 'Respected', 'common', 'lead+3 conf+2', 'Known as dependable.'),
  S('admired', 'Admired', 'uncommon', 'lead+4 conf+4', 'Younger shinobi look up to them.'),
  S('feared', 'Feared', 'uncommon', 'aggr+4 conf+4 team-2', 'Enemies hesitate at their name.'),
  S('notorious', 'Notorious', 'rare', 'aggr+4 loyal-4', 'Infamous for something terrible.'),
  S('hero', 'Legendary hero', 'legendary', 'lead+8 will+6 conf+6', 'A war hero whose deeds are taught at the Academy.', { minAge: 18 }),
  S('disgraced', 'Disgraced', 'uncommon', 'conf-6 will+4', 'Their name carries shame.', { negative: true }),
  S('bingo_b', 'Bingo Book: B-rank bounty', 'rare', 'per+4 adapt+4', 'Listed in enemy Bingo Books.'),
  S('bingo_s', 'Bingo Book: S-rank bounty', 'epic', 'per+6 conf+6', 'A top-tier target in every Bingo Book.', { minAge: 16 }),
  S('flee', 'Flee-on-sight order', 'mythical', 'conf+10 lead+6', 'Enemy villages order their ninja to run on sight.', { minAge: 18 }),
];

const ALL: EraId[] = ['warring', 'founding', 'part1', 'shippuden', 'boruto'];
const MODERN: EraId[] = ['founding', 'part1', 'shippuden', 'boruto'];

export const ACHIEVEMENTS: SocialEntry[] = [
  S('none', 'No notable achievements yet', 'common', '', 'Their story has barely begun.', { eras: ALL }),
  S('chunin_exam', 'Survived the Chūnin Exams', 'common', 'exp+3 will+2', 'Passed, or survived, the brutal exams.', { eras: ['part1', 'shippuden', 'boruto'], minAge: 11 }),
  S('captured', 'Captured a dangerous missing-nin', 'uncommon', 'exp+4 tac+3', 'Brought in a Bingo Book target alive.', { eras: MODERN, minAge: 14 }),
  S('srank', 'Completed an S-rank mission', 'rare', 'exp+6 biq+4', 'Survived a mission most do not.', { eras: ALL, minAge: 15 }),
  S('daimyo', 'Protected a daimyō’s heir', 'uncommon', 'loyal+4 per+3', 'Guarded nobility through an assassination attempt.', { eras: ALL, minAge: 13 }),
  S('new_jutsu', 'Created an original jutsu', 'rare', 'cre+8 nin+4', 'Invented a technique now bearing their name.', { eras: ALL, minAge: 12 }),
  S('failed', 'Failed a critical mission', 'uncommon', 'will+4 conf-6', 'People died because of a mistake they made.', { eras: ALL, minAge: 12, negative: true }),
  S('duel', 'Won a legendary duel', 'epic', 'biq+6 conf+6', 'A duel still talked about in taverns.', { eras: ALL, minAge: 16 }),
  S('saved', 'Saved their village from destruction', 'legendary', 'will+8 lead+6', 'The village stands because of them.', { eras: MODERN, minAge: 14 }),
  S('infiltrated', 'Infiltrated an enemy village', 'rare', 'tac+6 per+4', 'Walked among enemies undetected for months.', { eras: MODERN, minAge: 16 }),
  S('bounty', 'Collected a famous bounty', 'uncommon', 'exp+4 kind-2', 'Turned in a notorious head for gold.', { eras: ALL, minAge: 16 }),
  S('defected', 'Defected from their village', 'uncommon', 'loyal-8 adapt+6', 'Left and never looked back.', { eras: MODERN, minAge: 12, rogueOnly: true }),
  S('slew_head', 'Slew a rival clan head', 'epic', 'biq+6 aggr+4', 'Killed the leader of a rival clan.', { eras: ['warring'], minAge: 16 }),
  S('truce', 'Brokered a truce between clans', 'rare', 'lead+6 kind+4', 'Brought warring clans to the table.', { eras: ['warring', 'founding'], minAge: 18 }),
  S('first_war', 'Fought in the First Shinobi World War', 'uncommon', 'exp+5 will+3', 'Survived the first war between villages.', { eras: ['founding'], minAge: 12 }),
  S('guard_first', 'Guarded the First Hokage', 'rare', 'loyal+6 lead+3', 'Trusted by Hashirama himself.', { eras: ['founding'], minAge: 16 }),
  S('third_war', 'Decorated in the Third Shinobi World War', 'rare', 'exp+6 will+4', 'A medal from the Third War.', { eras: ['part1', 'shippuden'], minAge: 22 }),
  S('konoha_crush', 'Defended Konoha during the Sand–Sound invasion', 'uncommon', 'loyal+4 exp+3', 'Fought when Orochimaru struck.', { eras: ['part1'], minAge: 10 }),
  S('fourth_war', 'Fought in the Fourth Shinobi World War', 'uncommon', 'exp+6 team+4', 'Stood with the Allied Shinobi Forces.', { eras: ['shippuden'], minAge: 13 }),
  S('akatsuki', 'Defeated an Akatsuki member', 'epic', 'biq+6 conf+6', 'Took down one of the most dangerous rogues alive.', { eras: ['shippuden'], minAge: 14 }),
  S('pain', 'Survived Pain’s assault on Konoha', 'uncommon', 'will+4', 'Lived through the village’s destruction.', { eras: ['shippuden'], minAge: 8 }),
  S('recruited', 'Recruited by the Akatsuki', 'legendary', 'aggr+6 loyal-6 exp+6', 'The cloud-patterned cloak was offered to them.', { eras: ['part1', 'shippuden'], minAge: 16, rogueOnly: true }),
  S('momoshiki', 'Fought against Momoshiki Ōtsutsuki', 'epic', 'exp+5 will+4', 'Stood against a celestial being.', { eras: ['boruto'], minAge: 12 }),
  S('kara', 'Opposed Kara’s Inner members', 'rare', 'exp+4 tac+4', 'Fought Kara’s cyborg elite.', { eras: ['boruto'], minAge: 12 }),
  S('train', 'Escorted the daimyō’s train', 'common', 'per+3 team+2', 'Kept the new railway safe.', { eras: ['boruto'], minAge: 12 }),
];

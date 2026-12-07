import type { Rarity, Source } from '../engine/types';

export interface SageMode {
  id: string;
  label: string;
  rarity: Rarity;
  source: Source;
  mods: string;
  pow: number;
  desc: string;
  duration: string;
  drawbacks: string[];
  bonus: string;
  techniques: string[];
}

export const SAGE_MODES: SageMode[] = [
  { id: 'none', label: 'No Sage Mode', rarity: 'common', source: 'mixed', mods: '', pow: 0, desc: 'Cannot gather natural energy.', duration: '—', drawbacks: [], bonus: '—', techniques: [] },
  { id: 'toad', label: 'Toad Sage potential (Mount Myōboku)', rarity: 'epic', source: 'manga', mods: 'sage+14 sens+8 str+6 dur+4', pow: 14, desc: 'Trained by the toads: natural energy amplifies every technique and grants a sensory field.', duration: 'About five minutes per gathering', drawbacks: ['Must stay still to gather natural energy', 'Too much energy turns the user to stone'], bonus: 'Frog Kata: strikes hit with the force of nature itself', techniques: ['Frog Kata', 'Sage Art: Rasengan variants', 'Sage Art: Goemon'] },
  { id: 'snake', label: 'Snake Sage potential (Ryūchi Cave)', rarity: 'epic', source: 'manga', mods: 'sage+14 regen+6 per+6 flex+6', pow: 14, desc: 'Ryūchi Cave’s Sage Art, mastered by Kabuto and later Mitsuki.', duration: 'Sustained with Jūgo-derived cells', drawbacks: ['Body becomes serpentine', 'Risk of losing one’s humanity'], bonus: 'Sensory scales and regenerative shedding', techniques: ['Sage Art: Inorganic Animation', 'White Rage'] },
  { id: 'slug', label: 'Slug Sage potential (Shikkotsu Forest)', rarity: 'epic', source: 'mixed', mods: 'sage+12 med+8 vit+6', pow: 12, desc: 'Implied by Katsuyu’s sage-level wisdom; user techniques here are original.', duration: 'Several minutes', drawbacks: ['Slow to gather energy', 'Limited canon information'], bonus: 'Healing amplified by natural energy', techniques: ['Sage healing wave (original)'] },
  { id: 'imperfect', label: 'Imperfect Sage Mode', rarity: 'rare', source: 'manga', mods: 'sage+8 str+4 sens+4 spd-2', pow: 8, desc: 'Like Jiraiya: animal features appear and the mode depends on help from summoned sages.', duration: 'Short', drawbacks: ['Visible animal features', 'Needs assistance to sustain'], bonus: 'Partial natural-energy boost', techniques: ['Sage Art: Goemon'] },
  { id: 'perfect', label: 'Perfect Sage Mode potential', rarity: 'legendary', source: 'manga', mods: 'sage+18 sens+10 str+8 dur+6 spd+6', pow: 20, desc: 'Perfect balance of physical, spiritual and natural energy, as achieved by Naruto and Hashirama.', duration: 'Long; refreshed by shadow clones', drawbacks: ['Still requires stillness to gather'], bonus: 'No animal features; full natural energy power', techniques: ['Sage Art: Massive Rasengan', 'Sage Mode sensory field'] },
  { id: 'unique', label: 'Unique Sage Mode', rarity: 'legendary', source: 'mixed', mods: 'sage+14 adapt+6 cre+6', pow: 16, desc: 'A Sage Mode unlike any school: drawn from a clan trait, a strange land, or a body that absorbs nature on its own.', duration: 'Varies', drawbacks: ['No teacher understands it', 'Unpredictable side effects'], bonus: 'A personalised natural-energy form', techniques: ['Unique Sage Art (original)'] },
  { id: 'sixpaths', label: 'Six Paths Sage Mode', rarity: 'divine', source: 'manga', mods: 'sage+22 res+12 nin+10 spd+10 dur+10', pow: 30, desc: 'Granted by the Sage of Six Paths’ chakra: Truth-Seeking Balls, flight and Yin–Yang power.', duration: 'As long as the chakra lasts', drawbacks: ['Requires the Six Paths’ chakra'], bonus: 'Truth-Seeking Balls and Yin–Yang Release', techniques: ['Truth-Seeking Balls', 'Six Paths: Ultra-Big Ball Rasenshuriken'] },
];

export interface TailedBeast {
  id: string;
  label: string;
  tails: number;
  rarity: Rarity;
  element: string;
  mods: string;
  pow: number;
  desc: string;
  abilities: string[];
  drawbacks: string[];
  hosts: string;
  w: number;
}

export const TAILED_BEASTS: TailedBeast[] = [
  { id: 'none', label: 'No tailed beast', tails: 0, rarity: 'common', element: '—', mods: '', pow: 0, desc: 'Not a jinchūriki.', abilities: [], drawbacks: [], hosts: '', w: 1 },
  { id: 'shukaku', label: 'One-Tails Shukaku', tails: 1, rarity: 'legendary', element: 'Wind / sand', mods: 'res+14 dur+10 earth+6 wind+6 emo-6', pow: 20, desc: 'A sand tanuki of wind and sand; its host must never fall asleep.', abilities: ['Absolute sand defence', 'Wind Release: Drilling Air Bullet', 'Sand Burial'], drawbacks: ['Insomnia: sleeping lets Shukaku take over', 'Dark rings under the eyes'], hosts: 'Bunpuku, Gaara', w: 1 },
  { id: 'matatabi', label: 'Two-Tails Matatabi', tails: 2, rarity: 'legendary', element: 'Fire (blue flames)', mods: 'res+14 fire+10 spd+6', pow: 20, desc: 'A cat of ghostly blue flames.', abilities: ['Blue-flame claws', 'Cat-like agility'], drawbacks: ['Flames are hard to control'], hosts: 'Yugito Nii', w: 1 },
  { id: 'isobu', label: 'Three-Tails Isobu', tails: 3, rarity: 'legendary', element: 'Water / coral', mods: 'res+14 water+10 dur+8', pow: 20, desc: 'A giant turtle with a coral-covered shell.', abilities: ['Coral palms', 'Hallucinogenic mist', 'Shell defence'], drawbacks: ['Slow on land'], hosts: 'Yagura, Rin Nohara', w: 1 },
  { id: 'songoku', label: 'Four-Tails Son Gokū', tails: 4, rarity: 'legendary', element: 'Lava', mods: 'res+14 fire+8 earth+8 str+6', pow: 21, desc: 'A proud monkey king who grants Lava Release.', abilities: ['Lava Release', 'Lava Chakra Mode'], drawbacks: ['Hates being called by number'], hosts: 'Rōshi', w: 1 },
  { id: 'kokuo', label: 'Five-Tails Kokuō', tails: 5, rarity: 'legendary', element: 'Boil (steam)', mods: 'res+14 str+8 water+6 fire+6', pow: 21, desc: 'A horse-dolphin of steam and force.', abilities: ['Boil Release steam armour', 'Ramming charge'], drawbacks: ['Steam scalds the host'], hosts: 'Han', w: 1 },
  { id: 'saiken', label: 'Six-Tails Saiken', tails: 6, rarity: 'legendary', element: 'Alkali / water', mods: 'res+14 water+8 nin+6', pow: 20, desc: 'A slug of corrosive alkali bubbles.', abilities: ['Corrosive bubbles', 'Acid tides'], drawbacks: ['Gentle beast, but its power corrodes everything'], hosts: 'Utakata', w: 1 },
  { id: 'chomei', label: 'Seven-Tails Chōmei', tails: 7, rarity: 'legendary', element: 'Wind / insect', mods: 'res+14 spd+8 wind+6', pow: 20, desc: 'A rhinoceros beetle with wings of chakra.', abilities: ['Flight', 'Blinding scales'], drawbacks: ['Hosts are shunned as monsters'], hosts: 'Fū', w: 1 },
  { id: 'gyuki', label: 'Eight-Tails Gyūki', tails: 8, rarity: 'mythical', element: 'Lightning / ink', mods: 'res+16 str+10 dur+8 lightning+6', pow: 24, desc: 'An ox-octopus of immense strength, partner of Killer B.', abilities: ['Ink clones', 'Tailed Beast Ball', 'Tentacle regeneration'], drawbacks: ['Kumo watches its hosts closely'], hosts: 'Blue B, Killer B', w: 1 },
  { id: 'kurama', label: 'Nine-Tails Kurama', tails: 9, rarity: 'mythical', element: 'Fire / Yang', mods: 'res+20 regen+12 vit+10 str+8 sens+6', pow: 28, desc: 'The strongest tailed beast, a fox of immense chakra and hatred (and, in time, friendship).', abilities: ['Negative-emotion sensing', 'Chakra cloak', 'Tailed Beast Ball', 'Healing factor'], drawbacks: ['Overwhelming hatred until befriended', 'Hunted by every organisation'], hosts: 'Mito Uzumaki, Kushina Uzumaki, Naruto Uzumaki', w: 1 },
  { id: 'juubi', label: 'Ten-Tails (fragment)', tails: 10, rarity: 'divine', element: 'All', mods: 'res+24 regen+14 nin+12 yin+8 yang+8 emo-8', pow: 36, desc: 'The progenitor of all tailed beasts. Only Obito and Madara became its jinchūriki.', abilities: ['Truth-Seeking Balls', 'Ten-Tails cloak', 'Godlike vitality'], drawbacks: ['The God Tree’s will gnaws at the mind', 'The entire world will unite against them'], hosts: 'Obito Uchiha, Madara Uchiha', w: 1 },
];

export const BEAST_BONDS: { id: string; label: string; rarity: Rarity; mods: string; control: number; desc: string }[] = [
  { id: 'hostile', label: 'Hostile: constant struggle', rarity: 'common', mods: 'emo-10 mres-6 aggr+8', control: 20, desc: 'The beast hates its host and tries to break free.' },
  { id: 'silent', label: 'Sealed and silent', rarity: 'common', mods: 'emo-2', control: 35, desc: 'The beast sleeps behind the seal; its power leaks only in crises.' },
  { id: 'truce', label: 'Uneasy truce', rarity: 'uncommon', mods: 'will+4', control: 55, desc: 'They tolerate each other and trade chakra for favours.' },
  { id: 'cooperative', label: 'Cooperative', rarity: 'rare', mods: 'will+6 team+4 res+4', control: 75, desc: 'They fight together. Partial transformations are under control.' },
  { id: 'partners', label: 'Full partnership', rarity: 'legendary', mods: 'will+10 team+8 res+8 regen+6', control: 95, desc: 'True friends, like Naruto and Kurama or Killer B and Gyūki.' },
];

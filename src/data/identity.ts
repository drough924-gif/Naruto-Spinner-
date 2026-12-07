import type { Rarity, Source } from '../engine/types';

export interface Entry {
  id: string;
  label: string;
  rarity: Rarity;
  w?: number;
  mods: string;
  desc: string;
  source?: Source;
}

const E = (id: string, label: string, rarity: Rarity, mods: string, desc: string, w?: number, source?: Source): Entry => ({ id, label, rarity, mods, desc, w, source });

export const GENDERS: Entry[] = [E('male', 'Male', 'common', '', 'He/him.', 50), E('female', 'Female', 'common', '', 'She/her.', 50)];

export const PERSONALITIES: Entry[] = [
  E('hotblooded', 'Hot-blooded dreamer', 'common', 'conf+14 will+12 aggr+6 pat-10 emo-8 humor+8', 'Loud, stubborn and impossible to discourage.'),
  E('stoic', 'Stoic soldier', 'common', 'emo+18 disc+15 loyal+10 humor-10 kind-2', 'Duty first. Feelings later, or never.'),
  E('lazygenius', 'Lazy genius', 'uncommon', 'int+8 strat+10 tac+6 disc-12 amb-14 pat+10', 'Brilliant, and would rather be watching the clouds.'),
  E('gentle', 'Gentle soul', 'common', 'kind+20 aggr-14 conf-8 team+12', 'Fights to protect, never to hurt.'),
  E('strategist', 'Calculating strategist', 'uncommon', 'tac+10 strat+10 emo+10 kind-4', 'Every word is a move in a longer game.'),
  E('arrogant', 'Arrogant prodigy', 'uncommon', 'conf+20 kind-8 team-10 adapt-4 amb+8', 'Knows they are gifted and makes sure you know too.'),
  E('cheerful', 'Cheerful prankster', 'common', 'humor+20 cre+10 disc-10 team+4', 'Paints faces on monuments and laughs off defeat.'),
  E('maniac', 'Battle maniac', 'uncommon', 'aggr+20 biq+4 pat-10 conf+8 kind-6', 'Lives for a good fight.'),
  E('honorable', 'Honourable warrior', 'common', 'loyal+12 disc+10 will+6 kind+4', 'Keeps every promise; fights fair.'),
  E('loner', 'Mysterious loner', 'uncommon', 'emo+10 team-12 per+4 humor-6', 'Says little; reveals less.'),
  E('protector', 'Noble protector', 'common', 'will+12 kind+10 lead+6 loyal+8', 'Will stand between their friends and anything.'),
  E('schemer', 'Ambitious schemer', 'rare', 'amb+20 strat+8 kind-10 loyal-8', 'Every alliance is temporary.'),
  E('shy', 'Shy but determined', 'common', 'conf-12 will+14 kind+10 team+6', 'Stammers in conversation, never in battle.'),
  E('cold', 'Cold avenger', 'rare', 'aggr+12 kind-14 will+12 emo+6 team-12 amb+14', 'Hatred keeps them moving.'),
  E('free', 'Free spirit', 'common', 'cre+12 adapt+10 disc-10 loyal-4 humor+8', 'Follows the wind.'),
  E('healer', 'Pacifist healer', 'uncommon', 'kind+20 aggr-18 pat+10 med+4', 'Would rather mend than maim.'),
  E('zealot', 'Zealous believer', 'rare', 'will+14 loyal+10 kind-8 emo-6', 'Faith, in a god, a village or a person, burns in them.'),
  E('melancholic', 'Melancholic poet', 'uncommon', 'cre+12 emo-6 humor-8 per+6', 'Sees beauty and sorrow in everything.'),
  E('mercenary', 'Pragmatic mercenary', 'common', 'adapt+10 loyal-10 tac+6 kind-6', 'Money and survival.'),
  E('sadist', 'Cruel sadist', 'rare', 'kind-24 aggr+18 emo+4 team-10', 'Enjoys the suffering of others.'),
  E('eccentric', 'Flamboyant eccentric', 'uncommon', 'humor+14 conf+12 cre+8 emo-6', 'Poses, catchphrases and theatrical entrances.'),
  E('loyal', 'Devoted retainer', 'common', 'loyal+20 team+10 amb-10 disc+6', 'Lives to serve someone greater.'),
];

export const MOTIVATIONS: Entry[] = [
  E('kage', 'Become Kage', 'common', 'amb+14 will+10 lead+6', 'To be acknowledged by everyone and lead the village.'),
  E('revenge', 'Revenge', 'uncommon', 'aggr+12 will+12 emo-8 kind-8', 'To kill the one who took everything.'),
  E('protect', 'Protect precious people', 'common', 'will+12 kind+8 loyal+8', 'Strength comes from having someone to protect.'),
  E('restore', 'Restore their clan', 'uncommon', 'will+10 amb+10 loyal+6', 'To rebuild the clan and its honour.'),
  E('power', 'Attain ultimate power', 'uncommon', 'amb+18 kind-8 learn+4', 'To stand above everyone.'),
  E('peace', 'Bring peace to the shinobi world', 'uncommon', 'kind+10 will+10 lead+4', 'To end the cycle of hatred.'),
  E('worth', 'Prove their worth', 'common', 'will+10 conf+6 train+6', 'To prove the doubters wrong.'),
  E('atone', 'Atone for past sins', 'uncommon', 'will+8 kind+6 emo+4', 'To make up for something unforgivable.'),
  E('truth', 'Uncover a hidden truth', 'uncommon', 'int+6 per+6 aiq+4', 'To learn what really happened.'),
  E('rival', 'Surpass a rival', 'common', 'will+8 train+8 conf+6', 'To finally beat them.'),
  E('serve', 'Serve the village unconditionally', 'common', 'loyal+16 disc+8', 'The village above all.'),
  E('freedom', 'Freedom from fate', 'uncommon', 'will+10 adapt+6', 'No destiny, no cage.'),
  E('wealth', 'Wealth and comfort', 'common', 'amb+8 loyal-4 tac+4', 'A comfortable life, well paid for.'),
  E('master', 'Master every jutsu', 'rare', 'learn+10 aiq+8 amb+10 kind-4', 'To know every technique in existence.'),
  E('family', 'Find a lost family member', 'uncommon', 'will+8 per+4', 'Someone is out there.'),
  E('art', 'Create the ultimate art', 'rare', 'cre+16 conf+6', 'Art is an explosion, or eternal.'),
  E('reshape', 'Reshape the world', 'epic', 'amb+18 strat+8 kind-6 will+10', 'The world is broken; they will remake it.'),
  E('acknowledged', 'Be acknowledged', 'common', 'will+8 team+6 conf-2', 'To stop being invisible.'),
];

export const FEATURES: Entry[] = [
  E('none', 'Nothing remarkable', 'common', '', 'Blends into any crowd.', 40),
  E('scar', 'Scar across the face', 'common', 'conf+4', 'A reminder of a fight that almost ended them.'),
  E('burn', 'Chakra-burn scars on the arms', 'uncommon', 'will+3', 'Marks of a technique pushed too far.'),
  E('patch', 'Eye patch or covered eye', 'uncommon', 'per-2 conf+3', 'One eye hidden from the world.'),
  E('markings', 'Clan face markings', 'common', 'loyal+3', 'Painted or born with clan marks.'),
  E('paint', 'Kabuki-style face paint', 'uncommon', 'humor+3 conf+3', 'Bold paint for battle.'),
  E('bandaged_arms', 'Bandaged arms', 'common', 'tai+2', 'Wrapped for training, or to hide something.'),
  E('mask', 'Always masked', 'uncommon', 'emo+4 humor+2', 'No one has seen their face.'),
  E('hetero', 'Heterochromia', 'rare', 'per+3', 'Mismatched eyes.'),
  E('white_hair', 'Prematurely white hair', 'uncommon', 'emo+2', 'Grey since childhood.'),
  E('tattoos', 'Sealing-script tattoos', 'rare', 'fuin+3', 'Formulae inked into the skin.'),
  E('prosthetic', 'Prosthetic arm', 'rare', 'adapt+4 tai-2', 'Lost an arm; built a better one.'),
  E('teeth', 'Sharp, pointed teeth', 'uncommon', 'aggr+3', 'A predator’s grin.'),
  E('tall', 'Towering height', 'uncommon', 'str+3 conf+3', 'Head and shoulders above everyone.'),
  E('small', 'Unusually small', 'uncommon', 'spd+3 str-2', 'Easily underestimated.'),
  E('albino', 'Albino features', 'rare', 'per+2 vit-2', 'Pale skin, pale hair, pale eyes.'),
  E('piercings', 'Many facial piercings', 'uncommon', 'conf+2', 'Metal glinting on the face.'),
  E('bandana', 'Forehead protector worn as a bandana', 'common', 'humor+2', 'Worn their own way.'),
  E('robes', 'Elegant formal kimono', 'uncommon', 'lead+2', 'Dressed for court even in battle.'),
  E('birthmark', 'Strange birthmark', 'rare', 'pot+2', 'Shaped like a seal no one can read.'),
];

export const GENETIC_HERITAGE: Entry[] = [
  E('pure', 'Pure lineage', 'common', 'loyal+4', 'Both parents come from the same clan.'),
  E('mixed', 'Mixed clan ancestry', 'uncommon', 'adapt+4', 'One parent comes from a different clan.'),
  E('civilian', 'Shinobi and civilian parents', 'common', 'kind+2', 'One parent was not a shinobi.'),
  E('unknown_parent', 'One parent unknown', 'uncommon', 'will+2 emo-2', 'One parent’s identity is a mystery.'),
  E('orphan', 'Orphan of unknown lineage', 'uncommon', 'will+4 team-2 emo-4', 'Raised without parents; clan inferred from features.'),
  E('adopted', 'Adopted into the clan', 'rare', 'loyal+4 adapt+4', 'Raised by the clan, born to another bloodline.'),
  E('hybrid', 'Hybrid bloodline', 'epic', 'pot+6 adapt+4', 'Both parents’ bloodlines express strongly.'),
  E('atavism', 'Ancestral throwback', 'legendary', 'pot+8 res+4', 'An ancient ancestor’s power resurfaces.'),
];

export const PURITY: Entry[] = [
  E('diluted', 'Diluted (≈25%)', 'common', '', 'The bloodline is thin; clan gifts rarely appear.'),
  E('moderate', 'Moderate (≈50%)', 'common', '', 'Some clan gifts appear.'),
  E('strong', 'Strong (≈75%)', 'common', '', 'Most clan traits present.'),
  E('pure', 'Pure (≈90%)', 'uncommon', 'pot+2', 'A textbook example of the bloodline.'),
  E('exceptional', 'Exceptionally pure', 'rare', 'pot+4', 'The bloodline at its finest.'),
  E('ancestral', 'Ancestral purity', 'legendary', 'pot+6 res+4', 'As if born to the clan’s founders.'),
];
export const PURITY_MULT: Record<string, number> = { diluted: 0.45, moderate: 0.7, strong: 0.9, pure: 1, exceptional: 1.15, ancestral: 1.35 };

export const MUTATIONS: Entry[] = [
  E('none', 'No mutation', 'common', '', 'A normal genome.'),
  E('senses', 'Enhanced-senses mutation', 'uncommon', 'per+6 sens+4', 'Unusually sharp hearing or smell.'),
  E('dense', 'Dense chakra mutation', 'rare', 'res+6 out+4 ctl-2', 'Chakra that is unusually dense.'),
  E('recessive', 'Recessive trait expression', 'rare', 'pot+3', 'A hidden recessive trait from an ancestor expresses strongly.'),
  E('kg_mut', 'Kekkei genkai mutation', 'epic', 'pot+4', 'Their chakra natures fuse unnaturally: a kekkei genkai is far more likely.'),
  E('ocular', 'Ocular mutation', 'epic', 'per+4', 'Their eyes developed abnormally: an unusual dōjutsu is possible.'),
  E('unstable', 'Unstable chakra mutation', 'epic', 'out+8 res+4 ctl-6 vit-4', 'Power surges they cannot always control.'),
  E('atavistic', 'Atavistic awakening', 'legendary', 'pot+6 res+6 vit+4', 'An ancestor’s power awakens in them.'),
  E('fusion', 'Hybrid bloodline fusion', 'legendary', 'pot+6 adapt+6', 'Two clans’ gifts merge into something new.'),
  E('twin_core', 'Twin chakra cores (unique mutation)', 'unique', 'res+12 regen+8 out+6 ctl-6', 'Original: two separate chakra centres.'),
];

export const EXPERIMENTS: (Entry & { eras: string[]; pow?: number })[] = [
  { ...E('none', 'No experimentation', 'common', '', 'Their body is their own.'), eras: ['warring', 'founding', 'part1', 'shippuden', 'boruto'] },
  { ...E('curse_mark', 'Orochimaru’s Curse Mark subject', 'epic', 'sage+10 str+8 res+6 forb+6 mres-8 vit-4', 'Survived Orochimaru’s Curse Mark: a tenth of subjects live through it.'), eras: ['part1', 'shippuden'], pow: 10 },
  { ...E('hashirama_cells', 'Hashirama cell graft', 'legendary', 'vit+10 res+8 regen+8 sage+4', 'Grafted with the First Hokage’s cells, like Yamato.'), eras: ['part1', 'shippuden', 'boruto'], pow: 8 },
  { ...E('kabuto', 'Kabuto’s DNA splicing', 'epic', 'regen+8 med+6 cre+4 kind-4', 'Spliced with the DNA of several elite shinobi.'), eras: ['shippuden'], pow: 7 },
  { ...E('zetsu', 'White Zetsu spore fusion', 'rare', 'vit+6 sens+4 per-2', 'Merged with White Zetsu tissue (anime-heavy).', undefined, 'anime'), eras: ['shippuden'], pow: 4 },
  { ...E('kara_cyborg', 'Kara cybernetic body', 'legendary', 'str+10 dur+10 spd+6 vit-6 kind-4', 'Rebuilt by Amado’s science, like the Inner members.', undefined, 'boruto'), eras: ['boruto'], pow: 12 },
  { ...E('sci_tools', 'Scientific Ninja Tool integration', 'rare', 'nin+6 aiq+4 eff+4', 'Implanted chakra-storage tools.', undefined, 'boruto'), eras: ['boruto'], pow: 5 },
  { ...E('karma', 'Karma seal vessel', 'mythical', 'res+12 nin+10 out+8 vit-6 mres-6', 'Marked with an Ōtsutsuki’s Karma: immense power and a god waiting inside.', undefined, 'boruto'), eras: ['boruto'], pow: 22 },
  { ...E('jiongu', 'Earth Grudge Fear hearts', 'legendary', 'vit+12 res+8 forb+10 kind-6', 'Taki’s forbidden technique: extra hearts stitched in with thread.'), eras: ['founding', 'part1', 'shippuden'], pow: 10 },
  { ...E('human_puppet', 'Human puppet conversion', 'legendary', 'dur+10 buki+10 vit-10 emo+8', 'Turned part of their own body into a puppet, like Sasori.'), eras: ['part1', 'shippuden'], pow: 9 },
  { ...E('wood_infant', 'Wood Release infant experiment survivor', 'legendary', 'vit+6 res+4 earth+4 water+4', 'One of the sixty infants injected with Hashirama’s cells; almost all died.'), eras: ['part1', 'shippuden'], pow: 6 },
  { ...E('war_drugs', 'Clan battle-drug conditioning (original)', 'uncommon', 'aggr+6 str+4 vit-4', 'Original: dosed with combat stimulants as a child.', undefined, 'original'), eras: ['warring', 'founding'], pow: 2 },
  { ...E('uzumaki_ritual', 'Uzumaki seal-enhancement ritual (original)', 'rare', 'fuin+6 res+6', 'Original: a sealing ritual that expands the chakra network.', undefined, 'original'), eras: ['warring', 'founding'], pow: 4 },
];

export const CLAN_STATUS: Entry[] = [
  E('heir', 'Main family heir', 'rare', 'lead+8 conf+6 disc+4', 'Next in line to lead the clan.'),
  E('main', 'Main family', 'uncommon', 'lead+4 conf+3', 'Of the clan’s leading household.'),
  E('branch', 'Branch family', 'common', 'loyal+4', 'A loyal side branch.'),
  E('distant', 'Distant relative', 'common', '', 'A remote cousin of the main line.'),
  E('elder_grandchild', 'Grandchild of a clan elder', 'uncommon', 'aiq+3', 'Raised on the clan’s old stories.'),
  E('outcast', 'Outcast', 'uncommon', 'will+6 loyal-6 team-4', 'Shunned or exiled by the clan.'),
  E('illegitimate', 'Illegitimate child', 'uncommon', 'will+4 conf-4', 'Not officially recognised.'),
  E('last', 'Last survivor', 'rare', 'will+10 emo-6 amb+6', 'Everyone else is gone.'),
];

export const CIVILIAN_STATUS: Entry[] = [
  E('merchant', 'Merchant family', 'common', 'int+2 tac+2', 'Grew up haggling in the market.'),
  E('farmer', 'Farming family', 'common', 'endu+3 stam+3', 'Hard work in the fields.'),
  E('artisan', 'Artisan family', 'common', 'cre+4', 'Raised among craftspeople.'),
  E('first_gen', 'First-generation shinobi', 'common', 'will+4', 'The first of the family to wear a forehead protector.'),
  E('minor_ninja', 'Minor shinobi family', 'common', 'tai+2 nin+2', 'Shinobi parents without a clan or hiden techniques.'),
  E('orphanage', 'Raised in an orphanage', 'uncommon', 'will+4 adapt+3 emo-2', 'Grew up without a family.'),
  E('noble', 'Noble or daimyō retainer family', 'rare', 'lead+4 aiq+3 conf+3', 'Old money and court manners.'),
  E('street', 'Street urchin', 'uncommon', 'adapt+5 tac+3 kind-2', 'Survived alone on the streets.'),
];

export const BLOOD_TYPES = ['A', 'B', 'O', 'AB'];

export const NAMES_M = ['Akira', 'Arata', 'Daichi', 'Daisuke', 'Eiji', 'Fumio', 'Genji', 'Goro', 'Hajime', 'Haruki', 'Haruto', 'Hayato', 'Hiroshi', 'Hisoka', 'Isamu', 'Jiro', 'Jun', 'Kaito', 'Kazuki', 'Kenji', 'Kenta', 'Kosuke', 'Kyo', 'Makoto', 'Masato', 'Minoru', 'Naoki', 'Osamu', 'Raiden', 'Ren', 'Riku', 'Ryota', 'Ryuji', 'Satoru', 'Seiji', 'Shinji', 'Shota', 'Sora', 'Sosuke', 'Sota', 'Susumu', 'Tadashi', 'Takeshi', 'Takumi', 'Tatsuya', 'Tetsuya', 'Tomoya', 'Toru', 'Yasuo', 'Yoshiro', 'Yusuke', 'Yuto', 'Zen', 'Kotaro', 'Shiden', 'Raizo', 'Gento', 'Hokuto', 'Ibuki', 'Jinpachi', 'Kagero', 'Mitsuhide', 'Renji', 'Sakon', 'Tenzo'];
export const NAMES_F = ['Akane', 'Aoi', 'Ayaka', 'Chiharu', 'Emi', 'Fumiko', 'Hana', 'Haruka', 'Hikari', 'Hotaru', 'Kaede', 'Kasumi', 'Kiyomi', 'Kotone', 'Mayu', 'Midori', 'Misaki', 'Miyu', 'Nanami', 'Natsuki', 'Noriko', 'Rei', 'Saki', 'Sayuri', 'Shizuka', 'Suzume', 'Tomoe', 'Tsubaki', 'Yui', 'Yuzuki', 'Akemi', 'Asuka', 'Chiyoko', 'Fuyumi', 'Himari', 'Izumi', 'Kanon', 'Kirika', 'Koharu', 'Madoka', 'Minori', 'Nagisa', 'Riko', 'Ryoko', 'Sachiko', 'Sena', 'Setsuna', 'Shiori', 'Sumire', 'Tamaki', 'Ume', 'Wakaba', 'Yoko', 'Yuna', 'Hisame', 'Kurara', 'Mikoto', 'Sarasa', 'Tsukiko', 'Ayame'];
export const SURNAMES = ['Kazama', 'Tsukishiro', 'Hoshino', 'Mizuno', 'Kurokawa', 'Shirakawa', 'Amano', 'Fujimori', 'Hayashi', 'Ishida', 'Kageyama', 'Kirishima', 'Kobayashi', 'Matsuda', 'Mikami', 'Morikawa', 'Nakano', 'Ogawa', 'Sakaki', 'Sanada', 'Sato', 'Takeda', 'Tanaka', 'Tsuchida', 'Ueno', 'Yamada', 'Yoshida', 'Kaminari', 'Aozora', 'Hibana', 'Kawase', 'Kitsuki', 'Moriyama', 'Nagase', 'Oboro', 'Raikō', 'Sumida', 'Tachibana', 'Yamabuki', 'Arashi'];

export const HAIR = ['black', 'dark brown', 'chestnut', 'auburn', 'blonde', 'silver', 'white', 'grey', 'red', 'navy blue', 'dark green', 'pink', 'violet', 'orange', 'ash brown', 'teal'];
export const EYES = ['brown', 'dark brown', 'black', 'grey', 'blue', 'green', 'hazel', 'amber', 'violet', 'teal'];
export const SKIN = ['fair', 'light', 'olive', 'tan', 'sun-bronzed', 'brown', 'deep brown', 'pale'];
export const BUILDS = ['lean', 'wiry', 'athletic', 'stocky', 'broad-shouldered', 'slender', 'heavyset', 'compact', 'muscular', 'lanky'];
export const STYLES_OUTFIT = ['standard village flak jacket', 'dark high-collared shirt', 'flowing travel cloak', 'sleeveless training gear', 'kimono with a bound obi', 'full-body mesh armour under robes', 'mission-black ANBU-style outfit', 'bright jumpsuit', 'samurai-inspired haori', 'hooded coat lined with scrolls'];

export const ZODIAC: [string, number, number][] = [
  ['Capricorn', 1, 19], ['Aquarius', 2, 18], ['Pisces', 3, 20], ['Aries', 4, 19], ['Taurus', 5, 20], ['Gemini', 6, 20],
  ['Cancer', 7, 22], ['Leo', 8, 22], ['Virgo', 9, 22], ['Libra', 10, 22], ['Scorpio', 11, 21], ['Sagittarius', 12, 21], ['Capricorn', 12, 31],
];

export const FEARS = ['being forgotten', 'losing their friends', 'their own power', 'deep water', 'failure in front of their family', 'genjutsu they cannot escape', 'becoming like their father', 'the dark', 'snakes', 'being alone', 'hospitals', 'the masked man who took everything', 'heights', 'their clan’s curse', 'thunderstorms', 'never being enough'];
export const DREAMS = ['a village where no child fights', 'opening a ramen stand', 'seeing the ocean beyond the Land of Water', 'writing a book of every jutsu', 'a family of their own', 'a duel that is remembered for a century', 'a quiet garden after the war', 'teaching the next generation', 'their name carved on the memorial stone of heroes', 'a world without war', 'finding their missing sibling', 'a summoning contract with a legendary beast'];

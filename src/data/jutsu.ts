import type { Source, StatKey } from '../engine/types';

export type JutsuRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export type JutsuType =
  | 'Ninjutsu' | 'Taijutsu' | 'Genjutsu' | 'Fūinjutsu' | 'Medical' | 'Space–time' | 'Senjutsu'
  | 'Kenjutsu' | 'Bukijutsu' | 'Summoning' | 'Barrier' | 'Sensory' | 'Kekkei genkai' | 'Dōjutsu'
  | 'Hiden' | 'Kinjutsu' | 'Tailed beast' | 'Puppetry';

export interface Jutsu {
  id: string;
  n: string;
  r: JutsuRank;
  t: JutsuType;
  /** All tokens must match; a token may list alternatives with "|". */
  req: string[];
  /** Minimum effective stats required, e.g. { med: 45 }. */
  min: Partial<Record<StatKey, number>>;
  src: Source;
}

const J = (id: string, n: string, r: JutsuRank, t: JutsuType, req = '', min = '', src: Source = 'manga'): Jutsu => ({
  id,
  n,
  r,
  t,
  req: req ? req.split(/\s+/) : [],
  min: Object.fromEntries(
    (min ? min.split(/\s+/) : []).map((tok) => {
      const mt = /^([a-z]+)(\d+)$/.exec(tok);
      if (!mt) throw new Error(`Bad jutsu min "${tok}" in ${id}`);
      return [mt[1], +mt[2]];
    }),
  ),
  src,
});

export const RANK_ORDER: JutsuRank[] = ['E', 'D', 'C', 'B', 'A', 'S'];

export const JUTSU: Jutsu[] = [
  // ── Academy and universal ───────────────────────────────────────────────
  J('clone', 'Clone Technique', 'E', 'Ninjutsu'),
  J('transform', 'Transformation Technique', 'E', 'Ninjutsu'),
  J('substitution', 'Substitution Technique', 'E', 'Ninjutsu'),
  J('rope_escape', 'Rope Escape Technique', 'E', 'Ninjutsu'),
  J('kai', 'Genjutsu Release', 'E', 'Genjutsu'),
  J('tree_walk', 'Tree Climbing Practice', 'D', 'Ninjutsu', '', 'ctl20'),
  J('water_walk', 'Water Surface Walking', 'D', 'Ninjutsu', '', 'ctl28'),
  J('body_flicker', 'Body Flicker Technique', 'D', 'Ninjutsu', '', 'spd30'),
  J('shadow_clone', 'Shadow Clone Technique', 'B', 'Ninjutsu', '', 'res45'),
  J('multi_shadow', 'Multiple Shadow Clone Technique', 'A', 'Kinjutsu', '', 'res70'),
  J('chakra_flow', 'Chakra Flow (weapon infusion)', 'B', 'Ninjutsu', '', 'ctl40 buki30'),
  J('summon_basic', 'Summoning Technique', 'C', 'Summoning', 'summoned'),
  J('reverse_summon', 'Reverse Summoning Technique', 'B', 'Space–time', 'summoned', 'summ40'),
  J('hell_viewing', 'Demonic Illusion: Hell Viewing Technique', 'D', 'Genjutsu', '', 'gen25'),
  J('false_surroundings', 'False Surroundings Technique', 'C', 'Genjutsu', '', 'gen35'),
  J('bringer_dark', 'Bringer-of-Darkness Technique', 'D', 'Genjutsu', '', 'gen30'),
  J('temple_nirvana', 'Temple of Nirvana Technique', 'B', 'Genjutsu', '', 'gen45'),
  J('tree_binding', 'Demonic Illusion: Tree Binding Death', 'A', 'Genjutsu', '', 'gen60'),
  J('mirror_heaven', 'Demonic Illusion: Mirror Heaven and Earth Change', 'A', 'Genjutsu', '', 'gen65 ctl50'),
  J('sensing', 'Sensing Technique', 'C', 'Sensory', '', 'sens40'),

  // ── Taijutsu ────────────────────────────────────────────────────────────
  J('leaf_hurricane', 'Leaf Hurricane', 'D', 'Taijutsu', '', 'tai30'),
  J('dynamic_entry', 'Dynamic Entry', 'E', 'Taijutsu', '', 'tai25'),
  J('leaf_whirlwind', 'Leaf Gale', 'C', 'Taijutsu', '', 'tai40'),
  J('primary_lotus', 'Front Lotus', 'B', 'Kinjutsu', 'tstyle:gates|trait:gates', 'tai45'),
  J('reverse_lotus', 'Reverse Lotus', 'A', 'Kinjutsu', 'tstyle:gates|trait:gates', 'tai60'),
  J('morning_peacock', 'Morning Peacock', 'A', 'Kinjutsu', 'tstyle:gates|trait:gates', 'tai70'),
  J('daytime_tiger', 'Daytime Tiger', 'S', 'Kinjutsu', 'tstyle:gates|trait:gates', 'tai80 will60'),
  J('evening_elephant', 'Evening Elephant', 'S', 'Kinjutsu', 'tstyle:gates|trait:gates', 'tai86 will65'),
  J('night_guy', 'Night Guy (Eighth Gate)', 'S', 'Kinjutsu', 'tstyle:gates|trait:gates', 'tai92 will75'),
  J('drunken_fist', 'Drunken Fist', 'B', 'Taijutsu', 'tstyle:drunken', 'tai40'),
  J('strong_fist', 'Strong Fist Combo', 'C', 'Taijutsu', 'tstyle:strong', 'tai35'),
  J('cherry_impact', 'Cherry Blossom Impact', 'A', 'Taijutsu', 'tstyle:strength|trait:control', 'str55 ctl60 med40'),
  J('heavenly_heel', 'Heavenly Foot of Pain', 'A', 'Taijutsu', 'tstyle:strength', 'str60 ctl55'),
  J('liger_bomb', 'Liger Bomb', 'A', 'Taijutsu', 'tstyle:lightning_armor|tstyle:nintai', 'str60 lightning45'),
  J('lariat', 'Lariat (Double Lariat with a partner)', 'B', 'Taijutsu', 'tstyle:nintai|tstyle:lightning_armor', 'str50'),
  J('silent_step', 'Silent Killing', 'B', 'Kenjutsu', 'tstyle:silent|style:assassin', 'per40'),
  J('kumo_flow', 'Kumo-Style Crescent Moon Beheading', 'A', 'Kenjutsu', 'tstyle:kumo_sword|village:kumo', 'ken55'),
  J('fang_over_fang', 'Fang Over Fang', 'B', 'Hiden', 'clan:inuzuka|tstyle:fang', 'tai40'),
  J('beast_clone', 'Man Beast Clone', 'C', 'Hiden', 'clan:inuzuka'),
  J('wolf_fang', 'Two-Headed Wolf', 'A', 'Hiden', 'clan:inuzuka', 'tai55'),

  // ── Gentle Fist and Byakugan ────────────────────────────────────────────
  J('gentle_fist', 'Gentle Fist', 'C', 'Taijutsu', 'eyefam:byakugan|tstyle:gentle'),
  J('vacuum_palm', 'Eight Trigrams Vacuum Palm', 'B', 'Taijutsu', 'eyefam:byakugan', 'tai40 ctl45'),
  J('palms64', 'Eight Trigrams Sixty-Four Palms', 'A', 'Taijutsu', 'eyefam:byakugan', 'tai50 ctl55'),
  J('rotation', 'Eight Trigrams Palm Rotation', 'A', 'Taijutsu', 'eyefam:byakugan', 'ctl60 tai50'),
  J('palms128', 'Eight Trigrams One Hundred Twenty-Eight Palms', 'S', 'Taijutsu', 'eyefam:byakugan', 'tai65 ctl65'),
  J('twin_lions', 'Gentle Step Twin Lion Fists', 'S', 'Taijutsu', 'eyefam:byakugan', 'tai60 ctl70', 'anime'),
  J('air_palm_wall', 'Eight Trigrams Air Palm Wall', 'A', 'Taijutsu', 'eyefam:byakugan', 'ctl60', 'anime'),

  // ── Fire ────────────────────────────────────────────────────────────────
  J('fireball', 'Fire Release: Great Fireball Technique', 'C', 'Ninjutsu', 'fire', 'fire25'),
  J('phoenix', 'Fire Release: Phoenix Sage Fire Technique', 'C', 'Ninjutsu', 'fire', 'fire30'),
  J('fire_dragon', 'Fire Release: Dragon Flame Release Song', 'B', 'Ninjutsu', 'fire', 'fire45'),
  J('flame_bullet', 'Fire Release: Great Flame Bullet', 'B', 'Ninjutsu', 'fire', 'fire45'),
  J('ash_pile', 'Fire Release: Ash Pile Burning', 'B', 'Ninjutsu', 'fire', 'fire45 ctl40'),
  J('fire_annihilation', 'Fire Release: Great Fire Annihilation', 'A', 'Ninjutsu', 'fire', 'fire65 res55'),
  J('fire_destroyer', 'Fire Release: Majestic Destroyer Flame', 'S', 'Ninjutsu', 'fire eyefam:sharingan', 'fire78 res65'),
  J('dragon_fire_wire', 'Fire Release: Dragon Fire Technique (wire-guided)', 'C', 'Ninjutsu', 'fire', 'fire35 buki30'),
  J('hiding_ash', 'Fire Release: Hiding in Ash', 'C', 'Ninjutsu', 'fire', 'fire35'),

  // ── Wind ────────────────────────────────────────────────────────────────
  J('great_break', 'Wind Release: Great Breakthrough', 'C', 'Ninjutsu', 'wind', 'wind25'),
  J('wind_cutter', 'Wind Release: Blade of Wind', 'C', 'Ninjutsu', 'wind', 'wind30'),
  J('vacuum_wave', 'Wind Release: Vacuum Wave', 'B', 'Ninjutsu', 'wind', 'wind45'),
  J('vacuum_sphere', 'Wind Release: Vacuum Sphere', 'B', 'Ninjutsu', 'wind', 'wind45'),
  J('sickle_weasel', 'Wind Release: Great Sickle Weasel Technique', 'B', 'Ninjutsu', 'wind weapon:war_fan|wind summon:weasel', 'wind45'),
  J('pressure_damage', 'Wind Release: Pressure Damage', 'A', 'Ninjutsu', 'wind', 'wind60 res50'),
  J('flying_swallow', 'Flying Swallow (wind-infused blades)', 'B', 'Ninjutsu', 'wind', 'wind40 buki40'),
  J('wind_scythe', 'Wind Release: Gale Scythes', 'A', 'Ninjutsu', 'wind', 'wind62', 'original'),

  // ── Lightning ───────────────────────────────────────────────────────────
  J('lightning_ball', 'Lightning Release: Lightning Ball', 'C', 'Ninjutsu', 'lightning', 'lightning25', 'game'),
  J('thunder_bind', 'Lightning Release: Four Pillar Bind', 'B', 'Ninjutsu', 'lightning', 'lightning45'),
  J('false_dark', 'Lightning Release: False Darkness', 'A', 'Ninjutsu', 'lightning', 'lightning60'),
  J('lightning_hound', 'Lightning Release: Lightning Beast Tracking Fang', 'A', 'Ninjutsu', 'lightning', 'lightning60 ctl50'),
  J('lightning_oppression', 'Lightning Release: Lightning Oppression Horizontal', 'A', 'Ninjutsu', 'lightning village:kumo|lightning ttag:kumo', 'lightning60'),
  J('black_panther', 'Lightning Release: Black Panther', 'A', 'Ninjutsu', 'lightning ttag:kumo|lightning village:kumo', 'lightning65'),
  J('chidori', 'Chidori', 'A', 'Ninjutsu', 'lightning eyefam:sharingan|lightning ttag:sharingan|lightning trainer:kakashi', 'lightning55 spd50'),
  J('raikiri', 'Lightning Cutter (Raikiri)', 'A', 'Ninjutsu', 'lightning eyefam:sharingan', 'lightning70 spd60'),
  J('chidori_spear', 'Chidori Sharp Spear', 'A', 'Ninjutsu', 'lightning eyefam:sharingan|lightning ttag:sharingan', 'lightning62'),
  J('kirin', 'Kirin', 'S', 'Ninjutsu', 'lightning fire eyefam:sharingan', 'lightning75 fire60 int60'),
  J('lightning_armour', 'Lightning Release Chakra Mode', 'S', 'Ninjutsu', 'lightning tstyle:lightning_armor|lightning clan:yotsuki', 'lightning70 spd65'),
  J('purple_lightning', 'Purple Lightning', 'A', 'Ninjutsu', 'lightning', 'lightning60', 'boruto'),

  // ── Earth ───────────────────────────────────────────────────────────────
  J('headhunter', 'Earth Release: Headhunter Jutsu', 'D', 'Ninjutsu', 'earth', 'earth20'),
  J('mud_wall', 'Earth Release: Earth-Style Wall', 'B', 'Ninjutsu', 'earth', 'earth40'),
  J('earth_spear', 'Earth Release: Earth Spear', 'B', 'Ninjutsu', 'earth', 'earth45 dur35'),
  J('earth_dragon', 'Earth Release: Earth Dragon Bullet', 'B', 'Ninjutsu', 'earth', 'earth45'),
  J('earth_flow', 'Earth Release: Earth Flow River', 'C', 'Ninjutsu', 'earth', 'earth35'),
  J('moving_core', 'Earth Release: Moving Earth Core', 'A', 'Ninjutsu', 'earth', 'earth62 res55'),
  J('light_weight', 'Earth Release: Light Weight Rock Technique', 'A', 'Ninjutsu', 'earth village:iwa|earth ttag:dust', 'earth60 ctl55'),
  J('golem', 'Earth Release: Stone Golem', 'A', 'Ninjutsu', 'earth', 'earth62'),
  J('rock_skin', 'Earth Release: Rock Armour', 'C', 'Ninjutsu', 'earth', 'earth35 dur35', 'original'),

  // ── Water ───────────────────────────────────────────────────────────────
  J('water_clone', 'Water Release: Water Clone Technique', 'C', 'Ninjutsu', 'water', 'water30'),
  J('hidden_mist', 'Hidden Mist Technique', 'C', 'Ninjutsu', 'water', 'water30'),
  J('water_prison', 'Water Release: Water Prison Technique', 'C', 'Ninjutsu', 'water', 'water35'),
  J('water_wall', 'Water Release: Water Formation Wall', 'B', 'Ninjutsu', 'water', 'water45'),
  J('water_dragon', 'Water Release: Water Dragon Bullet Technique', 'B', 'Ninjutsu', 'water', 'water50 ctl45'),
  J('shark_bomb', 'Water Release: Water Shark Bomb Technique', 'B', 'Ninjutsu', 'water', 'water50'),
  J('exploding_wave', 'Water Release: Exploding Water Colliding Wave', 'A', 'Ninjutsu', 'water', 'water62 res60'),
  J('five_sharks', 'Water Release: Five Feeding Sharks', 'A', 'Ninjutsu', 'water', 'water62', 'anime'),
  J('severing_wave', 'Water Release: Water Severing Wave', 'A', 'Ninjutsu', 'water', 'water60 prec55'),
  J('great_waterfall', 'Water Release: Great Waterfall Technique', 'B', 'Ninjutsu', 'water', 'water50'),

  // ── Yin and Yang ────────────────────────────────────────────────────────
  J('yin_genjutsu', 'Yin Release: Mind-shaping illusion', 'B', 'Genjutsu', 'yin', 'yin45', 'mixed'),
  J('yang_vitality', 'Yang Release: Vitality infusion', 'B', 'Ninjutsu', 'yang', 'yang45', 'mixed'),
  J('yin_yang', 'Yin–Yang Release: Creation of All Things', 'S', 'Ninjutsu', 'yin yang', 'yin70 yang70'),

  // ── Medical ─────────────────────────────────────────────────────────────
  J('mystical_palm', 'Mystical Palm Technique', 'A', 'Medical', '', 'med40 ctl45'),
  J('chakra_scalpel', 'Chakra Scalpel', 'A', 'Medical', '', 'med45 ctl50'),
  J('poison_extraction', 'Poison Extraction Technique', 'B', 'Medical', '', 'med40'),
  J('illness_extraction', 'Delicate Illness Extraction Technique', 'B', 'Medical', '', 'med50 ctl55'),
  J('cell_activation', 'Cell Activation', 'A', 'Medical', '', 'med60'),
  J('hundred_seal', 'Strength of a Hundred Seal', 'S', 'Medical', 'ttag:slug|ttag:medical|style:medical', 'med70 ctl70 res55'),
  J('creation_rebirth', 'Creation Rebirth', 'S', 'Medical', 'ttag:slug|ttag:medical|style:medical', 'med78 ctl75 res60'),
  J('dead_soul', 'Dead Soul Technique', 'A', 'Medical', '', 'med60 forb40'),
  J('heal_wave', 'Katsuyu Immense Network Healing', 'S', 'Medical', 'summon:slug', 'med65 summ60'),

  // ── Sealing and barriers ────────────────────────────────────────────────
  J('explosive_seal', 'Explosive Tag Seal', 'D', 'Fūinjutsu', '', 'fuin15'),
  J('storage_seal', 'Storage Seal', 'D', 'Fūinjutsu', '', 'fuin20'),
  J('five_elements', 'Five Elements Seal', 'A', 'Fūinjutsu', '', 'fuin60'),
  J('five_unseal', 'Five Elements Unseal', 'A', 'Fūinjutsu', '', 'fuin60'),
  J('evil_sealing', 'Evil Sealing Method', 'A', 'Fūinjutsu', '', 'fuin62 res55'),
  J('contract_seal', 'Contract Seal', 'B', 'Fūinjutsu', '', 'fuin45'),
  J('four_symbols', 'Four Symbols Seal', 'S', 'Fūinjutsu', 'clan:uzumaki|ttag:sealing', 'fuin75'),
  J('eight_trigrams_seal', 'Eight Trigrams Sealing Style', 'S', 'Fūinjutsu', 'clan:uzumaki|ttag:sealing|trainer:minato', 'fuin80'),
  J('reaper_seal', 'Reaper Death Seal', 'S', 'Kinjutsu', 'clan:uzumaki|clan:sarutobi|clan:namikaze|ttag:sealing', 'fuin80 will70'),
  J('adamantine_chains', 'Adamantine Sealing Chains', 'S', 'Hiden', 'clan:uzumaki', 'fuin60 res60'),
  J('four_violet', 'Four Violet Flames Formation', 'A', 'Barrier', '', 'bar55'),
  J('barrier_dome', 'Barrier Method Formation', 'B', 'Barrier', '', 'bar40'),
  J('sensing_barrier', 'Konoha Sensing Barrier', 'B', 'Barrier', 'village:konoha', 'bar40 sens40'),
  J('fuja_hoin', 'Evil-Suppressing Seal Release', 'A', 'Fūinjutsu', '', 'fuin58', 'manga'),
  J('rashomon', 'Summoning: Triple Rashōmon', 'A', 'Barrier', '', 'bar55 summ45'),

  // ── Space–time ──────────────────────────────────────────────────────────
  J('ftg', 'Flying Thunder God Technique', 'S', 'Space–time', 'trainer:minato|trainer:tobirama|weapon:ftg_kunai|clan:namikaze', 'st65 spd60'),
  J('ftg_slash', 'Flying Thunder God Slash', 'S', 'Space–time', 'trainer:tobirama|trainer:minato', 'st72 ken50'),
  J('st_summon', 'Space–time barrier transfer', 'A', 'Space–time', '', 'st55 fuin45'),

  // ── Rasengan family ─────────────────────────────────────────────────────
  J('rasengan', 'Rasengan', 'A', 'Ninjutsu', 'ttag:rasengan|clan:namikaze', 'ctl50 res45'),
  J('big_rasengan', 'Big Ball Rasengan', 'A', 'Ninjutsu', 'ttag:rasengan', 'ctl55 res60'),
  J('rasenshuriken', 'Wind Release: Rasenshuriken', 'S', 'Ninjutsu', 'ttag:rasengan wind', 'wind72 ctl65 res70'),
  J('vanishing_rasengan', 'Vanishing Rasengan', 'A', 'Ninjutsu', 'ttag:rasengan', 'ctl60 cre55', 'boruto'),
  J('rasengan_element', 'Elemental Rasengan (own variant)', 'S', 'Ninjutsu', 'ttag:rasengan', 'ctl70 cre65', 'original'),

  // ── Forbidden ───────────────────────────────────────────────────────────
  J('edo_tensei', 'Summoning: Impure World Reincarnation', 'S', 'Kinjutsu', 'trainer:orochimaru|trainer:tobirama|trainer:kabuto', 'forb70 fuin60'),
  J('living_corpse', 'Living Corpse Reincarnation', 'S', 'Kinjutsu', 'trainer:orochimaru', 'forb75'),
  J('earth_grudge', 'Earth Grudge Fear', 'S', 'Kinjutsu', 'village:taki', 'forb70 vit60'),
  J('jashin_ritual', 'Jashin Ritual: Curse of Death', 'S', 'Kinjutsu', 'weapon:hidan_scythe|exp:jashin', 'forb65'),
  J('chakra_absorb', 'Chakra Absorption Technique', 'A', 'Kinjutsu', 'exp:hashirama_cells|exp:kabuto|exp:karma|eye:rinnegan|kg:mora', 'forb40'),
  J('striking_snake', 'Striking Shadow Snakes', 'B', 'Ninjutsu', 'summon:snake|ttag:snake|exp:curse_mark', 'nin40'),
  J('many_snakes', 'Twin Snakes Mutual Death', 'S', 'Kinjutsu', 'summon:snake|ttag:snake', 'forb60'),
  J('curse_seal_apply', 'Heaven Cursed Seal Application', 'A', 'Kinjutsu', 'trainer:orochimaru|exp:curse_mark', 'forb55 fuin45'),

  // ── Senjutsu and summoning ──────────────────────────────────────────────
  J('frog_kata', 'Frog Kata', 'A', 'Senjutsu', 'sage:toad|sage:perfect', 'sage45'),
  J('goemon', 'Sage Art: Goemon', 'A', 'Senjutsu', 'sage:toad|sage:imperfect', 'sage45 fire40'),
  J('sage_rasengan', 'Sage Art: Massive Rasengan', 'S', 'Senjutsu', 'sage ttag:rasengan', 'sage60'),
  J('inorganic', 'Sage Art: Inorganic Animation', 'S', 'Senjutsu', 'sage:snake', 'sage60'),
  J('white_rage', 'Sage Art: White Rage', 'S', 'Senjutsu', 'sage:snake', 'sage65', 'manga'),
  J('sage_heal', 'Sage healing wave', 'A', 'Senjutsu', 'sage:slug', 'sage50 med50', 'original'),
  J('sage_sense', 'Sage natural-energy sensing', 'B', 'Senjutsu', 'sage', 'sage35'),
  J('tsb', 'Truth-Seeking Balls', 'S', 'Senjutsu', 'sage:sixpaths|beast:juubi|kg:mora', 'sage70'),
  J('toad_mouth', 'Summoning: Toad Mouth Trap', 'A', 'Summoning', 'summon:toad', 'summ50'),
  J('toad_oil', 'Toad Oil Flame Bullet', 'B', 'Summoning', 'summon:toad fire', 'summ40 fire40'),
  J('snake_hands', 'Hidden Shadow Snake Hands', 'B', 'Summoning', 'summon:snake', 'summ35'),
  J('tracking_fang', 'Summoning: Earth Release Tracking Fang', 'B', 'Summoning', 'summon:dog', 'summ35'),
  J('enma_staff', 'Adamantine Staff (Enma)', 'A', 'Summoning', 'summon:monkey', 'summ45'),
  J('crow_clone', 'Crow Clone Technique', 'B', 'Summoning', 'summon:crow', 'summ35 gen40'),
  J('hawk_flight', 'Summoning flight (hawk or eagle)', 'C', 'Summoning', 'summon:hawk|summon:eagle', 'summ30'),
  J('shark_summon', 'Summoning: Shark Swarm', 'B', 'Summoning', 'summon:shark', 'summ35 water35'),
  J('dragon_summon', 'Summoning: Storm Dragon Descent', 'S', 'Summoning', 'summon:dragon', 'summ65', 'original'),

  // ── Tailed beast ────────────────────────────────────────────────────────
  J('beast_cloak', 'Version 1 Chakra Cloak', 'A', 'Tailed beast', 'beast'),
  J('beast_ball', 'Tailed Beast Ball', 'S', 'Tailed beast', 'beastcoop'),
  J('beast_form', 'Full Tailed Beast Transformation', 'S', 'Tailed beast', 'beastcoop'),
  J('sand_shield', 'Sand Shield (automatic)', 'A', 'Tailed beast', 'beast:shukaku|ttag:sand'),
  J('sand_coffin', 'Sand Coffin / Sand Burial', 'A', 'Tailed beast', 'beast:shukaku|ttag:sand', 'nin45'),
  J('lava_mode', 'Lava Chakra Mode', 'S', 'Tailed beast', 'beast:songoku', 'res60'),
  J('ink_clone', 'Ink Clones', 'A', 'Tailed beast', 'beast:gyuki'),
  J('kurama_mode', 'Nine-Tails Chakra Mode', 'S', 'Tailed beast', 'beast:kurama beastcoop'),

  // ── Clan hiden ──────────────────────────────────────────────────────────
  J('shadow_imitation', 'Shadow Imitation Technique', 'C', 'Hiden', 'clan:nara'),
  J('shadow_neck', 'Shadow Neck Bind Technique', 'B', 'Hiden', 'clan:nara', 'yin35'),
  J('shadow_sewing', 'Shadow Sewing Technique', 'A', 'Hiden', 'clan:nara', 'yin50 ctl50'),
  J('partial_expansion', 'Partial Multi-Size Technique', 'B', 'Hiden', 'clan:akimichi'),
  J('human_tank', 'Human Bullet Tank', 'C', 'Hiden', 'clan:akimichi'),
  J('butterfly', 'Butterfly Chakra Mode', 'S', 'Hiden', 'clan:akimichi', 'yang60 res55'),
  J('mind_transfer', 'Mind Body Switch Technique', 'C', 'Hiden', 'clan:yamanaka'),
  J('mind_disturb', 'Mind Body Disturbance Technique', 'B', 'Hiden', 'clan:yamanaka', 'yin40'),
  J('mind_transmit', 'Mind Transmission Technique', 'B', 'Hiden', 'clan:yamanaka', 'sens35'),
  J('insect_swarm', 'Parasitic Destruction Insect Technique', 'C', 'Hiden', 'clan:aburame'),
  J('insect_clone', 'Insect Clone Technique', 'B', 'Hiden', 'clan:aburame'),
  J('insect_sphere', 'Insect Sphere Technique', 'A', 'Hiden', 'clan:aburame', 'sens50'),
  J('hydrification', 'Hydrification Technique', 'C', 'Hiden', 'clan:hozuki'),
  J('great_water_arm', 'Great Water Arm Technique', 'B', 'Hiden', 'clan:hozuki', 'water40'),
  J('crescent_dance', 'Dance of the Crescent Moon', 'B', 'Kenjutsu', 'clan:gekko|weapon:katana', 'ken45'),
  J('ninja_bee', 'Bee Swarm Technique', 'B', 'Hiden', 'clan:kamizuru'),
  J('smoke_body', 'Smoke Body Transformation', 'B', 'Hiden', 'clan:iburi'),
  J('kurama_illusion', 'Kurama Clan Illusion Painting', 'S', 'Hiden', 'clan:kurama', 'gen60'),
  J('fuma_shuriken', 'Fūma Shuriken Shadow Technique', 'B', 'Bukijutsu', 'clan:fuma|weapon:fuma', 'shuri40'),
  J('shark_skin', 'Shark Skin Chakra Drain', 'B', 'Hiden', 'clan:hoshigaki|weapon:samehada'),
  J('blood_clot', 'Blood Clotting Technique', 'A', 'Hiden', 'clan:chinoike'),

  // ── Kekkei genkai ───────────────────────────────────────────────────────
  J('wood_house', 'Wood Release: Four-Pillar House Technique', 'B', 'Kekkei genkai', 'kg:wood'),
  J('wood_clone', 'Wood Release: Wood Clone Technique', 'A', 'Kekkei genkai', 'kg:wood'),
  J('wood_dragon', 'Wood Release: Wood Dragon Technique', 'S', 'Kekkei genkai', 'kg:wood', 'earth60 water60'),
  J('deep_forest', 'Wood Release: Deep Forest Emergence', 'S', 'Kekkei genkai', 'kg:wood', 'res70'),
  J('thousand_hands', 'Sage Art: True Several Thousand Hands', 'S', 'Senjutsu', 'kg:wood sage', 'sage70 res80'),
  J('ice_mirrors', 'Demonic Mirroring Ice Crystals', 'A', 'Kekkei genkai', 'kg:ice'),
  J('ice_needles', 'Ice Release: Thousand Flying Water Needles of Death', 'B', 'Kekkei genkai', 'kg:ice'),
  J('ice_dragon', 'Ice Release: Black Dragon Blizzard', 'A', 'Kekkei genkai', 'kg:ice', 'water55 wind55', 'anime'),
  J('lava_apparition', 'Lava Release: Melting Apparition Technique', 'A', 'Kekkei genkai', 'kg:lava'),
  J('quicklime', 'Lava Release: Quicklime Congealing Technique', 'B', 'Kekkei genkai', 'kg:lava'),
  J('rubber_wall', 'Lava Release: Rubber Wall', 'B', 'Kekkei genkai', 'kg:lava', '', 'manga'),
  J('skilled_mist', 'Boil Release: Skilled Mist Technique', 'A', 'Kekkei genkai', 'kg:boil'),
  J('unrivalled_strength', 'Boil Release: Unrivalled Strength', 'A', 'Kekkei genkai', 'kg:boil', 'str50'),
  J('iron_sand', 'Magnet Release: Iron Sand Gathering Assault', 'A', 'Kekkei genkai', 'kg:magnet'),
  J('iron_world', 'Iron Sand: World Order', 'S', 'Kekkei genkai', 'kg:magnet', 'res60'),
  J('laser_circus', 'Storm Release: Laser Circus', 'A', 'Kekkei genkai', 'kg:storm'),
  J('storm_cloud', 'Storm Release: Thunderhead Ensemble', 'S', 'Kekkei genkai', 'kg:storm', 'lightning65 water65', 'manga'),
  J('clay_c1', 'Explosion Release: C1 clay sculptures', 'B', 'Kekkei genkai', 'kg:explosion'),
  J('clay_c4', 'Explosion Release: C4 Karura', 'S', 'Kekkei genkai', 'kg:explosion', 'cre65'),
  J('landmine_fist', 'Explosion Release: Landmine Fist', 'A', 'Kekkei genkai', 'kg:explosion', 'tai45', 'anime'),
  J('scorch_murder', 'Scorch Release: Extremely Steaming Murder', 'A', 'Kekkei genkai', 'kg:scorch'),
  J('crystal_pentagon', 'Crystal Release: Crystal Pentagon', 'A', 'Kekkei genkai', 'kg:crystal', '', 'anime'),
  J('crystal_dragon', 'Crystal Release: Crystal Dragon', 'S', 'Kekkei genkai', 'kg:crystal', 'res60', 'anime'),
  J('bone_larch', 'Dance of the Larch', 'B', 'Kekkei genkai', 'kg:bone'),
  J('bone_willow', 'Dance of the Willow', 'A', 'Kekkei genkai', 'kg:bone'),
  J('bone_clematis', 'Dance of the Clematis: Vine and Flower', 'S', 'Kekkei genkai', 'kg:bone', 'tai60'),
  J('bone_fern', 'Dance of the Seedling Fern', 'S', 'Kekkei genkai', 'kg:bone', 'res55'),
  J('dark_absorb', 'Dark Release: Black Hole Absorption', 'A', 'Kekkei genkai', 'kg:dark', '', 'anime'),
  J('swift_dash', 'Swift Release: Flash Strike', 'A', 'Kekkei genkai', 'kg:swift', 'spd55', 'anime'),
  J('steel_body', 'Steel Release: Hardened Body', 'A', 'Kekkei genkai', 'kg:steel', '', 'anime'),
  J('sage_body', 'Sage Transformation', 'A', 'Kekkei genkai', 'kg:sageTransform'),
  J('dust_world', 'Dust Release: Detachment of the Primitive World', 'S', 'Kekkei genkai', 'kg:dust'),
  J('daikokuten', 'Daikokuten (cube storage)', 'S', 'Kekkei genkai', 'kg:mora', '', 'boruto'),
  J('sukunahikona', 'Sukunahikona (shrinking)', 'S', 'Kekkei genkai', 'kg:mora|exp:karma', '', 'boruto'),

  // ── Sharingan and Mangekyō ──────────────────────────────────────────────
  J('sharingan_genjutsu', 'Sharingan Genjutsu', 'B', 'Dōjutsu', 'eyefam:sharingan stage:t1'),
  J('copy_wheel', 'Copy Wheel Eye (technique copying)', 'B', 'Dōjutsu', 'eyefam:sharingan stage:t2'),
  J('demonic_bind', 'Demonic Illusion: Shackling Stakes', 'A', 'Dōjutsu', 'eyefam:sharingan stage:t3', 'gen45'),
  J('izanagi', 'Izanagi', 'S', 'Kinjutsu', 'eyefam:sharingan stage:t3', 'forb50 yin50'),
  J('izanami', 'Izanami', 'S', 'Kinjutsu', 'eyefam:sharingan stage:t3', 'forb55 gen60'),
  J('amaterasu', 'Amaterasu', 'S', 'Dōjutsu', 'ms:amaterasu'),
  J('kagutsuchi', 'Blaze Release: Kagutsuchi', 'S', 'Dōjutsu', 'ms:kagutsuchi'),
  J('tsukuyomi', 'Tsukuyomi', 'S', 'Dōjutsu', 'ms:tsukuyomi'),
  J('kamui', 'Kamui', 'S', 'Dōjutsu', 'ms:kamui_long|ms:kamui_short'),
  J('koto', 'Kotoamatsukami', 'S', 'Dōjutsu', 'ms:kotoamatsukami'),
  J('susanoo_arm', 'Susanoo: Skeletal Arm', 'A', 'Dōjutsu', 'susanoo'),
  J('susanoo_arrow', 'Susanoo: Yasaka Magatama', 'S', 'Dōjutsu', 'susanoo:humanoid|susanoo:armoured|susanoo:perfect'),
  J('susanoo_perfect', 'Perfect Susanoo', 'S', 'Dōjutsu', 'susanoo:perfect'),
  J('amenotejikara', 'Amenotejikara', 'S', 'Dōjutsu', 'eye:rinnegan eyefam:sharingan|eye:rinne_sharingan'),

  // ── Rinnegan, Tenseigan and others ──────────────────────────────────────
  J('shinra', 'Deva Path: Almighty Push', 'S', 'Dōjutsu', 'eye:rinnegan|eye:rinne_sharingan'),
  J('bansho', 'Deva Path: Universal Pull', 'S', 'Dōjutsu', 'eye:rinnegan|eye:rinne_sharingan'),
  J('chibaku', 'Planetary Devastation', 'S', 'Dōjutsu', 'eye:rinnegan|eye:rinne_sharingan', 'res80'),
  J('preta', 'Preta Path: Chakra Absorption', 'A', 'Dōjutsu', 'eye:rinnegan|eye:rinne_sharingan'),
  J('human_path', 'Human Path: Soul Removal', 'S', 'Dōjutsu', 'eye:rinnegan|eye:rinne_sharingan'),
  J('six_paths', 'Six Paths Technique', 'S', 'Dōjutsu', 'eye:rinnegan', 'res70'),
  J('infinite_tsuku', 'Infinite Tsukuyomi', 'S', 'Dōjutsu', 'eye:rinne_sharingan beast:juubi'),
  J('golden_wheel', 'Golden Wheel Rebirth Explosion', 'S', 'Dōjutsu', 'eye:tenseigan', '', 'film'),
  J('tensei_orbs', 'Truth-Seeking Orbs (Tenseigan)', 'S', 'Dōjutsu', 'eye:tenseigan', '', 'film'),
  J('blood_rage', 'Ketsuryūgan Blood Manipulation', 'A', 'Dōjutsu', 'eye:ketsuryugan'),
  J('blood_genjutsu', 'Ketsuryūgan Genjutsu', 'A', 'Dōjutsu', 'eye:ketsuryugan'),
  J('jogan_sight', 'Jōgan: Dimensional Sight', 'A', 'Dōjutsu', 'eye:jogan', '', 'boruto'),
  J('kokugan_swap', 'Kokugan: Space Swap', 'S', 'Dōjutsu', 'eye:kokugan', '', 'boruto'),
  J('senrigan_sight', 'Senrigan: Distant Sight', 'A', 'Dōjutsu', 'eye:senrigan', '', 'anime'),
  J('isshiki_eye', 'Sukunahikona and Daikokuten (eye-linked)', 'S', 'Dōjutsu', 'eye:isshiki', '', 'boruto'),

  // ── Weapons, puppetry, kenjutsu ─────────────────────────────────────────
  J('shadow_shuriken', 'Shadow Shuriken Technique', 'D', 'Bukijutsu', '', 'shuri25'),
  J('manipulated_shuriken', 'Manipulated Shuriken Technique', 'C', 'Bukijutsu', '', 'shuri40'),
  J('windmill', 'Windmill Shuriken Throw', 'C', 'Bukijutsu', '', 'shuri35'),
  J('twin_dragons', 'Rising Twin Dragons', 'B', 'Bukijutsu', 'gear:storage|style:weapon', 'buki45'),
  J('wire_strings', 'Manipulated Wire: Dragon Strings', 'C', 'Bukijutsu', 'weapon:wire|gear:wire', 'buki35'),
  J('puppet_basic', 'Puppet Technique', 'C', 'Puppetry', 'style:puppet|ttag:puppet', 'ctl40'),
  J('puppet_poison', 'Black Secret Technique: Poison Fog', 'B', 'Puppetry', 'style:puppet|ttag:puppet', 'ctl45'),
  J('puppet_thousand', 'Black Secret Technique: Machine of a Thousand Arms', 'A', 'Puppetry', 'style:puppet|ttag:puppet', 'ctl55 buki45'),
  J('puppet_ten', 'White Secret Technique: Ten Puppets Collection', 'S', 'Puppetry', 'style:puppet|ttag:puppet', 'ctl70 buki55'),
  J('puppet_hundred', 'Red Secret Technique: Performance of a Hundred Puppets', 'S', 'Kinjutsu', 'style:puppet exp:human_puppet', 'ctl80 forb60'),
  J('iai', 'Iai Draw Strike', 'B', 'Kenjutsu', 'weapon:katana|weapon:tanto|village:tetsu', 'ken40'),
  J('samurai_sabre', 'Samurai Sabre Technique', 'A', 'Kenjutsu', 'village:tetsu', 'ken55 ctl40'),
  J('white_light', 'White Light Chakra Sabre style', 'A', 'Kenjutsu', 'weapon:white_sabre', 'ken55'),
  J('kubikiri', 'Executioner’s Blade technique', 'A', 'Kenjutsu', 'weapon:kubikiribocho', 'ken50 str45'),
  J('samehada_fusion', 'Samehada Fusion', 'S', 'Kenjutsu', 'weapon:samehada', 'ken60'),
  J('kiba_lightning', 'Kiba: Lightning Fang Slash', 'A', 'Kenjutsu', 'weapon:kiba', 'ken50 lightning40'),
  J('hiramekarei_twin', 'Hiramekarei: Twin Swords', 'A', 'Kenjutsu', 'weapon:hiramekarei', 'ken50'),
  J('shibuki_blast', 'Shibuki: Explosive Blade', 'A', 'Kenjutsu', 'weapon:shibuki', 'ken45'),
  J('nuibari_stitch', 'Nuibari: Stitching Blade', 'A', 'Kenjutsu', 'weapon:nuibari', 'ken45'),
  J('kabutowari_split', 'Kabutowari: Helmet Splitter', 'A', 'Kenjutsu', 'weapon:kabutowari', 'ken45 str45'),
  J('kusanagi_extend', 'Kusanagi: Extending Blade', 'A', 'Kenjutsu', 'weapon:kusanagi', 'ken50'),
  J('bashosen_all', 'Bashōsen: Fan of All Natures', 'S', 'Bukijutsu', 'weapon:bashosen', 'res60'),
  J('benihisago_seal', 'Benihisago: Word-Soul Seal', 'S', 'Bukijutsu', 'weapon:benihisago|weapon:kokinjo', 'fuin45'),
  J('kote_shift', 'Kote: Chakra Gauntlet', 'A', 'Bukijutsu', 'weapon:kote', 'tai40', 'boruto'),
  J('sci_tools', 'Scientific Ninja Tool: Stored Jutsu', 'C', 'Bukijutsu', 'exp:sci_tools|gear:sci_scrolls', '', 'boruto'),
  J('kara_cyborg', 'Cybernetic Weapons Deployment', 'A', 'Bukijutsu', 'exp:kara_cyborg', '', 'boruto'),
  J('wood_infant', 'Hashirama-cell Wood Spikes', 'A', 'Kekkei genkai', 'exp:wood_infant|exp:hashirama_cells', 'earth40 water40'),
  J('curse_mark_2', 'Cursed Seal Level Two', 'A', 'Kinjutsu', 'exp:curse_mark|trait:curse_compat'),
  J('karma_absorb', 'Karma: Absorption and Release', 'S', 'Kinjutsu', 'exp:karma', '', 'boruto'),
];

export const JUTSU_BY_ID: Record<string, Jutsu> = Object.fromEntries(JUTSU.map((j) => [j.id, j]));

/** Display order and colours for jutsu ranks. */
export const JUTSU_RANK_COLOR: Record<JutsuRank, string> = {
  E: '#8a919a',
  D: '#6fae7b',
  C: '#5c9ad6',
  B: '#9b7ae0',
  A: '#e59a3c',
  S: '#e8524a',
};

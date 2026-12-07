import type { Rarity, Source } from '../engine/types';

export type Method = 'none' | 'born' | 'inherited' | 'transplant' | 'stolen' | 'experimental' | 'mutation' | 'awakening';

export const METHOD_INFO: Record<Method, { label: string; verb: string; desc: string; rarity: Rarity }> = {
  none: { label: 'No dōjutsu', verb: 'None', desc: 'Ordinary eyes. The vast majority of shinobi have no ocular power.', rarity: 'common' },
  born: { label: 'Born with it', verb: 'Born with', desc: 'Natural inheritance: the eye is active from birth through the bloodline.', rarity: 'rare' },
  inherited: { label: 'Inherited & awakened', verb: 'Inherited', desc: 'The gene was inherited and the eye awakened later, usually under extreme emotion.', rarity: 'rare' },
  transplant: { label: 'Obtained by transplant', verb: 'Obtained', desc: 'Received another shinobi’s eye through surgery, given or harvested.', rarity: 'legendary' },
  stolen: { label: 'Stolen', verb: 'Stole', desc: 'Took the eye from its owner, by force or from a corpse.', rarity: 'legendary' },
  experimental: { label: 'Experimental', verb: 'Received (experimental)', desc: 'Received an artificially modified or grown eye from human experimentation.', rarity: 'mythical' },
  mutation: { label: 'Genetic mutation', verb: 'Mutated', desc: 'An abnormal mutation produced an unusual ocular power.', rarity: 'mythical' },
  awakening: { label: 'Special awakening', verb: 'Awakened', desc: 'An extraordinary event (ancient chakra, a god’s gift, a near-death experience) unlocked the eye.', rarity: 'divine' },
};

export interface DojutsuAbility {
  id: string;
  name: string;
  rarity: Rarity;
  source: Source;
  mods: string;
  desc: string;
}

export interface Dojutsu {
  id: string;
  name: string;
  jp: string;
  family: 'sharingan' | 'byakugan' | 'rinnegan' | 'tenseigan' | 'other';
  rarity: Rarity;
  source: Source;
  desc: string;
  abilities: { n: string; src: Source }[];
  passive: string;
  awakening: string;
  chakra: string;
  weaknesses: string[];
  weakMods: string;
  evolutions: string[];
  compat: string;
  pow: number;
  methods: Partial<Record<Method, number>>;
  gene?: string;
  boruto?: boolean;
}

export const DOJUTSU: Dojutsu[] = [
  {
    id: 'sharingan',
    name: 'Sharingan',
    jp: 'Copy Wheel Eye',
    family: 'sharingan',
    rarity: 'rare',
    source: 'manga',
    desc: 'The Uchiha’s red eye. Reads chakra, predicts movement, copies techniques and casts genjutsu by eye contact.',
    abilities: [
      { n: 'Chakra perception by colour', src: 'manga' },
      { n: 'Copying observed techniques', src: 'manga' },
      { n: 'Movement prediction', src: 'manga' },
      { n: 'Hypnotic genjutsu by eye contact', src: 'manga' },
      { n: 'Seeing through genjutsu', src: 'manga' },
    ],
    passive: 'per+8 biq+5 gen+5 refl+5 rea+5',
    awakening: 'Awakens under extreme emotional stress in someone with the Uchiha gene.',
    chakra: 'Moderate for Uchiha. Non-Uchiha cannot deactivate a transplanted Sharingan and suffer a constant drain.',
    weaknesses: ['Eye-contact genjutsu can be reversed by a stronger Sharingan', 'Constant drain for non-Uchiha', 'Coveted by eye thieves'],
    weakMods: 'eff-3',
    evolutions: ['Mangekyō Sharingan (trauma)', 'Eternal Mangekyō (sibling’s Mangekyō)', 'Rinnegan (Indra and Asura chakra)'],
    compat: 'Uchiha bodies by default. Others need large chakra reserves; Hashirama cells or Uzumaki/Senju vitality ease the strain.',
    pow: 10,
    methods: { inherited: 100, transplant: 70, stolen: 70, experimental: 45, mutation: 2, awakening: 1 },
    gene: 'sharingan',
  },
  {
    id: 'mangekyo',
    name: 'Mangekyō Sharingan (donor’s)',
    jp: 'Kaleidoscope Copy Wheel Eye',
    family: 'sharingan',
    rarity: 'legendary',
    source: 'manga',
    desc: 'A Mangekyō taken or given from a user who had already awakened it. Grants one eye-specific technique per eye and, with both eyes, Susanoo.',
    abilities: [
      { n: 'One unique Mangekyō technique per eye', src: 'manga' },
      { n: 'Susanoo (both eyes required)', src: 'manga' },
      { n: 'All basic Sharingan abilities', src: 'manga' },
    ],
    passive: 'per+12 refl+8 biq+8 gen+10 nin+6 yin+6',
    awakening: 'The donor awakened it through the trauma of losing someone deeply loved.',
    chakra: 'Very high. Each use blurs the vision further.',
    weaknesses: ['Progressive blindness', 'Extreme chakra cost', 'Cannot normally evolve once transplanted'],
    weakMods: 'eff-8',
    evolutions: ['Eternal Mangekyō only for an Uchiha receiving a sibling’s or close relative’s eyes'],
    compat: 'Non-Uchiha almost never awaken Susanoo without both eyes (Kakashi needed Obito’s chakra).',
    pow: 22,
    methods: { transplant: 6, stolen: 5, experimental: 2 },
  },
  {
    id: 'eternal',
    name: 'Eternal Mangekyō Sharingan',
    jp: 'Eternal Kaleidoscope',
    family: 'sharingan',
    rarity: 'mythical',
    source: 'manga',
    desc: 'Created when an Uchiha with the Mangekyō transplants a sibling’s or close relative’s Mangekyō. Restores sight permanently and amplifies every power.',
    abilities: [
      { n: 'No blindness from Mangekyō use', src: 'manga' },
      { n: 'Perfect Susanoo potential', src: 'manga' },
      { n: 'Both donors’ techniques', src: 'manga' },
    ],
    passive: 'per+14 refl+10 biq+10 gen+12 nin+8 yin+8',
    awakening: 'Only an Uchiha with the Mangekyō who receives a sibling’s or close relative’s Mangekyō.',
    chakra: 'High, but sustainable.',
    weaknesses: ['Required the loss of a sibling’s eyes', 'Hunted by everyone who knows of it'],
    weakMods: 'emo-4',
    evolutions: ['Rinnegan (with Asura’s chakra)'],
    compat: 'Uchiha only. Never obtained through an ordinary single-eye transplant.',
    pow: 30,
    methods: {},
  },
  {
    id: 'byakugan',
    name: 'Byakugan',
    jp: 'White Eye',
    family: 'byakugan',
    rarity: 'rare',
    source: 'manga',
    desc: 'The Hyūga’s pale eye: near-360° vision, telescopic range, X-ray sight and a view of the entire chakra network.',
    abilities: [
      { n: 'Near-360° vision (one blind spot)', src: 'manga' },
      { n: 'Telescopic sight', src: 'manga' },
      { n: 'X-ray vision', src: 'manga' },
      { n: 'Sees the chakra network and tenketsu', src: 'manga' },
    ],
    passive: 'per+14 sens+6 prec+6 refl+4',
    awakening: 'Present from birth in the Hyūga and Ōtsutsuki lines.',
    chakra: 'Low to moderate.',
    weaknesses: ['Blind spot behind the first thoracic vertebra', 'Branch House eyes are destroyed on death by the Caged Bird Seal', 'Coveted by Kumogakure'],
    weakMods: '',
    evolutions: ['Tenseigan (with Hamura’s or Ōtsutsuki chakra)'],
    compat: 'Hyūga and Ōtsutsuki. Transplanted Byakugan work well in most bodies (Ao of Kiri).',
    pow: 12,
    methods: { born: 100, inherited: 5, transplant: 40, stolen: 40, experimental: 30, mutation: 2, awakening: 1 },
    gene: 'byakugan',
  },
  {
    id: 'tenseigan',
    name: 'Tenseigan',
    jp: 'Reincarnation Eye',
    family: 'tenseigan',
    rarity: 'mythical',
    source: 'film',
    desc: 'The evolution of the Byakugan through Hamura’s chakra, awakened by Toneri Ōtsutsuki in The Last.',
    abilities: [
      { n: 'Golden Wheel Rebirth Explosion', src: 'film' },
      { n: 'Tenseigan Chakra Mode', src: 'film' },
      { n: 'Truth-Seeking Balls', src: 'film' },
      { n: 'Attraction and repulsion force', src: 'film' },
    ],
    passive: 'per+12 nin+12 res+10 yang+8',
    awakening: 'Requires a Byakugan combined with Hamura’s or other Ōtsutsuki chakra.',
    chakra: 'Extreme.',
    weaknesses: ['Requires Hamura’s chakra', 'Draws Ōtsutsuki attention'],
    weakMods: 'eff-4',
    evolutions: [],
    compat: 'Hamura’s descendants. Others: only via a Byakugan plus Ōtsutsuki chakra.',
    pow: 34,
    methods: { awakening: 25, experimental: 1 },
    gene: 'tenseigan',
  },
  {
    id: 'rinnegan',
    name: 'Rinnegan',
    jp: 'Samsara Eye',
    family: 'rinnegan',
    rarity: 'divine',
    source: 'manga',
    desc: 'The legendary eye of the Sage of Six Paths. Masters all natures and grants the Six Paths techniques.',
    abilities: [
      { n: 'All five natures plus Yin and Yang', src: 'manga' },
      { n: 'Six Paths Technique', src: 'manga' },
      { n: 'Sees the invisible and chakra receivers', src: 'manga' },
      { n: 'Outer Path control', src: 'manga' },
    ],
    passive: 'per+12 nin+12 res+8 yin+6 yang+6 summ+6',
    awakening: 'Born with it (Hagoromo); or Indra’s and Asura’s chakra combined (Madara with Hashirama cells, Sasuke through Hagoromo’s gift).',
    chakra: 'Enormous. A weak body withers (Nagato).',
    weaknesses: ['Consumes the body without vast vitality', 'Hunted by every power in the world'],
    weakMods: 'eff-6 vit-4',
    evolutions: ['Rinne Sharingan (with the Ten-Tails)'],
    compat: 'Requires Uzumaki/Senju vitality or Ōtsutsuki blood to transplant safely.',
    pow: 36,
    methods: { born: 2, transplant: 1.2, stolen: 1, experimental: 0.4, awakening: 12 },
    gene: 'rinnegan',
  },
  {
    id: 'rinne_sharingan',
    name: 'Rinne Sharingan',
    jp: 'Samsara Copy Wheel Eye',
    family: 'rinnegan',
    rarity: 'divine',
    source: 'manga',
    desc: 'The eye of Kaguya Ōtsutsuki, also opened by Madara on his forehead after becoming the Ten-Tails jinchūriki.',
    abilities: [
      { n: 'Infinite Tsukuyomi', src: 'manga' },
      { n: 'Dimension travel (Amenominaka, Yomotsu Hirasaka)', src: 'manga' },
      { n: 'Absolute genjutsu', src: 'manga' },
    ],
    passive: 'per+14 gen+14 nin+12 res+12 yin+8 yang+8',
    awakening: 'Kaguya’s birthright, or becoming the Ten-Tails jinchūriki with a Rinnegan.',
    chakra: 'Godlike.',
    weaknesses: ['Requires the Ten-Tails or Kaguya’s blood', 'The world itself unites against its wielder'],
    weakMods: 'team-6',
    evolutions: [],
    compat: 'Ōtsutsuki, or a Ten-Tails jinchūriki with a Rinnegan.',
    pow: 40,
    methods: { awakening: 2, born: 0.5 },
  },
  {
    id: 'ketsuryugan',
    name: 'Ketsuryūgan',
    jp: 'Blood Dragon Eye',
    family: 'other',
    rarity: 'epic',
    source: 'anime',
    desc: 'The Chinoike clan’s eye (anime-only). Casts powerful genjutsu and manipulates the iron in blood.',
    abilities: [
      { n: 'Ketsuryūgan genjutsu', src: 'anime' },
      { n: 'Blood-iron manipulation', src: 'anime' },
    ],
    passive: 'gen+12 per+6 yin+6',
    awakening: 'Awakens in Chinoike bloodlines.',
    chakra: 'Moderate.',
    weaknesses: ['Feared and hunted', 'Eye contact needed for its genjutsu'],
    weakMods: '',
    evolutions: ['Blood Dragon domain (original)'],
    compat: 'Chinoike blood.',
    pow: 14,
    methods: { inherited: 100, born: 40, transplant: 10, stolen: 10, experimental: 5 },
    gene: 'ketsuryugan',
  },
  {
    id: 'jogan',
    name: 'Jōgan',
    jp: 'Pure Eye',
    family: 'other',
    rarity: 'mythical',
    source: 'boruto',
    desc: 'Boruto Uzumaki’s right eye. Sees through barriers and into other dimensions. Its full nature remains unexplained in canon.',
    abilities: [
      { n: 'Sees through and past barriers', src: 'boruto' },
      { n: 'Perceives Ōtsutsuki chakra and other dimensions', src: 'boruto' },
      { n: 'Disrupts chakra flow on contact', src: 'boruto' },
    ],
    passive: 'per+12 sens+10 adapt+4',
    awakening: 'Unknown. Boruto’s manifested spontaneously in childhood.',
    chakra: 'Low to moderate.',
    weaknesses: ['Little is known about how it works', 'Draws Ōtsutsuki interest'],
    weakMods: '',
    evolutions: ['Unknown evolution (canon unrevealed)'],
    compat: 'Seen only in Boruto (Uzumaki × Hyūga).',
    pow: 22,
    methods: { born: 6, mutation: 3, awakening: 6 },
    boruto: true,
  },
  {
    id: 'senrigan',
    name: 'Senrigan',
    jp: 'Thousand-Mile Eye',
    family: 'other',
    rarity: 'legendary',
    source: 'boruto',
    desc: 'Eida’s clairvoyant eye in the Boruto manga: she can observe events far away. Combat applications here are original.',
    abilities: [
      { n: 'Observes distant events', src: 'boruto' },
      { n: 'Hindsight glimpses of a place’s recent past', src: 'original' },
    ],
    passive: 'per+10 sens+10 int+4 strat+6',
    awakening: 'Shown in a heavily modified body; origin unclear.',
    chakra: 'Low.',
    weaknesses: ['Information overload', 'Little direct combat power'],
    weakMods: 'emo-2',
    evolutions: ['Unknown'],
    compat: 'Unclear in canon.',
    pow: 16,
    methods: { experimental: 10, mutation: 4, awakening: 3 },
    boruto: true,
  },
  {
    id: 'kokugan',
    name: 'Kokugan',
    jp: 'Black Eye',
    family: 'other',
    rarity: 'legendary',
    source: 'mixed',
    desc: 'A rare dōjutsu referenced in Boruto-era material. Canon detail is minimal; the abilities here are original interpretations.',
    abilities: [
      { n: 'Shadow-space perception (original)', src: 'original' },
      { n: 'Gaze that dims chakra (original)', src: 'original' },
    ],
    passive: 'per+8 yin+8 gen+6',
    awakening: 'Unknown.',
    chakra: 'Moderate.',
    weaknesses: ['Limited canon information'],
    weakMods: '',
    evolutions: ['Unknown'],
    compat: 'Unknown.',
    pow: 18,
    methods: { mutation: 4, awakening: 4, experimental: 2 },
    boruto: true,
  },
  {
    id: 'isshiki',
    name: 'Isshiki’s dōjutsu',
    jp: 'Unnamed eye',
    family: 'other',
    rarity: 'divine',
    source: 'boruto',
    desc: 'The unnamed right eye of Isshiki Ōtsutsuki, linked to his Sukunahikona and Daikokuten abilities.',
    abilities: [
      { n: 'Sukunahikona: shrinks and restores objects', src: 'boruto' },
      { n: 'Daikokuten: summons objects from a time-frozen space', src: 'boruto' },
    ],
    passive: 'per+10 nin+12 st+12 res+8',
    awakening: 'Isshiki’s Karma or Ōtsutsuki inheritance.',
    chakra: 'Extreme.',
    weaknesses: ['Karma vessels burn out quickly', 'The Ōtsutsuki will come for it'],
    weakMods: 'vit-6',
    evolutions: [],
    compat: 'Ōtsutsuki or Karma vessels.',
    pow: 36,
    methods: { awakening: 1.5, experimental: 1 },
    boruto: true,
  },
  {
    id: 'ranmaru',
    name: 'Ranmaru’s eyes',
    jp: 'Kekkei genkai eyes (anime)',
    family: 'other',
    rarity: 'rare',
    source: 'anime',
    desc: 'The anime-only eyes of Ranmaru (Part I filler): see chakra and see through obstacles over long distances.',
    abilities: [
      { n: 'Sees chakra through walls and terrain', src: 'anime' },
      { n: 'Long-range detection', src: 'anime' },
    ],
    passive: 'per+10 sens+8',
    awakening: 'Born with it.',
    chakra: 'Low.',
    weaknesses: ['Frail body (Ranmaru)', 'No combat power alone'],
    weakMods: 'vit-2',
    evolutions: [],
    compat: 'Unknown bloodline.',
    pow: 8,
    methods: { born: 3, mutation: 6 },
  },
  {
    id: 'kagamigan',
    name: 'Kagamigan',
    jp: 'Mirror Eye (original)',
    family: 'other',
    rarity: 'epic',
    source: 'original',
    desc: 'Original dōjutsu. Reflects perceived ninjutsu back at half strength and mirrors an opponent’s stance.',
    abilities: [
      { n: 'Reflects observed ninjutsu at half power', src: 'original' },
      { n: 'Mirrors an opponent’s stance and timing', src: 'original' },
    ],
    passive: 'per+8 nin+6 refl+6',
    awakening: 'Mutation or extraordinary awakening.',
    chakra: 'High.',
    weaknesses: ['Cannot reflect taijutsu', 'Strains the optic nerves'],
    weakMods: 'eff-2',
    evolutions: ['Full-power reflection (original)'],
    compat: 'Any.',
    pow: 16,
    methods: { mutation: 10, awakening: 4, experimental: 2 },
  },
  {
    id: 'mugengan',
    name: 'Mugengan',
    jp: 'Dream Eye (original)',
    family: 'other',
    rarity: 'epic',
    source: 'original',
    desc: 'Original dōjutsu. Draws a target into a shared dream and induces sleep.',
    abilities: [
      { n: 'Shared-dream genjutsu', src: 'original' },
      { n: 'Sleep induction by gaze', src: 'original' },
    ],
    passive: 'gen+10 yin+6',
    awakening: 'Mutation or extraordinary awakening.',
    chakra: 'Moderate.',
    weaknesses: ['User is vulnerable while dreaming'],
    weakMods: 'dur-2',
    evolutions: ['Waking-dream domain (original)'],
    compat: 'Any.',
    pow: 14,
    methods: { mutation: 8, awakening: 4 },
  },
  {
    id: 'seishingan',
    name: 'Seishingan',
    jp: 'Star-Heart Eye (original)',
    family: 'other',
    rarity: 'legendary',
    source: 'original',
    desc: 'Original dōjutsu. Reads chakra currents across kilometres and predicts storms, quakes and tides.',
    abilities: [
      { n: 'Reads chakra currents across kilometres', src: 'original' },
      { n: 'Predicts natural phenomena', src: 'original' },
    ],
    passive: 'per+10 sens+8 sage+6 strat+4',
    awakening: 'Awakening under a meteor shower (original).',
    chakra: 'Low.',
    weaknesses: ['Overwhelmed in cities full of chakra'],
    weakMods: '',
    evolutions: ['Natural-energy sight (original)'],
    compat: 'Any.',
    pow: 16,
    methods: { mutation: 4, awakening: 5 },
  },
  {
    id: 'kyomeigan',
    name: 'Kyōmeigan',
    jp: 'Resonance Eye (original)',
    family: 'other',
    rarity: 'epic',
    source: 'original',
    desc: 'Original dōjutsu. Sees sound and vibration; detects lies through heartbeats.',
    abilities: [
      { n: 'Sees sound and vibration', src: 'original' },
      { n: 'Detects lies through heartbeats', src: 'original' },
    ],
    passive: 'per+8 sens+8 int+4',
    awakening: 'Mutation.',
    chakra: 'Low.',
    weaknesses: ['Loud environments blind it'],
    weakMods: '',
    evolutions: [],
    compat: 'Any.',
    pow: 12,
    methods: { mutation: 8, awakening: 2 },
  },
  {
    id: 'kogan',
    name: 'Kōgan prosthetic eye',
    jp: 'Scientific eye (original)',
    family: 'other',
    rarity: 'rare',
    source: 'original',
    desc: 'Original Boruto-era Scientific Ninja Tool prosthetic with thermal and chakra overlays that can record techniques.',
    abilities: [
      { n: 'Thermal and chakra overlays', src: 'original' },
      { n: 'Records and replays observed techniques', src: 'original' },
    ],
    passive: 'per+8 aiq+4 sens+4',
    awakening: 'Surgery and a battery.',
    chakra: 'None (battery-powered).',
    weaknesses: ['Can be hacked or short-circuited by Lightning Release'],
    weakMods: '',
    evolutions: ['Firmware upgrade (original)'],
    compat: 'Any.',
    pow: 9,
    methods: { experimental: 30 },
    boruto: true,
  },
];

export const DOJUTSU_BY_ID: Record<string, Dojutsu> = Object.fromEntries(DOJUTSU.map((d) => [d.id, d]));

// ---------- Sharingan stages ----------
export interface Stage {
  id: string;
  label: string;
  rarity: Rarity;
  mods: string;
  pow: number;
  desc: string;
  copy: string;
  drawback: string;
}

export const SHARINGAN_STAGES: Stage[] = [
  { id: 'none', label: 'No Sharingan (unawakened)', rarity: 'common', mods: '', pow: 0, desc: 'The gene sleeps. The eye has not yet awakened.', copy: 'None', drawback: 'None yet' },
  { id: 't1', label: 'One-tomoe Sharingan', rarity: 'uncommon', mods: 'per+4 refl+3 biq+2', pow: 6, desc: 'Freshly awakened: sharper perception, blurry tracking.', copy: 'Can follow fast movements; cannot yet copy reliably.', drawback: 'Tires the eyes quickly.' },
  { id: 't2', label: 'Two-tomoe Sharingan', rarity: 'rare', mods: 'per+6 refl+5 biq+4 gen+3', pow: 9, desc: 'Reads and copies simple techniques.', copy: 'Copies simple taijutsu and ninjutsu.', drawback: 'Moderate drain.' },
  { id: 't3', label: 'Three-tomoe Sharingan', rarity: 'epic', mods: 'per+9 refl+7 biq+6 gen+6 nin+3', pow: 13, desc: 'The mature Sharingan: full copying, prediction and hypnotic genjutsu.', copy: 'Copies almost any technique it sees.', drawback: 'Heavy drain in long fights.' },
  { id: 'ms', label: 'Mangekyō Sharingan', rarity: 'legendary', mods: 'per+12 refl+8 biq+8 gen+10 nin+6 yin+6', pow: 24, desc: 'Awakened through the trauma of losing someone deeply loved. Grants unique eye techniques and Susanoo.', copy: 'Perfect copying.', drawback: 'Every use pushes the user toward blindness.' },
  { id: 'ems', label: 'Eternal Mangekyō Sharingan', rarity: 'mythical', mods: 'per+14 refl+10 biq+10 gen+12 nin+8 yin+8', pow: 31, desc: 'A sibling’s Mangekyō transplanted into one’s own: no more blindness.', copy: 'Perfect copying.', drawback: 'Paid for with a sibling’s eyes.' },
];

// ---------- Mangekyō techniques ----------
export const MS_ABILITIES: DojutsuAbility[] = [
  { id: 'amaterasu', name: 'Amaterasu', rarity: 'legendary', source: 'manga', mods: 'fire+10 nin+8 out+6', desc: 'Inextinguishable black flames wherever the user focuses. The eye bleeds with use.' },
  { id: 'tsukuyomi', name: 'Tsukuyomi', rarity: 'legendary', source: 'manga', mods: 'gen+14 yin+8', desc: 'Traps the target in an illusory world where days pass in an instant.' },
  { id: 'kamui_long', name: 'Kamui (long-range)', rarity: 'legendary', source: 'manga', mods: 'st+14 nin+6', desc: 'Warps distant targets into the Kamui dimension (Kakashi’s eye).' },
  { id: 'kamui_short', name: 'Kamui (intangibility)', rarity: 'legendary', source: 'manga', mods: 'st+14 dur+8', desc: 'Phases the user’s body into another dimension (Obito’s eye).' },
  { id: 'kagutsuchi', name: 'Blaze Release: Kagutsuchi', rarity: 'epic', source: 'manga', mods: 'fire+10 cre+4', desc: 'Shapes Amaterasu’s black flames into weapons and barriers.' },
  { id: 'kotoamatsukami', name: 'Kotoamatsukami', rarity: 'mythical', source: 'manga', mods: 'gen+16 yin+10', desc: 'The ultimate genjutsu: rewrites a target’s will without them noticing. Usable only about once a decade.' },
  { id: 'futsunushi', name: 'Futsunushi: Severing Gaze', rarity: 'epic', source: 'original', mods: 'nin+8 prec+6', desc: 'Original. Severs a technique’s chakra mid-cast, dissolving it.' },
  { id: 'takemikazuchi', name: 'Takemikazuchi: Thunder Gaze', rarity: 'epic', source: 'original', mods: 'lightning+10 out+6', desc: 'Original. Lightning strikes wherever the user focuses.' },
  { id: 'okuninushi', name: 'Ōkuninushi: Two-Second Fate', rarity: 'legendary', source: 'original', mods: 'biq+10 refl+8', desc: 'Original. Sees two seconds into the future with perfect clarity.' },
  { id: 'uzume', name: 'Ame-no-Uzume: Dancing Mirage', rarity: 'epic', source: 'original', mods: 'gen+8 tac+6', desc: 'Original. Creates tangible illusory duplicates for a few seconds.' },
  { id: 'kuraokami', name: 'Kuraokami: Rain of Sorrow', rarity: 'rare', source: 'original', mods: 'water+8 gen+4', desc: 'Original. A genjutsu rain that saps the will to fight.' },
  { id: 'sarutahiko', name: 'Sarutahiko: Path Seal', rarity: 'epic', source: 'original', mods: 'fuin+8 tac+4', desc: 'Original. Seals the path a target is about to take, freezing them mid-step.' },
  { id: 'amenominakanushi', name: 'Amenominakanushi: Stillness', rarity: 'legendary', source: 'original', mods: 'gen+10 st+6', desc: 'Original. The target perceives time as stopped for a heartbeat.' },
];

export const SUSANOO: { id: string; label: string; rarity: Rarity; mods: string; pow: number; desc: string }[] = [
  { id: 'none', label: 'No Susanoo manifested', rarity: 'common', mods: '', pow: 0, desc: 'Susanoo has not yet manifested.' },
  { id: 'ribcage', label: 'Ribcage Susanoo', rarity: 'rare', mods: 'dur+6', pow: 4, desc: 'A skeletal ribcage of chakra that blocks attacks.' },
  { id: 'skeletal', label: 'Skeletal Susanoo', rarity: 'epic', mods: 'dur+8 str+4', pow: 6, desc: 'A full skeleton with arms that strike.' },
  { id: 'humanoid', label: 'Humanoid Susanoo', rarity: 'epic', mods: 'dur+10 str+6 nin+4', pow: 8, desc: 'Muscle and skin form over the skeleton, wielding weapons.' },
  { id: 'armoured', label: 'Armoured Susanoo', rarity: 'legendary', mods: 'dur+12 str+8 nin+6', pow: 11, desc: 'An armoured warrior with legendary weapons (Totsuka Blade, Yata Mirror in Itachi’s case).' },
  { id: 'perfect', label: 'Perfect Susanoo', rarity: 'mythical', mods: 'dur+14 str+10 nin+10 out+8', pow: 16, desc: 'A giant winged warrior able to slice mountains. Normally requires the Eternal Mangekyō or Rinnegan.' },
];

// ---------- Byakugan variants ----------
export const BYAKUGAN_TYPES: { id: string; label: string; rarity: Rarity; mods: string; pow: number; desc: string; range: [number, number]; blind: number }[] = [
  { id: 'normal', label: 'Normal Byakugan', rarity: 'common', mods: '', pow: 0, desc: 'Standard Hyūga sight.', range: [80, 500], blind: 1 },
  { id: 'advanced', label: 'Advanced Byakugan', rarity: 'uncommon', mods: 'per+4 sens+4', pow: 2, desc: 'Clearer, longer-ranged and more detailed.', range: [400, 1500], blind: 0.9 },
  { id: 'range', label: 'Exceptional range', rarity: 'rare', mods: 'per+6 sens+8', pow: 3, desc: 'Sees for kilometres.', range: [2000, 10000], blind: 0.8 },
  { id: 'perception', label: 'Exceptional perception', rarity: 'rare', mods: 'per+8 refl+6 biq+4', pow: 3, desc: 'Notices minute movements and chakra shifts.', range: [300, 1000], blind: 0.5 },
  { id: 'pathway', label: 'Advanced chakra pathway vision', rarity: 'epic', mods: 'prec+10 med+4 tai+4', pow: 4, desc: 'Sees every one of the 361 tenketsu in perfect detail.', range: [300, 900], blind: 0.6 },
  { id: 'gentle', label: 'Exceptional Gentle Fist talent', rarity: 'epic', mods: 'tai+10 prec+8', pow: 5, desc: 'Eyes and hands in perfect harmony: a natural Gentle Fist prodigy.', range: [300, 900], blind: 0.8 },
  { id: 'otsutsuki', label: 'Ōtsutsuki-grade Byakugan', rarity: 'legendary', mods: 'per+12 sens+10 nin+6', pow: 9, desc: 'The original celestial Byakugan: vast range and no blind spot.', range: [20000, 80000], blind: 0 },
];

// ---------- Eye-specific special abilities ----------
export const EYE_SPECIALS: Record<string, DojutsuAbility[]> = {
  sharingan: [
    { id: 'sh_sight', name: 'Chakra-colour sight', rarity: 'common', source: 'manga', mods: 'per+6 sens+4', desc: 'Sees chakra as colour, spotting clones and illusions.' },
    { id: 'sh_predict', name: 'Predictive vision', rarity: 'uncommon', source: 'manga', mods: 'biq+6 refl+6', desc: 'Reads muscle movement to predict the next attack.' },
    { id: 'sh_hypno', name: 'Hypnotic gaze', rarity: 'uncommon', source: 'manga', mods: 'gen+8', desc: 'Casts genjutsu through eye contact.' },
    { id: 'sh_copy', name: 'Perfect copy', rarity: 'rare', source: 'manga', mods: 'nin+6 tai+4 learn+6', desc: 'Copies observed techniques after a single viewing.' },
    { id: 'sh_reflect', name: 'Genjutsu reversal', rarity: 'rare', source: 'manga', mods: 'gres+10 gen+4', desc: 'Turns an enemy’s genjutsu back on them.' },
    { id: 'sh_mirror', name: 'Mirror Heaven and Earth Change', rarity: 'rare', source: 'anime', mods: 'gen+6 gres+6', desc: 'Reflects a technique back at its caster (anime).' },
    { id: 'sh_izanagi', name: 'Izanagi', rarity: 'epic', source: 'manga', mods: 'forb+10 gen+4', desc: 'Rewrites reality for a moment, turning death into illusion. Permanently blinds the eye used.' },
    { id: 'sh_izanami', name: 'Izanami', rarity: 'epic', source: 'manga', mods: 'forb+8 gen+6', desc: 'Traps a target in a loop until they accept fate. Costs the eye.' },
  ],
  byakugan: [
    { id: 'by_xray', name: 'Telescopic X-ray focus', rarity: 'uncommon', source: 'manga', mods: 'per+6 sens+4', desc: 'Zooms through walls at great distance.' },
    { id: 'by_vacuum', name: 'Eight Trigrams Vacuum Palm', rarity: 'uncommon', source: 'manga', mods: 'tai+4 out+4', desc: 'A palm strike of compressed air.' },
    { id: 'by_rotation', name: 'Eight Trigrams Palm Rotation', rarity: 'rare', source: 'manga', mods: 'dur+6 tai+4', desc: 'A spinning dome of chakra that repels everything.' },
    { id: 'by_64', name: 'Eight Trigrams Sixty-Four Palms', rarity: 'rare', source: 'manga', mods: 'tai+8 prec+6', desc: 'Seals 64 tenketsu in a flurry.' },
    { id: 'by_protect', name: 'Protection of the Eight Trigrams 64 Palms', rarity: 'rare', source: 'manga', mods: 'dur+4 prec+6', desc: 'A defensive web of chakra blades.' },
    { id: 'by_seal', name: 'Tenketsu seal strike', rarity: 'rare', source: 'manga', mods: 'prec+8', desc: 'Shuts down an opponent’s chakra at will.' },
    { id: 'by_lions', name: 'Gentle Step Twin Lion Fists', rarity: 'epic', source: 'manga', mods: 'tai+8 out+6', desc: 'Lion-shaped chakra fists that absorb enemy chakra.' },
  ],
  rinnegan: [
    { id: 'rin_deva', name: 'Deva Path: Shinra Tensei and Banshō Ten’in', rarity: 'legendary', source: 'manga', mods: 'nin+10 out+6', desc: 'Repulses or attracts everything around the user.' },
    { id: 'rin_asura', name: 'Asura Path', rarity: 'epic', source: 'manga', mods: 'dur+6 buki+6', desc: 'Mechanised body with missiles and blades.' },
    { id: 'rin_human', name: 'Human Path', rarity: 'epic', source: 'manga', mods: 'forb+8', desc: 'Reads minds by tearing out souls.' },
    { id: 'rin_animal', name: 'Animal Path', rarity: 'epic', source: 'manga', mods: 'summ+12', desc: 'Summons many creatures at once.' },
    { id: 'rin_preta', name: 'Preta Path', rarity: 'epic', source: 'manga', mods: 'res+6 dur+4', desc: 'Absorbs any chakra-based technique.' },
    { id: 'rin_naraka', name: 'Naraka Path', rarity: 'epic', source: 'manga', mods: 'med+8', desc: 'The King of Hell interrogates and restores.' },
    { id: 'rin_outer', name: 'Outer Path: Samsara of Heavenly Life', rarity: 'mythical', source: 'manga', mods: 'forb+12 med+8', desc: 'Revives the dead at the cost of the user’s life.' },
    { id: 'rin_chibaku', name: 'Chibaku Tensei', rarity: 'mythical', source: 'manga', mods: 'nin+10 out+8', desc: 'Creates a gravitational core that pulls in the land itself.' },
    { id: 'rin_ame', name: 'Amenotejikara', rarity: 'legendary', source: 'manga', mods: 'st+12 spd+6', desc: 'Instantly swaps the positions of objects in range.' },
    { id: 'rin_limbo', name: 'Limbo: Border Jail', rarity: 'legendary', source: 'manga', mods: 'nin+8 tai+6', desc: 'Invisible shadows in the world of Limbo fight alongside the user.' },
  ],
  tenseigan: [
    { id: 'ten_gravity', name: 'Attraction and repulsion force', rarity: 'legendary', source: 'film', mods: 'nin+8', desc: 'Pulls and pushes with gravity.' },
    { id: 'ten_wheel', name: 'Golden Wheel Rebirth Explosion', rarity: 'mythical', source: 'film', mods: 'nin+12 out+8', desc: 'A gravitational explosion that levels the area.' },
    { id: 'ten_mode', name: 'Tenseigan Chakra Mode', rarity: 'mythical', source: 'film', mods: 'spd+10 dur+8 nin+8', desc: 'A cloak of Tenseigan chakra.' },
    { id: 'ten_tsb', name: 'Truth-Seeking Balls', rarity: 'mythical', source: 'film', mods: 'nin+10 dur+6', desc: 'Orbs that disintegrate nearly anything.' },
  ],
  rinne_sharingan: [
    { id: 'rs_yomotsu', name: 'Yomotsu Hirasaka', rarity: 'mythical', source: 'manga', mods: 'st+12', desc: 'Portals between dimensions.' },
    { id: 'rs_ash', name: 'All-Killing Ash Bones', rarity: 'mythical', source: 'manga', mods: 'forb+12 tai+8', desc: 'Bones that disintegrate whatever they pierce.' },
    { id: 'rs_amenominaka', name: 'Amenominaka', rarity: 'divine', source: 'manga', mods: 'st+16', desc: 'Shifts the battlefield between entire dimensions.' },
    { id: 'rs_infinite', name: 'Infinite Tsukuyomi', rarity: 'divine', source: 'manga', mods: 'gen+16 yin+10', desc: 'Traps the whole world in a dream (requires the Moon).' },
  ],
  ketsuryugan: [
    { id: 'ke_sense', name: 'Iron sense', rarity: 'uncommon', source: 'original', mods: 'sens+6', desc: 'Original. Senses iron in a target’s blood.' },
    { id: 'ke_iron', name: 'Blood-iron control', rarity: 'rare', source: 'anime', mods: 'nin+8', desc: 'Pulls the iron from blood into spikes.' },
    { id: 'ke_dragon', name: 'Blood Dragon genjutsu', rarity: 'epic', source: 'anime', mods: 'gen+10', desc: 'A lethal illusion that makes the body bleed.' },
  ],
  jogan: [
    { id: 'jo_barrier', name: 'Barrier sight', rarity: 'epic', source: 'boruto', mods: 'bar+8 per+4', desc: 'Sees and passes barriers.' },
    { id: 'jo_flow', name: 'Chakra-flow disruption', rarity: 'epic', source: 'boruto', mods: 'tai+6 prec+6', desc: 'Strikes break the flow of chakra.' },
    { id: 'jo_dimension', name: 'Dimension sight', rarity: 'legendary', source: 'boruto', mods: 'st+8 sens+8', desc: 'Perceives other dimensions and Ōtsutsuki chakra.' },
  ],
  senrigan: [
    { id: 'se_far', name: 'Far sight', rarity: 'legendary', source: 'boruto', mods: 'strat+8 per+8', desc: 'Observes distant events.' },
    { id: 'se_hind', name: 'Hindsight', rarity: 'epic', source: 'original', mods: 'int+6', desc: 'Original. Glimpses a place’s recent past.' },
  ],
  isshiki: [
    { id: 'is_sukuna', name: 'Sukunahikona', rarity: 'divine', source: 'boruto', mods: 'st+10 nin+8', desc: 'Shrinks objects and restores their size at will.' },
    { id: 'is_daikoku', name: 'Daikokuten', rarity: 'divine', source: 'boruto', mods: 'st+12 dur+6', desc: 'Summons cubes and objects from a space where time is frozen.' },
  ],
  other: [
    { id: 'ot_focus', name: 'Deep focus', rarity: 'common', source: 'original', mods: 'per+4', desc: 'Original. A trance of total concentration.' },
    { id: 'ot_glare', name: 'Paralysing glare', rarity: 'rare', source: 'original', mods: 'gen+6', desc: 'Original. A stare that freezes the weak-willed.' },
    { id: 'ot_overdrive', name: 'Ocular overdrive', rarity: 'epic', source: 'original', mods: 'per+8 refl+6', desc: 'Original. Pushes the eye past its limit for a few seconds.' },
  ],
};

// ---------- Transplant tables ----------
export const DONORS: Record<string, { id: string; label: string; rarity: Rarity; clan: string; mods: string; desc: string; pow?: number }[]> = {
  sharingan: [
    { id: 'teammate', label: 'Fallen Uchiha teammate (a parting gift)', rarity: 'rare', clan: 'uchiha', mods: 'will+6 loyal+4', desc: 'Given freely by a dying friend, as Obito gave Kakashi.' },
    { id: 'massacre', label: 'Uchiha massacre victim (harvested)', rarity: 'uncommon', clan: 'uchiha', mods: 'emo-4', desc: 'One of the eyes collected after the massacre.' },
    { id: 'war', label: 'Uchiha soldier fallen in war', rarity: 'uncommon', clan: 'uchiha', mods: '', desc: 'Taken from a battlefield corpse.' },
    { id: 'grave', label: 'Eye stolen from an Uchiha grave', rarity: 'uncommon', clan: 'uchiha', mods: 'kind-2', desc: 'Graverobbed from the clan cemetery.' },
    { id: 'clone', label: 'Clone-grown Uchiha eye', rarity: 'rare', clan: 'uchiha', mods: 'aiq+2', desc: 'Grown from Uchiha cells in a laboratory.' },
    { id: 'elite', label: 'Elite Uchiha prodigy', rarity: 'epic', clan: 'uchiha', mods: 'gen+4 biq+4', desc: 'The eye of a celebrated genius.', pow: 3 },
    { id: 'legend', label: 'A legendary Uchiha’s eye', rarity: 'legendary', clan: 'uchiha', mods: 'gen+6 biq+6', desc: 'An eye from one of the clan’s legends.', pow: 6 },
  ],
  byakugan: [
    { id: 'main', label: 'Main House Hyūga (unsealed eye)', rarity: 'rare', clan: 'hyuga', mods: '', desc: 'Main House eyes carry no seal, so they survive their owner.' },
    { id: 'kumo', label: 'Hyūga eye smuggled by Kumogakure', rarity: 'rare', clan: 'hyuga', mods: '', desc: 'From the Cloud’s long-running attempts to gain the Byakugan.' },
    { id: 'branch', label: 'Branch House eye that escaped the seal', rarity: 'epic', clan: 'hyuga', mods: '', desc: 'An anomaly: the Caged Bird Seal should have destroyed it.' },
    { id: 'battle', label: 'Hyūga shinobi killed in battle', rarity: 'uncommon', clan: 'hyuga', mods: '', desc: 'Taken in war, like Ao’s Byakugan.' },
    { id: 'otsutsuki', label: 'Ōtsutsuki remains', rarity: 'legendary', clan: 'otsutsuki', mods: 'per+6', desc: 'Harvested from a fallen celestial being.', pow: 6 },
  ],
  rinnegan: [
    { id: 'madara', label: 'Madara Uchiha’s legacy', rarity: 'mythical', clan: 'uchiha', mods: 'nin+4', desc: 'Like Nagato, given Madara’s Rinnegan in secret.', pow: 4 },
    { id: 'otsutsuki', label: 'Ōtsutsuki remains', rarity: 'divine', clan: 'otsutsuki', mods: 'nin+6', desc: 'A Rinnegan harvested from a celestial being.', pow: 6 },
  ],
  other: [
    { id: 'clan', label: 'Member of the eye’s home clan', rarity: 'uncommon', clan: 'any', mods: '', desc: 'Taken from a clan member.' },
    { id: 'lab', label: 'Laboratory specimen', rarity: 'rare', clan: 'any', mods: 'aiq+2', desc: 'A preserved specimen from a research lab.' },
    { id: 'black', label: 'Black-market purchase', rarity: 'uncommon', clan: 'any', mods: 'kind-2', desc: 'Bought with no questions asked.' },
  ],
};

export const EYE_CONDITIONS: { id: string; label: string; rarity: Rarity; mods: string; desc: string; mult: number }[] = [
  { id: 'pristine', label: 'Pristine', rarity: 'rare', mods: 'per+3', desc: 'Perfectly preserved, as if never used.', mult: 1.1 },
  { id: 'healthy', label: 'Healthy', rarity: 'common', mods: '', desc: 'In good working order.', mult: 1 },
  { id: 'strained', label: 'Strained', rarity: 'common', mods: 'eff-3', desc: 'Overused by its previous owner.', mult: 0.9 },
  { id: 'damaged', label: 'Damaged (partial vision)', rarity: 'uncommon', mods: 'per-4', desc: 'Scarred; parts of the visual field are dark.', mult: 0.8 },
  { id: 'degrading', label: 'Degrading', rarity: 'uncommon', mods: 'per-3 eff-4', desc: 'Slowly failing; it will not last forever.', mult: 0.75 },
  { id: 'jar', label: 'Preserved in a sealing jar for decades', rarity: 'rare', mods: '', desc: 'Kept in a sealed jar, like Danzō’s collection.', mult: 0.95 },
  { id: 'enhanced', label: 'Medically enhanced', rarity: 'epic', mods: 'per+5 eff+3', desc: 'Strengthened by a master medic before implantation.', mult: 1.15 },
];

export const EYE_COMPAT: { id: string; label: string; rarity: Rarity; mods: string; desc: string; mult: number }[] = [
  { id: 'rejected', label: 'Rejected: chronic inflammation', rarity: 'rare', mods: 'vit-6 eff-6 per-4', desc: 'The body fights the eye. Constant pain and medical care.', mult: 0.6 },
  { id: 'poor', label: 'Poor compatibility', rarity: 'uncommon', mods: 'eff-5 stam-3', desc: 'Usable, but the eye drains the body quickly.', mult: 0.75 },
  { id: 'partial', label: 'Partial compatibility', rarity: 'common', mods: 'eff-3', desc: 'Works, with noticeable strain.', mult: 0.85 },
  { id: 'good', label: 'Good compatibility', rarity: 'common', mods: '', desc: 'The eye settles in well.', mult: 1 },
  { id: 'excellent', label: 'Excellent compatibility', rarity: 'rare', mods: 'eff+3', desc: 'Close tissue match.', mult: 1.08 },
  { id: 'perfect', label: 'Perfect cellular harmony', rarity: 'epic', mods: 'eff+5 per+3', desc: 'As if born with it.', mult: 1.15 },
];

export const TRANSPLANT_RESULTS: { id: string; label: string; rarity: Rarity; mods: string; desc: string; mult: number }[] = [
  { id: 'severe', label: 'Severe complications', rarity: 'rare', mods: 'vit-6 per-4 eff-4', desc: 'Nerve damage and lasting pain.', mult: 0.7 },
  { id: 'partial', label: 'Partial success', rarity: 'uncommon', mods: 'per-2 eff-2', desc: 'The eye works, but not fully.', mult: 0.85 },
  { id: 'success', label: 'Success', rarity: 'common', mods: '', desc: 'A clean transplant.', mult: 1 },
  { id: 'flawless', label: 'Flawless (master surgeon)', rarity: 'rare', mods: 'per+3 eff+2', desc: 'Performed by a legendary medic.', mult: 1.1 },
];

export const EYE_MASTERY: { id: string; label: string; rarity: Rarity; mods: string; mult: number; value: number; desc: string }[] = [
  { id: 'unstable', label: 'Unstable', rarity: 'common', mods: 'eff-4 emo-2', mult: 0.65, value: 15, desc: 'Activates involuntarily and drains chakra.' },
  { id: 'novice', label: 'Novice', rarity: 'common', mods: '', mult: 0.8, value: 30, desc: 'Basic use only.' },
  { id: 'competent', label: 'Competent', rarity: 'uncommon', mods: 'per+2', mult: 0.92, value: 50, desc: 'Reliable in battle.' },
  { id: 'skilled', label: 'Skilled', rarity: 'rare', mods: 'per+3 eff+2', mult: 1, value: 68, desc: 'Fluent, efficient use.' },
  { id: 'master', label: 'Master', rarity: 'epic', mods: 'per+5 eff+4 biq+3', mult: 1.08, value: 85, desc: 'Complete command of its powers.' },
  { id: 'perfect', label: 'Transcendent', rarity: 'legendary', mods: 'per+7 eff+6 biq+5', mult: 1.15, value: 97, desc: 'Uses the eye as naturally as breathing, beyond its known limits.' },
];

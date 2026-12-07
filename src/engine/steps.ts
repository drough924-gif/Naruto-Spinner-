// Every wheel in the generator: when it appears, what it contains and how lore shapes its odds.
import type { Mod, Nature, Option, Rarity, RollItem, Source } from './types';
import { m } from './stats';
import { W } from './rarity';
import { irange, pickWeighted, type Rng } from './rng';
import { Ctx } from './ctx';
import { ERAS, ERA_BY_ID } from '../data/eras';
import { CLANS, type Clan } from '../data/clans';
import { VILLAGES, COUNTRIES, COUNTRY_BY_ID } from '../data/villages';
import {
  GENDERS, PERSONALITIES, MOTIVATIONS, FEATURES, GENETIC_HERITAGE, PURITY, PURITY_MULT, MUTATIONS, EXPERIMENTS,
  CLAN_STATUS, CIVILIAN_STATUS, type Entry,
} from '../data/identity';
import { AGE_BRACKETS, RANKS, TALENTS } from '../data/ranks';
import { KEKKEI_GENKAI } from '../data/kekkeiGenkai';
import {
  DOJUTSU, METHOD_INFO, SHARINGAN_STAGES, MS_ABILITIES, SUSANOO, BYAKUGAN_TYPES, EYE_SPECIALS, DONORS, EYE_CONDITIONS,
  EYE_COMPAT, TRANSPLANT_RESULTS, EYE_MASTERY, type Method,
} from '../data/dojutsu';
import { FIGHTING_STYLES, TAIJUTSU_STYLES, WEAPONS, WEAPON_QUALITY, GEAR } from '../data/combat';
import { TRAITS, FLAWS } from '../data/traits';
import { SUMMONS, SUMMON_BONDS, TRAINERS, TRAINER_BONDS } from '../data/allies';
import { SAGE_MODES, TAILED_BEASTS, BEAST_BONDS } from '../data/powers';
import { BONDS, REPUTATIONS, ACHIEVEMENTS } from '../data/social';

// ── helpers ────────────────────────────────────────────────────────────────
const modCache = new Map<string, Mod[]>();
export function mm(spec: string | undefined): Mod[] {
  if (!spec) return [];
  let v = modCache.get(spec);
  if (!v) {
    v = m(spec);
    modCache.set(spec, v);
  }
  return v;
}

const O = (id: string, label: string, rarity: Rarity, weight: number, mods: string, extra: Partial<Option> = {}): Option => ({
  id,
  label,
  rarity,
  weight: Math.max(0, weight),
  mods: mm(mods),
  ...extra,
});

/** Zero the lore weight but keep the slice as a possible flagged exception. */
function ex(o: Option, exWeight: number, text: string): Option {
  return { ...o, weight: 0, exWeight, exception: text };
}

const fromEntry = (e: Entry, w = e.w ?? W(e.rarity)) => O(e.id, e.label, e.rarity, w, e.mods, { desc: e.desc, source: e.source });

export type PhaseId = 'origins' | 'genetics' | 'identity' | 'rank' | 'kg' | 'eyes' | 'combat' | 'traits' | 'allies' | 'power' | 'life';
export const PHASES: { id: PhaseId; label: string }[] = [
  { id: 'origins', label: 'Origins' },
  { id: 'genetics', label: 'Bloodline & genetics' },
  { id: 'identity', label: 'Identity' },
  { id: 'rank', label: 'Rank & chakra' },
  { id: 'kg', label: 'Kekkei genkai' },
  { id: 'eyes', label: 'Dōjutsu' },
  { id: 'combat', label: 'Combat' },
  { id: 'traits', label: 'Special traits' },
  { id: 'allies', label: 'Mentors & summons' },
  { id: 'power', label: 'Sage Mode & tailed beast' },
  { id: 'life', label: 'Life & reputation' },
];

export interface StepDef {
  id: string;
  phase: PhaseId;
  title: string;
  desc: string;
  kind: 'wheel' | 'multi';
  /** Counts toward the rare-result dampening budget. */
  power?: boolean;
  when?: (c: Ctx) => boolean;
  options?: (c: Ctx) => Option[];
  rolls?: (c: Ctx) => RollItem[];
  extra?: (c: Ctx, o: Option, rng: Rng) => Record<string, any>;
  note?: (c: Ctx) => string | undefined;
}

export const NATURES: Nature[] = ['fire', 'wind', 'lightning', 'earth', 'water', 'yin', 'yang'];
export const NATURE_INFO: Record<Nature, { label: string; color: string; strong?: Nature; weak?: Nature; rarity: Rarity }> = {
  fire: { label: 'Fire', color: '#ff6a3d', strong: 'wind', weak: 'water', rarity: 'common' },
  wind: { label: 'Wind', color: '#7fe0b0', strong: 'lightning', weak: 'fire', rarity: 'common' },
  lightning: { label: 'Lightning', color: '#ffe066', strong: 'earth', weak: 'wind', rarity: 'common' },
  earth: { label: 'Earth', color: '#c08a4a', strong: 'water', weak: 'lightning', rarity: 'common' },
  water: { label: 'Water', color: '#4fb3ff', strong: 'fire', weak: 'earth', rarity: 'common' },
  yin: { label: 'Yin', color: '#9a7bff', rarity: 'rare' },
  yang: { label: 'Yang', color: '#ffd9a0', rarity: 'rare' },
};
const BASIC: Nature[] = ['fire', 'wind', 'lightning', 'earth', 'water'];

export function natureWeight(c: Ctx, n: Nature): number {
  const cn = (c.clan.natures as any)[n] ?? 0;
  const cn2 = ((c.clan2?.natures as any)?.[n] ?? 0) * 0.5;
  const vn = (c.village.natures as any)[n] ?? 0;
  if (n === 'yin' || n === 'yang') return 2.5 + 6 * (cn + cn2) + 2 * vn;
  return 10 + 7 * (cn + cn2) + 3 * vn;
}

function natureOption(c: Ctx, n: Nature, w: number): Option {
  const info = NATURE_INFO[n];
  const desc = info.strong ? `Strong against ${NATURE_INFO[info.strong].label}, weak against ${NATURE_INFO[info.weak!].label}.` : n === 'yin' ? 'Spiritual energy: imagination, genjutsu and shadow techniques.' : 'Physical energy: vitality, growth and body enlargement.';
  return O(n, `${info.label} Release`, info.rarity, w, `${n}+14`, { desc, power: n === 'yin' || n === 'yang' });
}

export const CHAKRA_QUALITY: { id: string; label: string; rarity: Rarity; mods: string; desc: string }[] = [
  { id: 'feeble', label: 'Feeble reserves', rarity: 'uncommon', mods: 'res-14 stam-6 ctl+6', desc: 'Tiny reserves, but easy to control precisely.' },
  { id: 'below', label: 'Below-average reserves', rarity: 'common', mods: 'res-6 stam-2 ctl+3', desc: 'Must ration every technique.' },
  { id: 'average', label: 'Average reserves', rarity: 'common', mods: '', desc: 'Typical for a shinobi of their age.' },
  { id: 'strong', label: 'Strong reserves', rarity: 'uncommon', mods: 'res+6 stam+4', desc: 'Can keep fighting when others tire.' },
  { id: 'vast', label: 'Vast reserves', rarity: 'rare', mods: 'res+12 stam+6 regen+4 ctl-3', desc: 'Far above average, at the cost of fine control.' },
  { id: 'immense', label: 'Immense reserves', rarity: 'epic', mods: 'res+18 stam+8 regen+6 ctl-5', desc: 'Kage-level chakra.' },
  { id: 'monstrous', label: 'Monstrous reserves', rarity: 'legendary', mods: 'res+26 stam+12 regen+8 vit+6 ctl-6', desc: 'Tailed-beast-like chakra, like Kisame or an Uzumaki.' },
  { id: 'bottomless', label: 'Bottomless reserves', rarity: 'mythical', mods: 'res+34 regen+12 stam+14 vit+8 ctl-8', desc: 'Seemingly endless chakra.' },
];

export const NATURE_COUNTS: { id: string; count: number; label: string; rarity: Rarity; mods: string }[] = [
  { id: 'n1', count: 1, label: 'One nature', rarity: 'common', mods: '' },
  { id: 'n2', count: 2, label: 'Two natures', rarity: 'common', mods: 'adapt+2' },
  { id: 'n3', count: 3, label: 'Three natures', rarity: 'uncommon', mods: 'adapt+4 nin+2' },
  { id: 'n4', count: 4, label: 'Four natures', rarity: 'rare', mods: 'adapt+6 nin+4 ctl+2' },
  { id: 'n5', count: 5, label: 'All five basic natures', rarity: 'epic', mods: 'adapt+8 nin+6 ctl+3' },
  { id: 'n7', count: 7, label: 'All five, plus Yin and Yang', rarity: 'legendary', mods: 'adapt+10 nin+8 yin+10 yang+10' },
];

export const KG_MASTERY = [
  { id: 'awakening', label: 'Barely awakened', rarity: 'common' as Rarity, mods: 'eff-4', mult: 0.45, value: 12, desc: 'Flashes of power they cannot yet call on.' },
  { id: 'novice', label: 'Novice', rarity: 'common' as Rarity, mods: '', mult: 0.65, value: 30, desc: 'Basic techniques only.' },
  { id: 'competent', label: 'Competent', rarity: 'uncommon' as Rarity, mods: 'nin+2', mult: 0.82, value: 50, desc: 'Reliable in battle.' },
  { id: 'skilled', label: 'Skilled', rarity: 'rare' as Rarity, mods: 'nin+3 eff+2', mult: 0.95, value: 68, desc: 'Fluent, creative use.' },
  { id: 'master', label: 'Master', rarity: 'epic' as Rarity, mods: 'nin+5 eff+4 cre+3', mult: 1.06, value: 85, desc: 'Signature techniques known across nations.' },
  { id: 'perfect', label: 'Transcendent', rarity: 'legendary' as Rarity, mods: 'nin+7 eff+6 cre+5', mult: 1.15, value: 97, desc: 'Redefines what the bloodline can do.' },
];

export const EYE_COUNTS = [
  { id: 'one', label: 'One eye', rarity: 'common' as Rarity, mods: '', mult: 0.7, desc: 'A single implanted eye: less power, half the strain.' },
  { id: 'both', label: 'Both eyes', rarity: 'rare' as Rarity, mods: 'per+3', mult: 1, desc: 'A full pair: complete power and double the drain.' },
  { id: 'arm', label: 'Arm embedded with many eyes', rarity: 'legendary' as Rarity, mods: 'forb+6 vit-4', mult: 0.85, desc: 'Like Danzō: a grafted arm studded with Sharingan, each one a single use of Izanagi.' },
];

export const EYE_EVOLUTIONS: { id: string; label: string; rarity: Rarity; mods: string; desc: string; target?: string; source: Source }[] = [
  { id: 'stable', label: 'Stable: no further evolution', rarity: 'common', mods: '', desc: 'The eye has reached its natural limit.', source: 'mixed' },
  { id: 'deepen', label: 'Deepening power', rarity: 'uncommon', mods: 'per+3', desc: 'The eye keeps sharpening with use and training.', source: 'mixed', target: 'mastery' },
  { id: 'sharingan_mature', label: 'Potential: mature tomoe', rarity: 'uncommon', mods: 'pot+2', desc: 'More tomoe will awaken with battle experience.', source: 'manga', target: 't3' },
  { id: 'ms_potential', label: 'Potential: Mangekyō Sharingan', rarity: 'epic', mods: 'pot+4', desc: 'The trauma of a deep loss could awaken the Mangekyō.', source: 'manga', target: 'ms' },
  { id: 'ems_potential', label: 'Potential: Eternal Mangekyō', rarity: 'legendary', mods: 'pot+6', desc: 'Requires transplanting a blood relative’s Mangekyō.', source: 'manga', target: 'ems' },
  { id: 'rinnegan_potential', label: 'Potential: Rinnegan', rarity: 'mythical', mods: 'pot+8', desc: 'Requires Indra’s and Asura’s chakra in one body.', source: 'manga', target: 'rinnegan' },
  { id: 'tenseigan_potential', label: 'Potential: Tenseigan', rarity: 'mythical', mods: 'pot+8', desc: 'Requires Hamura’s chakra fused with a Byakugan (film canon).', source: 'film', target: 'tenseigan' },
  { id: 'rinne_potential', label: 'Potential: Rinne Sharingan', rarity: 'divine', mods: 'pot+10', desc: 'Requires the Ten-Tails’ power.', source: 'manga', target: 'rinne_sharingan' },
  { id: 'hidden_stage', label: 'Hidden higher stage (original)', rarity: 'legendary', mods: 'pot+6', desc: 'Original: an undocumented next stage of this eye.', source: 'original', target: 'mastery' },
];

const SEVEN_SWORDS = ['samehada', 'kubikiribocho', 'kiba', 'hiramekarei', 'shibuki', 'nuibari', 'kabutowari'];
const SWORDS = ['katana', 'tanto', 'twin', 'white_sabre', 'kusanagi', ...SEVEN_SWORDS, 'shichiseiken'];

function eraHas(eras: Partial<Record<string, number>> | undefined, era: string): number {
  if (!eras) return 1;
  return eras[era] ?? 0;
}

const isEyeKey = (c: Ctx): string => {
  const e = c.eye;
  if (!e) return 'other';
  if (e.family === 'sharingan') return 'sharingan';
  if (e.family === 'byakugan') return 'byakugan';
  if (e.id === 'rinne_sharingan') return 'rinne_sharingan';
  if (e.family === 'rinnegan') return 'rinnegan';
  if (e.family === 'tenseigan') return 'tenseigan';
  return EYE_SPECIALS[e.id] ? e.id : 'other';
};

// ── the steps ──────────────────────────────────────────────────────────────
export const STEPS: StepDef[] = [
  // ORIGINS
  {
    id: 'era',
    phase: 'origins',
    title: 'Era',
    desc: 'When in history the shinobi lives. The era filters clans, villages, trainers, tailed beasts and events.',
    kind: 'wheel',
    options: () => ERAS.map((e) => O(e.id, e.name, e.rarity, e.weight, e.mods, { desc: e.desc, source: 'manga' })),
  },
  {
    id: 'clan',
    phase: 'origins',
    title: 'Clan',
    desc: 'The bloodline the character is born into. Each clan has its own rarity, history, techniques and genetics.',
    kind: 'wheel',
    options: (c) =>
      CLANS.map((cl) => {
        const base = cl.weight ?? W(cl.rarity);
        const ew = cl.eras ? cl.eras[c.era] ?? 1 : 1;
        const o = O(cl.id, cl.name, cl.rarity, base * ew, cl.mods, { desc: `${cl.status}. ${cl.reputation}.`, source: cl.source, tags: cl.original ? ['original'] : undefined });
        if (ew === 0) return ex(o, base * 0.02, `The ${cl.name} clan does not exist in the ${ERA_BY_ID[c.era].short} era.`);
        return o;
      }),
  },
  {
    id: 'clanStatus',
    phase: 'origins',
    title: 'Family standing',
    desc: 'Where the character stands within their clan or family.',
    kind: 'wheel',
    options: (c) => {
      const civ = c.clan.civilian || c.clan.id === 'unknown';
      if (civ) return CIVILIAN_STATUS.map((e) => fromEntry(e));
      const nearlyGone =
        (c.clan.id === 'uchiha' && ['part1', 'shippuden', 'boruto'].includes(c.era)) ||
        (c.clan.id === 'kaguya' && c.era !== 'warring' && c.era !== 'founding') ||
        (c.clan.id === 'uzumaki' && c.era !== 'warring' && c.era !== 'founding');
      return CLAN_STATUS.map((e) => {
        let w = W(e.rarity);
        if (e.id === 'last') w *= nearlyGone ? 60 : 0.3;
        if (nearlyGone && e.id !== 'last') w *= 0.4;
        const o = fromEntry(e, w);
        if (c.clan.id === 'hyuga' && e.id === 'branch') o.desc = 'Branch House: bears the Caged Bird Seal, which the Main House can trigger at will and which seals the Byakugan at death.';
        if (c.clan.id === 'hyuga' && e.id === 'branch') o.mods = mm('loyal+4 will+4 conf-3');
        return o;
      });
    },
  },
  {
    id: 'village',
    phase: 'origins',
    title: 'Village',
    desc: 'The hidden village (or territory, in the Warring States) the character belongs to.',
    kind: 'wheel',
    options: (c) =>
      VILLAGES.filter((v) => (v.eras[c.era] ?? 0) > 0 || (v.eras[c.era] === 0 && !v.proto && c.era !== 'warring')).map((v) => {
        const eraW = v.eras[c.era] ?? 0;
        const cv = c.clan.villages[v.id] ?? (v.proto ? c.clan.villages[v.proto] : undefined) ?? 0;
        const o = O(v.id, v.name, v.rarity, cv * eraW, v.mods, { desc: v.reputation, source: v.source });
        if (eraW === 0) return ex(o, 0.15, `${v.short} does not exist in the ${ERA_BY_ID[c.era].short} era.`);
        if (cv === 0) return ex(o, v.weight * 0.02, `No known ${c.clan.name} members lived in ${v.short}.`);
        return o;
      }),
  },
  {
    id: 'country',
    phase: 'origins',
    title: 'Country of origin',
    desc: 'The land the character was born in. Most are born in their village’s country, but not all.',
    kind: 'wheel',
    options: (c) => {
      const home = c.village.country;
      return COUNTRIES.map((k) => {
        const w = home === 'any' ? W(k.rarity) : k.id === home ? 200 : W(k.rarity) * 0.05;
        const label = home !== 'any' && k.id !== home ? `${k.name} (born abroad)` : k.name;
        return O(k.id, label, k.rarity, w, '', { desc: k.desc, source: k.source });
      });
    },
  },

  // GENETICS
  {
    id: 'heritage',
    phase: 'genetics',
    title: 'Genetic heritage',
    desc: 'Who the parents were. Mixed and hybrid lineages roll a second clan; adoption means the blood is not the clan’s.',
    kind: 'wheel',
    options: (c) => {
      const civ = c.clan.civilian;
      const unk = c.clan.id === 'unknown';
      return GENETIC_HERITAGE.map((e) => {
        let w = W(e.rarity);
        if (e.id === 'civilian') w *= civ ? 2.2 : 0.6;
        if (e.id === 'pure') w *= civ ? 0.6 : c.is('clanStatus', 'heir', 'main', 'last') ? 1.8 : 1;
        if (e.id === 'orphan') w *= unk ? 8 : c.is('clanStatus', 'orphanage', 'street') ? 4 : 0.5;
        if (e.id === 'unknown_parent') w *= unk ? 4 : 0.5;
        if (e.id === 'adopted' && civ) w *= 0.4;
        if (e.id === 'hybrid' && civ) w *= 0.2;
        const o = fromEntry(e, w);
        if (civ && e.id === 'pure') o.label = 'Two civilian-born parents';
        if (civ && e.id === 'mixed') o.label = 'One parent from a shinobi clan';
        return o;
      });
    },
  },
  {
    id: 'secondClan',
    phase: 'genetics',
    title: 'Second bloodline',
    desc: 'The other parent’s clan (or, for adopted characters, the birth clan).',
    kind: 'wheel',
    when: (c) => ['mixed', 'hybrid', 'adopted', 'atavism'].includes(c.heritage),
    options: (c) => {
      const ancient = ['otsutsuki', 'hagoromo', 'hamura', 'uchiha', 'senju', 'uzumaki', 'kaguya', 'chinoike', 'hyuga'];
      return CLANS.filter((cl) => cl.id !== c.clan.id && !cl.civilian && cl.id !== 'unknown').map((cl) => {
        const base = cl.weight ?? W(cl.rarity);
        const ew = cl.eras ? cl.eras[c.era] ?? 1 : 1;
        const sameVillage = (cl.villages[c.vkey] ?? 0) > 5 ? 3 : 1;
        let w = base * ew * sameVillage;
        if (c.heritage === 'atavism') w = ancient.includes(cl.id) ? Math.sqrt(W(cl.rarity)) * 4 : 0;
        const o = O(cl.id, cl.name, cl.rarity, w, '', { desc: `${cl.status}.`, source: cl.source, power: true });
        if (w === 0) return ex(o, 0.02, `${cl.name} blood should not appear in this lineage.`);
        return o;
      });
    },
  },
  {
    id: 'purity',
    phase: 'genetics',
    title: 'Bloodline purity',
    desc: 'How strongly the clan’s blood runs. Purity multiplies every inherited ability’s chance.',
    kind: 'wheel',
    when: (c) => !c.clan.civilian,
    options: (c) =>
      PURITY.map((e) => {
        let w = W(e.rarity);
        const pure = c.heritage === 'pure';
        const diluted = ['mixed', 'civilian', 'unknown_parent', 'orphan', 'adopted'].includes(c.heritage);
        if (pure && ['strong', 'pure', 'exceptional'].includes(e.id)) w *= 2.2;
        if (diluted && ['diluted', 'moderate'].includes(e.id)) w *= 2.5;
        if (diluted && ['pure', 'exceptional', 'ancestral'].includes(e.id)) w *= 0.3;
        if (c.heritage === 'atavism' && e.id === 'ancestral') w *= 8;
        const o = fromEntry(e, w);
        o.desc = `${e.desc} Inheritance ×${PURITY_MULT[e.id]}.`;
        return o;
      }),
  },
  {
    id: 'mutation',
    phase: 'genetics',
    title: 'Genetic mutation',
    desc: 'Rare mutations can create abilities the clan never had.',
    kind: 'wheel',
    power: true,
    options: (c) =>
      MUTATIONS.map((e) => {
        let w = e.id === 'none' ? 850 : W(e.rarity) * c.clan.genetics.mutation * (c.clan2 ? 1.3 : 1);
        if (e.id === 'fusion') w *= c.heritage === 'hybrid' ? 12 : c.clan2 ? 2 : 0.1;
        if (e.id === 'atavistic') w *= c.heritage === 'atavism' ? 25 : 1;
        if (e.id === 'recessive') w *= c.clan2 || c.heritage === 'unknown_parent' ? 2 : 1;
        return fromEntry(e, w);
      }),
  },
  {
    id: 'experiment',
    phase: 'genetics',
    title: 'Human experimentation',
    desc: 'Some shinobi are altered by forbidden science: cursed seals, cell grafts, cybernetics.',
    kind: 'wheel',
    power: true,
    options: (c) =>
      EXPERIMENTS.map((e) => {
        const inEra = e.eras.includes(c.era);
        let w = e.id === 'none' ? 1200 : W(e.rarity) * 0.9;
        if (e.id === 'curse_mark' && c.vkey === 'oto') w *= 12;
        if (['hashirama_cells', 'wood_infant'].includes(e.id) && c.vkey === 'konoha') w *= 3;
        if (e.id === 'jiongu' && c.vkey === 'taki') w *= 10;
        if (e.id === 'human_puppet' && c.vkey === 'suna') w *= 6;
        if (['kara_cyborg', 'karma'].includes(e.id) && c.rogue) w *= 4;
        if (e.id === 'uzumaki_ritual' && c.hasClan('uzumaki')) w *= 10;
        if (e.id !== 'none' && c.rogue) w *= 2;
        const o = O(e.id, e.label, e.rarity, w, e.mods, { desc: e.desc, source: e.source, pow: e.pow });
        if (!inEra) return ex(o, W(e.rarity) * 0.01, `${e.label} does not exist in the ${ERA_BY_ID[c.era].short} era.`);
        return o;
      }),
  },
  {
    id: 'clanInheritance',
    phase: 'genetics',
    title: 'Inheritance board',
    desc: 'Every clan ability rolls separately. Purity, heritage and mutations change each chance: being an Uchiha does not guarantee everything an Uchiha can have.',
    kind: 'multi',
    power: true,
    rolls: (c) => {
      const pm = PURITY_MULT[c.id('purity') ?? 'moderate'] ?? 0.7;
      const h = c.heritage;
      const mut = c.mutation;
      const blood = (kind: string) => ['gene', 'kg', 'mutation'].includes(kind);
      const mult = (kind: string, secondary: boolean): number => {
        if (!secondary) {
          if (h === 'adopted') return blood(kind) ? 0.03 : 0.7;
          if (h === 'mixed') return blood(kind) ? 0.75 : 0.9;
          if (h === 'civilian') return blood(kind) ? 0.7 : 0.85;
          if (h === 'unknown_parent') return 0.8;
          if (h === 'orphan') return kind === 'hiden' ? 0.2 : 0.65;
          if (h === 'hybrid') return 0.95;
          return 1;
        }
        if (h === 'adopted') return blood(kind) ? 0.85 : kind === 'hiden' ? 0.08 : 0.6;
        if (h === 'hybrid') return blood(kind) ? 0.85 : 0.5;
        if (h === 'atavism') return blood(kind) ? 0.7 : 0.05;
        return blood(kind) ? 0.5 : 0.35;
      };
      const boost = (kind: string, rarity: Rarity) => {
        let b = 1;
        if (mut === 'recessive' && blood(kind)) b *= 1.5;
        if (mut === 'atavistic' && ['legendary', 'mythical', 'divine'].includes(rarity)) b *= 3;
        if (mut === 'kg_mut' && kind === 'kg') b *= 2;
        if (mut === 'ocular' && kind === 'gene') b *= 1.6;
        return b;
      };
      const items: RollItem[] = [];
      const add = (cl: Clan, secondary: boolean) => {
        const purity = secondary ? Math.min(1, pm) * 0.9 : pm;
        for (const a of cl.abilities) {
          const chance = Math.min(0.98, a.chance * (cl.civilian ? 1 : purity) * mult(a.kind, secondary) * boost(a.kind, a.rarity));
          items.push({ id: (secondary ? '2:' : '') + a.id, label: a.name, rarity: a.rarity, chance, mods: mm(a.mods), desc: a.desc, source: a.source ?? cl.source, kind: a.kind, origin: cl.name });
        }
      };
      add(c.clan, false);
      if (c.clan2) add(c.clan2, true);
      return items;
    },
  },

  // IDENTITY
  {
    id: 'gender',
    phase: 'identity',
    title: 'Gender',
    desc: 'Used for the name and appearance tables.',
    kind: 'wheel',
    options: () => GENDERS.map((e) => fromEntry(e)),
  },
  {
    id: 'age',
    phase: 'identity',
    title: 'Age',
    desc: 'Age shapes physical and mental development, experience and remaining potential.',
    kind: 'wheel',
    options: (c) =>
      AGE_BRACKETS.map((a, i) => {
        let w = a.w;
        if (c.mode === 'growth') w *= [4, 3, 1.2, 0.15, 0.05, 0.02, 0.01, 0.01][i];
        if (c.mode === 'prime') w *= [0.02, 0.05, 0.25, 1.6, 3, 2, 0.5, 0.2][i];
        if (c.era === 'warring') w *= [2.5, 1.5, 1, 1, 0.8, 0.5, 0.35, 0.2][i];
        return O(a.id, a.label, a.rarity, w, a.mods, { desc: a.desc });
      }),
    extra: (c, o, rng) => {
      const a = AGE_BRACKETS.find((x) => x.id === o.id)!;
      return { years: irange(rng, a.min, a.max) };
    },
  },
  {
    id: 'personality',
    phase: 'identity',
    title: 'Personality',
    desc: 'Core temperament. Personality stats affect teamwork, leadership and how bonds form.',
    kind: 'wheel',
    options: (c) =>
      PERSONALITIES.map((e) => {
        let w = W(e.rarity);
        if (e.id === 'lazygenius' && c.hasClan('nara')) w *= 6;
        if (e.id === 'cold' && c.is('clanStatus', 'last')) w *= 6;
        if (e.id === 'stoic' && c.hasClan('aburame')) w *= 3;
        return fromEntry(e, w);
      }),
  },
  {
    id: 'motivation',
    phase: 'identity',
    title: 'Motivation',
    desc: 'What drives them forward.',
    kind: 'wheel',
    options: (c) =>
      MOTIVATIONS.map((e) => {
        let w = W(e.rarity);
        if (c.is('clanStatus', 'last') && ['restore', 'revenge'].includes(e.id)) w *= 6;
        if (c.is('personality', 'cold') && e.id === 'revenge') w *= 5;
        if (c.is('personality', 'protector', 'gentle') && e.id === 'protect') w *= 3;
        if (c.is('personality', 'schemer') && ['power', 'reshape'].includes(e.id)) w *= 3;
        if (c.rogue && e.id === 'serve') w *= 0.05;
        return fromEntry(e, w);
      }),
  },
  {
    id: 'feature',
    phase: 'identity',
    title: 'Distinctive feature',
    desc: 'A detail that makes them recognisable.',
    kind: 'wheel',
    options: () => FEATURES.map((e) => fromEntry(e)),
  },
  {
    id: 'talent',
    phase: 'identity',
    title: 'Natural aptitude',
    desc: 'Innate learning speed and ceiling.',
    kind: 'wheel',
    power: true,
    options: (c) =>
      TALENTS.map((t) => {
        let w = t.w;
        if (c.mode === 'growth' && ['deadlast', 'late', 'hardworker', 'prophecy'].includes(t.id)) w *= 2.5;
        return O(t.id, t.label, t.rarity, w, t.mods, { desc: t.desc });
      }),
  },

  // RANK & CHAKRA
  {
    id: 'rank',
    phase: 'rank',
    title: 'Rank',
    desc: 'Shinobi rank shapes base stats, missions and experience. Exceptions (a genius chūnin at six) are possible but flagged.',
    kind: 'wheel',
    options: (c) => {
      const i = c.ageIdx;
      const talent = c.id('talent');
      return RANKS.filter((r) => r.eras.includes(c.era)).map((r) => {
        let w = r.ageW[i];
        const high = r.tier >= 52;
        if (c.mode === 'growth') w *= ['academy', 'genin', 'w_child'].includes(r.id) ? 4 : high ? 0.15 : 1;
        if (c.mode === 'prime') w *= ['academy', 'genin', 'w_child'].includes(r.id) ? 0.05 : high ? 3 : 1;
        if (c.village.rogue) w *= ['missing', 'w_exile'].includes(r.id) ? 40 : ['kage', 'kage_candidate', 'anbu', 'anbu_captain', 'w_head'].includes(r.id) ? 0.02 : 0.3;
        if (talent && ['prodigy', 'generational', 'prophecy'].includes(talent) && high) w *= 1.8;
        if (talent === 'deadlast' && high) w *= 0.5;
        if (c.village.id === 'w_mercenary' && r.id === 'w_merc') w *= 10;
        if (c.vkey === 'tetsu' && r.id.startsWith('anbu')) w *= 0.1;
        const o = O(r.id, r.label, r.rarity, w, r.mods, { desc: r.desc, tags: r.title ? ['title'] : undefined });
        if (w === 0) return ex(o, 0.4, `Extremely unusual: ${r.label} at age ${c.baseAge}.`);
        return o;
      });
    },
    extra: (c, o, rng) => {
      if (o.id !== 'missing' && o.id !== 'w_exile') return {};
      const pool = o.id === 'missing' ? ['genin', 'chunin', 'special', 'jonin', 'elite', 'anbu', 'anbu_captain', 'kage_candidate'] : ['w_warrior', 'w_elite', 'w_champion', 'w_head'];
      const r = pickWeighted(
        RANKS.filter((x) => pool.includes(x.id)),
        (x) => x.ageW[c.ageIdx] + 0.01,
        rng,
      )!;
      return { formerRank: r.id, formerLabel: r.label, tier: r.tier };
    },
  },
  {
    id: 'chakraQuality',
    phase: 'rank',
    title: 'Chakra reserves',
    desc: 'The size of their chakra pool. Bigger reserves usually cost fine control.',
    kind: 'wheel',
    power: true,
    options: (c) => {
      const big = ['uzumaki', 'senju', 'hoshigaki', 'hagoromo', 'otsutsuki', 'hamura'].some((id) => c.hasClan(id));
      return CHAKRA_QUALITY.map((q, i) => {
        let w = W(q.rarity);
        if (big && i >= 4) w *= 4;
        if (big && i <= 1) w *= 0.3;
        if (c.is('mutation', 'dense', 'twin_core') && i >= 4) w *= 3;
        return O(q.id, q.label, q.rarity, w, q.mods, { desc: q.desc });
      });
    },
  },
  {
    id: 'nature1',
    phase: 'rank',
    title: 'Primary chakra nature',
    desc: 'Their strongest elemental affinity. Clan and village shape the odds.',
    kind: 'wheel',
    options: (c) => NATURES.map((n) => natureOption(c, n, natureWeight(c, n))),
  },
  {
    id: 'natureCount',
    phase: 'rank',
    title: 'Number of natures',
    desc: 'How many chakra natures they can use. Masters of all five, like Kakashi or Hiruzen, are rare.',
    kind: 'wheel',
    power: true,
    options: (c) => {
      const t = c.baseTier;
      const table = t < 25 ? [60, 35, 5, 0.6, 0.08, 0.01] : t < 50 ? [28, 50, 16, 4, 1, 0.08] : [10, 36, 32, 13, 6, 0.5];
      const gifted = ['gifted', 'prodigy', 'generational', 'prophecy'].includes(c.id('talent') ?? '');
      return NATURE_COUNTS.map((n, i) => O(n.id, n.label, n.rarity, table[i] * (gifted && i >= 2 ? 1.8 : 1), n.mods, { data: { count: n.count } }));
    },
    extra: (c, o) => ({ count: o.data?.count ?? 1 }),
  },
  {
    id: 'nature2',
    phase: 'rank',
    title: 'Secondary chakra nature',
    desc: 'Their second affinity. Some pairs combine into kekkei genkai.',
    kind: 'wheel',
    when: (c) => c.natureCount >= 2,
    options: (c) => NATURES.filter((n) => n !== c.nature1).map((n) => {
      const o = natureOption(c, n, natureWeight(c, n) * (c.natureCount >= 7 || BASIC.includes(n) ? 1 : 0.6));
      o.mods = mm(`${n}+9`);
      return o;
    }),
  },

  // KEKKEI GENKAI
  {
    id: 'kekkeiGenkai',
    phase: 'kg',
    title: 'Kekkei genkai',
    desc: 'Bloodline limits fuse natures or reshape the body. Most shinobi have none; an inherited gene makes one very likely.',
    kind: 'wheel',
    power: true,
    options: (c) => {
      const genes = c.kgGenes;
      const anyGene = genes.has('any');
      const ns = [c.nature1, c.natureCount >= 2 ? c.nature2 : undefined].filter(Boolean) as Nature[];
      const otsu = ['otsutsuki', 'hagoromo', 'hamura'].some((x) => c.hasClan(x));
      const list: Option[] = [O('none', 'No kekkei genkai', 'common', 1000, '', { desc: 'No bloodline limit.' })];
      for (const k of KEKKEI_GENKAI) {
        let w = W(k.rarity) * 0.07 * (k.rarity === 'legendary' ? 0.25 : k.rarity === 'mythical' || k.rarity === 'divine' ? 0.15 : 1);
        if (genes.has(k.id)) w = k.id === 'wood' ? 2500 : 5200;
        if (anyGene) w *= 30;
        w *= 1 + (k.villages[c.vkey] ?? 0) * 0.35;
        const hits = k.natures.filter((n) => ns.includes(n)).length;
        if (k.natures.length > 0 && !genes.has(k.id)) w *= hits === k.natures.length ? 5 : hits ? 1.6 : 0.6;
        if (k.id === 'wood' && ['hashirama_cells', 'wood_infant'].includes(c.experiment)) w = 3500;
        if (k.id === 'sageTransform' && c.experiment === 'curse_mark') w *= 6;
        if (c.mutation === 'kg_mut') w *= 30;
        if (c.mutation === 'fusion') w *= 10;
        const passive = `${k.passive} ${k.drawbackMods}`.trim();
        let o = O(k.id, k.name, k.rarity, w, passive, { desc: k.desc, source: k.source, pow: k.pow, power: true });
        if (k.id === 'mora' && !otsu) o = ex(o, 0.005, 'Kekkei Mōra belongs to the Ōtsutsuki; this body somehow carries it.');
        if (k.id === 'dust' && !genes.has('dust') && c.vkey !== 'iwa') o.weight *= 0.3;
        list.push(o);
      }
      return list;
    },
    note: (c) => {
      const g = [...c.kgGenes].filter((x) => x !== 'any');
      if (g.length) return `Inherited gene: ${g.join(', ')}. Manifestation is very likely.`;
      if (c.kgGenes.has('any')) return 'A latent, unknown bloodline gene raises every kekkei genkai’s odds.';
      return undefined;
    },
  },
  {
    id: 'kgMastery',
    phase: 'kg',
    title: 'Kekkei genkai mastery',
    desc: 'How well they command their bloodline. Mastery scales every bonus the kekkei genkai gives.',
    kind: 'wheel',
    when: (c) => !!c.kg,
    options: (c) => {
      const t = c.baseTier;
      return KG_MASTERY.map((k, i) => {
        const shift = (t - 34) / 18;
        const w = W(k.rarity) * Math.exp(shift * (i - 2) * 0.55);
        return O(k.id, k.label, k.rarity, w, k.mods, { desc: `${k.desc} Bloodline power ×${k.mult}.`, data: { mult: k.mult } });
      });
    },
  },

  // DŌJUTSU
  {
    id: 'dojutsuMethod',
    phase: 'eyes',
    title: 'Dōjutsu acquisition',
    desc: 'How (if at all) they came to have an ocular power. Born with it, awakened, transplanted, stolen, grown in a lab or mutated.',
    kind: 'wheel',
    power: true,
    options: (c) => {
      const g = c.genes;
      const otsu = ['otsutsuki', 'hagoromo', 'hamura'].some((x) => c.hasClan(x));
      const methods: Method[] = ['none', 'born', 'inherited', 'transplant', 'stolen', 'experimental', 'mutation', 'awakening'];
      return methods.map((mth) => {
        const info = METHOD_INFO[mth];
        let w = 0;
        switch (mth) {
          case 'none': w = 1000; break;
          case 'born': w = (g.has('byakugan') ? 9000 : 0) + (g.has('rinnegan') ? 300 : 0) + (g.has('ketsuryugan') ? 1200 : 0); break;
          case 'inherited': w = (g.has('sharingan') ? 3200 : 0) + (g.has('ketsuryugan') ? 1800 : 0) + (g.has('tenseigan') ? 60 : 0); break;
          case 'transplant': w = 3 * ({ warring: 0.3, founding: 0.6, part1: 1.5, shippuden: 1.6, boruto: 1 } as any)[c.era]; break;
          case 'stolen': w = 1.5 * (c.rogue ? 3 : 1); break;
          case 'experimental': w = 1 * (c.experiment !== 'none' ? 30 : 1) * (c.vkey === 'oto' ? 5 : 1) * (c.era === 'boruto' ? 2 : 1); break;
          case 'mutation': w = 0.6 * (c.mutation === 'ocular' ? 120 : 1) * (g.has('anomaly') ? 400 : 1); break;
          case 'awakening': w = 0.3 * (otsu ? 60 : 1) * (g.has('tenseigan') ? 300 : 1) * (g.has('rinnegan') ? 4 : 1); break;
        }
        const o = O(mth, info.label, info.rarity, w, '', { desc: info.desc, power: mth !== 'none' });
        if ((mth === 'born' || mth === 'inherited') && w === 0) return ex(o, 0.15, 'Awakened an ocular bloodline without carrying its gene.');
        return o;
      });
    },
    note: (c) => {
      const g = [...c.genes];
      return g.length ? `Ocular gene inherited: ${g.join(', ')}.` : 'No ocular gene inherited: only transplant, theft, experiment, mutation or a special awakening remain.';
    },
  },
  {
    id: 'dojutsu',
    phase: 'eyes',
    title: 'Dōjutsu',
    desc: 'Which eye they have. Canon, anime, film, Boruto and original eyes are all labelled.',
    kind: 'wheel',
    power: true,
    when: (c) => c.method !== 'none',
    options: (c) => {
      const mth = c.method;
      const g = c.genes;
      const ia = c.indraAsura;
      const hamura = ['hyuga', 'hamura', 'otsutsuki'].some((x) => c.hasClan(x)) || g.has('tenseigan');
      return DOJUTSU.filter((d) => d.id !== 'eternal').map((d) => {
        const base = d.methods[mth] ?? 0;
        let w = base;
        if (mth === 'born' || mth === 'inherited') w = d.gene && g.has(d.gene) ? base * 100 : 0;
        if (mth === 'mutation' && g.has('anomaly') && d.source === 'original') w *= 4;
        if (d.boruto && c.era !== 'boruto') w *= mth === 'mutation' || mth === 'awakening' ? 0.3 : 0.05;
        let o = O(d.id, d.name, d.rarity, w, `${d.passive} ${d.weakMods}`, { desc: d.desc, source: d.source, pow: d.pow, power: true });
        if (d.id === 'rinnegan' && mth === 'awakening' && !(ia.indra && ia.asura)) o = { ...o, weight: o.weight * 0.04, exception: 'Rinnegan awakened without both Indra’s and Asura’s chakra.' };
        if (d.id === 'tenseigan' && !hamura) o = ex(o, 0.05, 'Tenseigan without Hamura’s chakra.');
        if (d.id === 'rinne_sharingan' && !['otsutsuki', 'hagoromo'].some((x) => c.hasClan(x))) o = ex(o, 0.03, 'Rinne Sharingan without the Ten-Tails or Kaguya’s blood.');
        if ((mth === 'born' || mth === 'inherited') && w === 0 && base > 0) o = ex(o, base * 0.01, `${d.name} without the bloodline’s gene.`);
        return o;
      }).filter((o) => o.weight > 0 || o.exWeight);
    },
  },
  {
    id: 'eyeDonor',
    phase: 'eyes',
    title: 'Eye donor',
    desc: 'Whose eye it was. The donor’s clan and fame affect the eye’s power.',
    kind: 'wheel',
    when: (c) => ['transplant', 'stolen'].includes(c.method) && !!c.eye,
    options: (c) => {
      const fam = c.eye!.family;
      const key = fam === 'sharingan' ? 'sharingan' : fam === 'byakugan' ? 'byakugan' : fam === 'rinnegan' ? 'rinnegan' : 'other';
      return DONORS[key].map((d) => {
        const w = W(d.rarity) * (c.method === 'stolen' && d.id === 'teammate' ? 0.1 : 1);
        let o = O(d.id, d.label, d.rarity, w, d.mods, { desc: d.desc, pow: d.pow });
        if (d.id === 'massacre' && ['warring', 'founding'].includes(c.era)) o = ex(o, 0.2, 'The Uchiha massacre has not happened yet.');
        if (d.id === 'clone' && ['warring', 'founding'].includes(c.era)) o = ex(o, 0.1, 'Cloned eyes before modern science.');
        if (d.id === 'madara' && c.era === 'warring') o = ex(o, 0.1, 'Madara is still alive and using his eyes.');
        return o;
      });
    },
  },
  {
    id: 'eyeCount',
    phase: 'eyes',
    title: 'Eyes obtained',
    desc: 'One eye or both. One eye halves the strain; both give full power.',
    kind: 'wheel',
    when: (c) => c.transplanted && !!c.eye,
    options: (c) =>
      EYE_COUNTS.map((e) => {
        let w = e.id === 'one' ? 70 : e.id === 'both' ? 30 : 0;
        if (e.id === 'arm') w = c.eye?.family === 'sharingan' && ['hashirama_cells', 'wood_infant'].includes(c.experiment) ? 6 : 0;
        if (c.eye?.id === 'mangekyo' && e.id === 'both') w = 8;
        let o = O(e.id, e.label, e.rarity, w, e.mods, { desc: e.desc, data: { mult: e.mult } });
        if (e.id === 'arm' && w === 0) o = ex(o, 0.15, 'A Sharingan arm without Hashirama cells to sustain it.');
        return o;
      }),
  },
  {
    id: 'eyeCondition',
    phase: 'eyes',
    title: 'Eye condition',
    desc: 'The state of the eye when it was implanted.',
    kind: 'wheel',
    when: (c) => c.transplanted && !!c.eye,
    options: () => EYE_CONDITIONS.map((e) => O(e.id, e.label, e.rarity, W(e.rarity), e.mods, { desc: `${e.desc} Power ×${e.mult}.`, data: { mult: e.mult } })),
  },
  {
    id: 'eyeCompat',
    phase: 'eyes',
    title: 'Eye compatibility',
    desc: 'How well the body accepts the foreign eye.',
    kind: 'wheel',
    when: (c) => c.transplanted && !!c.eye,
    options: (c) => {
      const sameClan = (c.eye?.gene && c.genes.has(c.eye.gene)) || (c.eye?.family === 'sharingan' && c.hasClan('uchiha')) || (c.eye?.family === 'byakugan' && c.hasClan('hyuga'));
      const vital = c.hasClan('uzumaki') || c.hasClan('senju') || ['hashirama_cells', 'wood_infant'].includes(c.experiment);
      return EYE_COMPAT.map((e, i) => {
        let w = W(e.rarity);
        if (sameClan) w *= i >= 3 ? 4 : 0.3;
        if (vital) w *= i >= 3 ? 2 : 0.5;
        return O(e.id, e.label, e.rarity, w, e.mods, { desc: `${e.desc} Power ×${e.mult}.`, data: { mult: e.mult } });
      });
    },
  },
  {
    id: 'transplantResult',
    phase: 'eyes',
    title: 'Surgery outcome',
    desc: 'How the operation went.',
    kind: 'wheel',
    when: (c) => c.transplanted && !!c.eye,
    options: (c) =>
      TRANSPLANT_RESULTS.map((e) => {
        let w = W(e.rarity);
        if (c.is('eyeCondition', 'damaged', 'degrading') && e.id === 'severe') w *= 2.5;
        if (c.method === 'stolen' && e.id === 'flawless') w *= 0.3;
        if (c.vkey === 'oto' && e.id === 'flawless') w *= 3;
        return O(e.id, e.label, e.rarity, w, e.mods, { desc: `${e.desc} Power ×${e.mult}.`, data: { mult: e.mult } });
      }),
  },
  {
    id: 'sharinganStage',
    phase: 'eyes',
    title: 'Sharingan stage',
    desc: 'From unawakened to Eternal Mangekyō. Transplanted eyes start mature but rarely evolve further; the Eternal Mangekyō needs a relative’s Mangekyō.',
    kind: 'wheel',
    power: true,
    when: (c) => c.eye?.family === 'sharingan' && c.eye.id !== 'eternal',
    options: (c) => {
      const tr = c.transplanted;
      const uchiha = c.hasClan('uchiha');
      const ms = c.eye!.id === 'mangekyo';
      const i = c.ageIdx;
      const t = c.baseTier;
      return SHARINGAN_STAGES.map((s) => {
        let w: number;
        if (ms) w = s.id === 'ms' ? 100 : s.id === 'ems' ? (uchiha ? 40 : 0) : 0;
        else if (tr) w = ({ none: 0, t1: 10, t2: 25, t3: 60, ms: 4, ems: uchiha && c.is('eyeDonor', 'teammate', 'elite', 'legend') ? 6 : 0 } as any)[s.id];
        else w = ({ none: 15, t1: 25, t2: 25, t3: 28, ms: 5, ems: 0.6 } as any)[s.id];
        if (!tr && !ms) {
          if (i <= 1) w *= ({ none: 2, t1: 2, t2: 1, t3: 0.45, ms: 0.25, ems: 0.1 } as any)[s.id];
          if (t >= 52) w *= ({ none: 0.4, t1: 0.5, t2: 0.8, t3: 2, ms: 2, ems: 2 } as any)[s.id];
        }
        let o = O(s.id, s.label, s.rarity, w, s.mods, { desc: `${s.desc} Copy: ${s.copy} Drawback: ${s.drawback}`, pow: s.pow, power: true });
        if (w === 0 && s.id === 'ems') o = ex(o, 0.25, 'Eternal Mangekyō without a blood relative’s Mangekyō.');
        else if (w === 0) o = ex(o, 0.5, 'This stage does not fit how the eye was obtained.');
        return o;
      });
    },
  },
  {
    id: 'msAbility1',
    phase: 'eyes',
    title: 'Mangekyō technique (right eye)',
    desc: 'Each Mangekyō grants its own techniques: canon abilities and clearly marked original ones.',
    kind: 'wheel',
    power: true,
    when: (c) => c.stageAtLeast('ms'),
    options: () => MS_ABILITIES.map((a) => O(a.id, a.name, a.rarity, W(a.rarity) * (a.source === 'original' ? 0.6 : 1.2), a.mods, { desc: a.desc, source: a.source, pow: 6, power: true })),
  },
  {
    id: 'msAbility2',
    phase: 'eyes',
    title: 'Mangekyō technique (left eye)',
    desc: 'The second eye’s technique. A single transplanted eye has only one.',
    kind: 'wheel',
    power: true,
    when: (c) => c.stageAtLeast('ms') && !(c.oneEye && c.id('eyeCount') !== 'arm'),
    options: (c) => {
      const first = c.id('msAbility1');
      const pairs: Record<string, string[]> = { amaterasu: ['tsukuyomi', 'kagutsuchi'], tsukuyomi: ['amaterasu'], kagutsuchi: ['amaterasu'], kamui_long: ['kamui_short'], kamui_short: ['kamui_long'] };
      return MS_ABILITIES.filter((a) => a.id !== first).map((a) => {
        let w = W(a.rarity) * (a.source === 'original' ? 0.6 : 1.2);
        if (first && pairs[first]?.includes(a.id)) w *= 8;
        return O(a.id, a.name, a.rarity, w, a.mods, { desc: a.desc, source: a.source, pow: 6, power: true });
      });
    },
  },
  {
    id: 'susanoo',
    phase: 'eyes',
    title: 'Susanoo',
    desc: 'The chakra warrior awakened with both Mangekyō. Perfect Susanoo normally needs the Eternal Mangekyō.',
    kind: 'wheel',
    power: true,
    when: (c) => c.stageAtLeast('ms'),
    options: (c) => {
      const ems = c.stage === 'ems';
      const one = c.oneEye;
      const latent = c.inherited.some((x) => x.ab.id === 'uchiha_susanoo');
      const table: Record<string, number> = ems
        ? { none: 5, ribcage: 10, skeletal: 20, humanoid: 25, armoured: 20, perfect: 6 }
        : one
          ? { none: 50, ribcage: 20, skeletal: 10, humanoid: 0, armoured: 0, perfect: 0 }
          : { none: 25, ribcage: 25, skeletal: 20, humanoid: 15, armoured: 6, perfect: 0 };
      return SUSANOO.map((s, i) => {
        let w = table[s.id] * (latent && i >= 2 ? 2.5 : 1);
        let o = O(s.id, s.label, s.rarity, w, s.mods, { desc: s.desc, pow: s.pow, power: true });
        if (w === 0) o = ex(o, 0.3, one ? 'A full Susanoo from a single implanted eye.' : 'Perfect Susanoo without the Eternal Mangekyō.');
        return o;
      });
    },
  },
  {
    id: 'byakuganType',
    phase: 'eyes',
    title: 'Byakugan variant',
    desc: 'Range, perception and the infamous blind spot vary from eye to eye.',
    kind: 'wheel',
    power: true,
    when: (c) => c.eye?.family === 'byakugan',
    options: (c) =>
      BYAKUGAN_TYPES.map((b) => {
        let w = W(b.rarity);
        if (b.id === 'otsutsuki') w *= c.hasClan('otsutsuki') ? 400 : c.hasClan('hamura') ? 40 : 1;
        if (b.id === 'gentle' && c.hasClan('hyuga')) w *= 2;
        return O(b.id, b.label, b.rarity, w, b.mods, { desc: `${b.desc} Range ${b.range[0]}–${b.range[1]} m.`, pow: b.pow, data: b });
      }),
    extra: (c, o, rng) => {
      const b = BYAKUGAN_TYPES.find((x) => x.id === o.id)!;
      return { range: Math.round(irange(rng, b.range[0], b.range[1]) / 10) * 10, blind: b.blind > 0 ? Math.max(1, Math.round(b.blind * irange(rng, 3, 14))) : 0 };
    },
  },
  {
    id: 'eyeSpecial',
    phase: 'eyes',
    title: 'Special eye ability',
    desc: 'A signature technique of their particular eye.',
    kind: 'wheel',
    power: true,
    when: (c) => !!c.eye,
    options: (c) => {
      const key = isEyeKey(c);
      return (EYE_SPECIALS[key] ?? EYE_SPECIALS.other).map((a) => {
        let o = O(a.id, a.name, a.rarity, W(a.rarity), a.mods, { desc: a.desc, source: a.source, pow: 3, power: true });
        if (['sh_izanagi', 'sh_izanami'].includes(a.id) && !c.stageAtLeast('t3')) o = ex(o, 0.3, 'Izanagi and Izanami need a mature Sharingan.');
        if (['sh_izanagi', 'sh_izanami'].includes(a.id) && !c.hasClan('uchiha') && c.id('eyeCount') !== 'arm') o.weight *= 0.2;
        if (a.id === 'rs_infinite') o = ex(o, 0.05, 'Infinite Tsukuyomi needs the Moon and the Ten-Tails.');
        return o;
      });
    },
  },
  {
    id: 'eyeEvolution',
    phase: 'eyes',
    title: 'Eye evolution potential',
    desc: 'Whether the eye can still evolve, and into what. Not every eye can, and transplanted eyes rarely do.',
    kind: 'wheel',
    power: true,
    when: (c) => !!c.eye,
    options: (c) => {
      const e = c.eye!;
      const ia = c.indraAsura;
      const tr = c.transplanted;
      const stage = c.stage;
      const uchiha = c.hasClan('uchiha');
      const hamura = ['hyuga', 'hamura', 'otsutsuki'].some((x) => c.hasClan(x)) || c.genes.has('tenseigan');
      const w: Record<string, number> = { stable: 60, deepen: 30, hidden_stage: 0.6 };
      if (e.family === 'sharingan') {
        if (['none', 't1', 't2'].includes(stage)) w.sharingan_mature = 50;
        if (!c.stageAtLeast('ms')) w.ms_potential = uchiha ? 22 : tr ? 6 : 10;
        if (stage === 'ms') w.ems_potential = uchiha ? 8 : 0;
        w.rinnegan_potential = ia.indra && ia.asura ? 6 : 0;
      }
      if (e.family === 'byakugan') w.tenseigan_potential = hamura ? 1.2 : 0;
      if (e.id === 'rinnegan') w.rinne_potential = c.hasClan('otsutsuki') || c.hasClan('hagoromo') ? 2 : 0;
      if (tr) w.stable *= 2;
      const out: Option[] = [];
      for (const ev of EYE_EVOLUTIONS) {
        if (!(ev.id in w)) {
          if (ev.id === 'ems_potential' && stage === 'ms') out.push(ex(O(ev.id, ev.label, ev.rarity, 0, ev.mods, { desc: ev.desc, source: ev.source }), 0.3, 'Eternal Mangekyō without Uchiha blood.'));
          if (ev.id === 'rinnegan_potential' && e.family === 'sharingan') out.push(ex(O(ev.id, ev.label, ev.rarity, 0, ev.mods, { desc: ev.desc, source: ev.source }), 0.2, 'Rinnegan without Indra’s and Asura’s chakra.'));
          continue;
        }
        let o = O(ev.id, ev.label, ev.rarity, w[ev.id], ev.mods, { desc: ev.desc, source: ev.source, data: { target: ev.target }, power: true });
        if (w[ev.id] === 0) {
          const why =
            ev.id === 'ems_potential' ? 'Eternal Mangekyō without Uchiha blood.' :
            ev.id === 'rinnegan_potential' ? 'Rinnegan without Indra’s and Asura’s chakra.' :
            ev.id === 'tenseigan_potential' ? 'Tenseigan without Hamura’s chakra.' : 'Rinne Sharingan without the Ten-Tails.';
          o = ex(o, 0.2, why);
        }
        out.push(o);
      }
      return out;
    },
  },
  {
    id: 'eyeMastery',
    phase: 'eyes',
    title: 'Eye mastery',
    desc: 'How well they control the eye. Mastery scales every dōjutsu bonus.',
    kind: 'wheel',
    when: (c) => !!c.eye,
    options: (c) => {
      const t = c.baseTier;
      const tr = c.transplanted;
      return EYE_MASTERY.map((e, i) => {
        let w = W(e.rarity) * Math.exp(((t - 34) / 18) * (i - 2) * 0.5);
        if (tr && i === 0) w *= 3;
        if (c.method === 'born' && i >= 2) w *= 1.4;
        return O(e.id, e.label, e.rarity, w, e.mods, { desc: `${e.desc} Eye power ×${e.mult}.`, data: { mult: e.mult } });
      });
    },
    extra: (c, o, rng) => {
      const e = EYE_MASTERY.find((x) => x.id === o.id)!;
      return { value: Math.min(100, e.value + irange(rng, -5, 5)) };
    },
  },
  {
    id: 'secondDojutsu',
    phase: 'eyes',
    title: 'Second dōjutsu',
    desc: 'Two different ocular powers in one body: extremely rare, unstable and draining, but capable of terrifying synergies.',
    kind: 'wheel',
    power: true,
    when: (c) => !!c.eye,
    options: (c) => {
      const e = c.eye!;
      const out: Option[] = [O('none', 'No second dōjutsu', 'common', 2500, '', { desc: 'One set of eyes is enough for any body.' })];
      for (const d of DOJUTSU) {
        if (d.family === e.family || ['eternal', 'mangekyo', 'rinne_sharingan'].includes(d.id)) continue;
        let w = ((d.methods.transplant ?? 0) + (d.methods.experimental ?? 0) + (d.methods.mutation ?? 0)) * 0.006;
        if (d.id === 'rinnegan' && c.stageAtLeast('ms')) w = c.indraAsura.indra && c.indraAsura.asura ? 4 : 0.6;
        if (d.id === 'rinnegan' && c.hasClan('otsutsuki') && e.family === 'byakugan') w = 25;
        if (d.id === 'jogan' && e.family === 'byakugan' && c.era === 'boruto') w = 0.6;
        if (d.id === 'sharingan' && e.family === 'byakugan') w = 0.8;
        if (c.mutation === 'ocular') w *= 8;
        if (['kabuto', 'curse_mark', 'karma'].includes(c.experiment)) w *= 4;
        if (d.boruto && c.era !== 'boruto') w *= 0.05;
        if (w <= 0) continue;
        out.push(
          O(d.id, `Second eye: ${d.name}`, d.rarity, w, `${d.passive} vit-6 eff-6 res-4`, {
            desc: `${d.desc} Instability: two ocular systems fight over the same chakra network.`,
            source: d.source,
            pow: Math.round(d.pow * 0.6),
            power: true,
          }),
        );
      }
      return out;
    },
  },

  // COMBAT
  {
    id: 'fightingStyle',
    phase: 'combat',
    title: 'Fighting style',
    desc: 'Their overall approach to combat.',
    kind: 'wheel',
    options: (c) =>
      FIGHTING_STYLES.map((s) => {
        let w = W(s.rarity) * (1 + (c.clan.styles?.[s.id] ?? 0)) * (1 + (c.village.styles?.[s.id] ?? 0) * 0.5);
        if (s.id === 'close' && c.eye?.family === 'byakugan') w *= 3;
        if (s.id === 'genjutsu' && c.eye?.family === 'sharingan') w *= 2;
        if (s.id === 'ninjutsu' && c.kg) w *= 2;
        if (s.id === 'medical' && c.is('personality', 'healer', 'gentle')) w *= 4;
        if (s.id === 'sensor' && c.hasTrait('sensor')) w *= 4;
        if (s.id === 'assassin' && c.is('rank', 'anbu', 'anbu_captain')) w *= 3;
        if (s.id === 'hunter' && c.is('rank', 'anbu', 'anbu_captain')) w *= 2;
        return O(s.id, s.label, s.rarity, w, s.mods, { desc: `${s.desc} Strengths: ${s.strengths.join(', ')}. Weaknesses: ${s.weaknesses.join(', ')}.` });
      }),
  },
  {
    id: 'taijutsuStyle',
    phase: 'combat',
    title: 'Taijutsu style',
    desc: 'Their hand-to-hand fighting style. Some styles need a bloodline.',
    kind: 'wheel',
    options: (c) =>
      TAIJUTSU_STYLES.map((s) => {
        let w = W(s.rarity) * (1 + (c.clan.taijutsu?.[s.id] ?? 0) * 0.2);
        if (c.is('fightingStyle', 'taijutsu', 'close') && s.id !== 'academy') w *= 2;
        if (s.id === 'gates' && (c.hasClan('lee') || c.hasClan('maito'))) w *= 15;
        if (['lightning_armor', 'kumo_sword', 'nintai'].includes(s.id) && c.vkey === 'kumo') w *= 4;
        if (s.id === 'lightning_armor' && c.nature1 !== 'lightning' && c.nature2 !== 'lightning') w *= 0.05;
        if (s.id === 'strength' && (c.is('fightingStyle', 'medical') || c.hasTrait('control'))) w *= 4;
        let o = O(s.id, s.label, s.rarity, w, s.mods, { desc: s.desc, source: s.source });
        const req = s.req;
        if (req) {
          const ok =
            (req === 'byakugan' && c.eye?.family === 'byakugan') ||
            (req === 'akimichi' && c.hasClan('akimichi')) ||
            (req === 'inuzuka' && c.hasClan('inuzuka')) ||
            (req === 'bone' && c.kg?.id === 'bone');
          if (!ok) o = ex(o, W(s.rarity) * 0.01, `${s.label} without the ${req === 'bone' ? 'Shikotsumyaku' : req} it depends on.`);
        }
        return o;
      }),
  },
  {
    id: 'weapon',
    phase: 'combat',
    title: 'Signature weapon',
    desc: 'Their weapon of choice, from kunai to legendary blades held by one wielder at a time.',
    kind: 'wheel',
    power: true,
    options: (c) =>
      WEAPONS.map((w) => {
        let wt = w.w * (1 + (c.village.weapons?.[w.id] ?? 0)) * (1 + (c.clan.weapons?.[w.id] ?? 0));
        if (w.id !== 'none' && c.is('fightingStyle', 'weapon', 'assassin')) wt *= 2;
        if (SWORDS.includes(w.id) && c.is('taijutsuStyle', 'kumo_sword', 'silent')) wt *= 3;
        if (w.villages && !(c.vkey in w.villages)) wt *= SEVEN_SWORDS.includes(w.id) ? 0.15 : 0.5;
        let o = O(w.id, w.label, w.rarity, wt, w.mods, { desc: `${w.desc} ${w.history}`, source: w.source, pow: w.pow, power: w.pow >= 6 });
        if (w.eras && !w.eras.includes(c.era)) o = ex(o, wt * 0.02, `${w.label} does not exist yet in the ${ERA_BY_ID[c.era].short} era.`);
        return o;
      }),
  },
  {
    id: 'weaponQuality',
    phase: 'combat',
    title: 'Weapon quality',
    desc: 'Craftsmanship scales the weapon’s bonuses.',
    kind: 'wheel',
    when: (c) => !!c.weapon && !c.weapon.fixed,
    options: (c) =>
      WEAPON_QUALITY.map((q, i) => {
        let w = W(q.rarity);
        if (c.inherited.some((x) => x.ab.id === 'uchiha_armory') && i >= 3) w *= 2;
        if (c.vkey === 'tetsu' && i >= 3) w *= 2;
        return O(q.id, q.label, q.rarity, w, q.mods, { desc: `${q.desc} Weapon power ×${q.mult}.`, data: { mult: q.mult } });
      }),
  },
  {
    id: 'gear',
    phase: 'combat',
    title: 'Special equipment',
    desc: 'Extra tools they always carry.',
    kind: 'wheel',
    options: (c) =>
      GEAR.map((g) => {
        let w = W(g.rarity);
        if (g.id === 'puppet' && c.is('fightingStyle', 'puppet')) w *= 30;
        if (g.id === 'medkit' && c.is('fightingStyle', 'medical')) w *= 6;
        if (g.id === 'sealing_kit' && c.is('fightingStyle', 'sealing')) w *= 6;
        if (g.id === 'gourd' && c.vkey === 'suna') w *= 4;
        let o = O(g.id, g.label, g.rarity, w, g.mods, { desc: g.desc });
        if (g.eras && !g.eras.includes(c.era)) o = ex(o, 0.2, `${g.label} does not exist in the ${ERA_BY_ID[c.era].short} era.`);
        return o;
      }),
  },

  // TRAITS
  ...(['trait1', 'trait2', 'trait3'] as const).map(
    (id, idx): StepDef => ({
      id,
      phase: 'traits',
      title: `Special trait ${idx + 1}`,
      desc: idx === 0 ? 'Innate gifts beyond bloodline. Several can stack, but powerful combinations are extremely rare.' : 'Another roll for an additional trait. Most characters get none.',
      kind: 'wheel',
      power: true,
      when: idx === 0 ? undefined : (c) => !!c.id(`trait${idx}`) && c.id(`trait${idx}`) !== 'none',
      options: (c) => {
        const taken = ['trait1', 'trait2', 'trait3'].slice(0, idx).map((k) => c.id(k));
        return TRAITS.filter((t) => !taken.includes(t.id)).map((t) => {
          let w = t.id === 'none' ? [220, 700, 2000][idx] : W(t.rarity);
          if (t.id === 'vessel' && c.hasClan('uzumaki')) w *= 6;
          if (['regen', 'lifeforce'].includes(t.id) && (c.hasClan('uzumaki') || c.hasClan('senju'))) w *= 4;
          if (t.id === 'reserves' && c.hasClan('uzumaki')) w *= 3;
          if (t.id === 'gates' && (c.hasClan('lee') || c.hasClan('maito') || c.is('taijutsuStyle', 'gates'))) w *= 10;
          if (t.id === 'sensor' && c.is('fightingStyle', 'sensor')) w *= 4;
          if (t.id === 'genius' && c.hasClan('nara')) w *= 3;
          if (t.id === 'six_paths_blessing' && (c.hasClan('hagoromo') || c.hasClan('otsutsuki'))) w *= 20;
          if (t.id === 'sage_potential' && (c.hasClan('senju') || c.hasClan('jugo'))) w *= 3;
          if (t.id === 'curse_compat' && c.experiment === 'curse_mark') w *= 6;
          return O(t.id, t.label, t.rarity, w, t.mods, { desc: `${t.desc} Advantage: ${t.pos} Drawback: ${t.neg}${t.req !== 'None' ? ` Requirement: ${t.req}` : ''}`, source: t.source, pow: t.pow, power: true });
        });
      },
    }),
  ),
  {
    id: 'flaw',
    phase: 'traits',
    title: 'Weakness or flaw',
    desc: 'Every shinobi has a weakness. Power always comes with a price.',
    kind: 'wheel',
    options: (c) =>
      FLAWS.map((f) => {
        let w = W(f.rarity);
        if (f.id === 'temper' && c.is('personality', 'hotblooded', 'maniac')) w *= 3;
        if (f.id === 'arrogance' && c.is('personality', 'arrogant')) w *= 4;
        if (f.id === 'lazy' && c.is('personality', 'lazygenius')) w *= 4;
        if (f.id === 'insomnia' && c.beast?.id === 'shukaku') w *= 10;
        if (f.id === 'cursed_seal' && c.experiment !== 'curse_mark') w *= 0.1;
        if (f.id === 'hunted' && (c.rogue || c.eye)) w *= 3;
        if (f.id === 'no_ninjutsu' && (c.kg || c.eye)) w *= 0.05;
        if (f.id === 'low_reserves' && c.is('chakraQuality', 'vast', 'immense', 'monstrous', 'bottomless')) w *= 0.05;
        return O(f.id, f.label, f.rarity, w, f.mods, { desc: `${f.desc} ${f.neg}` });
      }),
  },

  // ALLIES
  {
    id: 'trainer',
    phase: 'allies',
    title: 'Mentor',
    desc: 'Who trained them. Mentors are era- and village-appropriate; out-of-era mentors are flagged.',
    kind: 'wheel',
    options: (c) => {
      const ns = [c.nature1, c.natureCount >= 2 ? c.nature2 : undefined].filter(Boolean);
      return TRAINERS.map((t) => {
        const ew = t.eras[c.era] ?? 0;
        const vkeys = Object.keys(t.villages);
        const vw = vkeys.length === 0 ? 1 : (t.villages[c.village.id] ?? t.villages[c.vkey] ?? 0) / 10 || 0.03;
        let w = W(t.rarity) * ew * vw;
        if (['elder', 'parent', 'academy', 'self', 'masked'].includes(t.id)) w = ({ elder: 40, parent: 45, academy: 60, self: 25, masked: 4 } as any)[t.id] * ew;
        if (t.id === 'elder' && (c.clan.civilian || c.clan.id === 'unknown')) w = 0;
        if (t.id === 'academy' && c.is('rank', 'academy')) w *= 4;
        for (const tag of t.tags) {
          if (c.hasClan(tag)) w *= 6;
          if ((ns as string[]).includes(tag)) w *= 2;
          if (tag === 'sharingan' && c.eye?.family === 'sharingan') w *= 4;
          if (tag === 'rinnegan' && c.eye?.family === 'rinnegan') w *= 10;
          if (tag === c.kg?.id) w *= 15;
          if (['medical', 'puppet', 'genjutsu', 'taijutsu', 'sealing', 'assassin'].includes(tag) && c.is('fightingStyle', tag)) w *= 4;
          if (tag === 'gates' && (c.is('taijutsuStyle', 'gates') || c.hasTrait('gates'))) w *= 8;
          if (tag === 'sword' && SWORDS.includes(c.weapon?.id ?? '')) w *= 3;
          if (tag === 'experiment' && c.experiment !== 'none') w *= 6;
          if (tag === 'karma' && c.experiment === 'karma') w *= 20;
        }
        if (t.dark && !c.rogue) w *= 0.4;
        let o = O(t.id, t.name, t.rarity, w, t.mods, { desc: `${t.level}. ${t.specialty}. ${t.desc}`, source: t.source, tags: t.tags });
        if (ew === 0) o = ex(o, W(t.rarity) * 0.01, `${t.name} lived in another era: perhaps reincarnated, or met through time-space techniques.`);
        return o;
      });
    },
  },
  {
    id: 'trainerBond',
    phase: 'allies',
    title: 'Mentor relationship',
    desc: 'How close they are to their mentor. A good bond amplifies what they learn.',
    kind: 'wheel',
    when: (c) => !c.is('trainer', 'self'),
    options: (c) =>
      TRAINER_BONDS.map((b) => {
        let w = W(b.rarity);
        if (b.id === 'exploitative' && c.trainer?.dark) w *= 10;
        if (b.id === 'family' && c.is('trainer', 'parent', 'elder')) w *= 4;
        return O(b.id, b.label, b.rarity, w, b.mods, { desc: `${b.desc} Learning ×${b.compat}.`, data: { compat: b.compat } });
      }),
  },
  {
    id: 'summon',
    phase: 'allies',
    title: 'Summoning contract',
    desc: 'A contract with a summoning clan. Mentors often pass on their own contracts.',
    kind: 'wheel',
    power: true,
    options: (c) => {
      const t = c.baseTier;
      const ttags = c.trainer?.tags ?? [];
      return SUMMONS.map((s) => {
        let w = s.w;
        if (s.id === 'none') w *= t < 30 ? 3 : t < 50 ? 1.2 : 0.6;
        else {
          w *= 1 + (c.clan.summons?.[s.id] ?? 0) + (c.village.summons?.[s.id] ?? 0) * 0.5;
          if (ttags.includes(s.id)) w *= 40;
          if (s.id === 'dog' && c.hasClan('inuzuka')) w *= 10;
          if (s.id === 'monkey' && c.hasClan('sarutobi')) w *= 10;
          if (c.is('fightingStyle', 'summoner')) w *= 3;
        }
        let o = O(s.id, s.label, s.rarity, w, s.mods, { desc: `${s.realm}. ${s.desc}`, source: s.source, pow: s.pow, power: s.id !== 'none' });
        if (s.eras && !s.eras.includes(c.era)) o = ex(o, 0.05, `${s.label} is not known in this era.`);
        return o;
      });
    },
  },
  {
    id: 'summonBond',
    phase: 'allies',
    title: 'Summon relationship',
    desc: 'How the summoned creatures regard them.',
    kind: 'wheel',
    when: (c) => !!c.summon,
    options: () => SUMMON_BONDS.map((b) => O(b.id, b.label, b.rarity, W(b.rarity), b.mods, { desc: b.desc })),
  },

  // SAGE & BEAST
  {
    id: 'sage',
    phase: 'power',
    title: 'Sage Mode',
    desc: 'Natural energy. Usually learned from a sage animal clan; a few bodies absorb it on their own.',
    kind: 'wheel',
    power: true,
    options: (c) => {
      const sm = c.summon?.sage;
      const sageTrait = c.hasTrait('sage_potential');
      const ttag = c.trainer?.tags.includes('sage');
      const otsu = c.hasClan('hagoromo') || c.hasClan('otsutsuki');
      return SAGE_MODES.map((s) => {
        let w = 0;
        let why = '';
        switch (s.id) {
          case 'none': w = 1000; break;
          case 'toad': case 'snake': case 'slug':
            w = sm === s.id ? 140 : 0;
            why = 'Sage Mode without a contract with that sage animal clan.';
            break;
          case 'imperfect': w = sm ? 60 : 0; why = 'Sage Mode without any sage animal contract.'; break;
          case 'perfect': w = sm === 'toad' ? 12 : c.kg?.id === 'wood' ? 30 : 0; why = 'Perfect Sage Mode without a toad contract or Hashirama’s body.'; break;
          case 'unique': w = W('legendary') * 0.4 * (c.kg?.id === 'sageTransform' || c.hasClan('jugo') ? 30 : 1); break;
          case 'sixpaths': w = 0.05 * (c.hasTrait('six_paths_blessing') ? 400 : 1) * (otsu ? 20 : 1); break;
        }
        if (s.id !== 'none') w *= (sageTrait ? 4 : 1) * (ttag ? 4 : 1);
        if (s.id !== 'none' && c.ageIdx <= 1) w *= 0.3;
        let o = O(s.id, s.label, s.rarity, w, s.mods, { desc: `${s.desc} Duration: ${s.duration}.`, source: s.source, pow: s.pow, power: s.id !== 'none' });
        if (w === 0 && why) o = ex(o, 0.3, why);
        return o;
      });
    },
  },
  {
    id: 'tailedBeast',
    phase: 'power',
    title: 'Jinchūriki',
    desc: 'A tailed beast sealed inside them. There are only nine (ten) beasts, held by the great villages.',
    kind: 'wheel',
    power: true,
    options: (c) => {
      const held = c.village.beasts?.[c.era] ?? [];
      const uz = c.hasClan('uzumaki');
      const vessel = c.hasTrait('vessel');
      return TAILED_BEASTS.map((b) => {
        let w = b.id === 'none' ? 5000 : 1;
        let why = '';
        if (b.id !== 'none') {
          w = held.includes(b.id) ? 14 : 0.5;
          if (b.id === 'kurama' && uz && c.vkey === 'konoha') w *= 6;
          if (uz) w *= 2;
          if (vessel) w *= 8;
          if (c.era === 'warring') { w = 0; why = 'No jinchūriki existed before the founding era.'; }
          if (c.era === 'founding' && b.id !== 'kurama') w *= 0.4;
          if (b.id === 'juubi') { w = 0; why = 'Only Obito and Madara ever became the Ten-Tails’ jinchūriki.'; }
          if (c.ageIdx >= 6) w *= 0.3;
        }
        let o = O(b.id, b.label, b.rarity, w, b.mods, { desc: `${b.element}. ${b.desc}${b.hosts ? ` Canon hosts: ${b.hosts}.` : ''}`, pow: b.pow, power: b.id !== 'none', source: b.id === 'none' ? undefined : 'manga' });
        if (w === 0 && why) o = ex(o, b.id === 'juubi' ? 0.08 : 0.3, why);
        return o;
      });
    },
  },
  {
    id: 'beastBond',
    phase: 'power',
    title: 'Bond with the tailed beast',
    desc: 'Control over the beast’s chakra scales every jinchūriki bonus.',
    kind: 'wheel',
    when: (c) => !!c.beast,
    options: (c) =>
      BEAST_BONDS.map((b) => {
        let w = W(b.rarity);
        if (b.id === 'partners' && c.hasTrait('beast_whisperer')) w *= 6;
        if (b.id === 'hostile' && c.is('personality', 'cold', 'sadist', 'maniac')) w *= 2;
        if (c.era === 'boruto' && ['cooperative', 'partners'].includes(b.id)) w *= 2;
        return O(b.id, b.label, b.rarity, w, b.mods, { desc: `${b.desc} Chakra control ${b.control}%.`, data: { control: b.control } });
      }),
  },

  // LIFE
  {
    id: 'bond',
    phase: 'life',
    title: 'Defining relationship',
    desc: 'The relationship that shaped who they are.',
    kind: 'wheel',
    options: (c) =>
      BONDS.map((b) => {
        let w = W(b.rarity);
        if (b.id === 'massacre' && c.is('clanStatus', 'last')) w *= 12;
        if (b.id === 'orphaned' && ['orphan'].includes(c.heritage)) w *= 6;
        if (b.id === 'adoptive' && c.heritage === 'adopted') w *= 10;
        if (b.id === 'summon_raised' && !c.summon) w *= 0.05;
        if (b.id === 'bodyguard' && c.baseTier < 44) w *= 0.1;
        return O(b.id, b.label, b.rarity, w, b.mods, { desc: b.desc });
      }),
  },
  {
    id: 'reputation',
    phase: 'life',
    title: 'Reputation',
    desc: 'How the world sees them.',
    kind: 'wheel',
    options: (c) =>
      REPUTATIONS.map((r) => {
        let w = W(r.rarity);
        const t = c.baseTier;
        if (['hero', 'flee', 'bingo_s'].includes(r.id)) w *= t >= 60 ? 5 : t >= 50 ? 1.5 : 0.2;
        if (r.id === 'unknown') w *= t < 30 ? 3 : t >= 55 ? 0.2 : 1;
        if (['notorious', 'bingo_b', 'bingo_s', 'feared'].includes(r.id) && c.rogue) w *= 5;
        let o = O(r.id, r.label, r.rarity, w, r.mods, { desc: r.desc });
        if (r.minAge && c.baseAge < r.minAge) o = ex(o, w * 0.03, `${r.label} at only ${c.baseAge}.`);
        return o;
      }),
  },
  {
    id: 'achievement',
    phase: 'life',
    title: 'Notable achievement',
    desc: 'Their most famous deed so far, drawn from their era’s events.',
    kind: 'wheel',
    options: (c) =>
      ACHIEVEMENTS.filter((a) => !a.eras || a.eras.includes(c.era)).map((a) => {
        let w = W(a.rarity) * (a.id === 'none' ? 1.5 : 1);
        if (a.id !== 'none' && c.baseTier < 25) w *= 0.3;
        if (a.id === 'none' && c.baseTier >= 50) w *= 0.2;
        let o = O(a.id, a.label, a.rarity, w, a.mods, { desc: a.desc });
        if (a.rogueOnly && !c.rogue) o = ex(o, w * 0.05, 'A loyal shinobi with a rogue’s record.');
        else if (a.minAge && c.baseAge < a.minAge) o = ex(o, w * 0.03, `${a.label} at only ${c.baseAge}.`);
        return o;
      }),
  },
];

export const STEP_BY_ID: Record<string, StepDef> = Object.fromEntries(STEPS.map((s) => [s.id, s]));
export const STEP_INDEX: Record<string, number> = Object.fromEntries(STEPS.map((s, i) => [s.id, i]));

export function countryName(id: string): string {
  return COUNTRY_BY_ID[id]?.name ?? id;
}

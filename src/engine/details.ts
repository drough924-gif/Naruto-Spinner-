// Deterministic derived details: identity, family, relationships, jutsu, missions and weaknesses.
import type { Character, Source, StatKey } from './types';
import { seeded, hashStr, pick, irange, sample, clamp, type Rng } from './rng';
import { Ctx, STAGE_ORDER } from './ctx';
import { compute, type Computed } from './calc';
import { countryName } from './steps';
import {
  NAMES_M, NAMES_F, SURNAMES, HAIR, EYES, SKIN, BUILDS, STYLES_OUTFIT, ZODIAC, BLOOD_TYPES, FEARS, DREAMS,
} from '../data/identity';
import { CLANS } from '../data/clans';
import { ERA_BY_ID } from '../data/eras';
import { RANK_BY_ID, PROGRESSION, WAR_PROGRESSION } from '../data/ranks';
import { JUTSU, RANK_ORDER, type JutsuRank } from '../data/jutsu';
import { FIGHTING_STYLES } from '../data/combat';
import { SHARINGAN_STAGES } from '../data/dojutsu';
import { BONDS } from '../data/social';

const BONDS_DESC: Record<string, string> = Object.fromEntries(BONDS.map((b) => [b.id, b.desc]));

export interface Person {
  name: string;
  role: string;
  clan?: string;
  status?: string;
  note?: string;
}

export interface KnownJutsu {
  name: string;
  rank: JutsuRank | '—';
  type: string;
  how: string;
  mastery: 'Mastered' | 'Proficient' | 'Competent' | 'Learning';
  src: Source;
}

export interface Details {
  given: string;
  surname: string;
  name: string;
  age: number;
  height: number;
  weight: number;
  hair: string;
  eyes: string;
  skin: string;
  build: string;
  outfit: string;
  birthday: string;
  zodiac: string;
  bloodType: string;
  country: string;
  fear: string;
  dream: string;
  family: Person[];
  friends: Person[];
  rivals: Person[];
  enemies: Person[];
  mentor?: Person;
  jutsu: KnownJutsu[];
  missions: { D: number; C: number; B: number; A: number; S: number; total: number; success: number; failed: number; years: number };
  battles: string[];
  criminal: string[];
  weaknesses: { text: string; from: string }[];
  medical: string[];
  strengths: string[];
  backstory: string;
  rankPath: string[];
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function zodiacOf(month: number, day: number): string {
  for (const [sign, mo, last] of ZODIAC) if (month < mo || (month === mo && day <= last)) return sign;
  return 'Capricorn';
}

const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function personName(rng: Rng, female: boolean, surname?: string): string {
  const g = pick(female ? NAMES_F : NAMES_M, rng);
  return surname ? `${surname} ${g}` : `${pick(SURNAMES, rng)} ${g}`;
}

/** Tags describing what the character has access to, used to match jutsu requirements. */
export function jutsuTags(c: Ctx, comp: Computed): Set<string> {
  const t = new Set<string>();
  for (const n of [...comp.natures, ...comp.kgNatures]) t.add(n);
  if (!c.clan.civilian) t.add(`clan:${c.clan.id}`);
  if (c.clan2 && c.inherited.some((x) => x.secondary)) t.add(`clan:${c.clan2.id}`);
  if (c.kg) t.add(`kg:${c.kg.id}`);
  for (const e of [c.eye, c.secondEye]) {
    if (!e) continue;
    t.add(`eye:${e.id}`);
    t.add(`eyefam:${e.family}`);
  }
  const si = STAGE_ORDER.indexOf(c.stage);
  for (let i = 1; i <= si; i++) t.add(`stage:${STAGE_ORDER[i]}`);
  for (const k of ['msAbility1', 'msAbility2']) if (c.id(k)) t.add(`ms:${c.id(k)}`);
  const su = c.id('susanoo');
  if (su && su !== 'none') {
    t.add('susanoo');
    t.add(`susanoo:${su}`);
  }
  if (c.beast) {
    t.add('beast');
    t.add(`beast:${c.beast.id}`);
    if (c.is('beastBond', 'cooperative', 'partners')) t.add('beastcoop');
  }
  if (c.sage) {
    t.add('sage');
    t.add(`sage:${c.sage.id}`);
  }
  if (c.summon) {
    t.add('summoned');
    t.add(`summon:${c.summon.id}`);
  }
  if (c.trainer) {
    t.add(`trainer:${c.trainer.id}`);
    for (const tag of c.trainer.tags) t.add(`ttag:${tag}`);
  }
  for (const [k, p] of [['fightingStyle', 'style'], ['taijutsuStyle', 'tstyle'], ['weapon', 'weapon'], ['gear', 'gear']] as const) {
    const v = c.id(k);
    if (v) t.add(`${p}:${v}`);
  }
  for (const tr of c.traits) t.add(`trait:${tr}`);
  t.add(`village:${c.vkey}`);
  t.add(`exp:${c.experiment}`);
  return t;
}

export function reqOk(req: string[], tags: Set<string>): boolean {
  return req.every((tok) => tok.split('|').some((alt) => tags.has(alt)));
}

function masteryOf(margin: number): KnownJutsu['mastery'] {
  return margin >= 20 ? 'Mastered' : margin >= 9 ? 'Proficient' : margin >= 0 ? 'Competent' : 'Learning';
}

export function knownJutsu(char: Character, c = new Ctx(char), comp = compute(char)): KnownJutsu[] {
  const tags = jutsuTags(c, comp);
  const rng = seeded(char.seed ^ hashStr('jutsu'));
  const T = c.tier;
  const academy = c.rank.id === 'academy';
  const out: KnownJutsu[] = [];
  const seen = new Set<string>();
  const add = (k: KnownJutsu) => {
    const key = k.name.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(k);
  };
  const baseP: Record<JutsuRank, number> = { E: 0.95, D: 0.8, C: 0.55, B: 0.38, A: 0.26, S: 0.14 };
  const tierBoost = clamp((T - 20) / 60, 0, 1);
  for (const j of JUTSU) {
    const r = rng();
    if (!reqOk(j.req, tags)) continue;
    if (academy && RANK_ORDER.indexOf(j.r) > 2) continue;
    if (c.era === 'warring' && j.r === 'E' && j.id !== 'substitution') continue;
    let margin = 99;
    let ok = true;
    for (const [k, need] of Object.entries(j.min)) {
      const have = comp.v(k as StatKey);
      margin = Math.min(margin, have - need);
      if (have < need - 6) ok = false;
    }
    if (!ok) continue;
    let p = baseP[j.r] + tierBoost * (RANK_ORDER.indexOf(j.r) >= 3 ? 0.3 : 0.1);
    if (j.req.length) p = Math.min(0.95, p * 1.8);
    if (r > p) continue;
    if (margin === 99) margin = (T - 20 - RANK_ORDER.indexOf(j.r) * 8) / 1.5;
    const how = j.req.some((x) => x.startsWith('trainer:') || x.startsWith('ttag:')) && c.trainer ? `Taught by ${c.trainer.name}` : j.req.some((x) => /^(clan|kg|eye|eyefam|stage|ms|susanoo)/.test(x)) ? 'Bloodline' : j.req.some((x) => /^(beast|sage|summon)/.test(x)) ? 'Contract or power' : 'Studied';
    add({ name: j.n, rank: j.r, type: j.t, how, mastery: masteryOf(margin), src: j.src });
  }
  if (c.trainer) for (const n of c.trainer.jutsu) if (rng() < 0.75) add({ name: n, rank: '—', type: 'Mentor’s art', how: `Taught by ${c.trainer.name}`, mastery: masteryOf((T - 40) / 1.5), src: c.trainer.source });
  if (!c.clan.civilian) for (const n of c.clan.techniques) if (rng() < (c.heritage === 'adopted' ? 0.3 : 0.55)) add({ name: n, rank: '—', type: 'Clan technique', how: `${c.clan.name} clan`, mastery: masteryOf((T - 34) / 1.5), src: c.clan.source });
  if (c.kg) {
    const mult = comp.mult.kg;
    const n = Math.max(1, Math.round(c.kg.active.length * mult));
    for (const a of c.kg.active.slice(0, n)) add({ name: a, rank: '—', type: 'Kekkei genkai', how: c.kg.name, mastery: masteryOf((mult - 0.7) * 60), src: c.kg.source });
  }
  for (const g of char.growth?.extraJutsu ?? []) add({ name: g, rank: '—', type: 'Learned in training', how: 'Training', mastery: 'Competent', src: 'mixed' });
  const order = (k: KnownJutsu) => (k.rank === '—' ? 2.5 : RANK_ORDER.indexOf(k.rank));
  return out.sort((a, b) => order(b) - order(a));
}

const CLAN_LINE: Record<string, string> = {
  heir: 'as heir to the main family of the {c} clan',
  main: 'in the main family of the {c} clan',
  branch: 'in a branch family of the {c} clan',
  distant: 'as a distant relative of the {c} clan’s main line',
  elder_grandchild: 'as the grandchild of a {c} clan elder',
  outcast: 'as an outcast of the {c} clan',
  illegitimate: 'as an unrecognised child of the {c} clan',
  last: 'as the last survivor of the {c} clan',
};
const CIV_LINE: Record<string, string> = {
  merchant: 'in a merchant family',
  farmer: 'in a farming family',
  artisan: 'in an artisan family',
  first_gen: 'as the first shinobi of their family',
  minor_ninja: 'in a minor shinobi family',
  orphanage: 'in an orphanage',
  noble: 'in a noble family serving the daimyō',
  street: 'as a street urchin',
};
function civLine(id: string | undefined): string {
  return CIV_LINE[id ?? ''] ?? 'in a civilian family';
}
function clanLine(id: string | undefined, clan: string): string {
  return (CLAN_LINE[id ?? ''] ?? 'as a member of the {c} clan').replace('{c}', clan);
}
const REP_LINE: Record<string, string> = {
  unknown: ' whose name few outside the squad would recognise',
  respected: ', respected as dependable',
  admired: ' whom younger shinobi look up to',
  feared: ' whose name makes enemies hesitate',
  notorious: ', notorious for something terrible',
  hero: ' and a hero whose deeds are taught at the Academy',
  disgraced: ' whose name carries shame',
  bingo_b: ' with a B-rank bounty in enemy Bingo Books',
  bingo_s: ' with an S-rank bounty in every Bingo Book',
  flee: ' so dangerous that enemy villages order a flee-on-sight response',
};
function repLine(id: string | undefined): string {
  return REP_LINE[id ?? ''] ?? '';
}

export function buildDetails(char: Character): Details {
  const c = new Ctx(char);
  const comp = compute(char);
  const rng = seeded(char.identitySeed);
  const female = c.id('gender') === 'female';
  const age = c.age;

  // Names.
  const clan = c.clan;
  let surname = clan.surname ?? clan.name;
  if (!surname || clan.civilian || clan.id === 'unknown') surname = pick(SURNAMES, rng);
  const given = pick(female ? NAMES_F : NAMES_M, rng);
  let name = `${surname} ${given}`;
  if (char.customName) name = char.customName;

  // Body.
  const grownH = female ? irange(rng, 152, 176) : irange(rng, 162, 192);
  const childScale = age >= 17 ? 1 : age >= 14 ? 0.93 : age >= 11 ? 0.84 : 0.74;
  const elderScale = age >= 70 ? 0.95 : 1;
  const height = Math.round(grownH * childScale * elderScale);
  const bmi = 19 + comp.v('str') / 25 + (c.is('feature', 'small') ? -1 : 0) + (c.hasClan('akimichi') ? 6 : 0);
  const weight = Math.round(bmi * (height / 100) ** 2);
  const hair = age >= 62 && rng() < 0.7 ? 'grey' : pick(clan.hair?.length ? clan.hair : HAIR, rng);
  let eyes = pick(clan.eyes?.length ? clan.eyes : EYES, rng);
  const eye = c.eye;
  if (eye?.family === 'byakugan') eyes = 'pale, pupil-less (Byakugan)';
  else if (eye?.family === 'rinnegan') eyes = 'ripple-patterned lavender (Rinnegan)';
  else if (eye?.family === 'tenseigan') eyes = 'luminous blue (Tenseigan)';
  else if (eye?.family === 'sharingan') eyes = c.transplanted && c.oneEye ? `${eyes}; one red Sharingan, usually covered` : `${eyes}, red with tomoe when active`;
  else if (eye) eyes = `${eyes}, shifting when the ${eye.name} activates`;
  const skin = pick(clan.skin?.length ? clan.skin : SKIN, rng);
  const build = comp.v('str') > 70 ? pick(['muscular', 'broad-shouldered', 'powerful'], rng) : comp.v('spd') > 70 ? pick(['lean', 'wiry', 'athletic'], rng) : pick(BUILDS, rng);
  const outfit = pick(STYLES_OUTFIT, rng);
  const month = irange(rng, 1, 12);
  const day = irange(rng, 1, 28);
  const birthday = `${day} ${MONTHS[month - 1]}`;
  const zodiac = zodiacOf(month, day);
  const bloodType = pick(BLOOD_TYPES, rng);
  const fear = pick(FEARS, rng);
  const dream = pick(DREAMS, rng);

  // Family.
  const family: Person[] = [];
  const h = c.heritage;
  const clan2 = c.clan2;
  const dead = (p: number) => (rng() < p ? 'Deceased' : 'Alive');
  const orphaned = c.is('bond', 'orphaned', 'massacre') || h === 'orphan' || c.is('clanStatus', 'last', 'orphanage');
  const parentDeath = orphaned ? 1 : clamp(0.1 + age / 120 + (c.era === 'warring' ? 0.25 : 0), 0, 0.95);
  const parentClan = (second: boolean) => {
    if (h === 'unknown_parent' && second) return { clan: 'Unknown', sur: pick(SURNAMES, rng) };
    if (h === 'civilian' && second) return { clan: 'Civilian', sur: pick(SURNAMES, rng) };
    if (second && clan2) return { clan: clan2.name, sur: clan2.surname || clan2.name };
    if (h === 'adopted' && clan2) return { clan: clan2.name, sur: clan2.surname || clan2.name };
    return { clan: clan.civilian ? 'Civilian' : clan.name, sur: surname };
  };
  if (h === 'orphan') {
    family.push({ name: 'Unknown', role: 'Mother', status: 'Unknown', note: 'Never knew her' }, { name: 'Unknown', role: 'Father', status: 'Unknown', note: 'Never knew him' });
  } else {
    const fatherFirst = rng() < 0.5;
    for (const [role, isFemale, second] of [['Father', false, !fatherFirst], ['Mother', true, fatherFirst]] as const) {
      const pc = parentClan(second);
      const nm = pc.clan === 'Unknown' ? 'Unknown' : personName(rng, isFemale, pc.sur);
      family.push({ name: nm, role: h === 'adopted' ? `Birth ${role.toLowerCase()}` : role, clan: pc.clan, status: pc.clan === 'Unknown' ? 'Unknown' : dead(parentDeath) });
    }
    if (h === 'adopted') family.push({ name: personName(rng, rng() < 0.5, surname), role: 'Adoptive parent', clan: clan.name, status: dead(parentDeath * 0.7) });
  }
  const sibs = irange(rng, 0, c.era === 'warring' ? 4 : 2);
  for (let i = 0; i < sibs; i++) {
    const f = rng() < 0.5;
    const older = rng() < 0.5;
    family.push({ name: personName(rng, f, surname), role: `${older ? 'Older' : 'Younger'} ${f ? 'sister' : 'brother'}`, clan: clan.civilian ? undefined : clan.name, status: dead(c.is('clanStatus', 'last') ? 1 : c.era === 'warring' ? 0.45 : 0.12) });
  }
  if (c.is('bond', 'secret_sibling')) family.push({ name: personName(rng, rng() < 0.5), role: 'Secret half-sibling', status: 'Alive', note: 'Identity hidden' });
  if (c.is('bond', 'pact')) family.push({ name: personName(rng, !female, pick(CLANS.filter((x) => !x.civilian && x.surname !== '').map((x) => x.surname ?? x.name), rng)), role: 'Betrothed (political pact)', status: 'Alive' });

  // Relationships.
  const friends: Person[] = [];
  const nf = clamp(1 + Math.round((comp.v('team') + comp.v('kind')) / 60), 1, 4);
  for (let i = 0; i < nf; i++) friends.push({ name: personName(rng, rng() < 0.5), role: pick(['Teammate', 'Childhood friend', 'Academy classmate', 'Drinking buddy', 'Fellow apprentice', 'Medical-corps friend'], rng) });
  if (c.is('bond', 'cell')) friends.unshift({ name: personName(rng, rng() < 0.5), role: 'Squadmate (inseparable)' }, { name: personName(rng, rng() < 0.5), role: 'Squadmate (inseparable)' });
  const rivals: Person[] = [{ name: personName(rng, rng() < 0.5), role: c.is('bond', 'rival') ? 'Lifelong rival' : pick(['Academy rival', 'Rival from another village', 'Clan rival'], rng) }];
  const enemies: Person[] = [];
  if (c.is('bond', 'enemy', 'friend_rogue', 'betrayed', 'massacre', 'feud')) {
    const role = ({ enemy: 'Missing-nin who took everything', friend_rogue: 'Former best friend, now rogue', betrayed: 'The teammate who betrayed them', massacre: 'The one responsible for the massacre', feud: 'Head of the rival clan' } as any)[c.id('bond')!];
    enemies.push({ name: personName(rng, rng() < 0.5), role });
  }
  if (c.rogue) enemies.push({ name: personName(rng, rng() < 0.5), role: 'Hunter-nin on their trail' });
  if (comp.v('aggr') > 65 || rng() < 0.35) enemies.push({ name: personName(rng, rng() < 0.5), role: pick(['Enemy jōnin from a rival village', 'Bounty hunter', 'Rogue scientist', 'Former mentor’s killer'], rng) });
  const mentor = c.trainer ? { name: c.trainer.name, role: 'Mentor', note: c.trainer.specialty, status: c.is('trainerBond', 'lost') ? 'Deceased' : undefined } : undefined;

  // Missions.
  const startAge = c.era === 'warring' ? 8 : 12;
  const years = Math.max(0, age - startAge);
  const rk = c.rank;
  const path = rk.id === 'missing' || rk.id === 'w_exile' ? (c.res('rank')?.extra?.formerRank as string | undefined) : rk.id;
  const prog = c.era === 'warring' ? WAR_PROGRESSION : PROGRESSION;
  const idx = path ? prog.indexOf(path) : -1;
  const rankPath = idx >= 0 ? prog.slice(0, idx + 1) : path ? ['genin', path] : ['genin'];
  if (rk.id !== path) rankPath.push(rk.id);
  const m = { D: 0, C: 0, B: 0, A: 0, S: 0 } as Record<'D' | 'C' | 'B' | 'A' | 'S', number>;
  let left = years;
  const per = rankPath.filter((r) => r !== 'academy');
  per.forEach((r, i) => {
    const R = RANK_BY_ID[r];
    if (!R) return;
    const y = i === per.length - 1 ? left : Math.min(left, irange(rng, 1, 3));
    left -= y;
    (['D', 'C', 'B', 'A', 'S'] as const).forEach((k, j) => (m[k] += Math.round(R.missions[j] * y * (0.7 + rng() * 0.6))));
  });
  const total = m.D + m.C + m.B + m.A + m.S;
  const success = clamp(Math.round(58 + comp.overall * 0.55 + comp.v('biq') * 0.1), 55, 99);
  const missions = { ...m, total, success, failed: Math.round(total * (1 - success / 100)), years };

  // Battles from era events.
  const era = ERA_BY_ID[c.era];
  const battles = era.events.filter((e) => age >= e.minAge && rng() < 0.75).map((e) => `${e.name}: ${e.desc}`);
  const ach = c.res('achievement');
  if (ach && ach.optionId !== 'none') battles.unshift(`${ach.label}.`);

  const criminal: string[] = [];
  if (c.rogue) {
    const pool = [`Desertion from ${c.village.short}`, 'Assassination of a daimyō’s retainer', 'Theft of a forbidden scroll', 'Attacking hunter-nin', 'Mercenary work for warlords', 'Smuggling chakra-metal', 'Kidnapping for ransom', 'Destruction of a border outpost'];
    criminal.push(...sample(pool, irange(rng, 1, 3), rng));
    if (c.transplanted && c.method === 'stolen') criminal.push('Theft of a dōjutsu');
    if (c.is('achievement', 'recruited')) criminal.push('Suspected Akatsuki affiliation');
  } else if (c.method === 'stolen') criminal.push('Suspected theft of a dōjutsu (unproven)');

  // Weaknesses.
  const weaknesses: { text: string; from: string }[] = [];
  const flaw = c.res('flaw');
  if (flaw) weaknesses.push({ text: flaw.label, from: 'Flaw' });
  for (const d of clan.disadvantages.slice(0, 2)) weaknesses.push({ text: d, from: clan.civilian ? 'Civilian background' : `${clan.name} clan` });
  if (c.kg) for (const d of c.kg.drawbacks) weaknesses.push({ text: d, from: c.kg.name });
  if (eye) for (const d of eye.weaknesses.slice(0, 3)) weaknesses.push({ text: d, from: eye.name });
  const st = SHARINGAN_STAGES.find((s) => s.id === c.stage);
  if (st && st.id !== 'none' && eye?.family === 'sharingan') weaknesses.push({ text: st.drawback, from: st.label });
  if (c.beast) for (const d of c.beast.drawbacks) weaknesses.push({ text: d, from: c.beast.label });
  if (c.sage) for (const d of c.sage.drawbacks) weaknesses.push({ text: d, from: c.sage.label });
  const fs = FIGHTING_STYLES.find((s) => s.id === c.id('fightingStyle'));
  if (fs) for (const d of fs.weaknesses) weaknesses.push({ text: d, from: fs.label });
  if (c.weapon) for (const d of c.weapon.cons.slice(0, 1)) weaknesses.push({ text: d, from: c.weapon.label });
  for (const s of comp.synergies.filter((x) => x.negative)) weaknesses.push({ text: `${s.label}: ${s.desc}`, from: 'Anti-synergy' });

  // Transplant medical requirements.
  const medical: string[] = [];
  if (c.transplanted && eye) {
    if (c.is('eyeCompat', 'rejected')) medical.push('Weekly immunosuppressant seals and chakra-suppression therapy to stop rejection.');
    if (c.is('eyeCompat', 'poor', 'partial')) medical.push('Monthly examinations by a medical ninja to monitor inflammation.');
    if (eye.family === 'sharingan' && !c.hasClan('uchiha')) medical.push('Cannot deactivate the Sharingan: the eye must stay covered when not in combat to limit the drain.');
    if (c.is('eyeCondition', 'degrading')) medical.push('The eye is degrading and will need replacing within a few years.');
    if (c.is('eyeCondition', 'damaged')) medical.push('Partial blindness in the implanted eye; needs a medic to clear scar tissue.');
    if (c.is('transplantResult', 'severe')) medical.push('Chronic nerve pain; pain-suppression pills before every fight.');
    if (c.is('eyeCount', 'arm')) medical.push('The grafted arm needs Hashirama-cell maintenance and a sealing wrap at all times.');
    if (!medical.length) medical.push('Routine yearly check-up; the eye is stable.');
  }
  if (c.experiment !== 'none') medical.push(`Experimental body (${c.res('experiment')?.label}): requires specialised medical care.`);

  // Strengths.
  const top = [...comp.power].filter((p) => p.id !== 'pot').sort((a, b) => b.value - a.value).slice(0, 3);
  const strengths = [...top.map((p) => `${p.label} (${p.value})`), ...(fs?.strengths ?? []), ...comp.synergies.filter((s) => !s.negative).map((s) => s.label)];

  // Backstory.
  const r = (id: string) => c.res(id)?.label;
  const pron = female ? ['she', 'her'] : ['he', 'his'];
  const parts: string[] = [];
  const where = c.era === 'warring' ? `the ${c.village.name}` : c.village.name;
  parts.push(`Born on ${birthday} in the ${countryName(c.id('country') ?? '')} during the ${era.name}, ${given} grew up ${clan.civilian || clan.id === 'unknown' ? civLine(c.id('clanStatus')) : clanLine(c.id('clanStatus'), clan.name)}, belonging to ${where}.`);
  if (h !== 'pure' && r('heritage')) parts.push(`${r('heritage')}${clan2 ? ` (${clan2.name} blood)` : ''}.`);
  const bondId = c.id('bond');
  if (bondId) parts.push(`${r('bond')}: ${lc(BONDS_DESC[bondId] ?? '')}`);
  if (c.trainer) {
    const who = ({ parent: 'Taught by their own parent', self: 'Entirely self-taught', academy: 'Taught only by Academy instructors', elder: 'Raised in the arts by a clan elder', masked: 'Trained in secret by a masked mentor whose face they never saw' } as Record<string, string>)[c.trainer.id] ?? `Trained by ${c.trainer.name}`;
    parts.push(`${who}, ${pron[0]} took one lesson to heart: “${c.trainer.lessons[0] ?? c.trainer.specialty}.”`.replace('.”.', '.”').replace('?.”', '?”').replace('!.”', '!”'));
  }
  if (c.kg) parts.push(`${pron[1][0].toUpperCase() + pron[1].slice(1)} blood carries ${c.kg.name}.`);
  if (eye) parts.push(`${pron[0][0].toUpperCase() + pron[0].slice(1)} ${({ born: 'was born with', inherited: 'awakened', transplant: 'received', stolen: 'stole', experimental: 'was implanted with', mutation: 'developed', awakening: 'awakened' } as any)[c.method] ?? 'has'} the ${eye.name}${c.stage !== 'none' && eye.family === 'sharingan' ? ` (${st?.label})` : ''}.`);
  if (c.beast) parts.push(`${c.beast.label} is sealed inside ${female ? 'her' : 'him'}.`);
  if (c.sage) parts.push(`${pron[0][0].toUpperCase() + pron[0].slice(1)} can enter ${c.sage.label.replace(' potential', '')}.`);
  parts.push(`Driven by one goal (${lc(r('motivation') ?? 'to survive')}), ${pron[0]} is now ${/^[aeiouAEIOU]/.test(rk.label) ? 'an' : 'a'} ${rk.label}${rk.id === 'missing' && c.res('rank')?.extra?.formerLabel ? `, formerly ${c.res('rank')!.extra!.formerLabel}` : ''}${repLine(c.id('reputation'))}.`);
  const backstory = parts.join(' ');

  return {
    given,
    surname,
    name,
    age,
    height,
    weight,
    hair,
    eyes,
    skin,
    build,
    outfit,
    birthday,
    zodiac,
    bloodType,
    country: countryName(c.id('country') ?? ''),
    fear,
    dream,
    family,
    friends,
    rivals,
    enemies,
    mentor,
    jutsu: knownJutsu(char, c, comp),
    missions,
    battles,
    criminal,
    weaknesses,
    medical,
    strengths,
    backstory,
    rankPath: rankPath.map((x) => RANK_BY_ID[x]?.label ?? x),
  };
}

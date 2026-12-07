// Read-only view over a character's results, used by step option builders, stat calculation and details.
import type { Character, EraId, Nature, Result } from './types';
import { CLAN_BY_ID, type Clan, type ClanAbility } from '../data/clans';
import { VILLAGE_BY_ID, type Village } from '../data/villages';
import { AGE_BRACKETS, RANK_BY_ID, type Rank } from '../data/ranks';
import { KG_BY_ID, type KekkeiGenkai } from '../data/kekkeiGenkai';
import { DOJUTSU_BY_ID, type Dojutsu, type Method } from '../data/dojutsu';
import { TRAINERS, SUMMONS, type Trainer, type Summon } from '../data/allies';
import { SAGE_MODES, TAILED_BEASTS, type SageMode, type TailedBeast } from '../data/powers';
import { WEAPONS, type Weapon } from '../data/combat';

const TRAINER_BY_ID = Object.fromEntries(TRAINERS.map((t) => [t.id, t]));
const SUMMON_BY_ID = Object.fromEntries(SUMMONS.map((t) => [t.id, t]));
const SAGE_BY_ID = Object.fromEntries(SAGE_MODES.map((t) => [t.id, t]));
const BEAST_BY_ID = Object.fromEntries(TAILED_BEASTS.map((t) => [t.id, t]));
const WEAPON_BY_ID = Object.fromEntries(WEAPONS.map((t) => [t.id, t]));

export const STAGE_ORDER = ['none', 't1', 't2', 't3', 'ms', 'ems'];

export class Ctx {
  constructor(public char: Character) {}

  res(id: string): Result | undefined {
    return this.char.results[id];
  }
  id(id: string): string | undefined {
    return this.char.results[id]?.optionId;
  }
  is(id: string, ...vals: string[]): boolean {
    const v = this.id(id);
    return v !== undefined && vals.includes(v);
  }

  get mode() {
    return this.char.setup.mode;
  }
  get era(): EraId {
    return (this.id('era') as EraId) ?? (this.char.setup.era !== 'random' ? this.char.setup.era : 'part1');
  }
  get clan(): Clan {
    return CLAN_BY_ID[this.id('clan') ?? 'civilian'] ?? CLAN_BY_ID.civilian;
  }
  get clan2(): Clan | undefined {
    const id = this.id('secondClan');
    return id ? CLAN_BY_ID[id] : undefined;
  }
  hasClan(id: string): boolean {
    return this.clan.id === id || this.clan2?.id === id;
  }
  get heritage(): string {
    return this.id('heritage') ?? 'pure';
  }
  get village(): Village {
    return VILLAGE_BY_ID[this.id('village') ?? ''] ?? VILLAGE_BY_ID[this.era === 'warring' ? 'w_fire' : 'konoha'];
  }
  /** Modern village id (Warring States territories map to the village they become). */
  get vkey(): string {
    const v = this.village;
    return v.proto ?? v.id;
  }
  get rogue(): boolean {
    return !!this.village.rogue || this.is('rank', 'missing', 'w_exile');
  }

  /** Inheritance-board picks resolved to abilities. */
  get inherited(): { ab: ClanAbility; clan: Clan; secondary: boolean }[] {
    const picks = this.res('clanInheritance')?.picks ?? [];
    const out: { ab: ClanAbility; clan: Clan; secondary: boolean }[] = [];
    for (const p of picks) {
      const secondary = p.startsWith('2:');
      const clan = secondary ? this.clan2 : this.clan;
      const ab = clan?.abilities.find((a) => a.id === (secondary ? p.slice(2) : p));
      if (ab && clan) out.push({ ab, clan, secondary });
    }
    return out;
  }
  get genes(): Set<string> {
    return new Set(this.inherited.filter((x) => x.ab.gene).map((x) => x.ab.gene!));
  }
  get kgGenes(): Set<string> {
    return new Set(this.inherited.filter((x) => x.ab.kg).map((x) => x.ab.kg!));
  }

  get ageIdx(): number {
    const i = AGE_BRACKETS.findIndex((a) => a.id === this.id('age'));
    return i < 0 ? 2 : i;
  }
  get baseAge(): number {
    return this.res('age')?.extra?.years ?? 14;
  }
  get age(): number {
    return this.baseAge + (this.char.growth?.years ?? 0);
  }
  get baseRank(): Rank {
    return RANK_BY_ID[this.id('rank') ?? 'genin'] ?? RANK_BY_ID.genin;
  }
  get rank(): Rank {
    const g = this.char.growth?.rank;
    return (g && RANK_BY_ID[g]) || this.baseRank;
  }
  /** Rank tier used for base stats; missing-nin use their former tier. */
  tierOf(r: Rank): number {
    if (r.tier) return r.tier;
    return this.res('rank')?.extra?.tier ?? 40;
  }
  get tier(): number {
    return this.tierOf(this.rank);
  }
  get baseTier(): number {
    return this.tierOf(this.baseRank);
  }
  get nature1(): Nature | undefined {
    return this.id('nature1') as Nature | undefined;
  }
  get nature2(): Nature | undefined {
    return this.id('nature2') as Nature | undefined;
  }
  get natureCount(): number {
    return this.res('natureCount')?.extra?.count ?? 1;
  }
  get kg(): KekkeiGenkai | undefined {
    const id = this.id('kekkeiGenkai');
    return id && id !== 'none' ? KG_BY_ID[id] : undefined;
  }
  get method(): Method {
    return (this.id('dojutsuMethod') as Method) ?? 'none';
  }
  get eye(): Dojutsu | undefined {
    if (this.method === 'none') return undefined;
    const id = this.id('dojutsu');
    return id ? DOJUTSU_BY_ID[id] : undefined;
  }
  get eyeFamily(): string | undefined {
    return this.eye?.family;
  }
  get transplanted(): boolean {
    return ['transplant', 'stolen', 'experimental'].includes(this.method);
  }
  get oneEye(): boolean {
    return this.transplanted && this.is('eyeCount', 'one', 'arm');
  }
  get stage(): string {
    const e = this.eye;
    if (!e) return 'none';
    if (e.id === 'mangekyo') return this.id('sharinganStage') === 'ems' ? 'ems' : 'ms';
    if (e.id === 'eternal') return 'ems';
    if (e.family !== 'sharingan') return 'none';
    return this.id('sharinganStage') ?? 'none';
  }
  stageAtLeast(s: string): boolean {
    return STAGE_ORDER.indexOf(this.stage) >= STAGE_ORDER.indexOf(s);
  }
  get secondEye(): Dojutsu | undefined {
    const id = this.id('secondDojutsu');
    return id && id !== 'none' ? DOJUTSU_BY_ID[id] : undefined;
  }
  get trainer(): Trainer | undefined {
    return TRAINER_BY_ID[this.id('trainer') ?? ''];
  }
  get summon(): Summon | undefined {
    const s = SUMMON_BY_ID[this.id('summon') ?? ''];
    return s && s.id !== 'none' ? s : undefined;
  }
  get sage(): SageMode | undefined {
    const s = SAGE_BY_ID[this.id('sage') ?? ''];
    return s && s.id !== 'none' ? s : undefined;
  }
  get beast(): TailedBeast | undefined {
    const s = BEAST_BY_ID[this.id('tailedBeast') ?? ''];
    return s && s.id !== 'none' ? s : undefined;
  }
  get weapon(): Weapon | undefined {
    const w = WEAPON_BY_ID[this.id('weapon') ?? ''];
    return w && w.id !== 'none' ? w : undefined;
  }
  get traits(): string[] {
    return ['trait1', 'trait2', 'trait3'].map((k) => this.id(k)).filter((x): x is string => !!x && x !== 'none');
  }
  hasTrait(id: string): boolean {
    return this.traits.includes(id);
  }
  get experiment(): string {
    return this.id('experiment') ?? 'none';
  }
  get mutation(): string {
    return this.id('mutation') ?? 'none';
  }
  /** Bloodlines in the character's ancestry that carry Indra's and Asura's chakra. */
  get indraAsura(): { indra: boolean; asura: boolean } {
    const ids = [this.clan.id, this.clan2?.id];
    const indra = ids.includes('uchiha') || ids.includes('hagoromo') || ids.includes('otsutsuki') || this.inherited.some((x) => x.ab.id === 'indra_echo');
    const asura =
      ids.includes('senju') || ids.includes('uzumaki') || ids.includes('hagoromo') || ids.includes('otsutsuki') ||
      ['hashirama_cells', 'wood_infant'].includes(this.experiment) || this.inherited.some((x) => x.ab.id === 'asura_echo');
    return { indra, asura };
  }
}

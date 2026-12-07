// The full character sheet: 21 tabs covering every rolled system, with stat bars and modifier breakdowns.
import { useMemo, useState, type ReactNode } from 'react';
import type { Character, Nature, Rarity, StatKey } from '../engine/types';
import { compute, type Computed } from '../engine/calc';
import { buildDetails, type Details } from '../engine/details';
import { Ctx } from '../engine/ctx';
import { STATS } from '../engine/stats';
import { NATURE_INFO, STEP_BY_ID, countryName } from '../engine/steps';
import { ARCS } from '../engine/growth';
import { ERA_BY_ID } from '../data/eras';
import { METHOD_INFO, SHARINGAN_STAGES } from '../data/dojutsu';
import { TRAITS } from '../data/traits';
import { FIGHTING_STYLES } from '../data/combat';
import { RANK_ORDER, JUTSU_RANK_COLOR } from '../data/jutsu';
import { REPUTATIONS } from '../data/social';
import { Badge, Bar, Card, KV, List, Src, StatGrid, StatRow, optionOf, statKeys, valueColor } from './common';
import { ModChips } from './WheelPanel';
import { rc } from './format';
import { m as parseMods } from '../engine/stats';

export const TABS = [
  'Identity',
  'Clan',
  'Village',
  'Bloodline',
  'Kekkei Genkai',
  'Dōjutsu',
  'Chakra',
  'Attributes',
  'Combat',
  'Jutsu',
  'Weapons',
  'Summons',
  'Trainer',
  'Special traits',
  'Sage Mode',
  'Tailed Beast',
  'Relationships',
  'Missions',
  'Potential',
  'Weaknesses',
  'Overall Power',
] as const;
export type Tab = (typeof TABS)[number];

interface P {
  char: Character;
  c: Ctx;
  comp: Computed;
  d: Details;
  onRename: (name: string) => void;
}

const groupKeys = (g: string): StatKey[] => STATS.filter((s) => s.group === g).map((s) => s.key);

function Res({ c, id, label }: { c: Ctx; id: string; label?: string }) {
  const r = c.res(id);
  if (!r) return null;
  const o = optionOf(c.char, id, c);
  return (
    <div className="resline">
      <div className="rl-top">
        <span className="rl-k">{label ?? STEP_BY_ID[id]?.title ?? id}</span>
        <Badge r={r.rarity} />
      </div>
      <b style={{ color: rc(r.rarity) }}>{r.label}</b>
      {o?.desc && <p className="small">{o.desc}</p>}
      {r.exception && <p className="exception small">Lore exception: {r.exception}</p>}
      {r.mods.length > 0 && <ModChips mods={r.mods} max={8} />}
    </div>
  );
}

function None({ children }: { children: ReactNode }) {
  return <div className="none-card">{children}</div>;
}

// ── Tabs ────────────────────────────────────────────────────────────────
function Identity({ char, c, d, comp, onRename }: P) {
  const [name, setName] = useState(char.customName ?? '');
  return (
    <div className="tab-grid">
      <Card title="Name" tone="paper">
        <p className="bigname">{d.name}</p>
        <div className="rename">
          <input id="rename" value={name} placeholder={`${d.surname} ${d.given}`} onChange={(e) => setName(e.target.value)} aria-label="Custom name" maxLength={40} />
          <button className="btn small" onClick={() => onRename(name.trim())}>
            {name.trim() ? 'Rename' : 'Use rolled name'}
          </button>
        </div>
      </Card>
      <Card title="Profile">
        <dl>
          <KV k="Gender">{c.res('gender')?.label}</KV>
          <KV k="Age">
            {d.age} ({comp.ageBracket.label.replace(/ \(.*/, '')})
          </KV>
          <KV k="Height">{d.height} cm</KV>
          <KV k="Weight">{d.weight} kg</KV>
          <KV k="Birthday">{d.birthday}</KV>
          <KV k="Zodiac">{d.zodiac}</KV>
          <KV k="Blood type">{d.bloodType}</KV>
          <KV k="Era">{ERA_BY_ID[c.era]?.name}</KV>
          <KV k="Rank">{c.rank.label}</KV>
        </dl>
      </Card>
      <Card title="Appearance">
        <dl>
          <KV k="Hair">{d.hair}</KV>
          <KV k="Eyes">{d.eyes}</KV>
          <KV k="Skin">{d.skin}</KV>
          <KV k="Build">{d.build}</KV>
          <KV k="Outfit">{d.outfit}</KV>
        </dl>
        <Res c={c} id="feature" label="Distinctive feature" />
      </Card>
      <Card title="Personality">
        <Res c={c} id="personality" />
        <Res c={c} id="motivation" />
        <dl>
          <KV k="Greatest fear">{d.fear}</KV>
          <KV k="Dream">{d.dream}</KV>
        </dl>
      </Card>
      <Card title="Strengths">
        <List items={d.strengths.slice(0, 8)} />
      </Card>
      <Card title="Flaws">
        <List items={d.weaknesses.slice(0, 5).map((w) => `${w.text} (${w.from})`)} />
      </Card>
      <Card title="Personality profile">
        <StatGrid lines={statKeys(groupKeys('personality'), comp.stats)} />
      </Card>
      <Card title="Backstory" tone="paper">
        <p className="story">{d.backstory}</p>
      </Card>
    </div>
  );
}

function Clan({ c }: P) {
  const cl = c.clan;
  const pop = typeof cl.population === 'string' ? cl.population : cl.population[c.era] ?? Object.values(cl.population)[0];
  return (
    <div className="tab-grid">
      <Card title={cl.name} r={cl.rarity}>
        <p>
          <Badge r={cl.rarity} /> <Src s={cl.source} /> {cl.original && <span className="src mini s-original">Original clan</span>}
        </p>
        <dl>
          <KV k="Status">{cl.status}</KV>
          <KV k="Reputation">{cl.reputation}</KV>
          <KV k="Population">{pop}</KV>
          <KV k="Potential">{cl.potential}/100</KV>
          <KV k="Gene dominance">{Math.round(cl.genetics.dominance * 100)}%</KV>
          <KV k="Mutation tendency">×{cl.genetics.mutation.toFixed(1)} the usual rate</KV>
        </dl>
        <p className="small">{cl.history}</p>
        {cl.awakening && <p className="small">Awakening: {cl.awakening}</p>}
        <ModChips mods={parseMods(cl.mods)} />
      </Card>
      <Card title={cl.civilian ? 'Family background' : 'Standing in the clan'}>
        <Res c={c} id="clanStatus" />
        <Res c={c} id="heritage" />
        <Res c={c} id="secondClan" label="Second bloodline" />
      </Card>
      <Card title="Clan traits">
        <List items={cl.traits} />
      </Card>
      <Card title="Advantages">
        <List items={cl.advantages} />
      </Card>
      <Card title="Disadvantages" tone="warn">
        <List items={cl.disadvantages} />
      </Card>
      <Card title="Exclusive techniques">
        <List items={cl.techniques} empty="No clan-exclusive techniques" />
      </Card>
      <Card title="Clan abilities and their inheritance odds">
        <div className="ab-list">
          {cl.abilities.map((a) => (
            <div key={a.id} className="ab">
              <span className="dot" style={{ background: rc(a.rarity) }} />
              <b>{a.name}</b> <span className="muted small">{a.kind} · {Math.round(a.chance * 1000) / 10}% base</span>
              <p className="small">{a.desc}</p>
            </div>
          ))}
          {!cl.abilities.length && <p className="muted">No hereditary abilities.</p>}
        </div>
      </Card>
    </div>
  );
}

function Village({ c }: P) {
  const v = c.village;
  return (
    <div className="tab-grid">
      <Card title={v.name} r={v.rarity}>
        <p>
          <Badge r={v.rarity} /> <Src s={v.source} /> {v.rogue && <span className="src mini s-original">Rogue</span>}
        </p>
        <dl>
          <KV k="Country">{countryName(c.id('country') ?? v.country)}</KV>
          <KV k="Leader">{v.kage}</KV>
          <KV k="Reputation">{v.reputation}</KV>
        </dl>
        <p className="small">{v.history}</p>
        <ModChips mods={parseMods(v.mods)} />
      </Card>
      <Card title="Country">
        <Res c={c} id="country" />
      </Card>
      <Card title="Bonuses">
        <List items={v.bonuses} />
      </Card>
      <Card title="Training methods">
        <List items={v.training} />
      </Card>
      <Card title="Village techniques">
        <List items={v.techniques} />
      </Card>
      <Card title="Equipment">
        <List items={v.equipment} />
      </Card>
      <Card title="Allies and rivals">
        <dl>
          <KV k="Allies">{v.allies.join(', ') || 'None'}</KV>
          <KV k="Rivals">{v.rivals.join(', ') || 'None'}</KV>
        </dl>
      </Card>
      <Card title="Disadvantages" tone="warn">
        <List items={v.disadvantages} />
      </Card>
      <Card title="Typical missions">
        <List items={v.missions} />
      </Card>
    </div>
  );
}

function Bloodline({ c }: P) {
  const inh = c.inherited;
  const res = c.res('clanInheritance');
  const ia = c.indraAsura;
  return (
    <div className="tab-grid">
      <Card title="Genetics">
        <Res c={c} id="heritage" />
        <Res c={c} id="purity" label="Bloodline purity" />
        <Res c={c} id="mutation" />
        <Res c={c} id="experiment" label="Experimentation" />
        <dl>
          <KV k="Indra’s chakra">{ia.indra ? 'Present in the ancestry' : 'No'}</KV>
          <KV k="Asura’s chakra">{ia.asura ? 'Present in the ancestry' : 'No'}</KV>
        </dl>
      </Card>
      <Card title={`Inherited from the bloodline (${inh.length})`}>
        {inh.length ? (
          <div className="ab-list">
            {inh.map(({ ab, clan, secondary }) => (
              <div key={(secondary ? '2:' : '') + ab.id} className="ab hit">
                <span className="dot" style={{ background: rc(ab.rarity) }} />
                <b>{ab.name}</b> <Badge r={ab.rarity} />{' '}
                <span className="muted small">
                  {ab.kind} · from {clan.name}
                  {secondary ? ' (second parent)' : ''} · rolled {Math.round((res?.rolls?.[(secondary ? '2:' : '') + ab.id] ?? 0) * 1000) / 10}
                </span>
                <p className="small">{ab.desc}</p>
                <ModChips mods={parseMods(ab.mods)} max={6} />
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">{res ? 'Nothing special was inherited.' : 'The inheritance board has not been rolled.'}</p>
        )}
      </Card>
      <Card title="How abilities were obtained">
        <dl>
          <KV k="Born with">{inh.filter((x) => x.ab.kind !== 'mutation').map((x) => x.ab.name).join(', ') || 'Nothing special'}</KV>
          <KV k="Mutation">{c.mutation !== 'none' ? c.res('mutation')?.label : inh.some((x) => x.ab.kind === 'mutation') ? 'Clan mutation' : 'None'}</KV>
          <KV k="Experimental">{c.experiment !== 'none' ? c.res('experiment')?.label : 'None'}</KV>
          <KV k="Eye">{c.eye ? `${METHOD_INFO[c.method].verb} ${c.eye.name}` : 'None'}</KV>
          <KV k="Kekkei genkai">{c.kg ? `${c.kg.name}${c.kgGenes.has(c.kg.id) ? ' (inherited)' : ' (natural rarity)'}` : 'None'}</KV>
        </dl>
      </Card>
    </div>
  );
}

function KekkeiGenkai({ c }: P) {
  const kg = c.kg;
  if (!kg) return <None>No kekkei genkai. Most shinobi have none: they are rare bloodline mutations that combine natures or alter the body.</None>;
  return (
    <div className="tab-grid">
      <Card title={kg.name} r={kg.rarity}>
        <p>
          <Badge r={kg.rarity} /> <Src s={kg.source} /> <span className="muted">{kg.jp}</span>
        </p>
        <p>{kg.desc}</p>
        <dl>
          <KV k="Composition">{kg.composition}</KV>
          <KV k="Natures">{kg.natures.map((n) => NATURE_INFO[n].label).join(' + ') || 'Non-elemental'}</KV>
          <KV k="Chakra cost">{kg.chakraCost}</KV>
          <KV k="How it unlocks">{kg.unlock}</KV>
          <KV k="Passive">{kg.passive}</KV>
          <KV k="Known users">{kg.users}</KV>
        </dl>
      </Card>
      <Card title="Mastery">
        <Res c={c} id="kgMastery" />
      </Card>
      <Card title="Active techniques">
        <List items={kg.active} />
      </Card>
      <Card title="Evolutions">
        <List items={kg.evolutions} empty="No known evolutions" />
      </Card>
      <Card title="Drawbacks" tone="warn">
        <List items={kg.drawbacks} />
        <ModChips mods={parseMods(kg.drawbackMods)} />
      </Card>
    </div>
  );
}

function Dojutsu({ c, d }: P) {
  const e = c.eye;
  if (!e)
    return (
      <None>
        No dōjutsu. Ocular powers are among the rarest gifts in the world.
        {c.genes.size > 0 && ` The ${[...c.genes].join(', ')} gene is carried but never awakened.`}
      </None>
    );
  const st = SHARINGAN_STAGES.find((s) => s.id === c.stage && s.id !== 'none');
  const e2 = c.secondEye;
  return (
    <div className="tab-grid">
      <Card title={e.name} r={e.rarity}>
        <p>
          <Badge r={e.rarity} /> <Src s={e.source} /> <span className="muted">{e.jp}</span>
        </p>
        <p>{e.desc}</p>
        <dl>
          <KV k="Obtained">{METHOD_INFO[c.method].label}</KV>
          <KV k="Passive">{e.passive}</KV>
          <KV k="Awakening">{e.awakening}</KV>
          <KV k="Chakra demand">{e.chakra}</KV>
          <KV k="Compatibility">{e.compat}</KV>
          <KV k="Can deactivate">{c.transplanted && e.family === 'sharingan' && !c.hasClan('uchiha') ? 'No (non-Uchiha body)' : 'Yes'}</KV>
        </dl>
      </Card>
      <Card title="Acquisition">
        <Res c={c} id="dojutsuMethod" label="Method" />
        <Res c={c} id="eyeDonor" label="Donor" />
        <Res c={c} id="eyeCount" label="Eyes" />
        <Res c={c} id="eyeCondition" label="Condition" />
        <Res c={c} id="eyeCompat" label="Compatibility" />
        <Res c={c} id="transplantResult" label="Surgery" />
        {d.medical.length > 0 && (
          <>
            <h5>Medical requirements</h5>
            <List items={d.medical} />
          </>
        )}
      </Card>
      {st && (
        <Card title="Sharingan stage" r={st.rarity}>
          <b style={{ color: rc(st.rarity) }}>{st.label}</b>
          <p className="small">{st.desc}</p>
          <dl>
            <KV k="Copying">{st.copy}</KV>
            <KV k="Drawback">{st.drawback}</KV>
          </dl>
          <Res c={c} id="msAbility1" label="Mangekyō (left eye)" />
          <Res c={c} id="msAbility2" label="Mangekyō (right eye)" />
          <Res c={c} id="susanoo" label="Susanoo" />
        </Card>
      )}
      {c.res('byakuganType') && (
        <Card title="Byakugan">
          <Res c={c} id="byakuganType" />
          <dl>
            <KV k="Vision range">{c.res('byakuganType')?.extra?.range ? `${Number(c.res('byakuganType')!.extra!.range).toLocaleString()} m` : undefined}</KV>
            <KV k="Blind spot">{c.res('byakuganType')?.extra?.blind ? `About ${c.res('byakuganType')!.extra!.blind}° behind the first thoracic vertebra` : 'None'}</KV>
          </dl>
        </Card>
      )}
      <Card title="Abilities">
        <ul className="plain">
          {e.abilities.map((a) => (
            <li key={a.n}>
              {a.n} <Src s={a.src} />
            </li>
          ))}
        </ul>
        <Res c={c} id="eyeSpecial" label="Special eye ability" />
      </Card>
      <Card title="Evolution and mastery">
        <Res c={c} id="eyeMastery" label="Mastery" />
        <Res c={c} id="eyeEvolution" label="Evolution" />
        <h5>Possible evolutions</h5>
        <List items={e.evolutions} empty="None known" />
      </Card>
      {e2 && (
        <Card title={`Second dōjutsu: ${e2.name}`} r={e2.rarity}>
          <Res c={c} id="secondDojutsu" />
          <p className="small">{e2.desc}</p>
          <p className="small warn-text">Two dōjutsu in one body is extremely rare and unstable: chakra drain doubles and the eyes compete for the optic nerve.</p>
        </Card>
      )}
      <Card title="Weaknesses" tone="warn">
        <List items={e.weaknesses} />
        <ModChips mods={parseMods(e.weakMods)} />
      </Card>
    </div>
  );
}

function natureAff(comp: Computed, n: Nature) {
  return comp.stats[n]?.final ?? 0;
}

function Chakra({ c, comp }: P) {
  const all: Nature[] = ['fire', 'wind', 'lightning', 'earth', 'water', 'yin', 'yang'];
  const rank = (n: Nature) => (n === c.nature1 ? 'Primary' : n === c.nature2 ? 'Secondary' : comp.natures.includes(n) ? 'Additional' : comp.kgNatures.includes(n) ? 'Through kekkei genkai' : '');
  return (
    <div className="tab-grid">
      <Card title="Chakra">
        <Res c={c} id="chakraQuality" />
        <Res c={c} id="natureCount" label="Number of natures" />
      </Card>
      <Card title="Chakra natures">
        <div className="natures">
          {all.map((n) => {
            const info = NATURE_INFO[n];
            const r = rank(n);
            return (
              <div key={n} className={`nat ${r ? 'has' : ''}`}>
                <span className="nname" style={{ color: info.color }}>
                  {info.label}
                </span>
                <Bar value={natureAff(comp, n)} color={info.color} />
                <span className="num">{Math.round(natureAff(comp, n))}</span>
                <span className="muted small">{r || 'Not mastered'}</span>
              </div>
            );
          })}
        </div>
      </Card>
      <Card title="Compatibility">
        <List
          items={comp.natures
            .filter((n) => NATURE_INFO[n].strong)
            .map((n) => {
              const i = NATURE_INFO[n];
              const both = comp.natures.includes(i.weak!) ? ` They also hold ${NATURE_INFO[i.weak!].label}, covering the weakness.` : '';
              return `${i.label} overpowers ${NATURE_INFO[i.strong!].label} and loses to ${NATURE_INFO[i.weak!].label}.${both}`;
            })}
          empty="Only non-elemental chakra."
        />
        {comp.kgNatures.length > 0 && <p className="small">Kekkei genkai fusion: {comp.kgNatures.map((n) => NATURE_INFO[n].label).join(' + ')}.</p>}
      </Card>
      <Card title="Chakra system">
        <StatGrid lines={statKeys(groupKeys('chakra'), comp.stats)} />
      </Card>
    </div>
  );
}

function Attributes({ comp }: P) {
  return (
    <div className="tab-grid">
      <Card title="Physical">
        <StatGrid lines={statKeys(groupKeys('body'), comp.stats)} />
      </Card>
      <Card title="Mind">
        <StatGrid lines={statKeys(groupKeys('mind'), comp.stats)} />
      </Card>
      <p className="muted small span">Tap any stat to see every modifier that shaped it. Values above 72 are soft-capped (diminishing returns) and every stat is capped at 100.</p>
    </div>
  );
}

function Combat({ c, comp }: P) {
  const fs = FIGHTING_STYLES.find((s) => s.id === c.id('fightingStyle'));
  return (
    <div className="tab-grid">
      <Card title="Core combat arts">
        <StatGrid lines={statKeys(groupKeys('combat'), comp.stats)} />
      </Card>
      <Card title="Specialised arts">
        <StatGrid lines={statKeys(groupKeys('special'), comp.stats)} />
      </Card>
      <Card title="Fighting style">
        <Res c={c} id="fightingStyle" />
        {fs && (
          <dl>
            <KV k="Strengths">{fs.strengths.join(', ')}</KV>
            <KV k="Weaknesses">{fs.weaknesses.join(', ')}</KV>
          </dl>
        )}
        <Res c={c} id="taijutsuStyle" />
      </Card>
    </div>
  );
}

function Jutsu({ d }: P) {
  const [type, setType] = useState('All');
  const types = ['All', ...Array.from(new Set(d.jutsu.map((j) => j.type)))];
  const list = d.jutsu.filter((j) => type === 'All' || j.type === type);
  const byRank = RANK_ORDER.map((r) => [r, d.jutsu.filter((j) => j.rank === r).length] as const);
  return (
    <div className="tab-grid one">
      <Card title={`Known techniques (${d.jutsu.length})`}>
        <div className="rank-counts">
          {byRank.map(([r, n]) => (
            <span key={r} className="rc-pill" style={{ borderColor: JUTSU_RANK_COLOR[r] }}>
              <b style={{ color: JUTSU_RANK_COLOR[r] }}>{r}</b> {n}
            </span>
          ))}
        </div>
        <label className="inline">
          Type{' '}
          <select id="jutsu-type" value={type} onChange={(e) => setType(e.target.value)}>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <div className="scroll">
          <table className="jt">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Technique</th>
                <th>Type</th>
                <th>Learned from</th>
                <th>Mastery</th>
              </tr>
            </thead>
            <tbody>
              {list.map((j, i) => (
                <tr key={i}>
                  <td>
                    <b style={{ color: j.rank === '—' ? undefined : JUTSU_RANK_COLOR[j.rank] }}>{j.rank}</b>
                  </td>
                  <td>
                    {j.name} <Src s={j.src} />
                  </td>
                  <td className="muted">{j.type}</td>
                  <td className="muted">{j.how}</td>
                  <td>{j.mastery}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Weapons({ c }: P) {
  const w = c.weapon;
  return (
    <div className="tab-grid">
      <Card title="Signature weapon" r={w?.rarity}>
        <Res c={c} id="weapon" />
        {w && (
          <>
            <p className="small">{w.history}</p>
            <h5>Effects</h5>
            <List items={w.effects} />
          </>
        )}
      </Card>
      {w && (
        <Card title="Pros and cons">
          <dl>
            <KV k="Pros">{w.pros.join('; ')}</KV>
            <KV k="Cons">{w.cons.join('; ')}</KV>
          </dl>
          <Res c={c} id="weaponQuality" label="Quality" />
        </Card>
      )}
      <Card title="Gear">
        <Res c={c} id="gear" />
      </Card>
    </div>
  );
}

function Summons({ c }: P) {
  const s = c.summon;
  if (!s) return <None>No summoning contract. {c.res('summon') ? '' : 'The summoning wheel has not been spun yet.'}</None>;
  return (
    <div className="tab-grid">
      <Card title={s.label} r={s.rarity}>
        <p>
          <Badge r={s.rarity} /> <Src s={s.source} />
        </p>
        <p>{s.desc}</p>
        <dl>
          <KV k="Realm">{s.realm}</KV>
          <KV k="Personality">{s.personality}</KV>
          <KV k="Size">{s.size}</KV>
          <KV k="Can summon">
            {s.count[0]}–{s.count[1]} at once
          </KV>
          <KV k="Chakra cost">{s.cost}</KV>
          <KV k="Sage training">{s.sage ? 'Their land teaches Sage Mode' : 'No'}</KV>
        </dl>
      </Card>
      <Card title="Abilities">
        <List items={s.abilities} />
      </Card>
      <Card title="Bond with the summons">
        <Res c={c} id="summonBond" />
      </Card>
    </div>
  );
}

function Trainer({ c, d }: P) {
  const t = c.trainer;
  if (!t) return <None>No mentor rolled yet.</None>;
  return (
    <div className="tab-grid">
      <Card title={t.name} r={t.rarity}>
        <p>
          <Badge r={t.rarity} /> <Src s={t.source} /> {t.dark && <span className="src mini s-original">Dangerous teacher</span>}
        </p>
        <p>{t.desc}</p>
        <dl>
          <KV k="Level">{t.level}</KV>
          <KV k="Specialty">{t.specialty}</KV>
          <KV k="Status">{d.mentor?.status}</KV>
        </dl>
        <ModChips mods={parseMods(t.mods)} />
      </Card>
      <Card title="Lessons">
        <List items={t.lessons} />
      </Card>
      <Card title="Techniques they can teach">
        <List items={t.jutsu} empty="Basic techniques only" />
      </Card>
      <Card title="Relationship">
        <Res c={c} id="trainerBond" />
      </Card>
    </div>
  );
}

function Traits({ c, comp }: P) {
  const ids = ['trait1', 'trait2', 'trait3'];
  const pos = comp.synergies.filter((s) => !s.negative);
  return (
    <div className="tab-grid">
      {ids.map((id) => {
        const r = c.res(id);
        if (!r || r.optionId === 'none') return null;
        const t = TRAITS.find((x) => x.id === r.optionId);
        return (
          <Card key={id} title={r.label} r={r.rarity}>
            <Badge r={r.rarity} />
            {t && (
              <>
                <p className="small">{t.desc}</p>
                <dl>
                  <KV k="Benefit">{t.pos}</KV>
                  <KV k="Cost">{t.neg}</KV>
                  <KV k="Compatibility">{t.req}</KV>
                </dl>
              </>
            )}
            <ModChips mods={r.mods} />
          </Card>
        );
      })}
      {!c.traits.length && <None>No special traits. Most shinobi rely on training alone.</None>}
      <Card title={`Synergies (${pos.length})`}>
        {pos.length ? (
          pos.map((s) => (
            <div key={s.id} className="syn">
              <b>{s.label}</b>
              <p className="small">{s.desc}</p>
              <ModChips mods={s.mods} />
            </div>
          ))
        ) : (
          <p className="muted">No combinations triggered. Powerful combinations are deliberately rare.</p>
        )}
      </Card>
    </div>
  );
}

function Sage({ c }: P) {
  const s = c.sage;
  if (!s) return <None>Cannot use Sage Mode. {c.summon?.sage ? 'Their summoning land could teach it: try the Sage training arc in Training.' : 'Sage Mode needs a sage-animal contract, a natural gift or a special body.'}</None>;
  return (
    <div className="tab-grid">
      <Card title={s.label} r={s.rarity}>
        <p>
          <Badge r={s.rarity} /> <Src s={s.source} />
        </p>
        <p>{s.desc}</p>
        <dl>
          <KV k="Duration">{s.duration}</KV>
          <KV k="Special bonus">{s.bonus}</KV>
        </dl>
        <ModChips mods={parseMods(s.mods)} />
      </Card>
      <Card title="Sage techniques">
        <List items={s.techniques} />
      </Card>
      <Card title="Drawbacks" tone="warn">
        <List items={s.drawbacks} />
      </Card>
    </div>
  );
}

function Beast({ c }: P) {
  const b = c.beast;
  if (!b) return <None>Not a jinchūriki. Only a handful of people in each generation host a tailed beast.</None>;
  return (
    <div className="tab-grid">
      <Card title={b.label} r={b.rarity}>
        <p>
          <Badge r={b.rarity} /> <span className="muted">{b.tails} tails · {b.element}</span>
        </p>
        <p>{b.desc}</p>
        <dl>
          <KV k="Known hosts">{b.hosts}</KV>
        </dl>
        <ModChips mods={parseMods(b.mods)} />
      </Card>
      <Card title="Abilities">
        <List items={b.abilities} />
      </Card>
      <Card title="Relationship with the beast">
        <Res c={c} id="beastBond" />
      </Card>
      <Card title="Drawbacks" tone="warn">
        <List items={b.drawbacks} />
      </Card>
    </div>
  );
}

function People({ title, list }: { title: string; list: { name: string; role: string; clan?: string; status?: string; note?: string }[] }) {
  return (
    <Card title={title}>
      {list.length ? (
        <ul className="people">
          {list.map((p, i) => (
            <li key={i}>
              <b>{p.name}</b> <span className="muted small">{p.role}</span>
              {(p.clan || p.status || p.note) && (
                <span className="small">
                  {[p.clan, p.status, p.note].filter(Boolean).join(' · ')}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">None</p>
      )}
    </Card>
  );
}

function Relationships({ c, d }: P) {
  return (
    <div className="tab-grid">
      <Card title="Defining bond">
        <Res c={c} id="bond" />
      </Card>
      <People title="Family" list={d.family} />
      {d.mentor && <People title="Mentor" list={[d.mentor]} />}
      <People title="Friends" list={d.friends} />
      <People title="Rivals" list={d.rivals} />
      <People title="Enemies" list={d.enemies} />
    </div>
  );
}

function Missions({ c, d }: P) {
  const m = d.missions;
  const max = Math.max(1, m.D, m.C, m.B, m.A, m.S);
  const rep = REPUTATIONS.find((r) => r.id === c.id('reputation'));
  return (
    <div className="tab-grid">
      <Card title={`Mission record (${m.total})`}>
        {(['S', 'A', 'B', 'C', 'D'] as const).map((k) => (
          <div key={k} className="mrow">
            <b>{k}-rank</b>
            <Bar value={(m[k] / max) * 100} color={JUTSU_RANK_COLOR[k]} />
            <span className="num">{m[k]}</span>
          </div>
        ))}
        <dl>
          <KV k="Years of service">{m.years}</KV>
          <KV k="Success rate">{m.success}%</KV>
          <KV k="Failed missions">{m.failed}</KV>
        </dl>
      </Card>
      <Card title="Rank history">
        <ol className="path">
          {d.rankPath.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ol>
      </Card>
      <Card title="Reputation">
        <Res c={c} id="reputation" />
        {rep?.negative && <p className="small warn-text">A dangerous reputation: expect hunters.</p>}
      </Card>
      <Card title="Battles and achievements">
        <Res c={c} id="achievement" />
        <List items={d.battles} empty="No major battles yet" />
      </Card>
      {d.criminal.length > 0 && (
        <Card title="Criminal record" tone="warn">
          <List items={d.criminal} />
        </Card>
      )}
    </div>
  );
}

function Potential({ char, c, comp }: P) {
  const g = char.growth;
  const avail = ARCS.filter((a) => a.available(c));
  return (
    <div className="tab-grid">
      <Card title="Potential">
        <StatRow line={comp.stats.pot} label="Potential" />
        <StatGrid lines={statKeys(groupKeys('growth'), comp.stats)} />
        <Res c={c} id="talent" />
      </Card>
      <Card title="Growth so far">
        <dl>
          <KV k="Years trained">{g.years}</KV>
          <KV k="Starting rank">{c.baseRank.label}</KV>
          <KV k="Current rank">{c.rank.label}</KV>
          <KV k="Unlocked">{g.unlocked.join(', ') || 'Nothing yet'}</KV>
        </dl>
      </Card>
      <Card title="Training arcs open to them">
        <List items={avail.map((a) => `${a.label}: ${a.desc}`)} empty="No special arcs available right now." />
      </Card>
    </div>
  );
}

function Weaknesses({ d, comp }: P) {
  const neg = comp.synergies.filter((s) => s.negative);
  const lows = [...STATS]
    .filter((s) => !['personality', 'growth', 'nature', 'special'].includes(s.group))
    .map((s) => comp.stats[s.key])
    .sort((a, b) => a.final - b.final)
    .slice(0, 6);
  return (
    <div className="tab-grid">
      <Card title="Weaknesses" tone="warn">
        <ul className="plain">
          {d.weaknesses.map((w, i) => (
            <li key={i}>
              {w.text} <span className="muted small">({w.from})</span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Lowest attributes">
        <StatGrid lines={lows} />
      </Card>
      {neg.length > 0 && (
        <Card title="Anti-synergies" tone="warn">
          {neg.map((s) => (
            <div key={s.id} className="syn">
              <b>{s.label}</b>
              <p className="small">{s.desc}</p>
              <ModChips mods={s.mods} />
            </div>
          ))}
        </Card>
      )}
      {d.medical.length > 0 && (
        <Card title="Medical needs">
          <List items={d.medical} />
        </Card>
      )}
    </div>
  );
}

export function PowerRing({ value, r, size = 132 }: { value: number; r: Rarity; size?: number }) {
  const rad = size / 2 - 9;
  const circ = 2 * Math.PI * rad;
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Overall ${value} of 100`}>
      <circle cx={size / 2} cy={size / 2} r={rad} fill="none" stroke="rgba(239,226,200,.1)" strokeWidth="9" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={rad}
        fill="none"
        stroke={rc(r)}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={`${(circ * value) / 100} ${circ}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="ring-num" fontSize={size * 0.3}>
        {value}
      </text>
    </svg>
  );
}

function Overall({ c, comp }: P) {
  const cats = comp.power.filter((p) => p.id !== 'pot');
  const pot = comp.power.find((p) => p.id === 'pot')!;
  return (
    <div className="tab-grid">
      <Card title="Overall power" r={comp.cls.rarity}>
        <div className="overall">
          <PowerRing value={comp.overall} r={comp.cls.rarity} />
          <div>
            <p className={`cls r-${comp.cls.rarity}`} style={{ color: rc(comp.cls.rarity) }}>
              {comp.cls.label}
            </p>
            <p className="small">{comp.cls.desc}</p>
            <p className="small muted">The classification is based on abilities and overall power, not on rank.</p>
          </div>
        </div>
      </Card>
      <Card title="Power categories">
        {[...cats, pot].map((p) => (
          <div key={p.id} className="prow" title={p.desc}>
            <span>{p.label}</span>
            <Bar value={p.value} />
            <span className="num" style={{ color: valueColor(p.value) }}>
              {p.value}
            </span>
          </div>
        ))}
      </Card>
      <Card title="Arsenal sources">
        {comp.powSources.length ? (
          comp.powSources.slice(0, 12).map((s, i) => (
            <div key={i} className="prow">
              <span>{s.label}</span>
              <Bar value={s.pow} max={40} color="#e2412b" />
              <span className="num">{Math.round(s.pow)}</span>
            </div>
          ))
        ) : (
          <p className="muted">No special abilities: power comes purely from training.</p>
        )}
      </Card>
      <Card title="Mastery multipliers">
        <dl>
          {c.eye && <KV k="Dōjutsu">×{comp.mult.eye.toFixed(2)}</KV>}
          {c.kg && <KV k="Kekkei genkai">×{comp.mult.kg.toFixed(2)}</KV>}
          {c.weapon && <KV k="Weapon">×{comp.mult.weapon.toFixed(2)}</KV>}
          {c.trainer && <KV k="Trainer">×{comp.mult.trainer.toFixed(2)}</KV>}
          {c.beast && <KV k="Tailed beast">×{comp.mult.beast.toFixed(2)}</KV>}
        </dl>
        <p className="small muted">Positive modifiers from these sources are scaled by mastery, so a raw power with poor control is worth less.</p>
      </Card>
    </div>
  );
}

const RENDER: Record<Tab, (p: P) => ReactNode> = {
  Identity,
  Clan,
  Village,
  Bloodline,
  'Kekkei Genkai': KekkeiGenkai,
  Dōjutsu: Dojutsu,
  Chakra,
  Attributes,
  Combat,
  Jutsu,
  Weapons,
  Summons,
  Trainer,
  'Special traits': Traits,
  'Sage Mode': Sage,
  'Tailed Beast': Beast,
  Relationships,
  Missions,
  Potential,
  Weaknesses,
  'Overall Power': Overall,
};

export function Sheet({ char, tab, onTab, onRename }: { char: Character; tab: Tab; onTab: (t: Tab) => void; onRename: (n: string) => void }) {
  const c = useMemo(() => new Ctx(char), [char]);
  const comp = useMemo(() => compute(char), [char]);
  const d = useMemo(() => buildDetails(char), [char]);
  const Body = RENDER[tab] ?? Identity;
  return (
    <div className="sheet">
      <header className="sheet-head panel">
        <PowerRing value={comp.overall} r={comp.cls.rarity} size={96} />
        <div className="sh-id">
          <h2>{d.name}</h2>
          <p>
            {[c.res('gender')?.label, `${d.age} years`, c.rank.label, c.clan.civilian ? 'No clan' : `${c.clan.name} clan`, c.village.short].filter(Boolean).join(' · ')}
          </p>
          <p className="cls-line" style={{ color: rc(comp.cls.rarity) }}>
            {comp.cls.label}
          </p>
        </div>
        <div className="sh-mini">
          {comp.power
            .filter((p) => ['nin', 'tai', 'gen', 'spd', 'chakra', 'biq'].includes(p.id))
            .map((p) => (
              <div key={p.id} className="ministat">
                <span>{p.label}</span>
                <b style={{ color: valueColor(p.value) }}>{p.value}</b>
              </div>
            ))}
        </div>
      </header>
      <nav className="tabs" role="tablist" aria-label="Character sheet sections">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={t === tab} className={`tab ${t === tab ? 'on' : ''}`} onClick={() => onTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      <div className="tab-body" role="tabpanel" aria-label={tab}>
        <Body char={char} c={c} comp={comp} d={d} onRename={onRename} />
      </div>
    </div>
  );
}


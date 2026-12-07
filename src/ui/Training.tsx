// Growth simulator: train for years, run special arcs, watch rank and power evolve.
import { useMemo, useState } from 'react';
import type { Character } from '../engine/types';
import { compute } from '../engine/calc';
import { Ctx } from '../engine/ctx';
import { FOCI, ARCS, type Focus } from '../engine/growth';
import { PROGRESSION, WAR_PROGRESSION, RANK_BY_ID } from '../data/ranks';
import { Badge, Bar, Card, ConfirmButton, valueColor } from './common';
import { PowerRing } from './Sheet';
import { rc } from './format';

interface Props {
  char: Character;
  complete: boolean;
  onTrain: (years: number, focus: Focus) => void;
  onArc: (id: string) => void;
  onReset: () => void;
  onFinish: () => void;
  delta: { overall: number; label: string } | null;
}

export function Training({ char, complete, onTrain, onArc, onReset, onFinish, delta }: Props) {
  const [focus, setFocus] = useState<Focus>('balanced');
  const c = useMemo(() => new Ctx(char), [char]);
  const comp = useMemo(() => compute(char), [char]);
  if (!complete)
    return (
      <div className="panel center-msg">
        <h2>Finish the wheels first</h2>
        <p>Training simulates years of a finished shinobi’s life. Spin the remaining wheels, or let fate finish them all at once.</p>
        <button className="btn primary big" onClick={onFinish}>
          Finish all wheels instantly
        </button>
      </div>
    );
  const prog = c.era === 'warring' ? WAR_PROGRESSION : PROGRESSION;
  const rankId = c.rank.id === 'missing' || c.rank.id === 'w_exile' ? c.res('rank')?.extra?.formerRank : c.rank.id;
  const at = prog.indexOf(rankId);
  const g = char.growth;
  return (
    <div className="training">
      <section className="panel tr-head">
        <PowerRing value={comp.overall} r={comp.cls.rarity} size={110} />
        <div>
          <h2>
            {c.rank.label}, age {c.age}
          </h2>
          <p style={{ color: rc(comp.cls.rarity) }} className="cls-line">
            {comp.cls.label}
          </p>
          {delta && (
            <p className={`delta ${delta.overall >= 0 ? 'pos' : 'neg'}`} key={g.years + delta.label}>
              {delta.label}: overall {delta.overall >= 0 ? '+' : '−'}
              {Math.abs(delta.overall)}
            </p>
          )}
        </div>
        <div className="tr-controls">
          <label className="field">
            <span>Training focus</span>
            <select id="focus" value={focus} onChange={(e) => setFocus(e.target.value as Focus)}>
              {FOCI.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <div className="years">
            {[1, 3, 5, 10].map((y) => (
              <button key={y} className="btn" onClick={() => onTrain(y, focus)}>
                Train {y} {y === 1 ? 'year' : 'years'}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <h3>Path to the top</h3>
        <ol className="ladder">
          {prog.map((id, i) => (
            <li key={id} className={i < at ? 'done' : i === at ? 'here' : ''}>
              {RANK_BY_ID[id]?.label ?? id}
            </li>
          ))}
        </ol>
        {c.rogue && <p className="small muted">As a missing-nin, promotions come as notoriety rather than titles. The ladder shows their former rank.</p>}
      </section>

      <div className="tr-grid">
        <Card title="Special training arcs">
          <div className="arcs">
            {ARCS.map((a) => {
              const ok = a.available(c);
              return (
                <div key={a.id} className={`arc ${ok ? '' : 'off'}`}>
                  <div className="arc-top">
                    <b>{a.label}</b> <Badge r={a.rarity} />
                  </div>
                  <p className="small">{a.desc}</p>
                  {ok ? (
                    <button className="btn small" onClick={() => onArc(a.id)}>
                      Begin arc (1 year)
                    </button>
                  ) : (
                    <p className="small muted">{a.why}</p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
        <Card title={`Life log (${g.years} ${g.years === 1 ? 'year' : 'years'} trained)`}>
          {g.events.length ? (
            <ol className="log">
              {[...g.events].reverse().map((e, i) => (
                <li key={i} className={`ev ${e.kind}`}>
                  <span className="when">Age {e.age}</span>
                  <span style={e.rarity ? { color: rc(e.rarity) } : undefined}>{e.text}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">No training yet. Each year raises stats according to their growth rate, training efficiency, focus and mentor. Physical stats decline after about 42.</p>
          )}
          {g.unlocked.length > 0 && (
            <>
              <h5>Unlocked</h5>
              <p>{g.unlocked.join(', ')}</p>
            </>
          )}
          {g.years > 0 && (
            <ConfirmButton className="btn ghost" onConfirm={onReset}>
              Undo all training
            </ConfirmButton>
          )}
        </Card>
        <Card title="Power now">
          {comp.power.map((p) => (
            <div key={p.id} className="prow">
              <span>{p.label}</span>
              <Bar value={p.value} />
              <span className="num" style={{ color: valueColor(p.value) }}>
                {p.value}
              </span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

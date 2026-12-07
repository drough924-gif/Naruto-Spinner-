// Right rail: live character card, power preview and spin history.
import { useMemo, useState } from 'react';
import type { Character } from '../engine/types';
import { compute } from '../engine/calc';
import { buildDetails } from '../engine/details';
import { Ctx } from '../engine/ctx';
import { progress } from '../engine/generator';
import { Bar, valueColor } from './common';
import { PowerRing } from './Sheet';
import { rc, oneIn, timeAgo } from './format';

const KIND: Record<string, string> = { spin: 'Spun', reroll: 'Rerolled', lock: 'Locked', unlock: 'Unlocked', training: 'Training', system: 'Set' };

export function Summary({ char, onSheet }: { char: Character; onSheet: () => void }) {
  const comp = useMemo(() => compute(char), [char]);
  const d = useMemo(() => buildDetails(char), [char]);
  const c = useMemo(() => new Ctx(char), [char]);
  const p = progress(char);
  const tags = [
    c.res('clan') ? (c.clan.civilian ? 'No clan' : `${c.clan.name} clan`) : null,
    c.res('village') ? c.village.short : null,
    c.kg?.name,
    c.eye?.name,
    c.beast?.label,
    c.sage?.label,
  ].filter(Boolean);
  return (
    <aside className="summary panel" aria-label="Character summary">
      <div className="sum-top">
        <PowerRing value={comp.overall} r={comp.cls.rarity} size={84} />
        <div>
          <b className="sum-name">{d.name}</b>
          <p className="small muted">
            {c.res('age') ? `${d.age} y/o · ` : ''}
            {c.res('rank') ? c.rank.label : 'Rank unknown'}
          </p>
          <p className="cls-line small" style={{ color: rc(comp.cls.rarity) }}>
            {comp.cls.label}
          </p>
        </div>
      </div>
      <div className="progress" aria-label={`${p.done} of ${p.total} wheels spun`}>
        <span style={{ width: `${(p.done / Math.max(1, p.total)) * 100}%` }} />
      </div>
      <p className="small muted">
        {p.done}/{p.total} wheels spun{p.done < p.total ? ' · power is provisional' : ''}
      </p>
      {tags.length > 0 && (
        <p className="tags">
          {tags.map((t) => (
            <span key={t as string}>{t}</span>
          ))}
        </p>
      )}
      <div className="sum-power">
        {comp.power
          .filter((x) => x.id !== 'pot')
          .map((x) => (
            <div key={x.id} className="prow compact" title={x.desc}>
              <span>{x.label}</span>
              <Bar value={x.value} />
              <span className="num" style={{ color: valueColor(x.value) }}>
                {x.value}
              </span>
            </div>
          ))}
      </div>
      <button className="btn wide" onClick={onSheet}>
        Open character sheet
      </button>
      <History char={char} />
    </aside>
  );
}

export function History({ char }: { char: Character }) {
  const [all, setAll] = useState(false);
  const list = [...char.history].reverse();
  const shown = all ? list : list.slice(0, 10);
  return (
    <div className="history">
      <h3>History</h3>
      {list.length === 0 && <p className="muted small">Nothing spun yet.</p>}
      <ol>
        {shown.map((h, i) => (
          <li key={i}>
            <span className="h-k">
              {KIND[h.kind] ?? h.kind} · {h.title}
            </span>
            <span className="h-l" style={{ color: rc(h.rarity) }}>
              {h.label}
            </span>
            <span className="h-m muted">
              {h.kind === 'spin' || h.kind === 'reroll' ? oneIn(h.prob) : ''}
              {h.note ? ` ${h.note}` : ''} · {timeAgo(h.at)}
            </span>
          </li>
        ))}
      </ol>
      {list.length > 10 && (
        <button className="linkish" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${list.length}`}
        </button>
      )}
    </div>
  );
}

// Left rail: every active wheel grouped by phase, with status, result and lock state.
import { useMemo } from 'react';
import type { Character } from '../engine/types';
import { PHASES, STEPS } from '../engine/steps';
import { activeSteps } from '../engine/generator';
import { rc } from './format';

interface Props {
  char: Character;
  focus: string;
  onFocus: (id: string) => void;
}

export function StepList({ char, focus, onFocus }: Props) {
  const active = useMemo(() => new Set(activeSteps(char).map((s) => s.id)), [char]);
  const skipped = STEPS.length - active.size;
  return (
    <nav className="steplist panel" aria-label="Wheels">
      {PHASES.map((ph) => {
        const steps = STEPS.filter((s) => s.phase === ph.id && active.has(s.id));
        if (!steps.length) return null;
        const done = steps.filter((s) => char.results[s.id]).length;
        return (
          <div key={ph.id} className="phase">
            <p className="ph-title">
              {ph.label} <span className="muted">{done}/{steps.length}</span>
            </p>
            <ul>
              {steps.map((s) => {
                const r = char.results[s.id];
                const lock = char.locks[s.id];
                return (
                  <li key={s.id}>
                    <button className={`sitem ${focus === s.id ? 'on' : ''} ${r ? 'done' : ''}`} onClick={() => onFocus(s.id)} aria-current={focus === s.id ? 'step' : undefined}>
                      <span className="sdot" style={r ? { background: rc(r.rarity), borderColor: rc(r.rarity) } : undefined} aria-hidden="true" />
                      <span className="stext">
                        <span className="stitle">{s.title}</span>
                        <span className="sres" style={r ? { color: rc(r.rarity) } : undefined}>
                          {r ? r.label : 'Not spun'}
                        </span>
                      </span>
                      {lock && <span className="slock">Locked</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      <p className="muted small skipped">{skipped} conditional wheels are hidden because they do not apply to this character yet.</p>
    </nav>
  );
}

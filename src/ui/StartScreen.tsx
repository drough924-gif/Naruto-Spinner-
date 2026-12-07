// Start screen: choose how the new shinobi is generated (start mode, era, probability mode).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Character, EraId, ProbMode, Setup, StartMode } from '../engine/types';
import { START_MODES } from '../data/eras';
import { ERAS } from '../data/eras';
import { compute } from '../engine/calc';
import { buildDetails } from '../engine/details';
import { progress } from '../engine/generator';
import { rc } from './format';
import { Wheel, type WheelHandle } from './Wheel';
import type { Rarity } from '../engine/types';
import * as sfx from './sfx';

const MODE_RARITY: Record<StartMode, Rarity> = { random: 'common', growth: 'uncommon', prime: 'rare', era: 'epic', chaos: 'mythical', legendary: 'legendary' };

export const PROB_MODES: { id: ProbMode; name: string; desc: string }[] = [
  { id: 'lore', name: 'Lore accurate', desc: 'Canon-weighted odds. Uchiha are rare, the Rinnegan almost never appears and most shinobi are ordinary.' },
  { id: 'balanced', name: 'Balanced', desc: 'Odds are flattened (square root of the lore weight): rare results show up noticeably more often.' },
  { id: 'random', name: 'Completely random', desc: 'Every outcome on a wheel is equally likely, and lore restrictions can be broken as flagged exceptions.' },
  { id: 'custom', name: 'Custom', desc: 'Lore odds multiplied by your own settings: a multiplier per rarity tier and per individual outcome.' },
];

interface Props {
  current: Character | null;
  onStart: (s: Setup) => void;
  onContinue: () => void;
  onOpenSaved: () => void;
  savedCount: number;
  reduced: boolean;
}

export function StartScreen({ current, onStart, onContinue, onOpenSaved, savedCount, reduced }: Props) {
  const [mode, setMode] = useState<StartMode>('random');
  const [era, setEra] = useState<EraId | 'random'>('random');
  const [prob, setProb] = useState<ProbMode>('lore');
  const wheel = useRef<WheelHandle>(null);
  const [turning, setTurning] = useState(false);
  const slices = useMemo(() => START_MODES.map((m) => ({ id: m.id, label: m.name, rarity: MODE_RARITY[m.id], frac: 1 / START_MODES.length })), []);
  useEffect(() => {
    void wheel.current?.spinTo('random', 0);
  }, []);
  const pickMode = (m: StartMode, turn = true) => {
    if (turn) void wheel.current?.spinTo(m, reduced ? 0 : 650);
    setMode(m);
    const info = START_MODES.find((x) => x.id === m);
    if (info?.defaultProb) setProb(info.defaultProb);
    else if (prob === 'random' && m !== 'chaos') setProb('lore');
    if (m === 'era' && era === 'random') setEra('part1');
  };
  const fateSpin = async () => {
    if (turning) return;
    sfx.click();
    const m = START_MODES[Math.floor(Math.random() * START_MODES.length)].id;
    setTurning(true);
    await wheel.current?.spinTo(m, reduced ? 0 : 2600);
    sfx.land(MODE_RARITY[m]);
    wheel.current?.burst(MODE_RARITY[m]);
    setTurning(false);
    pickMode(m, false);
  };
  const cur = current ? { p: progress(current), comp: compute(current), d: buildDetails(current) } : null;
  return (
    <div className="start">
      <section className="hero">
        <h1>Shinobi Destiny Wheel</h1>
        <p className="lede">
          Spin more than forty linked wheels: clan, village, bloodline, eyes, chakra, mentors and more. Each result changes the odds of the wheels after it. At the end you get a complete shinobi with a full sheet, a power rating and a life you can keep simulating.
        </p>
        {cur && (
          <div className="continue panel">
            <div>
              <b>{cur.d.name}</b>
              <p className="small muted">
                In progress: {cur.p.done}/{cur.p.total} wheels, <span style={{ color: rc(cur.comp.cls.rarity) }}>{cur.comp.cls.label}</span>
              </p>
            </div>
            <button className="btn primary" onClick={onContinue}>
              Continue
            </button>
          </div>
        )}
      </section>
      <section className="start-wheel">
        <Wheel ref={wheel} slices={slices} reduced={reduced} />
        <button className="btn big" onClick={fateSpin} disabled={turning}>
          {turning ? 'Turning…' : 'Let fate choose the start'}
        </button>
      </section>
      <div className="start-side">

      <section className="panel start-step">
        <h2>How should fate treat them?</h2>
        <div className="mode-grid" role="radiogroup" aria-label="Start mode">
          {START_MODES.map((m) => (
            <button key={m.id} role="radio" aria-checked={mode === m.id} className={`mode ${mode === m.id ? 'on' : ''}`} onClick={() => pickMode(m.id)}>
              <b>{m.name}</b>
              <span className="small">{m.desc}</span>
              <span className="effects">
                {m.effects.map((e) => (
                  <span key={e}>{e}</span>
                ))}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel start-step">
        <h2>Era</h2>
        <div className="era-row" role="radiogroup" aria-label="Era">
          {mode !== 'era' && (
            <button role="radio" aria-checked={era === 'random'} className={`era ${era === 'random' ? 'on' : ''}`} onClick={() => setEra('random')}>
              <b>Random</b>
              <span className="small">The era wheel decides, weighted by lore.</span>
            </button>
          )}
          {ERAS.map((e) => (
            <button key={e.id} role="radio" aria-checked={era === e.id} className={`era ${era === e.id ? 'on' : ''}`} onClick={() => setEra(e.id)}>
              <b>{e.short}</b>
              <span className="small">{e.desc}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel start-step">
        <h2>Probability mode</h2>
        <div className="prob-row" role="radiogroup" aria-label="Probability mode">
          {PROB_MODES.map((p) => (
            <button key={p.id} role="radio" aria-checked={prob === p.id} className={`prob ${prob === p.id ? 'on' : ''}`} onClick={() => setProb(p.id)}>
              <b>{p.name}</b>
              <span className="small">{p.desc}</span>
            </button>
          ))}
        </div>
        <div className="start-go">
          <button className="btn primary huge" onClick={() => onStart({ mode, era: mode === 'era' && era === 'random' ? 'part1' : era, prob })}>
            Begin the first spin
          </button>
          {savedCount > 0 && (
            <button className="btn ghost" onClick={onOpenSaved}>
              Open saved characters ({savedCount})
            </button>
          )}
        </div>
      </section>
      </div>
    </div>
  );
}

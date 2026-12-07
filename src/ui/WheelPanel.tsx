// The focused wheel: spin, stop, reroll, lock, result card and the full outcome table.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Character, Result, RollItem, Settings } from '../engine/types';
import type { StepDef } from '../engine/steps';
import { PHASES, STEPS } from '../engine/steps';
import { weighStep, decide, rollItems, type WOption } from '../engine/generator';
import { Ctx } from '../engine/ctx';
import { Wheel, toSlices, type WheelHandle } from './Wheel';
import { modChip, pct, oneIn, rc, rl, SOURCE_LABEL } from './format';
import * as sfx from './sfx';

export const SPEED_MS: Record<Settings['speed'], number> = { cinematic: 6800, normal: 4200, fast: 1600, instant: 0 };

interface Props {
  step: StepDef;
  char: Character;
  settings: Settings;
  reduced: boolean;
  busy: boolean;
  onCommit: (r: Result) => void;
  onLock: (stepId: string, lock: boolean) => void;
  onOptionMult: (key: string, v: number) => void;
  onBusy: (b: boolean) => void;
  /** Spin-all mode: spin automatically (quickly) while this wheel has no result. */
  auto?: boolean;
  /** Spin-all is being finished instantly: cut the current spin short. */
  rush?: boolean;
  next?: StepDef;
  onNext?: () => void;
}

export const AUTO_MS = 900;

export function ModChips({ mods, max = 99 }: { mods: { s: any; v: number; pct?: boolean }[]; max?: number }) {
  if (!mods.length) return <span className="muted">No stat change</span>;
  const shown = mods.slice(0, max);
  return (
    <span className="chips">
      {shown.map((m, i) => (
        <span key={i} className={`chip ${m.v >= 0 ? 'pos' : 'neg'}`}>
          {modChip(m)}
        </span>
      ))}
      {mods.length > max && <span className="chip more">+{mods.length - max}</span>}
    </span>
  );
}

export function RarityTag({ r }: { r: Result['rarity'] }) {
  return (
    <span className={`rtag r-${r}`} style={{ ['--rc' as any]: rc(r) }}>
      {rl(r)}
    </span>
  );
}

function extraText(r: Result): string[] {
  const e = r.extra ?? {};
  const out: string[] = [];
  if (e.years !== undefined) out.push(`Age ${e.years}`);
  if (e.formerLabel) out.push(`Former rank: ${e.formerLabel}`);
  if (e.range !== undefined) out.push(`Vision range ${Number(e.range).toLocaleString()} m`);
  if (e.blind !== undefined) out.push(e.blind ? `Blind spot about ${e.blind}°` : 'No blind spot');
  if (e.value !== undefined) out.push(`Mastery ${e.value}/100`);
  return out;
}

export function WheelPanel(props: Props) {
  if (props.step.kind === 'multi') return <Board key={props.step.id} {...props} />;
  return <WheelOnly key={props.step.id} {...props} />;
}

function WheelOnly({ step, char, settings, reduced, busy, onCommit, onLock, onOptionMult, onBusy, auto, rush, next, onNext }: Props) {
  const wheel = useRef<WheelHandle>(null);
  const [spinning, setSpinning] = useState(false);
  const [frozen, setFrozen] = useState<WOption[] | null>(null);
  const [landed, setLanded] = useState(0);
  const result = char.results[step.id];
  const locked = !!char.locks[step.id];
  const ctx = useMemo(() => new Ctx(char), [char]);
  const live = useMemo(() => (step.kind === 'wheel' ? weighStep(step, char, settings, ctx) : []), [step, char, settings, ctx]);
  const opts = frozen ?? live;
  const slices = useMemo(() => toSlices(opts), [opts]);
  const note = step.note?.(ctx);
  const idx = STEPS.indexOf(step) + 1;
  const phase = PHASES.find((p) => p.id === step.phase)?.label;

  const spin = async (fromAuto = false) => {
    if (spinning || busy || locked) return;
    if (!fromAuto) sfx.click();
    const res = decide(step, char, settings);
    const ms = reduced ? 0 : fromAuto ? Math.min(AUTO_MS, SPEED_MS[settings.speed]) : SPEED_MS[settings.speed];
    setFrozen(live);
    setSpinning(true);
    onBusy(true);
    await wheel.current?.spinTo(res.optionId, ms);
    sfx.land(res.rarity);
    wheel.current?.burst(res.rarity);
    setSpinning(false);
    onBusy(false);
    setFrozen(null);
    setLanded((n) => n + 1);
    onCommit(res);
  };

  useEffect(() => {
    if (!auto || result || spinning || busy || locked) return;
    const t = window.setTimeout(() => void spin(true), reduced ? 30 : 180);
    return () => window.clearTimeout(t);
  });
  useEffect(() => {
    if (rush && spinning) wheel.current?.stop();
  }, [rush, spinning]);

  const cur = result ? opts.find((o) => o.id === result.optionId) : undefined;
  return (
    <section className="panel wheel-panel" aria-label={step.title}>
      <header className="wp-head">
        <div>
          <h2>{step.title}</h2>
          <p className="phase-tag">
            {phase}, wheel {idx}
          </p>
          <p className="desc">{step.desc}</p>
          {note && <p className="note">{note}</p>}
        </div>
      </header>
      <div className="wp-body">
        <div className="wheel-col">
          <Wheel ref={wheel} slices={slices} resultId={spinning ? undefined : result?.optionId} hub={String(idx)} reduced={reduced} />
          <div className="wheel-actions">
            {spinning ? (
              <button className="btn primary big" onClick={() => wheel.current?.stop()}>
                Stop
              </button>
            ) : (
              <button className="btn primary big" onClick={() => void spin()} disabled={busy || locked} title={locked ? 'Unlock to spin again' : undefined}>
                {result ? 'Reroll' : 'Spin'}
              </button>
            )}
            <button className={`btn lock ${locked ? 'on' : ''}`} onClick={() => onLock(step.id, !locked)} disabled={!result || spinning} aria-pressed={locked}>
              {locked ? 'Locked' : 'Lock'}
            </button>
          </div>
        </div>
        <div className="result-col">
          {result && !spinning ? (
            <>
              <ResultCard key={`${result.at}-${landed}`} result={result} option={cur} />
              {next && onNext && !auto && (
                <button className="btn next" onClick={onNext}>
                  Next wheel: {next.title} <span aria-hidden="true">→</span>
                </button>
              )}
            </>
          ) : (
            <div className="result-card empty">
              <p className="muted">{spinning ? 'The seal is turning…' : `${slices.length} possible outcomes. Spin to decide.`}</p>
            </div>
          )}
        </div>
      </div>
      <OutcomeTable step={step} opts={opts} current={result?.optionId} settings={settings} onOptionMult={onOptionMult} />
    </section>
  );
}

function ResultCard({ result, option }: { result: Result; option?: WOption }) {
  const ex = extraText(result);
  return (
    <div className={`result-card land r-${result.rarity}`} style={{ ['--rc' as any]: rc(result.rarity) }}>
      <div className="rc-top">
        <RarityTag r={result.rarity} />
        <span className="odds" title="Chance this result had when it was rolled">
          {result.prob < 1 ? oneIn(result.prob) : 'Fixed'}
        </span>
      </div>
      <h3>{result.label}</h3>
      {ex.length > 0 && <p className="extra">{ex.join(' · ')}</p>}
      {option?.desc && <p className="rdesc">{option.desc}</p>}
      {option?.source && option.source !== 'mixed' && <span className={`src s-${option.source}`}>{SOURCE_LABEL[option.source]}</span>}
      {result.exception && (
        <p className="exception">
          <b>Lore exception.</b> {result.exception}
        </p>
      )}
      <div className="rc-mods">
        <ModChips mods={result.mods} />
      </div>
    </div>
  );
}

function OutcomeTable({ step, opts, current, settings, onOptionMult }: { step: StepDef; opts: WOption[]; current?: string; settings: Settings; onOptionMult: (k: string, v: number) => void }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'wheel' | 'chance'>('wheel');
  const [open, setOpen] = useState(true);
  const rows = useMemo(() => {
    let r = opts.filter((o) => !q || o.label.toLowerCase().includes(q.toLowerCase()));
    if (sort === 'chance') r = [...r].sort((a, b) => b.p - a.p);
    return r;
  }, [opts, q, sort]);
  const possible = opts.filter((o) => o.p > 0).length;
  const custom = settings.prob === 'custom';
  return (
    <div className="outcomes">
      <div className="oc-head">
        <button className="linkish" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Hide' : 'Show'} all {opts.length} outcomes
        </button>
        <span className="muted small">{possible} possible now</span>
        {open && (
          <>
            <input id={`oc-search-${step.id}`} className="search" placeholder="Search outcomes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search outcomes" />
            <select id={`oc-sort-${step.id}`} value={sort} onChange={(e) => setSort(e.target.value as any)} aria-label="Sort outcomes">
              <option value="wheel">Wheel order</option>
              <option value="chance">Highest chance</option>
            </select>
          </>
        )}
      </div>
      {open && (
        <div className="scroll">
          <table className="oc-table">
            <thead>
              <tr>
                <th>Outcome</th>
                <th>Rarity</th>
                <th className="num">Chance</th>
                <th>Modifiers</th>
                {custom && <th>Weight ×</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} className={`${o.id === current ? 'cur' : ''} ${o.p === 0 ? 'off' : ''}`}>
                  <td>
                    <span className="dot" style={{ background: rc(o.rarity) }} />
                    <span className="ol">{o.label}</span>
                    {o.source && o.source !== 'mixed' && <span className={`src mini s-${o.source}`}>{SOURCE_LABEL[o.source]}</span>}
                    {o.isEx && <span className="exflag" title={o.exception}>exception</span>}
                    {o.p === 0 && o.exception && <span className="exflag off" title={o.exception}>lore-locked</span>}
                    {o.desc && <span className="odesc">{o.desc}</span>}
                  </td>
                  <td style={{ color: rc(o.rarity) }}>{rl(o.rarity)}</td>
                  <td className="num">
                    <span className="pbar">
                      <span style={{ width: `${Math.max(o.p > 0 ? 2 : 0, o.p * 100)}%`, background: rc(o.rarity) }} />
                    </span>
                    {pct(o.p)}
                  </td>
                  <td>
                    <ModChips mods={o.mods} max={4} />
                  </td>
                  {custom && (
                    <td>
                      <input
                        id={`mult-${step.id}-${o.id}`}
                        className="mult"
                        type="number"
                        min={0}
                        step={0.5}
                        value={settings.optionMult[`${step.id}:${o.id}`] ?? 1}
                        onChange={(e) => onOptionMult(`${step.id}:${o.id}`, Math.max(0, Number(e.target.value) || 0))}
                        aria-label={`Weight multiplier for ${o.label}`}
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Multi-roll inheritance board ─────────────────────────────────────────
function Board({ step, char, settings, reduced, busy, onCommit, onLock, onBusy, auto, next, onNext }: Props) {
  const items = useMemo(() => rollItems(step, char), [step, char]);
  const result = char.results[step.id];
  const locked = !!char.locks[step.id];
  const [anim, setAnim] = useState<{ res: Result; upto: number } | null>(null);
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const roll = (fromAuto = false) => {
    if (busy || locked || anim) return;
    if (!fromAuto) sfx.click();
    const res = decide(step, char, settings);
    const per = reduced || settings.speed === 'instant' ? 0 : fromAuto ? 70 : settings.speed === 'fast' ? 90 : settings.speed === 'cinematic' ? 420 : 240;
    if (!per) {
      sfx.land(res.rarity);
      onCommit(res);
      return;
    }
    onBusy(true);
    let i = 0;
    const next = () => {
      i++;
      setAnim({ res, upto: i });
      const it = items[i - 1];
      if (it) (res.picks?.includes(it.id) ? sfx.success : sfx.tick)();
      if (i < items.length) timer.current = window.setTimeout(next, per);
      else
        timer.current = window.setTimeout(() => {
          setAnim(null);
          onBusy(false);
          sfx.land(res.rarity);
          onCommit(res);
        }, per * 2);
    };
    setAnim({ res, upto: 0 });
    timer.current = window.setTimeout(next, per);
  };

  useEffect(() => {
    if (!auto || result || busy || locked || anim) return;
    const t = window.setTimeout(() => roll(true), reduced ? 30 : 180);
    return () => window.clearTimeout(t);
  });

  const shown = anim?.res ?? result;
  const upto = anim ? anim.upto : items.length;
  const idx = STEPS.indexOf(step) + 1;
  const kinds: Record<string, string> = { trait: 'Trait', hiden: 'Hiden', gene: 'Gene', kg: 'Kekkei genkai', mutation: 'Mutation', flaw: 'Flaw' };
  return (
    <section className="panel wheel-panel" aria-label={step.title}>
      <header className="wp-head">
        <div>
          <h2>{step.title}</h2>
          <p className="phase-tag">Bloodline and genetics, board {idx}</p>
          <p className="desc">{step.desc}</p>
        </div>
      </header>
      <div className="board">
        {items.map((it: RollItem, i) => {
          const rolled = shown?.rolls?.[it.id];
          const visible = rolled !== undefined && i < upto;
          const hit = visible && shown?.picks?.includes(it.id);
          return (
            <div key={it.id} className={`brow ${visible ? (hit ? 'hit' : 'miss') : ''}`}>
              <div className="bname">
                <span className="dot" style={{ background: rc(it.rarity) }} />
                <b>{it.label}</b>
                <span className="muted small">
                  {kinds[it.kind ?? ''] ?? it.kind} · {it.origin}
                </span>
                {it.source && it.source !== 'mixed' && <span className={`src mini s-${it.source}`}>{SOURCE_LABEL[it.source]}</span>}
              </div>
              <div className="bbar" title={`Chance ${pct(it.chance)}`}>
                <span className="bfill" style={{ width: `${it.chance * 100}%`, background: rc(it.rarity) }} />
                {visible && <span className="bmark" style={{ left: `${Math.min(99.5, (rolled ?? 0) * 100)}%` }} />}
              </div>
              <span className="bp num">{pct(it.chance)}</span>
              <span className="bres">{visible ? (hit ? 'Inherited' : 'Not inherited') : '—'}</span>
              <p className="bdesc">
                {it.desc} <ModChips mods={it.mods} max={4} />
              </p>
            </div>
          );
        })}
      </div>
      <div className="wheel-actions">
        <button className="btn primary big" onClick={() => roll()} disabled={busy || locked || !!anim}>
          {result ? 'Re-roll board' : 'Roll the board'}
        </button>
        <button className={`btn lock ${locked ? 'on' : ''}`} onClick={() => onLock(step.id, !locked)} disabled={!result || !!anim} aria-pressed={locked}>
          {locked ? 'Locked' : 'Lock'}
        </button>
        {result && !anim && (
          <span className="board-sum">
            <RarityTag r={result.rarity} /> {result.label}
          </span>
        )}
        {result && !anim && next && onNext && !auto && (
          <button className="btn next" onClick={onNext}>
            Next wheel: {next.title} <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </section>
  );
}

// Small shared UI pieces: stat bars, key/value rows, badges, buttons that confirm in place.
import { useEffect, useState, type ReactNode } from 'react';
import type { Character, Option, Rarity, Source, StatKey } from '../engine/types';
import type { StatLine } from '../engine/calc';
import { STEP_BY_ID } from '../engine/steps';
import { Ctx } from '../engine/ctx';
import { short, rc, rl, SOURCE_LABEL, modChip } from './format';

/** The option behind a result, rebuilt so its description and data are available. */
export function optionOf(char: Character, stepId: string, ctx = new Ctx(char)): Option | undefined {
  const step = STEP_BY_ID[stepId];
  const r = char.results[stepId];
  if (!step?.options || !r) return undefined;
  try {
    return step.options(ctx).find((o) => o.id === r.optionId);
  } catch {
    return undefined;
  }
}

export function Badge({ r, children }: { r: Rarity; children?: ReactNode }) {
  return (
    <span className={`rtag r-${r}`} style={{ ['--rc' as any]: rc(r) }}>
      {children ?? rl(r)}
    </span>
  );
}

export function Src({ s }: { s?: Source }) {
  if (!s || s === 'mixed') return null;
  return <span className={`src mini s-${s}`}>{SOURCE_LABEL[s]}</span>;
}

/** Colour ramp for 0-100 values. */
export function valueColor(v: number): string {
  if (v >= 90) return '#ff5fa2';
  if (v >= 78) return '#f5b83d';
  if (v >= 64) return '#b07cff';
  if (v >= 48) return '#3fb6ff';
  if (v >= 30) return '#5cc98a';
  return '#8d8496';
}

export function Bar({ value, color, max = 100 }: { value: number; color?: string; max?: number }) {
  const w = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <span className="bar" aria-hidden="true">
      <span style={{ width: `${w}%`, background: color ?? valueColor(value) }} />
    </span>
  );
}

const fmt = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(Math.round(v * 10) / 10)}`;

/** Expandable stat row: bar plus the full modifier breakdown. */
export function StatRow({ line, label }: { line: StatLine; label?: string }) {
  const name = label ?? short(line.key);
  const delta = Math.round(line.final - line.base);
  return (
    <details className="stat">
      <summary>
        <span className="sname">{name}</span>
        <Bar value={line.final} />
        <span className="sval num">{Math.round(line.final)}</span>
        <span className={`sdelta num ${delta > 0 ? 'pos' : delta < 0 ? 'neg' : ''}`}>{delta ? fmt(delta) : ''}</span>
      </summary>
      <div className="sbreak">
        <p>
          Base {Math.round(line.base)}
          {line.flat ? ` · flat ${fmt(line.flat)}` : ''}
          {line.pct ? ` · ${fmt(line.pct)}%` : ''}
          {line.syn ? ` · synergy ${fmt(line.syn)}` : ''}
          {line.growth ? ` · training ${fmt(line.growth)}` : ''}
          {Math.round(line.raw) !== Math.round(line.final) ? ` · raw ${Math.round(line.raw)}, soft-capped to ${Math.round(line.final)}` : ''}
        </p>
        {line.sources.length > 0 && (
          <ul>
            {line.sources.map((s, i) => (
              <li key={i}>
                <span className={s.v >= 0 ? 'pos' : 'neg'}>{modChip(s).split(' ')[0]}</span> {s.from}
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}

export function StatGrid({ lines }: { lines: StatLine[] }) {
  return (
    <div className="stat-grid">
      {lines.map((l) => (
        <StatRow key={l.key} line={l} />
      ))}
    </div>
  );
}

export function KV({ k, children }: { k: string; children: ReactNode }) {
  if (children === undefined || children === null || children === '') return null;
  return (
    <div className="kv">
      <dt>{k}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function List({ items, empty = 'None' }: { items?: ReactNode[]; empty?: string }) {
  if (!items?.length) return <p className="muted">{empty}</p>;
  return (
    <ul className="plain">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

export function Card({ title, children, tone, r }: { title?: ReactNode; children: ReactNode; tone?: 'paper' | 'warn'; r?: Rarity }) {
  return (
    <section className={`card ${tone ?? ''}`} style={r ? ({ ['--rc' as any]: rc(r) } as any) : undefined}>
      {title && <h4>{title}</h4>}
      {children}
    </section>
  );
}

/** A button that asks "Sure?" in place instead of a browser confirm dialog. */
export function ConfirmButton({ children, onConfirm, className = 'btn', confirmText = 'Tap again to confirm' }: { children: ReactNode; onConfirm: () => void; className?: string; confirmText?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 3200);
    return () => window.clearTimeout(t);
  }, [armed]);
  return (
    <button
      className={`${className} ${armed ? 'armed' : ''}`}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? confirmText : children}
    </button>
  );
}

export function statKeys(keys: StatKey[], stats: Record<StatKey, StatLine>): StatLine[] {
  return keys.map((k) => stats[k]).filter(Boolean);
}

// ── Inline SVG icons (simple strokes, no emoji) ──────────────────────────
export function Icon({ name }: { name: 'sound' | 'mute' | 'gear' | 'scroll' | 'plus' | 'bolt' | 'close' | 'copy' }) {
  const p: Record<string, ReactNode> = {
    sound: (
      <>
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
      </>
    ),
    mute: (
      <>
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        <path d="M17 9l5 6M22 9l-5 6" />
      </>
    ),
    gear: (
      <>
        <circle cx="12" cy="12" r="3.2" />
        <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
      </>
    ),
    scroll: (
      <>
        <path d="M6 4h11a2 2 0 0 1 2 2v13H8a2 2 0 0 1-2-2z" />
        <path d="M6 17a2 2 0 0 0 2 2M10 8h6M10 12h6" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    bolt: <path d="M13 3L5 13h6l-1 8 8-10h-6z" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    copy: (
      <>
        <rect x="8" y="8" width="11" height="12" rx="2" />
        <path d="M5 15V6a2 2 0 0 1 2-2h8" />
      </>
    ),
  };
  return (
    <svg className="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {p[name]}
    </svg>
  );
}

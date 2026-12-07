// Overlay panels: settings and saved characters (with JSON copy and import, since downloads are unavailable).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Character, ProbMode, Rarity, Settings } from '../engine/types';
import { RARITIES, DEFAULT_RARITY_MULT } from '../engine/rarity';
import { compute } from '../engine/calc';
import { buildDetails } from '../engine/details';
import { progress } from '../engine/generator';
import { PROB_MODES } from './StartScreen';
import { ConfirmButton, Icon } from './common';
import { rc, rl, timeAgo } from './format';
import { copyText, parseCharacter } from './store';
import { ERA_BY_ID } from '../data/eras';
import { Ctx } from '../engine/ctx';

export function Overlay({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    ref.current?.querySelector<HTMLElement>('button, input, select')?.focus();
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheetbox panel" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <header>
          <h2>{title}</h2>
          <button className="btn icon" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>
        <div className="sb-body">{children}</div>
      </div>
    </div>
  );
}

export function SettingsPanel({ settings, onChange, onClose }: { settings: Settings; onChange: (s: Settings) => void; onClose: () => void }) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });
  const customCount = Object.keys(settings.optionMult).length;
  return (
    <Overlay title="Settings" onClose={onClose}>
      <fieldset>
        <legend>Probability mode</legend>
        <div className="radio-list">
          {PROB_MODES.map((p) => (
            <label key={p.id} className={`radio ${settings.prob === p.id ? 'on' : ''}`}>
              <input type="radio" name="prob" checked={settings.prob === p.id} onChange={() => set('prob', p.id as ProbMode)} />
              <span>
                <b>{p.name}</b>
                <span className="small muted">{p.desc}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="small muted">Changing the mode affects future spins only. Results you already have stay.</p>
      </fieldset>
      {settings.prob === 'custom' && (
        <fieldset>
          <legend>Rarity multipliers</legend>
          <div className="rmult">
            {RARITIES.map((r: Rarity) => (
              <label key={r} className="rm">
                <span style={{ color: rc(r) }}>{rl(r)}</span>
                <input
                  id={`rm-${r}`}
                  type="range"
                  min={0}
                  max={20}
                  step={0.1}
                  value={settings.rarityMult[r]}
                  onChange={(e) => set('rarityMult', { ...settings.rarityMult, [r]: Number(e.target.value) })}
                />
                <span className="num">×{settings.rarityMult[r].toFixed(1)}</span>
              </label>
            ))}
          </div>
          <p className="small muted">
            Per-outcome multipliers are set in each wheel’s outcome table ({customCount} set).{' '}
            <button className="linkish" onClick={() => onChange({ ...settings, rarityMult: { ...DEFAULT_RARITY_MULT }, optionMult: {} })}>
              Reset all custom multipliers
            </button>
          </p>
        </fieldset>
      )}
      <fieldset>
        <legend>Spin speed</legend>
        <div className="seg">
          {(['cinematic', 'normal', 'fast', 'instant'] as const).map((s) => (
            <button key={s} className={settings.speed === s ? 'on' : ''} onClick={() => set('speed', s)} aria-pressed={settings.speed === s}>
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Sound</legend>
        <label className="check">
          <input type="checkbox" checked={!settings.muted} onChange={(e) => set('muted', !e.target.checked)} /> Sound effects
        </label>
        <label className="rm">
          <span>Volume</span>
          <input id="volume" type="range" min={0} max={1} step={0.05} value={settings.volume} onChange={(e) => set('volume', Number(e.target.value))} disabled={settings.muted} />
          <span className="num">{Math.round(settings.volume * 100)}%</span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Rules</legend>
        <label className="check">
          <input type="checkbox" checked={settings.autoAdvance} onChange={(e) => set('autoAdvance', e.target.checked)} /> Move to the next wheel after each spin
        </label>
        <label className="check">
          <input type="checkbox" checked={settings.dampening} onChange={(e) => set('dampening', e.target.checked)} /> Rarity dampening
          <span className="small muted block">Each epic-or-better power makes further high-rarity powers less likely, so stacked god-tier builds stay extremely rare.</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={settings.exceptions} onChange={(e) => set('exceptions', e.target.checked)} /> Allow lore exceptions
          <span className="small muted block">Allows tiny odds for things that break lore, such as an Uchiha born with a Byakugan. They are always flagged when they happen.</span>
        </label>
      </fieldset>
    </Overlay>
  );
}

function SavedRow({ ch, onLoad, onDelete, onCopy }: { ch: Character; onLoad: () => void; onDelete: () => void; onCopy: () => void }) {
  const comp = compute(ch);
  const d = buildDetails(ch);
  const c = new Ctx(ch);
  const p = progress(ch);
  return (
    <li className="saved">
      <div>
        <b>{d.name}</b>
        <p className="small muted">
          {ERA_BY_ID[c.era]?.short} · {c.clan.civilian ? 'No clan' : c.clan.name} · {c.rank.label} · {p.done}/{p.total} wheels · saved {timeAgo(ch.createdAt)}
        </p>
        <p className="small" style={{ color: rc(comp.cls.rarity) }}>
          {comp.cls.label} · overall {comp.overall}
        </p>
      </div>
      <div className="saved-actions">
        <button className="btn small primary" onClick={onLoad}>
          Load
        </button>
        <button className="btn small" onClick={onCopy}>
          Copy JSON
        </button>
        <ConfirmButton className="btn small ghost" onConfirm={onDelete} confirmText="Delete?">
          Delete
        </ConfirmButton>
      </div>
    </li>
  );
}

export function SavedPanel({
  saved,
  current,
  onLoad,
  onDelete,
  onImport,
  onSaveCurrent,
  onClose,
  toast,
}: {
  saved: Character[];
  current: Character | null;
  onLoad: (c: Character) => void;
  onDelete: (id: string) => void;
  onImport: (c: Character) => void;
  onSaveCurrent: () => void;
  onClose: () => void;
  toast: (t: string) => void;
}) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const copy = async (v: unknown, what: string) => toast((await copyText(JSON.stringify(v))) ? `${what} copied to the clipboard` : 'Copy failed. Your browser blocked clipboard access.');
  return (
    <Overlay title="Saved characters" onClose={onClose}>
      <div className="saved-top">
        {current && (
          <button className="btn primary" onClick={onSaveCurrent}>
            Save current character
          </button>
        )}
        {current && (
          <button className="btn" onClick={() => copy(current, 'Current character')}>
            <Icon name="copy" /> Copy current as JSON
          </button>
        )}
        {saved.length > 0 && (
          <button className="btn" onClick={() => copy(saved, `${saved.length} saved characters`)}>
            Copy all as JSON
          </button>
        )}
      </div>
      {saved.length ? (
        <ul className="saved-list">
          {[...saved].reverse().map((ch) => (
            <SavedRow key={ch.id} ch={ch} onLoad={() => onLoad(ch)} onDelete={() => onDelete(ch.id)} onCopy={() => copy(ch, 'Character')} />
          ))}
        </ul>
      ) : (
        <p className="muted">No saved characters yet. Saved characters stay in this browser.</p>
      )}
      <fieldset>
        <legend>Import a character</legend>
        <textarea id="import" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste character JSON here" aria-label="Character JSON to import" />
        {err && <p className="small warn-text">{err}</p>}
        <button
          className="btn"
          disabled={!text.trim()}
          onClick={() => {
            const r = parseCharacter(text);
            if (typeof r === 'string') setErr(r);
            else {
              setErr('');
              setText('');
              onImport(r);
            }
          }}
        >
          Import and open
        </button>
      </fieldset>
    </Overlay>
  );
}

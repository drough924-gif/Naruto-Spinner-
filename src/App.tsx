import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Character, Result, Settings, Setup } from './engine/types';
import { STEPS, STEP_BY_ID } from './engine/steps';
import { activeSteps, applyResult, clearUnlocked, isActive, newCharacter, nextPending, progress, setLock, spinAll } from './engine/generator';
import { compute } from './engine/calc';
import { buildDetails } from './engine/details';
import { trainYears, runArc, resetGrowth, FOCI, ARCS, type Focus } from './engine/growth';
import { loadAll, saveCurrent, saveSaved, saveSettings, saveView } from './ui/store';
import { setAudio } from './ui/sfx';
import { WheelPanel } from './ui/WheelPanel';
import { StepList } from './ui/StepList';
import { Summary } from './ui/Summary';
import { StartScreen } from './ui/StartScreen';
import { Sheet, TABS, type Tab } from './ui/Sheet';
import { Training } from './ui/Training';
import { SettingsPanel, SavedPanel } from './ui/Panels';
import { ConfirmButton, Icon } from './ui/common';
import { rc } from './ui/format';

type View = 'start' | 'forge' | 'sheet' | 'train';

export interface HotState {
  char?: Character | null;
  view?: View;
  focus?: string;
  tab?: Tab;
}

function useReducedMotion(): boolean {
  const q = '(prefers-reduced-motion: reduce)';
  const [r, setR] = useState(() => {
    try {
      return window.matchMedia(q).matches;
    } catch {
      return false;
    }
  });
  useEffect(() => {
    let mq: MediaQueryList;
    try {
      mq = window.matchMedia(q);
    } catch {
      return;
    }
    const f = () => setR(mq.matches);
    mq.addEventListener?.('change', f);
    return () => mq.removeEventListener?.('change', f);
  }, []);
  return r;
}

const clone = <T,>(x: T): T => (typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x)));

export function App({ hot }: { hot: HotState }) {
  const boot = useMemo(() => loadAll(), []);
  const [settings, setSettings] = useState<Settings>(boot.settings);
  const [char, setChar] = useState<Character | null>(hot.char !== undefined ? hot.char : boot.current);
  const [saved, setSaved] = useState<Character[]>(boot.saved);
  const [view, setView] = useState<View>(() => {
    const v = (hot.view ?? boot.view) as View | undefined;
    if (!char) return 'start';
    return v && v !== 'start' ? v : 'forge';
  });
  const [focus, setFocusRaw] = useState<string>(() => hot.focus ?? (char ? nextPending(char)?.id : undefined) ?? 'era');
  const [tab, setTab] = useState<Tab>(hot.tab && (TABS as readonly string[]).includes(hot.tab) ? hot.tab : 'Identity');
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(false);
  const [rush, setRush] = useState(false);
  const [overlay, setOverlay] = useState<null | 'settings' | 'saved'>(null);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [last, setLast] = useState<{ stepId: string; label: string; rarity: Result['rarity'] } | null>(null);
  const [delta, setDelta] = useState<{ overall: number; label: string } | null>(null);
  const reduced = useReducedMotion();
  const advanceT = useRef(0);
  const autoRef = useRef(false);
  const rushRef = useRef(false);
  autoRef.current = auto;

  // Persistence and audio.
  useEffect(() => void saveCurrent(char), [char]);
  useEffect(() => void saveSaved(saved), [saved]);
  useEffect(() => {
    saveSettings(settings);
    setAudio(settings.muted, settings.volume);
  }, [settings]);
  useEffect(() => {
    saveView(view);
    window.scrollTo(0, 0);
  }, [view]);

  // Live-reload snapshot: keep the character and place when the page is updated.
  const snap = useRef<HotState>({});
  snap.current = { char, view, focus, tab };
  useEffect(() => {
    try {
      (window as any).claude?.hot?.snapshot?.(() => snap.current);
    } catch {
      /* not running inside the artifact host */
    }
  }, []);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const setFocus = (id: string) => {
    window.clearTimeout(advanceT.current);
    setFocusRaw(id);
  };

  // Keep the focused wheel valid when earlier results change which wheels apply.
  const focusStep = useMemo(() => {
    if (!char) return STEPS[0];
    const s = STEP_BY_ID[focus];
    if (s && isActive(s, char)) return s;
    return nextPending(char) ?? activeSteps(char).slice(-1)[0] ?? STEPS[0];
  }, [char, focus]);

  const pending = char ? nextPending(char) : undefined;
  const prog = char ? progress(char) : { done: 0, total: 0 };
  const complete = !!char && prog.done === prog.total;

  // ── Actions ─────────────────────────────────────────────────────────────
  const start = (setup: Setup) => {
    const c = newCharacter(setup);
    setSettings((s) => ({ ...s, prob: setup.prob }));
    setChar(c);
    setFocusRaw(nextPending(c)?.id ?? 'era');
    setLast(null);
    setDelta(null);
    setAuto(false);
    setView('forge');
  };

  const commit = (res: Result) => {
    if (!char) return;
    const next = clone(char);
    const existed = !!next.results[res.stepId];
    const cleared = applyResult(next, settings, res, existed ? 'reroll' : 'spin');
    const title = STEP_BY_ID[res.stepId]?.title ?? res.stepId;
    setLast({ stepId: res.stepId, label: `${title}: ${res.label}`, rarity: res.rarity });
    if (rushRef.current) {
      rushRef.current = false;
      setRush(false);
      setAuto(false);
      spinAll(next, settings);
      setChar(next);
      toast('Every remaining wheel has been decided');
      return;
    }
    setChar(next);
    if (cleared.length && existed) toast(`${cleared.length} later ${cleared.length === 1 ? 'result no longer applies and was' : 'results no longer apply and were'} cleared`);
    const np = nextPending(next);
    if (autoRef.current) {
      if (np) setFocusRaw(np.id);
      else {
        setAuto(false);
        toast('All wheels spun');
      }
      return;
    }
    if (!np && !existed) toast('Character complete. Open the sheet to see everything.');
    if (!existed && settings.autoAdvance && np) {
      window.clearTimeout(advanceT.current);
      advanceT.current = window.setTimeout(() => setFocusRaw(np.id), reduced ? 500 : 1300);
    }
  };

  const lock = (stepId: string, on: boolean) => {
    if (!char) return;
    const next = clone(char);
    setLock(next, stepId, on);
    setChar(next);
  };

  const spinAllAnimated = () => {
    if (!char) return;
    const np = nextPending(char);
    if (!np) return toast('Every wheel has already been spun');
    setView('forge');
    setFocus(np.id);
    setAuto(true);
  };

  const finishNow = () => {
    if (!char) return;
    if (busy) {
      rushRef.current = true;
      setRush(true);
      return;
    }
    const next = clone(char);
    spinAll(next, settings);
    setAuto(false);
    setChar(next);
    toast('Every remaining wheel has been decided');
  };

  const rerollUnlocked = () => {
    if (!char) return;
    const next = clone(char);
    clearUnlocked(next, settings);
    setChar(next);
    setLast(null);
    const np = nextPending(next);
    if (np) {
      setFocus(np.id);
      setView('forge');
      setAuto(true);
    }
  };

  const reset = () => {
    if (!char) return;
    start(char.setup);
  };

  const saveCur = () => {
    if (!char) return;
    const c = clone(char);
    setSaved((list) => (list.some((x) => x.id === c.id) ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c]));
    toast(`${buildDetails(char).name} saved`);
  };

  const load = (c: Character) => {
    const x = clone(c);
    setChar(x);
    setFocusRaw(nextPending(x)?.id ?? activeSteps(x).slice(-1)[0]?.id ?? 'era');
    setOverlay(null);
    setAuto(false);
    setLast(null);
    setDelta(null);
    setView(progress(x).done === progress(x).total ? 'sheet' : 'forge');
  };

  const train = (years: number, f: Focus) => {
    if (!char) return;
    const before = compute(char).overall;
    const next = clone(char);
    trainYears(next, settings, years, f);
    setChar(next);
    setDelta({ overall: compute(next).overall - before, label: `${years} ${years === 1 ? 'year' : 'years'} of ${FOCI.find((x) => x.id === f)?.label.toLowerCase()} training` });
  };

  const arc = (id: string) => {
    if (!char) return;
    const before = compute(char).overall;
    const next = clone(char);
    const msg = runArc(next, settings, id);
    setChar(next);
    setDelta({ overall: compute(next).overall - before, label: ARCS.find((a) => a.id === id)?.label ?? 'Arc' });
    toast(msg);
  };

  const resetTraining = () => {
    if (!char) return;
    const next = clone(char);
    resetGrowth(next, settings);
    setChar(next);
    setDelta(null);
    toast('Training undone');
  };

  const rename = (name: string) => {
    if (!char) return;
    const next = clone(char);
    next.customName = name || undefined;
    setChar(next);
  };

  const optionMult = (k: string, v: number) => setSettings((s) => ({ ...s, optionMult: { ...s.optionMult, [k]: v } }));

  // Stop spin-all if the user picks a wheel by hand.
  const pickStep = (id: string) => {
    setAuto(false);
    setFocus(id);
    if (view !== 'forge') setView('forge');
  };

  const nav: { id: View; label: string }[] = [
    { id: 'forge', label: 'Wheels' },
    { id: 'sheet', label: 'Character sheet' },
    { id: 'train', label: 'Training' },
  ];

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => setView('start')} aria-label="Shinobi Destiny Wheel: start screen">
          <span className="seal" aria-hidden="true">
            運
          </span>
          <span className="brandname">Shinobi Destiny Wheel</span>
        </button>
        {char && view !== 'start' && (
          <nav className="mainnav" aria-label="Views">
            {nav.map((n) => (
              <button key={n.id} className={view === n.id ? 'on' : ''} aria-current={view === n.id ? 'page' : undefined} onClick={() => setView(n.id)}>
                {n.label}
              </button>
            ))}
          </nav>
        )}
        <div className="tools">
          {char && view !== 'start' && (
            <button className="btn small" onClick={saveCur}>
              Save
            </button>
          )}
          <button className="btn icon" onClick={() => setSettings((s) => ({ ...s, muted: !s.muted }))} aria-label={settings.muted ? 'Turn sound on' : 'Mute sound'} aria-pressed={settings.muted}>
            <Icon name={settings.muted ? 'mute' : 'sound'} />
          </button>
          <button className="btn icon" onClick={() => setOverlay('saved')} aria-label="Saved characters">
            <Icon name="scroll" />
          </button>
          <button className="btn icon" onClick={() => setOverlay('settings')} aria-label="Settings">
            <Icon name="gear" />
          </button>
          {view !== 'start' && (
            <button className="btn icon" onClick={() => setView('start')} aria-label="New character">
              <Icon name="plus" />
            </button>
          )}
        </div>
      </header>

      {view === 'start' || !char ? (
        <StartScreen current={char} onStart={start} onContinue={() => setView('forge')} onOpenSaved={() => setOverlay('saved')} savedCount={saved.length} reduced={reduced} />
      ) : view === 'sheet' ? (
        <main className="page">
          <Sheet char={char} tab={tab} onTab={setTab} onRename={rename} />
        </main>
      ) : view === 'train' ? (
        <main className="page">
          <Training char={char} complete={complete} onTrain={train} onArc={arc} onReset={resetTraining} onFinish={finishNow} delta={delta} />
        </main>
      ) : (
        <div className="forge">
          <StepList char={char} focus={focusStep.id} onFocus={pickStep} />
          <main className="forge-main">
            <div className="toolbar">
              <div className="tb-progress">
                <b>
                  {prog.done}/{prog.total}
                </b>{' '}
                wheels
                <span className="progress inline" aria-hidden="true">
                  <span style={{ width: `${(prog.done / Math.max(1, prog.total)) * 100}%` }} />
                </span>
              </div>
              {auto ? (
                <>
                  <button className="btn" onClick={() => setAuto(false)}>
                    Pause
                  </button>
                  <button className="btn primary" onClick={finishNow}>
                    <Icon name="bolt" /> Finish instantly
                  </button>
                </>
              ) : (
                <>
                  <button className="btn primary" onClick={spinAllAnimated} disabled={!pending || busy}>
                    <Icon name="bolt" /> Spin all
                  </button>
                  <button className="btn" onClick={finishNow} disabled={!pending || busy}>
                    Instant all
                  </button>
                  <ConfirmButton className="btn" onConfirm={rerollUnlocked} confirmText="Reroll unlocked?">
                    Reroll unlocked
                  </ConfirmButton>
                  <ConfirmButton className="btn ghost" onConfirm={reset} confirmText="Start over?">
                    Reset
                  </ConfirmButton>
                </>
              )}
            </div>
            {last && last.stepId !== focusStep.id && (
              <button className="lastres" onClick={() => setFocus(last.stepId)} style={{ ['--rc' as any]: rc(last.rarity) }}>
                Last result: <b>{last.label}</b>
              </button>
            )}
            {complete && !auto && (
              <div className="done-banner">
                <span>All wheels spun.</span>
                <button className="btn small primary" onClick={() => setView('sheet')}>
                  Open the character sheet
                </button>
                <button className="btn small" onClick={() => setView('train')}>
                  Simulate their growth
                </button>
              </div>
            )}
            <WheelPanel
              step={focusStep}
              char={char}
              settings={settings}
              reduced={reduced}
              busy={busy}
              onCommit={commit}
              onLock={lock}
              onOptionMult={optionMult}
              onBusy={setBusy}
              auto={auto}
              rush={rush}
              next={pending && pending.id !== focusStep.id ? pending : undefined}
              onNext={() => pending && setFocus(pending.id)}
            />
          </main>
          <Summary char={char} onSheet={() => setView('sheet')} />
        </div>
      )}

      {overlay === 'settings' && <SettingsPanel settings={settings} onChange={setSettings} onClose={() => setOverlay(null)} />}
      {overlay === 'saved' && (
        <SavedPanel
          saved={saved}
          current={char}
          onLoad={load}
          onDelete={(id) => setSaved((l) => l.filter((x) => x.id !== id))}
          onImport={(c) => {
            setSaved((l) => [...l, c]);
            load(c);
            toast('Character imported');
          }}
          onSaveCurrent={saveCur}
          onClose={() => setOverlay(null)}
          toast={toast}
        />
      )}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

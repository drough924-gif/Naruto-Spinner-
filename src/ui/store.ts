// Safe persistence: localStorage may be unavailable (private mode, sandbox), so every access is guarded.
import type { Character, Settings } from '../engine/types';
import { DEFAULT_SETTINGS } from '../engine/generator';
import { DEFAULT_RARITY_MULT } from '../engine/rarity';

const KEY = 'shinobi-destiny-wheel:v1';

export interface Persisted {
  settings: Settings;
  current: Character | null;
  saved: Character[];
  view?: 'start' | 'forge' | 'sheet';
}

function read<T>(k: string): T | undefined {
  try {
    const raw = window.localStorage.getItem(`${KEY}:${k}`);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

function write(k: string, v: unknown): boolean {
  try {
    window.localStorage.setItem(`${KEY}:${k}`, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

export function normaliseSettings(s: Partial<Settings> | undefined): Settings {
  return {
    ...DEFAULT_SETTINGS,
    ...(s ?? {}),
    rarityMult: { ...DEFAULT_RARITY_MULT, ...(s?.rarityMult ?? {}) },
    optionMult: { ...(s?.optionMult ?? {}) },
  };
}

export function loadAll(): Persisted {
  return {
    settings: normaliseSettings(read<Settings>('settings')),
    current: read<Character>('current') ?? null,
    saved: read<Character[]>('saved') ?? [],
    view: read<'start' | 'forge' | 'sheet'>('view'),
  };
}

export const saveSettings = (s: Settings) => write('settings', s);
export const saveCurrent = (c: Character | null) => write('current', c);
export const saveSaved = (list: Character[]) => write('saved', list);
export const saveView = (v: string) => write('view', v);

/** Validate an imported character just enough to be safe to load. */
export function parseCharacter(text: string): Character | string {
  let obj: any;
  try {
    obj = JSON.parse(text);
  } catch {
    return 'That is not valid JSON.';
  }
  if (Array.isArray(obj)) obj = obj[0];
  if (!obj || typeof obj !== 'object' || typeof obj.results !== 'object' || !obj.setup) return 'This JSON does not look like a Shinobi Destiny Wheel character.';
  const c = obj as Character;
  c.locks ??= {};
  c.history ??= [];
  c.growth ??= { years: 0, mods: [], events: [], overrides: {}, extraJutsu: [], unlocked: [] };
  c.seed ??= 1;
  c.identitySeed ??= 2;
  c.baseSeed ??= 3;
  c.id = `c${Date.now().toString(36)}${Math.floor(Math.random() * 1e5).toString(36)}`;
  c.createdAt ??= Date.now();
  return c;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

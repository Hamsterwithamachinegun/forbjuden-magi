import type { HeroState, RuneKind } from '../types';

export interface RuneDef {
  kind: RuneKind;
  name: string;
  shortPower: string;
  desc: string;
  color: string;
  glow: string;
  stoneBg: string;
  chimeFreq: number;
  glyphPath: string;
}

export const ALL_RUNE_KINDS: readonly RuneKind[] = ['fire', 'shield', 'bolt', 'life', 'shadow', 'gold'];

export const RUNE_DEFS: Record<RuneKind, RuneDef> = {
  fire: {
    kind: 'fire',
    name: 'Eldruna',
    shortPower: '+1 Skada',
    desc: '+1 extra skada på alla attackkort resten av zonen!',
    color: '#ef4444',
    glow: '#fca5a5',
    stoneBg: '#3b1518',
    chimeFreq: 370,
    glyphPath: 'M14 29 L14 8 M14 14 L24 9 M14 20 L23 15'
  },
  shield: {
    kind: 'shield',
    name: 'Sköldruna',
    shortPower: '+3 Startsköld',
    desc: 'Börja varje strid med +3 Sköld direkt!',
    color: '#38bdf8',
    glow: '#bae6fd',
    stoneBg: '#122a3a',
    chimeFreq: 415,
    glyphPath: 'M18 30 L18 8 M18 17 L10 9 M18 17 L26 9'
  },
  bolt: {
    kind: 'bolt',
    name: 'Blixtruna',
    shortPower: '+2 Kombo/Blixt',
    desc: '+2 extra skada på Blixtsvar (Speed Crit) och kombos!',
    color: '#fbbf24',
    glow: '#fef08a',
    stoneBg: '#36270c',
    chimeFreq: 494,
    glyphPath: 'M23 8 L12 18 L22 19 L13 30'
  },
  life: {
    kind: 'life',
    name: 'Livsruna',
    shortPower: '+2 HP / strid',
    desc: 'Läker +2 extra HP varje gång du vinner en strid!',
    color: '#c084fc',
    glow: '#f3e8ff',
    stoneBg: '#2b143b',
    chimeFreq: 440,
    glyphPath: 'M13 30 L13 8 L23 13 L13 19 L24 24 L13 30'
  },
  shadow: {
    kind: 'shadow',
    name: 'Skuggruna',
    shortPower: '+1 Startladdning',
    desc: 'Börja varje strid med +1 Magikraft / Vrede / Benkraft!',
    color: '#4ade80',
    glow: '#bbf7d0',
    stoneBg: '#10311f',
    chimeFreq: 330,
    glyphPath: 'M13 30 L13 8 M13 13 L24 19 L13 25'
  },
  gold: {
    kind: 'gold',
    name: 'Guldruna',
    shortPower: '+4 Guld / strid',
    desc: '+4 extra guld efter varje vunnen strid!',
    color: '#f59e0b',
    glow: '#fde68a',
    stoneBg: '#35210b',
    chimeFreq: 523,
    glyphPath: 'M18 8 L26 17 L18 25 L10 17 Z M13 25 L9 30 M23 25 L27 30'
  }
};

export function isRuneKind(val: unknown): val is RuneKind {
  return typeof val === 'string' && val in RUNE_DEFS;
}

/**
 * Normalizes hero collectedRunes for backwards compatibility with older saves
 * that only stored a numeric `runes` count.
 */
export function normalizeCollectedRunes(raw: unknown, fallbackCount = 0): RuneKind[] {
  const list: RuneKind[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (isRuneKind(item) && list.length < 5) list.push(item);
    }
  }
  const target = Math.max(list.length, Math.min(5, Math.max(0, Math.floor(fallbackCount))));
  const fallbackOrder: RuneKind[] = ['fire', 'shield', 'bolt', 'life', 'shadow'];
  let idx = 0;
  while (list.length < target) {
    list.push(fallbackOrder[idx % fallbackOrder.length]);
    idx++;
  }
  return list.slice(0, 5);
}

export function getHeroRunes(hero: Pick<HeroState, 'runes' | 'collectedRunes'>): RuneKind[] {
  return normalizeCollectedRunes(hero.collectedRunes, hero.runes);
}

export function countHeroRune(hero: Pick<HeroState, 'runes' | 'collectedRunes'>, kind: RuneKind): number {
  return getHeroRunes(hero).filter(r => r === kind).length;
}

/**
 * Picks 2 distinct Kraftrunor to offer after winning a fight, prioritizing
 * uncollected rune types so each 5-rune circle feels varied and exciting.
 */
export function rollRuneChoices(alreadyCollected: readonly RuneKind[]): [RuneKind, RuneKind] {
  const uncollected = ALL_RUNE_KINDS.filter(k => !alreadyCollected.includes(k));
  const pool = uncollected.length >= 2 ? [...uncollected] : [...ALL_RUNE_KINDS];
  const firstIdx = Math.floor(Math.random() * pool.length);
  const first = pool.splice(firstIdx, 1)[0];
  const secondIdx = Math.floor(Math.random() * pool.length);
  const second = pool[secondIdx];
  return [first, second];
}

export interface ActiveRuneSummary {
  kind: RuneKind;
  name: string;
  count: number;
  bonusText: string;
  color: string;
}

export function summarizeActiveRunePowers(runes: readonly RuneKind[]): ActiveRuneSummary[] {
  const counts = new Map<RuneKind, number>();
  for (const r of runes) {
    counts.set(r, (counts.get(r) ?? 0) + 1);
  }
  const out: ActiveRuneSummary[] = [];
  for (const [kind, count] of counts.entries()) {
    const def = RUNE_DEFS[kind];
    let bonusText = def.shortPower;
    if (kind === 'fire') bonusText = `+${count} Skada`;
    else if (kind === 'shield') bonusText = `+${count * 3} Startsköld`;
    else if (kind === 'bolt') bonusText = `+${count * 2} Kombo/Blixt`;
    else if (kind === 'life') bonusText = `+${count * 2} HP/strid`;
    else if (kind === 'shadow') bonusText = `+${count} Startladdning`;
    else if (kind === 'gold') bonusText = `+${count * 4} Guld/strid`;
    out.push({ kind, name: def.name, count, bonusText, color: def.color });
  }
  return out;
}

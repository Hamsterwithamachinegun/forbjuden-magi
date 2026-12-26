import type { AdultSettings, GameState } from '../types';

const SETTINGS_STORAGE_KEY = 'forbjuden_magi_settings_v1';

export const DEFAULT_SETTINGS: AdultSettings = {
  mathAdd20: true,
  mathAdd100: false,
  mathMul5: false,
  mathMul10: false,
  mathClockDouble: true,
  mathStories: true,
  svReading: true,
  svSpelling: true,
  svOpposites: false,
  bossTimer: true,
  autoRead: false,
  sound: true
};

export function loadSettings(): AdultSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AdultSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AdultSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function createInitialState(): GameState {
  return {
    screen: 'setup',
    showParentModal: false,
    settings: loadSettings(),
    stats: {
      matteRight: 0,
      matteTotal: 0,
      svRight: 0,
      svTotal: 0,
      missedExamples: []
    },
    reviewQueue: [],
    recentMathKeys: [],
    usedSvPrompts: [],
    hero: {
      hp: 20,
      maxHp: 20,
      gold: 16,
      runes: 0,
      stage: 0,
      bonusDmg: 0,
      deck: [],
      boughtShopIds: [],
      pos: { r: 0, c: 0 }
    },
    map: [],
    activeTile: null,
    combat: null,
    eventData: null,
    toast: null
  };
}

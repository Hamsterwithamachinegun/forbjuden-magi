import type { AdultSettings, GameState, HeroState, MapTile, Question, SessionStats, ZoneId } from '../types';

const PROFILES_STORAGE_KEY = 'forbjuden_magi_profiles_v1';
const ACTIVE_PROFILE_KEY = 'forbjuden_magi_active_profile_v1';

export interface SavedRun {
  version: 1;
  savedAt: number;
  zone?: ZoneId;
  hero: HeroState;
  map: MapTile[][];
}

export interface PlayerProfile {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  bossesDefeated: number;
  unlockedZone: ZoneId;
  settings: AdultSettings;
  stats: SessionStats;
  reviewQueue: Question[];
  recentMathKeys: string[];
  usedSvPrompts: string[];
  activeRun: SavedRun | null;
}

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

export function emptyStats(): SessionStats {
  return {
    matteRight: 0,
    matteTotal: 0,
    svRight: 0,
    svTotal: 0,
    missedExamples: []
  };
}

function normalizeZone(raw: unknown): ZoneId {
  return raw === 2 ? 2 : 1;
}

export function loadProfiles(): PlayerProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p): p is PlayerProfile => Boolean(p && typeof p.id === 'string' && typeof p.name === 'string'))
      .map(p => {
        const bosses = typeof p.bossesDefeated === 'number' ? p.bossesDefeated : 0;
        const unlockedZone: ZoneId = p.unlockedZone === 2 || bosses > 0 ? 2 : 1;
        const validRun =
          p.activeRun &&
          p.activeRun.version === 1 &&
          Array.isArray(p.activeRun.map) &&
          p.activeRun.map.length === 4 &&
          Array.isArray(p.activeRun.hero?.deck) &&
          p.activeRun.hero.deck.length > 0
            ? { ...p.activeRun, zone: normalizeZone(p.activeRun.zone) }
            : null;
        return {
          ...p,
          bossesDefeated: bosses,
          unlockedZone,
          settings: { ...DEFAULT_SETTINGS, ...(p.settings || {}) },
          stats: {
            ...emptyStats(),
            ...(p.stats || {}),
            missedExamples: Array.isArray(p.stats?.missedExamples) ? p.stats.missedExamples : []
          },
          reviewQueue: Array.isArray(p.reviewQueue) ? p.reviewQueue : [],
          recentMathKeys: Array.isArray(p.recentMathKeys) ? p.recentMathKeys : [],
          usedSvPrompts: Array.isArray(p.usedSvPrompts) ? p.usedSvPrompts : [],
          activeRun: validRun
        };
      });
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: PlayerProfile[]): void {
  try {
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function setActiveProfileId(id: string | null): void {
  try {
    if (id) localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    else localStorage.removeItem(ACTIVE_PROFILE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function createPlayerProfile(rawName: string, baseSettings?: AdultSettings): PlayerProfile {
  const cleanName = rawName.trim().slice(0, 20) || 'Äventyrare';
  const now = Date.now();
  const id = `p_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const profile: PlayerProfile = {
    id,
    name: cleanName,
    createdAt: now,
    updatedAt: now,
    bossesDefeated: 0,
    unlockedZone: 1,
    settings: { ...DEFAULT_SETTINGS, ...(baseSettings || {}) },
    stats: emptyStats(),
    reviewQueue: [],
    recentMathKeys: [],
    usedSvPrompts: [],
    activeRun: null
  };
  const profiles = loadProfiles();
  profiles.unshift(profile);
  saveProfiles(profiles);
  setActiveProfileId(profile.id);
  return profile;
}

export function deletePlayerProfile(profileId: string): PlayerProfile[] {
  const profiles = loadProfiles().filter(p => p.id !== profileId);
  saveProfiles(profiles);
  if (getActiveProfileId() === profileId) {
    setActiveProfileId(profiles[0]?.id ?? null);
  }
  return profiles;
}

export function getActiveProfile(): PlayerProfile | null {
  const profiles = loadProfiles();
  if (profiles.length === 0) return null;
  const activeId = getActiveProfileId();
  return profiles.find(p => p.id === activeId) ?? profiles[0];
}

export function persistProfileState(
  profileId: string | null,
  state: GameState,
  options: { saveActiveRun?: boolean; clearActiveRun?: boolean; incrementBoss?: boolean; unlockZone2?: boolean } = {}
): void {
  if (!profileId) return;
  const profiles = loadProfiles();
  const idx = profiles.findIndex(p => p.id === profileId);
  if (idx === -1) return;

  const existing = profiles[idx];
  let activeRun = existing.activeRun;
  if (options.clearActiveRun) {
    activeRun = null;
  } else if (options.saveActiveRun && state.map.length === 4 && state.hero.deck.length > 0) {
    activeRun = {
      version: 1,
      savedAt: Date.now(),
      zone: state.zone,
      hero: {
        ...state.hero,
        deck: state.hero.deck.map(c => ({ ...c })),
        boughtShopIds: [...state.hero.boughtShopIds],
        pos: { ...state.hero.pos }
      },
      map: state.map.map(row => row.map(tile => ({ ...tile })))
    };
  }

  const nextUnlocked: ZoneId =
    options.unlockZone2 || state.zone === 2 || existing.unlockedZone === 2 ? 2 : 1;

  profiles[idx] = {
    ...existing,
    updatedAt: Date.now(),
    bossesDefeated: existing.bossesDefeated + (options.incrementBoss ? 1 : 0),
    unlockedZone: nextUnlocked,
    settings: { ...state.settings },
    stats: {
      ...state.stats,
      missedExamples: state.stats.missedExamples.slice(0, 12)
    },
    reviewQueue: state.reviewQueue.slice(0, 20),
    recentMathKeys: state.recentMathKeys.slice(-20),
    usedSvPrompts: state.usedSvPrompts.slice(-80),
    activeRun
  };
  saveProfiles(profiles);
}

export function loadProfileIntoState(state: GameState, profile: PlayerProfile, resumeRun = false): void {
  state.settings = { ...DEFAULT_SETTINGS, ...profile.settings };
  state.stats = {
    ...emptyStats(),
    ...profile.stats,
    missedExamples: [...profile.stats.missedExamples]
  };
  state.reviewQueue = profile.reviewQueue.map(q => ({ ...q, choices: [...q.choices] }));
  state.recentMathKeys = [...profile.recentMathKeys];
  state.usedSvPrompts = [...profile.usedSvPrompts];

  if (resumeRun && profile.activeRun) {
    state.zone = normalizeZone(profile.activeRun.zone);
    state.hero = {
      ...profile.activeRun.hero,
      deck: profile.activeRun.hero.deck.map(c => ({ ...c })),
      boughtShopIds: [...profile.activeRun.hero.boughtShopIds],
      pos: { ...profile.activeRun.hero.pos }
    };
    state.map = profile.activeRun.map.map(row => row.map(tile => ({ ...tile })));
    state.combat = null;
    state.eventData = null;
    state.activeTile = null;
    state.screen = 'map';
  }
}

export function createInitialState(): GameState {
  const active = getActiveProfile();
  return {
    screen: 'setup',
    zone: active?.activeRun ? normalizeZone(active.activeRun.zone) : active?.unlockedZone === 2 ? 2 : 1,
    showParentModal: false,
    settings: active ? { ...DEFAULT_SETTINGS, ...active.settings } : { ...DEFAULT_SETTINGS },
    stats: active
      ? { ...emptyStats(), ...active.stats, missedExamples: [...active.stats.missedExamples] }
      : emptyStats(),
    reviewQueue: active ? active.reviewQueue.map(q => ({ ...q, choices: [...q.choices] })) : [],
    recentMathKeys: active ? [...active.recentMathKeys] : [],
    usedSvPrompts: active ? [...active.usedSvPrompts] : [],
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

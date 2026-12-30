import type {
  AchievementProgressState,
  AdultSettings,
  EnemyKind,
  GameState,
  HeroId,
  HeroState,
  MapTile,
  Question,
  SessionStats,
  ZoneId
} from '../types';
import { normalizeHeroId } from './data';
import { loadProfileLogs } from './analytics';
import {
  backfillAchievementsFromHistory,
  emptyAchievementProgress,
  normalizeAchievementProgress
} from './achievements';
import { normalizeCollectedRunes } from './runes';

const PROFILES_STORAGE_KEY = 'forbjuden_magi_profiles_v1';
const ACTIVE_PROFILE_KEY = 'forbjuden_magi_active_profile_v1';

export const ALL_BOSS_KINDS: readonly EnemyKind[] = [
  'giant_boar',
  'boss_sylvana',
  'giant_slime',
  'boss_root_king',
  'shadow_team',
  'boss_aurelion',
  'light_god'
];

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
  preferredHeroId?: HeroId;
  createdAt: number;
  updatedAt: number;
  bossesDefeated: number;
  unlockedZone: ZoneId;
  clearedZones: ZoneId[];
  clearedBosses?: EnemyKind[];
  bossDefeatCounts?: Partial<Record<EnemyKind, number>>;
  savedHero: HeroState | null;
  settings: AdultSettings;
  stats: SessionStats;
  achievements?: AchievementProgressState;
  reviewQueue: Question[];
  recentMathKeys: string[];
  usedSvPrompts: string[];
  activeRun: SavedRun | null;
}

export const DEFAULT_SETTINGS: AdultSettings = {
  mathTenFriends: true,
  mathAdd20: true,
  mathAdd100: false,
  mathMul5: false,
  mathMul10: false,
  mathClockDouble: true,
  mathClockTenTwenty: true,
  mathClockFive: true,
  mathStories: true,
  svReading: true,
  svSpelling: true,
  svOpposites: false,
  svMirrorLetters: true,
  bossTimer: true,
  speedCrit: true,
  readAloud: true,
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
  return raw === 4 ? 4 : raw === 3 ? 3 : raw === 2 ? 2 : 1;
}

function computeUnlockedZone(
  rawUnlocked: unknown,
  clearedZones: ZoneId[],
  bossesDefeated: number,
  extraUnlock?: ZoneId
): ZoneId {
  let maxZ: ZoneId = normalizeZone(rawUnlocked);
  if (extraUnlock && extraUnlock > maxZ) maxZ = extraUnlock;
  if (clearedZones.includes(3) && maxZ < 4) maxZ = 4;
  if (clearedZones.includes(2) && maxZ < 3) maxZ = 3;
  if ((clearedZones.includes(1) || bossesDefeated > 0) && maxZ < 2) maxZ = 2;
  return maxZ;
}

function cloneHero(hero: HeroState): HeroState {
  const collectedRunes = normalizeCollectedRunes(hero.collectedRunes, hero.runes);
  return {
    ...hero,
    heroId: normalizeHeroId(hero.heroId),
    runes: collectedRunes.length,
    collectedRunes,
    magicCharge: typeof hero.magicCharge === 'number' ? Math.max(0, Math.min(4, hero.magicCharge)) : 0,
    deck: hero.deck.map(c => ({ ...c })),
    boughtShopIds: [...hero.boughtShopIds],
    pos: { ...hero.pos }
  };
}

function normalizeHero(raw: unknown): HeroState | null {
  if (!raw || typeof raw !== 'object') return null;
  const h = raw as Partial<HeroState>;
  if (!Array.isArray(h.deck) || h.deck.length === 0) return null;
  const maxHp = typeof h.maxHp === 'number' && h.maxHp > 0 ? h.maxHp : 20;
  const collectedRunes = normalizeCollectedRunes(h.collectedRunes, typeof h.runes === 'number' ? h.runes : 0);
  return {
    heroId: normalizeHeroId(h.heroId),
    hp: typeof h.hp === 'number' ? Math.max(1, Math.min(maxHp, h.hp)) : maxHp,
    maxHp,
    gold: typeof h.gold === 'number' ? Math.max(0, h.gold) : 16,
    runes: collectedRunes.length,
    collectedRunes,
    stage: typeof h.stage === 'number' ? Math.max(0, h.stage) : 0,
    bonusDmg: typeof h.bonusDmg === 'number' ? Math.max(0, h.bonusDmg) : 0,
    magicCharge: typeof h.magicCharge === 'number' ? Math.max(0, Math.min(4, h.magicCharge)) : 0,
    deck: h.deck.map(c => ({ ...c })),
    boughtShopIds: Array.isArray(h.boughtShopIds) ? [...h.boughtShopIds] : [],
    pos: h.pos && typeof h.pos.r === 'number' && typeof h.pos.c === 'number' ? { r: h.pos.r, c: h.pos.c } : { r: 0, c: 0 }
  };
}

function normalizeClearedZones(raw: unknown, bossesDefeated: number): ZoneId[] {
  const set = new Set<ZoneId>();
  if (Array.isArray(raw)) {
    for (const z of raw) {
      if (z === 1 || z === 2 || z === 3 || z === 4) set.add(z);
    }
  }
  if (set.size === 0 && bossesDefeated > 0) {
    set.add(1);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function normalizeClearedBosses(raw: unknown, clearedZones: ZoneId[]): EnemyKind[] {
  const set = new Set<EnemyKind>();
  if (Array.isArray(raw)) {
    for (const b of raw) {
      if (ALL_BOSS_KINDS.includes(b as EnemyKind)) set.add(b as EnemyKind);
    }
  }
  // Backwards compatibility: if a zone was cleared before alternate bosses existed, ensure Boss A is unlocked
  if (clearedZones.includes(1) && !set.has('giant_boar') && !set.has('boss_sylvana')) set.add('giant_boar');
  if (clearedZones.includes(2) && !set.has('giant_slime') && !set.has('boss_root_king')) set.add('giant_slime');
  if (clearedZones.includes(3) && !set.has('shadow_team') && !set.has('boss_aurelion')) set.add('shadow_team');
  if (clearedZones.includes(4)) set.add('light_god');
  return ALL_BOSS_KINDS.filter(k => set.has(k));
}

export function normalizeBossDefeatCounts(
  raw: unknown,
  clearedBosses: readonly EnemyKind[],
  logs: readonly { type?: string; isBoss?: boolean; result?: string; enemyKind?: string }[] = []
): Partial<Record<EnemyKind, number>> {
  const counts: Partial<Record<EnemyKind, number>> = {};
  if (raw && typeof raw === 'object') {
    for (const k of ALL_BOSS_KINDS) {
      const v = (raw as Record<string, unknown>)[k];
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        counts[k] = Math.floor(v);
      }
    }
  }
  // Backfill from recorded combat win logs so existing multi-clears count toward Gold Edition!
  const logCounts: Partial<Record<EnemyKind, number>> = {};
  for (const ev of logs) {
    if (ev.type === 'combat_end' && ev.isBoss && ev.result === 'win' && ev.enemyKind && ALL_BOSS_KINDS.includes(ev.enemyKind as EnemyKind)) {
      const k = ev.enemyKind as EnemyKind;
      logCounts[k] = (logCounts[k] ?? 0) + 1;
    }
  }
  for (const k of ALL_BOSS_KINDS) {
    const fromLog = logCounts[k] ?? 0;
    const minFromCleared = clearedBosses.includes(k) ? 1 : 0;
    const best = Math.max(counts[k] ?? 0, fromLog, minFromCleared);
    if (best > 0) counts[k] = best;
  }
  return counts;
}

function profileProgressScore(p: PlayerProfile): number {
  return (
    p.clearedZones.length * 100 +
    p.bossesDefeated * 40 +
    (p.activeRun ? 25 + p.activeRun.hero.runes * 3 : 0) +
    (p.savedHero ? 15 + p.savedHero.stage * 10 : 0) +
    p.stats.matteTotal +
    p.stats.svTotal
  );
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
        const clearedZones = normalizeClearedZones(p.clearedZones, bosses);
        const clearedBosses = normalizeClearedBosses(p.clearedBosses, clearedZones);
        const unlockedZone = computeUnlockedZone(p.unlockedZone, clearedZones, bosses);
        const validRun =
          p.activeRun &&
          p.activeRun.version === 1 &&
          Array.isArray(p.activeRun.map) &&
          p.activeRun.map.length === 4 &&
          Array.isArray(p.activeRun.hero?.deck) &&
          p.activeRun.hero.deck.length > 0
            ? { ...p.activeRun, zone: normalizeZone(p.activeRun.zone), hero: cloneHero(p.activeRun.hero) }
            : null;
        const savedHero = normalizeHero(p.savedHero) ?? (validRun ? cloneHero(validRun.hero) : null);
        const preferredHeroId = normalizeHeroId(p.preferredHeroId ?? validRun?.hero.heroId ?? savedHero?.heroId);
        const normalizedStats: SessionStats = {
          ...emptyStats(),
          ...(p.stats || {}),
          missedExamples: Array.isArray(p.stats?.missedExamples) ? p.stats.missedExamples : []
        };
        const profileLogs = loadProfileLogs(p.id);
        const achievements = backfillAchievementsFromHistory(p.achievements, normalizedStats, profileLogs);
        const bossDefeatCounts = normalizeBossDefeatCounts(p.bossDefeatCounts, clearedBosses, profileLogs);
        return {
          ...p,
          preferredHeroId,
          bossesDefeated: bosses,
          unlockedZone,
          clearedZones,
          clearedBosses,
          bossDefeatCounts,
          savedHero,
          settings: { ...DEFAULT_SETTINGS, ...(p.settings || {}) },
          stats: normalizedStats,
          achievements,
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

/**
 * Finds an existing profile matching rawName (case-insensitive, trimmed).
 * If duplicates exist from earlier sessions, picks the one with the most saved progress.
 */
export function findProfileByName(rawName: string): PlayerProfile | null {
  const needle = rawName.trim().toLocaleLowerCase('sv');
  if (!needle) return null;
  const matches = loadProfiles().filter(p => p.name.trim().toLocaleLowerCase('sv') === needle);
  if (matches.length === 0) return null;
  matches.sort((a, b) => profileProgressScore(b) - profileProgressScore(a) || b.updatedAt - a.updatedAt);
  return matches[0];
}

export function createOrLoadPlayerProfile(
  rawName: string,
  baseSettings?: AdultSettings
): { profile: PlayerProfile; existed: boolean } {
  const existing = findProfileByName(rawName);
  if (existing) {
    setActiveProfileId(existing.id);
    return { profile: existing, existed: true };
  }
  return { profile: createPlayerProfile(rawName, baseSettings), existed: false };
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
    clearedZones: [],
    clearedBosses: [],
    bossDefeatCounts: {},
    savedHero: null,
    settings: { ...DEFAULT_SETTINGS, ...(baseSettings || {}) },
    stats: emptyStats(),
    achievements: emptyAchievementProgress(),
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
  options: {
    saveActiveRun?: boolean;
    clearActiveRun?: boolean;
    incrementBoss?: boolean;
    unlockZone?: ZoneId;
    unlockZone2?: boolean;
    markZoneCleared?: ZoneId;
    markBossCleared?: EnemyKind;
    saveCampaignHero?: boolean;
  } = {}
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
      hero: cloneHero(state.hero),
      map: state.map.map(row => row.map(tile => ({ ...tile })))
    };
  }

  let savedHero = existing.savedHero;
  if ((options.saveCampaignHero || options.saveActiveRun) && state.hero.deck.length > 0) {
    savedHero = cloneHero(state.hero);
    if (options.markZoneCleared) {
      savedHero.hp = savedHero.maxHp;
      savedHero.runes = 0;
      savedHero.collectedRunes = [];
      savedHero.pos = { r: 0, c: 0 };
    }
  }

  const clearedSet = new Set<ZoneId>(existing.clearedZones);
  if (options.markZoneCleared) clearedSet.add(options.markZoneCleared);
  const clearedZones = Array.from(clearedSet).sort((a, b) => a - b);

  const bossSet = new Set<EnemyKind>(normalizeClearedBosses(existing.clearedBosses, existing.clearedZones));
  const nextBossCounts = normalizeBossDefeatCounts(existing.bossDefeatCounts, Array.from(bossSet));
  if (options.markBossCleared && ALL_BOSS_KINDS.includes(options.markBossCleared)) {
    bossSet.add(options.markBossCleared);
    nextBossCounts[options.markBossCleared] = (nextBossCounts[options.markBossCleared] ?? 0) + 1;
  }
  const clearedBosses = normalizeClearedBosses(Array.from(bossSet), clearedZones);
  const bossDefeatCounts = normalizeBossDefeatCounts(nextBossCounts, clearedBosses);

  const nextBosses = existing.bossesDefeated + (options.incrementBoss ? 1 : 0);
  const extraUnlock: ZoneId | undefined = options.unlockZone ?? (options.unlockZone2 ? 2 : undefined);
  const nextUnlocked = computeUnlockedZone(existing.unlockedZone, clearedZones, nextBosses, extraUnlock);

  profiles[idx] = {
    ...existing,
    preferredHeroId: normalizeHeroId(state.selectedHeroId),
    updatedAt: Date.now(),
    bossesDefeated: nextBosses,
    unlockedZone: nextUnlocked,
    clearedZones,
    clearedBosses,
    bossDefeatCounts,
    savedHero,
    settings: { ...state.settings },
    stats: {
      ...state.stats,
      missedExamples: state.stats.missedExamples.slice(0, 12)
    },
    achievements: normalizeAchievementProgress(state.achievements),
    reviewQueue: state.reviewQueue.slice(0, 20),
    recentMathKeys: state.recentMathKeys.slice(-20),
    usedSvPrompts: state.usedSvPrompts.slice(-80),
    activeRun
  };
  saveProfiles(profiles);
}

export function loadProfileIntoState(state: GameState, profile: PlayerProfile, resumeRun = false): void {
  state.settings = { ...DEFAULT_SETTINGS, ...profile.settings };
  state.selectedHeroId = normalizeHeroId(
    resumeRun && profile.activeRun ? profile.activeRun.hero.heroId : profile.preferredHeroId ?? profile.activeRun?.hero.heroId ?? profile.savedHero?.heroId
  );
  state.stats = {
    ...emptyStats(),
    ...profile.stats,
    missedExamples: [...profile.stats.missedExamples]
  };
  state.achievements = backfillAchievementsFromHistory(profile.achievements, state.stats, loadProfileLogs(profile.id));
  state.achievementBanner = null;
  state.comicEditionView = {};
  state.showDeckModal = false;
  state.infoPopup = null;
  state.shopForgePicking = false;
  state.reviewQueue = profile.reviewQueue.map(q => ({ ...q, choices: [...q.choices] }));
  state.recentMathKeys = [...profile.recentMathKeys];
  state.usedSvPrompts = [...profile.usedSvPrompts];

  if (resumeRun && profile.activeRun) {
    state.zone = normalizeZone(profile.activeRun.zone);
    state.hero = cloneHero(profile.activeRun.hero);
    state.selectedHeroId = state.hero.heroId;
    state.map = profile.activeRun.map.map(row => row.map(tile => ({ ...tile })));
    state.combat = null;
    state.eventData = null;
    state.activeTile = null;
    state.screen = 'map';
  }
}

export function createInitialState(): GameState {
  const active = getActiveProfile();
  const initialHeroId = normalizeHeroId(
    active?.preferredHeroId ?? active?.activeRun?.hero.heroId ?? active?.savedHero?.heroId
  );
  const initialStats = active
    ? { ...emptyStats(), ...active.stats, missedExamples: [...active.stats.missedExamples] }
    : emptyStats();
  return {
    screen: 'setup',
    zone: active?.activeRun ? normalizeZone(active.activeRun.zone) : active ? active.unlockedZone : 1,
    selectedHeroId: initialHeroId,
    showParentModal: false,
    parentTab: 'settings',
    settingsExpanded: true,
    showComicAlbum: false,
    albumTab: 'comics',
    comicEditionView: {},
    showDeckModal: false,
    infoPopup: null,
    shopForgePicking: false,
    settings: active ? { ...DEFAULT_SETTINGS, ...active.settings } : { ...DEFAULT_SETTINGS },
    stats: initialStats,
    achievements: active
      ? backfillAchievementsFromHistory(active.achievements, initialStats, loadProfileLogs(active.id))
      : emptyAchievementProgress(),
    achievementBanner: null,
    reviewQueue: active ? active.reviewQueue.map(q => ({ ...q, choices: [...q.choices] })) : [],
    recentMathKeys: active ? [...active.recentMathKeys] : [],
    usedSvPrompts: active ? [...active.usedSvPrompts] : [],
    hero: {
      heroId: initialHeroId,
      hp: 20,
      maxHp: 20,
      gold: 14,
      runes: 0,
      collectedRunes: [],
      stage: 0,
      bonusDmg: 0,
      magicCharge: 0,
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

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Utf8(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/**
 * Exports a compact portable save code ("FM1-...") so a player can move their
 * account between devices (e.g. iPad <-> computer).
 */
export function exportProfileCode(profile: PlayerProfile): string {
  const clearedBosses = normalizeClearedBosses(profile.clearedBosses, profile.clearedZones);
  const payload = {
    v: 1,
    name: profile.name,
    preferredHeroId: normalizeHeroId(profile.preferredHeroId ?? profile.activeRun?.hero.heroId ?? profile.savedHero?.heroId),
    bossesDefeated: profile.bossesDefeated,
    unlockedZone: profile.unlockedZone,
    clearedZones: profile.clearedZones,
    clearedBosses,
    bossDefeatCounts: normalizeBossDefeatCounts(profile.bossDefeatCounts, clearedBosses),
    savedHero: profile.savedHero,
    settings: profile.settings,
    stats: profile.stats,
    achievements: normalizeAchievementProgress(profile.achievements),
    activeRun: profile.activeRun
  };
  return `FM1-${toBase64Utf8(JSON.stringify(payload))}`;
}

/**
 * Imports a "FM1-..." save code. If a profile with the same name already exists
 * on this device, updates it in place; otherwise adds a new profile and selects it.
 */
export function importProfileCode(rawCode: string): PlayerProfile | null {
  try {
    const cleaned = rawCode.trim().replace(/\s+/g, '');
    if (!cleaned.startsWith('FM1-')) return null;
    const json = fromBase64Utf8(cleaned.slice(4));
    const data = JSON.parse(json);
    if (!data || data.v !== 1 || typeof data.name !== 'string' || !data.name.trim()) return null;

    const cleanName = data.name.trim().slice(0, 20);
    const bosses = typeof data.bossesDefeated === 'number' ? data.bossesDefeated : 0;
    const clearedZones = normalizeClearedZones(data.clearedZones, bosses);
    const clearedBosses = normalizeClearedBosses(data.clearedBosses, clearedZones);
    const bossDefeatCounts = normalizeBossDefeatCounts(data.bossDefeatCounts, clearedBosses);
    const unlockedZone = computeUnlockedZone(data.unlockedZone, clearedZones, bosses);
    const activeRun =
      data.activeRun &&
      data.activeRun.version === 1 &&
      Array.isArray(data.activeRun.map) &&
      data.activeRun.map.length === 4 &&
      normalizeHero(data.activeRun.hero)
        ? {
            version: 1 as const,
            savedAt: typeof data.activeRun.savedAt === 'number' ? data.activeRun.savedAt : Date.now(),
            zone: normalizeZone(data.activeRun.zone),
            hero: normalizeHero(data.activeRun.hero)!,
            map: data.activeRun.map
          }
        : null;
    const savedHero = normalizeHero(data.savedHero) ?? (activeRun ? cloneHero(activeRun.hero) : null);

    const profiles = loadProfiles();
    const existing = findProfileByName(cleanName);
    const now = Date.now();
    const importedStats: SessionStats = {
      ...emptyStats(),
      ...(data.stats || {}),
      missedExamples: Array.isArray(data.stats?.missedExamples) ? data.stats.missedExamples : []
    };

    const merged: PlayerProfile = {
      id: existing?.id ?? `p_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      preferredHeroId: normalizeHeroId(data.preferredHeroId ?? activeRun?.hero.heroId ?? savedHero?.heroId),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      bossesDefeated: bosses,
      unlockedZone,
      clearedZones,
      clearedBosses,
      bossDefeatCounts,
      savedHero,
      settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
      stats: importedStats,
      achievements: normalizeAchievementProgress(data.achievements ?? existing?.achievements),
      reviewQueue: existing?.reviewQueue ?? [],
      recentMathKeys: existing?.recentMathKeys ?? [],
      usedSvPrompts: existing?.usedSvPrompts ?? [],
      activeRun
    };

    const nextList = existing
      ? profiles.map(p => (p.id === existing.id ? merged : p))
      : [merged, ...profiles];

    saveProfiles(nextList);
    setActiveProfileId(merged.id);
    return merged;
  } catch {
    return null;
  }
}

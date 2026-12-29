import type {
  AchievementCounters,
  AchievementId,
  AchievementProgressState,
  Question,
  SessionStats
} from '../types';
import type { GameLogEvent } from './analytics';

export type AchievementCategory = 'svenska' | 'matte' | 'skicklighet';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  category: AchievementCategory;
  categoryLabel: string;
  goal: number;
  unit: string;
  counterKey: keyof AchievementCounters;
  requirementText: string;
  sfxWord: string;
  caption: string;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'words_200',
    title: 'Bokslukaren',
    category: 'svenska',
    categoryLabel: 'Läsa & Svenska',
    goal: 200,
    unit: 'ord',
    counterKey: 'wordsRead',
    requirementText: 'Läs 200 ord i spelet',
    sfxWord: 'MUMS!',
    caption: 'Du har läst 200 ord! Till och med vildsvinet fick låna glasögon och tugga på en trollbok.'
  },
  {
    id: 'words_600',
    title: 'Läs-legenden',
    category: 'svenska',
    categoryLabel: 'Läsa & Svenska',
    goal: 600,
    unit: 'ord',
    counterKey: 'wordsRead',
    requirementText: 'Läs 600 ord i spelet',
    sfxWord: 'OJ DÅ!',
    caption: 'Du har läst 600 ord! Hela boktornet välter nästan över en chockad solvakt.'
  },
  {
    id: 'spelling_25',
    title: 'Stavnings-skurken',
    category: 'svenska',
    categoryLabel: 'Läsa & Svenska',
    goal: 25,
    unit: 'rätt',
    counterKey: 'spellingRight',
    requirementText: '25 rätt på stavning, sammansatta ord eller motsatser',
    sfxWord: 'KVACK!',
    caption: 'Stavningsproffs! Pestskelettet stavade fel på sin trollformel och fick en gummianka på staven.'
  },
  {
    id: 'mirror_15',
    title: 'Spegelmästaren',
    category: 'svenska',
    categoryLabel: 'Läsa & Svenska',
    goal: 15,
    unit: 'rätt',
    counterKey: 'mirrorRight',
    requirementText: '15 rätt på spegelbokstäver (b, d, p, j, g)',
    sfxWord: 'SNURR!',
    caption: 'Du har stenkoll på b, d, p, j och g! Slemklumpen i spegeln är däremot helt snurrig.'
  },
  {
    id: 'ten_friends_25',
    title: 'Tio-kompis-trollkarl',
    category: 'matte',
    categoryLabel: 'Matte & Klockan',
    goal: 25,
    unit: 'rätt',
    counterKey: 'tenFriendsRight',
    requirementText: '25 rätt på Tiokamrater & Hoppa via 10',
    sfxWord: 'KLAPP!',
    caption: 'Sju och tre gör magisk klöv-high-five! Du hoppar förbi 10 som en äkta magiker.'
  },
  {
    id: 'math_50',
    title: 'Matteräknaren',
    category: 'matte',
    categoryLabel: 'Matte & Klockan',
    goal: 50,
    unit: 'rätt',
    counterKey: 'mathRight',
    requirementText: '50 rätta mattesvar',
    sfxWord: 'KLIRR!',
    caption: '50 rätt i matte! Stengolemen rasslar av guldmynt och räknar så runorna glöder.'
  },
  {
    id: 'math_150',
    title: 'Räknemästaren',
    category: 'matte',
    categoryLabel: 'Matte & Klockan',
    goal: 150,
    unit: 'rätt',
    counterKey: 'mathRight',
    requirementText: '150 rätta mattesvar',
    sfxWord: '150!',
    caption: '150 rätta mattesvar! Jättegalten försöker räkna sina guldtackor på klövarna men tappar räkningen.'
  },
  {
    id: 'clock_15',
    title: 'Klock-krossaren',
    category: 'matte',
    categoryLabel: 'Matte & Klockan',
    goal: 15,
    unit: 'rätt',
    counterKey: 'clockRight',
    requirementText: '15 rätt på klockan',
    sfxWord: 'KO-KO!',
    caption: '15 rätt på klockan! Den flygande gökklockan skrattar åt Ljusguden som inte hinner ikapp.'
  },
  {
    id: 'rune_snake_5',
    title: 'Run-ormens tämjare',
    category: 'matte',
    categoryLabel: 'Matte & Klockan',
    goal: 5,
    unit: 'kistor',
    counterKey: 'runeSnakeSolved',
    requirementText: 'Öppna 5 skattkistor med Run-ormen',
    sfxWord: 'VÄS!',
    caption: 'Fem kistor upplåsta! Den kaxiga run-ormen bär nu en pytteliten skattkista som hatt.'
  },
  {
    id: 'mul_20',
    title: 'Gånger-hjälten',
    category: 'matte',
    categoryLabel: 'Matte & Klockan',
    goal: 20,
    unit: 'rätt',
    counterKey: 'mulDivRight',
    requirementText: '20 rätt på gånger eller division',
    sfxWord: '3×3!',
    caption: '20 rätt på gånger och division! En slemklump delade sig i 3×3 pytteslem med festhattar.'
  },
  {
    id: 'speed_crit_10',
    title: 'Snabbtänkaren',
    category: 'skicklighet',
    categoryLabel: 'Skicklighet & Kämparglöd',
    goal: 10,
    unit: 'blixtsvar',
    counterKey: 'speedCrits',
    requirementText: '10 Blixtsvar (Speed Crit) i strid',
    sfxWord: 'ZAPP!',
    caption: 'Blixtsnabb i huvudet! Din röda magiblixt fick soldatens hjälm att snurra som en propeller.'
  },
  {
    id: 'review_10',
    title: 'Aldrig ge upp!',
    category: 'skicklighet',
    categoryLabel: 'Skicklighet & Kämparglöd',
    goal: 10,
    unit: 'revanscher',
    counterKey: 'reviewRight',
    requirementText: 'Klara 10 revanschfrågor (fel som blev rätt!)',
    sfxWord: 'STARK!',
    caption: 'Äkta hjältemod! Skölden lagades med röd guldmagi och blev starkare efter varje misstag.'
  }
];

export const ACHIEVEMENT_MAP: Record<AchievementId, AchievementDef> = ACHIEVEMENTS.reduce(
  (acc, def) => {
    acc[def.id] = def;
    return acc;
  },
  {} as Record<AchievementId, AchievementDef>
);

export function emptyAchievementCounters(): AchievementCounters {
  return {
    wordsRead: 0,
    spellingRight: 0,
    mirrorRight: 0,
    tenFriendsRight: 0,
    mathRight: 0,
    clockRight: 0,
    runeSnakeSolved: 0,
    mulDivRight: 0,
    speedCrits: 0,
    reviewRight: 0
  };
}

export function emptyAchievementProgress(): AchievementProgressState {
  return {
    counters: emptyAchievementCounters(),
    unlocked: []
  };
}

export function normalizeAchievementProgress(raw: unknown): AchievementProgressState {
  const base = emptyAchievementProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<AchievementProgressState>;
  if (obj.counters && typeof obj.counters === 'object') {
    const c = obj.counters as Partial<AchievementCounters>;
    (Object.keys(base.counters) as (keyof AchievementCounters)[]).forEach(key => {
      const val = c[key];
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        base.counters[key] = Math.floor(val);
      }
    });
  }
  const unlockedSet = new Set<AchievementId>();
  if (Array.isArray(obj.unlocked)) {
    for (const id of obj.unlocked) {
      if (id in ACHIEVEMENT_MAP) unlockedSet.add(id as AchievementId);
    }
  }
  // Ensure any counter already meeting its goal is also unlocked
  for (const def of ACHIEVEMENTS) {
    if (base.counters[def.counterKey] >= def.goal) {
      unlockedSet.add(def.id);
    }
  }
  base.unlocked = ACHIEVEMENTS.map(d => d.id).filter(id => unlockedSet.has(id));
  return base;
}

/** Counts real Swedish/alphabetic words (2+ letters), ignoring embedded SVG markup & bare math digits. */
export function countReadableWords(text: string): number {
  if (!text) return 0;
  const cleaned = text
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const matches = cleaned.match(/[a-zA-ZåäöÅÄÖ]{2,}/g);
  return matches ? matches.length : 0;
}

export function countQuestionWords(q: Pick<Question, 'prompt' | 'subject' | 'visualHtml'>): number {
  let words = countReadableWords(q.prompt);
  if (q.visualHtml && !q.visualHtml.includes('clock-svg') && !q.visualHtml.includes('mirror-stage')) {
    words += countReadableWords(q.visualHtml);
  }
  return Math.max(q.subject === 'svenska' ? 3 : 0, words);
}

function classifyTopic(topic: string, subject: 'matte' | 'svenska') {
  const t = topic.toLowerCase();
  return {
    isSpelling:
      subject === 'svenska' &&
      (t.includes('stavning') || t.includes('motsats') || t.includes('sammansatta')),
    isMirror: t.includes('spegel'),
    isTenFriends: t.includes('tiokamrat') || t.includes('hoppa via 10'),
    isClock: t.includes('klock'),
    isMulDiv: t.includes('gånger') || t.includes('division')
  };
}

function checkNewlyUnlocked(progress: AchievementProgressState): AchievementDef[] {
  const newlyUnlocked: AchievementDef[] = [];
  for (const def of ACHIEVEMENTS) {
    if (!progress.unlocked.includes(def.id) && progress.counters[def.counterKey] >= def.goal) {
      progress.unlocked.push(def.id);
      newlyUnlocked.push(def);
    }
  }
  return newlyUnlocked;
}

export function recordQuestionForAchievements(
  progress: AchievementProgressState,
  q: Question,
  correct: boolean,
  options: { speedCrit?: boolean; extraText?: string } = {}
): AchievementDef[] {
  progress.counters.wordsRead += countQuestionWords(q) + (options.extraText ? countReadableWords(options.extraText) : 0);

  if (correct) {
    const cls = classifyTopic(q.topic, q.subject);
    if (q.subject === 'matte') progress.counters.mathRight++;
    if (cls.isSpelling) progress.counters.spellingRight++;
    if (cls.isMirror) progress.counters.mirrorRight++;
    if (cls.isTenFriends) progress.counters.tenFriendsRight++;
    if (cls.isClock) progress.counters.clockRight++;
    if (cls.isMulDiv) progress.counters.mulDivRight++;
    if (options.speedCrit) progress.counters.speedCrits++;
    if (q.isReview) progress.counters.reviewRight++;
  }

  return checkNewlyUnlocked(progress);
}

export function recordRuneSnakeSolvedForAchievements(
  progress: AchievementProgressState,
  ruleText = ''
): AchievementDef[] {
  progress.counters.runeSnakeSolved++;
  progress.counters.mathRight++;
  if (ruleText) {
    progress.counters.wordsRead += countReadableWords(ruleText);
  }
  return checkNewlyUnlocked(progress);
}

/**
 * Backfills counters from existing profile stats + saved analytics logs so players
 * never lose credit for exercises they already completed before Achievements launched.
 */
export function backfillAchievementsFromHistory(
  current: AchievementProgressState | undefined,
  stats: SessionStats,
  logs: GameLogEvent[]
): AchievementProgressState {
  const next = normalizeAchievementProgress(current);
  const fromLogs = emptyAchievementCounters();

  for (const ev of logs) {
    if (ev.type === 'question') {
      fromLogs.wordsRead += countReadableWords(ev.prompt);
      if (ev.correct) {
        const cls = classifyTopic(ev.topic, ev.subject);
        if (ev.subject === 'matte') fromLogs.mathRight++;
        if (cls.isSpelling) fromLogs.spellingRight++;
        if (cls.isMirror) fromLogs.mirrorRight++;
        if (cls.isTenFriends) fromLogs.tenFriendsRight++;
        if (cls.isClock) fromLogs.clockRight++;
        if (cls.isMulDiv) fromLogs.mulDivRight++;
        if (ev.speedCrit) fromLogs.speedCrits++;
        if (ev.isReview) fromLogs.reviewRight++;
      }
    } else if (ev.type === 'event_end' && ev.kind === 'chest' && ev.won && ev.detail.toLowerCase().includes('run')) {
      fromLogs.runeSnakeSolved++;
    }
  }

  // Fallback floor from cumulative profile stats if logs were cleared or predated analytics
  const estimatedWordsFromStats = stats.svTotal * 8 + stats.matteTotal * 2;
  next.counters.wordsRead = Math.max(next.counters.wordsRead, fromLogs.wordsRead, estimatedWordsFromStats);
  next.counters.mathRight = Math.max(next.counters.mathRight, fromLogs.mathRight, stats.matteRight);
  next.counters.spellingRight = Math.max(next.counters.spellingRight, fromLogs.spellingRight);
  next.counters.mirrorRight = Math.max(next.counters.mirrorRight, fromLogs.mirrorRight);
  next.counters.tenFriendsRight = Math.max(next.counters.tenFriendsRight, fromLogs.tenFriendsRight);
  next.counters.clockRight = Math.max(next.counters.clockRight, fromLogs.clockRight);
  next.counters.runeSnakeSolved = Math.max(next.counters.runeSnakeSolved, fromLogs.runeSnakeSolved);
  next.counters.mulDivRight = Math.max(next.counters.mulDivRight, fromLogs.mulDivRight);
  next.counters.speedCrits = Math.max(next.counters.speedCrits, fromLogs.speedCrits);
  next.counters.reviewRight = Math.max(next.counters.reviewRight, fromLogs.reviewRight);

  checkNewlyUnlocked(next);
  return next;
}

import type { Difficulty, EnemyKind, HeroId, Subject, ZoneId } from '../types';

const LOGS_STORAGE_KEY = 'forbjuden_magi_logs_v1';
const MAX_EVENTS_PER_PROFILE = 1200;

export type QuestionLogContext = 'combat' | 'charge' | 'trap' | 'chest' | 'choice';

export interface RunStartLogEvent {
  type: 'run_start';
  ts: number;
  heroId: HeroId;
  zone: ZoneId;
}

export interface QuestionLogEvent {
  type: 'question';
  ts: number;
  heroId: HeroId;
  zone: ZoneId;
  context: QuestionLogContext;
  subject: Subject;
  topic: string;
  diff: Difficulty;
  prompt: string;
  rightAnswer: string;
  pickedAnswer: string;
  correct: boolean;
  ms: number;
  usedHint: boolean;
  isReview: boolean;
  speedCrit?: boolean;
  cardName?: string;
  enemyKind?: EnemyKind;
}

export interface CombatEndLogEvent {
  type: 'combat_end';
  ts: number;
  heroId: HeroId;
  zone: ZoneId;
  enemyKind: EnemyKind;
  enemyName: string;
  isBoss: boolean;
  result: 'win' | 'defeat';
  turns: number;
  hpLeft: number;
  maxHp: number;
  ultimatesUsed: number;
  dmgDealt: number;
  dmgTaken: number;
  cardsPlayed: string[];
}

export interface UltimateLogEvent {
  type: 'ultimate';
  ts: number;
  heroId: HeroId;
  zone: ZoneId;
  enemyKind: EnemyKind;
  dmg: number;
}

export interface ShopBuyLogEvent {
  type: 'shop_buy';
  ts: number;
  heroId: HeroId;
  zone: ZoneId;
  itemId: string;
  itemName: string;
  price: number;
}

export interface MapEventLogEvent {
  type: 'event_end';
  ts: number;
  heroId: HeroId;
  zone: ZoneId;
  kind: 'trap' | 'chest' | 'choice';
  won: boolean;
  detail: string;
}

export type GameLogEvent =
  | RunStartLogEvent
  | QuestionLogEvent
  | CombatEndLogEvent
  | UltimateLogEvent
  | ShopBuyLogEvent
  | MapEventLogEvent;

type LogStoreMap = Record<string, GameLogEvent[]>;

export interface TopicStat {
  topic: string;
  subject: Subject;
  right: number;
  total: number;
  pct: number;
  avgSec: number;
  hintCount: number;
}

export interface HeroLogStat {
  heroId: HeroId;
  fights: number;
  wins: number;
  defeats: number;
  winPct: number;
  ultimates: number;
}

export interface EnemyLogStat {
  enemyKind: EnemyKind;
  enemyName: string;
  isBoss: boolean;
  fights: number;
  wins: number;
  defeats: number;
  avgTurns: number;
  avgDmgTaken: number;
}

export interface ProfileLogSummary {
  totalEvents: number;
  firstTs: number | null;
  lastTs: number | null;
  runsStarted: number;
  totalQuestions: number;
  rightQuestions: number;
  accuracyPct: number;
  avgSec: number;
  hintCount: number;
  hintPct: number;
  speedCritCount: number;
  matteRight: number;
  matteTotal: number;
  svRight: number;
  svTotal: number;
  topics: TopicStat[];
  recentMissed: QuestionLogEvent[];
  totalFights: number;
  wins: number;
  defeats: number;
  winPct: number;
  avgTurns: number;
  ultimatesUsed: number;
  shopBuys: number;
  heroes: HeroLogStat[];
  enemies: EnemyLogStat[];
  topCards: { name: string; count: number }[];
  recentActivity: GameLogEvent[];
}

function readAllLogs(): LogStoreMap {
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as LogStoreMap;
  } catch {
    return {};
  }
}

function writeAllLogs(map: LogStoreMap): void {
  try {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // If localStorage is tight on iPad, trim each profile to half and retry once
    try {
      const trimmed: LogStoreMap = {};
      for (const [k, list] of Object.entries(map)) {
        trimmed[k] = Array.isArray(list) ? list.slice(-Math.floor(MAX_EVENTS_PER_PROFILE / 2)) : [];
      }
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Never crash gameplay because of logging storage limits
    }
  }
}

function profileKey(profileId?: string | null): string {
  return profileId && profileId.trim() ? profileId : 'guest';
}

export function loadProfileLogs(profileId?: string | null): GameLogEvent[] {
  const all = readAllLogs();
  const list = all[profileKey(profileId)];
  return Array.isArray(list) ? list : [];
}

export function appendProfileLog(profileId: string | null | undefined, event: GameLogEvent): void {
  const key = profileKey(profileId);
  const all = readAllLogs();
  const existing = Array.isArray(all[key]) ? all[key] : [];
  existing.push(event);
  all[key] = existing.length > MAX_EVENTS_PER_PROFILE ? existing.slice(-MAX_EVENTS_PER_PROFILE) : existing;
  writeAllLogs(all);
}

export function clearProfileLogs(profileId?: string | null): void {
  const key = profileKey(profileId);
  const all = readAllLogs();
  if (key in all) {
    delete all[key];
    writeAllLogs(all);
  }
}

export function deleteProfileLogs(profileId: string): void {
  clearProfileLogs(profileId);
}

export function heroDisplayName(heroId: HeroId): string {
  if (heroId === 'berserker') return 'Bestkämpen';
  if (heroId === 'plague_necro') return 'Pestnekromantikern';
  return 'Skuggmagikern';
}

export function summarizeProfileLogs(events: GameLogEvent[]): ProfileLogSummary {
  const questions = events.filter((e): e is QuestionLogEvent => e.type === 'question');
  const fights = events.filter((e): e is CombatEndLogEvent => e.type === 'combat_end');
  const runsStarted = events.filter(e => e.type === 'run_start').length;
  const shopBuys = events.filter(e => e.type === 'shop_buy').length;
  const ultEvents = events.filter((e): e is UltimateLogEvent => e.type === 'ultimate');

  const totalQuestions = questions.length;
  const rightQuestions = questions.filter(q => q.correct).length;
  const accuracyPct = totalQuestions ? Math.round((rightQuestions / totalQuestions) * 100) : 0;
  const validTimes = questions.filter(q => q.ms > 0 && q.ms < 120000);
  const avgSec = validTimes.length
    ? Math.round((validTimes.reduce((s, q) => s + q.ms, 0) / validTimes.length / 1000) * 10) / 10
    : 0;
  const hintCount = questions.filter(q => q.usedHint).length;
  const hintPct = totalQuestions ? Math.round((hintCount / totalQuestions) * 100) : 0;
  const speedCritCount = questions.filter(q => q.speedCrit).length;

  const matteQs = questions.filter(q => q.subject === 'matte');
  const svQs = questions.filter(q => q.subject === 'svenska');

  // Per-topic breakdown
  const topicMap = new Map<
    string,
    { subject: Subject; right: number; total: number; msSum: number; msCount: number; hintCount: number }
  >();
  for (const q of questions) {
    const cur = topicMap.get(q.topic) ?? {
      subject: q.subject,
      right: 0,
      total: 0,
      msSum: 0,
      msCount: 0,
      hintCount: 0
    };
    cur.total++;
    if (q.correct) cur.right++;
    if (q.usedHint) cur.hintCount++;
    if (q.ms > 0 && q.ms < 120000) {
      cur.msSum += q.ms;
      cur.msCount++;
    }
    topicMap.set(q.topic, cur);
  }

  const topics: TopicStat[] = Array.from(topicMap.entries())
    .map(([topic, d]) => ({
      topic,
      subject: d.subject,
      right: d.right,
      total: d.total,
      pct: Math.round((d.right / d.total) * 100),
      avgSec: d.msCount ? Math.round((d.msSum / d.msCount / 1000) * 10) / 10 : 0,
      hintCount: d.hintCount
    }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total);

  const recentMissed = questions.filter(q => !q.correct).slice(-10).reverse();

  // Combat & balance breakdown
  const totalFights = fights.length;
  const wins = fights.filter(f => f.result === 'win').length;
  const defeats = totalFights - wins;
  const winPct = totalFights ? Math.round((wins / totalFights) * 100) : 0;
  const avgTurns = totalFights
    ? Math.round((fights.reduce((s, f) => s + f.turns, 0) / totalFights) * 10) / 10
    : 0;
  const ultimatesUsed = Math.max(
    ultEvents.length,
    fights.reduce((s, f) => s + f.ultimatesUsed, 0)
  );

  const heroMap = new Map<HeroId, { fights: number; wins: number; defeats: number; ultimates: number }>();
  for (const f of fights) {
    const cur = heroMap.get(f.heroId) ?? { fights: 0, wins: 0, defeats: 0, ultimates: 0 };
    cur.fights++;
    if (f.result === 'win') cur.wins++;
    else cur.defeats++;
    cur.ultimates += f.ultimatesUsed;
    heroMap.set(f.heroId, cur);
  }
  const heroes: HeroLogStat[] = Array.from(heroMap.entries())
    .map(([heroId, d]) => ({
      heroId,
      fights: d.fights,
      wins: d.wins,
      defeats: d.defeats,
      winPct: Math.round((d.wins / d.fights) * 100),
      ultimates: d.ultimates
    }))
    .sort((a, b) => b.fights - a.fights);

  const enemyMap = new Map<
    EnemyKind,
    { enemyName: string; isBoss: boolean; fights: number; wins: number; defeats: number; turnsSum: number; dmgSum: number }
  >();
  for (const f of fights) {
    const cur = enemyMap.get(f.enemyKind) ?? {
      enemyName: f.enemyName,
      isBoss: f.isBoss,
      fights: 0,
      wins: 0,
      defeats: 0,
      turnsSum: 0,
      dmgSum: 0
    };
    cur.fights++;
    if (f.result === 'win') cur.wins++;
    else cur.defeats++;
    cur.turnsSum += f.turns;
    cur.dmgSum += f.dmgTaken;
    enemyMap.set(f.enemyKind, cur);
  }
  const enemies: EnemyLogStat[] = Array.from(enemyMap.entries())
    .map(([enemyKind, d]) => ({
      enemyKind,
      enemyName: d.enemyName,
      isBoss: d.isBoss,
      fights: d.fights,
      wins: d.wins,
      defeats: d.defeats,
      avgTurns: Math.round((d.turnsSum / d.fights) * 10) / 10,
      avgDmgTaken: Math.round((d.dmgSum / d.fights) * 10) / 10
    }))
    .sort((a, b) => b.defeats - a.defeats || Number(b.isBoss) - Number(a.isBoss) || b.avgDmgTaken - a.avgDmgTaken);

  const cardCounts = new Map<string, number>();
  for (const f of fights) {
    for (const c of f.cardsPlayed) {
      cardCounts.set(c, (cardCounts.get(c) ?? 0) + 1);
    }
  }
  const topCards = Array.from(cardCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const recentActivity = events
    .filter(e => e.type === 'combat_end' || e.type === 'run_start' || e.type === 'shop_buy' || e.type === 'event_end')
    .slice(-18)
    .reverse();

  return {
    totalEvents: events.length,
    firstTs: events.length ? events[0].ts : null,
    lastTs: events.length ? events[events.length - 1].ts : null,
    runsStarted,
    totalQuestions,
    rightQuestions,
    accuracyPct,
    avgSec,
    hintCount,
    hintPct,
    speedCritCount,
    matteRight: matteQs.filter(q => q.correct).length,
    matteTotal: matteQs.length,
    svRight: svQs.filter(q => q.correct).length,
    svTotal: svQs.length,
    topics,
    recentMissed,
    totalFights,
    wins,
    defeats,
    winPct,
    avgTurns,
    ultimatesUsed,
    shopBuys,
    heroes,
    enemies,
    topCards,
    recentActivity
  };
}

export function formatShortDate(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function buildTextSummary(profileName: string, events: GameLogEvent[]): string {
  const s = summarizeProfileLogs(events);
  const lines: string[] = [];
  lines.push(`# Förbjuden Magi - Spellogg (${profileName})`);
  if (s.firstTs && s.lastTs) {
    lines.push(`Period: ${formatShortDate(s.firstTs)} till ${formatShortDate(s.lastTs)} (${s.totalEvents} loggade händelser)`);
  }
  lines.push('');
  lines.push('## Pedagogik');
  lines.push(
    `- Totalt: ${s.rightQuestions}/${s.totalQuestions} rätt (${s.accuracyPct}%), snittid ${s.avgSec}s, tips använda ${s.hintCount} ggr (${s.hintPct}%), Blixt-CRIT ${s.speedCritCount} ggr.`
  );
  lines.push(
    `- Matte: ${s.matteRight}/${s.matteTotal} (${s.matteTotal ? Math.round((s.matteRight / s.matteTotal) * 100) : 0}%) | Svenska: ${s.svRight}/${s.svTotal} (${s.svTotal ? Math.round((s.svRight / s.svTotal) * 100) : 0}%)`
  );
  if (s.topics.length) {
    lines.push('- Per delämne (svårast först):');
    for (const t of s.topics) {
      lines.push(`  - ${t.topic}: ${t.right}/${t.total} (${t.pct}%), snitt ${t.avgSec}s, tips ${t.hintCount}`);
    }
  }
  if (s.recentMissed.length) {
    lines.push('- Senaste missade uppgifter:');
    for (const m of s.recentMissed.slice(0, 8)) {
      lines.push(`  - [${m.topic}] "${m.prompt}" -> svarade "${m.pickedAnswer}" (rätt: "${m.rightAnswer}", ${(m.ms / 1000).toFixed(1)}s)`);
    }
  }
  lines.push('');
  lines.push('## Spelbalans & Strider');
  lines.push(
    `- Strider: ${s.wins}/${s.totalFights} vunna (${s.winPct}%), snitt ${s.avgTurns} turer/strid, Superattacker: ${s.ultimatesUsed}, Shop-köp: ${s.shopBuys}, Startade rundor: ${s.runsStarted}.`
  );
  if (s.heroes.length) {
    lines.push('- Hjältar:');
    for (const h of s.heroes) {
      lines.push(`  - ${heroDisplayName(h.heroId)}: ${h.wins}/${h.fights} vunna (${h.winPct}%), ${h.ultimates} superattacker`);
    }
  }
  if (s.enemies.length) {
    lines.push('- Fiender & Bossar:');
    for (const e of s.enemies.slice(0, 10)) {
      lines.push(
        `  - ${e.isBoss ? '[BOSS] ' : ''}${e.enemyName}: ${e.wins}V/${e.defeats}F, snitt ${e.avgTurns} turer, ${e.avgDmgTaken} skada tagen`
      );
    }
  }
  if (s.topCards.length) {
    lines.push(`- Mest spelade kort: ${s.topCards.map(c => `${c.name} (${c.count})`).join(', ')}`);
  }
  return lines.join('\n');
}

export function buildJsonExport(profileName: string, events: GameLogEvent[]): string {
  return JSON.stringify(
    {
      game: 'Forbjuden Magi',
      version: 1,
      exportedAt: new Date().toISOString(),
      profileName,
      summary: summarizeProfileLogs(events),
      events
    },
    null,
    2
  );
}

function csvEscape(val: unknown): string {
  const s = val === undefined || val === null ? '' : String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildCsvExport(events: GameLogEvent[]): string {
  const header = [
    'timestamp',
    'type',
    'hero',
    'zone',
    'context_or_enemy',
    'subject',
    'topic',
    'result',
    'seconds',
    'used_hint',
    'speed_crit',
    'turns_or_price',
    'dmg_dealt',
    'dmg_taken',
    'prompt_or_detail',
    'picked_answer',
    'right_answer'
  ];
  const rows = [header.join(',')];
  for (const ev of events) {
    const ts = new Date(ev.ts).toISOString();
    const hero = heroDisplayName(ev.heroId);
    if (ev.type === 'question') {
      rows.push(
        [
          ts,
          'question',
          hero,
          ev.zone,
          ev.enemyKind ? `${ev.context}:${ev.enemyKind}` : ev.context,
          ev.subject,
          ev.topic,
          ev.correct ? 'right' : 'wrong',
          (ev.ms / 1000).toFixed(1),
          ev.usedHint ? 'yes' : 'no',
          ev.speedCrit ? 'yes' : 'no',
          ev.cardName ?? '',
          '',
          '',
          ev.prompt,
          ev.pickedAnswer,
          ev.rightAnswer
        ]
          .map(csvEscape)
          .join(',')
      );
    } else if (ev.type === 'combat_end') {
      rows.push(
        [
          ts,
          ev.isBoss ? 'boss_end' : 'combat_end',
          hero,
          ev.zone,
          ev.enemyName,
          '',
          '',
          ev.result,
          '',
          '',
          '',
          ev.turns,
          ev.dmgDealt,
          ev.dmgTaken,
          `HP ${ev.hpLeft}/${ev.maxHp}, Ult ${ev.ultimatesUsed}, Kort: ${ev.cardsPlayed.join(';')}`,
          '',
          ''
        ]
          .map(csvEscape)
          .join(',')
      );
    } else if (ev.type === 'shop_buy') {
      rows.push(
        [ts, 'shop_buy', hero, ev.zone, ev.itemName, '', '', 'bought', '', '', '', ev.price, '', '', ev.itemId, '', '']
          .map(csvEscape)
          .join(',')
      );
    } else if (ev.type === 'event_end') {
      rows.push(
        [ts, 'event_end', hero, ev.zone, ev.kind, '', '', ev.won ? 'won' : 'missed', '', '', '', '', '', '', ev.detail, '', '']
          .map(csvEscape)
          .join(',')
      );
    } else if (ev.type === 'ultimate') {
      rows.push(
        [ts, 'ultimate', hero, ev.zone, ev.enemyKind, '', '', 'cast', '', '', '', '', ev.dmg, '', '', '', '']
          .map(csvEscape)
          .join(',')
      );
    } else if (ev.type === 'run_start') {
      rows.push(
        [ts, 'run_start', hero, ev.zone, '', '', '', 'started', '', '', '', '', '', '', '', '', '']
          .map(csvEscape)
          .join(',')
      );
    }
  }
  return `\uFEFF${rows.join('\n')}`;
}

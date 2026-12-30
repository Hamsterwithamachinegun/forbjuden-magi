export type Subject = 'matte' | 'svenska';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type CardType = 'attack' | 'shield' | 'special';
export type CardElement = 'fire' | 'bolt' | 'shadow';
export type ZoneId = 1 | 2 | 3 | 4;
export type HeroId = 'shadow_mage' | 'berserker' | 'plague_necro';
export type EnemyKind =
  | 'boar'
  | 'armored_boar'
  | 'guard'
  | 'giant_boar'
  | 'slime'
  | 'toxic_slime'
  | 'giant_slime'
  | 'soldier'
  | 'priest'
  | 'royal_guard'
  | 'shadow_team'
  | 'templar'
  | 'sun_seraph'
  | 'inquisitor'
  | 'light_god'
  | 'elf_archer'
  | 'elf_bladedancer'
  | 'elf_druid'
  | 'boss_sylvana'
  | 'boss_root_king'
  | 'boss_aurelion';

export type EnemyTraitId =
  | 'boar_enrage'
  | 'slime_sticky'
  | 'slime_split'
  | 'shield_bash'
  | 'sun_barrier'
  | 'inquisitor_ban'
  | 'elf_dodge'
  | 'thorn_shield'
  | 'light_god_phases';

export type TileType = 'camp' | 'enemy' | 'trap' | 'chest' | 'shop' | 'choice' | 'boss';
export type ScreenName = 'setup' | 'map' | 'combat' | 'event' | 'shop' | 'upgrade' | 'defeat' | 'victory';

export interface AdultSettings {
  mathTenFriends: boolean;
  mathAdd20: boolean;
  mathAdd100: boolean;
  mathMul5: boolean;
  mathMul10: boolean;
  mathClockDouble: boolean;
  mathClockTenTwenty: boolean;
  mathClockFive: boolean;
  mathStories: boolean;
  svReading: boolean;
  svSpelling: boolean;
  svOpposites: boolean;
  svMirrorLetters: boolean;
  bossTimer: boolean;
  speedCrit: boolean;
  readAloud: boolean;
  autoRead: boolean;
  sound: boolean;
}

export interface Question {
  subject: Subject;
  topic: string;
  prompt: string;
  choices: string[];
  choiceHtml?: Record<string, string>;
  answer: string;
  visualHtml?: string;
  hintHtml?: string;
  key?: string;
  isReview?: boolean;
}

export interface Card {
  id: string;
  name: string;
  type: CardType;
  element?: CardElement;
  dmg: number;
  shield: number;
  heal: number;
  hits?: number;
  counter?: number;
  rageBonus?: number;
  summonSkeletons?: number;
  rot?: number;
  triggerSkeletons?: boolean;
  rotBurstMult?: number;
  diff: Difficulty;
  subject: Subject;
  desc: string;
  icon: string;
}

export interface ShopItem {
  id: string;
  kind: 'card' | 'heal' | 'passive_hp' | 'passive_dmg' | 'forge';
  price: number;
  prices?: readonly number[];
  maxRanks?: number;
  zones?: ZoneId[];
  name: string;
  desc: string;
  icon: string;
  card?: Card;
}

export interface EnemyMove {
  name: string;
  type: 'attack' | 'shield' | 'charge';
  val: number;
  hits?: number;
  icon: string;
  desc: string;
  inflictsPoison?: number;
  healsSelf?: number;
  grantsDodge?: number;
  locksCard?: boolean;
}

export interface EnemyTemplate {
  kind: EnemyKind;
  name: string;
  hp: number;
  gold: number;
  isBoss: boolean;
  weakness?: 'fire' | 'bolt';
  trait?: EnemyTraitId;
  traitLabel?: string;
  moves: EnemyMove[];
}

export interface ActiveEnemy extends EnemyTemplate {
  maxHp: number;
  shield: number;
  dodge: number;
  enraged: boolean;
  sunBarrier: boolean;
  moveIdx: number;
  form?: 1 | 2;
}

export interface MapTile {
  r: number;
  c: number;
  type: TileType;
  cleared: boolean;
  visited: boolean;
  enemyIdx: number;
}

export interface CombatFeedback {
  correct: boolean;
  rightAnswer: string;
  text: string;
}

export interface EncounterEnv {
  id: string;
  name: string;
  icon: string;
  artFile: string;
  fallbackGradient: string;
}

export type CombatVfx =
  | ''
  | 'fireball'
  | 'lightning'
  | 'ultimate'
  | 'ultimate_berserker'
  | 'ultimate_necro'
  | 'boss_supernova'
  | 'shield'
  | 'perfect_block'
  | 'heal'
  | 'enemy_hit'
  | 'slime_splash';

export interface CombatState {
  tile: MapTile;
  envId: string;
  enemy: ActiveEnemy;
  heroShield: number;
  heroCounter: number;
  heroPoison: number;
  skeletons: number;
  enemyRot: number;
  lockedCardIdx: number | null;
  stickyPenalty: number;
  combo: number;
  turn: number;
  hand: Card[];
  phase: 'choose_card' | 'question' | 'feedback' | 'charge_question' | 'boss_transform' | 'win';
  bossSpeech?: string;
  selectedCard: Card | null;
  multiHitStep: number;
  multiHitTotal: number;
  multiHitDmgSoFar: number;
  rageFlash: boolean;
  question: Question | null;
  questionShownAt: number;
  showHint: boolean;
  feedback: CombatFeedback | null;
  log: string;
  heroAnim: string;
  enemyAnim: string;
  heroFloat: string;
  enemyFloat: string;
  vfx: CombatVfx;
  vfxSeq: number;
  arenaShake: boolean;
  chargeProgress: number;
  chargeGoal: number;
  chargeTimeLeft: number;
  ultimatesUsed: number;
  dmgDealt: number;
  dmgTaken: number;
  cardsPlayed: string[];
  winReward?: {
    goldGain: number;
    goldBonus?: number;
    healGain?: number;
    runeGain: number;
    runeChoices?: [RuneKind, RuneKind];
    pickedRune?: RuneKind;
    triggersUpgrade?: boolean;
  };
}

export type RuneKind = 'fire' | 'shield' | 'bolt' | 'life' | 'shadow' | 'gold';

export interface ChoiceOption {
  id: 'brave' | 'safe';
  badge: string;
  title: string;
  desc: string;
  goldCost: number;
  subject: Subject | 'mix';
  diff: Difficulty;
  reward: {
    gold?: number;
    heal?: number;
    fullHeal?: boolean;
    maxHp?: number;
    bonusDmg?: number;
  };
  failDamage?: number;
  failGold?: number;
  failHeal?: number;
}

export interface ChoiceScenario {
  id: string;
  zone: ZoneId;
  title: string;
  story: string;
  art: 'runestone' | 'chest' | 'shop' | 'camp';
  options: [ChoiceOption, ChoiceOption];
}

export type RuneSnakeMode = 'step_add' | 'greater';

export interface RuneSnakePuzzle {
  mode: RuneSnakeMode;
  step?: number;
  grid: number[][];
  path: { r: number; c: number }[];
  progress: number;
  attemptsLeft: number;
  maxAttempts: number;
  mistakes: number;
  wrongCell: { r: number; c: number } | null;
  ruleTitle: string;
  ruleDesc: string;
  topic: string;
  startedAt: number;
  showHint: boolean;
}

export interface EventData {
  kind?: 'trap' | 'chest' | 'choice';
  tile?: MapTile;
  envId?: string;
  scenario?: ChoiceScenario;
  chosenOption?: ChoiceOption | null;
  question?: Question;
  questionShownAt?: number;
  runeSnake?: RuneSnakePuzzle;
  showHint?: boolean;
  resolved?: boolean;
  won?: boolean;
  picked?: string | null;
  resultText?: string;
  lostGold?: number;
}

export interface HeroState {
  heroId: HeroId;
  hp: number;
  maxHp: number;
  gold: number;
  runes: number;
  collectedRunes?: RuneKind[];
  stage: number;
  bonusDmg: number;
  magicCharge: number;
  deck: Card[];
  boughtShopIds: string[];
  pos: { r: number; c: number };
}

export interface SessionStats {
  matteRight: number;
  matteTotal: number;
  svRight: number;
  svTotal: number;
  missedExamples: string[];
}

export type AchievementId =
  | 'words_200'
  | 'words_600'
  | 'spelling_25'
  | 'mirror_15'
  | 'ten_friends_25'
  | 'math_50'
  | 'math_150'
  | 'clock_15'
  | 'rune_snake_5'
  | 'mul_20'
  | 'speed_crit_10'
  | 'review_10';

export interface AchievementCounters {
  wordsRead: number;
  spellingRight: number;
  mirrorRight: number;
  tenFriendsRight: number;
  mathRight: number;
  clockRight: number;
  runeSnakeSolved: number;
  mulDivRight: number;
  speedCrits: number;
  reviewRight: number;
}

export interface AchievementProgressState {
  counters: AchievementCounters;
  unlocked: AchievementId[];
}

export interface AchievementBanner {
  id: AchievementId;
  title: string;
  subtitle: string;
  sfxWord: string;
}

export interface InfoPopup {
  title: string;
  body: string;
  badge?: string;
  accent?: string;
}

export interface GameState {
  screen: ScreenName;
  zone: ZoneId;
  selectedHeroId: HeroId;
  lastDefeatedBossKind?: EnemyKind;
  showParentModal: boolean;
  parentTab: 'settings' | 'overview' | 'analytics';
  settingsExpanded: boolean;
  showComicAlbum: boolean;
  albumTab: 'comics' | 'achievements';
  comicEditionView: Partial<Record<EnemyKind, 'svg' | 'gold'>>;
  showDeckModal: boolean;
  infoPopup: InfoPopup | null;
  shopForgePicking: boolean;
  settings: AdultSettings;
  stats: SessionStats;
  achievements: AchievementProgressState;
  achievementBanner: AchievementBanner | null;
  reviewQueue: Question[];
  recentMathKeys: string[];
  usedSvPrompts: string[];
  hero: HeroState;
  map: MapTile[][];
  activeTile: MapTile | null;
  combat: CombatState | null;
  eventData: EventData | null;
  toast: string | null;
}

import { createZone1Map, createZoneMap } from '../src/game/map';
import {
  applyCardForgeUpgrade,
  BERSERKER_STARTER_DECK,
  BERSERKER_UPGRADE_STAGE1,
  BERSERKER_UPGRADE_STAGE2,
  BERSERKER_UPGRADE_STAGE3,
  BERSERKER_UPGRADE_STAGE4,
  cardArtKey,
  getBossTemplate,
  getBossTemplates,
  getChoiceScenarios,
  getEnemyTemplates,
  getShopCatalogForZone,
  getShopItemBoughtCount,
  getShopItemPrice,
  HERO_DEFS,
  isShopItemMaxed,
  LIGHT_GOD_BOSS,
  LIGHT_GOD_PHASE2,
  NECRO_STARTER_DECK,
  NECRO_UPGRADE_STAGE1,
  NECRO_UPGRADE_STAGE2,
  NECRO_UPGRADE_STAGE3,
  NECRO_UPGRADE_STAGE4,
  SHOP_CATALOG,
  STARTER_DECK,
  UPGRADE_CARD,
  UPGRADE_CARD_STAGE2,
  UPGRADE_CARD_STAGE3,
  UPGRADE_CARD_STAGE4
} from '../src/game/data';
import {
  appendProfileLog,
  buildCsvExport,
  buildJsonExport,
  buildTextSummary,
  clearProfileLogs,
  loadProfileLogs,
  summarizeProfileLogs
} from '../src/game/analytics';
import {
  ACHIEVEMENTS,
  backfillAchievementsFromHistory,
  countReadableWords,
  emptyAchievementProgress,
  recordQuestionForAchievements,
  recordRuneSnakeSolvedForAchievements
} from '../src/game/achievements';
import { buildAchievementSvg, renderAchievementComicPanel } from '../src/ui/achievementArt';
import {
  ALL_RUNE_KINDS,
  normalizeCollectedRunes,
  rollRuneChoices,
  summarizeActiveRunePowers
} from '../src/game/runes';
import { renderRuneCircleAltar, renderRuneStoneSvg } from '../src/ui/runeArt';
import {
  ALL_BOSS_KINDS,
  createInitialState,
  createOrLoadPlayerProfile,
  createPlayerProfile,
  deletePlayerProfile,
  exportProfileCode,
  DEFAULT_SETTINGS,
  getActiveProfile,
  importProfileCode,
  loadProfileIntoState,
  loadProfiles,
  normalizeClearedBosses,
  persistProfileState
} from '../src/game/state';
import { nextQuestion } from '../src/pedagogy/engine';
import { buildRuneSnakeHint, generateRuneSnakePuzzle } from '../src/pedagogy/runeSnake';
import { SV_OPPOSITES, SV_READING, SV_SPELLING } from '../src/pedagogy/swedish';
import { renderBerserkerSvg } from '../src/ui/berserkerArt';
import { renderElfOrBossSvg } from '../src/ui/elfArt';
import { renderNecroSvg, renderPlagueSkeletonSvg } from '../src/ui/necroArt';
import { renderMapUnderlay } from '../src/ui/mapUnderlay';
import { renderAdultSettingsPanel } from '../src/ui/render';
import { formatGameText, formatQuestionPrompt } from '../src/ui/richText';
import { renderBossVictoryComicPanel, renderVictoryComicPanel, VICTORY_COMICS, VICTORY_COMICS_BY_BOSS } from '../src/ui/victoryComics';

// Minimal localStorage stub for Node verification
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
  clear: () => { store.clear(); },
  key: (i: number) => Array.from(store.keys())[i] ?? null,
  get length() { return store.size; }
};

// 1. Test multi-profile save/restore/delete + same-name load + Zones 1-4 & transfer code
const p1 = createPlayerProfile('Alvin');
createPlayerProfile('Leo');
if (loadProfiles().length !== 2) throw new Error('Expected 2 saved profiles');

const runState = createInitialState();
runState.zone = 1;
runState.hero.stage = 1;
runState.hero.runes = 5;
runState.hero.gold = 64;
runState.hero.maxHp = 24;
runState.hero.hp = 24;
runState.hero.deck = [...STARTER_DECK.map(c => ({ ...c })), { ...UPGRADE_CARD }];
runState.map = createZoneMap(1);
// Simulate beating Zone 1 boss: activeRun clears, but clearedZones & savedHero stay!
persistProfileState(p1.id, runState, {
  clearActiveRun: true,
  incrementBoss: true,
  unlockZone2: true,
  markZoneCleared: 1,
  saveCampaignHero: true
});

// Typing "  alvin " should load existing profile, NOT create a duplicate!
const sameName = createOrLoadPlayerProfile('  alvin ');
if (!sameName.existed || sameName.profile.id !== p1.id || loadProfiles().length !== 2) {
  throw new Error('Same-name lookup should load existing profile without duplicating!');
}
if (!sameName.profile.clearedZones.includes(1) || !sameName.profile.savedHero || sameName.profile.savedHero.gold !== 64) {
  throw new Error('Permanent clearedZones / savedHero did not persist after boss win!');
}

// Export & import transfer code onto a clean storage
const code = exportProfileCode(sameName.profile);
if (!code.startsWith('FM1-')) throw new Error('Expected FM1- save code prefix');
store.clear();
const imported = importProfileCode(code);
if (!imported || imported.name !== 'Alvin' || !imported.clearedZones.includes(1) || imported.savedHero?.gold !== 64) {
  throw new Error('Save code export/import round-trip failed!');
}

// Now also test active Zone 2 + Zone 3 + Zone 4 run & unlock round-trip
runState.zone = 2;
runState.hero.runes = 3;
runState.hero.gold = 42;
runState.map = createZoneMap(2);
persistProfileState(imported.id, runState, { saveActiveRun: true, unlockZone2: true });

const reloadedP1 = loadProfiles().find(p => p.id === imported.id)!;
if (!reloadedP1.activeRun || reloadedP1.activeRun.zone !== 2 || reloadedP1.unlockedZone !== 2) {
  throw new Error('Zone 2 run / unlockedZone did not round-trip!');
}

const restored = createInitialState();
loadProfileIntoState(restored, reloadedP1, true);
if (restored.screen !== 'map' || restored.zone !== 2 || restored.hero.gold !== 42 || restored.map.length !== 4) {
  throw new Error('loadProfileIntoState failed to restore Zone 2 active run!');
}

// Simulate clearing Zone 2 & Zone 3 -> unlocks Zone 4, save active Zone 4 run + export/import
persistProfileState(imported.id, runState, {
  clearActiveRun: true,
  incrementBoss: true,
  unlockZone: 3,
  markZoneCleared: 2,
  saveCampaignHero: true
});
persistProfileState(imported.id, runState, {
  clearActiveRun: true,
  incrementBoss: true,
  unlockZone: 4,
  markZoneCleared: 3,
  saveCampaignHero: true
});
runState.zone = 4;
runState.hero.stage = 4;
runState.hero.runes = 5;
runState.hero.gold = 120;
runState.map = createZoneMap(4);
persistProfileState(imported.id, runState, { saveActiveRun: true, unlockZone: 4 });

const z4Code = exportProfileCode(loadProfiles().find(p => p.id === imported.id)!);
store.clear();
const z4Imported = importProfileCode(z4Code);
if (
  !z4Imported ||
  z4Imported.unlockedZone !== 4 ||
  !z4Imported.clearedZones.includes(3) ||
  z4Imported.activeRun?.zone !== 4 ||
  z4Imported.activeRun?.hero.stage !== 4
) {
  throw new Error('Zone 4 save code export/import round-trip failed!');
}

const pExtra = createPlayerProfile('Leo');
deletePlayerProfile(pExtra.id);
if (loadProfiles().length !== 1 || getActiveProfile()?.id !== z4Imported.id) {
  throw new Error('deletePlayerProfile did not switch active profile cleanly!');
}

// 2. Test Zone 1-4 data integrity, choice tiles, scenarios, and 100% card art coverage
const z1Map = createZone1Map();
const z2Map = createZoneMap(2);
const z3Map = createZoneMap(3);
const z4Map = createZoneMap(4);
if (z1Map.length !== 4 || z2Map.length !== 4 || z3Map.length !== 4 || z4Map.length !== 4) {
  throw new Error('Expected 4x4 maps for all 4 zones');
}
for (const [idx, m] of [z1Map, z2Map, z3Map, z4Map].entries()) {
  if (m.flat().filter(t => t.type === 'choice').length !== 2) {
    throw new Error(`Expected 2 choice tiles on Zone ${idx + 1} map`);
  }
}
if (
  getChoiceScenarios(1).length !== 3 ||
  getChoiceScenarios(2).length !== 3 ||
  getChoiceScenarios(3).length !== 3 ||
  getChoiceScenarios(4).length !== 3
) {
  throw new Error('Expected 3 choice scenarios per zone');
}
const z1Enemies = getEnemyTemplates(1);
if (z1Enemies.length !== 4 || !z1Enemies.some(e => e.kind === 'elf_archer')) {
  throw new Error('Zone 1 enemy templates should include 4 enemies including elf_archer');
}
if (getBossTemplates(1).length !== 2 || getBossTemplate(1, 0).kind !== 'giant_boar' || getBossTemplate(1, 1).kind !== 'boss_sylvana') {
  throw new Error('Zone 1 alternate boss templates mismatch');
}
const z2Enemies = getEnemyTemplates(2);
if (z2Enemies.length !== 4 || !z2Enemies.some(e => e.kind === 'elf_druid')) {
  throw new Error('Zone 2 enemy templates should include 4 enemies including elf_druid');
}
if (getBossTemplates(2).length !== 2 || getBossTemplate(2, 0).kind !== 'giant_slime' || getBossTemplate(2, 1).kind !== 'boss_root_king') {
  throw new Error('Zone 2 alternate boss templates mismatch');
}
const z3Enemies = getEnemyTemplates(3);
if (z3Enemies.length !== 4 || !z3Enemies.some(e => e.kind === 'elf_bladedancer')) {
  throw new Error('Zone 3 enemy templates should include 4 enemies including elf_bladedancer');
}
if (getBossTemplates(3).length !== 2 || getBossTemplate(3, 0).kind !== 'shadow_team' || getBossTemplate(3, 1).kind !== 'boss_aurelion') {
  throw new Error('Zone 3 alternate boss templates mismatch');
}
if (!z3Enemies.some(e => e.kind === 'priest' && e.moves.some(m => (m.healsSelf ?? 0) > 0))) {
  throw new Error('Expected Zone 3 Ljuspräst with self-heal move');
}
const z4Enemies = getEnemyTemplates(4);
const z4Boss = getBossTemplate(4);
if (z4Enemies.length !== 4 || z4Boss.kind !== 'light_god' || getBossTemplates(4).length !== 1) {
  throw new Error('Zone 4 enemy/boss templates mismatch');
}
if (!z4Enemies.some(e => e.kind === 'sun_seraph' && e.moves.some(m => (m.healsSelf ?? 0) > 0))) {
  throw new Error('Expected Zone 4 Solängel with self-heal move');
}
if (getShopCatalogForZone(2).length <= getShopCatalogForZone(1).length) {
  throw new Error('Zone 2 shop should include Zone 2 exclusive cards');
}
if (getShopCatalogForZone(3).length <= getShopCatalogForZone(2).length) {
  throw new Error('Zone 3 shop should include Zone 3 exclusive cards');
}
const z4Shop = getShopCatalogForZone(4);
if (!z4Shop.some(i => i.id === 'shop_demon_flame') || !z4Shop.some(i => i.id === 'shop_shadow_wings') || !z4Shop.some(i => i.id === 'shop_void_elixir')) {
  throw new Error('Zone 4 shop missing Temple exclusive cards');
}

// Verify 100% of playable cards (all 3 heroes) and shop items have dedicated painted card art
const allCards = [
  ...STARTER_DECK,
  UPGRADE_CARD,
  UPGRADE_CARD_STAGE2,
  UPGRADE_CARD_STAGE3,
  UPGRADE_CARD_STAGE4,
  ...BERSERKER_STARTER_DECK,
  BERSERKER_UPGRADE_STAGE1,
  BERSERKER_UPGRADE_STAGE2,
  BERSERKER_UPGRADE_STAGE3,
  BERSERKER_UPGRADE_STAGE4,
  ...NECRO_STARTER_DECK,
  NECRO_UPGRADE_STAGE1,
  NECRO_UPGRADE_STAGE2,
  NECRO_UPGRADE_STAGE3,
  NECRO_UPGRADE_STAGE4
];
for (const c of allCards) {
  if (!cardArtKey(c.id)) throw new Error(`Missing cardArtKey for card: ${c.id}`);
}
for (const item of SHOP_CATALOG) {
  if (!cardArtKey(item.card?.id ?? item.id)) throw new Error(`Missing cardArtKey for shop item: ${item.id}`);
}
if (HERO_DEFS.berserker.zoneStartMaxHp[1] <= HERO_DEFS.shadow_mage.zoneStartMaxHp[1]) {
  throw new Error('Expected Berserker to start with higher HP than Shadow Mage');
}
if (!BERSERKER_STARTER_DECK.some(c => (c.hits ?? 1) === 2) || !BERSERKER_STARTER_DECK.some(c => (c.counter ?? 0) > 0)) {
  throw new Error('Expected Berserker starter deck to include 1-2-Kombo (hits: 2) and Mot-smäll (counter)');
}
if (
  !NECRO_STARTER_DECK.some(c => (c.summonSkeletons ?? 0) > 0) ||
  !NECRO_STARTER_DECK.some(c => (c.rot ?? 0) > 0) ||
  !NECRO_STARTER_DECK.some(c => (c.rotBurstMult ?? 0) > 0)
) {
  throw new Error('Expected Plague Necromancer starter deck to include Pestskelett summon, Rot, and Rot Explosion');
}
for (let s = 0; s <= 4; s++) {
  const svg = renderBerserkerSvg(s, 96);
  if (!svg.includes('<svg') || !svg.includes(`Stadie ${s}`)) {
    throw new Error(`Invalid Berserker SVG placeholder for stage ${s}`);
  }
  const nSvg = renderNecroSvg(s, 96);
  if (!nSvg.includes('<svg') || !nSvg.includes(`Stadie ${s}`)) {
    throw new Error(`Invalid Necro SVG placeholder for stage ${s}`);
  }
}
if (!renderPlagueSkeletonSvg(46, false).includes('<svg') || !renderPlagueSkeletonSvg(46, true).includes('<svg')) {
  throw new Error('Invalid Plague Skeleton SVG placeholder');
}

// Verify every single Swedish item (all 140) has 4 unique choices including answer & valid richText
const allSwedish = [...SV_READING, ...SV_SPELLING, ...SV_OPPOSITES];
if (allSwedish.length !== 140) throw new Error(`Expected 140 Swedish items, got ${allSwedish.length}`);
for (const it of allSwedish) {
  if (it.choices.length !== 4 || new Set(it.choices).size !== 4 || !it.choices.includes(it.answer)) {
    throw new Error(`Invalid Swedish item: ${it.prompt}`);
  }
  const h = formatQuestionPrompt(it.prompt, 'svenska');
  const op = (h.match(/<(span|strong|em)\b/g) || []).length;
  const cl = (h.match(/<\/(span|strong|em)>/g) || []).length;
  if (op !== cl) throw new Error(`Unbalanced richText in Swedish item: ${it.prompt}`);
}

// 3. Test pedagogy engine across all topics (260 questions across Zone 1, 2, 3 & 4)
const st = createInitialState();
st.zone = 4;
st.settings = {
  mathTenFriends: true,
  mathAdd20: true,
  mathAdd100: true,
  mathMul5: true,
  mathMul10: true,
  mathClockDouble: true,
  mathClockTenTwenty: true,
  mathClockFive: true,
  mathStories: true,
  svReading: true,
  svSpelling: true,
  svOpposites: true,
  svMirrorLetters: true,
  bossTimer: true,
  speedCrit: true,
  readAloud: true,
  autoRead: false,
  sound: false
};

const topics: Record<string, number> = {};
let storyCount = 0;
let clockCount = 0;
let hintCount = 0;
let mirrorCount = 0;

for (let i = 0; i < 320; i++) {
  st.zone = ((i % 4) + 1) as 1 | 2 | 3 | 4;
  const q = nextQuestion(st, i % 2 === 0 ? 'matte' : 'svenska', (['easy', 'normal', 'hard'] as const)[i % 3], true);
  if (q.choices.length !== 4) throw new Error(`Expected 4 choices, got ${q.choices.length}: ${q.prompt}`);
  if (new Set(q.choices).size !== 4) throw new Error(`Duplicate choices in: ${q.prompt}`);
  if (!q.choices.includes(q.answer)) throw new Error(`Answer missing from choices: ${q.prompt}`);
  const html = formatQuestionPrompt(q.prompt, q.subject);
  const opens = (html.match(/<(span|strong|em)\b/g) || []).length;
  const closes = (html.match(/<\/(span|strong|em)>/g) || []).length;
  if (opens !== closes) throw new Error(`Unbalanced richText tags for "${q.prompt}": ${html}`);
  topics[q.topic] = (topics[q.topic] || 0) + 1;
  if (q.subject === 'matte' && q.prompt.length > 35) storyCount++;
  if (q.visualHtml?.includes('<svg')) clockCount++;
  if (q.hintHtml?.includes('ten-frame')) hintCount++;
  if (q.topic.startsWith('Klockan')) {
    if (q.answer.includes('fem i halv') || q.answer.includes('fem över halv')) {
      throw new Error(`Unexpected half-hour 5-min clock answer: ${q.answer}`);
    }
    if (!q.visualHtml?.includes('<svg') || !q.hintHtml?.includes('Klocktips')) {
      throw new Error(`Clock question missing SVG or Klocktips hint: ${q.prompt}`);
    }
  }
  if (q.topic === 'Spegelbokstäver') {
    mirrorCount++;
    const hasSvg = Boolean(q.visualHtml?.includes('<svg')) || Boolean(q.choiceHtml && Object.values(q.choiceHtml).every(v => v.includes('<svg')));
    if (!hasSvg || !q.hintHtml) {
      throw new Error(`Mirror-letter question missing SVG or hint: ${q.prompt}`);
    }
  }
}

if (!topics['Klockan (10/20)'] || !topics['Klockan (5 i/över)']) {
  throw new Error(`Expected both new clock difficulty topics in test run, got: ${JSON.stringify(topics)}`);
}

if (hintCount < 10) throw new Error(`Expected ten-frame Runtavla hints on 0-20 / Ten-Friends math, got ${hintCount}`);
if (mirrorCount < 8) throw new Error(`Expected Spegelbokstäver questions, got ${mirrorCount}`);

const sampleGameHtml = formatGameText('Rätt! Mörkrets Dom gav 15 blixtskada och +5 Sköld mot LJUSGUDEN. (3 i rad-COMBO!)');
if (!sampleGameHtml.includes('hl-dmg') || !sampleGameHtml.includes('hl-shield') || !sampleGameHtml.includes('hl-boss') || !sampleGameHtml.includes('hl-gold')) {
  throw new Error(`Expected semantic highlights in game text: ${sampleGameHtml}`);
}

for (let i = 0; i < 40; i++) {
  const q = nextQuestion(st, 'matte', 'easy', false);
  if (q.prompt.length > 35) throw new Error(`Charge-up question too long: ${q.prompt}`);
}

for (const z of [1, 2, 3, 4] as const) {
  const mapHtml = renderMapUnderlay(z);
  if (!mapHtml.includes('<img') || !mapHtml.includes(`map_underlay_zone${z}.webp`)) {
    throw new Error(`Expected painted WebP map underlay for Zone ${z}`);
  }
  const comicHtml = renderVictoryComicPanel(z);
  if ((!comicHtml.includes('<img') && !comicHtml.includes('<svg')) || !comicHtml.includes(VICTORY_COMICS[z].sfxWord)) {
    throw new Error(`Expected valid victory comic panel for Zone ${z}`);
  }
}

for (const kind of ['elf_archer', 'elf_bladedancer', 'elf_druid', 'boss_sylvana', 'boss_root_king', 'boss_aurelion'] as const) {
  const svg = renderElfOrBossSvg(kind, 96);
  if (!svg || !svg.includes('<svg') || !svg.includes('</svg>')) {
    throw new Error(`Expected valid SVG placeholder for ${kind}`);
  }
}

if (ALL_BOSS_KINDS.length !== 7) {
  throw new Error(`Expected 7 total bosses in ALL_BOSS_KINDS, got ${ALL_BOSS_KINDS.length}`);
}
for (const bossKind of ALL_BOSS_KINDS) {
  const comicHtml = renderBossVictoryComicPanel(bossKind);
  const meta = VICTORY_COMICS_BY_BOSS[bossKind as keyof typeof VICTORY_COMICS_BY_BOSS];
  if ((!comicHtml.includes('<img') && !comicHtml.includes('<svg')) || !comicHtml.includes(meta.sfxWord)) {
    throw new Error(`Expected valid victory comic panel for boss ${bossKind}`);
  }
}

const legacyMigrated = normalizeClearedBosses(undefined, [1, 3]);
if (!legacyMigrated.includes('giant_boar') || !legacyMigrated.includes('shadow_team') || legacyMigrated.length !== 2) {
  throw new Error(`Legacy clearedZones -> clearedBosses migration failed: ${JSON.stringify(legacyMigrated)}`);
}

// 4. Test spelloggar (analytics logging, summary, and text/JSON/CSV exports)
clearProfileLogs('test_alvin');
appendProfileLog('test_alvin', { type: 'run_start', ts: Date.now() - 5000, heroId: 'berserker', zone: 1 });
appendProfileLog('test_alvin', {
  type: 'question',
  ts: Date.now() - 4000,
  heroId: 'berserker',
  zone: 1,
  context: 'combat',
  subject: 'matte',
  topic: 'Tiokamrater',
  diff: 'easy',
  prompt: '7 + ? = 10',
  rightAnswer: '3',
  pickedAnswer: '3',
  correct: true,
  ms: 3400,
  usedHint: false,
  isReview: false,
  speedCrit: true,
  cardName: '1-2-Kombo',
  enemyKind: 'elf_archer'
});
appendProfileLog('test_alvin', {
  type: 'question',
  ts: Date.now() - 3000,
  heroId: 'berserker',
  zone: 1,
  context: 'combat',
  subject: 'svenska',
  topic: 'Spegelbokstäver',
  diff: 'easy',
  prompt: 'Vilken bild visar ett rättvänt lilla b?',
  rightAnswer: 'b',
  pickedAnswer: 'd',
  correct: false,
  ms: 6100,
  usedHint: true,
  isReview: false,
  cardName: 'Järnslag',
  enemyKind: 'elf_archer'
});
appendProfileLog('test_alvin', {
  type: 'combat_end',
  ts: Date.now() - 1000,
  heroId: 'berserker',
  zone: 1,
  enemyKind: 'elf_archer',
  enemyName: 'Skogsalv-bågskytt',
  isBoss: false,
  result: 'win',
  turns: 3,
  hpLeft: 21,
  maxHp: 24,
  ultimatesUsed: 1,
  dmgDealt: 18,
  dmgTaken: 3,
  cardsPlayed: ['1-2-Kombo', 'Järnslag']
});
const logged = loadProfileLogs('test_alvin');
if (logged.length !== 4) throw new Error(`Expected 4 logged events, got ${logged.length}`);
const sum = summarizeProfileLogs(logged);
if (sum.totalQuestions !== 2 || sum.rightQuestions !== 1 || sum.wins !== 1 || sum.topics[0].topic !== 'Spegelbokstäver') {
  throw new Error(`Unexpected analytics summary: ${JSON.stringify(sum)}`);
}
const textRep = buildTextSummary('Alvin', logged);
const jsonRep = buildJsonExport('Alvin', logged);
const csvRep = buildCsvExport(logged);
if (!textRep.includes('Tiokamrater') || !jsonRep.includes('"profileName": "Alvin"') || !csvRep.includes('Skogsalv-bågskytt')) {
  throw new Error('Analytics export output validation failed');
}
clearProfileLogs('test_alvin');
if (loadProfileLogs('test_alvin').length !== 0) throw new Error('clearProfileLogs did not clear profile logs');

// 5. Stress-test 200 generated 4x4 Run-ormen chest puzzles (100 step_add + 100 greater)
for (let i = 0; i < 200; i++) {
  const z = ((i % 4) + 1) as 1 | 2 | 3 | 4;
  const mode = i % 2 === 0 ? 'step_add' : 'greater';
  const p = generateRuneSnakePuzzle(st.settings, z, mode);
  if (p.grid.length !== 4 || p.grid.some(row => row.length !== 4 || row.some(v => v < 1))) {
    throw new Error(`Invalid 4x4 grid in Run-ormen puzzle ${i}`);
  }
  if (p.path.length < 6 || p.path.length > 7) {
    throw new Error(`Unexpected Run-ormen path length ${p.path.length}`);
  }
  const visited = new Set<string>();
  for (let s = 0; s < p.path.length - 1; s++) {
    const cur = p.path[s];
    const nxt = p.path[s + 1];
    visited.add(`${cur.r},${cur.c}`);
    if (Math.abs(cur.r - nxt.r) + Math.abs(cur.c - nxt.c) !== 1) {
      throw new Error(`Non-adjacent step in Run-ormen path at step ${s}`);
    }
    const curVal = p.grid[cur.r][cur.c];
    const validNeighbors: { r: number; c: number }[] = [];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      if (nr < 0 || nr >= 4 || nc < 0 || nc >= 4) continue;
      if (visited.has(`${nr},${nc}`)) continue;
      const nv = p.grid[nr][nc];
      const ok = mode === 'step_add' ? nv === curVal + (p.step ?? 0) : nv > curVal;
      if (ok) validNeighbors.push({ r: nr, c: nc });
    }
    if (validNeighbors.length !== 1 || validNeighbors[0].r !== nxt.r || validNeighbors[0].c !== nxt.c) {
      throw new Error(
        `Ambiguous or broken Run-ormen (${mode}) at step ${s}: found ${validNeighbors.length} valid neighbors`
      );
    }
  }
  if (!buildRuneSnakeHint(p).includes('Du står på')) {
    throw new Error('Missing hint text in buildRuneSnakeHint');
  }
}

// 9. Verify 12 Pedagogical Achievements, Word Counting, Unlocking, Backfill & Goofy SVG Panels
if (ACHIEVEMENTS.length !== 12) {
  throw new Error(`Expected 12 pedagogical achievements, got ${ACHIEVEMENTS.length}`);
}
for (const def of ACHIEVEMENTS) {
  const svg = buildAchievementSvg(def.id);
  const panel = renderAchievementComicPanel(def.id);
  if (!svg.includes('<svg') || !svg.includes('</svg>')) {
    throw new Error(`Missing SVG markup for achievement ${def.id}`);
  }
  if (!panel.includes(def.title) || !panel.includes(def.sfxWord)) {
    throw new Error(`Missing title/SFX in rendered panel for achievement ${def.id}`);
  }
}
if (countReadableWords('En galt har 14 äpplen och 3 svampar!') !== 6) {
  throw new Error('Unexpected Swedish word count in countReadableWords');
}
if (countReadableWords('<svg><text>ignored</text></svg> Läs detta nu') !== 3) {
  throw new Error('countReadableWords should ignore embedded SVG tags');
}
const achTest = emptyAchievementProgress();
for (let i = 0; i < 25; i++) {
  recordQuestionForAchievements(
    achTest,
    {
      subject: 'svenska',
      topic: 'Läsa & förstå',
      prompt: 'Det var en gång en mycket modig magiker som läste långa trollformler i skogen varje dag.',
      choices: ['Ja', 'Nej'],
      answer: 'Ja',
      isReview: i < 10
    },
    true,
    { speedCrit: i < 10 }
  );
}
if (!achTest.unlocked.includes('words_200') || !achTest.unlocked.includes('speed_crit_10') || !achTest.unlocked.includes('review_10')) {
  throw new Error(`Expected words_200, speed_crit_10, review_10 to unlock, got: ${achTest.unlocked.join(', ')}`);
}
for (let i = 0; i < 5; i++) {
  recordRuneSnakeSolvedForAchievements(achTest, 'Öka med +2');
}
if (!achTest.unlocked.includes('rune_snake_5')) {
  throw new Error('Expected rune_snake_5 to unlock after 5 Run-ormen chests');
}
const backfilled = backfillAchievementsFromHistory(
  undefined,
  { matteRight: 55, matteTotal: 60, svRight: 30, svTotal: 35, missedExamples: [] },
  []
);
if (!backfilled.unlocked.includes('math_50') || !backfilled.unlocked.includes('words_200')) {
  throw new Error(`Backfill should unlock math_50 and words_200, got: ${backfilled.unlocked.join(', ')}`);
}

// 10. Verify Gold Economy Rebalance, Tiered Shop Upgrades & Runsmide Card Forge
const amuletItem = SHOP_CATALOG.find(i => i.id === 'shop_amulet')!;
const forgeItem = SHOP_CATALOG.find(i => i.id === 'shop_forge')!;
if (getShopItemPrice(amuletItem, 1, []) !== 26 || getShopItemPrice(amuletItem, 1, ['shop_amulet']) !== 42) {
  throw new Error('Tiered amulet pricing or legacy boughtShopIds compatibility failed');
}
if (getShopItemBoughtCount('shop_amulet', ['shop_amulet', 'shop_amulet#2']) !== 2) {
  throw new Error('Expected legacy + tiered amulet count to equal 2');
}
if (!isShopItemMaxed(forgeItem, ['shop_forge#1', 'shop_forge#2', 'shop_forge#3', 'shop_forge#4'])) {
  throw new Error('Expected shop_forge to max out at 4 ranks');
}
const sampleCard = { ...STARTER_DECK[0] };
const origDmg = sampleCard.dmg;
applyCardForgeUpgrade(sampleCard);
if (sampleCard.dmg !== origDmg + 2 || !sampleCard.name.endsWith(' +')) {
  throw new Error(`Unexpected forged card result: ${sampleCard.name} dmg=${sampleCard.dmg}`);
}

// 11. Verify 6 Kraftrunor, 2-choice distinctness, legacy rune backfill & Run-cirkel SVG
if (ALL_RUNE_KINDS.length !== 6) {
  throw new Error(`Expected 6 Kraftrunor, got ${ALL_RUNE_KINDS.length}`);
}
for (const rk of ALL_RUNE_KINDS) {
  if (!renderRuneStoneSvg(rk, 32).includes('<svg')) {
    throw new Error(`Missing SVG icon for rune ${rk}`);
  }
}
for (let i = 0; i < 30; i++) {
  const [r1, r2] = rollRuneChoices(['fire', 'shield']);
  if (r1 === r2) throw new Error(`rollRuneChoices returned duplicate rune ${r1}`);
}
const legacyRunes = normalizeCollectedRunes(undefined, 3);
if (legacyRunes.length !== 3) {
  throw new Error(`Expected legacy rune count 3 to backfill 3 Kraftrunor, got ${legacyRunes.length}`);
}
const summary = summarizeActiveRunePowers(['fire', 'fire', 'shield']);
if (summary.length !== 2 || summary[0].bonusText !== '+2 Skada' || summary[1].bonusText !== '+3 Startsköld') {
  throw new Error(`Unexpected rune summary: ${JSON.stringify(summary)}`);
}
const altarHtml = renderRuneCircleAltar(['fire', 'shield', 'bolt', 'life', 'shadow'], 2);
if (!altarHtml.includes('Bossport upplåst!') || !altarHtml.includes('<svg')) {
  throw new Error('Expected full 5/5 Run-cirkel altar SVG with Bossport upplåst!');
}

// 12. Verify Light God Form 2: SUPERNOVA & comic speech bubble quote
if (LIGHT_GOD_BOSS.hp !== 56 || LIGHT_GOD_PHASE2.hp !== 72 || LIGHT_GOD_PHASE2.moves.length !== 4) {
  throw new Error('Unexpected Light God Form 1 / Form 2 stats or moveset');
}
if (LIGHT_GOD_PHASE2.speech !== "THIS ISN'T EVEN MY FINAL FORM!") {
  throw new Error(`Unexpected Light God Form 2 speech: ${LIGHT_GOD_PHASE2.speech}`);
}

// 13. Verify 2-tier Boss Comic unlocks for ALL 7 bosses (1st win = SVG Sketch, 2nd win = Painted Gold + toggle)
for (const bossKind of ['giant_boar', 'boss_sylvana', 'giant_slime', 'boss_root_king', 'shadow_team', 'boss_aurelion', 'light_god'] as const) {
  const comicTier1 = renderBossVictoryComicPanel(bossKind, true, { defeatCount: 1 });
  const comicTier2 = renderBossVictoryComicPanel(bossKind, true, { defeatCount: 2 });
  const comicTier2Svg = renderBossVictoryComicPanel(bossKind, true, { defeatCount: 2, preferEdition: 'svg' });
  if (!comicTier1.includes('<svg') || comicTier1.includes('comic-art-img')) {
    throw new Error(`Expected 1st defeat comic for ${bossKind} to render classic SVG Sketch edition`);
  }
  if (!comicTier2.includes('comic-art-img') || !comicTier2.includes('GULD-UTGÅVA')) {
    throw new Error(`Expected 2nd defeat comic for ${bossKind} to unlock Painted Gold Edition`);
  }
  if (!comicTier2Svg.includes('<svg') || !comicTier2Svg.includes('Visa Guld')) {
    throw new Error(`Expected toggled 2nd defeat comic for ${bossKind} to show Sketch view with toggle back to Gold`);
  }
}

// 14. Verify categorized Adult Settings UI & readAloud master disable switch
if (!DEFAULT_SETTINGS.readAloud) {
  throw new Error('Expected DEFAULT_SETTINGS.readAloud to default to true');
}
const settingsTestState = createInitialState();
const settingsOnHtml = renderAdultSettingsPanel(settingsTestState, false);
for (const catTitle of [
  'Matematik: Tal & Räkning',
  'Matematik: Klockan & Dubbelt/Hälften',
  'Svenska & Läsning',
  'Röst, Ljud & Uppläsning',
  'Spelkänsla & Tempo'
]) {
  if (!settingsOnHtml.includes(catTitle)) {
    throw new Error(`Missing Adult Settings category: ${catTitle}`);
  }
}
settingsTestState.settings.readAloud = false;
settingsTestState.settings.autoRead = false;
const settingsOffHtml = renderAdultSettingsPanel(settingsTestState, true);
if (!settingsOffHtml.includes('Uppläsning helt av') || !settingsOffHtml.includes('is-disabled')) {
  throw new Error('Expected readAloud=false to disable autoRead and display "Uppläsning helt av"');
}

console.log('Zone 1-4 Complete Campaign + Light God Form 2 + 2-Tier Comics + Categorized Settings & ReadAloud + Elves & 7 Bosses + 12 Achievements + Economy & Runsmide + Kraftrunor & Run-cirkel + 200 Run-ormen PASSED!');
console.log('Topics:', topics);
console.log(`Story math: ${storyCount}, Clocks: ${clockCount}, Runtavla hints: ${hintCount}, Mirror letters: ${mirrorCount}, Swedish bank: ${SV_READING.length + SV_SPELLING.length + SV_OPPOSITES.length}`);

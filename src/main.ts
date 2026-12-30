import './styles/main.css';
import { SFX, speakSv, stopSpeaking } from './audio/sfx';
import {
  applyCardForgeUpgrade,
  artUrl,
  cardElement,
  getBossTemplate,
  getChestGoldReward,
  getChoiceScenarios,
  getEnemyTemplates,
  getHeroDef,
  getShopItemBoughtCount,
  getShopItemPrice,
  getStartGoldForZone,
  getTrapGoldReward,
  getZoneDeckForHero,
  getZoneEnvironments,
  getZoneMeta,
  isShopItemMaxed,
  LIGHT_GOD_PHASE2,
  normalizeHeroId,
  READY_OPTIONAL_ART,
  SHOP_CATALOG
} from './game/data';
import { canStepTo, createZoneMap, drawHand } from './game/map';
import {
  appendProfileLog,
  buildCsvExport,
  buildJsonExport,
  buildTextSummary,
  clearProfileLogs,
  deleteProfileLogs,
  loadProfileLogs
} from './game/analytics';
import {
  createInitialState,
  createOrLoadPlayerProfile,
  deletePlayerProfile,
  exportProfileCode,
  getActiveProfile,
  importProfileCode,
  loadProfileIntoState,
  loadProfiles,
  persistProfileState,
  setActiveProfileId
} from './game/state';
import {
  recordQuestionForAchievements,
  recordRuneSnakeSolvedForAchievements,
  type AchievementDef
} from './game/achievements';
import { countHeroRune, getHeroRunes, isRuneKind, rollRuneChoices, RUNE_DEFS } from './game/runes';
import { nextQuestion } from './pedagogy/engine';
import { pickOne } from './pedagogy/rng';
import { generateRuneSnakePuzzle } from './pedagogy/runeSnake';
import type { AdultSettings, CombatVfx, EnemyKind, EnemyMove, EnemyTemplate, MapTile, Question, RuneKind, ZoneId } from './types';
import { renderApp } from './ui/render';

const root = document.getElementById('app')!;
const state = createInitialState();
let timerHandle: number | null = null;
let lastEnvId = '';
let exportedCode = '';
let exportedLogText = '';

function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function syncBackgroundTile(zone: ZoneId): void {
  if (!READY_OPTIONAL_ART.bgTile) return;
  document.body.classList.add('has-bg-tile');
  document.body.style.setProperty('--bg-tile-url', `url("${artUrl(getZoneMeta(zone).bgArt)}")`);
}

syncBackgroundTile(state.zone);

function activeProfileId(): string | null {
  return getActiveProfile()?.id ?? null;
}

function ensureProfileBeforePlay(): string {
  const input = document.getElementById('new-profile-name') as HTMLInputElement | null;
  const typed = input?.value.trim() ?? '';
  if (typed) {
    const { profile } = createOrLoadPlayerProfile(typed, state.settings);
    return profile.id;
  }
  const existing = getActiveProfile();
  if (existing) return existing.id;
  const { profile } = createOrLoadPlayerProfile('Äventyrare', state.settings);
  return profile.id;
}

function pickRandomEnvId(isBoss = false): string {
  if (isBoss) return getZoneMeta(state.zone).bossEnvId;
  const envs = getZoneEnvironments(state.zone);
  const candidates = envs.filter(e => e.id !== lastEnvId);
  const chosen = pickOne(candidates.length ? candidates : envs);
  lastEnvId = chosen.id;
  return chosen.id;
}

function clearBossTimer(): void {
  if (timerHandle !== null) {
    window.clearInterval(timerHandle);
    timerHandle = null;
  }
}

function currentEnemyMove(): EnemyMove | undefined {
  if (!state.combat) return undefined;
  const e = state.combat.enemy;
  return e.moves[e.moveIdx % e.moves.length];
}

function render(): void {
  const profiles = loadProfiles();
  const activeProfile = getActiveProfile();
  const profileLogs = state.showParentModal ? loadProfileLogs(activeProfile?.id) : [];
  renderApp(root, state, { profiles, activeProfile, exportedCode, exportedLogText, profileLogs }, currentEnemyMove());
}

function showToast(msg: string): void {
  state.toast = msg;
  render();
  window.setTimeout(() => {
    if (state.toast === msg) {
      state.toast = null;
      render();
    }
  }, 3000);
}

let achievementTimerHandle: number | null = null;

function celebrateAchievements(unlocked: AchievementDef[]): void {
  if (!unlocked.length) return;
  const first = unlocked[0];
  state.achievementBanner = {
    id: first.id,
    title: first.title,
    subtitle: first.requirementText,
    sfxWord: first.sfxWord
  };
  window.setTimeout(() => SFX.achievement(), 260);
  if (achievementTimerHandle !== null) {
    window.clearTimeout(achievementTimerHandle);
  }
  achievementTimerHandle = window.setTimeout(() => {
    if (state.achievementBanner?.id === first.id) {
      state.achievementBanner = null;
      render();
    }
    achievementTimerHandle = null;
  }, 5800);
}

function recordAnswer(
  q: Question,
  correct: boolean,
  options: { speedCrit?: boolean; extraText?: string } = {}
): void {
  if (q.subject === 'matte') {
    state.stats.matteTotal++;
    if (correct) state.stats.matteRight++;
  } else {
    state.stats.svTotal++;
    if (correct) state.stats.svRight++;
  }
  if (!correct) {
    if (!state.reviewQueue.some(r => r.prompt === q.prompt)) {
      state.reviewQueue.push({ ...q });
    }
    if (state.stats.missedExamples.length < 12) {
      state.stats.missedExamples.unshift(`${q.prompt} (Rätt: ${q.answer})`);
    }
  }
  const newlyUnlocked = recordQuestionForAchievements(state.achievements, q, correct, options);
  persistProfileState(activeProfileId(), state);
  celebrateAchievements(newlyUnlocked);
}

function startNewGame(zoneOverride?: ZoneId, carrySavedHero = false): void {
  clearBossTimer();
  const profileId = ensureProfileBeforePlay();
  const active = getActiveProfile();
  const zone: ZoneId = zoneOverride ?? state.zone;
  const heroId = state.selectedHeroId;
  const heroDef = getHeroDef(heroId);
  state.zone = zone;
  syncBackgroundTile(zone);
  SFX.enabled = state.settings.sound;
  SFX.rune();

  const savedHero = active?.savedHero && active.savedHero.heroId === heroId ? active.savedHero : null;
  const minStage = zone === 4 ? 3 : zone === 3 ? 2 : zone === 2 ? 1 : 0;
  const baseMaxHp = heroDef.zoneStartMaxHp[zone];
  const startGold = getStartGoldForZone(zone);
  state.shopForgePicking = false;

  if (zone > 1 && savedHero && (carrySavedHero || savedHero.stage >= minStage)) {
    const nextMaxHp = Math.max(baseMaxHp, savedHero.maxHp);
    state.hero = {
      ...savedHero,
      heroId,
      deck: savedHero.deck.map(c => ({ ...c })),
      boughtShopIds: [...savedHero.boughtShopIds],
      stage: Math.max(minStage, savedHero.stage),
      maxHp: nextMaxHp,
      hp: nextMaxHp,
      runes: 0,
      collectedRunes: [],
      pos: { r: 0, c: 0 }
    };
  } else {
    state.hero = {
      heroId,
      hp: baseMaxHp,
      maxHp: baseMaxHp,
      gold: startGold,
      runes: 0,
      collectedRunes: [],
      stage: minStage,
      bonusDmg: 0,
      magicCharge: 0,
      deck: getZoneDeckForHero(heroId, zone),
      boughtShopIds: [],
      pos: { r: 0, c: 0 }
    };
  }

  state.map = createZoneMap(zone);
  state.activeTile = null;
  state.combat = null;
  state.eventData = null;
  state.screen = 'map';
  appendProfileLog(profileId, { type: 'run_start', ts: Date.now(), heroId, zone });
  persistProfileState(profileId, state, { saveActiveRun: true });
  render();
}

function advanceToZone(targetZone: 2 | 3 | 4): void {
  clearBossTimer();
  const profileId = ensureProfileBeforePlay();
  const active = getActiveProfile();
  state.zone = targetZone;
  syncBackgroundTile(targetZone);
  SFX.enabled = state.settings.sound;
  SFX.rune();

  // Carry over deck, gold, passives and stage from current victory OR permanently saved campaign hero
  if (state.hero.deck.length === 0 && active?.savedHero && active.savedHero.heroId === state.selectedHeroId) {
    state.hero = {
      ...active.savedHero,
      deck: active.savedHero.deck.map(c => ({ ...c })),
      boughtShopIds: [...active.savedHero.boughtShopIds],
      pos: { r: 0, c: 0 }
    };
  } else if (state.hero.deck.length === 0) {
    const heroId = state.selectedHeroId;
    state.hero.heroId = heroId;
    state.hero.deck = getZoneDeckForHero(heroId, targetZone);
  }
  const heroId = normalizeHeroId(state.hero.heroId);
  const heroDef = getHeroDef(heroId);
  const minStage = targetZone === 4 ? 3 : targetZone === 3 ? 2 : 1;
  const minMaxHp = heroDef.zoneStartMaxHp[targetZone];
  state.hero.heroId = heroId;
  state.selectedHeroId = heroId;
  state.hero.stage = Math.max(minStage, state.hero.stage);
  state.hero.maxHp = Math.max(minMaxHp, state.hero.maxHp);
  state.hero.hp = state.hero.maxHp;
  state.hero.runes = 0;
  state.hero.collectedRunes = [];
  state.hero.pos = { r: 0, c: 0 };

  state.map = createZoneMap(targetZone);
  state.activeTile = null;
  state.combat = null;
  state.eventData = null;
  state.screen = 'map';
  appendProfileLog(profileId, { type: 'run_start', ts: Date.now(), heroId, zone: targetZone });
  persistProfileState(profileId, state, {
    saveActiveRun: true,
    unlockZone: targetZone,
    saveCampaignHero: true
  });
  render();
}

function continueSavedGame(): void {
  clearBossTimer();
  const active = getActiveProfile();
  if (!active || !active.activeRun) {
    startNewGame();
    return;
  }
  // Keep any settings the adult just toggled on the setup screen
  persistProfileState(active.id, state);
  const refreshed = getActiveProfile();
  if (!refreshed || !refreshed.activeRun) {
    startNewGame();
    return;
  }
  SFX.enabled = state.settings.sound;
  SFX.click();
  loadProfileIntoState(state, refreshed, true);
  syncBackgroundTile(state.zone);
  render();
}

function handleTileClick(r: number, c: number): void {
  const tile = state.map[r][c];
  if (!canStepTo(state, tile)) return;
  SFX.click();

  if (tile.type === 'boss' && state.hero.runes < 5) {
    const boss = getBossTemplate(state.zone, tile.enemyIdx);
    SFX.wrong();
    showToast(`Runporten är låst! Samla ${5 - state.hero.runes} röda runstenar till för att väcka ${boss.name}.`);
    return;
  }

  state.hero.pos = { r, c };
  tile.visited = true;
  state.activeTile = tile;
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });

  if (tile.type === 'camp') {
    if (state.hero.hp < state.hero.maxHp) {
      state.hero.hp = state.hero.maxHp;
      SFX.heal();
      persistProfileState(activeProfileId(), state, { saveActiveRun: true });
      showToast('Du vilade vid lägerelden och fick full HP!');
    } else {
      showToast('Lägret är lugnt. Välj ett kort att utforska!');
    }
    render();
    return;
  }

  if (tile.type === 'shop') {
    state.shopForgePicking = false;
    state.screen = 'shop';
    render();
    return;
  }

  if (tile.cleared) {
    render();
    return;
  }

  if (tile.type === 'enemy') {
    const enemies = getEnemyTemplates(state.zone);
    startCombat(enemies[tile.enemyIdx % enemies.length], tile);
  } else if (tile.type === 'boss') {
    startCombat(getBossTemplate(state.zone, tile.enemyIdx), tile);
  } else if (tile.type === 'trap') {
    startEvent('trap', tile);
  } else if (tile.type === 'chest') {
    startEvent('chest', tile);
  } else if (tile.type === 'choice') {
    startChoiceEvent(tile);
  }
}

let lastChoiceId = '';

function startChoiceEvent(tile: MapTile): void {
  const scenarios = getChoiceScenarios(state.zone);
  const pool = scenarios.filter(s => s.id !== lastChoiceId);
  const scenario = pickOne(pool.length ? pool : scenarios);
  lastChoiceId = scenario.id;
  state.eventData = {
    kind: 'choice',
    tile,
    envId: pickRandomEnvId(false),
    scenario,
    chosenOption: null,
    showHint: false,
    resolved: false,
    won: false,
    picked: null
  };
  state.screen = 'event';
  render();
}

function pickChoiceOption(optId: 'brave' | 'safe'): void {
  const ev = state.eventData;
  if (!ev || ev.kind !== 'choice' || !ev.scenario || ev.chosenOption) return;
  const opt = ev.scenario.options.find(o => o.id === optId);
  if (!opt) return;
  if (opt.goldCost > 0 && state.hero.gold < opt.goldCost) {
    SFX.wrong();
    showToast(`Du behöver ${opt.goldCost} guld för det modiga valet! Prova det trygga valet i stället.`);
    return;
  }
  SFX.click();
  ev.chosenOption = opt;
  ev.question = nextQuestion(state, opt.subject, opt.diff, true);
  ev.questionShownAt = Date.now();
  ev.showHint = false;
  render();
  if (state.settings.readAloud && state.settings.autoRead) speakSv(ev.question.prompt);
}

function startEvent(kind: 'trap' | 'chest', tile: MapTile): void {
  if (kind === 'chest') {
    const runeSnake = generateRuneSnakePuzzle(state.settings, state.zone);
    state.eventData = {
      kind: 'chest',
      tile,
      envId: pickRandomEnvId(false),
      runeSnake,
      showHint: false,
      resolved: false,
      won: false,
      picked: null
    };
    state.screen = 'event';
    render();
    if (state.settings.readAloud && state.settings.autoRead) speakSv(`${runeSnake.ruleTitle}. ${runeSnake.ruleDesc}`);
    return;
  }

  const q = nextQuestion(state, 'svenska', 'normal', true);
  state.eventData = {
    kind,
    tile,
    envId: pickRandomEnvId(false),
    question: q,
    questionShownAt: Date.now(),
    showHint: false,
    resolved: false,
    won: false,
    picked: null
  };
  state.screen = 'event';
  render();
  if (state.settings.readAloud && state.settings.autoRead) speakSv(q.prompt);
}

function clickRuneSnakeCell(r: number, c: number): void {
  const ev = state.eventData;
  if (!ev || ev.resolved || !ev.runeSnake || !ev.tile) return;
  const snake = ev.runeSnake;
  const head = snake.path[snake.progress];
  const next = snake.path[snake.progress + 1];
  if (!head || !next) return;

  // Ignore clicks on already-lit snake body cells
  for (let i = 0; i <= snake.progress; i++) {
    if (snake.path[i].r === r && snake.path[i].c === c) return;
  }

  // Must step orthogonally from the current snake head
  if (Math.abs(head.r - r) + Math.abs(head.c - c) !== 1) {
    SFX.click();
    showToast('Klicka på en runa precis bredvid ormens huvud (upp, ner, höger eller vänster)!');
    return;
  }

  if (r === next.r && c === next.c) {
    snake.progress++;
    snake.wrongCell = null;
    if (snake.progress >= snake.path.length - 1) {
      ev.resolved = true;
      ev.won = true;
      ev.tile.cleared = true;
      const chestGold = getChestGoldReward(state.zone);
      state.hero.gold += chestGold;
      state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 4);
      state.stats.matteTotal++;
      state.stats.matteRight++;
      const chain = snake.path.map(p => snake.grid[p.r][p.c]).join(' -> ');
      appendProfileLog(activeProfileId(), {
        type: 'question',
        ts: Date.now(),
        heroId: state.hero.heroId,
        zone: state.zone,
        context: 'chest',
        subject: 'matte',
        topic: snake.topic,
        diff: state.zone >= 3 ? 'hard' : 'normal',
        prompt: `${snake.ruleTitle} (${chain})`,
        rightAnswer: chain,
        pickedAnswer: chain,
        correct: true,
        ms: Math.max(0, Date.now() - snake.startedAt),
        usedHint: snake.showHint,
        isReview: false
      });
      appendProfileLog(activeProfileId(), {
        type: 'event_end',
        ts: Date.now(),
        heroId: state.hero.heroId,
        zone: state.zone,
        kind: 'chest',
        won: true,
        detail: `${snake.ruleTitle} (öppnade kista, ${snake.mistakes} fel)`
      });
      const unlockedAch = recordRuneSnakeSolvedForAchievements(
        state.achievements,
        `${snake.ruleTitle} ${snake.ruleDesc}`
      );
      SFX.levelUp();
      persistProfileState(activeProfileId(), state, { saveActiveRun: true });
      celebrateAchievements(unlockedAch);
      render();
      return;
    }
    SFX.runeStep(snake.progress);
    render();
    return;
  }

  // Wrong orthogonal neighbor
  snake.mistakes++;
  snake.attemptsLeft = Math.max(0, snake.attemptsLeft - 1);
  snake.wrongCell = { r, c };
  SFX.wrong();

  if (snake.attemptsLeft <= 0) {
    ev.resolved = true;
    ev.won = false;
    ev.tile.cleared = true;
    state.hero.gold += 5;
    state.stats.matteTotal++;
    const chain = snake.path.map(p => snake.grid[p.r][p.c]).join(' -> ');
    state.stats.missedExamples.unshift(`${snake.topic}: ${chain}`);
    if (state.stats.missedExamples.length > 18) state.stats.missedExamples.pop();
    appendProfileLog(activeProfileId(), {
      type: 'question',
      ts: Date.now(),
      heroId: state.hero.heroId,
      zone: state.zone,
      context: 'chest',
      subject: 'matte',
      topic: snake.topic,
      diff: state.zone >= 3 ? 'hard' : 'normal',
      prompt: `${snake.ruleTitle} (fastnade vid ${snake.grid[head.r][head.c]})`,
      rightAnswer: String(snake.grid[next.r][next.c]),
      pickedAnswer: String(snake.grid[r][c]),
      correct: false,
      ms: Math.max(0, Date.now() - snake.startedAt),
      usedHint: snake.showHint,
      isReview: false
    });
    appendProfileLog(activeProfileId(), {
      type: 'event_end',
      ts: Date.now(),
      heroId: state.hero.heroId,
      zone: state.zone,
      kind: 'chest',
      won: false,
      detail: `${snake.ruleTitle} (låset fastnade)`
    });
    persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  }
  render();
}

function answerEvent(choice: string): void {
  const ev = state.eventData;
  if (!ev || ev.resolved || !ev.question || !ev.tile) return;
  const correct = choice === ev.question.answer;
  const elapsedMs = ev.questionShownAt ? Math.max(0, Date.now() - ev.questionShownAt) : 0;
  recordAnswer(ev.question, correct, { extraText: ev.scenario?.story });
  appendProfileLog(activeProfileId(), {
    type: 'question',
    ts: Date.now(),
    heroId: state.hero.heroId,
    zone: state.zone,
    context: ev.kind ?? 'trap',
    subject: ev.question.subject,
    topic: ev.question.topic,
    diff: ev.chosenOption?.diff ?? 'normal',
    prompt: ev.question.prompt,
    rightAnswer: ev.question.answer,
    pickedAnswer: choice,
    correct,
    ms: elapsedMs,
    usedHint: Boolean(ev.showHint),
    isReview: Boolean(ev.question.isReview)
  });
  ev.resolved = true;
  ev.won = correct;
  ev.picked = choice;
  ev.tile.cleared = true;

  if (ev.kind === 'choice' && ev.chosenOption) {
    const opt = ev.chosenOption;
    if (opt.goldCost > 0) {
      state.hero.gold = Math.max(0, state.hero.gold - opt.goldCost);
    }

    if (correct) {
      const gained: string[] = [];
      const r = opt.reward;
      if (r.bonusDmg) {
        state.hero.bonusDmg += r.bonusDmg;
        gained.push(`+${r.bonusDmg} extra skada på alla attackkort`);
        SFX.levelUp();
      }
      if (r.maxHp) {
        state.hero.maxHp += r.maxHp;
        state.hero.hp += r.maxHp;
        gained.push(`+${r.maxHp} Max-HP`);
        if (!r.bonusDmg) SFX.levelUp();
      }
      if (r.fullHeal) {
        state.hero.hp = state.hero.maxHp;
        gained.push('full HP');
        if (!r.bonusDmg && !r.maxHp) SFX.heal();
      } else if (r.heal) {
        state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + r.heal);
        gained.push(`+${r.heal} HP`);
        if (!r.bonusDmg && !r.maxHp) SFX.heal();
      }
      if (r.gold) {
        state.hero.gold += r.gold;
        gained.push(`+${r.gold} guld`);
        if (!r.bonusDmg && !r.maxHp && !r.fullHeal && !r.heal) SFX.coin();
      }
      ev.resultText = `✨ Rätt svar! Du vann ${gained.join(' & ')}!`;
    } else {
      const notes: string[] = [];
      if (opt.failDamage) {
        state.hero.hp = Math.max(1, state.hero.hp - opt.failDamage);
        notes.push(`-${opt.failDamage} HP`);
        SFX.enemyHit();
      } else {
        SFX.wrong();
      }
      if (opt.failGold) {
        state.hero.gold += opt.failGold;
        notes.push(`+${opt.failGold} guld tröstpris`);
      }
      if (opt.failHeal) {
        state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + opt.failHeal);
        notes.push(`+${opt.failHeal} HP`);
      }
      const suffix = notes.length ? ` (${notes.join(', ')})` : '';
      ev.resultText = `💡 Nästan! Rätt svar var "${ev.question.answer}"${suffix}.`;
    }
    appendProfileLog(activeProfileId(), {
      type: 'event_end',
      ts: Date.now(),
      heroId: state.hero.heroId,
      zone: state.zone,
      kind: 'choice',
      won: correct,
      detail: `${ev.scenario?.title ?? 'Val'}: ${opt.title}`
    });
    persistProfileState(activeProfileId(), state, { saveActiveRun: true });
    render();
    return;
  }

  if (correct) {
    SFX.coin();
    if (ev.kind === 'trap') {
      state.hero.gold += getTrapGoldReward(state.zone);
    } else {
      state.hero.gold += getChestGoldReward(state.zone);
      state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 4);
    }
  } else {
    SFX.enemyHit();
    if (ev.kind === 'trap') {
      state.hero.hp = Math.max(1, state.hero.hp - (state.zone === 4 ? 6 : state.zone === 3 ? 5 : state.zone === 2 ? 4 : 3));
    } else {
      state.hero.gold += 5;
    }
  }
  appendProfileLog(activeProfileId(), {
    type: 'event_end',
    ts: Date.now(),
    heroId: state.hero.heroId,
    zone: state.zone,
    kind: ev.kind === 'chest' ? 'chest' : 'trap',
    won: correct,
    detail: ev.kind === 'chest' ? (correct ? 'Öppnade runkista' : 'Låset fastnade') : correct ? 'Desarmerade fälla' : 'Trampade i fälla'
  });
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  render();
}

function startCombat(template: EnemyTemplate, tile: MapTile): void {
  clearBossTimer();
  const startSkeletons = state.hero.heroId === 'plague_necro' && state.hero.stage >= 2 ? 1 : 0;
  const startsWithDodge =
    template.kind === 'elf_bladedancer' || template.kind === 'boss_aurelion' ? 1 : 0;
  const startShield = countHeroRune(state.hero, 'shield') * 3;
  const startChargeBonus = countHeroRune(state.hero, 'shadow');
  if (startChargeBonus > 0) {
    state.hero.magicCharge = Math.min(4, (state.hero.magicCharge ?? 0) + startChargeBonus);
  }
  const runeStartNotes: string[] = [];
  if (startShield > 0) runeStartNotes.push(`Sköldruna gav +${startShield} Sköld`);
  if (startChargeBonus > 0) {
    const chWord =
      state.hero.heroId === 'plague_necro'
        ? 'Benkraft'
        : state.hero.heroId === 'berserker'
          ? 'Vrede'
          : 'Magiladdning';
    runeStartNotes.push(`Skuggruna gav +${startChargeBonus} ${chWord}`);
  }
  const runeLogSuffix = runeStartNotes.length ? ` (${runeStartNotes.join(' • ')}!)` : '';

  state.combat = {
    tile,
    envId: pickRandomEnvId(template.isBoss),
    enemy: {
      ...template,
      maxHp: template.hp,
      shield: 0,
      dodge: startsWithDodge,
      enraged: false,
      sunBarrier: template.trait === 'sun_barrier',
      moveIdx: 0,
      form: 1
    },
    heroShield: startShield,
    heroCounter: 0,
    heroPoison: 0,
    skeletons: startSkeletons,
    enemyRot: 0,
    lockedCardIdx: null,
    stickyPenalty: 0,
    combo: 0,
    turn: 1,
    hand: drawHand(state.hero.deck, 3),
    phase: 'choose_card',
    bossSpeech: undefined,
    selectedCard: null,
    multiHitStep: 0,
    multiHitTotal: 1,
    multiHitDmgSoFar: 0,
    rageFlash: false,
    question: null,
    questionShownAt: 0,
    showHint: false,
    feedback: null,
    log:
      (template.isBoss
        ? `${template.name} vrålar och skakar marken! Använd dina kort smart!`
        : state.hero.heroId === 'plague_necro'
          ? startSkeletons > 0
            ? `${template.name} blockerar vägen! Ditt Pestskelett klapprar fram redo för strid!`
            : `${template.name} blockerar vägen! Kalla fram Pestskelett och sprid Röta!`
          : state.hero.heroId === 'berserker'
            ? `${template.name} blockerar vägen! Slå hårt, kontra med Mot-smäll eller ladda Vrede genom att ta smällar!`
            : `${template.name} blockerar vägen! Kolla fiendens knep och kort innan du väljer.`) + runeLogSuffix,
    heroAnim: '',
    enemyAnim: '',
    heroFloat: '',
    enemyFloat: '',
    vfx: '',
    vfxSeq: 0,
    arenaShake: false,
    chargeProgress: 0,
    chargeGoal: 2,
    chargeTimeLeft: 15,
    ultimatesUsed: 0,
    dmgDealt: 0,
    dmgTaken: 0,
    cardsPlayed: []
  };
  state.screen = 'combat';
  render();
}

function checkEnemyMidFightTraits(): void {
  const cb = state.combat;
  if (!cb || cb.enemy.hp <= 0 || cb.enemy.enraged) return;
  if (cb.enemy.hp > Math.ceil(cb.enemy.maxHp / 2)) return;

  if (cb.enemy.trait === 'boar_enrage') {
    cb.enemy.enraged = true;
    const msg = ' VILDSVINS-ILSKA! Fienden rasar (+2 skada på attacker)!';
    cb.log += msg;
    if (cb.feedback) cb.feedback.text += msg;
  } else if (cb.enemy.trait === 'slime_split') {
    cb.enemy.enraged = true;
    cb.enemy.shield += 6;
    const msg = ' SLEM-KLYVNING! Giant Slime skapar +6 slemsköld (Eld smälter den)!';
    cb.log += msg;
    if (cb.feedback) cb.feedback.text += msg;
  }
}

function triggerVfx(vfx: CombatVfx, shake = false): void {
  const cb = state.combat;
  if (!cb) return;
  cb.vfx = vfx;
  cb.vfxSeq++;
  cb.arenaShake = shake;
}

function clearAnimsSoon(durationMs = 760): void {
  const seq = state.combat?.vfxSeq ?? 0;
  window.setTimeout(() => {
    if (!state.combat) return;
    if (state.combat.vfxSeq !== seq) return;
    state.combat.heroAnim = '';
    state.combat.enemyAnim = '';
    state.combat.heroFloat = '';
    state.combat.enemyFloat = '';
    state.combat.vfx = '';
    state.combat.arenaShake = false;
  }, durationMs);
}

function unleashUltimate(): void {
  const cb = state.combat;
  if (!cb || cb.phase !== 'choose_card' || state.hero.magicCharge < 4) return;
  state.hero.magicCharge = 0;
  cb.rageFlash = false;
  // Ultimates always break Dodge & Sun Barrier!
  cb.enemy.dodge = 0;
  cb.enemy.sunBarrier = false;

  let ultDealt = 0;

  if (state.hero.heroId === 'plague_necro') {
    cb.skeletons = 3;
    const skelDmg = state.hero.stage >= 3 ? 3 : 2;
    const dmg = 3 * skelDmg + 6 + state.hero.bonusDmg;
    ultDealt = dmg;
    cb.enemy.hp = Math.max(0, cb.enemy.hp - dmg);
    cb.enemyRot += 3;
    cb.heroAnim = 'anim-necro-summon';
    cb.enemyAnim = 'anim-shake-flurry';
    cb.heroFloat = '3 PESTSKELETT! 🦴';
    cb.enemyFloat = `-${dmg} PESTARMÉ! +3 RÖTA!`;
    triggerVfx('ultimate_necro', true);
    SFX.ultimateNecro();
    cb.log = `FULL BENKRAFT: PESTARMÉ! 3 Pestskelett stormar fram, slår genom rustning för ${dmg} skada och sprider +3 Röta!`;
  } else if (state.hero.heroId === 'berserker') {
    const dmg = 14 + state.hero.stage * 2 + state.hero.bonusDmg;
    ultDealt = dmg;
    const healAmt = state.hero.stage >= 4 ? 6 : 4;
    const shatteredShield = cb.enemy.shield > 0;
    cb.enemy.shield = 0;
    cb.enemy.hp = Math.max(0, cb.enemy.hp - dmg);
    state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + healAmt);
    cb.heroAnim = 'anim-berserker-flurry';
    cb.enemyAnim = 'anim-shake-flurry';
    cb.heroFloat = `+${healAmt} ❤️ BESTVRÅL!`;
    cb.enemyFloat = `-${dmg} KROSSAD!`;
    triggerVfx('ultimate_berserker', true);
    SFX.ultimateBerserker();
    cb.log = `FULL VREDE: BESTVRÅL! ${shatteredShield ? 'Krossar fiendens sköld med en serie snabba slag' : 'Stormar in med en rasande serie slag'} för ${dmg} skada och läker +${healAmt} HP!`;
  } else {
    const dmg = 12 + state.hero.stage * 2 + state.hero.bonusDmg;
    ultDealt = dmg;
    cb.enemy.hp = Math.max(0, cb.enemy.hp - dmg);
    cb.heroShield += 3;
    cb.heroAnim = 'anim-lunge-right';
    cb.enemyAnim = 'anim-shake';
    cb.heroFloat = '+3 🛡️';
    cb.enemyFloat = `-${dmg} BLODSTORM!`;
    triggerVfx('ultimate', true);
    SFX.ultimate();
    cb.log = `FÖRBJUDEN SUPERMAGI! Blodstorm slår rakt genom rustning för ${dmg} skada och ger +3 Sköld!`;
  }

  cb.ultimatesUsed++;
  cb.dmgDealt += ultDealt;
  appendProfileLog(activeProfileId(), {
    type: 'ultimate',
    ts: Date.now(),
    heroId: state.hero.heroId,
    zone: state.zone,
    enemyKind: cb.enemy.kind,
    dmg: ultDealt
  });

  checkEnemyMidFightTraits();
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  render();
  clearAnimsSoon(1120);

  if (cb.enemy.hp <= 0) {
    cb.phase = 'feedback';
    cb.feedback = { correct: true, rightAnswer: '', text: cb.log };
    render();
    window.setTimeout(() => {
      if (state.combat) finishCombatWin();
    }, 1180);
  }
}

function selectCard(cardIdx: number): void {
  const cb = state.combat;
  if (!cb || cb.phase !== 'choose_card') return;
  if (cb.lockedCardIdx === cardIdx) {
    SFX.wrong();
    showToast('Det kortet är låst denna tur! Välj ett av dina andra kort.');
    return;
  }
  SFX.click();
  cb.bossSpeech = undefined;
  const card = cb.hand[cardIdx];
  cb.selectedCard = card;
  cb.multiHitTotal = card.hits && card.hits > 1 ? card.hits : 1;
  cb.multiHitStep = 1;
  cb.multiHitDmgSoFar = 0;
  cb.rageFlash = false;
  cb.question = nextQuestion(state, card.subject, card.diff, true);
  cb.questionShownAt = Date.now();
  cb.showHint = false;
  cb.phase = 'question';
  render();
  if (state.settings.readAloud && state.settings.autoRead) speakSv(cb.question.prompt);
}

function startChargeQuestion(): void {
  const cb = state.combat;
  if (!cb) return;
  clearBossTimer();
  cb.question = nextQuestion(state, 'mix', 'easy', false);
  cb.questionShownAt = Date.now();
  cb.showHint = false;
  cb.phase = 'charge_question';
  cb.chargeTimeLeft = 15;
  render();
  if (state.settings.readAloud && state.settings.autoRead) speakSv(cb.question.prompt);

  if (state.settings.bossTimer) {
    timerHandle = window.setInterval(() => {
      if (!state.combat || state.combat.phase !== 'charge_question') {
        clearBossTimer();
        return;
      }
      state.combat.chargeTimeLeft--;
      const bar = document.getElementById('charge-timer-text');
      const fill = document.getElementById('charge-timer-fill');
      if (bar) bar.textContent = `${state.combat.chargeTimeLeft}s`;
      if (fill) fill.style.width = `${Math.max(0, (state.combat.chargeTimeLeft / 15) * 100)}%`;

      if (state.combat.chargeTimeLeft <= 0) {
        clearBossTimer();
        SFX.wrong();
        const move = currentEnemyMove();
        const chargeDmg = move?.val ?? 10;
        const chargeName = move?.name ?? 'SUPERATTACK!';
        state.combat.log = `Tiden tog slut! ${state.combat.enemy.name} slår till med ${chargeName}!`;
        applyEnemyAttack(chargeDmg, chargeName);
      }
    }, 1000);
  }
}

function triggerLightGodSecondForm(): void {
  const cb = state.combat;
  if (!cb) return;
  clearBossTimer();

  cb.enemy.form = 2;
  cb.enemy.name = LIGHT_GOD_PHASE2.name;
  cb.enemy.maxHp = LIGHT_GOD_PHASE2.hp;
  cb.enemy.hp = LIGHT_GOD_PHASE2.hp;
  cb.enemy.shield = LIGHT_GOD_PHASE2.startShield;
  cb.enemy.sunBarrier = true;
  cb.enemy.enraged = true;
  cb.enemy.moves = LIGHT_GOD_PHASE2.moves.map(m => ({ ...m }));
  cb.enemy.moveIdx = 0;
  cb.enemy.traitLabel = LIGHT_GOD_PHASE2.traitLabel;
  cb.enemyRot = 0;
  cb.lockedCardIdx = null;
  cb.selectedCard = null;
  cb.multiHitStep = 0;
  cb.multiHitTotal = 1;
  cb.bossSpeech = LIGHT_GOD_PHASE2.speech;

  const healAmt = Math.min(LIGHT_GOD_PHASE2.heroHealBonus, state.hero.maxHp - state.hero.hp);
  state.hero.hp += healAmt;
  state.hero.magicCharge = Math.min(4, (state.hero.magicCharge ?? 0) + 1);
  const chargeWord =
    state.hero.heroId === 'plague_necro'
      ? '+1 Benkraft'
      : state.hero.heroId === 'berserker'
        ? '+1 Vrede'
        : '+1 Magiladdning';

  cb.heroFloat = healAmt > 0 ? `+${healAmt} HP & ${chargeWord}!` : `${chargeWord}!`;
  cb.enemyFloat = '☀️ FORM 2: SUPERNOVA!';
  cb.enemyAnim = 'anim-boss-ascend';
  cb.heroAnim = 'anim-heal';
  triggerVfx('boss_supernova', true);
  SFX.bossTransform();

  cb.phase = 'boss_transform';
  cb.feedback = null;
  cb.log = `Ljusguden spränger templet i bländande guld! Form 2: ${LIGHT_GOD_PHASE2.name} (${LIGHT_GOD_PHASE2.hp} HP & +${LIGHT_GOD_PHASE2.startShield} Sköld) vaknar! Du hämtar andan (${healAmt > 0 ? `+${healAmt} HP & ` : ''}${chargeWord})!`;
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  render();
  clearAnimsSoon(1250);
}

function continueLightGodPhase2(): void {
  const cb = state.combat;
  if (!cb || cb.phase !== 'boss_transform') return;
  cb.hand = drawHand(state.hero.deck, 3);
  cb.phase = 'choose_card';
  cb.feedback = null;
  SFX.click();
  render();
}

function finishCombatWin(): void {
  clearBossTimer();
  const cb = state.combat!;
  if (cb.enemy.trait === 'light_god_phases' && (cb.enemy.form ?? 1) < 2) {
    triggerLightGodSecondForm();
    return;
  }
  appendProfileLog(activeProfileId(), {
    type: 'combat_end',
    ts: Date.now(),
    heroId: state.hero.heroId,
    zone: state.zone,
    enemyKind: cb.enemy.kind,
    enemyName: cb.enemy.name,
    isBoss: cb.enemy.isBoss,
    result: 'win',
    turns: cb.turn,
    hpLeft: state.hero.hp,
    maxHp: state.hero.maxHp,
    ultimatesUsed: cb.ultimatesUsed,
    dmgDealt: cb.dmgDealt,
    dmgTaken: cb.dmgTaken,
    cardsPlayed: [...cb.cardsPlayed]
  });
  cb.tile.cleared = true;
  const goldBonus = countHeroRune(state.hero, 'gold') * 4;
  const goldGain = cb.enemy.gold + goldBonus;
  state.hero.gold += goldGain;

  if (cb.enemy.isBoss) {
    SFX.bossDefeated();
    const defeatedBossKind = cb.enemy.kind;
    state.lastDefeatedBossKind = defeatedBossKind;
    state.combat = null;
    state.screen = 'victory';
    persistProfileState(activeProfileId(), state, {
      clearActiveRun: true,
      incrementBoss: true,
      unlockZone: state.zone === 1 ? 2 : state.zone === 2 ? 3 : 4,
      markZoneCleared: state.zone,
      markBossCleared: defeatedBossKind,
      saveCampaignHero: true
    });
    render();
    return;
  }

  SFX.monsterDefeated();
  const healGain = 3 + countHeroRune(state.hero, 'life') * 2;
  state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + healGain);

  const currentRunes = getHeroRunes(state.hero);
  const canCollectRune = currentRunes.length < 5;
  const runeChoices = canCollectRune ? rollRuneChoices(currentRunes) : undefined;

  cb.phase = 'win';
  cb.winReward = {
    goldGain,
    goldBonus,
    healGain,
    runeGain: canCollectRune ? 1 : 0,
    runeChoices
  };
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  render();
}

function getPendingStageUpgrade(): 1 | 2 | 3 | 4 | null {
  if (state.hero.runes < 5) return null;
  if (state.zone === 1 && state.hero.stage < 1) return 1;
  if (state.zone === 2 && state.hero.stage < 2) return 2;
  if (state.zone === 3 && state.hero.stage < 3) return 3;
  if (state.zone === 4 && state.hero.stage < 4) return 4;
  return null;
}

function pickCombatRune(kind: RuneKind): void {
  const cb = state.combat;
  if (!cb || cb.phase !== 'win' || !cb.winReward?.runeChoices || cb.winReward.pickedRune) return;
  if (!cb.winReward.runeChoices.includes(kind)) return;

  const list = getHeroRunes(state.hero);
  if (list.length < 5) {
    list.push(kind);
  }
  state.hero.collectedRunes = list;
  state.hero.runes = list.length;
  cb.winReward.pickedRune = kind;

  const def = RUNE_DEFS[kind];
  SFX.runeCollect(list.length, def.chimeFreq);

  const pendingUpgrade = getPendingStageUpgrade();
  if (pendingUpgrade !== null) {
    cb.winReward.triggersUpgrade = true;
  }

  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  render();
}

function triggerRuneStageUpgrade(): void {
  const targetStage = getPendingStageUpgrade();
  if (targetStage === null) {
    state.combat = null;
    state.screen = 'map';
    render();
    return;
  }
  const heroDef = getHeroDef(state.hero.heroId);
  state.hero.stage = targetStage;
  state.hero.maxHp += heroDef.stageHpBonus[targetStage];
  state.hero.hp = state.hero.maxHp;
  state.hero.deck.push({ ...heroDef.upgradeCards[targetStage] });
  SFX.bossDefeated();
  state.combat = null;
  state.screen = 'upgrade';
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  render();
}

function handleDefeat(): void {
  clearBossTimer();
  const cb = state.combat;
  if (cb) {
    appendProfileLog(activeProfileId(), {
      type: 'combat_end',
      ts: Date.now(),
      heroId: state.hero.heroId,
      zone: state.zone,
      enemyKind: cb.enemy.kind,
      enemyName: cb.enemy.name,
      isBoss: cb.enemy.isBoss,
      result: 'defeat',
      turns: cb.turn,
      hpLeft: 0,
      maxHp: state.hero.maxHp,
      ultimatesUsed: cb.ultimatesUsed,
      dmgDealt: cb.dmgDealt,
      dmgTaken: cb.dmgTaken,
      cardsPlayed: [...cb.cardsPlayed]
    });
  }
  SFX.wrong();
  const lostGold = Math.floor(state.hero.gold * 0.4);
  state.hero.gold = Math.max(0, state.hero.gold - lostGold);
  state.hero.hp = state.hero.maxHp;
  state.hero.pos = { r: 0, c: 0 };
  state.combat = null;
  state.eventData = { lostGold };
  state.screen = 'defeat';
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  render();
}

function tickHeroPoisonAndAdvance(lockOneCard = false): void {
  const cb = state.combat;
  if (!cb) return;
  if (cb.heroPoison > 0) {
    cb.heroPoison--;
    if (state.hero.hp > 1) {
      state.hero.hp = Math.max(1, state.hero.hp - 1);
      cb.log += ` (☣️ Gift svider: -1 HP!)`;
    }
  }
  cb.heroShield = Math.floor(cb.heroShield / 2);
  cb.heroCounter = 0;
  cb.enemy.moveIdx++;
  cb.turn++;
  cb.hand = drawHand(state.hero.deck, 3);
  cb.lockedCardIdx = lockOneCard && cb.hand.length > 1 ? Math.floor(Math.random() * cb.hand.length) : null;
  if (cb.lockedCardIdx !== null) {
    cb.log += ` 🔒 Ärkeinkvisitorn låste kortet "${cb.hand[cb.lockedCardIdx].name}" denna tur!`;
  }
  cb.phase = 'choose_card';
  render();
  clearAnimsSoon();
}

function applyEnemyAttack(
  rawDmg: number,
  moveName: string,
  inflictsPoison = 0,
  rotTickNote = '',
  locksCard = false,
  attackBonusNote = ''
): void {
  const cb = state.combat;
  if (!cb) return;
  const isBerserker = state.hero.heroId === 'berserker';
  const isNecro = state.hero.heroId === 'plague_necro';
  let dmg = rawDmg;
  let blocked = 0;
  if (cb.heroShield > 0) {
    blocked = Math.min(cb.heroShield, dmg);
    cb.heroShield -= blocked;
    dmg -= blocked;
  }

  // Pestsköld: on a heavy hit (6+ unblocked dmg), one Pestskelett leaps in front!
  let skelSacrificeNote = '';
  let skelSacrificeFloat = '';
  if (isNecro && cb.skeletons > 0 && dmg >= 6) {
    cb.skeletons--;
    const saved = Math.ceil(dmg / 2);
    dmg -= saved;
    const rotBurst = state.hero.stage >= 3 ? 3 : 2;
    cb.enemyRot += rotBurst;
    state.hero.magicCharge = Math.min(4, (state.hero.magicCharge ?? 0) + 1);
    skelSacrificeFloat = ` 🦴-${saved} +${rotBurst} RÖTA!`;
    skelSacrificeNote = ` Ett Pestskelett hoppade fram och tog ${saved} skada, exploderade i +${rotBurst} Röta och gav +1 Benkraft!`;
  }

  state.hero.hp = Math.max(0, state.hero.hp - dmg);
  cb.dmgTaken += dmg;
  cb.enemyAnim = 'anim-lunge-left';
  cb.heroAnim = '';
  cb.heroFloat = '';
  cb.enemyFloat = '';

  const isSlime = cb.enemy.kind === 'slime' || cb.enemy.kind === 'toxic_slime' || cb.enemy.kind === 'giant_slime';

  if (dmg > 0) {
    cb.heroAnim = 'anim-shake';
    let poisonNote = '';
    if (inflictsPoison > 0) {
      cb.heroPoison = Math.min(4, cb.heroPoison + inflictsPoison);
      poisonNote = isNecro
        ? ' Du blev förgiftad (☣️ Gift - använd Själ-skörd eller Lila Brygd för att bota)!'
        : isBerserker
          ? ' Du blev förgiftad (☣️ Gift - använd Stridsvrål eller Lila Brygd för att bota)!'
          : ' Du blev förgiftad (☣️ Gift - drick Lila Brygd för att bota)!';
    }

    let stickyNote = '';
    if (cb.enemy.trait === 'slime_sticky') {
      cb.stickyPenalty = 1;
      stickyNote = ' Klibbigt slem (-1 på nästa sköld)!';
    }

    let rageNote = '';
    let rageFloat = '';
    if (isBerserker && state.hero.hp > 0) {
      const rageGain = state.hero.stage >= 3 ? 2 : 1;
      state.hero.magicCharge = Math.min(4, (state.hero.magicCharge ?? 0) + rageGain);
      cb.rageFlash = true;
      rageFloat = ` +${rageGain} VREDE!`;
      rageNote =
        state.hero.magicCharge >= 4
          ? ` +${rageGain} VREDE! (Skada gör Bestkämpen starkare - BESTVRÅL REDO!)`
          : ` +${rageGain} VREDE! (Skada gör Bestkämpen starkare!)`;
    }

    cb.heroFloat = `${inflictsPoison > 0 ? `-${dmg} ❤️ ☣️` : `-${dmg} ❤️`}${rageFloat}${skelSacrificeFloat}`;
    triggerVfx(isSlime ? 'slime_splash' : 'enemy_hit', true);
    SFX.enemyHit();
    cb.log =
      (blocked > 0
        ? `${cb.enemy.name} använde ${moveName}! Din sköld stoppade ${blocked} skada (${dmg} gick igenom).`
        : `${cb.enemy.name} använde ${moveName} för ${dmg} skada!`) +
      attackBonusNote +
      skelSacrificeNote +
      stickyNote +
      poisonNote +
      rageNote +
      rotTickNote;

    // Mot-smäll (Counter) triggers right back even when hero took damage (and bypasses Dodge!)
    if (cb.heroCounter > 0 && state.hero.hp > 0) {
      const cDmg = cb.heroCounter;
      cb.heroCounter = 0;
      cb.enemy.hp = Math.max(0, cb.enemy.hp - cDmg);
      cb.enemyAnim = 'anim-shake';
      cb.enemyFloat = `-${cDmg} MOT-SMÄLL!`;
      cb.log += ` MOT-SMÄLL! Du slog direkt tillbaka för ${cDmg} skada!`;
      SFX.hit(true);
      checkEnemyMidFightTraits();

      if (cb.enemy.hp <= 0) {
        cb.phase = 'feedback';
        cb.feedback = { correct: true, rightAnswer: '', text: cb.log };
        render();
        clearAnimsSoon();
        window.setTimeout(() => {
          if (state.combat) finishCombatWin();
        }, 850);
        return;
      }
    }
  } else {
    // PERFEKT BLOCK! Counter-attack + +1 Charge/Vrede/Benkraft + blocks poison & sticky!
    const bonusCounter = cb.heroCounter;
    cb.heroCounter = 0;
    const counterDmg = 3 + state.hero.stage + bonusCounter;
    cb.enemy.hp = Math.max(0, cb.enemy.hp - counterDmg);
    state.hero.magicCharge = Math.min(4, (state.hero.magicCharge ?? 0) + 1);
    cb.enemyAnim = 'anim-shake';
    cb.heroFloat = 'PERFEKT BLOCK! 🛡️';
    cb.enemyFloat = `-${counterDmg} ${bonusCounter > 0 ? 'MOT-SMÄLL!' : 'MOTATTACK!'}`;
    triggerVfx('perfect_block', true);
    SFX.perfectBlock();
    const chargeWord = isNecro ? '+1 Benkraft' : isBerserker ? '+1 Vrede' : '+1 röd laddning';
    cb.log = `PERFEKT BLOCK! Din sköld stoppade hela ${moveName} och slog tillbaka för ${counterDmg} skada (${chargeWord})!${rotTickNote}`;
    checkEnemyMidFightTraits();

    if (cb.enemy.hp <= 0) {
      cb.phase = 'feedback';
      cb.feedback = { correct: true, rightAnswer: '', text: cb.log };
      render();
      clearAnimsSoon();
      window.setTimeout(() => {
        if (state.combat) finishCombatWin();
      }, 850);
      return;
    }
  }

  if (state.hero.hp <= 0) {
    handleDefeat();
    return;
  }

  tickHeroPoisonAndAdvance(locksCard);
}

function executeEnemyTurn(): void {
  const cb = state.combat;
  const move = currentEnemyMove();
  if (!cb || !move) return;

  // Förruttnelse / Röta tick at start of enemy turn (pierces enemy shield & Dodge!)
  let rotTickNote = '';
  if (cb.enemyRot > 0) {
    const rotDmg = cb.enemyRot;
    cb.enemy.hp = Math.max(0, cb.enemy.hp - rotDmg);
    cb.enemyRot = Math.max(0, cb.enemyRot - 1);
    let healNote = '';
    if (state.hero.heroId === 'plague_necro' && state.hero.stage >= 4 && state.hero.hp < state.hero.maxHp) {
      state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 1);
      healNote = ' Pestfursten läkte +1 HP!';
    }
    rotTickNote = ` (☣️ Röta frätte -${rotDmg} HP på ${cb.enemy.name}!${healNote})`;
    checkEnemyMidFightTraits();

    if (cb.enemy.hp <= 0) {
      cb.enemyAnim = 'anim-shake';
      cb.enemyFloat = `-${rotDmg} ☣️ RÖTA!`;
      triggerVfx('slime_splash', true);
      SFX.hit(true);
      cb.log = `FÖRRUTTNELSE! Rötan frätte bort de sista ${rotDmg} HP på ${cb.enemy.name}!${healNote}`;
      cb.phase = 'feedback';
      cb.feedback = { correct: true, rightAnswer: '', text: cb.log };
      render();
      clearAnimsSoon();
      window.setTimeout(() => {
        if (state.combat) finishCombatWin();
      }, 850);
      return;
    }
  }

  if (move.type === 'charge') {
    SFX.bossWarn();
    cb.chargeProgress = 0;
    cb.chargeGoal = 2;
    cb.log = `VARNING! ${cb.enemy.name} laddar ${move.name} Svara rätt på 2 snabba uppgifter för att avbryta!${rotTickNote}`;
    startChargeQuestion();
    return;
  }

  // Enraged boars skip shielding and charge furiously instead!
  if (move.type === 'shield' && cb.enemy.trait === 'boar_enrage' && cb.enemy.enraged) {
    const rageDmg = move.val + 3;
    applyEnemyAttack(rageDmg, 'Ilsken Rusning', 0, rotTickNote, false, ' (Vildsvins-ilska!)');
    return;
  }

  if (move.type === 'shield') {
    cb.enemy.shield += move.val;
    let extraShieldNote = '';
    if (move.grantsDodge) {
      cb.enemy.dodge = Math.min(1, cb.enemy.dodge + move.grantsDodge);
      extraShieldNote += ' & fick 💨 Undvika!';
    }
    if (cb.enemy.trait === 'sun_barrier') {
      cb.enemy.sunBarrier = true;
      extraShieldNote += ' (Solbarriär aktiv!)';
    }
    if (move.healsSelf && move.healsSelf > 0) {
      const healed = Math.min(cb.enemy.maxHp - cb.enemy.hp, move.healsSelf);
      cb.enemy.hp = Math.min(cb.enemy.maxHp, cb.enemy.hp + move.healsSelf);
      SFX.heal();
      cb.enemyFloat = move.val > 0 ? `+${move.val} 🛡️ +${healed} ❤️` : `+${healed} ❤️`;
      cb.log =
        (move.val > 0
          ? `${cb.enemy.name} spelade ${move.name} (+${move.val} Sköld och +${healed} HP)${extraShieldNote}`
          : `${cb.enemy.name} spelade ${move.name} och helade +${healed} HP${extraShieldNote}`) + rotTickNote;
    } else {
      SFX.shield();
      cb.enemyFloat = move.grantsDodge ? `+${move.val} 🛡️ 💨` : `+${move.val} 🛡️`;
      cb.log = `${cb.enemy.name} spelade ${move.name} (+${move.val} Sköld)${extraShieldNote}${rotTickNote}`;
    }
    tickHeroPoisonAndAdvance(Boolean(move.locksCard));
    return;
  }

  // Compute enemy attack damage including multi-hit, Boar Enrage, Light God Phase 2, and Shield Bash!
  const hitCount = move.hits && move.hits > 1 ? move.hits : 1;
  let totalAtk = move.val * hitCount;
  const bonusNotes: string[] = [];
  if (hitCount > 1) bonusNotes.push(`${hitCount}x${move.val} träffar`);
  if (cb.enemy.trait === 'boar_enrage' && cb.enemy.enraged) {
    totalAtk += 2;
    bonusNotes.push('Vildsvins-ilska +2');
  }
  if (cb.enemy.trait === 'shield_bash' && cb.enemy.shield > 0) {
    totalAtk += 2;
    bonusNotes.push('Sköldstöt +2');
  }
  const atkSuffix = bonusNotes.length ? ` (${bonusNotes.join(' • ')})` : '';
  applyEnemyAttack(totalAtk, move.name, move.inflictsPoison ?? 0, rotTickNote, Boolean(move.locksCard), atkSuffix);
}

function answerCombatQuestion(choice: string): void {
  const cb = state.combat;
  if (!cb || !cb.question || (cb.phase !== 'question' && cb.phase !== 'charge_question')) return;

  const correct = choice === cb.question.answer;
  const isBerserker = state.hero.heroId === 'berserker';
  const isNecro = state.hero.heroId === 'plague_necro';
  const elapsedMs = cb.questionShownAt > 0 ? Math.max(0, Date.now() - cb.questionShownAt) : 0;

  if (cb.phase === 'charge_question') {
    recordAnswer(cb.question, correct);
    appendProfileLog(activeProfileId(), {
      type: 'question',
      ts: Date.now(),
      heroId: state.hero.heroId,
      zone: state.zone,
      context: 'charge',
      subject: cb.question.subject,
      topic: cb.question.topic,
      diff: 'easy',
      prompt: cb.question.prompt,
      rightAnswer: cb.question.answer,
      pickedAnswer: choice,
      correct,
      ms: elapsedMs,
      usedHint: cb.showHint,
      isReview: Boolean(cb.question.isReview),
      enemyKind: cb.enemy.kind
    });
    clearBossTimer();
    const move = currentEnemyMove();
    const chargeDmg = move?.val ?? 10;
    const chargeName = move?.name ?? 'SUPERATTACK!';
    if (correct) {
      SFX.shield();
      cb.chargeProgress++;
      if (cb.chargeProgress >= cb.chargeGoal) {
        SFX.hit(true);
        const stunDmg = state.zone === 4 ? 12 : state.zone === 3 ? 10 : state.zone === 2 ? 8 : 6;
        cb.enemy.hp = Math.max(0, cb.enemy.hp - stunDmg);
        cb.dmgDealt += stunDmg;
        state.hero.magicCharge = Math.min(4, (state.hero.magicCharge ?? 0) + 1);
        cb.enemyAnim = 'anim-shake';
        cb.enemyFloat = `-${stunDmg} AVBRUTEN!`;
        triggerVfx('lightning', true);
        const chargeWord = isNecro ? '+1 Benkraft' : isBerserker ? '+1 Vrede' : '+1 röd laddning';
        cb.log = `GRYMT! Du bröt ${cb.enemy.name}s laddning och gjorde ${stunDmg} bonusskada (${chargeWord})!`;
        cb.combo++;
        checkEnemyMidFightTraits();
        if (cb.enemy.hp <= 0) {
          finishCombatWin();
          return;
        }
        tickHeroPoisonAndAdvance();
        return;
      }
      cb.log = `1 av ${cb.chargeGoal} klar! En snabb uppgift till för att stoppa laddningen!`;
      startChargeQuestion();
      return;
    }

    SFX.wrong();
    cb.combo = 0;
    cb.feedback = {
      correct: false,
      rightAnswer: cb.question.answer,
      text: `Hoppsan! Rätt svar var "${cb.question.answer}". ${cb.enemy.name} slår till med ${chargeName}!`
    };
    cb.phase = 'feedback';
    render();
    window.setTimeout(() => {
      if (!state.combat) return;
      applyEnemyAttack(chargeDmg, chargeName);
    }, 1450);
    return;
  }

  const card = cb.selectedCard!;
  const elem = cardElement(card);
  const isMultiHit = cb.multiHitTotal > 1;
  const hasMoreHits = isMultiHit && cb.multiHitStep < cb.multiHitTotal;
  if (cb.multiHitStep <= 1) {
    cb.cardsPlayed.push(card.name);
  }

  const critWindowMs = cb.question.prompt.length > 36 ? 10000 : 6500;
  const isSpeedCrit = correct && state.settings.speedCrit && !cb.showHint && elapsedMs > 0 && elapsedMs <= critWindowMs;
  recordAnswer(cb.question, correct, { speedCrit: isSpeedCrit });

  appendProfileLog(activeProfileId(), {
    type: 'question',
    ts: Date.now(),
    heroId: state.hero.heroId,
    zone: state.zone,
    context: 'combat',
    subject: cb.question.subject,
    topic: cb.question.topic,
    diff: card.diff,
    prompt: cb.question.prompt,
    rightAnswer: cb.question.answer,
    pickedAnswer: choice,
    correct,
    ms: elapsedMs,
    usedHint: cb.showHint,
    isReview: Boolean(cb.question.isReview),
    speedCrit: isSpeedCrit,
    cardName: card.name,
    enemyKind: cb.enemy.kind
  });

  cb.heroAnim = '';
  cb.enemyAnim = '';
  cb.heroFloat = '';
  cb.enemyFloat = '';

  let dmgThisHit = 0;

  if (correct) {
    cb.combo++;
    const baseChargeGain = 1 + (!hasMoreHits && card.rageBonus && isBerserker ? card.rageBonus : 0);
    state.hero.magicCharge = Math.min(4, (state.hero.magicCharge ?? 0) + baseChargeGain);
    const comboBonus = cb.combo >= 2 ? 1 : 0;

    // Blixtsnabb CRIT (positive reward only, zero penalty if slower or using Runtavla!)
    const critBonus = isSpeedCrit ? 2 : 0;

    const parts: string[] = [];
    const extras: string[] = [];

    if (card.dmg > 0) {
      if (cb.enemy.dodge > 0) {
        // Elf Dodge absorbs this hit ("SWISH!") - 1-2-Kombo hit 2 or Pestskelett still hit!
        cb.enemy.dodge--;
        cb.heroAnim = 'anim-lunge-right';
        cb.enemyFloat = '💨 SWISH! UNDVEK!';
        SFX.shield();
        parts.push('undveks (Undvika borta!)');
      } else {
        const fireWeakBonus = elem === 'fire' && cb.enemy.weakness === 'fire' ? 2 : 0;
        const boltPierces = elem === 'bolt';
        const hadEnemyShield = cb.enemy.shield > 0;
        const armorCrushBonus = boltPierces && hadEnemyShield ? 1 : 0;
        const rotBurstBonus = card.rotBurstMult && cb.enemyRot > 0 ? cb.enemyRot * card.rotBurstMult : 0;
        const fireRuneBonus = countHeroRune(state.hero, 'fire');
        const boltRuneBonus = isSpeedCrit || cb.combo >= 2 ? countHeroRune(state.hero, 'bolt') * 2 : 0;
        if (boltRuneBonus > 0) extras.push(`Blixtruna +${boltRuneBonus}`);

        let totalDmg =
          card.dmg +
          state.hero.bonusDmg +
          fireRuneBonus +
          comboBonus +
          critBonus +
          boltRuneBonus +
          fireWeakBonus +
          armorCrushBonus +
          rotBurstBonus;

        // Sun Barrier halves the first hit and breaks!
        if (cb.enemy.sunBarrier) {
          totalDmg = Math.max(1, Math.ceil(totalDmg / 2));
          cb.enemy.sunBarrier = false;
          extras.push('Solbarriär halverade men sprack!');
        }

        dmgThisHit = totalDmg;
        cb.dmgDealt += totalDmg;
        cb.multiHitDmgSoFar += totalDmg;

        let remaining = totalDmg;
        if (cb.enemy.shield > 0 && !boltPierces) {
          // Thorn Shield pricks back 1 dmg if hit by non-bolt, non-fire attack!
          if (cb.enemy.trait === 'thorn_shield' && elem !== 'fire' && state.hero.hp > 1) {
            state.hero.hp = Math.max(1, state.hero.hp - 1);
            cb.dmgTaken += 1;
            cb.heroFloat = '-1 🌿TAGG!';
            extras.push('Taggsköld stacks -1 HP!');
          }
          // Fire melts Giant Slime's split shield double-fast!
          if (elem === 'fire' && cb.enemy.trait === 'slime_split') {
            cb.enemy.shield = 0;
            extras.push('Eld smälte slemskölden!');
          } else {
            const absorbed = Math.min(cb.enemy.shield, remaining);
            cb.enemy.shield -= absorbed;
            remaining -= absorbed;
          }
        } else if (boltPierces && hadEnemyShield) {
          // Bolt slices straight through enemy shield!
          cb.enemy.shield = 0;
        }
        cb.enemy.hp = Math.max(0, cb.enemy.hp - remaining);
        cb.heroAnim = 'anim-lunge-right';
        cb.enemyAnim = 'anim-shake';
        const hitTag = isMultiHit
          ? ` SLAG ${cb.multiHitStep}!`
          : rotBurstBonus > 0
            ? ' ☣️RÖT-EXPLOSION!'
            : isSpeedCrit
              ? ' ⚡CRIT!'
              : fireWeakBonus
                ? ' 🔥SVAGHET!'
                : armorCrushBonus
                  ? ' ⚡PANSARKROSS!'
                  : comboBonus
                    ? ' COMBO!'
                    : '';
        cb.enemyFloat = `-${totalDmg}${hitTag}`;
        triggerVfx(
          rotBurstBonus > 0 ? 'slime_splash' : boltPierces ? 'lightning' : 'fireball',
          isSpeedCrit || cb.combo >= 2 || totalDmg >= 8 || rotBurstBonus > 0
        );
        SFX.hit(isSpeedCrit || cb.combo >= 2 || fireWeakBonus > 0 || isMultiHit || rotBurstBonus > 0);
        parts.push(`${totalDmg} skada`);
        if (rotBurstBonus > 0) extras.push(`RÖT-EXPLOSION +${rotBurstBonus}!`);
        if (fireWeakBonus > 0) extras.push('SVAG MOT ELD +2!');
        if (armorCrushBonus > 0) extras.push('PANSAR KROSSAT!');
      }
    }

    if (!hasMoreHits && card.summonSkeletons && card.summonSkeletons > 0) {
      const before = cb.skeletons;
      cb.skeletons = Math.min(3, cb.skeletons + card.summonSkeletons);
      const added = cb.skeletons - before;
      if (added > 0) {
        parts.push(`+${added} Pestskelett (${cb.skeletons}/3)`);
        cb.heroFloat = `${cb.heroFloat ? `${cb.heroFloat} ` : ''}+${added} 🦴`;
        if (card.dmg === 0 && card.shield === 0) {
          triggerVfx('slime_splash', false);
          SFX.rune();
        }
      } else if (card.id === 'bone_wall') {
        cb.heroShield += 2;
        parts.push('+2 extra sköld (full trupp)');
      }
    }

    if (!hasMoreHits && card.rot && card.rot > 0) {
      cb.enemyRot += card.rot;
      parts.push(`+${card.rot} Röta`);
      cb.enemyFloat = `${cb.enemyFloat ? `${cb.enemyFloat} ` : ''}+${card.rot} ☣️RÖTA`;
      if (card.dmg === 0) triggerVfx('slime_splash', false);
    }

    if (!hasMoreHits && card.triggerSkeletons && cb.skeletons > 0 && cb.enemy.hp > 0) {
      const skelUnitDmg = state.hero.stage >= 3 ? 3 : 2;
      const cmdDmg = cb.skeletons * skelUnitDmg;
      cb.enemy.hp = Math.max(0, cb.enemy.hp - cmdDmg);
      cb.enemyRot += cb.skeletons;
      cb.enemyAnim = 'anim-shake';
      cb.enemyFloat = `${cb.enemyFloat ? `${cb.enemyFloat} ` : ''}-${cmdDmg} 🦴`;
      extras.push(`Skrammel-order: ${cb.skeletons} skelett slog ${cmdDmg} skada & +${cb.skeletons} Röta!`);
      SFX.hit(true);
    }

    if (!hasMoreHits && card.shield > 0) {
      const stickyCut = cb.stickyPenalty > 0 ? cb.stickyPenalty : 0;
      cb.stickyPenalty = 0;
      const totalShield = Math.max(1, card.shield + (card.dmg === 0 ? comboBonus + critBonus : 0) - stickyCut);
      cb.heroShield += totalShield;
      cb.heroFloat = `+${totalShield} 🛡️${isSpeedCrit && card.dmg === 0 ? ' ⚡CRIT!' : ''}`;
      if (card.dmg === 0) triggerVfx('shield', false);
      SFX.shield();
      parts.push(`+${totalShield} sköld`);
      if (stickyCut > 0) extras.push(`Klibbigt slem -${stickyCut} sköld`);
    }

    if (!hasMoreHits && card.counter && card.counter > 0) {
      cb.heroCounter += card.counter;
      cb.heroFloat = `${cb.heroFloat ? `${cb.heroFloat} ` : ''}+${card.counter} MOT-SMÄLL!`;
      parts.push(`${card.counter} Mot-smäll redo`);
    }

    if (!hasMoreHits && card.heal > 0) {
      state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + card.heal);
      const curedPoison = cb.heroPoison > 0;
      if (curedPoison) {
        cb.heroPoison = 0;
        extras.push('Gift botat!');
      }
      cb.heroFloat = curedPoison ? `+${card.heal} ❤️ ✨BOTAD!` : `+${card.heal} ❤️`;
      triggerVfx('heal', false);
      SFX.heal();
      parts.push(`+${card.heal} HP`);
    }

    if (!hasMoreHits && card.rageBonus && isBerserker) {
      extras.push(`+${card.rageBonus} extra Vrede!`);
    }

    // Stage 2+ Besthand passive: dealing 6+ damage in a turn heals +2 HP!
    const totalTurnDmg = isMultiHit ? cb.multiHitDmgSoFar : dmgThisHit;
    if (!hasMoreHits && isBerserker && state.hero.stage >= 2 && totalTurnDmg >= 6 && state.hero.hp < state.hero.maxHp) {
      state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + 2);
      cb.heroFloat = `${cb.heroFloat ? `${cb.heroFloat} ` : ''}+2 ❤️ BESTHAND!`;
      extras.push('Besthand läkte +2 HP!');
    }

    if (isSpeedCrit) extras.push('BLIXT-CRIT +2!');
    if (cb.combo >= 2) extras.push(`${cb.combo} i rad-COMBO!`);

    if (hasMoreHits) {
      cb.log =
        dmgThisHit > 0
          ? `PANG! Slag ${cb.multiHitStep} träffade för ${dmgThisHit} skada! Gör dig redo för Slag ${cb.multiHitStep + 1}!`
          : `SWISH! Fienden undvek Slag 1, men Undvika är borta - gör dig redo för Slag ${cb.multiHitStep + 1}!`;
    } else if (isMultiHit) {
      cb.log = `1-2-KOMBO! ${card.name} träffade för totalt ${cb.multiHitDmgSoFar} skada!${extras.length ? ` (${extras.join(' • ')})` : ''}`;
    } else {
      cb.log = `Rätt! ${card.name} gav ${parts.join(' och ')}.${extras.length ? ` (${extras.join(' • ')})` : ''}`;
    }
    cb.feedback = { correct: true, rightAnswer: cb.question.answer, text: cb.log };
  } else {
    cb.combo = 0;
    SFX.wrong();
    if (card.shield > 0) {
      cb.heroShield += 1;
      cb.heroFloat = '+1 🛡️';
    } else {
      cb.enemy.hp = Math.max(0, cb.enemy.hp - 1);
      cb.multiHitDmgSoFar += 1;
      cb.enemyFloat = '-1 (svag)';
    }
    cb.feedback = {
      correct: false,
      rightAnswer: cb.question.answer,
      text: hasMoreHits
        ? `Nästan! Rätt svar var "${cb.question.answer}". Slag 1 snuddade (-1), ny chans på Slag ${cb.multiHitStep + 1}!`
        : isBerserker
          ? `Nästan! Rätt svar var "${cb.question.answer}". Slaget blev svagt.`
          : isNecro
            ? `Nästan! Rätt svar var "${cb.question.answer}". Pestmagin blev svag.`
            : `Nästan! Rätt svar var "${cb.question.answer}". Magin blev svag.`
    };
    cb.log = cb.feedback.text;
  }

  // Automatic Pestskelett end-of-turn attack (bypasses Dodge & Sun Barrier!)
  if (!hasMoreHits && isNecro && cb.skeletons > 0 && cb.enemy.hp > 0) {
    const skelUnitDmg = state.hero.stage >= 3 ? 3 : 2;
    const autoDmg = cb.skeletons * skelUnitDmg;
    cb.enemy.hp = Math.max(0, cb.enemy.hp - autoDmg);
    cb.enemyRot += cb.skeletons;
    cb.enemyAnim = 'anim-shake';
    const skelLabel = cb.skeletons === 1 ? '1 Pestskelett' : `${cb.skeletons} Pestskelett`;
    const autoText = ` ${skelLabel} anföll: -${autoDmg} HP & +${cb.skeletons} Röta!`;
    cb.log += autoText;
    if (cb.feedback) cb.feedback.text += autoText;
    cb.enemyFloat = cb.enemyFloat ? `${cb.enemyFloat} 🦴-${autoDmg}` : `-${autoDmg} 🦴 +${cb.skeletons} RÖTA`;
  }

  checkEnemyMidFightTraits();

  cb.phase = 'feedback';
  render();
  clearAnimsSoon();

  if (cb.enemy.hp <= 0) {
    cb.multiHitStep = 0;
    cb.multiHitTotal = 1;
    window.setTimeout(() => {
      if (state.combat) finishCombatWin();
    }, 900);
    return;
  }

  // If this is a 1-2-Kombo card with a second punch remaining, present punch 2 immediately!
  if (hasMoreHits) {
    window.setTimeout(() => {
      if (!state.combat || !state.combat.selectedCard) return;
      state.combat.multiHitStep++;
      state.combat.question = nextQuestion(state, card.subject, card.diff, true);
      state.combat.questionShownAt = Date.now();
      state.combat.showHint = false;
      state.combat.phase = 'question';
      render();
      if (state.settings.readAloud && state.settings.autoRead && state.combat.question) speakSv(state.combat.question.prompt);
    }, correct ? 760 : 1300);
    return;
  }

  cb.multiHitStep = 0;
  cb.multiHitTotal = 1;

  window.setTimeout(() => {
    if (!state.combat) return;
    executeEnemyTurn();
  }, correct ? 950 : 1650);
}

function buyShopItem(itemId: string): void {
  const item = SHOP_CATALOG.find(i => i.id === itemId);
  if (!item) return;

  if (isShopItemMaxed(item, state.hero.boughtShopIds)) {
    SFX.wrong();
    const maxR = item.maxRanks ?? 1;
    showToast(
      maxR > 1
        ? `${item.name} är redan maxad (${maxR}/${maxR}) för det här äventyret!`
        : `Du har redan ${item.name} i din kortlek!`
    );
    return;
  }

  if (item.kind === 'heal' && state.hero.hp >= state.hero.maxHp) {
    SFX.wrong();
    showToast(`Du har redan full HP (${state.hero.hp}/${state.hero.maxHp})!`);
    return;
  }

  const price = getShopItemPrice(item, state.zone, state.hero.boughtShopIds);
  if (state.hero.gold < price) {
    const missing = price - state.hero.gold;
    SFX.wrong();
    showToast(`Behöver ${missing} guld till för ${item.name} (kostar ${price}, du har ${state.hero.gold}).`);
    return;
  }

  if (item.kind === 'forge') {
    if (state.hero.deck.length === 0) {
      SFX.wrong();
      showToast('Du har inga kort i kortleken att smida just nu!');
      return;
    }
    state.infoPopup = null;
    state.showDeckModal = false;
    state.shopForgePicking = true;
    SFX.click();
    render();
    return;
  }

  state.hero.gold -= price;
  const nextRank = getShopItemBoughtCount(item.id, state.hero.boughtShopIds) + 1;
  if (item.kind === 'heal') {
    state.hero.hp = state.hero.maxHp;
    SFX.heal();
    showToast('Du drack Lila Hälsodryck och fick full HP!');
  } else {
    state.hero.boughtShopIds.push(item.maxRanks && item.maxRanks > 1 ? `${item.id}#${nextRank}` : item.id);
    SFX.coin();
    if (item.kind === 'card' && item.card) {
      state.hero.deck.push({ ...item.card });
      showToast(`Nytt kort i leken: ${item.card.name}!`);
    } else if (item.kind === 'passive_hp') {
      state.hero.maxHp += 3;
      state.hero.hp += 3;
      showToast(`Röd Run-amulett nivå ${nextRank}/${item.maxRanks ?? 4}! +3 Max-HP!`);
    } else if (item.kind === 'passive_dmg') {
      state.hero.bonusDmg += 1;
      showToast(`Förbjuden Gnista nivå ${nextRank}/${item.maxRanks ?? 4}! +1 skada på alla attackkort!`);
    }
  }
  appendProfileLog(activeProfileId(), {
    type: 'shop_buy',
    ts: Date.now(),
    heroId: state.hero.heroId,
    zone: state.zone,
    itemId: item.id,
    itemName: item.maxRanks && item.maxRanks > 1 ? `${item.name} (Nivå ${nextRank})` : item.name,
    price
  });
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  render();
}

function forgeDeckCard(cardIdx: number): void {
  const item = SHOP_CATALOG.find(i => i.id === 'shop_forge');
  if (!item) {
    showToast('Runsmidet kunde inte laddas. Försök igen!');
    return;
  }
  const card = Number.isInteger(cardIdx) ? state.hero.deck[cardIdx] : undefined;
  if (!card) {
    SFX.wrong();
    showToast('Kunde inte hitta kortet i kortleken. Försök igen!');
    return;
  }
  if (isShopItemMaxed(item, state.hero.boughtShopIds)) {
    SFX.wrong();
    showToast(`Runsmidet är redan maxat (${item.maxRanks ?? 4}/${item.maxRanks ?? 4})!`);
    return;
  }
  const price = getShopItemPrice(item, state.zone, state.hero.boughtShopIds);
  if (state.hero.gold < price) {
    const missing = price - state.hero.gold;
    SFX.wrong();
    showToast(`Behöver ${missing} guld till för Runsmide (kostar ${price}, du har ${state.hero.gold}).`);
    return;
  }

  state.hero.gold -= price;
  const nextRank = getShopItemBoughtCount(item.id, state.hero.boughtShopIds) + 1;
  state.hero.boughtShopIds.push(`${item.id}#${nextRank}`);
  const summary = applyCardForgeUpgrade(card);
  SFX.levelUp();
  appendProfileLog(activeProfileId(), {
    type: 'shop_buy',
    ts: Date.now(),
    heroId: state.hero.heroId,
    zone: state.zone,
    itemId: item.id,
    itemName: `Runsmide: ${card.name}`,
    price
  });
  persistProfileState(activeProfileId(), state, { saveActiveRun: true });
  showToast(`⚒️ Runsmide klart! ${card.name} (${summary})!`);
}

document.addEventListener('submit', e => {
  const form = e.target as HTMLFormElement | null;
  if (form?.id === 'new-profile-form') {
    e.preventDefault();
    const input = document.getElementById('new-profile-name') as HTMLInputElement | null;
    const raw = input?.value.trim() ?? '';
    if (!raw) {
      SFX.wrong();
      showToast('Skriv ett namn först!');
      return;
    }
    const { profile, existed } = createOrLoadPlayerProfile(raw, state.settings);
    exportedCode = '';
    loadProfileIntoState(state, profile, false);
    state.zone = profile.activeRun?.zone ?? profile.unlockedZone;
    syncBackgroundTile(state.zone);
    SFX.enabled = state.settings.sound;
    SFX.rune();
    showToast(
      existed
        ? `Välkommen tillbaka, ${profile.name}! Ditt sparade konto laddades in.`
        : `Nytt konto skapat för ${profile.name}!`
    );
    return;
  }

  if (form?.id === 'import-code-form') {
    e.preventDefault();
    const input = document.getElementById('import-code-input') as HTMLInputElement | null;
    const raw = input?.value.trim() ?? '';
    const imported = importProfileCode(raw);
    if (!imported) {
      SFX.wrong();
      showToast('Ogiltig sparkod! Kontrollera att hela koden (FM1-...) följde med.');
      return;
    }
    exportedCode = '';
    loadProfileIntoState(state, imported, false);
    state.zone = imported.activeRun?.zone ?? imported.unlockedZone;
    syncBackgroundTile(state.zone);
    state.showParentModal = false;
    state.screen = 'setup';
    SFX.enabled = state.settings.sound;
    SFX.rune();
    showToast(`Sparat konto för ${imported.name} laddades in!`);
  }
});

document.addEventListener('click', e => {
  const target = e.target as HTMLElement | null;
  if (target?.classList.contains('info-popup-backdrop')) {
    state.infoPopup = null;
    render();
    return;
  }
  if (target?.classList.contains('deck-modal-backdrop')) {
    state.showDeckModal = false;
    render();
    return;
  }
  if (target?.classList.contains('forge-modal-backdrop')) {
    state.shopForgePicking = false;
    render();
    return;
  }
  const btn = target?.closest('button');
  if (!btn || btn.disabled) return;

  if (btn.dataset.infoTitle && btn.dataset.infoBody) {
    state.infoPopup = {
      title: decodeURIComponent(btn.dataset.infoTitle),
      body: decodeURIComponent(btn.dataset.infoBody),
      badge: btn.dataset.infoBadge ? decodeURIComponent(btn.dataset.infoBadge) : undefined,
      accent: btn.dataset.infoAccent ? decodeURIComponent(btn.dataset.infoAccent) : undefined
    };
    SFX.click();
    render();
    return;
  }

  if (btn.dataset.selectProfile) {
    const id = btn.dataset.selectProfile;
    const picked = loadProfiles().find(p => p.id === id);
    if (picked) {
      exportedCode = '';
      setActiveProfileId(picked.id);
      loadProfileIntoState(state, picked, false);
      state.zone = picked.activeRun?.zone ?? picked.unlockedZone;
      syncBackgroundTile(state.zone);
      SFX.enabled = state.settings.sound;
      SFX.click();
      render();
    }
    return;
  }

  if (btn.dataset.selectHero) {
    state.selectedHeroId = normalizeHeroId(btn.dataset.selectHero);
    persistProfileState(activeProfileId(), state);
    SFX.click();
    render();
    return;
  }

  if (btn.dataset.selectZone) {
    const z: ZoneId =
      btn.dataset.selectZone === '4'
        ? 4
        : btn.dataset.selectZone === '3'
          ? 3
          : btn.dataset.selectZone === '2'
            ? 2
            : 1;
    state.zone = z;
    syncBackgroundTile(z);
    SFX.click();
    render();
    return;
  }

  if (btn.dataset.toggle) {
    const key = btn.dataset.toggle as keyof AdultSettings;
    if (key === 'autoRead' && !state.settings.readAloud) {
      SFX.wrong();
      showToast('Slå på Uppläsningsfunktionen först om du vill använda automatisk uppläsning.');
      return;
    }
    state.settings[key] = !state.settings[key];
    if (key === 'readAloud' && !state.settings.readAloud) {
      state.settings.autoRead = false;
      stopSpeaking();
    }
    persistProfileState(activeProfileId(), state);
    if (key === 'sound') SFX.enabled = state.settings.sound;
    SFX.click();
    render();
    return;
  }

  if (btn.dataset.settingsPreset) {
    const preset = btn.dataset.settingsPreset;
    if (preset === 'grade12') {
      Object.assign(state.settings, {
        mathTenFriends: true,
        mathAdd20: true,
        mathAdd100: false,
        mathMul5: false,
        mathMul10: false,
        mathClockDouble: true,
        mathClockTenTwenty: false,
        mathClockFive: false,
        mathStories: true,
        svMirrorLetters: true,
        svReading: true,
        svSpelling: false,
        svOpposites: false
      });
      showToast('Snabbval: Åk 1-2 Grund laddat!');
    } else if (preset === 'grade23') {
      Object.assign(state.settings, {
        mathTenFriends: true,
        mathAdd20: true,
        mathAdd100: true,
        mathMul5: true,
        mathMul10: false,
        mathClockDouble: true,
        mathClockTenTwenty: true,
        mathClockFive: true,
        mathStories: true,
        svMirrorLetters: true,
        svReading: true,
        svSpelling: true,
        svOpposites: true
      });
      showToast('Snabbval: Åk 2-3 Lagom utmaning laddat!');
    } else if (preset === 'grade3') {
      Object.assign(state.settings, {
        mathTenFriends: false,
        mathAdd20: false,
        mathAdd100: true,
        mathMul5: true,
        mathMul10: true,
        mathClockDouble: false,
        mathClockTenTwenty: true,
        mathClockFive: true,
        mathStories: true,
        svMirrorLetters: false,
        svReading: true,
        svSpelling: true,
        svOpposites: true
      });
      showToast('Snabbval: Åk 3 Mästare laddat!');
    }
    persistProfileState(activeProfileId(), state);
    SFX.click();
    render();
    return;
  }

  if (btn.dataset.tile) {
    const [r, c] = btn.dataset.tile.split(',').map(Number);
    handleTileClick(r, c);
    return;
  }

  if (btn.dataset.card !== undefined) {
    selectCard(Number(btn.dataset.card));
    return;
  }

  if (btn.dataset.answer !== undefined) {
    answerCombatQuestion(decodeURIComponent(btn.dataset.answer));
    return;
  }

  if (btn.dataset.evAnswer !== undefined) {
    answerEvent(decodeURIComponent(btn.dataset.evAnswer));
    return;
  }

  if (btn.dataset.snakeCell) {
    const [r, c] = btn.dataset.snakeCell.split(',').map(Number);
    clickRuneSnakeCell(r, c);
    return;
  }

  if (btn.dataset.choiceOpt === 'brave' || btn.dataset.choiceOpt === 'safe') {
    pickChoiceOption(btn.dataset.choiceOpt);
    return;
  }

  if (btn.dataset.buy) {
    buyShopItem(btn.dataset.buy);
    return;
  }

  if (btn.dataset.forgeIdx !== undefined) {
    forgeDeckCard(Number(btn.dataset.forgeIdx));
    return;
  }

  if (btn.dataset.pickRune && isRuneKind(btn.dataset.pickRune)) {
    pickCombatRune(btn.dataset.pickRune);
    return;
  }

  if (btn.dataset.toggleComicEdition) {
    const bossKey = btn.dataset.toggleComicEdition as EnemyKind;
    const cur = state.comicEditionView[bossKey] ?? 'gold';
    state.comicEditionView[bossKey] = cur === 'svg' ? 'gold' : 'svg';
    SFX.click();
    render();
    return;
  }

  const act = btn.dataset.action;
  if (act === 'close-info') {
    state.infoPopup = null;
    SFX.click();
    render();
    return;
  }
  if (act === 'toggle-deck') {
    state.infoPopup = null;
    state.showParentModal = false;
    state.showComicAlbum = false;
    state.showDeckModal = !state.showDeckModal;
    SFX.click();
    render();
    return;
  }
  if (act === 'trigger-rune-upgrade') {
    triggerRuneStageUpgrade();
    return;
  }
  if (act === 'open-forge-tab') {
    state.shopForgePicking = true;
    SFX.click();
    render();
    return;
  }
  if (act === 'cancel-forge') {
    state.shopForgePicking = false;
    SFX.click();
    render();
    return;
  }
  if (act === 'continue-boss-phase2') {
    continueLightGodPhase2();
    return;
  }
  if (act === 'start-game') startNewGame();
  else if (act === 'start-zone1') startNewGame(1, false);
  else if (act === 'start-zone2') startNewGame(2, true);
  else if (act === 'start-zone3') startNewGame(3, true);
  else if (act === 'start-zone4') startNewGame(4, true);
  else if (act === 'advance-zone2') advanceToZone(2);
  else if (act === 'advance-zone3') advanceToZone(3);
  else if (act === 'advance-zone4') advanceToZone(4);
  else if (act === 'continue-game') continueSavedGame();
  else if (act === 'cast-ultimate') unleashUltimate();
  else if (act === 'copy-save-code') {
    const cur = getActiveProfile();
    if (!cur) {
      SFX.wrong();
      showToast('Skapa eller välj ett konto först!');
      return;
    }
    exportedCode = exportProfileCode(cur);
    SFX.coin();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(exportedCode).then(
        () => showToast(`Sparkod för ${cur.name} kopierad! Klistra in den på din andra enhet.`),
        () => showToast('Sparkod skapad! Markera och kopiera koden i rutan.')
      );
    } else {
      showToast('Sparkod skapad! Markera och kopiera koden i rutan.');
    }
  } else if (act === 'to-setup') {
    clearBossTimer();
    state.showParentModal = false;
    state.showComicAlbum = false;
    state.showDeckModal = false;
    state.infoPopup = null;
    state.shopForgePicking = false;
    state.screen = 'setup';
    render();
  } else if (act === 'back-to-map') {
    clearBossTimer();
    state.combat = null;
    state.showComicAlbum = false;
    state.showDeckModal = false;
    state.infoPopup = null;
    state.shopForgePicking = false;
    state.screen = 'map';
    render();
  } else if (act === 'go-camp') handleTileClick(0, 0);
  else if (act === 'toggle-parent') {
    exportedCode = '';
    exportedLogText = '';
    state.showComicAlbum = false;
    state.showParentModal = !state.showParentModal;
    if (state.showParentModal && state.screen !== 'setup') {
      state.parentTab = 'settings';
    }
    render();
  } else if (act === 'open-parent-overview') {
    exportedCode = '';
    exportedLogText = '';
    state.showComicAlbum = false;
    state.parentTab = 'overview';
    state.showParentModal = true;
    SFX.click();
    render();
  } else if (act === 'toggle-settings-panel') {
    state.settingsExpanded = !state.settingsExpanded;
    SFX.click();
    render();
  } else if (act === 'parent-tab-settings') {
    state.parentTab = 'settings';
    SFX.click();
    render();
  } else if (act === 'parent-tab-overview') {
    state.parentTab = 'overview';
    SFX.click();
    render();
  } else if (act === 'parent-tab-analytics') {
    state.parentTab = 'analytics';
    SFX.click();
    render();
  } else if (act === 'copy-log-summary') {
    const cur = getActiveProfile();
    const logs = loadProfileLogs(cur?.id);
    if (!logs.length) {
      SFX.wrong();
      showToast('Ingen spellogg ännu! Spela en strid eller svara på några frågor först.');
      return;
    }
    exportedLogText = buildTextSummary(cur?.name ?? 'Äventyrare', logs);
    SFX.coin();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(exportedLogText).then(
        () => showToast('Analysrapport kopierad! Klistra in den direkt i chatten eller i anteckningar.'),
        () => showToast('Rapport skapad nedan! Markera och kopiera texten i rutan.')
      );
    } else {
      showToast('Rapport skapad nedan! Markera och kopiera texten i rutan.');
    }
    render();
  } else if (act === 'download-log-json') {
    const cur = getActiveProfile();
    const logs = loadProfileLogs(cur?.id);
    if (!logs.length) {
      SFX.wrong();
      showToast('Ingen spellogg att ladda ner ännu!');
      return;
    }
    const slug = (cur?.name ?? 'aventyrare').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `forbjuden-magi-logg-${slug}-${dateTag}.json`,
      buildJsonExport(cur?.name ?? 'Äventyrare', logs),
      'application/json;charset=utf-8'
    );
    SFX.coin();
    showToast('JSON-logg nedladdad!');
  } else if (act === 'download-log-csv') {
    const cur = getActiveProfile();
    const logs = loadProfileLogs(cur?.id);
    if (!logs.length) {
      SFX.wrong();
      showToast('Ingen spellogg att ladda ner ännu!');
      return;
    }
    const slug = (cur?.name ?? 'aventyrare').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `forbjuden-magi-logg-${slug}-${dateTag}.csv`,
      buildCsvExport(logs),
      'text/csv;charset=utf-8'
    );
    SFX.coin();
    showToast('CSV-tabell nedladdad (öppnas i Excel / Numbers)!');
  } else if (act === 'clear-logs') {
    const cur = getActiveProfile();
    clearProfileLogs(cur?.id);
    exportedLogText = '';
    SFX.click();
    showToast('Spelloggen rensades (kontot och sparade framsteg är kvar).');
    render();
  } else if (act === 'toggle-album') {
    state.showParentModal = false;
    state.showComicAlbum = !state.showComicAlbum;
    SFX.click();
    render();
  } else if (act === 'set-album-tab') {
    state.albumTab = btn.dataset.tab === 'achievements' ? 'achievements' : 'comics';
    SFX.click();
    render();
  } else if (act === 'open-achievements') {
    state.showParentModal = false;
    state.albumTab = 'achievements';
    state.showComicAlbum = true;
    state.achievementBanner = null;
    SFX.click();
    render();
  } else if (act === 'dismiss-achievement') {
    state.achievementBanner = null;
    render();
  } else if (act === 'toggle-sound') {
    state.settings.sound = !state.settings.sound;
    persistProfileState(activeProfileId(), state);
    SFX.enabled = state.settings.sound;
    render();
  } else if (act === 'reset-save') {
    persistProfileState(activeProfileId(), state, { clearActiveRun: true });
    state.showParentModal = false;
    state.screen = 'setup';
    showToast('Pågående karta rensades (kontot, avklarade zoner och ämnesval är kvar).');
  } else if (act === 'delete-profile') {
    const cur = getActiveProfile();
    if (cur) {
      exportedCode = '';
      exportedLogText = '';
      deleteProfileLogs(cur.id);
      const rest = deletePlayerProfile(cur.id);
      state.showParentModal = false;
      state.screen = 'setup';
      if (rest[0]) loadProfileIntoState(state, rest[0], false);
      showToast(`Kontot "${cur.name}" togs bort.`);
    }
  } else if (act === 'speak-q' && state.settings.readAloud && state.combat?.question) {
    speakSv(state.combat.question.prompt);
  } else if (act === 'speak-ev' && state.settings.readAloud) {
    if (state.eventData?.runeSnake) {
      speakSv(`${state.eventData.runeSnake.ruleTitle}. ${state.eventData.runeSnake.ruleDesc}`);
    } else if (state.eventData?.question) {
      speakSv(state.eventData.question.prompt);
    }
  } else if (act === 'toggle-hint-q' && state.combat?.question?.hintHtml) {
    state.combat.showHint = !state.combat.showHint;
    SFX.click();
    render();
  } else if (act === 'toggle-hint-ev') {
    if (state.eventData?.runeSnake) {
      state.eventData.runeSnake.showHint = !state.eventData.runeSnake.showHint;
      SFX.click();
      render();
    } else if (state.eventData?.question?.hintHtml) {
      state.eventData.showHint = !state.eventData.showHint;
      SFX.click();
      render();
    }
  }
});

document.addEventListener('keydown', e => {
  if (state.screen === 'combat' && state.combat?.question && (state.combat.phase === 'question' || state.combat.phase === 'charge_question')) {
    const idx = ['1', '2', '3', '4'].indexOf(e.key);
    if (idx !== -1 && state.combat.question.choices[idx] !== undefined) {
      answerCombatQuestion(state.combat.question.choices[idx]);
    }
  }
});

render();

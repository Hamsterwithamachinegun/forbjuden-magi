import type { AdultSettings, EnemyKind, EnemyMove, GameState, HeroId, ZoneId } from '../types';
import {
  ART_FILES,
  type ArtKey,
  artUrl,
  assetUrl,
  BERSERKER_ART_READY,
  cardArtKey,
  cardElement,
  describeCardForgeBoost,
  ELVES_BOSSES_ART_READY,
  getBossTemplate,
  getChestGoldReward,
  getEnemyTemplates,
  getEnvById,
  getHeroDef,
  getHeroPassiveLabel,
  getHeroStageTitle,
  getShopCatalogForZone,
  getShopItemBoughtCount,
  getShopItemPrice,
  getTrapGoldReward,
  getZoneEnvironments,
  getZoneMeta,
  HERO_DEFS,
  isShopItemMaxed,
  NECRO_ART_READY,
  READY_OPTIONAL_ART,
  SHOP_CATALOG,
  ZONE3_ART_READY
} from '../game/data';
import {
  formatShortDate,
  type GameLogEvent,
  heroDisplayName,
  summarizeProfileLogs
} from '../game/analytics';
import { canStepTo, isTileRevealed } from '../game/map';
import { ALL_BOSS_KINDS, normalizeBossDefeatCounts, normalizeClearedBosses, type PlayerProfile } from '../game/state';
import { hasMath, hasSwedish } from '../pedagogy/engine';
import { buildRuneSnakeHint } from '../pedagogy/runeSnake';
import { renderBerserkerSvg } from './berserkerArt';
import { renderElfOrBossSvg } from './elfArt';
import { renderNecroSvg, renderPlagueSkeletonSvg } from './necroArt';
import { escapeHtml, formatGameText, formatQuestionPrompt } from './richText';
import { ACHIEVEMENTS } from '../game/achievements';
import { countHeroRune, getHeroRunes, RUNE_DEFS, summarizeActiveRunePowers } from '../game/runes';
import { buildAchievementSvg, renderAchievementComicPanel } from './achievementArt';
import { renderMapUnderlay } from './mapUnderlay';
import { renderEmptyRuneSlotSvg, renderRuneCircleAltar, renderRuneStoneSvg } from './runeArt';
import { hasPaintedComicArt, renderBossVictoryComicPanel, VICTORY_COMICS_BY_BOSS } from './victoryComics';

export interface ProfileViewContext {
  profiles: PlayerProfile[];
  activeProfile: PlayerProfile | null;
  exportedCode?: string;
  exportedLogText?: string;
  profileLogs?: GameLogEvent[];
}

function spriteImg(key: ArtKey, size = 112, alt = '', extraClass = ''): string {
  return `<img src="${artUrl(key)}" width="${size}" height="${size}" alt="${alt}" draggable="false" class="sprite-img ${extraClass}" style="width:${size}px;height:${size}px;" />`;
}

function uiIcon(key: ArtKey, size = 20, extraClass = ''): string {
  return `<img src="${artUrl(key)}" width="${size}" height="${size}" alt="" aria-hidden="true" draggable="false" class="ui-icon ${extraClass}" style="width:${size}px;height:${size}px;" />`;
}

function svgMiniIcon(kind: 'sound' | 'mute' | 'hint' | 'book' | 'sync', size = 18): string {
  const wrap = (inner: string) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="svg-mini-icon" aria-hidden="true">${inner}</svg>`;
  if (kind === 'sound') {
    return wrap(`
      <path d="M4 9.5h4.2L14 5v14l-5.8-4.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" fill="#e5b869" stroke="#14110f" stroke-width="2" stroke-linejoin="round"/>
      <path d="M17.2 8.6a4.8 4.8 0 0 1 0 6.8M19.8 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="#fde68a" stroke-width="2.1" stroke-linecap="round"/>
    `);
  }
  if (kind === 'mute') {
    return wrap(`
      <path d="M4 9.5h4.2L14 5v14l-5.8-4.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" fill="#9ca3af" stroke="#14110f" stroke-width="2" stroke-linejoin="round"/>
      <path d="M17 9l5 6M22 9l-5 6" fill="none" stroke="#f87171" stroke-width="2.3" stroke-linecap="round"/>
    `);
  }
  if (kind === 'hint') {
    return wrap(`
      <path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.7.5 1.1 1.3 1.2 2.2h5.2c.1-.9.5-1.7 1.2-2.2A6.5 6.5 0 0 0 12 2.5z" fill="#fbbf24" stroke="#14110f" stroke-width="2" stroke-linejoin="round"/>
      <rect x="9.3" y="16.5" width="5.4" height="2.4" rx="1" fill="#d6a656" stroke="#14110f" stroke-width="1.6"/>
      <path d="M10.2 20.6h3.6" stroke="#e5b869" stroke-width="2" stroke-linecap="round"/>
      <circle cx="10.2" cy="7.5" r="1.4" fill="#fef9c3"/>
    `);
  }
  if (kind === 'book') {
    return wrap(`
      <path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h5.5v16.5H6a2.5 2.5 0 0 0-2.5 2V5.5z" fill="#93c5fd" stroke="#14110f" stroke-width="2" stroke-linejoin="round"/>
      <path d="M20.5 5.5A2.5 2.5 0 0 0 18 3h-5.5v16.5H18a2.5 2.5 0 0 1 2.5 2V5.5z" fill="#60a5fa" stroke="#14110f" stroke-width="2" stroke-linejoin="round"/>
      <path d="M6.5 7.5h3M6.5 11h3M14.5 7.5h3M14.5 11h3" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>
    `);
  }
  return wrap(`
    <path d="M4.5 12a7.5 7.5 0 0 1 13-5.1M19.5 12a7.5 7.5 0 0 1-13 5.1" fill="none" stroke="#e5b869" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M17.5 3.5v4h-4M6.5 20.5v-4h4" fill="none" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  `);
}

function enemyMoveIcon(move: EnemyMove, size = 20): string {
  if (move.type === 'charge') return uiIcon('card_storm', size);
  if (move.healsSelf) return uiIcon('card_potion', size);
  if (move.type === 'shield') return uiIcon('ui_shield', size);
  if (move.inflictsPoison) return uiIcon('ui_poison', size);
  return uiIcon('ui_sword', size);
}

function renderCardIcon(id: string, fallbackEmoji: string, size = 50, framed = true): string {
  const key = cardArtKey(id);
  if (key) {
    if (!framed) {
      return `<img src="${artUrl(key)}" width="${size}" height="${size}" alt="" draggable="false" class="deck-icon-img" style="width:${size}px;height:${size}px;" />`;
    }
    return `<span class="card-art-badge"><img src="${artUrl(key)}" width="${size}" height="${size}" alt="" draggable="false" class="card-art-img" style="width:${size}px;height:${size}px;" /></span>`;
  }
  if (!framed) {
    return `<span style="font-size:${Math.max(15, size - 6)}px;line-height:1;">${fallbackEmoji}</span>`;
  }
  return `<span class="card-art-badge emoji-badge" style="font-size:${Math.round(size * 0.56)}px;">${fallbackEmoji}</span>`;
}

function heroTitle(stage: number, heroId: HeroId = 'shadow_mage'): string {
  return getHeroStageTitle(heroId, stage);
}

function heroImg(stage: number, size = 112, extraClass = '', heroId: HeroId = 'shadow_mage'): string {
  if (heroId === 'plague_necro') {
    if (NECRO_ART_READY) {
      const key: ArtKey =
        stage >= 4 ? 'necro4' : stage >= 3 ? 'necro3' : stage >= 2 ? 'necro2' : stage >= 1 ? 'necro1' : 'necro0';
      return spriteImg(key, size, heroTitle(stage, heroId), extraClass);
    }
    return renderNecroSvg(stage, size, extraClass);
  }
  if (heroId === 'berserker') {
    if (BERSERKER_ART_READY) {
      const key: ArtKey =
        stage >= 4 ? 'berserker4' : stage >= 3 ? 'berserker3' : stage >= 2 ? 'berserker2' : stage >= 1 ? 'berserker1' : 'berserker0';
      return spriteImg(key, size, heroTitle(stage, heroId), extraClass);
    }
    return renderBerserkerSvg(stage, size, extraClass);
  }
  const key: ArtKey = stage >= 4 ? 'hero4' : stage >= 3 ? 'hero3' : stage >= 2 ? 'hero2' : stage >= 1 ? 'hero1' : 'hero0';
  const aura = !ZONE3_ART_READY && stage === 3 ? 'sprite-z3-hero3' : '';
  return spriteImg(key, size, heroTitle(stage, heroId), `${extraClass} ${aura}`.trim());
}

function skeletonMinionImg(size = 46, isBig = false): string {
  if (NECRO_ART_READY) {
    return spriteImg('minion_skeleton', size, isBig ? 'Stort Pestskelett' : 'Pestskelett', `skel-minion-img ${isBig ? 'big' : ''}`);
  }
  return renderPlagueSkeletonSvg(size, isBig);
}

const ZONE3_SPRITE_AURA: Record<string, string> = {
  soldier: 'sprite-z3-soldier',
  priest: 'sprite-z3-priest',
  royal_guard: 'sprite-z3-royal',
  shadow_team: 'sprite-z3-boss'
};

const ENEMY_FLIP_X_KINDS = new Set<string>(['templar', 'sun_seraph']);

function enemyImg(kind: string, size = 112, extraClass = ''): string {
  if (!ELVES_BOSSES_ART_READY) {
    const svg = renderElfOrBossSvg(kind as EnemyKind, size, extraClass);
    if (svg) return svg;
  }
  const key = (kind in ART_FILES ? kind : 'boar') as ArtKey;
  const aura = !ZONE3_ART_READY && ZONE3_SPRITE_AURA[kind] ? ZONE3_SPRITE_AURA[kind] : '';
  const flip = ENEMY_FLIP_X_KINDS.has(kind) ? 'sprite-flip-x' : '';
  return spriteImg(key, size, kind, `${extraClass} ${aura} ${flip}`.trim());
}

function renderEnvLayer(envId?: string): string {
  const env = getEnvById(envId);
  const bgStyle = READY_OPTIONAL_ART.envBackdrops
    ? `background-image: linear-gradient(180deg, rgba(20,17,15,0.28) 0%, rgba(20,17,15,0.82) 100%), url('${assetUrl(env.artFile)}');`
    : `background: ${env.fallbackGradient};`;
  return `
    <div class="env-layer ${READY_OPTIONAL_ART.envBackdrops ? 'has-photo' : ''}" style="${bgStyle}"></div>
    <span class="env-badge">${env.name}</span>
  `;
}

function playerDisplayName(ctx: ProfileViewContext): string {
  return ctx.activeProfile ? escapeHtml(ctx.activeProfile.name) : 'Äventyrare';
}

function infoIconBtn(
  iconHtml: string,
  title: string,
  body: string,
  opts: { badge?: string; accent?: string; countText?: string; extraClass?: string } = {}
): string {
  const styleAttr = opts.accent ? `style="--chip-col:${opts.accent};"` : '';
  return `
    <button
      class="mini-info-icon ${opts.extraClass ?? ''}"
      ${styleAttr}
      data-info-title="${encodeURIComponent(title)}"
      data-info-body="${encodeURIComponent(body)}"
      ${opts.badge ? `data-info-badge="${encodeURIComponent(opts.badge)}"` : ''}
      ${opts.accent ? `data-info-accent="${encodeURIComponent(opts.accent)}"` : ''}
      aria-label="${escapeHtml(title)}"
    >
      ${iconHtml}
      ${opts.countText ? `<span class="mini-chip-count">${escapeHtml(opts.countText)}</span>` : ''}
    </button>
  `;
}

function renderTopBar(state: GameState, ctx: ProfileViewContext): string {
  const h = state.hero;
  const zMeta = getZoneMeta(state.zone);
  const heroRunes = getHeroRunes(h);
  const runeSlots = Array.from({ length: 5 }, (_, i) => {
    const kind = heroRunes[i];
    if (!kind) {
      return infoIconBtn(
        renderEmptyRuneSlotSvg(24),
        `Tom runplats (${i + 1}/5)`,
        'Vinn en strid på kartan för att välja 1 av 2 Kraftrunor! Vid 5 tända runor förvandlas din hjälte och bossporten öppnas.',
        { badge: 'Run-cirkeln', accent: '#6b7280', extraClass: 'rune-topbar-btn empty' }
      );
    }
    const def = RUNE_DEFS[kind];
    return infoIconBtn(
      renderRuneStoneSvg(kind, 24),
      `${def.name} (${def.shortPower})`,
      def.desc,
      { badge: 'Aktiv Kraftruna', accent: def.color, extraClass: 'rune-topbar-btn anim-rune' }
    );
  }).join('');
  const name = playerDisplayName(ctx);
  const zonePillClass =
    state.zone === 4 ? 'pill-temple' : state.zone === 3 ? 'pill-outpost' : state.zone === 2 ? 'pill-swamp' : '';

  const backBtn =
    state.screen === 'map'
      ? '<button data-action="to-setup" class="btn-back" aria-label="Tillbaka till menyn">← Meny</button>'
      : '<button data-action="back-to-map" class="btn-back" aria-label="Tillbaka till kortkartan">← Karta</button>';

  return `
    <header class="panel topbar">
      <div class="topbar-left">
        ${backBtn}
        <div class="hero-badge-img">${heroImg(h.stage, 44, '', h.heroId)}</div>
        <div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-size:16.5px;">${name}</strong>
            <span class="pill ${zonePillClass}">${zMeta.shortLabel}: ${zMeta.name}</span>
          </div>
          <div class="stat-row">
            <span title="Hälsa" class="hl-heal">${uiIcon('ui_heart', 18)} ${h.hp}/${h.maxHp}</span>
            <span title="Guldmynt" class="hl-gold">${uiIcon('ui_gold', 18)} ${h.gold}</span>
            <button data-action="toggle-deck" class="topbar-deck-btn" aria-label="Visa din kortlek (${h.deck.length} kort)">
              ${uiIcon('ui_card_back', 17)} <span>${h.deck.length}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="topbar-right">
        <div class="rune-tray" aria-label="Samlade kraftrunor (${h.runes} av 5)">
          ${runeSlots}
        </div>
        <button data-action="toggle-parent" class="btn-secondary" style="padding:8px 11px;" aria-label="Vuxenmeny">${uiIcon('ui_gear', 19)}</button>
      </div>
    </header>
  `;
}

function countActiveKeys(s: AdultSettings, keys: readonly (keyof AdultSettings)[]): number {
  let n = 0;
  for (const k of keys) if (s[k]) n++;
  return n;
}

function renderAdultSettingsSummaryChips(s: AdultSettings): string {
  const mathN = countActiveKeys(s, ['mathTenFriends', 'mathAdd20', 'mathAdd100', 'mathMul5', 'mathMul10', 'mathStories']);
  const clockN = countActiveKeys(s, ['mathClockDouble', 'mathClockTenTwenty', 'mathClockFive']);
  const svN = countActiveKeys(s, ['svMirrorLetters', 'svReading', 'svSpelling', 'svOpposites']);
  const readLabel = !s.readAloud ? 'Uppläsning: Av' : s.autoRead ? 'Uppläsning: Auto' : 'Uppläsning: Knapp';
  const readClass = !s.readAloud ? 'pill-muted' : 'pill-swamp';
  return `
    <div class="settings-summary-chips">
      <span class="pill ${mathN > 0 ? 'pill-gold' : 'pill-muted'}">Räkning: ${mathN}/6</span>
      <span class="pill ${clockN > 0 ? 'pill-teal' : 'pill-muted'}">Klockan: ${clockN}/3</span>
      <span class="pill ${svN > 0 ? 'pill-sv' : 'pill-muted'}">Svenska: ${svN}/4</span>
      <span class="pill ${readClass}">${svgMiniIcon(s.readAloud ? 'sound' : 'mute', 13)} ${readLabel}</span>
    </div>
  `;
}

export function renderAdultSettingsPanel(state: GameState, inModal = false): string {
  const s = state.settings;
  const canStart = hasMath(s) || hasSwedish(s);

  const settingRow = (
    key: keyof AdultSettings,
    label: string,
    sub: string,
    opts: { grade?: string; disabled?: boolean; disabledNote?: string } = {}
  ) => {
    const isOn = Boolean(s[key]) && !opts.disabled;
    const cls = ['setting-row', isOn ? 'is-on' : 'is-off', opts.disabled ? 'is-disabled' : ''].filter(Boolean).join(' ');
    return `
      <button type="button" data-toggle="${key}" class="${cls}" role="switch" aria-checked="${isOn ? 'true' : 'false'}" ${opts.disabled ? 'aria-disabled="true"' : ''}>
        <span class="setting-row-copy">
          <span class="setting-row-top">
            <span class="setting-row-title">${label}</span>
            ${opts.grade ? `<span class="setting-grade-tag">${opts.grade}</span>` : ''}
          </span>
          <span class="setting-row-sub">${opts.disabled && opts.disabledNote ? opts.disabledNote : sub}</span>
        </span>
        <span class="setting-switch" aria-hidden="true">
          <span class="setting-switch-track">
            <span class="setting-switch-thumb"></span>
          </span>
          <span class="setting-switch-label">${opts.disabled ? 'LÅST' : isOn ? 'PÅ' : 'AV'}</span>
        </span>
      </button>
    `;
  };

  const mathCount = countActiveKeys(s, ['mathTenFriends', 'mathAdd20', 'mathAdd100', 'mathMul5', 'mathMul10', 'mathStories']);
  const clockCount = countActiveKeys(s, ['mathClockDouble', 'mathClockTenTwenty', 'mathClockFive']);
  const svCount = countActiveKeys(s, ['svMirrorLetters', 'svReading', 'svSpelling', 'svOpposites']);
  const audioStatus = !s.readAloud ? 'Uppläsning helt av' : s.autoRead ? 'Auto-uppläsning på' : 'Knapp "Läs upp" på';

  return `
    <div class="adult-settings-wrap ${inModal ? 'adult-settings-modal' : ''}">
      <div class="settings-preset-bar">
        <span class="xs muted" style="font-weight:800;">Snabbval (ändrar bara ämnen):</span>
        <div class="settings-preset-btns">
          <button type="button" data-settings-preset="grade12" class="preset-chip">🌱 Åk 1-2 Grund</button>
          <button type="button" data-settings-preset="grade23" class="preset-chip">⚔️ Åk 2-3 Utmaning</button>
          <button type="button" data-settings-preset="grade3" class="preset-chip">👑 Åk 3 Mästare</button>
        </div>
      </div>

      ${!canStart ? `
        <div class="banner warn" style="padding:10px 12px;font-size:13.5px;font-weight:800;">
          Välj minst ett ämne under Matematik eller Svenska för att kunna spela.
        </div>
      ` : ''}

      <div class="settings-categories">
        <section class="settings-cat-card cat-math">
          <header class="settings-cat-head">
            <div class="settings-cat-title-wrap">
              <span class="settings-cat-icon">${uiIcon('runestone', 20)}</span>
              <div>
                <h3 class="settings-cat-title">Matematik: Tal & Räkning</h3>
                <p class="settings-cat-desc">Huvudräkning, 10-rutor, tabeller och texttal</p>
              </div>
            </div>
            <span class="settings-cat-badge">${mathCount}/6 på</span>
          </header>
          <div class="settings-cat-list">
            ${settingRow('mathTenFriends', 'Tiokamrater & 10-hopp', 'Bryter fingerräkning: 7+?=10, 20-7 och hoppa via 10', { grade: 'Åk 1-2' })}
            ${settingRow('mathAdd20', 'Plus, Minus & Okänd term (0-20)', 'Huvudräkning + ? + 4 = 12 med Runtavla-stöd', { grade: 'Åk 1-2' })}
            ${settingRow('mathAdd100', 'Plus & Minus (0-100)', 'Större tal och tiotalsövergång', { grade: 'Åk 2-3' })}
            ${settingRow('mathMul5', 'Gånger & Division (2-5)', 'Grundtabeller 2 till 5 samt enkel delning', { grade: 'Åk 2-3' })}
            ${settingRow('mathMul10', 'Gånger & Division (6-10)', 'Svårare tabeller 6 till 10 och delning', { grade: 'Åk 3' })}
            ${settingRow('mathStories', 'Lagom texttal i matten', 'Blandar in korta fantasy-textuppgifter i matten', { grade: 'Blandat' })}
          </div>
        </section>

        <section class="settings-cat-card cat-clock">
          <header class="settings-cat-head">
            <div class="settings-cat-title-wrap">
              <span class="settings-cat-icon">🕒</span>
              <div>
                <h3 class="settings-cat-title">Matematik: Klockan & Dubbelt/Hälften</h3>
                <p class="settings-cat-desc">Analog urtavla i tre tydliga steg</p>
              </div>
            </div>
            <span class="settings-cat-badge">${clockCount}/3 på</span>
          </header>
          <div class="settings-cat-list">
            ${settingRow('mathClockDouble', 'Klockan Grund & Dubbelt/Hälften', 'Hel, halv, kvart i/över samt dubbelt och hälften', { grade: 'Åk 1-2' })}
            ${settingRow('mathClockTenTwenty', 'Klockan Nivå 2: Tio & Tjugo', 'Tio i/över och tjugo i/över på analog klocka', { grade: 'Åk 2' })}
            ${settingRow('mathClockFive', 'Klockan Nivå 3: Fem i & Fem över hel', 'Fem i hel och fem över hel (utan halv-steg)', { grade: 'Åk 2-3' })}
          </div>
        </section>

        <section class="settings-cat-card cat-sv">
          <header class="settings-cat-head">
            <div class="settings-cat-title-wrap">
              <span class="settings-cat-icon">${uiIcon('card_mirror', 20)}</span>
              <div>
                <h3 class="settings-cat-title">Svenska & Läsning</h3>
                <p class="settings-cat-desc">Läsförståelse, stavning, ordförråd och bokstavsriktning</p>
              </div>
            </div>
            <span class="settings-cat-badge">${svCount}/4 på</span>
          </header>
          <div class="settings-cat-list">
            ${settingRow('svMirrorLetters', 'Spegelbokstäver: b, d, p, j, g', 'Tränar vilket håll lätta-att-vända bokstäver ska vara på', { grade: 'Åk 1-2' })}
            ${settingRow('svReading', 'Läsa & förstå', 'Korta fantasy-äventyrstexter för Zon 1 till 4', { grade: 'Åk 1-3' })}
            ${settingRow('svSpelling', 'Stavning & runord', 'Dubbelteckning, sj/tj/ng och bokstavsluckor', { grade: 'Åk 2-3' })}
            ${settingRow('svOpposites', 'Motsatser & sammansatta ord', 'Ordförråd och att sätta ihop sammansatta ord', { grade: 'Åk 1-3' })}
          </div>
        </section>

        <section class="settings-cat-card cat-audio">
          <header class="settings-cat-head">
            <div class="settings-cat-title-wrap">
              <span class="settings-cat-icon">${svgMiniIcon(s.readAloud ? 'sound' : 'mute', 20)}</span>
              <div>
                <h3 class="settings-cat-title">Röst, Ljud & Uppläsning</h3>
                <p class="settings-cat-desc">Styr röststöd, "Läs upp"-knappar och ljudeffekter</p>
              </div>
            </div>
            <span class="settings-cat-badge">${audioStatus}</span>
          </header>
          <div class="settings-cat-list">
            ${settingRow('readAloud', 'Uppläsningsfunktion ("Läs upp"-knapp & röst)', 'Stäng av helt för egen lästräning utan röstknappar i strid och händelser')}
            ${settingRow('autoRead', 'Läs upp frågor automatiskt', 'Läser upp varje ny fråga direkt med svensk röst', {
              disabled: !s.readAloud,
              disabledNote: 'Avstängd eftersom uppläsningsfunktionen ovan är helt avstängd'
            })}
            ${settingRow('sound', 'Ljudeffekter', 'Strids-, träff-, mynt-, run- och bossljud')}
          </div>
        </section>

        <section class="settings-cat-card cat-play">
          <header class="settings-cat-head">
            <div class="settings-cat-title-wrap">
              <span class="settings-cat-icon">${uiIcon('card_bolt', 20)}</span>
              <div>
                <h3 class="settings-cat-title">Spelkänsla & Tempo</h3>
                <p class="settings-cat-desc">Balansera spänning och lugn studietakt</p>
              </div>
            </div>
            <span class="settings-cat-badge">${countActiveKeys(s, ['speedCrit', 'bossTimer'])}/2 på</span>
          </header>
          <div class="settings-cat-list">
            ${settingRow('speedCrit', 'Blixtsnabb CRIT (+2 bonus)', 'Snabbt rätt svar ger extraskada (noll straff om man tar god tid)')}
            ${settingRow('bossTimer', 'Tidspress på Boss-laddning', 'Spännande 15s-räddning på bossens superattack (av = lugnt läge)')}
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderSetupScreen(state: GameState, ctx: ProfileViewContext): string {
  const s = state.settings;
  const canStart = hasMath(s) || hasSwedish(s);
  const active = ctx.activeProfile;
  const savedRun = active?.activeRun ?? null;
  const savedHero = active?.savedHero ?? null;
  const clearedZones = active?.clearedZones ?? [];
  const activeName = active ? escapeHtml(active.name) : '';
  const selectedZoneMeta = getZoneMeta(state.zone);
  const selectedHeroDef = getHeroDef(state.selectedHeroId);

  const heroChoiceCard = (hid: HeroId) => {
    const def = HERO_DEFS[hid];
    const isSel = state.selectedHeroId === hid;
    const heroCardClass = hid === 'plague_necro' ? 'hero-necro' : hid === 'berserker' ? 'hero-berserker' : '';
    const badgeClass = hid === 'plague_necro' ? 'pill-swamp' : hid === 'berserker' ? 'pill-attack' : 'pill-shield';
    return `
      <button data-select-hero="${hid}" class="hero-select-card ${isSel ? 'active' : ''} ${heroCardClass}">
        <div class="hero-select-head">
          ${heroImg(2, 68, '', hid)}
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong class="card-title">${def.name}</strong>
              <span class="pill ${badgeClass}">${def.badge}</span>
              ${isSel ? `<span class="pill pill-swamp">${uiIcon('ui_cleared', 14)} Vald</span>` : ''}
            </div>
            <div class="xs muted" style="margin-top:4px;">${def.tagline}</div>
          </div>
        </div>
        <ul class="hero-select-bullets">
          ${def.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </button>
    `;
  };

  const zoneChoiceCard = (z: ZoneId) => {
    const meta = getZoneMeta(z);
    const isSel = state.zone === z;
    const isCleared = clearedZones.includes(z);
    const badge = isCleared
      ? `<span class="pill pill-swamp">${uiIcon('ui_cleared', 16)} Avklarad!</span>`
      : z === 4
        ? (active?.unlockedZone === 4 ? '<span class="pill pill-temple">Upplåst!</span>' : '<span class="pill pill-temple">NY! Slutboss</span>')
        : z === 3
          ? (active && active.unlockedZone >= 3 ? '<span class="pill pill-outpost">Upplåst!</span>' : '<span class="pill pill-outpost">Öppen!</span>')
          : z === 2
            ? (active && active.unlockedZone >= 2 ? '<span class="pill pill-swamp">Upplåst!</span>' : '<span class="pill pill-swamp">Öppen!</span>')
            : '<span class="pill">Startzon</span>';
    const zoneClass = z === 4 ? 'zone-temple' : z === 3 ? 'zone-outpost' : z === 2 ? 'zone-swamp' : '';
    const zoneEnv = getZoneEnvironments(z)[0];
    const upgradeLabel = `Uppgradering: ${selectedHeroDef.stageTitles[z]} (Stadie ${z})`;
    return `
      <button data-select-zone="${z}" class="zone-card ${isSel ? 'active' : ''} ${zoneClass}">
        <img src="${assetUrl(zoneEnv.artFile)}" width="68" height="68" alt="${meta.name}" draggable="false" class="zone-thumb" />
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong class="card-title">${meta.fullName}</strong>
            ${badge}
          </div>
          <div class="xs muted" style="margin-top:3px;">${meta.subtitle}</div>
          <div class="xs" style="margin-top:5px;font-weight:800;color:${isSel ? '#fde68a' : 'var(--muted)'};">
            ${upgradeLabel}
          </div>
        </div>
      </button>
    `;
  };

  const profilesHtml = ctx.profiles.length
    ? `
      <div class="profile-grid">
        ${ctx.profiles.map(p => {
          const isAct = p.id === active?.id;
          const run = p.activeRun;
          const pHeroId: HeroId = run?.hero.heroId ?? p.savedHero?.heroId ?? p.preferredHeroId ?? 'shadow_mage';
          const stage =
            run?.hero.stage ??
            p.savedHero?.stage ??
            (p.clearedZones.includes(4) ? 4 : p.unlockedZone === 4 ? 3 : p.unlockedZone === 3 ? 2 : p.unlockedZone === 2 ? 1 : 0);
          const runZone = run?.zone ?? 1;
          const clearedText = p.clearedZones.length
            ? p.clearedZones.map(z => `Zon ${z} ${uiIcon('ui_cleared', 15)}`).join(' • ')
            : '';
          const sub = run
            ? `Zon ${runZone} • ${uiIcon('runestone', 16)} ${run.hero.runes}/5 • ${uiIcon('ui_gold', 16)} ${run.hero.gold}`
            : clearedText
              ? `${clearedText}${p.savedHero ? ` • ${uiIcon('ui_card_back', 16)} ${p.savedHero.deck.length} kort` : ''}`
              : p.bossesDefeated > 0
                ? `${uiIcon('ui_trophy', 16)} ${p.bossesDefeated} boss besegrad`
                : 'Redo för nytt äventyr';
          return `
            <button data-select-profile="${p.id}" class="profile-card ${isAct ? 'active' : ''}">
              ${heroImg(stage, 52, '', pHeroId)}
              <div style="min-width:0;">
                <div style="font-weight:800;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)} ${isAct ? '✓' : ''}</div>
                <div class="xs muted">${sub}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `
    : '<p class="xs muted" style="margin:0;">Inga sparade konton på den här enheten än. Skriv ditt namn nedan så sparas dina <span class="hl-dmg">röda runstenar</span>, kort och avklarade zoner automatiskt!</p>';

  const savedRunZoneMeta = savedRun ? getZoneMeta(savedRun.zone ?? 1) : null;
  const savedRunHeroId: HeroId = savedRun?.hero.heroId ?? 'shadow_mage';
  const savedCampaignHeroId: HeroId = savedHero?.heroId ?? 'shadow_mage';
  const campaignTargetZone: 2 | 3 | 4 = clearedZones.includes(3) ? 4 : clearedZones.includes(2) ? 3 : 2;
  const campaignBtnLabel =
    campaignTargetZone === 4
      ? clearedZones.includes(4)
        ? `Spela Zon 4 igen med ${activeName}s ${heroTitle(4, savedCampaignHeroId)} →`
        : `Fortsätt till Zon 4: Ljusets Tempel med ${activeName}s hjälte →`
      : campaignTargetZone === 3
        ? `Fortsätt till Zon 3: Utposten med ${activeName}s hjälte →`
        : `Fortsätt till Zon 2: Träsket med ${activeName}s hjälte →`;

  const resumeBanner = savedRun && active && savedRunZoneMeta
    ? `
      <section class="panel anim-pop" style="border-color:var(--crimson-bright);background:linear-gradient(180deg, rgba(185,28,28,0.18), var(--bg-elev));display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
        <div style="display:flex;align-items:center;gap:12px;">
          ${heroImg(savedRun.hero.stage, 74, '', savedRunHeroId)}
          <div>
            <div class="eyebrow" style="color:#fca5a5;">${uiIcon('ui_card_back', 16)} Sparat äventyr för ${activeName} (${getHeroDef(savedRunHeroId).name})</div>
            <strong style="font-size:17px;">${heroTitle(savedRun.hero.stage, savedRunHeroId)} • ${savedRunZoneMeta.fullName}</strong>
            <div class="stat-row">
              <span class="hl-dmg">${uiIcon('runestone', 18)} ${savedRun.hero.runes}/5 runstenar</span>
              <span class="hl-gold">${uiIcon('ui_gold', 18)} ${savedRun.hero.gold} guld</span>
              <span class="hl-heal">${uiIcon('ui_heart', 18)} ${savedRun.hero.hp}/${savedRun.hero.maxHp}</span>
              <span class="muted">${uiIcon('ui_card_back', 18)} ${savedRun.hero.deck.length} kort</span>
            </div>
          </div>
        </div>
        <button data-action="continue-game" ${!canStart ? 'disabled' : ''} class="btn-primary">
          Fortsätt som ${activeName} →
        </button>
      </section>
    `
    : active && (clearedZones.length > 0 || (savedHero && savedHero.stage > 0))
      ? `
        <section class="panel anim-pop" style="border-color:var(--success);background:linear-gradient(180deg, rgba(34,197,94,0.14), var(--bg-elev));display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
          <div style="display:flex;align-items:center;gap:12px;">
            ${heroImg(savedHero?.stage ?? 1, 74, '', savedCampaignHeroId)}
            <div>
              <div class="eyebrow" style="color:var(--success);">${uiIcon('ui_trophy', 17)} ${clearedZones.includes(4) ? `Kampanjmästare ${activeName}` : `Sparad kampanjhjälte för ${activeName}`}</div>
              <strong style="font-size:17px;">
                ${heroTitle(savedHero?.stage ?? 1, savedCampaignHeroId)} • ${clearedZones.map(z => `Zon ${z} ${uiIcon('ui_cleared', 16)}`).join(' • ') || 'Upplåst Zon 2'}
              </strong>
              ${savedHero ? `
                <div class="stat-row">
                  <span class="hl-gold">${uiIcon('ui_gold', 18)} ${savedHero.gold} guld</span>
                  <span class="hl-heal">${uiIcon('ui_heart', 18)} ${savedHero.maxHp} Max-HP</span>
                  <span class="muted">${uiIcon('ui_card_back', 18)} ${savedHero.deck.length} kort i leken</span>
                </div>
              ` : ''}
            </div>
          </div>
          <button data-action="${campaignTargetZone === 4 ? 'advance-zone4' : campaignTargetZone === 3 ? 'advance-zone3' : 'advance-zone2'}" ${!canStart ? 'disabled' : ''} class="btn-primary">
            ${campaignBtnLabel}
          </button>
        </section>
      `
      : '';

  return `
    <div class="section-stack anim-pop">
      <section class="panel panel-hero">
        <div class="hero-evo-strip">
          ${heroImg(0, 56, '', state.selectedHeroId)}
          <span class="evo-arrow">→</span>
          ${heroImg(1, 60, '', state.selectedHeroId)}
          <span class="evo-arrow">→</span>
          ${heroImg(2, 66, '', state.selectedHeroId)}
          <span class="evo-arrow">→</span>
          ${heroImg(3, 72, '', state.selectedHeroId)}
          <span class="evo-arrow">→</span>
          ${heroImg(4, 78, '', state.selectedHeroId)}
        </div>
        <div>
          <div class="eyebrow">Zon 1: Utmarken • Zon 2: Träsket • Zon 3: Utposten • Zon 4: Ljusets Tempel</div>
          <h1 class="title-xl">Förbjuden Magi</h1>
          <p class="small muted" style="margin:6px 0 0;">
            ${state.selectedHeroId === 'plague_necro'
              ? `<em>Spela som nya hjälten <strong class="hl-heal">Pestnekromantikern</strong>!</em> Kalla fram egna <strong class="hl-heal">Pestskelett</strong>, stapla <strong class="hl-heal">Röta</strong> på fienderna och stig till mäktig <strong class="hl-gold">Pestfurste</strong>!`
              : state.selectedHeroId === 'berserker'
                ? `<em>Spela som <strong class="hl-dmg">Bestkämpen</strong>!</em> Ta smällar för att ladda <strong class="hl-dmg">Vrede</strong>, slå dubbelt med <strong class="hl-gold">1-2-Kombo</strong> och mutera till en <strong class="hl-gold">Bestfurste</strong>!`
                : `<em>Ljusguden har förbjudit all magi.</em> Samla <strong class="hl-dmg">5 röda runstenar</strong> per zon, förvandlas hela vägen till bevingad <strong class="hl-gold">Skuggfurste</strong>, och besegra slutbossen <strong class="hl-boss">Ljusguden</strong>!`}
          </p>
        </div>
      </section>

      <section class="panel section-stack">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
          <div>
            <h2 class="title-md">${uiIcon('hero0', 26)} Vem spelar?</h2>
            <p class="xs muted" style="margin:4px 0 0;">Skriv ditt namn för att skapa ett konto, eller skriv exakt samma namn igen för att ladda ditt sparade konto på den här enheten.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button data-action="toggle-album" class="btn-secondary">${uiIcon('ui_trophy', 18)} Seriealbum (${normalizeClearedBosses(active?.clearedBosses, clearedZones).length}/${ALL_BOSS_KINDS.length} • ${state.achievements.unlocked.length}/${ACHIEVEMENTS.length})</button>
            <button data-action="open-parent-overview" class="btn-secondary">${uiIcon('ui_gear', 18)} Konto & Analys</button>
          </div>
        </div>
        ${profilesHtml}
        <form id="new-profile-form" class="name-form">
          <input id="new-profile-name" type="text" maxlength="20" autocomplete="off" class="name-input" placeholder="${ctx.profiles.length ? 'Skriv ditt namn för att ladda eller lägga till konto...' : 'Skriv ditt namn (t.ex. Alvin)...'}" />
          <button type="submit" class="btn-secondary">Skapa / Ladda konto</button>
        </form>
      </section>

      ${resumeBanner}

      <section class="panel section-stack">
        <div>
          <h2 class="title-md">${uiIcon('ui_sword', 24)} Välj din hjälte (3 unika spelstilar!)</h2>
          <p class="xs muted" style="margin:4px 0 0;">Klicka på hjälten för att se alla 5 förvandlingar högst upp.</p>
        </div>
        <div class="grid-3">
          ${heroChoiceCard('shadow_mage')}
          ${heroChoiceCard('berserker')}
          ${heroChoiceCard('plague_necro')}
        </div>
      </section>

      <section class="panel section-stack">
        <div>
          <h2 class="title-md">${uiIcon('ui_card_back', 24)} Välj zon för nytt äventyr</h2>
          <p class="xs muted" style="margin:4px 0 0;">Spela hela resan från <strong>Utmarken</strong>, eller kliv rakt in i en senare zon. Vilka fiender och bossar som gömmer sig där upptäcker du först när du vänder upp kartan!</p>
        </div>
        <div class="grid-2">
          ${zoneChoiceCard(1)}
          ${zoneChoiceCard(2)}
          ${zoneChoiceCard(3)}
          ${zoneChoiceCard(4)}
        </div>
        <div class="setup-start-bar">
          ${!canStart
            ? '<span class="small" style="color:#f87171;font-weight:800;">Välj minst ett ämne i Vuxeninställningar nedan!</span>'
            : `<span class="xs muted">Vald resa: <strong class="hl-gold">${selectedZoneMeta.fullName}</strong> som <strong>${selectedHeroDef.name}</strong></span>`}
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${savedRun && active
              ? `<button data-action="start-game" ${!canStart ? 'disabled' : ''} class="btn-secondary">Starta nytt som ${selectedHeroDef.name} i ${selectedZoneMeta.shortLabel}</button>
                 <button data-action="continue-game" ${!canStart ? 'disabled' : ''} class="btn-primary">Fortsätt som ${activeName} →</button>`
              : `<button data-action="start-game" ${!canStart ? 'disabled' : ''} class="btn-primary">${activeName ? `Starta ${selectedZoneMeta.fullName} som ${selectedHeroDef.name} →` : `Starta ${selectedZoneMeta.fullName} (${selectedHeroDef.name}) →`}</button>`}
          </div>
        </div>
      </section>

      <section class="panel section-stack adult-setup-card">
        <div class="adult-setup-head">
          <div style="min-width:0;flex:1;">
            <h2 class="title-md">${uiIcon('ui_gear', 22)} Vuxeninställningar${activeName ? ` för ${activeName}` : ''}</h2>
            <p class="xs muted" style="margin:4px 0 0;">
              Sparas automatiskt på kontot och kan ändras när som helst mitt i spelet via ${uiIcon('ui_gear', 14)}-knappen.
            </p>
            ${renderAdultSettingsSummaryChips(s)}
          </div>
          <button type="button" data-action="toggle-settings-panel" class="btn-secondary" style="white-space:nowrap;">
            ${state.settingsExpanded ? 'Fäll ihop ▴' : 'Visa inställningar ▾'}
          </button>
        </div>

        ${state.settingsExpanded ? renderAdultSettingsPanel(state, false) : ''}
      </section>
    </div>
  `;
}

function renderMapScreen(state: GameState, ctx: ProfileViewContext): string {
  const h = state.hero;
  const zMeta = getZoneMeta(state.zone);
  const enemies = getEnemyTemplates(state.zone);
  const mapBoss = getBossTemplate(state.zone, state.map[3]?.[3]?.enemyIdx ?? 0);
  const bossUnlocked = h.runes >= 5;

  const tileMeta: Record<string, { label: string; sub: string }> = {
    camp: { label: 'Läger', sub: 'Vila / full HP' },
    enemy: { label: 'Fiende', sub: 'Strid -> 1 Runa' },
    trap: { label: state.zone === 4 ? 'Tempelfälla' : state.zone === 3 ? 'Vaktfälla' : state.zone === 2 ? 'Träskfälla' : 'Fälla', sub: 'Desarmera' },
    chest: { label: 'Runkista', sub: 'Skatt & HP' },
    choice: { label: 'Mystiskt val', sub: 'Välj belöning' },
    shop: { label: 'Smugglare', sub: 'Köp kort' },
    boss: { label: mapBoss.name, sub: bossUnlocked ? (state.zone === 4 ? 'UTMANA SLUTBOSS!' : 'UTMANA BOSS!') : `Kräver ${h.runes}/5 runor` }
  };

  const tilesHtml = state.map.flat().map(tile => {
    const isHeroHere = h.pos.r === tile.r && h.pos.c === tile.c;
    const revealed = isTileRevealed(state.map, tile);
    const clickable = canStepTo(state, tile);
    const meta = tileMeta[tile.type];
    const isClearedReveal = tile.cleared && tile.type !== 'camp' && tile.type !== 'shop';

    const classes = ['tile-btn'];
    if (isHeroHere) classes.push('hero-here');
    if (isClearedReveal) classes.push('cleared-tile');
    else if (!isHeroHere && tile.type === 'boss' && bossUnlocked) classes.push('boss-ready');
    else if (!isHeroHere && !revealed) classes.push('hidden-tile');
    else if (!isHeroHere && clickable) {
      classes.push('clickable-tile');
      if (tile.type === 'choice') classes.push('choice-tile');
    }

    let tileArtHtml = spriteImg('ui_card_back', 54, 'Kort', 'tile-sprite');
    let tileLabel = meta.label;

    if (tile.type === 'camp') {
      tileArtHtml = spriteImg('camp', 56, 'Läger', 'tile-sprite');
    } else if (tile.type === 'trap') {
      tileArtHtml = spriteImg('trap', 56, 'Fälla', 'tile-sprite');
    } else if (tile.type === 'chest') {
      tileArtHtml = spriteImg('chest', 56, 'Runkista', 'tile-sprite');
    } else if (tile.type === 'choice') {
      tileArtHtml = spriteImg('runestone', 54, 'Mystiskt val', 'tile-sprite anim-rune');
    } else if (tile.type === 'shop' && READY_OPTIONAL_ART.shopIcon) {
      tileArtHtml = spriteImg('shop', 56, 'Smugglare', 'tile-sprite');
    } else if (tile.type === 'enemy') {
      const tpl = enemies[tile.enemyIdx % enemies.length];
      tileArtHtml = enemyImg(tpl.kind, 58, 'tile-sprite');
      tileLabel = tpl.name;
    } else if (tile.type === 'boss') {
      const tileBoss = getBossTemplate(state.zone, tile.enemyIdx);
      tileLabel = tileBoss.name;
      tileArtHtml = `
        <div style="position:relative;display:inline-flex;align-items:center;justify-content:center;">
          ${enemyImg(tileBoss.kind, 62, bossUnlocked ? 'tile-sprite' : 'tile-sprite sprite-locked')}
          ${!bossUnlocked ? spriteImg('ui_lock', 30, 'Låst', 'tile-lock-badge') : ''}
        </div>
      `;
    }

    const inner = !revealed
      ? `${spriteImg('ui_card_back', 52, 'Dolt kort', 'tile-sprite tile-card-back')}<div class="xs muted" style="font-weight:800;">Dolt kort</div>`
      : isClearedReveal
        ? `${spriteImg('ui_cleared', 24, 'Avklarad', 'tile-cleared-seal')}${isHeroHere ? '<span class="tile-here-pill">● Här</span>' : ''}`
        : `
            <div>${tileArtHtml}</div>
            <div class="tile-label">${tileLabel}</div>
            <div class="tile-sub">${meta.sub}</div>
            ${isHeroHere ? '<span class="tile-here-pill">● Här</span>' : ''}
          `;

    return `
      <button data-tile="${tile.r},${tile.c}" ${!clickable ? 'disabled' : ''} class="${classes.join(' ')}">
        ${inner}
      </button>
    `;
  }).join('');

  const heroDef = getHeroDef(h.heroId);
  const nextStageTitle = heroDef.stageTitles[state.zone];
  const nextEvoText =
    h.stage >= state.zone
      ? `${nextStageTitle}!`
      : `${Math.max(0, 5 - h.runes)} runor kvar till ${nextStageTitle}`;

  const heroRunes = getHeroRunes(h);
  const runeSummaries = summarizeActiveRunePowers(heroRunes);
  const powersBody =
    `${heroDef.name}: ${getHeroPassiveLabel(h.heroId, h.stage)}` +
    (h.bonusDmg > 0 ? `\n\nFörbjuden Gnista: +${h.bonusDmg} extra attackskada.` : '') +
    (runeSummaries.length
      ? `\n\nAktiva Kraftrunor:\n${runeSummaries.map(s => `• ${s.name}${s.count > 1 ? ` ×${s.count}` : ''}: ${s.bonusText}`).join('\n')}`
      : '\n\nVinn strider för att samla upp till 5 Kraftrunor i zonen!');

  return `
    ${renderTopBar(state, ctx)}
    <div class="map-layout">
      <section class="panel section-stack">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <h2 class="title-md">${zMeta.fullName}</h2>
            <p class="xs muted" style="margin:3px 0 0;">
              ${bossUnlocked
                ? `Runporten är öppen! Utmana <strong class="hl-boss">${mapBoss.name}</strong> nere till höger.`
                : `Klicka på ett kort bredvid dig • <strong class="hl-dmg">${h.runes}/5 Kraftrunor</strong>`}
            </p>
          </div>
          <button data-action="go-camp" class="btn-secondary">${uiIcon('camp', 20)} Läger</button>
        </div>

        <div class="map-board-wrap">
          ${renderMapUnderlay(state.zone)}
          <div class="map-grid">${tilesHtml}</div>
        </div>
      </section>

      <aside class="panel section-stack map-sidebar-compact">
        <div style="display:flex;align-items:center;gap:11px;">
          ${heroImg(h.stage, 66, '', h.heroId)}
          <div style="min-width:0;">
            <div class="eyebrow">${heroDef.name}</div>
            <strong class="card-title">${heroTitle(h.stage, h.heroId)}${h.stage > 0 ? ` (${h.stage})` : ''}</strong>
            <div class="xs muted" style="margin-top:2px;">${nextEvoText}</div>
          </div>
        </div>

        ${renderRuneCircleAltar(heroRunes, state.zone)}

        <div class="sidebar-icon-dock">
          <button data-action="toggle-deck" class="sidebar-dock-btn">
            ${uiIcon('ui_card_back', 22)}
            <span>Kortlek (${h.deck.length})</span>
          </button>
          <button
            class="sidebar-dock-btn"
            data-info-title="${encodeURIComponent(`${heroDef.name}s krafter`)}"
            data-info-body="${encodeURIComponent(powersBody)}"
            data-info-badge="${encodeURIComponent('Hjältekraft & Runor')}"
            data-info-accent="${encodeURIComponent('#fbbf24')}"
          >
            ${uiIcon(h.heroId === 'plague_necro' ? 'ui_poison' : h.heroId === 'berserker' ? 'card_fire' : 'runestone', 22)}
            <span>Krafter</span>
          </button>
          <button
            class="sidebar-dock-btn"
            data-info-title="${encodeURIComponent('Risk & belöning på kartan')}"
            data-info-body="${encodeURIComponent('• Förlorar du en strid behåller du alla Kraftrunor och kort, men tappar 40% av ditt ospenderade guld.\n• Handla i Smugglarshopen i tid!\n• Vila vid Lägerelden när du behöver full HP.')}"
            data-info-badge="${encodeURIComponent('Speltips')}"
            data-info-accent="${encodeURIComponent('#38bdf8')}"
          >
            ${svgMiniIcon('hint', 22)}
            <span>Tips</span>
          </button>
        </div>
      </aside>
    </div>
  `;
}

function renderCombatVfx(vfx: string, seq: number): string {
  if (!vfx) return '';
  if (vfx === 'fireball') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-fireball"></div>
        <div class="vfx-impact-red"></div>
      </div>
    `;
  }
  if (vfx === 'lightning') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <svg class="vfx-bolt" viewBox="0 0 100 180" aria-hidden="true">
          <polyline points="56,4 32,74 58,78 26,174 74,90 48,86 76,12" fill="#fde047" stroke="#ef4444" stroke-width="5" stroke-linejoin="round" />
        </svg>
        <div class="vfx-impact-red"></div>
      </div>
    `;
  }
  if (vfx === 'ultimate') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-ult-flash"></div>
        <div class="vfx-ult-beam"></div>
        <svg class="vfx-bolt vfx-bolt-ult" viewBox="0 0 100 180" aria-hidden="true">
          <polyline points="56,4 28,74 60,78 22,174 78,88 46,84 78,10" fill="#fef08a" stroke="#dc2626" stroke-width="6" stroke-linejoin="round" />
        </svg>
        <div class="vfx-ult-ring"></div>
      </div>
    `;
  }
  if (vfx === 'ultimate_berserker') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-berserker-flash"></div>
        <div class="vfx-punch-burst p1">
          <span class="vfx-punch-ring"></span>
          <span class="vfx-comic-pop">PANG!</span>
        </div>
        <div class="vfx-punch-burst p2">
          <span class="vfx-punch-ring"></span>
          <span class="vfx-comic-pop">PANG!</span>
        </div>
        <div class="vfx-punch-burst p3">
          <span class="vfx-punch-ring"></span>
          <span class="vfx-comic-pop">PANG!</span>
        </div>
        <div class="vfx-punch-finisher">
          <svg class="vfx-claw-x" viewBox="0 0 140 140" aria-hidden="true">
            <path d="M18 28 Q70 64 122 114" stroke="#ef4444" stroke-width="14" stroke-linecap="round" fill="none"/>
            <path d="M24 22 Q72 60 118 106" stroke="#fef08a" stroke-width="6" stroke-linecap="round" fill="none"/>
            <path d="M122 28 Q70 64 18 114" stroke="#ef4444" stroke-width="14" stroke-linecap="round" fill="none"/>
            <path d="M116 22 Q68 60 22 106" stroke="#fef08a" stroke-width="6" stroke-linecap="round" fill="none"/>
          </svg>
          <span class="vfx-finisher-ring"></span>
          <span class="vfx-comic-pop finisher">KROSS!!</span>
        </div>
      </div>
    `;
  }
  if (vfx === 'ultimate_necro') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-necro-flash"></div>
        <div class="vfx-skel-charger c1">${skeletonMinionImg(50, true)}</div>
        <div class="vfx-skel-charger c2">${skeletonMinionImg(54, true)}</div>
        <div class="vfx-skel-charger c3">${skeletonMinionImg(50, true)}</div>
        <div class="vfx-rot-cloud"></div>
        <div class="vfx-rot-ring"></div>
        <span class="vfx-rot-bubble b1"></span>
        <span class="vfx-rot-bubble b2"></span>
        <span class="vfx-rot-bubble b3"></span>
        <span class="vfx-comic-pop necro">RÖTA!</span>
      </div>
    `;
  }
  if (vfx === 'boss_supernova') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-supernova-flash"></div>
        <div class="vfx-supernova-ring"></div>
        <span class="vfx-comic-pop supernova">SUPERNOVA!!</span>
      </div>
    `;
  }
  if (vfx === 'shield') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-shield-dome"></div>
      </div>
    `;
  }
  if (vfx === 'perfect_block') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-shield-dome vfx-shield-perfect"></div>
        <div class="vfx-counter-beam"></div>
        <div class="vfx-impact-blue"></div>
      </div>
    `;
  }
  if (vfx === 'heal') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-heal-aura"></div>
        <span class="vfx-spark s1">✦</span>
        <span class="vfx-spark s2">✦</span>
        <span class="vfx-spark s3">✦</span>
      </div>
    `;
  }
  if (vfx === 'slime_splash') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-slime-glob"></div>
        <div class="vfx-impact-green"></div>
      </div>
    `;
  }
  if (vfx === 'enemy_hit') {
    return `
      <div class="vfx-layer" data-vfx-seq="${seq}">
        <div class="vfx-enemy-slash"></div>
      </div>
    `;
  }
  return '';
}

function renderCombatScreen(state: GameState, currentMove: EnemyMove, ctx: ProfileViewContext): string {
  const cb = state.combat!;
  const h = state.hero;
  const e = cb.enemy;
  const isBerserker = h.heroId === 'berserker';
  const isNecro = h.heroId === 'plague_necro';
  const heroPct = Math.round((h.hp / h.maxHp) * 100);
  const enemyPct = Math.round((e.hp / e.maxHp) * 100);
  const charge = Math.max(0, Math.min(4, h.magicCharge ?? 0));
  const ultReady = charge >= 4;
  const skelUnitDmg = h.stage >= 3 ? 3 : 2;
  const ultDmg = isNecro ? 3 * skelUnitDmg + 6 + h.bonusDmg : (isBerserker ? 14 : 12) + h.stage * 2 + h.bonusDmg;
  const ultHeal = h.stage >= 4 ? 6 : 4;
  const dmgRageGain = h.stage >= 3 ? 2 : 1;

  const chargeOrbs = Array.from({ length: 4 }, (_, i) =>
    `<span class="magic-orb ${isNecro ? 'necro-orb' : isBerserker ? 'rage-orb' : ''} ${i < charge ? 'filled' : ''}"></span>`
  ).join('');

  const ultInfoTitle = isNecro ? 'Benkraft & Pestarmé' : isBerserker ? 'Vrede & Bestvrål' : 'Röd Supermagi';
  const ultInfoBody = isNecro
    ? `Varje rätt svar ger +1 Benkraft. När ett Pestskelett offras för att rädda dig får du också +1 Benkraft!\n\nVid 4/4 kan du kalla Pestarmén gratis: 3 Pestskelett anfaller + ${ultDmg} skada + 3 Röta.`
    : isBerserker
      ? `Varje träff ger +1 Vrede. Tar du skada får du +${dmgRageGain} Vrede!\n\nVid 4/4 kan du släppa loss Bestvrål gratis: 3 snabba slag + KROSS (${ultDmg} skada) och läker +${ultHeal} HP.`
      : `Varje rätt svar ger +1 röd laddning.\n\nVid 4/4 kan du släppa loss Blodstorm gratis: ${ultDmg} skada och +3 Sköld utan fråga!`;

  const ultHelpBtn = infoIconBtn('<span class="mini-q-mark">?</span>', ultInfoTitle, ultInfoBody, {
    badge: 'Superkraft',
    accent: isNecro ? '#4ade80' : '#fbbf24',
    extraClass: 'ult-help-btn'
  });

  const ultimateBarHtml = isNecro
    ? `
      <div class="ult-bar necro-bar ${ultReady ? 'ready' : ''}">
        <div class="ult-bar-left">
          <span class="ult-title">${uiIcon('ui_poison', 20)} Benkraft</span>
          <div class="magic-orb-row" aria-label="Benkraft ${charge} av 4">${chargeOrbs}</div>
          <span class="xs" style="font-weight:900;color:${ultReady ? '#bef264' : '#86efac'};">${charge}/4</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${ultReady && cb.phase === 'choose_card'
            ? `<button data-action="cast-ultimate" class="btn-ult btn-ult-necro">${uiIcon('ui_poison', 19)} PESTARMÉ! (${ultDmg}${uiIcon('ui_sword', 16)})</button>`
            : ultHelpBtn}
        </div>
      </div>
    `
    : isBerserker
      ? `
        <div class="ult-bar rage-bar ${ultReady ? 'ready' : ''} ${cb.rageFlash ? 'rage-flash' : ''}">
          <div class="ult-bar-left">
            <span class="ult-title">${uiIcon('card_fire', 20)} Vrede</span>
            <div class="magic-orb-row" aria-label="Vrede ${charge} av 4">${chargeOrbs}</div>
            <span class="xs" style="font-weight:900;color:${ultReady ? '#fde047' : '#fca5a5'};">${charge}/4</span>
            ${cb.rageFlash ? `<span class="pill pill-attack rage-gain-badge">+${dmgRageGain}!</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            ${ultReady && cb.phase === 'choose_card'
              ? `<button data-action="cast-ultimate" class="btn-ult">${uiIcon('card_storm', 20)} BESTVRÅL! (${ultDmg}${uiIcon('ui_sword', 16)})</button>`
              : ultHelpBtn}
          </div>
        </div>
      `
      : `
        <div class="ult-bar ${ultReady ? 'ready' : ''}">
          <div class="ult-bar-left">
            <span class="ult-title">${uiIcon('card_fire', 20)} Supermagi</span>
            <div class="magic-orb-row" aria-label="Magiladdning ${charge} av 4">${chargeOrbs}</div>
            <span class="xs muted" style="font-weight:800;">${charge}/4</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            ${ultReady && cb.phase === 'choose_card'
              ? `<button data-action="cast-ultimate" class="btn-ult">${uiIcon('card_storm', 20)} BLODSTORM! (${ultDmg}${uiIcon('ui_sword', 16)})</button>`
              : ultHelpBtn}
          </div>
        </div>
      `;

  let actionPanel = '';

  const activeRuneSummaries = summarizeActiveRunePowers(getHeroRunes(h));
  const dockIcons: string[] = activeRuneSummaries.map(s => {
    const def = RUNE_DEFS[s.kind];
    return infoIconBtn(
      renderRuneStoneSvg(s.kind, 22),
      `${def.name}${s.count > 1 ? ` ×${s.count}` : ''} (${s.bonusText})`,
      def.desc,
      { badge: 'Kraftruna', accent: s.color, countText: s.count > 1 ? `×${s.count}` : undefined }
    );
  });
  if (isNecro && cb.skeletons > 0) {
    dockIcons.push(
      infoIconBtn(
        '<span style="font-size:16px;line-height:1;">🦴</span>',
        `Pestskelett (${cb.skeletons}/3)`,
        `Varje tur gör dina ${cb.skeletons} Pestskelett ${cb.skeletons * skelUnitDmg} skada och +${cb.skeletons} Röta på fienden. De kan också offra sig för att stoppa en attack!`,
        { badge: 'Armé', accent: '#4ade80', countText: String(cb.skeletons) }
      )
    );
  }
  if (isBerserker && h.stage >= 2) {
    dockIcons.push(
      infoIconBtn(
        uiIcon('ui_heart', 18),
        'Besthand (Helande slag)',
        'När Bestkämpen gör 6 eller mer skada i en träff läker han automatiskt +2 HP!',
        { badge: 'Hjältekraft', accent: '#ef4444' }
      )
    );
  }
  if (state.settings.speedCrit) {
    dockIcons.push(
      infoIconBtn(
        uiIcon('card_bolt', 18),
        'Blixtsvar (+2 CRIT)',
        'Svara rätt snabbt (utan ledtråd) för att få +2 extra skada i CRIT-bonus! Ingen straff om du tar god tid på dig.',
        { badge: 'Bonus', accent: '#fbbf24' }
      )
    );
  }
  if (cb.combo >= 2) {
    dockIcons.push(
      infoIconBtn(
        uiIcon('card_fire', 18),
        `${cb.combo} i rad-COMBO!`,
        `Du har svarat rätt ${cb.combo} gånger i rad! Alla attacker får +1 kombobonus (och ännu mer med Blixtruna).`,
        { badge: 'Kombo', accent: '#f97316', countText: `×${cb.combo}` }
      )
    );
  }
  if (cb.lockedCardIdx !== null) {
    dockIcons.push(
      infoIconBtn(
        uiIcon('ui_lock', 18),
        'Magiförbud!',
        `${e.name} har låst 1 av dina 3 kort denna tur. Spela ett av de andra två korten!`,
        { badge: 'Låst kort', accent: '#f87171' }
      )
    );
  }

  if (cb.phase === 'choose_card') {
    actionPanel = `
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${ultimateBarHtml}
        <div class="combat-choose-row">
          <strong class="small">Tur ${cb.turn} • Välj ett kort:</strong>
          ${dockIcons.length ? `<div class="mini-icon-dock">${dockIcons.join('')}</div>` : ''}
        </div>
        <div class="grid-3">
          ${cb.hand.map((card, idx) => {
            const isLocked = cb.lockedCardIdx === idx;
            const typeTag =
              card.summonSkeletons && card.type !== 'shield'
                ? 'Pestskelett'
                : card.rotBurstMult
                  ? 'Röt-smäll'
                  : card.hits && card.hits > 1
                    ? '1-2-Kombo'
                    : card.counter
                      ? 'Mot-smäll'
                      : card.type === 'attack'
                        ? 'Attack'
                        : card.type === 'shield'
                          ? 'Skydd'
                          : 'Special';
            const pillClass = card.type === 'attack' ? 'pill-attack' : card.type === 'shield' ? 'pill-shield' : 'pill-special';
            const cardClass = `card-${card.type}`;
            const elem = cardElement(card);
            const fireBonus = card.dmg > 0 && elem === 'fire' && e.weakness === 'fire';
            const boltBonus = card.dmg > 0 && elem === 'bolt' && (e.shield > 0 || e.weakness === 'bolt');
            const curesPoison = card.heal > 0 && cb.heroPoison > 0;
            const smartTip = isLocked
              ? `<span class="card-locked-badge">${uiIcon('ui_lock', 14)} LÅST AV INKVISITORN!</span>`
              : curesPoison
                ? `<span class="smart-tag smart-cure">${uiIcon('card_potion', 15)} BOTAR GIFT!</span>`
                : e.dodge > 0 && card.hits && card.hits > 1
                  ? `<span class="smart-tag smart-bolt">💨 BRYTER UNDVIKA + TRÄFFAR!</span>`
                  : card.rotBurstMult && cb.enemyRot > 0
                    ? `<span class="smart-tag smart-fire">${uiIcon('ui_poison', 15)} SPRÄNGER ${cb.enemyRot} RÖTA (+${cb.enemyRot * card.rotBurstMult} SKADA)!</span>`
                    : card.triggerSkeletons && cb.skeletons > 0
                      ? `<span class="smart-tag smart-cure">🦴 ALLA ${cb.skeletons} SKELETT SLÅR (+${cb.skeletons * skelUnitDmg})!</span>`
                      : card.summonSkeletons && cb.skeletons < 3
                        ? `<span class="smart-tag smart-cure">🦴 +${Math.min(card.summonSkeletons, 3 - cb.skeletons)} PESTSKELETT!</span>`
                        : card.rot
                          ? `<span class="smart-tag smart-cure">${uiIcon('ui_poison', 15)} +${card.rot} RÖTA!</span>`
                          : card.counter && currentMove.type === 'attack'
                            ? `<span class="smart-tag smart-bolt">${uiIcon('ui_sword', 15)} SLÅR TILLBAKA ${card.counter} SKADA!</span>`
                            : card.hits && card.hits > 1
                              ? `<span class="smart-tag smart-fire">${uiIcon('card_bolt', 15)} 2 SNABBA SLAG!</span>`
                              : fireBonus
                                ? `<span class="smart-tag smart-fire">${uiIcon('card_fire', 15)} +2 SVAGHET!</span>`
                                : boltBonus
                                  ? `<span class="smart-tag smart-bolt">${uiIcon('card_bolt', 15)} ${e.shield > 0 ? 'KROSSAR SKÖLD!' : 'GENOM SKÖLD!'}</span>`
                                  : '';
            return `
              <button data-card="${idx}" ${isLocked ? 'disabled' : ''} class="hand-card ${cardClass} ${isLocked ? 'card-locked' : smartTip ? 'hand-card-smart' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  ${renderCardIcon(card.id, card.icon, 48, true)}
                  <span class="pill ${pillClass}">${typeTag}</span>
                </div>
                ${smartTip}
                <div>
                  <div class="card-title">${card.name}</div>
                  <div class="card-desc">
                    ${formatGameText(card.desc)}${card.dmg && (h.bonusDmg + countHeroRune(h, 'fire')) > 0 ? ` <span class="hl-heal">(+${h.bonusDmg + countHeroRune(h, 'fire')} bonus${card.hits && card.hits > 1 ? '/slag' : ''})</span>` : ''}
                  </div>
                </div>
                <div class="xs" style="color:${isLocked ? '#fca5a5' : 'var(--brass)'};font-weight:900;padding-top:8px;border-top:1px solid var(--border);">${isLocked ? 'Förbjudet denna tur' : 'Spela kort →'}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if ((cb.phase === 'question' || cb.phase === 'charge_question') && cb.question) {
    const isCharge = cb.phase === 'charge_question';
    const q = cb.question;
    const promptClass = q.prompt.length > 36 ? 'q-prompt-story' : 'q-prompt-short';
    const isMultiHit = !isCharge && cb.multiHitTotal > 1;
    const punchLabel =
      cb.multiHitStep === 1
        ? `SLAG 1 AV ${cb.multiHitTotal} (Vänster näve!)`
        : `SLAG ${cb.multiHitStep} AV ${cb.multiHitTotal} (${h.stage >= 2 ? 'Höger bestklo!' : 'Höger näve!'} PANG!)`;
    const selectedCardBadge = cb.selectedCard
      ? `${renderCardIcon(cb.selectedCard.id, cb.selectedCard.icon, 20, false)} ${cb.selectedCard.name} • ${q.topic}`
      : q.topic;

    actionPanel = `
      <div class="q-box ${isCharge ? 'charge-box' : ''} ${isMultiHit ? 'multi-hit-box' : ''} anim-pop">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="pill ${isCharge || isMultiHit ? 'pill-attack' : ''}">
              ${isCharge ? `${uiIcon('card_storm', 18)} BRYT LADDNINGEN (${cb.chargeProgress + 1}/${cb.chargeGoal})` : selectedCardBadge}
            </span>
            ${isMultiHit ? `<span class="pill multi-hit-pill">${uiIcon('card_fire', 16)} ${punchLabel}</span>` : ''}
            ${q.isReview ? `<span class="xs hl-gold" style="font-weight:900;">${svgMiniIcon('sync', 15)} Revanschfråga!</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${isCharge && state.settings.bossTimer ? `
              <div style="display:flex;align-items:center;gap:6px;">
                <div style="width:96px;height:11px;border-radius:999px;background:var(--surface);border:1px solid var(--border-strong);overflow:hidden;">
                  <div id="charge-timer-fill" style="height:100%;background:var(--crimson-bright);transition:width 0.7s linear;width:${(cb.chargeTimeLeft / 15) * 100}%"></div>
                </div>
                <span id="charge-timer-text" class="small" style="font-family:monospace;font-weight:900;color:#fca5a5;">${cb.chargeTimeLeft}s</span>
              </div>
            ` : ''}
            ${q.hintHtml ? `<button data-action="toggle-hint-q" class="btn-hint ${cb.showHint ? 'active' : ''}">${cb.showHint ? (q.topic.startsWith('Klockan') ? `${svgMiniIcon('hint', 17)} Dölj klocktips` : q.subject === 'svenska' ? `${svgMiniIcon('book', 17)} Dölj tips` : `${uiIcon('runestone', 17)} Dölj Runtavla`) : (q.topic.startsWith('Klockan') ? `${svgMiniIcon('hint', 17)} Visa klocktips` : q.subject === 'svenska' ? `${svgMiniIcon('hint', 17)} Visa bokstavstips` : `${svgMiniIcon('hint', 17)} Visa Runtavla`)}</button>` : ''}
            ${state.settings.readAloud ? `<button data-action="speak-q" class="btn-secondary">${svgMiniIcon('sound', 17)} Läs upp</button>` : ''}
          </div>
        </div>

        <div style="padding:6px 0;">
          ${q.visualHtml || ''}
          <div class="${promptClass}">${formatQuestionPrompt(q.prompt, q.subject)}</div>
          ${cb.showHint && q.hintHtml ? q.hintHtml : ''}
        </div>

        <div class="answer-grid">
          ${q.choices.map((ch, i) => {
            const visualChoice = q.choiceHtml?.[ch];
            if (visualChoice) {
              return `
                <button data-answer="${encodeURIComponent(ch)}" class="answer-btn answer-btn-visual" aria-label="${escapeHtml(ch)}">
                  <span class="answer-num-badge">${i + 1}.</span>
                  ${visualChoice}
                </button>
              `;
            }
            return `
              <button data-answer="${encodeURIComponent(ch)}" class="answer-btn">
                <span class="xs muted" style="margin-right:7px;">${i + 1}.</span>${escapeHtml(ch)}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if (cb.phase === 'feedback' && cb.feedback) {
    actionPanel = `
      <div class="banner ${cb.feedback.correct ? 'ok' : 'warn'} anim-pop">
        <div style="font-size:20px;font-weight:900;">${cb.feedback.correct ? `${uiIcon('ui_cleared', 22)} Rätt svar!` : `${svgMiniIcon('hint', 21)} Inte riktigt!`}</div>
        <div class="small" style="margin-top:6px;font-weight:700;">${formatGameText(cb.feedback.text)}</div>
      </div>
    `;
  } else if (cb.phase === 'win' && cb.winReward) {
    const rw = cb.winReward;
    const healAmt = rw.healGain ?? 3;
    const pickedDef = rw.pickedRune ? RUNE_DEFS[rw.pickedRune] : null;
    const needsRunePick = Boolean(rw.runeChoices && !rw.pickedRune);

    const runePickHtml = needsRunePick && rw.runeChoices
      ? `
        <div class="rune-pick-panel">
          <div class="eyebrow" style="color:#fde047;text-align:center;">✨ VÄLJ 1 AV 2 KRAFTRUNOR TILL DIN RUN-CIRKEL (${h.runes + 1}/5)</div>
          <div class="grid-2" style="width:100%;margin-top:8px;">
            ${rw.runeChoices
              .map(kind => {
                const def = RUNE_DEFS[kind];
                return `
                  <button data-pick-rune="${kind}" class="rune-choice-card" style="--rune-col:${def.color};">
                    <div class="rune-choice-icon">${renderRuneStoneSvg(kind, 48, 'anim-rune')}</div>
                    <div class="rune-choice-body">
                      <strong style="color:${def.glow};font-size:16.5px;">${def.name}</strong>
                      <span class="rune-choice-power" style="color:${def.color};">${def.shortPower}</span>
                      <span class="xs muted">${def.desc}</span>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : pickedDef
        ? `
          <div class="rune-picked-banner anim-pop" style="border-color:${pickedDef.color};background:${pickedDef.color}1e;">
            ${renderRuneStoneSvg(pickedDef.kind, 38, 'anim-rune')}
            <div>
              <strong style="color:${pickedDef.glow};">${pickedDef.name} tänd i din Run-cirkel (${h.runes}/5)!</strong>
              <div class="xs muted">${pickedDef.desc}</div>
            </div>
          </div>
        `
        : `<span class="hl-dmg" style="font-weight:800;">${uiIcon('runestone', 20)} Run-cirkeln är redan full (5/5)!</span>`;

    const continueBtnHtml = needsRunePick
      ? ''
      : rw.triggersUpgrade
        ? `<button data-action="trigger-rune-upgrade" class="btn-primary anim-pop">🔥 5/5 Runor tända! Släpp lös förvandlingen →</button>`
        : `<button data-action="back-to-map" class="btn-primary">Tillbaka till kortkartan →</button>`;

    actionPanel = `
      <div class="banner ok anim-pop" style="display:flex;flex-direction:column;align-items:center;gap:14px;">
        <div class="title-md" style="font-size:22px;">${uiIcon('ui_trophy', 26)} Seger mot ${e.name}!</div>
        <div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;font-weight:800;font-size:16px;">
          <span class="hl-gold">${uiIcon('ui_gold', 20)} +${rw.goldGain} guld${rw.goldBonus ? ` (+${rw.goldBonus} Guldruna)` : ''}</span>
          <span class="hl-heal">${uiIcon('ui_heart', 20)} +${healAmt} HP vila${healAmt > 3 ? ' (Livsruna!)' : ''}</span>
        </div>
        ${runePickHtml}
        ${continueBtnHtml}
      </div>
    `;
  } else if (cb.phase === 'boss_transform') {
    const chWord = isNecro ? 'Benkraft' : isBerserker ? 'Vrede' : 'Magiladdning';
    actionPanel = `
      <div class="boss-transform-panel anim-pop">
        <div class="eyebrow" style="color:#fde047;">☀️ FORM 2 VAKNAR!</div>
        <div class="title-md" style="font-size:21px;color:#fef3c7;">${escapeHtml(e.name)}</div>
        <div class="small" style="color:#fde68a;max-width:520px;line-height:1.45;">
          Ljusguden spränger himlen i bländande solsken och reser sig med <strong>${e.maxHp} HP</strong>, <strong>+${e.shield} Sköld</strong>, <strong>Solbarriär</strong> och helt nya attacker!
        </div>
        <div class="boss-transform-pills">
          <span class="pill hl-heal">${uiIcon('ui_heart', 16)} Andningspaus: +10 HP</span>
          <span class="pill hl-gold">⚡ +1 ${chWord}</span>
        </div>
        <button type="button" data-action="continue-boss-phase2" class="btn-primary" style="padding:12px 24px;font-size:16px;min-height:46px;">
          ⚔️ Ta fajten mot Form 2!
        </button>
      </div>
    `;
  }

  const heroStatusIcons: string[] = [];
  if (cb.heroCounter > 0) {
    heroStatusIcons.push(
      infoIconBtn(
        uiIcon('ui_sword', 18),
        `Mot-smäll redo (${cb.heroCounter} skada)`,
        `När fienden anfaller slår du automatiskt tillbaka med ${cb.heroCounter} skada!`,
        { badge: 'Status', accent: '#fbbf24', countText: `↩${cb.heroCounter}` }
      )
    );
  }
  if (cb.stickyPenalty > 0) {
    heroStatusIcons.push(
      infoIconBtn(
        '<span style="font-size:15px;">🟢</span>',
        `Klibbigt Slem (-${cb.stickyPenalty} sköld)`,
        `Ditt nästa skyddskort ger ${cb.stickyPenalty} mindre Sköld på grund av klibbigt slem.`,
        { badge: 'Nackdel', accent: '#84cc16', countText: `-${cb.stickyPenalty}` }
      )
    );
  }
  if (cb.heroPoison > 0) {
    const cureName = isNecro ? 'Själ-skörd' : isBerserker ? 'Stridsvrål' : 'Lila Brygd';
    heroStatusIcons.push(
      infoIconBtn(
        uiIcon('ui_poison', 18),
        `Förgiftad (${cb.heroPoison} turer)`,
        `Du tar 1 giftskada i slutet av turen. Spela ${cureName} för att bota giftet direkt!`,
        { badge: 'Gift', accent: '#22c55e', countText: String(cb.heroPoison) }
      )
    );
  }

  const enemyStatusIcons: string[] = [];
  if (e.traitLabel) {
    enemyStatusIcons.push(
      infoIconBtn('<span class="mini-q-mark">i</span>', `${e.name}s specialknep`, e.traitLabel, {
        badge: 'Fiendens knep',
        accent: '#f59e0b'
      })
    );
  }
  if (e.weakness === 'fire') {
    enemyStatusIcons.push(
      infoIconBtn(
        uiIcon('card_fire', 18),
        'Svag mot Eld (+2 skada)',
        `${e.name} tar +2 extra skada från alla Eld-kort!`,
        { badge: 'Svaghet', accent: '#ef4444' }
      )
    );
  } else if (e.weakness === 'bolt') {
    enemyStatusIcons.push(
      infoIconBtn(
        uiIcon('card_bolt', 18),
        'Svag mot Blixt',
        `Blixt-kort skär rakt igenom ${e.name}s Sköld och krossar rustningen (+1 bonus)!`,
        { badge: 'Svaghet', accent: '#38bdf8' }
      )
    );
  }
  if (e.dodge > 0) {
    enemyStatusIcons.push(
      infoIconBtn(
        '<span style="font-size:15px;">💨</span>',
        `Undvika (${e.dodge})`,
        `${e.name} swishar förbi ditt första vanliga slag! 1-2-Kombo, Pestskelett och Röta träffar ändå.`,
        { badge: 'Fiendestatus', accent: '#38bdf8', countText: String(e.dodge) }
      )
    );
  }
  if (e.sunBarrier) {
    enemyStatusIcons.push(
      infoIconBtn(
        '<span style="font-size:15px;">☀️</span>',
        'Solbarriär aktiv',
        'Halverar skadan på ditt första slag och spricker sedan bort!',
        { badge: 'Fiendestatus', accent: '#fde047' }
      )
    );
  }
  const isPhase2Boss = (e.form ?? 1) >= 2;
  if (e.enraged) {
    const rageTitle = isPhase2Boss ? 'Form 2: SUPERNOVA!' : 'Vildsvins-ilska (+2)';
    const rageBody = isPhase2Boss
      ? 'Ljusguden är i sin sanna Supernova-form med nya dubbelstrålar, kortlås och 20-skada SUPERNOVA!'
      : `${e.name} är rasande under halva HP och gör +2 extra skada!`;
    enemyStatusIcons.push(
      infoIconBtn(
        isPhase2Boss ? '<span style="font-size:15px;">🌟</span>' : '<span style="font-size:15px;">🔥</span>',
        rageTitle,
        rageBody,
        {
          badge: isPhase2Boss ? 'FORM 2' : 'Rasande!',
          accent: isPhase2Boss ? '#fde047' : '#ef4444',
          countText: isPhase2Boss ? 'II' : '+2'
        }
      )
    );
  }
  if (e.trait === 'thorn_shield' && e.shield > 0) {
    enemyStatusIcons.push(
      infoIconBtn(
        '<span style="font-size:15px;">🌿</span>',
        'Taggsköld aktiv',
        'Vanliga slag mot skölden sticks tillbaka 1 skada. Eld- och Blixtkort bränner rakt igenom utan stick!',
        { badge: 'Fiendestatus', accent: '#4ade80' }
      )
    );
  }
  if (cb.enemyRot > 0) {
    enemyStatusIcons.push(
      infoIconBtn(
        uiIcon('ui_poison', 18),
        `${cb.enemyRot} Röta`,
        `${e.name} tar ${cb.enemyRot} rötskada i slutet av turen (går rakt genom sköld!).`,
        { badge: 'Röta', accent: '#84cc16', countText: String(cb.enemyRot) }
      )
    );
  }

  const intentCompactVal =
    currentMove.type === 'charge'
      ? `<strong class="hl-boss">🚨 ${currentMove.val}!</strong>`
      : currentMove.type === 'shield'
        ? `<strong class="hl-shield">+${currentMove.val}</strong>`
        : `<strong class="hl-dmg">${currentMove.hits && currentMove.hits > 1 ? `${currentMove.hits}×` : ''}${currentMove.val}</strong>`;

  const skeletonsArenaHtml = isNecro
    ? `
      <div class="skel-squad-row" aria-label="Pestskelett ${cb.skeletons} av 3">
        ${Array.from({ length: 3 }, (_, i) =>
          i < cb.skeletons
            ? `<span class="skel-slot filled">${skeletonMinionImg(44, h.stage >= 3)}</span>`
            : `<span class="skel-slot empty">🦴</span>`
        ).join('')}
      </div>
    `
    : '';

  const isQuestionFocus = cb.phase === 'question' || cb.phase === 'charge_question';
  const bossSpeechHtml =
    cb.bossSpeech && !isQuestionFocus
      ? `<div class="boss-speech-bubble anim-pop" role="status">"${escapeHtml(cb.bossSpeech)}"</div>`
      : '';

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack ${isQuestionFocus ? 'combat-question-focus' : ''}">
      <div class="arena ${cb.arenaShake ? 'arena-shake' : ''} ${isPhase2Boss ? 'arena-supernova' : ''}">
        ${renderEnvLayer(cb.envId)}
        ${renderCombatVfx(cb.vfx, cb.vfxSeq)}
        <div class="fighter-col">
          ${cb.heroFloat ? `<div class="float-dmg hero">${cb.heroFloat}</div>` : ''}
          ${heroStatusIcons.length ? `<div class="status-icon-row">${heroStatusIcons.join('')}</div>` : ''}
          <div class="${cb.heroAnim || 'anim-float'}">${heroImg(h.stage, isQuestionFocus ? 114 : 140, 'combat-sprite', h.heroId)}</div>
          ${skeletonsArenaHtml}
          <div class="hp-wrap">
            <div class="hp-meta">
              <span>${playerDisplayName(ctx)}</span>
              <span><span class="hl-heal">${uiIcon('ui_heart', 17)} ${h.hp}/${h.maxHp}</span> ${cb.heroShield > 0 ? `<span class="hl-shield">${uiIcon('ui_shield', 17)} ${cb.heroShield}</span>` : ''}</span>
            </div>
            <div class="hp-track"><div class="hp-fill hero" style="width:${heroPct}%"></div></div>
          </div>
        </div>

        <div class="fighter-col">
          ${cb.enemyFloat ? `<div class="float-dmg enemy">${cb.enemyFloat}</div>` : ''}
          ${bossSpeechHtml}
          <button
            class="intent-pill compact ${currentMove.type === 'charge' ? 'charge' : ''}"
            data-info-title="${encodeURIComponent(`Fiendens nästa drag: ${currentMove.name}`)}"
            data-info-body="${encodeURIComponent(currentMove.desc)}"
            data-info-badge="${encodeURIComponent(e.name)}"
            data-info-accent="${encodeURIComponent(currentMove.type === 'charge' ? '#ef4444' : currentMove.type === 'shield' ? '#38bdf8' : '#f59e0b')}"
          >
            ${enemyMoveIcon(currentMove, 19)}
            <span>${currentMove.name}</span>
            ${intentCompactVal}
          </button>
          ${enemyStatusIcons.length ? `<div class="status-icon-row">${enemyStatusIcons.join('')}</div>` : ''}
          <div class="${cb.enemyAnim || 'anim-float'} ${isPhase2Boss ? 'boss-supernova-wrap' : ''}">${enemyImg(isPhase2Boss && e.kind === 'light_god' ? 'light_god_form2' : e.kind, isQuestionFocus ? (e.isBoss ? 126 : 114) : (e.isBoss ? 158 : 140), `${e.isBoss ? 'combat-boss-sprite' : 'combat-sprite'} ${isPhase2Boss ? 'boss-supernova-sprite' : ''}`.trim())}</div>
          <div class="hp-wrap">
            <div class="hp-meta">
              <span style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;">${e.name}${isPhase2Boss ? '<span class="phase2-badge">FORM 2</span>' : ''}</span>
              <span><span class="hl-dmg">${uiIcon('ui_heart', 17)} ${e.hp}/${e.maxHp}</span> ${e.shield > 0 ? `<span class="hl-shield">${uiIcon('ui_shield', 17)} ${e.shield}</span>` : ''}</span>
            </div>
            <div class="hp-track"><div class="hp-fill enemy ${isPhase2Boss ? 'phase2' : ''}" style="width:${enemyPct}%"></div></div>
          </div>
        </div>
      </div>

      ${!isQuestionFocus ? `<div class="combat-log">${formatGameText(cb.log)}</div>` : ''}
      ${actionPanel}
    </section>
  `;
}

function renderEventScreen(state: GameState, ctx: ProfileViewContext): string {
  const ev = state.eventData!;

  if (ev.kind === 'choice' && ev.scenario) {
    const sc = ev.scenario;
    const pickedOpt = ev.chosenOption ?? null;
    const q = ev.question ?? null;
    const optBadgeHtml = (isBrave: boolean) =>
      isBrave ? `${uiIcon('card_fire', 16)} Modigt val` : `${uiIcon('ui_shield', 16)} Tryggt val`;

    return `
      ${renderTopBar(state, ctx)}
      <section class="panel section-stack anim-pop event-card" style="max-width:720px;margin:0 auto;width:100%;">
        <div class="event-banner">
          ${renderEnvLayer(ev.envId)}
          <div class="event-banner-inner">
            <div style="display:flex;align-items:center;gap:14px;">
              ${spriteImg(sc.art, 78, sc.title)}
              <div>
                <div class="eyebrow" style="color:var(--brass);">${uiIcon('runestone', 16)} Mystisk händelse</div>
                <h2 class="title-md">${sc.title}</h2>
                <p class="small muted" style="margin:5px 0 0;"><em>${formatGameText(sc.story)}</em></p>
              </div>
            </div>
            ${q ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${!ev.resolved && q.hintHtml ? `<button data-action="toggle-hint-ev" class="btn-hint ${ev.showHint ? 'active' : ''}">${ev.showHint ? (q.topic.startsWith('Klockan') ? `${svgMiniIcon('hint', 17)} Dölj klocktips` : q.subject === 'svenska' ? `${svgMiniIcon('book', 17)} Dölj tips` : `${uiIcon('runestone', 17)} Dölj Runtavla`) : (q.topic.startsWith('Klockan') ? `${svgMiniIcon('hint', 17)} Visa klocktips` : q.subject === 'svenska' ? `${svgMiniIcon('hint', 17)} Visa bokstavstips` : `${svgMiniIcon('hint', 17)} Visa Runtavla`)}</button>` : ''}
                ${state.settings.readAloud ? `<button data-action="speak-ev" class="btn-secondary">${svgMiniIcon('sound', 17)} Läs upp</button>` : ''}
              </div>
            ` : ''}
          </div>
        </div>

        ${!pickedOpt ? `
          <div style="display:flex;flex-direction:column;gap:10px;">
            <strong class="small" style="text-align:center;">Vad väljer du, ${playerDisplayName(ctx)}?</strong>
            <div class="grid-2">
              ${sc.options.map(opt => {
                const cantAfford = opt.goldCost > 0 && state.hero.gold < opt.goldCost;
                const isBrave = opt.id === 'brave';
                return `
                  <button data-choice-opt="${opt.id}" ${cantAfford ? 'disabled' : ''} class="hand-card ${isBrave ? 'card-attack' : 'card-shield'}" style="${cantAfford ? 'opacity:0.48;cursor:not-allowed;' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span class="pill ${isBrave ? 'pill-attack' : 'pill-shield'}">${optBadgeHtml(isBrave)}</span>
                      ${opt.goldCost > 0 ? `<span class="pill hl-gold">${uiIcon('ui_gold', 16)} ${opt.goldCost} guld</span>` : '<span class="pill pill-swamp">Gratis</span>'}
                    </div>
                    <div>
                      <div class="card-title">${opt.title}</div>
                      <div class="card-desc">${formatGameText(opt.desc)}</div>
                    </div>
                    <div class="xs" style="color:${cantAfford ? '#fca5a5' : 'var(--brass)'};font-weight:900;padding-top:8px;border-top:1px solid var(--border);">
                      ${cantAfford ? `Kräver ${opt.goldCost} guld` : 'Välj detta →'}
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : q ? `
          <div class="event-q-box anim-pop">
            <div class="eyebrow" style="margin-bottom:8px;">${optBadgeHtml(pickedOpt.id === 'brave')} • ${q.topic}</div>
            ${q.visualHtml || ''}
            <div class="${q.prompt.length > 36 ? 'q-prompt-story' : 'q-prompt-short'}">${formatQuestionPrompt(q.prompt, q.subject)}</div>
            ${ev.showHint && q.hintHtml ? q.hintHtml : ''}
          </div>

          ${!ev.resolved ? `
            <div class="answer-grid">
              ${q.choices.map(ch => {
                const visualChoice = q.choiceHtml?.[ch];
                if (visualChoice) {
                  return `<button data-ev-answer="${encodeURIComponent(ch)}" class="answer-btn answer-btn-visual" aria-label="${escapeHtml(ch)}">${visualChoice}</button>`;
                }
                return `<button data-ev-answer="${encodeURIComponent(ch)}" class="answer-btn">${escapeHtml(ch)}</button>`;
              }).join('')}
            </div>
          ` : `
            <div class="banner ${ev.won ? 'ok' : 'warn'} anim-pop" style="display:flex;flex-direction:column;align-items:center;gap:12px;">
              <div style="font-weight:800;font-size:17px;">${ev.won ? uiIcon('ui_cleared', 20) : svgMiniIcon('hint', 20)} ${formatGameText((ev.resultText ?? '').replace(/^[✨💡\s]+/, ''))}</div>
              <button data-action="back-to-map" class="btn-primary">Fortsätt utforska →</button>
            </div>
          `}
        ` : ''}
      </section>
    `;
  }

  const isTrap = ev.kind === 'trap';
  const chestGold = getChestGoldReward(state.zone);

  if (!isTrap && ev.runeSnake) {
    const snake = ev.runeSnake;
    const head = snake.path[snake.progress];
    const goal = snake.path[snake.path.length - 1];
    const totalSteps = snake.path.length - 1;
    const chestTitle =
      state.zone === 4
        ? 'Gyllene skattkistans runlås!'
        : state.zone === 3
          ? 'Fästningens runlås!'
          : state.zone === 2
            ? 'Sjunkna kistans runlås!'
            : 'Runkistans magiska runlås!';

    // Build SVG polyline connecting lit snake stones (and dashed solution if lock jammed)
    const litPoints = snake.path
      .slice(0, snake.progress + 1)
      .map(p => `${p.c * 100 + 50},${p.r * 100 + 50}`)
      .join(' ');
    const fullPoints = snake.path.map(p => `${p.c * 100 + 50},${p.r * 100 + 50}`).join(' ');

    const litSet = new Set(snake.path.slice(0, snake.progress + 1).map(p => `${p.r},${p.c}`));
    const fullSet = new Set(snake.path.map(p => `${p.r},${p.c}`));

    const cellsHtml: string[] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const key = `${r},${c}`;
        const val = snake.grid[r][c];
        const isLit = litSet.has(key);
        const isHead = head.r === r && head.c === c;
        const isGoal = goal.r === r && goal.c === c;
        const isAdj = !ev.resolved && !isLit && Math.abs(head.r - r) + Math.abs(head.c - c) === 1;
        const isWrong = snake.wrongCell && snake.wrongCell.r === r && snake.wrongCell.c === c;
        const isRevealSol = ev.resolved && !ev.won && !isLit && fullSet.has(key);

        const cls = ['rune-stone-btn'];
        if (isLit) cls.push('snake-lit');
        if (isHead && !ev.resolved) cls.push('snake-head');
        if (isGoal) cls.push('snake-goal');
        if (isAdj) cls.push('snake-next-cand');
        if (isWrong) cls.push('snake-wrong');
        if (isRevealSol) cls.push('snake-reveal');

        const badge = isGoal
          ? `<span class="rune-cell-tag goal">${ev.won ? 'ÖPPEN!' : 'MÅL'}</span>`
          : isHead && !ev.resolved
            ? `<span class="rune-cell-tag head">${snake.progress === 0 ? 'START' : 'HÄR'}</span>`
            : '';

        cellsHtml.push(`
          <button
            data-snake-cell="${r},${c}"
            ${ev.resolved || isLit ? 'disabled' : ''}
            class="${cls.join(' ')}"
            aria-label="Runa ${val}${isGoal ? ' mål' : isHead ? ' start' : ''}"
          >
            ${badge}
            <span class="rune-cell-num">${val}</span>
          </button>
        `);
      }
    }

    const attemptsIcons = Array.from({ length: snake.maxAttempts }, (_, i) =>
      i < snake.attemptsLeft ? uiIcon('runestone', 18) : `<span style="opacity:0.24;">${uiIcon('runestone', 18)}</span>`
    ).join('');

    const chainText = snake.path.map(p => snake.grid[p.r][p.c]).join(' → ');

    return `
      ${renderTopBar(state, ctx)}
      <section class="panel section-stack anim-pop event-card" style="max-width:700px;margin:0 auto;width:100%;">
        <div class="event-banner">
          ${renderEnvLayer(ev.envId)}
          <div class="event-banner-inner">
            <div style="display:flex;align-items:center;gap:12px;">
              ${spriteImg('chest', 76, 'Runkista')}
              <div>
                <div class="eyebrow" style="color:#fca5a5;">${uiIcon('runestone', 15)} ${escapeHtml(snake.topic)}</div>
                <h2 class="title-md">${chestTitle}</h2>
                <p class="small muted" style="margin:4px 0 0;">
                  Väck run-ormen till guldsigillet för <strong class="hl-gold">+${chestGold} guld</strong> och <strong class="hl-heal">+4 HP</strong>!
                </p>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${!ev.resolved ? `<button data-action="toggle-hint-ev" class="btn-hint ${snake.showHint ? 'active' : ''}">${snake.showHint ? `${svgMiniIcon('hint', 17)} Dölj tips` : `${svgMiniIcon('hint', 17)} Visa stegtips`}</button>` : ''}
              ${state.settings.readAloud ? `<button data-action="speak-ev" class="btn-secondary">${svgMiniIcon('sound', 17)} Läs upp</button>` : ''}
            </div>
          </div>
        </div>

        <div class="rune-lock-panel">
          <div class="rune-lock-header">
            <span class="pill pill-attack" style="font-size:14px;padding:6px 12px;">
              ${snake.mode === 'step_add' ? `${uiIcon('card_fire', 17)} ÖKA MED +${snake.step} VARJE STEG` : `${uiIcon('card_fire', 17)} VÄLJ ALLTID STÖRRE TAL (>)`}
            </span>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="pill">Steg ${snake.progress}/${totalSteps}</span>
              <span class="rune-lock-tries" title="Försök kvar innan låset fastnar">Lås: ${attemptsIcons}</span>
            </div>
          </div>

          <p class="xs muted" style="margin:0;text-align:center;">
            ${formatGameText(snake.ruleDesc)}
          </p>

          ${snake.showHint && !ev.resolved ? `
            <div class="ten-frame-hint" style="margin:0;">
              <div class="xs" style="font-weight:800;color:#fde68a;">${buildRuneSnakeHint(snake)}</div>
            </div>
          ` : ''}

          <div class="rune-lock-board-wrap">
            <svg class="rune-snake-svg" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
              ${ev.resolved && !ev.won ? `<polyline points="${fullPoints}" fill="none" stroke="#fbbf24" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="12 10" opacity="0.65"/>` : ''}
              ${snake.progress > 0 ? `<polyline points="${litPoints}" fill="none" stroke="#dc2626" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>` : ''}
              ${snake.progress > 0 ? `<polyline points="${litPoints}" fill="none" stroke="#fde047" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
            </svg>
            <div class="rune-lock-grid">
              ${cellsHtml.join('')}
            </div>
          </div>
        </div>

        ${ev.resolved ? `
          <div class="banner ${ev.won ? 'ok' : 'warn'} anim-pop" style="display:flex;flex-direction:column;align-items:center;gap:12px;">
            <div style="font-weight:800;font-size:17px;">
              ${ev.won ? uiIcon('ui_cleared', 20) : uiIcon('ui_lock', 20)}
              ${formatGameText(
                ev.won
                  ? `Run-ormen väcktes! Kistan slår upp: +${chestGold} guld & +4 HP!`
                  : `Runlåset fastnade (+5 guld hittades utanför). Rätt väg var: ${chainText}.`
              )}
            </div>
            <button data-action="back-to-map" class="btn-primary">Fortsätt utforska →</button>
          </div>
        ` : ''}
      </section>
    `;
  }

  const q = ev.question!;
  const promptClass = q.prompt.length > 36 ? 'q-prompt-story' : 'q-prompt-short';
  const trapGold = getTrapGoldReward(state.zone);
  const trapDmg = state.zone === 4 ? 6 : state.zone === 3 ? 5 : state.zone === 2 ? 4 : 3;
  const eventTitle = isTrap
    ? state.zone === 4
      ? 'En tempelfälla!'
      : state.zone === 3
        ? 'En vaktfälla i Utposten!'
        : state.zone === 2
          ? 'En dold fälla i träsket!'
          : 'En dold fälla i skogen!'
    : state.zone === 4
      ? 'En gyllene skattkista!'
      : state.zone === 3
        ? 'En skattkista i fästningen!'
        : state.zone === 2
          ? 'En sjunken runkista!'
          : 'En låst runkista!';

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop event-card" style="max-width:700px;margin:0 auto;width:100%;">
      <div class="event-banner">
        ${renderEnvLayer(ev.envId)}
        <div class="event-banner-inner">
          <div style="display:flex;align-items:center;gap:12px;">
            ${spriteImg(isTrap ? 'trap' : 'chest', 78, isTrap ? 'Fälla' : 'Runkista')}
            <div>
              <h2 class="title-md">${eventTitle}</h2>
              <p class="small muted" style="margin:4px 0 0;">
                ${isTrap
                  ? `Svara rätt för att desarmera fällan och hitta <strong class="hl-gold">+${trapGold} guld</strong>.`
                  : `Lös runlåset för <strong class="hl-gold">+${chestGold} guld</strong> och <strong class="hl-heal">+4 HP</strong>!`}
              </p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${!ev.resolved && q.hintHtml ? `<button data-action="toggle-hint-ev" class="btn-hint ${ev.showHint ? 'active' : ''}">${ev.showHint ? (q.subject === 'svenska' ? `${svgMiniIcon('book', 17)} Dölj tips` : `${uiIcon('runestone', 17)} Dölj Runtavla`) : (q.subject === 'svenska' ? `${svgMiniIcon('hint', 17)} Visa bokstavstips` : `${svgMiniIcon('hint', 17)} Visa Runtavla`)}</button>` : ''}
            ${state.settings.readAloud ? `<button data-action="speak-ev" class="btn-secondary">${svgMiniIcon('sound', 17)} Läs upp</button>` : ''}
          </div>
        </div>
      </div>

      <div class="event-q-box">
        <div class="eyebrow" style="margin-bottom:8px;">${q.topic}</div>
        ${q.visualHtml || ''}
        <div class="${promptClass}">${formatQuestionPrompt(q.prompt, q.subject)}</div>
        ${ev.showHint && q.hintHtml ? q.hintHtml : ''}
      </div>

      ${!ev.resolved ? `
        <div class="answer-grid">
          ${q.choices.map(ch => {
            const visualChoice = q.choiceHtml?.[ch];
            if (visualChoice) {
              return `<button data-ev-answer="${encodeURIComponent(ch)}" class="answer-btn answer-btn-visual" aria-label="${escapeHtml(ch)}">${visualChoice}</button>`;
            }
            return `<button data-ev-answer="${encodeURIComponent(ch)}" class="answer-btn">${escapeHtml(ch)}</button>`;
          }).join('')}
        </div>
      ` : `
        <div class="banner ${ev.won ? 'ok' : 'warn'}" style="display:flex;flex-direction:column;align-items:center;gap:12px;">
          <div style="font-weight:800;font-size:17px;">
            ${ev.won ? uiIcon('ui_cleared', 20) : isTrap ? uiIcon('trap', 22) : uiIcon('ui_lock', 20)}
            ${formatGameText(
              ev.won
                ? isTrap
                  ? `Fällan desarmerad! +${trapGold} guld!`
                  : `Kistan öppnades! +${chestGold} guld & +4 HP!`
                : isTrap
                  ? `Fällan slog igen (-${trapDmg} HP)! Rätt svar var "${q.answer}".`
                  : `Låset fastnade (+5 guld hittades utanför). Rätt svar var "${q.answer}".`
            )}
          </div>
          <button data-action="back-to-map" class="btn-primary">Fortsätt utforska →</button>
        </div>
      `}
    </section>
  `;
}

function renderShopScreen(state: GameState, ctx: ProfileViewContext): string {
  const h = state.hero;
  const catalog = getShopCatalogForZone(state.zone).filter(item => item.kind !== 'forge');
  const shopSuffix =
    state.zone === 4 ? ' (Tempelvalvet)' : state.zone === 3 ? ' (Utpostlagret)' : state.zone === 2 ? ' (Träsklagret)' : '';

  const forgeItem = SHOP_CATALOG.find(i => i.id === 'shop_forge');
  const forgeMaxRanks = forgeItem?.maxRanks ?? 4;
  const forgeBoughtCount = getShopItemBoughtCount('shop_forge', h.boughtShopIds);
  const forgeMaxed = forgeItem ? isShopItemMaxed(forgeItem, h.boughtShopIds) : false;
  const forgePrice = forgeItem ? getShopItemPrice(forgeItem, state.zone, h.boughtShopIds) : 35;
  const canAffordForge = !forgeMaxed && h.gold >= forgePrice;
  const forgeLocked = forgeMaxed || !canAffordForge;
  const missingGold = Math.max(0, forgePrice - h.gold);

  const forgeStatusHtml = forgeMaxed
    ? `<div class="forge-status-banner ok">${uiIcon('ui_cleared', 16)} Runsmidet är maxat (${forgeMaxRanks}/${forgeMaxRanks}) för detta äventyr!</div>`
    : canAffordForge
      ? `<div class="forge-status-banner ready">✨ Du har nog med guld! Tryck på kortet du vill förstärka med +2 kraft.</div>`
      : `<div class="forge-status-banner warn">Behöver <strong>${missingGold} guld till</strong> för att smida (kostar ${forgePrice}, du har ${h.gold}). Du kan tjuvkika på uppgraderingarna nedan!</div>`;

  const tabBodyHtml = state.shopForgePicking
    ? `
      <div class="forge-workshop anim-pop">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
          <div>
            <div class="eyebrow" style="color:#fde047;">⚒️ RUNSMIDE · Nivå ${forgeBoughtCount}/${forgeMaxRanks}</div>
            <strong style="font-size:18px;display:block;margin-top:2px;">Smidesstäd: förstärk ett kort permanent</strong>
            <div class="xs muted" style="margin-top:3px;">
              ${forgeMaxed ? 'Alla 4 smidesnivåer använda!' : `Kostnad: <strong class="hl-gold">${forgePrice} guld</strong> · Ditt guld: <strong class="hl-gold">${h.gold} guld</strong>`}
            </div>
          </div>
          <button type="button" data-action="cancel-forge" class="btn-secondary" style="padding:8px 13px;min-height:38px;">← Tillbaka till Varor</button>
        </div>
        ${forgeStatusHtml}
        <div class="forge-card-list">
          ${h.deck.length
            ? h.deck
                .map(
                  (c, idx) => `
                  <button
                    type="button"
                    data-forge-idx="${idx}"
                    aria-disabled="${forgeLocked ? 'true' : 'false'}"
                    class="forge-card-btn ${forgeLocked ? 'btn-locked' : ''}"
                  >
                    <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                      ${renderCardIcon(c.id, c.icon, 42, true)}
                      <div style="min-width:0;text-align:left;">
                        <div class="card-title" style="font-size:15px;">${escapeHtml(c.name)}</div>
                        <div class="xs muted">${escapeHtml(c.desc)}</div>
                        <div class="forge-boost-pill">✨ ${escapeHtml(describeCardForgeBoost(c))}</div>
                      </div>
                    </div>
                    <span class="pill hl-gold" style="flex-shrink:0;">${forgeMaxed ? 'MAX' : `${uiIcon('ui_gold', 15)} ${forgePrice}`}</span>
                  </button>
                `
                )
                .join('')
            : '<p class="small muted">Du har inga kort i din kortlek att smida just nu.</p>'}
        </div>
      </div>
    `
    : `
      <div class="grid-2">
        ${catalog.map(item => {
          const maxRanks = item.maxRanks ?? 1;
          const boughtCount = getShopItemBoughtCount(item.id, h.boughtShopIds);
          const owned = isShopItemMaxed(item, h.boughtShopIds);
          const price = getShopItemPrice(item, state.zone, h.boughtShopIds);
          const cantAfford = h.gold < price;
          const fullHp = item.kind === 'heal' && h.hp >= h.maxHp;
          const locked = owned || cantAfford || fullHp;
          const rankBadge =
            maxRanks > 1
              ? `<span class="shop-rank-pill">${owned ? `MAX (${maxRanks}/${maxRanks})` : `Nivå ${boughtCount}/${maxRanks}`}</span>`
              : '';
          const zClass =
            item.zones?.includes(4) && !item.zones?.includes(3)
              ? 'shop-item-z4'
              : item.zones?.includes(3) && !item.zones?.includes(2)
                ? 'shop-item-z3'
                : item.zones?.includes(2)
                  ? 'shop-item-z2'
                  : '';
          return `
            <div class="shop-item ${zClass}">
              <div style="display:flex;align-items:center;gap:12px;">
                ${renderCardIcon(item.card?.id ?? item.id, item.icon, 46, true)}
                <div>
                  <div class="card-title" style="font-size:15.5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span>${item.name}</span>
                    ${rankBadge}
                  </div>
                  <div class="xs muted" style="margin-top:3px;">${formatGameText(item.desc)}</div>
                </div>
              </div>
              <button
                type="button"
                data-buy="${item.id}"
                aria-disabled="${locked ? 'true' : 'false'}"
                class="${owned ? 'btn-secondary' : 'btn-primary'} ${locked ? 'btn-locked' : ''}"
                style="padding:9px 15px;font-size:14.5px;min-height:42px;flex-shrink:0;"
              >
                ${owned ? `Maxad ${uiIcon('ui_cleared', 16)}` : fullHp ? 'Full HP' : `${uiIcon('ui_gold', 17)} ${price}`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:12px;">
          ${spriteImg('shop', 74, 'Smugglarshopen')}
          <div>
            <h2 class="title-md">Smugglarshopen${shopSuffix}</h2>
            <p class="small muted" style="margin:3px 0 0;"><em>"Psst! Förbjudna kort, <span class="hl-gold">Runsmide</span> och <span class="hl-potion">lila brygder</span>..."</em></p>
          </div>
        </div>
        <button data-action="back-to-map" class="btn-back">← Tillbaka till kartan</button>
      </div>

      <div class="shop-tabs" role="tablist" aria-label="Smugglarshopen menyer">
        <button
          type="button"
          role="tab"
          aria-selected="${!state.shopForgePicking}"
          data-action="cancel-forge"
          class="shop-tab-btn ${!state.shopForgePicking ? 'active' : ''}"
        >
          <span>🛍️ Varor</span>
          <span class="shop-tab-meta">${catalog.length} st</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${state.shopForgePicking}"
          data-action="open-forge-tab"
          class="shop-tab-btn forge-tab ${state.shopForgePicking ? 'active' : ''} ${canAffordForge && !state.shopForgePicking ? 'ready-glow' : ''}"
        >
          <span>⚒️ Runsmide</span>
          <span class="shop-tab-meta">${forgeMaxed ? 'MAX' : `${uiIcon('ui_gold', 14)} ${forgePrice} · ${forgeBoughtCount}/${forgeMaxRanks}`}</span>
        </button>
      </div>

      ${tabBodyHtml}
    </section>
  `;
}

function renderUpgradeScreen(state: GameState, ctx: ProfileViewContext): string {
  const h = state.hero;
  const heroDef = getHeroDef(h.heroId);
  const toStage: 1 | 2 | 3 | 4 = h.stage >= 4 ? 4 : h.stage >= 3 ? 3 : h.stage >= 2 ? 2 : 1;
  const fromStage = toStage - 1;
  const isStage4 = toStage === 4;
  const mapBoss = getBossTemplate(state.zone, state.map[3]?.[3]?.enemyIdx ?? 0);
  const hpGain = heroDef.stageHpBonus[toStage];
  const upgradeCard = heroDef.upgradeCards[toStage];
  const highlight = heroDef.stageUpgradeHighlights[toStage];

  const highlightIcon: ArtKey =
    h.heroId === 'plague_necro'
      ? 'ui_poison'
      : h.heroId === 'berserker'
        ? toStage >= 3 ? 'card_fire' : 'ui_sword'
        : toStage === 4 ? 'card_cloak' : toStage === 3 ? 'ui_trophy' : toStage === 2 ? 'ui_shield' : 'card_cloak';

  const rewardHtml = `
    <div class="deck-row" style="justify-content:center;font-weight:800;">${uiIcon(highlightIcon, 20)} ${highlight}</div>
    <div class="deck-row" style="justify-content:center;font-weight:800;"><span class="hl-heal">${uiIcon('ui_heart', 20)} +${hpGain} Max-HP & full hälsa</span></div>
    <div class="deck-row" style="justify-content:center;font-weight:800;"><span class="hl-dmg">${uiIcon('card_storm', 20)} Nytt kort: ${upgradeCard.name}</span></div>
  `;

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop" style="max-width:680px;margin:0 auto;text-align:center;border-color:${isStage4 ? '#fde047' : 'var(--crimson-bright)'};">
      <div class="eyebrow" style="color:${isStage4 ? '#fde047' : '#fca5a5'};">${uiIcon('runestone', 20)} ${isStage4 ? 'SISTA FÖRVANDLINGEN! 5 Röda Runstenar samlade!' : '5 Röda Runstenar samlade!'}</div>
      <h2 class="title-xl" style="font-size:26px;">${playerDisplayName(ctx)} har ${h.heroId === 'berserker' && toStage >= 2 ? 'muterat' : 'förvandlats'} till ${heroTitle(toStage, h.heroId)}!</h2>

      <div style="display:flex;align-items:center;justify-content:center;gap:14px;padding:8px 0;">
        <div style="opacity:0.5;">${heroImg(fromStage, 96, '', h.heroId)}</div>
        <span style="font-size:28px;font-weight:900;color:var(--crimson-bright);">→</span>
        <div class="anim-float">${heroImg(toStage, 162, '', h.heroId)}</div>
      </div>

      <div class="grid-3">
        ${rewardHtml}
      </div>

      <p class="small muted" style="margin:0;">
        Runporten nere till höger på kartan har öppnats. <strong class="hl-boss">${mapBoss.name}</strong> väntar!
      </p>

      <div>
        <button data-action="back-to-map" class="btn-primary">Utforska & utmana ${mapBoss.name} →</button>
      </div>
    </section>
  `;
}

function renderDefeatScreen(state: GameState, ctx: ProfileViewContext): string {
  const lost = state.eventData?.lostGold ?? 0;
  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop" style="max-width:540px;margin:0 auto;text-align:center;border-color:var(--warning);">
      <div style="display:flex;justify-content:center;">${spriteImg('camp', 88, 'Läger')}</div>
      <h2 class="title-md" style="font-size:23px;">Du fick fly tillbaka till lägret!</h2>
      <p class="small muted" style="margin:0;">
        I flykten tappade du <strong class="hl-gold">${lost} guldmynt</strong>, men du har kvar <strong class="hl-dmg">alla dina ${state.hero.runes} runstenar</strong>, alla kort och <strong class="hl-heal">full HP</strong> igen!
      </p>
      <div>
        <button data-action="back-to-map" class="btn-primary">Tillbaka till kartan →</button>
      </div>
    </section>
  `;
}

function renderVictoryScreen(state: GameState, ctx: ProfileViewContext): string {
  const st = state.stats;
  const h = state.hero;
  const heroId = h.heroId;
  const mPct = st.matteTotal ? Math.round((st.matteRight / st.matteTotal) * 100) : null;
  const sPct = st.svTotal ? Math.round((st.svRight / st.svTotal) * 100) : null;
  const clearedBosses = normalizeClearedBosses(ctx.activeProfile?.clearedBosses, ctx.activeProfile?.clearedZones ?? []);
  const bossCounts = normalizeBossDefeatCounts(ctx.activeProfile?.bossDefeatCounts, clearedBosses);
  const clearedCount = clearedBosses.length;
  const totalBosses = ALL_BOSS_KINDS.length;
  const defeatedBossKind: EnemyKind =
    state.lastDefeatedBossKind ?? getBossTemplate(state.zone, state.map[3]?.[3]?.enemyIdx ?? 0).kind;
  const defeatCount = Math.max(1, bossCounts[defeatedBossKind] ?? 1);
  const justUnlockedGold = defeatCount === 2 && hasPaintedComicArt(defeatedBossKind);
  const bossMeta =
    defeatedBossKind in VICTORY_COMICS_BY_BOSS
      ? VICTORY_COMICS_BY_BOSS[defeatedBossKind as keyof typeof VICTORY_COMICS_BY_BOSS]
      : VICTORY_COMICS_BY_BOSS.giant_boar;
  const isZone4 = state.zone === 4;
  const isZone3 = state.zone === 3;
  const isZone2 = state.zone === 2;

  if (isZone4) {
    const z4Count = Math.max(1, bossCounts.light_god ?? 1);
    const z4GoldJustUnlocked = z4Count === 2 && hasPaintedComicArt('light_god');
    return `
      ${renderTopBar(state, ctx)}
      <section class="panel victory-finale section-stack anim-pop" style="max-width:740px;margin:0 auto;text-align:center;">
        <div class="eyebrow" style="color:#fde047;font-size:14px;">${uiIcon('ui_trophy', 22)} ${z4GoldJustUnlocked ? '🌟 GULD-UTGÅVA UPPLÅST! (2:a segern mot Ljusguden!)' : 'KAMPANJEN AVKLARAD! ALLA 4 ZONER!'}</div>
        <h2 class="title-xl" style="font-size:28px;">
          ${playerDisplayName(ctx)} BESEGRADE LJUSGUDEN!
        </h2>

        ${renderBossVictoryComicPanel('light_god', false, { defeatCount: z4Count, preferEdition: state.comicEditionView.light_god })}

        <div class="victory-hero-row">
          <div class="anim-float">${heroImg(4, 96, '', heroId)}</div>
          <div style="text-align:left;max-width:440px;">
            <strong class="hl-gold">${playerDisplayName(ctx)} • ${heroTitle(4, heroId)}</strong>
            <p class="small" style="margin:4px 0 0;color:var(--text);">
              <em>Ljusets Tempel skakar och förbudet mot magi är krossat för alltid!</em> ${z4Count >= 2 ? 'Målad Guld-utgåva upplåst i Seriealbumet!' : 'Skiss-serie upplåst (besegra Ljusguden 1 gång till för Målad Guld-utgåva!).'}
            </p>
          </div>
        </div>

        <div class="hero-evo-strip" style="padding:4px 0;">
          ${heroImg(0, 52, '', heroId)}
          <span class="evo-arrow">→</span>
          ${heroImg(1, 56, '', heroId)}
          <span class="evo-arrow">→</span>
          ${heroImg(2, 62, '', heroId)}
          <span class="evo-arrow">→</span>
          ${heroImg(3, 68, '', heroId)}
          <span class="evo-arrow">→</span>
          ${heroImg(4, 76, '', heroId)}
        </div>

        <div class="grid-2" style="text-align:left;">
          <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:var(--success);">
            <strong>${uiIcon('ui_cleared', 18)} Zon 1: Utmarken</strong>
            <span class="muted">Vildsvin, Skogsalv & 2 unika bossar</span>
          </div>
          <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:var(--success);">
            <strong>${uiIcon('ui_cleared', 18)} Zon 2: Träsket</strong>
            <span class="muted">Slime Blobs, Skogsdruid & 2 unika bossar</span>
          </div>
          <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:var(--success);">
            <strong>${uiIcon('ui_cleared', 18)} Zon 3: Utposten</strong>
            <span class="muted">Royal Guards, Alver & 2 unika bossar</span>
          </div>
          <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:#fde047;">
            <strong>${uiIcon('ui_trophy', 18)} Zon 4: Ljusets Tempel</strong>
            <span class="muted">Tempelriddare, Solänglar & Ljusguden besegrade!</span>
          </div>
        </div>

        <div class="deck-row" style="justify-content:center;gap:18px;flex-wrap:wrap;padding:14px;font-size:16px;">
          ${mPct !== null ? `<span>${uiIcon('runestone', 18)} Matte: <strong class="hl-gold">${st.matteRight}/${st.matteTotal} rätt (${mPct}%)</strong></span>` : ''}
          ${sPct !== null ? `<span>${svgMiniIcon('book', 18)} Svenska: <strong class="hl-clue">${st.svRight}/${st.svTotal} rätt (${sPct}%)</strong></span>` : ''}
        </div>

        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button data-action="toggle-album" class="btn-secondary">${uiIcon('ui_trophy', 18)} Öppna Seriealbum (${clearedCount}/${totalBosses})</button>
          <button data-action="start-zone4" class="btn-primary">Spela Ljusets Tempel igen (ny karta!)</button>
          <button data-action="start-zone1" class="btn-secondary">Starta ny kampanj från Zon 1</button>
          <button data-action="to-setup" class="btn-secondary">Byt ämnen / nivå</button>
        </div>
      </section>
    `;
  }

  const bossLabel = bossMeta.bossName.toUpperCase();
  const stageShown = isZone3
    ? Math.max(3, h.stage)
    : isZone2
      ? Math.max(2, h.stage)
      : Math.max(1, h.stage);
  const victoryStory = isZone3
    ? `<em>Utpostens järnport har fallit!</em> Som mäktig <strong class="hl-gold">${heroTitle(stageShown, heroId)}</strong> väntar nu stora finalen i <strong class="hl-gold">Zon 4: Ljusets Tempel</strong> mot själva <strong class="hl-boss">Ljusguden</strong>!`
    : isZone2
      ? '<em>Giftträsket och Slemgrottan är rensade!</em> Ta med dig din kortlek och ditt <strong class="hl-gold">guld</strong> vidare in i <strong class="hl-gold">Zon 3: Utposten</strong>!'
      : heroId === 'berserker'
        ? '<em>Skogen är fri och din kaoskraft vaknar på allvar!</em> Ta med dig din kortlek och ditt <strong class="hl-gold">guld</strong> vidare in i <strong class="hl-heal">Zon 2: Träsket</strong>!'
        : heroId === 'plague_necro'
          ? '<em>Skogen är fri och din pestkraft växer starkare!</em> Ta med dig din kortlek och ditt <strong class="hl-gold">guld</strong> vidare in i <strong class="hl-heal">Zon 2: Träsket</strong>!'
          : '<em>Skogen är fri och din förbjudna röda magi växer.</em> Ta med dig din kortlek och ditt <strong class="hl-gold">guld</strong> vidare in i <strong class="hl-heal">Zon 2: Träsket</strong>!';

  const actionButtons = isZone3
    ? `
      <button data-action="advance-zone4" class="btn-primary">Fortsätt till Zon 4: Ljusets Tempel →</button>
      <button data-action="toggle-album" class="btn-secondary">${uiIcon('ui_trophy', 18)} Seriealbum (${clearedCount}/${totalBosses})</button>
      <button data-action="start-zone3" class="btn-secondary">Spela Zon 3 igen</button>
      <button data-action="to-setup" class="btn-secondary">Byt ämnen / nivå</button>
    `
    : isZone2
      ? `
        <button data-action="advance-zone3" class="btn-primary">Fortsätt till Zon 3: Utposten →</button>
        <button data-action="toggle-album" class="btn-secondary">${uiIcon('ui_trophy', 18)} Seriealbum (${clearedCount}/${totalBosses})</button>
        <button data-action="start-zone2" class="btn-secondary">Spela Zon 2 igen</button>
        <button data-action="to-setup" class="btn-secondary">Byt ämnen / nivå</button>
      `
      : `
        <button data-action="advance-zone2" class="btn-primary">Fortsätt till Zon 2: Träsket →</button>
        <button data-action="toggle-album" class="btn-secondary">${uiIcon('ui_trophy', 18)} Seriealbum (${clearedCount}/${totalBosses})</button>
        <button data-action="start-zone1" class="btn-secondary">Spela Zon 1 igen</button>
        <button data-action="to-setup" class="btn-secondary">Byt ämnen / nivå</button>
      `;

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop" style="max-width:720px;margin:0 auto;text-align:center;border-color:${justUnlockedGold ? '#fde047' : 'var(--success)'};">
      <div class="eyebrow" style="color:${justUnlockedGold ? '#fde047' : 'var(--success)'};">${uiIcon('ui_trophy', 20)} ${justUnlockedGold ? '🌟 GULD-UTGÅVA UPPLÅST! (2:a segern!)' : `ZON ${state.zone} AVKLARAD! NY SKISS-SERIE UPPLÅST!`}</div>
      <h2 class="title-xl" style="font-size:27px;">
        ${playerDisplayName(ctx)} BESEGRADE ${bossLabel}!
      </h2>

      ${renderBossVictoryComicPanel(defeatedBossKind, false, { defeatCount, preferEdition: state.comicEditionView[defeatedBossKind] })}

      <div class="victory-hero-row">
        <div>${heroImg(stageShown, 86, '', heroId)}</div>
        <p class="small muted" style="margin:0;text-align:left;max-width:440px;">${victoryStory}</p>
      </div>

      <div class="grid-3" style="text-align:left;">
        <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:${isZone2 || isZone3 ? 'var(--success)' : 'var(--crimson-bright)'};">
          <strong>${isZone2 || isZone3 ? `${uiIcon('ui_cleared', 17)} Zon 2: Träsket` : `${uiIcon('runestone', 17)} Zon 2: Träsket (Upplåst!)`}</strong>
          <span class="muted">Giant Slime Blob eller Rotkungen</span>
        </div>
        <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:${isZone3 ? 'var(--success)' : isZone2 ? 'var(--gold)' : 'var(--border)'};">
          <strong>${isZone3 ? `${uiIcon('ui_cleared', 17)} Zon 3: Utposten` : isZone2 ? `${uiIcon('runestone', 17)} Zon 3: Utposten (Upplåst!)` : 'Zon 3: Utposten'}</strong>
          <span class="muted">Shadow Control Team eller Solprins Aurelion</span>
        </div>
        <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:3px;border-color:${isZone3 ? '#fde047' : 'var(--border)'};">
          <strong>${isZone3 ? `${uiIcon('runestone', 17)} Zon 4: Ljusets Tempel (Upplåst!)` : 'Zon 4: Ljusets Tempel'}</strong>
          <span class="muted">Tempelriddare, Solänglar & Slutboss: Ljusguden</span>
        </div>
      </div>

      <div class="deck-row" style="justify-content:center;gap:18px;flex-wrap:wrap;padding:13px;font-size:15.5px;">
        ${mPct !== null ? `<span>${uiIcon('runestone', 18)} Matte: <strong class="hl-gold">${st.matteRight}/${st.matteTotal} rätt (${mPct}%)</strong></span>` : ''}
        ${sPct !== null ? `<span>${svgMiniIcon('book', 18)} Svenska: <strong class="hl-clue">${st.svRight}/${st.svTotal} rätt (${sPct}%)</strong></span>` : ''}
      </div>

      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
        ${actionButtons}
      </div>
    </section>
  `;
}

function renderComicAlbumModal(state: GameState, ctx: ProfileViewContext): string {
  if (!state.showComicAlbum) return '';
  const clearedBosses = normalizeClearedBosses(ctx.activeProfile?.clearedBosses, ctx.activeProfile?.clearedZones ?? []);
  const bossCounts = normalizeBossDefeatCounts(ctx.activeProfile?.bossDefeatCounts, clearedBosses);
  const goldUnlockedCount = ALL_BOSS_KINDS.filter(k => (bossCounts[k] ?? 0) >= 2 && hasPaintedComicArt(k)).length;
  const isAchTab = state.albumTab === 'achievements';
  const ach = state.achievements;
  const unlockedSet = new Set(ach.unlocked);

  const bossCardsHtml = ALL_BOSS_KINDS.map(bossKind => {
    if (clearedBosses.includes(bossKind)) {
      return renderBossVictoryComicPanel(bossKind, true, {
        defeatCount: Math.max(1, bossCounts[bossKind] ?? 1),
        preferEdition: state.comicEditionView[bossKind]
      });
    }
    const cMeta = VICTORY_COMICS_BY_BOSS[bossKind as keyof typeof VICTORY_COMICS_BY_BOSS];
    const zMeta = getZoneMeta(cMeta.zone);
    return `
      <div class="comic-locked-card">
        <div style="position:relative;display:inline-flex;align-items:center;justify-content:center;">
          ${enemyImg(bossKind, 82, 'sprite-locked')}
          ${spriteImg('ui_lock', 30, 'Låst', 'tile-lock-badge')}
        </div>
        <strong class="card-title">Zon ${cMeta.zone}: ${cMeta.bossName}</strong>
        <p class="xs muted" style="margin:0;">Besegra <strong>${cMeta.bossName}</strong> i ${zMeta.fullName} för Skiss-utgåvan (och en gång till för Målad Guld-utgåva!).</p>
      </div>
    `;
  }).join('');

  const achCardsHtml = ACHIEVEMENTS.map(def => {
    if (unlockedSet.has(def.id)) {
      return renderAchievementComicPanel(def.id);
    }
    const val = Math.min(def.goal, ach.counters[def.counterKey] ?? 0);
    const pct = Math.max(0, Math.min(100, Math.round((val / def.goal) * 100)));
    return `
      <div class="comic-locked-card ach-locked-card">
        <div class="ach-locked-thumb">
          <div class="ach-locked-silhouette" aria-hidden="true">${buildAchievementSvg(def.id)}</div>
          <div class="ach-locked-overlay">${spriteImg('ui_lock', 30, 'Låst', '')}</div>
          <span class="comic-zone-tag">${def.categoryLabel}</span>
        </div>
        <strong class="card-title">${def.title}</strong>
        <p class="xs muted" style="margin:0;">${def.requirementText}</p>
        <div class="ach-progress-wrap">
          <div class="ach-progress-track">
            <div class="ach-progress-fill" style="width:${pct}%;"></div>
          </div>
          <span class="ach-progress-label">${val} / ${def.goal} ${def.unit}</span>
        </div>
      </div>
    `;
  }).join('');

  const achSummaryStrip = `
    <div class="ach-summary-strip">
      <span>📖 Lästa ord: <strong>${ach.counters.wordsRead}</strong></span>
      <span>🧮 Rätt i matte: <strong>${ach.counters.mathRight}</strong></span>
      <span>🏆 Upplåsta: <strong>${ach.unlocked.length}/${ACHIEVEMENTS.length}</strong></span>
    </div>
  `;

  return `
    <div class="modal-backdrop">
      <div class="modal-card album-modal anim-pop">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <h3 class="title-md">${uiIcon('ui_trophy', 22)} ${playerDisplayName(ctx)}s Seriealbum</h3>
            <p class="xs muted" style="margin:3px 0 0;">
              ${isAchTab
                ? 'Samla tokiga seriebilder genom att läsa ord, räkna matte, knäcka klockan och aldrig ge upp!'
                : '1:a segern låser upp Skiss-serien (★), 2:a segern låser upp den tokiga Målade Guld-utgåvan (★★)!'}
            </p>
          </div>
          <button data-action="toggle-album" class="btn-secondary">Stäng</button>
        </div>

        <div class="modal-tabs" role="tablist">
          <button data-action="set-album-tab" data-tab="comics" class="modal-tab-btn ${!isAchTab ? 'active' : ''}">Boss-serier (${clearedBosses.length}/${ALL_BOSS_KINDS.length} · 🌟 ${goldUnlockedCount})</button>
          <button data-action="set-album-tab" data-tab="achievements" class="modal-tab-btn ${isAchTab ? 'active' : ''}">Utmärkelser (${ach.unlocked.length}/${ACHIEVEMENTS.length})</button>
        </div>

        ${isAchTab ? achSummaryStrip : ''}

        <div class="grid-2">
          ${isAchTab ? achCardsHtml : bossCardsHtml}
        </div>
      </div>
    </div>
  `;
}

function renderAchievementBanner(state: GameState): string {
  const b = state.achievementBanner;
  if (!b) return '';
  return `
    <div class="achievement-banner anim-pop" role="status" aria-live="polite">
      <button data-action="open-achievements" class="achievement-banner-main">
        <div class="achievement-banner-art" aria-hidden="true">${buildAchievementSvg(b.id)}</div>
        <div class="achievement-banner-text">
          <span class="achievement-banner-eyebrow">NY UTMÄRKELSE UPPLÅST!</span>
          <strong>${b.title}</strong>
          <span>${b.subtitle} • Klicka för att se bilden!</span>
        </div>
      </button>
      <button data-action="dismiss-achievement" class="achievement-banner-close" aria-label="Stäng">✕</button>
    </div>
  `;
}

function renderAnalyticsTab(state: GameState, ctx: ProfileViewContext, logs: GameLogEvent[]): string {
  const s = summarizeProfileLogs(logs);
  if (!logs.length) {
    return `
      <div class="analytics-empty">
        <strong>Inga loggade händelser för ${playerDisplayName(ctx)} ännu!</strong>
        <p class="xs muted" style="margin:6px 0 0;">
          Så fort ni spelar en strid, öppnar en kista eller svarar på frågor sparas svarstider, träffsäkerhet per delämne, spelade kort och boss-statistik automatiskt här.
        </p>
      </div>
    `;
  }

  const topicsHtml = s.topics.length
    ? s.topics
        .map(t => {
          const barClass = t.pct >= 80 ? 'good' : t.pct >= 60 ? 'mid' : 'low';
          return `
            <div class="topic-bar-row">
              <div class="topic-bar-head">
                <span class="topic-name">${escapeHtml(t.topic)} <span class="muted">(${t.subject === 'matte' ? 'Matte' : 'Svenska'})</span></span>
                <span class="topic-meta"><strong>${t.right}/${t.total} (${t.pct}%)</strong> • ${t.avgSec}s${t.hintCount ? ` • ${t.hintCount} tips` : ''}</span>
              </div>
              <div class="topic-track"><div class="topic-fill ${barClass}" style="width:${t.pct}%"></div></div>
            </div>
          `;
        })
        .join('')
    : '<div class="xs muted">Inga loggade frågor ännu.</div>';

  const heroesHtml = s.heroes.length
    ? s.heroes
        .map(
          h => `
            <div class="deck-row">
              <span><strong>${heroDisplayName(h.heroId)}</strong></span>
              <span class="xs"><strong>${h.wins}/${h.fights}</strong> vunna (${h.winPct}%) • ${h.ultimates} super</span>
            </div>
          `
        )
        .join('')
    : '<div class="xs muted">Inga avslutade strider ännu.</div>';

  const enemiesHtml = s.enemies.length
    ? s.enemies
        .slice(0, 8)
        .map(
          e => `
            <div class="deck-row">
              <span>${e.isBoss ? '<span class="pill pill-attack" style="font-size:10.5px;padding:1px 6px;margin-right:4px;">BOSS</span>' : ''}<strong>${escapeHtml(e.enemyName)}</strong></span>
              <span class="xs"><strong>${e.wins}V/${e.defeats}F</strong> • ${e.avgTurns} tur • -${e.avgDmgTaken} HP</span>
            </div>
          `
        )
        .join('')
    : '<div class="xs muted">Inga fiendestrider loggade ännu.</div>';

  const cardsHtml = s.topCards.length
    ? `<div class="chip-row">${s.topCards.map(c => `<span class="pill">${escapeHtml(c.name)} (${c.count})</span>`).join('')}</div>`
    : '<div class="xs muted">Inga spelade kort ännu.</div>';

  const timelineHtml = s.recentActivity.length
    ? s.recentActivity
        .slice(0, 10)
        .map(ev => {
          const time = formatShortDate(ev.ts).slice(5);
          if (ev.type === 'combat_end') {
            const badge = ev.result === 'win' ? '<span class="hl-heal">VINST</span>' : '<span class="hl-dmg">FLYKT</span>';
            return `<li><span class="muted">${time}</span> • ${badge} mot <strong>${escapeHtml(ev.enemyName)}</strong> (${heroDisplayName(ev.heroId)}, Zon ${ev.zone}, ${ev.turns} turer, ${ev.hpLeft}/${ev.maxHp} HP kvar)</li>`;
          }
          if (ev.type === 'shop_buy') {
            return `<li><span class="muted">${time}</span> • Köpte <strong>${escapeHtml(ev.itemName)}</strong> (${ev.price} guld, Zon ${ev.zone})</li>`;
          }
          if (ev.type === 'event_end') {
            return `<li><span class="muted">${time}</span> • ${escapeHtml(ev.detail)} (${ev.won ? 'Rätt' : 'Miss'}, Zon ${ev.zone})</li>`;
          }
          if (ev.type === 'run_start') {
            return `<li><span class="muted">${time}</span> • Startade <strong>Zon ${ev.zone}</strong> som ${heroDisplayName(ev.heroId)}</li>`;
          }
          return '';
        })
        .join('')
    : '';

  return `
    <div class="analytics-kpi-grid">
      <div class="kpi-tile">
        <span class="xs muted">Frågor rätt</span>
        <strong class="hl-gold">${s.rightQuestions}/${s.totalQuestions} (${s.accuracyPct}%)</strong>
        <span class="xs muted">${s.speedCritCount} Blixt-CRIT</span>
      </div>
      <div class="kpi-tile">
        <span class="xs muted">Snitt-svarstid</span>
        <strong class="hl-clue">${s.avgSec}s</strong>
        <span class="xs muted">Tips: ${s.hintCount} (${s.hintPct}%)</span>
      </div>
      <div class="kpi-tile">
        <span class="xs muted">Strider vunna</span>
        <strong class="hl-heal">${s.wins}/${s.totalFights} (${s.winPct}%)</strong>
        <span class="xs muted">Snitt ${s.avgTurns} turer</span>
      </div>
      <div class="kpi-tile">
        <span class="xs muted">Super & Shop</span>
        <strong>${s.ultimatesUsed} super</strong>
        <span class="xs muted">${s.shopBuys} shop-köp • ${s.runsStarted} rundor</span>
      </div>
    </div>

    <div class="analytics-section">
      <div class="eyebrow">Pedagogik per delämne (svårast först)</div>
      <div class="topic-bar-list">${topicsHtml}</div>
    </div>

    <div class="grid-2">
      <div class="analytics-section">
        <div class="eyebrow">Hjältar</div>
        <div style="display:flex;flex-direction:column;gap:6px;">${heroesHtml}</div>
      </div>
      <div class="analytics-section">
        <div class="eyebrow">Mest spelade kort</div>
        ${cardsHtml}
      </div>
    </div>

    <div class="analytics-section">
      <div class="eyebrow">Fiender & Bossar (tuffast först)</div>
      <div style="display:flex;flex-direction:column;gap:6px;">${enemiesHtml}</div>
    </div>

    ${timelineHtml ? `
      <div class="analytics-section">
        <div class="eyebrow">Senaste händelser (${s.totalEvents} totalt loggade)</div>
        <ul class="xs analytics-timeline">${timelineHtml}</ul>
      </div>
    ` : ''}

    <div class="analytics-export-box">
      <div class="eyebrow">Exportera spellogg för djupare analys</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button data-action="copy-log-summary" class="btn-primary" style="flex:1;padding:9px 12px;font-size:14px;min-height:40px;">Kopiera rapport (till chatt)</button>
        <button data-action="download-log-json" class="btn-secondary" style="padding:9px 12px;font-size:14px;min-height:40px;">Ladda ner JSON</button>
        <button data-action="download-log-csv" class="btn-secondary" style="padding:9px 12px;font-size:14px;min-height:40px;">Ladda ner CSV</button>
      </div>
      ${ctx.exportedLogText ? `
        <textarea readonly onclick="this.select()" class="log-export-textarea" rows="6" aria-label="Kopierbar spelloggrapport">${escapeHtml(ctx.exportedLogText)}</textarea>
      ` : ''}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="xs muted">Zon ${state.zone} • Sparas lokalt på den här enheten (upp till 1200 händelser/konto).</span>
        <button data-action="clear-logs" class="btn-secondary" style="padding:5px 10px;font-size:12.5px;min-height:32px;color:#fca5a5;">Rensa logg</button>
      </div>
    </div>
  `;
}

function renderParentModal(state: GameState, ctx: ProfileViewContext): string {
  if (!state.showParentModal) return '';
  const st = state.stats;
  const mPct = st.matteTotal ? Math.round((st.matteRight / st.matteTotal) * 100) : 0;
  const sPct = st.svTotal ? Math.round((st.svRight / st.svTotal) * 100) : 0;
  const logs = ctx.profileLogs ?? [];
  const isSettings = state.parentTab === 'settings';
  const isAnalytics = state.parentTab === 'analytics';
  const isOverview = !isSettings && !isAnalytics;

  const overviewBody = `
    <div class="grid-2">
      <div class="deck-row" style="flex-direction:column;align-items:flex-start;">
        <span class="muted">Matte</span>
        <strong style="font-size:19px;" class="hl-gold">${st.matteRight}/${st.matteTotal} (${mPct}%)</strong>
      </div>
      <div class="deck-row" style="flex-direction:column;align-items:flex-start;">
        <span class="muted">Svenska</span>
        <strong style="font-size:19px;" class="hl-clue">${st.svRight}/${st.svTotal} (${sPct}%)</strong>
      </div>
    </div>

    ${st.missedExamples.length ? `
      <div style="display:flex;flex-direction:column;gap:5px;">
        <span class="xs muted" style="font-weight:800;">Kluriga uppgifter (dyker upp igen i spelet):</span>
        <ul class="xs" style="margin:0;padding:10px 10px 10px 24px;background:var(--bg);border:1px solid var(--border);border-radius:10px;max-height:140px;overflow-y:auto;">
          ${st.missedExamples.slice(0, 6).map(m => `<li>${escapeHtml(m)}</li>`).join('')}
        </ul>
      </div>
    ` : '<div class="xs muted">Inga missade uppgifter ännu!</div>'}

    <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;flex-direction:column;gap:8px;">
      <span class="xs muted" style="font-weight:800;">${svgMiniIcon('sync', 16)} Flytta konto mellan enheter (t.ex. iPad ↔ dator):</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button data-action="copy-save-code" class="btn-secondary" style="flex:1;">${uiIcon('ui_card_back', 18)} Skapa / kopiera sparkod</button>
      </div>
      ${ctx.exportedCode ? `
        <input readonly value="${escapeHtml(ctx.exportedCode)}" onclick="this.select()" class="name-input" style="font-size:12.5px;font-family:monospace;padding:8px 10px;" aria-label="Sparkod att kopiera" />
      ` : ''}
      <form id="import-code-form" class="name-form">
        <input id="import-code-input" type="text" autocomplete="off" class="name-input" style="font-size:13.5px;padding:8px 10px;" placeholder="Klistra in FM1-... sparkod här" />
        <button type="submit" class="btn-secondary">Ladda in</button>
      </form>
    </div>

    <div class="xs muted" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
      <span>${uiIcon('ui_card_back', 17)} Sparas på konto: <strong>${playerDisplayName(ctx)}</strong></span>
      <div style="display:flex;gap:6px;">
        <button data-action="reset-save" class="btn-secondary" style="padding:5px 10px;font-size:13px;min-height:34px;">Rensa karta</button>
        ${ctx.activeProfile ? '<button data-action="delete-profile" class="btn-secondary" style="padding:5px 10px;font-size:13px;min-height:34px;color:#fca5a5;">Ta bort konto</button>' : ''}
      </div>
    </div>
  `;

  return `
    <div class="modal-backdrop">
      <div class="modal-card ${isAnalytics || isSettings ? 'analytics-modal' : ''} anim-pop">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <h3 class="title-md">${uiIcon('ui_gear', 22)} Vuxenmeny • ${playerDisplayName(ctx)}</h3>
          <button data-action="toggle-parent" class="btn-secondary">Stäng</button>
        </div>

        <div class="modal-tabs" role="tablist">
          <button data-action="parent-tab-settings" class="modal-tab-btn ${isSettings ? 'active' : ''}">Inställningar</button>
          <button data-action="parent-tab-overview" class="modal-tab-btn ${isOverview ? 'active' : ''}">Översikt & Konto</button>
          <button data-action="parent-tab-analytics" class="modal-tab-btn ${isAnalytics ? 'active' : ''}">Analys & Logg (${logs.length})</button>
        </div>

        ${isSettings ? renderAdultSettingsPanel(state, true) : isAnalytics ? renderAnalyticsTab(state, ctx, logs) : overviewBody}

        <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border);">
          <button data-action="to-setup" class="btn-primary" style="flex:1;padding:10px 12px;font-size:15px;">Till startskärm / Byt spelare</button>
          <button data-action="toggle-sound" class="btn-secondary">${svgMiniIcon(state.settings.sound ? 'sound' : 'mute', 17)} ${state.settings.sound ? 'Ljud: På' : 'Ljud: Av'}</button>
        </div>
      </div>
    </div>
  `;
}

function renderDeckModal(state: GameState): string {
  if (!state.showDeckModal) return '';
  const h = state.hero;
  const totalBonus = h.bonusDmg + countHeroRune(h, 'fire');
  return `
    <div class="modal-backdrop deck-modal-backdrop">
      <div class="modal-card anim-pop" style="max-width:520px;max-height:86vh;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <h3 class="title-md">${uiIcon('ui_card_back', 22)} Din kortlek (${h.deck.length} kort)</h3>
            ${totalBonus > 0 ? `<p class="xs hl-heal" style="margin:3px 0 0;font-weight:800;">+${totalBonus} bonus på alla attackkort!</p>` : ''}
          </div>
          <button data-action="toggle-deck" class="btn-secondary">Stäng</button>
        </div>
        <div class="deck-list" style="max-height:none;">
          ${h.deck
            .map(
              c => `
              <div class="deck-row">
                <span class="deck-card-label">
                  ${renderCardIcon(c.id, c.icon, 28, false)}
                  <div>
                    <div style="font-weight:800;">${escapeHtml(c.name)}</div>
                    <div class="xs muted">${escapeHtml(c.desc)}</div>
                  </div>
                </span>
                <span style="font-weight:800;white-space:nowrap;">
                  ${c.dmg ? `<span class="hl-dmg">${c.hits && c.hits > 1 ? `${c.hits}x` : ''}${c.dmg + totalBonus}${uiIcon('ui_sword', 16)}</span> ` : ''}
                  ${c.summonSkeletons ? `<span class="hl-heal">+${c.summonSkeletons}🦴</span> ` : ''}
                  ${c.rot ? `<span class="hl-heal">+${c.rot}${uiIcon('ui_poison', 15)}</span> ` : ''}
                  ${c.shield ? `<span class="hl-shield">+${c.shield}${uiIcon('ui_shield', 16)}</span> ` : ''}
                  ${c.counter ? `<span class="hl-gold">↩${c.counter}</span> ` : ''}
                  ${c.heal ? `<span class="hl-heal">+${c.heal}${uiIcon('ui_heart', 16)}</span>` : ''}
                </span>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderInfoPopup(state: GameState): string {
  const info = state.infoPopup;
  if (!info) return '';
  const accent = info.accent || '#fbbf24';
  const bodyHtml = escapeHtml(info.body).replace(/\n/g, '<br/>');
  return `
    <div class="info-popup-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(info.title)}">
      <div class="info-popup-card anim-pop" style="--info-accent:${accent};">
        <div class="info-popup-head">
          <div>
            ${info.badge ? `<div class="info-popup-badge">${escapeHtml(info.badge)}</div>` : ''}
            <strong class="info-popup-title">${escapeHtml(info.title)}</strong>
          </div>
          <button data-action="close-info" class="info-popup-close" aria-label="Stäng">✕</button>
        </div>
        <p class="info-popup-body">${bodyHtml}</p>
        <button data-action="close-info" class="btn-primary" style="width:100%;padding:9px 14px;font-size:14.5px;min-height:40px;">Fattar! ✓</button>
      </div>
    </div>
  `;
}

export function renderApp(
  root: HTMLElement,
  state: GameState,
  ctx: ProfileViewContext,
  currentMove?: EnemyMove
): void {
  let body = '';
  if (state.screen === 'setup') body = renderSetupScreen(state, ctx);
  else if (state.screen === 'map') body = renderMapScreen(state, ctx);
  else if (state.screen === 'combat' && currentMove) body = renderCombatScreen(state, currentMove, ctx);
  else if (state.screen === 'event') body = renderEventScreen(state, ctx);
  else if (state.screen === 'shop') body = renderShopScreen(state, ctx);
  else if (state.screen === 'upgrade') body = renderUpgradeScreen(state, ctx);
  else if (state.screen === 'defeat') body = renderDefeatScreen(state, ctx);
  else if (state.screen === 'victory') body = renderVictoryScreen(state, ctx);

  const toastHtml = state.toast ? `<div class="toast anim-pop">${state.toast}</div>` : '';
  root.innerHTML =
    body +
    renderDeckModal(state) +
    renderComicAlbumModal(state, ctx) +
    renderParentModal(state, ctx) +
    renderInfoPopup(state) +
    renderAchievementBanner(state) +
    toastHtml;
}

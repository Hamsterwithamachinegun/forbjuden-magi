import type { AdultSettings, EnemyMove, GameState, ZoneId } from '../types';
import {
  ART_FILES,
  type ArtKey,
  artUrl,
  assetUrl,
  getEnemyTemplates,
  getEnvById,
  getShopCatalogForZone,
  getZoneMeta,
  READY_OPTIONAL_ART
} from '../game/data';
import { canStepTo, isTileRevealed } from '../game/map';
import type { PlayerProfile } from '../game/state';
import { hasMath, hasSwedish } from '../pedagogy/engine';

export interface ProfileViewContext {
  profiles: PlayerProfile[];
  activeProfile: PlayerProfile | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function spriteImg(key: ArtKey, size = 112, alt = '', extraClass = ''): string {
  return `<img src="${artUrl(key)}" width="${size}" height="${size}" alt="${alt}" draggable="false" class="sprite-img ${extraClass}" style="width:${size}px;height:${size}px;" />`;
}

function heroTitle(stage: number): string {
  if (stage >= 2) return 'Skuggmästare';
  if (stage >= 1) return 'Runlärling';
  return 'Vanlig människa';
}

function heroImg(stage: number, size = 112, extraClass = ''): string {
  const key: ArtKey = stage >= 2 ? 'hero2' : stage >= 1 ? 'hero1' : 'hero0';
  return spriteImg(key, size, heroTitle(stage), extraClass);
}

function enemyImg(kind: string, size = 112, extraClass = ''): string {
  const key = (kind in ART_FILES ? kind : 'boar') as ArtKey;
  return spriteImg(key, size, kind, extraClass);
}

function svgRuneStone(filled: boolean, size = 22): string {
  if (READY_OPTIONAL_ART.runestoneIcon) {
    return `<img src="${artUrl('runestone')}" width="${size + 4}" height="${size + 4}" alt="Runsten" draggable="false" class="${filled ? 'anim-rune' : 'sprite-locked'}" style="width:${size + 4}px;height:${size + 4}px;object-fit:contain;" />`;
  }
  return `
    <svg viewBox="0 0 36 42" width="${size}" height="${Math.round(size * 1.15)}" class="${filled ? 'anim-rune' : ''}" style="opacity:${filled ? 1 : 0.3}">
      <polygon points="18,2 32,12 29,36 18,40 7,36 4,12"
        fill="${filled ? '#b91c1c' : '#475569'}"
        stroke="${filled ? '#fca5a5' : '#64748b'}"
        stroke-width="2.2" />
      <path d="M18 9 L18 32 M18 15 L25 21 M18 22 L11 16"
        stroke="${filled ? '#fef2f2' : '#11161d'}"
        stroke-width="2.4" stroke-linecap="round" fill="none" />
    </svg>
  `;
}

function renderEnvLayer(envId?: string): string {
  const env = getEnvById(envId);
  const bgStyle = READY_OPTIONAL_ART.envBackdrops
    ? `background-image: linear-gradient(180deg, rgba(17,22,29,0.28) 0%, rgba(17,22,29,0.82) 100%), url('${assetUrl(env.artFile)}');`
    : `background: ${env.fallbackGradient};`;
  return `
    <div class="env-layer ${READY_OPTIONAL_ART.envBackdrops ? 'has-photo' : ''}" style="${bgStyle}"></div>
    <span class="env-badge">${env.icon} ${env.name}</span>
  `;
}

function playerDisplayName(ctx: ProfileViewContext): string {
  return ctx.activeProfile ? escapeHtml(ctx.activeProfile.name) : 'Äventyrare';
}

function renderTopBar(state: GameState, ctx: ProfileViewContext): string {
  const h = state.hero;
  const zMeta = getZoneMeta(state.zone);
  const runeSlots = Array.from({ length: 5 }, (_, i) => svgRuneStone(i < h.runes, 22)).join('');
  const stageLabel = heroTitle(h.stage);
  const name = playerDisplayName(ctx);

  const backBtn =
    state.screen === 'map'
      ? '<button data-action="to-setup" class="btn-back" aria-label="Tillbaka till menyn">← Meny</button>'
      : '<button data-action="back-to-map" class="btn-back" aria-label="Tillbaka till kortkartan">← Tillbaka till kartan</button>';

  return `
    <header class="panel topbar">
      <div class="topbar-left">
        ${backBtn}
        <div class="hero-badge-img">${heroImg(h.stage, 44)}</div>
        <div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-size:15px;">${name}</strong>
            <span class="pill">${stageLabel}</span>
            <span class="pill ${state.zone === 2 ? 'pill-swamp' : ''}">${zMeta.shortLabel}: ${zMeta.name}</span>
          </div>
          <div class="stat-row">
            <span title="Hälsa">❤️ ${h.hp}/${h.maxHp}</span>
            <span title="Guldmynt">🪙 ${h.gold} guld</span>
            <span class="muted">🃏 ${h.deck.length} kort</span>
          </div>
        </div>
      </div>

      <div class="topbar-right">
        <div class="rune-tray" title="Samla 5 runstenar för uppgradering och bossport!">
          <span class="xs muted" style="font-weight:700;margin-right:4px;">Runstenar</span>
          ${runeSlots}
        </div>
        <button data-action="toggle-parent" class="btn-secondary">⚙️ Vuxen</button>
      </div>
    </header>
  `;
}

function renderSetupScreen(state: GameState, ctx: ProfileViewContext): string {
  const s = state.settings;
  const canStart = hasMath(s) || hasSwedish(s);
  const active = ctx.activeProfile;
  const savedRun = active?.activeRun ?? null;
  const activeName = active ? escapeHtml(active.name) : '';
  const selectedZoneMeta = getZoneMeta(state.zone);

  const toggleBtn = (key: keyof AdultSettings, label: string, sub: string) => `
    <button data-toggle="${key}" class="toggle-card ${s[key] ? 'active' : ''}">
      <span class="toggle-box">${s[key] ? '✓' : ''}</span>
      <span>
        <span class="toggle-title">${label}</span>
        <span class="toggle-sub">${sub}</span>
      </span>
    </button>
  `;

  const zoneChoiceCard = (z: ZoneId) => {
    const meta = getZoneMeta(z);
    const isSel = state.zone === z;
    const badge = z === 2
      ? (active?.unlockedZone === 2 ? '<span class="pill pill-swamp">Upplåst!</span>' : '<span class="pill pill-swamp">NY! Prova direkt</span>')
      : '<span class="pill">Startzon</span>';
    return `
      <button data-select-zone="${z}" class="zone-card ${isSel ? 'active' : ''} ${z === 2 ? 'zone-swamp' : ''}">
        ${spriteImg(meta.bossArt, 64, meta.bossName)}
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-size:15px;">${meta.fullName}</strong>
            ${badge}
          </div>
          <div class="xs muted" style="margin-top:3px;">${meta.subtitle}</div>
          <div class="xs" style="margin-top:4px;font-weight:700;color:${isSel ? '#fca5a5' : 'var(--muted)'};">
            ${z === 1 ? 'Uppgradering: Runlärling (Stadie 1)' : 'Uppgradering: Skuggmästare (Stadie 2)'}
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
          const stage = run?.hero.stage ?? (p.unlockedZone === 2 ? 1 : 0);
          const runZone = run?.zone ?? 1;
          const sub = run
            ? `Zon ${runZone} • 🔥 ${run.hero.runes}/5 • 🪙 ${run.hero.gold}`
            : p.bossesDefeated > 0
              ? `🏆 ${p.bossesDefeated} boss besegrad`
              : 'Redo för nytt äventyr';
          return `
            <button data-select-profile="${p.id}" class="profile-card ${isAct ? 'active' : ''}">
              ${heroImg(stage, 48)}
              <div style="min-width:0;">
                <div style="font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)} ${isAct ? '✓' : ''}</div>
                <div class="xs muted">${sub}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `
    : '<p class="xs muted" style="margin:0;">Inga sparade konton än. Skriv ditt namn nedan så sparas dina runstenar, kort och ämnesval automatiskt på den här enheten!</p>';

  const savedRunZoneMeta = savedRun ? getZoneMeta(savedRun.zone ?? 1) : null;
  const resumeBanner = savedRun && active && savedRunZoneMeta
    ? `
      <section class="panel anim-pop" style="border-color:var(--crimson-bright);background:linear-gradient(180deg, rgba(220,38,38,0.12), var(--bg-elev));display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
        <div style="display:flex;align-items:center;gap:12px;">
          ${heroImg(savedRun.hero.stage, 72)}
          <div>
            <div class="eyebrow" style="color:#fca5a5;">💾 Sparat äventyr för ${activeName}</div>
            <strong style="font-size:16px;">${heroTitle(savedRun.hero.stage)} • ${savedRunZoneMeta.fullName}</strong>
            <div class="stat-row">
              <span>🔥 ${savedRun.hero.runes}/5 runstenar</span>
              <span>🪙 ${savedRun.hero.gold} guld</span>
              <span>❤️ ${savedRun.hero.hp}/${savedRun.hero.maxHp}</span>
              <span class="muted">🃏 ${savedRun.hero.deck.length} kort</span>
            </div>
          </div>
        </div>
        <button data-action="continue-game" ${!canStart ? 'disabled' : ''} class="btn-primary">
          Fortsätt som ${activeName} →
        </button>
      </section>
    `
    : '';

  return `
    <div class="section-stack anim-pop">
      <section class="panel panel-hero">
        <div class="hero-evo-strip">
          ${heroImg(0, 78)}
          <span class="evo-arrow">→</span>
          ${heroImg(1, 86)}
          <span class="evo-arrow">→</span>
          ${heroImg(2, 94)}
        </div>
        <div>
          <div class="eyebrow">Zon 1: Utmarken & Zon 2: Träsket • Matte & Svenska</div>
          <h1 class="title-xl">Förbjuden Magi</h1>
          <p class="small muted" style="margin:6px 0 0;">
            Ljusguden har förbjudit all magi. Samla <strong>5 röda runstenar</strong> per zon, förvandlas från vanlig människa till <strong>Runlärling</strong> och <strong>Skuggmästare</strong>, och besegra <strong>Giant Boar</strong> och <strong>Giant Slime Blob</strong>!
          </p>
        </div>
      </section>

      <section class="panel section-stack">
        <div>
          <h2 class="title-md">👤 Vem spelar? (Sparat konto på enheten)</h2>
          <p class="xs muted" style="margin:3px 0 0;">Varje spelare får sitt eget namn i spelet, egen sparad karta och egna ämnesinställningar.</p>
        </div>
        ${profilesHtml}
        <form id="new-profile-form" class="name-form">
          <input id="new-profile-name" type="text" maxlength="20" autocomplete="off" class="name-input" placeholder="${ctx.profiles.length ? 'Lägg till ny spelare (t.ex. syskon)...' : 'Skriv ditt namn (t.ex. Alvin)...'}" />
          <button type="submit" class="btn-secondary">+ Skapa spelarprofil</button>
        </form>
      </section>

      ${resumeBanner}

      <section class="panel section-stack">
        <div>
          <h2 class="title-md">🗺️ Välj zon för nytt äventyr</h2>
          <p class="xs muted" style="margin:3px 0 0;">Kör från början i Utmarken eller hoppa rakt in i nya Giftträsket som Runlärling!</p>
        </div>
        <div class="grid-2">
          ${zoneChoiceCard(1)}
          ${zoneChoiceCard(2)}
        </div>
      </section>

      <section class="panel section-stack">
        <div>
          <h2 class="title-md">Vuxen-setup${activeName ? ` för ${activeName}` : ''}: Välj ämnen</h2>
          <p class="xs muted" style="margin:4px 0 0;">
            Ämnesval och pågående äventyr sparas automatiskt på spelarens konto. Om både Matte och Svenska är valda driver Matte främst attack- och skyddskort och Svenska driver fällor, kistor och specialkort.
          </p>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <div class="eyebrow">Matematik (True random siffror)</div>
          <div class="grid-2">
            ${toggleBtn('mathAdd20', 'Plus, Minus & Okänd term (0-20)', 'Åk 1-2 • Huvudräkning + ? + 4 = 12')}
            ${toggleBtn('mathAdd100', 'Plus & Minus (0-100)', 'Åk 2-3 • Större tal & tiotalsövergång')}
            ${toggleBtn('mathMul5', 'Gånger & Division (2-5)', 'Åk 2-3 • Grundtabeller + enkel delning')}
            ${toggleBtn('mathMul10', 'Gånger & Division (6-10)', 'Åk 3 • Svårare tabeller + delning')}
            ${toggleBtn('mathClockDouble', 'Klockan & Dubbelt/Hälften', 'Åk 1-3 • Analog urtavla & x2')}
            ${toggleBtn('mathStories', 'Lagom texttal i matten', 'Blandar in korta fantasy-textuppgifter')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <div class="eyebrow">Svenska (80 varierade uppgifter)</div>
          <div class="grid-3">
            ${toggleBtn('svReading', 'Läsa & förstå', 'Åk 1-3 • Lagom korta äventyrstexter')}
            ${toggleBtn('svSpelling', 'Stavning & runord', 'Åk 2-3 • Dubbelteckning, sj/tj/ng & luckor')}
            ${toggleBtn('svOpposites', 'Motsatser & sammansatta ord', 'Åk 1-3 • Ordförråd & ordbygge')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px solid var(--border);">
          <div class="eyebrow">Spelkänsla & Hjälpmedel</div>
          <div class="grid-3">
            ${toggleBtn('bossTimer', 'Tidspress på Boss-laddning', 'Spännande 15s-räddning (av = lugnt läge)')}
            ${toggleBtn('autoRead', 'Läs upp frågor automatiskt', 'Svenskt röststöd för åk 1-2')}
            ${toggleBtn('sound', 'Ljudeffekter', 'Strids-, mynt- och runljud')}
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-top:6px;">
          ${!canStart
            ? '<span class="xs" style="color:#f87171;font-weight:700;">Välj minst ett ämne ovan!</span>'
            : '<span class="xs muted">Tips: Ni kan ändra ämnena mitt i spelet via ⚙️ Vuxen utan att tappa framsteg.</span>'}
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${savedRun && active
              ? `<button data-action="start-game" ${!canStart ? 'disabled' : ''} class="btn-secondary">Starta nytt i ${selectedZoneMeta.shortLabel}</button>
                 <button data-action="continue-game" ${!canStart ? 'disabled' : ''} class="btn-primary">Fortsätt som ${activeName} →</button>`
              : `<button data-action="start-game" ${!canStart ? 'disabled' : ''} class="btn-primary">${activeName ? `Starta ${selectedZoneMeta.fullName} som ${activeName} →` : `Starta ${selectedZoneMeta.fullName} →`}</button>`}
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderMapScreen(state: GameState, ctx: ProfileViewContext): string {
  const h = state.hero;
  const zMeta = getZoneMeta(state.zone);
  const enemies = getEnemyTemplates(state.zone);
  const bossUnlocked = h.runes >= 5;

  const tileMeta: Record<string, { icon: string; label: string; sub: string }> = {
    camp: { icon: '⛺', label: 'Läger', sub: 'Vila / full HP' },
    enemy: { icon: '⚔️', label: 'Fiende', sub: 'Strid -> 1 Runa' },
    trap: { icon: '⚠️', label: state.zone === 2 ? 'Träskfälla' : 'Fälla', sub: 'Desarmera' },
    chest: { icon: '📦', label: 'Runkista', sub: 'Skatt & HP' },
    shop: { icon: '🛒', label: 'Smugglare', sub: 'Köp kort' },
    boss: { icon: state.zone === 2 ? '🟢' : '🐗', label: zMeta.bossName, sub: bossUnlocked ? 'UTMANA BOSS!' : `Kräver ${h.runes}/5 runor` }
  };

  const tilesHtml = state.map.flat().map(tile => {
    const isHeroHere = h.pos.r === tile.r && h.pos.c === tile.c;
    const revealed = isTileRevealed(state.map, tile);
    const clickable = canStepTo(state, tile);
    const meta = tileMeta[tile.type];

    const classes = ['tile-btn'];
    if (isHeroHere) classes.push('hero-here');
    else if (tile.type === 'boss' && bossUnlocked) classes.push('boss-ready');
    else if (!revealed) classes.push('hidden-tile');
    else if (tile.cleared && tile.type !== 'camp' && tile.type !== 'shop') classes.push('cleared-tile');
    else if (clickable) classes.push('clickable-tile');

    let tileArtHtml = `<div style="font-size:28px;line-height:1;">${meta.icon}</div>`;
    let tileLabel = meta.label;

    if (tile.type === 'camp') {
      tileArtHtml = spriteImg('camp', 56, 'Läger', 'tile-sprite');
    } else if (tile.type === 'trap') {
      tileArtHtml = spriteImg('trap', 56, 'Fälla', 'tile-sprite');
    } else if (tile.type === 'chest') {
      tileArtHtml = spriteImg('chest', 56, 'Runkista', 'tile-sprite');
    } else if (tile.type === 'shop' && READY_OPTIONAL_ART.shopIcon) {
      tileArtHtml = spriteImg('shop', 56, 'Smugglare', 'tile-sprite');
    } else if (tile.type === 'enemy') {
      const tpl = enemies[tile.enemyIdx % enemies.length];
      tileArtHtml = spriteImg(tpl.kind, 58, tpl.name, 'tile-sprite');
      tileLabel = tpl.name;
    } else if (tile.type === 'boss') {
      tileArtHtml = `
        <div style="position:relative;display:inline-flex;align-items:center;justify-content:center;">
          ${spriteImg(zMeta.bossArt, 62, zMeta.bossName, bossUnlocked ? 'tile-sprite' : 'tile-sprite sprite-locked')}
          ${!bossUnlocked ? '<span style="position:absolute;font-size:20px;">🔒</span>' : ''}
        </div>
      `;
    }

    const inner = !revealed
      ? '<div style="font-size:24px;opacity:0.45;">🃏</div><div class="xs muted" style="font-weight:700;">Dolt kort</div>'
      : tile.cleared && tile.type !== 'camp' && tile.type !== 'shop'
        ? `<div style="font-size:18px;opacity:0.65;">✅</div><div class="xs muted">Avklarad</div>${isHeroHere ? '<div class="xs" style="color:var(--crimson-bright);font-weight:800;">● Här</div>' : ''}`
        : `
            <div>${tileArtHtml}</div>
            <div class="tile-label">${tileLabel}</div>
            <div class="tile-sub">${meta.sub}</div>
            ${isHeroHere ? '<div class="xs" style="color:var(--crimson-bright);font-weight:800;">● Här</div>' : ''}
          `;

    return `
      <button data-tile="${tile.r},${tile.c}" ${!clickable ? 'disabled' : ''} class="${classes.join(' ')}">
        ${inner}
      </button>
    `;
  }).join('');

  const nextEvoText =
    state.zone === 2
      ? h.stage >= 2
        ? 'Skuggmästare! +5 Max-HP & Blodmåne-blixt.'
        : `${Math.max(0, 5 - h.runes)} runstenar kvar till Skuggmästare!`
      : h.stage >= 1
        ? 'Uppgraderad! +4 Max-HP & Röd Runstorm.'
        : `${Math.max(0, 5 - h.runes)} runstenar kvar till Runlärling!`;

  return `
    ${renderTopBar(state, ctx)}
    <div class="map-layout">
      <section class="panel section-stack">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <h2 class="title-md">Kortkarta - ${zMeta.fullName}</h2>
            <p class="xs muted" style="margin:3px 0 0;">
              ${bossUnlocked
                ? `Porten är öppen! Gå till ${zMeta.bossName} nere till höger eller handla i shopen först.`
                : `Välj ett kort bredvid dig. Samla 5 röda runstenar (${h.runes}/5) för uppgradering & miniboss!`}
            </p>
          </div>
          <button data-action="go-camp" class="btn-secondary">⛺ Vila i lägret</button>
        </div>

        <div class="map-grid">${tilesHtml}</div>
      </section>

      <aside class="panel section-stack">
        <div style="display:flex;align-items:center;gap:12px;">
          ${heroImg(h.stage, 68)}
          <div>
            <div class="eyebrow">Din karaktär</div>
            <strong style="font-size:15px;">${heroTitle(h.stage)}${h.stage > 0 ? ` (Stadie ${h.stage})` : ''}</strong>
            <div class="xs muted" style="margin-top:2px;">${nextEvoText}</div>
          </div>
        </div>

        <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="eyebrow">Din kortlek (${h.deck.length})</span>
            ${h.bonusDmg > 0 ? `<span class="xs" style="color:var(--success);font-weight:800;">+${h.bonusDmg} attackskada</span>` : ''}
          </div>
          <div class="deck-list">
            ${h.deck.map(c => `
              <div class="deck-row">
                <span style="font-weight:700;">${c.icon} ${c.name}</span>
                <span class="muted">${c.dmg ? `${c.dmg + h.bonusDmg}⚔️` : ''} ${c.shield ? `+${c.shield}🛡️` : ''} ${c.heal ? `+${c.heal}❤️` : ''}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="xs muted" style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:10px;">
          <strong>Risk & belöning:</strong> Förlorar du en strid behåller du alla runstenar, men tappar 40% av ditt ospenderade guld. Handla i 🛒 Smugglarshopen i tid!
        </div>
      </aside>
    </div>
  `;
}

function renderCombatScreen(state: GameState, currentMove: EnemyMove, ctx: ProfileViewContext): string {
  const cb = state.combat!;
  const h = state.hero;
  const e = cb.enemy;
  const heroPct = Math.round((h.hp / h.maxHp) * 100);
  const enemyPct = Math.round((e.hp / e.maxHp) * 100);

  let actionPanel = '';

  if (cb.phase === 'choose_card') {
    actionPanel = `
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong class="small">Välj ett kort att spela (Tur ${cb.turn}):</strong>
          ${cb.combo >= 2 ? `<span class="pill" style="background:var(--crimson-soft);color:#fecaca;border-color:var(--crimson-bright);">🔥 ${cb.combo} i rad-COMBO (+1 bonus)</span>` : ''}
        </div>
        <div class="grid-3">
          ${cb.hand.map((card, idx) => {
            const typeTag = card.type === 'attack' ? 'Attack' : card.type === 'shield' ? 'Skydd' : 'Special';
            return `
              <button data-card="${idx}" class="hand-card">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:24px;">${card.icon}</span>
                  <span class="pill">${typeTag}</span>
                </div>
                <div>
                  <div style="font-weight:800;font-size:15px;">${card.name}</div>
                  <div class="xs muted" style="margin-top:2px;">${card.desc}${card.dmg && h.bonusDmg ? ` (+${h.bonusDmg} bonus)` : ''}</div>
                </div>
                <div class="xs" style="color:var(--crimson-bright);font-weight:800;padding-top:6px;border-top:1px solid var(--border);">Spela kort →</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  } else if ((cb.phase === 'question' || cb.phase === 'charge_question') && cb.question) {
    const isCharge = cb.phase === 'charge_question';
    const q = cb.question;
    const promptClass = q.prompt.length > 42 ? 'q-prompt-story' : 'q-prompt-short';

    actionPanel = `
      <div class="q-box ${isCharge ? 'charge-box' : ''} anim-pop">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="pill" style="${isCharge ? 'background:var(--crimson);color:#fff;border-color:var(--crimson-bright);' : ''}">
              ${isCharge ? `🚨 BRYT LADDNINGEN (${cb.chargeProgress + 1}/${cb.chargeGoal})` : `${cb.selectedCard?.icon ?? ''} ${cb.selectedCard?.name ?? ''} • ${q.topic}`}
            </span>
            ${q.isReview ? '<span class="xs" style="color:var(--gold);font-weight:800;">♻️ Revanschfråga!</span>' : ''}
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            ${isCharge && state.settings.bossTimer ? `
              <div style="display:flex;align-items:center;gap:6px;">
                <div style="width:92px;height:10px;border-radius:999px;background:var(--surface);border:1px solid var(--border);overflow:hidden;">
                  <div id="charge-timer-fill" style="height:100%;background:var(--crimson-bright);transition:width 0.7s linear;width:${(cb.chargeTimeLeft / 15) * 100}%"></div>
                </div>
                <span id="charge-timer-text" class="xs" style="font-family:monospace;font-weight:900;color:#fca5a5;">${cb.chargeTimeLeft}s</span>
              </div>
            ` : ''}
            <button data-action="speak-q" class="btn-secondary">🔊 Läs upp</button>
          </div>
        </div>

        <div style="padding:4px 0;">
          ${q.visualHtml || ''}
          <div class="${promptClass}">${q.prompt}</div>
        </div>

        <div class="answer-grid">
          ${q.choices.map((ch, i) => `
            <button data-answer="${encodeURIComponent(ch)}" class="answer-btn">
              <span class="xs muted" style="margin-right:6px;">${i + 1}.</span>${ch}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  } else if (cb.phase === 'feedback' && cb.feedback) {
    actionPanel = `
      <div class="banner ${cb.feedback.correct ? 'ok' : 'warn'} anim-pop">
        <div style="font-size:18px;font-weight:900;">${cb.feedback.correct ? '✨ Rätt svar!' : '💡 Inte riktigt!'}</div>
        <div class="small" style="margin-top:4px;font-weight:600;">${cb.feedback.text}</div>
      </div>
    `;
  } else if (cb.phase === 'win' && cb.winReward) {
    actionPanel = `
      <div class="banner ok anim-pop" style="display:flex;flex-direction:column;align-items:center;gap:12px;">
        <div style="font-size:20px;font-weight:900;">🏆 Seger mot ${e.name}!</div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center;font-weight:800;font-size:14px;">
          ${cb.winReward.runeGain ? '<span>🔥 +1 Röd Runsten!</span>' : '<span>🔥 Redan 5/5 runstenar!</span>'}
          <span>🪙 +${cb.winReward.goldGain} guld</span>
          <span>❤️ +3 HP vila</span>
        </div>
        <button data-action="back-to-map" class="btn-primary">Tillbaka till kortkartan →</button>
      </div>
    `;
  }

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack">
      <div class="arena">
        ${renderEnvLayer(cb.envId)}
        <div class="fighter-col">
          ${cb.heroFloat ? `<div class="float-dmg hero">${cb.heroFloat}</div>` : ''}
          <div class="${cb.heroAnim || 'anim-float'}">${heroImg(h.stage, 140, 'combat-sprite')}</div>
          <div class="hp-wrap">
            <div class="hp-meta">
              <span>${playerDisplayName(ctx)}</span>
              <span>❤️ ${h.hp}/${h.maxHp} ${cb.heroShield > 0 ? `🛡️ ${cb.heroShield}` : ''}</span>
            </div>
            <div class="hp-track"><div class="hp-fill hero" style="width:${heroPct}%"></div></div>
          </div>
        </div>

        <div class="fighter-col">
          ${cb.enemyFloat ? `<div class="float-dmg enemy">${cb.enemyFloat}</div>` : ''}
          <div class="intent-pill ${currentMove.type === 'charge' ? 'charge' : ''}">
            <span>${currentMove.icon}</span>
            <span>Fiendens kort: ${currentMove.name} (${currentMove.type === 'charge' ? `${currentMove.val}⚔️!` : currentMove.desc})</span>
          </div>
          <div class="${cb.enemyAnim || 'anim-float'}">${enemyImg(e.kind, e.isBoss ? 158 : 140, e.isBoss ? 'combat-boss-sprite' : 'combat-sprite')}</div>
          <div class="hp-wrap">
            <div class="hp-meta">
              <span>${e.name}</span>
              <span>❤️ ${e.hp}/${e.maxHp} ${e.shield > 0 ? `🛡️ ${e.shield}` : ''}</span>
            </div>
            <div class="hp-track"><div class="hp-fill enemy" style="width:${enemyPct}%"></div></div>
          </div>
        </div>
      </div>

      <div class="small muted" style="text-align:center;font-weight:600;">${cb.log}</div>
      ${actionPanel}
    </section>
  `;
}

function renderEventScreen(state: GameState, ctx: ProfileViewContext): string {
  const ev = state.eventData!;
  const isTrap = ev.kind === 'trap';
  const q = ev.question!;
  const promptClass = q.prompt.length > 42 ? 'q-prompt-story' : 'q-prompt-short';
  const trapGold = state.zone === 2 ? 15 : 12;
  const chestGold = state.zone === 2 ? 26 : 22;
  const trapDmg = state.zone === 2 ? 4 : 3;

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop event-card" style="max-width:680px;margin:0 auto;width:100%;">
      <div class="event-banner">
        ${renderEnvLayer(ev.envId)}
        <div class="event-banner-inner">
          <div style="display:flex;align-items:center;gap:12px;">
            ${spriteImg(isTrap ? 'trap' : 'chest', 76, isTrap ? 'Fälla' : 'Runkista')}
            <div>
              <h2 class="title-md">${isTrap ? (state.zone === 2 ? 'En dold fälla i träsket!' : 'En dold fälla i skogen!') : (state.zone === 2 ? 'En sjunken runkista!' : 'En låst runkista!')}</h2>
              <p class="xs muted" style="margin:3px 0 0;">
                ${isTrap ? `Svara rätt för att desarmera fällan och hitta +${trapGold} guld.` : `Lös runlåset för +${chestGold} guld och +4 HP!`}
              </p>
            </div>
          </div>
          <button data-action="speak-ev" class="btn-secondary">🔊 Läs upp</button>
        </div>
      </div>

      <div style="padding:16px;border-radius:14px;background:var(--bg);border:1px solid var(--border);text-align:center;">
        <div class="xs muted" style="font-weight:700;margin-bottom:6px;">${q.topic}</div>
        ${q.visualHtml || ''}
        <div class="${promptClass}">${q.prompt}</div>
      </div>

      ${!ev.resolved ? `
        <div class="answer-grid">
          ${q.choices.map(ch => `
            <button data-ev-answer="${encodeURIComponent(ch)}" class="answer-btn">${ch}</button>
          `).join('')}
        </div>
      ` : `
        <div class="banner ${ev.won ? 'ok' : 'warn'}" style="display:flex;flex-direction:column;align-items:center;gap:12px;">
          <div style="font-weight:800;font-size:15px;">
            ${ev.won
              ? isTrap
                ? `✨ Fällan desarmerad! +${trapGold} guld!`
                : `✨ Kistan öppnades! +${chestGold} guld & +4 HP!`
              : isTrap
                ? `💥 Fällan slog igen (-${trapDmg} HP)! Rätt svar var "${q.answer}".`
                : `🔒 Låset fastnade (+6 guld hittades utanför). Rätt svar var "${q.answer}".`}
          </div>
          <button data-action="back-to-map" class="btn-primary">Fortsätt utforska →</button>
        </div>
      `}
    </section>
  `;
}

function renderShopScreen(state: GameState, ctx: ProfileViewContext): string {
  const h = state.hero;
  const catalog = getShopCatalogForZone(state.zone);
  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:12px;">
          ${READY_OPTIONAL_ART.shopIcon ? spriteImg('shop', 74, 'Smugglarshopen') : '<span style="font-size:32px;">🛒</span>'}
          <div>
            <h2 class="title-md">Smugglarshopen${state.zone === 2 ? ' (Träsklagret)' : ''}</h2>
            <p class="xs muted" style="margin:3px 0 0;">"Psst! Förbjudna kort och lila brygder som Ljusguden inte vill att du ska ha..."</p>
          </div>
        </div>
        <button data-action="back-to-map" class="btn-back">← Tillbaka till kartan</button>
      </div>

      <div class="grid-2">
        ${catalog.map(item => {
          const owned = item.kind !== 'heal' && h.boughtShopIds.includes(item.id);
          const cantAfford = h.gold < item.price;
          const fullHp = item.kind === 'heal' && h.hp >= h.maxHp;
          const disabled = owned || cantAfford || fullHp;
          return `
            <div class="shop-item ${item.zones?.includes(2) ? 'shop-item-z2' : ''}">
              <div style="display:flex;align-items:flex-start;gap:10px;">
                <span style="font-size:26px;">${item.icon}</span>
                <div>
                  <div style="font-weight:800;font-size:14px;">${item.name}</div>
                  <div class="xs muted">${item.desc}</div>
                </div>
              </div>
              <button data-buy="${item.id}" ${disabled ? 'disabled' : ''} class="${owned ? 'btn-secondary' : 'btn-primary'}" style="padding:8px 14px;font-size:13px;flex-shrink:0;">
                ${owned ? 'Köpt ✓' : fullHp ? 'Full HP' : `🪙 ${item.price}`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

function renderUpgradeScreen(state: GameState, ctx: ProfileViewContext): string {
  const isStage2 = state.hero.stage >= 2;
  const fromStage = isStage2 ? 1 : 0;
  const toStage = isStage2 ? 2 : 1;
  const zMeta = getZoneMeta(state.zone);

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop" style="max-width:640px;margin:0 auto;text-align:center;border-color:var(--crimson-bright);">
      <div class="eyebrow" style="color:var(--crimson-bright);">🔥 5 Röda Runstenar samlade!</div>
      <h2 class="title-xl" style="font-size:24px;">${playerDisplayName(ctx)} har förvandlats till ${heroTitle(toStage)}!</h2>

      <div style="display:flex;align-items:center;justify-content:center;gap:14px;padding:8px 0;">
        <div style="opacity:0.5;">${heroImg(fromStage, 92)}</div>
        <span style="font-size:26px;font-weight:900;color:var(--crimson-bright);">→</span>
        <div class="anim-float">${heroImg(toStage, 152)}</div>
      </div>

      <div class="grid-3">
        ${isStage2 ? `
          <div class="deck-row" style="justify-content:center;font-weight:700;">💀 Runrustning & röd kristallstav</div>
          <div class="deck-row" style="justify-content:center;font-weight:700;">❤️ +5 Max-HP & full hälsa</div>
          <div class="deck-row" style="justify-content:center;font-weight:700;">🩸 Nytt kort: Blodmåne-blixt</div>
        ` : `
          <div class="deck-row" style="justify-content:center;font-weight:700;">🧥 Mörk mantel & lila brygder</div>
          <div class="deck-row" style="justify-content:center;font-weight:700;">❤️ +4 Max-HP & full hälsa</div>
          <div class="deck-row" style="justify-content:center;font-weight:700;">🌪️ Nytt kort: Röd Runstorm</div>
        `}
      </div>

      <p class="small muted" style="margin:0;">
        Runporten nere till höger på kartan har öppnats. <strong>${zMeta.bossName}</strong> väntar!
      </p>

      <div>
        <button data-action="back-to-map" class="btn-primary">Utforska & utmana ${zMeta.bossName} →</button>
      </div>
    </section>
  `;
}

function renderDefeatScreen(state: GameState, ctx: ProfileViewContext): string {
  const lost = state.eventData?.lostGold ?? 0;
  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop" style="max-width:520px;margin:0 auto;text-align:center;border-color:var(--warning);">
      <div style="font-size:40px;">💨</div>
      <h2 class="title-md" style="font-size:22px;">Du fick fly tillbaka till lägret!</h2>
      <p class="small muted" style="margin:0;">
        I flykten tappade du <strong>${lost} guldmynt</strong>, men du har kvar <strong>alla dina ${state.hero.runes} runstenar</strong>, alla kort och full HP igen!
      </p>
      <div>
        <button data-action="back-to-map" class="btn-primary">Tillbaka till kartan →</button>
      </div>
    </section>
  `;
}

function renderVictoryScreen(state: GameState, ctx: ProfileViewContext): string {
  const st = state.stats;
  const mPct = st.matteTotal ? Math.round((st.matteRight / st.matteTotal) * 100) : null;
  const sPct = st.svTotal ? Math.round((st.svRight / st.svTotal) * 100) : null;
  const isZone2 = state.zone === 2;

  return `
    ${renderTopBar(state, ctx)}
    <section class="panel section-stack anim-pop" style="max-width:680px;margin:0 auto;text-align:center;border-color:var(--success);">
      <div class="eyebrow" style="color:var(--success);">🏆 ${isZone2 ? 'ZON 2 AVKLARAD!' : 'ZON 1 AVKLARAD!'}</div>
      <h2 class="title-xl" style="font-size:26px;">
        ${playerDisplayName(ctx)} BESEGRADE ${isZone2 ? 'GIANT SLIME BLOB' : 'GIANT BOAR'}!
      </h2>
      <div style="display:flex;justify-content:center;">${heroImg(isZone2 ? Math.max(2, state.hero.stage) : Math.max(1, state.hero.stage), 144)}</div>
      <p class="small muted" style="margin:0;">
        ${isZone2
          ? 'Giftträsket och Slemgrottan är rensade! Som Skuggmästare närmar du dig nu Ljusgudens utpost.'
          : 'Skogen är fri och din förbjudna röda magi växer. Ta med dig din kortlek och ditt guld vidare in i Zon 2: Träsket!'}
      </p>

      <div class="grid-3" style="text-align:left;">
        <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:2px;border-color:${isZone2 ? 'var(--success)' : 'var(--crimson-bright)'};">
          <strong>${isZone2 ? '✅ Zon 2: Träsket' : '🔥 Zon 2: Träsket (Upplåst!)'}</strong>
          <span class="muted">Slime Blobs & Giant Slime Blob</span>
        </div>
        <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:2px;">
          <strong>Zon 3: Utposten (Kommer)</strong>
          <span class="muted">Soldater, Präster & Shadow Control Team</span>
        </div>
        <div class="deck-row" style="flex-direction:column;align-items:flex-start;gap:2px;">
          <strong>Zon 4: Templet (Kommer)</strong>
          <span class="muted">Slutboss: Ljusguden</span>
        </div>
      </div>

      <div class="deck-row" style="justify-content:center;gap:16px;flex-wrap:wrap;padding:12px;">
        ${mPct !== null ? `<span>🧮 Matte: <strong>${st.matteRight}/${st.matteTotal} rätt (${mPct}%)</strong></span>` : ''}
        ${sPct !== null ? `<span>📖 Svenska: <strong>${st.svRight}/${st.svTotal} rätt (${sPct}%)</strong></span>` : ''}
      </div>

      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
        ${isZone2
          ? `<button data-action="start-zone2" class="btn-primary">Spela Zon 2 igen (ny karta!)</button>
             <button data-action="start-zone1" class="btn-secondary">Spela Zon 1 igen</button>
             <button data-action="to-setup" class="btn-secondary">Byt ämnen / nivå</button>`
          : `<button data-action="advance-zone2" class="btn-primary">Fortsätt till Zon 2: Träsket →</button>
             <button data-action="start-zone1" class="btn-secondary">Spela Zon 1 igen</button>
             <button data-action="to-setup" class="btn-secondary">Byt ämnen / nivå</button>`}
      </div>
    </section>
  `;
}

function renderParentModal(state: GameState, ctx: ProfileViewContext): string {
  if (!state.showParentModal) return '';
  const st = state.stats;
  const mPct = st.matteTotal ? Math.round((st.matteRight / st.matteTotal) * 100) : 0;
  const sPct = st.svTotal ? Math.round((st.svRight / st.svTotal) * 100) : 0;

  return `
    <div class="modal-backdrop">
      <div class="modal-card anim-pop">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 class="title-md">⚙️ Vuxenöversikt & Inställningar</h3>
          <button data-action="toggle-parent" class="btn-secondary">Stäng</button>
        </div>

        <div class="grid-2">
          <div class="deck-row" style="flex-direction:column;align-items:flex-start;">
            <span class="muted">Matte</span>
            <strong style="font-size:17px;">${st.matteRight}/${st.matteTotal} (${mPct}%)</strong>
          </div>
          <div class="deck-row" style="flex-direction:column;align-items:flex-start;">
            <span class="muted">Svenska</span>
            <strong style="font-size:17px;">${st.svRight}/${st.svTotal} (${sPct}%)</strong>
          </div>
        </div>

        ${st.missedExamples.length ? `
          <div style="display:flex;flex-direction:column;gap:4px;">
            <span class="xs muted" style="font-weight:700;">Kluriga uppgifter (dyker upp igen i spelet):</span>
            <ul class="xs" style="margin:0;padding:10px 10px 10px 24px;background:var(--bg);border:1px solid var(--border);border-radius:10px;max-height:130px;overflow-y:auto;">
              ${st.missedExamples.slice(0, 6).map(m => `<li>${m}</li>`).join('')}
            </ul>
          </div>
        ` : '<div class="xs muted">Inga missade uppgifter ännu!</div>'}

        <div class="xs muted" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span>💾 Sparas på konto: <strong>${playerDisplayName(ctx)}</strong></span>
          <div style="display:flex;gap:6px;">
            <button data-action="reset-save" class="btn-secondary" style="padding:4px 9px;font-size:11px;">Rensa runda</button>
            ${ctx.activeProfile ? '<button data-action="delete-profile" class="btn-secondary" style="padding:4px 9px;font-size:11px;color:#fca5a5;">Ta bort konto</button>' : ''}
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--border);">
          <button data-action="to-setup" class="btn-primary" style="flex:1;padding:10px 12px;font-size:13px;">Byt spelare / ämnen</button>
          <button data-action="toggle-sound" class="btn-secondary">${state.settings.sound ? '🔊 Ljud: På' : '🔇 Ljud: Av'}</button>
        </div>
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
  root.innerHTML = body + renderParentModal(state, ctx) + toastHtml;
}

import type { EnemyKind, ZoneId } from '../types';
import { assetUrl, VICTORY_COMICS_ART_READY } from '../game/data';

export type BossKind =
  | 'giant_boar'
  | 'boss_sylvana'
  | 'giant_slime'
  | 'boss_root_king'
  | 'shadow_team'
  | 'boss_aurelion'
  | 'light_god';

export interface VictoryComicMeta {
  bossKind: BossKind;
  zone: ZoneId;
  bossName: string;
  title: string;
  sfxWord: string;
  caption: string;
  artFile: string;
}

export const VICTORY_COMICS_BY_BOSS: Record<BossKind, VictoryComicMeta> = {
  giant_boar: {
    bossKind: 'giant_boar',
    zone: 1,
    bossName: 'Giant Boar',
    title: 'Galten på rygg!',
    sfxWord: 'BOINK!',
    caption: 'Giant Boar ligger helt snurrig på rygg i skogsravinen med tungan ute medan guldmynten rullar iväg!',
    artFile: 'art/comic_victory_z1.webp'
  },
  boss_sylvana: {
    bossKind: 'boss_sylvana',
    zone: 1,
    bossName: 'Drottning Sylvana',
    title: 'Trassel i trädtoppen!',
    sfxWord: 'SWISH-TRASSEL!',
    caption: 'Drottning Sylvana hänger helt intrasslad i sin egen bågsträng medan en kaxig ekorre springer iväg med hennes pilar!',
    artFile: 'art/comic_victory_z1_sylvana.webp'
  },
  giant_slime: {
    bossKind: 'giant_slime',
    zone: 2,
    bossName: 'Giant Slime Blob',
    title: 'Pannkaks-slem!',
    sfxWord: 'SPLAT!',
    caption: 'Giant Slime Blob har pyspunka och ligger platt som en grön jättepannkaka bland poppande bubblor!',
    artFile: 'art/comic_victory_z2.webp'
  },
  boss_root_king: {
    bossKind: 'boss_root_king',
    zone: 2,
    bossName: 'Rotkungen',
    title: 'Stubbe med fågelbo!',
    sfxWord: 'KRAK!',
    caption: 'Rotkungen har skrumpnat ihop till en yr liten mossig stubbe där två glada småfåglar genast byggt sitt bo!',
    artFile: 'art/comic_victory_z2_rootking.webp'
  },
  shadow_team: {
    bossKind: 'shadow_team',
    zone: 3,
    bossName: 'Shadow Control Team',
    title: 'Vit flagga i Utposten!',
    sfxWord: 'KLONK!',
    caption: 'Kaptenen sitter yr i en hög av krokiga sköldar medan kompisarna snabbt viftar med en pytteliten vit flagga!',
    artFile: 'art/comic_victory_z3.webp'
  },
  boss_aurelion: {
    bossKind: 'boss_aurelion',
    zone: 3,
    bossName: 'Solprins Aurelion',
    title: 'Knut på solklingorna!',
    sfxWord: 'SVISCH-KNUT!',
    caption: 'Solprins Aurelion sitter omtöcknad med hjälmen på sned och sina blanka dubbla solklingor hopknutna i en stor rosett!',
    artFile: 'art/comic_victory_z3_aurelion.webp'
  },
  light_god: {
    bossKind: 'light_god',
    zone: 4,
    bossName: 'Ljusguden',
    title: 'Solkronan på sned!',
    sfxWord: 'POFF!',
    caption: 'Ljusguden sitter omtöcknad i ett fjädermoln med kronan över ögat medan röda gnistor firar fritt i templet!',
    artFile: 'art/comic_victory_z4.webp'
  }
};

export const VICTORY_COMICS: Record<ZoneId, VictoryComicMeta> = {
  1: VICTORY_COMICS_BY_BOSS.giant_boar,
  2: VICTORY_COMICS_BY_BOSS.giant_slime,
  3: VICTORY_COMICS_BY_BOSS.shadow_team,
  4: VICTORY_COMICS_BY_BOSS.light_god
};

const READY_COMIC_BOSSES = new Set<BossKind>([
  'giant_boar',
  'boss_sylvana',
  'giant_slime',
  'boss_root_king',
  'shadow_team',
  'boss_aurelion',
  'light_god'
]);

export interface ComicPanelOptions {
  defeatCount?: number;
  preferEdition?: 'svg' | 'gold';
}

function resolveBossKind(kind: EnemyKind): BossKind {
  if (kind in VICTORY_COMICS_BY_BOSS) return kind as BossKind;
  return 'giant_boar';
}

export function hasPaintedComicArt(bossKind: EnemyKind): boolean {
  const key = resolveBossKind(bossKind);
  return VICTORY_COMICS_ART_READY || READY_COMIC_BOSSES.has(key);
}

/**
 * Renders the hero-free comical Boss Victory Comic panel (16:9) for any of the 7 bosses.
 * 1st defeat unlocks the classic Sketch edition (SVG); 2nd defeat unlocks the painted Gold edition (WebP)!
 */
export function renderBossVictoryComicPanel(
  bossKind: EnemyKind,
  compact = false,
  opts: ComicPanelOptions = {}
): string {
  const key = resolveBossKind(bossKind);
  const meta = VICTORY_COMICS_BY_BOSS[key];
  const defeatCount = Math.max(1, opts.defeatCount ?? 1);
  const goldAvailable = hasPaintedComicArt(key);
  const goldUnlocked = goldAvailable && defeatCount >= 2;
  const showGold = goldUnlocked && opts.preferEdition !== 'svg';

  const visual = showGold
    ? `<img src="${assetUrl(meta.artFile)}" alt="${meta.title} (Guld-utgåva)" draggable="false" class="comic-art-img" />`
    : `<div class="comic-art-svg">${buildBossComicSvg(key)}</div>`;

  const editionBadge = goldUnlocked
    ? `<span class="comic-edition-badge gold">${showGold ? '★★ GULD-UTGÅVA' : '★ SKISS-VY'}</span>`
    : `<span class="comic-edition-badge sketch">★ SKISS (${Math.min(defeatCount, 1)}/2)</span>`;

  const tierFooter = goldUnlocked
    ? `
      <div class="comic-tier-bar gold">
        <span>🌟 Besegrad <strong>${defeatCount}×</strong> · Guld-utgåva upplåst!</span>
        <button type="button" data-toggle-comic-edition="${key}" class="comic-edition-toggle">
          ${showGold ? '✏️ Visa Skiss' : '🌟 Visa Guld'}
        </button>
      </div>
    `
    : goldAvailable
      ? `
        <div class="comic-tier-bar locked">
          <span>🔒 <strong>1/2 segrar</strong> · Klara ${meta.bossName} 1 gång till för <strong>Målad Guld-utgåva!</strong></span>
        </div>
      `
      : `
        <div class="comic-tier-bar">
          <span>★ Skiss-utgåva upplåst (besegrad ${defeatCount}×)</span>
        </div>
      `;

  return `
    <figure class="comic-panel ${compact ? 'comic-panel-compact' : ''} ${showGold ? 'comic-panel-gold' : ''}">
      <div class="comic-frame">
        ${visual}
        <span class="comic-sfx-burst">${meta.sfxWord}</span>
        <span class="comic-zone-tag">Zon ${meta.zone} • ${meta.bossName}</span>
        ${editionBadge}
      </div>
      <figcaption class="comic-caption">
        <strong>${meta.title}</strong> ${meta.caption}
      </figcaption>
      ${tierFooter}
    </figure>
  `;
}

/** Backwards-compatible Zone-based wrapper (renders Boss A for the zone). */
export function renderVictoryComicPanel(zone: ZoneId, compact = false, opts: ComicPanelOptions = {}): string {
  return renderBossVictoryComicPanel(VICTORY_COMICS[zone].bossKind, compact, opts);
}

function buildBossComicSvg(bossKind: BossKind): string {
  switch (bossKind) {
    case 'boss_sylvana':
      return svgComicZone1Sylvana();
    case 'giant_slime':
      return svgComicZone2Slime();
    case 'boss_root_king':
      return svgComicZone2RootKing();
    case 'shadow_team':
      return svgComicZone3ShadowTeam();
    case 'boss_aurelion':
      return svgComicZone3Aurelion();
    case 'light_god':
      return svgComicZone4LightGod();
    default:
      return svgComicZone1Boar();
  }
}

function svgComicZone1Boar(): string {
  // Giant Boar flat on its back with X-eyes, pink tongue hanging out, spinning yellow stars, cracked iron plates & scattered gold coins (NO hero!)
  return `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="c1sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="62%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#1f3a25"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#c1sky)"/>
      <path d="M0 245 Q170 215 320 240 T640 232 L640 360 L0 360 Z" fill="#2c4a2b" stroke="#121c13" stroke-width="5"/>
      <ellipse cx="325" cy="296" rx="210" ry="34" fill="rgba(0,0,0,0.38)"/>
      <g transform="translate(320 232)">
        <rect x="-112" y="-76" width="28" height="58" rx="12" transform="rotate(-16 -98 -45)" fill="#5c3d2e" stroke="#140d0a" stroke-width="5"/>
        <rect x="-56" y="-84" width="28" height="58" rx="12" transform="rotate(8 -42 -55)" fill="#5c3d2e" stroke="#140d0a" stroke-width="5"/>
        <rect x="38" y="-82" width="28" height="58" rx="12" transform="rotate(-10 52 -55)" fill="#5c3d2e" stroke="#140d0a" stroke-width="5"/>
        <rect x="92" y="-72" width="28" height="56" rx="12" transform="rotate(18 106 -44)" fill="#5c3d2e" stroke="#140d0a" stroke-width="5"/>
        <ellipse cx="0" cy="8" rx="142" ry="66" fill="#7c4f35" stroke="#140d0a" stroke-width="6"/>
        <ellipse cx="-4" cy="-8" rx="108" ry="40" fill="#9a6749"/>
        <path d="M-92 48 Q0 72 95 46 L86 24 Q0 46 -84 26 Z" fill="#475569" stroke="#140d0a" stroke-width="5"/>
        <path d="M-12 36 L6 52 L-4 60" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
        <g transform="translate(-142 12)">
          <ellipse cx="0" cy="0" rx="56" ry="48" fill="#7c4f35" stroke="#140d0a" stroke-width="6"/>
          <ellipse cx="-46" cy="8" rx="22" ry="17" fill="#d68f78" stroke="#140d0a" stroke-width="4.5"/>
          <circle cx="-52" cy="5" r="3.5" fill="#140d0a"/>
          <circle cx="-40" cy="11" r="3.5" fill="#140d0a"/>
          <path d="M-36 -8 Q-58 -32 -42 -42 Q-26 -28 -24 -10 Z" fill="#fef3c7" stroke="#140d0a" stroke-width="4"/>
          <path d="M-16 -18 Q-30 -44 -12 -50 Q-2 -34 -4 -16 Z" fill="#fef3c7" stroke="#140d0a" stroke-width="4"/>
          <path d="M-14 -16 L2 -2 M2 -16 L-14 -2" stroke="#140d0a" stroke-width="5" stroke-linecap="round"/>
          <path d="M12 -14 L26 0 M26 -14 L12 0" stroke="#140d0a" stroke-width="5" stroke-linecap="round"/>
          <path d="M-24 22 Q-46 58 -18 64 Q4 60 -6 26 Z" fill="#fb7185" stroke="#140d0a" stroke-width="4.5"/>
          <line x1="-18" y1="30" x2="-22" y2="52" stroke="#be123c" stroke-width="3" stroke-linecap="round"/>
        </g>
      </g>
      <ellipse cx="176" cy="146" rx="74" ry="18" fill="none" stroke="#fde047" stroke-width="3.5" stroke-dasharray="10 8"/>
      <polygon points="118,136 123,146 134,148 126,155 128,166 118,160 108,166 110,155 102,148 113,146" fill="#fde047" stroke="#140d0a" stroke-width="3"/>
      <polygon points="228,126 232,135 242,137 235,143 237,153 228,148 219,153 221,143 214,137 224,135" fill="#fbbf24" stroke="#140d0a" stroke-width="3"/>
      <polygon points="178,108 182,117 192,119 185,125 187,135 178,130 169,135 171,125 164,119 174,117" fill="#fef08a" stroke="#140d0a" stroke-width="3"/>
      <circle cx="485" cy="306" r="14" fill="#fbbf24" stroke="#140d0a" stroke-width="4"/>
      <circle cx="516" cy="316" r="13" fill="#f59e0b" stroke="#140d0a" stroke-width="4"/>
      <circle cx="135" cy="316" r="13" fill="#fbbf24" stroke="#140d0a" stroke-width="4"/>
    </svg>
  `;
}

function svgComicZone1Sylvana(): string {
  // Queen Sylvana tangled upside down in her own bowstring on a forest branch with X-eyes & tongue out while a cheeky squirrel runs off with her quiver! (NO hero!)
  return `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="c1s-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#064e3b"/>
          <stop offset="65%" stop-color="#14532d"/>
          <stop offset="100%" stop-color="#1c3b23"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#c1s-bg)"/>
      <!-- Forest floor & huge oak branch -->
      <path d="M0 278 Q320 258 640 278 L640 360 L0 360 Z" fill="#234224" stroke="#0d1a0e" stroke-width="5"/>
      <path d="M0 86 Q210 108 420 80 L435 104 Q220 132 0 112 Z" fill="#6b4423" stroke="#140d0a" stroke-width="5"/>
      <!-- Tangled golden bowstring loops hanging from branch -->
      <path d="M264 102 C220 148 310 184 256 236" fill="none" stroke="#fef08a" stroke-width="4.5"/>
      <path d="M294 100 C338 156 226 196 286 244" fill="none" stroke="#fde047" stroke-width="4.5"/>
      <!-- Sylvana hanging upside-down tangled in bowstring -->
      <g transform="translate(274 205) rotate(168)">
        <path d="M-42 -10 Q0 -26 42 -10 L48 56 Q0 64 -48 56 Z" fill="#15803d" stroke="#140d0a" stroke-width="5"/>
        <!-- Wrapped bowstring around cloak -->
        <path d="M-44 10 Q0 24 44 10 M-46 32 Q0 46 46 32" fill="none" stroke="#fef08a" stroke-width="4"/>
        <!-- Pointed ears & dizzy face -->
        <path d="M-26 -42 L-46 -50 L-26 -30 Z" fill="#f7d7b5" stroke="#140d0a" stroke-width="3.5"/>
        <path d="M26 -42 L46 -50 L26 -30 Z" fill="#f7d7b5" stroke="#140d0a" stroke-width="3.5"/>
        <circle cx="0" cy="-42" r="30" fill="#f7d7b5" stroke="#140d0a" stroke-width="5"/>
        <!-- Crooked leaf crown falling off -->
        <polygon points="-24,-68 -16,-92 -4,-74 6,-94 16,-74 26,-90 30,-68" fill="#fde047" stroke="#140d0a" stroke-width="4" transform="rotate(18 0 -72)"/>
        <!-- X-eyes & pink tongue -->
        <path d="M-16 -48 L-4 -36 M-4 -48 L-16 -36" stroke="#140d0a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M6 -48 L18 -36 M18 -48 L6 -36" stroke="#140d0a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-8 -26 Q2 -20 12 -26 Q14 -6 2 -6 Q-10 -6 -8 -26 Z" fill="#fb7185" stroke="#140d0a" stroke-width="3.5"/>
      </g>
      <!-- Dizzy yellow stars under her upside-down head -->
      <polygon points="212,262 216,271 226,273 219,279 221,289 212,284 203,289 205,279 198,273 208,271" fill="#fde047" stroke="#140d0a" stroke-width="3"/>
      <polygon points="334,264 338,273 348,275 341,281 343,291 334,286 325,291 327,281 320,275 330,273" fill="#fbbf24" stroke="#140d0a" stroke-width="3"/>
      <!-- Cheeky forest squirrel sprinting off with her golden quiver! -->
      <g transform="translate(495 276)">
        <!-- Big fluffy tail -->
        <path d="M-14 8 Q-54 -48 -14 -66 Q10 -52 -4 -8 Z" fill="#b45309" stroke="#140d0a" stroke-width="4.5"/>
        <!-- Squirrel body & happy eyes -->
        <ellipse cx="10" cy="4" rx="24" ry="20" fill="#d97706" stroke="#140d0a" stroke-width="4.5"/>
        <circle cx="28" cy="-14" r="15" fill="#d97706" stroke="#140d0a" stroke-width="4.5"/>
        <circle cx="33" cy="-17" r="3" fill="#140d0a"/>
        <path d="M26 -8 Q34 -4 40 -8" stroke="#140d0a" stroke-width="2.5" fill="none"/>
        <!-- Stolen quiver full of arrows on squirrel's back -->
        <rect x="-6" y="-44" width="18" height="44" rx="4" transform="rotate(-24 3 -22)" fill="#78350f" stroke="#140d0a" stroke-width="3.5"/>
        <path d="M-10 -44 L-18 -62 M0 -48 L-6 -66" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>
  `;
}

function svgComicZone2Slime(): string {
  return `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="c2bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0f2419"/>
          <stop offset="65%" stop-color="#1b3b29"/>
          <stop offset="100%" stop-color="#14291e"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#c2bg)"/>
      <path d="M0 245 Q320 220 640 245 L640 360 L0 360 Z" fill="#1f2937" stroke="#090d14" stroke-width="5"/>
      <path d="M 92 276 Q 112 222 210 228 Q 275 186 365 210 Q 450 202 528 242 Q 572 272 544 304 Q 445 334 316 328 Q 164 334 92 276 Z" fill="#22c55e" stroke="#0a1f10" stroke-width="6"/>
      <path d="M 142 268 Q 220 238 330 246 Q 430 242 496 274 Q 430 302 316 298 Q 195 304 142 268 Z" fill="#4ade80" opacity="0.65"/>
      <path d="M262 226 L290 252 M290 226 L262 252" stroke="#0a1f10" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M336 226 L364 252 M364 226 L336 252" stroke="#0a1f10" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M294 266 Q320 272 344 266 Q356 308 318 312 Q284 310 294 266 Z" fill="#fb7185" stroke="#0a1f10" stroke-width="5"/>
      <line x1="319" y1="272" x2="319" y2="300" stroke="#be123c" stroke-width="3.5" stroke-linecap="round"/>
      <g transform="translate(476 205) rotate(28)">
        <polygon points="-32,20 -26,-16 -8,4 4,-22 18,4 34,-14 38,20" fill="#fbbf24" stroke="#140d0a" stroke-width="4.5" stroke-linejoin="round"/>
      </g>
      <circle cx="195" cy="175" r="16" fill="#86efac" stroke="#0a1f10" stroke-width="4"/>
      <circle cx="435" cy="148" r="12" fill="#86efac" stroke="#0a1f10" stroke-width="3.5"/>
      <circle cx="242" cy="134" r="9" fill="#bbf7d0" stroke="#0a1f10" stroke-width="3"/>
      <polygon points="318,136 323,148 336,150 326,158 329,170 318,164 307,170 310,158 300,150 313,148" fill="#fde047" stroke="#0a1f10" stroke-width="3.5"/>
      <polygon points="382,150 386,159 396,161 389,167 391,176 382,171 373,176 375,167 368,161 378,159" fill="#fbbf24" stroke="#0a1f10" stroke-width="3"/>
    </svg>
  `;
}

function svgComicZone2RootKing(): string {
  // Root King shrunk into a dizzy little mossy tree stump with X-eyes, pink tongue out & two happy little birds nesting on top! (NO hero!)
  return `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="c2r-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#132a1b"/>
          <stop offset="65%" stop-color="#1e4229"/>
          <stop offset="100%" stop-color="#132418"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#c2r-bg)"/>
      <!-- Bog ground & fallen mossy branches -->
      <path d="M0 248 Q320 224 640 248 L640 360 L0 360 Z" fill="#293d28" stroke="#0e1a0f" stroke-width="5"/>
      <ellipse cx="320" cy="300" rx="165" ry="30" fill="rgba(0,0,0,0.4)"/>
      <!-- Little dizzy stump (Root King defeated) -->
      <g transform="translate(320 232)">
        <path d="M-86 64 L-66 -46 Q0 -62 66 -46 L86 64 Q0 80 -86 64 Z" fill="#7c4f30" stroke="#140d0a" stroke-width="6" stroke-linejoin="round"/>
        <ellipse cx="0" cy="-46" rx="66" ry="18" fill="#d6b485" stroke="#140d0a" stroke-width="5"/>
        <ellipse cx="0" cy="-46" rx="44" ry="10" fill="none" stroke="#92633b" stroke-width="3"/>
        <!-- Moss patches -->
        <ellipse cx="-66" cy="40" rx="22" ry="12" fill="#4ade80" stroke="#140d0a" stroke-width="4"/>
        <ellipse cx="64" cy="46" rx="20" ry="11" fill="#22c55e" stroke="#140d0a" stroke-width="4"/>
        <!-- X-eyes & pink tongue -->
        <path d="M-34 -12 L-14 8 M-14 -12 L-34 8" stroke="#140d0a" stroke-width="6" stroke-linecap="round"/>
        <path d="M14 -12 L34 8 M34 -12 L14 8" stroke="#140d0a" stroke-width="6" stroke-linecap="round"/>
        <path d="M-12 22 Q0 28 12 22 Q16 54 0 56 Q-16 54 -12 22 Z" fill="#fb7185" stroke="#140d0a" stroke-width="4.5"/>
        <!-- Cozy bird nest with 2 happy little blue/yellow birds on top of the stump! -->
        <path d="M-44 -48 Q0 -26 44 -48 Q38 -64 0 -62 Q-38 -64 -44 -48 Z" fill="#92400e" stroke="#140d0a" stroke-width="4.5"/>
        <circle cx="-16" cy="-68" r="14" fill="#38bdf8" stroke="#140d0a" stroke-width="4"/>
        <polygon points="-2,-68 8,-64 -2,-60" fill="#fbbf24" stroke="#140d0a" stroke-width="2.5"/>
        <circle cx="-12" cy="-71" r="2.5" fill="#140d0a"/>
        <circle cx="18" cy="-66" r="13" fill="#fde047" stroke="#140d0a" stroke-width="4"/>
        <polygon points="6,-66 -4,-62 6,-58" fill="#f97316" stroke="#140d0a" stroke-width="2.5"/>
        <circle cx="14" cy="-69" r="2.5" fill="#140d0a"/>
      </g>
      <!-- Dizzy orbit & yellow stars -->
      <ellipse cx="320" cy="112" rx="78" ry="16" fill="none" stroke="#fde047" stroke-width="3.5" stroke-dasharray="9 7"/>
      <polygon points="246,104 250,113 260,115 253,121 255,131 246,126 237,131 239,121 232,115 242,113" fill="#fde047" stroke="#140d0a" stroke-width="3"/>
      <polygon points="394,102 398,111 408,113 401,119 403,129 394,124 385,129 387,119 380,113 390,111" fill="#fbbf24" stroke="#140d0a" stroke-width="3"/>
    </svg>
  `;
}

function svgComicZone3ShadowTeam(): string {
  return `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="c3bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#27211d"/>
          <stop offset="62%" stop-color="#3c332c"/>
          <stop offset="100%" stop-color="#241f1c"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#c3bg)"/>
      <rect x="0" y="246" width="640" height="114" fill="#44403c" stroke="#14110f" stroke-width="5"/>
      <ellipse cx="290" cy="296" rx="145" ry="30" fill="rgba(0,0,0,0.4)"/>
      <path d="M160 296 L205 256 L248 296 Z" fill="#94a3b8" stroke="#14110f" stroke-width="4.5"/>
      <path d="M352 296 L396 254 L436 296 Z" fill="#cbd5e1" stroke="#14110f" stroke-width="4.5"/>
      <g transform="translate(290 226)">
        <rect x="-78" y="-32" width="156" height="94" rx="26" fill="#475569" stroke="#14110f" stroke-width="6"/>
        <circle cx="-86" cy="-12" r="32" fill="#64748b" stroke="#14110f" stroke-width="5.5"/>
        <circle cx="86" cy="-12" r="32" fill="#64748b" stroke="#14110f" stroke-width="5.5"/>
        <rect x="-26" y="-8" width="52" height="52" rx="10" fill="#fbbf24" stroke="#14110f" stroke-width="4"/>
        <circle cx="0" cy="-64" r="38" fill="#f3c8a0" stroke="#14110f" stroke-width="5.5"/>
        <path d="M-42 -76 Q-12 -124 44 -90 L38 -64 Q0 -76 -38 -60 Z" fill="#334155" stroke="#14110f" stroke-width="5"/>
        <path d="M-20 -68 L-6 -54 M-6 -68 L-20 -54" stroke="#14110f" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M8 -66 L22 -52 M22 -66 L8 -52" stroke="#14110f" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-8 -42 Q4 -36 16 -42 Q18 -18 4 -18 Q-10 -18 -8 -42 Z" fill="#fb7185" stroke="#14110f" stroke-width="4"/>
      </g>
      <ellipse cx="290" cy="100" rx="68" ry="15" fill="none" stroke="#fde047" stroke-width="3.5" stroke-dasharray="9 7"/>
      <polygon points="236,92 240,101 250,102 243,109 245,118 236,113 227,118 229,109 222,102 232,101" fill="#fde047" stroke="#14110f" stroke-width="3"/>
      <polygon points="344,88 348,97 358,98 351,105 353,114 344,109 335,114 337,105 330,98 340,97" fill="#fbbf24" stroke="#14110f" stroke-width="3"/>
      <g transform="translate(495 258)">
        <line x1="18" y1="22" x2="18" y2="-92" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
        <path d="M21 -90 Q58 -102 82 -82 Q58 -62 21 -56 Z" fill="#f8fafc" stroke="#14110f" stroke-width="4.5"/>
        <circle cx="-12" cy="-2" r="24" fill="#64748b" stroke="#14110f" stroke-width="5"/>
        <rect x="-26" y="-8" width="28" height="12" rx="4" fill="#1e293b"/>
        <circle cx="-18" cy="-2" r="3" fill="#f8fafc"/>
        <circle cx="-6" cy="-2" r="3" fill="#f8fafc"/>
      </g>
    </svg>
  `;
}

function svgComicZone3Aurelion(): string {
  // Sun Prince Aurelion sitting dizzy in golden feathers with his twin sun-blades tied in a big knot, crooked winged helm, X-eyes & tongue out! (NO hero!)
  return `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="c3a-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#312214"/>
          <stop offset="62%" stop-color="#4e381e"/>
          <stop offset="100%" stop-color="#281f17"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#c3a-bg)"/>
      <rect x="0" y="246" width="640" height="114" fill="#57534e" stroke="#14110f" stroke-width="5"/>
      <!-- Shiny feathers scattered on stone -->
      <ellipse cx="176" cy="296" rx="28" ry="11" transform="rotate(-18 176 296)" fill="#fef9c3" stroke="#78350f" stroke-width="3.5"/>
      <ellipse cx="458" cy="294" rx="30" ry="11" transform="rotate(16 458 294)" fill="#fef08a" stroke="#78350f" stroke-width="3.5"/>
      <!-- Aurelion sitting dazed -->
      <g transform="translate(278 228)">
        <rect x="-56" y="-26" width="112" height="84" rx="22" fill="#f59e0b" stroke="#140d0a" stroke-width="5.5"/>
        <circle cx="0" cy="14" r="18" fill="#fef08a" stroke="#140d0a" stroke-width="4"/>
        <!-- Face + crooked winged helm -->
        <circle cx="0" cy="-62" r="34" fill="#f7d7b5" stroke="#140d0a" stroke-width="5"/>
        <g transform="translate(8 -88) rotate(22)">
          <path d="M-36 16 Q-36 -22 0 -24 Q36 -22 36 16 Z" fill="#fbbf24" stroke="#140d0a" stroke-width="4.5"/>
          <path d="M-34 0 Q-62 -20 -54 -34 Q-34 -24 -22 -8 Z" fill="#fefce8" stroke="#140d0a" stroke-width="4"/>
          <path d="M34 0 Q62 -20 54 -34 Q34 -24 22 -8 Z" fill="#fefce8" stroke="#140d0a" stroke-width="4"/>
        </g>
        <!-- X-eyes & pink tongue -->
        <path d="M-18 -68 L-6 -56 M-6 -68 L-18 -56" stroke="#140d0a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M6 -66 L18 -54 M18 -66 L6 -54" stroke="#140d0a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-8 -42 Q2 -36 12 -42 Q14 -20 2 -20 Q-10 -20 -8 -42 Z" fill="#fb7185" stroke="#140d0a" stroke-width="4"/>
      </g>
      <!-- Twin golden blades tied together in a ridiculous pretzel knot beside him! -->
      <g transform="translate(476 246)">
        <path d="M-46 28 C-74 -34 10 -46 -12 8 C-34 52 64 42 42 -22 C24 -64 -26 -24 18 26" fill="none" stroke="#fde047" stroke-width="14" stroke-linecap="round"/>
        <path d="M-46 28 C-74 -34 10 -46 -12 8 C-34 52 64 42 42 -22 C24 -64 -26 -24 18 26" fill="none" stroke="#140d0a" stroke-width="4" stroke-linecap="round"/>
        <rect x="-56" y="20" width="22" height="10" rx="3" fill="#92400e" stroke="#140d0a" stroke-width="3.5" transform="rotate(-32 -45 25)"/>
        <rect x="8" y="20" width="22" height="10" rx="3" fill="#92400e" stroke="#140d0a" stroke-width="3.5" transform="rotate(32 19 25)"/>
      </g>
      <!-- Dizzy stars -->
      <ellipse cx="278" cy="96" rx="64" ry="15" fill="none" stroke="#fde047" stroke-width="3.5" stroke-dasharray="9 7"/>
      <polygon points="224,88 228,97 238,99 231,105 233,115 224,110 215,115 217,105 210,99 220,97" fill="#fde047" stroke="#140d0a" stroke-width="3"/>
      <polygon points="334,86 338,95 348,97 341,103 343,113 334,108 325,113 327,103 320,97 330,95" fill="#fbbf24" stroke="#140d0a" stroke-width="3"/>
    </svg>
  `;
}

function svgComicZone4LightGod(): string {
  return `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="c4bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b2612"/>
          <stop offset="60%" stop-color="#5a3f1d"/>
          <stop offset="100%" stop-color="#2b2118"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#c4bg)"/>
      <rect x="0" y="248" width="640" height="112" fill="#e7dec8" stroke="#42321b" stroke-width="5"/>
      <g fill="#fef9c3" stroke="#785a28" stroke-width="3.5">
        <ellipse cx="220" cy="294" rx="28" ry="12" transform="rotate(-18 220 294)"/>
        <ellipse cx="426" cy="292" rx="30" ry="12" transform="rotate(14 426 292)"/>
        <ellipse cx="165" cy="264" rx="22" ry="9" transform="rotate(24 165 264)"/>
        <ellipse cx="478" cy="256" rx="24" ry="9" transform="rotate(-22 478 256)"/>
      </g>
      <g transform="translate(320 226)">
        <path d="M-45 -18 Q-148 -56 -160 32 Q-112 52 -42 26 Z" fill="#fefce8" stroke="#1c1917" stroke-width="5"/>
        <path d="M45 -18 Q148 -56 160 32 Q112 52 42 26 Z" fill="#fefce8" stroke="#1c1917" stroke-width="5"/>
        <rect x="-54" y="-26" width="108" height="86" rx="22" fill="#f8fafc" stroke="#1c1917" stroke-width="5.5"/>
        <circle cx="0" cy="14" r="20" fill="#fbbf24" stroke="#78350f" stroke-width="4"/>
        <circle cx="0" cy="-64" r="36" fill="#f5cba7" stroke="#1c1917" stroke-width="5"/>
        <path d="M-28 -44 Q0 -14 28 -44 L22 -56 Q0 -44 -22 -56 Z" fill="#f1f5f9" stroke="#1c1917" stroke-width="4"/>
        <path d="M-18 -70 L-6 -58 M-6 -70 L-18 -58" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M6 -68 L18 -56 M18 -68 L6 -56" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-6 -46 Q4 -42 14 -46 Q16 -24 4 -24 Q-8 -24 -6 -46 Z" fill="#fb7185" stroke="#1c1917" stroke-width="4"/>
        <g transform="translate(-6 -96) rotate(-22)">
          <polygon points="-34,16 -26,-16 -10,4 0,-22 10,4 26,-16 34,16" fill="#fde047" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
        </g>
      </g>
      <line x1="448" y1="316" x2="588" y2="274" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>
      <polygon points="574,254 612,266 588,296" fill="#fde047" stroke="#1c1917" stroke-width="4"/>
      <circle cx="110" cy="112" r="14" fill="#ef4444" stroke="#1c1917" stroke-width="3.5"/>
      <circle cx="145" cy="148" r="9" fill="#c084fc" stroke="#1c1917" stroke-width="3"/>
      <circle cx="536" cy="116" r="14" fill="#c084fc" stroke="#1c1917" stroke-width="3.5"/>
      <circle cx="502" cy="152" r="10" fill="#ef4444" stroke="#1c1917" stroke-width="3"/>
      <polygon points="244,96 248,106 259,108 251,115 253,126 244,120 235,126 237,115 229,108 240,106" fill="#fde047" stroke="#1c1917" stroke-width="3"/>
      <polygon points="396,94 400,104 411,106 403,113 405,124 396,118 387,124 389,113 381,106 392,104" fill="#fde047" stroke="#1c1917" stroke-width="3"/>
    </svg>
  `;
}

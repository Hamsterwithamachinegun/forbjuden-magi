import type { ZoneId } from '../types';
import { assetUrl, VICTORY_COMICS_ART_READY } from '../game/data';

export interface VictoryComicMeta {
  zone: ZoneId;
  bossName: string;
  title: string;
  sfxWord: string;
  caption: string;
  artFile: string;
}

export const VICTORY_COMICS: Record<ZoneId, VictoryComicMeta> = {
  1: {
    zone: 1,
    bossName: 'Giant Boar',
    title: 'Galten på rygg!',
    sfxWord: 'BOINK!',
    caption: 'Giant Boar ligger helt snurrig på rygg i skogsravinen med tungan ute medan guldmynten rullar iväg!',
    artFile: 'art/comic_victory_z1.webp'
  },
  2: {
    zone: 2,
    bossName: 'Giant Slime Blob',
    title: 'Pannkaks-slem!',
    sfxWord: 'SPLAT!',
    caption: 'Giant Slime Blob har pyspunka och ligger platt som en grön jättepannkaka bland poppande bubblor!',
    artFile: 'art/comic_victory_z2.webp'
  },
  3: {
    zone: 3,
    bossName: 'Shadow Control Team',
    title: 'Vit flagga i Utposten!',
    sfxWord: 'KLONK!',
    caption: 'Kaptenen sitter yr i en hög av krokiga sköldar medan kompisarna snabbt viftar med en pytteliten vit flagga!',
    artFile: 'art/comic_victory_z3.webp'
  },
  4: {
    zone: 4,
    bossName: 'Ljusguden',
    title: 'Solkronan på sned!',
    sfxWord: 'POFF!',
    caption: 'Ljusguden sitter omtöcknad i ett fjädermoln med kronan över ögat medan röda gnistor firar fritt i templet!',
    artFile: 'art/comic_victory_z4.webp'
  }
};

/**
 * Renders the hero-free comical Boss Victory Comic panel (16:9).
 * Intentionally omits the player character so future selectable heroes all work seamlessly.
 */
export function renderVictoryComicPanel(zone: ZoneId, compact = false): string {
  const meta = VICTORY_COMICS[zone];
  const visual = VICTORY_COMICS_ART_READY
    ? `<img src="${assetUrl(meta.artFile)}" alt="${meta.title}" draggable="false" class="comic-art-img" />`
    : `<div class="comic-art-svg">${buildComicSvg(zone)}</div>`;

  return `
    <figure class="comic-panel ${compact ? 'comic-panel-compact' : ''}">
      <div class="comic-frame">
        ${visual}
        <span class="comic-sfx-burst">${meta.sfxWord}</span>
        <span class="comic-zone-tag">Zon ${zone} • ${meta.bossName}</span>
      </div>
      <figcaption class="comic-caption">
        <strong>${meta.title}</strong> ${meta.caption}
      </figcaption>
    </figure>
  `;
}

function buildComicSvg(zone: ZoneId): string {
  if (zone === 2) return svgComicZone2Slime();
  if (zone === 3) return svgComicZone3ShadowTeam();
  if (zone === 4) return svgComicZone4LightGod();
  return svgComicZone1Boar();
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
      <!-- Forest ravine silhouettes & ground -->
      <path d="M0 245 Q170 215 320 240 T640 232 L640 360 L0 360 Z" fill="#2c4a2b" stroke="#121c13" stroke-width="5"/>
      <ellipse cx="325" cy="296" rx="210" ry="34" fill="rgba(0,0,0,0.38)"/>
      <!-- Giant Boar upside down on its back -->
      <g transform="translate(320 232)">
        <!-- Stubby legs up in the air -->
        <rect x="-112" y="-76" width="28" height="58" rx="12" transform="rotate(-16 -98 -45)" fill="#5c3d2e" stroke="#140d0a" stroke-width="5"/>
        <rect x="-56" y="-84" width="28" height="58" rx="12" transform="rotate(8 -42 -55)" fill="#5c3d2e" stroke="#140d0a" stroke-width="5"/>
        <rect x="38" y="-82" width="28" height="58" rx="12" transform="rotate(-10 52 -55)" fill="#5c3d2e" stroke="#140d0a" stroke-width="5"/>
        <rect x="92" y="-72" width="28" height="56" rx="12" transform="rotate(18 106 -44)" fill="#5c3d2e" stroke="#140d0a" stroke-width="5"/>
        <!-- Round boar belly & fur -->
        <ellipse cx="0" cy="8" rx="142" ry="66" fill="#7c4f35" stroke="#140d0a" stroke-width="6"/>
        <ellipse cx="-4" cy="-8" rx="108" ry="40" fill="#9a6749"/>
        <!-- Cracked dark iron armor strap -->
        <path d="M-92 48 Q0 72 95 46 L86 24 Q0 46 -84 26 Z" fill="#475569" stroke="#140d0a" stroke-width="5"/>
        <path d="M-12 36 L6 52 L-4 60" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
        <!-- Boar head on the left side -->
        <g transform="translate(-142 12)">
          <ellipse cx="0" cy="0" rx="56" ry="48" fill="#7c4f35" stroke="#140d0a" stroke-width="6"/>
          <!-- Snout -->
          <ellipse cx="-46" cy="8" rx="22" ry="17" fill="#d68f78" stroke="#140d0a" stroke-width="4.5"/>
          <circle cx="-52" cy="5" r="3.5" fill="#140d0a"/>
          <circle cx="-40" cy="11" r="3.5" fill="#140d0a"/>
          <!-- Upside-down ivory tusks -->
          <path d="M-36 -8 Q-58 -32 -42 -42 Q-26 -28 -24 -10 Z" fill="#fef3c7" stroke="#140d0a" stroke-width="4"/>
          <path d="M-16 -18 Q-30 -44 -12 -50 Q-2 -34 -4 -16 Z" fill="#fef3c7" stroke="#140d0a" stroke-width="4"/>
          <!-- Comical X-eyes -->
          <path d="M-14 -16 L2 -2 M2 -16 L-14 -2" stroke="#140d0a" stroke-width="5" stroke-linecap="round"/>
          <path d="M12 -14 L26 0 M26 -14 L12 0" stroke="#140d0a" stroke-width="5" stroke-linecap="round"/>
          <!-- Silly pink tongue hanging out! -->
          <path d="M-24 22 Q-46 58 -18 64 Q4 60 -6 26 Z" fill="#fb7185" stroke="#140d0a" stroke-width="4.5"/>
          <line x1="-18" y1="30" x2="-22" y2="52" stroke="#be123c" stroke-width="3" stroke-linecap="round"/>
        </g>
      </g>
      <!-- Dizzy orbit & yellow stars above boar head -->
      <ellipse cx="176" cy="146" rx="74" ry="18" fill="none" stroke="#fde047" stroke-width="3.5" stroke-dasharray="10 8"/>
      <polygon points="118,136 123,146 134,148 126,155 128,166 118,160 108,166 110,155 102,148 113,146" fill="#fde047" stroke="#140d0a" stroke-width="3"/>
      <polygon points="228,126 232,135 242,137 235,143 237,153 228,148 219,153 221,143 214,137 224,135" fill="#fbbf24" stroke="#140d0a" stroke-width="3"/>
      <polygon points="178,108 182,117 192,119 185,125 187,135 178,130 169,135 171,125 164,119 174,117" fill="#fef08a" stroke="#140d0a" stroke-width="3"/>
      <!-- Scattered gold coins -->
      <circle cx="485" cy="306" r="14" fill="#fbbf24" stroke="#140d0a" stroke-width="4"/>
      <circle cx="516" cy="316" r="13" fill="#f59e0b" stroke="#140d0a" stroke-width="4"/>
      <circle cx="135" cy="316" r="13" fill="#fbbf24" stroke="#140d0a" stroke-width="4"/>
    </svg>
  `;
}

function svgComicZone2Slime(): string {
  // Giant Slime Blob deflated into a goofy flat green puddle with huge X-eyes, wobbly tongue, tiny bubbles & fallen crown (NO hero!)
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
      <!-- Cavern floor -->
      <path d="M0 245 Q320 220 640 245 L640 360 L0 360 Z" fill="#1f2937" stroke="#090d14" stroke-width="5"/>
      <!-- Huge deflated green slime pancake -->
      <path d="M 92 276 Q 112 222 210 228 Q 275 186 365 210 Q 450 202 528 242 Q 572 272 544 304 Q 445 334 316 328 Q 164 334 92 276 Z" fill="#22c55e" stroke="#0a1f10" stroke-width="6"/>
      <path d="M 142 268 Q 220 238 330 246 Q 430 242 496 274 Q 430 302 316 298 Q 195 304 142 268 Z" fill="#4ade80" opacity="0.65"/>
      <!-- Goofy X-eyes on the squished slime mound -->
      <path d="M262 226 L290 252 M290 226 L262 252" stroke="#0a1f10" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M336 226 L364 252 M364 226 L336 252" stroke="#0a1f10" stroke-width="6.5" stroke-linecap="round"/>
      <!-- Wobbly pink tongue flopped out -->
      <path d="M294 266 Q320 272 344 266 Q356 308 318 312 Q284 310 294 266 Z" fill="#fb7185" stroke="#0a1f10" stroke-width="5"/>
      <line x1="319" y1="272" x2="319" y2="300" stroke="#be123c" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Tilted golden crown / treasure dropped beside slime -->
      <g transform="translate(476 205) rotate(28)">
        <polygon points="-32,20 -26,-16 -8,4 4,-22 18,4 34,-14 38,20" fill="#fbbf24" stroke="#140d0a" stroke-width="4.5" stroke-linejoin="round"/>
      </g>
      <!-- Dizzy bubbles & stars -->
      <circle cx="195" cy="175" r="16" fill="#86efac" stroke="#0a1f10" stroke-width="4"/>
      <circle cx="435" cy="148" r="12" fill="#86efac" stroke="#0a1f10" stroke-width="3.5"/>
      <circle cx="242" cy="134" r="9" fill="#bbf7d0" stroke="#0a1f10" stroke-width="3"/>
      <polygon points="318,136 323,148 336,150 326,158 329,170 318,164 307,170 310,158 300,150 313,148" fill="#fde047" stroke="#0a1f10" stroke-width="3.5"/>
      <polygon points="382,150 386,159 396,161 389,167 391,176 382,171 373,176 375,167 368,161 378,159" fill="#fbbf24" stroke="#0a1f10" stroke-width="3"/>
    </svg>
  `;
}

function svgComicZone3ShadowTeam(): string {
  // Giant buff armored captain sitting groggy on broken shields with crooked helmet, X-eyes, tongue out & sidekick waving tiny white surrender flag (NO hero!)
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
      <!-- Outpost courtyard floor -->
      <rect x="0" y="246" width="640" height="114" fill="#44403c" stroke="#14110f" stroke-width="5"/>
      <!-- Pile of dented shields -->
      <ellipse cx="290" cy="296" rx="145" ry="30" fill="rgba(0,0,0,0.4)"/>
      <path d="M160 296 L205 256 L248 296 Z" fill="#94a3b8" stroke="#14110f" stroke-width="4.5"/>
      <path d="M352 296 L396 254 L436 296 Z" fill="#cbd5e1" stroke="#14110f" stroke-width="4.5"/>
      <!-- Buff armored captain sitting dazed -->
      <g transform="translate(290 226)">
        <!-- Huge shoulder pauldrons & chestplate -->
        <rect x="-78" y="-32" width="156" height="94" rx="26" fill="#475569" stroke="#14110f" stroke-width="6"/>
        <circle cx="-86" cy="-12" r="32" fill="#64748b" stroke="#14110f" stroke-width="5.5"/>
        <circle cx="86" cy="-12" r="32" fill="#64748b" stroke="#14110f" stroke-width="5.5"/>
        <rect x="-26" y="-8" width="52" height="52" rx="10" fill="#fbbf24" stroke="#14110f" stroke-width="4"/>
        <!-- Face + crooked helmet -->
        <circle cx="0" cy="-64" r="38" fill="#f3c8a0" stroke="#14110f" stroke-width="5.5"/>
        <path d="M-42 -76 Q-12 -124 44 -90 L38 -64 Q0 -76 -38 -60 Z" fill="#334155" stroke="#14110f" stroke-width="5"/>
        <!-- X-eyes & tongue -->
        <path d="M-20 -68 L-6 -54 M-6 -68 L-20 -54" stroke="#14110f" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M8 -66 L22 -52 M22 -66 L8 -52" stroke="#14110f" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-8 -42 Q4 -36 16 -42 Q18 -18 4 -18 Q-10 -18 -8 -42 Z" fill="#fb7185" stroke="#14110f" stroke-width="4"/>
      </g>
      <!-- Dizzy stars above captain -->
      <ellipse cx="290" cy="100" rx="68" ry="15" fill="none" stroke="#fde047" stroke-width="3.5" stroke-dasharray="9 7"/>
      <polygon points="236,92 240,101 250,102 243,109 245,118 236,113 227,118 229,109 222,102 232,101" fill="#fde047" stroke="#14110f" stroke-width="3"/>
      <polygon points="344,88 348,97 358,98 351,105 353,114 344,109 335,114 337,105 330,98 340,97" fill="#fbbf24" stroke="#14110f" stroke-width="3"/>
      <!-- Little sidekick peeking & waving tiny white surrender flag! -->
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

function svgComicZone4LightGod(): string {
  // Ljusguden sitting stunned in a pile of white feathers with crooked sun-halo crown over one eye, X-eyes, tongue out, dropped halberd, red & purple magic sparks celebrating! (NO hero!)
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
      <!-- Grand marble temple floor -->
      <rect x="0" y="248" width="640" height="112" fill="#e7dec8" stroke="#42321b" stroke-width="5"/>
      <!-- Feather cloud around Ljusguden -->
      <g fill="#fef9c3" stroke="#785a28" stroke-width="3.5">
        <ellipse cx="220" cy="294" rx="28" ry="12" transform="rotate(-18 220 294)"/>
        <ellipse cx="426" cy="292" rx="30" ry="12" transform="rotate(14 426 292)"/>
        <ellipse cx="165" cy="264" rx="22" ry="9" transform="rotate(24 165 264)"/>
        <ellipse cx="478" cy="256" rx="24" ry="9" transform="rotate(-22 478 256)"/>
      </g>
      <!-- Droopy wings & golden-white armor sitting stunned -->
      <g transform="translate(320 226)">
        <!-- Droopy white wings -->
        <path d="M-45 -18 Q-148 -56 -160 32 Q-112 52 -42 26 Z" fill="#fefce8" stroke="#1c1917" stroke-width="5"/>
        <path d="M45 -18 Q148 -56 160 32 Q112 52 42 26 Z" fill="#fefce8" stroke="#1c1917" stroke-width="5"/>
        <!-- Armor body -->
        <rect x="-54" y="-26" width="108" height="86" rx="22" fill="#f8fafc" stroke="#1c1917" stroke-width="5.5"/>
        <circle cx="0" cy="14" r="20" fill="#fbbf24" stroke="#78350f" stroke-width="4"/>
        <!-- Head with beard, X-eyes, tongue out & crooked sun-halo crown! -->
        <circle cx="0" cy="-64" r="36" fill="#f5cba7" stroke="#1c1917" stroke-width="5"/>
        <path d="M-28 -44 Q0 -14 28 -44 L22 -56 Q0 -44 -22 -56 Z" fill="#f1f5f9" stroke="#1c1917" stroke-width="4"/>
        <!-- X-eyes -->
        <path d="M-18 -70 L-6 -58 M-6 -70 L-18 -58" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M6 -68 L18 -56 M18 -68 L6 -56" stroke="#1c1917" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Silly tongue sticking out of white beard -->
        <path d="M-6 -46 Q4 -42 14 -46 Q16 -24 4 -24 Q-8 -24 -6 -46 Z" fill="#fb7185" stroke="#1c1917" stroke-width="4"/>
        <!-- Crooked sun crown tilted over one eye! -->
        <g transform="translate(-6 -96) rotate(-22)">
          <polygon points="-34,16 -26,-16 -10,4 0,-22 10,4 26,-16 34,16" fill="#fde047" stroke="#1c1917" stroke-width="4.5" stroke-linejoin="round"/>
        </g>
      </g>
      <!-- Dropped golden sun-halberd on floor -->
      <line x1="448" y1="316" x2="588" y2="274" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>
      <polygon points="574,254 612,266 588,296" fill="#fde047" stroke="#1c1917" stroke-width="4"/>
      <!-- Free red magic sparks & purple potion bubbles celebrating around the temple! -->
      <circle cx="110" cy="112" r="14" fill="#ef4444" stroke="#1c1917" stroke-width="3.5"/>
      <circle cx="145" cy="148" r="9" fill="#c084fc" stroke="#1c1917" stroke-width="3"/>
      <circle cx="536" cy="116" r="14" fill="#c084fc" stroke="#1c1917" stroke-width="3.5"/>
      <circle cx="502" cy="152" r="10" fill="#ef4444" stroke="#1c1917" stroke-width="3"/>
      <polygon points="244,96 248,106 259,108 251,115 253,126 244,120 235,126 237,115 229,108 240,106" fill="#fde047" stroke="#1c1917" stroke-width="3"/>
      <polygon points="396,94 400,104 411,106 403,113 405,124 396,118 387,124 389,113 381,106 392,104" fill="#fde047" stroke="#1c1917" stroke-width="3"/>
    </svg>
  `;
}

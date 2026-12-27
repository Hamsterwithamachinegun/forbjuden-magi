import type { ZoneId } from '../types';
import { assetUrl, MAP_UNDERLAY_ART_READY } from '../game/data';

const UNDERLAY_FILES: Record<ZoneId, string> = {
  1: 'art/map_underlay_zone1.webp',
  2: 'art/map_underlay_zone2.webp',
  3: 'art/map_underlay_zone3.webp',
  4: 'art/map_underlay_zone4.webp'
};

/**
 * Renders the top-down RPG world map underlay behind the 4x4 card grid.
 * Uses dedicated Nano Banana V2 map paintings when MAP_UNDERLAY_ART_READY is true,
 * and rich handcrafted top-down Kingdom Rush-style SVG maps in the meantime.
 * Layout coordinates always anchor Camp at top-left (100,100) and Boss Gate at bottom-right (700,700).
 */
export function renderMapUnderlay(zone: ZoneId): string {
  if (MAP_UNDERLAY_ART_READY) {
    return `<img src="${assetUrl(UNDERLAY_FILES[zone])}" alt="" aria-hidden="true" draggable="false" class="map-underlay-img" />`;
  }
  return `<div class="map-underlay-svg" aria-hidden="true">${buildZoneSvg(zone)}</div>`;
}

function buildZoneSvg(zone: ZoneId): string {
  if (zone === 2) return svgZone2Swamp();
  if (zone === 3) return svgZone3Outpost();
  if (zone === 4) return svgZone4Temple();
  return svgZone1Forest();
}

function svgZone1Forest(): string {
  // Top-down Utmarken: camp clearing (top-left) -> winding dirt road -> wooden bridge over forest creek -> ancient red rune glade -> rocky boar ravine (bottom-right)
  const trees = [
    [255, 65, 34, '#24472a'], [330, 82, 28, '#1e3a23'], [440, 68, 36, '#274d2c'], [560, 74, 34, '#1f3d24'], [680, 92, 38, '#264b2b'],
    [735, 195, 36, '#1e3c23'], [720, 320, 32, '#284f2d'], [742, 435, 34, '#203d25'],
    [68, 285, 36, '#234628'], [82, 420, 38, '#1d3a22'], [70, 560, 34, '#264b2b'], [120, 710, 40, '#1f3e24'], [250, 725, 36, '#284f2d'], [380, 715, 32, '#214226'],
    [350, 225, 30, '#254a2b'], [520, 255, 32, '#1f3e24'], [255, 470, 32, '#264c2b'], [465, 535, 30, '#214126']
  ]
    .map(
      ([cx, cy, r, col]) => `
        <circle cx="${Number(cx) + 4}" cy="${Number(cy) + 6}" r="${r}" fill="rgba(0,0,0,0.34)"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#121c14" stroke-width="4"/>
        <circle cx="${Number(cx) - Number(r) * 0.22}" cy="${Number(cy) - Number(r) * 0.22}" r="${Math.round(Number(r) * 0.55)}" fill="#35683b" opacity="0.72"/>
      `
    )
    .join('');

  return `
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="z1g" cx="45%" cy="45%" r="72%">
          <stop offset="0%" stop-color="#355832"/>
          <stop offset="65%" stop-color="#253f26"/>
          <stop offset="100%" stop-color="#192a1c"/>
        </radialGradient>
        <linearGradient id="z1river" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#1e4d6b"/>
          <stop offset="50%" stop-color="#2b6b8f"/>
          <stop offset="100%" stop-color="#1c445e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill="url(#z1g)"/>
      <!-- Subtle grass patches -->
      <ellipse cx="220" cy="300" rx="130" ry="85" fill="#3e6739" opacity="0.35"/>
      <ellipse cx="570" cy="450" rx="150" ry="105" fill="#3e6739" opacity="0.28"/>
      <!-- Forest river curving NE to SW -->
      <path d="M 820 220 C 640 270, 560 355, 425 405 C 285 455, 195 545, -20 620" fill="none" stroke="#132938" stroke-width="76" stroke-linecap="round"/>
      <path d="M 820 220 C 640 270, 560 355, 425 405 C 285 455, 195 545, -20 620" fill="none" stroke="url(#z1river)" stroke-width="62" stroke-linecap="round"/>
      <path d="M 790 228 C 630 276, 555 358, 425 405 C 295 452, 200 542, 10 612" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-dasharray="18 24" opacity="0.35" stroke-linecap="round"/>
      <!-- Winding dirt trail from Camp (100,100) to Boss Ravine (700,700) -->
      <path d="M 105 110 C 215 125, 255 215, 290 295 C 330 375, 435 385, 495 445 C 555 505, 575 635, 695 695" fill="none" stroke="#3d2b1b" stroke-width="66" stroke-linecap="round"/>
      <path d="M 105 110 C 215 125, 255 215, 290 295 C 330 375, 435 385, 495 445 C 555 505, 575 635, 695 695" fill="none" stroke="#856542" stroke-width="52" stroke-linecap="round"/>
      <path d="M 105 110 C 215 125, 255 215, 290 295 C 330 375, 435 385, 495 445 C 555 505, 575 635, 695 695" fill="none" stroke="#a78358" stroke-width="24" stroke-dasharray="22 18" opacity="0.55" stroke-linecap="round"/>
      <!-- Secondary branch trail through Rune Glade -->
      <path d="M 290 295 C 200 355, 195 520, 320 570 C 425 612, 540 605, 650 670" fill="none" stroke="#6d5235" stroke-width="30" stroke-linecap="round" opacity="0.82"/>
      <!-- Wooden bridge across river -->
      <g transform="translate(428 400) rotate(34)">
        <rect x="-42" y="-36" width="84" height="72" rx="8" fill="#5c3a21" stroke="#1c120a" stroke-width="5"/>
        <line x1="-38" y1="-20" x2="38" y2="-20" stroke="#2c1b0e" stroke-width="3.5"/>
        <line x1="-38" y1="-4" x2="38" y2="-4" stroke="#2c1b0e" stroke-width="3.5"/>
        <line x1="-38" y1="12" x2="38" y2="12" stroke="#2c1b0e" stroke-width="3.5"/>
        <line x1="-38" y1="26" x2="38" y2="26" stroke="#2c1b0e" stroke-width="3.5"/>
        <rect x="-46" y="-38" width="9" height="76" rx="3" fill="#8b5a2b" stroke="#1c120a" stroke-width="3"/>
        <rect x="37" y="-38" width="9" height="76" rx="3" fill="#8b5a2b" stroke="#1c120a" stroke-width="3"/>
      </g>
      <!-- Camp clearing top-left (100,100) -->
      <circle cx="105" cy="105" r="74" fill="#6f573b" stroke="#2e2114" stroke-width="5" opacity="0.9"/>
      <circle cx="105" cy="105" r="24" fill="#f97316" opacity="0.28"/>
      <circle cx="105" cy="105" r="12" fill="#fbbf24" stroke="#7c2d12" stroke-width="3"/>
      <!-- Ancient red rune circle mid-left -->
      <g transform="translate(295 570)">
        <circle r="44" fill="#374151" stroke="#111827" stroke-width="5"/>
        <circle r="30" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="10 7" opacity="0.8"/>
        <path d="M0 -16 L0 16 M0 -6 L11 4 M0 4 L-11 -6" stroke="#fca5a5" stroke-width="4" stroke-linecap="round"/>
      </g>
      <!-- Rocky Giant Boar Ravine bottom-right (695,695) -->
      <g transform="translate(692 692)">
        <circle r="92" fill="#4b3426" stroke="#1d120c" stroke-width="6"/>
        <circle r="68" fill="#694832" stroke="#2a1a11" stroke-width="4"/>
        <circle r="46" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="12 8" opacity="0.75"/>
      </g>
      ${trees}
    </svg>
  `;
}

function svgZone2Swamp(): string {
  // Top-down Träsket: wooden dock camp (top-left) -> rickety boardwalks & stepping stones over bubbling neon-green toxic swamp -> Slime Cavern mouth (bottom-right)
  const pools = [
    [540, 145, 118, 72], [175, 455, 130, 82], [585, 465, 115, 76], [355, 650, 120, 68], [320, 220, 86, 54]
  ]
    .map(
      ([cx, cy, rx, ry]) => `
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#143322" stroke="#0b1d13" stroke-width="6"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${Number(rx) - 10}" ry="${Number(ry) - 8}" fill="#22753b"/>
        <ellipse cx="${Number(cx) - 12}" cy="${Number(cy) - 8}" rx="${Math.round(Number(rx) * 0.55)}" ry="${Math.round(Number(ry) * 0.45)}" fill="#4ade80" opacity="0.45"/>
        <circle cx="${Number(cx) + 22}" cy="${Number(cy) + 6}" r="9" fill="#86efac" stroke="#14532d" stroke-width="2.5"/>
        <circle cx="${Number(cx) - 24}" cy="${Number(cy) + 12}" r="6" fill="#bbf7d0" stroke="#14532d" stroke-width="2"/>
      `
    )
    .join('');

  return `
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="z2g" cx="50%" cy="50%" r="72%">
          <stop offset="0%" stop-color="#283d30"/>
          <stop offset="65%" stop-color="#1b2c23"/>
          <stop offset="100%" stop-color="#111d17"/>
        </radialGradient>
      </defs>
      <rect width="800" height="800" fill="url(#z2g)"/>
      ${pools}
      <!-- Muddy swamp causeway + wooden boardwalks -->
      <path d="M 105 110 C 235 135, 290 250, 390 330 C 480 400, 445 550, 560 615 C 625 650, 665 675, 695 695" fill="none" stroke="#171410" stroke-width="62" stroke-linecap="round"/>
      <path d="M 105 110 C 235 135, 290 250, 390 330 C 480 400, 445 550, 560 615 C 625 650, 665 675, 695 695" fill="none" stroke="#5b4936" stroke-width="48" stroke-linecap="round"/>
      <path d="M 105 110 C 235 135, 290 250, 390 330 C 480 400, 445 550, 560 615 C 625 650, 665 675, 695 695" fill="none" stroke="#3b2f22" stroke-width="40" stroke-dasharray="10 14" stroke-linecap="butt"/>
      <!-- Side stepping stones -->
      <circle cx="220" cy="340" r="24" fill="#52525b" stroke="#18181b" stroke-width="4"/>
      <circle cx="255" cy="420" r="22" fill="#52525b" stroke="#18181b" stroke-width="4"/>
      <circle cx="310" cy="495" r="26" fill="#52525b" stroke="#18181b" stroke-width="4"/>
      <circle cx="395" cy="545" r="22" fill="#52525b" stroke="#18181b" stroke-width="4"/>
      <!-- Wooden camp dock top-left -->
      <rect x="46" y="46" width="122" height="118" rx="14" fill="#63462d" stroke="#1c120a" stroke-width="5"/>
      <line x1="50" y1="80" x2="164" y2="80" stroke="#2c1c0f" stroke-width="3"/>
      <line x1="50" y1="114" x2="164" y2="114" stroke="#2c1c0f" stroke-width="3"/>
      <circle cx="108" cy="105" r="14" fill="#f59e0b" stroke="#78350f" stroke-width="3"/>
      <!-- Glowing Slime Cavern arena bottom-right -->
      <g transform="translate(692 692)">
        <circle r="94" fill="#1b3a27" stroke="#0a160f" stroke-width="6"/>
        <circle r="66" fill="#22c55e" opacity="0.32"/>
        <circle r="48" fill="none" stroke="#86efac" stroke-width="4" stroke-dasharray="14 8"/>
      </g>
    </svg>
  `;
}

function svgZone3Outpost(): string {
  // Top-down Utposten: stone fortress courtyard, battlement walls, guard towers, glowing braziers, gold banners -> Shadow Control Team iron gate (bottom-right)
  return `
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="z3stone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3b3632"/>
          <stop offset="50%" stop-color="#2d2926"/>
          <stop offset="100%" stop-color="#221e1c"/>
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill="url(#z3stone)"/>
      <!-- Cobblestone courtyard grid lines -->
      <g stroke="#1b1815" stroke-width="3" opacity="0.55">
        <line x1="0" y1="200" x2="800" y2="200"/>
        <line x1="0" y1="400" x2="800" y2="400"/>
        <line x1="0" y1="600" x2="800" y2="600"/>
        <line x1="200" y1="0" x2="200" y2="800"/>
        <line x1="400" y1="0" x2="400" y2="800"/>
        <line x1="600" y1="0" x2="600" y2="800"/>
      </g>
      <!-- Outer stone battlements -->
      <rect x="18" y="18" width="764" height="764" rx="18" fill="none" stroke="#57534e" stroke-width="26"/>
      <rect x="18" y="18" width="764" height="764" rx="18" fill="none" stroke="#1c1917" stroke-width="5"/>
      <!-- Main golden-bordered courtyard road -->
      <path d="M 105 105 L 400 105 L 400 400 L 695 400 L 695 695" fill="none" stroke="#1c1917" stroke-width="76" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M 105 105 L 400 105 L 400 400 L 695 400 L 695 695" fill="none" stroke="#57534e" stroke-width="64" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M 105 105 L 105 400 L 400 400 L 400 695 L 695 695" fill="none" stroke="#44403c" stroke-width="48" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Center sun emblem mosaic -->
      <g transform="translate(400 400)">
        <circle r="76" fill="#3a332a" stroke="#b45309" stroke-width="6"/>
        <circle r="48" fill="#78350f" opacity="0.45" stroke="#f59e0b" stroke-width="3"/>
        <polygon points="0,-42 10,-10 42,0 10,10 0,42 -10,10 -42,0 -10,-10" fill="#fbbf24" stroke="#1c1917" stroke-width="3"/>
      </g>
      <!-- Corner guard towers + glowing braziers -->
      <circle cx="715" cy="95" r="56" fill="#57534e" stroke="#1c1917" stroke-width="6"/>
      <circle cx="715" cy="95" r="24" fill="#d97706" opacity="0.5"/>
      <circle cx="95" cy="705" r="56" fill="#57534e" stroke="#1c1917" stroke-width="6"/>
      <circle cx="95" cy="705" r="24" fill="#d97706" opacity="0.5"/>
      <!-- Camp staging area top-left -->
      <rect x="46" y="46" width="118" height="118" rx="14" fill="#4b3f35" stroke="#b45309" stroke-width="4"/>
      <circle cx="105" cy="105" r="14" fill="#f59e0b" stroke="#7c2d12" stroke-width="3"/>
      <!-- Shadow Control Team Heavy Iron Gate bottom-right -->
      <g transform="translate(692 692)">
        <rect x="-86" y="-86" width="172" height="172" rx="22" fill="#292524" stroke="#b91c1c" stroke-width="6"/>
        <circle r="54" fill="#7f1d1d" opacity="0.45" stroke="#f59e0b" stroke-width="4"/>
      </g>
    </svg>
  `;
}

function svgZone4Temple(): string {
  // Top-down Ljusets Tempel: grand ivory-and-gold cathedral hall, royal crimson-gold carpet, sunlit marble pillars -> Ljusguden's radiant throne (bottom-right)
  const pillars = [
    [255, 195], [545, 195], [255, 400], [545, 400], [255, 605], [545, 605]
  ]
    .map(
      ([cx, cy]) => `
        <circle cx="${cx + 5}" cy="${cy + 6}" r="28" fill="rgba(0,0,0,0.38)"/>
        <circle cx="${cx}" cy="${cy}" r="28" fill="#e7dec8" stroke="#785a28" stroke-width="5"/>
        <circle cx="${cx}" cy="${cy}" r="14" fill="#fbbf24" stroke="#92400e" stroke-width="3"/>
      `
    )
    .join('');

  return `
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="z4marble" cx="65%" cy="65%" r="78%">
          <stop offset="0%" stop-color="#5a492c"/>
          <stop offset="48%" stop-color="#362c22"/>
          <stop offset="100%" stop-color="#1e1915"/>
        </radialGradient>
        <radialGradient id="z4sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.85"/>
          <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="800" fill="url(#z4marble)"/>
      <!-- Gold inlaid marble tiles -->
      <g stroke="#d6a656" stroke-width="2" opacity="0.28">
        <rect x="40" y="40" width="720" height="720" fill="none" stroke-width="6"/>
        <line x1="40" y1="220" x2="760" y2="220"/>
        <line x1="40" y1="400" x2="760" y2="400"/>
        <line x1="40" y1="580" x2="760" y2="580"/>
        <line x1="220" y1="40" x2="220" y2="760"/>
        <line x1="400" y1="40" x2="400" y2="760"/>
        <line x1="580" y1="40" x2="580" y2="760"/>
      </g>
      <!-- Royal crimson-and-gold temple carpet from entrance (top-left) to throne (bottom-right) -->
      <path d="M 105 105 L 400 400 L 695 695" fill="none" stroke="#fde047" stroke-width="96" stroke-linecap="round" opacity="0.85"/>
      <path d="M 105 105 L 400 400 L 695 695" fill="none" stroke="#991b1b" stroke-width="80" stroke-linecap="round"/>
      <path d="M 105 105 L 400 400 L 695 695" fill="none" stroke="#fbbf24" stroke-width="6" stroke-dasharray="16 14" stroke-linecap="round"/>
      <!-- Center radiant sun mosaic -->
      <g transform="translate(400 400)">
        <circle r="105" fill="url(#z4sun)"/>
        <circle r="68" fill="#42321b" stroke="#fde047" stroke-width="5"/>
        <polygon points="0,-54 13,-13 54,0 13,13 0,54 -13,13 -54,0 -13,-13" fill="#fde047" stroke="#78350f" stroke-width="3"/>
      </g>
      ${pillars}
      <!-- Entrance stairs top-left -->
      <rect x="48" y="48" width="116" height="116" rx="16" fill="#4a3b25" stroke="#fde047" stroke-width="4"/>
      <circle cx="106" cy="106" r="14" fill="#ef4444" stroke="#fde047" stroke-width="3"/>
      <!-- Ljusguden's Radiant Throne Dais bottom-right -->
      <g transform="translate(692 692)">
        <circle r="110" fill="url(#z4sun)"/>
        <circle r="76" fill="#5b4319" stroke="#fef08a" stroke-width="6"/>
        <circle r="48" fill="#f59e0b" opacity="0.45" stroke="#fef9c3" stroke-width="3"/>
      </g>
    </svg>
  `;
}

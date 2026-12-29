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
  // Top-down Utposten: crenellated battlements, inner partition walls & gatehouses, barracks roofs, archery targets, supply crates, braziers & heavy iron boss gate
  const merlonsTopBottom = Array.from({ length: 13 }, (_, i) => {
    const x = 52 + i * 56;
    return `
      <rect x="${x}" y="4" width="32" height="18" rx="3" fill="#6b655e" stroke="#181512" stroke-width="3.5"/>
      <rect x="${x}" y="778" width="32" height="18" rx="3" fill="#6b655e" stroke="#181512" stroke-width="3.5"/>
    `;
  }).join('');

  const merlonsLeftRight = Array.from({ length: 13 }, (_, i) => {
    const y = 52 + i * 56;
    return `
      <rect x="4" y="${y}" width="18" height="32" rx="3" fill="#6b655e" stroke="#181512" stroke-width="3.5"/>
      <rect x="778" y="${y}" width="18" height="32" rx="3" fill="#6b655e" stroke="#181512" stroke-width="3.5"/>
    `;
  }).join('');

  const braziers = [
    [325, 325], [475, 325], [325, 475], [475, 475],
    [600, 622], [622, 600], [218, 155], [155, 218]
  ]
    .map(
      ([cx, cy]) => `
        <circle cx="${cx}" cy="${cy}" r="22" fill="#f59e0b" opacity="0.22"/>
        <circle cx="${cx}" cy="${cy}" r="11" fill="#292524" stroke="#14110f" stroke-width="3"/>
        <circle cx="${cx}" cy="${cy}" r="6.5" fill="#f97316"/>
        <circle cx="${cx - 1.5}" cy="${cy - 1.5}" r="3" fill="#fef08a"/>
      `
    )
    .join('');

  const cratesAndBarrels = `
    <!-- Supply crates & barrels by West Courtyard -->
    <g transform="translate(88 475)">
      <rect x="0" y="0" width="32" height="32" rx="4" fill="#7c4f2b" stroke="#18120c" stroke-width="3.5"/>
      <line x1="2" y1="2" x2="30" y2="30" stroke="#452813" stroke-width="3"/>
      <line x1="30" y1="2" x2="2" y2="30" stroke="#452813" stroke-width="3"/>
      <rect x="38" y="8" width="28" height="28" rx="4" fill="#8b5a2b" stroke="#18120c" stroke-width="3.5"/>
      <circle cx="18" cy="52" r="14" fill="#6d4323" stroke="#18120c" stroke-width="3.5"/>
      <circle cx="18" cy="52" r="8" fill="none" stroke="#3f2511" stroke-width="2.5"/>
      <circle cx="48" cy="56" r="13" fill="#6d4323" stroke="#18120c" stroke-width="3.5"/>
    </g>
    <!-- Training yard archery targets & weapon rack (bottom-left ward) -->
    <g transform="translate(215 670)">
      <circle cx="0" cy="0" r="18" fill="#fef3c7" stroke="#1c1917" stroke-width="3.5"/>
      <circle cx="0" cy="0" r="11" fill="#dc2626"/>
      <circle cx="0" cy="0" r="5" fill="#fde047"/>
      <circle cx="52" cy="8" r="18" fill="#fef3c7" stroke="#1c1917" stroke-width="3.5"/>
      <circle cx="52" cy="8" r="11" fill="#dc2626"/>
      <circle cx="52" cy="8" r="5" fill="#fde047"/>
      <!-- Wooden weapon rack -->
      <rect x="-12" y="-48" width="76" height="16" rx="4" fill="#5c3a21" stroke="#18120c" stroke-width="3.5"/>
      <line x1="2" y1="-54" x2="2" y2="-26" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
      <line x1="22" y1="-54" x2="22" y2="-26" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
      <line x1="42" y1="-54" x2="42" y2="-26" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
    </g>
  `;

  return `
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="z3stone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#403a35"/>
          <stop offset="50%" stop-color="#302b27"/>
          <stop offset="100%" stop-color="#221e1b"/>
        </linearGradient>
        <linearGradient id="z3roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="50%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill="url(#z3stone)"/>
      <!-- Cobblestone courtyard flagstone grid & worn patches -->
      <g stroke="#1b1815" stroke-width="2.5" opacity="0.52">
        <line x1="0" y1="100" x2="800" y2="100"/><line x1="0" y1="200" x2="800" y2="200"/>
        <line x1="0" y1="300" x2="800" y2="300"/><line x1="0" y1="400" x2="800" y2="400"/>
        <line x1="0" y1="500" x2="800" y2="500"/><line x1="0" y1="600" x2="800" y2="600"/><line x1="0" y1="700" x2="800" y2="700"/>
        <line x1="100" y1="0" x2="100" y2="800"/><line x1="200" y1="0" x2="200" y2="800"/>
        <line x1="300" y1="0" x2="300" y2="800"/><line x1="400" y1="0" x2="400" y2="800"/>
        <line x1="500" y1="0" x2="500" y2="800"/><line x1="600" y1="0" x2="600" y2="800"/><line x1="700" y1="0" x2="700" y2="800"/>
      </g>
      <!-- Main paved fortress roads -->
      <path d="M 105 105 L 400 105 L 400 400 L 695 400 L 695 695" fill="none" stroke="#181512" stroke-width="76" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M 105 105 L 400 105 L 400 400 L 695 400 L 695 695" fill="none" stroke="#5b544c" stroke-width="62" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M 105 105 L 105 400 L 400 400 L 400 695 L 695 695" fill="none" stroke="#47413b" stroke-width="48" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Inner stone fortress walls & arched gatehouses dividing the wards -->
      <g>
        <!-- Upper horizontal inner rampart wall -->
        <rect x="192" y="196" width="145" height="32" rx="4" fill="#6b655e" stroke="#161310" stroke-width="5"/>
        <line x1="228" y1="196" x2="228" y2="228" stroke="#292524" stroke-width="3"/>
        <line x1="264" y1="196" x2="264" y2="228" stroke="#292524" stroke-width="3"/>
        <line x1="300" y1="196" x2="300" y2="228" stroke="#292524" stroke-width="3"/>
        <!-- East inner wall flanking boss ward -->
        <rect x="572" y="210" width="32" height="126" rx="4" fill="#6b655e" stroke="#161310" stroke-width="5"/>
        <line x1="572" y1="252" x2="604" y2="252" stroke="#292524" stroke-width="3"/>
        <line x1="572" y1="294" x2="604" y2="294" stroke="#292524" stroke-width="3"/>
        <!-- Lower-left inner bastion wall -->
        <rect x="192" y="568" width="150" height="32" rx="4" fill="#6b655e" stroke="#161310" stroke-width="5"/>
        <line x1="230" y1="568" x2="230" y2="600" stroke="#292524" stroke-width="3"/>
        <line x1="268" y1="568" x2="268" y2="600" stroke="#292524" stroke-width="3"/>
        <line x1="306" y1="568" x2="306" y2="600" stroke="#292524" stroke-width="3"/>
        <!-- South inner barbican wall before boss arena -->
        <rect x="466" y="568" width="118" height="32" rx="4" fill="#6b655e" stroke="#161310" stroke-width="5"/>
        <rect x="568" y="466" width="32" height="118" rx="4" fill="#6b655e" stroke="#161310" stroke-width="5"/>
        <!-- Gatehouse stone pillars with crimson banners -->
        <rect x="366" y="192" width="18" height="40" rx="3" fill="#78716c" stroke="#161310" stroke-width="4"/>
        <rect x="416" y="192" width="18" height="40" rx="3" fill="#78716c" stroke="#161310" stroke-width="4"/>
        <polygon points="366,232 384,232 375,260" fill="#b91c1c" stroke="#161310" stroke-width="2.5"/>
        <polygon points="416,232 434,232 425,260" fill="#b91c1c" stroke="#161310" stroke-width="2.5"/>
      </g>
      <!-- Top-right Barracks / Armory Building (top-down pitched slate roof) -->
      <g transform="translate(476 62)">
        <rect x="8" y="10" width="168" height="112" rx="8" fill="rgba(0,0,0,0.42)"/>
        <rect x="0" y="0" width="168" height="112" rx="8" fill="url(#z3roof)" stroke="#14110f" stroke-width="5"/>
        <line x1="0" y1="56" x2="168" y2="56" stroke="#94a3b8" stroke-width="5"/>
        <line x1="28" y1="6" x2="28" y2="106" stroke="#0f172a" stroke-width="3" opacity="0.6"/>
        <line x1="56" y1="6" x2="56" y2="106" stroke="#0f172a" stroke-width="3" opacity="0.6"/>
        <line x1="84" y1="6" x2="84" y2="106" stroke="#0f172a" stroke-width="3" opacity="0.6"/>
        <line x1="112" y1="6" x2="112" y2="106" stroke="#0f172a" stroke-width="3" opacity="0.6"/>
        <line x1="140" y1="6" x2="140" y2="106" stroke="#0f172a" stroke-width="3" opacity="0.6"/>
        <!-- Gold shield crest on roof -->
        <circle cx="84" cy="56" r="14" fill="#d97706" stroke="#14110f" stroke-width="3"/>
      </g>
      <!-- Small Guardhouse roof on East wall -->
      <g transform="translate(652 214)">
        <rect x="6" y="8" width="96" height="118" rx="8" fill="rgba(0,0,0,0.4)"/>
        <rect x="0" y="0" width="96" height="118" rx="8" fill="#7c2d12" stroke="#14110f" stroke-width="5"/>
        <line x1="48" y1="0" x2="48" y2="118" stroke="#f59e0b" stroke-width="4"/>
      </g>
      ${cratesAndBarrels}
      <!-- Center sun emblem courtyard mosaic -->
      <g transform="translate(400 400)">
        <circle r="86" fill="#3a332a" stroke="#1c1917" stroke-width="6"/>
        <circle r="76" fill="none" stroke="#b45309" stroke-width="5"/>
        <circle r="48" fill="#78350f" opacity="0.45" stroke="#f59e0b" stroke-width="3"/>
        <polygon points="0,-42 10,-10 42,0 10,10 0,42 -10,10 -42,0 -10,-10" fill="#fbbf24" stroke="#1c1917" stroke-width="3"/>
      </g>
      <!-- Outer stone battlements + crenellation merlons -->
      <rect x="18" y="18" width="764" height="764" rx="18" fill="none" stroke="#57534e" stroke-width="26"/>
      <rect x="18" y="18" width="764" height="764" rx="18" fill="none" stroke="#181512" stroke-width="5"/>
      ${merlonsTopBottom}
      ${merlonsLeftRight}
      <!-- Corner fortified watchtowers -->
      <g transform="translate(722 78)">
        <circle r="54" fill="#57534e" stroke="#181512" stroke-width="6"/>
        <circle r="38" fill="#44403c" stroke="#181512" stroke-width="4"/>
        <circle r="16" fill="#f97316" opacity="0.72" stroke="#7c2d12" stroke-width="3"/>
      </g>
      <g transform="translate(78 722)">
        <circle r="54" fill="#57534e" stroke="#181512" stroke-width="6"/>
        <circle r="38" fill="#44403c" stroke="#181512" stroke-width="4"/>
        <circle r="16" fill="#f97316" opacity="0.72" stroke="#7c2d12" stroke-width="3"/>
      </g>
      <!-- Camp staging bastion top-left -->
      <rect x="46" y="46" width="118" height="118" rx="14" fill="#4b3f35" stroke="#b45309" stroke-width="4.5"/>
      <circle cx="105" cy="105" r="24" fill="#f59e0b" opacity="0.22"/>
      <circle cx="105" cy="105" r="14" fill="#f59e0b" stroke="#7c2d12" stroke-width="3"/>
      <!-- Heavy Iron Boss Gate Arena bottom-right -->
      <g transform="translate(692 692)">
        <rect x="-86" y="-86" width="172" height="172" rx="22" fill="#292524" stroke="#b91c1c" stroke-width="6"/>
        <line x1="-68" y1="-86" x2="68" y2="-86" stroke="#94a3b8" stroke-width="8" stroke-dasharray="12 10"/>
        <circle r="54" fill="#7f1d1d" opacity="0.48" stroke="#f59e0b" stroke-width="4"/>
        <polygon points="0,-30 8,-8 30,0 8,8 0,30 -8,8 -30,0 -8,-8" fill="#ef4444" stroke="#1c1917" stroke-width="3"/>
      </g>
      ${braziers}
    </svg>
  `;
}

function svgZone4Temple(): string {
  // Top-down Ljusets Tempel: sculpted ivory-gold outer & inner colonnade walls, stained-glass sunbeams, central ornate Sun-Water Fountain, side chapel alcoves, marble pillars, braziers & Ljusguden's Throne
  const pillars = [
    [225, 195], [575, 195],
    [225, 400], [575, 400],
    [225, 605], [575, 605],
    [400, 175], [400, 625]
  ]
    .map(
      ([cx, cy]) => `
        <circle cx="${cx + 6}" cy="${cy + 7}" r="26" fill="rgba(0,0,0,0.42)"/>
        <circle cx="${cx}" cy="${cy}" r="26" fill="#e7dec8" stroke="#785a28" stroke-width="4.5"/>
        <circle cx="${cx}" cy="${cy}" r="16" fill="#f5efe0" stroke="#b45309" stroke-width="2.5"/>
        <circle cx="${cx}" cy="${cy}" r="9" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/>
      `
    )
    .join('');

  const templeBraziers = [
    [168, 255], [255, 168],
    [545, 632], [632, 545],
    [620, 180], [180, 620]
  ]
    .map(
      ([cx, cy]) => `
        <circle cx="${cx}" cy="${cy}" r="24" fill="#fde047" opacity="0.24"/>
        <circle cx="${cx}" cy="${cy}" r="12" fill="#d97706" stroke="#42321b" stroke-width="3"/>
        <circle cx="${cx}" cy="${cy}" r="7" fill="#fef08a"/>
      `
    )
    .join('');

  return `
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="z4marble" cx="55%" cy="55%" r="76%">
          <stop offset="0%" stop-color="#5e4c2e"/>
          <stop offset="52%" stop-color="#382e23"/>
          <stop offset="100%" stop-color="#1e1915"/>
        </radialGradient>
        <radialGradient id="z4sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.88"/>
          <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="z4water" cx="42%" cy="38%" r="60%">
          <stop offset="0%" stop-color="#bae6fd"/>
          <stop offset="48%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#0369a1"/>
        </radialGradient>
        <linearGradient id="z4beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.36"/>
          <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill="url(#z4marble)"/>
      <!-- Gold inlaid marble floor tiles -->
      <g stroke="#d6a656" stroke-width="2" opacity="0.28">
        <line x1="40" y1="130" x2="760" y2="130"/><line x1="40" y1="220" x2="760" y2="220"/>
        <line x1="40" y1="310" x2="760" y2="310"/><line x1="40" y1="400" x2="760" y2="400"/>
        <line x1="40" y1="490" x2="760" y2="490"/><line x1="40" y1="580" x2="760" y2="580"/><line x1="40" y1="670" x2="760" y2="670"/>
        <line x1="130" y1="40" x2="130" y2="760"/><line x1="220" y1="40" x2="220" y2="760"/>
        <line x1="310" y1="40" x2="310" y2="760"/><line x1="400" y1="40" x2="400" y2="760"/>
        <line x1="490" y1="40" x2="490" y2="760"/><line x1="580" y1="40" x2="580" y2="760"/><line x1="670" y1="40" x2="670" y2="760"/>
      </g>
      <!-- Stained-glass sunbeams slanting across the cathedral floor -->
      <polygon points="34,260 220,340 220,440 34,360" fill="url(#z4beam)"/>
      <polygon points="260,34 360,34 440,210 340,210" fill="url(#z4beam)"/>
      <!-- Royal crimson-and-gold temple carpet (entrance -> fountain -> throne) -->
      <path d="M 105 105 L 400 400 L 695 695" fill="none" stroke="#fde047" stroke-width="92" stroke-linecap="round" opacity="0.88"/>
      <path d="M 105 105 L 400 400 L 695 695" fill="none" stroke="#991b1b" stroke-width="76" stroke-linecap="round"/>
      <path d="M 105 105 L 400 400 L 695 695" fill="none" stroke="#fbbf24" stroke-width="5" stroke-dasharray="16 14" stroke-linecap="round"/>
      <!-- Cross-aisle carpets to the side sanctuaries -->
      <path d="M 120 680 L 400 400 L 680 120" fill="none" stroke="#d6a656" stroke-width="52" stroke-linecap="round" opacity="0.45"/>
      <path d="M 120 680 L 400 400 L 680 120" fill="none" stroke="#7f1d1d" stroke-width="38" stroke-linecap="round" opacity="0.85"/>

      <!-- Outer thick cathedral marble walls & buttresses + stained-glass bays -->
      <rect x="20" y="20" width="760" height="760" rx="18" fill="none" stroke="#d6c8ad" stroke-width="28"/>
      <rect x="20" y="20" width="760" height="760" rx="18" fill="none" stroke="#5c4520" stroke-width="6"/>
      <!-- Stained-glass jewel insets in the outer walls -->
      <rect x="270" y="8" width="90" height="22" rx="6" fill="#38bdf8" stroke="#fde047" stroke-width="4"/>
      <rect x="440" y="8" width="90" height="22" rx="6" fill="#f59e0b" stroke="#fde047" stroke-width="4"/>
      <rect x="8" y="270" width="22" height="90" rx="6" fill="#f59e0b" stroke="#fde047" stroke-width="4"/>
      <rect x="8" y="440" width="22" height="90" rx="6" fill="#38bdf8" stroke="#fde047" stroke-width="4"/>
      <rect x="770" y="270" width="22" height="90" rx="6" fill="#38bdf8" stroke="#fde047" stroke-width="4"/>
      <rect x="770" y="440" width="22" height="90" rx="6" fill="#f59e0b" stroke="#fde047" stroke-width="4"/>
      <rect x="270" y="770" width="90" height="22" rx="6" fill="#f59e0b" stroke="#fde047" stroke-width="4"/>
      <rect x="440" y="770" width="90" height="22" rx="6" fill="#38bdf8" stroke="#fde047" stroke-width="4"/>

      <!-- Inner carved marble sanctuary walls framing side chapels & throne room -->
      <g fill="#d6c8ad" stroke="#4a371a" stroke-width="5">
        <!-- North-east chapel partition wall -->
        <rect x="485" y="42" width="26" height="128" rx="4"/>
        <rect x="630" y="286" width="128" height="26" rx="4"/>
        <!-- South-west sanctuary partition wall -->
        <rect x="42" y="485" width="128" height="26" rx="4"/>
        <rect x="286" y="630" width="26" height="128" rx="4"/>
        <!-- Throne hall flanking alabaster wing-walls -->
        <rect x="520" y="576" width="76" height="24" rx="4"/>
        <rect x="576" y="520" width="24" height="76" rx="4"/>
      </g>

      <!-- Top-right Side Chapel: Golden Sun Altar & Reliquary -->
      <g transform="translate(668 128)">
        <rect x="-56" y="-42" width="112" height="84" rx="12" fill="#4b3a22" stroke="#fde047" stroke-width="4"/>
        <rect x="-32" y="-18" width="64" height="36" rx="6" fill="#fef3c7" stroke="#92400e" stroke-width="3.5"/>
        <circle cx="0" cy="0" r="11" fill="#fbbf24" stroke="#78350f" stroke-width="3"/>
      </g>

      <!-- Bottom-left Side Sanctuary: Sacred Reflection Pool & Winged Statue Pedestal -->
      <g transform="translate(132 672)">
        <rect x="-58" y="-52" width="116" height="104" rx="16" fill="#e7dec8" stroke="#785a28" stroke-width="4.5"/>
        <rect x="-42" y="-36" width="84" height="72" rx="10" fill="url(#z4water)" stroke="#0284c7" stroke-width="3"/>
        <ellipse cx="-10" cy="-8" rx="22" ry="12" fill="#e0f2fe" opacity="0.45"/>
        <circle cx="0" cy="0" r="14" fill="#fef9c3" stroke="#92400e" stroke-width="3.5"/>
      </g>

      <!-- GRAND CENTRAL SUN-WATER FOUNTAIN (400, 400)! -->
      <g transform="translate(400 400)">
        <circle r="118" fill="url(#z4sun)"/>
        <!-- Outer carved octagonal/round marble rim with drop shadow -->
        <circle cx="6" cy="8" r="88" fill="rgba(0,0,0,0.42)"/>
        <circle r="88" fill="#e7dec8" stroke="#785a28" stroke-width="6"/>
        <circle r="76" fill="#f5efe0" stroke="#d97706" stroke-width="3"/>
        <!-- Sparkling turquoise-blue fountain water basin -->
        <circle r="68" fill="url(#z4water)" stroke="#0369a1" stroke-width="3.5"/>
        <!-- Concentric water ripples -->
        <circle r="52" fill="none" stroke="#e0f2fe" stroke-width="2.5" stroke-dasharray="16 12" opacity="0.72"/>
        <circle r="36" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="10 10" opacity="0.7"/>
        <!-- 4 arcing white-blue water jets spraying from center spire -->
        <path d="M 0 -22 Q 0 -46 0 -58 M 0 22 Q 0 46 0 58 M -22 0 Q -46 0 -58 0 M 22 0 Q 46 0 58 0" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
        <circle cx="0" cy="-58" r="6" fill="#ffffff" opacity="0.85"/>
        <circle cx="0" cy="58" r="6" fill="#ffffff" opacity="0.85"/>
        <circle cx="-58" cy="0" r="6" fill="#ffffff" opacity="0.85"/>
        <circle cx="58" cy="0" r="6" fill="#ffffff" opacity="0.85"/>
        <!-- Center golden sun-spire pedestal -->
        <circle r="24" fill="#d97706" stroke="#42321b" stroke-width="4"/>
        <polygon points="0,-20 6,-6 20,0 6,6 0,20 -6,6 -20,0 -6,-6" fill="#fef08a" stroke="#78350f" stroke-width="2.5"/>
      </g>

      ${pillars}
      ${templeBraziers}

      <!-- Entrance marble staircase top-left -->
      <g transform="translate(48 48)">
        <rect x="0" y="0" width="118" height="118" rx="16" fill="#4a3b25" stroke="#fde047" stroke-width="4.5"/>
        <line x1="14" y1="26" x2="104" y2="26" stroke="#d6c8ad" stroke-width="3" opacity="0.5"/>
        <line x1="14" y1="92" x2="104" y2="92" stroke="#d6c8ad" stroke-width="3" opacity="0.5"/>
        <circle cx="59" cy="59" r="15" fill="#ef4444" stroke="#fde047" stroke-width="3.5"/>
      </g>

      <!-- Ljusguden's Radiant Stepped Throne Dais bottom-right -->
      <g transform="translate(692 692)">
        <circle r="112" fill="url(#z4sun)"/>
        <circle r="84" fill="#e7dec8" stroke="#92400e" stroke-width="5"/>
        <circle r="68" fill="#5b4319" stroke="#fef08a" stroke-width="5"/>
        <circle r="44" fill="#f59e0b" opacity="0.45" stroke="#fef9c3" stroke-width="3"/>
        <polygon points="0,-32 9,-9 32,0 9,9 0,32 -9,9 -32,0 -9,-9" fill="#fef08a" stroke="#78350f" stroke-width="3"/>
      </g>
    </svg>
  `;
}


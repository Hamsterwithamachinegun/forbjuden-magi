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
  // Top-down Utmarken: camp with tent & fire (top-left) -> winding dirt road -> wooden bridge over rocky forest creek -> ruined stone watchtower & ancient red rune circle -> mushrooms, stumps, boulders -> cliffside Boss Ravine (bottom-right)
  const trees = [
    [255, 62, 36, '#24472a'], [332, 78, 30, '#1e3a23'], [438, 66, 38, '#274d2c'], [692, 86, 38, '#264b2b'],
    [740, 198, 36, '#1e3c23'], [726, 326, 34, '#284f2d'], [744, 442, 34, '#203d25'],
    [66, 282, 38, '#234628'], [78, 418, 38, '#1d3a22'], [68, 560, 34, '#264b2b'], [118, 714, 42, '#1f3e24'], [252, 728, 36, '#284f2d'], [382, 718, 34, '#214226'],
    [352, 224, 30, '#254a2b'], [522, 268, 32, '#1f3e24'], [210, 472, 32, '#264c2b'], [468, 540, 30, '#214126']
  ]
    .map(
      ([cx, cy, r, col]) => `
        <circle cx="${Number(cx) + 5}" cy="${Number(cy) + 7}" r="${r}" fill="rgba(0,0,0,0.36)"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#121c14" stroke-width="4"/>
        <circle cx="${Number(cx) - Number(r) * 0.22}" cy="${Number(cy) - Number(r) * 0.22}" r="${Math.round(Number(r) * 0.56)}" fill="#35683b" opacity="0.75"/>
        <circle cx="${Number(cx) - Number(r) * 0.34}" cy="${Number(cy) - Number(r) * 0.34}" r="${Math.round(Number(r) * 0.24)}" fill="#4d8b52" opacity="0.55"/>
      `
    )
    .join('');

  const mushroomsAndRocks = `
    <!-- Mossy boulders & tree stumps -->
    <g>
      <ellipse cx="182" cy="238" rx="18" ry="13" fill="#64748b" stroke="#182026" stroke-width="3.5"/>
      <ellipse cx="177" cy="234" rx="8" ry="5" fill="#4ade80" opacity="0.45"/>
      <ellipse cx="486" cy="340" rx="15" ry="11" fill="#64748b" stroke="#182026" stroke-width="3.5"/>
      <ellipse cx="362" cy="488" rx="16" ry="12" fill="#64748b" stroke="#182026" stroke-width="3.5"/>
      <!-- Tree stumps with rings -->
      <circle cx="295" cy="170" r="13" fill="#7c4f2b" stroke="#1c120a" stroke-width="3.5"/>
      <circle cx="295" cy="170" r="8" fill="#d6b485"/>
      <circle cx="295" cy="170" r="3.5" fill="none" stroke="#92633b" stroke-width="1.8"/>
      <circle cx="485" cy="642" r="14" fill="#7c4f2b" stroke="#1c120a" stroke-width="3.5"/>
      <circle cx="485" cy="642" r="9" fill="#d6b485"/>
      <!-- Red-capped forest toadstools -->
      <circle cx="152" cy="356" r="8" fill="#dc2626" stroke="#1c120a" stroke-width="2.5"/><circle cx="150" cy="354" r="2" fill="#fef3c7"/>
      <circle cx="166" cy="364" r="6" fill="#ef4444" stroke="#1c120a" stroke-width="2.2"/><circle cx="165" cy="363" r="1.6" fill="#fef3c7"/>
      <circle cx="634" cy="495" r="8" fill="#dc2626" stroke="#1c120a" stroke-width="2.5"/><circle cx="632" cy="493" r="2" fill="#fef3c7"/>
      <circle cx="648" cy="506" r="6" fill="#ef4444" stroke="#1c120a" stroke-width="2.2"/>
      <!-- Wildflower specks -->
      <circle cx="242" cy="365" r="4" fill="#fde047"/><circle cx="256" cy="378" r="3.5" fill="#f8fafc"/>
      <circle cx="574" cy="375" r="4" fill="#fde047"/><circle cx="590" cy="364" r="3.5" fill="#fb7185"/>
    </g>
  `;

  return `
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="z1g" cx="45%" cy="45%" r="72%">
          <stop offset="0%" stop-color="#385e34"/>
          <stop offset="65%" stop-color="#264227"/>
          <stop offset="100%" stop-color="#192a1c"/>
        </radialGradient>
        <linearGradient id="z1river" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stop-color="#1e4d6b"/>
          <stop offset="50%" stop-color="#2b6b8f"/>
          <stop offset="100%" stop-color="#1c445e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="800" fill="url(#z1g)"/>
      <!-- Sunlit moss & meadow patches -->
      <ellipse cx="220" cy="300" rx="135" ry="88" fill="#43703d" opacity="0.38"/>
      <ellipse cx="570" cy="445" rx="150" ry="105" fill="#43703d" opacity="0.3"/>
      <ellipse cx="570" cy="145" rx="108" ry="72" fill="#4a7740" opacity="0.3"/>
      <!-- Forest river curving NE to SW with rocky banks -->
      <path d="M 820 220 C 640 270, 560 355, 425 405 C 285 455, 195 545, -20 620" fill="none" stroke="#132938" stroke-width="80" stroke-linecap="round"/>
      <path d="M 820 220 C 640 270, 560 355, 425 405 C 285 455, 195 545, -20 620" fill="none" stroke="url(#z1river)" stroke-width="64" stroke-linecap="round"/>
      <path d="M 790 228 C 630 276, 555 358, 425 405 C 295 452, 200 542, 10 612" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-dasharray="18 24" opacity="0.42" stroke-linecap="round"/>
      <!-- River stepping stones & lily pads -->
      <circle cx="585" cy="312" r="11" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
      <circle cx="606" cy="300" r="8" fill="#4ade80" stroke="#14532d" stroke-width="2"/>
      <ellipse cx="265" cy="490" rx="14" ry="10" fill="#64748b" stroke="#0f172a" stroke-width="3"/>
      <circle cx="152" cy="566" r="10" fill="#22c55e" stroke="#14532d" stroke-width="2.5"/>
      <!-- Winding dirt trail from Camp (100,100) to Boss Ravine (700,700) -->
      <path d="M 105 110 C 215 125, 255 215, 290 295 C 330 375, 435 385, 495 445 C 555 505, 575 635, 695 695" fill="none" stroke="#3d2b1b" stroke-width="68" stroke-linecap="round"/>
      <path d="M 105 110 C 215 125, 255 215, 290 295 C 330 375, 435 385, 495 445 C 555 505, 575 635, 695 695" fill="none" stroke="#856542" stroke-width="52" stroke-linecap="round"/>
      <path d="M 105 110 C 215 125, 255 215, 290 295 C 330 375, 435 385, 495 445 C 555 505, 575 635, 695 695" fill="none" stroke="#a78358" stroke-width="24" stroke-dasharray="22 18" opacity="0.55" stroke-linecap="round"/>
      <!-- Secondary branch trails to Smuggler Hut & Rune Glade -->
      <path d="M 290 295 C 200 355, 195 520, 320 570 C 425 612, 540 605, 650 670" fill="none" stroke="#6d5235" stroke-width="30" stroke-linecap="round" opacity="0.82"/>
      <path d="M 320 265 C 425 220, 505 185, 570 150" fill="none" stroke="#6d5235" stroke-width="26" stroke-linecap="round" opacity="0.78"/>
      <!-- Wooden bridge across river with timber guardrails -->
      <g transform="translate(428 400) rotate(34)">
        <rect x="-44" y="-38" width="88" height="76" rx="8" fill="#5c3a21" stroke="#1c120a" stroke-width="5"/>
        <line x1="-40" y1="-22" x2="40" y2="-22" stroke="#2c1b0e" stroke-width="3.5"/>
        <line x1="-40" y1="-6" x2="40" y2="-6" stroke="#2c1b0e" stroke-width="3.5"/>
        <line x1="-40" y1="10" x2="40" y2="10" stroke="#2c1b0e" stroke-width="3.5"/>
        <line x1="-40" y1="26" x2="40" y2="26" stroke="#2c1b0e" stroke-width="3.5"/>
        <rect x="-48" y="-40" width="10" height="80" rx="3" fill="#8b5a2b" stroke="#1c120a" stroke-width="3"/>
        <rect x="38" y="-40" width="10" height="80" rx="3" fill="#8b5a2b" stroke="#1c120a" stroke-width="3"/>
        <circle cx="-43" cy="-35" r="5" fill="#d97706" stroke="#1c120a" stroke-width="2"/>
        <circle cx="43" cy="-35" r="5" fill="#d97706" stroke="#1c120a" stroke-width="2"/>
        <circle cx="-43" cy="35" r="5" fill="#d97706" stroke="#1c120a" stroke-width="2"/>
        <circle cx="43" cy="35" r="5" fill="#d97706" stroke="#1c120a" stroke-width="2"/>
      </g>
      <!-- Smuggler's Forest Hut / Cabin roof (northeast clearing) -->
      <g transform="translate(574 136) rotate(-12)">
        <rect x="-42" y="-30" width="90" height="68" rx="8" fill="rgba(0,0,0,0.4)"/>
        <rect x="-46" y="-34" width="92" height="68" rx="8" fill="#7c2d12" stroke="#1c120a" stroke-width="5"/>
        <line x1="-46" y1="0" x2="46" y2="0" stroke="#f59e0b" stroke-width="5"/>
        <line x1="-22" y1="-32" x2="-22" y2="32" stroke="#451a03" stroke-width="3" opacity="0.65"/>
        <line x1="0" y1="-32" x2="0" y2="32" stroke="#451a03" stroke-width="3" opacity="0.65"/>
        <line x1="22" y1="-32" x2="22" y2="32" stroke="#451a03" stroke-width="3" opacity="0.65"/>
        <!-- Chimney & glowing purple potion lantern beside door -->
        <rect x="20" y="-24" width="16" height="16" rx="3" fill="#57534e" stroke="#1c120a" stroke-width="3"/>
        <circle cx="-36" cy="40" r="8" fill="#c084fc" stroke="#3b0764" stroke-width="2.5"/>
      </g>
      <!-- Camp clearing top-left (105,105) with tent, campfire & log bench -->
      <g transform="translate(105 105)">
        <circle r="78" fill="#6f573b" stroke="#2e2114" stroke-width="5" opacity="0.92"/>
        <!-- Adventurer canvas tent -->
        <polygon points="-58,-48 -4,-54 -14,-8 -60,-10" fill="#b45309" stroke="#1c120a" stroke-width="4" stroke-linejoin="round"/>
        <line x1="-58" y1="-29" x2="-10" y2="-31" stroke="#fef3c7" stroke-width="3"/>
        <!-- Log bench -->
        <rect x="18" y="-32" width="38" height="13" rx="6" transform="rotate(36 37 -25)" fill="#7c4f2b" stroke="#1c120a" stroke-width="3"/>
        <!-- Warm glowing campfire -->
        <circle cx="8" cy="14" r="28" fill="#f97316" opacity="0.3"/>
        <circle cx="8" cy="14" r="14" fill="#ea580c" stroke="#7c2d12" stroke-width="3.5"/>
        <circle cx="8" cy="14" r="7" fill="#fef08a"/>
      </g>
      <!-- Ancient Overgrown Red Rune Glade + standing monolith stones -->
      <g transform="translate(295 570)">
        <circle r="52" fill="#374151" stroke="#111827" stroke-width="5"/>
        <circle r="36" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="10 7" opacity="0.85"/>
        <path d="M0 -18 L0 18 M0 -7 L12 5 M0 5 L-12 -7" stroke="#fca5a5" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Standing stone monoliths around glade -->
        <rect x="-60" y="-12" width="16" height="24" rx="4" fill="#64748b" stroke="#111827" stroke-width="3.5"/>
        <rect x="44" y="-12" width="16" height="24" rx="4" fill="#64748b" stroke="#111827" stroke-width="3.5"/>
        <rect x="-12" y="-60" width="24" height="16" rx="4" fill="#64748b" stroke="#111827" stroke-width="3.5"/>
      </g>
      <!-- Rocky Cliffside Boss Ravine bottom-right (692,692) -->
      <g transform="translate(692 692)">
        <circle r="96" fill="#3b271c" stroke="#180f0a" stroke-width="6"/>
        <circle r="76" fill="#5e3f2b" stroke="#24150d" stroke-width="4"/>
        <circle r="48" fill="none" stroke="#dc2626" stroke-width="4.5" stroke-dasharray="12 8" opacity="0.8"/>
        <!-- Jagged ravine boulders around perimeter -->
        <ellipse cx="-78" cy="-42" rx="22" ry="15" fill="#57534e" stroke="#181512" stroke-width="4"/>
        <ellipse cx="-44" cy="-78" rx="18" ry="14" fill="#6b655e" stroke="#181512" stroke-width="4"/>
        <ellipse cx="76" cy="-56" rx="20" ry="14" fill="#57534e" stroke="#181512" stroke-width="4"/>
        <ellipse cx="-68" cy="64" rx="20" ry="14" fill="#57534e" stroke="#181512" stroke-width="4"/>
      </g>
      ${mushroomsAndRocks}
      ${trees}
    </svg>
  `;
}

function svgZone2Swamp(): string {
  // Top-down Träsket: wooden dock camp + tied rowboat (top-left) -> plank boardwalks & stepping stones -> sunken moss ruins, giant gnarled Ent roots, glowing swamp mushrooms & lily pads -> Boss Cavern & Root Arena (bottom-right)
  const pools = [
    [545, 145, 122, 74], [172, 458, 134, 84], [590, 468, 118, 78], [355, 654, 124, 70], [318, 224, 90, 56]
  ]
    .map(
      ([cx, cy, rx, ry]) => `
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#123020" stroke="#091a11" stroke-width="6"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${Number(rx) - 10}" ry="${Number(ry) - 8}" fill="#1e7038"/>
        <ellipse cx="${Number(cx) - 14}" cy="${Number(cy) - 8}" rx="${Math.round(Number(rx) * 0.56)}" ry="${Math.round(Number(ry) * 0.45)}" fill="#4ade80" opacity="0.45"/>
        <circle cx="${Number(cx) + 24}" cy="${Number(cy) + 6}" r="10" fill="#86efac" stroke="#14532d" stroke-width="2.5"/>
        <circle cx="${Number(cx) - 24}" cy="${Number(cy) + 14}" r="6.5" fill="#bbf7d0" stroke="#14532d" stroke-width="2"/>
        <!-- Swamp lily pad with pink blossom -->
        <circle cx="${Number(cx) + 46}" cy="${Number(cy) - 18}" r="12" fill="#15803d" stroke="#052e16" stroke-width="2.5"/>
        <circle cx="${Number(cx) + 46}" cy="${Number(cy) - 18}" r="4" fill="#f472b6"/>
      `
    )
    .join('');

  const swampTreesAndRoots = `
    <!-- Giant gnarled swamp trees & twisting roots (nod to Root King!) -->
    <g>
      <path d="M 680 185 Q 640 245 588 262 M 705 215 Q 668 282 642 320" fill="none" stroke="#4a2e19" stroke-width="14" stroke-linecap="round"/>
      <circle cx="716" cy="182" r="46" fill="rgba(0,0,0,0.4)"/>
      <circle cx="710" cy="176" r="46" fill="#1a3b26" stroke="#0b1a10" stroke-width="5"/>
      <circle cx="696" cy="164" r="24" fill="#2d633d" opacity="0.72"/>
      <!-- West bog deadwood & giant mossy roots -->
      <path d="M 88 282 Q 145 312 186 296 M 92 314 Q 140 352 170 385" fill="none" stroke="#4a2e19" stroke-width="13" stroke-linecap="round"/>
      <circle cx="76" cy="296" r="42" fill="#1c3a24" stroke="#0b1a10" stroke-width="5"/>
      <circle cx="66" cy="286" r="20" fill="#35683b" opacity="0.65"/>
      <!-- South-west mossy Ent-stump & glowing mushroom ring -->
      <circle cx="116" cy="672" r="44" fill="#183622" stroke="#0b1a10" stroke-width="5"/>
      <circle cx="116" cy="672" r="22" fill="#5c3a21" stroke="#18120c" stroke-width="4"/>
      <circle cx="158" cy="624" r="10" fill="#a855f7" stroke="#1e1b4b" stroke-width="2.5"/><circle cx="156" cy="622" r="3" fill="#e9d5ff"/>
      <circle cx="176" cy="638" r="7.5" fill="#c084fc" stroke="#1e1b4b" stroke-width="2.2"/>
      <circle cx="485" cy="306" r="9" fill="#84cc16" stroke="#14532d" stroke-width="2.5"/><circle cx="502" cy="316" r="6.5" fill="#bef264" stroke="#14532d" stroke-width="2"/>
      <circle cx="688" cy="356" r="9" fill="#a855f7" stroke="#1e1b4b" stroke-width="2.5"/>
    </g>
  `;

  return `
    <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="z2g" cx="50%" cy="50%" r="72%">
          <stop offset="0%" stop-color="#2a4032"/>
          <stop offset="65%" stop-color="#1b2c23"/>
          <stop offset="100%" stop-color="#111d17"/>
        </radialGradient>
      </defs>
      <rect width="800" height="800" fill="url(#z2g)"/>
      ${pools}
      <!-- Half-sunken mossy stone ruins in upper-middle bog -->
      <g transform="translate(420 96) rotate(8)">
        <rect x="-48" y="-22" width="96" height="44" rx="6" fill="#475569" stroke="#14191f" stroke-width="4.5"/>
        <rect x="-32" y="-12" width="64" height="24" rx="4" fill="#1e293b"/>
        <ellipse cx="-26" cy="-16" rx="18" ry="8" fill="#22c55e" opacity="0.72"/>
        <ellipse cx="30" cy="18" rx="14" ry="7" fill="#4ade80" opacity="0.65"/>
      </g>
      <!-- Muddy swamp causeway + wooden boardwalks -->
      <path d="M 105 110 C 235 135, 290 250, 390 330 C 480 400, 445 550, 560 615 C 625 650, 665 675, 695 695" fill="none" stroke="#171410" stroke-width="64" stroke-linecap="round"/>
      <path d="M 105 110 C 235 135, 290 250, 390 330 C 480 400, 445 550, 560 615 C 625 650, 665 675, 695 695" fill="none" stroke="#5b4936" stroke-width="48" stroke-linecap="round"/>
      <path d="M 105 110 C 235 135, 290 250, 390 330 C 480 400, 445 550, 560 615 C 625 650, 665 675, 695 695" fill="none" stroke="#3b2f22" stroke-width="40" stroke-dasharray="10 14" stroke-linecap="butt"/>
      <!-- Side mossy stepping stones -->
      <circle cx="220" cy="340" r="24" fill="#52525b" stroke="#18181b" stroke-width="4"/>
      <circle cx="215" cy="336" r="10" fill="#4ade80" opacity="0.35"/>
      <circle cx="255" cy="420" r="22" fill="#52525b" stroke="#18181b" stroke-width="4"/>
      <circle cx="310" cy="495" r="26" fill="#52525b" stroke="#18181b" stroke-width="4"/>
      <circle cx="395" cy="545" r="22" fill="#52525b" stroke="#18181b" stroke-width="4"/>
      <!-- Wooden camp dock top-left + tied rowboat & glowing lantern -->
      <g>
        <rect x="44" y="44" width="124" height="120" rx="14" fill="#63462d" stroke="#1c120a" stroke-width="5"/>
        <line x1="48" y1="78" x2="164" y2="78" stroke="#2c1c0f" stroke-width="3.5"/>
        <line x1="48" y1="112" x2="164" y2="112" stroke="#2c1c0f" stroke-width="3.5"/>
        <line x1="48" y1="142" x2="164" y2="142" stroke="#2c1c0f" stroke-width="3.5"/>
        <circle cx="106" cy="104" r="22" fill="#f59e0b" opacity="0.28"/>
        <circle cx="106" cy="104" r="13" fill="#f59e0b" stroke="#78350f" stroke-width="3"/>
        <!-- Tied wooden rowboat floating beside dock -->
        <g transform="translate(198 118) rotate(24)">
          <path d="M-16,-28 Q0,-40 16,-28 L14,24 Q0,34 -14,24 Z" fill="#7c4f2b" stroke="#1c120a" stroke-width="4"/>
          <line x1="-12" y1="-6" x2="12" y2="-6" stroke="#3f2511" stroke-width="4"/>
          <line x1="-12" y1="10" x2="12" y2="10" stroke="#3f2511" stroke-width="4"/>
        </g>
        <circle cx="160" cy="60" r="8" fill="#4ade80" stroke="#052e16" stroke-width="2.5"/>
      </g>
      <!-- Glowing Slime & Root Cavern Arena bottom-right -->
      <g transform="translate(692 692)">
        <circle r="98" fill="#1b3a27" stroke="#0a160f" stroke-width="6"/>
        <circle r="72" fill="#22c55e" opacity="0.34"/>
        <circle r="50" fill="none" stroke="#86efac" stroke-width="4.5" stroke-dasharray="14 8"/>
        <!-- Gnarled roots & emerald crystals framing cavern mouth -->
        <path d="M-92 -18 Q-58 -52 -24 -76 M-68 70 Q-28 54 14 78" fill="none" stroke="#5c3a21" stroke-width="11" stroke-linecap="round"/>
        <polygon points="-74,-52 -62,-76 -50,-50" fill="#4ade80" stroke="#052e16" stroke-width="3"/>
        <polygon points="56,-72 72,-54 48,-46" fill="#86efac" stroke="#052e16" stroke-width="3"/>
      </g>
      ${swampTreesAndRoots}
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


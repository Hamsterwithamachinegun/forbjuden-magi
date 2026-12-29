import type { AchievementId } from '../types';
import { ACHIEVEMENT_MAP } from '../game/achievements';

/**
 * Renders a goofy, Kingdom Rush-inspired 16:9 comic SVG panel for an unlocked achievement.
 */
export function renderAchievementComicPanel(id: AchievementId): string {
  const def = ACHIEVEMENT_MAP[id];
  return `
    <figure class="comic-panel comic-panel-compact achievement-comic-panel">
      <div class="comic-frame">
        <div class="comic-art-svg">${buildAchievementSvg(id)}</div>
        <span class="comic-sfx-burst">${def.sfxWord}</span>
        <span class="comic-zone-tag">${def.categoryLabel}</span>
      </div>
      <figcaption class="comic-caption">
        <strong>${def.title}</strong>
        <span>${def.caption}</span>
      </figcaption>
    </figure>
  `;
}

export function buildAchievementSvg(id: AchievementId): string {
  switch (id) {
    case 'words_200':
      return svgWords200BoarBook();
    case 'words_600':
      return svgWords600BookTower();
    case 'spelling_25':
      return svgSpelling25SkeletonDuck();
    case 'mirror_15':
      return svgMirror15SlimeMirror();
    case 'ten_friends_25':
      return svgTenFriends25BoarHighFive();
    case 'math_50':
      return svgMath50GolemCoins();
    case 'math_150':
      return svgMath150GiantBoarGold();
    case 'clock_15':
      return svgClock15CuckooChase();
    case 'rune_snake_5':
      return svgRuneSnake5ChestHat();
    case 'mul_20':
      return svgMul20SlimePartyGrid();
    case 'speed_crit_10':
      return svgSpeedCrit10PropellerHelm();
    case 'review_10':
      return svgReview10FlexShield();
  }
}

/** 1. Bokslukaren: Boar with giant glasses munching a glowing purple spellbook */
function svgWords200BoarBook(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="ach1bg" cx="50%" cy="45%" r="72%">
          <stop offset="0%" stop-color="#3f6212"/><stop offset="100%" stop-color="#1a2e05"/>
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill="url(#ach1bg)"/>
      <ellipse cx="160" cy="156" rx="125" ry="22" fill="#14532d" opacity="0.7"/>
      <!-- Boar body -->
      <ellipse cx="145" cy="116" rx="68" ry="44" fill="#7c4a2d" stroke="#1c120a" stroke-width="5"/>
      <ellipse cx="195" cy="108" rx="44" ry="38" fill="#8b5535" stroke="#1c120a" stroke-width="5"/>
      <!-- Floppy ears -->
      <polygon points="164,74 148,50 182,66" fill="#5c351e" stroke="#1c120a" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="212,72 232,48 226,78" fill="#5c351e" stroke="#1c120a" stroke-width="4" stroke-linejoin="round"/>
      <!-- Snout + tusks -->
      <ellipse cx="232" cy="114" rx="20" ry="15" fill="#d97757" stroke="#1c120a" stroke-width="4"/>
      <circle cx="226" cy="112" r="3" fill="#1c120a"/><circle cx="238" cy="112" r="3" fill="#1c120a"/>
      <path d="M214,126 Q220,140 232,126" fill="#fef3c7" stroke="#1c120a" stroke-width="3"/>
      <!-- Giant nerd glasses -->
      <circle cx="186" cy="94" r="15" fill="#e0f2fe" stroke="#1e293b" stroke-width="4.5"/>
      <circle cx="216" cy="94" r="15" fill="#e0f2fe" stroke="#1e293b" stroke-width="4.5"/>
      <line x1="201" y1="94" x2="201" y2="94" stroke="#1e293b" stroke-width="5"/>
      <circle cx="188" cy="95" r="5" fill="#0f172a"/><circle cx="214" cy="95" r="5" fill="#0f172a"/>
      <circle cx="190" cy="93" r="2" fill="#fff"/><circle cx="216" cy="93" r="2" fill="#fff"/>
      <!-- Purple spellbook being munched -->
      <g transform="translate(245 128) rotate(14)">
        <rect x="-24" y="-16" width="48" height="34" rx="5" fill="#7e22ce" stroke="#1e1b4b" stroke-width="4"/>
        <rect x="-18" y="-12" width="36" height="24" rx="2" fill="#fef3c7"/>
        <line x1="0" y1="-12" x2="0" y2="12" stroke="#92400e" stroke-width="2.5"/>
        <polygon points="-24,-4 -14,-10 -12,4" fill="#1a2e05"/>
      </g>
      <!-- Flying letters -->
      <g font-family="system-ui, sans-serif" font-weight="900" text-anchor="middle">
        <text x="86" y="64" font-size="22" fill="#fde047" stroke="#1c120a" stroke-width="1.2">Å</text>
        <text x="276" y="66" font-size="22" fill="#f472b6" stroke="#1c120a" stroke-width="1.2">Ä</text>
        <text x="258" y="96" font-size="19" fill="#38bdf8" stroke="#1c120a" stroke-width="1.2">Ö</text>
        <text x="122" y="48" font-size="18" fill="#c084fc" stroke="#1c120a" stroke-width="1">200!</text>
      </g>
    </svg>
  `;
}

/** 2. Läs-legenden: Teetering tower of magic books over a shocked Sun Guard */
function svgWords600BookTower(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ach2bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b0764"/><stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#ach2bg)"/>
      <rect x="0" y="148" width="320" height="32" fill="#334155"/>
      <!-- Shocked Sun Guard on right -->
      <g transform="translate(232 114)">
        <rect x="-18" y="2" width="36" height="38" rx="8" fill="#cbd5e1" stroke="#0f172a" stroke-width="4"/>
        <circle cx="0" cy="-14" r="18" fill="#fbbf24" stroke="#0f172a" stroke-width="4"/>
        <rect x="-12" y="-18" width="24" height="10" rx="4" fill="#1e293b"/>
        <circle cx="-5" cy="-13" r="3.5" fill="#fff"/><circle cx="5" cy="-13" r="3.5" fill="#fff"/>
        <!-- Raised panicking hands -->
        <line x1="-18" y1="8" x2="-34" y2="-16" stroke="#cbd5e1" stroke-width="8" stroke-linecap="round"/>
        <line x1="18" y1="8" x2="34" y2="-16" stroke="#cbd5e1" stroke-width="8" stroke-linecap="round"/>
      </g>
      <!-- Giant wobbling book tower leaning toward guard -->
      <g stroke="#0f172a" stroke-width="4">
        <rect x="74" y="128" width="84" height="22" rx="4" fill="#dc2626"/>
        <rect x="80" y="106" width="80" height="22" rx="4" fill="#2563eb" transform="rotate(4 120 117)"/>
        <rect x="88" y="84" width="78" height="22" rx="4" fill="#16a34a" transform="rotate(9 127 95)"/>
        <rect x="98" y="62" width="76" height="22" rx="4" fill="#9333ea" transform="rotate(14 136 73)"/>
        <rect x="112" y="40" width="72" height="22" rx="4" fill="#f59e0b" transform="rotate(20 148 51)"/>
        <rect x="128" y="18" width="66" height="20" rx="4" fill="#ec4899" transform="rotate(26 161 28)"/>
      </g>
      <!-- Motion lines -->
      <path d="M74,56 Q62,74 70,92 M198,28 Q214,38 210,56" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
    </svg>
  `;
}

/** 3. Stavnings-skurken: Plague Skeleton accidentally turns his staff tip into a rubber duck */
function svgSpelling25SkeletonDuck(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="ach3bg" cx="45%" cy="50%" r="70%">
          <stop offset="0%" stop-color="#14532d"/><stop offset="100%" stop-color="#090d16"/>
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill="url(#ach3bg)"/>
      <!-- Skeleton body -->
      <g transform="translate(118 112)">
        <path d="M-24,48 L-16,0 L16,0 L24,48 Z" fill="#1e293b" stroke="#090d16" stroke-width="4"/>
        <circle cx="0" cy="-24" r="24" fill="#e2e8f0" stroke="#0f172a" stroke-width="4"/>
        <!-- Hood -->
        <path d="M-28,-16 Q0,-64 28,-16" fill="#065f46" stroke="#0f172a" stroke-width="4"/>
        <!-- Shocked glowing green eyes & dropped jaw -->
        <circle cx="-9" cy="-22" r="6" fill="#0f172a"/><circle cx="-9" cy="-22" r="3" fill="#4ade80"/>
        <circle cx="9" cy="-22" r="6" fill="#0f172a"/><circle cx="9" cy="-22" r="3" fill="#4ade80"/>
        <rect x="-8" y="-8" width="16" height="12" rx="4" fill="#0f172a"/>
        <line x1="-8" y1="-2" x2="8" y2="-2" stroke="#e2e8f0" stroke-width="2"/>
      </g>
      <!-- Magic staff -->
      <line x1="150" y1="164" x2="212" y2="86" stroke="#7c4a2d" stroke-width="8" stroke-linecap="round"/>
      <!-- Pink/green spell poof cloud -->
      <circle cx="222" cy="76" r="36" fill="#a855f7" opacity="0.35"/>
      <circle cx="224" cy="76" r="22" fill="#4ade80" opacity="0.35"/>
      <!-- Bright yellow rubber duck perched on staff tip! -->
      <g transform="translate(222 72)">
        <ellipse cx="0" cy="10" rx="22" ry="14" fill="#facc15" stroke="#1c120a" stroke-width="4"/>
        <circle cx="12" cy="-6" r="13" fill="#facc15" stroke="#1c120a" stroke-width="4"/>
        <polygon points="23,-8 36,-4 23,1" fill="#f97316" stroke="#1c120a" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="15" cy="-9" r="3" fill="#0f172a"/>
        <path d="M-8,8 Q2,16 10,8" fill="none" stroke="#eab308" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>
  `;
}

/** 4. Spegelmästaren: Slime looking into a golden mirror, dizzy from b/d/p/j/g */
function svgMirror15SlimeMirror(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#1e1b4b"/>
      <ellipse cx="160" cy="154" rx="130" ry="20" fill="#312e81"/>
      <!-- Ornate golden mirror on right -->
      <g transform="translate(224 94)">
        <ellipse cx="0" cy="0" rx="44" ry="58" fill="#d97706" stroke="#1c120a" stroke-width="5"/>
        <ellipse cx="0" cy="0" rx="34" ry="48" fill="#bae6fd" stroke="#78350f" stroke-width="3"/>
        <line x1="-18" y1="-26" x2="10" y2="-40" stroke="#fff" stroke-width="4" opacity="0.7" stroke-linecap="round"/>
        <!-- Mirrored silly slime reflection -->
        <path d="M-20,30 Q-18,-2 0,-2 Q18,-2 20,30 Z" fill="#4ade80" opacity="0.75"/>
        <text x="0" y="16" font-family="system-ui, sans-serif" font-size="24" font-weight="900" fill="#dc2626" text-anchor="middle">d</text>
      </g>
      <!-- Real slime on left with dizzy spiral eyes -->
      <g transform="translate(106 118)">
        <path d="M-44,32 Q-42,-36 0,-36 Q42,-36 44,32 Z" fill="#22c55e" stroke="#052e16" stroke-width="5"/>
        <ellipse cx="-12" cy="-16" rx="14" ry="7" fill="#86efac" opacity="0.55"/>
        <circle cx="-14" cy="0" r="9" fill="#fff" stroke="#052e16" stroke-width="3"/>
        <circle cx="14" cy="0" r="9" fill="#fff" stroke="#052e16" stroke-width="3"/>
        <circle cx="-12" cy="1" r="3.5" fill="#0f172a"/><circle cx="16" cy="-2" r="3.5" fill="#0f172a"/>
        <path d="M-10,16 Q0,10 10,16" fill="none" stroke="#052e16" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <!-- Orbiting confusing letters -->
      <g font-family="system-ui, sans-serif" font-weight="900" text-anchor="middle">
        <text x="68" y="48" font-size="24" fill="#fde047" stroke="#0f172a" stroke-width="1">b</text>
        <text x="112" y="34" font-size="22" fill="#f472b6" stroke="#0f172a" stroke-width="1">p</text>
        <text x="150" y="54" font-size="22" fill="#38bdf8" stroke="#0f172a" stroke-width="1">j</text>
        <text x="132" y="80" font-size="22" fill="#a78bfa" stroke="#0f172a" stroke-width="1">g</text>
      </g>
    </svg>
  `;
}

/** 5. Tio-kompis-trollkarl: Two little boars (7 and 3) doing a high-five under a glowing 10 */
function svgTenFriends25BoarHighFive(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="ach5bg" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#92400e"/><stop offset="100%" stop-color="#292524"/>
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill="url(#ach5bg)"/>
      <!-- Glowing 10 burst at top center -->
      <polygon points="160,12 172,38 200,34 182,56 196,80 168,70 160,96 152,70 124,80 138,56 120,34 148,38" fill="#fde047" stroke="#78350f" stroke-width="3"/>
      <text x="160" y="64" font-family="system-ui, sans-serif" font-size="28" font-weight="900" fill="#991b1b" text-anchor="middle">10</text>
      <!-- Left Boar (7) -->
      <g transform="translate(92 126)">
        <ellipse cx="0" cy="0" rx="34" ry="28" fill="#b91c1c" stroke="#1c120a" stroke-width="4.5"/>
        <circle cx="8" cy="-22" r="20" fill="#8b5535" stroke="#1c120a" stroke-width="4"/>
        <ellipse cx="22" cy="-18" rx="9" ry="7" fill="#d97757" stroke="#1c120a" stroke-width="3"/>
        <circle cx="14" cy="-26" r="3" fill="#0f172a"/>
        <line x1="28" y1="-6" x2="62" y2="-34" stroke="#7c4a2d" stroke-width="10" stroke-linecap="round"/>
        <text x="-4" y="9" font-family="system-ui, sans-serif" font-size="24" font-weight="900" fill="#fef08a" text-anchor="middle">7</text>
      </g>
      <!-- Right Boar (3) -->
      <g transform="translate(228 126)">
        <ellipse cx="0" cy="0" rx="34" ry="28" fill="#1d4ed8" stroke="#1c120a" stroke-width="4.5"/>
        <circle cx="-8" cy="-22" r="20" fill="#8b5535" stroke="#1c120a" stroke-width="4"/>
        <ellipse cx="-22" cy="-18" rx="9" ry="7" fill="#d97757" stroke="#1c120a" stroke-width="3"/>
        <circle cx="-14" cy="-26" r="3" fill="#0f172a"/>
        <line x1="-28" y1="-6" x2="-62" y2="-34" stroke="#7c4a2d" stroke-width="10" stroke-linecap="round"/>
        <text x="4" y="9" font-family="system-ui, sans-serif" font-size="24" font-weight="900" fill="#fef08a" text-anchor="middle">3</text>
      </g>
      <!-- High-five spark -->
      <circle cx="160" cy="92" r="14" fill="#fef08a" stroke="#dc2626" stroke-width="3"/>
    </svg>
  `;
}

/** 6. Matteräknaren: Stone calculator golem spitting gold coins and math symbols */
function svgMath50GolemCoins(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#1e293b"/>
      <ellipse cx="160" cy="158" rx="120" ry="18" fill="#0f172a"/>
      <!-- Chunky stone golem -->
      <g transform="translate(150 96)">
        <rect x="-54" y="-44" width="108" height="96" rx="16" fill="#64748b" stroke="#0f172a" stroke-width="5"/>
        <!-- Glowing visor eyes -->
        <rect x="-36" y="-30" width="72" height="20" rx="6" fill="#0f172a"/>
        <circle cx="-16" cy="-20" r="6" fill="#ef4444"/><circle cx="16" cy="-20" r="6" fill="#ef4444"/>
        <!-- Keypad belly -->
        <rect x="-32" y="-2" width="64" height="42" rx="6" fill="#334155" stroke="#0f172a" stroke-width="3"/>
        <rect x="-24" y="4" width="14" height="12" rx="2" fill="#f59e0b"/>
        <rect x="-6" y="4" width="14" height="12" rx="2" fill="#38bdf8"/>
        <rect x="12" y="4" width="14" height="12" rx="2" fill="#4ade80"/>
        <rect x="-24" y="21" width="14" height="12" rx="2" fill="#c084fc"/>
        <rect x="-6" y="21" width="32" height="12" rx="2" fill="#ef4444"/>
      </g>
      <!-- Flying gold coins & symbols -->
      <g stroke="#78350f" stroke-width="2.5">
        <circle cx="242" cy="64" r="13" fill="#fbbf24"/><circle cx="266" cy="96" r="11" fill="#fde047"/>
        <circle cx="72" cy="72" r="12" fill="#fbbf24"/><circle cx="236" cy="128" r="10" fill="#f59e0b"/>
      </g>
      <g font-family="system-ui, sans-serif" font-weight="900" text-anchor="middle" fill="#fef08a">
        <text x="64" y="48" font-size="22">+</text>
        <text x="272" y="54" font-size="24">=</text>
        <text x="242" y="70" font-size="13" fill="#78350f">50</text>
      </g>
    </svg>
  `;
}

/** 7. Räknemästaren: Giant Boar with tiny crown sitting on gold bars counting on hooves */
function svgMath150GiantBoarGold(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#291d14"/>
      <!-- Pyramid of gold bars -->
      <g fill="#f59e0b" stroke="#78350f" stroke-width="3.5">
        <polygon points="48,164 64,142 124,142 138,164"/>
        <polygon points="122,164 138,142 198,142 212,164"/>
        <polygon points="196,164 212,142 272,142 286,164"/>
        <polygon points="84,142 100,120 160,120 174,142" fill="#fbbf24"/>
        <polygon points="158,142 174,120 234,120 248,142" fill="#fbbf24"/>
        <polygon points="122,120 138,98 198,98 212,120" fill="#fde047"/>
      </g>
      <!-- Giant Boar sitting on top squinting while counting -->
      <g transform="translate(162 84)">
        <ellipse cx="0" cy="8" rx="44" ry="34" fill="#6d3e23" stroke="#1c120a" stroke-width="5"/>
        <ellipse cx="0" cy="14" rx="18" ry="13" fill="#d97757" stroke="#1c120a" stroke-width="3.5"/>
        <circle cx="-6" cy="13" r="2.8" fill="#1c120a"/><circle cx="6" cy="13" r="2.8" fill="#1c120a"/>
        <!-- Squinting eyes -->
        <line x1="-22" y1="-4" x2="-8" y2="-2" stroke="#1c120a" stroke-width="4" stroke-linecap="round"/>
        <line x1="8" y1="-2" x2="22" y2="-4" stroke="#1c120a" stroke-width="4" stroke-linecap="round"/>
        <!-- Tiny golden crown -->
        <polygon points="-16,-24 -12,-44 -2,-32 6,-46 14,-32 22,-42 18,-24" fill="#fde047" stroke="#78350f" stroke-width="3" stroke-linejoin="round"/>
        <!-- Raised counting hooves -->
        <ellipse cx="-38" cy="20" rx="11" ry="8" fill="#292524" stroke="#0f172a" stroke-width="3"/>
        <ellipse cx="38" cy="20" rx="11" ry="8" fill="#292524" stroke="#0f172a" stroke-width="3"/>
      </g>
    </svg>
  `;
}

/** 8. Klock-krossaren: Cheeky winged cuckoo clock escaping Light God's gloved hand */
function svgClock15CuckooChase(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="ach8bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0c4a6e"/><stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#ach8bg)"/>
      <!-- Speed trails -->
      <line x1="128" y1="74" x2="188" y2="74" stroke="#bae6fd" stroke-width="4" stroke-dasharray="10 8" opacity="0.6"/>
      <line x1="138" y1="106" x2="200" y2="106" stroke="#bae6fd" stroke-width="4" stroke-dasharray="10 8" opacity="0.6"/>
      <!-- Light God's reaching golden gauntlet on right -->
      <g transform="translate(262 96)">
        <rect x="0" y="-14" width="64" height="28" rx="8" fill="#f59e0b" stroke="#451a03" stroke-width="4"/>
        <path d="M4,-14 L-24,-22 M4,-4 L-28,-6 M4,6 L-24,10 M4,14 L-16,22" stroke="#fde047" stroke-width="7" stroke-linecap="round"/>
      </g>
      <!-- Flying cheeky clock on left -->
      <g transform="translate(106 90) rotate(-10)">
        <!-- Wings -->
        <path d="M-28,-10 Q-66,-44 -54,-6 Q-72,4 -34,10 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="4"/>
        <path d="M28,-10 Q66,-44 54,-6 Q72,4 34,10 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="4"/>
        <!-- Clock body -->
        <circle r="36" fill="#fef3c7" stroke="#b45309" stroke-width="6"/>
        <line x1="0" y1="0" x2="0" y2="-20" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="0" y1="0" x2="16" y2="8" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round"/>
        <circle r="4" fill="#0f172a"/>
        <!-- Cheeky tongue sticking out below clock! -->
        <path d="M-10,24 Q0,44 10,24 Z" fill="#fb7185" stroke="#881337" stroke-width="3"/>
        <!-- Tiny bells on top -->
        <circle cx="-22" cy="-32" r="9" fill="#fbbf24" stroke="#78350f" stroke-width="3"/>
        <circle cx="22" cy="-32" r="9" fill="#fbbf24" stroke="#78350f" stroke-width="3"/>
      </g>
    </svg>
  `;
}

/** 9. Run-ormens tämjare: Smug glowing red-gold Rune Snake wearing a tiny treasure chest as a hat */
function svgRuneSnake5ChestHat(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#18121e"/>
      <!-- Glowing 4-tile floor strip -->
      <g stroke="#d97706" stroke-width="3" fill="#292030">
        <rect x="44" y="128" width="48" height="32" rx="6"/>
        <rect x="104" y="128" width="48" height="32" rx="6"/>
        <rect x="164" y="128" width="48" height="32" rx="6"/>
        <rect x="224" y="128" width="48" height="32" rx="6"/>
      </g>
      <g font-family="system-ui, sans-serif" font-size="16" font-weight="900" fill="#fde047" text-anchor="middle">
        <text x="68" y="150">4</text><text x="128" y="150">6</text><text x="188" y="150">8</text><text x="248" y="150">10</text>
      </g>
      <!-- Coiled glowing Rune Snake -->
      <path d="M70,132 C80,92 140,120 156,96 C172,72 198,108 214,82" fill="none" stroke="#dc2626" stroke-width="24" stroke-linecap="round"/>
      <path d="M70,132 C80,92 140,120 156,96 C172,72 198,108 214,82" fill="none" stroke="#fbbf24" stroke-width="8" stroke-dasharray="8 10" stroke-linecap="round"/>
      <!-- Snake head -->
      <g transform="translate(218 76)">
        <ellipse cx="0" cy="0" rx="26" ry="20" fill="#ef4444" stroke="#1c120a" stroke-width="4.5"/>
        <circle cx="-6" cy="-4" r="5" fill="#fef08a" stroke="#1c120a" stroke-width="2"/>
        <circle cx="10" cy="-4" r="5" fill="#fef08a" stroke="#1c120a" stroke-width="2"/>
        <circle cx="-5" cy="-4" r="2" fill="#0f172a"/><circle cx="11" cy="-4" r="2" fill="#0f172a"/>
        <!-- Forked tongue -->
        <path d="M24,4 L40,4 L46,-2 M40,4 L46,10" fill="none" stroke="#fda4af" stroke-width="3" stroke-linecap="round"/>
        <!-- Tiny treasure chest worn as a hat! -->
        <g transform="translate(-2 -26) rotate(-8)">
          <rect x="-18" y="-12" width="36" height="22" rx="4" fill="#92400e" stroke="#1c120a" stroke-width="3.5"/>
          <line x1="-18" y1="-2" x2="18" y2="-2" stroke="#fbbf24" stroke-width="4"/>
          <rect x="-4" y="-5" width="8" height="8" rx="1.5" fill="#fde047" stroke="#1c120a" stroke-width="2"/>
        </g>
      </g>
    </svg>
  `;
}

/** 10. Gånger-hjälten: 3x3 array of 9 tiny grinning slimes wearing striped party hats */
function svgMul20SlimePartyGrid(): string {
  const slimes: string[] = [];
  const hatColors = ['#ef4444', '#3b82f6', '#f59e0b', '#ec4899', '#a855f7', '#06b6d4', '#f97316', '#eab308', '#f43f5e'];
  let idx = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const cx = 86 + c * 74;
      const cy = 54 + r * 52;
      const hat = hatColors[idx++];
      slimes.push(`
        <g transform="translate(${cx} ${cy})">
          <path d="M-20,16 Q-18,-12 0,-12 Q18,-12 20,16 Z" fill="#22c55e" stroke="#052e16" stroke-width="3.5"/>
          <circle cx="-6" cy="2" r="2.8" fill="#0f172a"/><circle cx="6" cy="2" r="2.8" fill="#0f172a"/>
          <path d="M-5,8 Q0,13 5,8" fill="none" stroke="#052e16" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Party hat -->
          <polygon points="-10,-10 0,-30 10,-10" fill="${hat}" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="0" cy="-31" r="3.5" fill="#fef08a"/>
        </g>
      `);
    }
  }
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#0f291e"/>
      ${slimes.join('')}
    </svg>
  `;
}

/** 11. Snabbtänkaren: Red magic bolt spinning a Light Soldier's helmet like a propeller */
function svgSpeedCrit10PropellerHelm(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#270f1a"/>
      <!-- Red lightning bolt from left -->
      <polygon points="18,44 108,72 86,90 156,108 76,112 96,94 12,72" fill="#ef4444" stroke="#fde047" stroke-width="3.5" stroke-linejoin="round"/>
      <!-- Soldier getting zapped -->
      <g transform="translate(216 118)">
        <rect x="-24" y="6" width="48" height="44" rx="10" fill="#64748b" stroke="#0f172a" stroke-width="4.5"/>
        <circle cx="0" cy="-14" r="20" fill="#fed7aa" stroke="#0f172a" stroke-width="4"/>
        <!-- Wide shocked eyes -->
        <circle cx="-7" cy="-14" r="5" fill="#fff" stroke="#0f172a" stroke-width="2"/><circle cx="-7" cy="-14" r="2" fill="#0f172a"/>
        <circle cx="7" cy="-14" r="5" fill="#fff" stroke="#0f172a" stroke-width="2"/><circle cx="7" cy="-14" r="2" fill="#0f172a"/>
        <circle cx="0" cy="-3" r="4.5" fill="#0f172a"/>
        <!-- Spinning helicopter helmet floating above head! -->
        <g transform="translate(0 -52)">
          <ellipse cx="0" cy="-8" rx="46" ry="7" fill="#fde047" opacity="0.7" stroke="#f59e0b" stroke-width="2.5"/>
          <path d="M-24,12 Q-22,-14 0,-14 Q22,-14 24,12 Z" fill="#cbd5e1" stroke="#0f172a" stroke-width="4"/>
          <circle cx="0" cy="-14" r="5" fill="#ef4444" stroke="#0f172a" stroke-width="2.5"/>
        </g>
      </g>
    </svg>
  `;
}

/** 12. Aldrig ge upp!: Repaired magic-stitched shield flexing huge cartoon muscle arms */
function svgReview10FlexShield(): string {
  return `
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="ach12bg" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#1c1917"/>
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill="url(#ach12bg)"/>
      <!-- Flexing cartoon muscle arms -->
      <path d="M114,98 C72,102 60,72 82,56 C94,48 106,58 100,72" fill="none" stroke="#f59e0b" stroke-width="18" stroke-linecap="round"/>
      <path d="M206,98 C248,102 260,72 238,56 C226,48 214,58 220,72" fill="none" stroke="#f59e0b" stroke-width="18" stroke-linecap="round"/>
      <!-- Shield body -->
      <g transform="translate(160 94)">
        <path d="M-46,-46 L46,-46 L42,10 C38,38 14,56 0,64 C-14,56 -38,38 -42,10 Z" fill="#475569" stroke="#fde047" stroke-width="6" stroke-linejoin="round"/>
        <!-- Glowing red-gold repaired crack seam -->
        <path d="M-12,-44 L6,-12 L-10,12 L12,48" fill="none" stroke="#ef4444" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-12,-44 L6,-12 L-10,12 L12,48" fill="none" stroke="#fef08a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Cool confident smile & sunglasses on shield! -->
        <rect x="-26" y="-22" width="22" height="12" rx="3" fill="#0f172a" stroke="#fde047" stroke-width="2"/>
        <rect x="4" y="-22" width="22" height="12" rx="3" fill="#0f172a" stroke="#fde047" stroke-width="2"/>
        <line x1="-4" y1="-16" x2="4" y2="-16" stroke="#fde047" stroke-width="3"/>
        <path d="M-14,6 Q0,18 14,6" fill="none" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>
  `;
}

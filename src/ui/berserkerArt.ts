/**
 * Stylized Kingdom Rush x Warhammer (Khorne-inspired) SVG placeholders for
 * Hero 2 (Bestkämpen) across all 5 mutation stages (0..4).
 * Automatically replaced by public/art/hero_berserker_stage0..4.webp when
 * BERSERKER_ART_READY is flipped to true in src/game/data.ts.
 */
export function renderBerserkerSvg(stage: number, size = 112, extraClass = ''): string {
  const s = Math.max(0, Math.min(4, stage));

  const aura =
    s >= 4
      ? `<circle cx="70" cy="70" r="60" fill="url(#bk-aura-4)" opacity="0.9"/>
         <path d="M22 92 Q14 54 34 32 M118 92 Q126 54 106 32" stroke="#ef4444" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.8"/>`
      : s >= 3
        ? `<circle cx="72" cy="70" r="56" fill="url(#bk-aura-3)" opacity="0.78"/>`
        : s >= 2
          ? `<circle cx="84" cy="76" r="46" fill="url(#bk-aura-2)" opacity="0.65"/>`
          : s >= 1
            ? `<circle cx="70" cy="74" r="44" fill="url(#bk-aura-1)" opacity="0.45"/>`
            : '';

  // Cloak / silhouette back
  const cloakFill = s >= 3 ? '#3b0d11' : s >= 1 ? '#2c181a' : '#262120';
  const cloakTrim = s >= 2 ? '#b45309' : s >= 1 ? '#991b1b' : '#4b3f39';

  // Torso: stage 0-2 muscular human, stage 3 half-mutated red demon right side, stage 4 full crimson beast
  const torsoHtml =
    s >= 4
      ? `
        <path d="M36 58 Q70 46 104 58 L108 110 Q70 120 32 110 Z" fill="#991b1b" stroke="#120c0a" stroke-width="4" stroke-linejoin="round"/>
        <path d="M46 66 L70 76 L94 66 L90 98 L70 106 L50 98 Z" fill="#b91c1c" stroke="#120c0a" stroke-width="2.5"/>
        <path d="M54 78 L70 86 L86 78" stroke="#fde047" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M36 62 L52 54 L58 76 L34 78 Z" fill="#d97706" stroke="#120c0a" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M104 62 L88 54 L82 76 L106 78 Z" fill="#d97706" stroke="#120c0a" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="36,56 26,42 46,52" fill="#f59e0b" stroke="#120c0a" stroke-width="3"/>
        <polygon points="104,56 114,42 94,52" fill="#f59e0b" stroke="#120c0a" stroke-width="3"/>
      `
      : s === 3
        ? `
          <!-- Left half human torso -->
          <path d="M38 60 Q54 52 70 54 L70 112 Q52 114 36 108 Z" fill="#d6a07e" stroke="#120c0a" stroke-width="4" stroke-linejoin="round"/>
          <!-- Right half mutated crimson demon torso -->
          <path d="M70 54 Q88 50 105 60 L107 109 Q88 116 70 112 Z" fill="#991b1b" stroke="#120c0a" stroke-width="4" stroke-linejoin="round"/>
          <!-- Jagged mutation seam -->
          <path d="M70 55 L66 68 L73 80 L67 94 L71 111" stroke="#ef4444" stroke-width="3" fill="none"/>
          <!-- Khorne brass shoulder plate on mutated right side -->
          <path d="M84 52 L110 58 L106 80 L80 74 Z" fill="#d97706" stroke="#120c0a" stroke-width="3.5" stroke-linejoin="round"/>
          <polygon points="102,55 116,42 92,50" fill="#fbbf24" stroke="#120c0a" stroke-width="2.8"/>
          <!-- Leather strap on human side -->
          <path d="M40 60 L66 106" stroke="#3f2b22" stroke-width="7" stroke-linecap="round"/>
        `
        : `
          <!-- Muscular human torso -->
          <path d="M38 60 Q70 50 102 60 L100 110 Q70 116 40 110 Z" fill="#d6a07e" stroke="#120c0a" stroke-width="4" stroke-linejoin="round"/>
          <path d="M52 74 Q70 81 88 74" stroke="#9a6b4f" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M40 62 L94 106" stroke="#3a2820" stroke-width="8" stroke-linecap="round"/>
          ${s >= 1 ? `<path d="M34 58 L54 52 L56 72 L34 74 Z" fill="#b45309" stroke="#120c0a" stroke-width="3.2" stroke-linejoin="round"/>
                      <polygon points="36,54 28,44 45,51" fill="#e5e7eb" stroke="#120c0a" stroke-width="2.4"/>` : ''}
        `;

  // Belt
  const beltHtml = `
    <rect x="38" y="101" width="64" height="14" rx="4" fill="#2c1d17" stroke="#120c0a" stroke-width="3.2"/>
    <rect x="61" y="99" width="18" height="18" rx="3" fill="${s >= 2 ? '#f59e0b' : '#9ca3af'}" stroke="#120c0a" stroke-width="2.8"/>
    <circle cx="70" cy="108" r="3.5" fill="${s >= 1 ? '#dc2626' : '#374151'}"/>
  `;

  // Left arm (human until stage 4, where both arms are massive chaos fists)
  const leftArmHtml =
    s >= 4
      ? `
        <path d="M35 72 Q15 80 18 100 Q24 114 42 108 Q48 96 42 82 Z" fill="#991b1b" stroke="#120c0a" stroke-width="4"/>
        <path d="M18 94 L38 90 L42 104 L20 108 Z" fill="#d97706" stroke="#120c0a" stroke-width="2.8"/>
        <polygon points="15,102 10,115 22,108" fill="#181210" stroke="#120c0a" stroke-width="2"/>
        <polygon points="24,106 22,118 32,110" fill="#181210" stroke="#120c0a" stroke-width="2"/>
        <path d="M24 98 L33 95" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round"/>
      `
      : `
        <path d="M38 68 Q22 76 24 94 Q28 106 42 102 Q46 92 43 82 Z" fill="#d6a07e" stroke="#120c0a" stroke-width="3.8"/>
        <!-- Wrapped fist + iron/brass knuckles -->
        <rect x="20" y="88" width="22" height="16" rx="6" fill="${s >= 1 ? '#b45309' : '#57534e'}" stroke="#120c0a" stroke-width="3"/>
        <circle cx="25" cy="96" r="2.2" fill="${s >= 1 ? '#ef4444' : '#d1d5db'}"/>
        <circle cx="31" cy="96" r="2.2" fill="${s >= 1 ? '#ef4444' : '#d1d5db'}"/>
        <circle cx="37" cy="96" r="2.2" fill="${s >= 1 ? '#ef4444' : '#d1d5db'}"/>
      `;

  // Right arm (Stage 0-1 human pugilist, Stage 2+ HUGE MUTATED KHORNE BEAST CLAW!)
  const rightArmHtml =
    s >= 2
      ? `
        <!-- Brass chain cuff -->
        <rect x="92" y="74" width="18" height="11" rx="4" fill="#d97706" stroke="#120c0a" stroke-width="3"/>
        <!-- Huge mutated crimson beast claw -->
        <path d="M98 70 Q126 70 128 96 Q126 118 98 114 Q88 102 94 84 Z" fill="#991b1b" stroke="#120c0a" stroke-width="4.2" stroke-linejoin="round"/>
        <!-- Bone armor ridge + glowing red chaos veins -->
        <path d="M104 78 Q119 82 120 98" stroke="#fca5a5" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M102 88 L114 96 L104 104" stroke="#ef4444" stroke-width="3" fill="none" stroke-linecap="round"/>
        <!-- Black demonic talons -->
        <polygon points="100,111 94,126 108,116" fill="#181210" stroke="#120c0a" stroke-width="2.2"/>
        <polygon points="112,113 112,128 121,115" fill="#181210" stroke="#120c0a" stroke-width="2.2"/>
        <polygon points="122,107 132,120 126,102" fill="#181210" stroke="#120c0a" stroke-width="2.2"/>
      `
      : `
        <path d="M102 68 Q118 76 116 94 Q112 106 98 102 Q94 92 97 82 Z" fill="#d6a07e" stroke="#120c0a" stroke-width="3.8"/>
        <rect x="98" y="88" width="22" height="16" rx="6" fill="${s >= 1 ? '#b45309' : '#57534e'}" stroke="#120c0a" stroke-width="3"/>
        <circle cx="103" cy="96" r="2.2" fill="${s >= 1 ? '#ef4444' : '#d1d5db'}"/>
        <circle cx="109" cy="96" r="2.2" fill="${s >= 1 ? '#ef4444' : '#d1d5db'}"/>
        <circle cx="115" cy="96" r="2.2" fill="${s >= 1 ? '#ef4444' : '#d1d5db'}"/>
      `;

  // Head: Stage 0-2 angry scarred human, Stage 3 half-mutated + 1 big horn, Stage 4 full horned chaos champion
  const headHtml =
    s >= 4
      ? `
        <!-- Twin curved Khorne horns -->
        <path d="M50 32 Q32 22 36 8 Q44 18 56 24 Z" fill="#1f1816" stroke="#120c0a" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M90 32 Q108 22 104 8 Q96 18 84 24 Z" fill="#1f1816" stroke="#120c0a" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="70" cy="40" r="21" fill="#991b1b" stroke="#120c0a" stroke-width="4"/>
        <!-- Brass crown crest -->
        <path d="M52 29 L62 19 L70 28 L78 19 L88 29 L84 34 L56 34 Z" fill="#f59e0b" stroke="#120c0a" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Fierce glowing yellow demon eyes -->
        <polygon points="55,39 66,42 58,45" fill="#fef08a"/>
        <polygon points="85,39 74,42 82,45" fill="#fef08a"/>
        <!-- Snarling fangs -->
        <path d="M58 51 Q70 46 82 51" stroke="#120c0a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <polygon points="61,50 64,55 67,49" fill="#fffbeb"/>
        <polygon points="73,49 76,55 79,50" fill="#fffbeb"/>
      `
      : s === 3
        ? `
          <!-- Single large curved horn on mutated right side -->
          <path d="M88 30 Q108 22 104 7 Q95 17 82 23 Z" fill="#1f1816" stroke="#120c0a" stroke-width="3.2" stroke-linejoin="round"/>
          <!-- Left human half of face -->
          <path d="M70 19 A21 21 0 0 0 70 61 Z" fill="#e0ab89" stroke="#120c0a" stroke-width="4"/>
          <!-- Right mutated crimson half of face -->
          <path d="M70 19 A21 21 0 0 1 70 61 Z" fill="#991b1b" stroke="#120c0a" stroke-width="4"/>
          <!-- Wild dark hair on left -->
          <path d="M49 34 Q50 18 70 19 L68 28 L57 26 Z" fill="#1f1a18" stroke="#120c0a" stroke-width="2.8"/>
          <!-- Left human angry eye, right glowing yellow demon eye -->
          <path d="M54 37 L65 40" stroke="#120c0a" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="60" cy="42" r="2.5" fill="#120c0a"/>
          <polygon points="85,38 74,42 82,45" fill="#fef08a"/>
          <path d="M60 51 Q70 47 81 51" stroke="#120c0a" stroke-width="3" fill="none" stroke-linecap="round"/>
        `
        : `
          <!-- Spiky dark brawler hair -->
          <path d="M48 36 L45 24 L56 26 L62 16 L71 23 L80 16 L84 26 L94 24 L92 36 Z" fill="#1f1a18" stroke="#120c0a" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="70" cy="40" r="20" fill="#e0ab89" stroke="#120c0a" stroke-width="3.8"/>
          <!-- Villainous scowl + scar -->
          <path d="M55 36 L66 40 M85 36 L74 40" stroke="#120c0a" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="61" cy="42" r="2.4" fill="#120c0a"/>
          <circle cx="79" cy="42" r="2.4" fill="${s >= 2 ? '#ef4444' : '#120c0a'}"/>
          <path d="M55 46 L62 52" stroke="#991b1b" stroke-width="2" stroke-linecap="round"/>
          <path d="M61 52 Q70 48 79 52" stroke="#120c0a" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;

  return `
    <span class="berserker-svg-wrap ${extraClass}" style="width:${size}px;height:${size}px;">
      <svg viewBox="0 0 140 140" width="${size}" height="${size}" aria-label="Bestkämpen Stadie ${s}" role="img">
        <defs>
          <radialGradient id="bk-aura-1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#dc2626" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="bk-aura-2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ef4444" stop-opacity="0.6"/>
            <stop offset="100%" stop-color="#991b1b" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="bk-aura-3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f97316" stop-opacity="0.5"/>
            <stop offset="55%" stop-color="#dc2626" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="bk-aura-4" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fde047" stop-opacity="0.48"/>
            <stop offset="45%" stop-color="#ef4444" stop-opacity="0.52"/>
            <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${aura}
        <!-- Tattered dark cloak behind -->
        <path d="M32 60 L20 124 L46 116 L70 126 L94 116 L120 124 L108 60 Z" fill="${cloakFill}" stroke="#120c0a" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M26 119 L46 113 L70 122 L94 113 L114 119" stroke="${cloakTrim}" stroke-width="3" fill="none"/>
        ${torsoHtml}
        ${beltHtml}
        ${leftArmHtml}
        ${rightArmHtml}
        ${headHtml}
      </svg>
    </span>
  `;
}

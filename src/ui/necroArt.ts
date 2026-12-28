/**
 * Stylized Kingdom Rush x Warhammer (Nurgle + Undead) SVG placeholders for
 * Hero 3 (Pestnekromantikern) across all 5 evolution stages (0..4) plus
 * the Pestskelett arena minion sprite.
 * Automatically replaced by public/art/hero_necro_stage0..4.webp +
 * minion_plague_skeleton.webp when NECRO_ART_READY is true in src/game/data.ts.
 */
export function renderNecroSvg(stage: number, size = 112, extraClass = ''): string {
  const s = Math.max(0, Math.min(4, stage));

  const aura =
    s >= 4
      ? `<circle cx="70" cy="70" r="60" fill="url(#nk-aura-4)" opacity="0.92"/>
         <circle cx="24" cy="40" r="8" fill="#d6d3c4" stroke="#120c0a" stroke-width="2.5"/>
         <circle cx="21" cy="39" r="2" fill="#4ade80"/><circle cx="27" cy="39" r="2" fill="#4ade80"/>
         <circle cx="116" cy="40" r="8" fill="#d6d3c4" stroke="#120c0a" stroke-width="2.5"/>
         <circle cx="113" cy="39" r="2" fill="#4ade80"/><circle cx="119" cy="39" r="2" fill="#4ade80"/>`
      : s >= 3
        ? `<circle cx="70" cy="72" r="56" fill="url(#nk-aura-3)" opacity="0.82"/>
           <ellipse cx="70" cy="122" rx="44" ry="10" fill="#22c55e" opacity="0.28"/>`
        : s >= 2
          ? `<circle cx="74" cy="72" r="50" fill="url(#nk-aura-2)" opacity="0.68"/>
             <circle cx="112" cy="42" r="8" fill="#d6d3c4" stroke="#120c0a" stroke-width="2.5"/>
             <circle cx="109" cy="41" r="1.9" fill="#4ade80"/><circle cx="115" cy="41" r="1.9" fill="#4ade80"/>`
          : s >= 1
            ? `<circle cx="70" cy="74" r="44" fill="url(#nk-aura-1)" opacity="0.45"/>`
            : '';

  // Back item: Stage 0 rusty shovel, Stage 1+ crooked skull/plague staff
  const backItem =
    s === 0
      ? `
        <line x1="36" y1="24" x2="104" y2="118" stroke="#574335" stroke-width="6" stroke-linecap="round"/>
        <path d="M24 14 L46 20 L38 40 L20 32 Z" fill="#6b7280" stroke="#120c0a" stroke-width="3" stroke-linejoin="round"/>
        <path d="M25 22 L38 26" stroke="#854d0e" stroke-width="2.5"/>
      `
      : `
        <path d="M108 124 Q102 74 114 26" stroke="#4a3829" stroke-width="6.5" stroke-linecap="round" fill="none"/>
        ${s >= 4
          ? `<circle cx="114" cy="24" r="13" fill="#22c55e" stroke="#120c0a" stroke-width="3.2"/>
             <circle cx="111" cy="21" r="4" fill="#bbf7d0"/>
             <path d="M102 28 Q114 38 126 28" stroke="#d97706" stroke-width="3.2" fill="none"/>`
          : `<circle cx="114" cy="26" r="10" fill="#e2dfd0" stroke="#120c0a" stroke-width="3"/>
             <circle cx="110.5" cy="25" r="2.2" fill="#4ade80"/>
             <circle cx="117.5" cy="25" r="2.2" fill="#4ade80"/>
             <path d="M109 38 Q114 48 118 54" stroke="#4ade80" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`}
      `;

  // Robe & armor body
  const robeFill = s >= 4 ? '#15251e' : s >= 2 ? '#1a2b22' : '#223127';
  const trimColor = s >= 3 ? '#d97706' : s >= 1 ? '#4ade80' : '#4d5c48';

  const bodyHtml = `
    <path d="M36 58 Q70 48 104 58 L114 122 Q70 130 26 122 Z" fill="${robeFill}" stroke="#120c0a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M32 117 Q70 124 108 117" stroke="${trimColor}" stroke-width="3.2" fill="none"/>
    ${s >= 2 ? `
      <!-- Glowing decayed ribcage peeking through robe -->
      <path d="M56 68 L84 68 M58 77 L82 77 M60 86 L80 86" stroke="#e2dfd0" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="70" cy="77" rx="11" ry="12" fill="#22c55e" opacity="0.32"/>
    ` : `
      <path d="M44 62 L70 96 L96 62" stroke="#151f19" stroke-width="3.5" fill="none"/>
    `}
    ${s >= 1 ? `
      <!-- Bone shoulder pauldrons & glowing mushrooms -->
      <path d="M32 62 Q44 50 56 62 L52 74 L30 74 Z" fill="#d6d3c4" stroke="#120c0a" stroke-width="3"/>
      <path d="M84 62 Q96 50 108 62 L110 74 L88 74 Z" fill="#d6d3c4" stroke="#120c0a" stroke-width="3"/>
      <path d="M34 55 Q40 44 48 54 Z" fill="#4ade80" stroke="#120c0a" stroke-width="2.2"/>
    ` : ''}
    <!-- Belt -->
    <rect x="42" y="96" width="56" height="12" rx="4" fill="#2b211a" stroke="#120c0a" stroke-width="3"/>
    <circle cx="70" cy="102" r="5" fill="${s >= 2 ? '#4ade80' : '#a16207'}" stroke="#120c0a" stroke-width="2.2"/>
  `;

  // Left hand: Stage 0 glowing plague lantern, Stage 1+ bone/toxic hand casting rot
  const leftHandHtml =
    s === 0
      ? `
        <path d="M36 74 L24 88" stroke="${robeFill}" stroke-width="11" stroke-linecap="round"/>
        <rect x="16" y="88" width="16" height="22" rx="4" fill="#4ade80" stroke="#120c0a" stroke-width="3"/>
        <rect x="18" y="84" width="12" height="5" rx="2" fill="#b45309" stroke="#120c0a" stroke-width="2"/>
        <circle cx="24" cy="99" r="4" fill="#dcfce7"/>
      `
      : `
        <path d="M36 74 L22 92" stroke="${s >= 2 ? '#d6d3c4' : robeFill}" stroke-width="${s >= 2 ? 7 : 10}" stroke-linecap="round"/>
        <circle cx="20" cy="92" r="8" fill="#4ade80" opacity="0.65"/>
        <circle cx="20" cy="92" r="4.5" fill="#dcfce7"/>
      `;

  // Right arm (decayed mossy skeleton arm from stage 2+)
  const rightArmHtml =
    s >= 2
      ? `
        <path d="M100 72 L114 90" stroke="#e2dfd0" stroke-width="7" stroke-linecap="round"/>
        <circle cx="115" cy="92" r="5" fill="#d6d3c4" stroke="#120c0a" stroke-width="2.4"/>
      `
      : `
        <path d="M100 72 L112 88" stroke="${robeFill}" stroke-width="10" stroke-linecap="round"/>
        <circle cx="113" cy="90" r="5.5" fill="#c7b299" stroke="#120c0a" stroke-width="2.5"/>
      `;

  // Head & Hood progression
  const headHtml =
    s >= 4
      ? `
        <!-- Plague Lich King with bone & brass crown -->
        <path d="M46 30 L52 10 L62 22 L70 8 L78 22 L88 10 L94 30 Z" fill="#f59e0b" stroke="#120c0a" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="70" cy="40" r="20" fill="#e2dfd0" stroke="#120c0a" stroke-width="4"/>
        <path d="M52 50 L56 60 L84 60 L88 50" fill="#e2dfd0" stroke="#120c0a" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="62" cy="39" r="5" fill="#120c0a"/><circle cx="62" cy="39" r="2.8" fill="#4ade80"/>
        <circle cx="78" cy="39" r="5" fill="#120c0a"/><circle cx="78" cy="39" r="2.8" fill="#4ade80"/>
        <path d="M60 53 L80 53 M65 50 L65 57 M70 50 L70 57 M75 50 L75 57" stroke="#120c0a" stroke-width="2.2"/>
      `
      : s === 3
        ? `
          <!-- Hood + half-face grinning emerald skull -->
          <path d="M42 48 Q42 14 70 14 Q98 14 98 48 L92 58 L48 58 Z" fill="#16241d" stroke="#120c0a" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M70 22 A18 18 0 0 0 70 56 Z" fill="#b8a894" stroke="#120c0a" stroke-width="3"/>
          <path d="M70 22 A18 18 0 0 1 70 56 Z" fill="#e2dfd0" stroke="#120c0a" stroke-width="3"/>
          <circle cx="61" cy="39" r="2.5" fill="#120c0a"/>
          <circle cx="78" cy="39" r="4.5" fill="#120c0a"/><circle cx="78" cy="39" r="2.4" fill="#4ade80"/>
          <path d="M62 49 Q70 52 80 48" stroke="#120c0a" stroke-width="2.6" fill="none"/>
          <path d="M74 47 L74 52 M78 46 L78 51" stroke="#120c0a" stroke-width="2"/>
        `
        : `
          <!-- Deep hooded gravedigger / summoner -->
          <path d="M42 50 Q42 14 70 14 Q98 14 98 50 L92 60 L48 60 Z" fill="#1b2b22" stroke="#120c0a" stroke-width="3.8" stroke-linejoin="round"/>
          <ellipse cx="70" cy="41" rx="16" ry="15" fill="${s >= 2 ? '#121a16' : '#c9b098'}" stroke="#120c0a" stroke-width="3"/>
          <circle cx="63" cy="40" r="2.8" fill="${s >= 1 ? '#4ade80' : '#120c0a'}"/>
          <circle cx="77" cy="40" r="2.8" fill="${s >= 1 ? '#4ade80' : '#120c0a'}"/>
          <path d="M63 48 Q70 52 77 48" stroke="${s >= 2 ? '#4ade80' : '#120c0a'}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        `;

  return `
    <span class="berserker-svg-wrap ${extraClass}" style="width:${size}px;height:${size}px;">
      <svg viewBox="0 0 140 140" width="${size}" height="${size}" aria-label="Pestnekromantikern Stadie ${s}" role="img">
        <defs>
          <radialGradient id="nk-aura-1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#22c55e" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#14532d" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="nk-aura-2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#4ade80" stop-opacity="0.58"/>
            <stop offset="100%" stop-color="#14532d" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="nk-aura-3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#86efac" stop-opacity="0.5"/>
            <stop offset="55%" stop-color="#22c55e" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#052e16" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="nk-aura-4" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#bef264" stop-opacity="0.52"/>
            <stop offset="48%" stop-color="#22c55e" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#052e16" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${aura}
        ${backItem}
        ${bodyHtml}
        ${leftHandHtml}
        ${rightArmHtml}
        ${headHtml}
      </svg>
    </span>
  `;
}

export function renderPlagueSkeletonSvg(size = 44, isBig = false): string {
  const helmetFill = isBig ? '#d97706' : '#64748b';
  const eyeColor = isBig ? '#bef264' : '#4ade80';
  return `
    <span class="skel-minion-wrap ${isBig ? 'big' : ''}" style="width:${size}px;height:${size}px;" title="${isBig ? 'Stort Pestskelett (3 skada + 1 Röta/tur)' : 'Pestskelett (2 skada + 1 Röta/tur)'}">
      <svg viewBox="0 0 80 80" width="${size}" height="${size}" aria-label="Pestskelett" role="img">
        <circle cx="40" cy="44" r="30" fill="#22c55e" opacity="${isBig ? 0.28 : 0.16}"/>
        <!-- Rusty sword -->
        <path d="M60 44 L73 20 L66 17 L55 41 Z" fill="#9ca3af" stroke="#120c0a" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="53" y="40" width="11" height="4" rx="1" fill="#92400e" stroke="#120c0a" stroke-width="1.8" transform="rotate(24 58 42)"/>
        <!-- Ribcage & bones -->
        <path d="M32 45 L48 45 L46 65 L34 65 Z" fill="#181f1a" stroke="#120c0a" stroke-width="2.5"/>
        <path d="M34 50 L46 50 M34 55 L46 55 M35 60 L45 60" stroke="#e5e1d3" stroke-width="3" stroke-linecap="round"/>
        <line x1="36" y1="65" x2="34" y2="75" stroke="#e5e1d3" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="44" y1="65" x2="46" y2="75" stroke="#e5e1d3" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Mossy wooden mini shield -->
        <path d="M16 44 L29 44 L28 60 L22 66 L16 60 Z" fill="#6b4423" stroke="#120c0a" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="22" cy="53" r="3" fill="#4ade80"/>
        <!-- Skull -->
        <circle cx="40" cy="30" r="14" fill="#e5e1d3" stroke="#120c0a" stroke-width="3"/>
        <!-- Lopsided helmet + cute little mushroom on top! -->
        <path d="M25 26 Q38 12 55 24 L52 30 Q39 22 27 30 Z" fill="${helmetFill}" stroke="#120c0a" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M44 15 Q49 7 55 15 Z" fill="#4ade80" stroke="#120c0a" stroke-width="2"/>
        <!-- Glowing green eyes + chattering jaw -->
        <circle cx="35" cy="31" r="3.4" fill="#120c0a"/><circle cx="35" cy="31" r="1.9" fill="${eyeColor}"/>
        <circle cx="45" cy="31" r="3.4" fill="#120c0a"/><circle cx="45" cy="31" r="1.9" fill="${eyeColor}"/>
        <path d="M34 40 L46 40" stroke="#120c0a" stroke-width="2.4" stroke-linecap="round"/>
      </svg>
    </span>
  `;
}

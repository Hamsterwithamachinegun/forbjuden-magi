import type { EnemyKind } from '../types';

/**
 * Stylized Kingdom Rush x Warhammer SVG placeholders for the Elf faction enemies
 * and the 3 alternate Zone 1-3 bosses (Boss B).
 * Automatically replaced by painted WebPs in public/art/ once ELVES_BOSSES_ART_READY = true
 * in src/game/data.ts.
 */
export function renderElfOrBossSvg(kind: EnemyKind, size = 112, extraClass = ''): string | null {
  switch (kind) {
    case 'elf_archer':
      return wrapSvg(size, extraClass, 'Skogsalv-bågskytt', svgElfArcher());
    case 'elf_bladedancer':
      return wrapSvg(size, extraClass, 'Alv-klingdansare', svgElfBladedancer());
    case 'elf_druid':
      return wrapSvg(size, extraClass, 'Skogsdruid', svgElfDruid());
    case 'boss_sylvana':
      return wrapSvg(size, extraClass, 'Drottning Sylvana', svgBossSylvana());
    case 'boss_root_king':
      return wrapSvg(size, extraClass, 'Rotkungen', svgBossRootKing());
    case 'boss_aurelion':
      return wrapSvg(size, extraClass, 'Solprins Aurelion', svgBossAurelion());
    default:
      return null;
  }
}

function wrapSvg(size: number, extraClass: string, label: string, inner: string): string {
  return `
    <span class="elf-svg-wrap berserker-svg-wrap ${extraClass}" style="width:${size}px;height:${size}px;">
      <svg viewBox="0 0 140 140" width="${size}" height="${size}" aria-label="${label}" role="img">
        ${inner}
      </svg>
    </span>
  `;
}

function svgElfArcher(): string {
  // Hooded emerald Wood Elf ranger with pointed ears, leaf cloak, longbow & glowing golden arrow
  return `
    <defs>
      <radialGradient id="ea-aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#34d399" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#064e3b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="70" cy="72" r="54" fill="url(#ea-aura)"/>
    <!-- Quiver on back -->
    <rect x="82" y="34" width="16" height="44" rx="4" transform="rotate(18 90 56)" fill="#78350f" stroke="#140d0a" stroke-width="3.2"/>
    <path d="M90 30 L96 18 M97 34 L104 22" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
    <!-- Emerald leaf cloak & leather tunic -->
    <path d="M38 62 Q70 50 100 62 L108 122 Q70 128 32 122 Z" fill="#15803d" stroke="#140d0a" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M46 66 L70 112 L94 66 Z" fill="#3f6212" stroke="#140d0a" stroke-width="3"/>
    <rect x="46" y="92" width="48" height="10" rx="3" fill="#78350f" stroke="#140d0a" stroke-width="2.8"/>
    <circle cx="70" cy="97" r="4.5" fill="#fbbf24" stroke="#140d0a" stroke-width="2"/>
    <!-- Pointed ears & hooded ranger head -->
    <path d="M42 42 L26 35 L42 50 Z" fill="#f5d0a9" stroke="#140d0a" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M98 42 L114 35 L98 50 Z" fill="#f5d0a9" stroke="#140d0a" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M42 52 Q44 16 70 14 Q96 16 98 52 L90 58 L50 58 Z" fill="#166534" stroke="#140d0a" stroke-width="3.6" stroke-linejoin="round"/>
    <ellipse cx="70" cy="43" rx="17" ry="15" fill="#f5d0a9" stroke="#140d0a" stroke-width="3"/>
    <!-- Sharp eyes & confident smirk -->
    <path d="M58 40 L65 42 M82 40 L75 42" stroke="#140d0a" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="62" cy="44" r="2.5" fill="#15803d"/>
    <circle cx="78" cy="44" r="2.5" fill="#15803d"/>
    <path d="M64 51 Q70 54 76 50" stroke="#140d0a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <!-- Drawn golden wood longbow & glowing arrow -->
    <path d="M28 24 Q10 70 28 116" fill="none" stroke="#a16207" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M28 24 Q10 70 28 116" fill="none" stroke="#140d0a" stroke-width="2" stroke-linecap="round"/>
    <line x1="28" y1="26" x2="54" y2="70" stroke="#fef3c7" stroke-width="2.2"/>
    <line x1="28" y1="114" x2="54" y2="70" stroke="#fef3c7" stroke-width="2.2"/>
    <line x1="56" y1="70" x2="8" y2="70" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
    <polygon points="4,70 18,63 15,70 18,77" fill="#fef08a" stroke="#140d0a" stroke-width="2.4" stroke-linejoin="round"/>
  `;
}

function svgElfBladedancer(): string {
  // Sleek silver-and-gold Elf warrior with twin curved light blades & swirling wind ribbons
  return `
    <defs>
      <radialGradient id="eb-aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/>
        <stop offset="65%" stop-color="#fbbf24" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="70" cy="70" r="56" fill="url(#eb-aura)"/>
    <!-- Swirling wind dodge ribbons -->
    <path d="M16 92 Q48 116 122 86" fill="none" stroke="#7dd3fc" stroke-width="3.5" stroke-linecap="round" opacity="0.8"/>
    <path d="M18 46 Q70 20 124 44" fill="none" stroke="#bae6fd" stroke-width="2.6" stroke-linecap="round" opacity="0.72"/>
    <!-- Twin curved silver-gold blades -->
    <path d="M14 54 Q6 32 34 18 Q24 42 36 66 Z" fill="#e2e8f0" stroke="#140d0a" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M126 54 Q134 32 106 18 Q116 42 104 66 Z" fill="#fef08a" stroke="#140d0a" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- Sleek silver/emerald armor & flowing scarf -->
    <path d="M44 60 L96 60 L102 120 L70 110 L38 120 Z" fill="#0f766e" stroke="#140d0a" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M50 62 L70 98 L90 62 Z" fill="#e2e8f0" stroke="#140d0a" stroke-width="3"/>
    <path d="M62 66 L70 86 L78 66 Z" fill="#fbbf24" stroke="#140d0a" stroke-width="2.2"/>
    <!-- Pointed ears & flowing pale hair + golden circlet -->
    <path d="M48 40 L30 31 L48 48 Z" fill="#f7d7b5" stroke="#140d0a" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M92 40 L110 31 L92 48 Z" fill="#f7d7b5" stroke="#140d0a" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M46 46 Q46 14 70 14 Q94 14 94 46 L98 62 L42 62 Z" fill="#fef9c3" stroke="#140d0a" stroke-width="3.4"/>
    <circle cx="70" cy="42" r="17" fill="#f7d7b5" stroke="#140d0a" stroke-width="3.2"/>
    <path d="M52 33 Q70 25 88 33" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="70" cy="28" r="4" fill="#38bdf8" stroke="#140d0a" stroke-width="2"/>
    <!-- Fierce glowing sky-blue eyes -->
    <circle cx="63" cy="43" r="2.8" fill="#0284c7"/>
    <circle cx="77" cy="43" r="2.8" fill="#0284c7"/>
    <path d="M64 51 Q70 54 76 51" stroke="#140d0a" stroke-width="2.2" fill="none"/>
  `;
}

function svgElfDruid(): string {
  // Antlered Elf druid wrapped in thorny green vines holding a glowing acorn-and-root staff
  return `
    <defs>
      <radialGradient id="ed-aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#84cc16" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="#14532d" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="70" cy="74" r="54" fill="url(#ed-aura)"/>
    <!-- Gnarled root staff with glowing emerald orb -->
    <path d="M110 126 Q104 76 114 26" fill="none" stroke="#713f12" stroke-width="7" stroke-linecap="round"/>
    <circle cx="114" cy="24" r="12" fill="#4ade80" stroke="#140d0a" stroke-width="3.2"/>
    <circle cx="111" cy="21" r="4" fill="#ecfccb"/>
    <!-- Stag antlers -->
    <path d="M52 28 Q36 14 34 6 M44 20 L48 8 M88 28 Q104 14 106 6 M96 20 L92 8" fill="none" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
    <!-- Mossy druidic robe & thorny vine wrap -->
    <path d="M36 60 Q70 48 102 60 L110 124 Q70 132 30 124 Z" fill="#166534" stroke="#140d0a" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M34 86 Q70 72 106 94 M32 108 Q70 92 108 112" fill="none" stroke="#84cc16" stroke-width="4.5" stroke-linecap="round"/>
    <!-- Sharp vine thorns -->
    <polygon points="48,79 54,71 58,81" fill="#bef264" stroke="#140d0a" stroke-width="2"/>
    <polygon points="84,86 92,78 94,90" fill="#bef264" stroke="#140d0a" stroke-width="2"/>
    <!-- Pointed ears & wise bearded/hooded elf face -->
    <path d="M46 42 L30 35 L46 49 Z" fill="#eab68a" stroke="#140d0a" stroke-width="2.6"/>
    <path d="M94 42 L110 35 L94 49 Z" fill="#eab68a" stroke="#140d0a" stroke-width="2.6"/>
    <circle cx="70" cy="43" r="19" fill="#eab68a" stroke="#140d0a" stroke-width="3.4"/>
    <path d="M50 34 Q70 18 90 34" fill="#3f6212" stroke="#140d0a" stroke-width="3.2"/>
    <circle cx="63" cy="43" r="3" fill="#4ade80" stroke="#140d0a" stroke-width="1.4"/>
    <circle cx="77" cy="43" r="3" fill="#4ade80" stroke="#140d0a" stroke-width="1.4"/>
    <path d="M58 55 Q70 72 82 55" fill="#4d7c0f" stroke="#140d0a" stroke-width="2.6"/>
  `;
}

function svgBossSylvana(): string {
  // Imposing Wood Elf Queen with crown of golden leaves, feathered emerald cape, ornate twin-string bow & wind aura
  return `
    <defs>
      <radialGradient id="bs-aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde047" stop-opacity="0.45"/>
        <stop offset="55%" stop-color="#10b981" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#022c22" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="70" cy="70" r="62" fill="url(#bs-aura)"/>
    <!-- Royal feathered emerald cape -->
    <path d="M22 52 Q70 36 118 52 L128 128 Q70 116 12 128 Z" fill="#065f46" stroke="#140d0a" stroke-width="4" stroke-linejoin="round"/>
    <!-- Ornate golden-emerald queen armor -->
    <path d="M40 58 Q70 46 100 58 L106 124 Q70 132 34 124 Z" fill="#15803d" stroke="#140d0a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M48 62 L70 104 L92 62 Z" fill="#fbbf24" stroke="#140d0a" stroke-width="3.2"/>
    <circle cx="70" cy="76" r="7" fill="#34d399" stroke="#140d0a" stroke-width="2.5"/>
    <!-- Winged leaf shoulder pads -->
    <path d="M30 64 Q44 42 56 62 L44 74 Z" fill="#fbbf24" stroke="#140d0a" stroke-width="3"/>
    <path d="M110 64 Q96 42 84 62 L96 74 Z" fill="#fbbf24" stroke="#140d0a" stroke-width="3"/>
    <!-- Crown of golden leaves & regal elf head -->
    <path d="M46 42 L26 32 L46 50 Z" fill="#f7d7b5" stroke="#140d0a" stroke-width="3"/>
    <path d="M94 42 L114 32 L94 50 Z" fill="#f7d7b5" stroke="#140d0a" stroke-width="3"/>
    <path d="M46 28 L52 8 L62 22 L70 4 L78 22 L88 8 L94 28 Z" fill="#fde047" stroke="#140d0a" stroke-width="3.2" stroke-linejoin="round"/>
    <circle cx="70" cy="41" r="19" fill="#f7d7b5" stroke="#140d0a" stroke-width="3.5"/>
    <circle cx="62" cy="41" r="3" fill="#059669"/>
    <circle cx="78" cy="41" r="3" fill="#059669"/>
    <path d="M62 50 Q70 54 78 50" stroke="#140d0a" stroke-width="2.4" fill="none"/>
    <!-- Giant twin-arrow royal longbow -->
    <path d="M24 18 Q4 70 24 122" fill="none" stroke="#f59e0b" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M24 18 Q4 70 24 122" fill="none" stroke="#140d0a" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="24" y1="22" x2="48" y2="70" stroke="#fef9c3" stroke-width="2.4"/>
    <line x1="24" y1="118" x2="48" y2="70" stroke="#fef9c3" stroke-width="2.4"/>
    <line x1="50" y1="64" x2="6" y2="56" stroke="#fde047" stroke-width="3.6" stroke-linecap="round"/>
    <line x1="50" y1="76" x2="6" y2="84" stroke="#34d399" stroke-width="3.6" stroke-linecap="round"/>
  `;
}

function svgBossRootKing(): string {
  // Massive mossy Swamp Ent giant with glowing amber eyes, gnarled branches, thorny vine crown & mushrooms
  return `
    <defs>
      <radialGradient id="rk-aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#84cc16" stop-opacity="0.45"/>
        <stop offset="60%" stop-color="#15803d" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#052e16" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="70" cy="70" r="62" fill="url(#rk-aura)"/>
    <!-- Huge gnarled tree-branch antlers -->
    <path d="M44 38 Q22 18 18 6 M32 24 L38 10 M96 38 Q118 18 122 6 M108 24 L102 10" fill="none" stroke="#5c3a21" stroke-width="9" stroke-linecap="round"/>
    <path d="M44 38 Q22 18 18 6 M96 38 Q118 18 122 6" fill="none" stroke="#140d0a" stroke-width="2.5" stroke-linecap="round"/>
    <!-- Glowing swamp leaves & mushrooms on branches -->
    <circle cx="22" cy="14" r="9" fill="#4ade80" stroke="#140d0a" stroke-width="2.6"/>
    <circle cx="118" cy="14" r="9" fill="#84cc16" stroke="#140d0a" stroke-width="2.6"/>
    <path d="M56 26 Q70 8 84 26 Z" fill="#bef264" stroke="#140d0a" stroke-width="3"/>
    <!-- Massive bark torso & root arms -->
    <path d="M26 52 Q70 28 114 52 L124 126 Q70 136 16 126 Z" fill="#6b4423" stroke="#140d0a" stroke-width="4.5" stroke-linejoin="round"/>
    <!-- Bark texture & mossy shoulder patches -->
    <path d="M44 68 L48 116 M70 74 L70 120 M96 68 L92 116" stroke="#3f2511" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="36" cy="54" rx="18" ry="11" fill="#22c55e" stroke="#140d0a" stroke-width="3"/>
    <ellipse cx="104" cy="54" rx="18" ry="11" fill="#4ade80" stroke="#140d0a" stroke-width="3"/>
    <!-- Thorny vine belt -->
    <path d="M22 92 Q70 78 118 96" fill="none" stroke="#84cc16" stroke-width="6" stroke-linecap="round"/>
    <polygon points="44,85 50,74 56,87" fill="#fef08a" stroke="#140d0a" stroke-width="2.2"/>
    <polygon points="84,87 92,76 96,90" fill="#fef08a" stroke="#140d0a" stroke-width="2.2"/>
    <!-- Glowing amber Ent eyes & roaring hollow mouth -->
    <ellipse cx="54" cy="52" rx="9" ry="7" fill="#140d0a"/>
    <ellipse cx="54" cy="52" rx="5.5" ry="4" fill="#fbbf24"/>
    <ellipse cx="86" cy="52" rx="9" ry="7" fill="#140d0a"/>
    <ellipse cx="86" cy="52" rx="5.5" ry="4" fill="#fbbf24"/>
    <path d="M50 70 Q70 86 90 70 Q70 64 50 70 Z" fill="#140d0a" stroke="#fbbf24" stroke-width="2"/>
  `;
}

function svgBossAurelion(): string {
  // Regal golden-white Sun Elf Prince with radiant twin sun-blades, winged helm & starlight aura
  return `
    <defs>
      <radialGradient id="ba-aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.58"/>
        <stop offset="55%" stop-color="#f59e0b" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#451a03" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="70" cy="70" r="62" fill="url(#ba-aura)"/>
    <!-- Radiant twin sun-blades crossed behind shoulders -->
    <path d="M12 36 Q24 14 48 28 L34 74 L14 64 Z" fill="#fde047" stroke="#140d0a" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M128 36 Q116 14 92 28 L106 74 L126 64 Z" fill="#fef9c3" stroke="#140d0a" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Flowing white-and-gold royal cape -->
    <path d="M24 56 Q70 42 116 56 L124 128 Q70 118 16 128 Z" fill="#fefce8" stroke="#140d0a" stroke-width="4" stroke-linejoin="round"/>
    <!-- Golden plate armor with sun crest -->
    <path d="M40 58 Q70 46 100 58 L106 124 Q70 132 34 124 Z" fill="#f59e0b" stroke="#140d0a" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="70" cy="84" r="14" fill="#fef08a" stroke="#140d0a" stroke-width="3"/>
    <circle cx="70" cy="84" r="6" fill="#ef4444"/>
    <!-- Winged golden helm -->
    <path d="M44 36 Q18 22 22 6 Q38 14 52 28 Z" fill="#fefce8" stroke="#140d0a" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M96 36 Q122 22 118 6 Q102 14 88 28 Z" fill="#fefce8" stroke="#140d0a" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M48 44 Q48 12 70 10 Q92 12 92 44 Z" fill="#fbbf24" stroke="#140d0a" stroke-width="3.6"/>
    <!-- Sun Elf Prince face -->
    <ellipse cx="70" cy="44" rx="16" ry="15" fill="#f7d7b5" stroke="#140d0a" stroke-width="3.2"/>
    <path d="M58 40 L66 42 M82 40 L74 42" stroke="#140d0a" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="62" cy="44" r="2.8" fill="#f59e0b"/>
    <circle cx="78" cy="44" r="2.8" fill="#f59e0b"/>
    <path d="M64 52 Q70 55 76 52" stroke="#140d0a" stroke-width="2.2" fill="none"/>
  `;
}

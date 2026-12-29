import type { RuneKind, ZoneId } from '../types';
import { RUNE_DEFS, summarizeActiveRunePowers } from '../game/runes';

/** Renders a handcrafted glowing carved-stone SVG icon for one of the 6 Kraftrunor. */
export function renderRuneStoneSvg(kind: RuneKind, size = 32, extraClass = ''): string {
  const def = RUNE_DEFS[kind];
  return `
    <svg viewBox="0 0 36 36" width="${size}" height="${size}" class="rune-glyph-svg ${extraClass}" aria-hidden="true" style="width:${size}px;height:${size}px;flex-shrink:0;">
      <path d="M9 5 L27 4 L32 16 L28 31 L10 32 L4 19 Z" fill="${def.stoneBg}" stroke="${def.color}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M10 7 L25 6.5 L29.5 16.5 L26 28.5 L11.5 29.5 L7 19 Z" fill="none" stroke="${def.glow}" stroke-width="1" opacity="0.35" stroke-linejoin="round"/>
      <path d="${def.glyphPath}" fill="none" stroke="${def.color}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>
      <path d="${def.glyphPath}" fill="none" stroke="${def.glow}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

/** Renders an empty carved stone rune socket waiting to be ignited. */
export function renderEmptyRuneSlotSvg(size = 32): string {
  return `
    <svg viewBox="0 0 36 36" width="${size}" height="${size}" class="rune-glyph-svg empty" aria-hidden="true" style="width:${size}px;height:${size}px;flex-shrink:0;">
      <path d="M9 5 L27 4 L32 16 L28 31 L10 32 L4 19 Z" fill="#171412" stroke="#47403a" stroke-width="2" stroke-dasharray="4 3" stroke-linejoin="round"/>
      <circle cx="18" cy="18" r="3" fill="#3a342f"/>
    </svg>
  `;
}

/**
 * Renders the glowing 5-socket arcane Run-cirkel altar on the Map screen sidebar.
 * Each collected rune lights up its pedestal and ignites the connecting ley-lines;
 * when 5/5 are collected the center boss seal blazes open!
 */
export function renderRuneCircleAltar(runes: readonly RuneKind[], zone: ZoneId): string {
  const count = Math.min(5, runes.length);
  const full = count >= 5;
  // 5 pentagon vertices centered at (130, 102), radius 66
  const pts: [number, number][] = [
    [130, 36],
    [193, 82],
    [169, 155],
    [91, 155],
    [67, 82]
  ];

  // Outer pentagon edges + star chords that ignite as runes are slotted
  const ringLines = pts
    .map(([x1, y1], i) => {
      const [x2, y2] = pts[(i + 1) % 5];
      const lit = i < count && ((i + 1) % 5 < count || full);
      const col = lit ? RUNE_DEFS[runes[i]].color : '#3a332d';
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${lit ? 3.5 : 2}" stroke-dasharray="${lit ? '' : '5 5'}" opacity="${lit ? 0.85 : 0.45}"/>`;
    })
    .join('');

  const starLines = pts
    .map(([x1, y1], i) => {
      const [x2, y2] = pts[(i + 2) % 5];
      const lit = full;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lit ? '#fbbf24' : '#2e2924'}" stroke-width="${lit ? 2.4 : 1.5}" opacity="${lit ? 0.72 : 0.35}"/>`;
    })
    .join('');

  const sockets = pts
    .map(([cx, cy], i) => {
      const kind = runes[i];
      if (!kind) {
        return `
          <g transform="translate(${cx} ${cy})">
            <circle r="21" fill="#171412" stroke="#47403a" stroke-width="2.5" stroke-dasharray="4 3"/>
            <text x="0" y="5" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#6b625a" text-anchor="middle">${i + 1}</text>
          </g>
        `;
      }
      const def = RUNE_DEFS[kind];
      return `
        <g transform="translate(${cx} ${cy})">
          <circle r="25" fill="${def.color}" opacity="0.22"/>
          <circle r="21" fill="${def.stoneBg}" stroke="${def.color}" stroke-width="3"/>
          <g transform="translate(-18 -18)">
            <path d="${def.glyphPath}" fill="none" stroke="${def.color}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>
            <path d="${def.glyphPath}" fill="none" stroke="${def.glow}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
      `;
    })
    .join('');

  const summaries = summarizeActiveRunePowers(runes);
  const iconDockHtml = summaries.length
    ? `
      <div class="rune-icon-dock">
        ${summaries
          .map(s => {
            const def = RUNE_DEFS[s.kind];
            const title = `${def.name}${s.count > 1 ? ` ×${s.count}` : ''} (${s.bonusText})`;
            return `
              <button
                class="mini-info-icon rune-mini-btn"
                style="--chip-col:${s.color};"
                data-info-title="${encodeURIComponent(title)}"
                data-info-body="${encodeURIComponent(def.desc)}"
                data-info-badge="${encodeURIComponent('Kraftruna')}"
                data-info-accent="${encodeURIComponent(s.color)}"
                aria-label="${title}"
              >
                ${renderRuneStoneSvg(s.kind, 24)}
                ${s.count > 1 ? `<span class="mini-chip-count">×${s.count}</span>` : ''}
              </button>
            `;
          })
          .join('')}
      </div>
    `
    : `<p class="xs muted" style="margin:0;text-align:center;">Vinn strider för att tända Kraftrunor!</p>`;

  const centerTitle = full ? 'ÖPPEN!' : `${count}/5`;

  return `
    <div class="rune-circle-box ${full ? 'full' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span class="eyebrow" style="color:${full ? '#fde047' : '#fca5a5'};">Zon ${zone} • Run-cirkeln</span>
        <span class="xs" style="font-weight:900;color:${full ? '#fde047' : '#e5e7eb'};">${full ? '🔥 Bossport upplåst!' : `${count}/5`}</span>
      </div>
      <svg viewBox="0 0 260 198" class="rune-circle-svg" role="img" aria-label="Run-cirkel med ${count} av 5 tända kraftrunor">
        <defs>
          <radialGradient id="rcGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${full ? '#ef4444' : '#7f1d1d'}" stop-opacity="${full ? '0.48' : '0.2'}"/>
            <stop offset="100%" stop-color="#14110f" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="130" cy="102" r="88" fill="url(#rcGlow)"/>
        <circle cx="130" cy="102" r="68" fill="none" stroke="${full ? '#f59e0b' : '#4a3d35'}" stroke-width="${full ? 3 : 2}" stroke-dasharray="${full ? '' : '6 6'}" opacity="0.8"/>
        <circle cx="130" cy="102" r="30" fill="${full ? '#451214' : '#1b1715'}" stroke="${full ? '#fbbf24' : '#574a40'}" stroke-width="${full ? 3.5 : 2}"/>
        ${starLines}
        ${ringLines}
        <text x="130" y="107" font-family="system-ui, sans-serif" font-size="${full ? 12 : 14}" font-weight="900" fill="${full ? '#fde047' : '#d6c8ad'}" text-anchor="middle">${centerTitle}</text>
        ${sockets}
      </svg>
      ${iconDockHtml}
    </div>
  `;
}

import type { Subject } from '../types';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Applies a regex replacement only on raw text segments outside of existing HTML tags/elements,
 * guaranteeing highlights never nest or corrupt attributes.
 */
function replacePlainSegments(
  html: string,
  regex: RegExp,
  replacer: (...args: string[]) => string
): string {
  const parts = html.split(/(<[^>]+>)/g);
  let depth = 0;
  return parts
    .map(part => {
      if (!part) return part;
      if (part.startsWith('<')) {
        if (part.startsWith('</')) depth = Math.max(0, depth - 1);
        else if (!part.endsWith('/>')) depth++;
        return part;
      }
      if (depth > 0) return part;
      return part.replace(regex, replacer);
    })
    .join('');
}

function highlightPromptInline(escaped: string, subject: Subject): string {
  let out = escaped;

  // 1. Spaced rune-letter puzzles like "S K U _ _ A" or "_ _ Ö L D"
  out = replacePlainSegments(
    out,
    /((?:[A-ZÅÄÖ_]\s){3,}[A-ZÅÄÖ_])/g,
    match => `<span class="hl-rune-word">${match.replace(/_/g, '<span class="hl-blank-char">_</span>')}</span>`
  );

  // 2. Quoted text ("...") -> warm italic highlight
  out = replacePlainSegments(
    out,
    /&quot;([^&]+?)&quot;/g,
    (_m, inner) => `<em class="hl-quote">"${inner}"</em>`
  );

  // 3. Blanks like ___
  out = replacePlainSegments(out, /_{2,}/g, () => '<span class="hl-blank">___</span>');

  // 4. Negation warning INTE (never miss a negation!)
  out = replacePlainSegments(out, /\b(INTE)\b/g, (_m, w) => `<strong class="hl-warn">${w}</strong>`);

  // 5. ALL-CAPS target words (Motsatser / Sammansatta ord / DUBBELT / HÄLFTEN)
  out = replacePlainSegments(out, /\b([A-ZÅÄÖ]{3,})\b/g, (_m, w) => `<strong class="hl-target">${w}</strong>`);

  // 6. Numbers and '?' in math prompts
  if (subject === 'matte') {
    out = replacePlainSegments(
      out,
      /(^|[\s(])(\d+|\?)(?=[\s.,!?:)]|$)/g,
      (_m, pre, tok) => `${pre}<strong class="hl-num">${tok}</strong>`
    );
  }

  // 7. Gentle Swedish clue words (helps kids spot what the question asks)
  out = replacePlainSegments(
    out,
    /\b(motsatsen|dubbelt|hälften|tillsammans|sammanlagt|kvar|fattas|saknas|ihop|totalt|lika|varje)\b/gi,
    (_m, w) => `<strong class="hl-clue">${w}</strong>`
  );

  // 8. Thematic color accents in story prompts
  out = replacePlainSegments(out, /\b(guldmynt|guld)\b/gi, (_m, w) => `<span class="hl-gold">${w}</span>`);
  out = replacePlainSegments(
    out,
    /\b(lila brygder|lila flaskor|lila flaska)\b/gi,
    (_m, w) => `<span class="hl-potion">${w}</span>`
  );
  out = replacePlainSegments(out, /\b(sköldpoäng|sköld)\b/gi, (_m, w) => `<span class="hl-shield">${w}</span>`);
  out = replacePlainSegments(
    out,
    /\b(röda gnistor|röda runor|röd nyckel|röda spaken|röd runa)\b/gi,
    (_m, w) => `<span class="hl-dmg">${w}</span>`
  );

  return out;
}

/**
 * Formats a question prompt with visual hierarchy (story sentence vs question sentence)
 * and semantic bold/italic/color highlights to make reading easier for ages 7-9.
 */
export function formatQuestionPrompt(prompt: string, subject: Subject): string {
  const trimmed = prompt.trim();

  // Pure short math equation (e.g. "7 + 5 = ?" or "? + 4 = 12")
  if (subject === 'matte' && trimmed.length <= 24 && !/[a-zåäö]{3,}/i.test(trimmed)) {
    const esc = escapeHtml(trimmed);
    return esc
      .replace(/(\d+)/g, '<strong class="hl-num">$1</strong>')
      .replace(/\?/g, '<strong class="hl-target">?</strong>');
  }

  // Compound word prompt with parenthetical hint: "Bygg ett sammansatt ord!  RUN + ___  (något du samlar)"
  const compoundMatch = trimmed.match(/^(Bygg ett sammansatt ord!)\s+(.+?)\s+(\([^)]+\))$/);
  if (compoundMatch) {
    const [, intro, formula, hint] = compoundMatch;
    return `
      <span class="q-story-lead">${escapeHtml(intro)}</span>
      <span class="q-story-ask">${highlightPromptInline(escapeHtml(formula), subject)}</span>
      <span class="q-hint-line"><em>${escapeHtml(hint)}</em></span>
    `;
  }

  // Rune spelling prompt with spaced letters at end: "Vilka bokstäver saknas i runordet?   S K U _ _ A"
  const runeMatch = trimmed.match(/^(.+\?)\s{2,}(.+)$/);
  if (runeMatch) {
    const [, ask, puzzle] = runeMatch;
    return `
      <span class="q-story-lead">${highlightPromptInline(escapeHtml(ask), subject)}</span>
      <span class="q-story-ask">${highlightPromptInline(escapeHtml(puzzle), subject)}</span>
    `;
  }

  // Story + final question split (e.g. 1-2 story sentences + final "Hur många..." / "Vilken..." question)
  if (trimmed.endsWith('?') && trimmed.length > 42) {
    const lastBreak = Math.max(trimmed.lastIndexOf('. '), trimmed.lastIndexOf('! '));
    if (lastBreak > 12 && lastBreak < trimmed.length - 8) {
      const lead = trimmed.slice(0, lastBreak + 1).trim();
      const ask = trimmed.slice(lastBreak + 2).trim();
      return `
        <span class="q-story-lead">${highlightPromptInline(escapeHtml(lead), subject)}</span>
        <span class="q-story-ask">${highlightPromptInline(escapeHtml(ask), subject)}</span>
      `;
    }
  }

  return highlightPromptInline(escapeHtml(trimmed), subject);
}

/**
 * Formats combat logs, card descriptions, shop descriptions, and hints with
 * consistent color-coding and emphasis (damage = red, shield = blue, HP = green, gold = amber, potions = purple).
 */
export function formatGameText(text: string): string {
  let out = escapeHtml(text);

  // Quoted answers inside feedback
  out = replacePlainSegments(out, /&quot;([^&]+?)&quot;/g, (_m, inner) => `<strong class="hl-target">"${inner}"</strong>`);

  // Boss & special attack names
  out = replacePlainSegments(
    out,
    /\b(LJUSGUDEN|Ljusguden|LJUSDOMEN!|SHADOW CONTROL TEAM|Shadow Control Team|GIANT SLIME BLOB|Giant Slime Blob|GIANT BOAR|Giant Boar|SKUGGFÄNGELSE!|SYRA-TSUNAMI!|JÄTTERUSNING!|VARNING!)\b/g,
    (_m, w) => `<strong class="hl-boss">${w}</strong>`
  );

  // Celebrations, perfect blocks & combos
  out = replacePlainSegments(
    out,
    /\b(GRYMT!|Rätt!|\d+\s+i rad-COMBO!?)\b/g,
    (_m, w) => `<strong class="hl-gold">${w}</strong>`
  );
  out = replacePlainSegments(
    out,
    /(PERFEKT BLOCK!)/g,
    (_m, w) => `<strong class="hl-shield">${w}</strong>`
  );
  out = replacePlainSegments(
    out,
    /(BLIXT-CRIT \+2!|PANSAR KROSSAT!)/g,
    (_m, w) => `<strong class="hl-gold">${w}</strong>`
  );
  out = replacePlainSegments(
    out,
    /(FÖRBJUDEN SUPERMAGI!|Blodstorm|\+1 röd laddning|SVAG MOT ELD \+2!)/g,
    (_m, w) => `<strong class="hl-dmg">${w}</strong>`
  );
  out = replacePlainSegments(
    out,
    /(Gift botat!|☣️ Gift)/g,
    (_m, w) => `<strong class="hl-heal">${w}</strong>`
  );

  // Damage & red magic
  out = replacePlainSegments(
    out,
    /(\+?\d+\s*(?:extra\s+)?(?:bonus)?(?:blixt|eld)?skada|röda runstenar|Röd Runsten|Röd Runstorm|Blodmåne-blixt|Skugg-apokalyps|Mörkrets Dom|Demonflamma|Run-krossare|Slem-brännare|Förbjuden Eld)/gi,
    (_m, w) => `<strong class="hl-dmg">${w}</strong>`
  );

  // Shield
  out = replacePlainSegments(
    out,
    /(\+?\d+\s*Sköld|Skuggvingar|Mörk Fästning|Spegelsköld|Karmosin-sköld|Runsköld|Sköld|sköld)/g,
    (_m, w) => `<strong class="hl-shield">${w}</strong>`
  );

  // HP / Healing
  out = replacePlainSegments(
    out,
    /([+-]\d+\s*(?:Max-)?HP|full HP|full hälsa)/gi,
    (_m, w) => `<strong class="hl-heal">${w}</strong>`
  );

  // Gold
  out = replacePlainSegments(
    out,
    /(\+?\d+\s*guld(?:mynt)?|guldmynt)/gi,
    (_m, w) => `<strong class="hl-gold">${w}</strong>`
  );

  // Purple potions
  out = replacePlainSegments(
    out,
    /(Evighetsbrygd|Evighetsbrygder|Lila Mästarbrygd|Lila Hälsodryck|Lila Superbrygd|Lila Brygd|lila brygder|lila mästarbrygder)/gi,
    (_m, w) => `<strong class="hl-potion">${w}</strong>`
  );

  // Soft italic difficulty / flavor labels on cards
  out = replacePlainSegments(
    out,
    /(Lätt uppgift|Mellanuppgift|Klurigare uppgift|Kraftfull röd runa|Bränner slem &amp; pansar|Krossar Royal Guard-sköldar|Runherrens mäktigaste magi)/g,
    (_m, w) => `<em class="hl-italic">${w}</em>`
  );

  return out;
}

import type { Question } from '../types';
import { pickOne, randFloat, shuffle } from './rng';

export type MirrorLetter = 'b' | 'd' | 'p' | 'j' | 'g';
type LetterOrient = 'normal' | 'mirrorX' | 'flipY' | 'rot180';

interface LetterMeta {
  letter: MirrorLetter;
  upper: string;
  wordHint: string;
  tip: string;
  arrowText: string;
}

const LETTER_META: Record<MirrorLetter, LetterMeta> = {
  b: {
    letter: 'b',
    upper: 'B',
    wordHint: 'BORG',
    tip: 'Tänk på BOLL framåt! Ryggen är rak till vänster och den runda magen pekar åt HÖGER (→), ovanpå skrivlinjen.',
    arrowText: 'Mage åt HÖGER →'
  },
  d: {
    letter: 'd',
    upper: 'D',
    wordHint: 'DRAKE',
    tip: 'Tänk på ordet "bed" (säng)! Först kommer b, sist kommer d: runda magen pekar åt VÄNSTER (←) och ryggen står rakt upp till höger.',
    arrowText: 'Mage åt VÄNSTER ←'
  },
  p: {
    letter: 'p',
    upper: 'P',
    wordHint: 'PORT',
    tip: 'Tänk på P som PEKAR framåt! Ryggen går rakt ner UNDER linjen till vänster och runda bollen sitter uppe åt HÖGER (→).',
    arrowText: 'Boll åt HÖGER → & ben ner'
  },
  j: {
    letter: 'j',
    upper: 'J',
    wordHint: 'JÄRN',
    tip: 'En liten prick uppe ovanför linjen, och kroken längst ner svänger åt VÄNSTER (←) som ett paraplyhandtag!',
    arrowText: 'Prick uppe & krok åt VÄNSTER ←'
  },
  g: {
    letter: 'g',
    upper: 'G',
    wordHint: 'GULD',
    tip: 'En rund boll på linjen och en svans som går ner UNDER linjen och svänger åt VÄNSTER (←)!',
    arrowText: 'Boll på linjen & svans åt VÄNSTER ←'
  }
};

const ALL_LETTERS: MirrorLetter[] = ['b', 'd', 'p', 'j', 'g'];

function letterPathSvg(letter: MirrorLetter): string {
  switch (letter) {
    case 'b':
      return '<line x1="34" y1="20" x2="34" y2="70" /><circle cx="50" cy="56" r="14" />';
    case 'd':
      return '<circle cx="50" cy="56" r="14" /><line x1="66" y1="20" x2="66" y2="70" />';
    case 'p':
      return '<line x1="34" y1="42" x2="34" y2="90" /><circle cx="50" cy="56" r="14" />';
    case 'j':
      return '<circle cx="55" cy="27" r="5.5" fill="currentColor" stroke="none" /><path d="M 55 42 L 55 78 Q 55 90 42 90 Q 34 90 31 84" />';
    case 'g':
      return '<circle cx="48" cy="56" r="14" /><path d="M 62 42 L 62 78 Q 62 90 48 90 Q 38 90 34 84" />';
  }
}

function orientTransform(orient: LetterOrient): string {
  if (orient === 'mirrorX') return 'transform="translate(100, 0) scale(-1, 1)"';
  if (orient === 'flipY') return 'transform="translate(0, 112) scale(1, -1)"';
  if (orient === 'rot180') return 'transform="translate(100, 112) scale(-1, -1)"';
  return '';
}

/**
 * Renders a crisp geometric Swedish school-style lowercase letter on subtle writing lines,
 * optionally mirrored or flipped, so it renders identically across iPad Safari and desktop.
 */
export function svgMirrorLetter(letter: MirrorLetter, orient: LetterOrient = 'normal', size = 76): string {
  const tr = orientTransform(orient);
  return `
    <svg viewBox="0 0 100 100" width="${size}" height="${size}" class="mirror-letter-svg" aria-hidden="true">
      <line x1="10" y1="20" x2="90" y2="20" stroke="rgba(212,175,106,0.16)" stroke-width="1.4" stroke-dasharray="3 4" />
      <line x1="10" y1="42" x2="90" y2="42" stroke="rgba(212,175,106,0.28)" stroke-width="1.5" stroke-dasharray="4 4" />
      <line x1="10" y1="70" x2="90" y2="70" stroke="rgba(245,158,11,0.52)" stroke-width="2" />
      <line x1="10" y1="90" x2="90" y2="90" stroke="rgba(212,175,106,0.16)" stroke-width="1.4" stroke-dasharray="3 4" />
      <g ${tr} fill="none" stroke="currentColor" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round">
        ${letterPathSvg(letter)}
      </g>
    </svg>
  `;
}

export function buildLetterTrickHint(letter: MirrorLetter): string {
  const m = LETTER_META[letter];
  return `
    <div class="runtavla-box anim-pop">
      <div class="runtavla-title">📖 Bokstavsknep för LILLA ${m.upper} (${m.arrowText})</div>
      <div class="runtavla-tip">💡 ${m.tip}</div>
    </div>
  `;
}

interface MirrorWordItem {
  letter: MirrorLetter;
  masked: string;
  clue: string;
  distractors: MirrorLetter[];
}

const MIRROR_WORDS: readonly MirrorWordItem[] = [
  { letter: 'b', masked: '___ O R G', clue: 'en stor fästning', distractors: ['d', 'p', 'g'] },
  { letter: 'b', masked: '___ L I X T', clue: 'röd magi från skyn', distractors: ['d', 'p', 'j'] },
  { letter: 'd', masked: '___ R A K E', clue: 'ett stort monster som flyger', distractors: ['b', 'p', 'g'] },
  { letter: 'd', masked: '___ I M M A', clue: 'tjock rök i träsket', distractors: ['b', 'p', 'j'] },
  { letter: 'p', masked: '___ O R T', clue: 'tung dörr in i borgen', distractors: ['b', 'd', 'g'] },
  { letter: 'p', masked: '___ I L', clue: 'skjuts med båge', distractors: ['b', 'd', 'j'] },
  { letter: 'j', masked: '___ Ä R N', clue: 'hård metall i rustning', distractors: ['g', 'd', 'b'] },
  { letter: 'j', masked: '___ A K T', clue: 'när man letar efter vildsvin', distractors: ['g', 'p', 'd'] },
  { letter: 'g', masked: '___ U L D', clue: 'blanka mynt i shopen', distractors: ['j', 'p', 'b'] },
  { letter: 'g', masked: '___ R O T T A', clue: 'där jätteslemmet bor', distractors: ['j', 'd', 'p'] }
];

export function generateMirrorLetterQuestion(usedPrompts: string[]): Question {
  const roll = randFloat();

  // Mode 1 (~55%): Which way does lowercase b / d / p / j / g face? (4 SVG orientations directly on buttons!)
  if (roll < 0.55) {
    const candidates = ALL_LETTERS.filter(l => !usedPrompts.includes(`mirror:orient:${l}`));
    const letter = pickOne(candidates.length ? candidates : ALL_LETTERS);
    usedPrompts.push(`mirror:orient:${letter}`);
    const m = LETTER_META[letter];

    const opts: Array<{ id: string; orient: LetterOrient }> = [
      { id: `Rättvänd lilla ${m.upper}`, orient: 'normal' },
      { id: `Spegelvänd ${m.upper}`, orient: 'mirrorX' },
      { id: `Upp-och-ner ${m.upper}`, orient: 'flipY' },
      { id: `Vänd ${m.upper}`, orient: 'rot180' }
    ];
    const shuffled = shuffle(opts);
    const choiceHtml: Record<string, string> = {};
    for (const o of shuffled) {
      choiceHtml[o.id] = svgMirrorLetter(letter, o.orient, 78);
    }

    return {
      subject: 'svenska',
      topic: 'Spegelbokstäver',
      prompt: `Vilken runa visar LILLA ${m.upper} (som i ${m.wordHint}) åt rätt håll?`,
      choices: shuffled.map(o => o.id),
      choiceHtml,
      answer: `Rättvänd lilla ${m.upper}`,
      hintHtml: buildLetterTrickHint(letter)
    };
  }

  // Mode 2 (~25%): Identify the glowing lowercase letter on the runestone!
  if (roll < 0.8) {
    const candidates = ALL_LETTERS.filter(l => !usedPrompts.includes(`mirror:id:${l}`));
    const letter = pickOne(candidates.length ? candidates : ALL_LETTERS);
    usedPrompts.push(`mirror:id:${letter}`);
    const m = LETTER_META[letter];
    const others = shuffle(ALL_LETTERS.filter(l => l !== letter)).slice(0, 3);
    const choices = shuffle([letter, ...others]).map(l => `Lilla ${LETTER_META[l].upper}`);

    return {
      subject: 'svenska',
      topic: 'Spegelbokstäver',
      prompt: 'Vilken bokstav lyser på runstenen?',
      visualHtml: `<div class="mirror-hero-card">${svgMirrorLetter(letter, 'normal', 106)}</div>`,
      choices,
      answer: `Lilla ${m.upper}`,
      hintHtml: buildLetterTrickHint(letter)
    };
  }

  // Mode 3 (~20%): Pick the right starting lowercase SVG letter for a word (no lowercase leak in prompt!)
  const freshWords = MIRROR_WORDS.filter(w => !usedPrompts.includes(`mirror:word:${w.masked}`));
  const item = pickOne(freshWords.length ? freshWords : MIRROR_WORDS);
  usedPrompts.push(`mirror:word:${item.masked}`);
  const letters = shuffle([item.letter, ...item.distractors]);
  const choiceHtml: Record<string, string> = {};
  for (const l of letters) {
    choiceHtml[`Lilla ${LETTER_META[l].upper}`] = svgMirrorLetter(l, 'normal', 76);
  }

  return {
    subject: 'svenska',
    topic: 'Spegelbokstäver',
    prompt: `Vilken bokstav fattas först?   ${item.masked}  (${item.clue})`,
    choices: letters.map(l => `Lilla ${LETTER_META[l].upper}`),
    choiceHtml,
    answer: `Lilla ${LETTER_META[item.letter].upper}`,
    hintHtml: buildLetterTrickHint(item.letter)
  };
}

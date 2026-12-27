import type { Question } from '../types';
import { pickOne, randFloat, shuffle } from './rng';

export type MirrorLetter = 'b' | 'd' | 'p' | 'j' | 'g';
type LetterOrient = 'normal' | 'mirrorX' | 'flipY' | 'rot180' | 'rot90' | 'rot270';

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
    tip: 'Pricken sitter rakt ovanför, och kroken längst ner svänger åt VÄNSTER (←) som ett paraplyhandtag!',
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
  if (orient === 'rot90') return 'transform="rotate(90 50 56)"';
  if (orient === 'rot270') return 'transform="rotate(-90 50 56)"';
  return '';
}

/**
 * Renders a crisp geometric Swedish school-style lowercase letter on subtle writing lines,
 * optionally mirrored or rotated, so it renders identically across iPad Safari and desktop.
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

/**
 * Renders a short Swedish word where only the starting lowercase letter is drawn geometrically
 * with the requested orientation (normal, mirrored, flipped, or rotated 90 degrees).
 */
export function svgMirrorWord(letter: MirrorLetter, restLower: string, orient: LetterOrient = 'normal'): string {
  const tr = orientTransform(orient);
  const textX = letter === 'j' ? 76 : 80;
  return `
    <svg viewBox="0 0 220 100" width="142" height="65" class="mirror-letter-svg" aria-hidden="true">
      <line x1="8" y1="20" x2="212" y2="20" stroke="rgba(212,175,106,0.16)" stroke-width="1.4" stroke-dasharray="3 4" />
      <line x1="8" y1="42" x2="212" y2="42" stroke="rgba(212,175,106,0.28)" stroke-width="1.5" stroke-dasharray="4 4" />
      <line x1="8" y1="70" x2="212" y2="70" stroke="rgba(245,158,11,0.52)" stroke-width="2" />
      <line x1="8" y1="90" x2="212" y2="90" stroke="rgba(212,175,106,0.16)" stroke-width="1.4" stroke-dasharray="3 4" />
      <g ${tr} fill="none" stroke="currentColor" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round">
        ${letterPathSvg(letter)}
      </g>
      <text x="${textX}" y="70" font-family="'Atkinson Hyperlegible Next', sans-serif" font-size="45" font-weight="700" fill="currentColor" opacity="0.92">${restLower}</text>
    </svg>
  `;
}

export function buildLetterTrickHint(letter: MirrorLetter): string {
  const m = LETTER_META[letter];
  return `
    <div class="runtavla-box anim-pop">
      <div class="runtavla-title">Bokstavsknep för LILLA ${m.upper} (${m.arrowText})</div>
      <div class="runtavla-tip">${m.tip}</div>
    </div>
  `;
}

interface MirrorWordItem {
  letter: MirrorLetter;
  upperWord: string;
  restLower: string;
  masked: string;
  clue: string;
}

const MIRROR_WORDS: readonly MirrorWordItem[] = [
  { letter: 'b', upperWord: 'BORG', restLower: 'org', masked: '___ O R G', clue: 'en stor fästning' },
  { letter: 'b', upperWord: 'BLIXT', restLower: 'lixt', masked: '___ L I X T', clue: 'röd magi från skyn' },
  { letter: 'b', upperWord: 'BRO', restLower: 'ro', masked: '___ R O', clue: 'går över bäcken' },
  { letter: 'd', upperWord: 'DRAKE', restLower: 'rake', masked: '___ R A K E', clue: 'ett stort monster som flyger' },
  { letter: 'd', upperWord: 'DIMMA', restLower: 'imma', masked: '___ I M M A', clue: 'tjock rök i träsket' },
  { letter: 'p', upperWord: 'PORT', restLower: 'ort', masked: '___ O R T', clue: 'tung dörr in i borgen' },
  { letter: 'p', upperWord: 'PIL', restLower: 'il', masked: '___ I L', clue: 'skjuts med båge' },
  { letter: 'j', upperWord: 'JÄRN', restLower: 'ärn', masked: '___ Ä R N', clue: 'hård metall i rustning' },
  { letter: 'j', upperWord: 'JAKT', restLower: 'akt', masked: '___ A K T', clue: 'när man letar efter vildsvin' },
  { letter: 'j', upperWord: 'JÄTTE', restLower: 'ätte', masked: '___ Ä T T E', clue: 'en enorm varelse' },
  { letter: 'g', upperWord: 'GULD', restLower: 'uld', masked: '___ U L D', clue: 'blanka mynt i shopen' },
  { letter: 'g', upperWord: 'GROTTA', restLower: 'rotta', masked: '___ R O T T A', clue: 'där jätteslemmet bor' },
  { letter: 'g', upperWord: 'GIFT', restLower: 'ift', masked: '___ I F T', clue: 'grönt slem som svider' }
];

const EXTRA_WRONG_ORIENTS: readonly LetterOrient[] = ['flipY', 'rot180', 'rot90', 'rot270'];

const ORIENT_LABEL: Record<LetterOrient, string> = {
  normal: 'Rättvänd',
  mirrorX: 'Spegelvänd',
  flipY: 'Upp-och-ner',
  rot180: 'Vänd 180 grader',
  rot90: 'Roterad åt höger',
  rot270: 'Roterad åt vänster'
};

export function generateMirrorLetterQuestion(usedPrompts: string[]): Question {
  const roll = randFloat();

  // Mode 1 (~45%): Pure direction & rotation check on b / d / p / j / g
  // Always includes normal + mirrorX (the classic mirror mistake) + 2 random flips/90-degree rotations!
  if (roll < 0.45) {
    const candidates = ALL_LETTERS.filter(l => !usedPrompts.includes(`mirror:orient:${l}`));
    const letter = pickOne(candidates.length ? candidates : ALL_LETTERS);
    usedPrompts.push(`mirror:orient:${letter}`);
    const m = LETTER_META[letter];

    const extraTwo = shuffle(EXTRA_WRONG_ORIENTS).slice(0, 2);
    const orients: LetterOrient[] = shuffle(['normal', 'mirrorX', extraTwo[0], extraTwo[1]]);
    const choiceHtml: Record<string, string> = {};
    const choices = orients.map(orient => {
      const label = `${ORIENT_LABEL[orient]} lilla ${m.upper}`;
      choiceHtml[label] = svgMirrorLetter(letter, orient, 78);
      return label;
    });

    return {
      subject: 'svenska',
      topic: 'Spegelbokstäver',
      prompt: `Vilken runa visar LILLA ${m.upper} (som i ${m.wordHint}) åt rätt håll?`,
      choices,
      choiceHtml,
      answer: `${ORIENT_LABEL.normal} lilla ${m.upper}`,
      hintHtml: buildLetterTrickHint(letter)
    };
  }

  // Mode 2 (~35%): Real word with mirrored/rotated starting letter ("Vilken runa stavar ordet JÄRN åt rätt håll?")
  if (roll < 0.8) {
    const freshWords = MIRROR_WORDS.filter(w => !usedPrompts.includes(`mirror:fullword:${w.upperWord}`));
    const item = pickOne(freshWords.length ? freshWords : MIRROR_WORDS);
    usedPrompts.push(`mirror:fullword:${item.upperWord}`);
    const m = LETTER_META[item.letter];

    const extraTwo = shuffle(EXTRA_WRONG_ORIENTS).slice(0, 2);
    const orients: LetterOrient[] = shuffle(['normal', 'mirrorX', extraTwo[0], extraTwo[1]]);
    const choiceHtml: Record<string, string> = {};
    const choices = orients.map(orient => {
      const label = `${ORIENT_LABEL[orient]} ${item.upperWord}`;
      choiceHtml[label] = svgMirrorWord(item.letter, item.restLower, orient);
      return label;
    });

    return {
      subject: 'svenska',
      topic: 'Spegelbokstäver',
      prompt: `Vilken runa skriver ordet ${item.upperWord} med LILLA ${m.upper} åt rätt håll?`,
      choices,
      choiceHtml,
      answer: `${ORIENT_LABEL.normal} ${item.upperWord}`,
      hintHtml: buildLetterTrickHint(item.letter)
    };
  }

  // Mode 3 (~20%): Mirror-trap starting letter!
  // For b/d/p words -> choices are ALL 4 mirror twins (b, d, p, mirrored-p).
  // For j/g words -> choices are normal j, mirrored j, normal g, mirrored g!
  const freshWords = MIRROR_WORDS.filter(w => !usedPrompts.includes(`mirror:trap:${w.masked}`));
  const item = pickOne(freshWords.length ? freshWords : MIRROR_WORDS);
  usedPrompts.push(`mirror:trap:${item.masked}`);
  const m = LETTER_META[item.letter];

  const trapOptions: Array<{ label: string; letter: MirrorLetter; orient: LetterOrient }> =
    item.letter === 'j' || item.letter === 'g'
      ? [
          { label: 'Rättvänd lilla J', letter: 'j', orient: 'normal' },
          { label: 'Spegelvänd lilla J', letter: 'j', orient: 'mirrorX' },
          { label: 'Rättvänd lilla G', letter: 'g', orient: 'normal' },
          { label: 'Spegelvänd lilla G', letter: 'g', orient: 'mirrorX' }
        ]
      : [
          { label: 'Rättvänd lilla B', letter: 'b', orient: 'normal' },
          { label: 'Rättvänd lilla D', letter: 'd', orient: 'normal' },
          { label: 'Rättvänd lilla P', letter: 'p', orient: 'normal' },
          { label: 'Spegelvänd lilla P', letter: 'p', orient: 'mirrorX' }
        ];

  const shuffled = shuffle(trapOptions);
  const choiceHtml: Record<string, string> = {};
  for (const o of shuffled) {
    choiceHtml[o.label] = svgMirrorLetter(o.letter, o.orient, 76);
  }

  return {
    subject: 'svenska',
    topic: 'Spegelbokstäver',
    prompt: `Vilken bokstav åt RÄTT håll fattas först?   ${item.masked}  (${item.clue})`,
    choices: shuffled.map(o => o.label),
    choiceHtml,
    answer: `Rättvänd lilla ${m.upper}`,
    hintHtml: buildLetterTrickHint(item.letter)
  };
}

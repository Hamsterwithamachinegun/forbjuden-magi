import type { AdultSettings, Difficulty, GameState, Question, Subject } from '../types';
import { generateMathQuestion } from './math';
import { randFloat, shuffle } from './rng';
import { generateSwedishQuestion } from './swedish';

export function hasMath(s: AdultSettings): boolean {
  return (
    s.mathTenFriends ||
    s.mathAdd20 ||
    s.mathAdd100 ||
    s.mathMul5 ||
    s.mathMul10 ||
    s.mathClockDouble ||
    s.mathClockTenTwenty ||
    s.mathClockFive
  );
}

export function hasSwedish(s: AdultSettings): boolean {
  return s.svReading || s.svSpelling || s.svOpposites || s.svMirrorLetters;
}

export function nextQuestion(
  state: GameState,
  preferredSubject: Subject | 'mix' = 'matte',
  difficulty: Difficulty = 'normal',
  allowStory = true
): Question {
  // Adaptive review queue (~28% chance to revisit a missed question)
  if (state.reviewQueue.length > 0 && randFloat() < 0.28) {
    const idx = state.reviewQueue.findIndex(
      q =>
        (q.subject === 'matte' && hasMath(state.settings)) ||
        (q.subject === 'svenska' && hasSwedish(state.settings))
    );
    if (idx !== -1) {
      const item = state.reviewQueue.splice(idx, 1)[0];
      return { ...item, choices: shuffle(item.choices), isReview: true };
    }
  }

  const m = hasMath(state.settings);
  const sv = hasSwedish(state.settings);

  let chosen: Subject;
  if (preferredSubject === 'mix') {
    if (m && sv) chosen = randFloat() < 0.55 ? 'matte' : 'svenska';
    else chosen = m ? 'matte' : 'svenska';
  } else if (preferredSubject === 'matte') {
    chosen = m ? 'matte' : 'svenska';
  } else {
    chosen = sv ? 'svenska' : 'matte';
  }

  return chosen === 'svenska'
    ? generateSwedishQuestion(state.settings, state.usedSvPrompts, state.zone)
    : generateMathQuestion(state.settings, difficulty, allowStory, state.recentMathKeys, state.zone);
}

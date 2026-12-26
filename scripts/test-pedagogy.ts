import { nextQuestion } from '../src/pedagogy/engine';
import { SV_OPPOSITES, SV_READING, SV_SPELLING } from '../src/pedagogy/swedish';
import { createInitialState } from '../src/game/state';

const st = createInitialState();
st.settings = {
  mathAdd20: true,
  mathAdd100: true,
  mathMul5: true,
  mathMul10: true,
  mathClockDouble: true,
  mathStories: true,
  svReading: true,
  svSpelling: true,
  svOpposites: true,
  bossTimer: true,
  autoRead: false,
  sound: false
};

const topics: Record<string, number> = {};
let storyCount = 0;
let clockCount = 0;

for (let i = 0; i < 200; i++) {
  const q = nextQuestion(st, i % 2 === 0 ? 'matte' : 'svenska', (['easy', 'normal', 'hard'] as const)[i % 3], true);
  if (q.choices.length !== 4) throw new Error(`Expected 4 choices, got ${q.choices.length}: ${q.prompt}`);
  if (new Set(q.choices).size !== 4) throw new Error(`Duplicate choices in: ${q.prompt}`);
  if (!q.choices.includes(q.answer)) throw new Error(`Answer missing from choices: ${q.prompt}`);
  topics[q.topic] = (topics[q.topic] || 0) + 1;
  if (q.subject === 'matte' && q.prompt.length > 35) storyCount++;
  if (q.visualHtml?.includes('<svg')) clockCount++;
}

for (let i = 0; i < 40; i++) {
  const q = nextQuestion(st, 'matte', 'easy', false);
  if (q.prompt.length > 35) throw new Error(`Charge-up question too long: ${q.prompt}`);
}

console.log('Pedagogy test PASSED (240 questions verified)!');
console.log('Topics:', topics);
console.log(`Story math: ${storyCount}, Clocks: ${clockCount}, Swedish bank: ${SV_READING.length + SV_SPELLING.length + SV_OPPOSITES.length}`);

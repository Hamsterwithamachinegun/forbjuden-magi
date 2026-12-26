import { createZone1Map } from '../src/game/map';
import { STARTER_DECK } from '../src/game/data';
import {
  createInitialState,
  createPlayerProfile,
  deletePlayerProfile,
  getActiveProfile,
  loadProfileIntoState,
  loadProfiles,
  persistProfileState
} from '../src/game/state';
import { nextQuestion } from '../src/pedagogy/engine';
import { SV_OPPOSITES, SV_READING, SV_SPELLING } from '../src/pedagogy/swedish';

// Minimal localStorage stub for Node verification
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
  clear: () => { store.clear(); },
  key: (i: number) => Array.from(store.keys())[i] ?? null,
  get length() { return store.size; }
};

// 1. Test multi-profile save/restore/delete
const p1 = createPlayerProfile('Alvin');
const p2 = createPlayerProfile('Leo');
if (loadProfiles().length !== 2) throw new Error('Expected 2 saved profiles');

const runState = createInitialState();
runState.hero.runes = 3;
runState.hero.gold = 42;
runState.hero.deck = STARTER_DECK.map(c => ({ ...c }));
runState.map = createZone1Map();
persistProfileState(p1.id, runState, { saveActiveRun: true });

const reloadedP1 = loadProfiles().find(p => p.id === p1.id)!;
if (!reloadedP1.activeRun || reloadedP1.activeRun.hero.runes !== 3 || reloadedP1.activeRun.hero.gold !== 42) {
  throw new Error('Saved run did not round-trip!');
}

const restored = createInitialState();
loadProfileIntoState(restored, reloadedP1, true);
if (restored.screen !== 'map' || restored.hero.gold !== 42 || restored.map.length !== 4) {
  throw new Error('loadProfileIntoState failed to restore active run!');
}

deletePlayerProfile(p2.id);
if (loadProfiles().length !== 1 || getActiveProfile()?.id !== p1.id) {
  throw new Error('deletePlayerProfile did not switch active profile cleanly!');
}

// 2. Test pedagogy engine across all 14 topics (240 questions)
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

console.log('Profiles + Pedagogy test PASSED (240 questions + multi-profile save/load verified)!');
console.log('Topics:', topics);
console.log(`Story math: ${storyCount}, Clocks: ${clockCount}, Swedish bank: ${SV_READING.length + SV_SPELLING.length + SV_OPPOSITES.length}`);

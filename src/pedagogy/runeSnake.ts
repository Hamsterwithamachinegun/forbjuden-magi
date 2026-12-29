import type { AdultSettings, RuneSnakeMode, RuneSnakePuzzle, ZoneId } from '../types';
import { pickOne, randFloat, randInt, shuffle } from './rng';

const GRID_SIZE = 4;
const DIRS: readonly [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1]
];

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE;
}

function keyOf(r: number, c: number): string {
  return `${r},${c}`;
}

/**
 * Generates an induced (non-touching) simple orthogonal path of exact length `targetLen`
 * inside a 4x4 grid. Because non-consecutive path cells never touch orthogonally,
 * the puzzle is guaranteed to have zero accidental shortcuts or fake dead-ends.
 */
function buildInducedPath(targetLen: number): { r: number; c: number }[] {
  for (let tries = 0; tries < 80; tries++) {
    const startR = randInt(0, GRID_SIZE - 1);
    const startC = randInt(0, GRID_SIZE - 1);
    const path: { r: number; c: number }[] = [{ r: startR, c: startC }];
    const visited = new Set<string>([keyOf(startR, startC)]);

    const dfs = (): boolean => {
      if (path.length === targetLen) return true;
      const cur = path[path.length - 1];
      const dirs = shuffle([...DIRS]);
      for (const [dr, dc] of dirs) {
        const nr = cur.r + dr;
        const nc = cur.c + dc;
        if (!inBounds(nr, nc)) continue;
        const nk = keyOf(nr, nc);
        if (visited.has(nk)) continue;

        // Induced constraint: (nr, nc) must NOT touch any earlier path cell besides `cur`
        let touchesEarlier = false;
        for (let i = 0; i < path.length - 1; i++) {
          if (Math.abs(path[i].r - nr) + Math.abs(path[i].c - nc) === 1) {
            touchesEarlier = true;
            break;
          }
        }
        if (touchesEarlier) continue;

        path.push({ r: nr, c: nc });
        visited.add(nk);
        if (dfs()) return true;
        path.pop();
        visited.delete(nk);
      }
      return false;
    };

    if (dfs()) return path;
  }

  // Deterministic fallback induced path of length 6
  return [
    { r: 0, c: 0 },
    { r: 0, c: 1 },
    { r: 0, c: 2 },
    { r: 0, c: 3 },
    { r: 1, c: 3 },
    { r: 2, c: 3 }
  ];
}

function pickStepForSettings(settings: AdultSettings, zone: ZoneId): number {
  if (settings.mathAdd100 || settings.mathMul10 || zone >= 3) {
    return pickOne([3, 4, 5, 6, 10]);
  }
  if (settings.mathMul5 || zone === 2) {
    return pickOne([2, 3, 4, 5, 10]);
  }
  return pickOne([2, 3, 5, 10]);
}

function buildStepAddPuzzle(settings: AdultSettings, zone: ZoneId): RuneSnakePuzzle {
  const pathLen = zone >= 3 ? 7 : 6;
  const path = buildInducedPath(pathLen);
  const step = pickStepForSettings(settings, zone);
  const maxStart = settings.mathAdd100 || zone >= 3 ? 42 : step === 10 ? 25 : 18;
  const minStart = step === 10 ? 4 : 2;
  const startVal = randInt(minStart, maxStart);

  const grid: number[][] = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  const pathIndex = new Map<string, number>();

  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    grid[p.r][p.c] = startVal + i * step;
    pathIndex.set(keyOf(p.r, p.c), i);
  }

  // Fill off-path cells with tempting decoys that NEVER equal the next required value
  // of any orthogonally adjacent path cell!
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (pathIndex.has(keyOf(r, c))) continue;
      const forbidden = new Set<number>();
      const nearVals: number[] = [];

      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const idx = pathIndex.get(keyOf(nr, nc));
        if (idx !== undefined) {
          const curV = startVal + idx * step;
          nearVals.push(curV);
          forbidden.add(curV + step);
          forbidden.add(curV);
        }
      }

      const anchor = nearVals.length ? pickOne(nearVals) : startVal + randInt(1, pathLen - 1) * step;
      const offsets = shuffle([1, -1, 2, -2, step - 1, step + 1, -step, step + 2, 3, -3]);
      let chosen = anchor + 1;
      for (const d of offsets) {
        const cand = anchor + d;
        if (cand >= 1 && !forbidden.has(cand)) {
          chosen = cand;
          break;
        }
      }
      while (forbidden.has(chosen) || chosen < 1) chosen++;
      grid[r][c] = chosen;
    }
  }

  return {
    mode: 'step_add',
    step,
    grid,
    path,
    progress: 0,
    attemptsLeft: 3,
    maxAttempts: 3,
    mistakes: 0,
    wrongCell: null,
    ruleTitle: `Run-ormen: Öka med +${step}!`,
    ruleDesc: `Väck runlåset! Klicka på nästa grannruna (upp, ner, höger eller vänster) som är +${step} större, ända till guldsigillet!`,
    topic: `Run-ormen (+${step})`,
    startedAt: Date.now(),
    showHint: false
  };
}

function buildGreaterThanPuzzle(settings: AdultSettings, zone: ZoneId): RuneSnakePuzzle {
  const pathLen = zone >= 3 ? 7 : 6;
  const path = buildInducedPath(pathLen);
  const higherRange = settings.mathAdd100 || zone >= 3;

  // Start high enough so off-path neighbors can always safely be strictly smaller (>= 1)
  const pathVals: number[] = [];
  let cur = higherRange ? randInt(18, 34) : randInt(12, 22);
  pathVals.push(cur);
  for (let i = 1; i < path.length; i++) {
    cur += higherRange ? randInt(4, 11) : randInt(3, 8);
    pathVals.push(cur);
  }

  const grid: number[][] = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  const pathIndex = new Map<string, number>();

  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    grid[p.r][p.c] = pathVals[i];
    pathIndex.set(keyOf(p.r, p.c), i);
  }

  // Every off-path cell touching any path cell is strictly smaller than the SMALLEST
  // adjacent path cell! That guarantees 100% unique strictly-greater next step at every tile.
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (pathIndex.has(keyOf(r, c))) continue;
      let minAdjPathVal = Infinity;
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const idx = pathIndex.get(keyOf(nr, nc));
        if (idx !== undefined && pathVals[idx] < minAdjPathVal) {
          minAdjPathVal = pathVals[idx];
        }
      }
      if (minAdjPathVal < Infinity) {
        const maxDecoy = Math.max(1, minAdjPathVal - 1);
        const minDecoy = Math.max(1, minAdjPathVal - 9);
        grid[r][c] = randInt(minDecoy, maxDecoy);
      } else {
        grid[r][c] = randInt(Math.max(1, pathVals[0] - 8), pathVals[pathVals.length - 1] - 2);
      }
    }
  }

  return {
    mode: 'greater',
    grid,
    path,
    progress: 0,
    attemptsLeft: 3,
    maxAttempts: 3,
    mistakes: 0,
    wrongCell: null,
    ruleTitle: 'Run-ormen: Följ större tal (>)',
    ruleDesc: 'Väck runlåset! Klicka alltid på en grannruna (upp, ner, höger eller vänster) med ett STÖRRE tal ända fram till guldsigillet!',
    topic: 'Run-ormen (Större >)',
    startedAt: Date.now(),
    showHint: false
  };
}

export function generateRuneSnakePuzzle(
  settings: AdultSettings,
  zone: ZoneId,
  forceMode?: RuneSnakeMode
): RuneSnakePuzzle {
  const mode: RuneSnakeMode = forceMode ?? (randFloat() < 0.55 ? 'step_add' : 'greater');
  return mode === 'step_add' ? buildStepAddPuzzle(settings, zone) : buildGreaterThanPuzzle(settings, zone);
}

export function buildRuneSnakeHint(puzzle: RuneSnakePuzzle): string {
  const head = puzzle.path[puzzle.progress];
  const curVal = puzzle.grid[head.r][head.c];
  if (puzzle.mode === 'step_add' && puzzle.step) {
    return `Du står på <strong>${curVal}</strong>. Räkna <strong>${curVal} + ${puzzle.step}</strong> och klicka på det talet precis bredvid (upp, ner, höger eller vänster)!`;
  }
  return `Du står på <strong>${curVal}</strong>. Titta på rutorna precis bredvid (upp, ner, höger eller vänster) och klicka på den enda rutan som är <strong>STÖRRE än ${curVal}</strong>!`;
}

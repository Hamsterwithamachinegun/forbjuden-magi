import type { Card, GameState, MapTile, TileType, ZoneId } from '../types';
import { randInt, shuffle } from '../pedagogy/rng';
import { getBossTemplates, getEnemyTemplates } from './data';

export function createZoneMap(zone: ZoneId = 1): MapTile[][] {
  const enemies = getEnemyTemplates(zone);
  const bosses = getBossTemplates(zone);
  const pool: TileType[] = [
    'enemy', 'enemy', 'enemy', 'enemy', 'enemy', 'enemy',
    'trap', 'trap',
    'chest', 'chest',
    'choice', 'choice',
    'shop', 'shop'
  ];
  const shuffled = shuffle(pool);
  const grid: MapTile[][] = [];
  let pIdx = 0;

  for (let r = 0; r < 4; r++) {
    const row: MapTile[] = [];
    for (let c = 0; c < 4; c++) {
      let type: TileType;
      if (r === 0 && c === 0) type = 'camp';
      else if (r === 3 && c === 3) type = 'boss';
      else type = shuffled[pIdx++];

      row.push({
        r,
        c,
        type,
        cleared: type === 'camp',
        visited: type === 'camp',
        enemyIdx:
          type === 'enemy'
            ? randInt(0, enemies.length - 1)
            : type === 'boss'
              ? randInt(0, bosses.length - 1)
              : 0
      });
    }
    grid.push(row);
  }
  return grid;
}

export function createZone1Map(): MapTile[][] {
  return createZoneMap(1);
}

export function isAdjacent(r1: number, c1: number, r2: number, c2: number): boolean {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

export function isTileRevealed(map: MapTile[][], tile: MapTile): boolean {
  if (tile.visited || tile.cleared || tile.type === 'boss') return true;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (map[r][c].visited && isAdjacent(r, c, tile.r, tile.c)) {
        return true;
      }
    }
  }
  return false;
}

export function canStepTo(state: GameState, tile: MapTile): boolean {
  if (tile.type === 'boss') return true;
  if (tile.r === state.hero.pos.r && tile.c === state.hero.pos.c) {
    return tile.type === 'shop' || tile.type === 'camp';
  }
  if (tile.visited) return true;
  return isTileRevealed(state.map, tile);
}

export function drawHand(deck: readonly Card[], count = 3): Card[] {
  const shuffled = shuffle(deck);
  const attacks = shuffled.filter(c => c.type === 'attack');
  const defends = shuffled.filter(c => c.type !== 'attack');
  const hand: Card[] = [];
  if (attacks.length) hand.push(attacks.shift()!);
  if (defends.length) hand.push(defends.shift()!);
  const rest = shuffle([...attacks, ...defends]);
  while (hand.length < count && rest.length) hand.push(rest.shift()!);
  return hand;
}

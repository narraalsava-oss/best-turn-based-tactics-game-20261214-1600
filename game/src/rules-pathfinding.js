// rules-pathfinding.js — Dijkstra move fields and paths over canyon terrain costs.
import { W, H, key, terrainAt, unitAt, isWagonTile } from './state.js';
import { TERRAIN } from './data-maps.js';

export function passable(x, y, self) {
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  if (TERRAIN[terrainAt(x, y)].blocked) return false;
  if (isWagonTile(x, y)) return false;
  const u = unitAt(x, y);
  if (u && u !== self) return u.kind === (self && self.kind); // may pass through allies, not stop
  return true;
}
export function canStop(x, y, self) {
  if (!passable(x, y, self)) return false;
  const u = unitAt(x, y);
  return !u || u === self;
}
/** Map key -> {x,y,cost,from} for every tile reachable within `budget` move points. */
export function moveField(unit, budget) {
  const start = key(unit.x, unit.y);
  const seen = new Map([[start, { x: unit.x, y: unit.y, cost: 0, from: null }]]);
  const queue = [seen.get(start)];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (!passable(x, y, unit)) continue;
      const cost = cur.cost + TERRAIN[terrainAt(x, y)].cost;
      if (cost > budget) continue;
      const k = key(x, y);
      if (!seen.has(k) || seen.get(k).cost > cost) {
        const node = { x, y, cost, from: key(cur.x, cur.y) };
        seen.set(k, node); queue.push(node);
      }
    }
  }
  for (const [k, n] of [...seen]) if (!canStop(n.x, n.y, unit)) seen.delete(k);
  return seen;
}
export function pathTo(field, x, y) {
  const path = []; let k = key(x, y);
  while (k && field.has(k)) { const n = field.get(k); path.unshift({ x: n.x, y: n.y }); k = n.from; }
  return path;
}
/** Tiles a unit could attack from its current tile (for range rings). */
export function attackTiles(unit) {
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
    if (d >= unit.minR && d <= unit.maxR) out.push({ x, y });
  }
  return out;
}
export function inRange(a, b, minR, maxR) {
  // nearest tile-to-tile distance (either unit may be the 2×2 boss)
  let best = 99;
  for (let ax = a.x; ax < a.x + (a.w || 1); ax++) for (let ay = a.y; ay < a.y + (a.h || 1); ay++)
    for (let x = b.x; x < b.x + (b.w || 1); x++) for (let y = b.y; y < b.y + (b.h || 1); y++)
      best = Math.min(best, Math.abs(x - ax) + Math.abs(y - ay));
  return best >= minR && best <= maxR;
}
export function nearestDist(a, b) {
  let best = 99;
  for (let x = b.x; x < b.x + (b.w || 1); x++) for (let y = b.y; y < b.y + (b.h || 1); y++)
    best = Math.min(best, Math.abs(x - a.x) + Math.abs(y - a.y));
  return best;
}

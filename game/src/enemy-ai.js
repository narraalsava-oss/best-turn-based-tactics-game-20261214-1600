// enemy-ai.js — raider planning: every intent is telegraphed, then resolved exactly as shown.
import { S, terrainAt, aliveHeroes, aliveFoes, key } from './state.js';
import { TERRAIN } from './data-maps.js';
import { moveField, nearestDist } from './rules-pathfinding.js';
import { aegisReduction } from './rules-combat.js';

function targets() {
  const list = aliveHeroes().map(u => ({ unit: u, x: u.x, y: u.y, wagon: false }));
  if (S.wagon && S.wagon.hp > 0) list.push({ unit: null, x: S.wagon.x + 1, y: S.wagon.y, wagon: true });
  return list;
}
function dmgAgainst(foe, t) {
  if (t.wagon) return foe.atk;
  return Math.max(1, foe.atk - (t.unit.armor || 0) - aegisReduction(t.unit));
}
function bossDestOk(foe, x, y, reserved) {
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) {
    const tx = x + dx, ty = y + dy;
    if (tx < 0 || ty < 0 || tx > 11 || ty > 8) return false;
    if (TERRAIN[terrainAt(tx, ty)].blocked) return false;
    if (reserved.has(key(tx, ty))) return false;
    const occ = [...S.heroes, ...S.foes].find(u => !u.dead && u !== foe && tx >= u.x && tx < u.x + (u.w || 1) && ty >= u.y && ty < u.y + (u.h || 1));
    if (occ) return false;
    if (S.wagon && ty === S.wagon.y && (tx === S.wagon.x || tx === S.wagon.x + 1)) return false;
  }
  return true;
}
function planWarlord(foe, reserved) {
  const ts = targets();
  if (S.turn % 2 === 0) { // slam the densest hero tile
    let best = null;
    for (const t of ts) {
      const hits = ts.filter(o => Math.abs(o.x - t.x) <= 1 && Math.abs(o.y - t.y) <= 1).length;
      if (!best || hits > best.hits) best = { t, hits };
    }
    const tiles = [];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) tiles.push({ x: best.t.x + dx, y: best.t.y + dy });
    return { foe, type: 'slam', dest: { x: foe.x, y: foe.y }, target: { x: best.t.x, y: best.t.y, wagon: best.t.wagon, unit: best.t.unit }, dmg: foe.atk, tiles, label: 'WARLORD SLAM' };
  }
  // charge: a straight telegraphed line toward the wagon row
  const dir = S.wagon && foe.x > S.wagon.x ? -1 : 1;
  const row = foe.y; // top row of the beast; line covers both rows
  const tiles = [];
  for (let i = 1; i <= 5; i++) { const x = dir < 0 ? foe.x - i : foe.x + 1 + i; if (x < 0 || x > 11) break; tiles.push({ x, y: row }, { x, y: row + 1 }); }
  let endX = foe.x;
  for (let step = 0; step < 4; step++) { const nx = endX + dir; if (bossDestOk(foe, nx, foe.y, reserved)) endX = nx; else break; }
  return { foe, type: 'charge', dest: { x: endX, y: foe.y }, target: { x: tiles.length ? tiles[tiles.length - 1].x : foe.x, y: row, wagon: false, unit: null }, dmg: foe.atk, tiles, label: 'WAR-BEAST CHARGE' };
}
function planFoe(foe, reserved) {
  if (foe.boss) return planWarlord(foe, reserved);
  const ts = targets();
  const field = moveField(foe, foe.move);
  const dests = [...field.values()].filter(d => !reserved.has(key(d.x, d.y)) || (d.x === foe.x && d.y === foe.y));
  // shaman mends a wounded raider first
  if (foe.id === 'shaman') {
    const hurt = aliveFoes().filter(f => f !== foe && f.hp < f.maxHp * 0.55).sort((a, b) => a.hp - b.hp)[0];
    if (hurt) for (const d of dests) {
      const dd = Math.abs(d.x - hurt.x) + Math.abs(d.y - hurt.y);
      if (dd >= 1 && dd <= 4) return { foe, type: 'heal', dest: { x: d.x, y: d.y }, target: { x: hurt.x, y: hurt.y, unit: hurt, wagon: false }, dmg: -10, label: 'MEND +10' };
    }
  }
  let best = null;
  for (const d of dests) for (const t of ts) {
    const dd = Math.abs(d.x - t.x) + Math.abs(d.y - t.y);
    const isSlam = foe.id === 'brute' && dd <= 1;
    if (!isSlam && (dd < foe.minR || dd > foe.maxR)) continue;
    let dmg = dmgAgainst(foe, t);
    if (foe.id === 'stalker' && t.unit && d.x < t.x) dmg += 4; // flank from behind the line
    let score = dmg * 2 + (t.wagon ? 7 : 0) + (t.unit && dmg >= t.unit.hp ? 30 : 0) - d.cost * 0.4;
    if (TERRAIN[terrainAt(d.x, d.y)].cover) score += 2;
    if (terrainAt(d.x, d.y) === 'H') score += 2;
    if (foe.id === 'slinger' && dd >= 3) score += 2;
    if (!best || score > best.score) best = { score, d, t, dmg, isSlam };
  }
  if (best) {
    const type = best.isSlam ? 'slam' : foe.id === 'shaman' ? 'hex' : 'attack';
    const tiles = best.isSlam ? [-1,0,1].flatMap(dx => [-1,0,1].map(dy => ({ x: best.t.x + dx, y: best.t.y + dy }))) : null;
    return { foe, type, dest: { x: best.d.x, y: best.d.y }, target: { x: best.t.x, y: best.t.y, unit: best.t.unit, wagon: best.t.wagon },
      dmg: best.dmg, tiles, label: type === 'slam' ? 'SLAM' : type === 'hex' ? 'HEX · slow' : '' };
  }
  // no attack reachable: advance toward the nearest target, telegraphed as a move
  let bestDest = { x: foe.x, y: foe.y }, bestScore = 1e9;
  for (const d of dests) {
    const near = Math.min(...ts.map(t => Math.abs(d.x - t.x) + Math.abs(d.y - t.y)));
    const score = near * 10 + d.cost;
    if (score < bestScore) { bestScore = score; bestDest = d; }
  }
  return { foe, type: 'move', dest: { x: bestDest.x, y: bestDest.y }, target: { x: bestDest.x, y: bestDest.y, unit: null, wagon: false }, dmg: 0, label: 'ADVANCE' };
}
/** Plan (and store) one telegraphed intent per living raider. */
export function planIntents() {
  const reserved = new Set();
  S.intents = [];
  const order = [...aliveFoes()].sort((a, b) => (b.boss - a.boss) || a.hp - b.hp);
  for (const foe of order) {
    const intent = planFoe(foe, reserved);
    reserved.add(key(intent.dest.x, intent.dest.y));
    if (foe.boss) { reserved.add(key(intent.dest.x + 1, intent.dest.y)); reserved.add(key(intent.dest.x, intent.dest.y + 1)); reserved.add(key(intent.dest.x + 1, intent.dest.y + 1)); }
    S.intents.push(intent);
  }
  return S.intents;
}
export function intentFor(foe) { return S.intents.find(i => i.foe === foe); }

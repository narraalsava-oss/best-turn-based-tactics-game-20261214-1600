// rules-combat.js — hit forecast breakdown, damage, push displacement, healing, death.
import { S, terrainAt, tileCX, tileCY, floater, burst, log, gearMods, allUnits, isWagonTile } from './state.js';
import { TERRAIN } from './data-maps.js';
import { inRange } from './rules-pathfinding.js';
import { sfx } from './audio-synth.js';

export function effectiveMaxRange(u) {
  return u.maxR + (u.id === 'archer' && terrainAt(u.x, u.y) === 'H' ? 1 : 0);
}
export function isFlanked(attacker, defender) {
  // an ally of the attacker stands on the opposite side of the defender
  const dx = Math.sign(defender.x - attacker.x), dy = Math.sign(defender.y - attacker.y);
  return allUnits().some(u => u !== attacker && u.kind === attacker.kind &&
    u.x === defender.x + dx && u.y === defender.y + dy && (dx !== 0 || dy !== 0));
}
export function forecast(attacker, defender, bonus) {
  const b = bonus || {};
  const parts = [['Base', 70]];
  const aHigh = terrainAt(attacker.x, attacker.y) === 'H', dHigh = terrainAt(defender.x, defender.y) === 'H';
  if (aHigh && !dHigh) parts.push(['High ground', 15]);
  if (dHigh && !aHigh) parts.push(['Shooting uphill', -10]);
  const flank = isFlanked(attacker, defender);
  const cover = TERRAIN[terrainAt(defender.x, defender.y)].cover || 0;
  if (cover && !flank) parts.push([terrainAt(defender.x, defender.y) === 'R' ? 'Rock cover' : 'Scrub cover', -cover]);
  if (flank) parts.push(['Flank · cover broken', 10]);
  if (defender.marked && attacker.kind === 'hero') parts.push(['Hunter’s Mark', 15]);
  if (attacker.kind === 'hero') {
    const g = gearMods(attacker.id).hit;
    if (g) parts.push(['Sun Lens gear', g]);
    if (S.progress.relics.includes('banner')) parts.push(['Sunspire Banner', 5]);
  }
  if (b.hit) parts.push([b.label || 'Ability', b.hit]);
  const raw = parts.reduce((s, p) => s + p[1], 0);
  const hit = Math.max(5, Math.min(95, raw));
  let dmg = attacker.atk + (b.dmg || 0);
  if (attacker.id === 'rider' && flank) dmg += 4;
  dmg = Math.max(1, dmg - (defender.armor || 0));
  const crit = Math.min(80, attacker.crit + (defender.marked && attacker.kind === 'hero' ? 15 : 0));
  let counter = null;
  if (!b.noCounter && defender.hp > 0 && inRange(defender, attacker, defender.minR, effectiveMaxRange(defender)))
    counter = { dmg: Math.max(1, Math.ceil(defender.atk * 0.6) - (attacker.armor || 0)), hit: 70 };
  return { parts, hit, capped: raw !== hit, dmgLo: Math.max(1, dmg - 1), dmgHi: dmg + 2, dmg, crit, counter, flank };
}
export function missReason(fc) {
  const neg = fc.parts.filter(p => p[1] < 0).sort((a, b) => a[1] - b[1])[0];
  return neg ? `Missed — ${neg[0].toLowerCase()} (${neg[1]} hit)` : 'Missed — the shot went wide';
}
export function aegisReduction(defender) {
  if (defender.kind !== 'hero' || defender.id === 'shield') return 0;
  const bram = S.heroes.find(h => h.id === 'shield' && !h.dead);
  return bram && Math.abs(bram.x - defender.x) + Math.abs(bram.y - defender.y) === 1 ? 3 : 0;
}
export function applyDamage(unit, amount, label) {
  if (unit.dead) return false;
  let dmg = Math.max(0, amount);
  if (unit.kind === 'hero' && S.progress.relics.includes('mirror') && !unit.mirrorUsed && dmg > 0) {
    dmg = Math.max(0, dmg - 6); unit.mirrorUsed = true; log(`Mirage Mirror softens the hit on ${unit.name}.`);
  }
  unit.hp -= dmg; unit.flash = 1;
  floater(unit.px, unit.py - 46, dmg > 0 ? `-${dmg}` : 'BLOCKED', unit.kind === 'hero' ? '#ff5a3c' : '#ffe08a', dmg >= 12);
  burst(unit.px, unit.py - 18, unit.kind === 'hero' ? '#ff8a5c' : '#ffd166', dmg >= 12 ? 22 : 12);
  if (label) log(`${unit.name} takes ${dmg} — ${label}.`);
  if (unit.hp <= 0) { unit.hp = 0; unit.dead = true; burst(unit.px, unit.py - 16, '#fff3d6', 30); log(`${unit.name} ${unit.kind === 'hero' ? 'is down!' : 'is defeated!'}`, '#a33b12'); return true; }
  return false;
}
export function damageWagon(amount, label) {
  const w = S.wagon; if (!w || w.hp <= 0) return;
  w.hp = Math.max(0, w.hp - amount); S.shake = Math.max(S.shake, 6);
  floater(tileCX(w.x) + 34, tileCY(w.y) - 52, `WAGON -${amount}`, '#ff5a3c', true);
  burst(tileCX(w.x) + 34, tileCY(w.y) - 20, '#c98d5f', 18);
  log(`The water wagon takes ${amount} damage${label ? ' — ' + label : ''}! (${w.hp}/${w.maxHp} HP)`, '#a33b12');
  sfx.slam();
}
export function healUnit(unit, amount, label) {
  if (unit.dead) return;
  const healed = Math.min(amount, unit.maxHp - unit.hp);
  unit.hp += healed;
  floater(unit.px, unit.py - 46, `+${healed} HP`, '#2ee6a8', healed >= 10);
  burst(unit.px, unit.py - 20, '#7df0d4', 12);
  if (label) log(`${unit.name} recovers ${healed} HP — ${label}.`);
  sfx.heal();
}
/** Push a unit along (dx,dy). Chasm = fall damage at the lip; walls/wagon = collision. */
export function pushUnit(unit, dx, dy, tiles) {
  if (unit.boss || unit.id === 'brute') { floater(unit.px, unit.py - 50, 'UNMOVABLE', '#fff'); log(`${unit.name} cannot be pushed.`); return; }
  for (let i = 0; i < tiles; i++) {
    const nx = unit.x + dx, ny = unit.y + dy;
    if (terrainAt(nx, ny) === 'X') {
      floater(unit.px, unit.py - 58, 'CHASM FALL!', '#ff5a3c', true);
      applyDamage(unit, 10, 'falls toward the chasm'); S.shake = Math.max(S.shake, 5); return;
    }
    if (TERRAIN[terrainAt(nx, ny)].blocked || isWagonTile(nx, ny) || allUnits().some(u => u !== unit && u.x === nx && u.y === ny)) {
      applyDamage(unit, 3, 'slams into an obstacle'); return;
    }
    unit.x = nx; unit.y = ny; unit.px = tileCX(nx); unit.py = tileCY(ny);
  }
  log(`${unit.name} is shoved ${tiles} tile${tiles > 1 ? 's' : ''} — its telegraphed attack now misses its mark.`);
}

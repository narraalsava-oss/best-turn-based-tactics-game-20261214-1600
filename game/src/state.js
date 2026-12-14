// state.js — the single game state, campaign progression (localStorage), and mission setup.
import { CLASSES, ENEMIES } from './data-units.js';
import { MISSIONS } from './data-maps.js';
import { gearById } from './data-gear.js';

export const W = 12, H = 9, TILE = 69, BX = 14, BY = 96;
export const tileCX = (x) => BX + x * TILE + TILE / 2;
export const tileCY = (y) => BY + y * TILE + TILE / 2;
export const key = (x, y) => x + ',' + y;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

let seed = 20261214;
export function setSeed(n) { seed = n >>> 0 || 1; }
export function rng() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
export const ri = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

const SAVE_KEY = 'sunspire-caravan-v1';
export function freshProgress() {
  return { unlocked: 1, coins: 90, levels: {}, xp: {}, gear: {}, owned: [], relics: [], bestiary: [], cleared: [] };
}
export function loadProgress() {
  try { const raw = localStorage.getItem(SAVE_KEY); if (raw) return { ...freshProgress(), ...JSON.parse(raw) }; } catch (e) { /* offline file:// */ }
  return freshProgress();
}
export function saveProgress() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S.progress)); } catch (e) { /* ignore */ } }

export const S = {
  screen: 'title',           // title | battle | campaign | shop | roster | bestiary | relic | result
  returnScreen: 'battle',
  progress: freshProgress(),
  mission: 0, turn: 1, phase: 'player', busy: false,
  heroes: [], foes: [], wagon: null, intents: [],
  selected: null, mode: 'move', hover: null, cursor: { x: 3, y: 3 },
  moveField: new Map(), pathPreview: [], forecast: null,
  log: [], floaters: [], particles: [], banner: null, shake: 0, time: 0,
  shopHero: 2, shopPick: 'lens', relicChoices: [], result: null, act: {}, fast: false,
  undo: null, seenIntro: false,
};
export function log(msg, color) { S.log.push({ msg, color: color || '#3a2a1a' }); if (S.log.length > 40) S.log.shift(); }
export function floater(x, y, text, color, big) { S.floaters.push({ x, y, text, color: color || '#fff', t: 0, big: !!big }); }
export function burst(x, y, color, n) {
  for (let i = 0; i < (n || 14); i++) S.particles.push({ x, y, vx: (rng() - .5) * 190, vy: -rng() * 170 - 20, t: 0, life: .5 + rng() * .5, color, r: 2 + rng() * 3.5 });
}

export function gearMods(classId) {
  const m = { hit: 0, atk: 0, hp: 0, armor: 0, move: 0, crit: 0, range: 0, cd: 0 };
  const id = S.progress.gear[classId]; const g = id && gearById(id);
  if (g) for (const k in g.mods) m[k] += g.mods[k];
  return m;
}
export function heroLevel(classId) { return S.progress.levels[classId] || 1; }

export function makeHero(cls, x, y) {
  const lv = heroLevel(cls.id), g = gearMods(cls.id);
  const maxHp = cls.hp + (lv - 1) * 4 + g.hp;
  return { kind: 'hero', id: cls.id, cls, name: cls.hero, title: cls.name, x, y, px: tileCX(x), py: tileCY(y),
    hp: maxHp, maxHp, move: cls.move + g.move, atk: cls.atk + (lv - 1) + g.atk,
    minR: cls.minR, maxR: cls.maxR + g.range, crit: cls.crit + g.crit, armor: g.armor,
    level: lv, cd: 0, moved: false, acted: false, marked: false, flash: 0, dead: false, face: 1, anim: null };
}
export function makeFoe(kind, x, y, scale) {
  const base = ENEMIES[kind], s = scale || 1;
  const maxHp = Math.round(base.hp * s);
  return { kind: 'foe', id: kind, cls: base, name: base.name, title: base.name, x, y, px: tileCX(x), py: tileCY(y),
    hp: maxHp, maxHp, move: base.move, atk: base.atk, minR: base.minR, maxR: base.maxR, crit: base.crit, armor: 0,
    level: 1, cd: 0, moved: false, acted: false, marked: false, flash: 0, dead: false, face: -1, anim: null,
    boss: !!base.boss, w: base.boss ? 2 : 1, h: base.boss ? 2 : 1 };
}
export function terrainAt(x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return 'X';
  return (S.overrides && S.overrides[key(x, y)]) || MISSIONS[S.mission].rows[y][x];
}
export function allUnits() { return [...S.heroes, ...S.foes].filter(u => !u.dead); }
export function unitAt(x, y) {
  return allUnits().find(u => x >= u.x && x < u.x + (u.w || 1) && y >= u.y && y < u.y + (u.h || 1)) || null;
}
export function isWagonTile(x, y) { return S.wagon && y === S.wagon.y && (x === S.wagon.x || x === S.wagon.x + 1); }

export function startMission(idx) {
  S.mission = idx; S.turn = 1; S.phase = 'player'; S.busy = false; S.screen = 'battle'; S.overrides = {};
  S.selected = null; S.mode = 'move'; S.forecast = null; S.undo = null; S.log = []; S.floaters = []; S.particles = [];
  const m = MISSIONS[idx];
  S.wagon = { x: m.wagon[0], y: m.wagon[1], hp: m.wagonHp, maxHp: m.wagonHp };
  S.heroes = CLASSES.map((c, i) => makeHero(c, m.heroes[i][0], m.heroes[i][1]));
  const scale = 1 + idx * 0.12;
  S.foes = m.foes.map(([k, x, y]) => makeFoe(k, x, y, scale));
  if (idx === 3) S.foes.push(makeFoe('warlord', 9, 3, 1));
  for (const f of S.foes) if (!S.progress.bestiary.includes(f.id)) S.progress.bestiary.push(f.id);
  log(`Mission ${idx + 1}: ${m.name} — ${m.sub}.`, '#7a3b12');
  log('Red arrows telegraph exactly what raiders will do. Move out of the way, push them, or kill them first.');
  S.banner = { text: `MISSION ${idx + 1} · ${m.name.toUpperCase()}`, sub: m.sub, t: 0 };
}
export function aliveHeroes() { return S.heroes.filter(u => !u.dead); }
export function aliveFoes() { return S.foes.filter(u => !u.dead); }

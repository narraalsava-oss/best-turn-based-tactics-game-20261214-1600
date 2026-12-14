// main.js — orchestration: selection, move/attack/ability flow, enemy phase, rewards, render loop.
import { S, W, H, tileCX, tileCY, key, dist, rng, ri, setSeed, loadProgress, saveProgress, freshProgress,
  startMission, terrainAt, unitAt, isWagonTile, aliveHeroes, aliveFoes, log, floater, burst, gearMods } from './state.js';
import { CLASSES } from './data-units.js';
import { MISSIONS, TERRAIN } from './data-maps.js';
import { GEAR, RELICS, gearById } from './data-gear.js';
import { moveField, pathTo, inRange, nearestDist, canStop } from './rules-pathfinding.js';
import { forecast, missReason, applyDamage, damageWagon, healUnit, pushUnit, effectiveMaxRange } from './rules-combat.js';
import { planIntents } from './enemy-ai.js';
import { drawBoard } from './render-board.js';
import { drawHUD } from './hud.js';
import { drawTitle, drawCampaign, drawRoster, drawShop, drawBestiary, drawResult } from './render-screens.js';
import { attachInput } from './input.js';
import { sfx } from './audio-synth.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
S.fast = params.has('fast');
const sleep = (ms) => new Promise(r => setTimeout(r, S.fast ? Math.min(ms, 12) : ms));
S.progress = loadProgress();
S.campaignPick = Math.min(S.progress.unlocked - 1, 3);
S.buttons = []; S.mouse = { x: -99, y: -99 }; S.hoverUnit = null; S.overrides = {};

function heroMoveBudget(u) {
  let m = u.move - (u.slowed ? 2 : 0);
  if (S.turn === 1 && S.progress.relics.includes('drums')) m += 1;
  return Math.max(1, m);
}
function refreshMoveField() {
  S.moveField = S.selected && !S.selected.moved ? moveField(S.selected, heroMoveBudget(S.selected)) : new Map();
}
function selectHero(u, keepMode) {
  if (!u || u.dead) return;
  S.selected = u; S.cursor = { x: u.x, y: u.y };
  if (!keepMode) S.mode = u.acted ? 'move' : u.moved ? 'attack' : 'move';
  S.forecast = null; refreshMoveField(); sfx.select();
}
function abilityRange(u) {
  return { shield: [1, 1], spear: [1, 4], archer: [1, 6], keeper: [1, 4], sapper: [2, 4], rider: [1, 5] }[u.id] || [1, 1];
}
function isTargetable(u) {
  const sel = S.selected;
  if (!sel || sel.acted || u.dead || S.phase !== 'player') return false;
  if (S.mode === 'attack') return u.kind === 'foe' && inRange(sel, u, sel.minR, effectiveMaxRange(sel));
  if (S.mode !== 'ability' || sel.cd > 0) return false;
  const [mn, mx] = abilityRange(sel), d = nearestDist(sel, u);
  if (sel.id === 'keeper') return d >= mn && d <= mx && u !== sel;
  if (u.kind !== 'foe') return false;
  if (sel.id === 'spear') return (u.x === sel.x || u.y === sel.y) && d >= mn && d <= mx;
  return d >= mn && d <= mx;
}
function abilityBonus(u) {
  return { shield: { dmg: -5, label: 'Shove' }, spear: { dmg: -1, label: 'Piercing Line' },
    archer: { dmg: -99, hit: 25, label: 'Hunter’s Mark', noCounter: true },
    keeper: { dmg: -2, label: 'Splash' }, sapper: { dmg: -1, label: 'Firepot AoE', noCounter: true },
    rider: { dmg: 0, label: 'Dash Strike' } }[u.id];
}
function makeForecast(defender, pending) {
  const sel = S.selected;
  const bonus = S.mode === 'ability' ? abilityBonus(sel) : null;
  const fc = forecast(sel, defender, bonus);
  if (S.mode === 'ability' && sel.id === 'archer') { fc.dmgLo = 0; fc.dmgHi = 0; }
  S.forecast = { attacker: sel, defender, fc, pending: !!pending,
    abilityName: S.mode === 'ability' ? sel.cls.ability.name.toUpperCase() : null };
  return S.forecast;
}
async function animateMove(u, path) {
  u.anim = true;
  for (const step of path.slice(1)) {
    const x0 = u.px, y0 = u.py, x1 = tileCX(step.x), y1 = tileCY(step.y);
    u.face = x1 >= x0 ? 1 : -1;
    const steps = S.fast ? 2 : 7;
    for (let i = 1; i <= steps; i++) { u.px = x0 + (x1 - x0) * i / steps; u.py = y0 + (y1 - y0) * i / steps; await sleep(16); }
    u.x = step.x; u.y = step.y;
  }
  u.px = tileCX(u.x); u.py = tileCY(u.y); u.anim = false;
}
function afterAct(u) {
  u.acted = true; S.forecast = null; S.undo = null;
  if (checkEnd()) return;
  const next = aliveHeroes().find(h => !h.acted);
  if (next) selectHero(next);
  else { S.selected = u; log('All heroes have acted — press END TURN (E) and watch the telegraphs resolve.'); }
}
async function resolveStrike(defender) {
  const sel = S.selected, f = S.forecast;
  if (!sel || !defender || S.busy) return;
  S.busy = true;
  const isAbility = S.mode === 'ability';
  // Wind Rider dashes adjacent first
  if (isAbility && sel.id === 'rider') {
    const spots = [[1,0],[-1,0],[0,1],[0,-1]].map(([dx, dy]) => ({ x: defender.x + dx, y: defender.y + dy }))
      .filter(p => canStop(p.x, p.y, sel)).sort((a, b) => dist(a, sel) - dist(b, sel));
    if (spots.length && nearestDist(sel, defender) > 1) { await animateMove(sel, [sel, spots[0]]); sel.moved = true; }
  }
  sel.face = defender.px >= sel.px ? 1 : -1;
  const ox = sel.px, oy = sel.py;
  sel.px += (defender.px - sel.px) * .22; sel.py += (defender.py - sel.py) * .22;
  await sleep(110); sel.px = ox; sel.py = oy;
  const roll = rng() * 100;
  if (isAbility && sel.id === 'keeper' && defender.kind === 'hero') {
    healUnit(defender, 13, 'Mend & Splash'); floater(defender.px, defender.py - 74, 'MENDED', '#2ee6a8', true);
  } else if (roll > f.fc.hit) {
    floater(defender.px, defender.py - 56, 'MISS', '#fff', true);
    log(`${sel.name} ${missReason(f.fc).toLowerCase()} (rolled ${Math.round(roll)} vs ${f.fc.hit}%).`, '#a33b12');
    sfx.miss();
  } else if (isAbility && sel.id === 'archer') {
    defender.marked = true; defender.markTurns = 2;
    floater(defender.px, defender.py - 66, 'MARKED +15', '#ff5a3c', true);
    log(`${sel.name} marks the ${defender.name}: allies gain +15 hit and +15 crit on it.`);
    sfx.hit();
  } else if (isAbility && sel.id === 'sapper') {
    sfx.fire(); S.shake = Math.max(S.shake, 5);
    burst(defender.px, defender.py - 10, '#ff7a2f', 34);
    for (const foe of aliveFoes().filter(u => Math.abs(u.x - defender.x) <= 1 && Math.abs(u.y - defender.y) <= 1))
      applyDamage(foe, ri(f.fc.dmgLo, f.fc.dmgHi), 'Firepot');
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const tx = defender.x + dx, ty = defender.y + dy;
      if (terrainAt(tx, ty) === 's') { S.overrides[key(tx, ty)] = '.'; log('The scrub catches fire and burns away — cover gone.'); }
    }
  } else if (isAbility && sel.id === 'spear') {
    const dx = Math.sign(defender.x - sel.x), dy = Math.sign(defender.y - sel.y);
    sfx.hit();
    for (let i = 1; i <= 4; i++) {
      const u = unitAt(sel.x + dx * i, sel.y + dy * i);
      if (u && u.kind === 'foe') applyDamage(u, ri(f.fc.dmgLo, f.fc.dmgHi), 'Piercing Line');
    }
  } else {
    const crit = rng() * 100 < f.fc.crit;
    let dmg = ri(f.fc.dmgLo, f.fc.dmgHi); if (crit) dmg *= 2;
    applyDamage(defender, dmg, crit ? 'CRITICAL hit' : `${sel.name}’s attack`);
    if (crit) { floater(defender.px, defender.py - 78, 'CRIT!', '#ffd166', true); sfx.crit(); } else sfx.hit();
    if (isAbility && sel.id === 'shield' && !defender.dead)
      pushUnit(defender, Math.sign(defender.x - sel.x) || sel.face, Math.sign(defender.y - sel.y), 2);
    if (isAbility && sel.id === 'keeper' && !defender.dead)
      pushUnit(defender, Math.sign(defender.x - sel.x) || sel.face, Math.sign(defender.y - sel.y), 1);
    // counterattack
    if (!defender.dead && f.fc.counter && rng() * 100 < f.fc.counter.hit) {
      await sleep(160);
      applyDamage(sel, f.fc.counter.dmg, `${defender.name} counterattacks`);
      sfx.hit();
    } else if (!defender.dead && f.fc.counter) log(`${defender.name}’s counterattack misses.`);
  }
  if (isAbility) sel.cd = Math.max(1, sel.cls.ability.cd - gearMods(sel.id).cd);
  S.busy = false;
  afterAct(sel);
}
function checkEnd() {
  if (S.screen !== 'battle') return true;
  if (aliveFoes().length === 0) {
    const m = MISSIONS[S.mission];
    const coins = Math.round(m.reward * (S.progress.relics.includes('ledger') ? 1.25 : 1));
    S.progress.coins += coins;
    for (const cls of CLASSES) {
      S.progress.xp[cls.id] = (S.progress.xp[cls.id] || 0) + m.xp;
      S.progress.levels[cls.id] = Math.min(5, 1 + Math.floor(S.progress.xp[cls.id] / 100));
    }
    if (!S.progress.cleared.includes(S.mission)) S.progress.cleared.push(S.mission);
    S.progress.unlocked = Math.max(S.progress.unlocked, Math.min(4, S.mission + 2));
    S.campaignPick = Math.min(3, S.mission + 1);
    const pool = RELICS.filter(r => !S.progress.relics.includes(r.id));
    S.relicChoices = [];
    while (S.relicChoices.length < Math.min(3, pool.length)) {
      const r = pool[Math.floor(rng() * pool.length)];
      if (!S.relicChoices.includes(r.id)) S.relicChoices.push(r.id);
    }
    S.result = { win: true, coins, xp: m.xp, turns: S.turn };
    S.screen = 'result'; saveProgress(); sfx.win();
    return true;
  }
  if (S.wagon.hp <= 0 || aliveHeroes().length === 0) {
    S.result = { win: false, reason: S.wagon.hp <= 0 ? 'The water wagon was smashed. The canyon keeps its water — this time.' : 'The whole guard is down. The wagon rolls no further.' };
    S.screen = 'result'; sfx.lose();
    return true;
  }
  return false;
}
async function enemyPhase() {
  S.phase = 'enemy'; S.busy = true; S.forecast = null; S.undo = null;
  S.banner = { text: 'RAIDERS STRIKE', sub: 'Every telegraph resolves exactly as shown', t: 0 };
  sfx.turn(); await sleep(650);
  for (const it of S.intents) {
    const foe = it.foe;
    if (foe.dead || S.screen !== 'battle') continue;
    // move to telegraphed destination (boss charge included)
    if (it.dest.x !== foe.x || it.dest.y !== foe.y) {
      if (foe.boss) {
        const path = [{ x: foe.x, y: foe.y }];
        let cx = foe.x; while (cx !== it.dest.x) { cx += Math.sign(it.dest.x - cx); path.push({ x: cx, y: foe.y }); }
        foe.x = it.dest.x; // animate pixels toward new block centre
        const tx = tileCX(it.dest.x) + 34.5, ty = tileCY(it.dest.y) + 34.5;
        for (let i = 0; i < (S.fast ? 2 : 10); i++) { foe.px += (tx - foe.px) / 3; foe.py += (ty - foe.py) / 3; await sleep(24); }
        foe.px = tx; foe.py = ty; S.shake = Math.max(S.shake, 7); sfx.slam();
      } else {
        const field = moveField(foe, foe.move + 2);
        const path = pathTo(field, it.dest.x, it.dest.y);
        if (path.length > 1 && !unitAt(it.dest.x, it.dest.y)) await animateMove(foe, path);
        else if (path.length > 1) log(`${foe.name}’s telegraphed path is blocked — it stays put.`);
      }
    }
    await sleep(150);
    if (it.type === 'move') { log(`${foe.name} advances as telegraphed.`); continue; }
    if (it.type === 'heal') {
      const ally = unitAt(it.target.x, it.target.y);
      if (ally && ally.kind === 'foe') healUnit(ally, 10, 'Shaman’s mend');
      continue;
    }
    if (it.tiles) { // slam / charge AoE
      S.shake = Math.max(S.shake, 8); sfx.slam();
      const hitWagon = it.tiles.some(t => isWagonTile(t.x, t.y));
      for (const hero of aliveHeroes().filter(hh => it.tiles.some(t => t.x === hh.x && t.y === hh.y)))
        applyDamage(hero, it.dmg, it.label || 'slam');
      if (hitWagon) damageWagon(it.dmg, it.label || 'slam');
      if (!hitWagon && !aliveHeroes().some(hh => it.tiles.some(t => t.x === hh.x && t.y === hh.y)))
        log(`${foe.name}’s ${it.label || 'slam'} hits empty sand — the telegraph was read in time.`);
    } else {
      const victim = unitAt(it.target.x, it.target.y);
      if (victim && victim.kind === 'hero') {
        applyDamage(victim, it.dmg, `${foe.name}’s telegraphed attack`);
        if (it.type === 'hex') { victim.slowed = true; floater(victim.px, victim.py - 74, 'SLOWED', '#b8c0ff', true); }
        sfx.hit();
      } else if (isWagonTile(it.target.x, it.target.y)) damageWagon(it.dmg, `${foe.name}’s telegraphed attack`);
      else { floater(tileCX(it.target.x), tileCY(it.target.y) - 30, 'DODGED!', '#12805c', true); log(`${foe.name} strikes the telegraphed tile — nobody home. Perfect read.`); sfx.miss(); }
    }
    await sleep(240);
    if (checkEnd()) { S.busy = false; return; }
  }
  // new player turn
  S.turn++; S.phase = 'player'; S.busy = false;
  for (const h of S.heroes) {
    h.moved = false; h.acted = false; h.cd = Math.max(0, h.cd - 1);
    if (h.dead) continue;
    if (terrainAt(h.x, h.y) === 'O') healUnit(h, 4, 'oasis shallows');
    if (terrainAt(h.x, h.y) === '~' && !S.progress.relics.includes('saddle')) applyDamage(h, 4, 'sandstorm');
    h.slowed = false;
  }
  for (const f of S.foes) if (f.marked && --f.markTurns <= 0) f.marked = false;
  if (S.progress.relics.includes('kettle') && S.wagon.hp > 0) S.wagon.hp = Math.min(S.wagon.maxHp, S.wagon.hp + 4);
  if (checkEnd()) return;
  planIntents();
  S.banner = { text: `TURN ${S.turn} · YOUR MOVE`, sub: 'Read the red arrows, then break them', t: 0 };
  sfx.turn();
  const first = aliveHeroes()[0]; if (first) selectHero(first);
}
function beginMission(idx) {
  startMission(idx);
  planIntents();
  const first = aliveHeroes()[0]; if (first) selectHero(first);
  saveProgress();
}
S.act = {
  isTargetable,
  hoverTile(x, y) {
    S.hover = { x, y }; S.hoverUnit = unitAt(x, y);
    if (S.busy || S.phase !== 'player') return;
    if (S.selected && S.mode === 'move' && !S.selected.moved && S.moveField.has(key(x, y)))
      S.pathPreview = pathTo(S.moveField, x, y);
    else S.pathPreview = [];
    if (S.selected && S.mode !== 'move' && S.hoverUnit && isTargetable(S.hoverUnit)) {
      if (!(S.forecast && S.forecast.pending)) makeForecast(S.hoverUnit, false);
    } else if (S.forecast && !S.forecast.pending) S.forecast = null;
  },
  async clickTile(x, y) {
    if (S.busy || S.phase !== 'player' || S.screen !== 'battle') return;
    const u = unitAt(x, y), sel = S.selected;
    if (S.forecast && S.forecast.pending && u === S.forecast.defender) { resolveStrike(u); return; }
    if (u && u.kind === 'hero' && !(sel && S.mode === 'ability' && sel.id === 'keeper' && u !== sel)) { selectHero(u); return; }
    if (!sel || sel.acted) return;
    if (S.mode === 'move') {
      if (sel.moved || !S.moveField.has(key(x, y)) || (x === sel.x && y === sel.y)) return;
      S.undo = { unit: sel, x: sel.x, y: sel.y };
      S.busy = true; sfx.move();
      await animateMove(sel, pathTo(S.moveField, x, y));
      sel.moved = true; S.busy = false; S.pathPreview = [];
      const t = terrainAt(sel.x, sel.y);
      if (t === 'H') log(`${sel.name} takes the cliff top: +15 hit${sel.id === 'archer' ? ', +1 range' : ''}.`);
      if (t === 'R') log(`${sel.name} shelters behind rock cover (−20 to be hit).`);
      if (t === 'O') healUnit(sel, 4, 'oasis shallows');
      if (t === '~' && !S.progress.relics.includes('saddle')) applyDamage(sel, 4, 'sandstorm');
      S.mode = 'attack'; refreshMoveField();
      if (checkEnd()) return;
      return;
    }
    if (u && isTargetable(u)) { makeForecast(u, true); sfx.select(); }
  },
  clickButton(id) {
    if (id.startsWith('mission-')) { S.campaignPick = Number(id.slice(8)); sfx.select(); return; }
    if (id.startsWith('relic-')) {
      const rid = S.relicChoices[Number(id.slice(6))];
      if (rid && !S.progress.relics.includes(rid)) S.progress.relics.push(rid);
      S.relicChoices = []; saveProgress(); sfx.coin(); return;
    }
    if (id.startsWith('shop-hero-')) { S.shopHero = Number(id.slice(10)); sfx.select(); return; }
    if (id.startsWith('shop-gear-')) { S.shopPick = id.slice(10); sfx.select(); return; }
    if (id.startsWith('shop-buy-')) {
      const g = gearById(id.slice(9)), cls = CLASSES[S.shopHero];
      if (!S.progress.owned.includes(g.id)) {
        if (S.progress.coins < g.price) return;
        S.progress.coins -= g.price; S.progress.owned.push(g.id); sfx.coin();
        log(`Bought ${g.name} for ◉ ${g.price}.`);
      }
      S.progress.gear[cls.id] = g.id; S.shopPick = g.id; saveProgress();
      // refresh live hero stats if mid-battle
      const live = S.heroes.find(h => h.id === cls.id);
      if (live && S.screen !== 'battle') { /* stats apply next mission */ }
      return;
    }
    switch (id) {
      case 'title-continue': beginMission(Math.min(S.progress.unlocked - 1, 3)); break;
      case 'title-campaign': S.screen = 'campaign'; S.returnScreen = 'title'; break;
      case 'title-help': S.showHelp = true; break;
      case 'help-close': S.showHelp = false; break;
      case 'start-mission': beginMission(S.campaignPick); break;
      case 'nav-campaign': if (S.screen === 'battle' || S.screen === 'title') S.returnScreen = S.screen; S.screen = 'campaign'; break;
      case 'nav-roster': if (S.screen === 'battle' || S.screen === 'title') S.returnScreen = S.screen; S.screen = 'roster'; break;
      case 'nav-shop': if (S.screen === 'battle' || S.screen === 'title') S.returnScreen = S.screen; S.screen = 'shop'; break;
      case 'nav-bestiary': if (S.screen === 'battle' || S.screen === 'title') S.returnScreen = S.screen; S.screen = 'bestiary'; break;
      case 'back': S.screen = S.heroes.length && S.returnScreen === 'battle' ? 'battle' : (S.returnScreen || 'title'); if (S.screen === 'battle' && !S.heroes.length) S.screen = 'title'; break;
      case 'result-continue': S.screen = 'campaign'; break;
      case 'mode-move': if (S.selected && !S.selected.moved) { S.mode = 'move'; S.forecast = null; refreshMoveField(); } break;
      case 'mode-attack': S.mode = 'attack'; S.forecast = null; break;
      case 'mode-ability': if (S.selected && S.selected.cd === 0) { S.mode = 'ability'; S.forecast = null; } break;
      case 'wait': if (S.selected && !S.selected.acted && !S.busy) { log(`${S.selected.name} holds position.`); afterAct(S.selected); } break;
      case 'undo':
        if (S.undo && !S.busy) {
          const u = S.undo.unit; u.x = S.undo.x; u.y = S.undo.y; u.px = tileCX(u.x); u.py = tileCY(u.y);
          u.moved = false; S.undo = null; S.mode = 'move'; selectHero(u, true); S.mode = 'move'; refreshMoveField();
          log(`${u.name} steps back — move undone.`);
        } break;
      case 'end-turn': if (S.phase === 'player' && !S.busy) enemyPhase(); break;
    }
  },
  key(k) {
    if (S.screen !== 'battle') {
      if (k === 'escape') S.act.clickButton('back');
      if (k === 'c') S.act.clickButton('nav-campaign');
      if (k === 'r') S.act.clickButton('nav-roster');
      if (k === 'b') S.act.clickButton('nav-bestiary');
      if (k === 'g') S.act.clickButton('nav-shop');
      return;
    }
    const cur = S.cursor;
    if (k === 'arrowleft' || k === 'a') cur.x = Math.max(0, cur.x - 1);
    else if (k === 'arrowright' || k === 'd') cur.x = Math.min(W - 1, cur.x + 1);
    else if (k === 'arrowup' || k === 'w') cur.y = Math.max(0, cur.y - 1);
    else if (k === 'arrowdown' || k === 's') cur.y = Math.min(H - 1, cur.y + 1);
    else if (k === 'enter' || k === ' ') { S.act.clickTile(cur.x, cur.y); return; }
    else if (k === 'tab') {
      const hs = aliveHeroes().filter(h => !h.acted);
      if (hs.length) { const i = hs.indexOf(S.selected); selectHero(hs[(i + 1) % hs.length]); }
      return;
    }
    else if (k === 'escape') { if (S.forecast) S.forecast = null; else if (S.mode !== 'move') S.mode = 'move'; return; }
    else if (k === 'e') { S.act.clickButton('end-turn'); return; }
    else if (k === 'c') { S.act.clickButton('nav-campaign'); return; }
    else if (k === 'r') { S.act.clickButton('nav-roster'); return; }
    else if (k === 'b') { S.act.clickButton('nav-bestiary'); return; }
    else if (k === 'g') { S.act.clickButton('nav-shop'); return; }
    else return;
    S.act.hoverTile(cur.x, cur.y);
  },
};
attachInput(canvas);

// boot: title, or a staged screenshot state
if (params.has('shot')) applyShot(Number(params.get('shot')), { beginMission, selectHero, makeForecast, planIntents, setSeed });
else if (params.has('mission')) beginMission(Math.min(3, Number(params.get('mission')) || 0));
window.__game = { S, beginMission, selectHero, planIntents, checkEnd };

let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; S.time += dt;
  for (const f of S.floaters) f.t += dt;
  S.floaters = S.floaters.filter(f => f.t < 1.25);
  for (const p of S.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }
  S.particles = S.particles.filter(p => p.t < p.life);
  for (const u of [...S.heroes, ...S.foes]) u.flash = Math.max(0, u.flash - dt * 3.2);
  if (S.banner) S.banner.t += dt;
  S.shake = Math.max(0, S.shake - dt * 26);
  c.save();
  if (S.shake > 0) c.translate((rng() - .5) * S.shake, (rng() - .5) * S.shake);
  if (S.screen === 'title') drawTitle(c);
  else if (S.screen === 'campaign') drawCampaign(c);
  else if (S.screen === 'roster') drawRoster(c);
  else if (S.screen === 'shop') drawShop(c);
  else if (S.screen === 'bestiary') drawBestiary(c);
  else if (S.screen === 'result') drawResult(c);
  else { // battle
    c.fillStyle = '#e8b06a'; c.fillRect(-12, -12, 1304, 824);
    drawBoard(c); drawHUD(c);
  }
  c.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

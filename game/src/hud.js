// hud.js — top bar, turn-order ribbon, forecast card, unit card, action bar, nav buttons.
import { S, aliveFoes, terrainAt } from './state.js';
import { MISSIONS, TERRAIN } from './data-maps.js';
import { drawFigure, rr, circle } from './render-units.js';

export function wrap(c, text, x, y, maxW, lh, maxLines) {
  const words = String(text).split(' '); let line = '', lines = 0;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { c.fillText(line.trim(), x, y); y += lh; lines++; line = ''; if (maxLines && lines >= maxLines) return y; }
    line += w + ' ';
  }
  if (line.trim()) { c.fillText(line.trim(), x, y); y += lh; }
  return y;
}
export function panel(c, x, y, w, h, fill) {
  c.fillStyle = 'rgba(70,38,16,.35)'; rr(c, x + 3, y + 5, w, h, 14); c.fill();
  c.fillStyle = fill || '#fff6e3'; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(122,74,38,.55)'; c.lineWidth = 2; c.stroke();
}
export function button(c, id, x, y, w, h, label, opts) {
  const o = opts || {};
  S.buttons.push({ id, x, y, w, h, disabled: !!o.disabled, data: o.data });
  const hover = S.mouse && S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
  c.fillStyle = o.disabled ? '#c9b896' : o.color || (hover ? '#146b7a' : '#0e5566');
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = o.active ? '#ffd166' : 'rgba(30,20,10,.45)'; c.lineWidth = o.active ? 3.4 : 1.8; c.stroke();
  c.fillStyle = o.disabled ? '#7a6a50' : o.textColor || '#fff';
  c.font = `bold ${o.font || 16}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const lines = String(label).split('\n');
  lines.forEach((ln, i) => c.fillText(ln, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * (o.font ? o.font + 3 : 19)));
}
export function portrait(c, unit, x, y, size, opts) {
  const o = opts || {};
  c.save(); rr(c, x, y, size, size, 10); c.clip();
  const g = c.createLinearGradient(x, y, x, y + size);
  g.addColorStop(0, unit.kind === 'hero' ? '#ffe9bd' : '#f2c9a8'); g.addColorStop(1, unit.cls.color);
  c.fillStyle = g; c.fillRect(x, y, size, size);
  circle(c, x + size * .78, y + size * .22, size * .16, 'rgba(255,209,102,.9)');
  if (unit.boss) { c.fillStyle = '#4a1420'; c.font = `bold ${size * .42}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♛', x + size / 2, y + size * .52); }
  else drawFigure(c, unit.id, unit.cls, x + size / 2, y + size * 1.02, size / 74, unit.kind === 'hero' ? 1 : -1, {});
  if (o.dim) { c.fillStyle = 'rgba(50,36,24,.55)'; c.fillRect(x, y, size, size); }
  c.restore();
  c.strokeStyle = o.ring || 'rgba(90,52,26,.7)'; c.lineWidth = o.ring ? 3.4 : 2; rr(c, x, y, size, size, 10); c.stroke();
}
function topBar(c) {
  const g = c.createLinearGradient(0, 0, 1280, 0);
  g.addColorStop(0, '#0b3d4a'); g.addColorStop(.55, '#0e5566'); g.addColorStop(1, '#7a3b12');
  c.fillStyle = g; c.fillRect(0, 0, 1280, 56);
  circle(c, 34, 28, 17, '#ffd166'); circle(c, 34, 28, 11, '#ffb347');
  c.strokeStyle = '#ffd166'; c.lineWidth = 3;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(34 + Math.cos(a) * 20, 28 + Math.sin(a) * 20); c.lineTo(34 + Math.cos(a) * 25, 28 + Math.sin(a) * 25); c.stroke(); }
  c.fillStyle = '#fff6e3'; c.font = 'bold 27px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('SUNSPIRE CARAVAN', 66, 29);
  const m = MISSIONS[S.mission];
  c.font = 'bold 19px system-ui'; c.textAlign = 'center'; c.fillStyle = '#ffe9bd';
  c.fillText(`Protect the water wagon · Raiders ${aliveFoes().length}/${S.foes.length}`, 668, 29);
  c.textAlign = 'right'; c.font = 'bold 18px system-ui'; c.fillStyle = '#fff';
  c.fillText(`Mission ${S.mission + 1}/4 · Turn ${S.turn} · ◉ ${S.progress.coins}`, 1264, 29);
}
function ribbon(c) {
  c.fillStyle = '#f7e3ba'; c.fillRect(0, 56, 1280, 38);
  c.fillStyle = 'rgba(122,74,38,.35)'; c.fillRect(0, 92, 1280, 2.4);
  c.fillStyle = '#7a3b12'; c.font = 'bold 13px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('TURN', 14, 66); c.fillText('ORDER', 14, 82);
  let x = 62;
  const order = [...S.heroes.filter(u => !u.dead), ...S.foes.filter(u => !u.dead)];
  for (const u of order.slice(0, 15)) {
    portrait(c, u, x, 59, 32, { dim: u.acted, ring: S.selected === u ? '#e02b1d' : null });
    if (u.kind === 'foe') { c.fillStyle = '#c81e12'; rr(c, x, 59, 32, 7, 3); c.fill(); }
    x += 37;
  }
  c.fillStyle = '#5d3a24'; c.font = 'bold 16.5px system-ui'; c.textAlign = 'right';
  c.fillText('6 classes · 5 raider kinds · 4 missions + Warlord', 1266, 75);
}
function forecastCard(c, x, y, w) {
  const f = S.forecast; if (!f) return y;
  const { attacker, defender, fc, abilityName } = f;
  c.fillStyle = '#8c1f2f'; rr(c, x, y, w, 40, 10); c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 19px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(`⚔ ${abilityName || 'DAMAGE FORECAST'}`, x + 14, y + 21);
  c.textAlign = 'right'; c.font = 'bold 15px system-ui';
  c.fillText(`${attacker.name} → ${defender.boss ? 'Warlord' : defender.name}`, x + w - 12, y + 21);
  y += 50;
  portrait(c, attacker, x + 4, y, 64, {}); portrait(c, defender, x + w - 68, y, 64, {});
  c.textAlign = 'center'; c.fillStyle = '#3a2a1a'; c.font = 'bold 15px system-ui';
  c.fillText(attacker.title, x + 36, y + 78); c.fillText(defender.boss ? 'Warlord' : defender.title, x + w - 36, y + 78);
  c.font = 'bold 44px system-ui'; c.fillStyle = fc.hit >= 80 ? '#12805c' : fc.hit >= 55 ? '#b8860b' : '#c81e12';
  c.fillText(`${fc.hit}%`, x + w / 2, y + 30);
  c.font = 'bold 17px system-ui'; c.fillStyle = '#3a2a1a';
  c.fillText(`HIT · DMG ${fc.dmgLo}–${fc.dmgHi}`, x + w / 2, y + 62);
  y += 104;
  c.font = '15.5px system-ui';
  for (const [label, val] of fc.parts) {
    c.textAlign = 'left'; c.fillStyle = '#5d4630'; c.fillText(label, x + 16, y);
    c.textAlign = 'right'; c.font = 'bold 15.5px system-ui'; c.fillStyle = val >= 0 ? '#12805c' : '#c81e12';
    c.fillText(val > 0 ? `+${val}` : String(val), x + w - 16, y);
    c.font = '15.5px system-ui'; y += 21;
  }
  if (fc.capped) { c.textAlign = 'left'; c.fillStyle = '#8a6a44'; c.font = 'italic 13.5px system-ui'; c.fillText('Hit chance capped at 95%', x + 16, y); y += 20; }
  c.strokeStyle = 'rgba(122,74,38,.4)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 12, y); c.lineTo(x + w - 12, y); c.stroke(); y += 18;
  c.textAlign = 'left'; c.font = 'bold 16px system-ui'; c.fillStyle = '#7a3b12';
  c.fillText(`✦ Crit ${fc.crit}% ×2`, x + 16, y);
  c.textAlign = 'right'; c.fillStyle = fc.counter ? '#c81e12' : '#12805c';
  c.fillText(fc.counter ? `Counter ${fc.counter.dmg} dmg · ${fc.counter.hit}%` : 'No counter', x + w - 16, y);
  y += 26;
  c.textAlign = 'center'; c.font = 'bold 14.5px system-ui'; c.fillStyle = '#0e5566';
  c.fillText('Click the target again (or Enter) to strike · Esc cancels', x + w / 2, y);
  return y + 16;
}
function unitCard(c, x, y, w) {
  const u = S.selected || S.hoverUnit;
  if (!u) {
    c.fillStyle = '#7a3b12'; c.font = 'bold 20px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText('Command the caravan guard', x + 4, y + 14);
    c.fillStyle = '#5d4630'; c.font = '16px system-ui';
    y = wrap(c, 'Select a hero: blue tiles are movement, red rings are targets. Red arrows show exactly what each raider will do on their turn — step aside, shove them off-line, or strike first.', x + 4, y + 44, w - 8, 22);
    return y + 6;
  }
  portrait(c, u, x + 2, y, 86, {});
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#3a2a1a'; c.font = 'bold 24px Georgia, serif';
  c.fillText(u.kind === 'hero' ? `${u.name} · ${u.title}` : u.title, x + 100, y + 18);
  c.font = 'bold 15.5px system-ui'; c.fillStyle = u.kind === 'hero' ? '#0e7c86' : '#a33b12';
  c.fillText(u.kind === 'hero' ? `Level ${u.level} · ${u.cls.role}` : u.cls.desc, x + 100, y + 44);
  c.fillStyle = '#3a2a1a'; c.font = 'bold 16.5px system-ui';
  const range = u.minR === u.maxR ? u.maxR : `${u.minR}–${u.maxR}`;
  c.fillText(`HP ${u.hp}/${u.maxHp}   Move ${u.move}   ATK ${u.atk}   Range ${range}   Crit ${u.crit}%`, x + 100, y + 70);
  y += 98;
  if (u.kind === 'hero') {
    c.fillStyle = '#efe0bd'; rr(c, x, y, w, 64, 10); c.fill(); c.strokeStyle = 'rgba(122,74,38,.45)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#7a3b12'; c.font = 'bold 16.5px system-ui'; c.textAlign = 'left';
    c.fillText(`✦ ${u.cls.ability.name}  ${u.cd > 0 ? `(cooldown ${u.cd})` : '(ready)'}`, x + 12, y + 18);
    c.fillStyle = '#5d4630'; c.font = '15px system-ui';
    wrap(c, u.cls.ability.desc + '  ' + u.cls.passive, x + 12, y + 42, w - 24, 19, 2);
    y += 74;
  } else {
    c.fillStyle = '#5d4630'; c.font = '15.5px system-ui';
    y = wrap(c, u.boss ? 'The Warlord telegraphs a war-beast charge line and a 3×3 slam on alternating turns. Keep the wagon out of both.' : 'Its red arrow is a promise: that tile takes that damage unless you move, push, or kill it first.', x + 4, y + 8, w - 8, 21);
    y += 4;
  }
  return y;
}
function rightPanel(c) {
  const x = 856, y = 96, w = 410, h = 621;
  panel(c, x, y, w, h);
  let cy = y + 16;
  cy = S.forecast ? forecastCard(c, x + 16, cy, w - 32) : unitCard(c, x + 16, cy, w - 32);
  // objective checklist
  cy += 8;
  c.fillStyle = '#0b3d4a'; rr(c, x + 16, cy, w - 32, 86, 10); c.fill();
  c.fillStyle = '#ffe9bd'; c.font = 'bold 16px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(`◎ OBJECTIVE — ${MISSIONS[S.mission].name}`, x + 30, cy + 20);
  c.fillStyle = '#fff'; c.font = '15.5px system-ui';
  c.fillText(`Defeat all raiders: ${S.foes.length - aliveFoes().length}/${S.foes.length} down`, x + 30, cy + 46);
  c.fillText(`Wagon: ${S.wagon.hp}/${S.wagon.maxHp} HP${S.wagon.hp <= 12 ? ' · CRITICAL!' : ''}`, x + 30, cy + 68);
  const frac = S.wagon.hp / S.wagon.maxHp;
  c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, x + 252, cy + 60, 114, 12, 6); c.fill();
  c.fillStyle = frac > .35 ? '#2ee6a8' : '#ff5a3c'; rr(c, x + 252, cy + 60, Math.max(6, 114 * frac), 12, 6); c.fill();
  cy += 100;
  // terrain readout
  const t = S.hover ? terrainAt(S.hover.x, S.hover.y) : null;
  c.fillStyle = '#5d4630'; c.font = 'bold 14.5px system-ui'; c.textAlign = 'left';
  c.fillText(t ? `Tile: ${TERRAIN[t].name}` : 'Terrain: cliff +15 hit · rock −20 · scrub −10 · oasis heals', x + 18, cy);
  cy += 24;
  // combat log
  c.fillStyle = '#7a3b12'; c.font = 'bold 15px system-ui'; c.fillText('CARAVAN LOG', x + 18, cy); cy += 8;
  c.font = '14.5px system-ui';
  const lines = [];
  for (const entry of S.log.slice(-7)) {
    const words = entry.msg.split(' '); let line = '';
    for (const wd of words) { if (c.measureText(line + wd).width > w - 44 && line) { lines.push({ t: line.trim(), color: entry.color }); line = ''; } line += wd + ' '; }
    if (line.trim()) lines.push({ t: line.trim(), color: entry.color });
  }
  for (const ln of lines.slice(-7)) { cy += 19; c.fillStyle = ln.color; c.fillText('· ' + ln.t, x + 18, cy); }
}
function actionBar(c) {
  const y = 728, h = 62;
  c.fillStyle = '#f7e3ba'; rr(c, 14, y - 6, 842, h + 12, 12); c.fill();
  c.strokeStyle = 'rgba(122,74,38,.5)'; c.lineWidth = 2; c.stroke();
  const u = S.selected;
  const canAct = u && !u.acted && S.phase === 'player' && !S.busy;
  button(c, 'mode-move', 24, y, 118, h, u ? `➜ Move\n${u.moved ? 'moved' : u.move + ' tiles'}` : '➜ Move', { disabled: !canAct || u.moved, active: S.mode === 'move', font: 16 });
  button(c, 'mode-attack', 150, y, 132, h, u ? `⚔ Attack\nrange ${u.minR}–${u.maxR}` : '⚔ Attack', { disabled: !canAct, active: S.mode === 'attack', color: '#8c1f2f', font: 16 });
  button(c, 'mode-ability', 290, y, 196, h, u ? `✦ ${u.cls.ability.name}\n${u.cd > 0 ? 'cooldown ' + u.cd : 'ready'}` : '✦ Ability', { disabled: !canAct || u.cd > 0, active: S.mode === 'ability', color: '#6d3bbf', font: 16 });
  button(c, 'wait', 494, y, 104, h, '◷ Wait', { disabled: !canAct, font: 17 });
  button(c, 'undo', 606, y, 104, h, '↩ Undo\nmove', { disabled: !S.undo || S.busy, font: 15 });
  button(c, 'end-turn', 718, y, 128, h, S.phase === 'player' ? 'END TURN ▶\n(E)' : 'RAIDERS…', { disabled: S.phase !== 'player' || S.busy, color: '#c7512f', font: 17 });
  // nav to meta screens
  const nx = 856, nw = 98;
  button(c, 'nav-campaign', nx, y, nw, h, '🗺\nCampaign', { font: 14.5 });
  button(c, 'nav-roster', nx + 104, y, nw, h, '👥\nRoster', { font: 14.5 });
  button(c, 'nav-shop', nx + 208, y, nw, h, '◉\nGear Shop', { font: 14.5 });
  button(c, 'nav-bestiary', nx + 312, y, nw, h, '📖\nBestiary', { font: 14.5 });
}
export function drawHUD(c) {
  S.buttons = [];
  topBar(c); ribbon(c); rightPanel(c); actionBar(c);
  if (S.banner && S.banner.t < 2.4) {
    const a = S.banner.t < .3 ? S.banner.t / .3 : S.banner.t > 1.9 ? Math.max(0, (2.4 - S.banner.t) / .5) : 1;
    c.globalAlpha = a;
    c.fillStyle = 'rgba(11,45,56,.88)'; rr(c, 240, 330, 800, 104, 16); c.fill();
    c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffe9bd'; c.font = 'bold 42px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(S.banner.text, 640, 368);
    c.font = '19px system-ui'; c.fillStyle = '#fff'; c.fillText(S.banner.sub, 640, 406);
    c.globalAlpha = 1;
  }
}

// render-board.js — painted canyon terrain, the water wagon, overlays, telegraph arrows, units.
import { S, W, H, TILE, BX, BY, tileCX, tileCY, terrainAt, allUnits } from './state.js';
import { drawFigure, drawWarlord, hpBar, rr, circle } from './render-units.js';

function hash(x, y, n) { let h = (x * 374761393 + y * 668265263 + n * 2246822519) >>> 0; h = (h ^ (h >> 13)) * 1274126177 >>> 0; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }
function poly(c, pts, fill, stroke) {
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.8; c.stroke(); }
}
function sandBase(c, x, y, px, py) {
  const v = hash(x, y, 1);
  const g = c.createLinearGradient(px, py, px + TILE, py + TILE);
  g.addColorStop(0, v > .5 ? '#f0c078' : '#eab26a'); g.addColorStop(1, v > .5 ? '#e2a558' : '#dda050');
  c.fillStyle = g; c.fillRect(px, py, TILE, TILE);
  c.strokeStyle = 'rgba(255,230,180,.5)'; c.lineWidth = 2;
  c.beginPath(); c.arc(px + TILE * (0.2 + v * .6), py + TILE * 1.05, TILE * .55, Math.PI * 1.15, Math.PI * 1.7); c.stroke();
  for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? 'rgba(160,100,44,.35)' : 'rgba(255,236,190,.55)'; circle(c, px + hash(x, y, i + 2) * TILE, py + hash(x, y, i + 9) * TILE, 1.3 + hash(x, y, i + 20) * 1.8); }
}
function drawTerrain(c, x, y) {
  const px = BX + x * TILE, py = BY + y * TILE, t = terrainAt(x, y);
  if (t === 'X' || t === 'B') {
    const g = c.createLinearGradient(px, py, px, py + TILE);
    g.addColorStop(0, '#7a4a2a'); g.addColorStop(.35, '#4a2c18'); g.addColorStop(1, '#2a1a0e');
    c.fillStyle = g; c.fillRect(px, py, TILE, TILE);
    c.strokeStyle = 'rgba(230,160,96,.4)'; c.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) { const sx = px + hash(x, y, i + 30) * 34; c.beginPath(); c.moveTo(sx, py + 8 + i * 16); c.lineTo(sx + 26, py + 3 + i * 16); c.stroke(); }
    c.strokeStyle = 'rgba(20,10,4,.6)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(px + 18 + hash(x,y,40)*30, py); c.lineTo(px + 12 + hash(x,y,41)*30, py + TILE); c.stroke();
    poly(c, [[px, py], [px + 16, py], [px + 8, py + 14], [px, py + 22]], '#c98a4e');
    poly(c, [[px + TILE, py + TILE], [px + TILE - 18, py + TILE], [px + TILE - 8, py + TILE - 14], [px + TILE, py + TILE - 24]], '#c98a4e');
    if (t === 'B') { // rope bridge
      c.fillStyle = '#8a5a30'; c.fillRect(px - 2, py + 20, TILE + 4, 30);
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#a06a38' : '#96622f'; c.fillRect(px + i * 14, py + 21, 12, 28); }
      c.strokeStyle = '#5d3a24'; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(px - 2, py + 18); c.quadraticCurveTo(px + TILE / 2, py + 27, px + TILE + 2, py + 18); c.stroke();
      c.beginPath(); c.moveTo(px - 2, py + 52); c.quadraticCurveTo(px + TILE / 2, py + 43, px + TILE + 2, py + 52); c.stroke();
    }
    return;
  }
  sandBase(c, x, y, px, py);
  if (t === 'H') {
    c.fillStyle = 'rgba(90,48,20,.55)'; c.fillRect(px + 5, py + TILE - 13, TILE - 2, 13); c.fillRect(px + TILE - 11, py + 6, 11, TILE - 6);
    const g = c.createLinearGradient(px, py, px, py + TILE);
    g.addColorStop(0, '#eeb26e'); g.addColorStop(1, '#cf8438');
    c.fillStyle = g; rr(c, px + 4, py + 3, TILE - 12, TILE - 14, 7); c.fill();
    c.strokeStyle = 'rgba(150,84,36,.65)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(146,76,30,.75)'; c.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(px + 9, py + 16 + i * 15); c.lineTo(px + TILE - 20 - i * 7, py + 12 + i * 15); c.stroke(); }
    poly(c, [[px + TILE - 26, py + 8], [px + TILE - 14, py + 8], [px + TILE - 20, py + 20]], '#fff0c8'); // sun glint marker
  } else if (t === 'R') {
    const rocks = [[18, 52, 30, 40], [44, 46, 34, 48], [30, 60, 24, 26]];
    for (const [rx, ry, rw, rh] of rocks) {
      poly(c, [[px + rx - rw / 2, py + ry], [px + rx - rw / 4, py + ry - rh], [px + rx + rw / 4, py + ry - rh - 4], [px + rx + rw / 2, py + ry]], '#9a7a5c', 'rgba(70,44,24,.8)');
      poly(c, [[px + rx - rw / 4, py + ry - rh], [px + rx + rw / 4, py + ry - rh - 4], [px + rx + 4, py + ry - rh * .45]], '#c4a075');
    }
  } else if (t === 's') {
    c.strokeStyle = '#3e7d3a'; c.lineWidth = 7; c.lineCap = 'round';
    const cx = px + 24, cy = py + 52;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - 30); c.stroke();
    c.lineWidth = 5.4; c.beginPath(); c.moveTo(cx, cy - 18); c.lineTo(cx - 11, cy - 18); c.lineTo(cx - 11, cy - 28); c.stroke();
    c.beginPath(); c.moveTo(cx, cy - 24); c.lineTo(cx + 11, cy - 24); c.lineTo(cx + 11, cy - 34); c.stroke();
    circle(c, cx, cy - 33, 3.6, '#ff7a9a');
    for (let i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? '#5a8f3e' : '#7a9a44'; c.lineWidth = 2.6; const bx = px + 42 + hash(x, y, i) * 20; c.beginPath(); c.moveTo(bx, py + 60); c.quadraticCurveTo(bx - 6, py + 44, bx - 10 + i * 3, py + 36); c.stroke(); }
  } else if (t === 'O') {
    c.fillStyle = '#d9b878'; c.beginPath(); c.ellipse(px + TILE / 2, py + TILE / 2 + 4, 32, 27, 0, 0, Math.PI * 2); c.fill();
    const g = c.createRadialGradient(px + 26, py + 24, 4, px + TILE / 2, py + TILE / 2, 34);
    g.addColorStop(0, '#8ff0e2'); g.addColorStop(.6, '#22b8c4'); g.addColorStop(1, '#0e7c9c');
    c.fillStyle = g; c.beginPath(); c.ellipse(px + TILE / 2, py + TILE / 2 + 3, 29, 24, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(px + TILE / 2, py + TILE / 2 + 3, 17, 12, 0, .4, 2.4); c.stroke();
    c.beginPath(); c.ellipse(px + TILE / 2 - 6, py + TILE / 2 - 4, 9, 6, 0, 3.4, 5.6); c.stroke();
    // palm fronds top corner
    c.strokeStyle = '#2e7d4f'; c.lineWidth = 3.6; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * .55; c.beginPath(); c.moveTo(px + 58, py + 12); c.quadraticCurveTo(px + 58 + Math.cos(a) * 15, py + 12 + Math.sin(a) * 13, px + 58 + Math.cos(a) * 24, py + 16 + Math.sin(a) * 18); c.stroke(); }
  } else if (t === '~') {
    c.fillStyle = 'rgba(196,138,74,.4)'; c.fillRect(px, py, TILE, TILE);
    c.strokeStyle = 'rgba(255,224,170,.8)'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(px + 20 + i * 14, py + 22 + i * 13, 13 - i * 2.4, .6, 4.6); c.stroke(); }
    c.strokeStyle = 'rgba(150,94,40,.65)'; c.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(px + 4, py + 12 + i * 16); c.quadraticCurveTo(px + 34, py + 4 + i * 16, px + TILE - 4, py + 14 + i * 16); c.stroke(); }
  }
}
export function drawWagon(c) {
  const w = S.wagon; if (!w) return;
  const x = BX + w.x * TILE, y = BY + w.y * TILE, cx = x + TILE, cy = y + TILE / 2;
  c.beginPath(); c.ellipse(cx, y + TILE - 4, 64, 10, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(70,38,16,.35)'; c.fill();
  // wheels
  for (const wx of [x + 26, x + TILE + 44]) {
    circle(c, wx, y + 56, 15, '#5d3a24'); c.strokeStyle = '#3a2415'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#c98a4e'; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(wx - Math.cos(a) * 12, y + 56 - Math.sin(a) * 12); c.lineTo(wx + Math.cos(a) * 12, y + 56 + Math.sin(a) * 12); c.stroke(); }
    circle(c, wx, y + 56, 4.4, '#ffd166');
  }
  // bed + canopy
  c.fillStyle = '#8a5a30'; rr(c, x + 8, y + 34, TILE * 2 - 16, 18, 4); c.fill(); c.strokeStyle = 'rgba(58,36,21,.85)'; c.lineWidth = 2; c.stroke();
  const g = c.createLinearGradient(x, y, x, y + 44); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#e8cf9e');
  c.fillStyle = g; c.beginPath(); c.moveTo(x + 8, y + 40); c.quadraticCurveTo(cx - 18, y - 24, x + TILE + 30, y + 40); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(160,110,60,.55)'; c.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 26 + i * 26, y + 37); c.quadraticCurveTo(x + 30 + i * 26, y + 2, x + 40 + i * 24, y + 10); c.stroke(); }
  // water barrels — the objective cargo
  for (let i = 0; i < 3; i++) {
    const bx = x + TILE + 26 + i * 25;
    c.fillStyle = '#0e7c9c'; rr(c, bx, y + 8, 22, 32, 5); c.fill(); c.strokeStyle = 'rgba(10,50,66,.9)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#8ff0e2'; c.fillRect(bx + 3, y + 11, 16, 6);
    c.strokeStyle = '#ffd166'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(bx, y + 24); c.lineTo(bx + 22, y + 24); c.stroke();
  }
  // flag + label + HP
  c.strokeStyle = '#5d3a24'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 14, y + 36); c.lineTo(x + 14, y - 14); c.stroke();
  poly(c, [[x + 14, y - 14], [x + 40, y - 8], [x + 14, y - 1]], '#0e7c9c', 'rgba(10,50,66,.8)');
  circle(c, x + 23, y - 8, 3.4, '#fff');
  hpBar(c, cx, y - 24, 92, w.hp, w.maxHp, true);
  c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fff'; c.strokeStyle = 'rgba(40,24,12,.9)'; c.lineWidth = 3.4;
  c.strokeText('WATER WAGON', cx, y + TILE + 12); c.fillText('WATER WAGON', cx, y + TILE + 12);
}
function arrow(c, x1, y1, x2, y2, color, width, dashed) {
  const mx = (x1 + x2) / 2, my = Math.max(BY + 6, Math.min(y1, y2) - 12 - Math.abs(x2 - x1) * .045);
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round';
  if (dashed) c.setLineDash([7, 7]);
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
  c.setLineDash([]);
  const a = Math.atan2(y2 - my, x2 - mx);
  poly(c, [[x2, y2], [x2 - Math.cos(a - .48) * 17, y2 - Math.sin(a - .48) * 17], [x2 - Math.cos(a + .48) * 17, y2 - Math.sin(a + .48) * 17]], color);
}
export function drawBoard(c) {
  // canyon frame
  c.fillStyle = '#8a4f26'; rr(c, BX - 9, BY - 9, W * TILE + 18, H * TILE + 18, 12); c.fill();
  c.fillStyle = '#a86434'; rr(c, BX - 5, BY - 5, W * TILE + 10, H * TILE + 10, 9); c.fill();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) drawTerrain(c, x, y);
  c.strokeStyle = 'rgba(120,70,32,.28)'; c.lineWidth = 1.4;
  for (let x = 0; x <= W; x++) { c.beginPath(); c.moveTo(BX + x * TILE, BY); c.lineTo(BX + x * TILE, BY + H * TILE); c.stroke(); }
  for (let y = 0; y <= H; y++) { c.beginPath(); c.moveTo(BX, BY + y * TILE); c.lineTo(BX + W * TILE, BY + y * TILE); c.stroke(); }
  // telegraphed AoE tiles
  const pulse = .16 + Math.sin(S.time * 4) * .05;
  for (const it of S.intents) if (it.tiles) for (const t of it.tiles) {
    if (t.x < 0 || t.y < 0 || t.x >= W || t.y >= H) continue;
    c.fillStyle = `rgba(220,40,30,${pulse + .1})`; c.fillRect(BX + t.x * TILE + 2, BY + t.y * TILE + 2, TILE - 4, TILE - 4);
    c.strokeStyle = 'rgba(190,26,20,.75)'; c.lineWidth = 2; c.strokeRect(BX + t.x * TILE + 3, BY + t.y * TILE + 3, TILE - 6, TILE - 6);
  }
  // move field + range rings
  if (S.selected && S.phase === 'player' && !S.selected.acted) {
    if (S.mode === 'move' && !S.selected.moved) for (const n of S.moveField.values()) {
      c.fillStyle = 'rgba(20,130,255,.15)'; rr(c, BX + n.x * TILE + 3, BY + n.y * TILE + 3, TILE - 6, TILE - 6, 8); c.fill();
      c.strokeStyle = 'rgba(16,100,235,.55)'; c.lineWidth = 2; c.stroke();
      circle(c, tileCX(n.x), tileCY(n.y), 3.4, 'rgba(255,255,255,.85)');
    }
    if (S.mode !== 'move') for (const u of allUnits()) {
      if (S.act.isTargetable && S.act.isTargetable(u)) {
        c.strokeStyle = u.kind === 'foe' ? '#e02b1d' : '#12a150'; c.lineWidth = 3.4;
        rr(c, BX + u.x * TILE + 3, BY + u.y * TILE + 3, TILE * (u.w || 1) - 6, TILE * (u.h || 1) - 6, 9); c.stroke();
      }
    }
    if (S.pathPreview.length > 1) {
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.setLineDash([2, 9]); c.lineCap = 'round';
      c.beginPath(); S.pathPreview.forEach((p, i) => i ? c.lineTo(tileCX(p.x), tileCY(p.y)) : c.moveTo(tileCX(p.x), tileCY(p.y))); c.stroke(); c.setLineDash([]);
    }
  }
  // telegraph arrows (under figures, badges later)
  for (const it of S.intents) {
    if (it.foe.dead) continue;
    const fx = it.foe.px, fy = it.foe.py - 34;
    if (it.type === 'move') { arrow(c, fx, fy + 18, tileCX(it.dest.x), tileCY(it.dest.y), 'rgba(90,60,40,.75)', 3.4, true); continue; }
    const color = it.type === 'heal' ? '#12a150' : it.type === 'hex' ? '#7d3bd1' : '#e02b1d';
    arrow(c, fx, fy, tileCX(it.target.x), tileCY(it.target.y) - 12, color, it.foe.boss ? 7 : 5);
    c.strokeStyle = color; c.lineWidth = 3;
    rr(c, BX + it.target.x * TILE + 4, BY + it.target.y * TILE + 4, TILE - 8, TILE - 8, 9); c.stroke();
  }
  if (S.forecast) { // forecast target ring, visible in any mode
    const d = S.forecast.defender;
    c.strokeStyle = '#e02b1d'; c.lineWidth = 4;
    rr(c, BX + d.x * TILE + 2, BY + d.y * TILE + 2, TILE * (d.w || 1) - 4, TILE * (d.h || 1) - 4, 10); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.8;
    rr(c, BX + d.x * TILE + 6, BY + d.y * TILE + 6, TILE * (d.w || 1) - 12, TILE * (d.h || 1) - 12, 8); c.stroke();
  }
  drawWagon(c);
  // figures sorted by row
  const units = allUnits().sort((a, b) => (a.y + (a.h || 1)) - (b.y + (b.h || 1)));
  for (const u of units) {
    const cx = u.boss ? BX + (u.x + 1) * TILE : u.px;
    const feet = u.boss ? BY + (u.y + 2) * TILE - 8 : u.py + 27;
    const bob = u.anim ? Math.abs(Math.sin(S.time * 14)) * -4 : Math.sin(S.time * 2.2 + u.x * 1.7 + u.y) * 1.6;
    if (S.selected === u) {
      c.strokeStyle = '#fff'; c.lineWidth = 3.6; c.beginPath(); c.ellipse(cx, feet + 3, u.boss ? 66 : 27, 10, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#ffd166'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(cx, feet + 3, u.boss ? 72 : 32, 12.5, 0, 0, Math.PI * 2); c.stroke();
    }
    if (u.boss) drawWarlord(c, cx, BY + (u.y + 1) * TILE, 1, u.flash, bob * .5);
    else drawFigure(c, u.id, u.cls, u.px, feet, 1.1, u.face, { flash: u.flash, bob });
    if (u.acted && u.kind === 'hero') { c.fillStyle = 'rgba(60,44,30,.38)'; rr(c, u.px - 24, feet - 72, 48, 74, 10); c.fill(); }
    hpBar(c, cx, feet + 9, u.boss ? 110 : 52, u.hp, u.maxHp, u.kind === 'hero');
    if (u.kind === 'hero') { // level badge
      circle(c, u.px - 24, feet - 62, 10, '#1f7a8c'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#fff'; c.font = 'bold 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(u.level, u.px - 24, feet - 61.4);
    }
    if (u.marked) {
      c.strokeStyle = '#e02b1d'; c.lineWidth = 3; circle(c, cx, feet - (u.boss ? 118 : 82), 11); c.stroke();
      c.beginPath(); c.moveTo(cx - 16, feet - (u.boss ? 118 : 82)); c.lineTo(cx + 16, feet - (u.boss ? 118 : 82));
      c.moveTo(cx, feet - (u.boss ? 134 : 98)); c.lineTo(cx, feet - (u.boss ? 102 : 66)); c.stroke();
    }
    if (u.acted && u.kind === 'hero') { c.fillStyle = '#fff'; c.font = 'bold 17px system-ui'; c.textAlign = 'center'; c.fillText('✓', u.px + 22, feet - 60); }
  }
  // intent damage badges on top
  const badgeSeen = {};
  for (const it of S.intents) {
    if (it.foe.dead || it.type === 'move') continue;
    const bk = it.target.x + ',' + it.target.y; badgeSeen[bk] = (badgeSeen[bk] || 0) + 1;
    const bx = BX + it.target.x * TILE + TILE - 13 - (badgeSeen[bk] - 1) * 32, by = BY + it.target.y * TILE + 14;
    const color = it.type === 'heal' ? '#12a150' : it.type === 'hex' ? '#7d3bd1' : '#c81e12';
    circle(c, bx, by, 15, color); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 15px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(it.type === 'heal' ? '+10' : String(it.dmg), bx, by + .6);
    if (it.label) {
      c.font = 'bold 11px system-ui';
      const tw = c.measureText(it.label).width + 14;
      c.fillStyle = 'rgba(90,10,8,.88)'; rr(c, tileCX(it.target.x) - tw / 2, BY + it.target.y * TILE + 3, tw, 18, 6); c.fill();
      c.fillStyle = '#ffd9d2'; c.fillText(it.label, tileCX(it.target.x), BY + it.target.y * TILE + 12.6);
    }
  }
  // keyboard cursor
  if (S.screen === 'battle') {
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.4; c.setLineDash([6, 5]);
    rr(c, BX + S.cursor.x * TILE + 2, BY + S.cursor.y * TILE + 2, TILE - 4, TILE - 4, 8); c.stroke(); c.setLineDash([]);
  }
  // particles + floaters
  for (const p of S.particles) { c.globalAlpha = Math.max(0, 1 - p.t / p.life); circle(c, p.x, p.y, p.r, p.color); }
  c.globalAlpha = 1;
  for (const f of S.floaters) {
    c.globalAlpha = Math.max(0, 1 - f.t / 1.25);
    c.font = `bold ${f.big ? 27 : 20}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.strokeStyle = 'rgba(40,20,8,.92)'; c.lineWidth = 4.4; c.strokeText(f.text, f.x, f.y - f.t * 42);
    c.fillStyle = f.color; c.fillText(f.text, f.x, f.y - f.t * 42);
  }
  c.globalAlpha = 1;
}

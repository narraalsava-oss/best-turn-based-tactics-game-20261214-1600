// render-units.js — big silhouette-first figures: six hero classes, five raider kinds, the Warlord.
export function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (fill) { c.fillStyle = fill; c.fill(); } }
function poly(c, pts, fill, stroke) {
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
}
const OUT = 'rgba(46,26,14,.85)';

function weapon(c, id, x, y, s, face, trim) {
  c.save(); c.translate(x, y); c.scale(face * s, s); c.lineCap = 'round';
  if (id === 'shield') { // tower shield
    poly(c, [[6,-34],[26,-30],[26,16],[16,26],[6,16]], '#1f7a8c', OUT);
    poly(c, [[10,-28],[22,-25],[22,12],[16,19],[10,12]], '#2fa3b8');
    circle(c, 16, -8, 6, trim); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#dfe6ea'; c.lineWidth = 4; c.beginPath(); c.moveTo(-8, 4); c.lineTo(-20, -16); c.stroke();
  } else if (id === 'spear') {
    c.strokeStyle = '#7a4a26'; c.lineWidth = 4; c.beginPath(); c.moveTo(-16, 22); c.lineTo(26, -38); c.stroke();
    poly(c, [[26,-38],[34,-48],[24,-30]], '#e8edf0', OUT);
    poly(c, [[14,-22],[26,-16],[12,-12]], trim);
  } else if (id === 'archer') {
    c.strokeStyle = '#6e452a'; c.lineWidth = 4.5; c.beginPath(); c.arc(14, -12, 24, -1.25, 1.25); c.stroke();
    c.strokeStyle = '#fff6dd'; c.lineWidth = 1.6; c.beginPath();
    c.moveTo(14 + 24 * Math.cos(-1.25), -12 + 24 * Math.sin(-1.25)); c.lineTo(2, -12);
    c.lineTo(14 + 24 * Math.cos(1.25), -12 + 24 * Math.sin(1.25)); c.stroke();
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-6, -12); c.lineTo(30, -12); c.stroke();
    poly(c, [[30,-12],[22,-16],[22,-8]], '#e8edf0');
  } else if (id === 'keeper') {
    c.strokeStyle = '#5d3a24'; c.lineWidth = 4; c.beginPath(); c.moveTo(16, 24); c.lineTo(20, -34); c.stroke();
    circle(c, 20, -40, 8, '#2ee6d6'); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
    circle(c, 17, -43, 2.6, '#d8fff8');
    c.strokeStyle = 'rgba(46,230,214,.65)'; c.lineWidth = 2; c.beginPath(); c.arc(20, -40, 13, 0, Math.PI * 2); c.stroke();
  } else if (id === 'sapper') {
    circle(c, 18, -6, 10, '#3a2a20'); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
    circle(c, 18, -6, 6.5, '#ff7a2f'); circle(c, 15, -9, 2.4, '#ffd166');
    c.strokeStyle = '#ffd166'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(18, -16); c.quadraticCurveTo(24, -24, 20, -30); c.stroke();
    poly(c, [[-20,-18],[-8,-22],[-8,4],[-20,8]], '#5d3a24', OUT); // backpack
    circle(c, -14, -12, 4.5, '#ff9a3c');
  } else if (id === 'rider') {
    c.strokeStyle = '#e8edf0'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(10, -2); c.quadraticCurveTo(28, -14, 32, -30); c.stroke();
    c.beginPath(); c.moveTo(-10, 2); c.quadraticCurveTo(-26, -4, -30, -20); c.stroke();
    poly(c, [[-4,-30],[-30,-22],[-34,-12],[-8,-20]], trim, OUT); // wind scarf
  } else if (id === 'raider') {
    c.strokeStyle = '#e8edf0'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(26, -8, 28, -24); c.stroke();
    poly(c, [[-14,-16],[-4,-20],[-4,6],[-14,10]], '#4a2c1a', OUT);
  } else if (id === 'slinger') {
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(12, -14); c.quadraticCurveTo(30, -34, 22, -44); c.stroke();
    circle(c, 22, -45, 5, '#8d8578'); c.strokeStyle = OUT; c.lineWidth = 1.6; c.stroke();
    circle(c, -14, 2, 7, '#6e452a');
  } else if (id === 'brute') {
    c.strokeStyle = '#5d3a24'; c.lineWidth = 6; c.beginPath(); c.moveTo(14, 8); c.lineTo(26, -26); c.stroke();
    poly(c, [[16,-38],[38,-34],[36,-16],[16,-18]], '#6b6259', OUT); // stone maul
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, -34); c.lineTo(30, -20); c.stroke();
  } else if (id === 'stalker') {
    c.strokeStyle = '#cfd6ff'; c.lineWidth = 3.6;
    c.beginPath(); c.moveTo(10, -4); c.lineTo(28, -18); c.stroke();
    c.beginPath(); c.moveTo(-10, 0); c.lineTo(-26, -12); c.stroke();
  } else if (id === 'shaman') {
    c.strokeStyle = '#4a3520'; c.lineWidth = 4; c.beginPath(); c.moveTo(16, 24); c.lineTo(22, -36); c.stroke();
    poly(c, [[22,-52],[30,-38],[22,-30],[14,-38]], '#d8f79a', OUT);
    circle(c, 22, -41, 3.4, '#3d5a2a');
  }
  c.restore();
}
function headgear(c, id, x, y, s, color, trim) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (id === 'shield') { poly(c, [[-10,2],[-10,-10],[0,-16],[10,-10],[10,2]], '#9fb4bc', OUT); c.fillStyle = trim; c.fillRect(-2, -20, 4, 8); }
  else if (id === 'spear') { poly(c, [[-11,0],[0,-18],[11,0]], color, OUT); circle(c, 0, -18, 3.4, trim); }
  else if (id === 'archer') { c.fillStyle = color; c.beginPath(); c.arc(0, -2, 11, Math.PI, 0); c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); poly(c, [[8,-10],[20,-18],[12,-4]], trim, OUT); }
  else if (id === 'keeper') { c.strokeStyle = trim; c.lineWidth = 3.4; c.beginPath(); c.arc(0, -4, 11.5, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); circle(c, 0, -16, 3.6, '#2ee6d6'); }
  else if (id === 'sapper') { poly(c, [[-12,0],[12,0],[7,-9],[-7,-9]], '#5d3a24', OUT); circle(c, -7, -3, 4, '#222'); circle(c, 7, -3, 4, '#222'); circle(c, -7, -3, 1.8, '#ffb347'); circle(c, 7, -3, 1.8, '#ffb347'); }
  else if (id === 'rider') { poly(c, [[-11,2],[-8,-12],[8,-12],[11,2]], color, OUT); c.fillStyle = trim; c.fillRect(-11, -4, 22, 4); }
  else if (id === 'raider' || id === 'brute') { // horned helm
    poly(c, [[-11,2],[-9,-11],[9,-11],[11,2]], '#6b6259', OUT);
    c.strokeStyle = '#e8dcc0'; c.lineWidth = 4; c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(-20, -14, -19, -24); c.stroke();
    c.beginPath(); c.moveTo(9, -8); c.quadraticCurveTo(20, -14, 19, -24); c.stroke();
  }
  else if (id === 'slinger') { c.fillStyle = trim; c.beginPath(); c.ellipse(0, -6, 13, 6, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.8; c.stroke(); }
  else if (id === 'stalker') { poly(c, [[-12,6],[-10,-14],[0,-20],[10,-14],[12,6],[5,0],[-5,0]], color, OUT); }
  else if (id === 'shaman') { poly(c, [[-10,4],[-8,-14],[8,-14],[10,4]], '#e8dcc0', OUT); circle(c, -4, -5, 2.4, '#222'); circle(c, 4, -5, 2.4, '#222'); c.strokeStyle = '#a33b12'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, 1); c.lineTo(4, 1); c.stroke(); }
  c.restore();
}
/** Draw one figure centred at (x, feetY). s=1 ≈ 66px tall. */
export function drawFigure(c, id, cls, x, feetY, s, face, opts) {
  const o = opts || {};
  const bob = o.bob || 0;
  const big = id === 'brute' ? 1.22 : 1;
  s *= big;
  // shadow
  c.beginPath(); c.ellipse(x, feetY + 3 * s, 20 * s, 6 * s, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(70,38,16,.32)'; c.fill();
  const hipY = feetY - 22 * s + bob, shY = feetY - 46 * s + bob, headY = feetY - 56 * s + bob;
  // legs / boots
  c.strokeStyle = '#3a2a20'; c.lineWidth = 6.5 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 4 * s, hipY); c.lineTo(x - 9 * s, feetY - 2 * s); c.stroke();
  c.beginPath(); c.moveTo(x + 5 * s, hipY); c.lineTo(x + 11 * s, feetY - 2 * s); c.stroke();
  // cloak / torso — the silhouette
  const wTop = (id === 'brute' ? 16 : 11.5) * s, wBot = (id === 'brute' ? 19 : 13.5) * s;
  poly(c, [[x - wTop, shY], [x + wTop, shY], [x + wBot, hipY + 8 * s], [x - wBot, hipY + 8 * s]], cls.color, OUT);
  poly(c, [[x - wTop, shY], [x, shY + 6 * s], [x, hipY + 8 * s], [x - wBot, hipY + 8 * s]], 'rgba(255,255,255,.14)');
  c.fillStyle = cls.trim; c.fillRect(x - wBot + 2 * s, hipY + 1 * s, (wBot - 2 * s) * 2, 4.5 * s); // belt/sash
  // arms
  c.strokeStyle = cls.skin; c.lineWidth = 6 * s;
  c.beginPath(); c.moveTo(x + face * 10 * s, shY + 5 * s); c.lineTo(x + face * 17 * s, shY + 18 * s); c.stroke();
  c.beginPath(); c.moveTo(x - face * 10 * s, shY + 5 * s); c.lineTo(x - face * 16 * s, shY + 16 * s); c.stroke();
  weapon(c, id, x, shY + 14 * s, s * 1.22, face, cls.trim);
  // head + face
  circle(c, x, headY, 10 * s, cls.skin); c.strokeStyle = OUT; c.lineWidth = 1.8 * s; c.stroke();
  if (id !== 'shaman' && id !== 'stalker') {
    circle(c, x + face * 3.4 * s, headY - 1 * s, 1.5 * s, '#241610');
    c.strokeStyle = 'rgba(36,22,16,.7)'; c.lineWidth = 1.6 * s;
    c.beginPath(); c.arc(x + face * 2 * s, headY + 3.4 * s, 3 * s, 0.15 * Math.PI, 0.8 * Math.PI); c.stroke();
  } else if (id === 'stalker') { circle(c, x - 3.4 * s, headY - 1 * s, 1.7 * s, '#b8c0ff'); circle(c, x + 3.4 * s, headY - 1 * s, 1.7 * s, '#b8c0ff'); }
  headgear(c, id, x, headY - 4 * s, s, cls.color, cls.trim);
  if (o.flash > 0) { c.globalAlpha = Math.min(.75, o.flash); poly(c, [[x - wBot, headY - 16 * s], [x + wBot, headY - 16 * s], [x + wBot, feetY], [x - wBot, feetY]], '#ffffff'); c.globalAlpha = 1; }
}
/** The Canyon Warlord on its war-beast, spanning 2×2 tiles. (x,y) = centre of the 2×2 block. */
export function drawWarlord(c, x, y, s, flash, bob) {
  bob = bob || 0;
  c.beginPath(); c.ellipse(x, y + 58 * s, 62 * s, 13 * s, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(70,38,16,.35)'; c.fill();
  // legs
  c.strokeStyle = '#4a2c1e'; c.lineWidth = 13 * s; c.lineCap = 'round';
  for (const [lx, ly] of [[-38, 34], [-14, 42], [22, 42], [44, 32]]) { c.beginPath(); c.moveTo(x + lx * s, y + 18 * s + bob); c.lineTo(x + (lx + 4) * s, y + (ly + 22) * s); c.stroke(); }
  // beast body — armoured plates
  c.beginPath(); c.ellipse(x, y + 6 * s + bob, 64 * s, 37 * s, 0, 0, Math.PI * 2); c.fillStyle = '#6e3b2a'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.4 * s; c.stroke();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + (-36 + i * 24) * s, y - 2 * s + bob, 17 * s, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = 'rgba(255,209,102,.55)'; c.lineWidth = 3.4 * s; c.stroke(); }
  // head + horns + tusks (faces left, toward the wagon)
  const hx = x - 58 * s, hy = y - 8 * s + bob;
  c.beginPath(); c.ellipse(hx, hy, 27 * s, 21 * s, 0, 0, Math.PI * 2); c.fillStyle = '#7d4630'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.2 * s; c.stroke();
  c.strokeStyle = '#e8dcc0'; c.lineWidth = 6 * s;
  c.beginPath(); c.moveTo(hx + 8 * s, hy - 14 * s); c.quadraticCurveTo(hx - 6 * s, hy - 38 * s, hx - 26 * s, hy - 40 * s); c.stroke();
  c.beginPath(); c.moveTo(hx - 16 * s, hy + 10 * s); c.quadraticCurveTo(hx - 34 * s, hy + 6 * s, hx - 38 * s, hy - 8 * s); c.stroke();
  circle(c, hx - 8 * s, hy - 4 * s, 3.4 * s, '#ffcf3f'); circle(c, hx - 8 * s, hy - 4 * s, 1.6 * s, '#241610');
  c.fillStyle = '#3a2015'; c.beginPath(); c.ellipse(hx - 20 * s, hy + 6 * s, 5 * s, 3.4 * s, 0, 0, Math.PI * 2); c.fill();
  // tail
  c.strokeStyle = '#4a2c1e'; c.lineWidth = 7 * s; c.beginPath(); c.moveTo(x + 58 * s, y + bob); c.quadraticCurveTo(x + 82 * s, y + 18 * s, x + 76 * s, y + 44 * s); c.stroke();
  // saddle + rider with banner lance
  poly(c, [[x - 20 * s, y - 26 * s + bob], [x + 22 * s, y - 26 * s + bob], [x + 16 * s, y - 8 * s + bob], [x - 14 * s, y - 8 * s + bob]], '#8c1f2f', OUT);
  drawFigure(c, 'raider', { color: '#4a1420', trim: '#ffd166', skin: '#8a5a3b' }, x + 2 * s, y - 16 * s + bob, 1.08 * s, -1, {});
  c.strokeStyle = '#5d3a24'; c.lineWidth = 4.4 * s; c.beginPath(); c.moveTo(x - 14 * s, y - 34 * s + bob); c.lineTo(x - 52 * s, y - 84 * s + bob); c.stroke();
  poly(c, [[x - 52 * s, y - 84 * s + bob], [x - 20 * s, y - 76 * s + bob], [x - 46 * s, y - 62 * s + bob]], '#c22f2f', OUT);
  circle(c, x - 40 * s, y - 74 * s + bob, 4.6 * s, '#ffd166');
  if (flash > 0) { c.globalAlpha = Math.min(.6, flash); c.beginPath(); c.ellipse(x, y, 66 * s, 52 * s, 0, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; }
}
export function hpBar(c, x, y, w, hp, maxHp, hero) {
  c.fillStyle = 'rgba(30,18,10,.82)'; rr(c, x - w / 2 - 1.5, y - 1.5, w + 3, 9, 4); c.fill();
  const frac = Math.max(0, hp / maxHp);
  c.fillStyle = frac > .5 ? (hero ? '#2ee6a8' : '#ffb347') : frac > .25 ? '#ffd166' : '#ff5a3c';
  if (frac > 0) { rr(c, x - w / 2, y, Math.max(4, w * frac), 6, 3); c.fill(); }
  c.fillStyle = '#fff'; c.font = 'bold 10px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(`${hp}`, x, y + 3.4);
}

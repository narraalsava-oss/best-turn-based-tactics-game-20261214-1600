// render-screens.js — title, campaign map + roster, gear shop, bestiary, relic choice, result.
import { S, heroLevel, gearMods } from './state.js';
import { CLASSES, ENEMIES, BESTIARY_ORDER } from './data-units.js';
import { MISSIONS } from './data-maps.js';
import { GEAR, gearById, relicById } from './data-gear.js';
import { drawFigure, rr, circle } from './render-units.js';
import { panel, button, portrait, wrap } from './hud.js';

function fakeHero(cls) { return { kind: 'hero', id: cls.id, cls, name: cls.hero, title: cls.name, level: heroLevel(cls.id), hp: cls.hp, maxHp: cls.hp }; }
function fakeFoe(id) { const b = ENEMIES[id]; return { kind: 'foe', id, cls: b, name: b.name, title: b.name, boss: !!b.boss, hp: b.hp, maxHp: b.hp }; }
function backdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#f7d9a0'); g.addColorStop(.45, '#f0bd76'); g.addColorStop(1, '#df9c52');
  c.fillStyle = g; c.fillRect(0, 0, 1280, 800);
  circle(c, 1130, 96, 52, 'rgba(255,209,102,.95)'); circle(c, 1130, 96, 38, '#ffb347');
  c.fillStyle = 'rgba(160,84,40,.5)';
  c.beginPath(); c.moveTo(0, 800); c.lineTo(0, 620); c.lineTo(220, 560); c.lineTo(430, 640); c.lineTo(700, 570); c.lineTo(980, 650); c.lineTo(1280, 580); c.lineTo(1280, 800); c.closePath(); c.fill();
  c.fillStyle = 'rgba(122,58,28,.45)';
  c.beginPath(); c.moveTo(0, 800); c.lineTo(0, 700); c.lineTo(340, 650); c.lineTo(760, 720); c.lineTo(1280, 670); c.lineTo(1280, 800); c.closePath(); c.fill();
}
function header(c, title, sub) {
  c.fillStyle = '#0b3d4a'; c.fillRect(0, 0, 1280, 78);
  circle(c, 42, 39, 19, '#ffd166'); circle(c, 42, 39, 12, '#ffb347');
  c.fillStyle = '#fff6e3'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(title, 76, 40);
  c.font = 'bold 18px system-ui'; c.fillStyle = '#ffe9bd'; c.textAlign = 'right';
  c.fillText(sub, 1252, 40);
}
export function drawTitle(c) {
  S.buttons = [];
  const g = c.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#ffe3ae'); g.addColorStop(.5, '#f6c177'); g.addColorStop(1, '#e09a4e');
  c.fillStyle = g; c.fillRect(0, 0, 1280, 800);
  circle(c, 640, 210, 92, 'rgba(255,209,102,.95)'); circle(c, 640, 210, 68, '#ffb347');
  // mesa layers
  const mesa = (pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
  mesa([[0,800],[0,430],[180,430],[230,500],[420,500],[470,800]], '#b4652f');
  mesa([[1280,800],[1280,410],[1080,410],[1020,490],[860,490],[820,800]], '#a85a2a');
  mesa([[0,800],[0,610],[360,560],[760,620],[1280,570],[1280,800]], '#8a4a22');
  c.strokeStyle = 'rgba(255,220,170,.4)'; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 640 + i * 32); c.quadraticCurveTo(640, 600 + i * 32, 1280, 640 + i * 32); c.stroke(); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 88px Georgia, serif';
  c.strokeStyle = 'rgba(70,36,12,.9)'; c.lineWidth = 10; c.strokeText('SUNSPIRE', 640, 128);
  c.fillStyle = '#fff6e3'; c.fillText('SUNSPIRE', 640, 128);
  c.font = 'bold 54px Georgia, serif'; c.strokeText('C A R A V A N', 640, 196); c.fillStyle = '#0e7c86'; c.fillText('C A R A V A N', 640, 196);
  c.font = 'bold 21px system-ui'; c.fillStyle = '#5d3418';
  c.fillText('Turn-based tactics · escort the last water wagon through raider canyon', 640, 248);
  c.font = 'bold 18px system-ui'; c.fillStyle = '#7a3b12';
  c.fillText('6 classes · 5 raider kinds · 4 missions + the Canyon Warlord · every enemy move telegraphed', 640, 280);
  // the guard, big
  CLASSES.forEach((cls, i) => drawFigure(c, cls.id, cls, 330 + i * 124, 560, 1.55, 1, { bob: Math.sin(S.time * 2 + i) * 2 }));
  if (S.showHelp) {
    panel(c, 290, 300, 700, 250);
    c.fillStyle = '#7a3b12'; c.font = 'bold 24px Georgia, serif'; c.fillText('How to play', 640, 334);
    c.fillStyle = '#3a2a1a'; c.font = '17.5px system-ui'; c.textAlign = 'left';
    const lines = [
      '• Each hero moves + acts once per turn, in any order. Undo a move freely.',
      '• Red arrows telegraph exactly what raiders will do: tile + damage.',
      '• Step out of the arrow, shove the raider, or kill it before End Turn.',
      '• Cliff tops +15 hit · rock cover −20 · flank breaks cover · mark combos.',
      '• Win missions for coins, XP and relics. Buy gear between missions.',
      '• Mouse or keyboard: WASD/arrows, Enter, Tab, E end turn, C/R/B screens.',
    ];
    lines.forEach((ln, i) => c.fillText(ln, 330, 372 + i * 29));
    button(c, 'help-close', 560, 496, 160, 40, 'Close', { font: 17 });
  } else {
    button(c, 'title-continue', 470, 600, 340, 62, S.progress.cleared.length ? '▶  Continue the caravan' : '▶  Begin Mission 1 · Dry Ford', { color: '#0e7c86', font: 21 });
    button(c, 'title-campaign', 470, 676, 164, 50, '🗺 Campaign', { font: 17 });
    button(c, 'title-help', 646, 676, 164, 50, 'How to play', { font: 17 });
  }
}
function campaignMap(c, x, y, w, h) {
  panel(c, x, y, w, h, '#f3d9a8');
  c.save(); rr(c, x, y, w, h, 14); c.clip();
  // painted canyon country
  const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#f7cf8e'); g.addColorStop(1, '#e0a558');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(160,84,40,.55)';
  for (const [mx, my, mw, mh] of [[x+30,y+26,190,64],[x+470,y+18,220,74],[x+120,y+h-96,240,70],[x+520,y+h-110,190,66]]) {
    c.beginPath(); c.moveTo(mx, my + mh); c.lineTo(mx + 24, my); c.lineTo(mx + mw - 24, my); c.lineTo(mx + mw, my + mh); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,220,170,.5)'; c.fillRect(mx + 24, my, mw - 48, 9); c.fillStyle = 'rgba(160,84,40,.55)';
  }
  c.fillStyle = '#22b8c4'; c.beginPath(); c.ellipse(x + 368, y + 238, 58, 34, -.3, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x + 368, y + 238, 34, 18, -.3, .4, 2.6); c.stroke();
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const a = -2.7 + i * .6; c.beginPath(); c.moveTo(x + 416, y + 206); c.quadraticCurveTo(x + 416 + Math.cos(a) * 22, y + 206 + Math.sin(a) * 20, x + 416 + Math.cos(a) * 36, y + 214 + Math.sin(a) * 26); c.stroke(); }
  for (let i = 0; i < 90; i++) { const sx = x + ((i * 137) % w), sy = y + ((i * 89) % h); c.fillStyle = i % 2 ? 'rgba(160,100,44,.30)' : 'rgba(255,236,190,.5)'; circle(c, sx, sy, 1.6 + (i % 3)); }
  c.strokeStyle = '#3e7d3a'; c.lineWidth = 5; c.lineCap = 'round';
  for (const [cx2, cy2] of [[x+180,y+150],[x+580,y+330],[x+660,y+250],[x+90,y+190]]) {
    c.beginPath(); c.moveTo(cx2, cy2); c.lineTo(cx2, cy2 - 26); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(cx2, cy2 - 14); c.lineTo(cx2 - 10, cy2 - 14); c.lineTo(cx2 - 10, cy2 - 22); c.stroke();
    c.beginPath(); c.moveTo(cx2, cy2 - 19); c.lineTo(cx2 + 10, cy2 - 19); c.lineTo(cx2 + 10, cy2 - 27); c.stroke(); c.lineWidth = 5;
  }
  c.fillStyle = 'rgba(120,84,54,.8)';
  for (const [rx2, ry2] of [[x+240,y+360],[x+420,y+120],[x+700,y+360]]) { c.beginPath(); c.moveTo(rx2-18,ry2); c.lineTo(rx2-6,ry2-22); c.lineTo(rx2+12,ry2-18); c.lineTo(rx2+18,ry2); c.closePath(); c.fill(); }
  const nodes = [[x + 104, y + 322], [x + 300, y + 196], [x + 492, y + 300], [x + 648, y + 140]];
  c.strokeStyle = '#fff6e3'; c.lineWidth = 7; c.setLineDash([2, 14]); c.lineCap = 'round';
  c.beginPath(); nodes.forEach(([nx, ny], i) => i ? c.quadraticCurveTo((nodes[i-1][0] + nx) / 2, Math.min(nodes[i-1][1], ny) - 52, nx, ny) : c.moveTo(nx, ny)); c.stroke(); c.setLineDash([]);
  nodes.forEach(([nx, ny], i) => {
    const cleared = S.progress.cleared.includes(i), unlocked = i < S.progress.unlocked, pick = S.campaignPick === i;
    S.buttons.push({ id: 'mission-' + i, x: nx - 46, y: ny - 46, w: 92, h: 92, disabled: !unlocked });
    circle(c, nx, ny, pick ? 40 : 34, cleared ? '#12805c' : unlocked ? '#c7512f' : '#8a7a66');
    c.strokeStyle = pick ? '#ffd166' : '#fff6e3'; c.lineWidth = pick ? 5 : 3.4; c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 30px system-ui'; c.fillText(cleared ? '✓' : unlocked ? String(i + 1) : '🔒', nx, ny - 4);
    if (i === 3) { c.font = 'bold 10.5px system-ui'; c.fillText('WARLORD', nx, ny + 19); }
    c.font = 'bold 19px Georgia, serif';
    c.strokeStyle = 'rgba(70,36,12,.85)'; c.lineWidth = 4; c.strokeText(MISSIONS[i].name, nx, ny + 58);
    c.fillStyle = '#fff6e3'; c.fillText(MISSIONS[i].name, nx, ny + 58);
  });
  c.restore();
  c.fillStyle = '#7a3b12'; c.font = 'bold 17px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('🗺  CAMPAIGN — the road to Sunspire', x + 18, y + 24);
}
function rosterPanel(c, x, y, w, h) {
  panel(c, x, y, w, h);
  c.fillStyle = '#7a3b12'; c.font = 'bold 19px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText('👥 CARAVAN ROSTER — 6 classes', x + 18, y + 26);
  CLASSES.forEach((cls, i) => {
    const ry = y + 48 + i * 62;
    portrait(c, fakeHero(cls), x + 16, ry, 52, {});
    c.fillStyle = '#3a2a1a'; c.font = 'bold 17.5px system-ui'; c.textAlign = 'left';
    c.fillText(`${cls.hero} · ${cls.name}`, x + 80, ry + 13);
    c.font = '14.5px system-ui'; c.fillStyle = '#5d4630';
    c.fillText(`Lv ${heroLevel(cls.id)} · ${cls.role} · ✦ ${cls.ability.name}`, x + 80, ry + 34);
    const xp = (S.progress.xp[cls.id] || 0) % 100;
    c.fillStyle = '#e5d3ac'; rr(c, x + 80, ry + 44, w - 110, 8, 4); c.fill();
    c.fillStyle = '#0e7c86'; rr(c, x + 80, ry + 44, Math.max(6, (w - 110) * xp / 100), 8, 4); c.fill();
    const gear = S.progress.gear[cls.id];
    if (gear) { c.fillStyle = '#8c5a12'; c.font = 'bold 13.5px system-ui'; c.textAlign = 'right'; c.fillText(gearById(gear).name, x + w - 16, ry + 13); }
  });
}
export function drawCampaign(c) {
  S.buttons = []; backdrop(c);
  header(c, 'Campaign & Roster', `◉ ${S.progress.coins} coins · ${S.progress.cleared.length}/4 missions cleared · ${S.progress.relics.length} relics`);
  campaignMap(c, 28, 96, 752, 442);
  rosterPanel(c, 796, 96, 456, 442);
  const y = 554;
  if (S.relicChoices.length) {
    panel(c, 28, y, 1224, 218, '#0b3d4a');
    c.fillStyle = '#ffe9bd'; c.font = 'bold 25px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('✦ Choose a relic for the road ahead — pick 1 of 3 ✦', 640, y + 34);
    S.relicChoices.forEach((id, i) => {
      const r = relicById(id), cx = 70 + i * 404;
      panel(c, cx, y + 62, 372, 128, '#fff6e3');
      c.font = '44px system-ui'; c.fillStyle = '#b8860b'; c.fillText(r.icon, cx + 52, y + 116);
      c.textAlign = 'left'; c.fillStyle = '#3a2a1a'; c.font = 'bold 22px Georgia, serif';
      c.fillText(r.name, cx + 96, y + 96);
      c.font = '16.5px system-ui'; c.fillStyle = '#5d4630';
      wrap(c, r.desc, cx + 96, y + 118, 258, 18, 2);
      button(c, 'relic-' + i, cx + 96, y + 156, 150, 30, 'Take relic', { color: '#c7512f', font: 15.5 });
      c.textAlign = 'center';
    });
  } else {
    panel(c, 28, y, 1224, 218);
    const m = MISSIONS[S.campaignPick];
    c.fillStyle = '#3a2a1a'; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(`Mission ${S.campaignPick + 1} · ${m.name}`, 56, y + 42);
    c.font = '18px system-ui'; c.fillStyle = '#5d4630';
    c.fillText(`${m.sub}   ·   Reward ◉ ${m.reward} + ${m.xp} XP   ·   ${m.foes.length + (S.campaignPick === 3 ? 1 : 0)} raiders${S.campaignPick === 3 ? ' + the Warlord' : ''}`, 56, y + 80);
    c.font = '16px system-ui';
    wrap(c, 'Every raider telegraphs its exact move before you act. Protect the water wagon, use cliff tops and rock cover, shove brutes toward the chasm, and spend coins on gear between missions.', 56, y + 116, 760, 23, 2);
    if (S.progress.relics.length) {
      c.fillStyle = '#7a3b12'; c.font = 'bold 16px system-ui';
      c.fillText('Relics: ' + S.progress.relics.map(id => relicById(id).name).join(' · '), 56, y + 176);
    }
    button(c, 'start-mission', 880, y + 34, 330, 66, `▶  Start ${m.name}`, { color: '#c7512f', font: 22 });
    button(c, 'nav-shop', 880, y + 116, 160, 52, '◉ Gear Shop', { font: 17 });
    button(c, 'back', 1052, y + 116, 158, 52, '← Back', { font: 17 });
  }
}
export function drawRoster(c) {
  S.buttons = []; backdrop(c);
  header(c, 'Caravan Roster', '6 classes · levels, XP and equipped gear persist');
  CLASSES.forEach((cls, i) => {
    const x = 28 + (i % 3) * 414, y = 100 + Math.floor(i / 3) * 300, w = 398, h = 282;
    panel(c, x, y, w, h);
    portrait(c, fakeHero(cls), x + 18, y + 18, 110, {});
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#3a2a1a'; c.font = 'bold 25px Georgia, serif'; c.fillText(cls.hero, x + 144, y + 40);
    c.font = 'bold 18px system-ui'; c.fillStyle = cls.color; c.fillText(`${cls.name} · Lv ${heroLevel(cls.id)}`, x + 144, y + 70);
    c.font = '15.5px system-ui'; c.fillStyle = '#5d4630'; c.fillText(cls.role, x + 144, y + 96);
    const g = gearMods(cls.id);
    c.font = 'bold 16.5px system-ui'; c.fillStyle = '#3a2a1a';
    c.fillText(`HP ${cls.hp + g.hp} · Move ${cls.move + g.move} · ATK ${cls.atk + g.atk} · Range ${cls.minR}–${cls.maxR + g.range} · Crit ${cls.crit + g.crit}%`, x + 18, y + 150);
    c.fillStyle = '#efe0bd'; rr(c, x + 18, y + 166, w - 36, 66, 10); c.fill();
    c.fillStyle = '#7a3b12'; c.font = 'bold 16px system-ui'; c.fillText(`✦ ${cls.ability.name} (cooldown ${cls.ability.cd})`, x + 30, y + 186);
    c.fillStyle = '#5d4630'; c.font = '15px system-ui'; wrap(c, cls.ability.desc + ' ' + cls.passive, x + 30, y + 210, w - 60, 19, 2);
    const xp = (S.progress.xp[cls.id] || 0) % 100;
    c.fillStyle = '#e5d3ac'; rr(c, x + 18, y + 244, w - 150, 12, 6); c.fill();
    c.fillStyle = '#0e7c86'; rr(c, x + 18, y + 244, Math.max(8, (w - 150) * xp / 100), 12, 6); c.fill();
    c.fillStyle = '#5d4630'; c.font = 'bold 14.5px system-ui';
    c.fillText(`XP ${xp}/100`, x + w - 122, y + 251);
    const gear = S.progress.gear[cls.id];
    c.fillStyle = '#8c5a12'; c.fillText(gear ? `⚙ ${gearById(gear).name}` : '⚙ no gear', x + 18, y + 228);
  });
  button(c, 'back', 520, 716, 240, 54, '← Back to battle', { font: 18 });
}
export function drawShop(c) {
  S.buttons = []; backdrop(c);
  header(c, 'Caravan Gear Shop', `◉ ${S.progress.coins} coins · 8 pieces of gear · effects are real numbers`);
  const heroCls = CLASSES[S.shopHero];
  // hero picker column
  panel(c, 28, 96, 196, 470);
  c.fillStyle = '#7a3b12'; c.font = 'bold 16px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('EQUIP FOR', 126, 120);
  CLASSES.forEach((cls, i) => {
    const y = 138 + i * 70;
    S.buttons.push({ id: 'shop-hero-' + i, x: 42, y, w: 168, h: 62 });
    if (i === S.shopHero) { c.fillStyle = '#ffe0a3'; rr(c, 42, y, 168, 62, 10); c.fill(); c.strokeStyle = '#c7512f'; c.lineWidth = 2.6; c.stroke(); }
    portrait(c, fakeHero(cls), 50, y + 5, 52, {});
    c.textAlign = 'left'; c.fillStyle = '#3a2a1a'; c.font = 'bold 16.5px system-ui';
    c.fillText(cls.hero, 112, y + 22);
    c.font = '13.5px system-ui'; c.fillStyle = '#5d4630'; c.fillText(cls.name, 112, y + 42);
  });
  // gear grid 4×2
  GEAR.forEach((g, i) => {
    const x = 240 + (i % 4) * 212, y = 96 + Math.floor(i / 4) * 238, w = 198, h = 224;
    const owned = S.progress.owned.includes(g.id), equipped = S.progress.gear[heroCls.id] === g.id, pick = S.shopPick === g.id;
    panel(c, x, y, w, h, pick ? '#fff0c8' : '#fff6e3');
    if (pick) { c.strokeStyle = '#c7512f'; c.lineWidth = 3.6; rr(c, x, y, w, h, 14); c.stroke(); }
    S.buttons.push({ id: 'shop-gear-' + g.id, x, y, w, h: h - 52 });
    circle(c, x + w / 2, y + 52, 34, owned ? '#12805c' : '#b8860b');
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 36px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(g.icon, x + w / 2, y + 54);
    c.fillStyle = '#3a2a1a'; c.font = 'bold 19px Georgia, serif'; c.fillText(g.name, x + w / 2, y + 104);
    c.font = 'bold 13.5px system-ui'; c.fillStyle = '#8c5a12'; c.fillText(g.slot.toUpperCase(), x + w / 2, y + 126);
    c.font = '15.5px system-ui'; c.fillStyle = '#5d4630';
    wrap(c, g.desc, x + w / 2, y + 150, w - 28, 19, 2);
    c.textAlign = 'center';
    button(c, 'shop-buy-' + g.id, x + 24, y + h - 48, w - 48, 38,
      equipped ? '✓ Equipped' : owned ? `Equip to ${heroCls.hero}` : `Buy · ◉ ${g.price}`,
      { disabled: equipped || (!owned && S.progress.coins < g.price), color: owned ? '#12805c' : '#c7512f', font: 15.5 });
  });
  // stat before/after for picked gear
  const pick = gearById(S.shopPick), cur = gearMods(heroCls.id);
  const next = { ...cur }; const curGear = S.progress.gear[heroCls.id] ? gearById(S.progress.gear[heroCls.id]) : null;
  if (curGear) for (const k in curGear.mods) next[k] -= curGear.mods[k];
  for (const k in pick.mods) next[k] += pick.mods[k];
  panel(c, 240, 584, 848, 88, '#0b3d4a');
  portrait(c, fakeHero(heroCls), 258, 598, 60, {});
  c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9bd'; c.font = 'bold 19px system-ui';
  c.fillText(`${heroCls.hero} with ${pick.name}:`, 332, 612);
  c.fillStyle = '#fff'; c.font = 'bold 17.5px system-ui';
  const stat = (label, a, b) => `${label} ${a}${b !== a ? ' → ' + b : ''}`;
  c.fillText([stat('HP', heroCls.hp + cur.hp, heroCls.hp + next.hp), stat('ATK', heroCls.atk + cur.atk, heroCls.atk + next.atk),
    stat('Move', heroCls.move + cur.move, heroCls.move + next.move), stat('Hit', '+' + cur.hit, '+' + next.hit),
    stat('Crit', heroCls.crit + cur.crit + '%', heroCls.crit + next.crit + '%'), stat('Armor', cur.armor, next.armor)].join('   ·   '), 332, 644);
  button(c, 'back', 1104, 584, 148, 88, '← Back\nto battle', { font: 18 });
  panel(c, 1104, 96, 148, 470, '#0b3d4a');
  c.fillStyle = '#ffe9bd'; c.font = 'bold 16px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('RELICS', 1178, 122);
  c.font = '13.5px system-ui'; c.fillStyle = '#bfe8e2';
  c.fillText('kept all', 1178, 144); c.fillText('campaign', 1178, 162);
  const ownedRelics = S.progress.relics.length ? S.progress.relics : [];
  if (!ownedRelics.length) { c.fillStyle = '#8fb8b2'; c.font = '14px system-ui'; wrap(c, 'Win a mission to choose a relic.', 1178, 210, 124, 19, 4); c.textAlign = 'center'; }
  ownedRelics.forEach((id, i) => {
    const r = relicById(id), ry = 196 + i * 108;
    circle(c, 1178, ry, 27, '#b8860b'); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 27px system-ui'; c.fillText(r.icon, 1178, ry + 1);
    c.fillStyle = '#ffe9bd'; c.font = 'bold 14.5px system-ui';
    wrap(c, r.name, 1178, ry + 44, 132, 17, 2); c.textAlign = 'center';
  });
  c.fillStyle = '#8fb8b2'; c.font = '13px system-ui';
  wrap(c, 'Gear equips instantly. Stats update below.', 1178, 516, 124, 17, 3); c.textAlign = 'center';
  // bestiary strip
  panel(c, 28, 584, 196, 88);
  c.fillStyle = '#7a3b12'; c.font = 'bold 14.5px system-ui'; c.textAlign = 'center';
  c.fillText('BESTIARY', 126, 604);
  BESTIARY_ORDER.forEach((id, i) => {
    const seen = S.progress.bestiary.includes(id);
    portrait(c, fakeFoe(id), 40 + i * 30, 618, 27, { dim: !seen });
  });
  c.fillStyle = '#5d4630'; c.font = 'bold 13px system-ui';
  c.fillText(`${S.progress.bestiary.length}/6 raiders met · B`, 126, 658);
}
export function drawBestiary(c) {
  S.buttons = []; backdrop(c);
  header(c, 'Raider Bestiary', `${S.progress.bestiary.length}/6 kinds met · know them before they telegraph`);
  BESTIARY_ORDER.forEach((id, i) => {
    const b = ENEMIES[id], seen = S.progress.bestiary.includes(id);
    const x = 28 + (i % 3) * 414, y = 100 + Math.floor(i / 3) * 300, w = 398, h = 282;
    panel(c, x, y, w, h, seen ? '#fff6e3' : '#e8dcc4');
    portrait(c, fakeFoe(id), x + 18, y + 18, 110, { dim: !seen });
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#3a2a1a'; c.font = 'bold 26px Georgia, serif';
    c.fillText(seen ? b.name : '???', x + 144, y + 44);
    c.font = 'bold 16px system-ui'; c.fillStyle = '#a33b12';
    c.fillText(seen ? `HP ${b.hp} · Move ${b.move} · ATK ${b.atk} · Range ${b.minR}–${b.maxR}` : 'Not yet encountered', x + 144, y + 78);
    c.fillStyle = '#5d4630'; c.font = '16.5px system-ui';
    if (seen) wrap(c, b.desc + (id === 'brute' ? ' Its slam telegraphs a full 3×3.' : id === 'warlord' ? ' Charge line and slam alternate each turn.' : id === 'shaman' ? ' Green arrow = it will mend a raider.' : ' Watch its red arrow, then move, push, or kill.'), x + 18, y + 162, w - 36, 23, 3);
  });
  button(c, 'back', 520, 716, 240, 54, '← Back to battle', { font: 18 });
}
export function drawResult(c) {
  S.buttons = []; backdrop(c);
  const r = S.result || { win: true, coins: 0, xp: 0 };
  panel(c, 340, 150, 600, 470);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '76px system-ui'; c.fillText(r.win ? '☀' : '🌵', 640, 240);
  c.fillStyle = r.win ? '#12805c' : '#a33b12'; c.font = 'bold 52px Georgia, serif';
  c.fillText(r.win ? 'THE WAGON ROLLS ON' : 'THE CANYON WINS', 640, 322);
  c.fillStyle = '#3a2a1a'; c.font = '19px system-ui';
  wrap(c, r.win ? `Mission cleared in ${r.turns} turns. The caravan drinks tonight.` : r.reason || 'The wagon is lost. Regroup and ride again — gear and levels are kept.', 640, 372, 520, 26, 2);
  if (r.win) {
    c.font = 'bold 24px system-ui'; c.fillStyle = '#8c5a12';
    c.fillText(`Rewards:  ◉ +${r.coins} coins   ·   +${r.xp} XP to every hero`, 640, 446);
    c.font = '16.5px system-ui'; c.fillStyle = '#5d4630';
    c.fillText('Choose a relic next, then spend coins in the gear shop.', 640, 482);
  }
  button(c, 'result-continue', 470, 522, 340, 62, r.win ? '▶  Choose a relic' : '↩  Back to campaign', { color: '#c7512f', font: 21 });
}

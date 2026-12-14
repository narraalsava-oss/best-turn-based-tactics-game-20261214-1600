// shots.js — staged real game states for the four showcase screenshots (?shot=1..4).
import { S, tileCX, tileCY, log } from './state.js';
import { makeFoe } from './state.js';
import { moveField, pathTo } from './rules-pathfinding.js';

function place(u, x, y, hp) { u.x = x; u.y = y; u.px = tileCX(x); u.py = tileCY(y); if (hp) u.hp = hp; return u; }
function stageProgress() {
  S.progress = { unlocked: 3, coins: 185, levels: { shield: 3, spear: 2, archer: 3, keeper: 2, sapper: 2, rider: 3 },
    xp: { shield: 240, spear: 150, archer: 265, keeper: 130, sapper: 175, rider: 220 },
    gear: { archer: 'lens', shield: 'mail', rider: 'boots' }, owned: ['lens', 'mail', 'boots', 'sabre'],
    relics: ['banner'], bestiary: ['raider', 'slinger', 'brute', 'stalker', 'shaman'], cleared: [0, 1] };
}
export function applyShot(n, api) {
  api.setSeed(20261214);
  stageProgress();
  if (n === 1) {
    api.beginMission(0);
    S.turn = 3; S.wagon.hp = 31; S.progress.coins = 145;
    const [shield, spear, archer, keeper, sapper, rider] = S.heroes;
    place(shield, 5, 4, 29); place(spear, 4, 3, 24); place(archer, 4, 0, 21);
    place(keeper, 3, 6, 25); place(sapper, 4, 5, 19); place(rider, 7, 3, 22);
    sapper.cd = 1;
    const slinger = place(makeFoe('slinger', 8, 0), 8, 0, 9); slinger.marked = true; slinger.markTurns = 2;
    S.foes = [slinger,
      place(makeFoe('raider', 8, 3), 8, 3, 14),
      place(makeFoe('brute', 7, 4), 7, 4, 31),
      place(makeFoe('raider', 7, 5), 7, 5, 17),
      place(makeFoe('slinger', 9, 6), 9, 6, 16),
      place(makeFoe('stalker', 7, 6), 7, 6, 15),
      place(makeFoe('shaman', 10, 3), 10, 3, 18),
      place(makeFoe('raider', 9, 1), 9, 1, 0),
      place(makeFoe('raider', 9, 7), 9, 7, 0)];
    S.foes[7].dead = true; S.foes[8].dead = true;
    api.planIntents();
    api.selectHero(archer);
    S.mode = 'move'; S.moveField = moveField(archer, archer.move);
    S.pathPreview = pathTo(S.moveField, 6, 1);
    api.makeForecast(slinger, true);
    S.hover = { x: 8, y: 0 }; S.hoverUnit = slinger; S.cursor = { x: 4, y: 0 };
    S.log = [];
    log('Bram holds the rope bridge — Aegis aura covers the wagon.');
    log('Ilya marks the slinger in rock cover: +15 hit, +15 crit.');
    log('Red arrows: 6 raiders telegraph their exact strikes. Break them!');
  } else if (n === 2) {
    S.screen = 'campaign'; S.campaignPick = 2;
    S.relicChoices = ['kettle', 'mirror', 'drums'];
    S.heroes = []; S.foes = [];
  } else if (n === 3) {
    S.progress.coins = 230;
    S.progress.bestiary = ['raider', 'slinger', 'brute', 'stalker', 'shaman', 'warlord'];
    S.screen = 'shop'; S.shopHero = 2; S.shopPick = 'fang';
    S.heroes = []; S.foes = [];
  } else if (n === 4) {
    S.progress.unlocked = 4; S.progress.cleared = [0, 1, 2];
    S.progress.bestiary = ['raider', 'slinger', 'brute', 'stalker', 'shaman', 'warlord'];
    api.beginMission(3);
    S.turn = 5; S.wagon.hp = 9; S.progress.coins = 96;
    const [shield, spear, archer, keeper, sapper, rider] = S.heroes;
    place(shield, 8, 4, 24); place(spear, 7, 3, 18); place(archer, 4, 1, 16);
    place(keeper, 3, 4, 20); place(sapper, 3, 5, 15); place(rider, 7, 5, 19);
    const boss = S.foes.find(f => f.boss);
    boss.hp = 38; boss.marked = true; boss.markTurns = 2;
    const others = S.foes.filter(f => !f.boss);
    const spots = [[8, 2, 12], [10, 1, 16], [10, 7, 13], [9, 6, 11], [11, 5, 18], [7, 6, 29], [7, 7, 14]];
    others.forEach((f, i) => place(f, spots[i][0], spots[i][1], spots[i][2]));
    api.planIntents();
    api.selectHero(shield);
    S.mode = 'attack';
    api.makeForecast(boss, true);
    S.hover = { x: 9, y: 3 }; S.hoverUnit = boss; S.cursor = { x: 8, y: 4 };
    S.log = [];
    log('The Warlord telegraphs a war-beast CHARGE down the wagon lane!');
    log('Wagon at 9 HP — shove, block, or finish the beast this turn.');
    log('Ilya’s mark is on the Warlord: +15 hit, +15 crit for everyone.');
  }
  S.banner = { text: '', sub: '', t: 99 };
  try { localStorage.removeItem('sunspire-caravan-v1'); } catch (e) { /* staged state only */ }
}

// data-units.js — hero classes, raider kinds, and the Warlord: stats, ranges, abilities.
export const CLASSES = [
  { id:'shield', name:'Shieldbearer', hero:'Bram', role:'Wall · push · aura', hp:36, move:4, atk:9,  minR:1, maxR:1, crit:10, color:'#1f7a8c', trim:'#f2c14e', skin:'#8a5a3b',
    ability:{ name:'Shove', cd:2, desc:'Push a foe 2 tiles + 4 dmg. Chasm = +10.' }, passive:'Aegis aura: allies beside Bram take −3 damage.' },
  { id:'spear', name:'Spear Dancer', hero:'Sef', role:'Reach 2 · pierce line', hp:27, move:5, atk:10, minR:1, maxR:2, crit:15, color:'#c7512f', trim:'#ffe3a3', skin:'#6e452a',
    ability:{ name:'Piercing Line', cd:3, desc:'Spear through a line: 9 dmg to every foe in it.' }, passive:'Reach: strikes over one tile, no counter at range 2.' },
  { id:'archer', name:'Dust Archer', hero:'Ilya', role:'Range 2–5 · marks prey', hp:23, move:4, atk:9,  minR:2, maxR:5, crit:20, color:'#3e7d3a', trim:'#f6d365', skin:'#c98d5f',
    ability:{ name:'Hunter’s Mark', cd:2, desc:'Mark a foe: allies +15 hit, +15 crit on it.' }, passive:'High ground grants Ilya +1 range.' },
  { id:'keeper', name:'Oasis Keeper', hero:'Nura', role:'Healer · splash push', hp:25, move:4, atk:7,  minR:1, maxR:3, crit:10, color:'#0e7c86', trim:'#a7f3ea', skin:'#7a4a2e',
    ability:{ name:'Mend & Splash', cd:2, desc:'Heal an ally 13, or splash-push a foe 1 tile + 5.' }, passive:'Starts each turn healing allies on oasis tiles.' },
  { id:'sapper', name:'Ember Sapper', hero:'Tilo', role:'Fire pots · smoke', hp:24, move:4, atk:8,  minR:2, maxR:4, crit:15, color:'#8c3b12', trim:'#ffb347', skin:'#a06a42',
    ability:{ name:'Firepot', cd:3, desc:'Lob fire: 7 dmg in a 3×3, ignites scrub.' }, passive:'Smoke: Tilo’s tile gives allies beside him cover.' },
  { id:'rider', name:'Wind Rider', hero:'Zaya', role:'Fast · flank striker', hp:26, move:6, atk:11, minR:1, maxR:1, crit:25, color:'#6d3bbf', trim:'#ffd166', skin:'#5d3a24',
    ability:{ name:'Dash Strike', cd:3, desc:'Dash up to 4 tiles and strike for 11.' }, passive:'Flanking grants Zaya +4 damage.' },
];
export const ENEMIES = {
  raider:  { id:'raider',  name:'Raider',  hp:20, move:4, atk:8,  minR:1, maxR:1, crit:5,  color:'#7a2e22', trim:'#d9c27a', skin:'#8a5a3b', desc:'Canyon knife-man. Rushes the wagon.' },
  slinger: { id:'slinger', name:'Slinger', hp:16, move:4, atk:7,  minR:2, maxR:4, crit:10, color:'#8a5a1d', trim:'#f0d49a', skin:'#a06a42', desc:'Hurls stones from rock cover.' },
  brute:   { id:'brute',   name:'Brute',   hp:38, move:3, atk:12, minR:1, maxR:1, crit:5,  color:'#7a3548', trim:'#e0a458', skin:'#6e452a', desc:'Slam shakes a 3×3. Cannot be pushed.' },
  stalker: { id:'stalker', name:'Stalker', hp:18, move:6, atk:10, minR:1, maxR:1, crit:20, color:'#3d3870', trim:'#b8c0ff', skin:'#c98d5f', desc:'Blinks behind your line to flank.' },
  shaman:  { id:'shaman',  name:'Shaman',  hp:18, move:4, atk:6,  minR:2, maxR:4, crit:5,  color:'#3d5a2a', trim:'#d8f79a', skin:'#7a4a2e', desc:'Hexes heroes, mends raiders.' },
  warlord: { id:'warlord', name:'Canyon Warlord', hp:92, move:2, atk:16, minR:1, maxR:1, crit:10, color:'#4a1420', trim:'#ffd166', skin:'#8a5a3b', desc:'Rides a war-beast. Charge line + 3×3 slam.', boss:true },
};
export const BESTIARY_ORDER = ['raider','slinger','brute','stalker','shaman','warlord'];

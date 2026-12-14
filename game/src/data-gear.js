// data-gear.js — the caravan gear shop stock and between-mission relics (all numeric, all real).
export const GEAR = [
  { id:'lens',    name:'Sun Lens',       slot:'Charm',  price:40, icon:'◎', desc:'+5 hit on every attack',        mods:{ hit:5 } },
  { id:'sabre',   name:'Dawn Sabre',     slot:'Weapon', price:55, icon:'†', desc:'+2 attack damage',              mods:{ atk:2 } },
  { id:'mail',    name:'Sandmail Vest',  slot:'Armor',  price:50, icon:'▦', desc:'+6 max HP, −1 damage taken',    mods:{ hp:6, armor:1 } },
  { id:'boots',   name:'Dune Boots',     slot:'Boots',  price:45, icon:'»', desc:'+1 move',                       mods:{ move:1 } },
  { id:'fang',    name:'Scorpion Fang',  slot:'Charm',  price:60, icon:'✦', desc:'+15 crit chance',               mods:{ crit:15 } },
  { id:'aegis',   name:'Oasis Aegis',    slot:'Armor',  price:65, icon:'⬟', desc:'−2 damage taken, +4 max HP',    mods:{ armor:2, hp:4 } },
  { id:'bow',     name:'Longbow String', slot:'Weapon', price:70, icon:'⌒', desc:'+1 max range, +1 attack',       mods:{ range:1, atk:1 } },
  { id:'phial',   name:'Ember Phial',    slot:'Charm',  price:35, icon:'♨', desc:'Ability cooldowns −1',          mods:{ cd:1 } },
];
export const RELICS = [
  { id:'banner', name:'Sunspire Banner', icon:'⚑', desc:'All heroes +5 hit, always.' },
  { id:'kettle', name:'Bottomless Kettle', icon:'☕', desc:'Wagon heals 4 HP each turn.' },
  { id:'drums',  name:'War Drums', icon:'◉', desc:'All heroes +1 move on turn 1.' },
  { id:'mirror', name:'Mirage Mirror', icon:'◇', desc:'First hit on each hero each mission: −6.' },
  { id:'ledger', name:'Toll Ledger', icon:'▤', desc:'+25% coins from missions.' },
  { id:'saddle', name:'Storm Saddle', icon:'≋', desc:'Sandstorm tiles never hurt heroes.' },
];
export const gearById = (id) => GEAR.find(g => g.id === id);
export const relicById = (id) => RELICS.find(r => r.id === id);

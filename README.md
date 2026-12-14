# Sunspire Caravan

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261214-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/narraalsava-oss/best-turn-based-tactics-game-20261214-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261214-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/narraalsava-oss/best-turn-based-tactics-game-20261214-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261214-1600)

**Turn-based tactics in a sun-baked canyon.** Six caravan guards escort the last
water wagon past sand raiders — and every raider telegraphs its exact move
(tile + damage) before you act. Step out of the red arrow, shove the raider
toward the chasm, or kill it first: the preview is the contract.

Bounty: https://make.fun/bounty/best-turn-based-tactics-game-20261214-1600

## The game

- **6 hero classes**, distinct in silhouette and role: Shieldbearer (shove +
  aegis aura), Spear Dancer (reach 2, piercing line), Dust Archer (range 2–5,
  Hunter's Mark combo), Oasis Keeper (heal + splash push), Ember Sapper
  (firepot AoE, burns scrub cover), Wind Rider (dash strike, flank bonus).
- **5 raider kinds + a boss**: Raider, Slinger, Brute (telegraphed 3×3 slam,
  unpushable), Stalker (flanker), Shaman (hex + mend), and the Canyon Warlord
  on a 2×2 war-beast (telegraphed charge line and slam).
- **4 missions** on 12×9 one-screen canyon maps: Dry Ford (chasm + rope
  bridge), Oasis Ambush (healing shallows), Cliffswitch (high ground +
  sandstorm), Warlord's Gate. Protect the water wagon — if it falls, you fall.
- **Terrain that changes the plan**: cliff tops +15 hit, rock cover −20,
  scrub −10 (flammable), oasis heals, chasm pushes deal +10, sandstorm bites.
  Flanking breaks cover; marks and gear stack into the forecast.
- **A forecast you can audit**: every attack previews hit% with a full
  breakdown (base / height / cover / flank / mark / gear), damage range,
  crit chance and counterattack — and a miss tells you why.
- **Progression between missions**: XP and levels per hero, coins, a gear
  shop with 8 numeric items, a pick-1-of-3 relic after each mission, a
  campaign map, a roster, and a 6-entry bestiary. Progress saves locally.

## Controls

Mouse for everything, or keyboard: WASD/arrows move the cursor, Enter
selects/confirms, Tab cycles heroes, E ends the turn, Esc cancels,
C campaign · R roster · G gear shop · B bestiary. Move-then-act in any
order, with free undo of a move before acting.

## Run it

Play in a desktop browser — no build, no network, no assets:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in (deterministic, Node 22 standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

## Structure

`game/src/` splits the game by job: `data-maps.js`, `data-units.js`,
`data-gear.js` (content), `state.js` (state + progression),
`rules-pathfinding.js`, `rules-combat.js` (forecast/damage/push),
`enemy-ai.js` (telegraphed intents), `render-board.js`, `render-units.js`,
`render-screens.js`, `hud.js`, `input.js`, `audio-synth.js` (WebAudio, no
assets), `shots.js` (staged screenshot states), `main.js` (orchestration).

MIT licensed. Built for make.fun — join via my referral: https://make.fun/?ref=gfeqjfrp

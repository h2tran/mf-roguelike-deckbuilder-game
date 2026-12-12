[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/h2tran/mf-roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/h2tran/mf-roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

# Cinder Sigils

A roguelike deckbuilder. You are the ember-alchemist; the lighthouse drowned,
its keeper with it, and the tide-spirits hold every stair. Climb nine floors
with a deck of burning sigil cards, read each spirit's intent before it lands,
and relight the lamp.

Entered in the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## How to play

- Pick a room on the branching climb map: battles, elites (relic guards),
  hearths (heal or upgrade a card), the chandler's shop, treasure, and the
  Drowned Keeper at the lamp on floor 9.
- In combat you draw 5 cards a turn and spend **Energy** (3 glowing orbs) to
  play them. Every enemy shows its **intent** — ⚔ attack damage, ⛨ block,
  ⬆ buff, ⬇ hex — a turn before it happens, so you can Block the blow or race
  it down.
- Build plans out of the mechanics: **Ember** burns through Block at the start
  of the enemy turn, **Cracked** foes take +50% damage, **Weakened** foes hit
  softer, **Strength** and powers compound, and 0-cost tricks chain into big
  turns. 24 distinct cards, 10 relics, 8 tide-spirit types plus an elite and
  the boss.
- After each battle, add 1 of 3 cards to your deck (or skip to stay lean).
  Beat the Keeper to win; die and the tide takes you. Every run is seeded —
  the seed is shown on screen and can be typed on the title screen or passed
  as `?seed=ember-tide-4242`.

## Controls

- **Mouse:** click a card to play it; if it needs a target and several foes
  stand, click the foe. Click rooms, rewards and shop goods.
- **Keyboard:** `1`–`5` play a card from hand, `Tab` / arrow keys cycle the
  target, `Enter` confirms a target or ends the turn, `Esc` cancels,
  `M` mutes the synthesized sounds.

## Run it

No build step, no network, no dependencies — static files under `game/`:

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server. Designed for a
1280×720 desktop window (it scales to fit).

Hand the entry in (copies `game/` + `screenshots/` out and writes the
dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## File layout

```
game/index.html        page shell
game/css/style.css     all styling (deep-sea teal, lantern amber)
game/src/rng.js        deterministic seeded RNG
game/src/cards.js      24+ card definitions, generated rules text, rewards
game/src/enemies.js    tide-spirits, move patterns, intent badges, encounters
game/src/relics.js     10 passive relics
game/src/map.js        branching climb-map generation
game/src/combat.js     turn engine: cards, Ember, Block, intents resolving
game/src/art.js        original inline-SVG art (alchemist, spirits, lighthouse)
game/src/audio.js      synthesized WebAudio sounds, no audio files
game/src/state.js      the shared run state
game/src/render.js     every screen: title, map, combat, reward, shop, end
game/src/main.js       boot, input, room transitions, demo states
main.ts                hand-in program (kit dossier)
serve.ts               local static server
shots.json             how the four screenshots were taken
screenshots/            01-combat (cover), 02-map, 03-reward, 04-boss
vendor/makefun-game.ts the kit's dossier library, unchanged
```

All names, art and sounds are original. MIT licensed — see `LICENSE`.

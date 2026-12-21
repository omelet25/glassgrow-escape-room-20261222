# GLASSGROW — 1 room · 3 locks · 9 chained puzzles · 15 hotspots · 8 inventory tools

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/omelet25/glassgrow-escape-room-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/omelet25/glassgrow-escape-room-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A moonlit sunroom escape game that plays offline in a desktop browser.
One room in a single frame: a chained door with a padlock, a glyph
keypad, and a rusted dial wheel. Two routes run in parallel — moonlight
and growing things — and meet at the door, so there are always two or
three things worth doing.

Clues hide in plain sight as repeated marks: the same glyphs turn up on
a wall chart, on night-blooms, and in pools of moonlight on the floor.
Nothing is labelled in the room itself; names appear only when you
hover or tab to an object, and the room answers in descriptions, never
in instructions.

## How to play

- Open `game/index.html` in a desktop browser. No network needed.
- Click objects to examine and use them. Click an inventory tool to
  hold it, then click where it belongs.
- Keyboard: Tab moves between objects, Enter or Space uses the focused
  object, number keys 1-8 select tools, Esc closes panels.
- The Hint button gives three stages of help for the current objective,
  only when asked. Sound cues distinguish touching, picking up,
  unlocking, and refusal; the game is fully playable muted.
- A full escape takes roughly 8-15 minutes. There are no dead ends.

## Structure

- `game/index.html` — the room scene (hand-drawn SVG, three depth layers)
- `game/style.css` — layout: slim top bar, room, message, inventory
- `game/js/puzzle-graph.js` — tools, hotspots, glyphs, staged hints
- `game/js/scene-state.js` — state and puzzle actions, two parallel routes
- `game/js/interface.js` — inventory, panels, tooltips, rendering
- `game/js/sound.js` — WebAudio cues, created after a user gesture
- `game/js/game.js` — boot
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  and writes `dossier.json` via the vendored helper
- `vendor/makefun-game.ts` — unmodified kit helper
- `screenshots/` — four real renders: mid-game cover, opening,
  keypad close-up, and the open door

## The room at a glance

- 1 room, shown whole in one frame
- 3 main locks: chain padlock, glyph keypad, dial wheel
- 9 puzzles across two parallel routes that converge on the door
- 15 hotspots, 8 inventory tools, 3 hint stages
- State changes you can see: shutter and moonbeam, cut vine, sprouting
  planter, opening night-blooms, slackening chain, opening door

All art, text, and sound are original to this entry. MIT licensed.

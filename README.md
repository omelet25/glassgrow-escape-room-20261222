# GLASSGROW — 1 room · 3 locks · 9 chained puzzles · 15 hotspots · 8 inventory tools

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/omelet25/glassgrow-escape-room-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/omelet25/glassgrow-escape-room-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

The sunroom has grown shut behind you. One room, one frame: a vine lock,
a colour dial and a keypad bolt stand between you and the night garden —
and every answer is hiding in plain sight. Water wakes the moonflower;
its blooms count the seed vault; moonlight through the coloured panes
writes the dial's order; the door asks bloom, vine, light.

## Play

Open `game/index.html` in a desktop browser. No network, no build step.
Mouse or keyboard (Tab + Enter, digits on keypads, 1–8 to hold a tool,
Esc to close a panel). Hints come in three tiers, only when asked.
A full escape takes about 8–15 minutes.

## Layout

- `game/` — the static game: `index.html`, `style.css`, and `js/` split
  by job (state, room art, puzzles, panels, hints, audio, main).
- `screenshots/` — four real renders of the game, cover first.
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  (`MAKEFUN_OUTPUT_DIR`, else `/output`) and writes `dossier.json` with
  `buildDossier` from `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the competition kit's library, unchanged.

## Licence

MIT — see `LICENSE`.

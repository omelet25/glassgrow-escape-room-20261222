# GLASSGROW — creator notes (not part of the game)

Title: GLASSGROW — 1 room · 3 locks · 9 chained puzzles · 15 hotspots · 8 inventory tools

## Volume, as built (strategy band in brackets)

- Rooms: 1, whole room in one frame [1]
- Main locks: 3 — vine, colour dial, door keypad [3]
- Puzzle nodes: 9 — tap handle, fill can, water moonflower, vault keypad,
  plant + sprout lifts grate, cut vine, oil + crank shade, dial sequence,
  final keypad (bloom · vine · light) [7–9]
- Hotspots: 15 [12–16]
- Inventory tools: 8 kinds, 6 carried at the cover moment [6–8]
- Hints: 3 tiers, on request only, button glows after 90 s without progress
- Clear time: about 8–15 min first run (21 moves on the solved path)
- Source: 9 files under game/, one job each; game/ is 70 KB total

## Screenshot candidates and selection

Eight candidates were rendered in a real browser during a full playthrough
(start, bloomed, vault keypad, mid-game shade-down, shade-up, dial panel,
door keypad, escaped) and compared shrunk to the judge's 768-wide cover.

- Cover = shade-up state: one lock open, two shut, blooms dotted, light
  spots numbered on the floor, dial + both keypads visible, 6 tools in the
  inventory. It beat the shade-down mid-game frame, which hid the spots
  and the coloured panes — the dial's clue — behind the blind.
- 02 = vault keypad with two digits entered: proves the keypad is playable,
  blooms still visible behind the panel.
- 03 = colour dial panel after the first correct press: proves the dial,
  progress dots lit, spots and blooms still in frame.
- 04 = escaped: all three lock chips open, ending card, inventory intact.
- Rejected: start frame (empty inventory reads as unfinished), bloomed
  frame (no lock progress yet), door-keypad frame (duplicates 02's panel
  composition), shade-down frame (see cover).

All four finals are 1280x800 JPEG, 146–180 KB each (limit 256 KiB),
captured directly at final size, unedited. PNG captures of the same
frames ran 229–338 KB, over the limit, so JPEG quality 88 was used.

## Self-check against the verification plan

- Full playthrough in Chromium (Playwright): start → 3 locks → escape,
  console errors 0, requests only the game's own 9 local files,
  external requests 0. Also opened from file:// with no server.
- Keyboard: Tab/Enter hotspots, digits + Backspace on keypads, 1–8 hold
  a tool, Esc closes panels and deselects. Wrong code refuses and clears.
- Hints verified tier 1→3; reset restores locks and inventory.
- main.ts run twice into fresh dirs: byte-identical output,
  dossier.json 958,415 bytes (limit 1.5 MiB), buildDossier caps
  text 163,840 / screenshots 4 x 262,144 — reviewer to confirm these
  caps against the kit check.
- No http/https strings anywhere in game/, main.ts or README.
- Cover at 768 wide: room, 3 lock chips, dial, keypads, dotted blooms,
  numbered light spots and the inventory band all stay legible;
  inventory band is about 12% of frame height, room about 68%.

## Left for reviewer / finisher

- README badges (3 live badges), .makefun/owner.json, repo creation
  after opens_at, kit check, identifier scan of the bundle.
- vendor/makefun-game.ts is the kit copy, byte-identical
  (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).

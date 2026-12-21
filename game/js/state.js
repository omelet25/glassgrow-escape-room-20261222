/* GLASSGROW state: one object, four tables — locks, items, room, clues.
   Everything the room shows is derived from this; nothing hides in the DOM. */
(function () {
  "use strict";

  var ITEMS = {
    can:    { glyph: "🪣", name: "Watering can",  blurb: "Tin, dented, thirsty." },
    tap:    { glyph: "🔩", name: "Tap handle",    blurb: "A brass cross-handle." },
    shears: { glyph: "✂️", name: "Pruning shears", blurb: "Sharp enough for vine." },
    crank:  { glyph: "🕹️", name: "Crank handle",  blurb: "Fits the shade winch." },
    seeds:  { glyph: "🌱", name: "Seed packet",   blurb: "“Sprouts by moonlight.”" },
    oil:    { glyph: "🛢️", name: "Oil flask",     blurb: "For seized iron." },
    petal:  { glyph: "🌸", name: "Moonpetal",     blurb: "Glows faintly. A keepsake." },
    note:   { glyph: "📜", name: "Keeper's note", blurb: "Read it from the fern." }
  };
  var ITEM_ORDER = ["can", "tap", "shears", "crank", "seeds", "oil", "petal", "note"];

  /* The three codes are fixed so the room can be learned, not guessed.
     Vault: petal-dots on the four moonflower blooms, left to right.
     Dial: the order moonlight throws the pane colours onto the wall.
     Door keypad: blooms opened · number carved under the vine · light spots. */
  var CODES = {
    vault: "3142",
    dialOrder: ["amber", "teal", "rose", "amber"],
    door: "474"
  };

  function freshState() {
    return {
      startedAt: Date.now(),
      locks: { vine: false, dial: false, keypad: false },
      items: {},              // id -> true while carried
      selected: null,         // inventory id currently in hand
      room: {
        canTaken: false,
        canFull: false,
        sackMoved: false,
        tapFitted: false,
        bloomed: false,       // moonflower watered, blooms open
        vaultOpen: false,
        vineCut: false,
        seedPlanted: false,
        sprouted: false,      // sprout lifts the floor grate
        grateOpen: false,
        winchOiled: false,
        crankFitted: false,
        shadeRaised: false,   // moonlight spots on the wall
        noteTaken: false,
        petalTaken: false,
        escaped: false
      },
      clues: { poster: false, note: false, blooms: false, spots: false, carving: false },
      hintTier: 0,            // 0 none, then 1..3 for the current step
      hintStep: -1,
      lastProgressAt: Date.now(),
      moves: 0
    };
  }

  /* The puzzle graph as a ladder: each rung names its goal for the header
     and the test that proves it done. Hints read from the same ladder. */
  var LADDER = [
    { goal: "Find a way to water the moonflower",
      done: function (s) { return s.room.bloomed; } },
    { goal: "Read the blooms, open the seed vault",
      done: function (s) { return s.room.vaultOpen; } },
    { goal: "Cut Lock 1 — the vine",
      done: function (s) { return s.locks.vine; } },
    { goal: "Grow something strong enough to lift the grate",
      done: function (s) { return s.room.grateOpen; } },
    { goal: "Raise the shade and let the moon in",
      done: function (s) { return s.room.shadeRaised; } },
    { goal: "Turn Lock 2 — the colour dial",
      done: function (s) { return s.locks.dial; } },
    { goal: "Key in Lock 3 — bloom · vine · light",
      done: function (s) { return s.locks.keypad; } },
    { goal: "Step out into the night garden",
      done: function (s) { return s.room.escaped; } }
  ];

  function currentStep(s) {
    for (var i = 0; i < LADDER.length; i++) {
      if (!LADDER[i].done(s)) return i;
    }
    return LADDER.length - 1;
  }

  function locksOpen(s) {
    return (s.locks.vine ? 1 : 0) + (s.locks.dial ? 1 : 0) + (s.locks.keypad ? 1 : 0);
  }

  window.GG = window.GG || {};
  GG.ITEMS = ITEMS;
  GG.ITEM_ORDER = ITEM_ORDER;
  GG.CODES = CODES;
  GG.LADDER = LADDER;
  GG.freshState = freshState;
  GG.currentStep = currentStep;
  GG.locksOpen = locksOpen;
})();

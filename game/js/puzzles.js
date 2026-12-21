/* GLASSGROW puzzles: nine chained nodes feeding three locks.
   Every hotspot answers three ways — success, plain mismatch, or a
   near-miss nudge — so a wrong click still teaches the room's logic. */
(function () {
  "use strict";

  /* 15 hotspots over the 1280x600 frame, as percentages. */
  var HOTSPOTS = [
    { id: "seeds",     label: "Seed packet",   x: 6.5,  y: 27, w: 6,    h: 13 },
    { id: "barrel",    label: "Rain barrel",   x: 4,    y: 52, w: 15,   h: 30 },
    { id: "sack",      label: "Soil sack",     x: 16.5, y: 66, w: 8,    h: 16 },
    { id: "can",       label: "Watering can",  x: 36,   y: 58, w: 8,    h: 15 },
    { id: "moonflower",label: "Moonflower",    x: 41,   y: 38, w: 19,   h: 42 },
    { id: "poster",    label: "Keeper's poster", x: 22, y: 28, w: 15,   h: 23 },
    { id: "vault",     label: "Seed vault · keypad", x: 57, y: 53, w: 11, h: 28 },
    { id: "vine",      label: "Lock 1 · vine", x: 69,   y: 72, w: 18,   h: 15 },
    { id: "dial",      label: "Lock 2 · colour dial", x: 71.5, y: 46, w: 10, h: 20 },
    { id: "keypad",    label: "Lock 3 · door keypad", x: 79, y: 42, w: 6.5, h: 24 },
    { id: "door",      label: "The door",      x: 69,   y: 26, w: 17,   h: 14 },
    { id: "winch",     label: "Shade winch",   x: 86,   y: 58, w: 8,    h: 20 },
    { id: "pot",       label: "Empty pot",     x: 56.5, y: 82, w: 7,    h: 17 },
    { id: "grate",     label: "Floor grate",   x: 64.5, y: 86, w: 9.5,  h: 13 },
    { id: "fern",      label: "Hanging fern",  x: 87.5, y: 24, w: 9,    h: 30 }
  ];

  function result(msg, sound, extra) {
    var r = { msg: msg, sound: sound || "touch", progress: false, panel: null };
    if (extra) for (var k in extra) r[k] = extra[k];
    return r;
  }
  function win(msg, sound, extra) {
    var r = result(msg, sound || "pickup", extra);
    r.progress = true;
    return r;
  }
  function refuse(msg) { return result(msg, "refuse"); }

  function give(s, id) { s.items[id] = true; }
  function take(s, id) {
    delete s.items[id];
    if (s.selected === id) s.selected = null;
  }

  /* Using a selected tool on a hotspot. Returns null when the pairing
     means nothing, so the hotspot's own action can answer instead. */
  function useTool(s, id, tool) {
    var r = s.room;
    if (id === "barrel" && tool === "tap" && !r.tapFitted) {
      r.tapFitted = true; take(s, "tap");
      return win("The brass handle seats with a clunk. The barrel can pour again.", "unlock");
    }
    if (id === "barrel" && tool === "can") return fillCan(s);
    if (id === "moonflower" && tool === "can") return waterMoonflower(s);
    if (id === "pot" && tool === "seeds" && !r.seedPlanted) {
      r.seedPlanted = true;
      return win("Seeds tucked into dark soil, half the packet to spare. It promised moonlight speed — they want water.", "touch");
    }
    if (id === "pot" && tool === "can") return waterPot(s);
    if (id === "vine" && tool === "shears" && !s.locks.vine) {
      s.locks.vine = true; r.vineCut = true; s.clues.carving = true;
      return win("Snip, snip — the vine falls away. <b>Lock 1 is open.</b> Underneath, carved deep in the door: a <b>7</b>.", "snip");
    }
    if (id === "winch" && tool === "oil" && !r.winchOiled) {
      r.winchOiled = true;
      return win("Oil sighs into the seized winch, half the flask to spare. It will turn now — once it has a handle.", "touch");
    }
    if (id === "winch" && tool === "crank" && !r.crankFitted) {
      if (!r.winchOiled) {
        return refuse("The crank fits, but the winch is seized solid. Forcing it would snap the shaft. It needs oil first.");
      }
      r.crankFitted = true; take(s, "crank");
      return win("Crank seated. One good turn should roll the shade up.", "touch");
    }
    if (id === "grate" && tool === "shears") {
      return refuse("The shears skitter off iron bars. This grate wants lifting from below, not cutting.");
    }
    if (id === "vault" && tool === "shears") {
      return refuse("Steel cabinet, steel door. The vault wants its four digits, not a blade.");
    }
    return null;
  }

  function fillCan(s) {
    if (!s.items.can) return refuse("You have nothing to carry water in. A can sits on the potting bench.");
    if (!s.room.tapFitted) {
      return refuse("The barrel is full, but its tap has no handle. Something brass is hiding nearby.");
    }
    if (s.room.canFull) return result("The can is already brimming.", "touch");
    s.room.canFull = true;
    return win("Cold rainwater gurgles into the can. Full.", "water");
  }

  function waterMoonflower(s) {
    var r = s.room;
    if (r.bloomed) {
      if (!r.petalTaken) {
        r.petalTaken = true; give(s, "petal");
        return win("Four blooms, each carrying pale dots: <b>3 · 1 · 4 · 2</b>, left to right. You pocket a fallen moonpetal.", "pickup");
      }
      return result("The blooms hold their dots up to the light: <b>3 · 1 · 4 · 2</b>. Four blooms, four digits.", "touch");
    }
    if (!s.items.can) return refuse("The moonflower's buds are shut tight with thirst. It wants water, carried somehow.");
    if (!r.canFull) return refuse("An empty can helps no one. The rain barrel is right there — if its tap worked.");
    r.canFull = false;
    r.bloomed = true;
    s.clues.blooms = true;
    return win("Water darkens the soil — and the moonflower <b>opens</b>. Four blooms, each dotted: <b>3 · 1 · 4 · 2</b>. A clue hiding in plain sight.", "sprout");
  }

  function waterPot(s) {
    var r = s.room;
    if (r.sprouted) return result("The sprout stands tall and pleased with itself.", "touch");
    if (!r.seedPlanted) return refuse("Watering bare soil grows only mud. Something should be planted first.");
    if (!s.items.can || !r.canFull) return refuse("The planted seeds want a full can. Refill at the barrel.");
    r.canFull = false;
    r.sprouted = true;
    r.grateOpen = true;
    return win("The seeds erupt — a green arm of a sprout shoulders the <b>floor grate open</b>. Something glints below: an oil flask.", "sprout");
  }

  function act(s, id) {
    var r = s.room;
    s.moves++;

    if (s.selected) {
      var used = useTool(s, id, s.selected);
      if (used) return used;
      /* pickups and reading still work with a tool in hand */
      if (["seeds", "sack", "can", "poster", "fern", "grate"].indexOf(id) >= 0) {
        return lookAt(s, id);
      }
      /* a selected tool that means nothing here falls through to a
         plain look, with the mismatch named */
      var look = lookAt(s, id);
      look.msg = "The " + GG.ITEMS[s.selected].name.toLowerCase() +
        " does nothing there. " + look.msg;
      look.sound = "refuse";
      return look;
    }
    return lookAt(s, id);
  }

  function lookAt(s, id) {
    var r = s.room;
    switch (id) {
      case "seeds":
        if (r.seedPlanted) return result("The packet is empty; its promise is in the pot now.", "touch");
        if (!s.items.seeds) {
          give(s, "seeds");
          return win("Taken: <b>seed packet</b>. “Sprouts by moonlight,” it claims. Gardeners exaggerate. Usually.", "pickup");
        }
        return result("You already carry the seed packet.", "touch");

      case "barrel":
        if (s.items.can) return fillCan(s);
        return result(r.tapFitted
          ? "Rainwater, cold and patient. Bring the can."
          : "A full rain barrel whose tap has lost its handle. The soil sack leans suspiciously close.", "touch");

      case "sack":
        if (!r.sackMoved) {
          r.sackMoved = true;
          return win("You heave the soil sack aside. Behind it, in the dust: a <b>brass tap handle</b>.", "touch");
        }
        if (!s.items.tap && !r.tapFitted) {
          give(s, "tap");
          return win("Taken: <b>tap handle</b>. Brass, cross-shaped, exactly barrel-sized.", "pickup");
        }
        return result("Soil, mostly. A few heroic woodlice.", "touch");

      case "can":
        if (!r.canTaken) {
          r.canTaken = true; give(s, "can");
          return win("Taken: <b>watering can</b>. Empty, dented, ready.", "pickup");
        }
        return result("The bench holds three small pots — amber, teal, rose. The roof panes rhyme with them.", "touch");

      case "moonflower":
        return waterMoonflower(s);

      case "poster":
        s.clues.poster = true;
        return result("The keeper's poster: <b>BLOOM · VINE · LIGHT</b>, three pictures in a row. “The door asks” — so Lock 3 wants three numbers, one from each.", "touch");

      case "vault":
        if (r.vaultOpen) {
          return result("The seed vault stands open and empty. Its tools are yours now.", "touch");
        }
        return result("A steel seed vault with a four-digit keypad. What in this room counts to four?", "touch",
          { panel: "vault" });

      case "vine":
        if (s.locks.vine) {
          return result("Cut stubs and the carved <b>7</b>. The vine's number, for the door's third question.", "touch");
        }
        return refuse("Lock 1 is a living vine, thick as your wrist, grown through iron staples. Hands won't do it. A blade made for plants might.");

      case "dial":
        if (s.locks.dial) return result("Lock 2 hangs open, its colours quiet.", "touch");
        if (!r.shadeRaised) {
          return result("Lock 2 is a colour dial: amber, teal, rose, leaf. In what order? The room hasn't said — yet. It is too dark in here; the shade is down.", "touch",
            { panel: "dial" });
        }
        s.clues.spots = true;
        return result("Moonlight spots burn on the floor — <b>amber · teal · rose · amber</b> — and the dial speaks the same colours.", "touch",
          { panel: "dial" });

      case "keypad":
        if (s.locks.keypad) return result("Lock 3 is open. The bolt is drawn.", "touch");
        return result("Lock 3: a three-digit keypad. The poster named its questions — <b>bloom · vine · light</b>.", "touch",
          { panel: "door" });

      case "door": {
        var open = GG.locksOpen(s);
        if (open === 3) {
          r.escaped = true;
          return win("The door swings wide on night air and wet grass. <b>You are out.</b>", "escape");
        }
        return refuse("The door holds fast: " + open + " of 3 locks open. " +
          (!s.locks.vine ? "The vine grips it. " : "") +
          (!s.locks.dial ? "The colour dial is set. " : "") +
          (!s.locks.keypad ? "The keypad bolt is shot." : ""));
      }

      case "winch":
        if (r.shadeRaised) return result("The shade is rolled up. Moonlight does the rest.", "touch");
        if (r.crankFitted && r.winchOiled) {
          r.shadeRaised = true;
          s.clues.spots = true;
          return win("You crank. The shade rattles up — and moonlight falls through the coloured panes, throwing <b>four spots</b> on the floor: <b>amber · teal · rose · amber</b>.", "creak");
        }
        if (r.crankFitted) return refuse("The crank turns a quarter-inch and stops. Seized. Oil, then turning.");
        if (r.winchOiled) return refuse("Oiled and willing, but handle-less. A crank would fit that square shaft.");
        return refuse("The shade winch: seized with rust and missing its crank handle. Two problems, two tools.");

      case "pot":
        if (r.sprouted) return result("The sprout did its one great deed and rests.", "touch");
        if (r.seedPlanted) return waterPot(s);
        return result("An empty pot of good dark soil, beside the floor grate. Something fast-growing would love it here.", "touch");

      case "grate":
        if (r.grateOpen && !s.items.oil && !r.winchOiled) {
          give(s, "oil");
          return win("Taken from under the grate: <b>oil flask</b>. Exactly what seized iron dreams of.", "pickup");
        }
        if (r.grateOpen) return result("Under the grate: damp stone and one oil-flask-shaped absence.", "touch");
        return refuse("An iron floor grate, far too heavy to lift by hand, with something glinting beneath. It wants lifting from below — by something that grows.");

      case "fern":
        if (!r.noteTaken) {
          r.noteTaken = true; s.clues.note = true; give(s, "note");
          return win("Tucked in the fern: the <b>keeper's note</b>. “Water wakes the blooms. Blooms count the vault. Shade up, and the moon writes the dial. The door asks bloom, vine, light.”", "pickup");
        }
        return result("The fern rustles, empty-handed now. The note said: water, blooms, shade, moon — then bloom, vine, light.", "touch");
    }
    return result("Nothing there but glass and green.", "touch");
  }

  /* Panel outcomes, called by panels.js when a code lands. */
  function openVault(s) {
    s.room.vaultOpen = true;
    give(s, "shears");
    give(s, "crank");
    return win("The vault sighs open: <b>pruning shears</b> and a <b>crank handle</b>, laid out like cutlery.", "unlock");
  }
  function openDial(s) {
    s.locks.dial = true;
    return win("The dial turns with a deep, satisfied clunk. <b>Lock 2 is open.</b>", "unlock");
  }
  function openDoorKeypad(s) {
    s.locks.keypad = true;
    return win("Three digits, three answers. The bolt draws back. <b>Lock 3 is open</b> — the door is only a door now.", "unlock");
  }

  window.GG = window.GG || {};
  GG.HOTSPOTS = HOTSPOTS;
  GG.act = act;
  GG.openVault = openVault;
  GG.openDial = openDial;
  GG.openDoorKeypad = openDoorKeypad;
})();

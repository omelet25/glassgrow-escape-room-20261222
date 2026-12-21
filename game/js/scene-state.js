/* GLASSGROW scene state and puzzle actions.
   Holds the room state, applies hotspot actions, checks the
   three locks, and serves the staged hints. */
'use strict';

const BLOOM_ORDER = ['♧', '☾', '✦', '∿'];
const FLOOR_ORDER = ['☀', '◆', '☾'];

function freshState() {
  return {
    tools: new Set(),
    selected: null,
    canFull: false,
    drawerOpen: false,
    vineCut: false,
    crankFitted: false,
    shutterOpen: false,
    seeded: false,
    sprout: false,
    bloomsOpen: false,
    chainOpen: false,
    keypadOpen: false,
    dialOiled: false,
    dialOpen: false,
    escaped: false,
    moves: 0,
    hintIndex: 0,
    hintStage: 0,
    startedAt: Date.now(),
  };
}

const GameState = (() => {
  let s = freshState();

  function give(tool) { s.tools.add(tool); }
  function locksOpen() {
    return (s.chainOpen ? 1 : 0) + (s.keypadOpen ? 1 : 0) + (s.dialOpen ? 1 : 0);
  }
  function maybeEscape(result) {
    if (locksOpen() === 3 && !s.escaped) {
      s.escaped = true;
      result.escaped = true;
      result.sound = 'escape';
      result.message = 'The last lock gives. Cool night air pours through the open door.';
    }
    return result;
  }
  function ok(message, sound) { return { message, sound: sound || 'touch' }; }
  function no(message) { return { message, sound: 'refuse' }; }

  function act(hotspot) {
    if (s.escaped) return ok('The garden path is waiting.');
    s.moves += 1;
    const sel = s.selected;
    const use = (tool) => sel === tool;
    const done = (r) => { if (r.sound !== 'refuse') s.selected = null; return maybeEscape(r); };

    switch (hotspot) {
      case 'drawer': {
        if (!s.drawerOpen) {
          s.drawerOpen = true; give('shears'); give('magnifier');
          return done(ok('Inside the drawer: pruning shears and a magnifier.', 'pickup'));
        }
        return done(ok('The drawer holds only twine and a smell of cedar.'));
      }
      case 'shelf': {
        if (!s.tools.has('seeds')) {
          give('seeds');
          return done(ok('A seed packet, its paper soft with age. The tins stay shut.', 'pickup'));
        }
        return done(ok('Labelled tins, all rusted shut. The packet was the prize.'));
      }
      case 'cabinet': {
        if (!s.tools.has('can')) {
          give('can'); give('oil');
          return done(ok('A watering can and a small flask of oil.', 'pickup'));
        }
        return done(ok('Empty shelves and a cobweb with seniority.'));
      }
      case 'lamp': {
        if (!s.tools.has('prism')) {
          give('prism');
          return done(ok('A glass prism hangs below the lamp. You lift it free.', 'pickup'));
        }
        return done(ok('The lamp sways a little, throwing warm light on the leaves.'));
      }
      case 'chart': {
        if (use('magnifier')) {
          return { message: 'Through the lens, the chart is only pictures: six marks, no words.', sound: 'touch', panel: 'chart' };
        }
        return { message: 'Six painted marks in a grid. No words anywhere.', sound: 'touch', panel: 'chart' };
      }
      case 'gauge': {
        return done(ok(s.shutterOpen
          ? 'Moonlight pours through the round window, bright as spilled milk.'
          : 'A round window above the door, its glass dim with dust.'));
      }
      case 'vine': {
        if (s.vineCut) return done(ok('Cut stems curl on the floor.'));
        if (use('shears')) {
          s.vineCut = true; give('crank');
          return done(ok('The shears bite through. Behind the vine hangs a crank handle.', 'pickup'));
        }
        return no('The vine is thick as rope. Bare hands will not move it.');
      }
      case 'crank': {
        if (!s.vineCut) return no('Vine covers the socket completely.');
        if (!s.crankFitted) {
          if (use('crank')) {
            s.crankFitted = true;
            return done(ok('The handle seats into the socket with a clunk.', 'unlock'));
          }
          return no('An empty socket, square and waiting for its handle.');
        }
        if (!s.shutterOpen) {
          s.shutterOpen = true;
          return done(ok('Slats fold away. Moonlight falls in a bright sheet across the floor.', 'grow'));
        }
        return done(ok('The shutter stands open to the moon.'));
      }
      case 'tap': {
        if (!s.tools.has('can')) return no('A tap over the basin. Nothing to carry water in, yet.');
        if (s.canFull) return done(ok('The can is already brimming.'));
        s.canFull = true;
        return done(ok('Water drumming into tin. The can grows heavy.', 'pour'));
      }
      case 'basin': {
        if (use('prism') && s.shutterOpen) {
          return { message: 'Held in the moonbeam, the prism splits the light over the water.', sound: 'touch', panel: 'floor' };
        }
        return done(ok('Still water mirrors the glass roof.'));
      }
      case 'planter': {
        if (s.sprout && !s.tools.has('key')) {
          give('key');
          return done(ok('The sprout has lifted a brass key out of the soil.', 'pickup'));
        }
        if (!s.seeded) {
          if (use('seeds')) {
            s.seeded = true;
            return done(ok('Seeds pressed into dry, cracked soil.', 'touch'));
          }
          return no('Cracked soil, hard as a pavement. Nothing grows here yet.');
        }
        if (!s.sprout) {
          if (use('can') && s.canFull) {
            s.canFull = false; s.sprout = true;
            return done(ok('The soil darkens, swells — and a green shoot shoulders upward, carrying something bright.', 'grow'));
          }
          return no('Sown, but thirsty. The soil is still pale and dry.');
        }
        return done(ok('The shoot leans toward the glass, content.'));
      }
      case 'blooms': {
        if (s.bloomsOpen) {
          return { message: 'Four pale blooms, each marked differently, small dots beneath.', sound: 'touch', panel: 'blooms' };
        }
        if (use('can') && s.canFull) {
          s.canFull = false; s.bloomsOpen = true;
          return done(ok('Water beads on the leaves. Buds sigh open into marked, glowing blooms.', 'grow'));
        }
        if (use('magnifier')) return done(ok('Tight buds. Whatever they hide, they hide until they open.'));
        return no('Closed buds, patient as fists. They look thirsty.');
      }
      case 'chain': {
        if (s.chainOpen) return done(ok('The chain hangs slack and harmless.'));
        if (use('key')) {
          s.chainOpen = true;
          return done(ok('The key turns. The padlock drops open and the chain slithers down.', 'unlock'));
        }
        return no('A heavy chain and a brass padlock. It wants its key.');
      }
      case 'keypad': {
        if (s.keypadOpen) return done(ok('The keypad lamp glows green and steady.'));
        return { message: 'Six glyph keys, four dark lamps above them.', sound: 'touch', panel: 'keypad' };
      }
      case 'dial': {
        if (s.dialOpen) return done(ok('The dial wheel rests where the moonlight told it to.'));
        if (!s.dialOiled) {
          if (use('oil')) {
            s.dialOiled = true;
            return done(ok('Oil creeps into the hub. The wheel shudders, then turns freely.', 'unlock'));
          }
          return no('The wheel is seized with rust. It will not turn dry.');
        }
        return { message: 'Three glyph faces on the wheel, free to turn.', sound: 'touch', panel: 'dial' };
      }
      default:
        return no('Nothing there but leaves.');
    }
  }

  function tryKeypad(entry) {
    s.moves += 1;
    if (entry.length === BLOOM_ORDER.length && entry.every((g, i) => g === BLOOM_ORDER[i])) {
      s.keypadOpen = true;
      return maybeEscape({ message: 'Four lamps light in turn. Somewhere in the door, a bolt slides home — open.', sound: 'unlock', solved: true });
    }
    return { message: 'The lamps blink red and go dark. The marks were not in their order.', sound: 'refuse', solved: false };
  }

  function tryDial(faces) {
    s.moves += 1;
    if (faces.length === FLOOR_ORDER.length && faces.every((g, i) => g === FLOOR_ORDER[i])) {
      s.dialOpen = true;
      return maybeEscape({ message: 'The wheel settles with a deep, satisfied clunk.', sound: 'unlock', solved: true });
    }
    return { message: 'The wheel turns, but nothing catches. The faces are not where the light put them.', sound: 'refuse', solved: false };
  }

  function hint() {
    while (s.hintIndex < HINTS.length && HINTS[s.hintIndex].done(s)) {
      s.hintIndex += 1; s.hintStage = 0;
    }
    if (s.hintIndex >= HINTS.length) return 'Only the door remains. Walk out.';
    const stages = HINTS[s.hintIndex].stages;
    const text = stages[Math.min(s.hintStage, stages.length - 1)];
    s.hintStage = Math.min(s.hintStage + 1, stages.length - 1);
    return text;
  }

  return {
    get state() { return s; },
    act, tryKeypad, tryDial, hint, locksOpen,
    select(tool) { s.selected = s.selected === tool ? null : tool; },
    reset() { s = freshState(); },
  };
})();

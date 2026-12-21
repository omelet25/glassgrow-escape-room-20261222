/* GLASSGROW puzzle graph data: tools, hotspots, glyphs, staged hints.
   Two parallel routes (moonlight and growing) meet at the door's
   three locks, so the player always has two or three things to do. */
'use strict';

const GLYPHS = ['☾', '☀', '♧', '◆', '✦', '∿'];

const TOOLS = {
  shears: {
    name: 'Pruning shears',
    icon: '<svg viewBox="0 0 48 48"><path d="M14 6 L34 34 M34 6 L14 34" stroke="#c9d4d8" stroke-width="5" stroke-linecap="round"/><circle cx="13" cy="40" r="6" fill="none" stroke="#a83d32" stroke-width="4"/><circle cx="35" cy="40" r="6" fill="none" stroke="#a83d32" stroke-width="4"/><circle cx="24" cy="20" r="3.4" fill="#c9963c"/></svg>',
  },
  magnifier: {
    name: 'Magnifier',
    icon: '<svg viewBox="0 0 48 48"><circle cx="20" cy="20" r="13" fill="#bfe6dd" fill-opacity=".45" stroke="#c9963c" stroke-width="4"/><path d="M30 30 L42 42" stroke="#7a5230" stroke-width="6" stroke-linecap="round"/><path d="M13 16 Q18 10 25 12" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  },
  crank: {
    name: 'Crank handle',
    icon: '<svg viewBox="0 0 48 48"><path d="M12 10 L12 30 L34 30" stroke="#c9963c" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="12" cy="10" r="6" fill="#5d6b6e"/><rect x="32" y="22" width="10" height="17" rx="4" fill="#7a5230"/></svg>',
  },
  can: {
    name: 'Watering can',
    icon: '<svg viewBox="0 0 48 48"><path d="M14 18 L34 18 L37 40 L11 40 Z" fill="#5d8aa8" stroke="#2c4a5e" stroke-width="3"/><path d="M14 24 L4 14 M4 14 L9 10" stroke="#5d8aa8" stroke-width="5" stroke-linecap="round"/><path d="M34 22 Q44 26 38 36" stroke="#2c4a5e" stroke-width="4" fill="none"/><path d="M18 18 Q24 10 30 18" stroke="#2c4a5e" stroke-width="4" fill="none"/></svg>',
  },
  seeds: {
    name: 'Seed packet',
    icon: '<svg viewBox="0 0 48 48"><rect x="12" y="7" width="24" height="34" rx="3" fill="#e8dcc0" stroke="#8a6b3d" stroke-width="3" transform="rotate(-5 24 24)"/><text x="24" y="31" font-size="19" text-anchor="middle" fill="#2e6b44">♧</text></svg>',
  },
  key: {
    name: 'Brass key',
    icon: '<svg viewBox="0 0 48 48"><circle cx="15" cy="15" r="9" fill="none" stroke="#c9963c" stroke-width="5"/><path d="M21 21 L40 40 M33 33 L39 27 M38 38 L44 32" stroke="#c9963c" stroke-width="5" stroke-linecap="round"/></svg>',
  },
  oil: {
    name: 'Oil flask',
    icon: '<svg viewBox="0 0 48 48"><path d="M20 6 L28 6 L28 14 Q37 20 37 30 Q37 42 24 42 Q11 42 11 30 Q11 20 20 14 Z" fill="#8e6ba8" stroke="#4a3560" stroke-width="3"/><path d="M24 24 Q29 31 24 35 Q19 31 24 24Z" fill="#e8dcc0"/></svg>',
  },
  prism: {
    name: 'Glass prism',
    icon: '<svg viewBox="0 0 48 48"><polygon points="24,6 42,40 6,40" fill="#bfe6dd" fill-opacity=".7" stroke="#eaf6ef" stroke-width="3"/><polygon points="24,6 42,40 24,40" fill="#f2a7c3" fill-opacity=".5"/><path d="M24 6 L24 40" stroke="#eaf6ef" stroke-width="2"/></svg>',
  },
};
const TOOL_ORDER = ['shears', 'magnifier', 'crank', 'can', 'seeds', 'key', 'oil', 'prism'];

const HOTSPOTS = {
  chart: 'Glyph chart',
  lamp: 'Hanging lamp',
  shelf: 'Seed shelf',
  drawer: 'Bench drawer',
  cabinet: 'Tool cabinet',
  blooms: 'Night-bloom plant',
  planter: 'Cracked planter',
  tap: 'Tap',
  basin: 'Stone basin',
  vine: 'Thick vine',
  crank: 'Shutter crank socket',
  gauge: 'Round window',
  chain: 'Chain and padlock',
  dial: 'Dial wheel',
  keypad: 'Glyph keypad',
};

/* Staged hints per objective: where to look, what relates, near-answer.
   The first two stages never state a sequence or a code. */
const HINTS = [
  {
    done: (s) => s.tools.has('shears'),
    stages: [
      'Something on the left side of the room opens.',
      'The bench drawer holds more than one useful thing.',
      'Open the bench drawer and take what is inside.',
    ],
  },
  {
    done: (s) => s.vineCut,
    stages: [
      'One corner of the room is overgrown.',
      'A cutting tool and the thick vine belong together.',
      'Select the shears, then use them on the vine by the crank socket.',
    ],
  },
  {
    done: (s) => s.shutterOpen,
    stages: [
      'The moon is being kept out of the room.',
      'The socket on the wall turns the shutter, once it has a handle.',
      'Fit the crank handle into the socket and turn it.',
    ],
  },
  {
    done: (s) => s.tools.has('seeds') && s.tools.has('can'),
    stages: [
      'Things that grow need things that are stored.',
      'The shelf and the cabinet each hold part of a gardener\u2019s kit.',
      'Take the seed packet from the shelf and the can from the cabinet.',
    ],
  },
  {
    done: (s) => s.sprout,
    stages: [
      'Dry soil keeps its secrets.',
      'Seed, water, and the cracked planter belong together, in that order of need.',
      'Fill the can at the tap, sow the seeds in the cracked planter, then water it.',
    ],
  },
  {
    done: (s) => s.chainOpen,
    stages: [
      'One of the door\u2019s locks is plain iron.',
      'What the soil gave up fits the padlock.',
      'Select the brass key and use it on the chain padlock.',
    ],
  },
  {
    done: (s) => s.keypadOpen,
    stages: [
      'The keypad speaks in pictures, and so does something that blooms.',
      'Water wakes the night-blooms; their marks carry small counts beneath them.',
      'Water the night-bloom plant, read its marked blooms by their dot counts, and press those glyphs on the keypad.',
    ],
  },
  {
    done: (s) => s.dialOpen,
    stages: [
      'The dial wheel has not turned in years.',
      'Oil first; then let the moonlight on the floor tell the wheel where to rest.',
      'Oil the dial, then set its three faces to the glyphs the moonbeam spots carry, by their dot counts.',
    ],
  },
];

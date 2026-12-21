/* GLASSGROW hints: three tiers per ladder step — where to look,
   what to do, the answer. Shown only when asked for; the button
   starts to glow only after a stretch without progress. */
(function () {
  "use strict";

  var HINTS = [
    [ "The moonflower in the big pot looks thirsty. Water lives in the rain barrel.",
      "Take the watering can from the bench. The barrel's tap is missing its handle — check behind the soil sack.",
      "Move the soil sack, take the tap handle, fit it to the barrel, fill the can, then water the moonflower." ],
    [ "The opened blooms are not just pretty. Count what each one carries, left to right.",
      "Each bloom shows a cluster of pale dots. Four blooms, four digits — the seed vault has a keypad.",
      "The dots read 3 · 1 · 4 · 2. Key 3142 into the seed vault." ],
    [ "Lock 1 is alive. Living locks want a gardener's tool, and the vault just gave you one.",
      "Select the pruning shears in your inventory, then click the vine on the door.",
      "Shears on the vine. Mind what is carved in the wood underneath — you will need it." ],
    [ "Something heavy is under the floor grate. Something strong could lift it — if it grew there.",
      "The seed packet on the shelf sprouts fast by moonlight. It wants soil and water.",
      "Plant the seeds in the empty pot beside the grate, water them with a refilled can, and take the oil flask the sprout lifts." ],
    [ "The shade winch is seized and handle-less. You carry both cures.",
      "Oil first, then the crank handle from the vault. Then turn it.",
      "Use the oil flask on the winch, fit the crank, and click the winch again to raise the shade." ],
    [ "Moonlight through the coloured panes is writing on the wall. The dial speaks the same colours.",
      "Read the light spots left to right, then press the dial's colour segments in that order.",
      "The spots read amber · teal · rose · amber. Press those four segments on Lock 2's dial." ],
    [ "Lock 3 wants three numbers the room already told you: bloom, vine, light.",
      "How many blooms opened? What number was carved under the vine? How many light spots?",
      "Four blooms, a carved 7, four spots: key 474 into the door keypad." ],
    [ "All three locks are open. The door is only a door now.",
      "Click the door.",
      "Click the door and step out." ]
  ];

  function hintFor(state) {
    var step = GG.currentStep(state);
    if (state.hintStep !== step) {
      state.hintStep = step;
      state.hintTier = 0;
    }
    state.hintTier = Math.min(3, state.hintTier + 1);
    return { step: step, tier: state.hintTier, text: HINTS[step][state.hintTier - 1] };
  }

  /* The button glows after 90 seconds without progress — never before,
     so a hint is a rescue, not a narrator. */
  function hintIsUrgent(state) {
    return !state.room.escaped && Date.now() - state.lastProgressAt > 90000;
  }

  window.GG = window.GG || {};
  GG.hintFor = hintFor;
  GG.hintIsUrgent = hintIsUrgent;
})();

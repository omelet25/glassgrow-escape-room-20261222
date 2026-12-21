/* Small WebAudio cues: touch, pickup, unlock, refusal, escape.
   Created lazily after a user gesture; the game is fully playable muted. */
'use strict';

const Sound = (() => {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when) {
    if (!enabled || !ensure()) return;
    const t = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain || 0.08, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    toggle() { enabled = !enabled; return enabled; },
    get enabled() { return enabled; },
    touch() { tone(520, 0.09, 'triangle', 0.05); },
    pickup() { tone(660, 0.12, 'triangle', 0.07); tone(880, 0.16, 'triangle', 0.06, 0.07); },
    pour() { tone(300, 0.35, 'sine', 0.05); tone(420, 0.3, 'sine', 0.04, 0.12); },
    grow() { tone(392, 0.25, 'sine', 0.06); tone(523, 0.3, 'sine', 0.06, 0.14); tone(659, 0.4, 'sine', 0.06, 0.28); },
    unlock() { tone(240, 0.12, 'square', 0.045); tone(740, 0.22, 'triangle', 0.08, 0.1); tone(988, 0.3, 'triangle', 0.07, 0.2); },
    refuse() { tone(170, 0.2, 'sawtooth', 0.04); tone(140, 0.26, 'sawtooth', 0.04, 0.1); },
    escape() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.08, i * 0.16));
    },
  };
})();

/* GLASSGROW sound: tiny WebAudio voices, no files, no network.
   Three families the ear can tell apart — touch, success, refusal —
   plus water, snip and creak for the room's own verbs. */
(function () {
  "use strict";

  var ctx = null;
  var enabled = true;

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (!enabled) return;
    var ac = ensureCtx();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, filterFreq, gain, delay) {
    if (!enabled) return;
    var ac = ensureCtx();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ac.sampleRate * dur));
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buf;
    var filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    var g = ac.createGain();
    g.gain.setValueAtTime(gain || 0.1, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t0);
  }

  var sounds = {
    touch:   function () { tone(520, 0.07, "triangle", 0.06); },
    pickup:  function () { tone(660, 0.09, "triangle", 0.09); tone(990, 0.12, "triangle", 0.07, null, 0.06); },
    refuse:  function () { tone(180, 0.16, "square", 0.045, 140); },
    key:     function () { tone(880, 0.05, "square", 0.035); },
    water:   function () { noise(0.7, 900, 0.12); noise(0.5, 1600, 0.06, 0.15); },
    snip:    function () { noise(0.08, 3200, 0.14); noise(0.08, 2600, 0.12, 0.14); },
    creak:   function () { tone(110, 0.7, "sawtooth", 0.035, 190); },
    sprout:  function () { tone(392, 0.14, "sine", 0.09); tone(587, 0.16, "sine", 0.09, null, 0.12); tone(784, 0.22, "sine", 0.09, null, 0.26); },
    unlock:  function () {
      tone(440, 0.12, "triangle", 0.11);
      tone(659, 0.12, "triangle", 0.11, null, 0.1);
      tone(880, 0.3, "triangle", 0.12, null, 0.2);
      noise(0.1, 2400, 0.08, 0.02);
    },
    escape:  function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        tone(f, 0.42, "triangle", 0.11, null, i * 0.14);
      });
      noise(1.1, 700, 0.05, 0.2);
    }
  };

  window.GG = window.GG || {};
  GG.sound = function (name) {
    if (sounds[name]) sounds[name]();
  };
  GG.setSoundEnabled = function (on) { enabled = !!on; };
  GG.soundEnabled = function () { return enabled; };
})();

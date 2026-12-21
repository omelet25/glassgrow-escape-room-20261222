/* GLASSGROW panels: the vault keypad, the door keypad and the colour
   dial, opened beside the room — never instead of it. Keyboard digits
   work while a keypad is open; Esc closes any panel. */
(function () {
  "use strict";

  var openKind = null;   // "vault" | "door" | "dial" | null
  var entry = "";        // digits typed so far
  var dialPresses = [];  // colours pressed so far

  var KEYPADS = {
    vault: {
      title: "SEED VAULT · KEYPAD",
      length: 4,
      clue: function (s) {
        return s.clues.blooms
          ? "The blooms counted it for you: dots, left to right."
          : "Four digits. Nothing in the room has counted to four — yet.";
      },
      check: function (code) { return code === GG.CODES.vault; },
      onOpen: function (s) { return GG.openVault(s); }
    },
    door: {
      title: "LOCK 3 · DOOR KEYPAD",
      length: 3,
      clue: function () {
        return "The poster asks: BLOOM · VINE · LIGHT. Three numbers the room already told you.";
      },
      check: function (code) { return code === GG.CODES.door; },
      onOpen: function (s) { return GG.openDoorKeypad(s); }
    }
  };

  var DIAL_COLOURS = [
    { id: "amber", name: "AMBER", fill: "#f2b544", angle: -90 },
    { id: "teal",  name: "TEAL",  fill: "#3fb8a6", angle: 0 },
    { id: "rose",  name: "ROSE",  fill: "#e2708a", angle: 90 },
    { id: "leaf",  name: "LEAF",  fill: "#7fae7c", angle: 180 }
  ];

  function el(id) { return document.getElementById(id); }

  function closePanel() {
    openKind = null;
    entry = "";
    dialPresses = [];
    el("panel").hidden = true;
    el("panel").innerHTML = "";
  }

  function panelShell(title, clueText, bodyHtml) {
    return '<button id="panel-close" type="button" aria-label="Close panel">✕</button>' +
      "<h2>" + title + "</h2>" +
      '<p class="clue">' + clueText + "</p>" +
      bodyHtml +
      '<p class="panel-feedback" id="panel-feedback" aria-live="polite"></p>';
  }

  function feedback(text, good) {
    var f = el("panel-feedback");
    if (!f) return;
    f.textContent = text;
    f.className = "panel-feedback " + (good ? "good" : "bad");
  }

  function shake() {
    var p = el("panel");
    p.classList.remove("shake");
    void p.offsetWidth;
    p.classList.add("shake");
  }

  /* ---- keypads ---- */
  function renderKeypad(state, hooks) {
    var spec = KEYPADS[openKind];
    var boxes = "";
    for (var i = 0; i < spec.length; i++) {
      boxes += "<span>" + (entry[i] || "·") + "</span>";
    }
    var keys = "";
    ["1","2","3","4","5","6","7","8","9","C","0","⌫"].forEach(function (k) {
      keys += '<button type="button" data-key="' + k + '">' + k + "</button>";
    });
    el("panel").innerHTML = panelShell(spec.title, spec.clue(state),
      '<div class="code-display">' + boxes + "</div>" +
      '<div class="keypad-grid">' + keys + "</div>");
    el("panel").hidden = false;
    el("panel-close").addEventListener("click", function () { GG.sound("touch"); closePanel(); });
    el("panel").querySelectorAll("[data-key]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pressKey(state, hooks, btn.getAttribute("data-key"));
      });
    });
  }

  function pressKey(state, hooks, key) {
    var spec = KEYPADS[openKind];
    if (!spec) return;
    if (key === "C") { entry = ""; GG.sound("key"); renderKeypad(state, hooks); return; }
    if (key === "⌫") { entry = entry.slice(0, -1); GG.sound("key"); renderKeypad(state, hooks); return; }
    if (entry.length >= spec.length) return;
    entry += key;
    GG.sound("key");
    renderKeypad(state, hooks);
    if (entry.length === spec.length) {
      if (spec.check(entry)) {
        var done = spec.onOpen(state);
        closePanel();
        hooks.onResult(done);
      } else {
        feedback("The lock buzzes, unimpressed. That is not its number.", false);
        GG.sound("refuse");
        shake();
        entry = "";
        setTimeout(function () { if (openKind) renderKeypad(state, hooks); }, 650);
      }
    }
  }

  /* ---- colour dial ---- */
  function renderDial(state, hooks) {
    var segs = "";
    DIAL_COLOURS.forEach(function (c) {
      var a = c.angle * Math.PI / 180;
      var x = 50 + Math.cos(a) * 36;
      var y = 50 + Math.sin(a) * 36;
      segs += '<button type="button" class="dial-seg" data-colour="' + c.id +
        '" style="left:' + x + "%;top:" + y + "%;background:" + c.fill + '">' +
        c.name + "</button>";
    });
    var progress = "";
    for (var i = 0; i < GG.CODES.dialOrder.length; i++) {
      var pressed = dialPresses[i];
      var fill = "";
      if (pressed) {
        var match = DIAL_COLOURS.filter(function (c) { return c.id === pressed; })[0];
        fill = ' style="background:' + match.fill + '"';
      }
      progress += '<span class="' + (pressed ? "lit" : "") + '"' + fill + "></span>";
    }
    var clue = state.room.shadeRaised
      ? "Moonlight wrote it on the floor: amber · teal · rose · amber."
      : "Four colours, some order. The dark room has not said which.";
    el("panel").innerHTML = panelShell("LOCK 2 · COLOUR DIAL", clue,
      '<div class="dial-face">' + segs +
      '<div class="dial-hub">PRESS<br>IN ORDER</div></div>' +
      '<div class="dial-progress">' + progress + "</div>");
    el("panel").hidden = false;
    el("panel-close").addEventListener("click", function () { GG.sound("touch"); closePanel(); });
    el("panel").querySelectorAll("[data-colour]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pressColour(state, hooks, btn.getAttribute("data-colour"));
      });
    });
  }

  function pressColour(state, hooks, colour) {
    dialPresses.push(colour);
    GG.sound("key");
    var order = GG.CODES.dialOrder;
    var idx = dialPresses.length - 1;
    if (dialPresses[idx] !== order[idx]) {
      renderDial(state, hooks);
      feedback("A grinding halt. That colour breaks the sequence — start again.", false);
      GG.sound("refuse");
      shake();
      dialPresses = [];
      setTimeout(function () { if (openKind === "dial") renderDial(state, hooks); }, 800);
      return;
    }
    if (dialPresses.length === order.length) {
      var done = GG.openDial(state);
      closePanel();
      hooks.onResult(done);
      return;
    }
    renderDial(state, hooks);
    feedback("It turns a notch. " + dialPresses.length + " of " + order.length + ".", true);
  }

  function openPanel(state, hooks, kind) {
    openKind = kind;
    entry = "";
    dialPresses = [];
    if (kind === "dial") renderDial(state, hooks);
    else renderKeypad(state, hooks);
    var first = el("panel").querySelector("button:not(#panel-close)");
    if (first) first.focus();
  }

  function handleKey(state, hooks, event) {
    if (!openKind) return false;
    if (event.key === "Escape") { closePanel(); return true; }
    if (KEYPADS[openKind]) {
      if (/^[0-9]$/.test(event.key)) { pressKey(state, hooks, event.key); return true; }
      if (event.key === "Backspace") { pressKey(state, hooks, "⌫"); return true; }
    }
    return false;
  }

  window.GG = window.GG || {};
  GG.openPanel = openPanel;
  GG.closePanel = closePanel;
  GG.panelKey = handleKey;
  GG.panelOpen = function () { return openKind !== null; };
})();

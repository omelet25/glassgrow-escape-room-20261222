/* GLASSGROW main: renders state into the room, inventory and header,
   and wires mouse and keyboard to the puzzle graph. No framework,
   no network — the whole game is these files. */
(function () {
  "use strict";

  var state = GG.freshState();

  function el(id) { return document.getElementById(id); }

  function say(html) { el("message").innerHTML = html; }

  function render() {
    el("room-art").innerHTML = GG.renderRoom(state);
    renderHotspots();
    renderInventory();
    renderHeader();
  }

  function renderHeader() {
    var step = GG.currentStep(state);
    el("objective").textContent = state.room.escaped
      ? "Out. The glass can keep its secrets."
      : "Goal: " + GG.LADDER[step].goal;
    ["vine", "dial", "keypad"].forEach(function (lock, i) {
      var chip = el("chip-" + lock);
      var open = state.locks[lock];
      chip.className = "lock-chip" + (open ? " open" : "");
      chip.textContent = (open ? "✓ " : "🔒 ") + "LOCK " + (i + 1) + " · " +
        lock.toUpperCase() + (open ? " OPEN" : "");
    });
    el("hint-btn").className = GG.hintIsUrgent(state) ? "pulse" : "";
    el("lock-strip").style.display = GG.panelOpen() ? "none" : "";
  }

  function renderHotspots() {
    var wrap = el("hotspots");
    wrap.innerHTML = "";
    GG.HOTSPOTS.forEach(function (h) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hotspot";
      btn.id = "hotspot-" + h.id;
      btn.style.left = h.x + "%";
      btn.style.top = h.y + "%";
      btn.style.width = h.w + "%";
      btn.style.height = h.h + "%";
      btn.setAttribute("aria-label", h.label);
      btn.innerHTML = '<span class="tag">' + h.label + "</span>";
      btn.addEventListener("click", function () { onHotspot(h.id); });
      wrap.appendChild(btn);
    });
  }

  function renderInventory() {
    var bar = el("inventory");
    bar.innerHTML = "";
    GG.ITEM_ORDER.forEach(function (id) {
      var item = GG.ITEMS[id];
      var held = !!state.items[id];
      var slot = document.createElement("button");
      slot.type = "button";
      slot.className = "slot" + (held ? " filled" : " empty") +
        (state.selected === id ? " selected" : "");
      slot.id = "slot-" + id;
      slot.setAttribute("role", "option");
      slot.setAttribute("aria-selected", state.selected === id ? "true" : "false");
      slot.disabled = !held;
      slot.innerHTML = held
        ? '<span class="glyph">' + item.glyph + '</span><span class="name">' +
          item.name + (id === "can" ? (state.room.canFull ? " · full" : " · empty") : "") +
          "</span>"
        : '<span class="glyph">·</span><span class="name">empty</span>';
      if (held) {
        slot.title = item.blurb;
        slot.addEventListener("click", function () { onSelect(id); });
      }
      bar.appendChild(slot);
    });
    el("selected-note").textContent = state.selected
      ? "In hand: " + GG.ITEMS[state.selected].name + ". Click where to use it, or click it again to put it away."
      : "Select a tool, then click where to use it. Tab + Enter works too.";
  }

  function onSelect(id) {
    if (id === "note") {
      GG.sound("touch");
      say("The keeper's note: “Water wakes the blooms. Blooms count the vault. " +
        "Shade up, and the moon writes the dial. The door asks <b>bloom, vine, light</b>.”");
      return;
    }
    state.selected = state.selected === id ? null : id;
    GG.sound("touch");
    if (state.selected) {
      say("<b>" + GG.ITEMS[id].name + "</b> in hand. " + GG.ITEMS[id].blurb);
    }
    render();
  }

  var hooks = {
    onResult: function (result) { applyResult(result); }
  };

  function applyResult(result) {
    if (result.sound) GG.sound(result.sound);
    if (result.msg) say(result.msg);
    if (result.progress) state.lastProgressAt = Date.now();
    render();
    if (result.panel) {
      GG.openPanel(state, hooks, result.panel);
      renderHeader();
    }
    if (state.room.escaped) showEnding();
  }

  function onHotspot(id) {
    if (state.room.escaped) return;
    applyResult(GG.act(state, id));
  }

  function showEnding() {
    var mins = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
    el("ending-text").textContent =
      "Three locks — vine, dial, keypad — and one room that answered itself. " +
      "You were out in about " + mins + (mins === 1 ? " minute" : " minutes") +
      " and " + state.moves + " moves. Behind you, the moonflower closes its blooms like eyes.";
    el("ending").hidden = false;
    el("again-btn").focus();
  }

  function restart() {
    state = GG.freshState();
    GG.closePanel();
    el("ending").hidden = true;
    say("Night. The sunroom door has grown shut behind you — vine, dial and keypad between you and the garden. " +
      "Start with the <b>moonflower</b>, or read what the keeper left in the <b>fern</b>.");
    render();
  }

  function wireChrome() {
    el("hint-btn").addEventListener("click", function () {
      var hint = GG.hintFor(state);
      GG.sound("touch");
      say("<b>Hint " + hint.tier + " of 3:</b> " + hint.text);
      renderHeader();
    });
    el("sound-btn").addEventListener("click", function () {
      var on = !GG.soundEnabled();
      GG.setSoundEnabled(on);
      el("sound-btn").textContent = on ? "Sound on" : "Sound off";
      el("sound-btn").setAttribute("aria-pressed", on ? "true" : "false");
      if (on) GG.sound("touch");
    });
    el("reset-btn").addEventListener("click", restart);
    el("again-btn").addEventListener("click", restart);
    document.addEventListener("keydown", function (event) {
      if (GG.panelKey(state, hooks, event)) {
        event.preventDefault();
        renderHeader();
        return;
      }
      if (event.key === "Escape" && state.selected) {
        state.selected = null;
        render();
      }
      if (/^[1-8]$/.test(event.key)) {
        var id = GG.ITEM_ORDER[Number(event.key) - 1];
        if (state.items[id]) onSelect(id);
      }
    });
    /* the hint button's glow is time-based; re-check it gently */
    setInterval(renderHeader, 15000);
  }

  wireChrome();
  restart();

  /* A small handle for automated play-testing in a real browser. */
  window.GLASSGROW = {
    state: function () { return state; },
    act: onHotspot,
    restart: restart
  };
})();

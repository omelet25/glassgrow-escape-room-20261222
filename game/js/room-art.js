/* GLASSGROW room art: the whole sunroom in one 1280x600 frame, drawn as
   SVG from state. Big silhouettes, few colours, labels that survive being
   shrunk — the room must read at a glance, locks and clues included. */
(function () {
  "use strict";

  var INK = "#0d1a12";
  var CREAM = "#f4ecd8";
  var AMBER = "#f2b544";
  var TEAL = "#3fb8a6";
  var ROSE = "#e2708a";
  var LEAF = "#2e6b45";
  var LEAF_D = "#1d4a2f";
  var LEAF_L = "#4c945f";

  function label(x, y, text, size, fill, anchor) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") +
      '" font-family="Avenir Next, Segoe UI, sans-serif" font-size="' + (size || 19) +
      '" font-weight="800" letter-spacing="2" fill="' + (fill || CREAM) +
      '" stroke="' + INK + '" stroke-width="4" paint-order="stroke">' + text + "</text>";
  }

  function leaf(x, y, len, angle, colour) {
    return '<path d="M0 0 Q ' + (len * 0.32) + " " + (-len * 0.34) + " " + len +
      ' 0 Q ' + (len * 0.32) + " " + (len * 0.3) + ' 0 0 Z" fill="' + colour +
      '" transform="translate(' + x + " " + y + ") rotate(" + angle + ')"/>';
  }

  function plantCluster(x, y, scale, flip) {
    var s = "";
    var angles = [-72, -48, -24, 4, 30, 56];
    for (var i = 0; i < angles.length; i++) {
      var a = flip ? 180 - angles[i] : angles[i];
      s += leaf(x, y, (120 + (i % 3) * 34) * scale, a, i % 2 ? LEAF : LEAF_D);
    }
    s += leaf(x, y, 96 * scale, flip ? 128 : -96, LEAF_L);
    return s;
  }

  function bloom(cx, cy, dots) {
    var s = "";
    for (var p = 0; p < 6; p++) {
      var ang = p * 60;
      s += '<ellipse cx="0" cy="-26" rx="17" ry="28" fill="#f6c9d4" stroke="#b95f7c" stroke-width="2.5" transform="translate(' +
        cx + " " + cy + ") rotate(" + ang + ')"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="' + AMBER + '" stroke="#9c6a14" stroke-width="2.5"/>';
    var spots = [[0, 0], [-8, -6], [8, -6], [0, 8]];
    for (var d = 0; d < dots; d++) {
      s += '<circle cx="' + (cx + spots[d][0]) + '" cy="' + (cy + spots[d][1]) +
        '" r="4.6" fill="' + INK + '"/>';
    }
    return s;
  }

  function bud(cx, cy) {
    return '<path d="M' + cx + " " + (cy - 30) + " Q " + (cx + 20) + " " + cy + " " + cx + " " +
      (cy + 26) + " Q " + (cx - 20) + " " + cy + " " + cx + " " + (cy - 30) +
      ' Z" fill="#7fae7c" stroke="' + LEAF_D + '" stroke-width="2.5"/>' +
      '<path d="M' + cx + " " + (cy - 30) + " Q " + (cx + 6) + " " + cy + " " + cx + " " +
      (cy + 26) + '" fill="none" stroke="' + LEAF_D + '" stroke-width="2"/>';
  }

  function keypadPlate(x, y, w, h, title) {
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" rx="10" fill="#12241a" stroke="' + AMBER + '" stroke-width="3"/>';
    s += label(x + w / 2, y + 24, title, 15, AMBER);
    var bw = (w - 28) / 3, bh = (h - 52) / 4;
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 3; c++) {
        var bx = x + 10 + c * (bw + 4), by = y + 34 + r * (bh + 4);
        s += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh +
          '" rx="5" fill="#22382a" stroke="#4a6b52" stroke-width="1.5"/>';
      }
    }
    return s;
  }

  function lockBadge(x, y, open, text) {
    var fill = open ? "#8fd07a" : "#e2705c";
    var mark = open ? "✓ OPEN" : "🔒 " + text;
    return '<g><rect x="' + (x - 54) + '" y="' + (y - 16) + '" width="108" height="32" rx="16" fill="' +
      INK + '" stroke="' + fill + '" stroke-width="2.5"/>' +
      label(x, y + 5, mark, 14, open ? "#dff3d2" : "#ffd9d2") + "</g>";
  }

  function skyAndGlass(s) {
    var out = "";
    out += '<rect width="1280" height="600" fill="#0e1d2e"/>';
    /* moon and stars behind the glass */
    out += '<circle cx="150" cy="74" r="34" fill="#f7ead0"/>' +
      '<circle cx="136" cy="64" r="30" fill="#0e1d2e" opacity="0.16"/>';
    var stars = [[300, 50], [430, 84], [560, 44], [700, 70], [1010, 52], [1140, 88], [880, 40], [60, 140]];
    stars.forEach(function (p) {
      out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="#dfe9f5" opacity="0.85"/>';
    });
    /* coloured panes: the dial's colours, hiding in the roof */
    var paneCols = [AMBER, TEAL, ROSE, AMBER];
    for (var i = 0; i < 4; i++) {
      out += '<rect x="' + (470 + i * 92) + '" y="18" width="84" height="64" fill="' +
        paneCols[i] + '" opacity="' + (s.room.shadeRaised ? 0.92 : 0.4) + '"/>';
    }
    /* glass roof frame */
    out += '<path d="M0 150 L210 8 L1070 8 L1280 150" fill="none" stroke="#35513f" stroke-width="10"/>';
    for (var x = 210; x <= 1070; x += 107.5) {
      out += '<line x1="' + x + '" y1="10" x2="' + x + '" y2="150" stroke="#2a4234" stroke-width="5"/>';
    }
    out += '<line x1="0" y1="150" x2="1280" y2="150" stroke="#35513f" stroke-width="9"/>';
    /* back wall and floor */
    out += '<rect x="0" y="150" width="1280" height="330" fill="#173325"/>';
    out += '<rect x="0" y="150" width="1280" height="330" fill="url(#wallShade)"/>';
    out += '<rect x="0" y="480" width="1280" height="120" fill="#4a3826"/>';
    for (var fx = 0; fx < 1280; fx += 128) {
      out += '<line x1="' + fx + '" y1="480" x2="' + (fx - 40) + '" y2="600" stroke="#38291b" stroke-width="4"/>';
    }
    out += '<line x1="0" y1="480" x2="1280" y2="480" stroke="#2c1f13" stroke-width="6"/>';
    /* shade blind: slats down, or rolled up at the top */
    if (!s.room.shadeRaised) {
      for (var sy = 16; sy < 140; sy += 17) {
        out += '<rect x="440" y="' + sy + '" width="430" height="11" fill="#6b5a3e" opacity="0.94"/>';
      }
      out += label(655, 166, "SHADE DOWN", 15, "#d8c9a3");
    } else {
      out += '<rect x="440" y="8" width="430" height="26" rx="13" fill="#6b5a3e"/>';
      /* moonbeams through the coloured panes */
      var beamCols = [AMBER, TEAL, ROSE, AMBER];
      for (var b = 0; b < 4; b++) {
        var px = 512 + b * 92;
        out += '<path d="M' + (px - 34) + ' 84 L' + (px + 34) + ' 84 L' + (px - 150) +
          ' 452 L' + (px - 262) + ' 452 Z" fill="' + beamCols[b] + '" opacity="0.14"/>';
      }
    }
    return out;
  }

  function lightSpots(s) {
    if (!s.room.shadeRaised) return "";
    var cols = [AMBER, TEAL, ROSE, AMBER];
    var out = "";
    for (var i = 0; i < 4; i++) {
      var cx = 180 + i * 104, cy = 524;
      if (i === 1) {
        out += '<path d="M' + cx + " " + (cy - 34) + " L" + (cx + 36) + " " + (cy + 26) +
          " L" + (cx - 36) + " " + (cy + 26) + ' Z" fill="' + TEAL + '" opacity="0.95"/>';
      } else if (i === 2) {
        out += '<path d="M' + cx + " " + (cy - 38) + " L" + (cx + 32) + " " + cy + " L" + cx +
          " " + (cy + 38) + " L" + (cx - 32) + " " + cy + ' Z" fill="' + ROSE + '" opacity="0.95"/>';
      } else {
        out += '<circle cx="' + cx + '" cy="' + cy + '" r="33" fill="' + AMBER + '" opacity="0.95"/>';
      }
      out += label(cx, cy + 7, String(i + 1), 20, INK);
    }
    out += label(336, 348, "MOONLIGHT, IN ORDER ↓", 17, "#ffe9a8");
    return out;
  }

  function barrelAndSack(s) {
    var out = "";
    /* shelf with the seed packet */
    out += '<rect x="52" y="238" width="180" height="12" fill="#5d4630"/>';
    if (!s.items.seeds && !s.room.seedPlanted) {
      out += '<g transform="rotate(-6 120 205)"><rect x="96" y="176" width="52" height="62" rx="5" fill="#e8dcc0" stroke="#9c8a5e" stroke-width="2.5"/>' +
        '<path d="M122 224 Q122 204 108 196 M122 224 Q122 202 138 194" stroke="' + LEAF + '" stroke-width="4" fill="none"/>' +
        label(122, 190, "SEEDS", 13, "#4a5a2e") + "</g>";
    }
    out += '<rect x="168" y="196" width="34" height="42" rx="4" fill="#7a4a35"/>' +
      leaf(185, 198, 52, -80, LEAF_L) + leaf(185, 198, 44, -115, LEAF);
    /* rain barrel */
    out += '<path d="M66 330 L218 330 L206 486 L78 486 Z" fill="#37586b" stroke="#20394a" stroke-width="4"/>';
    out += '<ellipse cx="142" cy="330" rx="76" ry="14" fill="#5b87a0"/>';
    out += '<path d="M70 386 L214 386 M74 440 L210 440" stroke="#20394a" stroke-width="7"/>';
    out += label(142, 414, "RAIN BARREL", 18);
    /* tap at the barrel's foot */
    out += '<rect x="196" y="446" width="34" height="14" fill="#8a8f94"/>';
    if (s.room.tapFitted) {
      out += '<path d="M238 430 L238 470 M218 450 L258 450" stroke="' + AMBER + '" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="238" cy="450" r="8" fill="#9c6a14"/>';
    } else {
      out += label(252, 440, "no handle!", 15, "#ffd9d2", "start");
    }
    /* soil sack, moved or not */
    var sx = s.room.sackMoved ? 268 : 232;
    out += '<path d="M' + sx + ' 486 Q' + (sx - 8) + ' 420 ' + (sx + 34) + ' 408 Q' + (sx + 78) +
      ' 420 ' + (sx + 72) + ' 486 Z" fill="#6e5638" stroke="#4c3a22" stroke-width="3"/>' +
      label(sx + 34, 458, "SOIL", 16, "#e8dcc0");
    if (s.room.sackMoved && !s.items.tap && !s.room.tapFitted) {
      out += '<path d="M222 452 L222 484 M206 468 L238 468" stroke="' + AMBER +
        '" stroke-width="8" stroke-linecap="round"/>' + label(222, 440, "tap handle!", 15, "#ffe9a8");
    }
    return out;
  }

  function benchAndMoonflower(s) {
    var out = "";
    /* potting bench */
    out += '<rect x="330" y="420" width="240" height="16" fill="#5d4630"/>' +
      '<rect x="346" y="436" width="14" height="52" fill="#4c3a22"/>' +
      '<rect x="540" y="436" width="14" height="52" fill="#4c3a22"/>';
    /* small pots: plain-sight colour rhyme with the roof panes */
    var potCols = [AMBER, TEAL, ROSE];
    for (var i = 0; i < 3; i++) {
      var px = 356 + i * 58;
      out += '<path d="M' + px + ' 420 L' + (px + 8) + ' 388 L' + (px + 40) + ' 388 L' +
        (px + 48) + ' 420 Z" fill="#8a5638"/>' +
        '<circle cx="' + (px + 24) + '" cy="372" r="15" fill="' + potCols[i] + '"/>' +
        leaf(px + 24, 388, 34, -70, LEAF) + leaf(px + 24, 388, 30, -112, LEAF_D);
    }
    /* watering can on the bench until taken */
    if (!s.room.canTaken) {
      out += '<g><rect x="508" y="382" width="44" height="38" rx="6" fill="#7d99a8" stroke="#4c6878" stroke-width="3"/>' +
        '<path d="M508 392 L478 372 L472 384 L506 404 Z" fill="#7d99a8" stroke="#4c6878" stroke-width="3"/>' +
        '<path d="M552 388 Q572 400 552 416" fill="none" stroke="#4c6878" stroke-width="6"/>' +
        label(530, 446, "CAN", 15, "#cfe3ee") + "</g>";
    }
    /* moonflower: the big pot, buds or blooms */
    out += plantCluster(640, 470, 0.9, false) + plantCluster(640, 470, 0.9, true);
    var stems = [[560, 300], [618, 262], [678, 262], [734, 300]];
    var dots = [3, 1, 4, 2];
    for (var f = 0; f < 4; f++) {
      out += '<path d="M640 470 Q' + ((640 + stems[f][0]) / 2) + " 380 " + stems[f][0] + " " +
        (stems[f][1] + 30) + '" fill="none" stroke="' + LEAF + '" stroke-width="6"/>';
      out += s.room.bloomed ? bloom(stems[f][0], stems[f][1], dots[f]) : bud(stems[f][0], stems[f][1]);
    }
    out += '<path d="M576 470 L704 470 L688 548 L592 548 Z" fill="#96582f" stroke="#6e3f1f" stroke-width="4"/>' +
      '<rect x="568" y="452" width="144" height="22" rx="6" fill="#a8663a" stroke="#6e3f1f" stroke-width="3"/>';
    out += label(640, 516, s.room.bloomed ? "MOONFLOWER ✿" : "MOONFLOWER", 19,
      s.room.bloomed ? "#ffe9a8" : CREAM);
    if (s.room.bloomed) out += label(612, 568, "count the dots →", 16, "#ffe9a8");
    return out;
  }

  function posterAndFern(s) {
    var out = "";
    /* keeper's poster: the final code's recipe, in plain sight */
    out += '<g transform="rotate(-2 380 240)"><rect x="292" y="176" width="176" height="128" rx="6" fill="#e8dcc0" stroke="#9c8a5e" stroke-width="3"/>' +
      label(380, 206, "THE DOOR ASKS", 16, "#4a5a2e") +
      '<circle cx="326" cy="240" r="16" fill="#f6c9d4" stroke="#b95f7c" stroke-width="2.5"/>' +
      '<circle cx="326" cy="240" r="7" fill="' + AMBER + '"/>' +
      label(326, 280, "BLOOM", 13, "#4a5a2e") +
      '<path d="M380 222 Q396 240 380 258 Q364 240 380 222" fill="' + LEAF + '"/>' +
      label(380, 280, "VINE", 13, "#4a5a2e") +
      '<circle cx="434" cy="240" r="15" fill="' + AMBER + '"/>' +
      label(434, 280, "LIGHT", 13, "#4a5a2e") + "</g>";
    /* hanging fern with the keeper's note */
    out += '<line x1="1176" y1="150" x2="1176" y2="206" stroke="#4c3a22" stroke-width="4"/>' +
      '<path d="M1136 206 L1216 206 L1202 248 L1150 248 Z" fill="#7a4a35"/>';
    for (var i = 0; i < 7; i++) {
      out += leaf(1176, 212, 74, 18 + i * 24, i % 2 ? LEAF : LEAF_L);
    }
    if (!s.room.noteTaken) {
      out += '<g transform="rotate(10 1206 262)"><rect x="1188" y="244" width="36" height="44" rx="3" fill="#f4ecd8" stroke="#9c8a5e" stroke-width="2"/>' +
        '<path d="M1195 256 L1217 256 M1195 266 L1217 266 M1195 276 L1210 276" stroke="#8a7a52" stroke-width="2.5"/></g>' +
        label(1176, 322, "FERN · note?", 15, "#cfe3c8");
    }
    return out;
  }

  function vault(s) {
    var out = "";
    out += '<rect x="742" y="330" width="128" height="158" rx="10" fill="#2b3f46" stroke="#16262e" stroke-width="4"/>';
    out += label(806, 356, "SEED VAULT", 16, "#cfe3ee");
    if (s.room.vaultOpen) {
      out += '<rect x="756" y="368" width="100" height="104" rx="6" fill="#0a1418"/>' +
        label(806, 412, "✂ + crank", 17, CREAM) +
        label(806, 444, "open!", 16, "#8fd07a");
    } else {
      out += keypadPlate(772, 366, 68, 108, "CODE");
    }
    return out;
  }

  function door(s) {
    var out = "";
    var dx = 896, dw = 196, dy = 168, dh = 384;
    if (s.room.escaped) {
      out += '<rect x="' + dx + '" y="' + dy + '" width="' + dw + '" height="' + dh +
        '" fill="#f7d98a"/>' +
        '<circle cx="' + (dx + dw / 2) + '" cy="' + (dy + 92) + '" r="40" fill="#fff3cf"/>' +
        plantCluster(dx + 26, dy + dh, 0.8, false) + plantCluster(dx + dw - 26, dy + dh, 0.8, true) +
        label(dx + dw / 2, dy + dh - 26, "THE NIGHT GARDEN", 17, "#4a5a2e");
      out += '<path d="M' + dx + " " + dy + " L" + (dx - 58) + " " + (dy + 34) + " L" + (dx - 58) +
        " " + (dy + dh - 20) + " L" + dx + " " + (dy + dh) + ' Z" fill="#5d4630" stroke="#38291b" stroke-width="4"/>';
      return out;
    }
    out += '<rect x="' + (dx - 10) + '" y="' + (dy - 10) + '" width="' + (dw + 20) + '" height="' +
      (dh + 10) + '" rx="8" fill="#38291b"/>';
    out += '<rect x="' + dx + '" y="' + dy + '" width="' + dw + '" height="' + dh +
      '" fill="#6e4f30" stroke="#4c3418" stroke-width="4"/>';
    for (var p = 1; p < 4; p++) {
      out += '<line x1="' + (dx + p * dw / 4) + '" y1="' + dy + '" x2="' + (dx + p * dw / 4) +
        '" y2="' + (dy + dh) + '" stroke="#573d22" stroke-width="4"/>';
    }
    out += label(dx + dw / 2, dy + 34, "DOOR · 3 LOCKS", 19, "#ffe9a8");

    /* Lock 2: the colour dial, centre of the door */
    var cx = dx + 62, cy = dy + 168;
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="56" fill="#12241a" stroke="' +
      (s.locks.dial ? "#8fd07a" : AMBER) + '" stroke-width="4"/>';
    var segCols = [AMBER, TEAL, ROSE, "#7fae7c"];
    var segNames = ["AMBER", "TEAL", "ROSE", "LEAF"];
    for (var q = 0; q < 4; q++) {
      var a = (q * 90 - 90) * Math.PI / 180;
      var sx = cx + Math.cos(a) * 36, sy = cy + Math.sin(a) * 36;
      out += '<circle cx="' + sx + '" cy="' + sy + '" r="16" fill="' + segCols[q] +
        '" stroke="' + INK + '" stroke-width="2"/>';
    }
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="#0e1a13" stroke="' + AMBER + '" stroke-width="2.5"/>';
    out += label(cx, cy + 82, "DIAL", 16, "#ffe9a8");
    out += lockBadge(cx - 6, cy - 74, s.locks.dial, "LOCK 2");

    /* Lock 3: keypad plate on the door's right side */
    out += keypadPlate(dx + 128, dy + 118, 58, 118, "KEYPAD");
    out += lockBadge(dx + 157, dy + 66, s.locks.keypad, "LOCK 3");

    /* Lock 1: the vine, across the lower door — or its cut stubs and carving */
    if (!s.locks.vine) {
      out += '<path d="M' + (dx - 6) + " " + (dy + 300) + " Q " + (dx + 70) + " " + (dy + 252) +
        " " + (dx + 128) + " " + (dy + 306) + " T " + (dx + dw + 6) + " " + (dy + 268) +
        '" fill="none" stroke="' + LEAF_D + '" stroke-width="17" stroke-linecap="round"/>' +
        '<path d="M' + (dx - 6) + " " + (dy + 338) + " Q " + (dx + 90) + " " + (dy + 296) +
        " " + (dx + dw + 6) + " " + (dy + 330) +
        '" fill="none" stroke="' + LEAF + '" stroke-width="13" stroke-linecap="round"/>';
      out += leaf(dx + 40, dy + 282, 58, -38, LEAF_L) + leaf(dx + 130, dy + 300, 54, -140, LEAF_L) +
        leaf(dx + 84, dy + 322, 50, 24, LEAF);
      out += lockBadge(dx + dw / 2, dy + 356, false, "LOCK 1 · VINE");
    } else {
      out += '<path d="M' + (dx - 6) + " " + (dy + 300) + " Q " + (dx + 26) + " " + (dy + 288) +
        " " + (dx + 44) + " " + (dy + 306) + '" fill="none" stroke="' + LEAF_D +
        '" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M' + (dx + dw + 6) + " " + (dy + 292) + " Q " + (dx + dw - 30) + " " + (dy + 282) +
        " " + (dx + dw - 46) + " " + (dy + 300) + '" fill="none" stroke="' + LEAF +
        '" stroke-width="13" stroke-linecap="round"/>';
      out += '<circle cx="' + (dx + dw / 2) + '" cy="' + (dy + 302) + '" r="34" fill="#573d22" stroke="' +
        AMBER + '" stroke-width="3"/>' + label(dx + dw / 2, dy + 316, "7", 44, "#ffe9a8");
      out += label(dx + dw / 2, dy + 354, "carved in the door", 15, "#ffe9a8");
      out += lockBadge(dx + dw / 2, dy + 384, true, "");
    }
    /* handle */
    out += '<circle cx="' + (dx + dw - 22) + '" cy="' + (dy + 252) + '" r="10" fill="' + AMBER +
      '" stroke="#9c6a14" stroke-width="3"/>';
    return out;
  }

  function winchAndGrate(s) {
    var out = "";
    /* shade winch right of the door */
    var wx = 1148, wy = 408;
    out += '<rect x="' + (wx - 34) + '" y="' + (wy - 44) + '" width="68" height="88" rx="10" fill="#2b3f46" stroke="#16262e" stroke-width="4"/>';
    out += '<circle cx="' + wx + '" cy="' + wy + '" r="24" fill="#12241a" stroke="#4a6b52" stroke-width="3"/>';
    if (s.room.crankFitted) {
      out += '<path d="M' + wx + " " + wy + " L" + (wx + 40) + " " + (wy - 30) +
        '" stroke="' + AMBER + '" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="' + (wx + 44) + '" cy="' + (wy - 33) + '" r="10" fill="#9c6a14"/>';
    } else {
      out += label(wx, wy + 6, "?", 24, "#ffd9d2");
    }
    out += '<line x1="' + wx + '" y1="' + (wy - 44) + '" x2="' + wx + '" y2="170" stroke="#8a7a52" stroke-width="4"/>';
    out += label(wx + 58, wy + 70, "SHADE WINCH", 15, CREAM, "end");
    out += label(wx + 58, wy + 92,
      s.room.shadeRaised ? "shade up ✓" : (s.room.winchOiled ? "oiled, ready" : "seized fast"),
      15, s.room.shadeRaised ? "#8fd07a" : "#ffd9d2", "end");

    /* empty pot, sprout and floor grate */
    out += '<path d="M742 524 L806 524 L796 570 L752 570 Z" fill="#8a5638" stroke="#6e3f1f" stroke-width="3"/>' +
      '<rect x="736" y="510" width="76" height="16" rx="5" fill="#a8663a"/>';
    if (s.room.sprouted) {
      out += '<path d="M774 512 Q766 478 740 460 M774 512 Q782 472 812 454 M774 512 Q774 472 774 446" fill="none" stroke="' +
        LEAF_L + '" stroke-width="8" stroke-linecap="round"/>' +
        leaf(740, 460, 46, -150, LEAF_L) + leaf(812, 454, 46, -30, LEAF_L) + leaf(774, 446, 42, -90, LEAF);
      out += label(664, 440, "SPROUT!", 16, "#bfe3ae");
    } else if (s.room.seedPlanted) {
      out += label(774, 500, "planted…", 15, "#e8dcc0");
    } else {
      out += label(774, 500, "empty pot", 15, "#cbb894");
    }
    /* grate */
    var gx = 836, gy = 516;
    if (s.room.grateOpen) {
      out += '<rect x="' + gx + '" y="' + gy + '" width="104" height="44" rx="6" fill="#0a1418"/>' +
        '<g transform="rotate(-38 ' + gx + " " + gy + ')"><rect x="' + gx + '" y="' + (gy - 8) +
        '" width="104" height="14" rx="6" fill="#3c4a50"/></g>';
      if (!s.items.oil && !s.room.winchOiled) {
        out += label(gx + 52, gy + 30, "🛢 oil!", 17, "#ffe9a8");
      }
      out += label(gx + 46, gy + 58, "GRATE OPEN", 14, "#8fd07a", "end");
    } else {
      out += '<rect x="' + gx + '" y="' + gy + '" width="104" height="44" rx="6" fill="#3c4a50" stroke="#222e33" stroke-width="3"/>';
      for (var i = 0; i < 5; i++) {
        out += '<line x1="' + (gx + 14 + i * 20) + '" y1="' + (gy + 5) + '" x2="' + (gx + 14 + i * 20) +
          '" y2="' + (gy + 39) + '" stroke="#141e22" stroke-width="6"/>';
      }
      out += label(gx + 46, gy + 58, "FLOOR GRATE", 14, "#cfe3ee", "end");
    }
    return out;
  }

  function foreground(s) {
    var out = "";
    out += plantCluster(10, 604, 1.05, false);
    out += plantCluster(1272, 604, 1.0, true);
    out += plantCluster(300, 606, 0.7, false);
    if (s.room.escaped) {
      out += '<rect width="1280" height="600" fill="#f7d98a" opacity="0.16"/>';
    } else if (s.room.shadeRaised) {
      out += '<rect width="1280" height="600" fill="#f2e3b8" opacity="0.07"/>';
    }
    return out;
  }

  function renderRoom(state) {
    var svg = '<svg viewBox="0 24 1280 552" preserveAspectRatio="xMidYMid slice" role="img" ' +
      'aria-label="One sunroom: rain barrel, moonflower, seed vault, a door with three locks, shade winch">' +
      "<defs>" +
      '<linearGradient id="wallShade" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity="0.07"/>' +
      '<stop offset="1" stop-color="#000000" stop-opacity="0.28"/></linearGradient>' +
      "</defs>" +
      skyAndGlass(state) +
      posterAndFern(state) +
      barrelAndSack(state) +
      benchAndMoonflower(state) +
      lightSpots(state) +
      vault(state) +
      winchAndGrate(state) +
      door(state) +
      foreground(state) +
      "</svg>";
    return svg;
  }

  window.GG = window.GG || {};
  GG.renderRoom = renderRoom;
})();

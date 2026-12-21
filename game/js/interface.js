/* GLASSGROW interface: renders state into the scene, inventory and panels.
   Object names appear only on hover or keyboard focus, never painted on. */
'use strict';

const Interface = (() => {
  const room = document.getElementById('room');
  const stage = document.getElementById('stage');
  const message = document.getElementById('message');
  const tooltip = document.getElementById('tooltip');
  const inventory = document.getElementById('inventory');
  const panel = document.getElementById('panel');
  const panelBody = document.getElementById('panel-body');
  const banner = document.getElementById('escape-banner');
  let keypadEntry = [];
  let dialFaces = ['☾', '☾', '☾'];

  function say(text, isHint) {
    message.textContent = text;
    message.classList.toggle('hint', !!isHint);
  }

  function render() {
    const s = GameState.state;
    room.classList.toggle('s-vine-cut', s.vineCut);
    room.classList.toggle('s-crank', s.crankFitted);
    room.classList.toggle('s-shutter', s.shutterOpen);
    room.classList.toggle('s-sprout', s.sprout);
    room.classList.toggle('s-key-taken', s.tools.has('key'));
    room.classList.toggle('s-blooms', s.bloomsOpen);
    room.classList.toggle('s-chain-open', s.chainOpen);
    room.classList.toggle('s-keypad-open', s.keypadOpen);
    room.classList.toggle('s-dial-open', s.dialOiled && s.dialOpen);
    room.classList.toggle('s-door-open', s.escaped);
    room.classList.toggle('s-prism-taken', s.tools.has('prism'));
    room.classList.toggle('s-seed-taken', s.tools.has('seeds'));
    document.getElementById('pip-chain').classList.toggle('open', s.chainOpen);
    document.getElementById('pip-keypad').classList.toggle('open', s.keypadOpen);
    document.getElementById('pip-dial').classList.toggle('open', s.dialOpen);
    renderInventory();
    if (s.escaped) showEscape();
  }

  function renderInventory() {
    const s = GameState.state;
    inventory.innerHTML = '';
    TOOL_ORDER.forEach((tool) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot' + (s.tools.has(tool) ? '' : ' empty')
        + (s.selected === tool ? ' selected' : '');
      btn.dataset.tool = tool;
      if (s.tools.has(tool)) {
        btn.innerHTML = TOOLS[tool].icon;
        btn.title = TOOLS[tool].name;
        btn.setAttribute('aria-label', TOOLS[tool].name);
        btn.setAttribute('aria-pressed', s.selected === tool ? 'true' : 'false');
        if (tool === 'can' && s.canFull) {
          const badge = document.createElement('span');
          badge.className = 'full-badge';
          btn.appendChild(badge);
          btn.title = 'Watering can (full)';
        }
        btn.addEventListener('click', () => {
          GameState.select(tool);
          Sound.touch();
          say(s.selected === tool ? TOOLS[tool].name + ' in hand.' : 'Hands empty.');
          renderInventory();
        });
      } else {
        btn.disabled = true;
        btn.setAttribute('aria-label', 'Empty slot');
      }
      inventory.appendChild(btn);
    });
  }

  function showEscape() {
    const s = GameState.state;
    const secs = Math.max(1, Math.round((Date.now() - s.startedAt) / 1000));
    const mins = Math.floor(secs / 60);
    document.getElementById('escape-stats').textContent =
      'Out in ' + (mins ? mins + ' min ' : '') + (secs % 60) + ' sec, '
      + s.moves + ' touches, three locks undone.';
    if (banner.hidden) {
      setTimeout(() => { if (GameState.state.escaped) banner.hidden = false; }, 1600);
    }
  }

  function closePanel() { panel.hidden = true; panelBody.innerHTML = ''; }

  function openPanel(kind) {
    panel.hidden = false;
    panel.classList.remove('shake');
    if (kind === 'keypad') renderKeypad();
    else if (kind === 'dial') renderDial();
    else if (kind === 'chart') {
      panelBody.innerHTML = '<h2>Glyph chart</h2>'
        + '<div class="closeup-glyphs">☾ ☀<br>♧ ◆<br>✦ ∿</div>'
        + '<p>Six marks, painted carefully. The same marks keep turning up elsewhere.</p>';
    } else if (kind === 'blooms') {
      panelBody.innerHTML = '<h2>Night-blooms</h2>'
        + '<div class="closeup-glyphs">✦<br>☾&nbsp;&nbsp;∿<br>♧</div>'
        + '<p>Each bloom carries a different mark, with small dots beneath it in the room.</p>';
    } else if (kind === 'floor') {
      panelBody.innerHTML = '<h2>Moonbeam spots</h2>'
        + '<div class="closeup-glyphs">☀&nbsp;&nbsp;☾<br>◆</div>'
        + '<p>Bright pools on the floor stones, each holding a mark and small dots.</p>';
    }
  }

  function renderKeypad() {
    const dots = [0, 1, 2, 3].map((i) =>
      '<span>' + (keypadEntry[i] || '·') + '</span>').join('');
    panelBody.innerHTML = '<h2>Glyph keypad</h2>'
      + '<p>Four marks, in their order.</p>'
      + '<div id="entry-dots">' + dots + '</div>'
      + '<div class="glyph-pad">'
      + GLYPHS.map((g) => '<button type="button" data-glyph="' + g + '">' + g + '</button>').join('')
      + '</div>';
    panelBody.querySelectorAll('[data-glyph]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Sound.touch();
        keypadEntry.push(btn.dataset.glyph);
        if (keypadEntry.length < 4) { renderKeypad(); return; }
        const result = GameState.tryKeypad(keypadEntry);
        keypadEntry = [];
        say(result.message);
        Sound[result.sound]();
        if (result.solved) closePanel();
        else {
          panel.classList.remove('shake');
          void panel.offsetWidth;
          panel.classList.add('shake');
          renderKeypad();
        }
        render();
      });
    });
  }

  function renderDial() {
    panelBody.innerHTML = '<h2>Dial wheel</h2>'
      + '<p>Three faces. Turn each to the mark the light chose.</p>'
      + '<div class="dial-row">'
      + dialFaces.map((g, i) =>
        '<div class="dial-unit">'
        + '<button type="button" data-dial="' + i + '" data-dir="1" aria-label="Turn dial ' + (i + 1) + ' forward">▲</button>'
        + '<div class="dial-face">' + g + '</div>'
        + '<button type="button" data-dial="' + i + '" data-dir="-1" aria-label="Turn dial ' + (i + 1) + ' back">▼</button>'
        + '</div>').join('')
      + '</div>'
      + '<button type="button" class="panel-action" id="dial-try">Settle the wheel</button>';
    panelBody.querySelectorAll('[data-dial]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.dial);
        const dir = Number(btn.dataset.dir);
        const at = GLYPHS.indexOf(dialFaces[i]);
        dialFaces[i] = GLYPHS[(at + dir + GLYPHS.length) % GLYPHS.length];
        Sound.touch();
        renderDial();
      });
    });
    document.getElementById('dial-try').addEventListener('click', () => {
      const result = GameState.tryDial(dialFaces);
      say(result.message);
      Sound[result.sound]();
      if (result.solved) closePanel();
      else {
        panel.classList.remove('shake');
        void panel.offsetWidth;
        panel.classList.add('shake');
      }
      render();
    });
  }

  function handleResult(result) {
    say(result.message);
    if (result.sound && Sound[result.sound]) Sound[result.sound]();
    if (result.panel) openPanel(result.panel);
    render();
  }

  function bind() {
    document.querySelectorAll('.hotspot').forEach((el) => {
      const id = el.dataset.hotspot;
      el.addEventListener('click', () => handleResult(GameState.act(id)));
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          handleResult(GameState.act(id));
        }
      });
      el.addEventListener('mouseenter', (ev) => showTip(id, ev));
      el.addEventListener('mousemove', (ev) => moveTip(ev));
      el.addEventListener('mouseleave', hideTip);
      el.addEventListener('focus', () => {
        const r = el.getBoundingClientRect();
        const sr = stage.getBoundingClientRect();
        tooltip.textContent = HOTSPOTS[id];
        tooltip.hidden = false;
        tooltip.style.left = (r.left - sr.left + r.width / 2) + 'px';
        tooltip.style.top = (r.top - sr.top) + 'px';
      });
      el.addEventListener('blur', hideTip);
    });
    document.getElementById('panel-close').addEventListener('click', closePanel);
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') closePanel();
      if (ev.key >= '1' && ev.key <= '8') {
        const tool = TOOL_ORDER[Number(ev.key) - 1];
        if (GameState.state.tools.has(tool)) {
          GameState.select(tool);
          renderInventory();
        }
      }
    });
    document.getElementById('hint-btn').addEventListener('click', () => {
      say(GameState.hint(), true);
      Sound.touch();
    });
    document.getElementById('sound-btn').addEventListener('click', (ev) => {
      const on = Sound.toggle();
      ev.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      say(on ? 'Sound on.' : 'Sound off.');
    });
    const reset = () => {
      GameState.reset();
      keypadEntry = [];
      dialFaces = ['☾', '☾', '☾'];
      banner.hidden = true;
      closePanel();
      say('Moonlight, glass, and a door with three locks.');
      render();
    };
    document.getElementById('reset-btn').addEventListener('click', reset);
    document.getElementById('again-btn').addEventListener('click', reset);
  }

  function showTip(id, ev) {
    tooltip.textContent = HOTSPOTS[id];
    tooltip.hidden = false;
    moveTip(ev);
  }
  function moveTip(ev) {
    const sr = stage.getBoundingClientRect();
    tooltip.style.left = (ev.clientX - sr.left) + 'px';
    tooltip.style.top = (ev.clientY - sr.top) + 'px';
  }
  function hideTip() { tooltip.hidden = true; }

  return { bind, render, say };
})();

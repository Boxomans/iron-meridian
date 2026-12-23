'use strict';
// ---------- key bindings ----------
// Every keyboard command the player can rebind, with its default key. Keys are stored as KeyboardEvent.key in lower
// case (' ' for Space). Bindings are saved on this computer (localStorage 'im_keys'). The arrow keys always pan as
// well, and Escape, Shift, Ctrl, Alt and Tab keep their fixed jobs.
const KEYS = {};
KEYS.ACTIONS = [
  { id: 'panUp', label: 'Pan up', group: 'Camera', def: 'w' },
  { id: 'panLeft', label: 'Pan left', group: 'Camera', def: 'a' },
  { id: 'panDown', label: 'Pan down', group: 'Camera', def: 's' },
  { id: 'panRight', label: 'Pan right', group: 'Camera', def: 'd' },
  { id: 'center', label: 'Centre on selection', group: 'Camera', def: 'c' },
  { id: 'pause', label: 'Pause', group: 'Time', def: ' ' },
  { id: 'slower', label: 'Slower', group: 'Time', def: '1' },
  { id: 'faster', label: 'Faster', group: 'Time', def: '2' },
  { id: 'attack', label: 'Attack-move', group: 'Orders', def: 'e' },
  { id: 'fast', label: 'Fast move (roads)', group: 'Orders', def: 'f' },
  { id: 'reverse', label: 'Reverse', group: 'Orders', def: 'r' },
  { id: 'area', label: 'Area attack', group: 'Orders', def: 'p' },
  { id: 'stop', label: 'Stop', group: 'Orders', def: 'x' },
  { id: 'fire', label: 'Artillery fire mission', group: 'Orders', def: 't' },
  { id: 'smoke', label: 'Smoke mission', group: 'Orders', def: 'y' },
  { id: 'unload', label: 'Unload', group: 'Orders', def: 'u' },
  { id: 'board', label: 'Board nearest transport', group: 'Orders', def: 'l' },
  { id: 'stance', label: 'Cycle stance', group: 'Orders', def: 'h' },
  { id: 'group', label: 'Group / ungroup', group: 'Orders', def: 'g' },
  { id: 'depot', label: 'Establish supply depot', group: 'Orders', def: 'k' },
  { id: 'bridge', label: 'Lay bridge', group: 'Orders', def: 'o' },
  { id: 'sell', label: 'Sell unit (deployment)', group: 'Orders', def: 'delete' },
  { id: 'autoSup', label: 'Auto-resupply', group: 'Unit toggles', def: 'n' },
  { id: 'autoArty', label: 'Artillery auto fire', group: 'Unit toggles', def: 'j' },
  { id: 'cb', label: 'Counter-battery fire', group: 'Unit toggles', def: 'z' },
  { id: 'los', label: 'Line of sight from unit (hold)', group: 'Intel & views', def: 'v' },
  { id: 'cursorLos', label: 'Line of sight from cursor (hold)', group: 'Intel & views', def: 'q' },
  { id: 'viewshed', label: 'Viewshed', group: 'Intel & views', def: 'b' },
  { id: 'heights', label: 'Terrain height map', group: 'Intel & views', def: 'm' },
  { id: 'help', label: 'Controls (this screen)', group: 'Intel & views', def: 'f1' },
];
KEYS.FIXED = [['Esc', 'Cancel order / deselect / pause menu'], ['Shift', 'Hold with an order to queue it; add to selection'], ['Ctrl', 'Hold while right-dragging to set facing'],
  ['Alt', 'Hold to peek inside groups, tap to toggle'], ['Tab', 'Hold for unit counts and enemy estimates'], ['↑ ← ↓ →', 'Pan (always)'], ['+ / −', 'Faster / slower']];
KEYS.RESERVED = new Set(['escape', 'shift', 'control', 'alt', 'tab', 'meta', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', '+', '-', '=', '_']);
KEYS.load = function () {
  KEYS.map = {}; for (const a of KEYS.ACTIONS) KEYS.map[a.id] = a.def;
  try { const s = JSON.parse(localStorage.getItem('im_keys') || '{}'); for (const id in s) if (id in KEYS.map) KEYS.map[id] = s[id]; } catch (e) { /* ignore */ }
  KEYS.index();
};
KEYS.index = function () { KEYS.rev = {}; for (const id in KEYS.map) if (KEYS.map[id]) KEYS.rev[KEYS.map[id]] = id; };
KEYS.save = function () { const o = {}; for (const a of KEYS.ACTIONS) if (KEYS.map[a.id] !== a.def) o[a.id] = KEYS.map[a.id]; localStorage.setItem('im_keys', JSON.stringify(o)); KEYS.index(); };
KEYS.act = k => KEYS.rev[k] || null;              // which action a pressed key (lower-case e.key) triggers
KEYS.is = (id, k) => KEYS.map[id] === k;
KEYS.held = id => !!(UI.keys && UI.keys[KEYS.map[id]]);
KEYS.name = function (k) {
  if (!k) return '—';
  return { ' ': 'Space', delete: 'Del', backspace: 'Backspace', enter: 'Enter', insert: 'Ins', home: 'Home', end: 'End', pageup: 'PgUp', pagedown: 'PgDn', capslock: 'Caps' }[k]
    || (k.length === 1 ? k.toUpperCase() : k.length <= 3 && /^f\d+$/.test(k) ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1));
};
KEYS.load();

// ---- the controls screen: key bindings, mouse and orders, and the game guide (the original help text)
KEYS.tab = 'keys';
KEYS.build = function () {
  const h = document.getElementById('help');
  if (!KEYS.guide) {
    const g = h.cloneNode(true); g.querySelector('h2') && g.querySelector('h2').remove();
    for (const p of g.querySelectorAll('p.dim')) if (/click anywhere/i.test(p.textContent)) p.remove();
    // remember which default key each <kbd> in the guide stands for, so it shows the current binding
    for (const kb of g.querySelectorAll('kbd')) { const a = KEYS.ACTIONS.find(a => KEYS.name(a.def).toLowerCase() === kb.textContent.trim().toLowerCase()); if (a) kb.dataset.k = a.id; }
    // one even flow: every heading and what follows it becomes a section, and the sections run down two balanced columns
    // (the old two fixed columns left one side three lines long and the other a page)
    const flow = document.createElement('div'); flow.className = 'gflow';
    const walk = (parent) => { let sec = null; for (const n of [...parent.childNodes]) {
      if (n.nodeType === 1 && n.classList.contains('cols')) { for (const col of [...n.children]) walk(col); sec = null; continue; }
      if (n.nodeType === 1 && n.tagName === 'H3') { sec = document.createElement('section'); sec.className = 'gsec'; flow.appendChild(sec); }
      if (!sec) { if (n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())) { sec = document.createElement('section'); sec.className = 'gsec'; flow.appendChild(sec); } else continue; }
      sec.appendChild(n);
    } };
    walk(g);
    // a paragraph strung together with <br>s becomes one paragraph per line, so a long section can carry on in the other column
    for (const p of [...flow.querySelectorAll('p')]) if (p.querySelector('br')) {
      const parts = p.innerHTML.split(/<br\s*\/?>/i).map(t => t.trim()).filter(Boolean);
      for (const t of parts) { const q = document.createElement('p'); q.className = p.className; q.innerHTML = t; p.before(q); }
      p.remove();
    }
    KEYS.guide = flow.outerHTML;
  }
  const groups = [...new Set(KEYS.ACTIONS.map(a => a.group))];
  const keysHtml = `<div class="kgrid">${groups.map(gr => `<section><h3>${gr}</h3>${KEYS.ACTIONS.filter(a => a.group === gr).map(a =>
    `<div class="krow${KEYS.listen === a.id ? ' listening' : ''}"><span>${a.label}</span><button class="kchip${KEYS.map[a.id] !== a.def ? ' changed' : ''}" data-bind="${a.id}" title="Click, then press a key">${KEYS.listen === a.id ? 'Press a key…' : KEYS.name(KEYS.map[a.id])}</button></div>`).join('')}</section>`).join('')}
    <section><h3>Fixed keys</h3>${KEYS.FIXED.map(([k, l]) => `<div class="krow fixed"><span>${l}</span><kbd>${k}</kbd></div>`).join('')}</section></div>
    <div class="kfoot"><span class="dim">Click a key, then press the new one. A key already in use swaps over. Esc cancels.</span><button data-reset="1">Reset to defaults</button></div>`;
  const mouseHtml = `<div class="mgrid">
    ${[['Left-click', 'Select a unit · click an enemy to inspect it'], ['Left-drag', 'Box select (shows the box\'s size in metres)'], ['Double-click', 'Select all of the same type'],
      ['Right-click', 'Move · attack an enemy · board an empty transport (infantry)'], ['Right-drag', 'Spread the selection along a line, facing away from where they came'],
      ['Middle-click while dragging', 'Invert the formation'], ['Wheel while dragging', 'Change shape: Line, Arc, Wedge, Circle, Scatter'], ['Ctrl + right-drag', 'Go to the point and face the way you drag'],
      ['Right-drag, nothing selected', 'Ruler: a straight line showing its length and bearing'], ['Middle-drag', 'Pan the camera'], ['Wheel', 'Zoom'], ['Minimap', 'Left-click jump · right-click move the selection'], ['Shift + click sold-out card', 'Borrow from a neighbouring front at double price']]
      .map(([k, l]) => `<div class="krow"><kbd>${k}</kbd><span>${l}</span></div>`).join('')}</div>`;
  h.innerHTML = `<div class="helpbox"><div class="hhead"><h2>Controls</h2><div class="htabs">${[['keys', 'Key bindings'], ['mouse', 'Mouse & orders'], ['guide', 'Game guide']].map(([id, l]) =>
    `<button data-tab="${id}" class="${KEYS.tab === id ? 'on' : ''}">${l}</button>`).join('')}</div><button class="hclose" data-close="1" title="Close (Esc)">✕</button></div>
    <div class="hbody">${KEYS.tab === 'keys' ? keysHtml : KEYS.tab === 'mouse' ? mouseHtml : `<div class="guide">${KEYS.guide}</div>`}</div></div>`;
  if (KEYS.tab === 'guide') for (const kb of h.querySelectorAll('kbd[data-k]')) kb.textContent = KEYS.name(KEYS.map[kb.dataset.k]);
};
KEYS.click = function (e) {
  const h = document.getElementById('help'), t = e.target;
  if (t === h || t.closest('[data-close]')) { KEYS.listen = null; UI.toggleHelp(false); return; }
  const tab = t.closest('[data-tab]'); if (tab) { KEYS.tab = tab.dataset.tab; KEYS.listen = null; KEYS.build(); return; }
  const b = t.closest('[data-bind]'); if (b) { KEYS.listen = KEYS.listen === b.dataset.bind ? null : b.dataset.bind; KEYS.build(); return; }
  if (t.closest('[data-reset]')) { for (const a of KEYS.ACTIONS) KEYS.map[a.id] = a.def; KEYS.listen = null; KEYS.save(); KEYS.build(); }
};
// while waiting for a key: the next key pressed becomes the binding (true = the key was taken)
KEYS.capture = function (e) {
  if (!KEYS.listen) return false;
  e.preventDefault(); e.stopPropagation();
  const k = e.key.toLowerCase();
  if (k === 'escape') { KEYS.listen = null; KEYS.build(); return true; }
  if (KEYS.RESERVED.has(k)) return true; // keep waiting
  const id = KEYS.listen, old = KEYS.map[id], other = KEYS.act(k);
  if (other && other !== id) KEYS.map[other] = old; // swap with whatever had it
  KEYS.map[id] = k; KEYS.listen = null; KEYS.save(); KEYS.build();
  return true;
};

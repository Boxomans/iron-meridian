'use strict';
// ---------- main menu, battle setup and in-game menu ----------
const MENU = {
  SIZES: [
    { name: 'Wide', wx: 4000, wy: 6000, note: '4 × 6 km — a 6 km front with room to go around the flanks' },
    { name: 'Standard', wx: 4000, wy: 4000, note: '4 × 4 km' },
    { name: 'Long', wx: 6000, wy: 4000, note: '6 × 4 km — 6 km between the deployment zones' },
    { name: 'Longer', wx: 18000, wy: 3000, layout: 'line', note: '18 × 3 km — the zones in a line from your side to theirs' },
    { name: 'Custom', custom: true },
  ],
  CUSTOM_MAX: 20,
  MODES: [
    { name: 'Arena', note: 'A curated battlefield: lane roads and balanced objectives' },
    { name: 'Free placement', note: 'Click anywhere on the continent and fight on whatever is there' },
  ],
  SEA: ['None', '1', '2', '3'],
  VICTORY: [
    { name: 'Score', note: 'Zones earn score over time; first to the target wins' },
    { name: 'Capture all', note: 'Hold every zone for 3 minutes to win; at the time limit, most zones wins' },
    { name: 'Annihilation', note: 'Wipe out every enemy unit on the field (buildings don’t count), or hold every zone, destroy every enemy depot on the map and keep 5+ units in their deployment zone for 10 minutes (all three at once)' },
  ],
  POINTS: [1000, 1500, 2000, 3000, 5000, 'Custom'],
  ZONES: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  LENGTHS: [
    // score goals sized so a side holding most of the zones (about 6 score/s) gets there near the time limit, not a
    // quarter of the way in (the old goals ended a Standard battle in 10-15 minutes)
    { name: 'Short', min: 30, goal: 10000 },
    { name: 'Standard', min: 45, goal: 16000 },
    { name: 'Long', min: 60, goal: 22000 },
    { name: 'Very long', min: 90, goal: 32000 },
    { name: 'Epic', min: 120, goal: 43000 },
    { name: 'Unlimited', min: 0, goal: 30000 }, // no clock
  ],
  INCOME: [
    { name: 'Off', mul: 0, note: 'No income — fight with your starting points only' },
    { name: 'Very low', mul: 0.1, note: '0.4 pts/s, plus a tenth of what your zones give' },
    { name: 'Low', mul: 0.25, note: '1 pt/s, plus a quarter of what your zones give' },
    { name: 'Normal', mul: 0.5, note: '2 pts/s, plus half of what your zones give' },
    { name: 'High', mul: 1, note: '4 pts/s, plus 1–3 pts/s for each zone you hold' },
    { name: 'Very high', mul: 2, note: 'Double the high rate — reinforcements arrive fast' },
  ],
  DIFFS: [
    { name: 'Easy', mul: 0.75, note: 'Enemy gets 25% fewer points and income' },
    { name: 'Normal', mul: 1, note: 'Both sides get the same points and income' },
    { name: 'Hard', mul: 1.3, note: 'Enemy gets 30% more points and income' },
  ],
  // cont 0 Meridia / 1 Random; mode 0 arena / 1 free; x, y = battle centre (km) for free placement
  cfg: { side: 0, fb: ORB.DEFAULT.B.slice(), fr: ORB.DEFAULT.R.slice(), fn: { B: {}, R: {} }, lim: 0, cont: 0, mode: 0, region: 1, seed: 0, size: 1, cw: 8, ch: 6, terr: 0, x: -1, y: -1, vic: 0, sea: 0, sw: 0, ns: 0, pts: 2, cp: 2500, zn: 4, inc: 3, len: 1, diff: 1 },
  started: false,
  view: { z: 1, cx: 500, cy: 250 },
  pv: { z: 1, cx: 2000, cy: 2000 }, // battle preview view: zoom and centre (m) // continent map view: zoom and centre (km)
};

// settings survive restart / return to menu through the URL hash (works inside the artifact frame too)
// the last settings are kept between launches: with no settings in the address (a fresh start of the game), the
// saved ones are used, never with go=1 (it opens on the menu)
MENU.SAVE_KEY = 'im_lastcfg';
MENU.saveCfg = function () {
  try { const c = MENU.cfg; localStorage.setItem(MENU.SAVE_KEY, MENU.hashStr(c.seed) + (c.mode === 1 && c.x >= 0 ? `&x=${Math.round(c.x * 10)}&y=${Math.round(c.y * 10)}` : '')); } catch (e) { /* storage full or off */ }
};
MENU.readHash = function () {
  let saved = ''; try { saved = localStorage.getItem(MENU.SAVE_KEY) || ''; } catch (e) { /* none */ }
  const h = new URLSearchParams(location.hash.slice(1) || saved.replace(/&go=1/g, ''));
  const num = (v, d, max) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 && n <= max ? n : d; };
  const c = MENU.cfg;
  c.cont = num(h.get('c'), 0, 1); c.mode = num(h.get('mo'), 0, 1); c.region = num(h.get('rg'), 1, 9);
  c.seed = num(h.get('s'), 0, 999999) || Math.floor(Math.random() * 1e6);
  c.size = num(h.get('m'), 1, 4); c.cw = U.clamp(num(h.get('cw'), 8, 99), 2, MENU.CUSTOM_MAX); c.ch = U.clamp(num(h.get('ch'), 6, 99), 2, MENU.CUSTOM_MAX);
  c.terr = num(h.get('t'), 0, WG.TERRAINS.length - 1);
  c.x = h.get('x') != null ? num(h.get('x'), -10, 9999) / 10 : -1; c.y = h.get('y') != null ? num(h.get('y'), -10, 9999) / 10 : -1;
  c.pts = num(h.get('p'), 2, 5); c.cp = U.clamp(num(h.get('cp'), 2500, 100000), 100, 100000); c.len = num(h.get('l'), 1, 5); c.diff = num(h.get('d'), 1, 2); c.inc = num(h.get('i'), 3, 5); c.zn = num(h.get('z'), 4, 8); c.vic = num(h.get('v'), 0, 2); c.sea = num(h.get('sea'), 0, 3); c.bw = num(h.get('bw'), 0, 3); c.sw = num(h.get('sw'), 0, 1); c.ns = num(h.get('ns'), 0, 1);
  c.side = num(h.get('ps'), 0, 2);
  // "id" or "id*3" (three of that orbat)
  c.fn = { B: {}, R: {} };
  const ids = (v, d, sd) => { const l = []; for (const t of (v || '').split(',')) { const [id, n] = t.split('*'); if (!id || !ORB.get(id) || l.includes(id)) continue; l.push(id); if (+n > 1) c.fn[sd][id] = Math.min(9, +n); } return l.length ? l : d.slice(); };
  c.fb = ids(h.get('fb'), ORB.DEFAULT.B, 'B'); c.fr = ids(h.get('fr'), ORB.DEFAULT.R, 'R'); c.lim = num(h.get('ul'), 0, 1);
  if (c.cont === 1) c.mode = 1;
  return h.get('go') === '1';
};
MENU.hashStr = function (seed) {
  const c = MENU.cfg;
  let s = `c=${c.cont}&mo=${c.mode}&rg=${c.region}&m=${c.size}&cw=${c.cw}&ch=${c.ch}&t=${c.terr}&p=${c.pts}&cp=${c.cp}&z=${c.zn}&i=${c.inc}&l=${c.len}&d=${c.diff}&v=${c.vic}&sea=${c.sea}&bw=${c.bw}&sw=${c.sw}&ns=${c.ns}&ps=${c.side}&fb=${MENU.forceStr('B')}&fr=${MENU.forceStr('R')}&ul=${c.lim}`;
  if (c.cont === 1) s += `&s=${seed}`;
  return s;
};
MENU.reloadWith = function (go, newMap) {
  const c = MENU.cfg;
  // a new battle: a new spot (and, on the random continent, new land); arenas stay where they are
  const seed = newMap && c.cont === 1 ? Math.floor(Math.random() * 1e6) : c.seed;
  const at = newMap || c.mode === 0 ? '' : `&x=${Math.round(c.x * 10)}&y=${Math.round(c.y * 10)}`;
  location.hash = MENU.hashStr(seed) + at + (go ? '&go=1' : '');
  location.reload();
};
MENU.kind = () => MENU.cfg.cont === 0 ? 1 : 0;
MENU.wseed = () => MENU.cfg.cont === 0 ? WG.MERIDIA_SEED : MENU.cfg.seed;
MENU.arenaOK = () => MENU.cfg.cont === 0 && typeof ARENAS !== 'undefined' && ARENAS.version === WG.VERSION;
MENU.isArena = () => MENU.cfg.mode === 0 && MENU.arenaOK();
MENU.region = () => ARENAS.regions[U.clamp(MENU.cfg.region, 0, ARENAS.regions.length - 1)];

// the map size in effect: a preset, or the custom width × depth (km); long, narrow maps use the line layout
MENU.sz = function () {
  const c = MENU.cfg, s = MENU.SIZES[c.size];
  if (!s.custom) return s;
  const wx = c.cw * 1000, wy = c.ch * 1000;
  return { name: 'Custom', wx, wy, layout: wx / wy >= 3.5 ? 'line' : 'std', note: `${c.cw} × ${c.ch} km` + (c.cw * c.ch > 150 ? ' — large maps take a few seconds to generate' : '') };
};
// where the battle is: { x, y, rot } and the arena data for this size, if any
MENU.where = function () {
  const c = MENU.cfg;
  G.swap = !!c.sw; // Swap sides: the same map, BLUFOR deploying at the east end (G.west)
  if (MENU.isArena()) { const r = MENU.region(); return { loc: { x: r.x, y: r.y, rot: r.rot }, arena: r.sizes[MENU.sz().name] }; }
  return { loc: { x: c.x, y: c.y, rot: c.ns ? 90 : 0 }, arena: null }; // North–south: the sides at the north and south ends
};

MENU.build = function () {
  const el = document.getElementById('menu');
  const seg = (key, items) => items.map((it, i) =>
    `<button data-k="${key}" data-i="${i}">${typeof it === 'object' ? it.name : it}</button>`).join('');
  const regions = MENU.arenaOK() ? ARENAS.regions : [];
  el.innerHTML = `
  <div class="menubox">
    <div class="menuleft">
      <h1>IRON MERIDIAN</h1>
      <div class="sub">Tactical command · 1800–1989</div>
      <div class="mrow"><label>Play as</label><div class="seg">${seg('side', MENU.SIDES)}</div><div class="mnote" id="mSideNote"></div></div>
      <div class="mrow"><label>Forces</label><div class="forces">${['B', 'R'].map(sd => `<div class="fcol"><div class="fhead ${sd === 'B' ? 'side-b' : 'side-r'}">${sd === 'B' ? 'BLUFOR' : 'REDFOR'}</div><div class="fchips" id="mFor${sd}"></div><div class="fadd" data-side="${sd}"><button class="faddbtn" title="Click an orbat to add it; Shift-click to add several without closing the list">+ Add orbat…</button><div class="faddpop"><input class="faddq" placeholder="Filter… (Shift-click adds several)"><div class="faddlist"></div></div></div></div>`).join('')}</div><div class="mnote" id="mNatNote"></div></div>
      <div class="msets"><div class="mcol">
      <div class="mrow"><label>Unit limits</label><div class="seg">${seg('lim', MENU.LIMITS)}</div><div class="mnote" id="mLimNote"></div></div>
      <div class="mrow"><label>Continent</label><div class="seg">${seg('cont', WG.CONTINENTS)}</div><div class="mnote" id="mContNote"></div></div>
      <div class="mrow" id="rowMode"><label>Battlefield</label><div class="seg">${seg('mode', MENU.MODES)}</div><div class="mnote" id="mModeNote"></div></div>
      <div class="mrow" id="rowRegion"><label>Arena</label><div class="seg">${seg('region', regions)}</div><div class="mnote" id="mRegionNote"></div></div>
      <div class="mrow" id="rowTerr"><label>Terrain</label><div class="seg">${seg('terr', WG.TERRAINS)}</div><div class="mnote" id="mTerrNote"></div></div>
      <div class="mrow"><label>Map size</label><div class="seg">${seg('size', MENU.SIZES)}</div><div class="custom" id="mCustom">
        <label>Distance between sides <input type="range" id="mCw" min="2" max="${MENU.CUSTOM_MAX}" step="1"> <b id="mCwV"></b></label>
        <label>Front width <input type="range" id="mCh" min="2" max="${MENU.CUSTOM_MAX}" step="1"> <b id="mChV"></b></label>
      </div><div class="mnote" id="mSizeNote"></div></div>
      <div class="mrow"><label>Capture zones</label><div class="seg">${seg('zn', MENU.ZONES)}</div></div>
      </div><div class="mcol">
      <div class="mrow"><label>Coastal caps</label><div class="seg">${seg('sea', MENU.SEA)}</div></div>
      <div class="mrow"><label>Blue-water caps</label><div class="seg">${seg('bw', MENU.SEA)}</div><div class="mnote" id="mSeaNote"></div></div>
      <div class="mrow"><label>Starting points</label><div class="seg">${seg('pts', MENU.POINTS)}</div>
        <div class="custom" id="mPtsCustom"><label>Points <input type="number" id="mPts" min="100" max="100000" step="100"></label></div>
        <div class="mnote" id="mPtsNote"></div></div>
      <div class="mrow"><label>Income</label><div class="seg">${seg('inc', MENU.INCOME)}</div><div class="mnote" id="mIncNote"></div></div>
      <div class="mrow"><label>Victory</label><div class="seg">${seg('vic', MENU.VICTORY)}</div><div class="mnote" id="mVicNote"></div></div>
      <div class="mrow"><label>Battle length</label><div class="seg">${seg('len', MENU.LENGTHS)}</div><div class="mnote" id="mLenNote"></div></div>
      <div class="mrow"><label>Opponent</label><div class="seg">${seg('diff', MENU.DIFFS)}</div><div class="mnote" id="mDiffNote"></div></div>
      </div></div>
      <div class="mbtns">
        <button id="mStart" class="primary big">START</button>
        <button id="mOrbats">Orbats</button>
        <button id="mHelp">Controls</button>
      </div>
    </div>
    <div class="menuright">
      <div class="maps">
        <div class="mapcol">
          <canvas id="mWorld" width="1000" height="500" title="Scroll to zoom, drag to pan, click to choose the battle area"></canvas>
          <div class="mapctl">
            <span id="mWorldInfo" class="dim"></span>
            <span class="grow"></span>
            <span id="seedCtl"><span class="dim">Seed</span> <input id="mSeed" type="text" inputmode="numeric" maxlength="6" spellcheck="false"> <button id="mNewMap">New continent</button></span>
            <button id="mNS" title="Free placement: lay the battle out north–south (the sides at the north and south ends) instead of east–west">East–west</button>
            <button id="mSwap" title="Turn the map round: each side deploys at the other end">Swap sides</button>
            <button id="mNewSpot">New spot</button>
            <button id="mZoomTo">Zoom to battle</button>
          </div>
          <canvas id="mPreview" width="900" height="600" title="Scroll to zoom, drag to pan, double-click to reset"></canvas>
          <div class="mnote" id="mLoc"></div>
          <div class="mapctl mcode">
            <span class="dim">Map code</span> <input id="mCode" type="text" spellcheck="false" title="Copy this to get the same map again; paste a code here and press Enter (or Load) to go to it">
            <button id="mCodeCopy">Copy</button> <button id="mCodeLoad">Load</button>
            <button id="mFav" title="Add this map to your favourites">☆ Favourite</button>
            <select id="mFavs"><option value="">Favourites…</option></select>
          </div>
          <div class="mnote">Blue = BLUFOR deployment zone · red = REDFOR · circles = capture zones</div>
        </div>
      </div>
    </div>
  </div>`;
  el.addEventListener('click', e => {
    const rm = e.target.closest('button[data-rm]');
    if (rm) { const k = rm.dataset.side === 'B' ? 'fb' : 'fr'; MENU.cfg[k] = MENU.cfg[k].filter(id => id !== rm.dataset.rm); if (MENU.cfg.fn) delete MENU.cfg.fn[rm.dataset.side][rm.dataset.rm]; MENU.refresh(); return; }
    const cb = e.target.closest('button[data-cnt]');
    if (cb) { const f = MENU.cfg.fn || (MENU.cfg.fn = { B: {}, R: {} }), m = f[cb.dataset.side]; m[cb.dataset.id] = U.clamp(MENU.ocount(cb.dataset.side, cb.dataset.id) + +cb.dataset.cnt, 1, 9); if (m[cb.dataset.id] === 1) delete m[cb.dataset.id]; MENU.refresh(); return; }
    const vw = e.target.closest('[data-view]');
    if (vw) { ORBUI.open(vw.dataset.view); return; }
    const b = e.target.closest('button[data-k]');
    if (!b) return;
    const k = b.dataset.k, ch = MENU.cfg[k] !== +b.dataset.i;
    MENU.cfg[k] = +b.dataset.i;
    if (k === 'cont') { MENU.cfg.mode = MENU.cfg.cont === 1 ? 1 : MENU.cfg.mode; if (MENU.cfg.mode === 0 && MENU.cfg.size === 4) MENU.cfg.size = 1; }
    if (k === 'mode' && MENU.cfg.mode === 0 && MENU.cfg.size === 4) MENU.cfg.size = 1;
    if (k === 'vic' && ch && MENU.cfg.vic === 2) MENU.cfg.len = 5; // annihilation is fought to the finish unless a length is picked
    if (k === 'size' && MENU.isArena() && MENU.cfg.size === 4) MENU.cfg.mode = 1; // custom sizes are free placement only
    MENU.refresh();
    if (!ch) return;
    if (k === 'cont') MENU.setMap(true);
    else if (k === 'terr') MENU.setMap(true);
    else if (k === 'mode' || k === 'region') { MENU.focusBattle(); MENU.setMap(false); }
    else if (k === 'size') MENU.setMap(!MENU.isArena() && !MENU.spotFits());
    else if (k === 'zn' || k === 'sea') MENU.setMap(false);
  });
  document.getElementById('mStart').onclick = () => { if (MENU.natOK()) MENU.start(); };
  document.getElementById('mOrbats').onclick = () => ORBUI.open();
  // the add-orbat list: a click adds an orbat and closes it; Shift-click adds and keeps it open for more
  const closeAdd = () => el.querySelectorAll('div.fadd.open').forEach(f => f.classList.remove('open'));
  el.querySelectorAll('div.fadd').forEach(box => {
    const q = box.querySelector('.faddq');
    box.querySelector('.faddbtn').onclick = e => {
      e.stopPropagation(); const was = box.classList.contains('open'); closeAdd();
      if (!was) { box.classList.add('open'); q.value = ''; MENU.filterAdd(box); q.focus(); }
    };
    q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') closeAdd(); });
    q.addEventListener('input', () => MENU.filterAdd(box));
    box.querySelector('.faddpop').addEventListener('mousedown', e => { if (e.target !== q) e.preventDefault(); }); // clicking an orbat keeps the filter box focused
    box.querySelector('.faddlist').addEventListener('click', e => {
      e.stopPropagation();
      const er = e.target.closest('.fera');
      if (er) { const k = er.dataset.k; MENU.eraOpen[k] = !MENU.eraOpen[k]; er.classList.toggle('open', MENU.eraOpen[k]); return; }
      const it = e.target.closest('.fitem'); if (!it) return;
      const k = box.dataset.side === 'B' ? 'fb' : 'fr';
      if (!MENU.cfg[k].includes(it.dataset.id)) MENU.cfg[k].push(it.dataset.id);
      if (!e.shiftKey) closeAdd();
      MENU.refresh();
    });
  });
  document.addEventListener('mousedown', e => { if (!e.target.closest || !e.target.closest('div.fadd')) closeAdd(); });
  const pin = document.getElementById('mPts');
  pin.addEventListener('keydown', e => e.stopPropagation());
  pin.addEventListener('input', () => { const n = parseInt(pin.value, 10); if (n >= 100 && n <= 100000) { MENU.cfg.cp = n; MENU.refresh(true); } });
  pin.addEventListener('change', () => { pin.value = MENU.cfg.cp; });
  document.getElementById('mHelp').onclick = () => UI.toggleHelp(true);
  document.getElementById('mNewMap').onclick = () => { MENU.cfg.seed = Math.floor(Math.random() * 1e6); MENU.setMap(true); };
  MENU.bindCode();
  document.getElementById('mNS').onclick = () => { const c = MENU.cfg; c.ns = c.ns ? 0 : 1; MENU.refresh(); MENU.setMap(false); };
  document.getElementById('mSwap').onclick = () => { MENU.cfg.sw = MENU.cfg.sw ? 0 : 1; G.swap = !!MENU.cfg.sw; MENU.refresh(); MENU.drawPreview(); MENU.drawWorld(); };
  document.getElementById('mNewSpot').onclick = () => { MENU.cfg.mode = 1; MENU.refresh(); MENU.setMap(true); };
  document.getElementById('mZoomTo').onclick = () => { MENU.focusBattle(); MENU.drawWorld(); };
  for (const [id, key] of [['mCw', 'cw'], ['mCh', 'ch']]) {
    const inp = document.getElementById(id);
    inp.addEventListener('input', () => { MENU.cfg[key] = +inp.value; MENU.refresh(); });
    inp.addEventListener('change', () => MENU.setMap(!MENU.spotFits()));
    inp.addEventListener('keydown', e => e.stopPropagation());
  }
  const inp = document.getElementById('mSeed');
  inp.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') { const n = parseInt(inp.value, 10); if (n >= 0 && n <= 999999) { MENU.cfg.seed = n; MENU.setMap(true); } else inp.value = MENU.cfg.seed; }
  });
  MENU.initWorldView();
  MENU.initPreviewView();
};
// battle preview: wheel zoom about the cursor, drag to pan, double-click to reset
MENU.initPreviewView = function () {
  const cv = document.getElementById('mPreview');
  const base = () => Math.min(cv.width / T.WX, cv.height / T.WY);
  const toM = e => { const r = cv.getBoundingClientRect(), k = base() * MENU.pv.z; return [MENU.pv.cx + ((e.clientX - r.left) / r.width * cv.width - cv.width / 2) / k, MENU.pv.cy + ((e.clientY - r.top) / r.height * cv.height - cv.height / 2) / k]; };
  const clampPv = () => { const pv = MENU.pv, k = base() * pv.z, hw = cv.width / 2 / k, hh = cv.height / 2 / k; pv.cx = T.WX <= hw * 2 ? T.WX / 2 : U.clamp(pv.cx, hw, T.WX - hw); pv.cy = T.WY <= hh * 2 ? T.WY / 2 : U.clamp(pv.cy, hh, T.WY - hh); };
  cv.addEventListener('wheel', e => {
    e.preventDefault();
    const pv = MENU.pv, [X, Y] = toM(e), nz = U.clamp(pv.z * Math.pow(1.0018, -e.deltaY), 1, 40);
    pv.cx = X - (X - pv.cx) * pv.z / nz; pv.cy = Y - (Y - pv.cy) * pv.z / nz; pv.z = nz;
    clampPv(); MENU.drawPreview();
  }, { passive: false });
  let drag = null;
  cv.addEventListener('mousedown', e => { drag = { x: e.clientX, y: e.clientY, cx: MENU.pv.cx, cy: MENU.pv.cy }; });
  addEventListener('mousemove', e => {
    if (!drag) return;
    const r = cv.getBoundingClientRect(), k = base() * MENU.pv.z * r.width / cv.width;
    MENU.pv.cx = drag.cx - (e.clientX - drag.x) / k; MENU.pv.cy = drag.cy - (e.clientY - drag.y) / k;
    clampPv(); MENU.drawPreview();
  });
  addEventListener('mouseup', () => { drag = null; });
  cv.addEventListener('dblclick', () => { MENU.pv = { z: 1, cx: T.WX / 2, cy: T.WY / 2 }; MENU.drawPreview(); });
};
MENU.SIDES = [{ name: 'BLUFOR' }, { name: 'REDFOR' }, { name: 'Spectate' }];
MENU.LIMITS = [{ name: 'Orbat counts', note: 'Each unit can be bought only as many times as its orbat lists (lost units are not replaced)' }, { name: 'Unlimited', note: 'The orbats only decide which units each side can buy; points are the only limit' }];
MENU.ocount = (sd, id) => (MENU.cfg.fn && MENU.cfg.fn[sd] && MENU.cfg.fn[sd][id]) || 1;
MENU.forceStr = sd => (sd === 'B' ? MENU.cfg.fb : MENU.cfg.fr).map(id => MENU.ocount(sd, id) > 1 ? id + '*' + MENU.ocount(sd, id) : id).join(',');
MENU.natOK = () => MENU.cfg.fb.length > 0 && MENU.cfg.fr.length > 0;
// the "add orbat" list: historical orbats by era, then every nation's full roster, then your own
// the add-orbat window: three lists side by side (land, air, sea), each scrolling on its own, with an era heading over
// each part that folds open and shut (MENU.eraOpen remembers which are open)
MENU.eraOpen = {};
MENU.orbOptions = function (taken) {
  const all = ORB.all().filter(o => !taken.includes(o.id)), esc = U.esc || (t => t);
  const q = o => esc((o.name + ' ' + (o.desc || '') + ' ' + o.units.map(([k]) => DEFS[k] ? DEFS[k].name : '').join(' ')).toLowerCase());
  const item = (o, label) => `<div class="fitem" data-id="${o.id}" data-q="${q(o)}" title="${esc(o.desc || '')}">${esc(label)}</div>`;
  const span = (e, l) => { const ys = l.map(o => o.year).filter(Boolean); if (!ys.length) return e.years; const a = Math.min(...ys), b = Math.max(...ys); return a === b ? '' + a : `${a}–${b}`; };
  const byYear = l => { let h = ''; for (const [year, nats] of ORB.byYearNation(l)) { h += `<div class="fgrp">${year || 'Undated'}</div>`; for (const [nat, ol] of nats) h += `<div class="fnat">${esc(NATION[nat] ? NATION[nat].name : nat)}</div>` + ol.map(o => item(o, o.name)).join(''); } return h; };
  const era = (col, id, name, body, n) => body ? `<div class="fera${MENU.eraOpen[col + ':' + id] ? ' open' : ''}" data-k="${col}:${id}"><span class="fcar"></span>${esc(name)} <span class="fn">${n}</span></div><div class="fbody">${body}</div>` : '';
  const nation = (l, label) => { let h = ''; const by = new Map(); for (const o of l) { if (!by.has(o.nation)) by.set(o.nation, []); by.get(o.nation).push(o); }
    for (const [nat, ol] of by) h += `<div class="fnat">${esc(NATION[nat] ? NATION[nat].name : nat)}</div>` + ol.map(o => item(o, label(o))).join(''); return h; };
  let land = '', air = '', sea = '';
  const strip = o => o.name.replace(/ \([^)]*\)$/, '');
  for (const e of ERAS) {
    const hist = all.filter(o => o.builtin && !o.auto && !o.kind && o.era === e.id), auto = all.filter(o => o.auto && o.era === e.id);
    let body = '';
    for (const [year, nats] of ORB.byYearNation(hist)) { body += `<div class="fgrp">${year || 'Undated'}</div>`; for (const [nat, l] of nats) body += `<div class="fnat">${esc(NATION[nat] ? NATION[nat].name : nat)}</div>` + l.map(o => item(o, o.name)).join(''); }
    if (auto.length) body += '<div class="fgrp">All units</div>' + auto.map(o => item(o, NATION[o.nation].name)).join('');
    land += era('land', e.id, `${e.name} (${span(e, hist)})`, body, hist.length + auto.length);
    const al = all.filter(o => o.kind === 'air' && o.era === e.id), sl = all.filter(o => (o.kind === 'navy' || o.kind === 'coast') && o.era === e.id);
    const alL = al.filter(o => !o.carrierWing), alC = al.filter(o => o.carrierWing);
    air += era('air', e.id, `${e.name} (${span(e, al)})`, alC.length ? '<div class="fgrp">Land-based air wings</div>' + byYear(alL) + '<div class="fgrp">Carrier air wings</div>' + byYear(alC) : byYear(al), al.length);
    sea += era('sea', e.id, `${e.name} (${span(e, sl)})`, byYear(sl), sl.length);
  }
  const cu = all.filter(o => !o.builtin);
  if (cu.length) land += era('land', 'custom', 'Your orbats', cu.map(o => item(o, o.name)).join(''), cu.length);
  const col = (k, t, h) => `<div class="fcol2" data-col="${k}"><div class="fhd">${t}</div><div class="fscroll">${h || '<div class="fnat">Nothing left to add</div>'}</div></div>`;
  return col('land', 'Land', land) + col('air', 'Air', air) + col('sea', 'Sea', sea);
};
// the filter box: show only orbats matching it (by name, description or the units in them), opening every era that has one
MENU.filterAdd = function (box) {
  const q = box.querySelector('.faddq').value.trim().toLowerCase();
  for (const sc of box.querySelectorAll('.fscroll')) {
    const kids = [...sc.children];
    for (const c of sc.querySelectorAll('.fitem')) c.hidden = !!q && !c.dataset.q.includes(q);
    // fold headings away when nothing under them is left
    for (let i = kids.length - 1, sawNat = false, sawGrp = false, sawBody = false; i >= 0; i--) {
      const c = kids[i];
      if (c.classList.contains('fbody')) {
        const its = [...c.querySelectorAll('.fitem')];
        let n = false, g = false;
        for (const x of [...c.children].reverse()) {
          if (x.classList.contains('fitem')) { if (!x.hidden) n = g = true; }
          else if (x.classList.contains('fnat')) { x.hidden = !!q && !n; n = false; }
          else if (x.classList.contains('fgrp')) { x.hidden = !!q && !g; g = false; n = false; }
        }
        sawBody = its.some(x => !x.hidden);
        c.classList.toggle('show', !!q && sawBody);
      } else if (c.classList.contains('fera')) { c.hidden = !!q && !sawBody; sawBody = false; }
    }
  }
};
MENU.points = () => { const p = MENU.POINTS[MENU.cfg.pts]; return typeof p === 'number' ? p : MENU.cfg.cp; };
MENU.refresh = function (typing) {
  MENU.saveCfg();
  { const b = document.getElementById('mSwap'); if (b) { b.classList.toggle('on', !!MENU.cfg.sw); b.textContent = MENU.cfg.sw ? 'Sides swapped' : 'Swap sides'; } }
  { const b = document.getElementById('mNS'); if (b) { b.style.display = MENU.isArena() ? 'none' : ''; b.classList.toggle('on', !!MENU.cfg.ns); b.textContent = MENU.cfg.ns ? 'North–south' : 'East–west'; } }
  const c = MENU.cfg, arena = MENU.isArena();
  document.querySelectorAll('#menu button[data-k]').forEach(b => b.classList.toggle('on', c[b.dataset.k] === +b.dataset.i));
  const show = (id, on) => { document.getElementById(id).style.display = on ? '' : 'none'; };
  show('rowMode', MENU.arenaOK()); show('rowRegion', arena); show('rowTerr', !arena);
  show('seedCtl', c.cont === 1); show('mCustom', MENU.SIZES[c.size].custom);
  document.querySelector('#menu button[data-k="size"][data-i="4"]').style.display = arena ? 'none' : '';
  const L = MENU.LENGTHS[c.len];
  document.getElementById('mContNote').textContent = WG.CONTINENTS[c.cont].note;
  document.getElementById('mModeNote').textContent = MENU.MODES[c.mode].note;
  if (arena) document.getElementById('mRegionNote').textContent = MENU.region().note;
  document.getElementById('mTerrNote').textContent = WG.TERRAINS[c.terr].note + ' — or click the map';
  document.getElementById('mLenNote').textContent = c.vic === 2 ? (L.min ? `Time limit ${L.min} minutes: then whoever destroyed more points of the other wins` : 'No time limit — the battle ends when one side is wiped out') : !L.min ? (c.vic === 1 ? 'No time limit — the battle ends when one side holds every zone' : `No time limit — first to ${L.goal} score wins`) : c.vic === 1 ? `Time limit ${L.min} minutes` : `First to ${L.goal} score, or the leader after ${L.min} minutes`;
  document.getElementById('mVicNote').textContent = MENU.VICTORY[c.vic].note;
  { const m = MENU.seaMissing || { mc: 0, mb: 0 }, miss = [m.mc && `${m.mc} coastal`, m.mb && `${m.mb} blue-water`].filter(Boolean).join(' and ');
    document.getElementById('mSeaNote').textContent = !(c.sea || c.bw) ? '' : 'Extra zones out on the water that only boats can take: coastal ones 60–300 m off a shore, blue-water ones 600 m+ from land' + (miss ? ` — no room on this map for ${miss}` : ''); }
  document.getElementById('mDiffNote').textContent = MENU.DIFFS[c.diff].note;
  const esc = U.esc || (t => t);
  for (const sd of ['B', 'R']) {
    const ids = sd === 'B' ? c.fb : c.fr;
    document.getElementById('mFor' + sd).innerHTML = ids.map(id => { const o = ORB.get(id); return o ? `<span class="fchip"><a data-view="${id}" title="${esc(o.auto ? NATION[o.nation].name + ' — all units' : o.name)} — click to view">${esc(o.auto ? NATION[o.nation].name + ' — all units (' + ERA[o.era].short + ')' : o.name)}</a><span class="fcount" title="How many of this orbat the side gets: multiplies every unit count"><button data-cnt="-1" data-id="${id}" data-side="${sd}">−</button><b>×${MENU.ocount(sd, id)}</b><button data-cnt="1" data-id="${id}" data-side="${sd}">+</button></span><button data-rm="${id}" data-side="${sd}" title="Remove">×</button></span>` : ''; }).join('') || '<span class="dim">No orbat</span>';
    { const box = document.querySelector(`#menu div.fadd[data-side="${sd}"]`), list = box.querySelector('.faddlist');
      const tops = [...list.querySelectorAll('.fscroll')].map(x => x.scrollTop);
      list.innerHTML = MENU.orbOptions(ids); MENU.filterAdd(box); list.querySelectorAll('.fscroll').forEach((x, i) => { x.scrollTop = tops[i] || 0; }); }
  }
  document.getElementById('mLimNote').textContent = MENU.LIMITS[c.lim].note;
  const names = s => ORB.nations(s === 'B' ? c.fb : c.fr).map(n => NATION[n].short).join(', ') || 'nobody';
  const me = c.side === 0 ? 'B' : 'R';
  document.getElementById('mSideNote').textContent = c.side === 2 ? `The computer plays both sides — ${names('B')} against ${names('R')} — and you watch with full vision. Opponent strength doesn't apply.` : `You command ${c.side === 0 ? `BLUFOR (deploys on the ${c.sw ? 'right' : 'left'}, blue)` : `REDFOR (deploys on the ${c.sw ? 'left' : 'right'}, red)`}: ${names(me)}. The computer plays ${names(me === 'B' ? 'R' : 'B')}.`;
  document.getElementById('mNatNote').innerHTML = MENU.natOK() ? 'Each side buys from its orbats; any eras can meet. Click an orbat to see what is in it' : '<span class="bad">Each side needs at least one orbat</span>';
  document.getElementById('mStart').disabled = !MENU.natOK();
  show('mPtsCustom', MENU.POINTS[c.pts] === 'Custom');
  if (!typing) document.getElementById('mPts').value = c.cp;
  const ep = Math.round(MENU.points() * MENU.DIFFS[c.diff].mul);
  document.getElementById('mPtsNote').textContent = `You start with ${MENU.points()} pts, the enemy with ${ep}` + (c.diff !== 1 ? ` (${MENU.DIFFS[c.diff].name} opponent)` : '');
  document.getElementById('mIncNote').textContent = MENU.INCOME[c.inc].note;
  document.getElementById('mSizeNote').textContent = MENU.sz().note;
  document.getElementById('mCw').value = c.cw; document.getElementById('mCh').value = c.ch;
  document.getElementById('mCwV').textContent = c.cw + ' km'; document.getElementById('mChV').textContent = c.ch + ' km';
  document.getElementById('mSeed').value = c.seed;
};
MENU.spotFits = function () {
  const c = MENU.cfg, sz = MENU.sz();
  WG.init(MENU.wseed(), MENU.kind());
  return c.x >= 0 && WG.placeable(c.x, c.y, sz.wx / 1000, sz.wy / 1000, c.ns ? 90 : 0);
};
MENU.pickSpot = function () {
  const c = MENU.cfg, sz = MENU.sz();
  WG.init(MENU.wseed(), MENU.kind());
  const p = WG.pick(c.terr, sz.wx / 1000, sz.wy / 1000, null, c.ns ? 90 : 0);
  c.x = p.x; c.y = p.y; MENU.spotExact = p.ok; MENU.saveCfg();
};
MENU.busy = function (text) {
  const cv = MENU.sizePreview(), ctx = cv.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0d0f0c'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#8d9483'; ctx.font = '14px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(text, cv.width / 2, cv.height / 2);
};
// regenerate the preview; newSpot picks a fresh free-placement spot
MENU.setMap = function (newSpot) {
  MENU.busy(WG.seed === MENU.wseed() && WG.kind === MENU.kind() ? 'Generating battle area…' : 'Generating continent…');
  const token = MENU.token = (MENU.token || 0) + 1;
  setTimeout(() => {
    if (MENU.started || token !== MENU.token) return;
    WG.init(MENU.wseed(), MENU.kind());
    if (!MENU.isArena() && (newSpot || MENU.cfg.x < 0 || !MENU.spotFits())) { MENU.pickSpot(); MENU.focusBattle(); }
    else MENU.spotExact = true;
    MENU.generate(); MENU.drawPreview(); MENU.drawWorld();
  }, 20);
};
MENU.generate = function () {
  const c = MENU.cfg, sz = MENU.sz();
  WG.init(MENU.wseed(), MENU.kind());
  if (!MENU.isArena() && c.x < 0) MENU.pickSpot();
  const w = MENU.where();
  T.zoneCount = MENU.ZONES[c.zn];
  const key = [MENU.wseed(), MENU.kind(), sz.wx, sz.wy, w.loc.x, w.loc.y, w.loc.rot, !!w.arena, T.zoneCount, c.sea, c.bw].join('/');
  if (MENU.genKey === key) return;
  MENU.pv = { z: 1, cx: sz.wx / 2, cy: sz.wy / 2 };
  T.setSize(sz.wx, sz.wy, sz.layout); T.generate(MENU.wseed(), w.loc, MENU.kind(), w.arena); T.bake();
  MENU.seaMissing = T.addSeaZones(c.sea || 0, c.bw || 0);
  MENU.genKey = key;
  if (MENU.refresh && document.getElementById('mSeaNote')) MENU.refresh();
};
// the preview takes the map's shape: full width, height between 160 and 440 px. Sized from the settings, not the
// generated map, so the menu is the right length at once (it used to start 400 px tall and jump once the map was made)
MENU.sizePreview = function () {
  const cv = document.getElementById('mPreview'), DPR = 1.5, sz = MENU.sz();
  const CW = 600, CH = Math.round(U.clamp(CW * sz.wy / sz.wx, 160, 440));
  if (cv.width !== CW * DPR || cv.height !== CH * DPR) { cv.width = CW * DPR; cv.height = CH * DPR; cv.style.height = 'auto'; cv.style.aspectRatio = CW + ' / ' + CH; }
  return cv;
};
MENU.drawPreview = function () {
  const cv = MENU.sizePreview(), ctx = cv.getContext('2d'), DPR = 1.5;
  const pv = MENU.pv, k = Math.min(cv.width / T.WX, cv.height / T.WY) * pv.z;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0f0c'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.translate(cv.width / 2 - pv.cx * k, cv.height / 2 - pv.cy * k);
  ctx.imageSmoothingEnabled = pv.z < 3;
  ctx.drawImage(T.canvas, 0, 0, T.WX * k, T.WY * k);
  for (const s of ['B', 'R']) {
    const dz = G.deployZone(s);
    ctx.fillStyle = s === 'B' ? 'rgba(80,140,255,0.22)' : 'rgba(255,90,70,0.18)';
    ctx.fillRect(dz.x0 * k, dz.y0 * k, (dz.x1 - dz.x0) * k, (dz.y1 - dz.y0) * k);
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold ${Math.round(12 * DPR)}px Segoe UI`;
  for (const z of T.zones) {
    ctx.beginPath(); ctx.arc(z.x * k, z.y * k, Math.max(5 * DPR, z.r * k), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill();
    ctx.strokeStyle = 'rgba(240,240,220,0.85)'; ctx.lineWidth = 1.5 * DPR; ctx.stroke();
    const lab = pv.z > 2.5 ? `${z.name} · ${z.label}` : z.name;
    ctx.lineWidth = 3 * DPR; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(lab, z.x * k, z.y * k);
    ctx.fillStyle = '#fff'; ctx.fillText(lab, z.x * k, z.y * k);
  }
  // town names when zoomed in
  if (pv.z > 2) {
    ctx.font = `${Math.round(11 * DPR)}px Segoe UI`; ctx.textAlign = 'left';
    for (const t of T.towns) { if (t.x < 0 || t.y < 0 || t.x > T.WX || t.y > T.WY || T.zones.some(z => Math.hypot(z.x - t.x, z.y - t.y) < 300)) continue; ctx.lineWidth = 3 * DPR; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(t.name, t.x * k + 8 * DPR, t.y * k); ctx.fillStyle = '#f3ead2'; ctx.fillText(t.name, t.x * k + 8 * DPR, t.y * k); }
  }
  // scale bar (screen space)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const m = [100, 200, 500, 1000, 2000, 5000].find(v => v * k > 60 * DPR) || 5000;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(8 * DPR, cv.height - 22 * DPR, m * k + 52 * DPR, 16 * DPR);
  ctx.fillStyle = '#e8eedc'; ctx.fillRect(12 * DPR, cv.height - 15 * DPR, m * k, 3 * DPR);
  ctx.font = `${Math.round(11 * DPR)}px Segoe UI`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(m >= 1000 ? m / 1000 + ' km' : m + ' m', 16 * DPR + m * k, cv.height - 13 * DPR);
  const c = MENU.cfg, w = MENU.where();
  const place = MENU.isArena() ? `${MENU.region().name} arena, ${MENU.sz().name}` : `Free placement at ${w.loc.x.toFixed(1)}, ${w.loc.y.toFixed(1)} km` + (MENU.spotExact === false ? ` — no exact ${WG.TERRAINS[c.terr].name.toLowerCase()} spot, closest match` : '');
  const near = T.towns.filter(t => t.rank < 3 && t.x > 0 && t.y > 0 && t.x < T.WX && t.y < T.WY).map(t => t.name);
  document.getElementById('mLoc').textContent = place + (near.length ? ' · ' + near.join(', ') : '') + ` · objectives: ${T.zones.map(z => z.label).join(', ')}`;
  MENU.place = place;
  MENU.showCode();
};
// ---- map codes ("MER @768.4,420.1 S3 Z5 SEA"): everything that decides the map, short enough to copy and paste ----
MENU.mapCode = function () {
  const c = MENU.cfg, w = MENU.where();
  const parts = [c.cont === 0 ? 'MER' : 'RND' + c.seed];
  parts.push(MENU.isArena() ? 'ARENA' + c.region : '@' + w.loc.x.toFixed(1) + ',' + w.loc.y.toFixed(1));
  parts.push(MENU.SIZES[c.size].custom ? 'C' + c.cw + 'x' + c.ch : 'S' + c.size);
  parts.push('Z' + c.zn);
  if (c.sea) parts.push('SEA' + c.sea);
  if (c.bw) parts.push('BW' + c.bw);
  if (c.ns && !MENU.isArena()) parts.push('NS');
  if (c.sw) parts.push('SWAP');
  return parts.join(' ');
};
MENU.parseCode = function (str) {
  const t = String(str || '').trim().toUpperCase().split(/\s+/), c = {};
  for (const k of t) {
    let m;
    if (k === 'MER') c.cont = 0;
    else if ((m = k.match(/^RND(\d{1,6})$/))) { c.cont = 1; c.seed = +m[1]; }
    else if ((m = k.match(/^ARENA(\d)$/))) { c.mode = 0; c.region = +m[1]; }
    else if ((m = k.match(/^@(-?[\d.]+),(-?[\d.]+)$/))) { c.mode = 1; c.x = +m[1]; c.y = +m[2]; }
    else if ((m = k.match(/^S(\d)$/))) c.size = +m[1];
    else if ((m = k.match(/^C(\d+)X(\d+)$/))) { c.size = MENU.SIZES.findIndex(s => s.custom); c.cw = +m[1]; c.ch = +m[2]; }
    else if ((m = k.match(/^Z(\d)$/))) c.zn = +m[1];
    else if (k === 'SEA') c.sea = 1;
    else if ((m = k.match(/^SEA([0-3])$/))) c.sea = +m[1];
    else if ((m = k.match(/^BW([0-3])$/))) c.bw = +m[1];
    else if (k === 'SWAP') c.sw = 1;
    else if (k === 'NS') c.ns = 1;
    else return null;
  }
  if (c.cont == null || c.mode == null || c.size == null || !MENU.SIZES[c.size] || (c.mode === 1 && !(isFinite(c.x) && isFinite(c.y)))) return null;
  if (c.cont === 1 && c.mode === 0) return null;
  if (c.sea == null) c.sea = 0;
  if (c.bw == null) c.bw = 0;
  if (c.sw == null) c.sw = 0;
  if (c.ns == null) c.ns = 0;
  return c;
};
MENU.loadCode = function (str) {
  const p = MENU.parseCode(str);
  if (!p) { document.getElementById('mCode').classList.add('bad'); return false; }
  const c = MENU.cfg;
  if (p.cw) { c.cw = U.clamp(p.cw, 2, MENU.CUSTOM_MAX); c.ch = U.clamp(p.ch, 2, MENU.CUSTOM_MAX); }
  if (p.zn) c.zn = U.clamp(p.zn, 4, 8);
  c.cont = p.cont; c.mode = p.mode; c.size = p.size; c.sea = p.sea; c.bw = p.bw; c.sw = p.sw; c.ns = p.ns;
  if (p.seed != null) c.seed = p.seed;
  if (p.region != null) c.region = p.region;
  if (p.mode === 1) { c.x = p.x; c.y = p.y; }
  MENU.reloadWith(false, false);
  return true;
};
MENU.favs = function () { try { const l = JSON.parse(localStorage.getItem('im_favmaps') || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
MENU.saveFavs = l => localStorage.setItem('im_favmaps', JSON.stringify(l));
MENU.showCode = function () {
  const inp = document.getElementById('mCode'); if (!inp) return;
  const code = MENU.mapCode(); inp.value = code; inp.classList.remove('bad');
  const favs = MENU.favs(), on = favs.some(f => f.code === code);
  const fb = document.getElementById('mFav'); fb.textContent = on ? '★ Favourite' : '☆ Favourite'; fb.classList.toggle('on', on);
  fb.title = on ? 'Remove this map from your favourites' : 'Add this map to your favourites';
  const sel = document.getElementById('mFavs');
  sel.innerHTML = `<option value="">Favourites (${favs.length})…</option>` + favs.map((f, i) => `<option value="${i}"${f.code === code ? ' selected' : ''}>${U.esc ? U.esc(f.name) : f.name.replace(/[<&]/g, '')}</option>`).join('');
};
MENU.bindCode = function () {
  const inp = document.getElementById('mCode');
  document.getElementById('mCodeCopy').onclick = () => { inp.select(); try { navigator.clipboard.writeText(inp.value); } catch (e) { document.execCommand('copy'); } const b = document.getElementById('mCodeCopy'); b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1200); };
  document.getElementById('mCodeLoad').onclick = () => MENU.loadCode(inp.value);
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') MENU.loadCode(inp.value); });
  inp.addEventListener('input', () => inp.classList.remove('bad'));
  document.getElementById('mFav').onclick = () => {
    const code = MENU.mapCode(), l = MENU.favs(), i = l.findIndex(f => f.code === code);
    if (i >= 0) l.splice(i, 1);
    else l.unshift({ code, name: (MENU.cfg.cont === 0 ? 'Meridia ' : 'Random #' + MENU.cfg.seed + ' ') + (MENU.isArena() ? MENU.region().name + ' arena' : code.split(' ')[1].slice(1).replace(',', ', ')) + ' · ' + MENU.sz().name + ' · ' + T.zones.filter(z => !z.extraSea).map(z => z.label).slice(0, 3).join(', ') + (MENU.cfg.sea ? ' · sea' : '') });
    MENU.saveFavs(l.slice(0, 40)); MENU.showCode();
  };
  document.getElementById('mFavs').onchange = e => { const f = MENU.favs()[+e.target.value]; if (f && f.code !== MENU.mapCode()) MENU.loadCode(f.code); };
};

// ---- continent map: zoom with the wheel, drag to pan, click to choose the battle area ----
MENU.initWorldView = function () {
  const cv = document.getElementById('mWorld');
  const toKm = (e) => { const r = cv.getBoundingClientRect(), v = MENU.view, s = cv.width / WG.SX * v.z; return [v.cx + ((e.clientX - r.left) / r.width * cv.width - cv.width / 2) / s, v.cy + ((e.clientY - r.top) / r.height * cv.height - cv.height / 2) / s]; };
  let drag = null;
  cv.addEventListener('wheel', e => {
    e.preventDefault();
    const v = MENU.view, [X, Y] = toKm(e), nz = U.clamp(v.z * Math.pow(1.0018, -e.deltaY), 1, 60);
    // keep the point under the cursor in place
    v.cx = X - (X - v.cx) * v.z / nz; v.cy = Y - (Y - v.cy) * v.z / nz; v.z = nz;
    MENU.clampView(); MENU.drawWorld();
  }, { passive: false });
  cv.addEventListener('mousedown', e => { drag = { x: e.clientX, y: e.clientY, cx: MENU.view.cx, cy: MENU.view.cy, moved: false }; });
  addEventListener('mousemove', e => {
    if (!drag) return;
    const r = cv.getBoundingClientRect(), s = cv.width / WG.SX * MENU.view.z * r.width / cv.width;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true;
    MENU.view.cx = drag.cx - (e.clientX - drag.x) / s; MENU.view.cy = drag.cy - (e.clientY - drag.y) / s;
    MENU.clampView(); MENU.drawWorld();
  });
  addEventListener('mouseup', e => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    if (moved || e.target !== cv) return;
    // click: arenas are picked by their marker, anywhere else is free placement
    const [X, Y] = toKm(e), c = MENU.cfg;
    if (MENU.arenaOK()) {
      const s = cv.width / WG.SX * MENU.view.z;
      const hit = ARENAS.regions.findIndex(r => Math.hypot(r.x - X, r.y - Y) * s < 10);
      if (hit >= 0) { c.mode = 0; c.region = hit; if (c.size === 4) c.size = 1; MENU.refresh(); MENU.setMap(false); return; }
    }
    const sz = MENU.sz(), w = sz.wx / 1000, h = sz.wy / 1000, rot = c.ns ? 90 : 0, bw = rot ? h : w, bh = rot ? w : h;
    const x = Math.round(U.clamp(X, bw / 2 + 1, WG.SX - bw / 2 - 1) * 10) / 10, y = Math.round(U.clamp(Y, bh / 2 + 1, WG.SY - bh / 2 - 1) * 10) / 10;
    if (!WG.placeable(x, y, w, h, rot)) return;
    c.mode = 1; c.x = x; c.y = y; MENU.refresh(); MENU.setMap(false);
  });
};
MENU.clampView = function () {
  const v = MENU.view, hw = WG.SX / 2 / v.z, hh = WG.SY / 2 / v.z;
  v.cx = U.clamp(v.cx, hw, WG.SX - hw); v.cy = U.clamp(v.cy, hh, WG.SY - hh);
};
MENU.focusBattle = function () {
  const w = MENU.where(), sz = MENU.sz();
  if (w.loc.x < 0) return;
  MENU.view.cx = w.loc.x; MENU.view.cy = w.loc.y;
  MENU.view.z = U.clamp(WG.SX / (Math.max(sz.wx, sz.wy) / 1000) / 5, 1, 40); // the battle area fills about a fifth of the view
  MENU.clampView();
};
MENU.drawWorld = function () {
  const cv = document.getElementById('mWorld'), ctx = cv.getContext('2d'), v = MENU.view;
  WG.init(MENU.wseed(), MENU.kind());
  const s = cv.width / WG.SX * v.z;
  const P = (X, Y) => [(X - v.cx) * s + cv.width / 2, (Y - v.cy) * s + cv.height / 2];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.imageSmoothingEnabled = true;
  const [ox, oy] = P(0, 0);
  ctx.drawImage(WG.image(), ox, oy, WG.SX * s, WG.SY * s);
  // zoomed in: the overview (1 px per km) goes soft, so a sharp picture of the view is made a moment after it stops moving
  if (v.z >= 2) {
    const hw = cv.width / 2 / s, hh = cv.height / 2 / s, key = [WG.seed, WG.kind, v.cx.toFixed(3), v.cy.toFixed(3), v.z.toFixed(3), cv.width].join('/');
    const det = MENU.det;
    if (det && det.seed === WG.seed && det.kind === WG.kind) { const [a, b] = P(det.x0, det.y0), [c2, d2] = P(det.x1, det.y1); ctx.drawImage(det.cv, a, b, c2 - a, d2 - b); }
    if (!det || det.key !== key) {
      clearTimeout(MENU.detT);
      MENU.detT = setTimeout(() => {
        const q = Math.min(1, 700 / cv.width), PW = Math.round(cv.width * q), PH = Math.round(cv.height * q);
        const x0 = v.cx - hw, y0 = v.cy - hh, x1 = v.cx + hw, y1 = v.cy + hh;
        MENU.det = { key, seed: WG.seed, kind: WG.kind, x0, y0, x1, y1, cv: WG.detailImage(x0, y0, x1, y1, PW, PH) };
        MENU.drawWorld();
      }, 120);
    }
  }
  const vis = (X, Y, m) => { const [x, y] = P(X, Y); return x > -m && y > -m && x < cv.width + m && y < cv.height + m; };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // rivers as lines: a pixel or two wide on screen (wider for big rivers), and their true width (about 50-260 m)
  // once zoomed in far enough for that to be more
  ctx.strokeStyle = 'rgb(70,110,145)';
  const s1 = cv.width / WG.SX;
  for (const rv of WG.rivers) {
    if (!rv.some(p => vis(p.x, p.y, 40))) continue;
    const p = rv._sm || (rv._sm = WG.smooth(rv, 2));
    for (let i = 1; i < p.length; i++) {
      const k = U.clamp(Math.sqrt(p[i].q) / 11, 0.5, 2.6);
      ctx.lineWidth = Math.max(k * s1 * 0.8, 0.7 + k * 0.5, k * 0.1 * s);
      const [a, b] = P(p[i - 1].x, p[i - 1].y), [c2, d] = P(p[i].x, p[i].y); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke();
    }
  }
  // roads: highways, other roads, arena lanes
  const drawLine = (ln, w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); let [x, y] = P(ln[0].x, ln[0].y); ctx.moveTo(x, y); for (const p of ln) { [x, y] = P(p.x, p.y); ctx.lineTo(x, y); } ctx.stroke(); };
  for (const r of WG.roads) if (r.cls !== 'highway' && v.z > 1.5) drawLine(r, Math.min(2.2, 0.6 + v.z * 0.08), 'rgba(236,226,190,0.85)');
  for (const r of WG.roads) if (r.cls === 'highway') drawLine(r, Math.min(3.5, 1.2 + v.z * 0.1), '#e8b04a');
  if (v.z > 4) for (const l of WG.lanes || []) drawLine(l, Math.min(3, 0.8 + v.z * 0.06), '#f3e3b0');
  // settlements; villages only when zoomed right in
  ctx.textBaseline = 'middle'; ctx.font = '11px Segoe UI';
  const sets = WG.towns.slice();
  if (v.z > 14) sets.push(...WG.villagesIn(v.cx - WG.SX / 2 / v.z, v.cy - WG.SY / 2 / v.z, v.cx + WG.SX / 2 / v.z, v.cy + WG.SY / 2 / v.z));
  for (const t of sets) {
    if (!vis(t.x, t.y, 20)) continue;
    const [x, y] = P(t.x, t.y), rr = Math.max([3.4, 2.6, 1.8, 1.3][t.rank], t.r / 1000 * s);
    ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fillStyle = t.rank === 3 ? '#d8cfb8' : '#f4ecd8'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#2a2a24'; ctx.stroke();
    const showName = t.rank < 2 || (t.rank === 2 && v.z > 3) || (t.rank === 3 && v.z > 35);
    if (showName) { ctx.textAlign = 'left'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.strokeText(t.name, x + rr + 3, y); ctx.fillStyle = t.rank < 2 ? '#fff6dc' : '#e8e0c8'; ctx.fillText(t.name, x + rr + 3, y); }
  }
  // arena markers
  if (MENU.arenaOK()) {
    ctx.font = 'bold 11px Segoe UI';
    ARENAS.regions.forEach((r, i) => {
      const [x, y] = P(r.x, r.y), sel = MENU.isArena() && MENU.cfg.region === i;
      ctx.beginPath(); ctx.arc(x, y, sel ? 8 : 6, 0, Math.PI * 2);
      ctx.fillStyle = sel ? '#ffd24a' : 'rgba(255,210,74,0.55)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1a1a14'; ctx.stroke();
      ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeText(r.name, x, y - 14); ctx.fillStyle = '#ffe9a8'; ctx.fillText(r.name, x, y - 14);
    });
  }
  // the battle area
  const w = MENU.where(), sz = MENU.sz();
  if (w.loc.x >= 0) {
    const b = WG.win(w.loc.x, w.loc.y, sz.wx / 1000, sz.wy / 1000, w.loc.rot);
    const [x0, y0] = P(b.x0, b.y0), [x1, y1] = P(b.x1, b.y1);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffd24a'; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    if (x1 - x0 < 14) { ctx.beginPath(); ctx.arc((x0 + x1) / 2, (y0 + y1) / 2, 12, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,210,74,0.7)'; ctx.stroke(); }
  }
  // scale bar
  const km = [1, 2, 5, 10, 20, 50, 100, 200].find(k => k * s > 60) || 200;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(8, cv.height - 22, km * s + 44, 16);
  ctx.fillStyle = '#e8eedc'; ctx.fillRect(12, cv.height - 15, km * s, 3);
  ctx.font = '11px Segoe UI'; ctx.textAlign = 'left'; ctx.fillText(km + ' km', 16 + km * s, cv.height - 13);
  document.getElementById('mWorldInfo').textContent = `${WG.CONTINENTS[MENU.cfg.cont].name} · 1000 × 500 km · scroll to zoom, drag to pan, click to place`;
};

MENU.start = function () {
  const c = MENU.cfg, L = MENU.LENGTHS[c.len], D = MENU.DIFFS[c.diff], pts = MENU.points();
  MENU.generate();
  G.VICTORY = L.goal; G.TIME_LIMIT = L.min ? L.min * 60 : Infinity;
  G.mode = c.vic === 1 ? 'conquest' : c.vic === 2 ? 'annihilation' : 'score';
  G.aiMul = D.mul;
  G.incMul = MENU.INCOME[c.inc].mul;
  // sides and nations
  G.roster = { B: ORB.roster(c.fb, c.lim === 1, id => MENU.ocount('B', id)), R: ORB.roster(c.fr, c.lim === 1, id => MENU.ocount('R', id)) };
  G.spectate = c.side === 2;
  if (G.spectate) { G.player = 'S'; G.sides.B.pts = G.sides.R.pts = pts; G.aiMul = 1; } // both computer sides on equal terms
  else {
    G.player = c.side === 0 ? 'B' : 'R'; AI.side = G.player === 'B' ? 'R' : 'B';
    G.sides[G.player].pts = pts;
    G.sides[AI.side].pts = Math.round(pts * D.mul);
  }
  const w = MENU.where();
  location.hash = MENU.hashStr(c.seed) + (MENU.isArena() ? '' : `&x=${Math.round(w.loc.x * 10)}&y=${Math.round(w.loc.y * 10)}`); // so Restart / Main menu remember the settings
  document.getElementById('menu').style.display = 'none';
  UI.toggleHelp(false);
  MENU.started = true;
  MENU.onStart(MENU.isArena() ? `${MENU.region().name} · ${MENU.sz().name}` : `${WG.CONTINENTS[c.cont].name} ${w.loc.x.toFixed(0)}, ${w.loc.y.toFixed(0)}`);
};

// ---- in-game menu (Esc with nothing to cancel, or the Menu button) ----
MENU.openPause = function () {
  if (!MENU.started) return;
  const el = document.getElementById('pausemenu');
  MENU.wasPaused = G.paused;
  if (G.phase === 'battle') G.paused = true;
  el.style.display = 'flex';
};
MENU.closePause = function () {
  document.getElementById('pausemenu').style.display = 'none';
  if (G.phase === 'battle') G.paused = !!MENU.wasPaused;
};
MENU.pauseOpen = () => document.getElementById('pausemenu').style.display === 'flex';
MENU.initPause = function () {
  const el = document.getElementById('pausemenu');
  el.innerHTML = `<div class="endbox pausebox"><h2>MENU</h2>
    <button id="pResume" class="primary">Resume</button>
    <button id="pRestart">Restart (same map)</button>
    <button id="pNew">New battle (new map)</button>
    <button id="pHelp">Controls</button>
    <button id="pMain">Main menu</button></div>`;
  el.addEventListener('mousedown', e => { if (e.target === el) MENU.closePause(); });
  document.getElementById('pResume').onclick = MENU.closePause;
  document.getElementById('pRestart').onclick = () => MENU.reloadWith(true, false);
  document.getElementById('pNew').onclick = () => MENU.reloadWith(true, true);
  document.getElementById('pHelp').onclick = () => UI.toggleHelp(true);
  document.getElementById('pMain').onclick = () => MENU.reloadWith(false, false);
};

MENU.show = function (onStart) {
  MENU.onStart = onStart;
  const go = MENU.readHash();
  MENU.build();
  MENU.initPause();
  MENU.refresh();
  if (go) { MENU.start(); return; }
  MENU.sizePreview();
  document.getElementById('menu').style.display = 'flex';
  WG.init(MENU.wseed(), MENU.kind());
  if (!MENU.isArena() && MENU.cfg.x < 0) MENU.pickSpot();
  MENU.focusBattle();
  MENU.setMap(false);
};

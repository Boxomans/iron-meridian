'use strict';
// ---------- input & HUD ----------
const UI = {
  sel: [], mode: null, placing: null, inspect: null, keys: {},
  mouse: { x: 0, y: 0, wx: 0, wy: 0, down: false, bx: 0, by: 0, drag: false, inside: false },
  losTool: false, losInfo: null, cursorLos: false, cl: null, viewshed: false, vs: null, vsT: 0, panelT: 0, shopT: 0,
  lastClick: 0, lastClickUnit: null, mid: null, shopCat: 'TNK',
};
const MODE_HINT = {
  attack: 'ATTACK-MOVE: click ground (stop and fight on contact) or click an enemy',
  fast: 'FAST MOVE: click destination (prefers roads)',
  area: 'AREA ATTACK: click (250 m) or drag to size the area — units go there and hunt every enemy they see inside it',
  reverse: 'REVERSE: click destination (keeps front armor forward)',
  fire: 'FIRE MISSION (HE): click target area',
  smoke: 'SMOKE MISSION: click target area',
  place: 'PLACE UNIT: click inside your deployment zone (Shift = keep placing, right-click = cancel)',
};

UI.liveSel = () => UI.sel.filter(u => u.alive && !u.mountedIn);
// selecting one member of a group selects the whole group
UI.expandGroups = function (list) {
  const gs = new Set(list.filter(u => u.grp).map(u => u.grp));
  if (!gs.size) return list;
  const out = new Set(list);
  for (const u of G.units) if (u.alive && !u.mountedIn && u.side === G.player && gs.has(u.grp)) out.add(u);
  return [...out];
};
UI.nextGrp = 1;
// a group is "open" (drawn as individual units) while any member is selected or inspected
UI.groupOpen = id => UI.sel.some(u => u.grp === id && u.alive) || (UI.inspect && UI.inspect.grp === id);
// collapsed groups: drawn and clicked as one icon at the members' centre
// a unit's station: where its own (player-given) move or firing-line order puts it — the order it is still carrying out,
// otherwise the last one it completed. null if it has never been given one.
UI.station = function (u) {
  for (let i = u.orders.length - 1; i >= 0; i--) { const o = u.orders[i]; if (o.t === 'move' && !o.auto && !o.rout) return o; }
  const rs = u.orders.find(o => o.t === 'resupply'); if (rs) return rs.rest && rs.rest.length ? rs.rest[rs.rest.length - 1] : { x: rs.rx, y: rs.ry };
  return u.post || null;
};
UI.offStation = u => { const st = UI.station(u); return !!st && (U.dist(u.x, u.y, st.x, st.y) > 60 || (u.isHeli && u.alt < 40)); };
UI.collapsedGroups = function () {
  const by = new Map();
  for (const u of G.units) {
    if (!u.grp || !u.alive || u.mountedIn || u.side !== G.player) continue;
    if (!by.has(u.grp)) by.set(u.grp, []);
    by.get(u.grp).push(u);
  }
  const out = [];
  for (const [id, m] of by) {
    if (m.length < 2 || UI.groupOpen(id)) continue;
    // the icon sits on the group's formation spot (where it was last sent); only a group never sent anywhere shows at its average position
    let x = 0, y = 0, n = 0; const sp = G.grpSpot[id];
    if (sp) { x = sp.x; y = sp.y; n = 1; }
    else for (const u of m) { x += u.x; y += u.y; n++; }
    const count = new Map(); for (const u of m) count.set(u.def, (count.get(u.def) || 0) + 1);
    const def = [...count.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const lead = m.find(u => u.def === def);
    out.push({ id, members: m, x: x / n, y: y / n, lead, same: count.size === 1, off: m.filter(UI.offStation).length });
  }
  return out;
};
// units joining a group take on the settings its members share: auto CAS (and where the planes circle), artillery auto
// fire and counter-battery, auto-resupply, truck supply runs and stance; a setting the members don't agree on is left alone
UI.GROUP_SETTINGS = [
  [u => u.def.plane, u => u.pl.cas, (u, v, src) => { const p = u.pl; p.cas = v; p.tg = null; p.forced = false;
    if (v) { p.go = true; p.rtb = false; p.station = src.pl.station ? { x: src.pl.station.x, y: src.pl.station.y } : p.station; u.orders = u.orders.filter(o => o.t !== 'move' && o.t !== 'area'); } }],
  [u => UI.isArty(u), u => !!u.autoArty, (u, v) => { u.autoArty = v; }],
  [u => UI.isArty(u), u => !!u.cbFire, (u, v) => { u.cbFire = v; }],
  [u => !L.isTruck(u) && !u.def.static && !u.def.plane && u.weapons.length, u => !!u.autoSup, (u, v) => { u.autoSup = v; }],
  [u => L.isTruck(u), u => !!u.autoLog, (u, v) => { u.autoLog = v; }],
  [u => L.isTruck(u), u => L.logMode(u), (u, v) => { u.logMode = v; }],
  [u => !u.def.static, u => u.stance, (u, v) => { u.stance = v; }],
];
UI.inheritGroup = function (add, others) {
  for (const [ok, get, set] of UI.GROUP_SETTINGS) {
    const src = others.filter(ok); if (!src.length) continue;
    const v = get(src[0]); if (!src.every(u => get(u) === v)) continue;
    for (const u of add) if (ok(u)) set(u, v, src[0]);
  }
};
UI.toggleGroup = function (sel) {
  sel = sel.filter(u => u.side === G.player);
  if (!sel.length) return;
  const g0 = sel[0].grp;
  const members = g0 ? G.units.filter(u => u.alive && u.grp === g0) : [];
  if (sel.length === 1 || (g0 && sel.every(u => u.grp === g0) && members.every(u => sel.includes(u)))) {
    const ids = new Set(sel.map(u => u.grp).filter(Boolean));
    for (const u of G.units) if (ids.has(u.grp)) { u.grp = 0; u.spCap = 0; }
    if (ids.size) G.msg('Group split up');
    return;
  }
  // adding to a group keeps its number and formation spot (the largest group's, if several are merged); a new group
  // takes the lowest number no other unit is using
  const old = [...new Set(sel.map(u => u.grp).filter(Boolean))].sort((a, b) => sel.filter(u => u.grp === b).length - sel.filter(u => u.grp === a).length)[0];
  // (only if the whole of that group is in the selection: picking part of a group makes a new one)
  let id = old && G.units.every(u => !u.alive || u.grp !== old || sel.includes(u)) ? old : 0;
  if (!id) {
    const used = new Set(G.units.filter(u => u.alive && u.grp && u.side === G.player && !sel.includes(u)).map(u => u.grp));
    id = 1; while (used.has(id)) id++;
    delete G.grpSpot[id];
  }
  if (id === old) { const others = G.units.filter(u => u.alive && u.grp === old && sel.includes(u)), joining = sel.filter(u => u.grp !== old); UI.inheritGroup(joining, others); }
  for (const u of sel) u.grp = id;
  G.msg(`Grouped ${sel.length} units (moves at the slowest unit's speed). Press G again to split.`);
};
UI.deselect = u => { UI.sel = UI.sel.filter(x => x !== u); if (UI.inspect === u) UI.inspect = null; };

UI.init = function () {
  UI.mm = document.getElementById('minimap');
  UI.buildShop();
  const cv = R.cv;
  cv.addEventListener('mousedown', UI.onDown);
  addEventListener('mousemove', UI.onMove);
  addEventListener('mouseup', UI.onUp);
  cv.addEventListener('wheel', UI.onWheel, { passive: false });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('mouseenter', () => UI.mouse.inside = true);
  cv.addEventListener('mouseleave', () => UI.mouse.inside = false);
  addEventListener('keydown', UI.onKey);
  addEventListener('blur', () => { UI.keys.tab = false; });
  UI.countsEl = document.createElement('div'); UI.countsEl.id = 'counts'; document.body.appendChild(UI.countsEl);
  addEventListener('keyup', e => { if (e.key === 'Alt') { e.preventDefault(); if (!UI.altOther && performance.now() - (UI.altDown || 0) < 300) { UI.altView = !UI.altView; G.msg(`Group view ${UI.altView ? 'on' : 'off'} (tap Alt to toggle, hold to peek)`); } } UI.keys[e.key.toLowerCase()] = false; if (KEYS.is('los', e.key.toLowerCase())) { UI.losTool = false; UI.cursorLos = false; } if (KEYS.is('cursorLos', e.key.toLowerCase())) UI.cursorLos = false; });
  addEventListener('blur', () => { UI.keys = {}; UI.losTool = false; });
  UI.mm.addEventListener('mousedown', UI.onMini);
  UI.mm.addEventListener('mousemove', e => { if (e.buttons & 1) UI.onMini(e); });
  UI.mm.addEventListener('contextmenu', e => { e.preventDefault(); UI.onMini(e, true); });
  document.getElementById('btnStart').onclick = () => G.startBattle();
  document.getElementById('btnHelp').onclick = () => UI.toggleHelp();
  document.getElementById('btnMenu').onclick = () => MENU.openPause();
  document.getElementById('help').onclick = KEYS.click;
  document.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => { G.speedIdx = +b.dataset.speed; G.paused = false; });
  document.getElementById('btnPause').onclick = () => G.paused = !G.paused;
  document.getElementById('selpanel').addEventListener('mousedown', UI.onPanel);
};

// ---- shop ----
UI.buildShop = function () {
  const tabs = document.getElementById('shopTabs');
  tabs.innerHTML = CATS.map(([k, n]) => `<button data-cat="${k}" title="${n}">${k}</button>`).join('');
  tabs.onclick = e => { const b = e.target.closest('button'); if (b) { UI.shopCat = b.dataset.cat; UI.renderShop(); } };
  const list = document.getElementById('shopList');
  list.onclick = e => {
    const sec = e.target.closest('[data-sec]');
    if (sec) { UI.shopShut = UI.shopShut || new Set(); const k = sec.dataset.sec; if (UI.shopShut.has(k)) UI.shopShut.delete(k); else UI.shopShut.add(k); UI.renderShop(); return; }
    const card = e.target.closest('.card'); if (!card) return;
    if (card.dataset.free) { if (G.freeLeft(G.player, card.dataset.free) > 0) { UI.mode = 'place'; UI.placing = 'free:' + card.dataset.free; UI.borrow = false; } return; }
    const def = DEFS[card.dataset.key];
    let borrow = false;
    if (G.avail(G.player, def.key) <= 0) {
      if (!e.shiftKey) { G.msg(G.borrowLeft(G.player, def.key) > 0 ? `None left in your orbat — shift-click to borrow one from a neighbouring front (${G.buyCost(def, true)} pts)` : 'None left in your orbat'); return; }
      if (G.borrowLeft(G.player, def.key) <= 0) { G.msg('The neighbouring fronts have none left to lend either'); return; }
      borrow = true;
    }
    if (G.sides[G.player].pts < G.buyCost(def, borrow)) { G.msg('Not enough points' + (borrow ? ` (borrowing costs ${G.buyCost(def, true)})` : '')); return; }
    UI.mode = 'place'; UI.placing = def.key; UI.borrow = borrow;
  };
  list.onmousemove = e => {
    const card = e.target.closest('.card'), tt = document.getElementById('tooltip');
    if (!card) { tt.style.display = 'none'; return; }
    if (card.dataset.free === 'rear') tt.innerHTML = '<b>Rear depot</b> — free<br>Restocked from off the map: it never runs dry. Trucks load here and carry supply up to forward depots. Place it anywhere in your deployment zone; any left unplaced are set down when the battle starts.';
    else tt.innerHTML = UI.defHTML(DEFS[card.dataset.free ? G.freeAA(G.player).key : card.dataset.key]);
    tt.style.display = 'block';
    tt.style.left = '258px'; tt.style.top = Math.min(innerHeight - tt.offsetHeight - 10, e.clientY - 20) + 'px';
  };
  list.onmouseleave = () => document.getElementById('tooltip').style.display = 'none';
  UI.renderShop();
};
// the buy list's sections for aircraft and boats: [id, name, tooltip] in order, and which one a unit goes in
UI.SHOP_BROWN = new Set(['w1fr_vb', 'w2su_bk', 'e_fr_monitor', 'e_su_bk', 'c_us_pbr', 'c_us_mk3', 'c_su_shmel', 'e_us_pcf']);
UI.shopSections = function (cat) {
  if (cat === 'AIR') return {
    order: [['field', 'Airfields', 'Bases for land-based aircraft'], ['lf', 'Land fighters', 'Land-based fighters: fly from airfields'],
      ['ls', 'Land strike', 'Land-based attack, bomber and anti-radar aircraft: fly from airfields'], ['cf', 'Carrier fighters', 'Carrier-based fighters: fly from carriers (or airfields)'],
      ['cs', 'Carrier strike', 'Carrier-based attack, bomber and anti-radar aircraft: fly from carriers (or airfields)'], ['rec', 'Reconnaissance', 'Spotter aircraft']],
    of: d => d.airfield ? 'field' : d.role === 'recon' ? 'rec' : (d.navy ? 'c' : 'l') + (d.role === 'fighter' ? 'f' : 's'),
  };
  if (cat === 'NAV') return {
    order: [['blue', 'Blue water', 'Ocean-going warships: carriers, battleships, cruisers and destroyers. They stand off in the rear water area'],
      ['green', 'Green water', 'Coastal warships: frigates, corvettes, missile, torpedo and patrol boats'],
      ['brown', 'Brown water', 'River craft: river patrol boats, armoured boats and monitors'], ['sup', 'Supply', 'Supply boats: keep the others stocked']],
    of: d => d.supBoat ? 'sup' : d.warship === 'FF' || d.warship === 'FFG' ? 'green' : d.warship ? 'blue' : UI.SHOP_BROWN.has(d.key) ? 'brown' : 'green',
  };
  return null;
};
UI.renderShop = function () {
  // only the categories this side's orbats have
  const cats = new Set(G.rosterDefs(G.player).map(d => d.cat));
  if (G.phase === 'deploy') { if (G.freeLeft(G.player, 'rear') > 0) cats.add('LOG'); if (G.freeLeft(G.player, 'aa') > 0) cats.add('AA'); } // the free kit's tabs
  if (!cats.has(UI.shopCat)) UI.shopCat = (CATS.find(([k]) => cats.has(k)) || ['TNK'])[0];
  document.querySelectorAll('#shopTabs button').forEach(b => { b.classList.toggle('on', b.dataset.cat === UI.shopCat); b.style.display = cats.has(b.dataset.cat) ? '' : 'none'; });
  const order = Object.fromEntries(NATIONS.map((n, i) => [n.id, i]));
  const defs = G.rosterDefs(G.player).filter(d => d.cat === UI.shopCat).sort((a, b) => (order[a.nation] ?? 99) - (order[b.nation] ?? 99));
  // units every navy shares (supply boats) have no nation: they carry the force's main one
  const cnt = {}; for (const d of G.rosterDefs(G.player)) if (d.nation) cnt[d.nation] = (cnt[d.nation] || 0) + 1;
  const mainNat = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], natOf = d => d.nation || mainNat;
  const many = new Set(defs.map(natOf)).size > 1 || defs.some(d => !d.nation) && new Set(G.rosterDefs(G.player).map(d => d.nation).filter(Boolean)).size > 1;
  document.querySelector('.shophead .dim').textContent = '— ' + (G.player === 'B' ? 'BLUFOR' : 'REDFOR');
  const aa = G.freeAA(G.player);
  const free = G.phase !== 'deploy' ? '' : [['rear', 'Rear depot', 'LOG'], ['aa', aa && aa.name, 'AA']].filter(([k, n, cat]) => n && cat === UI.shopCat && G.freeLeft(G.player, k) > 0)
    .map(([k, n]) => `<div class="card freec" data-free="${k}" data-key=""><div class="cn"><span class="cnm">${n}</span><span class="cc"><span class="left">×${G.freeLeft(G.player, k)}</span> <span class="price">free</span></span></div><div class="cs">${k === 'rear' ? 'Never runs dry · place in your deployment zone' : 'Starting air defence · place in your deployment zone'}</div></div>`).join('');
  const card = d => {
    const tr = d.transport ? DEFS[d.transport] : null;
    const main = d.battery ? `Battery radar: place it, then its ${d.battery[0][1]} launchers · sees ${(d.airRadar / 1000).toFixed(0)} km` : d.tel && d.samSys ? `${W[d.weapons[0][0]].n} · ${(W[d.weapons[0][0]].rh / 1000).toFixed(0)} km · needs its radar within ${SAM_LINK / 1000} km` : d.weapons.map(w => W[w[0]].n).slice(0, 2).join(', ') || (d.radar ? 'Counter-battery radar' : 'unarmed');
    const left = G.avail(G.player, d.key);
    return `<div class="card${left <= 0 ? ' gone' : ''}" data-key="${d.key}" title="${left <= 0 && G.borrowLeft(G.player, d.key) > 0 ? 'Shift-click to borrow from a neighbouring front at double price' : ''}"><div class="cn"><span class="cnm">${many && natOf(d) && NATION[natOf(d)] ? `<span class="ntag">${NATION[natOf(d)].short}</span>` : ''}${d.name}</span><span class="cc">${left < Infinity ? `<span class="left">×${left}</span> ` : ''}<span class="price">${G.totalCost(d)}</span></span></div>
      <div class="cs">${tr ? '+ ' + tr.name + ' · ' : ''}${main}</div></div>`;
  };
  // aircraft and boats come in collapsible sections (click a header to fold it)
  const sg = UI.shopSections(UI.shopCat);
  if (!sg) document.getElementById('shopList').innerHTML = free + defs.map(card).join('');
  else {
    UI.shopShut = UI.shopShut || new Set();
    let h = free;
    for (const [id, name, tip] of sg.order) {
      const l = defs.filter(d => sg.of(d) === id); if (!l.length) continue;
      const shut = UI.shopShut.has(UI.shopCat + id);
      h += `<div class="shsec${shut ? ' shut' : ''}" data-sec="${UI.shopCat + id}" title="${tip}">${shut ? '▸' : '▾'} ${name} <span class="dim">${l.length}</span></div>` + (shut ? '' : l.map(card).join(''));
    }
    document.getElementById('shopList').innerHTML = h;
  }
  UI.shopAfford();
};
UI.shopAfford = function () {
  if (G.spectate) return;
  const pts = G.sides[G.player].pts;
  document.querySelectorAll('#shopList .card').forEach(c => {
    if (c.dataset.free) return;
    const k = c.dataset.key, left = G.avail(G.player, k);
    c.classList.toggle('poor', G.totalCost(DEFS[k]) > pts); c.classList.toggle('gone', left <= 0);
    const l = c.querySelector('.left'); if (l) l.textContent = '×' + left;
    // sold out: show what borrowing from a neighbouring front costs (shift-click), and how many it can still lend
    const bl = left <= 0 ? G.borrowLeft(G.player, k) : 0, p = c.querySelector('.price');
    c.classList.toggle('borrow', bl > 0);
    if (l && bl > 0) l.textContent = '⇧ +' + bl;
    if (p) p.textContent = bl > 0 ? G.buyCost(DEFS[k], true) : G.totalCost(DEFS[k]);
    if (bl > 0) c.classList.toggle('poor', G.buyCost(DEFS[k], true) > pts);
    c.title = bl > 0 ? `Sold out. Shift-click to borrow from a neighbouring front at double price (${bl} more available)` : '';
  });
};
// the rearm toggle for a weapon of a unit type: does running out of it send the unit back (RTB / to resupply)?
// the rearm threshold button, for one unit or a selection (shows the first unit's setting, or "mixed")
UI.rearmBtn = function (us) {
  const vs = [...new Set(us.map(G.rearmAt))], pl = us.every(u => u.def.plane);
  return `<button data-act="rearmat" title="${pl ? 'Return to base once every RTB weapon is down to this' : 'Go to resupply (with auto-resupply on) once any Rearm weapon is down to this'}; 0% = only when empty. Click to change">${pl ? 'RTB' : 'Rearm'} at: ${vs.length > 1 ? 'mixed' : Math.round(vs[0] * 100) + '%'}</button>`;
};
UI.rtbBtn = function (side, def, i) {
  const m = G.rtbCfg[side] && G.rtbCfg[side][def.key], on = m && m[i] != null ? m[i] : G.rtbDefault(def, i), lbl = def.plane ? 'RTB' : 'Rearm';
  return `<button class="rtbt${on ? ' on' : ''}" data-rtb="${def.key}|${i}" title="${def.plane ? (on ? 'Returns to base once this and every other RTB weapon is empty' : 'Can run out of this without returning to base') : (on ? 'Goes to resupply when this runs low' : 'Can run low or empty on this without going to resupply')} — click to change (all ${def.name}s)">${lbl}: ${on ? 'On' : 'Off'}</button>`;
};
// why a plane can't be bought: no base it may use (land planes never use carriers; carrier planes use a carrier, or an airfield if there is none)
UI.noBaseMsg = function (d) {
  const any = A.fields(G.player).length;
  if (d.navy) return 'Place a carrier first (or an airfield): carrier aircraft are bought onto its deck';
  return any ? 'Land-based aircraft need an airfield: carriers take only carrier aircraft. Place an airfield in your rear area first' : 'Place an airfield first: planes are bought onto it';
};
UI.weaponRow = function (w, ammo, max, tog) {
  // range text in the colour of the weapon's ring on the map
  const ring = t => w.k === 'SMOKE' ? t : `<span style="color:${R.ringCol(w)}" title="${R.ringKind(w)} range ring">${t}</span>`;
  const rng = w.ind ? `${ring((w.rg / 1000).toFixed(1) + ' km ind.')} · ${w.sal ? `salvo of ${w.sal}` : `${Math.round(60 / w.rt)}/min, then ${(60 / w.rs).toFixed(1).replace('.0', '')}/min`}` : [w.rg ? ring(w.rg + ' m') : '', w.rh ? `<span class="aa" title="anti-air range ring (dashed)">${w.rh} m AA</span>` : ''].filter(Boolean).join(' / ');
  const r2 = v => +(+(v || 0)).toFixed(2);
  const stat = w.k === 'SMOKE' ? 'smoke' : w.k === 'AA' ? `dmg ${r2(w.he)}` : `AP ${r2(w.ap)} · HE ${r2(w.he)}`;
  const am = ammo != null ? `<span class="${ammo === 0 ? 'bad' : ammo < max * 0.25 ? 'warn' : ''}">${ammo}/${max}</span>` : w.am;
  return `<tr><td>${w.n}</td><td>${rng}</td><td>${stat}</td><td>${am}</td>${tog != null ? `<td>${tog}</td>` : ''}</tr>`;
};
UI.defHTML = function (d) {
  const a = d.armor;
  let h = `<b>${d.name}</b> <span class="dim">${d.nation ? NATION[d.nation].name + ' · ' : ''}${CATS.find(c => c[0] === d.cat)[1]} · ${G.totalCost(d)} pts</span><br>`;
  h += `<span class="dim">Armor F/S/R/T</span> ${a.join('/')} · <span class="dim">Optics</span> ${(OPTICS_NAME[d.optics] || (d.optics / 1000).toFixed(1) + ' km')} · <span class="dim">Stealth</span> ${d.stealth} · <span class="dim">Speed</span> ${d.speed} km/h<br>`;
  if (d.cmd) h += '<span class="good">Command unit — captures zones</span><br>';
  if (d.radar) h += `<span class="good">Counter-battery radar (${d.radar / 1000} km): locates enemy guns and mortars when they fire, while stationary. Turn on Counter-battery (Z) on your artillery to answer automatically.</span><br>`;
  if (d.supply) h += `<span class="good">Supply: ${d.supply}</span><br>`;
  if (d.amph || d.type === 'inf') h += `<span class="dim">${d.amph ? 'Amphibious — ' : ''}can cross rivers (${Math.round(d.swim / 60)} min to prepare at the bank)</span><br>`;
  h += '<table>' + d.weapons.map(([k, am]) => UI.weaponRow(W[k], null, am != null ? am : W[k].am)).join('') + '</table>';
  if (d.transport) h += '<div class="dim" style="margin-top:4px">Transport:</div>' + UI.defHTML(DEFS[d.transport]).replace(/<b>/, '<b style="font-weight:600">');
  return h;
};

// ---- selection panel ----
UI.renderPanel = function () {
  const el = document.getElementById('selpanel');
  const sel = UI.liveSel();
  const u = sel.length === 1 ? sel[0] : (!sel.length && UI.inspect && UI.inspect.alive ? UI.inspect : null);
  if (!sel.length && !u) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  if (u) {
    const d = u.def, own = u.side === G.player;
    const hpT = d.type === 'inf' ? `${Math.ceil(u.hp)}/${d.hp} men` : `${u.hp.toFixed(1)}/${d.hp}`;
    const K = u.kills || { units: {}, rifles: 0 }, nK = Object.values(K.units).reduce((a, b) => a + b, 0);
    let h = `<div class="ph"><b class="${u.side === 'B' ? 'side-b' : 'side-r'}">${G.uname(u)}</b> <span class="dim">${CATS.find(c => c[0] === d.cat)?.[1] || 'Transport'}</span>`;
    if (u.weapons.length) h += ` <button data-act="kills" class="kbtn${UI.showKills ? ' on' : ''}" title="What this unit has destroyed">kills ${nK}${K.rifles ? ` · ${K.rifles} rifles` : ''} ${UI.showKills ? '▴' : '▾'}</button>`;
    if (own) {
      let b = '';
      if (d.depotKit) b += '<button data-act="depot" class="primary">Establish depot (K)</button>';
      if (d.depot) b += `<button data-act="heliok" class="${u.noHeli ? '' : 'on'}" title="Whether helicopters land and rearm at this depot">Helicopters: ${u.noHeli ? 'Not here' : 'Rearm here'}</button>`;
      if (L.isTruck(u)) b += `<button data-act="autolog" class="${u.autoLog ? 'on' : ''}">Auto supply runs: ${u.autoLog ? 'On' : 'Off'}</button>` + (L.isBoat(u) ? '' : `<button data-act="logmode" title="Depots: carries supply from the rear depots to the forward depots. Units: runs ammo out to units short of it, loading at the nearest depot">Runs to: ${L.logMode(u) === 'units' ? 'Units' : 'Depots'}</button>`);
      else if (d.plane) b += (A.fields(u.side, d).length > 1 ? `<button data-act="base" title="Which airfield or carrier this plane flies from: click for the next one. It switches the next time it lands">Base: ${A.baseName(u.pl.base && u.pl.base.alive ? u.pl.base : A.field(u) || A.fields(u.side, d)[0])} ▸</button>` : '') + `<button data-act="cas" class="${u.pl.cas ? 'on' : ''}" title="Strike any spotted enemy, keeping clear of known AA (dashed red rings)">Auto CAS: ${u.pl.cas ? 'On' : 'Off'}</button>`;
      else if (!d.static && u.weapons.length) b += `<button data-act="autosup" class="${u.autoSup ? 'on' : ''}">Auto-resupply: ${u.autoSup ? 'On' : 'Off'}</button>`;
      if (!d.static && !L.isTruck(u) && u.weapons.some(s => s.max > 0)) b += UI.rearmBtn([u]);
      if (G.hasRadar && (G.hasRadarOrAc ? G.hasRadarOrAc(u) : G.hasRadar(u))) b += `<button data-act="emcon" class="${u.emcon ? '' : 'on'}" title="EMCON: switch the radar off so enemy signals intelligence can't fix it and anti-radiation missiles can't home on it — it then sees (and guides) nothing">Radar: ${u.emcon ? 'Off (EMCON)' : 'Emitting'}</button>`;
      if (u.bridges > 0) b += '<button data-act="bridge" class="primary">Lay bridge (O)</button>';
      if (UI.isArty(u)) b += `<button data-act="cb" class="${u.cbFire ? 'on' : ''}">Counter-battery (Z): ${u.cbFire ? 'On' : 'Off'}</button>`;
      if (UI.isArty(u)) b += `<button data-act="autoarty" class="${u.autoArty ? 'on' : ''}">Auto fire (J): ${u.autoArty ? 'On' : 'Off'}</button>`;
      if (!d.static) b += `<button data-act="stance">${['Fire at will', 'Return fire', 'Hold fire'][u.stance]}</button>${u.passenger ? '<button data-act="unload">Unload (U)</button>' : ''}<button data-act="stop">Stop</button>`;
      h += `<span class="btns">${b}</span>`;
    }
    h += `</div><div class="row"><span class="dim">HP</span> ${hpT} &nbsp; ${d.depot || d.airfield || d.static && !d.weapons.length ? '' : `<span class="dim">Morale</span> <span class="${u.supp > 70 ? 'bad' : u.supp > 40 ? 'warn' : ''}">${u.state()} (${Math.round(u.supp)})</span> &nbsp; `}<span class="dim">Armor</span> ${d.armor.join('/')} &nbsp; <span class="dim">Optics</span> <span class="optring" title="spotting range — the faint dotted white ring">${(OPTICS_NAME[d.optics] || (d.optics / 1000).toFixed(1) + ' km')} (${d.optics} m)</span> &nbsp; <span class="dim">Terrain</span> ${T.groundName(u.x, u.y)}, ${Math.round(T.heightAt(u.x, u.y))} m</div>`;
    if (d.supply) h += `<div class="row good">Supply remaining: ${Math.round(u.supply)}/${d.supply}${d.depot ? (u.rear ? ` (rear depot: +${L.DEPOT_REGEN}/s from behind the lines; rearms and repairs within 200 m)` : ` (forward depot: no refill of its own, only what supply trucks bring up from a rear depot; rearms and repairs within 200 m)`) : ''}</div>`;
    if (d.depot) h += u.sab > 0 ? `<div class="row bad">Being sabotaged: ${Math.round(u.sab / L.SAB_T * 100)}% — drive off the enemy infantry within ${L.SAB_R} m</div>` : `<div class="row dim">Rifles can't hurt it: it takes explosives, shelling, or ${L.SAB_T} s of enemy infantry in among the crates</div>`;
    if (own && typeof FUEL !== 'undefined' && FUEL.range(u.def)) { const f = FUEL.get(u); h += `<div class="row"><span class="dim">Fuel</span> <span class="${f <= 0 ? 'bad' : f < FUEL.LOW ? 'warn' : ''}">${f <= 0 ? 'empty: refuel at a truck or depot' : Math.round(f * 100) + '%'}</span> <span class="dim">(${FUEL.range(u.def)} km)</span></div>`; }
    if (own && u.weapons.length) { const af = L.ammoFrac(u); h += `<div class="row"><span class="dim">Ammo</span> <span class="${af < L.LOW ? 'bad' : af < 0.6 ? 'warn' : ''}">${Math.round(af * 100)}%</span>${u.orders[0] && u.orders[0].t === 'resupply' ? ' <span class="warn">— heading to depot</span>' : ''}${u.orders[0] && u.orders[0].t === 'logi' ? (u.orders[0].refill ? ' <span class="dim">— refilling at depot</span>' : ` <span class="dim">— supplying ${u.orders[0].target.def.name}</span>`) : ''}</div>`; }
    if (u.orders[0] && u.orders[0].t === 'depot') h += `<div class="row warn">Setting up depot… ${Math.ceil(L.DEPOT_SETUP - u.orders[0].t0)} s</div>`;
    if (u.crossT != null) h += `<div class="row warn">Preparing to cross the river… ${Math.ceil(u.crossT)} s</div>`;
    else if (u.crossing) h += '<div class="row warn">Crossing the river</div>';
    if (d.cmd) h += '<div class="row good">Command unit — stand inside a zone to capture it</div>';
    if (d.radar) h += `<div class="row ${u.speedNow > 0.5 ? 'warn' : 'good'}">Counter-battery radar, ${d.radar / 1000} km — ${u.speedNow > 0.5 ? 'moving: radar off' : `tracking ${G.located[u.side].filter(e => G.time - e.t < 60).length} enemy batteries`}. Must be stationary.</div>`;
    if (d.plane && own) h += A.rows(u);
    else if (d.balloon && own) h += A.balloonRows(u);
    else if (u.isHeli && own) h += u.alt < 1 ? `<div class="row warn">Landed — rearming (a full reload takes ${G.HELI_RELOAD} s); give any order to take off</div>`
      : u.alt < 40 ? `<div class="row warn">${u.supNear && !u.orders.length ? 'Landing' : 'Taking off'} — cannot fire below 40 m</div>`
      : `<div class="row dim">Idle within 200 m of a supply unit or depot, it lands to rearm (${G.HELI_RELOAD} s for a full load) and can't fire while down</div>`;
    h += '<table>' + u.weapons.map((s, i) => UI.weaponRow(s.w, s.ammo, s.max, own && !d.static && s.max > 0 ? UI.rtbBtn(u.side, d, i) : null)).join('') + '</table>';
    if (G.cmText && (d.flares || d.chaff)) h += `<div class="row" title="Decoys: flares spoof heat-seeking missiles, chaff radar-guided ones. One goes out for each missile fired at it; they refill on its base (helicopters when they rearm)">${G.cmText(u)}</div>`;
    // rear-area air defence: restocked from behind, not by trucks
    if (own && typeof FUEL !== 'undefined' && FUEL.rearAA(u)) {
      const nx = u.weapons.map(s => [s, FUEL.rearNext(s)]).filter(e => e[1] != null);
      h += `<div class="row"><span class="dim">Rear-area restock</span> ${nx.length ? nx.map(([s, t]) => `${s.w.n}: next round in ${t >= 60 ? Math.floor(t / 60) + ' min ' + (t % 60) + ' s' : t + ' s'} <span class="dim">(1 every ${Math.round(FUEL.rearPer(s))} s)</span>`).join(' · ') : '<span class="dim">fully stocked</span>'}</div>`;
    }
    if (UI.showKills && u.weapons.length) {
      const rows = Object.entries(K.units).map(([k, n]) => [DEFS[k], n]).sort((a, b) => b[0].cost - a[0].cost);
      h += `<div class="killlist">${K.rifles ? `<div><span>Rifles (infantry killed)</span><span>${K.rifles}</span></div>` : ''}${K.crew ? `<div><span>Crew (vehicle casualties)</span><span>${K.crew}</span></div>` : ''}${rows.map(([df, n]) => `<div><span>${df.name}</span><span>${n}</span></div>`).join('')}${!rows.length && !K.rifles ? '<div class="dim">Nothing destroyed yet</div>' : ''}</div>`;
    }
    if (u.passenger) {
      const p = u.passenger;
      h += `<div class="row"><span class="dim">Carrying:</span> ${p.def.name} (${Math.ceil(p.hp)} men)</div>`;
    }
    el.innerHTML = h;
  } else {
    const groups = new Map();
    for (const s of sel) groups.set(s.def.name, (groups.get(s.def.name) || 0) + 1);
    const sups = sel.filter(x => !L.isTruck(x) && !x.def.static && !x.def.plane && x.weapons.length), planes = sel.filter(x => x.def.plane), allOn = sups.length && sups.every(x => x.autoSup);
    const avgAmmo = sel.reduce((a, x) => a + L.ammoFrac(x), 0) / sel.length;
    // a selected group is named as one: "Group 3 · 7 units" (or the groups and loose units, if several)
    const gids = [...new Set(sel.map(x => x.grp || 0))], whole = id => id && G.units.every(x => !x.alive || x.grp !== id || sel.includes(x));
    const title = gids.length === 1 && whole(gids[0]) ? `Group ${gids[0]} · ${sel.length} units` : gids.every(whole) ? `Groups ${gids.sort((a, b) => a - b).join(', ')} · ${sel.length} units`
      : gids.some(whole) ? `Group${gids.filter(whole).length > 1 ? 's' : ''} ${gids.filter(whole).sort((a, b) => a - b).join(', ')} + ${sel.filter(x => !whole(x.grp)).length} more · ${sel.length} units` : `${sel.length} units selected`;
    const rearmers = sel.filter(x => x.side === G.player && !x.def.static && !L.isTruck(x) && x.weapons.some(w => w.max > 0));
    let h = `<div class="ph"><b>${title}</b> <span class="dim">ammo ${Math.round(avgAmmo * 100)}%</span><span class="btns">${rearmers.length ? UI.rearmBtn(rearmers) : ''}${planes.length ? `<button data-act="cas" class="${planes.every(x => x.pl.cas) ? 'on' : ''}">Auto CAS: ${planes.every(x => x.pl.cas) ? 'On' : 'Off'}</button>` : ''}${sups.length ? `<button data-act="autosup" class="${allOn ? 'on' : ''}">Auto-resupply: ${allOn ? 'On' : 'Off'}</button>` : ''}${sel.some(L.isTruck) ? (() => { const on = sel.filter(L.isTruck).every(x => x.autoLog); const tr = sel.filter(x => L.isTruck(x) && !L.isBoat(x)), un = tr.length && tr.every(x => L.logMode(x) === 'units'); return `<button data-act="autolog" class="${on ? 'on' : ''}">Auto supply runs: ${on ? 'On' : 'Off'}</button>` + (tr.length ? `<button data-act="logmode">Runs to: ${un ? 'Units' : 'Depots'}</button>` : ''); })() : ''}${sel.some(UI.isArty) ? `<button data-act="cb" class="${sel.filter(UI.isArty).every(x => x.cbFire) ? 'on' : ''}">Counter-battery (Z)</button>` : ''}${sel.some(UI.isArty) ? `<button data-act="autoarty" class="${sel.filter(UI.isArty).every(x => x.autoArty) ? 'on' : ''}">Auto fire (J)</button>` : ''}<button data-act="stance">Cycle stance</button><button data-act="unload">Unload all</button><button data-act="stop">Stop</button></span></div><div class="grid">`;
    for (const [n, c] of groups) h += `<span class="chip pick" data-chip="${n.replace(/"/g, '&quot;')}" title="Click: remove from the selection · Ctrl+click: select only these">${c}× ${n}</span>`;
    h += '</div>';
    // each unit type's weapons with their rearm toggles: folded up when the selection mixes types, open when it's all one type
    {
      UI.openGrp = UI.openGrp || new Set(); UI.shutGrp = UI.shutGrp || new Set();
      const types = new Map(); for (const x of sel) if (x.side === G.player && x.weapons.length && !x.def.static && !types.has(x.def.key)) types.set(x.def.key, x);
      for (const [k, x] of types) {
        const open = types.size === 1 ? !UI.shutGrp.has(k) : UI.openGrp.has(k), am = sel.filter(y => y.def.key === k);
        h += `<div class="wgh${open ? ' open' : ''}" data-wgrp="${k}" data-one="${types.size === 1 ? 1 : ''}">${open ? '▾' : '▸'} ${x.def.name} <span class="dim">×${am.length} · ammo ${Math.round(am.reduce((a, y) => a + L.ammoFrac(y), 0) / am.length * 100)}%${['flares', 'chaff'].filter(c => x.def[c]).map(c => ` · ${c} ${am.reduce((a, y) => a + Math.floor(G.cmGet(y, c)), 0)}/${x.def[c] * am.length}`).join('')}</span></div>`;
        if (open) h += '<table class="wgt">' + x.weapons.map((s, i) => { const tot = am.reduce((a, y) => a + y.weapons[i].ammo, 0), mx = am.reduce((a, y) => a + y.weapons[i].max, 0); return UI.weaponRow(s.w, tot, mx, s.max > 0 ? UI.rtbBtn(x.side, x.def, i) : ''); }).join('') + '</table>';
      }
    }
    el.innerHTML = h;
  }
};
UI.onPanel = function (e) {
  // a unit type in the multi-selection: click drops it from the selection, Ctrl+click keeps only it
  const ch = e.target.closest('[data-chip]');
  if (ch) { e.preventDefault(); const n = ch.dataset.chip; UI.sel = UI.sel.filter(u => (u.def.name === n) === !!(e.ctrlKey || UI.keys.control)); return; }
  const wg = e.target.closest('[data-wgrp]');
  if (wg) { e.preventDefault(); UI.openGrp = UI.openGrp || new Set(); UI.shutGrp = UI.shutGrp || new Set(); const k = wg.dataset.wgrp, set = wg.dataset.one ? UI.shutGrp : UI.openGrp; if (set.has(k)) set.delete(k); else set.add(k); UI.panelT = 0; UI.renderPanel(); return; }
  const rb = e.target.closest('[data-rtb]');
  if (rb) { e.preventDefault(); const [k, i] = rb.dataset.rtb.split('|'), d = DEFS[k], m = G.rtbCfg[G.player][k], cur = m && m[+i] != null ? m[+i] : G.rtbDefault(d, +i); G.setRtb(G.player, k, +i, !cur); UI.panelT = 0; UI.renderPanel(); return; }
  const b = e.target.closest('button'); if (!b) return;
  e.preventDefault();
  const sel = UI.liveSel();
  if (b.dataset.act === 'stance') UI.cycleStance(sel);
  if (b.dataset.act === 'unload') UI.unload(sel);
  if (b.dataset.act === 'stop') for (const u of sel) { if (!u.routed) { u.orders = []; u.path = null; } }
  if (b.dataset.act === 'depot') L.establish(sel);
  if (b.dataset.act === 'autosup') UI.toggleAutoSup(sel);
  if (b.dataset.act === 'cas') A.setCAS(sel);
  if (b.dataset.act === 'base') A.cycleBase(sel);
  if (b.dataset.act === 'emcon') G.toggleEmcon(sel);
  if (b.dataset.act === 'rearmat') G.cycleRearm(sel);
  if (b.dataset.act === 'autoarty') UI.toggleAutoArty(sel);
  if (b.dataset.act === 'cb') UI.toggleCB(sel);
  if (b.dataset.act === 'bridge') UI.bridgeMode(sel);
  if (b.dataset.act === 'heliok') { const deps = sel.filter(u => u.def.depot), v = !deps[0].noHeli; for (const u of deps) u.noHeli = v; G.msg(v ? 'Helicopters will not rearm at this depot' : 'Helicopters may rearm at this depot'); }
  if (b.dataset.act === 'kills') { UI.showKills = !UI.showKills; UI.renderPanel(); return; }
  if (b.dataset.act === 'logmode') { const tr = sel.filter(x => L.isTruck(x) && !L.isBoat(x)), v = tr.every(x => L.logMode(x) === 'units') ? 'depot' : 'units'; for (const u of tr) { u.logMode = v; if (u.orders[0] && u.orders[0].t === 'logi') { u.orders = []; u.path = null; } } G.msg('Supply runs to ' + (v === 'units' ? 'units' : 'depots')); }
  if (b.dataset.act === 'autolog') { const v = !sel.filter(L.isTruck).every(x => x.autoLog); for (const u of sel) if (L.isTruck(u)) { u.autoLog = v; if (!v && u.orders[0] && u.orders[0].t === 'logi') { u.orders = []; u.path = null; } } G.msg('Auto supply runs ' + (v ? 'on' : 'off')); }
  UI.panelT = 0;
};
// bridge laying: the span runs from near the vehicle out through the cursor
UI.BRIDGE_REACH = 300;
UI.bridger = sel => sel.find(u => u.bridges > 0 && !(u.orders[0] && u.orders[0].t === 'bridge'));
UI.bridgeMode = function (sel) {
  if (!UI.bridger(sel)) { G.msg(sel.some(u => u.def.bridge) ? 'This vehicle has already laid its bridge' : 'Select a bridge layer to lay a bridge'); return; }
  UI.mode = 'bridge'; G.msg('Click where the bridge should go (within 300 m): it runs from the vehicle out through the cursor');
};
UI.bridgeAt = function (sel, wx, wy) {
  const u = UI.bridger(sel); if (!u) return null;
  // bridges lie along the terrain grid, horizontal or vertical, snapped to whole cells: whichever way crosses the
  // water more directly (the least water to span) at the cursor; on dry ground, the way the cursor points from the vehicle
  const C = T.CELL, half = T.BRIDGE_L / 2;
  const at = a => G.bridgeSnap(wx, wy, a);
  const wet = a => { const p = at(a); let n = 0; for (let t = -half + C / 2; t < half; t += C) if (T.wetAt(p.x + (a === 0 ? t : 0), p.y + (a === 0 ? 0 : t))) n++; return n; };
  const wh = wet(0), wv = wet(Math.PI / 2);
  const ang = wh && wv ? (wh <= wv ? 0 : Math.PI / 2) : wh ? 0 : wv ? Math.PI / 2 : (Math.abs(wx - u.x) >= Math.abs(wy - u.y) ? 0 : Math.PI / 2);
  const p = at(ang), d = U.dist(u.x, u.y, p.x, p.y);
  const ok = d <= UI.BRIDGE_REACH && p.x > half && p.y > half && p.x < T.WX - half && p.y < T.WY - half;
  return { u, x: p.x, y: p.y, ang, ok };
};
UI.isArty = u => u.weapons.some(s => s.w.ind && s.w.k !== 'SMOKE');
UI.toggleAutoArty = function (sel) {
  const a = sel.filter(UI.isArty);
  if (!a.length) { G.msg('No selected unit has indirect fire'); return; }
  const v = !a.every(u => u.autoArty);
  for (const u of a) { u.autoArty = v; if (!v && u.orders[0] && u.orders[0].auto) { u.orders = []; } }
  G.msg(`Artillery auto fire ${v ? 'on — idle guns engage visible targets in range' : 'off'} (${a.length})`);
};
UI.toggleCB = function (sel) {
  const a = sel.filter(UI.isArty);
  if (!a.length) { G.msg('No selected unit has indirect fire'); return; }
  const v = !a.every(u => u.cbFire);
  for (const u of a) u.cbFire = v;
  const radar = G.units.some(r => r.alive && r.side === G.player && r.def.radar);
  G.msg(`Counter-battery fire ${v ? 'on — guns answer enemy artillery your radar locates, before any other fire mission' + (radar ? '' : ' (you have no counter-battery radar yet)') : 'off'} (${a.length})`);
};
UI.toggleAutoSup = function (sel) {
  const s = sel.filter(u => !L.isTruck(u) && !u.def.static && !u.def.plane && u.weapons.length);
  if (!s.length) return;
  const v = !s.every(u => u.autoSup);
  for (const u of s) u.autoSup = v;
  G.msg(`Auto-resupply ${v ? 'on' : 'off'} (${s.length} unit${s.length > 1 ? 's' : ''})` + (v && !L.depots(G.player).length ? ' — you have no supply depot yet' : ''));
};
UI.cycleStance = sel => { if (!sel.length) return; const n = (sel[0].stance + 1) % 3; for (const u of sel) u.stance = n; G.msg('Stance: ' + ['Fire at will', 'Return fire only', 'Hold fire'][n]); };
UI.unload = sel => { for (const u of sel) { const p = G.unload(u); if (p) u.orders = u.orders.filter(o => o.t !== 'move' || true); } };

// ---- mouse ----
UI.unitAt = function (mx, my) {
  const s = R.iconSize(), w = s * 1.5;
  let best = null, bd = 1e9;
  const groups = UI.collapsedGroups(), hidden = new Set();
  for (const g of groups) {
    for (const u of g.members) hidden.add(u);
    const [sx, sy] = R.w2s(g.x, g.y);
    if (Math.abs(mx - sx) <= w / 2 + 5 && Math.abs(my - sy) <= s / 2 + 5) {
      const d = Math.hypot(mx - sx, my - sy);
      if (d < bd) { bd = d; best = g.lead; }
    }
  }
  for (const u of G.units) {
    if (!u.alive || u.mountedIn || hidden.has(u)) continue;
    if (u.side !== G.player && !u.visible[G.player]) continue;
    let [sx, sy] = R.w2s(u.x, u.y);
    if (u.isHeli) sy -= s * 1.1;
    if (Math.abs(mx - sx) <= w / 2 + 2 && Math.abs(my - sy) <= s / 2 + 2) {
      const d = Math.hypot(mx - sx, my - sy);
      if (d < bd) { bd = d; best = u; }
    }
  }
  return best;
};
UI.onDown = function (e) {
  if (UI.keys.alt) UI.altOther = true; // Alt+click is not a tap
  const m = UI.mouse; m.x = e.clientX; m.y = e.clientY;
  if (e.button === 1 && UI.line) { e.preventDefault(); UI.line.flip = !UI.line.flip; UI.line.drag = true; return; } // middle mouse while drawing a formation: turn it round
  if (e.button === 1) { e.preventDefault(); UI.mid = { x: e.clientX, y: e.clientY, cx: G.cam.x, cy: G.cam.y }; return; }
  // right-drag with nothing selected: a ruler, a straight line showing its length and bearing
  if (e.button === 2 && !UI.liveSel().length && !UI.mode && !UI.placing) { const [wx, wy] = R.s2w(e.clientX, e.clientY); UI.ruler = { wx, wy }; return; }
  if (e.button === 2) { UI.startLine(e, 'normal'); return; }
  if (e.button !== 0) return;
  if (UI.mode === 'attack' || UI.mode === 'fast' || UI.mode === 'reverse') { UI.startLine(e, UI.mode); return; }
  if (UI.mode === 'area') { const [wx, wy] = R.s2w(e.clientX, e.clientY); UI.area = { wx, wy }; return; } // press = 250 m area, drag = set its radius
  if (UI.mode) { UI.modeClick(e.clientX, e.clientY, e.shiftKey); return; }
  m.down = true; m.bx = e.clientX; m.by = e.clientY; m.drag = false;
};
UI.onMove = function (e) {
  const m = UI.mouse; m.x = e.clientX; m.y = e.clientY;
  [m.wx, m.wy] = R.s2w(m.x, m.y);
  if (UI.mid) { G.cam.x = UI.mid.cx - (e.clientX - UI.mid.x) / G.cam.z; G.cam.y = UI.mid.cy - (e.clientY - UI.mid.y) / G.cam.z; }
  if (m.down && Math.hypot(m.x - m.bx, m.y - m.by) > 5) m.drag = true;
  if (UI.line && Math.hypot(m.x - UI.line.sx, m.y - UI.line.sy) > 12) UI.line.drag = true;
  // Ctrl while drawing an order: the formation stays where it is and the mouse turns which way it faces
  if (UI.line && (e.ctrlKey || UI.keys.control) && !UI.line.aim) { if (UI.line.drag) { const [ax, ay] = R.s2w(UI.line.ex, UI.line.ey); UI.line.aim = { x1: ax, y1: ay }; } else UI.line.aim = { x1: UI.line.wx, y1: UI.line.wy, point: true }; }
  if (UI.line && !UI.line.aim) { UI.line.ex = m.x; UI.line.ey = m.y; }
};
// the facing the mouse sets in Ctrl mode: from the middle of the formation (or the point) toward the cursor
UI.aimFace = function (l) {
  const sh = UI.lineShape || 0, cx = sh >= 3 || l.aim.point ? l.wx : (l.wx + l.aim.x1) / 2, cy = sh >= 3 || l.aim.point ? l.wy : (l.wy + l.aim.y1) / 2;
  const [mx, my] = R.s2w(UI.mouse.x, UI.mouse.y);
  return Math.hypot(mx - cx, my - cy) * G.cam.z < 8 ? null : Math.atan2(my - cy, mx - cx);
};
// press = order at a point; press and drag = form a line along the drag
UI.startLine = function (e, mode) {
  if (mode === 'normal' && UI.mode) { UI.rightClick(e); return; }
  const sel = UI.liveSel();
  const t = UI.unitAt(e.clientX, e.clientY);
  // clicking a unit (attack target, transport to board) never starts a line
  if (!sel.length || t) { if (mode === 'normal') UI.rightClick(e); else UI.modeClick(e.clientX, e.clientY, e.shiftKey); return; }
  const [wx, wy] = R.s2w(e.clientX, e.clientY);
  UI.line = { sx: e.clientX, sy: e.clientY, ex: e.clientX, ey: e.clientY, wx, wy, mode, button: e.button, drag: false, seed: 1 + Math.floor(Math.random() * 1e9) };
  if (e.ctrlKey || UI.keys.control) UI.line.aim = { x1: wx, y1: wy, point: true }; // Ctrl from the start: go to this point, drag to face
};
UI.endLine = function (e) {
  const l = UI.line; UI.line = null;
  if (!l.drag) {
    const ev = { clientX: l.sx, clientY: l.sy, shiftKey: e.shiftKey };
    if (l.mode === 'normal') UI.rightClick(ev); else UI.modeClick(l.sx, l.sy, e.shiftKey);
    return;
  }
  if (l.aim) {
    const f = UI.aimFace(l);
    if (l.aim.point) { // a plain order to the point, then everyone faces the way the drag went
      const ev = { clientX: l.sx, clientY: l.sy, shiftKey: e.shiftKey };
      if (l.mode === 'normal') UI.rightClick(ev); else UI.modeClick(l.sx, l.sy, e.shiftKey);
      if (f != null) for (const u of UI.liveSel()) {
        const o = u.orders[u.orders.length - 1];
        if (o && o.t === 'move') { o.face = f; if (u.orders.length === 1) u.faceDir = f; }
        else if (G.phase === 'deploy' && !u.orders.length) u.heading = f;
      }
    } else G.issueLine(UI.liveSel(), l.wx, l.wy, l.aim.x1, l.aim.y1, l.mode, e.shiftKey, UI.lineShape || 0, l.seed, l.flip, f);
    if (l.mode !== 'normal' && !e.shiftKey) UI.mode = null;
    return;
  }
  const [wx, wy] = R.s2w(e.clientX, e.clientY);
  G.issueLine(UI.liveSel(), l.wx, l.wy, wx, wy, l.mode, e.shiftKey, UI.lineShape || 0, l.seed, l.flip);
  if (l.mode !== 'normal' && !e.shiftKey) UI.mode = null;
};
UI.areaR = a => { const [x, y] = R.s2w(UI.mouse.x, UI.mouse.y), d = Math.hypot(x - a.wx, y - a.wy); return d * G.cam.z < 12 ? 250 : U.clamp(d, 60, 2000); };
UI.onUp = function (e) {
  const m = UI.mouse;
  if (e.button === 1) { UI.mid = null; return; }
  if (UI.ruler && e.button === 2) { UI.ruler = null; return; }
  if (UI.line && e.button === UI.line.button) { UI.endLine(e); return; }
  if (UI.area && e.button === 0) {
    const a = UI.area; UI.area = null;
    G.issueArea(UI.liveSel(), a.wx, a.wy, UI.areaR(a), e.shiftKey);
    G.fx({ k: 'ping', x: a.wx, y: a.wy, life: 0.8, col: '#ff5a3a' });
    if (!e.shiftKey) UI.mode = null;
    return;
  }
  if (e.button !== 0 || !m.down) return;
  m.down = false;
  if (m.drag) {
    m.drag = false;
    const x0 = Math.min(m.bx, m.x), x1 = Math.max(m.bx, m.x), y0 = Math.min(m.by, m.y), y1 = Math.max(m.by, m.y);
    const inBox = (x, y) => { const [sx, sy] = R.w2s(x, y); return sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1; };
    const groups = UI.collapsedGroups(), hidden = new Set();
    let picked = [];
    for (const g of groups) { for (const u of g.members) hidden.add(u); if (inBox(g.x, g.y)) picked = picked.concat(g.members); }
    picked = picked.concat(G.units.filter(u => u.alive && !u.mountedIn && u.side === G.player && !hidden.has(u) && inBox(u.x, u.y)));
    UI.sel = e.shiftKey ? [...new Set(UI.sel.concat(picked))] : picked;
    UI.inspect = null;
  } else UI.clickSelect(m.x, m.y, e.shiftKey);
  UI.panelT = 0;
};
UI.clickSelect = function (mx, my, shift) {
  const u = UI.unitAt(mx, my);
  const now = performance.now();
  const dbl = u && now - UI.lastClick < 320 && UI.lastClickUnit === u;
  UI.lastClick = now; UI.lastClickUnit = u;
  if (u && u.side === G.player) {
    if (dbl) {
      UI.sel = G.units.filter(x => {
        if (!x.alive || x.mountedIn || x.side !== G.player || x.def !== u.def) return false;
        const [sx, sy] = R.w2s(x.x, x.y);
        return sx >= 0 && sy >= 0 && sx <= R.W && sy <= R.H;
      });
    } else {
      // collapsed group: the click selects the whole group (which opens it);
      // open group: the click selects just that unit, so it can be moved on its own
      const open = u.grp && UI.groupOpen(u.grp);
      const pick = open ? [u] : UI.expandGroups([u]);
      if (shift) UI.sel = UI.sel.includes(u) ? UI.sel.filter(x => !pick.includes(x)) : [...new Set(UI.sel.concat(pick))];
      else UI.sel = pick;
    }
    UI.inspect = null;
  } else if (u) { UI.inspect = u; if (!shift) UI.sel = []; }
  else if (!shift) { UI.sel = []; UI.inspect = null; }
};
UI.rightClick = function (e) {
  if (UI.mode) { UI.mode = null; UI.placing = null; UI.borrow = false; return; }
  const sel = UI.liveSel(); if (!sel.length) return;
  const [wx, wy] = R.s2w(e.clientX, e.clientY);
  const t = UI.unitAt(e.clientX, e.clientY);
  if (G.phase === 'battle' && t && t.side !== G.player) { G.order(sel, { t: 'attack', target: t }, e.shiftKey); return; }
  // engineers on the ruins of one of our depots: rebuild it (everyone else selected just moves there)
  const ruin = !t && G.ruins.find(r => r.side === G.player && U.dist(r.x, r.y, wx, wy) < Math.max(30, 14 / G.cam.z));
  const engOf = u => L.canRepair(u) ? u : L.canRepair(u.passenger) ? u.passenger : null;
  if (ruin && sel.some(engOf)) {
    const eng = sel.map(engOf).filter(Boolean), rest = sel.filter(u => !engOf(u));
    L.repairOrder(eng, ruin, e.shiftKey);
    if (rest.length) G.issueMove(rest, wx, wy, 'normal', e.shiftKey);
    G.msg(`${eng.length > 1 ? eng.length + ' units' : eng[0].def.name}: rebuilding the depot` + (eng.some(u => !u.def.eng) ? ' (no engineers in your orbats: infantry do it at half speed)' : ''));
    return;
  }
  if (t && t.side === G.player && t.def.cat === 'TRN' && !t.passenger) {
    const inf = sel.find(u => u.isInf);
    if (inf) {
      if (G.phase === 'deploy') { t.passenger = inf; inf.mountedIn = t; UI.deselect(inf); return; }
      G.order([inf], { t: 'board', target: t }, e.shiftKey);
      const rest = sel.filter(u => u !== inf);
      if (rest.length) G.issueMove(rest, wx, wy, 'normal', e.shiftKey);
      return;
    }
  }
  // right-click a group (its icon or any member) with ungrouped units selected: they join it
  if (t && t.side === G.player && t.grp) {
    const add = sel.filter(u => !u.grp && u.side === G.player);
    if (add.length) {
      for (const u of add) u.grp = t.grp;
      // and they go to the group: to its formation spot (where its icon is), or to its other members if it has none
      const others = G.units.filter(u => u.alive && u.grp === t.grp && !add.includes(u)), sp = G.grpSpot[t.grp];
      const gx = sp ? sp.x : others.reduce((a, u) => a + u.x, 0) / others.length, gy = sp ? sp.y : others.reduce((a, u) => a + u.y, 0) / others.length;
      G.issueMove(add, gx, gy, 'normal', e.shiftKey);
      UI.inheritGroup(add, others);
      const n = others.length + add.length;
      G.msg(`Added ${add.length} unit${add.length > 1 ? 's' : ''} to the group (${n} units now)${G.phase === 'deploy' ? '' : ': moving to join it'}`);
      return;
    }
  }
  G.issueMove(sel, wx, wy, 'normal', e.shiftKey);
};
// the unit type being placed (free kit included: 'free:rear' is a depot, 'free:aa' the side's cheapest air defence)
UI.placingDef = () => { const k = String(UI.placing || ''); return k === 'free:rear' ? DEFS.b_depot : k === 'free:aa' ? G.freeAA(G.player) : DEFS[k]; };
UI.modeClick = function (mx, my, shift) {
  const [wx, wy] = R.s2w(mx, my);
  const m = UI.mode;
  if (m === 'place' && String(UI.placing).startsWith('free:')) {
    const k = UI.placing.slice(5), pd = k === 'rear' ? DEFS.b_depot : G.freeAA(G.player);
    if (!G.inDeploy(G.player, wx, wy, pd)) { G.msg('Place it inside your deployment zone'); return; }
    if (!G.placeOK(pd, wx, wy)) { G.msg('Too steep: place it on gentler ground'); return; }
    G.placeFree(G.player, k, wx, wy);
    if (!shift || G.freeLeft(G.player, k) <= 0) { UI.mode = null; UI.placing = null; }
    UI.renderShop();
    return;
  }
  if (m === 'place') {
    const pd = DEFS[UI.placing];
    if (pd.plane && !A.fields(G.player, pd).length) { G.msg(UI.noBaseMsg(pd)); return; }
    if (pd.airfield && !G.inDeploy(G.player, wx, wy, pd)) { G.msg('Place the airfield on land in your rear area (the dotted zone, which reaches off the map)'); return; }
    if (pd.tel && pd.samSys && !G.samRadarNear(G.player, pd, wx, wy)) { G.msg(`Launchers go within ${SAM_LINK / 1000} km of their battery's radar: place a ${pd.name.replace(/^.*\(|\)$/g, '')} radar first (its circle shows where)`); return; }
    if (!pd.plane && !G.inDeploy(G.player, wx, wy, pd)) { G.msg(pd.type === 'boat' && G.inDeploy(G.player, wx, wy) ? 'Boats go on the water' : pd.type === 'boat' ? 'Place boats on water inside your deployment zone' : 'Place units inside your deployment zone'); return; }
    if (!pd.plane && !G.placeOK(DEFS[UI.placing], wx, wy)) { G.msg(T.steepAt(wx, wy) >= 2 ? 'Cliffs: nothing can stand there' : 'Too steep for vehicles: place it on gentler ground'); return; }
    const k = UI.placing, bw = !!UI.borrow;
    const nu = G.buy(k, G.player, wx, wy, bw);
    if (!nu) G.msg(bw ? (G.borrowLeft(G.player, k) <= 0 ? 'The neighbouring fronts have none left to lend' : G.sides[G.player].pts < G.buyCost(pd, true) ? 'Not enough points' : 'Can\'t be placed there') : G.avail(G.player, k) <= 0 ? 'None left in your orbat' : G.sides[G.player].pts < G.buyCost(pd) ? 'Not enough points' : pd.plane && !A.fields(G.player, pd).length ? UI.noBaseMsg(pd) : 'Can\'t be placed there');
    else if (bw) G.msg(`${pd.name} borrowed from a neighbouring front for ${nu.paid} pts`);
    UI.shopAfford();
    // a battery radar set down: carry straight on to placing its launchers, one click each
    if (nu && pd.battery) {
      const [lk, n] = pd.battery[0];
      if (G.avail(G.player, lk) > 0 && G.sides[G.player].pts >= G.buyCost(DEFS[lk])) { UI.placing = lk; UI.borrow = false; UI.batteryLeft = Math.min(n, G.avail(G.player, lk)); G.msg(`Now place its launchers (${UI.batteryLeft}) within ${SAM_LINK / 1000} km of the radar`); return; }
    }
    if (nu && pd.tel && UI.batteryLeft > 1) { UI.batteryLeft--; if (G.avail(G.player, k) > 0 && G.sides[G.player].pts >= G.buyCost(pd)) return; }
    UI.batteryLeft = 0;
    const more = bw ? G.borrowLeft(G.player, k) > 0 : G.avail(G.player, k) > 0;
    if (!shift || G.sides[G.player].pts < G.buyCost(pd, bw) || !more) { UI.mode = null; UI.placing = null; UI.borrow = false; }
    return;
  }
  const sel = UI.liveSel();
  if (!sel.length) { UI.mode = null; return; }
  if (m === 'bridge') {
    const b = UI.bridgeAt(sel, wx, wy);
    if (!b) { UI.mode = null; return; }
    if (!b.ok) { G.msg('Too far: place the bridge within 300 m of the vehicle'); return; }
    if (G.phase === 'deploy') { G.msg('Bridges can be laid once the battle starts'); return; }
    G.order([b.u], { t: 'bridge', x: b.x, y: b.y, ang: b.ang }, shift);
    UI.mode = null;
    return;
  }
  if (m === 'attack') {
    const t = UI.unitAt(mx, my);
    if (t && t.side !== G.player) G.order(sel, { t: 'attack', target: t }, shift);
    else G.issueMove(sel, wx, wy, 'attack', shift);
  } else if (m === 'fast' || m === 'reverse') G.issueMove(sel, wx, wy, m, shift);
  else if (m === 'fire' || m === 'smoke') {
    const smoke = m === 'smoke';
    const arty = sel.filter(u => u.weapons.some(s => G.forMission(u, s, smoke)));
    if (!arty.length) G.msg(smoke ? 'No selected unit can fire smoke' : 'No selected unit has indirect fire');
    else {
      // fired onto a seen enemy (within 60 m of the click): the mission tracks it and leads it (see doWeapons)
      const tg = smoke ? null : G.units.filter(e => e.alive && !e.mountedIn && !e.airborne && e.side !== G.player && e.visible[G.player] && U.dist(e.x, e.y, wx, wy) < Math.max(60, 14 / G.cam.z)).sort((a, b) => U.dist(a.x, a.y, wx, wy) - U.dist(b.x, b.y, wx, wy))[0];
      G.order(arty, { t: 'fire', x: wx, y: wy, smoke, tg: tg || null }, shift); G.fx({ k: 'ping', x: wx, y: wy, life: 0.8, col: '#ffaa33' }); }
  }
  if (!shift) UI.mode = null;
};
UI.onWheel = function (e) {
  e.preventDefault();
  // while dragging an order: scroll through formation shapes (kept for the next drag)
  if (UI.line) {
    const n = G.SHAPES.length; UI.lineShape = ((UI.lineShape || 0) + (e.deltaY > 0 ? 1 : n - 1)) % n; UI.line.drag = true;
    return;
  }
  const [wx, wy] = R.s2w(e.clientX, e.clientY);
  const minZ = Math.min(R.W / (T.WX + 2 * A.M), R.H / (T.WY + 2 * A.M)) * 0.8;
  G.cam.z = U.clamp(G.cam.z * Math.pow(1.0015, -e.deltaY), minZ, 4);
  G.cam.x = wx - (e.clientX - R.W / 2) / G.cam.z;
  G.cam.y = wy - (e.clientY - R.H / 2) / G.cam.z;
};
UI.onMini = function (e, order) {
  const r = UI.mm.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * T.WX, y = (e.clientY - r.top) / r.height * T.WY;
  if (order) { const sel = UI.liveSel(); if (sel.length) G.issueMove(sel, x, y, 'normal', e.shiftKey); return; }
  G.cam.x = x; G.cam.y = y;
};

// ---- keyboard ----
UI.onKey = function (e) {
  if (KEYS.capture(e)) return; // rebinding a key in the controls screen
  const k = e.key.toLowerCase();
  if (e.target.tagName === 'INPUT') return;
  if (UI.helpOpen()) { if (k === 'escape' || KEYS.is('help', k)) { e.preventDefault(); UI.toggleHelp(false); } return; }
  if (typeof ORBUI !== 'undefined' && ORBUI.isOpen()) { if (e.key === 'Escape') ORBUI.close(); return; }
  if (MENU.pauseOpen()) { if (e.key === 'Escape') MENU.closePause(); return; }
  UI.keys[k] = true;
  // Alt: hold to show grouped units, tap to toggle that view on/off (preventDefault keeps Electron's menu bar from taking focus)
  if (k === 'alt') { e.preventDefault(); if (!e.repeat) { UI.altDown = performance.now(); UI.altOther = false; } return; }
  if (k === 'tab') { e.preventDefault(); UI.countsT = 0; return; } // hold Tab: unit counts for both sides (see UI.drawCounts)
  if (UI.keys.alt) UI.altOther = true;
  const sel = UI.liveSel(), act = KEYS.act(k) || (k === 'backspace' ? 'sell' : null);
  if (act === 'pause') { e.preventDefault(); if (G.phase === 'battle') G.paused = !G.paused; return; }
  if ((act === 'slower' || act === 'faster') && !e.ctrlKey) {
    G.speedIdx = U.clamp(G.speedIdx + (act === 'faster' ? 1 : -1), 0, G.SPEEDS.length - 1); G.paused = false;
    G.msg(`Speed ${G.speed()}×`);
    return;
  }
  if (act === 'help' || k === '?') { e.preventDefault(); UI.toggleHelp(); return; }
  if (k === 'escape') {
    if (UI.mode) { UI.mode = null; UI.placing = null; UI.borrow = false; }
    else if (UI.sel.length || UI.inspect) { UI.sel = []; UI.inspect = null; }
    else MENU.openPause();
    return;
  }
  if (act === 'los') { if (sel.length) UI.losTool = true; else if (!UI.cursorLos) { UI.cursorLos = true; UI.cl = null; } return; }
  if (act === 'cursorLos') { if (!UI.cursorLos) { UI.cursorLos = true; UI.cl = null; } return; }
  if (act === 'viewshed') { UI.viewshed = !UI.viewshed; UI.vs = null; UI.vsT = 0; return; }
  if (act === 'heights') { UI.heightMode = !UI.heightMode; G.msg(UI.heightMode ? `Terrain height map: on (${KEYS.name(KEYS.map.heights)})` : 'Terrain height map: off'); return; }
  if (k === '+' || k === '=') { G.speedIdx = Math.min(G.SPEEDS.length - 1, G.speedIdx + 1); return; }
  if (k === '-' || k === '_') { G.speedIdx = Math.max(0, G.speedIdx - 1); return; }
  if (act === 'center' && sel.length) { UI.centerOn(sel); return; }
  if (act === 'sell' && G.phase === 'deploy') { for (const u of sel) G.sell(u); UI.sel = []; return; }
  if (!sel.length || !act) return;
  const modes = { attack: 'attack', fast: 'fast', area: 'area', reverse: 'reverse', fire: 'fire', smoke: 'smoke' };
  if (modes[act]) UI.mode = modes[act];
  else if (act === 'unload') UI.unload(sel);
  else if (act === 'stance') UI.cycleStance(sel);
  else if (act === 'stop') { for (const u of sel) if (!u.routed) { u.orders = []; u.path = null; } }
  else if (act === 'board') UI.autoBoard(sel);
  else if (act === 'group') UI.toggleGroup(sel);
  else if (act === 'depot') L.establish(sel);
  else if (act === 'autoSup') UI.toggleAutoSup(sel);
  else if (act === 'autoArty') UI.toggleAutoArty(sel);
  else if (act === 'cb') UI.toggleCB(sel);
  else if (act === 'bridge') UI.bridgeMode(sel);
};
UI.autoBoard = function (sel) {
  const taken = new Set();
  for (const u of sel) {
    if (!u.isInf) continue;
    let best = null, bd = 400;
    for (const t of G.units) {
      if (!t.alive || t.side !== G.player || t.def.cat !== 'TRN' || t.passenger || taken.has(t)) continue;
      const d = U.dist(u.x, u.y, t.x, t.y);
      if (d < bd) { bd = d; best = t; }
    }
    if (best) {
      taken.add(best);
      if (G.phase === 'deploy') { best.passenger = u; u.mountedIn = best; UI.deselect(u); }
      else G.order([u], { t: 'board', target: best }, false);
    }
  }
};
UI.centerOn = function (units) {
  let x = 0, y = 0; for (const u of units) { x += u.x; y += u.y; }
  G.cam.x = x / units.length; G.cam.y = y / units.length;
};
UI.helpOpen = () => document.getElementById('help').style.display === 'block';
UI.toggleHelp = function (force) {
  const h = document.getElementById('help');
  const show = force != null ? force : h.style.display !== 'block';
  if (show) { KEYS.listen = null; KEYS.build(); } else KEYS.listen = null;
  h.style.display = show ? 'block' : 'none';
};

// ---- per-frame ----
UI.computeViewshed = function (u) {
  const CS = 50, N = T.WX / CS, NY = T.WY / CS;
  if (!UI.vsCanvas) { UI.vsCanvas = document.createElement('canvas'); UI.vsCanvas.width = N; UI.vsCanvas.height = NY; }
  const ctx = UI.vsCanvas.getContext('2d'), img = ctx.createImageData(N, NY), d = img.data;
  const eye = u.eyeH(), r = u.def.optics;
  for (let j = 0; j < NY; j++) for (let i = 0; i < N; i++) {
    const cx = (i + 0.5) * CS, cy = (j + 0.5) * CS, dd = Math.hypot(cx - u.x, cy - u.y);
    let a;
    if (dd > r) a = 190;
    else { const t = LOS.ray(u.x, u.y, eye, cx, cy, T.heightAt(cx, cy) + 2.5, G.smokes, 15); a = t >= 1 ? 0 : 140; }
    const o = (j * N + i) * 4; d[o] = 5; d[o + 1] = 8; d[o + 2] = 20; d[o + 3] = a;
  }
  ctx.putImageData(img, 0, 0);
  UI.vs = { cv: UI.vsCanvas, uid: u.id, x: u.x, y: u.y, t: performance.now() };
};
// ---- cursor LoS: viewshed from the mouse + range rings of the player's direct-fire weapons ----
UI.orbatRings = function () {
  const tally = new Map();
  const add = w => { if (!w.rg || w.ind) return; const t = tally.get(w.n) || { n: w.n, rg: w.rg, c: 0 }; t.c++; tally.set(w.n, t); };
  for (const u of G.units) {
    if (!u.alive || u.side !== G.player) continue;
    for (const s of u.weapons) add(s.w);
  }
  UI.ringsFromShop = !tally.size;
  if (!tally.size) { // nothing deployed yet: use the most common weapons in this side's shop
    for (const d of G.rosterDefs(G.player)) for (const [wk] of d.weapons) if (W[wk]) add(W[wk]);
  }
  const ws = [...tally.values()].sort((a, b) => a.rg - b.rg);
  const rings = [];
  for (const w of ws) {
    const last = rings[rings.length - 1];
    if (last && w.rg - last.min <= 60) { last.rg = Math.max(last.rg, w.rg); last.c += w.c; last.ws.push(w); }
    else rings.push({ rg: w.rg, min: w.rg, c: w.c, ws: [w] });
  }
  // keep the most common ranges (max 6), always keeping the longest
  let keep = rings.slice().sort((a, b) => b.c - a.c).slice(0, 6);
  if (rings.length && !keep.includes(rings[rings.length - 1])) keep[keep.length - 1] = rings[rings.length - 1];
  keep.sort((a, b) => a.rg - b.rg);
  for (const r of keep) {
    r.ws.sort((a, b) => b.c - a.c);
    r.label = `${r.rg} m · ` + r.ws.slice(0, 2).map(w => w.n).join(', ') + (r.ws.length > 2 ? ` +${r.ws.length - 2}` : '');
  }
  if (!keep.length) return [{ rg: 2000, label: '2000 m' }];
  return keep;
};
UI.computeCursorLos = function (ox, oy) {
  const rings = UI.orbatRings();
  const R = Math.min(4200, rings[rings.length - 1].rg + 150);
  const NA = 540, ST = 10, NS = Math.ceil(R / ST);
  const vis = new Uint8Array(NA * NS); // 1 visible, 0 blocked, 2 off-map
  const eye = T.heightAt(ox, oy) + 3, TGT = 2.5;
  const smokes = G.smokes.map(s => ({ x: s.x, y: s.y, r2: s.r * s.r, top: T.heightAt(s.x, s.y) + LOS.SMOKE_H }));
  for (let a = 0; a < NA; a++) {
    const ang = a / NA * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
    let maxS = -Infinity, fd = 0, td = 0;
    for (let i = 1; i < NS; i++) {
      const d = i * ST, x = ox + ca * d, y = oy + sa * d;
      const off = x < 0 || y < 0 || x >= T.WX || y >= T.WY;
      if (off && (!G.ext || !A.box || x < A.box.x0 || y < A.box.y0 || x >= A.box.x1 || y >= A.box.y1)) { vis.fill(2, a * NS + i, a * NS + NS); break; }
      const g = T.heightAt(x, y);
      if ((g + TGT - eye) / d >= maxS) vis[a * NS + i] = 1;
      let oh = g;
      const ty = T.coverAt(x, y);
      // canopy only counts toward depth where it rises above the current horizon:
      // sight lines to anything still visible further out pass over lower treetops
      if (ty === T.FOREST) { if ((g + LOS.FOREST_H - eye) / d >= maxS) fd += ST; if (fd > LOS.FOREST_DEPTH) oh = g + LOS.FOREST_H; }
      else if (ty === T.TOWN) { if ((g + LOS.TOWN_H - eye) / d >= maxS) td += ST; if (td > LOS.TOWN_DEPTH) oh = g + LOS.TOWN_H; }
      for (const s of smokes) if ((x - s.x) ** 2 + (y - s.y) ** 2 < s.r2) oh = Math.max(oh, s.top);
      const sl = (oh - eye) / d; if (sl > maxS) maxS = sl;
    }
  }
  // rasterise the polar result into a 20 m grid canvas around the cursor
  const CS = 20, N = Math.ceil(2 * R / CS);
  if (!UI.clCanvas) UI.clCanvas = document.createElement('canvas');
  const cv = UI.clCanvas; if (cv.width !== N) { cv.width = cv.height = N; }
  const ctx = cv.getContext('2d'), img = ctx.createImageData(N, N), px = img.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dx = (i + 0.5) * CS - R, dy = (j + 0.5) * CS - R, dd = Math.hypot(dx, dy);
    if (dd > R) continue;
    let a = Math.round((Math.atan2(dy, dx) / (Math.PI * 2)) * NA); a = ((a % NA) + NA) % NA;
    const si = Math.min(NS - 1, Math.round(dd / ST));
    const v = si === 0 ? 1 : vis[a * NS + si];
    const o = (j * N + i) * 4;
    if (v === 1) { px[o] = 120; px[o + 1] = 255; px[o + 2] = 120; px[o + 3] = 38; }
    else if (v === 0) { px[o] = 60; px[o + 1] = 0; px[o + 2] = 8; px[o + 3] = 165; }
  }
  ctx.putImageData(img, 0, 0);
  UI.cl = { x: ox, y: oy, R, cv, ground: T.coverAt(ox, oy), rings, vis, NA, NS, ST, t: performance.now(), nUnits: G.units.length };
};
// hold Tab: how many units each side has, by kind. The enemy's are only those you have spotted (in the last 90 s)
UI.COUNT_NAMES = { LOG: 'Logistics', INF: 'Infantry', SUP: 'Support / AT', TNK: 'Armor', REC: 'Recon', AA: 'Air defence', ART: 'Artillery', HEL: 'Helicopters', AIR: 'Aircraft', NAV: 'Naval', TRN: 'Transport' };
// intelligence on the enemy: a confidence drawn at random for each battle. Estimates per kind of unit carry a fixed
// error for the battle (wide at low confidence: double the real number, a third of it, or units that aren't there)
// plus a little fresh noise every 20 s; they never fall below what is actually in sight
UI.intel = function () {
  if (!G.intel) G.intel = { conf: 0.15 + Math.random() * 0.8, bias: {}, ghost: {}, est: null, t: -1e9 };
  return G.intel;
};
UI.estimates = function (s, me, seen) {
  const I = UI.intel(), e = 1 - I.conf;
  if (I.est && G.time - I.t < 20) { for (const k in seen) I.est[k] = Math.max(I.est[k] || 0, seen[k]); return I.est; }
  const real = {};
  for (const u of G.units) if (u.alive && u.side === s && !u.def.static) real[u.def.cat] = (real[u.def.cat] || 0) + 1;
  const cats = new Set(Object.keys(real).concat((G.rosterDefs ? G.rosterDefs(s) : []).map(d => d.cat)));
  const est = {};
  for (const k of cats) {
    if (I.bias[k] == null) { I.bias[k] = (Math.random() * 2 - 1) * e * 1.4 + (Math.random() < e * 0.4 ? e : 0); I.ghost[k] = Math.random() < e * 0.5 ? 1 + Math.floor(Math.random() * 4 * e) : 0; }
    const r = real[k] || 0, f = Math.max(0.15, 1 + I.bias[k] + (Math.random() * 2 - 1) * e * 0.3);
    est[k] = Math.max(seen[k] || 0, r ? Math.round(r * f) : (G.phase === 'battle' ? I.ghost[k] : 0));
  }
  I.est = est; I.t = G.time;
  return est;
};
UI.drawCounts = function (dt) {
  const el = UI.countsEl; if (!el) return;
  const on = UI.keys.tab && G.phase !== 'menu' && G.units && G.units.length >= 0;
  el.style.display = on ? 'flex' : 'none';
  if (!on || (UI.countsT -= dt) > 0) return;
  UI.countsT = 0.25;
  const me = G.spectate ? null : G.player, col = s => {
    const c = {}; let n = 0;
    for (const u of G.units) {
      if (!u.alive || u.side !== s || u.def.static) continue;
      if (me && s !== me && !u.visible[me] && !(u.known && u.known[me]) && !(u.lastSeen && u.lastSeen[me] && G.time - u.lastSeen[me].t < 90)) continue;
      c[u.def.cat] = (c[u.def.cat] || 0) + 1; n++;
    }
    const enemy = me && s !== me, est = enemy ? UI.estimates(s, me, c) : null;
    const show = est || c, keys = CATS.map(([k]) => k).concat(Object.keys(show).filter(k => !CATS.some(([x]) => x === k)));
    const rows = keys.filter(k => show[k]).map(k => `<div><b>${est ? '~' : ''}${show[k]}</b> ${UI.COUNT_NAMES[k] || k}${est && c[k] ? ` <span class="dim">(${c[k]} seen)</span>` : ''}</div>`).join('') || '<div class="dim">none</div>';
    const total = est ? Object.values(est).reduce((a, b) => a + b, 0) : n;
    const name = s === 'B' ? 'BLUFOR' : 'REDFOR', tag = enemy ? ' <span class="dim">estimated</span>' : me ? ' <span class="dim">yours</span>' : '';
    const intel = enemy ? `<div class="cint dim">Intelligence confidence ${Math.round(UI.intel().conf * 100)}%</div>` : '';
    return `<div class="ccol ${s === 'B' ? 'side-b' : 'side-r'}"><div class="chd">${name}${tag} · ${est ? '~' : ''}${total}</div>${rows}${intel}</div>`;
  };
  el.innerHTML = col('B') + col('R');
};
UI.update = function (dt) {
  UI.drawCounts(dt);
  // camera pan
  const sp = 900 / G.cam.z * dt, k = UI.keys, m = UI.mouse;
  let dx = 0, dy = 0;
  const typing = document.activeElement && document.activeElement.tagName === 'INPUT';
  const kb = id => k[KEYS.map[id]] && !typing && !UI.helpOpen();
  if (k['arrowleft'] || kb('panLeft')) dx -= 1; if (k['arrowright'] || kb('panRight')) dx += 1;
  if (k['arrowup'] || kb('panUp')) dy -= 1; if (k['arrowdown'] || kb('panDown')) dy += 1;
  if (m.inside && document.hasFocus() && !UI.mid) {
    if (m.x >= R.W - 4) dx += 1; if (m.y <= 2) dy -= 1; if (m.y >= R.H - 3) dy += 1;
  }
  const cb = G.ext ? A.box : { x0: 0, y0: 0, x1: T.WX, y1: T.WY };
  G.cam.x = U.clamp(G.cam.x + dx * sp, cb.x0, cb.x1); G.cam.y = U.clamp(G.cam.y + dy * sp, cb.y0, cb.y1);
  [m.wx, m.wy] = R.s2w(m.x, m.y);
  // cursor LoS (hold Q)
  if (UI.cursorLos && m.inside) {
    const cl = UI.cl, now = performance.now();
    if (!cl || (now - cl.t > 60 && (U.dist(cl.x, cl.y, m.wx, m.wy) > 6 || cl.nUnits !== G.units.length)) || (G.smokes.length && now - cl.t > 500))
      UI.computeCursorLos(U.clamp(m.wx, cb.x0 + 1, cb.x1 - 1), U.clamp(m.wy, cb.y0 + 1, cb.y1 - 1)); // the rear areas too, when the battle has them
  }
  // viewshed
  if (UI.viewshed) {
    const u = UI.liveSel()[0];
    if (!u) UI.vs = null;
    else if (!UI.vs || UI.vs.uid !== u.id || (performance.now() - UI.vs.t > 700 && (U.dist(u.x, u.y, UI.vs.x, UI.vs.y) > 15 || G.smokes.length))) UI.computeViewshed(u);
  }
  UI.panelT -= dt;
  if (UI.panelT <= 0) { UI.panelT = 0.2; UI.renderPanel(); UI.renderTop(); }
  UI.shopT -= dt;
  if (UI.shopT <= 0) { UI.shopT = 0.5; UI.shopAfford(); }
  // hint
  const hint = document.getElementById('cmdhint');
  let txt = UI.mode === 'place' && UI.borrow ? 'PLACE BORROWED UNIT (double price, from a neighbouring front): click inside your deployment zone (Shift = keep placing, right-click = cancel)' : UI.mode ? MODE_HINT[UI.mode] : G.phase === 'deploy' ? 'DEPLOYMENT — buy units and place them in the blue zone. Right-click inside the zone repositions; right-click outside it, or Shift+right-click, plans moves for when the battle starts (E/F/R/T work too, X clears). Press START BATTLE when ready.' : G.paused ? 'PAUSED (Space)' : '';
  if (UI.losTool) txt = 'LINE-OF-SIGHT TOOL — from selected unit to cursor';
  if (UI.cursorLos) {
    txt = 'LINE OF SIGHT FROM CURSOR — green = visible, red = hidden by hills, trees or towns; rings = your weapon ranges (bright where visible)' + (UI.ringsFromShop ? ' — no units yet, so rings show common ranges from your shop' : '');
    const gt = UI.cl && UI.cl.ground;
    if (gt === T.FOREST) txt = 'CURSOR IS INSIDE WOODS — a unit here only sees about 70 m through the trees. Move the cursor to the treeline or open ground.';
    else if (gt === T.TOWN) txt = 'CURSOR IS INSIDE A TOWN — a unit here only sees about 45 m through the buildings. Move the cursor to the edge of town.';
  }
  hint.textContent = txt; hint.style.display = txt ? 'block' : 'none';
  // log
  const now = performance.now();
  document.getElementById('log').innerHTML = G.msgs.filter(x => now - x.t < 9000)
    .map(x => `<div class="${x.side === 'B' ? 'side-b' : x.side === 'R' ? 'side-r' : ''}" style="opacity:${U.clamp(1 - (now - x.t - 7000) / 2000, 0, 1)}">${x.text}</div>`).join('');
};
UI.renderTop = function () {
  const b = G.sides.B, r = G.sides.R, me = G.sides[G.player];
  if (G.spectate) { // spectating: both sides' points
    document.getElementById('tPts').innerHTML = `<span class="side-b">${Math.floor(b.pts)}</span> : <span class="side-r">${Math.floor(r.pts)}</span>`;
    document.getElementById('tInc').textContent = 'spectating';
  } else {
    document.getElementById('tPts').textContent = Math.floor(me.pts);
    document.getElementById('tInc').textContent = G.phase === 'battle' ? `+${Math.round(me.income * 10) / 10}/s` : '';
  }
  if (G.mode === 'annihilation') {
    document.getElementById('tScoreLbl').textContent = 'Destroyed';
    document.getElementById('tScoreB').textContent = Math.round(b.killPts);
    document.getElementById('tScoreR').textContent = Math.round(r.killPts);
    const w = G.wipeT && ['B', 'R'].find(s => G.wipeT[s] > 0);
    const oc = G.occT && ['B', 'R'].find(s => G.occT[s] > 0), mm = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const mine = G.occ && G.occ[G.player], conds = mine ? `zones ${mine.zones ? '✓' : '✗'} · enemy depots ${mine.depots ? '✓' : '✗'} · ${Math.min(mine.inZone, G.OCC_N)}/${G.OCC_N} in their zone` : '';
    document.getElementById('tGoal').textContent = w ? `${w === 'B' ? 'BLUFOR' : 'REDFOR'} wiped out in ${G.WIPE - G.wipeT[w]} s` : oc ? `${oc === 'B' ? 'BLUFOR' : 'REDFOR'} wins in ${mm(G.OCC_T - G.occT[oc])}` : conds || 'annihilation';
    document.getElementById('tGoal').title = 'Win by wiping out every enemy unit, or by ALL of: holding every zone, destroying every enemy depot on the map, and keeping 5+ units in the enemy deployment zone for 10 minutes';
  } else if (G.mode === 'conquest') {
    document.getElementById('tScoreLbl').textContent = 'Zones';
    document.getElementById('tScoreB').textContent = T.zones.filter(z => z.owner === 'B').length;
    document.getElementById('tScoreR').textContent = T.zones.filter(z => z.owner === 'R').length;
    document.getElementById('tGoal').textContent = T.zones.length + (G.holdSide ? ` · ${G.spectate ? (G.holdSide === 'B' ? 'BLUFOR wins' : 'REDFOR wins') : G.holdSide === G.player ? 'victory' : 'defeat'} in ${Math.floor((G.HOLD - G.holdT) / 60)}:${String((G.HOLD - G.holdT) % 60).padStart(2, '0')}` : '');
  } else {
    document.getElementById('tScoreB').textContent = b.score;
    document.getElementById('tScoreR').textContent = r.score;
    document.getElementById('tGoal').textContent = G.VICTORY;
  }
  document.getElementById('tTime').textContent = G.phase === 'deploy' ? 'DEPLOY' : (G.TIME_LIMIT === Infinity ? U.fmtTime(G.time) : U.fmtTime(G.TIME_LIMIT - G.time));
  document.getElementById('tKills').textContent = G.spectate ? `BLUFOR lost ${b.lossPts} · REDFOR lost ${r.lossPts}` : `Destroyed ${me.killPts} · Lost ${me.lossPts}`;
  document.getElementById('btnStart').style.display = G.phase === 'deploy' ? '' : 'none';
  document.getElementById('speedBox').style.display = G.phase === 'deploy' ? 'none' : '';
  UI.behindT = G.behind ? 1 : Math.max(0, (UI.behindT || 0) - 0.02);
  document.querySelectorAll('[data-speed]').forEach(x => { const on = +x.dataset.speed === G.speedIdx && !G.paused; x.classList.toggle('on', on); x.classList.toggle('behind', on && UI.behindT > 0); if (x.dataset.t0 == null) x.dataset.t0 = x.title; x.title = on && UI.behindT > 0 ? 'Running slower than this: the battle is too big to simulate at this speed' : x.dataset.t0; });
  document.getElementById('btnPause').classList.toggle('on', G.paused);
};
// after-action report: equipment destroyed / lost by type, infantry casualties as rifles
UI.losses = function (side) {
  const S = G.sides[side], lost = { ...S.lost };
  let rifles = S.rifles;
  // men lost from squads that are still in the fight
  for (const u of G.units) if (u.alive && u.side === side && u.isInf) rifles += Math.max(0, u.def.hp - Math.ceil(Math.max(0, u.hp) - 1e-6));
  const rows = Object.entries(lost).map(([k, n]) => ({ name: DEFS[k].name, cat: DEFS[k].cat, n, cost: DEFS[k].cost * n }))
    .sort((a, b) => CATS.findIndex(c => c[0] === a.cat) - CATS.findIndex(c => c[0] === b.cat) || b.cost - a.cost);
  return { rows, rifles, crew: S.crew, pts: S.lossPts };
};
UI.lossTable = function () {
  const col = (side, title) => {
    const L = UI.losses(side);
    const items = L.rows.map(r => `<tr><td>${r.name}</td><td class="n">${r.n}</td></tr>`).join('');
    return `<div class="lcol"><h3 class="${side === 'B' ? 'side-b' : 'side-r'}">${title}</h3><table>
      <tr class="rifles"><td>Rifles (infantry casualties)</td><td class="n">${L.rifles}</td></tr>
      <tr class="rifles"><td>Crew (vehicle casualties)</td><td class="n">${L.crew}</td></tr>
      ${items || '<tr><td class="dim">No vehicles lost</td><td></td></tr>'}
      <tr class="tot"><td>Total value</td><td class="n">${L.pts} pts</td></tr></table></div>`;
  };
  if (G.spectate) return `<div class="losses">${col('B', 'BLUFOR losses')}${col('R', 'REDFOR losses')}</div>`;
  const me = G.player || 'B', foe = me === 'B' ? 'R' : 'B';
  return `<div class="losses">${col(foe, 'Enemy destroyed')}${col(me, 'Own losses')}</div>`;
};
UI.showEnd = function () {
  const el = document.getElementById('endscreen');
  const w = G.winner;
  const t = w === 'draw' ? 'DRAW' : G.spectate ? (w === 'B' ? 'BLUFOR WINS' : 'REDFOR WINS') : w === G.player ? 'VICTORY' : 'DEFEAT';
  el.innerHTML = `<div class="endbox"><h1 class="${w === 'B' ? 'side-b' : w === 'R' ? 'side-r' : ''}">${t}</h1>
    <p>${G.mode === 'annihilation' ? `Destroyed (points) — BLUFOR ${Math.round(G.sides.B.killPts)} : ${Math.round(G.sides.R.killPts)} REDFOR` : G.mode === 'conquest' ? `Zones held — BLUFOR ${T.zones.filter(z => z.owner === 'B').length} : ${T.zones.filter(z => z.owner === 'R').length} REDFOR` : `Score — BLUFOR ${G.sides.B.score} : ${G.sides.R.score} REDFOR`}</p>
    ${UI.lossTable()}
    <button onclick="MENU.reloadWith(true, true)">New battle (new map)</button>
    <button onclick="MENU.reloadWith(true, false)">Rematch (same map)</button>
    <button onclick="MENU.reloadWith(false, false)">Main menu</button>
    <button onclick="document.getElementById('endscreen').style.display='none'">Look at battlefield</button></div>`;
  el.style.display = 'flex';
};

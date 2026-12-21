'use strict';
// ======================= ORBAT SCREEN =======================
// Browse every orbat (historical, per-nation "all units", your own); copy one or start fresh to make your own.
const ORBUI = { sel: null, era: 'all', q: '', add: { nat: '', era: '', cat: '', q: '' } };
const obEsc = s => U.esc(s);

ORBUI.open = function (id) {
  let el = document.getElementById('orbats');
  if (!el) { el = document.createElement('div'); el.id = 'orbats'; document.body.appendChild(el); ORBUI.build(el); }
  if (id) { ORBUI.sel = id; const o = ORB.get(id); if (o && ORBUI.era !== 'all' && ORBUI.era !== (o.builtin ? o.era : 'custom')) ORBUI.era = 'all'; }
  el.style.display = 'flex';
  ORBUI.render();
};
ORBUI.close = function () {
  document.getElementById('orbats').style.display = 'none';
  document.getElementById('tooltip').style.display = 'none';
  if (typeof MENU !== 'undefined' && document.getElementById('mForB')) MENU.refresh();
};
ORBUI.isOpen = () => { const el = document.getElementById('orbats'); return !!el && el.style.display !== 'none'; };

ORBUI.build = function (el) {
  el.innerHTML = `<div class="orbbox">
    <div class="orbleft">
      <div class="orbhead"><h2>ORBATS</h2><span class="grow"></span><button id="obNew" class="primary">New orbat</button><button id="obBack">Back</button></div>
      <div class="seg" id="obEra"></div>
      <input id="obSearch" type="text" placeholder="Search orbats or nations" spellcheck="false">
      <div id="obList"></div>
    </div>
    <div class="orbright" id="obDetail"></div>
  </div>`;
  const eras = [['all', 'All']].concat(ERAS.map(e => [e.id, e.short]), [['custom', 'Yours']]);
  document.getElementById('obEra').innerHTML = eras.map(([k, n]) => `<button data-era="${k}">${n}</button>`).join('');
  document.getElementById('obBack').onclick = ORBUI.close;
  document.getElementById('obNew').onclick = () => ORBUI.create();
  const q = document.getElementById('obSearch');
  q.addEventListener('input', () => { ORBUI.q = q.value.trim().toLowerCase(); ORBUI.renderList(); });
  el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') ORBUI.close(); });
  el.addEventListener('click', ORBUI.onClick);
  el.addEventListener('change', ORBUI.onChange);
  el.addEventListener('input', ORBUI.onInput);
  // unit tooltips
  el.addEventListener('mousemove', e => {
    const row = e.target.closest('[data-tip]'), tt = document.getElementById('tooltip');
    if (!row) { tt.style.display = 'none'; return; }
    tt.innerHTML = UI.defHTML(DEFS[row.dataset.tip]); tt.style.display = 'block';
    const x = e.clientX + 18 + 380 > innerWidth ? e.clientX - 398 : e.clientX + 18;
    tt.style.left = x + 'px'; tt.style.top = Math.min(innerHeight - tt.offsetHeight - 10, e.clientY - 10) + 'px';
  });
  el.addEventListener('mouseleave', () => { document.getElementById('tooltip').style.display = 'none'; });
};

ORBUI.render = function () { ORBUI.renderList(); ORBUI.renderDetail(); };
ORBUI.title = o => o.auto ? `${NATION[o.nation].name} — all units` : o.name;
ORBUI.renderList = function () {
  document.querySelectorAll('#obEra button').forEach(b => b.classList.toggle('on', b.dataset.era === ORBUI.era));
  const q = ORBUI.q;
  const list = ORB.all().filter(o => {
    if (ORBUI.era === 'custom' ? o.builtin : ORBUI.era !== 'all' && o.era !== ORBUI.era) return false;
    if (!q) return true;
    const n = NATION[o.nation];
    return (o.name + ' ' + (n ? n.name + ' ' + n.short : '') + ' ' + (o.year || '')).toLowerCase().includes(q);
  });
  let h = '';
  const item = o => `<div class="obitem${o.id === ORBUI.sel ? ' on' : ''}" data-pick="${o.id}"><span class="ntag">${NATION[o.nation] ? NATION[o.nation].short : '?'}</span>${obEsc(ORBUI.title(o))}<span class="dim"> ${o.year || ''}</span></div>`;
  const mine = list.filter(o => !o.builtin);
  if (mine.length) h += `<div class="obgrp">Your orbats</div>` + mine.map(item).join('');
  for (const e of ERAS) {
    const hist = list.filter(o => o.builtin && !o.auto && o.era === e.id).sort(ORB.byDate);
    const auto = list.filter(o => o.auto && o.era === e.id);
    if (!hist.length && !auto.length) continue;
    h += `<div class="obgrp">${e.name} <span class="dim">${e.years}</span></div>`;
    for (const [year, nats] of ORB.byYearNation(hist)) {
      h += `<div class="obyear">${year || 'Undated'}</div>`;
      for (const [nat, l] of nats) h += `<div class="obnat">${obEsc(NATION[nat] ? NATION[nat].name : nat)}</div>` + l.map(item).join('');
    }
    if (auto.length) h += `<div class="obsub">All units</div>` + auto.map(item).join('');
  }
  document.getElementById('obList').innerHTML = h || '<div class="dim" style="padding:10px">No orbats match.</div>';
};

ORBUI.inForces = id => typeof MENU !== 'undefined' ? { B: MENU.cfg.fb.includes(id), R: MENU.cfg.fr.includes(id) } : { B: false, R: false };
ORBUI.renderDetail = function () {
  const el = document.getElementById('obDetail'), o = ORBUI.sel && ORB.get(ORBUI.sel);
  if (!o) { el.innerHTML = `<div class="obempty"><h3>Orders of battle</h3><p>Pick an orbat on the left to see what it brings, or make your own with <b>New orbat</b> (or <b>Copy</b> any orbat to change it).</p><p class="dim">In the battle menu, each side fights with one or more orbats. With <b>Unit limits: Orbat counts</b>, every unit can be bought only as many times as its orbat lists.</p></div>`; return; }
  const own = !o.builtin, n = NATION[o.nation], e = ERA[o.era], f = ORBUI.inForces(o.id);
  let h = '<div class="obtop">';
  if (own) {
    h += `<input class="obname" data-f="name" value="${obEsc(o.name)}" maxlength="80" spellcheck="false">
      <div class="obmeta">
        <select data-f="nation">${NATIONS.map(x => `<option value="${x.id}"${x.id === o.nation ? ' selected' : ''}>${obEsc(x.name)}</option>`).join('')}</select>
        <select data-f="era">${ERAS.map(x => `<option value="${x.id}"${x.id === o.era ? ' selected' : ''}>${x.name}</option>`).join('')}</select>
        <input data-f="year" type="number" min="1800" max="2100" value="${o.year || ''}" placeholder="Year">
      </div>
      <textarea data-f="desc" rows="2" maxlength="400" placeholder="Notes">${obEsc(o.desc || '')}</textarea>`;
  } else {
    h += `<h2>${obEsc(ORBUI.title(o))}</h2><div class="obmeta">${n ? obEsc(n.name) : ''} · ${e.name}${o.year ? ' · ' + o.year : ` (${e.years})`}</div>`;
    if (o.desc) h += `<p class="obdesc">${obEsc(o.desc)}</p>`;
  }
  h += `<div class="obstats">${ORB.count(o)} units · deck value ${ORB.value(o).toLocaleString()} pts</div>
    <div class="obbtns">
      <button data-act="useB" class="${f.B ? 'on' : ''}">${f.B ? 'In BLUFOR ✓' : 'Use for BLUFOR'}</button>
      <button data-act="useR" class="${f.R ? 'on' : ''}">${f.R ? 'In REDFOR ✓' : 'Use for REDFOR'}</button>
      <button data-act="copy">Copy</button>${own ? '<button data-act="del" class="danger">Delete</button>' : ''}
    </div></div>`;
  // units by category
  h += '<table class="obtable">';
  for (const [cat, cname] of CATS) {
    const rows = o.units.filter(([k]) => DEFS[k] && DEFS[k].cat === cat);
    if (!rows.length) continue;
    h += `<tr class="obcat"><td colspan="4">${cname}</td><td class="n">${rows.reduce((a, r) => a + r[1], 0)}</td></tr>`;
    for (const [k, cnt] of rows) {
      const d = DEFS[k], tr = d.transport ? DEFS[d.transport] : null;
      const wpn = d.weapons.map(w => W[w[0]].n).slice(0, 2).join(', ') || (d.radar ? 'Counter-battery radar' : d.supply ? `Supply ${d.supply}` : 'unarmed');
      const tag = d.nation !== o.nation && NATION[d.nation] ? `<span class="ntag">${NATION[d.nation].short}</span>` : '';
      h += `<tr data-tip="${k}"><td>${tag}${obEsc(d.name)}${d.era !== o.era ? ` <span class="dim">(${ERA[d.era].short})</span>` : ''}</td><td class="dim">${tr ? obEsc(tr.name) : ''}</td><td class="dim">${obEsc(wpn)}</td><td class="n dim">${G.totalCost(d)}</td>`;
      h += own ? `<td class="n cnt"><button data-dec="${k}">−</button><input data-cnt="${k}" value="${cnt}" maxlength="3"><button data-inc="${k}">+</button><button data-del="${k}" title="Remove">×</button></td></tr>`
        : `<td class="n">×${cnt}</td></tr>`;
    }
  }
  h += '</table>';
  if (!o.units.length) h += '<p class="dim">No units yet: add some below.</p>';
  if (own) h += ORBUI.addPanel(o);
  el.innerHTML = h;
};
// picker for adding units to your own orbat
ORBUI.addPanel = function (o) {
  const a = ORBUI.add, nat = a.nat || o.nation, era = a.era || o.era;
  const have = new Set(o.units.map(u => u[0]));
  const list = UNIT_LIST.filter(d => d.buy && (nat === '*' || d.nation === nat) && (era === '*' || d.era === era) && (!a.cat || d.cat === a.cat)
    && (!a.q || d.name.toLowerCase().includes(a.q))).sort((x, y) => CATS.findIndex(c => c[0] === x.cat) - CATS.findIndex(c => c[0] === y.cat) || x.cost - y.cost);
  let h = `<div class="obadd"><h3>Add units</h3><div class="obmeta">
    <select data-a="nat"><option value="*"${nat === '*' ? ' selected' : ''}>Any nation</option>${NATIONS.map(x => `<option value="${x.id}"${x.id === nat ? ' selected' : ''}>${obEsc(x.name)}</option>`).join('')}</select>
    <select data-a="era"><option value="*"${era === '*' ? ' selected' : ''}>Any era</option>${ERAS.map(x => `<option value="${x.id}"${x.id === era ? ' selected' : ''}>${x.name}</option>`).join('')}</select>
    <select data-a="cat"><option value="">Any type</option>${CATS.map(([k, n]) => `<option value="${k}"${k === a.cat ? ' selected' : ''}>${n}</option>`).join('')}</select>
    <input data-a="q" type="text" placeholder="Search" value="${obEsc(a.q)}" spellcheck="false"></div><table class="obtable">`;
  for (const d of list.slice(0, 200)) {
    h += `<tr data-tip="${d.key}"><td><span class="ntag">${NATION[d.nation] ? NATION[d.nation].short : ''}</span>${obEsc(d.name)} <span class="dim">(${ERA[d.era].short})</span></td><td class="dim">${CATS.find(c => c[0] === d.cat)[1]}</td><td class="n dim">${G.totalCost(d)}</td><td class="n"><button data-add="${d.key}">${have.has(d.key) ? '+1' : 'Add'}</button></td></tr>`;
  }
  if (!list.length) h += '<tr><td class="dim">Nothing matches.</td></tr>';
  return h + '</table></div>';
};

// ---- editing your own orbats ----
ORBUI.mine = () => ORB.custom();
ORBUI.update = function (id, fn, rerender = true) {
  const list = ORB.custom(), o = list.find(x => x.id === id); if (!o) return;
  fn(o); ORB.saveCustom(list);
  if (rerender) ORBUI.render(); else ORBUI.renderList();
};
ORBUI.create = function (from) {
  const list = ORB.custom();
  const o = from ? { id: 'my' + Date.now().toString(36), name: ORBUI.title(from) + ' (copy)', nation: from.nation, era: from.era, year: from.year || null, desc: from.desc || '', units: from.units.map(u => u.slice()) }
    : { id: 'my' + Date.now().toString(36), name: 'New orbat', nation: 'US', era: 'ww2', year: 1944, desc: '', units: [] };
  list.push(o);
  if (!ORB.saveCustom(list)) { alert('Could not save: this browser is not keeping local data.'); return; }
  ORBUI.sel = o.id; ORBUI.era = 'custom'; ORBUI.add = { nat: '', era: '', cat: '', q: '' };
  ORBUI.render();
};
ORBUI.onClick = function (e) {
  const t = e.target.closest('[data-pick],[data-era],[data-act],[data-inc],[data-dec],[data-del],[data-add]');
  if (!t) return;
  const id = ORBUI.sel;
  if (t.dataset.pick) { ORBUI.sel = t.dataset.pick; ORBUI.add = { nat: '', era: '', cat: '', q: '' }; ORBUI.render(); return; }
  if (t.dataset.era) { ORBUI.era = t.dataset.era; ORBUI.renderList(); return; }
  const act = t.dataset.act;
  if (act === 'useB' || act === 'useR') {
    if (typeof MENU === 'undefined') return;
    const k = act === 'useB' ? 'fb' : 'fr', l = MENU.cfg[k];
    MENU.cfg[k] = l.includes(id) ? l.filter(x => x !== id) : l.concat(id);
    ORBUI.renderDetail(); return;
  }
  if (act === 'copy') { ORBUI.create(ORB.get(id)); return; }
  if (act === 'del') {
    const o = ORB.get(id);
    if (!o || !confirm(`Delete "${o.name}"? This cannot be undone.`)) return;
    ORB.saveCustom(ORB.custom().filter(x => x.id !== id));
    if (typeof MENU !== 'undefined') { MENU.cfg.fb = MENU.cfg.fb.filter(x => x !== id); MENU.cfg.fr = MENU.cfg.fr.filter(x => x !== id); }
    ORBUI.sel = null; ORBUI.render(); return;
  }
  const step = (k, dn) => ORBUI.update(id, o => { const u = o.units.find(x => x[0] === k); if (u) u[1] = U.clamp(u[1] + dn, 0, 999); });
  if (t.dataset.inc) step(t.dataset.inc, 1);
  else if (t.dataset.dec) step(t.dataset.dec, -1);
  else if (t.dataset.del) ORBUI.update(id, o => { o.units = o.units.filter(x => x[0] !== t.dataset.del); });
  else if (t.dataset.add) ORBUI.update(id, o => { const u = o.units.find(x => x[0] === t.dataset.add); if (u) u[1]++; else o.units.push([t.dataset.add, ORB.defCount(DEFS[t.dataset.add])]); });
};
ORBUI.onChange = function (e) {
  const t = e.target, id = ORBUI.sel;
  if (t.dataset.f) {
    const f = t.dataset.f;
    ORBUI.update(id, o => { o[f] = f === 'year' ? (parseInt(t.value, 10) || null) : t.value; }, f === 'nation' || f === 'era');
  } else if (t.dataset.cnt) {
    ORBUI.update(id, o => { const u = o.units.find(x => x[0] === t.dataset.cnt); if (u) u[1] = U.clamp(parseInt(t.value, 10) || 0, 0, 999); });
  } else if (t.dataset.a && t.tagName === 'SELECT') { ORBUI.add[t.dataset.a] = t.value; ORBUI.renderDetail(); }
};
ORBUI.onInput = function (e) {
  const t = e.target;
  if (t.dataset.f === 'name') ORBUI.update(ORBUI.sel, o => { o.name = t.value || 'Untitled'; }, false);
  if (t.dataset.a === 'q') {
    ORBUI.add.q = t.value.trim().toLowerCase(); const pos = t.selectionStart;
    ORBUI.renderDetail();
    const ni = document.querySelector('#obDetail input[data-a="q"]'); if (ni) { ni.focus(); ni.setSelectionRange(pos, pos); }
  }
};

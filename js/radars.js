// ---- radars beyond the SAM batteries: ship radars (air and surface search), coastal surveillance radars, and EMCON
// (emissions control: switch a radar off so it can't be located by signals intelligence or homed on by anti-radiation
// missiles, at the price of seeing nothing with it)

// what a unit's radars can do: air search (scanAir), surface search (scanSea), SAM battery radar (airRadar), counter-battery (radar)
G.hasRadar = u => !!(u.def.airRadar || u.def.radar || u.def.scanAir || u.def.scanSea);
// switched on and able to look: alive, not carried, not under EMCON
G.radarOn = u => u.alive && !u.mountedIn && !u.emcon && G.hasRadar(u);
G.emitting = e => G.radarOn(e);

// SAM radars under EMCON guide nothing and see nothing
{
  const sr = G.samRadars;
  G.samRadars = function (side) {
    const k = '_sre' + side;
    if (!G[k] || G[k].t !== G.time) G[k] = { t: G.time, list: sr(side).filter(r => !r.emcon) };
    return G[k].list;
  };
}

// the search radars of a side that are working now (coastal ones only when set up, ship ones under way too)
G.scanRadars = function (side) {
  const k = '_scan' + side;
  if (!G[k] || G[k].t !== G.time) G[k] = { t: G.time, list: G.units.filter(r => r.side === side && (r.def.scanAir || r.def.scanSea) && G.radarOn(r) && (r.def.type === 'boat' || r.speedNow < 0.5)) };
  return G[k].list;
};
// does a search radar of side S see e? aircraft with air search, boats and ships with surface search; it needs a line to them
G.radarSees = function (S, e) {
  const boat = e.def.move === 'boat' || e.def.type === 'boat';
  if (!e.airborne && !boat) return false;
  for (const r of G.scanRadars(S)) {
    const rg = e.airborne ? r.def.scanAir : r.def.scanSea;
    if (!rg) continue;
    const dx = r.x - e.x, dy = r.y - e.y;
    if (dx * dx + dy * dy + (e.airborne ? (e.alt || 0) ** 2 : 0) > rg * rg) continue;
    if (LOS.between(r, e)) return true;
  }
  return false;
};

// the panel button: switch the selected units' radars on or off
G.toggleEmcon = function (sel) {
  const rs = sel.filter(u => u.alive && u.side === G.player && G.hasRadar(u));
  if (!rs.length) return;
  const v = !rs.every(u => u.emcon);
  for (const u of rs) u.emcon = v;
  G.msg(`${rs.length > 1 ? rs.length + ' radars' : rs[0].def.name + ' radar'} ${v ? 'switched off (EMCON): silent, but sees nothing with it' : 'switched on: searching, and can be located'}`, G.player);
};

// ---- ship radars: the US and British fleets of 1944 had air and surface search sets (SK and SG, Type 281 and 271), the
// German and Japanese cruisers a surface set; the post-war fleets search the air far out, the carriers and missile ships
// farthest
{
  const set = (pred, air, sea) => { for (const d of HIST) if (d.warship && pred(d)) { if (air) d.scanAir = air; if (sea) d.scanSea = sea; } };
  set(d => d.era === 'ww2' && (d.nation === 'US' || d.nation === 'UK'), 25000, 15000);
  set(d => d.era === 'ww2' && (d.nation === 'DE' || d.nation === 'JP') && d.warship !== 'DD', 0, 10000);
  set(d => d.era === 'ecw' && d.warship === 'DD', 30000, 22000);
  set(d => d.era === 'ecw' && (d.warship === 'CV' || d.warship === 'DDG'), 45000, 25000);
  set(d => d.era === 'cw' && d.warship === 'DD', 35000, 25000);
  set(d => d.era === 'cw' && (d.warship === 'CV' || d.warship === 'DDG'), 55000, 30000);
}

// ---- coastal surveillance radars: one comes with each Coastal Patrol Flotilla from 1939 on. Surface search only;
// it must stand still to work, and it gives itself away while it radiates
ORB.COAST_RADAR = {
  'ww2-US': ['SCR-582 coastal radar', 16000], 'ww2-UK': ['Chain Home Low station', 18000], 'ww2-DE': ['Seetakt coastal radar', 16000],
  'ww2-IT': ['EC-3 coastal radar', 12000], 'ww2-SU': ['Redut coastal radar', 12000], 'ww2-JP': ['Type 2 coastal radar', 12000],
};
{
  const made = {};
  const radarFor = (era, nation) => {
    const k = era + '-' + nation; if (made[k] !== undefined) return made[k];
    if (era !== 'ww2' && era !== 'ecw' && era !== 'cw') return (made[k] = null);
    const m = ORB.COAST_RADAR[k] || ['Coastal surveillance radar', era === 'cw' ? 30000 : 24000];
    const key = `${era}_${nation.toLowerCase()}_crad`;
    if (!DEFS[key]) H(key, m[0], nation, era, 'REC', era === 'ww2' ? 35 : 50, truck({ speed: era === 'ww2' ? 30 : 60, crew: 4, scanSea: m[1] }));
    return (made[k] = key);
  };
  const support = ORB.support;
  ORB.support = function () {
    if (ORB._radSup) return ORB._sup;
    const out = support.call(this);
    for (const o of out) if (o.kind === 'coast' && !o.units.some(u => DEFS[u[0]] && DEFS[u[0]].scanSea && DEFS[u[0]].type !== 'boat')) {
      const k = radarFor(o.era, o.nation); if (!k) continue;
      o.units.push([k, 1]); o.desc += ` With a ${DEFS[k].name} (sees boats ${(DEFS[k].scanSea / 1000).toFixed(0)} km out while set up; can be switched off to hide).`;
    }
    ORB._radSup = true;
    return out;
  };
}

// ---- range rings for search radars, drawn like the SAM battery radars' (dimmed and marked when switched off)
R.drawScanRings = function (c, u, px, label) {
  const rings = [[u.def.scanAir, R.RADAR_COL, 'air search'], [u.def.scanSea, '#7fd6e0', 'surface search']].filter(r => r[0]);
  c.save();
  for (const [rg, col, nm] of rings) {
    c.strokeStyle = col; c.globalAlpha = u.emcon ? 0.3 : 0.8; c.lineWidth = 1.6 * px; c.setLineDash([14 * px, 6 * px, 3 * px, 6 * px]);
    c.beginPath(); c.arc(u.x, u.y, rg, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    if (label) {
      c.globalAlpha = 0.95; c.font = `${11 * px}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.fillStyle = col;
      c.fillText(`${nm} ${(rg / 1000).toFixed(0)} km${u.emcon ? ' — OFF (EMCON)' : nm === 'air search' ? ' (aircraft, where it has a line to them)' : ' (boats and ships)'}`, u.x, u.y - rg - 6 * px);
    }
  }
  c.restore();
};
{
  const rings = R.drawRadarRings;
  R.drawRadarRings = function (c, u, px, label) {
    if (!u.emcon) return rings(c, u, px, label);
    c.save(); c.globalAlpha = 0.35; rings(c, u, px, false); c.restore();
    if (label) { c.save(); c.font = `${11 * px}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.fillStyle = R.RADAR_COL; c.fillText('radar OFF (EMCON): sees and guides nothing', u.x, u.y - u.def.airRadar - 6 * px); c.restore(); }
  };
  const sel = R.drawSelectionWorld;
  R.drawSelectionWorld = function (c, px) {
    sel(c, px);
    const l = UI.liveSel(), ring = [];
    if (l.length <= 3) ring.push(...l); else for (const u of l) { if (ring.length >= 12) break; if (!ring.some(r => r.def === u.def && U.dist(r.x, r.y, u.x, u.y) < 300)) ring.push(u); }
    if (UI.inspect && UI.inspect.alive && !ring.length) ring.push(UI.inspect);
    for (const u of ring) if (u.def.scanAir || u.def.scanSea) R.drawScanRings(c, u, px, true);
  };
}

// ---- aircraft search radars: a fighter's radar looks ahead in a cone (about ±60° of the nose), not all round. The older
// pulse sets can't pick a low target out of the ground return below them (no look-down); the pulse-Doppler sets of the
// late Cold War can. Switched off with EMCON like any other radar
{
  const AC = [ // [name pattern, range m, look-down]
    [/F-14/, 35000, true], [/F-15/, 30000, true], [/Su-27/, 30000, true], [/F\/A-18/, 25000, true], [/MiG-29/, 20000, true], [/F-16/, 20000, true],
    [/Tornado F/, 30000, true], [/MiG-31/, 35000, true], [/MiG-25/, 25000, false], [/MiG-23/, 18000, false], [/F-4[EGJ]?\b|Phantom/, 20000, false],
    [/F-8\b|Crusader/, 12000, false], [/Mirage/, 12000, false], [/MiG-21/, 10000, false], [/F-5E/, 8000, false], [/F-86D|F-89|F-94/, 8000, false],
  ];
  for (const d of Object.values(DEFS)) {
    if (!d.plane || d.role !== 'fighter' && d.role !== 'sead') continue;
    const m = AC.find(([re]) => re.test(d.name)); if (m) d.acRadar = { r: m[1], ld: m[2], cone: Math.PI / 3 };
  }
}
G.acRadarOn = u => !!(u.def.acRadar && u.alive && u.airborne && u.pl && u.pl.state === 'air' && !u.emcon);
G.acRadarSees = function (r, e) {
  if (!e.airborne || e === r) return false;
  const R0 = r.def.acRadar, dx = e.x - r.x, dy = e.y - r.y;
  if (dx * dx + dy * dy > R0.r * R0.r) return false;
  if (Math.abs(U.angDiff(r.heading, Math.atan2(dy, dx))) > R0.cone) return false;
  if (!R0.ld && (e.alt || 0) < 200 && (e.alt || 0) < (r.alt || 0)) return false; // lost in the ground return below
  return true;
};
{
  const rs = G.radarSees;
  G.radarSees = function (S, e) {
    if (rs(S, e)) return true;
    if (!e.airborne) return false;
    const k = '_acr' + S; if (!G[k] || G[k].t !== G.time) G[k] = { t: G.time, list: G.units.filter(r => r.side === S && G.acRadarOn(r)) };
    for (const r of G[k].list) if (G.acRadarSees(r, e)) return true;
    return false;
  };
  // EMCON for aircraft radars too
  const hr = G.hasRadar;
  G.hasRadarOrAc = u => hr(u) || !!u.def.acRadar;
  const te = G.toggleEmcon;
  G.toggleEmcon = function (sel) {
    const ac = sel.filter(u => u.alive && u.side === G.player && u.def.acRadar && !hr(u));
    if (!ac.length) return te(sel);
    const all = sel.filter(u => u.alive && u.side === G.player && G.hasRadarOrAc(u)), v = !all.every(u => u.emcon);
    for (const u of all) u.emcon = v;
    G.msg(`${all.length > 1 ? all.length + ' radars' : all[0].def.name + ' radar'} ${v ? 'switched off (EMCON): silent, but sees nothing with it' : 'switched on: searching'}`, G.player);
  };
}
// the cone, drawn for a selected aircraft
R.drawAcCone = function (c, u, px, label) {
  const R0 = u.def.acRadar; if (!R0 || !u.airborne) return;
  c.save();
  c.strokeStyle = R.RADAR_COL; c.fillStyle = R.RADAR_COL; c.lineWidth = 1.6 * px; c.setLineDash([14 * px, 6 * px, 3 * px, 6 * px]);
  c.globalAlpha = u.emcon ? 0.25 : 0.8;
  c.beginPath(); c.moveTo(u.x, u.y); c.arc(u.x, u.y, R0.r, u.heading - R0.cone, u.heading + R0.cone); c.closePath(); c.stroke();
  c.globalAlpha = u.emcon ? 0.03 : 0.06; c.fill(); c.setLineDash([]);
  if (label) {
    const lx = u.x + Math.cos(u.heading) * (R0.r + 14 * px), ly = u.y + Math.sin(u.heading) * (R0.r + 14 * px);
    c.globalAlpha = 0.95; c.font = `${11 * px}px Segoe UI, sans-serif`; c.textAlign = 'center';
    c.fillText(`radar ${(R0.r / 1000).toFixed(0)} km${u.emcon ? ' — OFF (EMCON)' : R0.ld ? '' : ' (no look-down)'}`, lx, ly);
  }
  c.restore();
};
{
  const sel = R.drawSelectionWorld;
  R.drawSelectionWorld = function (c, px) {
    sel(c, px);
    const l = UI.liveSel(), ring = [];
    if (l.length <= 3) ring.push(...l); else for (const u of l) { if (ring.length >= 12) break; if (!ring.some(r => r.def === u.def && U.dist(r.x, r.y, u.x, u.y) < 300)) ring.push(u); }
    if (UI.inspect && UI.inspect.alive && !ring.length) ring.push(UI.inspect);
    for (const u of ring) if (u.def.acRadar) R.drawAcCone(c, u, px, ring.length <= 3);
  };
}

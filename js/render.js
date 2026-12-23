'use strict';
// ---------- rendering (Canvas 2D) ----------
const R = { cv: null, ctx: null, W: 0, H: 0, dpr: 1 };
R.init = function () {
  R.cv = document.getElementById('view');
  R.ctx = R.cv.getContext('2d');
  R.resize();
  addEventListener('resize', R.resize);
};
R.resize = function () {
  R.dpr = window.devicePixelRatio || 1;
  R.W = innerWidth; R.H = innerHeight;
  R.cv.width = R.W * R.dpr; R.cv.height = R.H * R.dpr;
  R.cv.style.width = R.W + 'px'; R.cv.style.height = R.H + 'px';
};
R.w2s = (x, y) => [(x - G.cam.x) * G.cam.z + R.W / 2, (y - G.cam.y) * G.cam.z + R.H / 2];
R.s2w = (sx, sy) => [(sx - R.W / 2) / G.cam.z + G.cam.x, (sy - R.H / 2) / G.cam.z + G.cam.y];
R.iconSize = () => U.clamp(8 + G.cam.z * 24, 12, 22);
R.worldTransform = function (c) {
  const z = G.cam.z;
  c.setTransform(R.dpr * z, 0, 0, R.dpr * z, R.dpr * (R.W / 2 - G.cam.x * z), R.dpr * (R.H / 2 - G.cam.y * z));
};
R.screenTransform = c => c.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);

const SIDE_FILL = { B: '#8cc4ff', R: '#ff8a7a' };
const SIDE_LINE = { B: '#4f8fe0', R: '#e05a48' };

R.draw = function () {
  const c = R.ctx, z = G.cam.z, px = 1 / z;
  R.screenTransform(c);
  c.fillStyle = '#0d0f0c'; c.fillRect(0, 0, R.W, R.H);
  R.worldTransform(c);
  c.imageSmoothingEnabled = true;
  A.drawOuter(c);
  c.drawImage(T.canvas, 0, 0, T.WX, T.WY);
  if (UI.heightMode) R.drawHeights(c);
  A.drawEdge(c, px);
  if (A.deckSync) A.deckSync();
  A.drawFields(c);
  // laid bridges (and spans being launched)
  for (const b of G.bridges) if (!b.baked) R.drawBridge(c, b.x, b.y, b.ang, 1, px);
  // ruins of destroyed depots (engineers can rebuild them): scorched ground, broken crates and the rebuild progress
  for (const r of G.ruins) {
    c.save(); c.translate(r.x, r.y);
    c.fillStyle = 'rgba(30,26,22,0.7)'; c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(95,80,60,0.9)'; for (let i = 0; i < 5; i++) { const a = i * 2.4 + r.x, d = 6 + (i * 37 % 11); c.fillRect(Math.cos(a) * d - 3, Math.sin(a) * d - 2, 6, 4); }
    c.strokeStyle = r.side === 'B' ? 'rgba(120,170,255,0.8)' : 'rgba(255,120,100,0.8)'; c.lineWidth = 1.5 * px; c.setLineDash([4 * px, 3 * px]);
    c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    if (r.rep > 0) { c.strokeStyle = '#e8d890'; c.lineWidth = 3 * px; c.beginPath(); c.arc(0, 0, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, r.rep / L.REPAIR_T)); c.stroke(); }
    if (r.side === G.player || G.spectate) { c.font = `${11 * px}px Segoe UI`; c.textAlign = 'center'; c.fillStyle = 'rgba(240,230,200,0.85)'; c.fillText(r.rear ? 'Rear depot (ruined)' : 'Depot (ruined)', 0, -32); }
    c.restore();
  }
  for (const u of G.units) { const o = u.alive && u.orders[0]; if (o && o.t === 'bridge' && o.at) R.drawBridge(c, o.x, o.y, o.ang, Math.min(1, o.layT / G.BRIDGE_TIME), px); }
  // edge of ground too steep for vehicles (infantry can still climb it; the dark hatched cores are cliffs nobody can)
  if (T.steepPath) {
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(40,10,8,0.55)'; c.lineWidth = 3.2 * px; c.setLineDash([7 * px, 5 * px]); c.stroke(T.steepPath);
    c.strokeStyle = '#e8483a'; c.lineWidth = 1.6 * px; c.stroke(T.steepPath);
    c.setLineDash([]);
  }

  // deployment zones
  if (G.phase === 'deploy' || UI.mode === 'place') {
    for (const s of ['B', 'R']) {
      if (s !== G.player && G.phase !== 'deploy') continue;
      A.drawZone(c, s, px);
      const dz = G.deployZone(s);
      c.fillStyle = s === 'B' ? 'rgba(80,140,255,0.13)' : 'rgba(255,90,70,0.10)';
      c.fillRect(dz.x0, dz.y0, dz.x1 - dz.x0, dz.y1 - dz.y0);
      c.strokeStyle = SIDE_LINE[s]; c.lineWidth = 2 * px; c.setLineDash([10 * px, 6 * px]);
      c.strokeRect(dz.x0, dz.y0, dz.x1 - dz.x0, dz.y1 - dz.y0); c.setLineDash([]);
    }
  }
  // capture zones
  for (const zn of T.zones) {
    c.beginPath(); c.arc(zn.x, zn.y, zn.r, 0, Math.PI * 2);
    c.fillStyle = zn.owner === 'B' ? 'rgba(90,150,255,0.18)' : zn.owner === 'R' ? 'rgba(255,90,70,0.18)' : 'rgba(255,255,255,0.08)';
    c.fill();
    c.lineWidth = 2.5 * px; c.strokeStyle = zn.owner ? SIDE_LINE[zn.owner] : 'rgba(240,240,220,0.7)';
    if (zn.contested) c.setLineDash([8 * px, 5 * px]);
    c.stroke(); c.setLineDash([]);
  }
  // viewshed overlay
  if (UI.viewshed && UI.vs) { c.imageSmoothingEnabled = true; c.drawImage(UI.vs.cv, 0, 0, T.WX, T.WY); }
  R.drawSelectionWorld(c, px);
  // effects
  for (const e of G.effects) {
    const a = 1 - e.t / e.life;
    if (e.k === 'tracer') {
      c.strokeStyle = e.side === 'B' ? `rgba(255,245,170,${a})` : `rgba(255,170,110,${a})`;
      c.lineWidth = (e.heavy ? 2.2 : 1.1) * px;
      c.beginPath(); c.moveTo(e.x1, e.y1); c.lineTo(e.x2, e.y2); c.stroke();
    } else if (e.k === 'flash') {
      c.fillStyle = `rgba(255,230,140,${a})`;
      c.beginPath(); c.arc(e.x, e.y, (e.big ? 6 : 3) * px, 0, Math.PI * 2); c.fill();
    } else if (e.k === 'boom') {
      const r = Math.max(e.r * (0.5 + e.t / e.life), 4 * px);
      const g = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
      g.addColorStop(0, `rgba(255,220,120,${a})`); g.addColorStop(0.5, `rgba(230,110,40,${a * 0.7})`); g.addColorStop(1, 'rgba(60,40,30,0)');
      c.fillStyle = g; c.beginPath(); c.arc(e.x, e.y, r, 0, Math.PI * 2); c.fill();
    } else if (e.k === 'shell') {
      // HE burst, drawn to scale: a short flash (~¼ of the lethal radius), a fast shock ring,
      // fragment streaks thrown out to the lethal radius, then a dust/smoke cloud that drifts and thins
      const t = e.t, R = e.r, fl = Math.min(R * 0.28, 13);
      const dr = R * (0.22 + 0.3 * Math.min(1, t / 1.5)), da = 0.75 * Math.min(1, t / 0.15) * (1 - t / e.life);
      if (da > 0) {
        const g = c.createRadialGradient(e.x + t * 1.5, e.y - t, 0, e.x + t * 1.5, e.y - t, dr);
        g.addColorStop(0, `rgba(70,62,52,${da})`); g.addColorStop(0.6, `rgba(105,96,82,${da * 0.65})`); g.addColorStop(1, 'rgba(120,110,95,0)');
        c.fillStyle = g; c.beginPath(); c.arc(e.x + t * 1.5, e.y - t, dr, 0, Math.PI * 2); c.fill();
      }
      if (t < 0.35) {
        const k = t / 0.35;
        c.strokeStyle = `rgba(255,240,210,${0.5 * (1 - k)})`; c.lineWidth = 1.2 * px;
        c.beginPath(); c.arc(e.x, e.y, R * 0.9 * k, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = `rgba(255,200,120,${0.8 * (1 - k)})`; c.lineWidth = 1 * px; c.beginPath();
        for (let i = 0; i < 14; i++) { const an = e.a0 + i * 0.449 + (i % 3) * 0.2, r0 = R * (0.2 + 0.8 * k) * (0.6 + 0.4 * ((i * 7) % 5) / 4); c.moveTo(e.x + Math.cos(an) * r0 * 0.75, e.y + Math.sin(an) * r0 * 0.75); c.lineTo(e.x + Math.cos(an) * r0, e.y + Math.sin(an) * r0); }
        c.stroke();
      }
      if (t < 0.3) {
        const k = 1 - t / 0.3, r = Math.max(fl * (0.6 + 0.6 * t / 0.3), 3 * px);
        const g = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
        g.addColorStop(0, `rgba(255,250,220,${k})`); g.addColorStop(0.45, `rgba(255,180,70,${k * 0.85})`); g.addColorStop(1, 'rgba(200,80,20,0)');
        c.fillStyle = g; c.beginPath(); c.arc(e.x, e.y, r, 0, Math.PI * 2); c.fill();
      }
    } else if (e.k === 'ping') {
      c.strokeStyle = e.col; c.globalAlpha = a; c.lineWidth = 2 * px;
      c.beginPath(); c.arc(e.x, e.y, (4 + 14 * (1 - a)) * px, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    }
  }
  // artillery in flight: a shadow along the ground track and the round itself lifted along its arc.
  // Enemy fire fades in on the way down (so it doesn't give away the guns); a spectator sees every round from the muzzle
  for (const p of G.projectiles) {
    if (p.kind !== 'shell') continue;
    const f = U.clamp(p.t / p.tof, 0, 1);
    const vis = G.spectate || p.side === G.player ? 1 : U.clamp((f - 0.5) / 0.15, 0, 1);
    if (vis <= 0) continue;
    c.globalAlpha = vis;
    const rocket = (p.w.sal || 1) >= 6, smoke = p.w.k === 'SMOKE';
    const gx = p.x0 + (p.x - p.x0) * f, gy = p.y0 + (p.y - p.y0) * f, D = Math.hypot(p.x - p.x0, p.y - p.y0);
    const apex = Math.min(600, D * (rocket ? 0.12 : 0.2)), lift = (u) => 4 * apex * u * (1 - u) * 0.35; // drawn lift, toned down so it reads top-down
    const f0 = Math.max(0, f - (rocket ? 0.07 : 0.03));
    const tx = p.x0 + (p.x - p.x0) * f0, ty = p.y0 + (p.y - p.y0) * f0;
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.arc(gx, gy, 2 * px, 0, Math.PI * 2); c.fill();
    const col = smoke ? '220,220,215' : rocket ? '255,170,80' : '255,236,170';
    c.strokeStyle = `rgba(${col},${rocket ? 0.7 : 0.45})`; c.lineWidth = (rocket ? 2 : 1.5) * px;
    c.beginPath(); c.moveTo(tx, ty - lift(f0)); c.lineTo(gx, gy - lift(f)); c.stroke();
    c.fillStyle = `rgb(${col})`; c.beginPath(); c.arc(gx, gy - lift(f), (rocket ? 2.6 : 2.2) * px, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  }
  for (const p of G.projectiles) {
    if (p.kind !== 'missile') continue;
    c.strokeStyle = 'rgba(230,230,230,0.5)'; c.lineWidth = 1.5 * px;
    c.beginPath();
    if (p.trail.length) { c.moveTo(p.trail[0][0], p.trail[0][1]); for (const t of p.trail) c.lineTo(t[0], t[1]); c.lineTo(p.x, p.y); }
    c.stroke();
    c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(p.x, p.y, 2.5 * px, 0, Math.PI * 2); c.fill();
  }

  // screen space: wrecks, units
  R.screenTransform(c);
  R.drawWrecks(c);
  R.drawLocated(c);
  if (G.phase === 'battle' && !G.spectate && G.sigint) R.drawSigint(c);
  R.drawUnits(c);

  // smoke on top of units
  R.worldTransform(c);
  for (const s of G.smokes) {
    const a = Math.min(1, (s.life - s.t) / 8) * 0.75;
    const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
    g.addColorStop(0, `rgba(225,225,220,${a})`); g.addColorStop(0.7, `rgba(205,205,200,${a * 0.8})`); g.addColorStop(1, 'rgba(200,200,200,0)');
    c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill();
  }
  if (UI.losTool) R.drawLosTool(c, px);
  if (UI.cursorLos && UI.cl) R.drawCursorLos(c, px);
  if (UI.line && UI.line.drag) R.drawLinePreview(c, px);

  R.screenTransform(c);
  // zone labels
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const zn of T.zones) {
    const [sx, sy] = R.w2s(zn.x, zn.y);
    c.font = 'bold 16px Segoe UI, sans-serif';
    c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.strokeText(zn.name, sx, sy - zn.r * z - 12);
    c.fillStyle = zn.owner ? SIDE_FILL[zn.owner] : '#f0f0dc'; c.fillText(zn.name, sx, sy - zn.r * z - 12);
    if (z > 0.2) {
      c.font = '11px Segoe UI, sans-serif';
      const t = `${zn.label} · +${zn.val}`;
      c.strokeText(t, sx, sy - zn.r * z + 4); c.fillStyle = '#e8e8d8'; c.fillText(t, sx, sy - zn.r * z + 4);
    }
  }
  if (UI.cursorLos && UI.cl) R.drawCursorLosLabels(c);
  if (UI.heightMode && R.hm) R.drawHeightLegend(c);
  if (UI.losTool && UI.losInfo) {
    const i = UI.losInfo;
    c.font = '12px Segoe UI, sans-serif'; c.textAlign = 'left';
    const lines = [`${Math.round(i.d)} m  ·  ${i.clear ? 'LINE OF SIGHT' : 'BLOCKED at ' + Math.round(i.blockD) + ' m'}`, `ground: ${T.typeName(T.typeAt(UI.mouse.wx, UI.mouse.wy))}, ${Math.round(T.heightAt(UI.mouse.wx, UI.mouse.wy))} m elev.`].concat(i.inRange);
    const x = UI.mouse.x + 16, y = UI.mouse.y + 14;
    c.fillStyle = 'rgba(10,12,9,0.82)'; c.fillRect(x - 6, y - 12, 250, lines.length * 15 + 8);
    lines.forEach((l, k) => { c.fillStyle = k === 0 ? (i.clear ? '#9ef08a' : '#ff8a7a') : '#d9dccf'; c.fillText(l, x, y + k * 15); });
  }
  // ruler (right-drag with nothing selected): the line, its length and its bearing
  if (UI.ruler) {
    const [ax, ay] = R.w2s(UI.ruler.wx, UI.ruler.wy), bx = UI.mouse.x, by = UI.mouse.y;
    const [wx, wy] = R.s2w(bx, by), mt = Math.hypot(wx - UI.ruler.wx, wy - UI.ruler.wy);
    c.save(); c.lineWidth = 3.5; c.strokeStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    c.lineWidth = 1.6; c.strokeStyle = '#f2e6a0'; c.stroke();
    for (const [x, y] of [[ax, ay], [bx, by]]) { c.beginPath(); c.arc(x, y, 3.5, 0, Math.PI * 2); c.fillStyle = '#f2e6a0'; c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1; c.stroke(); }
    if (mt * G.cam.z > 10) {
      const brg = Math.round((Math.atan2(wx - UI.ruler.wx, -(wy - UI.ruler.wy)) * 180 / Math.PI + 360) % 360);
      const t = (mt >= 1000 ? (mt / 1000).toFixed(mt >= 10000 ? 1 : 2) + ' km' : Math.round(mt) + ' m') + '  ·  ' + String(brg).padStart(3, '0') + '°';
      c.font = '600 12px system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.8)'; c.fillStyle = '#fff4c0';
      c.strokeText(t, bx + 12, by - 12); c.fillText(t, bx + 12, by - 12);
    }
    c.restore(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  }
  // selection box
  if (UI.mouse.drag) {
    const m = UI.mouse;
    c.strokeStyle = '#d8f0c0'; c.lineWidth = 1; c.fillStyle = 'rgba(200,240,180,0.08)';
    c.fillRect(Math.min(m.bx, m.x), Math.min(m.by, m.y), Math.abs(m.x - m.bx), Math.abs(m.y - m.by));
    c.strokeRect(Math.min(m.bx, m.x) + 0.5, Math.min(m.by, m.y) + 0.5, Math.abs(m.x - m.bx), Math.abs(m.y - m.by));
    // the box's real size along its sides: width above the top edge, height beside the right edge (a measuring tool)
    const x0 = Math.min(m.bx, m.x), x1 = Math.max(m.bx, m.x), y0 = Math.min(m.by, m.y), y1 = Math.max(m.by, m.y);
    const fmt = px => { const mt = px / G.cam.z; return mt >= 1000 ? (mt / 1000).toFixed(mt >= 10000 ? 1 : 2) + ' km' : Math.round(mt) + ' m'; };
    if (x1 - x0 > 24 || y1 - y0 > 24) {
      c.font = '600 11px system-ui, sans-serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.fillStyle = '#e8f8d8';
      const lab = (t, x, y, al, bl) => { c.textAlign = al; c.textBaseline = bl; c.strokeText(t, x, y); c.fillText(t, x, y); };
      lab(fmt(x1 - x0), (x0 + x1) / 2, y0 - 4, 'center', 'bottom');
      lab(fmt(y1 - y0), x1 + 5, (y0 + y1) / 2, 'left', 'middle');
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    }
  }
  // bridge ghost: from the vehicle out through the cursor
  if (UI.mode === 'bridge') {
    const b = UI.bridgeAt(UI.liveSel(), UI.mouse.wx, UI.mouse.wy);
    if (b) {
      R.worldTransform(c);
      const px = 1 / G.cam.z;
      c.globalAlpha = b.ok ? 0.8 : 0.4; R.drawBridge(c, b.x, b.y, b.ang, 1, px); c.globalAlpha = 1;
      c.strokeStyle = b.ok ? '#9fe07a' : '#e8483a'; c.lineWidth = 2 * px; c.setLineDash([6 * px, 4 * px]);
      c.save(); c.translate(b.x, b.y); c.rotate(b.ang); c.strokeRect(-T.BRIDGE_L / 2, -T.BRIDGE_W / 2, T.BRIDGE_L, T.BRIDGE_W); c.restore();
      c.beginPath(); c.arc(b.u.x, b.u.y, UI.BRIDGE_REACH, 0, Math.PI * 2); c.strokeStyle = 'rgba(232,238,220,0.35)'; c.stroke(); c.setLineDash([]);
      R.screenTransform(c);
    }
  }
  // placement ghost
  if (UI.mode === 'place' && UI.placing && UI.placingDef()) {
    const pdef = UI.placingDef();
    // placing a launcher: where its battery's radars let it go
    if (pdef && pdef.tel && pdef.samSys) for (const r of G.units) if (r.alive && r.side === G.player && r.def.airRadar && r.def.samSys === pdef.samSys) {
      R.worldTransform(c); c.fillStyle = 'rgba(232,224,176,0.08)'; c.beginPath(); c.arc(r.x, r.y, r.def.samLink, 0, Math.PI * 2); c.fill(); R.drawRadarRings(c, r, 1 / G.cam.z, false); R.screenTransform(c);
    }
    const ok = pdef && G.inDeploy(G.player, UI.mouse.wx, UI.mouse.wy, pdef) && G.placeOK(pdef, UI.mouse.wx, UI.mouse.wy);
    const fake = { def: pdef, side: G.player, hp: 1, supp: 0, isHeli: false, isInf: false };
    c.globalAlpha = ok ? 0.75 : 0.35;
    R.drawUnit(c, fake, UI.mouse.x, UI.mouse.y, R.iconSize(), false, false, true);
    c.globalAlpha = 1;
  }
  R.drawMinimap();
};

// ---- terrain height map mode (M): the ground coloured by height, low green through tan and brown to pale grey
// peaks, hill-shaded, with water in blue; the rear areas too. Units, zones and roads stay drawn on top
R.HCOL = [[0, [46, 104, 60]], [0.18, [98, 150, 72]], [0.38, [196, 196, 104]], [0.58, [204, 150, 82]], [0.78, [146, 92, 60]], [1, [236, 232, 226]]];
R.hcol = function (e) {
  const C = R.HCOL; let i = 1; while (i < C.length - 1 && e > C[i][0]) i++;
  const [a0, c0] = C[i - 1], [a1, c1] = C[i], t = U.clamp((e - a0) / (a1 - a0), 0, 1);
  return [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t];
};
// one picture from a height / land-cover grid (row-major, W × H cells of P metres)
R.heightImage = function (hh, ty, W, H, P, q) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), img = x.createImageData(W, H), d = img.data;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, h = hh[k], o = k * 4;
    if (ty[k] === T.WATER) { d[o] = 52; d[o + 1] = 96; d[o + 2] = 150; d[o + 3] = 255; continue; }
    const hl = hh[i > 0 ? k - 1 : k], hr = hh[i < W - 1 ? k + 1 : k], hu = hh[j > 0 ? k - W : k], hd = hh[j < H - 1 ? k + W : k];
    const gx = (hr - hl) / (2 * P) * 3, gy = (hd - hu) / (2 * P) * 3;
    const sh = U.clamp(1 + (-gx - gy) * 0.35, 0.6, 1.3);
    const [r, g, b] = R.hcol(R.hq(q, h));
    d[o] = r * sh; d[o + 1] = g * sh; d[o + 2] = b * sh; d[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return cv;
};
// a height's place in the colour scale (0..1), from the quantile table q (65 heights)
R.hq = function (q, h) {
  if (h <= q[0]) return 0; if (h >= q[64]) return 1;
  let a = 0, b = 64; while (b - a > 1) { const m = (a + b) >> 1; if (q[m] <= h) a = m; else b = m; }
  return (a + (h - q[a]) / (q[b] - q[a])) / 64;
};
R.buildHeights = function () {
  const grids = [A.outer, A.near].map(cv => cv && cv.grid).filter(Boolean);
  // the colours are spread over the heights of all the land in view, the battle map and the rear areas together,
  // by how much ground lies at each height: every band of colour covers about as much land, so a low coastal strip
  // and the high country behind it both show their rises
  const hs = [];
  const take = (hh, ty, n, stride) => { for (let k = 0; k < n; k += stride) if (ty[k] !== T.WATER) hs.push(hh[k]); };
  take(T.h, T.type, T.h.length, Math.max(1, Math.floor(T.h.length / 60000)));
  if (G.ext) for (const g of grids) take(g.hh, g.ty, g.hh.length, Math.max(1, Math.floor(g.hh.length / 60000)));
  if (hs.length < 2) hs.push(0, 1);
  hs.sort((a, b) => a - b);
  const q = []; for (let i = 0; i <= 64; i++) q.push(hs[Math.min(hs.length - 1, Math.round(i / 64 * (hs.length - 1)))]);
  for (let i = 1; i < q.length; i++) if (q[i] <= q[i - 1]) q[i] = q[i - 1] + 0.01;
  R.hm = { key: T.h, ext: G.ext, q, lo: q[0], hi: q[64], map: R.heightImage(T.h, T.type, T.NX, T.NY, T.CELL, q),
    outer: grids.map(g => ({ cv: R.heightImage(g.hh, g.ty, g.W, g.H, g.P, q), x: g.X0, y: g.Y0, w: g.W * g.P, h: g.H * g.P })) };
};
R.drawHeights = function (c) {
  if (!R.hm || R.hm.key !== T.h || R.hm.ext !== G.ext) R.buildHeights();
  if (G.ext) for (const o of R.hm.outer) c.drawImage(o.cv, o.x, o.y, o.w, o.h);
  c.drawImage(R.hm.map, 0, 0, T.WX, T.WY);
};
R.drawHeightLegend = function (c) {
  const w = 220, x = R.W - 250 - w - 20, y = R.H - 30; // beside the minimap, clear of the shop panel
  c.fillStyle = 'rgba(14,16,12,0.82)'; c.fillRect(x - 8, y - 34, w + 16, 64);
  const g = c.createLinearGradient(x, 0, x + w, 0);
  for (const [a, col] of R.HCOL) g.addColorStop(a, `rgb(${col.join(',')})`);
  c.fillStyle = g; c.fillRect(x, y, w, 12);
  c.font = '11px Segoe UI, sans-serif'; c.fillStyle = '#dfe4d4'; c.textBaseline = 'alphabetic';
  c.textAlign = 'left'; c.fillText('Terrain height (M)', x, y - 19);
  c.fillText(Math.round(R.hm.lo) + ' m', x, y + 25);
  c.textAlign = 'right'; c.fillText(Math.round(R.hm.hi) + ' m', x + w, y + 25);
  // the scale isn't even: marks at a quarter, half and three quarters say what height each is
  c.textAlign = 'center'; c.font = '9px Segoe UI, sans-serif'; c.fillStyle = 'rgba(223,228,212,0.8)';
  for (const f of [0.25, 0.5, 0.75]) { c.fillRect(x + w * f - 0.5, y + 12, 1, 3); c.fillText(Math.round(R.hm.q[f * 64]) + '', x + w * f, y - 2); }
  const mh = UI.mouse && UI.mouse.inside ? T.heightAt(UI.mouse.wx, UI.mouse.wy) : null;
  c.font = '11px Segoe UI, sans-serif'; c.fillStyle = '#dfe4d4';
  if (mh != null) { c.textAlign = 'center'; c.fillText('cursor ' + Math.round(mh) + ' m', x + w / 2, y + 25); }
};

// a bridge span (frac < 1: still being launched, drawn out from the near end)
R.drawBridge = function (c, x, y, ang, frac, px) {
  const L = T.BRIDGE_L, Wd = T.BRIDGE_W;
  c.save(); c.translate(x, y); c.rotate(ang);
  // drawn like the map's own roads: dark casing, sandy deck (T.bakeBridge paints finished ones into the map image)
  const x0 = -L / 2, len = L * frac;
  c.fillStyle = '#4c4232'; c.fillRect(x0, -Wd / 2, len, Wd);
  c.fillStyle = '#d6c597'; c.fillRect(x0, -Wd / 2 + 2, len, Wd - 4);
  c.restore();
};
R.RADAR_COL = '#c89bff';
R.drawRadarRings = function (c, u, px, label) {
  c.save();
  c.strokeStyle = R.RADAR_COL; c.globalAlpha = 0.8; c.lineWidth = 1.6 * px; c.setLineDash([14 * px, 6 * px, 3 * px, 6 * px]);
  c.beginPath(); c.arc(u.x, u.y, u.def.airRadar, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#e8e0b0'; c.globalAlpha = 0.6; c.setLineDash([3 * px, 5 * px]);
  c.beginPath(); c.arc(u.x, u.y, u.def.samLink, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  if (label) {
    c.globalAlpha = 0.95; c.font = `${11 * px}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.fillStyle = R.RADAR_COL;
    c.fillText(`radar ${(u.def.airRadar / 1000).toFixed(0)} km (aircraft, where it has a line to them)`, u.x, u.y - u.def.airRadar - 6 * px);
    c.fillStyle = '#e8e0b0'; c.fillText(`launchers within ${(u.def.samLink / 1000).toFixed(1)} km`, u.x, u.y - u.def.samLink - 6 * px);
  }
  c.restore();
};
R.drawSelectionWorld = function (c, px) {
  const sel = UI.liveSel();
  // weapon range rings: every unit of a small selection; in a bigger one, one set for each bunch of the same type (units of
  // a type within 300 m of one already ringed share its rings), up to 12 sets, so a flight or a group still shows its reach
  const ringUnits = [];
  if (sel.length <= 3) ringUnits.push(...sel);
  else for (const u of sel) { if (ringUnits.length >= 12) break; if (!ringUnits.some(r => r.def === u.def && U.dist(r.x, r.y, u.x, u.y) < 300)) ringUnits.push(u); }
  if (UI.inspect && UI.inspect.alive && !ringUnits.length) ringUnits.push(UI.inspect);
  for (const u of ringUnits) {
    // a battery radar: how far it sees aircraft, and the circle its launchers must stand in
    if (u.def.airRadar) R.drawRadarRings(c, u, px, true);
    if (u.def.tel && u.def.samSys) for (const r of G.units) if (r.alive && r.side === u.side && r.def.airRadar && r.def.samSys === u.def.samSys && U.dist(r.x, r.y, u.x, u.y) <= SAM_LINK) { c.strokeStyle = '#e8e0b0'; c.globalAlpha = 0.5; c.lineWidth = 1.2 * px; c.setLineDash([2 * px, 5 * px]); c.beginPath(); c.moveTo(u.x, u.y); c.lineTo(r.x, r.y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
    const seen = new Set();
    for (const s of u.weapons) {
      const w = s.w;
      const items = [];
      if (w.ind) { if (w.k !== 'SMOKE') items.push([w.rg, R.ringCol(w), true]); }
      else {
        if (w.rg) items.push([w.rg, R.ringCol(w), false]);
        if (w.rh) items.push([w.rh, R.AA_COL, true]);
      }
      for (const [r, col, dash] of items) {
        const key = r + col; if (seen.has(key)) continue; seen.add(key);
        c.strokeStyle = col; c.globalAlpha = 0.75; c.lineWidth = 1.5 * px;
        if (dash) c.setLineDash([8 * px, 6 * px]);
        c.beginPath(); c.arc(u.x, u.y, r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      }
    }
    if (u.side === G.player) { // optics
      c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1 * px; c.setLineDash([2 * px, 5 * px]);
      c.beginPath(); c.arc(u.x, u.y, u.def.optics, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    }
  }
  // holding Q: how far every one of our guns and mortars can reach with indirect fire (or just the selected ones'),
  // with the minimum range too, so you can see what each battery covers
  if (UI.cursorLos) {
    const own = G.units.filter(u => u.alive && !u.mountedIn && u.side === G.player && UI.isArty(u));
    const arty = sel.some(u => UI.isArty(u)) ? sel.filter(u => UI.isArty(u)) : own;
    for (const u of arty) {
      if (ringUnits.includes(u)) continue; // already ringed above
      const seen = new Set();
      for (const s of u.weapons) {
        const w = s.w; if (!w.ind || w.k === 'SMOKE' || seen.has(w.rg)) continue; seen.add(w.rg);
        c.strokeStyle = R.ringCol(w); c.globalAlpha = 0.55; c.lineWidth = 1.5 * px; c.setLineDash([8 * px, 6 * px]);
        c.beginPath(); c.arc(u.x, u.y, w.rg, 0, Math.PI * 2); c.stroke();
        if (w.mn) { c.globalAlpha = 0.3; c.beginPath(); c.arc(u.x, u.y, w.mn, 0, Math.PI * 2); c.stroke(); }
        c.setLineDash([]); c.globalAlpha = 1;
      }
    }
  }
  // order lines (during deployment, every planned order is shown; unselected ones fainter)
  const lineUnits = G.phase === 'deploy' ? G.units.filter(u => u.alive && u.side === G.player && !u.mountedIn && u.orders.length) : sel;
  const selSet = new Set(sel), areas = new Set();
  for (const u of lineUnits) {
    // aircraft take their orders at once, so draw where they are going instead: their station (and the circle they hold),
    // a target they were sent after, or home
    if (u.def.plane && u.pl && !u.orders.length && selSet.has(u) && (u.side === G.player || G.spectate) && G.phase === 'battle') {
      const p = u.pl, f = A.field(u);
      const tg = p.forced && p.tg && p.tg.alive ? p.tg : null;
      const dest = p.rtb && f ? f : tg || p.station;
      if (dest) {
        c.lineWidth = 1.5 * px; c.strokeStyle = p.rtb ? '#e6d36a' : tg ? '#ff4a3a' : '#8fef7f'; c.globalAlpha = 0.8;
        c.beginPath(); c.moveTo(u.x, u.y); c.lineTo(dest.x, dest.y); c.stroke();
        if (!p.rtb && !tg && p.station) { c.setLineDash([8 * px, 8 * px]); c.globalAlpha = 0.45; c.beginPath(); c.arc(p.station.x, p.station.y, A.orbitR(u), 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
        c.globalAlpha = 1;
      }
      continue;
    }
    if (!u.orders.length || (u.side !== G.player && !G.spectate)) continue; // never show the enemy's orders (fire missions included)
    let x = u.x, y = u.y;
    c.lineWidth = 1.5 * px;
    const faint = !selSet.has(u);
    if (G.phase === 'deploy') c.setLineDash([10 * px, 6 * px]);
    u.orders.forEach((o, idx) => {
      let tx, ty, col;
      if (o.t === 'move') { tx = o.x; ty = o.y; col = o.mode === 'attack' ? '#ff7a5a' : o.mode === 'fast' ? '#7fd8ff' : o.mode === 'reverse' ? '#e6d36a' : '#8fef7f'; }
      else if (o.t === 'attack') { tx = o.target.x; ty = o.target.y; col = '#ff4a3a'; }
      else if (o.t === 'fire') { tx = o.x; ty = o.y; col = o.smoke ? '#dddddd' : '#ffaa33'; }
      else if (o.t === 'board') { tx = o.target.x; ty = o.target.y; col = '#c0a0ff'; }
      else if (o.t === 'area') { tx = o.tg ? o.tg.x : o.ax; ty = o.tg ? o.tg.y : o.ay; col = '#ff5a3a'; areas.add(o.x + ',' + o.y + ',' + o.r); }
      else return;
      c.strokeStyle = col; c.globalAlpha = faint ? 0.4 : 0.8; c.beginPath(); c.moveTo(x, y);
      if (idx === 0 && u.path && o.t === 'move') for (let k = u.pathIdx; k < u.path.length; k++) c.lineTo(u.path[k].x, u.path[k].y);
      else c.lineTo(tx, ty);
      c.stroke(); c.globalAlpha = 1;
      if (o.t === 'fire') {
        c.beginPath(); c.arc(tx, ty, 40, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.moveTo(tx - 50, ty); c.lineTo(tx + 50, ty); c.moveTo(tx, ty - 50); c.lineTo(tx, ty + 50); c.stroke();
      }
      x = tx; y = ty;
    });
    c.setLineDash([]);
  }
  // area attack zones of the selected units
  c.save(); c.strokeStyle = '#ff5a3a'; c.fillStyle = 'rgba(255,90,58,0.06)'; c.lineWidth = 1.5 * px; c.setLineDash([12 * px, 8 * px]);
  for (const a of areas) { const [ax, ay, ar] = a.split(',').map(Number); c.beginPath(); c.arc(ax, ay, ar, 0, Math.PI * 2); c.fill(); c.stroke(); }
  if (UI.area) { c.globalAlpha = 0.9; c.beginPath(); c.arc(UI.area.wx, UI.area.wy, UI.areaR(UI.area), 0, Math.PI * 2); c.fill(); c.stroke(); }
  c.restore();
};

R.drawLinePreview = function (c, px) {
  const l = UI.line, sel = UI.liveSel().filter(u => !u.routed && !u.mountedIn && !u.def.static);
  if (!sel.length) return;
  const m = UI.mouse, [x1, y1] = l.aim ? [l.aim.point ? l.wx + 0.01 : l.aim.x1, l.aim.point ? l.wy : l.aim.y1] : R.s2w(m.x, m.y);
  const col = l.mode === 'attack' ? '#ff6a50' : l.mode === 'fast' ? '#7fd8ff' : l.mode === 'reverse' ? '#e6d36a' : '#8fef7f';
  const shape = UI.lineShape || 0;
  const faceTo = l.aim ? UI.aimFace(l) : null;
  const { slots, pts } = l.aim && l.aim.point ? { slots: sel.map(u => ({ u, x: l.wx, y: l.wy, face: faceTo ?? u.heading })), pts: [] } : G.faceSlots(G.lineSlots(sel, l.wx, l.wy, x1, y1, shape, l.seed, l.flip), faceTo);
  const len = Math.hypot(x1 - l.wx, y1 - l.wy);
  if (l.aim) { // the facing arrow being aimed
    const [mx, my] = R.s2w(m.x, m.y), cx = shape >= 3 || l.aim.point ? l.wx : (l.wx + x1) / 2, cy = shape >= 3 || l.aim.point ? l.wy : (l.wy + y1) / 2;
    c.save(); c.strokeStyle = col; c.lineWidth = 2.5 * px; c.setLineDash([8 * px, 5 * px]);
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(mx, my); c.stroke(); c.setLineDash([]);
    if (faceTo != null) { const h = 12 * px; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx - Math.cos(faceTo - 0.45) * h, my - Math.sin(faceTo - 0.45) * h); c.moveTo(mx, my); c.lineTo(mx - Math.cos(faceTo + 0.45) * h, my - Math.sin(faceTo + 0.45) * h); c.stroke(); }
    c.restore();
  }
  c.save();
  c.strokeStyle = col; c.lineWidth = 2 * px; c.globalAlpha = 0.9;
  // the shape outline, growing with the drag
  c.beginPath();
  if (shape === 0) { c.moveTo(l.wx, l.wy); c.lineTo(x1, y1); }
  else if (shape === 1 || shape === 2) { const p = sel.length > 1 ? pts : [{ x: l.wx, y: l.wy }, { x: x1, y: y1 }]; const q = p; c.moveTo(q[0].x, q[0].y); for (const s of q) c.lineTo(s.x, s.y); }
  else if (shape === 5) { const a = Math.atan2(y1 - l.wy, x1 - l.wx); c.save(); c.translate(l.wx, l.wy); c.rotate(a); c.setLineDash(shape === 5 ? [10 * px, 6 * px] : []); c.rect(-len, -len, len * 2, len * 2); c.restore(); }
  else { if (shape === 4) c.setLineDash([10 * px, 6 * px]); c.arc(l.wx, l.wy, len, 0, Math.PI * 2); }
  c.stroke(); c.setLineDash([]);
  if (shape >= 3) { c.globalAlpha = 0.5; c.beginPath(); c.moveTo(l.wx, l.wy); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 0.9; }
  c.lineWidth = 1 * px; c.globalAlpha = 0.35; c.setLineDash([4 * px, 4 * px]);
  for (const s of slots) { c.beginPath(); c.moveTo(s.u.x, s.u.y); c.lineTo(s.x, s.y); c.stroke(); }
  c.setLineDash([]); c.globalAlpha = 0.95; c.fillStyle = col;
  const r = 5 * px;
  for (const s of slots) {
    c.beginPath(); c.arc(s.x, s.y, r * 0.7, 0, Math.PI * 2); c.fill();
    // facing tick
    const fx = Math.cos(s.face), fy = Math.sin(s.face);
    c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x + fx * r * 2.6, s.y + fy * r * 2.6); c.lineWidth = 2 * px; c.stroke();
  }
  // shape name by the cursor
  c.font = `bold ${12 * px}px Segoe UI, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
  const label = l.aim ? 'Facing: drag to aim, release to order' : `${G.SHAPES[shape]}${l.flip ? ' (inverted)' : ''} · ${Math.round(len)} m  (scroll: shape, middle click: invert, Ctrl: set facing)`;
  c.lineWidth = 3 * px; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.strokeText(label, x1 + 14 * px, y1 - 14 * px);
  c.fillStyle = col; c.fillText(label, x1 + 14 * px, y1 - 14 * px);
  c.restore();
};
R.drawCursorLos = function (c, px) {
  const cl = UI.cl;
  c.imageSmoothingEnabled = true;
  c.drawImage(cl.cv, cl.x - cl.R, cl.y - cl.R, cl.R * 2, cl.R * 2);
  // rings: bright where a target on the ring would be visible, faint where hidden
  const da = Math.PI * 2 / cl.NA;
  for (const r of cl.rings) {
    const si = Math.min(cl.NS - 1, Math.round(r.rg / cl.ST));
    for (const pass of [0, 1]) {
      c.beginPath();
      for (let a = 0; a < cl.NA; a++) {
        const v = cl.vis[a * cl.NS + si];
        if ((v === 1) !== (pass === 1) || v === 2) continue;
        c.moveTo(cl.x + Math.cos((a - 0.5) * da) * r.rg, cl.y + Math.sin((a - 0.5) * da) * r.rg);
        c.arc(cl.x, cl.y, r.rg, (a - 0.5) * da, (a + 0.5) * da);
      }
      if (pass === 1) { c.strokeStyle = 'rgba(255,236,140,0.95)'; c.lineWidth = 2.2 * px; }
      else { c.strokeStyle = 'rgba(255,236,140,0.28)'; c.lineWidth = 1.2 * px; }
      c.stroke();
    }
  }
  // crosshair
  c.strokeStyle = '#ffec8c'; c.lineWidth = 1.5 * px;
  c.beginPath(); c.moveTo(cl.x - 12 * px, cl.y); c.lineTo(cl.x + 12 * px, cl.y); c.moveTo(cl.x, cl.y - 12 * px); c.lineTo(cl.x, cl.y + 12 * px); c.stroke();
};
R.drawCursorLosLabels = function (c) {
  const cl = UI.cl;
  c.font = '11px Segoe UI, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  // each label sits just above the top of its own ring; if that is off screen, just below the bottom
  let lastTop = -Infinity, lastBot = Infinity;
  for (let k = cl.rings.length - 1; k >= 0; k--) {
    const r = cl.rings[k];
    let [sx, sy] = R.w2s(cl.x, cl.y - r.rg);
    sy -= 7;
    if (sy >= 60) { sy = Math.max(sy, lastTop + 14); lastTop = sy; }
    else { [sx, sy] = R.w2s(cl.x, cl.y + r.rg); sy += 9; sy = Math.min(sy, lastBot - 14); lastBot = sy; }
    if (sy < 60 || sy > R.H - 8) continue;
    c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.strokeText(r.label, sx + 6, sy);
    c.fillStyle = '#ffec8c'; c.fillText(r.label, sx + 6, sy);
  }
};

R.drawLosTool = function (c, px) {
  const u = UI.liveSel()[0];
  UI.losInfo = null;
  if (!u) return;
  const tx = UI.mouse.wx, ty = UI.mouse.wy;
  const th = T.heightAt(tx, ty) + 2.5;
  const t = LOS.ray(u.x, u.y, u.eyeH(), tx, ty, th, G.smokes);
  const bx = u.x + (tx - u.x) * t, by = u.y + (ty - u.y) * t;
  c.lineWidth = 3 * px; c.strokeStyle = '#6ef05a';
  c.beginPath(); c.moveTo(u.x, u.y); c.lineTo(bx, by); c.stroke();
  if (t < 1) { c.strokeStyle = '#ff4a3a'; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke(); }
  const d = U.dist(u.x, u.y, tx, ty);
  const inRange = [];
  for (const s of u.weapons) {
    if (s.w.ind || !s.w.rg) continue;
    inRange.push(`${d <= s.w.rg ? '✔' : '✖'} ${s.w.n} (${s.w.rg} m)`);
  }
  UI.losInfo = { d, clear: t >= 1, blockD: d * t, inRange };
};

// enemy batteries your counter-battery radar has located: a circle of the fix's uncertainty, fading as it goes stale
// range-ring colours, shared with the unit panel so each weapon's range text matches its ring
R.AA_COL = '#5fd0ff';
R.ringCol = w => w.ind || w.rad ? '#ffaa33' : w.k === 'SA' ? '#a6e07a' : w.ap >= 8 ? '#ff6050' : '#f0e070';
R.ringKind = w => w.ind ? 'indirect fire (dashed ring; hold Q to see every battery\'s reach)' : w.rad ? 'HE / area weapon' : w.k === 'SA' ? 'small arms' : w.ap >= 8 ? 'anti-tank' : 'guns / machine guns';
R.drawLocated = function (c) {
  const list = G.located && G.located[G.player];
  if (!list || !list.length) return;
  c.save();
  for (const e of list) {
    const age = G.time - e.t, a = U.clamp(1 - age / 120, 0.15, 1);
    const [sx, sy] = R.w2s(e.x, e.y), r = Math.max(7, e.err * G.cam.z);
    c.globalAlpha = a; c.strokeStyle = '#ff5a3c'; c.lineWidth = 1.5; c.setLineDash([4, 3]);
    c.beginPath(); c.arc(sx, sy, r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(sx - r - 4, sy); c.lineTo(sx - r + 3, sy); c.moveTo(sx + r - 3, sy); c.lineTo(sx + r + 4, sy);
    c.moveTo(sx, sy - r - 4); c.lineTo(sx, sy - r + 3); c.moveTo(sx, sy + r - 3); c.lineTo(sx, sy + r + 4); c.stroke();
    c.font = 'bold 10px Segoe UI'; c.textAlign = 'center'; c.fillStyle = '#ff8a70';
    c.fillText(`ARTY ${age < 60 ? '' : '(old) '}${Math.round(age)}s`, sx, sy - r - 7);
  }
  c.restore();
};
// enemy radars located by their emissions (SIGINT): a rough circle, not the exact spot
R.drawSigint = function (c) {
  c.save();
  for (const f of G.sigint(G.player)) {
    const [sx, sy] = R.w2s(f.x, f.y), r = Math.max(10, f.err * G.cam.z);
    c.globalAlpha = 0.75; c.strokeStyle = R.RADAR_COL; c.lineWidth = 1.5; c.setLineDash([2, 4]);
    c.beginPath(); c.arc(sx, sy, r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(200,155,255,0.07)'; c.fill();
    // little radiating arcs: an emitter
    c.beginPath(); for (const q of [4, 8]) { c.moveTo(sx + q * Math.cos(-0.6), sy + q * Math.sin(-0.6)); c.arc(sx, sy, q, -0.6, 0.6); } c.stroke();
    c.font = 'bold 10px Segoe UI'; c.textAlign = 'center'; c.fillStyle = R.RADAR_COL;
    c.fillText(`${f.kind}? (SIGINT, ±${(f.err / 1000).toFixed(1)} km)`, sx, sy - r - 6);
  }
  c.restore();
};
R.drawWrecks = function (c) {
  if (G.cam.z < 0.12) return;
  c.lineWidth = 2;
  for (const w of G.wrecks) {
    const [sx, sy] = R.w2s(w.x, w.y);
    if (sx < -10 || sy < -10 || sx > R.W + 10 || sy > R.H + 10) continue;
    const s = w.inf ? 2.5 : 5;
    c.strokeStyle = 'rgba(20,18,15,0.75)';
    c.beginPath(); c.moveTo(sx - s, sy - s); c.lineTo(sx + s, sy + s); c.moveTo(sx + s, sy - s); c.lineTo(sx - s, sy + s); c.stroke();
  }
};

R.drawUnits = function (c) {
  const s = R.iconSize();
  const selSet = new Set(UI.sel);
  const list = G.units.filter(u => u.alive && !u.mountedIn);
  list.sort((a, b) => (a.isHeli ? 1 : 0) - (b.isHeli ? 1 : 0));
  // with one of our planes selected: the air defence we know of, and how far it reaches
  if (UI.sel.some(u => u.alive && u.def.plane)) {
    c.save(); c.strokeStyle = 'rgba(255,90,70,0.55)'; c.fillStyle = 'rgba(255,90,70,0.08)'; c.lineWidth = 1.5; c.setLineDash([6, 5]);
    // radius in screen pixels from the map's own scale; all rings filled as one shape, so overlaps don't darken
    const rings = A.threats(G.player).map(t => { const [sx, sy] = R.w2s(t.x, t.y); return [sx, sy, R.w2s(t.x + t.r, t.y)[0] - sx]; });
    c.beginPath(); for (const [sx, sy, r] of rings) { c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, Math.PI * 2); } c.fill();
    for (const [sx, sy, r] of rings) { c.beginPath(); c.arc(sx, sy, r, 0, Math.PI * 2); c.stroke(); }
    c.restore();
  }
  // ghosts (last known positions)
  for (const u of G.units) {
    if (!u.alive || u.mountedIn || u.side === G.player || u.visible[G.player]) continue;
    // air defence that was dug in when it was seen stays marked for good
    const kn = u.known && u.known[G.player], ls = kn || u.lastSeen[G.player];
    if (!ls || (!kn && G.time - ls.t > 90)) continue;
    const [sx, sy] = R.w2s(ls.x, ls.y);
    R.drawUnit(c, u, sx, sy, s, false, true);
  }
  const groups = UI.collapsedGroups(), hidden = new Set();
  for (const g of groups) for (const u of g.members) hidden.add(u);
  for (const u of list) {
    if (hidden.has(u)) continue;
    if (u.side !== G.player && !u.visible[G.player]) continue;
    const [sx, sy] = R.w2s(u.x, u.y);
    if (sx < -40 || sy < -40 || sx > R.W + 40 || sy > R.H + 40) continue;
    R.drawUnit(c, u, sx, sy, s, selSet.has(u) || UI.inspect === u, false);
    if (u.isHeli && u.side === G.player && UI.offStation(u)) R.offTri(c, sx - s * 0.75 - 11, sy, 1);
    if (u.grp && u.side === G.player) {
      const t = 'G' + u.grp, tx = sx + s * 0.75 + 2, ty = sy - s * 0.5 - 3;
      c.font = 'bold 10px Segoe UI, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.7)'; c.strokeText(t, tx, ty);
      c.fillStyle = '#bfe0ff'; c.fillText(t, tx, ty);
    }
  }
  // hold Alt: every collapsed group's units at their real positions, half transparent, with a faint tie to the group icon
  if (UI.keys.alt || UI.altView) {
    c.save(); c.globalAlpha = 0.5;
    for (const g of groups) {
      const [gx, gy] = R.w2s(g.x, g.y);
      for (const u of g.members) {
        const [sx, sy] = R.w2s(u.x, u.y);
        if (sx < -40 || sy < -40 || sx > R.W + 40 || sy > R.H + 40) continue;
        c.strokeStyle = 'rgba(191,224,255,0.5)'; c.lineWidth = 1; c.setLineDash([3, 4]);
        c.beginPath(); c.moveTo(gx, gy); c.lineTo(sx, sy); c.stroke(); c.setLineDash([]);
        R.drawUnit(c, u, sx, sy, s, selSet.has(u) || UI.inspect === u, false);
      }
    }
    c.restore();
  }
  R.drawGroups(c, groups);
};

// red warning triangle to the left of an icon: units not on their station
R.offTri = function (c, x, y, n) {
  c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 6, y + 5); c.lineTo(x - 6, y + 5); c.closePath();
  c.fillStyle = '#ff3b2a'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(0,0,0,0.8)'; c.stroke();
  c.fillStyle = '#fff'; c.font = 'bold 8px Segoe UI, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n > 1 ? n : '!', x, y + 1.5);
};
R.drawGroups = function (c, groups) {
  const s = R.iconSize(), w = Math.round(s * 1.5), h = Math.round(s);
  for (const g of groups) {
    const [sx, sy] = R.w2s(g.x, g.y);
    if (sx < -60 || sy < -60 || sx > R.W + 60 || sy > R.H + 60) continue;
    const m = g.members;
    // stacked cards behind the main icon
    for (let k = Math.min(2, m.length - 1); k >= 1; k--) {
      c.fillStyle = SIDE_FILL[G.player]; c.fillRect(sx - w / 2 + k * 3, sy - h / 2 - k * 3, w, h);
      c.strokeStyle = '#101010'; c.lineWidth = 1.2; c.strokeRect(sx - w / 2 + k * 3 + 0.5, sy - h / 2 - k * 3 + 0.5, w - 1, h - 1);
    }
    const hp = m.reduce((a, u) => a + U.clamp(u.hp / u.def.hp, 0, 1), 0) / m.length;
    const proxy = Object.create(g.lead);
    proxy.hp = hp * g.lead.def.hp; proxy.supp = Math.max(...m.map(u => u.supp)); proxy.passenger = null;
    proxy.routed = m.some(u => u.routed);
    // the icon marks the formation's spot: it doesn't turn or climb with the lead unit (a circling plane would spin it)
    if (g.lead.isHeli) { proxy.heading = G.west(G.player) ? 0 : Math.PI; Object.defineProperty(proxy, 'isHeli', { value: false }); proxy.speedNow = 0; }
    proxy._ammo = m.reduce((a, u) => a + L.ammoFrac(u), 0) / m.length;
    R.drawUnit(c, proxy, sx, sy, s, UI.inspect && m.includes(UI.inspect), false, false, true);
    if (g.off) R.offTri(c, sx - w / 2 - 11, sy, g.off);
    const tx = sx + w / 2 + 8, ty = sy - h / 2 - 6;
    c.font = 'bold 11px Segoe UI, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const t = `G${g.id} ×${m.length}`;
    c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.strokeText(t, tx, ty);
    c.fillStyle = '#bfe0ff'; c.fillText(t, tx, ty);
    if (G.cam.z > 0.3) {
      const label = g.same ? G.uname(g.lead) : `${m.length} units`;
      c.font = '10px Segoe UI, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top';
      c.strokeText(label, sx, sy + h / 2 + 5); c.fillStyle = '#f2f2e6'; c.fillText(label, sx, sy + h / 2 + 5);
    }
  }
};

R.drawUnit = function (c, u, sx, sy, s, sel, ghost, preview, noLabel) {
  const def = u.def, w = Math.round(s * 1.5), h = Math.round(s);
  let y = sy;
  if (u.isHeli && !ghost) {
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(sx, sy, w * 0.35, h * 0.18, 0, 0, Math.PI * 2); c.fill();
    y = sy - h * 1.1;
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, y + h / 2); c.stroke();
  }
  // boats under way leave a wake
  if (def.type === 'boat' && !ghost && !preview && u.speedNow > 1) {
    const L = h * (1.2 + Math.min(1.5, u.speedNow / 10)), bx = -Math.cos(u.heading), by = -Math.sin(u.heading), nx = -by, ny = bx;
    c.strokeStyle = 'rgba(235,245,255,0.6)'; c.lineWidth = 1.5; c.beginPath();
    c.moveTo(sx + nx * w * 0.2, sy + ny * w * 0.2); c.lineTo(sx + bx * L + nx * L * 0.45, sy + by * L + ny * L * 0.45);
    c.moveTo(sx - nx * w * 0.2, sy - ny * w * 0.2); c.lineTo(sx + bx * L - nx * L * 0.45, sy + by * L - ny * L * 0.45); c.stroke();
  }
  const oldA = c.globalAlpha;
  if (ghost) c.globalAlpha = 0.4;
  // heading tick
  if (!ghost && !preview && def.type !== 'inf') {
    c.strokeStyle = '#111'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(sx, y); c.lineTo(sx + Math.cos(u.heading) * h * 1.15, y + Math.sin(u.heading) * h * 1.15); c.stroke();
    c.strokeStyle = SIDE_FILL[u.side]; c.lineWidth = 1.4; c.stroke();
  }
  const x0 = sx - w / 2, y0 = y - h / 2;
  c.fillStyle = SIDE_FILL[u.side];
  c.fillRect(x0, y0, w, h);
  if (ghost) c.setLineDash([3, 2]);
  c.lineWidth = sel ? 2.5 : 1.2; c.strokeStyle = sel ? '#ffffff' : '#101010';
  c.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1); c.setLineDash([]);
  R.symbol(c, def, sx, y, w, h);
  if (ghost) {
    c.fillStyle = '#fff'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('?', sx + w / 2 + 5, y0 + 4);
    c.globalAlpha = oldA; return;
  }
  if (preview) return;
  // health bar
  const hpR = U.clamp(u.hp / def.hp, 0, 1);
  c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(x0, y0 - 5, w, 4);
  c.fillStyle = hpR > 0.6 ? '#62d84e' : hpR > 0.3 ? '#e8c43a' : '#e8483a';
  c.fillRect(x0 + 0.5, y0 - 4.5, (w - 1) * hpR, 3);
  // ammo bar (own units only; supply units show their stock in gold instead)
  if (u.side === G.player) {
    const stock = u.def.supply > 0, f = stock ? U.clamp(u.supply / u.def.supply, 0, 1) : (u._ammo != null ? u._ammo : L.ammoFrac(u));
    if (stock || u.weapons.length) {
      c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(x0, y0 - 8, w, 3);
      c.fillStyle = stock ? '#e6c84a' : f < L.LOW ? '#ff7a4a' : '#5fb4ff';
      c.fillRect(x0 + 0.5, y0 - 7.5, (w - 1) * f, 2);
    }
    if (u.autoSup) { c.fillStyle = '#5fb4ff'; c.font = 'bold 9px sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('↺', x0 - 2, y0 - 6); }
  }
  // suppression bar
  if (u.supp > 2) {
    c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(x0, y0 + h + 1, w, 3);
    c.fillStyle = u.supp > 70 ? '#ff4a2a' : u.supp > 40 ? '#ff9a2a' : '#f0e05a';
    c.fillRect(x0 + 0.5, y0 + h + 1.5, (w - 1) * u.supp / 100, 2);
  }
  if (u.routed) { c.fillStyle = '#ff4a2a'; c.font = 'bold 13px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('!', x0 + w + 3, y); }
  if (u.passenger) { c.fillStyle = '#fff'; c.fillRect(x0 + w - 5, y0 + 1, 4, 4); c.strokeStyle = '#000'; c.lineWidth = 0.8; c.strokeRect(x0 + w - 5, y0 + 1, 4, 4); }
  if (u.stance === 2) { c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.beginPath(); c.arc(x0 - 5, y, 3, 0, Math.PI * 2); c.stroke(); }
  else if (u.stance === 1) { c.fillStyle = '#ffe080'; c.beginPath(); c.arc(x0 - 5, y, 2.5, 0, Math.PI * 2); c.fill(); }
  if (G.cam.z > 0.55 && !noLabel) {
    c.font = '10px Segoe UI, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top';
    c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.65)';
    const label = G.uname(u) + (u.passenger ? ' + ' + u.passenger.def.name : '');
    c.strokeText(label, sx, y0 + h + 5); c.fillStyle = '#f2f2e6'; c.fillText(label, sx, y0 + h + 5);
  }
  c.globalAlpha = oldA;
};

R.symbol = function (c, def, cx, cy, w, h) {
  c.strokeStyle = '#111'; c.fillStyle = '#111'; c.lineWidth = 1.3;
  const l = cx - w / 2 + 2, r = cx + w / 2 - 2, t = cy - h / 2 + 2, b = cy + h / 2 - 2;
  const X = () => { c.moveTo(l, t); c.lineTo(r, b); c.moveTo(r, t); c.lineTo(l, b); };
  const E = (k = 1) => { c.moveTo(cx + w * 0.3 * k, cy); c.ellipse(cx, cy, w * 0.3 * k, h * 0.24 * k, 0, 0, Math.PI * 2); };
  c.beginPath();
  switch (def.cat) {
    case 'TNK': if (def.type === 'inf') { c.moveTo(l, b); c.lineTo(r, t); c.moveTo(l + w * 0.18, b); c.lineTo(r, t + h * 0.3); } else E(); break; // shock cavalry: doubled cavalry slash
    case 'TRN': E(0.8); X(); break;
    case 'INF': X(); break;
    case 'SUP': if (def.type === 'inf') X(); else E(0.8);
      c.moveTo(cx - w * 0.18, cy + h * 0.05); c.lineTo(cx, cy - h * 0.32); c.lineTo(cx + w * 0.18, cy + h * 0.05); break;
    case 'REC': c.moveTo(l, b); c.lineTo(r, t); if (def.type === 'veh') E(0.6); if (def.type === 'heli') { c.moveTo(cx - w * 0.2, cy - h * 0.15); c.lineTo(cx + w * 0.2, cy + h * 0.15); } break;
    case 'AA': c.moveTo(l + 2, b); c.quadraticCurveTo(cx, t - 4, r - 2, b); if (def.type === 'inf') { c.moveTo(cx - 3, cy); c.lineTo(cx + 3, cy + 4); c.moveTo(cx + 3, cy); c.lineTo(cx - 3, cy + 4); } break;
    case 'ART': c.stroke(); c.beginPath(); c.arc(cx, cy, h * 0.17, 0, Math.PI * 2); c.fill();
      if (def.weapons.some(wp => wp[0] === 'M26' || wp[0] === 'GRAD')) { c.beginPath(); c.arc(cx - w * 0.22, cy, h * 0.11, 0, Math.PI * 2); c.arc(cx + w * 0.22, cy, h * 0.11, 0, Math.PI * 2); c.fill(); }
      c.beginPath(); break;
    case 'AIR': c.moveTo(cx, cy); c.ellipse(cx - w * 0.17, cy, w * 0.17, h * 0.2, 0, 0, Math.PI * 2); c.moveTo(cx + w * 0.34, cy); c.ellipse(cx + w * 0.17, cy, w * 0.17, h * 0.2, 0, 0, Math.PI * 2); break;
    case 'HEL': c.moveTo(l, t); c.lineTo(cx, cy); c.lineTo(l, b); c.closePath(); c.moveTo(r, t); c.lineTo(cx, cy); c.lineTo(r, b); c.closePath(); c.fill(); break;
    case 'NAV': // a hull and a short mast
      c.moveTo(l + 1, cy + h * 0.02); c.lineTo(r - 1, cy + h * 0.02); c.lineTo(r - w * 0.14, b - 1); c.lineTo(l + w * 0.14, b - 1); c.closePath();
      c.moveTo(cx, cy + h * 0.02); c.lineTo(cx, t + 1); c.moveTo(cx - w * 0.12, t + h * 0.18); c.lineTo(cx + w * 0.12, t + h * 0.18); break;
    case 'LOG':
      c.stroke(); c.beginPath();
      c.font = `bold ${Math.round(h * 0.55)}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(def.depot ? 'DEP' : def.airfield ? 'AF' : def.cmd ? 'HQ' : 'SUP', cx, cy + 1);
      break;
  }
  c.stroke();
};

R.drawMinimap = function () {
  const mc = UI.mm, m = mc.getContext('2d'), k = mc.width / T.WX;
  m.drawImage(T.mini, 0, 0);
  for (const zn of T.zones) {
    m.beginPath(); m.arc(zn.x * k, zn.y * k, Math.max(4, zn.r * k), 0, Math.PI * 2);
    m.fillStyle = zn.owner === 'B' ? 'rgba(90,150,255,0.6)' : zn.owner === 'R' ? 'rgba(255,90,70,0.6)' : 'rgba(255,255,255,0.4)';
    m.fill();
    m.fillStyle = '#000'; m.font = 'bold 9px sans-serif'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText(zn.name, zn.x * k, zn.y * k);
  }
  for (const u of G.units) {
    if (!u.alive || u.mountedIn) continue;
    if (u.side !== G.player && !u.visible[G.player]) continue;
    m.fillStyle = u.side === 'B' ? '#4aa0ff' : '#ff4a3a';
    m.fillRect(u.x * k - 1.5, u.y * k - 1.5, 3, 3);
  }
  const [ax, ay] = R.s2w(0, 0), [bx, by] = R.s2w(R.W, R.H);
  m.strokeStyle = '#fff'; m.lineWidth = 1;
  m.strokeRect(ax * k, ay * k, (bx - ax) * k, (by - ay) * k);
};

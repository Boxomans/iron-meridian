// ---- which weapons send a unit back to rearm when they run out, set per unit type and weapon (the panel's toggles)
// Planes return to base once every weapon marked for it is empty; helicopters and ground units go to resupply when a
// marked weapon runs low (under a quarter) or the marked weapons together are low. Unmarked weapons can run dry freely.
G.rtbCfg = { B: {}, R: {} };
// the default: missiles, bombs, rockets, ARMs, artillery and main guns matter; machine guns, small arms, smoke and
// aircraft cannon don't (a plane with nothing but guns returns when its guns are empty)
G.rtbDefault = function (def, i) {
  const ws = def.weapons.map(([k]) => W[k]), w = ws[i];
  if (!w) return false;
  const plane = !!def.plane;
  const matters = w2 => {
    if (!w2 || w2.k === 'SMOKE') return false;
    if (plane) return !!(w2.ms || w2.bomb || w2.arm || (w2.fwd && !w2.ms && !w2.bomb && (w2.am || 0) < 100)); // rockets have small loads
    if (w2.ms || w2.ind || w2.arm || (w2.ap || 0) >= 8 || (w2.he || 0) >= 3) return true;
    if (def.type === 'heli' && w2.k !== 'SA' && w2.k !== 'AA' && (w2.am || 0) < 100) return true; // helicopter rocket pods
    return false;
  };
  if (plane) return ws.some(matters) ? matters(w) : w.k !== 'SMOKE';
  if (i === 0 && w.k !== 'SMOKE') return true; // a ground unit's or helicopter's main weapon always counts
  return matters(w);
};
G.rtbOn = function (u, i) {
  const m = G.rtbCfg[u.side] && G.rtbCfg[u.side][u.def.key];
  return m && m[i] != null ? m[i] : G.rtbDefault(u.def, i);
};
G.setRtb = function (side, key, i, v) { const m = (G.rtbCfg[side][key] = G.rtbCfg[side][key] || {}); m[i] = v; };

// the rearm threshold, per unit (the panel's "Rearm at" button, for a unit or a whole group): a ground unit or helicopter
// goes to resupply once any marked weapon is down to it, a plane returns once every marked weapon is. 0% = only when empty
G.REARM_STEPS = [0.33, 0.5, 0.1, 0];
G.rearmAt = u => u.rearmAt != null ? u.rearmAt : u.def.plane ? 0 : 0.33;
G.cycleRearm = function (sel) {
  const us = sel.filter(u => u.alive && u.side === G.player && u.weapons.some(s => s.max > 0) && !u.def.static && !(L.isTruck && L.isTruck(u)));
  if (!us.length) return;
  const cur = G.rearmAt(us[0]), nx = G.REARM_STEPS[(G.REARM_STEPS.indexOf(cur) + 1) % G.REARM_STEPS.length];
  for (const u of us) u.rearmAt = nx;
  G.msg(`${us.length > 1 ? us.length + ' units' : us[0].def.name} ${us.every(u => u.def.plane) ? 'return to base' : 'go to rearm'} ${nx ? 'at ' + Math.round(nx * 100) + '% ammo' : 'only when out of ammo'}`, G.player);
};
const lowOn = (s, t) => t <= 0 ? s.ammo <= 0 : s.ammo / s.max <= t;
// planes: every weapon that matters down to the threshold
A.dry = function (u) {
  const marked = u.weapons.map((s, i) => [s, i]).filter(([s, i]) => s.max > 0 && G.rtbOn(u, i));
  if (!marked.length) return null;
  const t = G.rearmAt(u);
  if (marked.every(([s]) => lowOn(s, t))) return t > 0 && marked.some(([s]) => s.ammo > 0) ? `ammunition down to ${Math.round(t * 100)}%` : marked.every(([s]) => s.w.bomb) ? 'bombs gone' : 'out of ammunition';
  return null;
};
// helicopters and ground units: low on what matters
L.ammoFracRtb = function (u) {
  let a = 0, n = 0;
  u.weapons.forEach((s, i) => { if (s.max > 0 && G.rtbOn(u, i)) { a += s.ammo / s.max; n++; } });
  return n ? a / n : 1;
};
L.lowAmmo = u => { const t = G.rearmAt(u); return u.weapons.some((s, i) => s.max > 0 && G.rtbOn(u, i) && lowOn(s, t)); };

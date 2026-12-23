// ---- flares and chaff: an aircraft or helicopter shot at by a guided missile dispenses a decoy of the right kind, if it
// has any left, and may spoof it: flares against heat-seekers, chaff against radar-guided missiles. Command-guided
// missiles (Blowpipe, Javelin, Rapier) and guns can't be decoyed. Counts refill with the rest of the load: planes on
// their base, helicopters when they rearm.

// a guided anti-air missile's seeker: 'ir' (heat-seeking), 'radar', or 'cmd' (command-guided by the operator: no decoy works)
const CM_IR = /Sidewinder|AIM-9|Atoll|K-13|R-60|Aphid|R-3S|R-13|R-73|Stinger|Igla|Strela|Redeye|Chaparral|Mistral|Tan-SAM|Grail|Gremlin|Gopher|Gaskin/i;
const CM_CMD = /Blowpipe|Javelin|Rapier|Sea Wolf/i;
G.seeker = function (w) {
  if (!w || !w.ms || w.k !== 'AA') return null;
  if (w._sk) return w._sk;
  return (w._sk = CM_CMD.test(w.n) ? 'cmd' : CM_IR.test(w.n) ? 'ir' : 'radar');
};
// how likely one decoy spoofs a missile of this kind: older seekers fall for it more, the newest least
G.decoyChance = function (w, kind) {
  if (kind === 'ir') return /AIM-9B|Atoll|K-13|Strela-2|Redeye/i.test(w.n) ? 0.65 : /AIM-9L|Stinger|Igla|R-73|Mistral/i.test(w.n) ? 0.4 : 0.52;
  return /Patriot|S-300|SA-10|Phoenix|SM-2/i.test(w.n) ? 0.3 : /Nike|SA-2|Dvina|Terrier|Bloodhound|Sparrow/i.test(w.n) ? 0.55 : 0.45;
};

// loads: late Cold War aircraft carry both (ALE-40 / ASO-2V era dispensers), their helicopters flares; the late-1960s jets
// a few chaff bundles in the airbrakes and pylons (flare dispensers came later)
{
  const late60 = d => (d.wings || []).some(k => /-vn$|cvg-ecw60/.test(k));
  for (const d of Object.values(DEFS)) {
    if (!(d.plane || d.type === 'heli')) continue;
    const era = d.era || (/^[br]_/.test(d.key) ? 'cw' : null);
    if (era === 'cw') { d.flares = d.plane ? 30 : 16; if (d.plane) d.chaff = 30; }
    else if (era === 'ecw' && d.plane && late60(d)) d.chaff = 8;
  }
}
G.cmGet = (u, k) => { if (u[k] == null) u[k] = u.def[k] || 0; return u[k]; };

// at launch: the target dispenses and the missile may be spoofed (the shot is already rolled as a hit or a miss)
{
  const fire = G.fire;
  G.fire = function (sh, s, tg, d, moving) {
    const n = G.projectiles.length;
    const r = fire.apply(this, arguments);
    const kind = tg && tg.airborne ? G.seeker(s.w) : null;
    if (kind === 'ir' || kind === 'radar') {
      const key = kind === 'ir' ? 'flares' : 'chaff';
      if (G.cmGet(tg, key) > 0) {
        tg[key]--;
        tg.cmT = G.time; tg.cmKind = kind;
        G.fx({ k: 'flash', x: tg.x, y: tg.y, life: 0.7 });
        const p = G.projectiles[G.projectiles.length - 1];
        if (G.projectiles.length > n && p && p.kind === 'missile' && p.tg === tg && p.hit && Math.random() < G.decoyChance(s.w, kind)) { p.hit = false; p.decoyed = kind; }
      }
    }
    return r;
  };
}

// refilling: a plane on its base tops up with its turnaround; a helicopter as its weapons are rearmed
{
  const step = G.step;
  G.step = function (dt) {
    step.apply(this, arguments);
    for (const u of G.units) {
      if (!u.alive || !(u.def.flares || u.def.chaff)) continue;
      if (u.pl && u.pl.state === 'park') {
        for (const k of ['flares', 'chaff']) if (u.def[k]) u[k] = Math.min(u.def[k], G.cmGet(u, k) + u.def[k] / (A.TURN || 60) * dt);
      } else if (u.isHeli) {
        const af = L.ammoFrac(u);
        if (u._cmAF != null && af > u._cmAF + 1e-4) for (const k of ['flares', 'chaff']) if (u.def[k]) u[k] = Math.min(u.def[k], Math.max(G.cmGet(u, k), Math.round(u.def[k] * af)));
        u._cmAF = af;
      }
    }
  };
}
// the counter, for the unit panel
G.cmText = function (u) {
  const parts = [];
  for (const [k, nm] of [['flares', 'Flares'], ['chaff', 'Chaff']]) if (u.def[k]) { const v = Math.floor(G.cmGet(u, k)); parts.push(`<span class="dim">${nm}</span> <span class="${v === 0 ? 'bad' : v < u.def[k] * 0.25 ? 'warn' : ''}">${v}/${u.def[k]}</span>`); }
  return parts.join(' · ');
};

// ---- notching: a plane whose warning receiver picks up a radar-guided missile homing on it turns to put the missile on
// its beam, flying across the radar's line of sight so its Doppler drops into the ground clutter and the radar loses it.
// Semi-active (SARH) missiles ride the launcher's radar the whole way, so they are notched at once; active-radar (ARH)
// ones fly out silently on the launcher's guidance and switch on their own seeker only for the last stretch, so the
// target only knows to notch once the missile is within G.ARH_ACTIVE. Command-guided radar SAMs (the SA-2 and its
// kind, Patriot, S-300) track it with a ground radar that is far harder to fool. Helicopters can't notch.
G.ARH_ACTIVE = 15000;
const NOTCH_ARH = /Phoenix|AIM-54|AMRAAM|AIM-120|R-77/i;
const NOTCH_CMD = /Nike|Dvina|SA-2|Neva|SA-3|Krug|SA-4|Osa|Roland|9M311|Patriot|S-300/i;
G.guidance = function (w) {
  if (G.seeker(w) !== 'radar') return null;
  if (w._gd) return w._gd;
  return (w._gd = NOTCH_ARH.test(w.n) ? 'arh' : NOTCH_CMD.test(w.n) ? 'cmd' : 'sarh');
};
G.notchChance = (w, tg) => ({ sarh: 0.4, arh: 0.35, cmd: 0.15 }[G.guidance(w)] || 0) * ((tg.alt || 300) < 400 ? 1.25 : 1);
{
  const step = G.step;
  G.step = function (dt) {
    for (const p of G.projectiles) {
      if (p.kind !== 'missile' || p.dead || p.nDone) continue;
      const tg = p.tg, g = G.guidance(p.w);
      if (!g || !tg || !tg.alive || !tg.airborne) { p.nDone = true; continue; }
      // a semi-active missile needs its launcher's radar on the target to the end: lose that and it flies on blind
      if (g === 'sarh' && (!p.by || !p.by.alive || p.by.emcon)) { p.hit = false; p.nDone = true; continue; }
      if (!tg.def.plane || !tg.pl || tg.pl.state !== 'air') continue;
      const d = U.dist(p.x, p.y, tg.x, tg.y);
      if (g === 'arh' && d > G.ARH_ACTIVE) continue; // still silent: nothing on the warning receiver yet
      if (p.nT == null) { p.nT = G.time + 1 + Math.random() * 2; continue; } // the crew takes a moment to react
      if (G.time < p.nT) continue;
      p.nDone = true;
      if (d / p.speed < 1.5) continue; // too late: it arrives before the turn can take effect
      tg.notch = { p, until: G.time + d / p.speed + 1.5 };
      if (p.hit && Math.random() < G.notchChance(p.w, tg)) { p.hit = false; p.notched = true; }
    }
    step.apply(this, arguments);
  };
}
// the heading a notching plane wants: the missile on its beam, turning the shorter way
G.notchWant = function (u) {
  const n = u.notch;
  if (!n || G.time > n.until || n.p.dead) { u.notch = null; return null; }
  const a = Math.atan2(u.y - n.p.y, u.x - n.p.x), l = a + Math.PI / 2, r = a - Math.PI / 2;
  return Math.abs(U.angDiff(u.heading, l)) < Math.abs(U.angDiff(u.heading, r)) ? l : r;
};

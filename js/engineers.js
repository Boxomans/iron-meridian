'use strict';
// ---------- combat engineers for every army that had them ----------
// Most rosters had no engineer unit, so a destroyed depot could never be rebuilt. For each nation and era that fields
// line infantry but has no engineers of its own, an engineer squad is made from its basic rifle squad (same men and
// arms, a little dearer), under the name that army used. Armies that had no engineering arm (the Zulu, the Plains
// nations, the Arab irregulars of the Hejaz, Japan before its modern army) get none. ORB.roster gives every orbat
// without engineers three squads of its nation's.
const ENG_RE = /engineer|sap+er|pionier|pioneer|sapeur|génie|genie/i;
const ENG_SKIP = new Set(['ZU', 'LK', 'CM', 'HJ', 'nap-JP', 'mid-JP']);
const ENG_NAMES = {
  UK: { nap: 'Royal Sappers and Miners', mid: 'Royal Engineers Company', col: 'Royal Engineers Company', ww1: 'Royal Engineers Field Company', ww2: 'Royal Engineers Section', ecw: 'Royal Engineers Troop', cw: 'Royal Engineers Troop' },
  FR: { nap: 'Sapeurs du Génie', mid: 'Sapeurs du Génie', col: 'Sapeurs du Génie', ww1: 'Sapeurs-Mineurs du Génie', ww2: 'Section du Génie', ecw: 'Section du Génie', cw: 'Section du Génie' },
  RU: { nap: 'Pioneer Company (Sappers)', mid: 'Sapper Company', col: 'Sapper Company', ww1: 'Sapper Company' },
  SU: { ww2: 'Sapper Platoon', ecw: 'Sapery (Sappers)', cw: 'Sapery (Sappers)' },
  US: { nap: 'Corps of Engineers Company', mid: 'U.S. Engineer Battalion Company', col: 'Engineer Company', ww1: 'Engineer Company (Sappers)', ww2: 'Engineer Squad', ecw: 'Combat Engineer Squad', cw: 'Combat Engineers' },
  DE: { ww1: 'Pioniere', ww2: 'Pioniere' },
  FRG: { ecw: 'Pioniere (Bundeswehr)', cw: 'Pioniere (Bundeswehr)' },
  GDR: { cw: 'Pioniere (NVA)' },
  OT: { ww1: 'İstihkâm Sappers' },
  IT: { ww1: 'Genieri Zappatori (Sappers)', ww2: 'Guastatori (Assault Engineers)' },
  JP: { col: 'Kōhei (Engineers)', ww1: 'Kōhei (Engineers)', ww2: 'Engineer Squad (Kōhei)', ecw: 'JGSDF Engineers', cw: 'JGSDF Engineers' },
  KP: { ecw: 'KPA Engineers', cw: 'KPA Engineers' },
  KR: { ecw: 'ROK Army Engineers', cw: 'ROK Army Engineers' },
  PL: { cw: 'Saperzy (Sappers)' },
  CS: { cw: 'Ženisté (Engineers)' },
  EG: { cw: 'Egyptian Army Engineers' },
  SY: { cw: 'Syrian Army Engineers' },
  IQ: { cw: 'Iraqi Army Engineers' },
};
{
  for (const d of UNIT_LIST) if (d.type === 'inf' && ENG_RE.test(d.name)) d.eng = true;
  const made = [];
  for (const e of ERAS) for (const n of NATIONS) {
    if (ENG_SKIP.has(n.id) || ENG_SKIP.has(e.id + '-' + n.id)) continue;
    const own = UNIT_LIST.filter(d => d.nation === n.id && d.era === e.id && d.buy !== false);
    if (!own.length || own.some(d => d.eng)) continue;
    // the basic rifle squad: the cheapest foot infantry of some size that isn't a command, supply or weapons team
    // (regulars only: never militia, levies, native auxiliaries or warriors), the median-priced one
    const IRREG = /team|crew|sniper|scout|recon|command|hq|staff|militia|opolch|cossack|levy|levies|native|irregular|samurai|warrior|volunteer|partisan|ronin|ashigaru|contingent|tribal|guerr|bashi|sepoy|askari|auxil|machine|\bMG\b|gruppe \(MG|mortar|flame/i;
    const regs = own.filter(d => d.type === 'inf' && d.cat === 'INF' && !d.cmd && !d.supply && d.speed > 0 && d.weapons.length && d.hp >= 6 && !IRREG.test(d.name)
      && !d.weapons.some(w => /PIKE|SPEAR|ASSEGAI|KATANA|BOW|TRADEMUSKET/.test(w[0]))).sort((a, b) => a.cost - b.cost);
    const base = regs[Math.floor((regs.length - 1) / 2)];
    if (!base) continue;
    const key = `${e.id}_${n.id.toLowerCase()}_eng`;
    if (DEFS[key]) continue;
    const name = (ENG_NAMES[n.id] && ENG_NAMES[n.id][e.id]) || `${n.name} Engineers`;
    const d = Object.assign({}, base, { key, name, cost: Math.round(base.cost * 1.25), eng: true, engBase: base.key });
    DEFS[key] = d; UNIT_LIST.push(d); HIST.push(d);
    made.push(key);
  }
  if (typeof window !== 'undefined') window.ENG_MADE = made;
}

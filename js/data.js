'use strict';
// ---------- weapons & units ----------
// Stats are this game's own abstractions (armor/AP on a 0-24 scale, ranges in metres).
// kind: SA small arms, KE kinetic, HEAT shaped charge, HE blast, AA anti-air missile,
//       ARTY indirect HE, SMOKE indirect smoke
// rg ground range, rh vs helicopters, ap penetration, he blast damage, sup suppression,
// acc base accuracy, mov accuracy factor while moving (0 = must stop), rt reload (s),
// sal shots per salvo, si interval inside salvo, am ammo, ms missile speed (m/s),
// rad blast radius, ind indirect, mn minimum range, disp dispersion (m)
const OP = { poor: 1100, med: 1600, good: 2200, vg: 2800, exc: 3400 };
const OPTICS_NAME = { 1100: 'Poor', 1600: 'Medium', 2200: 'Good', 2800: 'Very good', 3400: 'Exceptional' };

const W = {
  // small arms
  M16: { n: 'M16A2', k: 'SA', rg: 450, he: 0.22, sup: 6, acc: 0.35, mov: 0.5, rt: 1.2, am: 400 },
  M249: { n: 'M249 SAW', k: 'SA', rg: 550, he: 0.3, sup: 10, acc: 0.3, mov: 0.4, rt: 1, am: 300 },
  M60: { n: 'M60 GPMG', k: 'SA', rg: 700, he: 0.3, sup: 10, acc: 0.3, mov: 0.5, rt: 1, am: 300 },
  G3: { n: 'G3A3', k: 'SA', rg: 500, he: 0.24, sup: 6, acc: 0.35, mov: 0.5, rt: 1.2, am: 400 },
  MG3: { n: 'MG3', k: 'SA', rg: 700, he: 0.32, sup: 11, acc: 0.3, mov: 0.4, rt: 1, am: 300 },
  AK74: { n: 'AK-74', k: 'SA', rg: 450, he: 0.22, sup: 6, acc: 0.34, mov: 0.5, rt: 1.2, am: 400 },
  RPK: { n: 'RPK-74', k: 'SA', rg: 550, he: 0.28, sup: 9, acc: 0.3, mov: 0.4, rt: 1, am: 300 },
  PKM: { n: 'PKM', k: 'SA', rg: 700, he: 0.32, sup: 11, acc: 0.3, mov: 0.4, rt: 1, am: 300 },
  PKT: { n: 'PKT 7.62mm', k: 'SA', rg: 800, he: 0.3, sup: 10, acc: 0.3, mov: 0.6, rt: 1, am: 500 },
  M2HB: { n: 'M2HB .50 cal', k: 'KE', rg: 1100, rh: 800, ap: 1, he: 0.45, sup: 12, acc: 0.3, mov: 0.6, rt: 1, am: 300 },
  KPVT: { n: 'KPVT 14.5mm', k: 'KE', rg: 1200, rh: 900, ap: 2, he: 0.5, sup: 12, acc: 0.3, mov: 0.6, rt: 1.1, am: 250 },
  NSVT: { n: 'NSVT 12.7mm', k: 'KE', rg: 1100, rh: 900, ap: 1, he: 0.45, sup: 11, acc: 0.3, mov: 0.6, rt: 1, am: 300 },
  // short-range AT / assault
  M72: { n: 'M72 LAW', k: 'HEAT', rg: 250, ap: 7, he: 0.5, sup: 15, acc: 0.45, rt: 4, am: 6 },
  CARLG: { n: 'Carl Gustaf M2', k: 'HEAT', rg: 450, ap: 11, he: 0.8, sup: 18, acc: 0.5, rt: 5, am: 8 },
  PZF44: { n: 'Panzerfaust 44', k: 'HEAT', rg: 300, ap: 9, he: 0.6, sup: 15, acc: 0.45, rt: 5, am: 6 },
  RPG7: { n: 'RPG-7V', k: 'HEAT', rg: 300, ap: 9, he: 0.6, sup: 15, acc: 0.42, rt: 5, am: 6 },
  RPG16: { n: 'RPG-16', k: 'HEAT', rg: 400, ap: 10, he: 0.6, sup: 15, acc: 0.48, rt: 5, am: 6 },
  FLASH: { n: 'M202 FLASH', k: 'HE', rg: 250, he: 1.4, rad: 18, sup: 40, acc: 0.5, rt: 6, am: 4 },
  RPO: { n: 'RPO Rys', k: 'HE', rg: 250, he: 1.5, rad: 18, sup: 40, acc: 0.5, rt: 6, am: 4 },
  // ATGMs
  DRAGON: { n: 'M47 Dragon', k: 'HEAT', rg: 1000, ap: 14, he: 0.5, sup: 20, acc: 0.65, rt: 9, am: 6, ms: 110 },
  MILAN: { n: 'MILAN', k: 'HEAT', rg: 1900, ap: 16, he: 0.5, sup: 20, acc: 0.72, rt: 8, am: 8, ms: 190 },
  TOW: { n: 'BGM-71C I-TOW', k: 'HEAT', rg: 3000, ap: 18, he: 0.6, sup: 22, acc: 0.75, rt: 9, am: 10, ms: 280 },
  TOW2: { n: 'BGM-71D TOW-2', k: 'HEAT', rg: 3000, ap: 21, he: 0.6, sup: 22, acc: 0.78, rt: 9, am: 10, ms: 280 },
  HOT: { n: 'HOT-2', k: 'HEAT', rg: 3200, ap: 20, he: 0.6, sup: 22, acc: 0.75, rt: 9, am: 10, ms: 250 },
  HELLFIRE: { n: 'AGM-114 Hellfire', k: 'HEAT', rg: 4000, ap: 24, he: 0.8, sup: 25, acc: 0.85, mov: 1, rt: 4, am: 16, ms: 400 },
  FAGOT: { n: '9K111 Fagot', k: 'HEAT', rg: 2000, ap: 15, he: 0.5, sup: 20, acc: 0.7, rt: 8, am: 8, ms: 180 },
  METIS: { n: '9K115 Metis', k: 'HEAT', rg: 1000, ap: 13, he: 0.5, sup: 20, acc: 0.68, rt: 8, am: 6, ms: 200 },
  KONKURS: { n: '9K113 Konkurs', k: 'HEAT', rg: 3000, ap: 18, he: 0.6, sup: 22, acc: 0.72, rt: 9, am: 10, ms: 200 },
  MALYUTKA: { n: '9M14 Malyutka', k: 'HEAT', rg: 2500, ap: 13, he: 0.5, sup: 18, acc: 0.5, rt: 12, am: 4, ms: 120 },
  KOBRA: { n: '9M112 Kobra', k: 'HEAT', rg: 3500, rh: 3000, ap: 18, he: 0.6, sup: 22, acc: 0.65, rt: 12, am: 4, ms: 350 },
  SHTURM: { n: '9K114 Shturm', k: 'HEAT', rg: 4000, rh: 3000, ap: 21, he: 0.7, sup: 24, acc: 0.8, mov: 1, rt: 5, am: 8, ms: 400 },
  // tank guns
  M256: { n: 'M256 120mm', k: 'KE', rg: 2100, ap: 20, he: 0.8, sup: 22, acc: 0.55, mov: 0.45, rt: 6, am: 40 },
  M68: { n: 'M68 105mm', k: 'KE', rg: 2000, ap: 15, he: 0.8, sup: 20, acc: 0.48, mov: 0.3, rt: 6.5, am: 45 },
  M68_M1: { n: 'M68A1 105mm', k: 'KE', rg: 2000, ap: 16, he: 0.8, sup: 20, acc: 0.52, mov: 0.45, rt: 6, am: 45 },
  RH120: { n: 'Rh-120 L/44', k: 'KE', rg: 2100, ap: 20, he: 0.8, sup: 22, acc: 0.55, mov: 0.45, rt: 6, am: 40 },
  L7: { n: 'L7A3 105mm', k: 'KE', rg: 2000, ap: 15, he: 0.8, sup: 20, acc: 0.5, mov: 0.35, rt: 6.5, am: 45 },
  D81M: { n: '2A46M 125mm', k: 'KE', rg: 2000, ap: 19, he: 0.9, sup: 22, acc: 0.45, mov: 0.3, rt: 7, am: 38 },
  D81: { n: '2A46 125mm', k: 'KE', rg: 2000, ap: 17, he: 0.9, sup: 22, acc: 0.42, mov: 0.25, rt: 7, am: 38 },
  D10T: { n: 'D-10T2S 100mm', k: 'KE', rg: 1800, ap: 11, he: 0.7, sup: 18, acc: 0.4, mov: 0.15, rt: 8, am: 40 },
  // autocannons
  M242: { n: 'M242 25mm', k: 'KE', rg: 1700, rh: 1500, ap: 5, he: 0.55, sup: 12, acc: 0.35, mov: 0.3, rt: 1.6, am: 90 },
  RH202: { n: 'Rh 202 20mm', k: 'KE', rg: 1500, rh: 1500, ap: 3, he: 0.4, sup: 10, acc: 0.35, mov: 0.3, rt: 1.4, am: 100 },
  A2A42: { n: '2A42 30mm', k: 'KE', rg: 1700, rh: 1600, ap: 5, he: 0.6, sup: 12, acc: 0.35, mov: 0.3, rt: 1.6, am: 90 },
  GROM: { n: '2A28 Grom 73mm', k: 'HEAT', rg: 1300, ap: 9, he: 0.8, sup: 16, acc: 0.35, mov: 0.15, rt: 5, am: 40 },
  // AA guns
  VULCAN: { n: 'M168 Vulcan 20mm', k: 'KE', rg: 1500, rh: 2000, ap: 2, he: 0.5, sup: 14, acc: 0.4, mov: 0.3, rt: 1.2, am: 120 },
  GEPARD35: { n: 'KDA 35mm twin', k: 'KE', rg: 1800, rh: 3000, ap: 4, he: 0.6, sup: 14, acc: 0.45, mov: 0.4, rt: 1.2, am: 100 },
  ZU23: { n: 'AZP-23 quad 23mm', k: 'KE', rg: 1600, rh: 2200, ap: 2, he: 0.5, sup: 14, acc: 0.42, mov: 0.35, rt: 1.2, am: 120 },
  A2A38: { n: '2A38 30mm twin', k: 'KE', rg: 1800, rh: 2800, ap: 4, he: 0.6, sup: 14, acc: 0.45, mov: 0.4, rt: 1.2, am: 100 },
  // AA missiles
  STINGER: { n: 'FIM-92 Stinger', k: 'AA', rh: 2800, he: 5, sup: 30, acc: 0.55, rt: 6, am: 4, ms: 600 },
  CHAPARRAL: { n: 'MIM-72 Chaparral', k: 'AA', rh: 4000, he: 6, sup: 30, acc: 0.55, rt: 7, am: 12, ms: 550 },
  IGLA: { n: '9K38 Igla', k: 'AA', rh: 2800, he: 5, sup: 30, acc: 0.55, rt: 6, am: 4, ms: 600 },
  OSA: { n: '9K33 Osa', k: 'AA', rh: 4500, he: 6, sup: 30, acc: 0.6, rt: 7, am: 6, ms: 600 },
  M9M311: { n: '9M311 SAM', k: 'AA', rh: 4200, he: 5.5, sup: 30, acc: 0.62, rt: 6, am: 8, ms: 650 },
  STRELA10: { n: '9K35 Strela-10', k: 'AA', rh: 3500, he: 5, sup: 30, acc: 0.55, rt: 7, am: 8, ms: 550 },
  // helicopter weapons
  HYDRA: { n: 'Hydra 70 rockets', k: 'HE', rg: 2000, ap: 3, he: 1.2, rad: 25, sup: 35, acc: 0.3, mov: 1, rt: 12, sal: 6, si: 0.15, am: 36 },
  S8: { n: 'S-8 rockets', k: 'HE', rg: 2000, ap: 3, he: 1.3, rad: 25, sup: 35, acc: 0.3, mov: 1, rt: 12, sal: 6, si: 0.15, am: 40 },
  S5: { n: 'S-5 rockets', k: 'HE', rg: 1700, ap: 2, he: 0.9, rad: 20, sup: 30, acc: 0.28, mov: 1, rt: 12, sal: 8, si: 0.12, am: 64 },
  M230: { n: 'M230 30mm', k: 'KE', rg: 1500, ap: 4, he: 0.7, sup: 14, acc: 0.35, mov: 1, rt: 1.5, am: 100 },
  M197: { n: 'M197 20mm', k: 'KE', rg: 1400, ap: 3, he: 0.5, sup: 12, acc: 0.35, mov: 1, rt: 1.4, am: 100 },
  GSH30: { n: 'GSh-30K 30mm', k: 'KE', rg: 1500, ap: 5, he: 0.8, sup: 14, acc: 0.35, mov: 1, rt: 1.6, am: 80 },
  YAKB: { n: 'YakB-12.7', k: 'KE', rg: 1200, ap: 1, he: 0.5, sup: 12, acc: 0.3, mov: 1, rt: 1.1, am: 150 },
  // artillery
  M30: { n: '107mm mortar HE', k: 'ARTY', ind: 1, rg: 5000, mn: 400, ap: 1, he: 1.8, rad: 28, sup: 40, rt: 4, burst: 8, rs: 20, rl: 1.5, am: 40, disp: 70 },
  M30S: { n: '107mm mortar smoke', k: 'SMOKE', ind: 1, rg: 5000, mn: 400, rt: 6, burst: 4, rs: 20, rl: 1.5, am: 10, disp: 50 },
  SANI: { n: '120mm mortar HE', k: 'ARTY', ind: 1, rg: 5500, mn: 450, ap: 1, he: 2.2, rad: 30, sup: 42, rt: 5, burst: 8, rs: 15, rl: 2, am: 36, disp: 80 },
  SANIS: { n: '120mm mortar smoke', k: 'SMOKE', ind: 1, rg: 5500, mn: 450, rt: 6, burst: 4, rs: 15, rl: 2, am: 10, disp: 55 },
  M185: { n: 'M185 155mm HE', k: 'ARTY', ind: 1, rg: 16000, mn: 1000, ap: 2, he: 3, rad: 40, sup: 55, rt: 15, burst: 6, rs: 40, rl: 4, am: 30, disp: 110 },
  M185S: { n: '155mm smoke', k: 'SMOKE', ind: 1, rg: 16000, mn: 1000, rt: 15, burst: 4, rs: 40, rl: 4, am: 8, disp: 80 },
  A2A31: { n: '2A31 122mm HE', k: 'ARTY', ind: 1, rg: 15000, mn: 900, ap: 1, he: 2.4, rad: 34, sup: 48, rt: 12, burst: 6, rs: 30, rl: 3, am: 40, disp: 100 },
  A2A31S: { n: '122mm smoke', k: 'SMOKE', ind: 1, rg: 15000, mn: 900, rt: 12, burst: 4, rs: 30, rl: 3, am: 8, disp: 80 },
  A2A33: { n: '2A33 152mm HE', k: 'ARTY', ind: 1, rg: 17000, mn: 1000, ap: 2, he: 3, rad: 40, sup: 55, rt: 15, burst: 6, rs: 40, rl: 4, am: 30, disp: 115 },
  // each M26 rocket scatters 644 M77 dual-purpose bomblets over roughly a 100 m patch: modelled as 10 small bursts
  // that pierce the thin top armor of APCs and guns
  M26: { n: 'M26 MLRS rockets (DPICM)', k: 'ARTY', ind: 1, rg: 30000, mn: 1500, ap: 1, he: 2, rad: 35, sup: 50, rt: 30, sal: 12, si: 0.5, rl: 15, am: 12, disp: 200,
    sub: 10, subR: 60, subW: { n: 'M77 bomblets', k: 'ARTY', ap: 4, he: 0.9, rad: 12, sup: 30, dp: true } },
  GRAD: { n: '9M22 Grad rockets', k: 'ARTY', ind: 1, rg: 20000, mn: 1500, ap: 1, he: 1.5, rad: 30, sup: 45, rt: 30, sal: 40, si: 0.5, rl: 6, am: 40, disp: 230 },
};

const CATS = [
  ['LOG', 'Logistics'], ['INF', 'Infantry'], ['SUP', 'Support / AT'], ['TNK', 'Tanks'],
  ['REC', 'Recon'], ['AA', 'Air defence'], ['ART', 'Artillery'], ['HEL', 'Helicopters'], ['AIR', 'Aircraft'], ['NAV', 'Boats'],
];
const DEFS = {}, UNIT_LIST = [];
function UD(key, name, side, cat, cost, o) {
  const d = Object.assign({
    key, name, side, cat, cost, type: 'veh', move: 'track', hp: 10, armor: [1, 1, 1, 1], speed: 60,
    optics: OP.med, stealth: 1, weapons: [], amph: false /* set from SWIM below */, cmd: false, supply: 0, transport: null, buy: true,
  }, o);
  if (d.type === 'inf') { d.move = 'foot'; if (!o.armor) d.armor = [0, 0, 0, 0]; if (!o.speed) d.speed = 14; if (!o.stealth) d.stealth = 1.4; }
  if (d.type === 'heli') d.move = 'air';
  if (d.type === 'boat') d.move = 'boat';
  d.turn = d.turn || { track: 1.5, wheel: 1.3, air: 2.2, foot: 9, boat: 0.9 }[d.move];
  DEFS[key] = d; UNIT_LIST.push(d);
}

// ======================= BLUFOR =======================
UD('b_m577', 'M577 Command Post', 'B', 'LOG', 60, { cmd: true, armor: [2, 1, 1, 1], speed: 55, weapons: [['M2HB']] });
UD('b_hmmwv_cp', 'HMMWV Command', 'B', 'LOG', 45, { cmd: true, move: 'wheel', armor: [1, 0, 0, 0], speed: 85, stealth: 1.25, weapons: [['M60']] });
UD('b_m35', 'M35 Supply Truck', 'B', 'LOG', 35, { move: 'wheel', armor: [0, 0, 0, 0], speed: 70, supply: 500, optics: OP.poor });
UD('b_hemtt', 'HEMTT Supply', 'B', 'LOG', 60, { move: 'wheel', armor: [1, 0, 0, 0], speed: 75, supply: 1100, optics: OP.poor });
UD('b_depot_truck', 'M977 Depot Truck', 'B', 'LOG', 80, { move: 'wheel', armor: [1, 0, 0, 0], speed: 65, supply: 1500, depotKit: true, optics: OP.poor });
UD('b_depot', 'Supply Depot', 'B', 'LOG', 120, { buy: false, static: true, depot: true, speed: 0, hp: 20, armor: [0, 0, 0, 0], supply: 8000, optics: OP.poor, stealth: 0.6 });
// transports (bought with their infantry)
UD('b_m113', 'M113A2', 'B', 'TRN', 20, { buy: false, armor: [2, 1, 1, 1], weapons: [['M2HB']] });
UD('b_m2a1', 'M2A1 Bradley', 'B', 'TRN', 65, { buy: false, armor: [4, 2, 1, 1], optics: OP.good, weapons: [['M242'], ['TOW2', 5]] });
UD('b_marder', 'Marder 1A3', 'B', 'TRN', 55, { buy: false, armor: [4, 2, 1, 1], weapons: [['RH202'], ['MILAN', 4]] });
UD('b_hmmwv', 'M998 HMMWV', 'B', 'TRN', 10, { buy: false, move: 'wheel', armor: [1, 0, 0, 0], speed: 90, stealth: 1.2, weapons: [['M2HB']] });
UD('b_rifles', 'Rifle Squad', 'B', 'INF', 25, { type: 'inf', hp: 9, transport: 'b_m113', weapons: [['M16'], ['M249'], ['M72']] });
UD('b_mech', 'Mech Infantry', 'B', 'INF', 35, { type: 'inf', hp: 8, transport: 'b_m2a1', weapons: [['M16'], ['M249'], ['DRAGON', 3]] });
UD('b_pzgren', 'Panzergrenadiere', 'B', 'INF', 35, { type: 'inf', hp: 8, transport: 'b_marder', weapons: [['G3'], ['MG3'], ['PZF44']] });
UD('b_rangers', 'Rangers', 'B', 'INF', 50, { type: 'inf', hp: 9, stealth: 1.7, optics: OP.good, transport: 'b_hmmwv', weapons: [['M16'], ['M249'], ['CARLG']] });
UD('b_eng', 'Combat Engineers', 'B', 'INF', 35, { type: 'inf', hp: 8, transport: 'b_m113', weapons: [['M16'], ['FLASH'], ['M72']] });
UD('b_dragon', 'Dragon Team', 'B', 'SUP', 25, { type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['DRAGON'], ['M16']] });
UD('b_milan', 'MILAN Team', 'B', 'SUP', 35, { type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['MILAN'], ['G3']] });
UD('b_m901', 'M901 ITV', 'B', 'SUP', 55, { armor: [2, 1, 1, 1], optics: OP.good, weapons: [['TOW2', 12]] });
UD('b_jaguar', 'Jaguar 1 (HOT)', 'B', 'SUP', 70, { armor: [5, 2, 1, 1], stealth: 1.2, optics: OP.good, weapons: [['HOT', 12], ['MG3']] });
UD('b_m1a1', 'M1A1 Abrams', 'B', 'TNK', 175, { armor: [20, 7, 3, 2], speed: 65, optics: OP.good, stealth: 0.9, weapons: [['M256'], ['M2HB']] });
UD('b_m1ip', 'M1IP Abrams', 'B', 'TNK', 140, { armor: [17, 6, 3, 2], speed: 65, optics: OP.good, stealth: 0.9, weapons: [['M68_M1'], ['M2HB']] });
UD('b_m60a3', 'M60A3 TTS', 'B', 'TNK', 90, { armor: [12, 4, 2, 1], speed: 48, optics: OP.good, stealth: 0.85, weapons: [['M68'], ['M2HB']] });
UD('b_leo2', 'Leopard 2A4', 'B', 'TNK', 165, { armor: [18, 6, 3, 2], speed: 68, optics: OP.good, stealth: 0.9, weapons: [['RH120'], ['MG3']] });
UD('b_leo1', 'Leopard 1A5', 'B', 'TNK', 85, { armor: [9, 3, 2, 1], speed: 65, optics: OP.vg, stealth: 0.95, weapons: [['L7'], ['MG3']] });
UD('b_m3a1', 'M3A1 Bradley CFV', 'B', 'REC', 70, { armor: [4, 2, 1, 1], optics: OP.vg, weapons: [['M242'], ['TOW2', 6]] });
UD('b_scouts', 'Scout Section', 'B', 'REC', 30, { type: 'inf', hp: 4, stealth: 2.0, optics: OP.vg, transport: 'b_hmmwv', weapons: [['M16']] });
UD('b_luchs', 'Spähpanzer Luchs', 'B', 'REC', 45, { move: 'wheel', armor: [2, 1, 1, 1], speed: 90, optics: OP.vg, stealth: 1.3, weapons: [['RH202']] });
UD('b_lrrp', 'LRRP Team', 'B', 'REC', 55, { type: 'inf', hp: 4, stealth: 2.6, optics: OP.exc, transport: 'b_hmmwv', weapons: [['M16']] });
UD('b_oh58', 'OH-58C Kiowa', 'B', 'REC', 50, { type: 'heli', hp: 5, armor: [0, 0, 0, 0], speed: 200, optics: OP.exc, stealth: 0.9 });
UD('b_m163', 'M163 VADS', 'B', 'AA', 50, { armor: [2, 1, 1, 1], optics: OP.good, weapons: [['VULCAN']] });
UD('b_chap', 'M48 Chaparral', 'B', 'AA', 75, { armor: [1, 1, 1, 1], optics: OP.good, weapons: [['CHAPARRAL']] });
UD('b_stinger', 'Stinger Team', 'B', 'AA', 35, { type: 'inf', hp: 3, stealth: 1.8, speed: 12, optics: OP.good, weapons: [['STINGER'], ['M16']] });
UD('b_gepard', 'Flakpanzer Gepard', 'B', 'AA', 85, { armor: [5, 2, 1, 1], optics: OP.vg, weapons: [['GEPARD35']] });
UD('b_m106', 'M106 Mortar Carrier', 'B', 'ART', 45, { armor: [2, 1, 1, 1], weapons: [['M30'], ['M30S']] });
UD('b_m109', 'M109A3 Howitzer', 'B', 'ART', 90, { armor: [2, 1, 1, 1], speed: 55, weapons: [['M185'], ['M185S']] });
UD('b_tpq37', 'AN/TPQ-37 Firefinder', 'B', 'ART', 80, { move: 'wheel', armor: [0, 0, 0, 0], speed: 70, optics: OP.poor, radar: 15000 });
UD('b_m270', 'M270 MLRS', 'B', 'ART', 160, { armor: [2, 1, 1, 1], weapons: [['M26']] });
UD('b_ah64', 'AH-64A Apache', 'B', 'HEL', 270, { type: 'heli', hp: 10, armor: [2, 1, 1, 1], speed: 230, optics: OP.vg, stealth: 0.85, weapons: [['HELLFIRE'], ['M230'], ['HYDRA']] });
UD('b_ah1', 'AH-1F Cobra', 'B', 'HEL', 130, { type: 'heli', hp: 8, armor: [1, 1, 1, 1], speed: 220, optics: OP.good, stealth: 0.85, weapons: [['TOW', 8], ['M197'], ['HYDRA']] });
UD('b_bo105', 'BO-105 PAH-1', 'B', 'HEL', 100, { type: 'heli', hp: 6, armor: [0, 0, 0, 0], speed: 220, optics: OP.good, stealth: 0.9, weapons: [['HOT', 6]] });

// ======================= REDFOR =======================
UD('r_btrpu', 'BTR-60PU Command', 'R', 'LOG', 55, { cmd: true, move: 'wheel', armor: [2, 1, 1, 1], speed: 75, weapons: [['PKT']] });
UD('r_uaz', 'UAZ-469 Command', 'R', 'LOG', 40, { cmd: true, move: 'wheel', armor: [0, 0, 0, 0], speed: 85, stealth: 1.25, weapons: [['PKM']] });
UD('r_ural', 'Ural-4320 Supply', 'R', 'LOG', 35, { move: 'wheel', armor: [0, 0, 0, 0], speed: 70, supply: 550, optics: OP.poor });
UD('r_kraz', 'KrAZ-255 Supply', 'R', 'LOG', 55, { move: 'wheel', armor: [1, 0, 0, 0], speed: 65, supply: 1100, optics: OP.poor });
UD('r_depot_truck', 'KamAZ-5320 Depot Truck', 'R', 'LOG', 75, { move: 'wheel', armor: [0, 0, 0, 0], speed: 70, supply: 1500, depotKit: true, optics: OP.poor });
UD('r_depot', 'Supply Depot', 'R', 'LOG', 120, { buy: false, static: true, depot: true, speed: 0, hp: 20, armor: [1, 1, 1, 1], supply: 8000, optics: OP.poor, stealth: 0.6 });
UD('r_btr70', 'BTR-70', 'R', 'TRN', 20, { buy: false, move: 'wheel', armor: [2, 1, 1, 1], speed: 75, weapons: [['KPVT']] });
UD('r_bmp2', 'BMP-2', 'R', 'TRN', 60, { buy: false, armor: [4, 2, 1, 1], optics: OP.good, weapons: [['A2A42'], ['KONKURS', 4]] });
UD('r_bmp1', 'BMP-1P', 'R', 'TRN', 40, { buy: false, armor: [3, 2, 1, 1], weapons: [['GROM'], ['FAGOT', 4]] });
UD('r_bmd2', 'BMD-2', 'R', 'TRN', 50, { buy: false, armor: [2, 1, 1, 0], speed: 65, weapons: [['A2A42'], ['KONKURS', 3]] });
UD('r_btr60', 'BTR-60PB', 'R', 'TRN', 15, { buy: false, move: 'wheel', armor: [2, 1, 1, 1], speed: 75, weapons: [['KPVT']] });
UD('r_uazt', 'UAZ-469', 'R', 'TRN', 8, { buy: false, move: 'wheel', armor: [0, 0, 0, 0], speed: 85, stealth: 1.2, weapons: [['PKM']] });
UD('r_msr', 'Motostrelki (BTR)', 'R', 'INF', 25, { type: 'inf', hp: 9, transport: 'r_btr70', weapons: [['AK74'], ['PKM'], ['RPG7']] });
UD('r_msb', 'Motostrelki (BMP-2)', 'R', 'INF', 35, { type: 'inf', hp: 8, transport: 'r_bmp2', weapons: [['AK74'], ['RPK'], ['RPG16']] });
UD('r_msb1', 'Motostrelki (BMP-1)', 'R', 'INF', 30, { type: 'inf', hp: 8, transport: 'r_bmp1', weapons: [['AK74'], ['RPK'], ['RPG7']] });
UD('r_vdv', 'VDV Desantniki', 'R', 'INF', 50, { type: 'inf', hp: 8, stealth: 1.6, optics: OP.good, transport: 'r_bmd2', weapons: [['AK74'], ['PKM'], ['METIS', 3]] });
UD('r_sap', 'Sapery', 'R', 'INF', 35, { type: 'inf', hp: 8, transport: 'r_btr60', weapons: [['AK74'], ['RPO'], ['RPG7']] });
UD('r_fagot', 'Fagot Team', 'R', 'SUP', 30, { type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['FAGOT'], ['AK74']] });
UD('r_metis', 'Metis Team', 'R', 'SUP', 22, { type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['METIS'], ['AK74']] });
UD('r_brdmk', 'BRDM-2 Konkurs', 'R', 'SUP', 55, { move: 'wheel', armor: [2, 1, 1, 1], speed: 85, optics: OP.good, stealth: 1.15, weapons: [['KONKURS', 14]] });
UD('r_shturms', '9P149 Shturm-S', 'R', 'SUP', 75, { armor: [2, 1, 1, 1], optics: OP.good, weapons: [['SHTURM', 12]] });
UD('r_t80b', 'T-80B', 'R', 'TNK', 160, { armor: [17, 6, 2, 2], speed: 70, optics: OP.good, stealth: 0.9, weapons: [['D81M'], ['KOBRA', 4], ['NSVT']] });
UD('r_t80bv', 'T-80BV', 'R', 'TNK', 180, { armor: [19, 6, 3, 2], speed: 70, optics: OP.good, stealth: 0.9, weapons: [['D81M'], ['KOBRA', 4], ['NSVT']] });
UD('r_t72b', 'T-72B', 'R', 'TNK', 140, { armor: [18, 6, 2, 2], speed: 60, optics: OP.med, stealth: 0.9, weapons: [['D81M'], ['NSVT']] });
UD('r_t64b', 'T-64B', 'R', 'TNK', 120, { armor: [16, 5, 2, 2], speed: 60, optics: OP.good, stealth: 0.9, weapons: [['D81'], ['KOBRA', 4]] });
UD('r_t55', 'T-55AM', 'R', 'TNK', 65, { armor: [10, 3, 2, 1], speed: 50, optics: OP.med, stealth: 0.9, weapons: [['D10T'], ['PKT']] });
UD('r_brdm', 'BRDM-2 Recon', 'R', 'REC', 35, { move: 'wheel', armor: [2, 1, 1, 1], speed: 90, optics: OP.vg, stealth: 1.3, weapons: [['KPVT']] });
UD('r_razv', 'Razvedchiki', 'R', 'REC', 30, { type: 'inf', hp: 4, stealth: 2.0, optics: OP.vg, transport: 'r_uazt', weapons: [['AK74']] });
UD('r_brm', 'BRM-1K', 'R', 'REC', 55, { armor: [3, 2, 1, 1], optics: OP.exc, weapons: [['GROM']] });
UD('r_spetsnaz', 'Spetsnaz GRU', 'R', 'REC', 60, { type: 'inf', hp: 5, stealth: 2.6, optics: OP.exc, transport: 'r_uazt', weapons: [['AK74'], ['RPG7']] });
UD('r_mi2', 'Mi-2 Recon', 'R', 'REC', 45, { type: 'heli', hp: 5, armor: [0, 0, 0, 0], speed: 190, optics: OP.exc, stealth: 0.9 });
UD('r_zsu', 'ZSU-23-4 Shilka', 'R', 'AA', 55, { armor: [2, 1, 1, 1], optics: OP.good, weapons: [['ZU23']] });
UD('r_tunguska', '2K22 Tunguska', 'R', 'AA', 110, { armor: [2, 1, 1, 1], optics: OP.vg, weapons: [['A2A38'], ['M9M311']] });
UD('r_osa', '9K33 Osa', 'R', 'AA', 80, { move: 'wheel', armor: [1, 1, 1, 1], optics: OP.good, weapons: [['OSA']] });
UD('r_strela', '9K35 Strela-10', 'R', 'AA', 60, { armor: [2, 1, 1, 1], optics: OP.good, weapons: [['STRELA10']] });
UD('r_igla', 'Igla Team', 'R', 'AA', 35, { type: 'inf', hp: 3, stealth: 1.8, speed: 12, optics: OP.good, weapons: [['IGLA'], ['AK74']] });
UD('r_2s12', '2S12 Sani Mortar', 'R', 'ART', 45, { move: 'wheel', armor: [0, 0, 0, 0], speed: 70, weapons: [['SANI'], ['SANIS']] });
UD('r_2s1', '2S1 Gvozdika', 'R', 'ART', 70, { armor: [2, 1, 1, 1], weapons: [['A2A31'], ['A2A31S']] });
UD('r_2s3', '2S3 Akatsiya', 'R', 'ART', 95, { armor: [2, 1, 1, 1], speed: 55, weapons: [['A2A33']] });
UD('r_zoopark', '1L219 Zoopark-1', 'R', 'ART', 80, { armor: [1, 1, 1, 1], speed: 60, optics: OP.poor, radar: 15000 });
UD('r_bm21', 'BM-21 Grad', 'R', 'ART', 120, { move: 'wheel', armor: [0, 0, 0, 0], speed: 75, weapons: [['GRAD']] });
UD('r_mi24v', 'Mi-24V', 'R', 'HEL', 170, { type: 'heli', hp: 11, armor: [2, 2, 1, 1], speed: 240, optics: OP.good, stealth: 0.8, weapons: [['SHTURM'], ['YAKB'], ['S8']] });
UD('r_mi24p', 'Mi-24P', 'R', 'HEL', 175, { type: 'heli', hp: 11, armor: [2, 2, 1, 1], speed: 240, optics: OP.good, stealth: 0.8, weapons: [['GSH30'], ['S8'], ['SHTURM', 4]] });
UD('r_mi8', 'Mi-8TV Gunship', 'R', 'HEL', 90, { type: 'heli', hp: 9, armor: [1, 1, 1, 1], speed: 220, optics: OP.good, stealth: 0.8, weapons: [['S5'], ['PKT']] });

// ======================= NATIONS =======================
// Every unit belongs to a nation; the menu's nation editor puts each nation on BLUFOR, on REDFOR, or leaves it out.
const NATIONS = [
  { id: 'US', name: 'United States', short: 'US', home: 'B' },
  { id: 'FRG', name: 'West Germany', short: 'FRG', home: 'B' },
  { id: 'UK', name: 'United Kingdom', short: 'UK', home: 'B' },
  { id: 'FR', name: 'France', short: 'FR', home: 'B' },
  { id: 'SU', name: 'Soviet Union', short: 'USSR', home: 'R' },
  { id: 'GDR', name: 'East Germany', short: 'GDR', home: 'R' },
  { id: 'PL', name: 'Poland', short: 'POL', home: 'R' },
  { id: 'CS', name: 'Czechoslovakia', short: 'ČSSR', home: 'R' },
];
const NATION = Object.fromEntries(NATIONS.map(n => [n.id, n]));
for (const k of ['b_marder', 'b_pzgren', 'b_milan', 'b_jaguar', 'b_leo2', 'b_leo1', 'b_luchs', 'b_gepard', 'b_bo105']) DEFS[k].nation = 'FRG';
for (const d of UNIT_LIST) if (!d.nation) d.nation = d.side === 'B' ? 'US' : 'SU';
DEFS.b_depot.nation = null; DEFS.r_depot.nation = null; // depots are shared: whoever sets one up owns it

// ---- weapons for the new nations ----
Object.assign(W, {
  // UK
  L85: { n: 'L85A1 (SA80)', k: 'SA', rg: 450, he: 0.22, sup: 6, acc: 0.38, mov: 0.5, rt: 1.2, am: 400 },
  LSW: { n: 'L86 LSW', k: 'SA', rg: 550, he: 0.26, sup: 8, acc: 0.34, mov: 0.4, rt: 1, am: 300 },
  GPMG: { n: 'L7A2 GPMG', k: 'SA', rg: 750, he: 0.32, sup: 11, acc: 0.3, mov: 0.4, rt: 1, am: 300 },
  LAW80: { n: 'LAW 80', k: 'HEAT', rg: 450, ap: 12, he: 0.6, sup: 16, acc: 0.5, rt: 5, am: 6 },
  L11A5: { n: 'L11A5 120mm', k: 'KE', rg: 2100, ap: 18, he: 0.9, sup: 22, acc: 0.5, mov: 0.35, rt: 7, am: 44 },
  L11CH: { n: 'L11A5 120mm', k: 'KE', rg: 2000, ap: 17, he: 0.9, sup: 22, acc: 0.46, mov: 0.25, rt: 7.5, am: 44 },
  RARDEN: { n: 'L21 RARDEN 30mm', k: 'KE', rg: 1700, rh: 1200, ap: 6, he: 0.55, sup: 11, acc: 0.42, mov: 0.2, rt: 2.2, am: 80 },
  SWINGFIRE: { n: 'Swingfire', k: 'HEAT', rg: 4000, ap: 18, he: 0.6, sup: 22, acc: 0.7, rt: 10, am: 10, ms: 185 },
  RAPIER: { n: 'Rapier', k: 'AA', rh: 6000, he: 6, sup: 30, acc: 0.65, rt: 7, am: 8, ms: 700 },
  JAVLML: { n: 'Javelin S15', k: 'AA', rh: 4500, he: 4.5, sup: 30, acc: 0.48, rt: 7, am: 4, ms: 500 },
  L13: { n: 'L13 105mm HE', k: 'ARTY', ind: 1, rg: 15000, mn: 900, ap: 1, he: 2.2, rad: 32, sup: 46, rt: 10, burst: 6, rs: 25, rl: 3, am: 40, disp: 95 },
  L13S: { n: '105mm smoke', k: 'SMOKE', ind: 1, rg: 15000, mn: 900, rt: 10, burst: 4, rs: 25, rl: 3, am: 8, disp: 75 },
  L16: { n: 'L16 81mm mortar HE', k: 'ARTY', ind: 1, rg: 5600, mn: 300, ap: 1, he: 1.5, rad: 25, sup: 38, rt: 3, burst: 10, rs: 25, rl: 1.2, am: 50, disp: 65 },
  L16S: { n: '81mm mortar smoke', k: 'SMOKE', ind: 1, rg: 5600, mn: 300, rt: 5, burst: 4, rs: 25, rl: 1.2, am: 12, disp: 50 },
  // France
  FAMAS: { n: 'FAMAS F1', k: 'SA', rg: 450, he: 0.22, sup: 7, acc: 0.36, mov: 0.5, rt: 1.1, am: 400 },
  AA52: { n: 'AA-52 MG', k: 'SA', rg: 700, he: 0.3, sup: 10, acc: 0.3, mov: 0.4, rt: 1, am: 300 },
  LRAC: { n: 'LRAC F1 89mm', k: 'HEAT', rg: 400, ap: 11, he: 0.7, sup: 17, acc: 0.48, rt: 5, am: 6 },
  CN105: { n: 'CN-105-F1 (OCC)', k: 'HEAT', rg: 1900, ap: 13, he: 0.9, sup: 20, acc: 0.45, mov: 0.25, rt: 7, am: 47 },
  CN105B2: { n: 'CN-105-F1 (APFSDS)', k: 'KE', rg: 2000, ap: 16, he: 0.8, sup: 20, acc: 0.52, mov: 0.4, rt: 6.5, am: 47 },
  M693: { n: 'M693 20mm', k: 'KE', rg: 1400, rh: 1400, ap: 3, he: 0.4, sup: 10, acc: 0.35, mov: 0.3, rt: 1.4, am: 100 },
  F2: { n: 'F2 105mm', k: 'HEAT', rg: 1800, ap: 13, he: 0.8, sup: 18, acc: 0.5, mov: 0.35, rt: 6.5, am: 38 },
  D921: { n: 'D921 90mm', k: 'HEAT', rg: 1500, ap: 10, he: 0.7, sup: 16, acc: 0.45, mov: 0.25, rt: 6, am: 20 },
  ROLAND: { n: 'Roland 2', k: 'AA', rh: 6000, he: 6, sup: 30, acc: 0.62, rt: 7, am: 10, ms: 600 },
  MISTRAL: { n: 'Mistral', k: 'AA', rh: 4500, he: 5, sup: 30, acc: 0.6, rt: 6, am: 4, ms: 800 },
  AUF1: { n: 'AuF1 155mm HE', k: 'ARTY', ind: 1, rg: 18000, mn: 1000, ap: 2, he: 3, rad: 40, sup: 55, rt: 10, burst: 6, rs: 35, rl: 3.5, am: 42, disp: 105 },
  AUF1S: { n: '155mm smoke', k: 'SMOKE', ind: 1, rg: 18000, mn: 1000, rt: 12, burst: 4, rs: 35, rl: 3.5, am: 8, disp: 80 },
  // West Germany
  LARS: { n: 'LARS-2 110mm rockets', k: 'ARTY', ind: 1, rg: 14000, mn: 1200, ap: 1, he: 1.4, rad: 28, sup: 44, rt: 30, sal: 36, si: 0.5, rl: 8, am: 36, disp: 200 },
  // Warsaw Pact allies
  D81E: { n: '2A46 125mm (export)', k: 'KE', rg: 2000, ap: 15, he: 0.9, sup: 22, acc: 0.4, mov: 0.2, rt: 7, am: 39 },
  STRELA1: { n: '9K31 Strela-1', k: 'AA', rh: 3000, he: 4.5, sup: 30, acc: 0.48, rt: 7, am: 8, ms: 450 },
  STRELA2: { n: '9K32 Strela-2', k: 'AA', rh: 2300, he: 4, sup: 30, acc: 0.42, rt: 7, am: 3, ms: 430 },
  FALANGA: { n: '9M17P Falanga', k: 'HEAT', rg: 3000, rh: 2000, ap: 15, he: 0.5, sup: 20, acc: 0.6, rt: 12, am: 4, ms: 230 },
  VZ53: { n: 'vz.53 twin 30mm', k: 'KE', rg: 1600, rh: 2500, ap: 4, he: 0.55, sup: 13, acc: 0.38, mov: 0.2, rt: 1.3, am: 90 },
  DANA: { n: 'vz.77 DANA 152mm HE', k: 'ARTY', ind: 1, rg: 18000, mn: 1000, ap: 2, he: 3, rad: 40, sup: 55, rt: 9, burst: 6, rs: 35, rl: 3, am: 40, disp: 115 },
  RM70: { n: 'RM-70 122mm rockets', k: 'ARTY', ind: 1, rg: 20000, mn: 1500, ap: 1, he: 1.5, rad: 30, sup: 45, rt: 30, sal: 40, si: 0.5, rl: 3, am: 80, disp: 230 },
});

// ======================= WEST GERMANY (additions) =======================
UD('g_fuchs_cp', 'TPz 1 Fuchs Command', 'B', 'LOG', 55, { nation: 'FRG', cmd: true, move: 'wheel', armor: [2, 1, 1, 1], speed: 80, weapons: [['MG3']] });
UD('g_man5', 'MAN 5t Supply', 'B', 'LOG', 40, { nation: 'FRG', move: 'wheel', armor: [0, 0, 0, 0], speed: 75, supply: 650, optics: OP.poor });
UD('g_man10', 'MAN 10t Depot Truck', 'B', 'LOG', 80, { nation: 'FRG', move: 'wheel', armor: [1, 0, 0, 0], speed: 70, supply: 1500, depotKit: true, optics: OP.poor });
UD('g_fuchs', 'TPz 1 Fuchs', 'B', 'TRN', 20, { nation: 'FRG', buy: false, move: 'wheel', armor: [2, 1, 1, 1], speed: 80, weapons: [['MG3']] });
UD('g_jaeger', 'Jäger (Fuchs)', 'B', 'INF', 30, { nation: 'FRG', type: 'inf', hp: 9, transport: 'g_fuchs', weapons: [['G3'], ['MG3'], ['PZF44']] });
UD('g_fernsp', 'Fernspäher', 'B', 'REC', 55, { nation: 'FRG', type: 'inf', hp: 4, stealth: 2.6, optics: OP.exc, transport: 'g_fuchs', weapons: [['G3']] });
UD('g_fliegerfaust', 'Fliegerfaust Team', 'B', 'AA', 35, { nation: 'FRG', type: 'inf', hp: 3, stealth: 1.8, speed: 12, optics: OP.good, weapons: [['STINGER'], ['G3']] });
UD('g_pzmrs', 'Panzermörser 120mm', 'B', 'ART', 50, { nation: 'FRG', armor: [2, 1, 1, 1], weapons: [['SANI'], ['SANIS']] });
UD('g_m109g', 'M109A3G', 'B', 'ART', 90, { nation: 'FRG', armor: [2, 1, 1, 1], speed: 55, weapons: [['M185'], ['M185S']] });
UD('g_lars', 'LARS-2', 'B', 'ART', 110, { nation: 'FRG', move: 'wheel', armor: [0, 0, 0, 0], speed: 75, weapons: [['LARS']] });

// ======================= UNITED KINGDOM =======================
UD('k_fv439', 'FV439 Command', 'B', 'LOG', 55, { nation: 'UK', cmd: true, armor: [2, 1, 1, 1], speed: 50, weapons: [['GPMG']] });
UD('k_landrover', 'Land Rover Command', 'B', 'LOG', 40, { nation: 'UK', cmd: true, move: 'wheel', armor: [0, 0, 0, 0], speed: 85, stealth: 1.25, weapons: [['GPMG']] });
UD('k_bedford', 'Bedford MK Supply', 'B', 'LOG', 35, { nation: 'UK', move: 'wheel', armor: [0, 0, 0, 0], speed: 70, supply: 550, optics: OP.poor });
UD('k_bedtm', 'Bedford TM Depot Truck', 'B', 'LOG', 80, { nation: 'UK', move: 'wheel', armor: [1, 0, 0, 0], speed: 65, supply: 1500, depotKit: true, optics: OP.poor });
UD('k_fv432', 'FV432', 'B', 'TRN', 20, { nation: 'UK', buy: false, armor: [2, 1, 1, 1], speed: 52, weapons: [['GPMG']] });
UD('k_warrior', 'FV510 Warrior', 'B', 'TRN', 55, { nation: 'UK', buy: false, armor: [5, 2, 1, 1], speed: 75, optics: OP.good, weapons: [['RARDEN']] });
UD('k_lrt', 'Land Rover', 'B', 'TRN', 8, { nation: 'UK', buy: false, move: 'wheel', armor: [0, 0, 0, 0], speed: 85, stealth: 1.2, weapons: [['GPMG']] });
UD('k_inf', 'Infantry Section', 'B', 'INF', 25, { nation: 'UK', type: 'inf', hp: 8, transport: 'k_fv432', weapons: [['L85'], ['LSW'], ['LAW80']] });
UD('k_mech', 'Armoured Infantry', 'B', 'INF', 35, { nation: 'UK', type: 'inf', hp: 8, transport: 'k_warrior', weapons: [['L85'], ['GPMG'], ['LAW80']] });
UD('k_para', 'Parachute Regiment', 'B', 'INF', 45, { nation: 'UK', type: 'inf', hp: 8, stealth: 1.6, optics: OP.good, transport: 'k_lrt', weapons: [['L85'], ['GPMG'], ['MILAN', 2]] });
UD('k_milan', 'MILAN Team (UK)', 'B', 'SUP', 35, { nation: 'UK', type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['MILAN'], ['L85']] });
UD('k_striker', 'FV102 Striker', 'B', 'SUP', 70, { nation: 'UK', armor: [2, 1, 1, 1], speed: 80, stealth: 1.3, optics: OP.good, weapons: [['SWINGFIRE', 10]] });
UD('k_chally', 'Challenger 1', 'B', 'TNK', 160, { nation: 'UK', armor: [19, 7, 3, 2], speed: 56, optics: OP.good, stealth: 0.85, weapons: [['L11A5'], ['GPMG']] });
UD('k_chieftain', 'Chieftain Mk 11', 'B', 'TNK', 120, { nation: 'UK', armor: [16, 6, 2, 2], speed: 48, optics: OP.good, stealth: 0.85, weapons: [['L11CH'], ['GPMG']] });
UD('k_scimitar', 'FV107 Scimitar', 'B', 'REC', 45, { nation: 'UK', armor: [2, 1, 1, 1], speed: 80, optics: OP.vg, stealth: 1.4, weapons: [['RARDEN']] });
UD('k_recce', 'Recce Section', 'B', 'REC', 30, { nation: 'UK', type: 'inf', hp: 4, stealth: 2.0, optics: OP.vg, transport: 'k_lrt', weapons: [['L85']] });
UD('k_sas', 'SAS Patrol', 'B', 'REC', 60, { nation: 'UK', type: 'inf', hp: 4, stealth: 2.7, optics: OP.exc, transport: 'k_lrt', weapons: [['L85'], ['LAW80']] });
UD('k_gazelle', 'Gazelle AH.1', 'B', 'REC', 45, { nation: 'UK', type: 'heli', hp: 5, armor: [0, 0, 0, 0], speed: 220, optics: OP.exc, stealth: 0.9 });
UD('k_rapier', 'Tracked Rapier', 'B', 'AA', 95, { nation: 'UK', armor: [2, 1, 1, 1], optics: OP.vg, weapons: [['RAPIER']] });
UD('k_javelin', 'Javelin Team', 'B', 'AA', 30, { nation: 'UK', type: 'inf', hp: 3, stealth: 1.8, speed: 12, optics: OP.good, weapons: [['JAVLML'], ['L85']] });
UD('k_mortar', 'FV432 Mortar', 'B', 'ART', 40, { nation: 'UK', armor: [2, 1, 1, 1], speed: 52, weapons: [['L16'], ['L16S']] });
UD('k_abbot', 'FV433 Abbot', 'B', 'ART', 65, { nation: 'UK', armor: [2, 1, 1, 1], speed: 48, weapons: [['L13'], ['L13S']] });
UD('k_m109', 'M109A2 (UK)', 'B', 'ART', 90, { nation: 'UK', armor: [2, 1, 1, 1], speed: 55, weapons: [['M185'], ['M185S']] });
UD('k_lynx', 'Lynx AH.1 (TOW)', 'B', 'HEL', 120, { nation: 'UK', type: 'heli', hp: 7, armor: [1, 1, 0, 0], speed: 250, optics: OP.good, stealth: 0.85, weapons: [['TOW', 8], ['GPMG']] });

// ======================= FRANCE =======================
UD('f_vabpc', 'VAB PC', 'B', 'LOG', 50, { nation: 'FR', cmd: true, move: 'wheel', armor: [2, 1, 1, 1], speed: 85, weapons: [['AA52']] });
UD('f_p4', 'Peugeot P4 Command', 'B', 'LOG', 40, { nation: 'FR', cmd: true, move: 'wheel', armor: [0, 0, 0, 0], speed: 90, stealth: 1.25, weapons: [['AA52']] });
UD('f_trm4', 'TRM 4000 Supply', 'B', 'LOG', 35, { nation: 'FR', move: 'wheel', armor: [0, 0, 0, 0], speed: 75, supply: 550, optics: OP.poor });
UD('f_trm10', 'TRM 10000 Depot Truck', 'B', 'LOG', 80, { nation: 'FR', move: 'wheel', armor: [1, 0, 0, 0], speed: 70, supply: 1500, depotKit: true, optics: OP.poor });
UD('f_vab', 'VAB', 'B', 'TRN', 18, { nation: 'FR', buy: false, move: 'wheel', armor: [2, 1, 1, 1], speed: 90, weapons: [['AA52']] });
UD('f_amx10p', 'AMX-10P', 'B', 'TRN', 45, { nation: 'FR', buy: false, armor: [3, 2, 1, 1], speed: 65, weapons: [['M693']] });
UD('f_p4t', 'Peugeot P4', 'B', 'TRN', 8, { nation: 'FR', buy: false, move: 'wheel', armor: [0, 0, 0, 0], speed: 90, stealth: 1.2, weapons: [['AA52']] });
UD('f_inf', 'Infanterie (VAB)', 'B', 'INF', 25, { nation: 'FR', type: 'inf', hp: 9, transport: 'f_vab', weapons: [['FAMAS'], ['AA52'], ['LRAC']] });
UD('f_mech', 'Infanterie (AMX-10P)', 'B', 'INF', 35, { nation: 'FR', type: 'inf', hp: 8, transport: 'f_amx10p', weapons: [['FAMAS'], ['AA52'], ['MILAN', 2]] });
UD('f_legion', 'Légion étrangère', 'B', 'INF', 45, { nation: 'FR', type: 'inf', hp: 9, stealth: 1.6, optics: OP.good, transport: 'f_vab', weapons: [['FAMAS'], ['AA52'], ['LRAC']] });
UD('f_milan', 'MILAN Team (FR)', 'B', 'SUP', 35, { nation: 'FR', type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['MILAN'], ['FAMAS']] });
UD('f_vabhot', 'VAB Mephisto (HOT)', 'B', 'SUP', 65, { nation: 'FR', move: 'wheel', armor: [2, 1, 1, 1], speed: 90, stealth: 1.15, optics: OP.good, weapons: [['HOT', 12]] });
UD('f_amx30b2', 'AMX-30B2', 'B', 'TNK', 100, { nation: 'FR', armor: [10, 3, 2, 1], speed: 65, optics: OP.good, stealth: 0.95, weapons: [['CN105B2'], ['AA52']] });
UD('f_amx30', 'AMX-30B', 'B', 'TNK', 75, { nation: 'FR', armor: [8, 3, 2, 1], speed: 65, optics: OP.med, stealth: 0.95, weapons: [['CN105'], ['AA52']] });
UD('f_amx10rc', 'AMX-10RC', 'B', 'REC', 75, { nation: 'FR', move: 'wheel', armor: [4, 2, 1, 1], speed: 85, optics: OP.vg, stealth: 1.2, weapons: [['F2'], ['AA52']] });
UD('f_erc90', 'ERC-90 Sagaie', 'B', 'REC', 50, { nation: 'FR', move: 'wheel', armor: [2, 1, 1, 1], speed: 95, optics: OP.vg, stealth: 1.35, weapons: [['D921'], ['AA52']] });
UD('f_eclaireurs', 'Éclaireurs', 'B', 'REC', 30, { nation: 'FR', type: 'inf', hp: 4, stealth: 2.0, optics: OP.vg, transport: 'f_p4t', weapons: [['FAMAS']] });
UD('f_gazelle', 'Gazelle SA342M (HOT)', 'B', 'HEL', 100, { nation: 'FR', type: 'heli', hp: 5, armor: [0, 0, 0, 0], speed: 230, optics: OP.good, stealth: 0.9, weapons: [['HOT', 4]] });
UD('f_roland', 'AMX-30 Roland', 'B', 'AA', 100, { nation: 'FR', armor: [5, 2, 1, 1], optics: OP.vg, weapons: [['ROLAND']] });
UD('f_mistral', 'Mistral Team', 'B', 'AA', 35, { nation: 'FR', type: 'inf', hp: 3, stealth: 1.8, speed: 12, optics: OP.good, weapons: [['MISTRAL'], ['FAMAS']] });
UD('f_mo120', 'VAB Mortier 120', 'B', 'ART', 45, { nation: 'FR', move: 'wheel', armor: [2, 1, 1, 1], speed: 85, weapons: [['SANI'], ['SANIS']] });
UD('f_auf1', 'AMX-30 AuF1', 'B', 'ART', 100, { nation: 'FR', armor: [3, 1, 1, 1], speed: 60, weapons: [['AUF1'], ['AUF1S']] });

// ======================= EAST GERMANY (NVA) =======================
UD('d_spwpu', 'SPW-60PB Command', 'R', 'LOG', 50, { nation: 'GDR', cmd: true, move: 'wheel', armor: [2, 1, 1, 1], speed: 75, weapons: [['PKT']] });
UD('d_w50', 'IFA W50 Supply', 'R', 'LOG', 30, { nation: 'GDR', move: 'wheel', armor: [0, 0, 0, 0], speed: 70, supply: 450, optics: OP.poor });
UD('d_ural', 'Ural-375D Depot Truck', 'R', 'LOG', 75, { nation: 'GDR', move: 'wheel', armor: [0, 0, 0, 0], speed: 65, supply: 1500, depotKit: true, optics: OP.poor });
UD('d_spw70', 'SPW-70', 'R', 'TRN', 20, { nation: 'GDR', buy: false, move: 'wheel', armor: [2, 1, 1, 1], speed: 75, weapons: [['KPVT']] });
UD('d_bmp1', 'BMP-1 (NVA)', 'R', 'TRN', 40, { nation: 'GDR', buy: false, armor: [3, 2, 1, 1], weapons: [['GROM'], ['FAGOT', 4]] });
UD('d_uaz', 'UAZ-469 (NVA)', 'R', 'TRN', 8, { nation: 'GDR', buy: false, move: 'wheel', armor: [0, 0, 0, 0], speed: 85, stealth: 1.2, weapons: [['PKM']] });
UD('d_mot', 'Mot.-Schützen (SPW-70)', 'R', 'INF', 25, { nation: 'GDR', type: 'inf', hp: 9, transport: 'd_spw70', weapons: [['AK74'], ['PKM'], ['RPG7']] });
UD('d_motb', 'Mot.-Schützen (BMP-1)', 'R', 'INF', 30, { nation: 'GDR', type: 'inf', hp: 8, transport: 'd_bmp1', weapons: [['AK74'], ['RPK'], ['RPG7']] });
UD('d_fsj', 'Fallschirmjäger (NVA)', 'R', 'INF', 45, { nation: 'GDR', type: 'inf', hp: 8, stealth: 1.6, optics: OP.good, transport: 'd_uaz', weapons: [['AK74'], ['PKM'], ['RPG16']] });
UD('d_fagot', 'Fagot Team (NVA)', 'R', 'SUP', 30, { nation: 'GDR', type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['FAGOT'], ['AK74']] });
UD('d_t72m', 'T-72M (NVA)', 'R', 'TNK', 110, { nation: 'GDR', armor: [14, 5, 2, 2], speed: 60, optics: OP.med, stealth: 0.9, weapons: [['D81E'], ['NSVT']] });
UD('d_t55', 'T-55AM2B', 'R', 'TNK', 65, { nation: 'GDR', armor: [10, 3, 2, 1], speed: 50, optics: OP.med, stealth: 0.9, weapons: [['D10T'], ['KOBRA', 4], ['PKT']] });
UD('d_brdm', 'BRDM-2 (NVA)', 'R', 'REC', 35, { nation: 'GDR', move: 'wheel', armor: [2, 1, 1, 1], speed: 90, optics: OP.vg, stealth: 1.3, weapons: [['KPVT']] });
UD('d_aufkl', 'Aufklärer', 'R', 'REC', 30, { nation: 'GDR', type: 'inf', hp: 4, stealth: 2.0, optics: OP.vg, transport: 'd_uaz', weapons: [['AK74']] });
UD('d_strela1', '9K31 Strela-1', 'R', 'AA', 50, { nation: 'GDR', move: 'wheel', armor: [2, 1, 1, 1], speed: 85, optics: OP.good, weapons: [['STRELA1']] });
UD('d_zsu', 'ZSU-23-4 (NVA)', 'R', 'AA', 55, { nation: 'GDR', armor: [2, 1, 1, 1], optics: OP.good, weapons: [['ZU23']] });
UD('d_strela2', 'Strela-2 Team (NVA)', 'R', 'AA', 25, { nation: 'GDR', type: 'inf', hp: 3, stealth: 1.8, speed: 12, optics: OP.good, weapons: [['STRELA2'], ['AK74']] });
UD('d_2s1', '2S1 Gvozdika (NVA)', 'R', 'ART', 70, { nation: 'GDR', armor: [2, 1, 1, 1], weapons: [['A2A31'], ['A2A31S']] });
UD('d_bm21', 'BM-21 Grad (NVA)', 'R', 'ART', 120, { nation: 'GDR', move: 'wheel', armor: [0, 0, 0, 0], speed: 75, weapons: [['GRAD']] });
UD('d_mi24d', 'Mi-24D (NVA)', 'R', 'HEL', 150, { nation: 'GDR', type: 'heli', hp: 11, armor: [2, 2, 1, 1], speed: 240, optics: OP.good, stealth: 0.8, weapons: [['FALANGA'], ['YAKB'], ['S5']] });

// ======================= POLAND =======================
UD('p_skotr', 'OT-64 R-2 Command', 'R', 'LOG', 50, { nation: 'PL', cmd: true, move: 'wheel', armor: [2, 1, 1, 1], speed: 80, weapons: [['PKT']] });
UD('p_star', 'Star 266 Supply', 'R', 'LOG', 35, { nation: 'PL', move: 'wheel', armor: [0, 0, 0, 0], speed: 70, supply: 550, optics: OP.poor });
UD('p_jelcz', 'Jelcz 662 Depot Truck', 'R', 'LOG', 75, { nation: 'PL', move: 'wheel', armor: [0, 0, 0, 0], speed: 65, supply: 1500, depotKit: true, optics: OP.poor });
UD('p_skot', 'OT-64 SKOT', 'R', 'TRN', 20, { nation: 'PL', buy: false, move: 'wheel', armor: [2, 1, 1, 1], speed: 80, weapons: [['KPVT']] });
UD('p_bwp', 'BWP-1', 'R', 'TRN', 40, { nation: 'PL', buy: false, armor: [3, 2, 1, 1], weapons: [['GROM'], ['FAGOT', 4]] });
UD('p_uaz', 'UAZ-469 (LWP)', 'R', 'TRN', 8, { nation: 'PL', buy: false, move: 'wheel', armor: [0, 0, 0, 0], speed: 85, stealth: 1.2, weapons: [['PKM']] });
UD('p_zmech', 'Zmechanizowani (SKOT)', 'R', 'INF', 25, { nation: 'PL', type: 'inf', hp: 9, transport: 'p_skot', weapons: [['AK74'], ['PKM'], ['RPG7']] });
UD('p_zmechb', 'Zmechanizowani (BWP-1)', 'R', 'INF', 30, { nation: 'PL', type: 'inf', hp: 8, transport: 'p_bwp', weapons: [['AK74'], ['RPK'], ['RPG7']] });
UD('p_desant', '6 Brygada Desantowa', 'R', 'INF', 45, { nation: 'PL', type: 'inf', hp: 8, stealth: 1.6, optics: OP.good, transport: 'p_uaz', weapons: [['AK74'], ['PKM'], ['RPG16']] });
UD('p_fagot', 'Fagot Team (LWP)', 'R', 'SUP', 30, { nation: 'PL', type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['FAGOT'], ['AK74']] });
UD('p_t72m1', 'T-72M1', 'R', 'TNK', 115, { nation: 'PL', armor: [15, 5, 2, 2], speed: 60, optics: OP.med, stealth: 0.9, weapons: [['D81E'], ['NSVT']] });
UD('p_t55', 'T-55AM Merida', 'R', 'TNK', 70, { nation: 'PL', armor: [10, 3, 2, 1], speed: 50, optics: OP.good, stealth: 0.9, weapons: [['D10T'], ['PKT']] });
UD('p_brdm', 'BRDM-2 (LWP)', 'R', 'REC', 35, { nation: 'PL', move: 'wheel', armor: [2, 1, 1, 1], speed: 90, optics: OP.vg, stealth: 1.3, weapons: [['KPVT']] });
UD('p_zwiad', 'Zwiadowcy', 'R', 'REC', 30, { nation: 'PL', type: 'inf', hp: 4, stealth: 2.0, optics: OP.vg, transport: 'p_uaz', weapons: [['AK74']] });
UD('p_mi2urp', 'Mi-2URP', 'R', 'HEL', 70, { nation: 'PL', type: 'heli', hp: 5, armor: [0, 0, 0, 0], speed: 190, optics: OP.good, stealth: 0.9, weapons: [['MALYUTKA', 4]] });
UD('p_osa', '9K33 Osa (LWP)', 'R', 'AA', 80, { nation: 'PL', move: 'wheel', armor: [1, 1, 1, 1], optics: OP.good, weapons: [['OSA']] });
UD('p_zsu', 'ZSU-23-4 (LWP)', 'R', 'AA', 55, { nation: 'PL', armor: [2, 1, 1, 1], optics: OP.good, weapons: [['ZU23']] });
UD('p_strela2', 'Strela-2 Team (LWP)', 'R', 'AA', 25, { nation: 'PL', type: 'inf', hp: 3, stealth: 1.8, speed: 12, optics: OP.good, weapons: [['STRELA2'], ['AK74']] });
UD('p_2s1', '2S1 Goździk', 'R', 'ART', 70, { nation: 'PL', armor: [2, 1, 1, 1], weapons: [['A2A31'], ['A2A31S']] });
UD('p_dana', 'vz.77 DANA (LWP)', 'R', 'ART', 95, { nation: 'PL', move: 'wheel', armor: [1, 1, 1, 1], speed: 80, weapons: [['DANA']] });
UD('p_mi24d', 'Mi-24D (LWP)', 'R', 'HEL', 150, { nation: 'PL', type: 'heli', hp: 11, armor: [2, 2, 1, 1], speed: 240, optics: OP.good, stealth: 0.8, weapons: [['FALANGA'], ['YAKB'], ['S5']] });

// ======================= CZECHOSLOVAKIA =======================
UD('c_skotr', 'OT-64 Command', 'R', 'LOG', 50, { nation: 'CS', cmd: true, move: 'wheel', armor: [2, 1, 1, 1], speed: 80, weapons: [['PKT']] });
UD('c_v3s', 'Praga V3S Supply', 'R', 'LOG', 30, { nation: 'CS', move: 'wheel', armor: [0, 0, 0, 0], speed: 65, supply: 450, optics: OP.poor });
UD('c_t815', 'Tatra 815 Depot Truck', 'R', 'LOG', 75, { nation: 'CS', move: 'wheel', armor: [1, 0, 0, 0], speed: 75, supply: 1500, depotKit: true, optics: OP.poor });
UD('c_skot', 'OT-64 SKOT (ČSLA)', 'R', 'TRN', 20, { nation: 'CS', buy: false, move: 'wheel', armor: [2, 1, 1, 1], speed: 80, weapons: [['KPVT']] });
UD('c_bvp', 'BVP-1', 'R', 'TRN', 40, { nation: 'CS', buy: false, armor: [3, 2, 1, 1], weapons: [['GROM'], ['FAGOT', 4]] });
UD('c_uaz', 'UAZ-469 (ČSLA)', 'R', 'TRN', 8, { nation: 'CS', buy: false, move: 'wheel', armor: [0, 0, 0, 0], speed: 85, stealth: 1.2, weapons: [['PKM']] });
UD('c_mot', 'Motostřelci (OT-64)', 'R', 'INF', 25, { nation: 'CS', type: 'inf', hp: 9, transport: 'c_skot', weapons: [['AK74'], ['PKM'], ['RPG7']] });
UD('c_motb', 'Motostřelci (BVP-1)', 'R', 'INF', 30, { nation: 'CS', type: 'inf', hp: 8, transport: 'c_bvp', weapons: [['AK74'], ['RPK'], ['RPG7']] });
UD('c_vysad', 'Výsadkáři', 'R', 'INF', 45, { nation: 'CS', type: 'inf', hp: 8, stealth: 1.6, optics: OP.good, transport: 'c_uaz', weapons: [['AK74'], ['PKM'], ['RPG16']] });
UD('c_fagot', 'Fagot Team (ČSLA)', 'R', 'SUP', 30, { nation: 'CS', type: 'inf', hp: 4, stealth: 1.7, speed: 12, weapons: [['FAGOT'], ['AK74']] });
UD('c_t72m1', 'T-72M1 (ČSLA)', 'R', 'TNK', 115, { nation: 'CS', armor: [15, 5, 2, 2], speed: 60, optics: OP.med, stealth: 0.9, weapons: [['D81E'], ['NSVT']] });
UD('c_t55', 'T-55A (ČSLA)', 'R', 'TNK', 55, { nation: 'CS', armor: [8, 3, 2, 1], speed: 50, optics: OP.med, stealth: 0.9, weapons: [['D10T'], ['PKT']] });
UD('c_brdm', 'BRDM-2 (ČSLA)', 'R', 'REC', 35, { nation: 'CS', move: 'wheel', armor: [2, 1, 1, 1], speed: 90, optics: OP.vg, stealth: 1.3, weapons: [['KPVT']] });
UD('c_pruzk', 'Průzkumníci', 'R', 'REC', 30, { nation: 'CS', type: 'inf', hp: 4, stealth: 2.0, optics: OP.vg, transport: 'c_uaz', weapons: [['AK74']] });
UD('c_jesterka', 'PLdvK vz.53/59 Ještěrka', 'R', 'AA', 45, { nation: 'CS', move: 'wheel', armor: [0, 0, 0, 0], speed: 70, optics: OP.med, weapons: [['VZ53']] });
UD('c_strela10', '9K35 Strela-10 (ČSLA)', 'R', 'AA', 60, { nation: 'CS', armor: [2, 1, 1, 1], optics: OP.good, weapons: [['STRELA10']] });
UD('c_strela2', 'Strela-2 Team (ČSLA)', 'R', 'AA', 25, { nation: 'CS', type: 'inf', hp: 3, stealth: 1.8, speed: 12, optics: OP.good, weapons: [['STRELA2'], ['AK74']] });
UD('c_dana', 'vz.77 DANA', 'R', 'ART', 95, { nation: 'CS', move: 'wheel', armor: [1, 1, 1, 1], speed: 80, weapons: [['DANA']] });
UD('c_rm70', 'RM-70', 'R', 'ART', 130, { nation: 'CS', move: 'wheel', armor: [1, 0, 0, 0], speed: 75, weapons: [['RM70']] });
UD('c_mi24d', 'Mi-24D (ČSLA)', 'R', 'HEL', 150, { nation: 'CS', type: 'heli', hp: 11, armor: [2, 2, 1, 1], speed: 240, optics: OP.good, stealth: 0.8, weapons: [['FALANGA'], ['YAKB'], ['S5']] });

// ---- counter-battery radars for every nation (stationary; range in m) ----
UD('b_tpq36', 'AN/TPQ-36 Firefinder', 'B', 'ART', 55, { nation: 'US', move: 'wheel', armor: [0, 0, 0, 0], speed: 75, optics: OP.poor, radar: 10000 });
UD('g_tpq36', 'AN/TPQ-36 (FRG)', 'B', 'ART', 55, { nation: 'FRG', move: 'wheel', armor: [0, 0, 0, 0], speed: 75, optics: OP.poor, radar: 10000 });
UD('k_cymbeline', 'FV436 Cymbeline', 'B', 'ART', 55, { nation: 'UK', armor: [2, 1, 1, 1], speed: 50, optics: OP.poor, radar: 12000 });
UD('f_tpq36', 'AN/TPQ-36 (FR)', 'B', 'ART', 55, { nation: 'FR', move: 'wheel', armor: [0, 0, 0, 0], speed: 75, optics: OP.poor, radar: 10000 });
UD('r_ark1', 'ARK-1 Rys', 'R', 'ART', 60, { nation: 'SU', armor: [2, 1, 1, 1], speed: 60, optics: OP.poor, radar: 12000 });
UD('d_ark1', 'ARK-1 Rys (NVA)', 'R', 'ART', 60, { nation: 'GDR', armor: [2, 1, 1, 1], speed: 60, optics: OP.poor, radar: 12000 });
UD('p_ark1', 'ARK-1 Rys (LWP)', 'R', 'ART', 60, { nation: 'PL', armor: [2, 1, 1, 1], speed: 60, optics: OP.poor, radar: 12000 });
UD('c_ark1', 'ARK-1 Rys (ČSLA)', 'R', 'ART', 60, { nation: 'CS', armor: [2, 1, 1, 1], speed: 60, optics: OP.poor, radar: 12000 });

// remember each unit's original side and buyability: the nation editor reassigns them per battle
for (const d of UNIT_LIST) { d.homeSide = d.side; d.buy0 = d.buy; }
// put nations on sides (sides: { nationId: 'B' | 'R' | null }); units of nations left out can't be bought
function applyNations(sides) {
  for (const d of UNIT_LIST) {
    if (!d.nation) { d.side = d.homeSide; continue; } // shared (depots)
    const s = sides[d.nation];
    d.side = s || d.homeSide; d.buy = d.buy0 && !!s;
  }
}

// crew per vehicle (for the casualty counts; infantry are counted as rifles instead)
const CREW = {
  b_m577: 5, b_hmmwv_cp: 3, b_m35: 2, b_hemtt: 2, b_depot_truck: 2, b_depot: 8, b_m113: 2, b_m2a1: 3, b_marder: 3, b_hmmwv: 2,
  b_m901: 4, b_jaguar: 4, b_m1a1: 4, b_m1ip: 4, b_m60a3: 4, b_leo2: 4, b_leo1: 4, b_m3a1: 3, b_luchs: 4, b_oh58: 2,
  b_m163: 4, b_chap: 4, b_gepard: 3, b_m106: 6, b_m109: 6, b_tpq37: 4, b_m270: 3, b_ah64: 2, b_ah1: 2, b_bo105: 2,
  r_btrpu: 4, r_uaz: 2, r_ural: 2, r_kraz: 2, r_depot_truck: 2, r_depot: 8, r_btr70: 3, r_bmp2: 3, r_bmp1: 3, r_bmd2: 3, r_btr60: 3, r_uazt: 1,
  r_brdmk: 2, r_shturms: 2, r_t80b: 3, r_t80bv: 3, r_t72b: 3, r_t64b: 3, r_t55: 4, r_brdm: 4, r_brm: 6,
  r_mi2: 2, r_zsu: 4, r_tunguska: 4, r_osa: 3, r_strela: 3, r_2s12: 5, r_2s1: 4, r_2s3: 4, r_zoopark: 3, r_bm21: 3, r_mi24v: 3, r_mi24p: 3, r_mi8: 3,
  g_fuchs_cp: 4, g_man5: 2, g_man10: 2, g_fuchs: 2, g_pzmrs: 5, g_m109g: 6, g_lars: 3,
  k_fv439: 4, k_landrover: 2, k_bedford: 2, k_bedtm: 2, k_fv432: 2, k_warrior: 3, k_lrt: 1, k_striker: 3, k_chally: 4, k_chieftain: 4, k_scimitar: 3, k_gazelle: 2, k_rapier: 3, k_mortar: 4, k_abbot: 4, k_m109: 6, k_lynx: 2,
  f_vabpc: 4, f_p4: 2, f_trm4: 2, f_trm10: 2, f_vab: 2, f_amx10p: 3, f_p4t: 1, f_vabhot: 3, f_amx30b2: 4, f_amx30: 4, f_amx10rc: 4, f_erc90: 3, f_gazelle: 2, f_roland: 3, f_mo120: 5, f_auf1: 4,
  d_spwpu: 4, d_w50: 2, d_ural: 2, d_spw70: 3, d_bmp1: 3, d_trabant: 1, d_t72m: 3, d_t55: 4, d_brdm: 4, d_strela1: 3, d_zsu: 4, d_2s1: 4, d_bm21: 3, d_mi24d: 3,
  p_skotr: 4, p_star: 2, p_jelcz: 2, p_skot: 2, p_bwp: 3, p_uaz: 1, p_t72m1: 3, p_t55: 4, p_brdm: 4, p_mi2urp: 2, p_osa: 3, p_zsu: 4, p_2s1: 4, p_dana: 5, p_mi24d: 3,
  b_tpq36: 3, g_tpq36: 3, k_cymbeline: 4, f_tpq36: 3, r_ark1: 4, d_ark1: 4, p_ark1: 4, c_ark1: 4,
  c_skotr: 4, c_v3s: 2, c_t815: 2, c_skot: 2, c_bvp: 3, c_uaz: 1, c_t72m1: 3, c_t55: 4, c_brdm: 4, c_jesterka: 4, c_strela10: 3, c_dana: 5, c_rm70: 3, c_mi24d: 3,
};
for (const d of UNIT_LIST) d.crew = d.type === 'inf' ? 0 : (CREW[d.key] || (d.type === 'heli' ? 2 : 3));

// river crossing: seconds spent preparing at the bank (0 = can't swim; use bridges)
// 60 s: built to swim as-is (water jets / propellers). 180 s: needs preparing (trim vane, sealing up, flotation screen; infantry rig lines and find a ford)
const SWIM = {
  r_btr60: 60, r_btr70: 60, r_btrpu: 60, r_brdm: 60, r_brdmk: 60, b_luchs: 60,
  r_bmp1: 180, r_bmp2: 180, r_bmd2: 180, r_brm: 180,
  b_m113: 180, b_m577: 180, b_m901: 180, b_m106: 180, b_m163: 180,
  r_shturms: 180, r_strela: 180, r_zoopark: 180, r_2s1: 180, r_osa: 180,
  b_m2a1: 180, b_m3a1: 180,
  g_fuchs_cp: 60, g_fuchs: 60,
  k_fv432: 180, k_fv439: 180, k_mortar: 180, k_scimitar: 180, k_striker: 180,
  f_vab: 60, f_vabpc: 60, f_vabhot: 60, f_mo120: 60, f_amx10p: 180, f_amx10rc: 60, f_erc90: 60,
  d_spwpu: 60, d_spw70: 60, d_brdm: 60, d_strela1: 60, d_bmp1: 180, d_2s1: 180,
  p_skotr: 60, p_skot: 60, p_brdm: 60, p_bwp: 180, p_osa: 180, p_2s1: 180,
  k_cymbeline: 180, r_ark1: 180, d_ark1: 180, p_ark1: 180, c_ark1: 180,
  c_skotr: 60, c_skot: 60, c_brdm: 60, c_bvp: 180, c_strela10: 180,
};
for (const d of UNIT_LIST) { d.swim = d.type === 'inf' ? 180 : (SWIM[d.key] || 0); d.amph = d.type !== 'inf' && d.swim > 0; }

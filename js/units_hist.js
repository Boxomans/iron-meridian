'use strict';
// ======================= ERAS & HISTORICAL UNITS (WW1 → early Cold War) =======================
// Same 0-24 armour/penetration scale as the Cold War units (≈ 25-30 mm of plate per point).
// Crew-served guns (AT guns, howitzers, mortars, MGs) are crews (type 'inf'): small arms and blast hurt them, and towed guns come with their tow.
const ERAS = [
  { id: 'ww1', name: 'World War I', short: 'WW1', years: '1914–1918' },
  { id: 'ww2', name: 'World War II', short: 'WW2', years: '1939–1945' },
  { id: 'ecw', name: 'Early Cold War', short: '1950s', years: '1950–1965' },
  { id: 'cw', name: 'Late Cold War', short: '1980s', years: '1975–1989' },
];
const ERA = Object.fromEntries(ERAS.map(e => [e.id, e]));
for (const d of UNIT_LIST) if (!d.era) d.era = 'cw';
for (const n of [
  { id: 'DE', name: 'Germany', short: 'GER', home: 'R' },
  { id: 'RU', name: 'Russian Empire', short: 'RUS', home: 'R' },
  { id: 'IT', name: 'Italy', short: 'ITA', home: 'R' },
  { id: 'JP', name: 'Japan', short: 'JPN', home: 'R' },
  { id: 'BR', name: 'Brazil', short: 'BRA', home: 'B' },
  { id: 'AR', name: 'Argentina', short: 'ARG', home: 'R' },
]) { NATIONS.push(n); NATION[n.id] = n; }

// ---------------- weapons ----------------
const HW = {
  // ---- WW1 small arms & infantry weapons
  SMLE: { n: 'Lee-Enfield SMLE', k: 'SA', rg: 500, he: 0.22, sup: 5, acc: 0.36, mov: 0.3, rt: 1.6, am: 400 },
  LEBEL: { n: 'Lebel Mle 1886', k: 'SA', rg: 500, he: 0.22, sup: 5, acc: 0.34, mov: 0.3, rt: 1.8, am: 400 },
  G98: { n: 'Gewehr 98', k: 'SA', rg: 500, he: 0.22, sup: 5, acc: 0.36, mov: 0.3, rt: 1.8, am: 400 },
  MOSIN: { n: 'Mosin-Nagant', k: 'SA', rg: 500, he: 0.22, sup: 5, acc: 0.34, mov: 0.3, rt: 1.8, am: 400 },
  M1903: { n: 'M1903 Springfield', k: 'SA', rg: 500, he: 0.22, sup: 5, acc: 0.37, mov: 0.3, rt: 1.7, am: 400 },
  LEWIS: { n: 'Lewis gun', k: 'SA', rg: 600, he: 0.28, sup: 10, acc: 0.28, mov: 0.3, rt: 1.2, am: 300 },
  CHAUCHAT: { n: 'Chauchat', k: 'SA', rg: 500, he: 0.24, sup: 8, acc: 0.24, mov: 0.35, rt: 1.3, am: 300 },
  MG0815: { n: 'MG 08/15', k: 'SA', rg: 650, he: 0.3, sup: 11, acc: 0.28, mov: 0.2, rt: 1.1, am: 300 },
  BAR1918: { n: 'BAR M1918', k: 'SA', rg: 550, he: 0.27, sup: 9, acc: 0.3, mov: 0.5, rt: 1.1, am: 300 },
  MP18: { n: 'MP 18', k: 'SA', rg: 150, he: 0.28, sup: 9, acc: 0.35, mov: 0.7, rt: 1, am: 300 },
  VICKERS: { n: 'Vickers MG', k: 'SA', rg: 900, he: 0.36, sup: 14, acc: 0.3, mov: 0, rt: 1, am: 500 },
  MG08: { n: 'MG 08', k: 'SA', rg: 900, he: 0.36, sup: 14, acc: 0.3, mov: 0, rt: 1, am: 500 },
  HOTCHKISS: { n: 'Hotchkiss M1914', k: 'SA', rg: 850, he: 0.34, sup: 13, acc: 0.3, mov: 0.1, rt: 1, am: 500 },
  MAXIM10: { n: 'Maxim M1910', k: 'SA', rg: 900, he: 0.35, sup: 14, acc: 0.3, mov: 0, rt: 1, am: 500 },
  M1917MG: { n: 'Browning M1917', k: 'SA', rg: 900, he: 0.36, sup: 14, acc: 0.31, mov: 0, rt: 1, am: 500 },
  RGREN: { n: 'Rifle grenades', k: 'HE', rg: 180, he: 0.9, rad: 10, sup: 25, acc: 0.4, rt: 6, am: 10 },
  HGREN: { n: 'Hand grenades', k: 'HE', rg: 35, he: 1.0, rad: 8, sup: 30, acc: 0.5, rt: 4, am: 12 },
  FLAMMEN: { n: 'Flamethrower', k: 'HE', rg: 40, he: 2.2, rad: 10, sup: 60, acc: 0.7, rt: 5, am: 6 },
  TGEW: { n: 'Mauser 13 mm T-Gewehr', k: 'KE', rg: 500, ap: 1.5, he: 0.3, sup: 6, acc: 0.35, mov: 0, rt: 4, am: 20 },
  // ---- WW1 guns (direct fire)
  QF6: { n: 'QF 6-pdr', k: 'KE', rg: 900, ap: 1.5, he: 0.9, sup: 18, acc: 0.3, mov: 0.1, rt: 6, am: 60 },
  SA18: { n: '37 mm SA 18', k: 'KE', rg: 800, ap: 1.2, he: 0.6, sup: 12, acc: 0.32, mov: 0.1, rt: 4, am: 80 },
  CA75: { n: '75 mm Blockhaus-Schneider', k: 'KE', rg: 900, ap: 1.2, he: 1.1, sup: 20, acc: 0.28, mov: 0, rt: 7, am: 40 },
  SC75: { n: '75 mm TR Saint-Chamond', k: 'KE', rg: 1200, ap: 1.5, he: 1.2, sup: 20, acc: 0.3, mov: 0, rt: 6, am: 100 },
  MN57: { n: '57 mm Maxim-Nordenfelt', k: 'KE', rg: 1000, ap: 1.6, he: 0.9, sup: 18, acc: 0.3, mov: 0.1, rt: 5, am: 50 },
  IG77: { n: '7.7 cm Infanteriegeschütz', k: 'KE', rg: 1200, ap: 1.6, he: 1.2, sup: 20, acc: 0.3, mov: 0, rt: 5, am: 40 },
  G76D: { n: '76 mm M1902 (direct)', k: 'KE', rg: 1000, ap: 1.5, he: 1.1, sup: 20, acc: 0.28, mov: 0, rt: 6, am: 44 },
  // ---- WW1 artillery
  Q18PDR: { n: 'QF 18-pdr', k: 'ARTY', ind: 1, rg: 8000, mn: 500, ap: 1, he: 2.0, rad: 30, sup: 46, rt: 6, burst: 8, rs: 25, rl: 2.5, am: 50, disp: 95 },
  H45: { n: 'QF 4.5-inch howitzer', k: 'ARTY', ind: 1, rg: 6600, mn: 500, ap: 1, he: 2.3, rad: 32, sup: 48, rt: 8, burst: 8, rs: 25, rl: 3, am: 40, disp: 100 },
  BL6IN: { n: 'BL 6-inch 26 cwt', k: 'ARTY', ind: 1, rg: 8700, mn: 800, ap: 2, he: 3.2, rad: 42, sup: 58, rt: 14, burst: 6, rs: 40, rl: 4, am: 30, disp: 120 },
  M1897: { n: 'Canon de 75 mle 1897', k: 'ARTY', ind: 1, rg: 8500, mn: 500, ap: 1, he: 1.9, rad: 28, sup: 45, rt: 4, burst: 10, rs: 25, rl: 2, am: 60, disp: 90 },
  C155: { n: '155 C mle 1917', k: 'ARTY', ind: 1, rg: 11000, mn: 900, ap: 2, he: 3.2, rad: 42, sup: 58, rt: 14, burst: 6, rs: 40, rl: 4, am: 30, disp: 120 },
  FK16: { n: '7.7 cm FK 16', k: 'ARTY', ind: 1, rg: 9000, mn: 500, ap: 1, he: 1.9, rad: 28, sup: 45, rt: 6, burst: 8, rs: 25, rl: 2.5, am: 50, disp: 95 },
  LEFH16: { n: '10.5 cm leFH 16', k: 'ARTY', ind: 1, rg: 9200, mn: 600, ap: 1, he: 2.3, rad: 32, sup: 48, rt: 8, burst: 8, rs: 25, rl: 3, am: 40, disp: 100 },
  SFH13: { n: '15 cm sFH 13', k: 'ARTY', ind: 1, rg: 8600, mn: 800, ap: 2, he: 3.2, rad: 42, sup: 58, rt: 14, burst: 6, rs: 40, rl: 4, am: 30, disp: 120 },
  M1902: { n: '76 mm M1902', k: 'ARTY', ind: 1, rg: 8500, mn: 500, ap: 1, he: 1.9, rad: 28, sup: 45, rt: 6, burst: 8, rs: 25, rl: 2.5, am: 50, disp: 100 },
  H122: { n: '122 mm M1910 howitzer', k: 'ARTY', ind: 1, rg: 7700, mn: 600, ap: 1, he: 2.4, rad: 34, sup: 48, rt: 10, burst: 6, rs: 30, rl: 3, am: 40, disp: 110 },
  STOKES: { n: 'Stokes 3-inch mortar', k: 'ARTY', ind: 1, rg: 700, mn: 100, ap: 1, he: 1.4, rad: 22, sup: 36, rt: 2, burst: 10, rs: 20, rl: 1, am: 40, disp: 45 },
  LMW: { n: '7.58 cm leichter Minenwerfer', k: 'ARTY', ind: 1, rg: 1050, mn: 150, ap: 1, he: 1.6, rad: 24, sup: 38, rt: 4, burst: 8, rs: 20, rl: 1.2, am: 40, disp: 50 },
  M58: { n: '58 mm crapouillot', k: 'ARTY', ind: 1, rg: 1400, mn: 150, ap: 1, he: 1.6, rad: 24, sup: 38, rt: 5, burst: 8, rs: 20, rl: 1.2, am: 36, disp: 55 },

  // ---- WW2 small arms & infantry weapons
  GARAND: { n: 'M1 Garand', k: 'SA', rg: 450, he: 0.24, sup: 6, acc: 0.38, mov: 0.4, rt: 1.3, am: 400 },
  CARBINE: { n: 'M1 Carbine', k: 'SA', rg: 300, he: 0.2, sup: 6, acc: 0.36, mov: 0.5, rt: 1.1, am: 400 },
  THOMPSON: { n: 'Thompson SMG', k: 'SA', rg: 150, he: 0.28, sup: 9, acc: 0.35, mov: 0.7, rt: 1, am: 300 },
  BAR: { n: 'BAR M1918A2', k: 'SA', rg: 550, he: 0.28, sup: 9, acc: 0.3, mov: 0.4, rt: 1.1, am: 300 },
  M1919: { n: 'Browning M1919', k: 'SA', rg: 800, he: 0.33, sup: 12, acc: 0.3, mov: 0.2, rt: 1, am: 400 },
  SMLE4: { n: 'Lee-Enfield No. 4', k: 'SA', rg: 480, he: 0.22, sup: 5, acc: 0.37, mov: 0.3, rt: 1.5, am: 400 },
  BREN: { n: 'Bren gun', k: 'SA', rg: 600, he: 0.28, sup: 10, acc: 0.32, mov: 0.4, rt: 1.1, am: 300 },
  STEN: { n: 'Sten SMG', k: 'SA', rg: 120, he: 0.26, sup: 8, acc: 0.32, mov: 0.7, rt: 1, am: 300 },
  BESA: { n: 'BESA 7.92 mm', k: 'SA', rg: 800, he: 0.32, sup: 11, acc: 0.3, mov: 0.5, rt: 1, am: 500 },
  K98: { n: 'Karabiner 98k', k: 'SA', rg: 480, he: 0.22, sup: 5, acc: 0.37, mov: 0.3, rt: 1.6, am: 400 },
  MG42: { n: 'MG 42', k: 'SA', rg: 800, he: 0.36, sup: 15, acc: 0.3, mov: 0.35, rt: 0.9, am: 400 },
  MG42S: { n: 'MG 42 (tripod)', k: 'SA', rg: 1000, he: 0.38, sup: 16, acc: 0.32, mov: 0, rt: 0.9, am: 500 },
  MG34: { n: 'MG 34', k: 'SA', rg: 800, he: 0.34, sup: 13, acc: 0.3, mov: 0.4, rt: 1, am: 400 },
  MP40: { n: 'MP 40', k: 'SA', rg: 150, he: 0.27, sup: 8, acc: 0.34, mov: 0.7, rt: 1, am: 300 },
  STG44: { n: 'StG 44', k: 'SA', rg: 350, he: 0.26, sup: 8, acc: 0.36, mov: 0.55, rt: 1.1, am: 360 },
  PPSH: { n: 'PPSh-41', k: 'SA', rg: 150, he: 0.3, sup: 10, acc: 0.33, mov: 0.7, rt: 1, am: 350 },
  DP28: { n: 'DP-28', k: 'SA', rg: 600, he: 0.29, sup: 10, acc: 0.3, mov: 0.4, rt: 1.1, am: 300 },
  DT: { n: 'DT 7.62 mm', k: 'SA', rg: 800, he: 0.3, sup: 10, acc: 0.3, mov: 0.5, rt: 1, am: 500 },
  MAS36: { n: 'MAS-36', k: 'SA', rg: 450, he: 0.22, sup: 5, acc: 0.36, mov: 0.3, rt: 1.6, am: 400 },
  FM2429: { n: 'FM 24/29', k: 'SA', rg: 600, he: 0.28, sup: 9, acc: 0.3, mov: 0.4, rt: 1.1, am: 300 },
  CARCANO: { n: 'Carcano M91/38', k: 'SA', rg: 450, he: 0.21, sup: 5, acc: 0.34, mov: 0.3, rt: 1.7, am: 400 },
  BREDA30: { n: 'Breda 30', k: 'SA', rg: 550, he: 0.24, sup: 8, acc: 0.24, mov: 0.3, rt: 1.3, am: 300 },
  BREDA37: { n: 'Breda M37', k: 'SA', rg: 850, he: 0.34, sup: 13, acc: 0.3, mov: 0, rt: 1, am: 500 },
  ARISAKA: { n: 'Arisaka Type 99', k: 'SA', rg: 480, he: 0.22, sup: 5, acc: 0.36, mov: 0.3, rt: 1.7, am: 400 },
  T99LMG: { n: 'Type 99 LMG', k: 'SA', rg: 600, he: 0.27, sup: 9, acc: 0.31, mov: 0.4, rt: 1.1, am: 300 },
  T92HMG: { n: 'Type 92 HMG', k: 'SA', rg: 850, he: 0.34, sup: 13, acc: 0.3, mov: 0, rt: 1.1, am: 500 },
  T97MG: { n: 'Type 97 MG', k: 'SA', rg: 700, he: 0.28, sup: 9, acc: 0.3, mov: 0.4, rt: 1.1, am: 400 },
  KNEEMORT: { n: 'Type 89 grenade discharger', k: 'HE', rg: 300, he: 1.0, rad: 12, sup: 28, acc: 0.35, rt: 5, am: 12 },
  FLAME: { n: 'Flamethrower', k: 'HE', rg: 40, he: 2.2, rad: 10, sup: 60, acc: 0.7, rt: 5, am: 6 },
  CROC: { n: 'Crocodile flame projector', k: 'HE', rg: 110, he: 2.4, rad: 14, sup: 70, acc: 0.6, rt: 4, am: 20 },
  // ---- WW2 infantry anti-tank
  BAZOOKA: { n: 'M1A1 Bazooka', k: 'HEAT', rg: 150, ap: 4, he: 0.5, sup: 14, acc: 0.4, rt: 6, am: 6 },
  PIAT: { n: 'PIAT', k: 'HEAT', rg: 100, ap: 4, he: 0.6, sup: 14, acc: 0.4, rt: 7, am: 6 },
  PSCHRECK: { n: 'Panzerschreck', k: 'HEAT', rg: 150, ap: 6, he: 0.6, sup: 15, acc: 0.42, rt: 6, am: 6 },
  PFAUST: { n: 'Panzerfaust 60', k: 'HEAT', rg: 60, ap: 7.5, he: 0.7, sup: 15, acc: 0.5, rt: 5, am: 3 },
  BOYS: { n: 'Boys AT rifle', k: 'KE', rg: 300, ap: 1, he: 0.2, sup: 5, acc: 0.35, mov: 0, rt: 4, am: 20 },
  PTRD: { n: 'PTRD-41', k: 'KE', rg: 400, ap: 1.5, he: 0.25, sup: 5, acc: 0.36, mov: 0, rt: 4, am: 20 },
  RPG43: { n: 'RPG-43', k: 'HEAT', rg: 20, ap: 3.5, he: 0.6, sup: 14, acc: 0.5, rt: 6, am: 4 },
  // ---- WW2 machine guns on vehicles / AA
  M45QUAD: { n: 'M45 quad .50', k: 'KE', rg: 1200, rh: 1500, ap: 1, he: 0.6, sup: 18, acc: 0.35, mov: 0.3, rt: 0.8, am: 400 },
  DSHK: { n: 'DShK 12.7 mm', k: 'KE', rg: 1100, rh: 800, ap: 1, he: 0.45, sup: 12, acc: 0.3, mov: 0.5, rt: 1, am: 300 },
  BOFORS40: { n: '40 mm Bofors', k: 'KE', rg: 1800, rh: 3000, ap: 2, he: 0.6, sup: 12, acc: 0.35, mov: 0, rt: 1.4, am: 120 },
  OERLIKON2: { n: 'Twin 20 mm Oerlikon', k: 'KE', rg: 1200, rh: 2000, ap: 1, he: 0.45, sup: 12, acc: 0.33, mov: 0.2, rt: 1, am: 200 },
  FLAK38: { n: '2 cm Flak 38', k: 'KE', rg: 1200, rh: 2000, ap: 1, he: 0.35, sup: 10, acc: 0.33, mov: 0, rt: 1.1, am: 200 },
  FLAKV: { n: '2 cm Flakvierling 38', k: 'KE', rg: 1200, rh: 2000, ap: 1, he: 0.5, sup: 16, acc: 0.35, mov: 0.2, rt: 0.8, am: 320 },
  FLAK36: { n: '8.8 cm Flak 36', k: 'KE', rg: 2200, rh: 3000, ap: 5, he: 1.2, sup: 20, acc: 0.45, mov: 0, rt: 5, am: 60 },
  K61: { n: '37 mm 61-K', k: 'KE', rg: 1300, rh: 2500, ap: 1.5, he: 0.45, sup: 10, acc: 0.33, mov: 0, rt: 1.3, am: 150 },
  BREDA20: { n: '20 mm Breda M35', k: 'KE', rg: 1000, rh: 1800, ap: 1, he: 0.35, sup: 9, acc: 0.32, mov: 0.2, rt: 1.2, am: 160 },
  T98_20: { n: '20 mm Type 98', k: 'KE', rg: 1000, rh: 1800, ap: 1, he: 0.35, sup: 9, acc: 0.32, mov: 0, rt: 1.2, am: 160 },
  HOTAA: { n: '25 mm Hotchkiss AA', k: 'KE', rg: 1200, rh: 2000, ap: 1.2, he: 0.4, sup: 10, acc: 0.32, mov: 0, rt: 1.3, am: 150 },
  HOT132: { n: 'Hotchkiss 13.2 mm', k: 'KE', rg: 1000, rh: 800, ap: 1, he: 0.4, sup: 10, acc: 0.3, mov: 0.4, rt: 1, am: 300 },
  KWK38_20: { n: '2 cm KwK 30/38', k: 'KE', rg: 900, rh: 1500, ap: 1, he: 0.3, sup: 9, acc: 0.32, mov: 0.3, rt: 1.3, am: 180 },
  // ---- WW2 tank & anti-tank guns
  M6_37: { n: '37 mm M6', k: 'KE', rg: 1000, ap: 2, he: 0.5, sup: 12, acc: 0.4, mov: 0.2, rt: 3, am: 100 },
  M3_75: { n: '75 mm M3', k: 'KE', rg: 1500, ap: 3, he: 1.0, sup: 18, acc: 0.42, mov: 0.2, rt: 5, am: 90 },
  M1_76: { n: '76 mm M1', k: 'KE', rg: 1600, ap: 4.5, he: 0.8, sup: 16, acc: 0.45, mov: 0.2, rt: 5, am: 70 },
  M7_3IN: { n: '3-inch M7', k: 'KE', rg: 1600, ap: 4, he: 0.85, sup: 16, acc: 0.42, mov: 0.1, rt: 6, am: 54 },
  M3_90: { n: '90 mm M3', k: 'KE', rg: 1800, ap: 6, he: 1.0, sup: 20, acc: 0.45, mov: 0.1, rt: 6, am: 48 },
  M1_57: { n: '57 mm M1', k: 'KE', rg: 1200, ap: 3.5, he: 0.5, sup: 12, acc: 0.42, mov: 0, rt: 4, am: 60 },
  QF2: { n: 'QF 2-pdr', k: 'KE', rg: 1000, ap: 2, he: 0.3, sup: 10, acc: 0.42, mov: 0.2, rt: 3, am: 80 },
  QF6P: { n: 'QF 6-pdr', k: 'KE', rg: 1200, ap: 3.5, he: 0.5, sup: 12, acc: 0.43, mov: 0, rt: 4, am: 60 },
  QF17: { n: 'QF 17-pdr', k: 'KE', rg: 1800, ap: 6.5, he: 0.7, sup: 18, acc: 0.45, mov: 0.05, rt: 6, am: 50 },
  QF75: { n: 'QF 75 mm', k: 'KE', rg: 1500, ap: 3, he: 1.0, sup: 18, acc: 0.42, mov: 0.2, rt: 5, am: 64 },
  HV77: { n: '77 mm HV', k: 'KE', rg: 1700, ap: 5.5, he: 0.8, sup: 17, acc: 0.47, mov: 0.2, rt: 5, am: 61 },
  KWK37: { n: '7.5 cm KwK 37 L/24', k: 'KE', rg: 1000, ap: 1.8, he: 1.1, sup: 18, acc: 0.38, mov: 0.1, rt: 5, am: 80 },
  KWK40: { n: '7.5 cm KwK 40 L/48', k: 'KE', rg: 1600, ap: 4.2, he: 1.0, sup: 18, acc: 0.45, mov: 0.15, rt: 5, am: 80 },
  KWK42: { n: '7.5 cm KwK 42 L/70', k: 'KE', rg: 1800, ap: 6, he: 0.9, sup: 18, acc: 0.5, mov: 0.15, rt: 5, am: 80 },
  KWK36: { n: '8.8 cm KwK 36 L/56', k: 'KE', rg: 1800, ap: 5, he: 1.2, sup: 20, acc: 0.5, mov: 0.1, rt: 6, am: 90 },
  KWK43: { n: '8.8 cm KwK 43 L/71', k: 'KE', rg: 2000, ap: 8, he: 1.2, sup: 20, acc: 0.55, mov: 0.1, rt: 7, am: 70 },
  KWK39: { n: '5 cm KwK 39 L/60', k: 'KE', rg: 1200, ap: 2.6, he: 0.5, sup: 12, acc: 0.42, mov: 0.15, rt: 4, am: 90 },
  KWK38T: { n: '3.7 cm KwK 38(t)', k: 'KE', rg: 900, ap: 1.6, he: 0.4, sup: 10, acc: 0.4, mov: 0.15, rt: 3, am: 90 },
  PAK40: { n: '7.5 cm PaK 40', k: 'KE', rg: 1600, ap: 4.2, he: 1.0, sup: 18, acc: 0.46, mov: 0, rt: 5, am: 50 },
  PAK43: { n: '8.8 cm PaK 43', k: 'KE', rg: 2000, ap: 8, he: 1.2, sup: 20, acc: 0.55, mov: 0, rt: 7, am: 40 },
  F34: { n: '76 mm F-34', k: 'KE', rg: 1500, ap: 3, he: 1.0, sup: 18, acc: 0.38, mov: 0.1, rt: 5, am: 77 },
  ZIS3: { n: '76 mm ZiS-3', k: 'KE', rg: 1500, ap: 3.5, he: 1.0, sup: 18, acc: 0.42, mov: 0, rt: 4, am: 60 },
  ZIS2: { n: '57 mm ZiS-2', k: 'KE', rg: 1400, ap: 4.5, he: 0.4, sup: 12, acc: 0.44, mov: 0, rt: 4, am: 60 },
  ZISS53: { n: '85 mm ZiS-S-53', k: 'KE', rg: 1700, ap: 4.5, he: 1.0, sup: 18, acc: 0.42, mov: 0.1, rt: 6, am: 55 },
  D25T: { n: '122 mm D-25T', k: 'KE', rg: 1800, ap: 6, he: 1.8, sup: 26, acc: 0.42, mov: 0, rt: 14, am: 28 },
  D10S: { n: '100 mm D-10S', k: 'KE', rg: 1800, ap: 6.5, he: 1.3, sup: 20, acc: 0.45, mov: 0, rt: 7, am: 33 },
  ML20S: { n: '152 mm ML-20S', k: 'KE', rg: 1500, ap: 5, he: 3, sup: 40, acc: 0.35, mov: 0, rt: 15, am: 20 },
  M42_45: { n: '45 mm M-42', k: 'KE', rg: 1000, ap: 2, he: 0.4, sup: 10, acc: 0.42, mov: 0.1, rt: 3, am: 100 },
  SA35: { n: '47 mm SA 35', k: 'KE', rg: 1100, ap: 2.5, he: 0.5, sup: 12, acc: 0.4, mov: 0.1, rt: 4, am: 100 },
  SA38: { n: '37 mm SA 38', k: 'KE', rg: 900, ap: 1.4, he: 0.4, sup: 10, acc: 0.38, mov: 0.1, rt: 3, am: 100 },
  B1_75: { n: '75 mm ABS SA 35', k: 'KE', rg: 900, ap: 1.5, he: 1.1, sup: 18, acc: 0.34, mov: 0, rt: 6, am: 74 },
  HOT25: { n: '25 mm SA 34', k: 'KE', rg: 800, ap: 1.8, he: 0.3, sup: 8, acc: 0.42, mov: 0, rt: 3, am: 80 },
  CAN47AT: { n: '47 mm SA 37', k: 'KE', rg: 1200, ap: 3, he: 0.5, sup: 12, acc: 0.44, mov: 0, rt: 4, am: 60 },
  C4732: { n: 'Cannone 47/32', k: 'KE', rg: 900, ap: 1.6, he: 0.6, sup: 12, acc: 0.4, mov: 0.1, rt: 4, am: 90 },
  C7518: { n: 'Obice 75/18', k: 'KE', rg: 1000, ap: 2, he: 1.1, sup: 18, acc: 0.38, mov: 0, rt: 5, am: 44 },
  C7534: { n: 'Cannone 75/34', k: 'KE', rg: 1300, ap: 3, he: 1.0, sup: 18, acc: 0.42, mov: 0.1, rt: 5, am: 65 },
  T97_57: { n: '57 mm Type 97', k: 'KE', rg: 800, ap: 1, he: 1.0, sup: 16, acc: 0.36, mov: 0.1, rt: 5, am: 120 },
  T1_47: { n: '47 mm Type 1', k: 'KE', rg: 1100, ap: 2.2, he: 0.5, sup: 12, acc: 0.42, mov: 0.1, rt: 4, am: 100 },
  T94_37: { n: '37 mm Type 94', k: 'KE', rg: 900, ap: 1.4, he: 0.4, sup: 10, acc: 0.4, mov: 0.1, rt: 3, am: 100 },
  T90_75: { n: '75 mm Type 90', k: 'KE', rg: 1400, ap: 3, he: 1.0, sup: 18, acc: 0.42, mov: 0, rt: 5, am: 54 },
  // ---- WW2 artillery & mortars
  M2A1_105: { n: '105 mm M2A1 HE', k: 'ARTY', ind: 1, rg: 11000, mn: 800, ap: 1, he: 2.2, rad: 32, sup: 46, rt: 8, burst: 8, rs: 25, rl: 3, am: 40, disp: 95 },
  M2A1S: { n: '105 mm smoke', k: 'SMOKE', ind: 1, rg: 11000, mn: 800, rt: 10, burst: 4, rs: 25, rl: 3, am: 8, disp: 75 },
  M1_155: { n: '155 mm M1 HE', k: 'ARTY', ind: 1, rg: 14600, mn: 1000, ap: 2, he: 3, rad: 40, sup: 55, rt: 14, burst: 6, rs: 40, rl: 4, am: 30, disp: 110 },
  M2_60: { n: '60 mm M2 mortar', k: 'ARTY', ind: 1, rg: 1800, mn: 100, ap: 1, he: 1.2, rad: 20, sup: 32, rt: 2.5, burst: 10, rs: 20, rl: 1, am: 40, disp: 45 },
  M1_81: { n: '81 mm M1 mortar HE', k: 'ARTY', ind: 1, rg: 3000, mn: 150, ap: 1, he: 1.5, rad: 25, sup: 38, rt: 3, burst: 10, rs: 25, rl: 1.2, am: 50, disp: 60 },
  M1_81S: { n: '81 mm mortar smoke', k: 'SMOKE', ind: 1, rg: 3000, mn: 150, rt: 5, burst: 4, rs: 25, rl: 1.2, am: 12, disp: 50 },
  QF25: { n: 'QF 25-pdr HE', k: 'ARTY', ind: 1, rg: 12200, mn: 800, ap: 1, he: 2.1, rad: 31, sup: 46, rt: 6, burst: 10, rs: 25, rl: 2.5, am: 50, disp: 95 },
  QF25S: { n: '25-pdr smoke', k: 'SMOKE', ind: 1, rg: 12200, mn: 800, rt: 8, burst: 4, rs: 25, rl: 2.5, am: 10, disp: 75 },
  BL55: { n: 'BL 5.5-inch', k: 'ARTY', ind: 1, rg: 14800, mn: 1000, ap: 2, he: 3, rad: 40, sup: 55, rt: 14, burst: 6, rs: 40, rl: 4, am: 30, disp: 110 },
  ML3IN: { n: 'ML 3-inch mortar HE', k: 'ARTY', ind: 1, rg: 2500, mn: 150, ap: 1, he: 1.4, rad: 24, sup: 37, rt: 3, burst: 10, rs: 25, rl: 1.2, am: 50, disp: 60 },
  ML3INS: { n: '3-inch mortar smoke', k: 'SMOKE', ind: 1, rg: 2500, mn: 150, rt: 5, burst: 4, rs: 25, rl: 1.2, am: 12, disp: 50 },
  LEFH18: { n: '10.5 cm leFH 18 HE', k: 'ARTY', ind: 1, rg: 10600, mn: 800, ap: 1, he: 2.2, rad: 32, sup: 46, rt: 8, burst: 8, rs: 25, rl: 3, am: 40, disp: 95 },
  LEFH18S: { n: '10.5 cm smoke', k: 'SMOKE', ind: 1, rg: 10600, mn: 800, rt: 10, burst: 4, rs: 25, rl: 3, am: 8, disp: 75 },
  SFH18: { n: '15 cm sFH 18', k: 'ARTY', ind: 1, rg: 13300, mn: 1000, ap: 2, he: 3.1, rad: 41, sup: 56, rt: 14, burst: 6, rs: 40, rl: 4, am: 30, disp: 110 },
  GRW34: { n: '8 cm GrW 34', k: 'ARTY', ind: 1, rg: 2400, mn: 150, ap: 1, he: 1.5, rad: 25, sup: 38, rt: 3, burst: 10, rs: 25, rl: 1.2, am: 50, disp: 60 },
  NW41: { n: '15 cm Nebelwerfer 41', k: 'ARTY', ind: 1, rg: 6900, mn: 500, ap: 1, he: 2.0, rad: 32, sup: 50, rt: 40, sal: 6, si: 1.5, rl: 6, am: 18, disp: 220 },
  SIG33: { n: '15 cm sIG 33', k: 'ARTY', ind: 1, rg: 4700, mn: 300, ap: 2, he: 3.2, rad: 40, sup: 56, rt: 10, burst: 6, rs: 30, rl: 4, am: 30, disp: 100 },
  M30_122: { n: '122 mm M-30', k: 'ARTY', ind: 1, rg: 11800, mn: 900, ap: 1, he: 2.5, rad: 34, sup: 48, rt: 10, burst: 6, rs: 30, rl: 3, am: 40, disp: 105 },
  ML20: { n: '152 mm ML-20', k: 'ARTY', ind: 1, rg: 17200, mn: 1000, ap: 2, he: 3.2, rad: 42, sup: 58, rt: 15, burst: 6, rs: 40, rl: 4, am: 30, disp: 120 },
  BM37: { n: '82 mm BM-37', k: 'ARTY', ind: 1, rg: 3000, mn: 150, ap: 1, he: 1.5, rad: 25, sup: 38, rt: 3, burst: 10, rs: 25, rl: 1.2, am: 50, disp: 65 },
  PM38: { n: '120 mm PM-38', k: 'ARTY', ind: 1, rg: 5700, mn: 450, ap: 1, he: 2.2, rad: 30, sup: 42, rt: 5, burst: 8, rs: 15, rl: 2, am: 36, disp: 80 },
  BM13: { n: 'BM-13 132 mm rockets', k: 'ARTY', ind: 1, rg: 8500, mn: 1000, ap: 1, he: 2.0, rad: 32, sup: 50, rt: 40, sal: 16, si: 0.4, rl: 5, am: 32, disp: 260 },
  BRANDT81: { n: '81 mm Brandt mle 27/31', k: 'ARTY', ind: 1, rg: 2850, mn: 150, ap: 1, he: 1.5, rad: 25, sup: 38, rt: 3, burst: 10, rs: 25, rl: 1.2, am: 50, disp: 60 },
  C105B: { n: '105 C mle 1935 B', k: 'ARTY', ind: 1, rg: 10300, mn: 800, ap: 1, he: 2.2, rad: 32, sup: 46, rt: 8, burst: 8, rs: 25, rl: 3, am: 40, disp: 100 },
  OB7518: { n: 'Obice 75/18', k: 'ARTY', ind: 1, rg: 9500, mn: 600, ap: 1, he: 1.9, rad: 28, sup: 45, rt: 6, burst: 8, rs: 25, rl: 2.5, am: 50, disp: 100 },
  OB10017: { n: 'Obice 100/17', k: 'ARTY', ind: 1, rg: 9200, mn: 700, ap: 1, he: 2.3, rad: 32, sup: 48, rt: 8, burst: 8, rs: 25, rl: 3, am: 40, disp: 105 },
  M81IT: { n: '81 mm Mod. 35 mortar', k: 'ARTY', ind: 1, rg: 4000, mn: 150, ap: 1, he: 1.5, rad: 25, sup: 38, rt: 3, burst: 10, rs: 25, rl: 1.2, am: 50, disp: 65 },
  T91_105: { n: '105 mm Type 91', k: 'ARTY', ind: 1, rg: 10700, mn: 800, ap: 1, he: 2.2, rad: 32, sup: 46, rt: 8, burst: 8, rs: 25, rl: 3, am: 40, disp: 100 },
  T94_75: { n: '75 mm Type 94 mountain gun', k: 'ARTY', ind: 1, rg: 8300, mn: 500, ap: 1, he: 1.8, rad: 27, sup: 44, rt: 6, burst: 8, rs: 25, rl: 2.5, am: 50, disp: 95 },
  T97_81: { n: '81 mm Type 97 mortar', k: 'ARTY', ind: 1, rg: 2800, mn: 150, ap: 1, he: 1.5, rad: 25, sup: 38, rt: 3, burst: 10, rs: 25, rl: 1.2, am: 50, disp: 60 },

  // ---- early Cold War
  M14: { n: 'M14', k: 'SA', rg: 500, he: 0.25, sup: 6, acc: 0.38, mov: 0.4, rt: 1.2, am: 400 },
  M20SB: { n: 'M20 Super Bazooka', k: 'HEAT', rg: 250, ap: 7, he: 0.6, sup: 15, acc: 0.42, rt: 6, am: 6 },
  M40RR: { n: 'M40 106 mm recoilless', k: 'HEAT', rg: 1100, ap: 10, he: 1.0, sup: 20, acc: 0.4, mov: 0, rt: 8, am: 12 },
  M36_90: { n: '90 mm M36', k: 'KE', rg: 1800, ap: 7, he: 1.0, sup: 20, acc: 0.45, mov: 0.15, rt: 6, am: 70 },
  M41_90: { n: '90 mm M41', k: 'KE', rg: 1900, ap: 8, he: 1.0, sup: 20, acc: 0.47, mov: 0.2, rt: 6, am: 64 },
  M32_76: { n: '76 mm M32', k: 'KE', rg: 1600, ap: 6, he: 0.8, sup: 16, acc: 0.46, mov: 0.2, rt: 5, am: 57 },
  TWIN40: { n: 'Twin 40 mm M2A1', k: 'KE', rg: 1800, rh: 3500, ap: 2, he: 0.7, sup: 16, acc: 0.36, mov: 0.2, rt: 0.9, am: 240 },
  L1A1: { n: 'L1A1 SLR', k: 'SA', rg: 500, he: 0.25, sup: 6, acc: 0.38, mov: 0.4, rt: 1.2, am: 400 },
  ENERGA: { n: 'Energa rifle grenade', k: 'HEAT', rg: 100, ap: 6, he: 0.6, sup: 14, acc: 0.4, rt: 6, am: 4 },
  OQF20: { n: 'Ordnance QF 20-pdr', k: 'KE', rg: 1800, ap: 9, he: 0.9, sup: 20, acc: 0.48, mov: 0.25, rt: 6, am: 65 },
  L1_120: { n: '120 mm L1', k: 'KE', rg: 2000, ap: 11, he: 1.2, sup: 22, acc: 0.46, mov: 0.1, rt: 9, am: 35 },
  SAL76: { n: '76 mm L5', k: 'HEAT', rg: 1400, ap: 4, he: 1.0, sup: 18, acc: 0.42, mov: 0.2, rt: 5, am: 43 },
  WOMBAT: { n: 'L6 Wombat 120 mm', k: 'HEAT', rg: 1000, ap: 12, he: 1.0, sup: 20, acc: 0.42, mov: 0, rt: 9, am: 10 },
  AK47: { n: 'AK-47', k: 'SA', rg: 400, he: 0.24, sup: 6, acc: 0.33, mov: 0.5, rt: 1.2, am: 400 },
  RPD: { n: 'RPD', k: 'SA', rg: 600, he: 0.28, sup: 9, acc: 0.3, mov: 0.4, rt: 1.1, am: 300 },
  SGM: { n: 'SGM 7.62 mm', k: 'SA', rg: 900, he: 0.34, sup: 13, acc: 0.3, mov: 0.3, rt: 1, am: 500 },
  RPG2: { n: 'RPG-2', k: 'HEAT', rg: 150, ap: 7, he: 0.6, sup: 15, acc: 0.4, rt: 5, am: 5 },
  B10: { n: 'B-10 82 mm recoilless', k: 'HEAT', rg: 400, ap: 8, he: 0.8, sup: 18, acc: 0.4, mov: 0, rt: 6, am: 10 },
  D25TA: { n: '122 mm D-25TA', k: 'KE', rg: 1800, ap: 9, he: 1.8, sup: 26, acc: 0.42, mov: 0.1, rt: 10, am: 30 },
  D56T: { n: '76 mm D-56T', k: 'KE', rg: 1400, ap: 4, he: 0.8, sup: 16, acc: 0.42, mov: 0.15, rt: 5, am: 40 },
  S68: { n: 'Twin 57 mm S-68', k: 'KE', rg: 2000, rh: 4000, ap: 3, he: 0.7, sup: 16, acc: 0.36, mov: 0.1, rt: 1.2, am: 300 },
  D44: { n: '85 mm D-44', k: 'KE', rg: 1600, ap: 6, he: 1.0, sup: 18, acc: 0.46, mov: 0, rt: 5, am: 40 },
  M46_130: { n: '130 mm M-46', k: 'ARTY', ind: 1, rg: 27000, mn: 1500, ap: 2, he: 2.8, rad: 38, sup: 52, rt: 10, burst: 6, rs: 35, rl: 3.5, am: 36, disp: 130 },
};
for (const k in HW) if (W[k]) console.error('units_hist: weapon key clash', k);
Object.assign(W, HW);

// ---------------- units ----------------
// H(key, name, nation, era, category, cost, options); infantry-type crews: crew(...)
const HIST = [];
function H(key, name, nation, era, cat, cost, o) {
  UD(key, name, (NATION[nation] || {}).home || 'B', cat, cost, Object.assign({ nation, era }, o));
  HIST.push(DEFS[key]);
}
const A0 = [0, 0, 0, 0];
// crew-served weapon team (gun, mortar, MG): towed ones bring their tow as a transport
const crew = (hp, w, o) => Object.assign({ type: 'inf', hp, speed: 5, stealth: 1.5, weapons: w }, o);
const sq = (hp, w, o) => Object.assign({ type: 'inf', hp, weapons: w }, o);
const truck = (o) => Object.assign({ move: 'wheel', armor: A0, hp: 4, optics: OP.poor }, o);

// ======== WORLD WAR I ========
// --- United Kingdom 1916-18
H('w1uk_hq', 'Battalion HQ', 'UK', 'ww1', 'LOG', 30, sq(6, [['SMLE']], { cmd: true, speed: 10 }));
H('w1uk_staff', 'Staff Car (Rolls-Royce)', 'UK', 'ww1', 'LOG', 30, truck({ cmd: true, speed: 45, crew: 2 }));
H('w1uk_wagon', 'GS Wagon (supply)', 'UK', 'ww1', 'LOG', 15, truck({ speed: 8, supply: 300, crew: 2 }));
H('w1uk_lorry', 'Thornycroft J Lorry', 'UK', 'ww1', 'LOG', 25, truck({ speed: 22, supply: 500, crew: 2 }));
H('w1uk_dump', 'Ammunition Column', 'UK', 'ww1', 'LOG', 60, truck({ speed: 12, supply: 1500, depotKit: true, crew: 6 }));
H('w1uk_inf', 'Infantry Section', 'UK', 'ww1', 'INF', 14, sq(10, [['SMLE'], ['RGREN']]));
H('w1uk_lewis', 'Lewis Gun Section', 'UK', 'ww1', 'INF', 18, sq(8, [['LEWIS'], ['SMLE']]));
H('w1uk_bomb', 'Bombing Section', 'UK', 'ww1', 'INF', 16, sq(8, [['SMLE'], ['HGREN']]));
H('w1uk_vickers', 'Vickers MG Team', 'UK', 'ww1', 'SUP', 22, crew(6, [['VICKERS']], { speed: 8 }));
H('w1uk_mk4m', 'Mark IV (Male)', 'UK', 'ww1', 'TNK', 45, { armor: [1, 1, 1, 0], hp: 12, speed: 6, optics: OP.poor, stealth: 0.7, crew: 8, weapons: [['QF6'], ['LEWIS']] });
H('w1uk_mk4f', 'Mark IV (Female)', 'UK', 'ww1', 'TNK', 35, { armor: [1, 1, 1, 0], hp: 12, speed: 6, optics: OP.poor, stealth: 0.7, crew: 8, weapons: [['VICKERS'], ['LEWIS']] });
H('w1uk_mk5', 'Mark V (Male)', 'UK', 'ww1', 'TNK', 50, { armor: [1, 1, 1, 0], hp: 12, speed: 7.4, optics: OP.poor, stealth: 0.7, crew: 8, weapons: [['QF6'], ['HOTCHKISS']] });
H('w1uk_whippet', 'Medium Mark A Whippet', 'UK', 'ww1', 'TNK', 35, { armor: [1, 1, 1, 0], hp: 8, speed: 13, optics: OP.poor, stealth: 0.8, crew: 3, weapons: [['HOTCHKISS']] });
H('w1uk_rrac', 'Rolls-Royce Armoured Car', 'UK', 'ww1', 'REC', 30, { move: 'wheel', armor: [1, 1, 1, 0], hp: 6, speed: 70, crew: 3, weapons: [['VICKERS']] });
H('w1uk_cav', 'Cavalry Troop', 'UK', 'ww1', 'REC', 20, sq(8, [['SMLE']], { speed: 28, stealth: 1.0, optics: OP.good }));
H('w1uk_scouts', 'Scouts & Observers', 'UK', 'ww1', 'REC', 15, sq(4, [['SMLE']], { stealth: 2.0, optics: OP.good }));
H('w1uk_stokes', 'Stokes Mortar', 'UK', 'ww1', 'ART', 20, crew(5, [['STOKES']], { speed: 8 }));
H('w1uk_18pdr', 'QF 18-pdr Battery', 'UK', 'ww1', 'ART', 45, crew(8, [['Q18PDR']], { speed: 10 }));
H('w1uk_45h', 'QF 4.5-inch Howitzer', 'UK', 'ww1', 'ART', 50, crew(8, [['H45']], { speed: 10 }));
H('w1uk_6in', 'BL 6-inch 26 cwt Howitzer', 'UK', 'ww1', 'ART', 70, crew(10, [['BL6IN']], { speed: 8 }));
// --- France 1916-18
H('w1fr_hq', 'PC de bataillon', 'FR', 'ww1', 'LOG', 30, sq(6, [['LEBEL']], { cmd: true, speed: 10 }));
H('w1fr_staff', "Voiture d'état-major", 'FR', 'ww1', 'LOG', 30, truck({ cmd: true, speed: 45, crew: 2 }));
H('w1fr_wagon', 'Fourgon de ravitaillement', 'FR', 'ww1', 'LOG', 15, truck({ speed: 8, supply: 300, crew: 2 }));
H('w1fr_lorry', 'Berliet CBA', 'FR', 'ww1', 'LOG', 25, truck({ speed: 22, supply: 500, crew: 2 }));
H('w1fr_dump', 'Convoi de munitions', 'FR', 'ww1', 'LOG', 60, truck({ speed: 12, supply: 1500, depotKit: true, crew: 6 }));
H('w1fr_inf', 'Groupe de combat', 'FR', 'ww1', 'INF', 18, sq(12, [['LEBEL'], ['CHAUCHAT'], ['RGREN']]));
H('w1fr_bomb', 'Grenadiers', 'FR', 'ww1', 'INF', 16, sq(8, [['LEBEL'], ['HGREN']]));
H('w1fr_hmg', 'Hotchkiss M1914 Team', 'FR', 'ww1', 'SUP', 22, crew(6, [['HOTCHKISS']], { speed: 8 }));
H('w1fr_37', 'Canon de 37 mm', 'FR', 'ww1', 'SUP', 18, crew(5, [['SA18']], { speed: 6 }));
H('w1fr_ft', 'Renault FT', 'FR', 'ww1', 'TNK', 30, { armor: [1, 1, 1, 1], hp: 6, speed: 8, optics: OP.poor, stealth: 1.0, crew: 2, weapons: [['SA18']] });
H('w1fr_ftmg', 'Renault FT (MG)', 'FR', 'ww1', 'TNK', 25, { armor: [1, 1, 1, 1], hp: 6, speed: 8, optics: OP.poor, stealth: 1.0, crew: 2, weapons: [['HOTCHKISS']] });
H('w1fr_ca1', 'Schneider CA1', 'FR', 'ww1', 'TNK', 40, { armor: [1, 1, 0, 0], hp: 10, speed: 8, optics: OP.poor, stealth: 0.75, crew: 6, weapons: [['CA75'], ['HOTCHKISS']] });
H('w1fr_sc', 'Saint-Chamond', 'FR', 'ww1', 'TNK', 45, { armor: [1, 1, 1, 0], hp: 12, speed: 8, optics: OP.poor, stealth: 0.7, crew: 9, weapons: [['SC75'], ['HOTCHKISS']] });
H('w1fr_ac', 'Peugeot Automitrailleuse', 'FR', 'ww1', 'REC', 28, { move: 'wheel', armor: [1, 0, 0, 0], hp: 6, speed: 40, crew: 4, weapons: [['SA18']] });
H('w1fr_cav', 'Escadron de cavalerie', 'FR', 'ww1', 'REC', 20, sq(8, [['LEBEL']], { speed: 28, stealth: 1.0, optics: OP.good }));
H('w1fr_mort', 'Mortier de 58 mm', 'FR', 'ww1', 'ART', 20, crew(5, [['M58']], { speed: 6 }));
H('w1fr_75', 'Canon de 75 mle 1897', 'FR', 'ww1', 'ART', 45, crew(8, [['M1897']], { speed: 10 }));
H('w1fr_155', '155 C mle 1917', 'FR', 'ww1', 'ART', 65, crew(10, [['C155']], { speed: 8 }));
// --- German Empire 1916-18
H('w1de_hq', 'Bataillonsstab', 'DE', 'ww1', 'LOG', 30, sq(6, [['G98']], { cmd: true, speed: 10 }));
H('w1de_staff', 'Stabswagen', 'DE', 'ww1', 'LOG', 30, truck({ cmd: true, speed: 45, crew: 2 }));
H('w1de_wagon', 'Train-Wagen (supply)', 'DE', 'ww1', 'LOG', 15, truck({ speed: 8, supply: 300, crew: 2 }));
H('w1de_lorry', 'Daimler Lastkraftwagen', 'DE', 'ww1', 'LOG', 25, truck({ speed: 20, supply: 500, crew: 2 }));
H('w1de_dump', 'Munitionskolonne', 'DE', 'ww1', 'LOG', 60, truck({ speed: 12, supply: 1500, depotKit: true, crew: 6 }));
H('w1de_inf', 'Infanterie-Gruppe', 'DE', 'ww1', 'INF', 14, sq(10, [['G98'], ['RGREN']]));
H('w1de_lmg', 'MG 08/15 Gruppe', 'DE', 'ww1', 'INF', 18, sq(8, [['MG0815'], ['G98']]));
H('w1de_storm', 'Stoßtrupp', 'DE', 'ww1', 'INF', 28, sq(8, [['MP18'], ['G98'], ['HGREN']], { stealth: 1.7, optics: OP.good }));
H('w1de_flam', 'Flammenwerfer-Trupp', 'DE', 'ww1', 'SUP', 22, sq(4, [['FLAMMEN'], ['G98']], { stealth: 1.5 }));
H('w1de_mg08', 'MG 08 Zug', 'DE', 'ww1', 'SUP', 22, crew(6, [['MG08']], { speed: 7 }));
H('w1de_tgew', 'Tankgewehr-Trupp', 'DE', 'ww1', 'SUP', 15, crew(3, [['TGEW']], { speed: 10, stealth: 1.7 }));
H('w1de_ig', '7.7 cm Infanteriegeschütz', 'DE', 'ww1', 'SUP', 25, crew(6, [['IG77']], { speed: 5 }));
H('w1de_a7v', 'A7V Sturmpanzerwagen', 'DE', 'ww1', 'TNK', 60, { armor: [1, 1, 1, 0], hp: 14, speed: 9, optics: OP.poor, stealth: 0.65, crew: 18, weapons: [['MN57'], ['MG08']] });
H('w1de_beute', 'Beutepanzer Mark IV', 'DE', 'ww1', 'TNK', 45, { armor: [1, 1, 1, 0], hp: 12, speed: 6, optics: OP.poor, stealth: 0.7, crew: 12, weapons: [['MN57'], ['MG08']] });
H('w1de_ehrhardt', 'Ehrhardt E-V/4 Panzerwagen', 'DE', 'ww1', 'REC', 30, { move: 'wheel', armor: [1, 1, 1, 0], hp: 7, speed: 60, crew: 8, weapons: [['MG08']] });
H('w1de_cav', 'Ulanen-Schwadron', 'DE', 'ww1', 'REC', 20, sq(8, [['G98']], { speed: 28, stealth: 1.0, optics: OP.good }));
H('w1de_obs', 'Beobachter', 'DE', 'ww1', 'REC', 15, sq(4, [['G98']], { stealth: 2.0, optics: OP.good }));
H('w1de_lmw', 'Leichter Minenwerfer', 'DE', 'ww1', 'ART', 20, crew(5, [['LMW']], { speed: 6 }));
H('w1de_fk16', '7.7 cm FK 16 Batterie', 'DE', 'ww1', 'ART', 45, crew(8, [['FK16']], { speed: 10 }));
H('w1de_lefh', '10.5 cm leFH 16', 'DE', 'ww1', 'ART', 50, crew(8, [['LEFH16']], { speed: 10 }));
H('w1de_sfh', '15 cm sFH 13', 'DE', 'ww1', 'ART', 70, crew(10, [['SFH13']], { speed: 8 }));
// --- Russian Empire 1916
H('w1ru_hq', 'Battalion HQ', 'RU', 'ww1', 'LOG', 28, sq(6, [['MOSIN']], { cmd: true, speed: 10 }));
H('w1ru_staff', 'Staff Car', 'RU', 'ww1', 'LOG', 28, truck({ cmd: true, speed: 40, crew: 2 }));
H('w1ru_wagon', 'Obozny Wagon (supply)', 'RU', 'ww1', 'LOG', 14, truck({ speed: 8, supply: 300, crew: 2 }));
H('w1ru_lorry', 'Lorry', 'RU', 'ww1', 'LOG', 25, truck({ speed: 20, supply: 450, crew: 2 }));
H('w1ru_dump', 'Supply Column', 'RU', 'ww1', 'LOG', 55, truck({ speed: 10, supply: 1500, depotKit: true, crew: 6 }));
H('w1ru_inf', 'Rifle Section', 'RU', 'ww1', 'INF', 12, sq(12, [['MOSIN']]));
H('w1ru_bomb', 'Grenadiers', 'RU', 'ww1', 'INF', 15, sq(8, [['MOSIN'], ['HGREN']]));
H('w1ru_maxim', 'Maxim M1910 Team', 'RU', 'ww1', 'SUP', 22, crew(6, [['MAXIM10']], { speed: 8 }));
H('w1ru_garford', 'Garford-Putilov', 'RU', 'ww1', 'TNK', 40, { move: 'wheel', armor: [1, 1, 1, 0], hp: 10, speed: 18, optics: OP.poor, stealth: 0.75, crew: 8, weapons: [['G76D'], ['MAXIM10']] });
H('w1ru_austin', 'Austin-Putilov Armoured Car', 'RU', 'ww1', 'REC', 30, { move: 'wheel', armor: [1, 1, 1, 0], hp: 6, speed: 55, crew: 5, weapons: [['MAXIM10']] });
H('w1ru_cossack', 'Cossack Sotnia', 'RU', 'ww1', 'REC', 20, sq(8, [['MOSIN']], { speed: 30, stealth: 1.0, optics: OP.good }));
H('w1ru_scouts', 'Scouts', 'RU', 'ww1', 'REC', 15, sq(4, [['MOSIN']], { stealth: 2.0, optics: OP.good }));
H('w1ru_76', '76 mm M1902 Battery', 'RU', 'ww1', 'ART', 45, crew(8, [['M1902']], { speed: 10 }));
H('w1ru_122', '122 mm M1910 Howitzer', 'RU', 'ww1', 'ART', 50, crew(8, [['H122']], { speed: 8 }));
// --- United States (AEF) 1918
H('w1us_hq', 'Battalion HQ (AEF)', 'US', 'ww1', 'LOG', 30, sq(6, [['M1903']], { cmd: true, speed: 10 }));
H('w1us_staff', 'Dodge Staff Car', 'US', 'ww1', 'LOG', 30, truck({ cmd: true, speed: 50, crew: 2 }));
H('w1us_truck', 'FWD Model B Truck', 'US', 'ww1', 'LOG', 25, truck({ speed: 25, supply: 500, crew: 2 }));
H('w1us_dump', 'Ammunition Train', 'US', 'ww1', 'LOG', 60, truck({ speed: 12, supply: 1500, depotKit: true, crew: 6 }));
H('w1us_inf', 'Rifle Squad (AEF)', 'US', 'ww1', 'INF', 18, sq(12, [['M1903'], ['CHAUCHAT'], ['RGREN']]));
H('w1us_bar', 'Automatic Rifle Squad', 'US', 'ww1', 'INF', 20, sq(8, [['BAR1918'], ['M1903']]));
H('w1us_mg', 'M1917 MG Team', 'US', 'ww1', 'SUP', 22, crew(6, [['M1917MG']], { speed: 8 }));
H('w1us_37', '37 mm M1916 Gun', 'US', 'ww1', 'SUP', 18, crew(5, [['SA18']], { speed: 6 }));
H('w1us_ft', 'Renault FT (US Tank Corps)', 'US', 'ww1', 'TNK', 30, { armor: [1, 1, 1, 1], hp: 6, speed: 8, optics: OP.poor, stealth: 1.0, crew: 2, weapons: [['SA18']] });
H('w1us_cav', 'Cavalry Troop', 'US', 'ww1', 'REC', 20, sq(8, [['M1903']], { speed: 28, stealth: 1.0, optics: OP.good }));
H('w1us_scouts', 'Scouts', 'US', 'ww1', 'REC', 15, sq(4, [['M1903']], { stealth: 2.0, optics: OP.good }));
H('w1us_stokes', 'Stokes Mortar', 'US', 'ww1', 'ART', 20, crew(5, [['STOKES']], { speed: 8 }));
H('w1us_75', '75 mm M1897 Battery', 'US', 'ww1', 'ART', 45, crew(8, [['M1897']], { speed: 10 }));
H('w1us_155', '155 mm M1917 Howitzer', 'US', 'ww1', 'ART', 65, crew(10, [['C155']], { speed: 8 }));

// ======== WORLD WAR II ========
// --- United States 1944-45
H('w2us_jeephq', 'Jeep (Command)', 'US', 'ww2', 'LOG', 25, truck({ cmd: true, speed: 90, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['M1919']] }));
H('w2us_m20', 'M20 Utility Car (Command)', 'US', 'ww2', 'LOG', 35, { cmd: true, move: 'wheel', armor: [1, 1, 0, 0], hp: 6, speed: 80, crew: 4, weapons: [['M2HB']] });
H('w2us_cckw', 'GMC CCKW (Supply)', 'US', 'ww2', 'LOG', 25, truck({ speed: 70, supply: 500, crew: 2 }));
H('w2us_dump', 'Quartermaster Truck Column', 'US', 'ww2', 'LOG', 60, truck({ speed: 60, supply: 1500, depotKit: true, crew: 6 }));
H('w2us_m3ht', 'M3 Half-track', 'US', 'ww2', 'TRN', 12, { buy: false, armor: [1, 1, 0, 0], hp: 7, speed: 64, crew: 2, weapons: [['M2HB']] });
H('w2us_truck', 'GMC CCKW (Troops)', 'US', 'ww2', 'TRN', 5, truck({ buy: false, speed: 70, crew: 1 }));
H('w2us_jeep', 'Jeep', 'US', 'ww2', 'TRN', 4, truck({ buy: false, speed: 90, stealth: 1.25, crew: 1, weapons: [['M1919']] }));
H('w2us_rifle', 'Rifle Squad', 'US', 'ww2', 'INF', 16, sq(12, [['GARAND'], ['BAR']], { transport: 'w2us_truck' }));
H('w2us_armd', 'Armored Infantry Squad', 'US', 'ww2', 'INF', 18, sq(12, [['GARAND'], ['BAR'], ['M1919']], { transport: 'w2us_m3ht' }));
H('w2us_para', 'Airborne Rifle Squad', 'US', 'ww2', 'INF', 22, sq(12, [['GARAND'], ['THOMPSON'], ['BAR']], { stealth: 1.5, optics: OP.good }));
H('w2us_ranger', 'Ranger Section', 'US', 'ww2', 'INF', 26, sq(10, [['GARAND'], ['BAR'], ['BAZOOKA']], { stealth: 1.6, optics: OP.good, transport: 'w2us_truck' }));
H('w2us_eng', 'Engineer Squad', 'US', 'ww2', 'INF', 20, sq(10, [['GARAND'], ['FLAME']], { transport: 'w2us_truck' }));
H('w2us_bazooka', 'Bazooka Team', 'US', 'ww2', 'SUP', 12, sq(3, [['BAZOOKA'], ['CARBINE']], { stealth: 1.7, speed: 12 }));
H('w2us_mg', 'M1919 MG Team', 'US', 'ww2', 'SUP', 14, crew(5, [['M1919']], { speed: 10 }));
H('w2us_57', '57 mm M1 AT Gun', 'US', 'ww2', 'SUP', 25, crew(6, [['M1_57']], { transport: 'w2us_truck' }));
H('w2us_3in', '3-inch M5 AT Gun', 'US', 'ww2', 'SUP', 35, crew(8, [['M7_3IN']], { transport: 'w2us_m3ht' }));
H('w2us_m10', 'M10 Wolverine', 'US', 'ww2', 'SUP', 45, { armor: [3, 1, 1, 0], hp: 10, speed: 48, crew: 5, weapons: [['M7_3IN'], ['M2HB']] });
H('w2us_m18', 'M18 Hellcat', 'US', 'ww2', 'SUP', 45, { armor: [1, 1, 0, 0], hp: 9, speed: 80, stealth: 1.1, crew: 5, weapons: [['M1_76'], ['M2HB']] });
H('w2us_m36', 'M36 Jackson', 'US', 'ww2', 'SUP', 65, { armor: [3, 1, 1, 0], hp: 10, speed: 48, crew: 5, weapons: [['M3_90'], ['M2HB']] });
H('w2us_m4', 'M4A1 Sherman (75)', 'US', 'ww2', 'TNK', 50, { armor: [4, 2, 2, 1], hp: 10, speed: 40, crew: 5, weapons: [['M3_75'], ['M2HB'], ['M1919']] });
H('w2us_m4e8', 'M4A3E8 Sherman (76)', 'US', 'ww2', 'TNK', 60, { armor: [4, 2, 2, 1], hp: 10, speed: 42, crew: 5, weapons: [['M1_76'], ['M2HB'], ['M1919']] });
H('w2us_jumbo', 'M4A3E2 Sherman Jumbo', 'US', 'ww2', 'TNK', 70, { armor: [6, 4, 2, 1], hp: 11, speed: 35, crew: 5, weapons: [['M3_75'], ['M2HB'], ['M1919']] });
H('w2us_m24', 'M24 Chaffee', 'US', 'ww2', 'TNK', 40, { armor: [2, 1, 1, 0], hp: 9, speed: 56, crew: 5, weapons: [['M3_75'], ['M2HB']] });
H('w2us_m26', 'M26 Pershing', 'US', 'ww2', 'TNK', 85, { armor: [6, 3, 2, 1], hp: 11, speed: 40, crew: 5, weapons: [['M3_90'], ['M2HB'], ['M1919']] });
H('w2us_m5', 'M5A1 Stuart', 'US', 'ww2', 'REC', 30, { armor: [2, 1, 1, 0], hp: 8, speed: 58, optics: OP.good, crew: 4, weapons: [['M6_37'], ['M1919']] });
H('w2us_m8', 'M8 Greyhound', 'US', 'ww2', 'REC', 30, { move: 'wheel', armor: [1, 1, 0, 0], hp: 7, speed: 90, optics: OP.good, stealth: 1.2, crew: 4, weapons: [['M6_37'], ['M1919']] });
H('w2us_scouts', 'Recon Squad (Jeep)', 'US', 'ww2', 'REC', 18, sq(6, [['CARBINE'], ['THOMPSON']], { stealth: 1.8, optics: OP.good, transport: 'w2us_jeep' }));
H('w2us_m16', 'M16 MGMC', 'US', 'ww2', 'AA', 30, { armor: [1, 1, 0, 0], hp: 7, speed: 64, crew: 5, weapons: [['M45QUAD']] });
H('w2us_bofors', '40 mm M1 Bofors', 'US', 'ww2', 'AA', 30, crew(7, [['BOFORS40']], { transport: 'w2us_truck' }));
H('w2us_60', '60 mm M2 Mortar', 'US', 'ww2', 'ART', 15, crew(4, [['M2_60']], { speed: 10 }));
H('w2us_81', '81 mm M1 Mortar', 'US', 'ww2', 'ART', 22, crew(5, [['M1_81'], ['M1_81S']], { transport: 'w2us_jeep' }));
H('w2us_105', '105 mm M2A1 Howitzer', 'US', 'ww2', 'ART', 45, crew(8, [['M2A1_105'], ['M2A1S']], { transport: 'w2us_truck' }));
H('w2us_155', '155 mm M1 Howitzer', 'US', 'ww2', 'ART', 65, crew(10, [['M1_155']], { transport: 'w2us_truck' }));
H('w2us_priest', 'M7 Priest', 'US', 'ww2', 'ART', 55, { armor: [1, 1, 0, 0], hp: 9, speed: 38, crew: 7, weapons: [['M2A1_105'], ['M2A1S'], ['M2HB']] });
// --- United Kingdom 1944
H('w2uk_dingo', 'Daimler Dingo (Command)', 'UK', 'ww2', 'LOG', 25, { cmd: true, move: 'wheel', armor: [1, 1, 0, 0], hp: 5, speed: 88, stealth: 1.35, crew: 2, weapons: [['BREN']] });
H('w2uk_hqht', 'M14 Half-track (HQ)', 'UK', 'ww2', 'LOG', 30, { cmd: true, armor: [1, 1, 0, 0], hp: 7, speed: 64, crew: 4, weapons: [['BREN']] });
H('w2uk_bedford', 'Bedford QL (Supply)', 'UK', 'ww2', 'LOG', 25, truck({ speed: 60, supply: 500, crew: 2 }));
H('w2uk_dump', 'RASC Supply Column', 'UK', 'ww2', 'LOG', 60, truck({ speed: 55, supply: 1500, depotKit: true, crew: 6 }));
H('w2uk_truck', 'Bedford QL (Troops)', 'UK', 'ww2', 'TRN', 5, truck({ buy: false, speed: 60, crew: 1 }));
H('w2uk_carrier', 'Universal Carrier', 'UK', 'ww2', 'TRN', 8, { buy: false, armor: [1, 1, 0, 0], hp: 5, speed: 48, crew: 2, weapons: [['BREN']] });
H('w2uk_kangaroo', 'Ram Kangaroo', 'UK', 'ww2', 'TRN', 25, { buy: false, armor: [3, 2, 1, 0], hp: 9, speed: 40, crew: 2, weapons: [['M1919']] });
H('w2uk_sec', 'Rifle Section', 'UK', 'ww2', 'INF', 15, sq(10, [['SMLE4'], ['BREN']], { transport: 'w2uk_truck' }));
H('w2uk_carsec', 'Carrier Section', 'UK', 'ww2', 'INF', 15, sq(6, [['SMLE4'], ['BREN']], { transport: 'w2uk_carrier' }));
H('w2uk_kangsec', 'Infantry Section (Kangaroo)', 'UK', 'ww2', 'INF', 18, sq(10, [['SMLE4'], ['BREN'], ['STEN']], { transport: 'w2uk_kangaroo' }));
H('w2uk_para', 'Parachute Section', 'UK', 'ww2', 'INF', 22, sq(10, [['SMLE4'], ['BREN'], ['STEN']], { stealth: 1.5, optics: OP.good }));
H('w2uk_commando', 'Commando Section', 'UK', 'ww2', 'INF', 26, sq(10, [['SMLE4'], ['BREN'], ['STEN']], { stealth: 1.7, optics: OP.good, transport: 'w2uk_truck' }));
H('w2uk_piat', 'PIAT Team', 'UK', 'ww2', 'SUP', 12, sq(3, [['PIAT'], ['SMLE4']], { stealth: 1.7, speed: 12 }));
H('w2uk_vickers', 'Vickers MG Team', 'UK', 'ww2', 'SUP', 16, crew(6, [['VICKERS']], { transport: 'w2uk_carrier' }));
H('w2uk_6pdr', '6-pdr AT Gun', 'UK', 'ww2', 'SUP', 25, crew(6, [['QF6P']], { transport: 'w2uk_carrier' }));
H('w2uk_17pdr', '17-pdr AT Gun', 'UK', 'ww2', 'SUP', 40, crew(8, [['QF17']], { stealth: 1.3, transport: 'w2uk_truck' }));
H('w2uk_achilles', 'Achilles (17-pdr)', 'UK', 'ww2', 'SUP', 60, { armor: [3, 1, 1, 0], hp: 10, speed: 48, crew: 5, weapons: [['QF17'], ['M2HB']] });
H('w2uk_cromwell', 'Cromwell IV', 'UK', 'ww2', 'TNK', 50, { armor: [3, 2, 1, 0], hp: 10, speed: 64, crew: 5, weapons: [['QF75'], ['BESA']] });
H('w2uk_shermanv', 'Sherman V', 'UK', 'ww2', 'TNK', 50, { armor: [4, 2, 2, 1], hp: 10, speed: 40, crew: 5, weapons: [['M3_75'], ['M1919']] });
H('w2uk_firefly', 'Sherman Firefly', 'UK', 'ww2', 'TNK', 70, { armor: [4, 2, 2, 1], hp: 10, speed: 40, crew: 4, weapons: [['QF17'], ['M1919']] });
H('w2uk_churchill', 'Churchill VII', 'UK', 'ww2', 'TNK', 65, { armor: [6, 4, 2, 1], hp: 12, speed: 20, crew: 5, weapons: [['QF75'], ['BESA']] });
H('w2uk_croc', 'Churchill Crocodile', 'UK', 'ww2', 'TNK', 70, { armor: [6, 4, 2, 1], hp: 12, speed: 20, crew: 5, weapons: [['CROC'], ['QF75'], ['BESA']] });
H('w2uk_comet', 'Comet I', 'UK', 'ww2', 'TNK', 70, { armor: [4, 2, 1, 0], hp: 10, speed: 50, crew: 5, weapons: [['HV77'], ['BESA']] });
H('w2uk_stuart', 'Stuart V (Honey)', 'UK', 'ww2', 'REC', 30, { armor: [2, 1, 1, 0], hp: 8, speed: 58, optics: OP.good, crew: 4, weapons: [['M6_37'], ['M1919']] });
H('w2uk_daimler', 'Daimler Armoured Car', 'UK', 'ww2', 'REC', 30, { move: 'wheel', armor: [1, 1, 0, 0], hp: 7, speed: 80, optics: OP.good, stealth: 1.2, crew: 3, weapons: [['QF2'], ['BESA']] });
H('w2uk_recce', 'Recce Section (Carrier)', 'UK', 'ww2', 'REC', 18, sq(5, [['SMLE4'], ['BREN']], { stealth: 1.8, optics: OP.good, transport: 'w2uk_carrier' }));
H('w2uk_bofors', '40 mm Bofors', 'UK', 'ww2', 'AA', 30, crew(7, [['BOFORS40']], { transport: 'w2uk_truck' }));
H('w2uk_crusaa', 'Crusader AA Mk III', 'UK', 'ww2', 'AA', 35, { armor: [2, 1, 1, 0], hp: 8, speed: 44, crew: 3, weapons: [['OERLIKON2']] });
H('w2uk_3in', 'ML 3-inch Mortar', 'UK', 'ww2', 'ART', 22, crew(5, [['ML3IN'], ['ML3INS']], { transport: 'w2uk_carrier' }));
H('w2uk_25pdr', 'QF 25-pdr', 'UK', 'ww2', 'ART', 45, crew(8, [['QF25'], ['QF25S']], { transport: 'w2uk_truck' }));
H('w2uk_55', 'BL 5.5-inch Gun', 'UK', 'ww2', 'ART', 65, crew(10, [['BL55']], { transport: 'w2uk_truck' }));
H('w2uk_sexton', 'Sexton', 'UK', 'ww2', 'ART', 55, { armor: [1, 1, 0, 0], hp: 9, speed: 38, crew: 6, weapons: [['QF25'], ['QF25S'], ['BREN']] });
// --- Germany 1940-45
H('w2de_kubel', 'Kübelwagen (Command)', 'DE', 'ww2', 'LOG', 22, truck({ cmd: true, speed: 80, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['MG34']] }));
H('w2de_251hq', 'Sd.Kfz. 251/6 (Command)', 'DE', 'ww2', 'LOG', 35, { cmd: true, armor: [1, 1, 0, 0], hp: 7, speed: 52, crew: 6, weapons: [['MG34']] });
H('w2de_opel', 'Opel Blitz (Supply)', 'DE', 'ww2', 'LOG', 25, truck({ speed: 75, supply: 500, crew: 2 }));
H('w2de_horse', 'Pferdewagen (Supply)', 'DE', 'ww2', 'LOG', 12, truck({ speed: 8, supply: 300, crew: 2 }));
H('w2de_dump', 'Nachschubkolonne', 'DE', 'ww2', 'LOG', 60, truck({ speed: 60, supply: 1500, depotKit: true, crew: 6 }));
H('w2de_251', 'Sd.Kfz. 251/1', 'DE', 'ww2', 'TRN', 12, { buy: false, armor: [1, 1, 0, 0], hp: 7, speed: 52, crew: 2, weapons: [['MG42']] });
H('w2de_truck', 'Opel Blitz (Troops)', 'DE', 'ww2', 'TRN', 5, truck({ buy: false, speed: 75, crew: 1 }));
H('w2de_krad', 'BMW R75 Motorcycle', 'DE', 'ww2', 'TRN', 4, truck({ buy: false, speed: 80, stealth: 1.3, crew: 1, weapons: [['MG34']] }));
H('w2de_gren', 'Grenadier-Gruppe', 'DE', 'ww2', 'INF', 16, sq(10, [['K98'], ['MG42']], { transport: 'w2de_truck' }));
H('w2de_pzgren', 'Panzergrenadier-Gruppe', 'DE', 'ww2', 'INF', 20, sq(10, [['K98'], ['MG42'], ['PFAUST']], { transport: 'w2de_251' }));
H('w2de_volks', 'Volksgrenadier-Gruppe', 'DE', 'ww2', 'INF', 17, sq(10, [['STG44'], ['MG42'], ['PFAUST']]));
H('w2de_fj', 'Fallschirmjäger-Gruppe', 'DE', 'ww2', 'INF', 22, sq(10, [['K98'], ['MG42'], ['PFAUST']], { stealth: 1.5, optics: OP.good }));
H('w2de_pio', 'Pioniere (Flammenwerfer)', 'DE', 'ww2', 'INF', 20, sq(9, [['K98'], ['FLAME']], { transport: 'w2de_truck' }));
H('w2de_inf40', 'Schützengruppe (1940)', 'DE', 'ww2', 'INF', 14, sq(10, [['K98'], ['MG34']], { transport: 'w2de_truck' }));
H('w2de_pschreck', 'Panzerschreck-Trupp', 'DE', 'ww2', 'SUP', 14, sq(3, [['PSCHRECK'], ['K98']], { stealth: 1.7, speed: 12 }));
H('w2de_mg42', 'sMG 42 Trupp', 'DE', 'ww2', 'SUP', 16, crew(5, [['MG42S']], { speed: 10 }));
H('w2de_pak40', '7.5 cm PaK 40', 'DE', 'ww2', 'SUP', 32, crew(7, [['PAK40']], { stealth: 1.4, transport: 'w2de_truck' }));
H('w2de_pak43', '8.8 cm PaK 43', 'DE', 'ww2', 'SUP', 50, crew(8, [['PAK43']], { stealth: 1.2, transport: 'w2de_truck' }));
H('w2de_marder', 'Marder III', 'DE', 'ww2', 'SUP', 35, { armor: [1, 1, 0, 0], hp: 8, speed: 42, crew: 4, weapons: [['PAK40']] });
H('w2de_stug', 'StuG III G', 'DE', 'ww2', 'SUP', 50, { armor: [3, 1, 1, 0], hp: 10, speed: 40, stealth: 1.15, crew: 4, weapons: [['KWK40'], ['MG34']] });
H('w2de_hetzer', 'Jagdpanzer 38(t) Hetzer', 'DE', 'ww2', 'SUP', 45, { armor: [4, 1, 1, 0], hp: 9, speed: 42, stealth: 1.3, crew: 4, weapons: [['KWK40'], ['MG34']] });
H('w2de_jpz4', 'Jagdpanzer IV/70', 'DE', 'ww2', 'SUP', 70, { armor: [5, 1, 1, 0], hp: 10, speed: 35, stealth: 1.2, crew: 4, weapons: [['KWK42'], ['MG42']] });
H('w2de_jpanther', 'Jagdpanther', 'DE', 'ww2', 'SUP', 110, { armor: [7, 2, 2, 1], hp: 12, speed: 46, stealth: 1.0, crew: 5, weapons: [['KWK43'], ['MG34']] });
H('w2de_pz4d', 'Panzer IV D (1940)', 'DE', 'ww2', 'TNK', 28, { armor: [1, 1, 0, 0], hp: 9, speed: 40, crew: 5, weapons: [['KWK37'], ['MG34']] });
H('w2de_pz38t', 'Panzer 38(t)', 'DE', 'ww2', 'TNK', 22, { armor: [1, 1, 0, 0], hp: 8, speed: 42, crew: 4, weapons: [['KWK38T'], ['MG34']] });
H('w2de_pz3', 'Panzer III J', 'DE', 'ww2', 'TNK', 35, { armor: [2, 1, 1, 0], hp: 9, speed: 40, crew: 5, weapons: [['KWK39'], ['MG34']] });
H('w2de_pz4', 'Panzer IV H', 'DE', 'ww2', 'TNK', 50, { armor: [3, 1, 1, 0], hp: 10, speed: 38, crew: 5, weapons: [['KWK40'], ['MG34']] });
H('w2de_panther', 'Panther G', 'DE', 'ww2', 'TNK', 90, { armor: [6, 2, 2, 1], hp: 11, speed: 46, optics: OP.good, crew: 5, weapons: [['KWK42'], ['MG34']] });
H('w2de_tiger', 'Tiger I', 'DE', 'ww2', 'TNK', 100, { armor: [4, 3, 3, 1], hp: 12, speed: 38, optics: OP.good, crew: 5, weapons: [['KWK36'], ['MG34']] });
H('w2de_kingtiger', 'Tiger II', 'DE', 'ww2', 'TNK', 130, { armor: [8, 3, 3, 1], hp: 13, speed: 35, optics: OP.good, crew: 5, weapons: [['KWK43'], ['MG34']] });
H('w2de_pz2', 'Panzer II', 'DE', 'ww2', 'REC', 18, { armor: [1, 0, 0, 0], hp: 7, speed: 40, optics: OP.good, crew: 3, weapons: [['KWK38_20'], ['MG34']] });
H('w2de_222', 'Sd.Kfz. 222', 'DE', 'ww2', 'REC', 25, { move: 'wheel', armor: [1, 0, 0, 0], hp: 6, speed: 80, optics: OP.good, stealth: 1.25, crew: 3, weapons: [['KWK38_20'], ['MG34']] });
H('w2de_puma', 'Sd.Kfz. 234/2 Puma', 'DE', 'ww2', 'REC', 40, { move: 'wheel', armor: [1, 1, 0, 0], hp: 7, speed: 85, optics: OP.good, stealth: 1.2, crew: 4, weapons: [['KWK39'], ['MG42']] });
H('w2de_aufkl', 'Kradschützen (Aufklärer)', 'DE', 'ww2', 'REC', 18, sq(6, [['K98'], ['MP40']], { stealth: 1.8, optics: OP.good, transport: 'w2de_krad' }));
H('w2de_flak38', '2 cm Flak 38', 'DE', 'ww2', 'AA', 22, crew(5, [['FLAK38']], { transport: 'w2de_truck' }));
H('w2de_flak88', '8.8 cm Flak 36', 'DE', 'ww2', 'AA', 55, crew(9, [['FLAK36']], { stealth: 1.0, transport: 'w2de_truck' }));
H('w2de_wirbel', 'Wirbelwind', 'DE', 'ww2', 'AA', 45, { armor: [3, 1, 1, 0], hp: 10, speed: 38, crew: 5, weapons: [['FLAKV']] });
H('w2de_grw34', '8 cm GrW 34', 'DE', 'ww2', 'ART', 20, crew(5, [['GRW34']], { speed: 8 }));
H('w2de_sig', '15 cm sIG 33', 'DE', 'ww2', 'ART', 40, crew(8, [['SIG33']], { transport: 'w2de_truck' }));
H('w2de_lefh', '10.5 cm leFH 18', 'DE', 'ww2', 'ART', 45, crew(8, [['LEFH18'], ['LEFH18S']], { transport: 'w2de_truck' }));
H('w2de_sfh', '15 cm sFH 18', 'DE', 'ww2', 'ART', 65, crew(10, [['SFH18']], { transport: 'w2de_truck' }));
H('w2de_nw41', '15 cm Nebelwerfer 41', 'DE', 'ww2', 'ART', 55, crew(6, [['NW41']], { transport: 'w2de_truck' }));
H('w2de_wespe', 'Wespe', 'DE', 'ww2', 'ART', 50, { armor: [1, 1, 0, 0], hp: 8, speed: 40, crew: 5, weapons: [['LEFH18'], ['LEFH18S']] });
H('w2de_hummel', 'Hummel', 'DE', 'ww2', 'ART', 70, { armor: [1, 1, 0, 0], hp: 9, speed: 42, crew: 6, weapons: [['SFH18'], ['MG34']] });
// --- Soviet Union 1943-45
H('w2su_gazhq', 'GAZ-67 (Command)', 'SU', 'ww2', 'LOG', 22, truck({ cmd: true, speed: 85, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['DP28']] }));
H('w2su_ba64hq', 'BA-64 (Command)', 'SU', 'ww2', 'LOG', 25, { cmd: true, move: 'wheel', armor: [1, 0, 0, 0], hp: 5, speed: 80, crew: 2, weapons: [['DT']] });
H('w2su_zis5', 'ZIS-5 (Supply)', 'SU', 'ww2', 'LOG', 22, truck({ speed: 60, supply: 450, crew: 2 }));
H('w2su_stude', 'Studebaker US6 (Supply)', 'SU', 'ww2', 'LOG', 28, truck({ speed: 70, supply: 550, crew: 2 }));
H('w2su_dump', 'Supply Column', 'SU', 'ww2', 'LOG', 55, truck({ speed: 55, supply: 1500, depotKit: true, crew: 6 }));
H('w2su_truck', 'ZIS-5 (Troops)', 'SU', 'ww2', 'TRN', 5, truck({ buy: false, speed: 60, crew: 1 }));
H('w2su_t34ride', 'T-34/85 (with riders)', 'SU', 'ww2', 'TRN', 50, { buy: false, armor: [4, 2, 2, 1], hp: 10, speed: 54, crew: 5, weapons: [['ZISS53'], ['DT']] });
H('w2su_rifle', 'Rifle Squad', 'SU', 'ww2', 'INF', 12, sq(10, [['MOSIN'], ['DP28']]));
H('w2su_mrifle', 'Rifle Squad (Truck)', 'SU', 'ww2', 'INF', 13, sq(10, [['MOSIN'], ['DP28']], { transport: 'w2su_truck' }));
H('w2su_smg', 'SMG Squad', 'SU', 'ww2', 'INF', 15, sq(9, [['PPSH'], ['DP28']]));
H('w2su_guards', 'Guards Rifle Squad', 'SU', 'ww2', 'INF', 18, sq(10, [['PPSH'], ['DP28'], ['RPG43']], { transport: 'w2su_truck' }));
H('w2su_desant', 'Tank Riders', 'SU', 'ww2', 'INF', 18, sq(8, [['PPSH'], ['RPG43']], { transport: 'w2su_t34ride' }));
H('w2su_eng', 'Assault Engineers', 'SU', 'ww2', 'INF', 22, sq(8, [['PPSH'], ['FLAME'], ['HGREN']]));
H('w2su_ptrd', 'PTRD Team', 'SU', 'ww2', 'SUP', 10, crew(3, [['PTRD'], ['MOSIN']], { speed: 12, stealth: 1.7 }));
H('w2su_maxim', 'Maxim M1910 Team', 'SU', 'ww2', 'SUP', 14, crew(5, [['MAXIM10']], { speed: 8 }));
H('w2su_45', '45 mm M-42 AT Gun', 'SU', 'ww2', 'SUP', 18, crew(6, [['M42_45']], { stealth: 1.6, transport: 'w2su_truck' }));
H('w2su_zis2', '57 mm ZiS-2 AT Gun', 'SU', 'ww2', 'SUP', 28, crew(6, [['ZIS2']], { stealth: 1.5, transport: 'w2su_truck' }));
H('w2su_zis3', '76 mm ZiS-3', 'SU', 'ww2', 'SUP', 28, crew(7, [['ZIS3']], { stealth: 1.5, transport: 'w2su_truck' }));
H('w2su_su76', 'SU-76M', 'SU', 'ww2', 'SUP', 30, { armor: [1, 1, 0, 0], hp: 8, speed: 45, stealth: 1.1, crew: 4, weapons: [['ZIS3']] });
H('w2su_su85', 'SU-85', 'SU', 'ww2', 'SUP', 50, { armor: [3, 2, 1, 0], hp: 10, speed: 47, crew: 4, weapons: [['ZISS53']] });
H('w2su_su100', 'SU-100', 'SU', 'ww2', 'SUP', 65, { armor: [4, 2, 1, 0], hp: 10, speed: 48, crew: 4, weapons: [['D10S']] });
H('w2su_isu152', 'ISU-152', 'SU', 'ww2', 'SUP', 80, { armor: [4, 3, 2, 1], hp: 12, speed: 37, crew: 5, weapons: [['ML20S'], ['DSHK']] });
H('w2su_t3476', 'T-34/76 (1943)', 'SU', 'ww2', 'TNK', 40, { armor: [3, 2, 1, 1], hp: 10, speed: 53, crew: 4, weapons: [['F34'], ['DT']] });
H('w2su_t3485', 'T-34/85', 'SU', 'ww2', 'TNK', 55, { armor: [4, 2, 2, 1], hp: 10, speed: 54, crew: 5, weapons: [['ZISS53'], ['DT']] });
H('w2su_kv1', 'KV-1', 'SU', 'ww2', 'TNK', 50, { armor: [3, 3, 2, 1], hp: 12, speed: 35, crew: 5, weapons: [['F34'], ['DT']] });
H('w2su_is2', 'IS-2', 'SU', 'ww2', 'TNK', 95, { armor: [6, 3, 2, 1], hp: 12, speed: 37, crew: 4, weapons: [['D25T'], ['DT'], ['DSHK']] });
H('w2su_t70', 'T-70', 'SU', 'ww2', 'REC', 22, { armor: [2, 1, 1, 0], hp: 8, speed: 45, optics: OP.med, crew: 2, weapons: [['M42_45'], ['DT']] });
H('w2su_ba64', 'BA-64', 'SU', 'ww2', 'REC', 18, { move: 'wheel', armor: [1, 0, 0, 0], hp: 5, speed: 80, optics: OP.good, stealth: 1.3, crew: 2, weapons: [['DT']] });
H('w2su_razv', 'Razvedchiki', 'SU', 'ww2', 'REC', 18, sq(6, [['PPSH']], { stealth: 1.9, optics: OP.good }));
H('w2su_61k', '37 mm 61-K', 'SU', 'ww2', 'AA', 25, crew(6, [['K61']], { transport: 'w2su_truck' }));
H('w2su_dshk', 'GAZ-AA DShK', 'SU', 'ww2', 'AA', 15, truck({ speed: 60, optics: OP.med, crew: 3, weapons: [['DSHK']] }));
H('w2su_82', '82 mm BM-37 Mortar', 'SU', 'ww2', 'ART', 18, crew(5, [['BM37']], { speed: 8 }));
H('w2su_120', '120 mm PM-38 Mortar', 'SU', 'ww2', 'ART', 30, crew(6, [['PM38']], { transport: 'w2su_truck' }));
H('w2su_m30', '122 mm M-30 Howitzer', 'SU', 'ww2', 'ART', 50, crew(8, [['M30_122']], { transport: 'w2su_truck' }));
H('w2su_ml20', '152 mm ML-20', 'SU', 'ww2', 'ART', 70, crew(10, [['ML20']], { transport: 'w2su_truck' }));
H('w2su_bm13', 'BM-13 Katyusha', 'SU', 'ww2', 'ART', 70, truck({ hp: 5, speed: 60, crew: 4, weapons: [['BM13']] }));
// --- France 1940
H('w2fr_laffly', 'Laffly V15 (Command)', 'FR', 'ww2', 'LOG', 22, truck({ cmd: true, speed: 70, optics: OP.med, crew: 2, weapons: [['FM2429']] }));
H('w2fr_pc', 'Lorraine 37L (Command)', 'FR', 'ww2', 'LOG', 25, { cmd: true, armor: [1, 1, 0, 0], hp: 6, speed: 35, crew: 3, weapons: [['FM2429']] });
H('w2fr_lorry', 'Renault AGR (Supply)', 'FR', 'ww2', 'LOG', 22, truck({ speed: 55, supply: 450, crew: 2 }));
H('w2fr_dump', 'Convoi de ravitaillement', 'FR', 'ww2', 'LOG', 55, truck({ speed: 50, supply: 1500, depotKit: true, crew: 6 }));
H('w2fr_truck', 'Laffly S20 (Troops)', 'FR', 'ww2', 'TRN', 5, truck({ buy: false, speed: 60, crew: 1 }));
H('w2fr_lorraine', 'Lorraine 38L', 'FR', 'ww2', 'TRN', 8, { buy: false, armor: [1, 1, 0, 0], hp: 5, speed: 35, crew: 2, weapons: [['FM2429']] });
H('w2fr_inf', 'Groupe de combat (1940)', 'FR', 'ww2', 'INF', 14, sq(12, [['MAS36'], ['FM2429']], { transport: 'w2fr_truck' }));
H('w2fr_dragons', 'Dragons portés', 'FR', 'ww2', 'INF', 16, sq(10, [['MAS36'], ['FM2429']], { transport: 'w2fr_lorraine' }));
H('w2fr_chass', 'Chasseurs alpins', 'FR', 'ww2', 'INF', 18, sq(12, [['MAS36'], ['FM2429']], { stealth: 1.5, optics: OP.good }));
H('w2fr_hmg', 'Hotchkiss M1914 Team', 'FR', 'ww2', 'SUP', 14, crew(5, [['HOTCHKISS']], { speed: 8 }));
H('w2fr_25', '25 mm SA 34 AT Gun', 'FR', 'ww2', 'SUP', 16, crew(5, [['HOT25']], { stealth: 1.7, transport: 'w2fr_truck' }));
H('w2fr_47', '47 mm SA 37 AT Gun', 'FR', 'ww2', 'SUP', 25, crew(6, [['CAN47AT']], { stealth: 1.5, transport: 'w2fr_truck' }));
H('w2fr_b1', 'Char B1 bis', 'FR', 'ww2', 'TNK', 60, { armor: [2, 2, 2, 1], hp: 12, speed: 28, optics: OP.poor, crew: 4, weapons: [['SA35'], ['B1_75'], ['FM2429']] });
H('w2fr_s35', 'SOMUA S35', 'FR', 'ww2', 'TNK', 40, { armor: [2, 2, 1, 0], hp: 10, speed: 40, optics: OP.poor, crew: 3, weapons: [['SA35'], ['FM2429']] });
H('w2fr_h39', 'Hotchkiss H39', 'FR', 'ww2', 'TNK', 28, { armor: [2, 2, 1, 0], hp: 9, speed: 36, optics: OP.poor, crew: 2, weapons: [['SA38'], ['FM2429']] });
H('w2fr_r35', 'Renault R35', 'FR', 'ww2', 'TNK', 20, { armor: [2, 2, 1, 0], hp: 8, speed: 20, optics: OP.poor, crew: 2, weapons: [['SA18'], ['FM2429']] });
H('w2fr_panhard', 'Panhard 178 (AMD)', 'FR', 'ww2', 'REC', 28, { move: 'wheel', armor: [1, 1, 0, 0], hp: 7, speed: 72, optics: OP.good, stealth: 1.2, crew: 4, weapons: [['HOT25'], ['FM2429']] });
H('w2fr_amr35', 'AMR 35', 'FR', 'ww2', 'REC', 18, { armor: [1, 0, 0, 0], hp: 6, speed: 55, optics: OP.good, crew: 2, weapons: [['HOT132']] });
H('w2fr_cav', 'Cavaliers (1940)', 'FR', 'ww2', 'REC', 16, sq(8, [['MAS36'], ['FM2429']], { speed: 28, stealth: 1.1, optics: OP.good }));
H('w2fr_25aa', '25 mm Hotchkiss AA', 'FR', 'ww2', 'AA', 20, crew(5, [['HOTAA']], { transport: 'w2fr_truck' }));
H('w2fr_81', '81 mm Brandt Mortar', 'FR', 'ww2', 'ART', 20, crew(5, [['BRANDT81']], { speed: 8 }));
H('w2fr_75', 'Canon de 75 mle 1897', 'FR', 'ww2', 'ART', 40, crew(8, [['M1897']], { transport: 'w2fr_truck' }));
H('w2fr_105', '105 C mle 1935 B', 'FR', 'ww2', 'ART', 45, crew(8, [['C105B']], { transport: 'w2fr_truck' }));
H('w2fr_155', '155 C mle 1917', 'FR', 'ww2', 'ART', 60, crew(10, [['C155']], { transport: 'w2fr_truck' }));
// --- Italy 1942
H('w2it_hq', 'Fiat 508 CM (Command)', 'IT', 'ww2', 'LOG', 20, truck({ cmd: true, speed: 75, optics: OP.med, crew: 2, weapons: [['BREDA30']] }));
H('w2it_supply', 'Fiat 626 (Supply)', 'IT', 'ww2', 'LOG', 22, truck({ speed: 60, supply: 450, crew: 2 }));
H('w2it_dump', 'Autocolonna di rifornimento', 'IT', 'ww2', 'LOG', 55, truck({ speed: 50, supply: 1500, depotKit: true, crew: 6 }));
H('w2it_truck', 'Fiat 626 (Troops)', 'IT', 'ww2', 'TRN', 5, truck({ buy: false, speed: 60, crew: 1 }));
H('w2it_moto', 'Moto Guzzi Alce', 'IT', 'ww2', 'TRN', 4, truck({ buy: false, speed: 75, stealth: 1.3, crew: 1 }));
H('w2it_fuc', 'Squadra fucilieri', 'IT', 'ww2', 'INF', 12, sq(10, [['CARCANO'], ['BREDA30']], { transport: 'w2it_truck' }));
H('w2it_bers', 'Bersaglieri', 'IT', 'ww2', 'INF', 16, sq(10, [['CARCANO'], ['BREDA30']], { optics: OP.good, transport: 'w2it_moto' }));
H('w2it_para', 'Paracadutisti (Folgore)', 'IT', 'ww2', 'INF', 20, sq(10, [['CARCANO'], ['BREDA30'], ['HGREN']], { stealth: 1.6, optics: OP.good }));
H('w2it_hmg', 'Breda M37 Team', 'IT', 'ww2', 'SUP', 14, crew(5, [['BREDA37']], { speed: 8 }));
H('w2it_47', 'Cannone 47/32 AT Gun', 'IT', 'ww2', 'SUP', 16, crew(5, [['C4732']], { stealth: 1.6, transport: 'w2it_truck' }));
H('w2it_sem75', 'Semovente 75/18', 'IT', 'ww2', 'SUP', 35, { armor: [2, 1, 0, 0], hp: 9, speed: 38, stealth: 1.15, crew: 3, weapons: [['C7518'], ['BREDA30']] });
H('w2it_m1340', 'M13/40', 'IT', 'ww2', 'TNK', 25, { armor: [1, 1, 0, 0], hp: 8, speed: 30, optics: OP.poor, crew: 4, weapons: [['C4732'], ['BREDA30']] });
H('w2it_m1542', 'M15/42', 'IT', 'ww2', 'TNK', 30, { armor: [2, 1, 0, 0], hp: 9, speed: 38, optics: OP.poor, crew: 4, weapons: [['C4732'], ['BREDA30']] });
H('w2it_p40', 'P26/40', 'IT', 'ww2', 'TNK', 45, { armor: [2, 2, 1, 0], hp: 10, speed: 40, crew: 4, weapons: [['C7534'], ['BREDA30']] });
H('w2it_l6', 'L6/40', 'IT', 'ww2', 'REC', 15, { armor: [1, 0, 0, 0], hp: 6, speed: 42, optics: OP.good, crew: 2, weapons: [['BREDA20']] });
H('w2it_ab41', 'AB 41', 'IT', 'ww2', 'REC', 22, { move: 'wheel', armor: [1, 0, 0, 0], hp: 6, speed: 78, optics: OP.good, stealth: 1.2, crew: 4, weapons: [['BREDA20'], ['BREDA30']] });
H('w2it_20', '20 mm Breda M35', 'IT', 'ww2', 'AA', 18, crew(5, [['BREDA20']], { transport: 'w2it_truck' }));
H('w2it_81', '81 mm Mod. 35 Mortar', 'IT', 'ww2', 'ART', 20, crew(5, [['M81IT']], { speed: 8 }));
H('w2it_75', 'Obice 75/18', 'IT', 'ww2', 'ART', 38, crew(7, [['OB7518']], { transport: 'w2it_truck' }));
H('w2it_100', 'Obice 100/17', 'IT', 'ww2', 'ART', 45, crew(8, [['OB10017']], { transport: 'w2it_truck' }));
// --- Japan 1944
H('w2jp_hq', 'Kurogane (Command)', 'JP', 'ww2', 'LOG', 20, truck({ cmd: true, speed: 70, optics: OP.med, crew: 2, weapons: [['T99LMG']] }));
H('w2jp_supply', 'Isuzu Type 94 (Supply)', 'JP', 'ww2', 'LOG', 22, truck({ speed: 60, supply: 450, crew: 2 }));
H('w2jp_dump', 'Supply Column', 'JP', 'ww2', 'LOG', 55, truck({ speed: 50, supply: 1500, depotKit: true, crew: 6 }));
H('w2jp_truck', 'Isuzu Type 94 (Troops)', 'JP', 'ww2', 'TRN', 5, truck({ buy: false, speed: 60, crew: 1 }));
H('w2jp_rifle', 'Rifle Squad', 'JP', 'ww2', 'INF', 14, sq(13, [['ARISAKA'], ['T99LMG'], ['KNEEMORT']]));
H('w2jp_snlf', 'SNLF Squad', 'JP', 'ww2', 'INF', 18, sq(12, [['ARISAKA'], ['T99LMG'], ['HGREN']], { stealth: 1.6, optics: OP.good }));
H('w2jp_hmg', 'Type 92 HMG Team', 'JP', 'ww2', 'SUP', 14, crew(5, [['T92HMG']], { speed: 8, stealth: 1.7 }));
H('w2jp_37', 'Type 94 37 mm AT Gun', 'JP', 'ww2', 'SUP', 14, crew(5, [['T94_37']], { stealth: 1.7, transport: 'w2jp_truck' }));
H('w2jp_47', 'Type 1 47 mm AT Gun', 'JP', 'ww2', 'SUP', 20, crew(6, [['T1_47']], { stealth: 1.6, transport: 'w2jp_truck' }));
H('w2jp_honi', 'Type 1 Ho-Ni I', 'JP', 'ww2', 'SUP', 35, { armor: [1, 1, 0, 0], hp: 8, speed: 38, stealth: 1.1, crew: 5, weapons: [['T90_75']] });
H('w2jp_chiha', 'Type 97 Chi-Ha', 'JP', 'ww2', 'TNK', 22, { armor: [1, 1, 0, 0], hp: 8, speed: 38, optics: OP.poor, crew: 4, weapons: [['T97_57'], ['T97MG']] });
H('w2jp_shinhoto', 'Type 97 Shinhoto Chi-Ha', 'JP', 'ww2', 'TNK', 26, { armor: [1, 1, 0, 0], hp: 8, speed: 38, optics: OP.poor, crew: 4, weapons: [['T1_47'], ['T97MG']] });
H('w2jp_chihe', 'Type 1 Chi-He', 'JP', 'ww2', 'TNK', 30, { armor: [2, 1, 0, 0], hp: 9, speed: 44, crew: 5, weapons: [['T1_47'], ['T97MG']] });
H('w2jp_hago', 'Type 95 Ha-Go', 'JP', 'ww2', 'REC', 14, { armor: [1, 0, 0, 0], hp: 6, speed: 45, optics: OP.med, crew: 3, weapons: [['T94_37'], ['T97MG']] });
H('w2jp_scouts', 'Scouts', 'JP', 'ww2', 'REC', 15, sq(5, [['ARISAKA']], { stealth: 2.0, optics: OP.good }));
H('w2jp_20aa', 'Type 98 20 mm AA', 'JP', 'ww2', 'AA', 18, crew(5, [['T98_20']], { transport: 'w2jp_truck' }));
H('w2jp_81', 'Type 97 81 mm Mortar', 'JP', 'ww2', 'ART', 20, crew(5, [['T97_81']], { speed: 8 }));
H('w2jp_75', 'Type 94 75 mm Mountain Gun', 'JP', 'ww2', 'ART', 35, crew(7, [['T94_75']], { speed: 6 }));
H('w2jp_105', 'Type 91 105 mm Howitzer', 'JP', 'ww2', 'ART', 45, crew(8, [['T91_105']], { transport: 'w2jp_truck' }));

// ======== EARLY COLD WAR (1950-65) ========
// --- United States (Korea – early 1960s)
H('e_us_hq', 'M38 Jeep (Command)', 'US', 'ecw', 'LOG', 25, truck({ cmd: true, speed: 90, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['M1919']] }));
H('e_us_m35', 'M35 Truck (Supply)', 'US', 'ecw', 'LOG', 30, truck({ speed: 70, supply: 500, crew: 2 }));
H('e_us_dump', 'Supply Truck Column', 'US', 'ecw', 'LOG', 65, truck({ speed: 60, supply: 1500, depotKit: true, crew: 6 }));
H('e_us_truck', 'M35 Truck (Troops)', 'US', 'ecw', 'TRN', 6, truck({ buy: false, speed: 70, crew: 1 }));
H('e_us_m59', 'M59 APC', 'US', 'ecw', 'TRN', 15, { buy: false, armor: [2, 1, 1, 1], hp: 8, speed: 51, crew: 2, swim: 180, weapons: [['M2HB']] });
H('e_us_jeep', 'M38 Jeep', 'US', 'ecw', 'TRN', 4, truck({ buy: false, speed: 90, stealth: 1.25, crew: 1, weapons: [['M1919']] }));
H('e_us_rifle', 'Rifle Squad (1951)', 'US', 'ecw', 'INF', 18, sq(9, [['GARAND'], ['BAR'], ['M20SB']], { transport: 'e_us_truck' }));
H('e_us_mech', 'Mechanized Rifle Squad (1960)', 'US', 'ecw', 'INF', 22, sq(10, [['M14'], ['M1919'], ['M20SB']], { transport: 'e_us_m59' }));
H('e_us_m40jeep', 'M40 106 mm RR (Jeep)', 'US', 'ecw', 'SUP', 35, truck({ speed: 85, stealth: 1.3, optics: OP.med, crew: 2, weapons: [['M40RR']] }));
H('e_us_m56', 'M56 Scorpion', 'US', 'ecw', 'SUP', 35, { armor: [0, 0, 0, 0], hp: 6, speed: 45, stealth: 1.2, crew: 4, weapons: [['M36_90']] });
H('e_us_m47', 'M47 Patton', 'US', 'ecw', 'TNK', 70, { armor: [7, 3, 2, 1], hp: 11, speed: 48, crew: 5, weapons: [['M36_90'], ['M2HB'], ['M1919']] });
H('e_us_m48', 'M48A2 Patton', 'US', 'ecw', 'TNK', 80, { armor: [8, 3, 2, 1], hp: 11, speed: 48, optics: OP.good, crew: 4, weapons: [['M41_90'], ['M2HB'], ['M1919']] });
H('e_us_m41', 'M41 Walker Bulldog', 'US', 'ecw', 'TNK', 45, { armor: [3, 1, 1, 0], hp: 9, speed: 72, optics: OP.good, crew: 4, weapons: [['M32_76'], ['M1919']] });
H('e_us_scouts', 'Recon Squad (Jeep)', 'US', 'ecw', 'REC', 20, sq(6, [['M14'], ['M1919']], { stealth: 1.8, optics: OP.good, transport: 'e_us_jeep' }));
H('e_us_m42', 'M42 Duster', 'US', 'ecw', 'AA', 45, { armor: [2, 1, 1, 0], hp: 9, speed: 72, crew: 6, weapons: [['TWIN40']] });
H('e_us_m16', 'M16 MGMC', 'US', 'ecw', 'AA', 30, { armor: [1, 1, 0, 0], hp: 7, speed: 64, crew: 5, weapons: [['M45QUAD']] });
H('e_us_81', '81 mm M29 Mortar', 'US', 'ecw', 'ART', 24, crew(5, [['M1_81'], ['M1_81S']], { transport: 'e_us_jeep' }));
H('e_us_m101', '105 mm M101 Howitzer', 'US', 'ecw', 'ART', 45, crew(8, [['M2A1_105'], ['M2A1S']], { transport: 'e_us_truck' }));
H('e_us_m44', 'M44 155 mm SP', 'US', 'ecw', 'ART', 65, { armor: [1, 1, 0, 0], hp: 9, speed: 56, crew: 5, weapons: [['M1_155'], ['M2HB']] });
// --- United Kingdom 1952-62
H('e_uk_hq', 'Land Rover Series I (Command)', 'UK', 'ecw', 'LOG', 25, truck({ cmd: true, speed: 80, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['BREN']] }));
H('e_uk_bedford', 'Bedford RL (Supply)', 'UK', 'ecw', 'LOG', 30, truck({ speed: 75, supply: 500, crew: 2 }));
H('e_uk_dump', 'RASC Supply Column (1950s)', 'UK', 'ecw', 'LOG', 65, truck({ speed: 60, supply: 1500, depotKit: true, crew: 6 }));
H('e_uk_saracen', 'FV603 Saracen', 'UK', 'ecw', 'TRN', 15, { buy: false, move: 'wheel', armor: [2, 1, 1, 1], hp: 8, speed: 72, crew: 2, weapons: [['M1919']] });
H('e_uk_lr', 'Land Rover', 'UK', 'ecw', 'TRN', 4, truck({ buy: false, speed: 80, stealth: 1.25, crew: 1, weapons: [['BREN']] }));
H('e_uk_sec', 'Rifle Section (1958)', 'UK', 'ecw', 'INF', 18, sq(9, [['L1A1'], ['BREN'], ['ENERGA']], { transport: 'e_uk_saracen' }));
H('e_uk_kor', 'Rifle Section (Korea)', 'UK', 'ecw', 'INF', 15, sq(10, [['SMLE4'], ['BREN'], ['ENERGA']], { transport: 'w2uk_truck' }));
H('e_uk_wombat', 'Wombat Team', 'UK', 'ecw', 'SUP', 30, crew(4, [['WOMBAT']], { transport: 'e_uk_lr' }));
H('e_uk_cent', 'Centurion Mk 5', 'UK', 'ecw', 'TNK', 80, { armor: [7, 3, 2, 1], hp: 11, speed: 35, optics: OP.good, crew: 4, weapons: [['OQF20'], ['BESA']] });
H('e_uk_conq', 'Conqueror', 'UK', 'ecw', 'TNK', 110, { armor: [10, 4, 2, 1], hp: 13, speed: 34, optics: OP.good, crew: 4, weapons: [['L1_120'], ['M1919']] });
H('e_uk_saladin', 'FV601 Saladin', 'UK', 'ecw', 'REC', 45, { move: 'wheel', armor: [2, 1, 1, 1], hp: 8, speed: 72, optics: OP.good, stealth: 1.15, crew: 3, weapons: [['SAL76'], ['M1919']] });
H('e_uk_ferret', 'Ferret Scout Car', 'UK', 'ecw', 'REC', 18, { move: 'wheel', armor: [1, 1, 0, 0], hp: 5, speed: 93, optics: OP.good, stealth: 1.4, crew: 2, weapons: [['BREN']] });
H('e_uk_bofors', '40 mm L/70 Bofors', 'UK', 'ecw', 'AA', 32, crew(7, [['BOFORS40']], { transport: 'w2uk_truck' }));
H('e_uk_3in', 'ML 3-inch Mortar (1950s)', 'UK', 'ecw', 'ART', 22, crew(5, [['ML3IN'], ['ML3INS']], { transport: 'e_uk_lr' }));
H('e_uk_25pdr', 'QF 25-pdr (1950s)', 'UK', 'ecw', 'ART', 45, crew(8, [['QF25'], ['QF25S']], { transport: 'w2uk_truck' }));
// --- Soviet Union 1955-62
H('e_su_hq', 'GAZ-69 (Command)', 'SU', 'ecw', 'LOG', 25, truck({ cmd: true, speed: 85, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['SGM']] }));
H('e_su_zil', 'ZIL-151 (Supply)', 'SU', 'ecw', 'LOG', 28, truck({ speed: 60, supply: 500, crew: 2 }));
H('e_su_dump', 'Supply Column (1950s)', 'SU', 'ecw', 'LOG', 60, truck({ speed: 55, supply: 1500, depotKit: true, crew: 6 }));
H('e_su_truck', 'ZIL-151 (Troops)', 'SU', 'ecw', 'TRN', 6, truck({ buy: false, speed: 60, crew: 1 }));
H('e_su_btr152', 'BTR-152', 'SU', 'ecw', 'TRN', 12, { buy: false, move: 'wheel', armor: [1, 1, 0, 0], hp: 7, speed: 65, crew: 2, weapons: [['SGM']] });
H('e_su_motor', 'Motor Rifle Squad (1956)', 'SU', 'ecw', 'INF', 16, sq(9, [['AK47'], ['RPD'], ['RPG2']], { transport: 'e_su_btr152' }));
H('e_su_rifle', 'Rifle Squad (Truck)', 'SU', 'ecw', 'INF', 14, sq(9, [['AK47'], ['RPD'], ['RPG2']], { transport: 'e_su_truck' }));
H('e_su_b10', 'B-10 Recoilless Team', 'SU', 'ecw', 'SUP', 20, crew(5, [['B10']], { speed: 8 }));
H('e_su_d44', '85 mm D-44 AT Gun', 'SU', 'ecw', 'SUP', 32, crew(7, [['D44']], { stealth: 1.4, transport: 'e_su_truck' }));
H('e_su_t54', 'T-54A', 'SU', 'ecw', 'TNK', 70, { armor: [9, 3, 2, 1], hp: 11, speed: 48, crew: 4, weapons: [['D10T'], ['SGM'], ['DSHK']] });
H('e_su_t10', 'T-10M', 'SU', 'ecw', 'TNK', 110, { armor: [11, 5, 2, 1], hp: 13, speed: 42, crew: 4, weapons: [['D25TA'], ['KPVT']] });
H('e_su_pt76', 'PT-76', 'SU', 'ecw', 'REC', 30, { armor: [1, 1, 0, 0], hp: 8, speed: 44, optics: OP.good, crew: 3, swim: 60, weapons: [['D56T'], ['SGM']] });
H('e_su_scouts', 'Razvedchiki (1950s)', 'SU', 'ecw', 'REC', 18, sq(6, [['AK47']], { stealth: 1.9, optics: OP.good }));
H('e_su_zsu57', 'ZSU-57-2', 'SU', 'ecw', 'AA', 50, { armor: [1, 1, 0, 0], hp: 8, speed: 50, crew: 6, weapons: [['S68']] });
H('e_su_120', '120 mm M-43 Mortar', 'SU', 'ecw', 'ART', 32, crew(6, [['PM38']], { transport: 'e_su_truck' }));
H('e_su_m30', '122 mm M-30 Howitzer (1950s)', 'SU', 'ecw', 'ART', 50, crew(8, [['M30_122']], { transport: 'e_su_truck' }));
H('e_su_m46', '130 mm M-46', 'SU', 'ecw', 'ART', 70, crew(8, [['M46_130']], { transport: 'e_su_truck' }));

// ======== OTTOMAN EMPIRE & ARAB FORCES ========
for (const n of [
  { id: 'OT', name: 'Ottoman Empire', short: 'OTT', home: 'R' },
  { id: 'HJ', name: 'Arab Revolt (Hejaz)', short: 'HEJ', home: 'B' },
  { id: 'EG', name: 'Egypt', short: 'EGY', home: 'R' },
  { id: 'SY', name: 'Syria', short: 'SYR', home: 'R' },
  { id: 'IQ', name: 'Iraq', short: 'IRQ', home: 'R' },
]) { NATIONS.push(n); NATION[n.id] = n; }
const MW = {
  // WW1 Ottoman / Arab Revolt
  MAUSER03: { n: 'Mauser M1903 (Ottoman)', k: 'SA', rg: 500, he: 0.22, sup: 5, acc: 0.34, mov: 0.3, rt: 1.8, am: 400 },
  MG09: { n: 'Maxim MG 09', k: 'SA', rg: 900, he: 0.35, sup: 14, acc: 0.29, mov: 0, rt: 1, am: 450 },
  KRUPP75: { n: '7.5 cm Krupp M1903', k: 'ARTY', ind: 1, rg: 8000, mn: 500, ap: 1, he: 1.8, rad: 27, sup: 44, rt: 6, burst: 8, rs: 25, rl: 2.5, am: 45, disp: 100 },
  KRUPPMTN: { n: '7.5 cm Krupp mountain gun', k: 'ARTY', ind: 1, rg: 6000, mn: 400, ap: 1, he: 1.6, rad: 25, sup: 42, rt: 6, burst: 6, rs: 25, rl: 2.5, am: 40, disp: 105 },
  KRUPP150: { n: '15 cm Krupp howitzer', k: 'ARTY', ind: 1, rg: 7500, mn: 800, ap: 2, he: 3.0, rad: 40, sup: 56, rt: 15, burst: 5, rs: 40, rl: 4, am: 28, disp: 125 },
  BL10PDR: { n: 'BL 10-pdr mountain gun', k: 'ARTY', ind: 1, rg: 5500, mn: 400, ap: 1, he: 1.5, rad: 24, sup: 40, rt: 7, burst: 6, rs: 25, rl: 2.5, am: 36, disp: 110 },
  GUNCOTTON: { n: 'Guncotton charges', k: 'HE', rg: 25, ap: 4, he: 3.0, rad: 12, sup: 50, acc: 0.6, rt: 8, am: 4 },
  // Cold War Arab armies
  AKM: { n: 'AKM', k: 'SA', rg: 400, he: 0.24, sup: 6, acc: 0.34, mov: 0.5, rt: 1.2, am: 400 },
  U5TS: { n: 'U-5TS 115 mm', k: 'KE', rg: 1900, ap: 13, he: 0.8, sup: 20, acc: 0.42, mov: 0.15, rt: 8, am: 40 },
  KUB: { n: '2K12 Kub (SA-6)', k: 'AA', rh: 7000, he: 6, sup: 30, acc: 0.6, rt: 8, am: 3, ms: 650 },
  D30: { n: '122 mm D-30', k: 'ARTY', ind: 1, rg: 15300, mn: 900, ap: 1, he: 2.4, rad: 34, sup: 48, rt: 10, burst: 6, rs: 30, rl: 3, am: 40, disp: 100 },
  GHN45: { n: '155 mm GHN-45', k: 'ARTY', ind: 1, rg: 30000, mn: 1500, ap: 2, he: 3.0, rad: 40, sup: 55, rt: 14, burst: 6, rs: 40, rl: 4, am: 30, disp: 120 },
  T69GUN: { n: '100 mm Type 69-II', k: 'KE', rg: 1800, ap: 11, he: 0.7, sup: 18, acc: 0.42, mov: 0.15, rt: 8, am: 44 },
};
for (const k in MW) if (W[k]) throw new Error('weapon key clash: ' + k);
Object.assign(W, MW);
const camel = (hp, w, o) => sq(hp, w, Object.assign({ speed: 24, stealth: 1.1, optics: OP.good }, o));

// --- Ottoman Empire 1915-18 (Gallipoli, Palestine)
H('w1ot_hq', 'Tabur Karargâhı (Battalion HQ)', 'OT', 'ww1', 'LOG', 28, sq(6, [['MAUSER03']], { cmd: true, speed: 10 }));
H('w1ot_staff', 'Staff Car', 'OT', 'ww1', 'LOG', 28, truck({ cmd: true, speed: 40, crew: 2 }));
H('w1ot_camels', 'Camel Supply Train', 'OT', 'ww1', 'LOG', 14, truck({ move: 'foot', speed: 8, supply: 300, crew: 3, stealth: 1.1 }));
H('w1ot_wagon', 'Supply Wagon', 'OT', 'ww1', 'LOG', 14, truck({ speed: 8, supply: 300, crew: 2 }));
H('w1ot_dump', 'Cephane Kolu (Ammunition Column)', 'OT', 'ww1', 'LOG', 55, truck({ speed: 10, supply: 1500, depotKit: true, crew: 6 }));
H('w1ot_inf', 'Piyade Mangası (Rifle Section)', 'OT', 'ww1', 'INF', 12, sq(12, [['MAUSER03'], ['HGREN']]));
H('w1ot_assault', 'Taarruz Müfrezesi (Assault Detachment)', 'OT', 'ww1', 'INF', 24, sq(8, [['MAUSER03'], ['MG0815'], ['HGREN']], { stealth: 1.6, optics: OP.good }));
H('w1ot_snipers', 'Keskin Nişancılar (Snipers)', 'OT', 'ww1', 'INF', 16, sq(3, [['MAUSER03']], { stealth: 2.3, optics: OP.vg }));
H('w1ot_mg', 'MG 09 Takımı', 'OT', 'ww1', 'SUP', 22, crew(6, [['MG09']], { speed: 7 }));
H('w1ot_cav', 'Süvari Bölüğü (Cavalry)', 'OT', 'ww1', 'REC', 20, sq(8, [['MAUSER03']], { speed: 28, stealth: 1.0, optics: OP.good }));
H('w1ot_camelcorps', 'Hecin Süvari (Camel Corps)', 'OT', 'ww1', 'REC', 18, camel(8, [['MAUSER03']]));
H('w1ot_obs', 'Gözetleyiciler (Observers)', 'OT', 'ww1', 'REC', 15, sq(4, [['MAUSER03']], { stealth: 2.0, optics: OP.good }));
H('w1ot_mtn', '7.5 cm Krupp Mountain Battery', 'OT', 'ww1', 'ART', 38, crew(7, [['KRUPPMTN']], { speed: 9 }));
H('w1ot_75', '7.5 cm Krupp M1903 Battery', 'OT', 'ww1', 'ART', 42, crew(8, [['KRUPP75']], { speed: 9 }));
H('w1ot_150', '15 cm Krupp Howitzer', 'OT', 'ww1', 'ART', 65, crew(10, [['KRUPP150']], { speed: 7 }));
// --- Arab Revolt 1916-18 (Sharifian Army, with British and French advisers)
H('w1hj_hq', "Sharif's Headquarters", 'HJ', 'ww1', 'LOG', 25, camel(6, [['SMLE']], { cmd: true }));
H('w1hj_camels', 'Camel Baggage Train', 'HJ', 'ww1', 'LOG', 14, truck({ move: 'foot', speed: 10, supply: 300, crew: 3, stealth: 1.2 }));
H('w1hj_dump', 'Supply Caravan', 'HJ', 'ww1', 'LOG', 50, truck({ move: 'foot', speed: 8, supply: 1500, depotKit: true, crew: 8, stealth: 1.0 }));
H('w1hj_regular', 'Sharifian Regulars', 'HJ', 'ww1', 'INF', 13, sq(10, [['SMLE'], ['LEWIS']]));
H('w1hj_tribal', 'Bedouin Irregulars', 'HJ', 'ww1', 'INF', 10, camel(8, [['MAUSER03']], { stealth: 1.8 }));
H('w1hj_mg', 'Lewis & Hotchkiss Team', 'HJ', 'ww1', 'SUP', 18, sq(5, [['HOTCHKISS'], ['SMLE']], { speed: 10 }));
H('w1hj_demo', 'Demolition Party', 'HJ', 'ww1', 'SUP', 18, camel(4, [['GUNCOTTON'], ['SMLE']], { stealth: 2.0 }));
H('w1hj_camel', 'Camel Raiders', 'HJ', 'ww1', 'REC', 16, camel(8, [['SMLE']], { stealth: 1.6 }));
H('w1hj_rrac', 'Hejaz Armoured Car (Rolls-Royce)', 'HJ', 'ww1', 'REC', 30, { move: 'wheel', armor: [1, 1, 1, 0], hp: 6, speed: 70, crew: 3, weapons: [['VICKERS']] });
H('w1hj_scouts', 'Desert Scouts', 'HJ', 'ww1', 'REC', 14, camel(3, [['SMLE']], { stealth: 2.2, optics: OP.vg }));
H('w1hj_stokes', 'Stokes Mortar (Arab Army)', 'HJ', 'ww1', 'ART', 20, crew(5, [['STOKES']], { speed: 9 }));
H('w1hj_10pdr', 'BL 10-pdr Mountain Gun', 'HJ', 'ww1', 'ART', 36, crew(7, [['BL10PDR']], { speed: 9 }));
H('w1hj_65', '65 mm French Mountain Battery', 'HJ', 'ww1', 'ART', 36, crew(7, [['KRUPPMTN']], { speed: 9 }));

// --- Egypt 1973 (Suez crossing)
H('c_eg_hq', 'GAZ-69 (Command, Egypt)', 'EG', 'cw', 'LOG', 25, truck({ cmd: true, speed: 85, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['PKM']] }));
H('c_eg_btrpu', 'BTR-50PU Command', 'EG', 'cw', 'LOG', 45, { cmd: true, armor: [2, 1, 1, 1], hp: 9, speed: 44, crew: 2, swim: 60, weapons: [['SGM']] });
H('c_eg_zil', 'ZIL-131 (Supply)', 'EG', 'cw', 'LOG', 30, truck({ speed: 70, supply: 550, crew: 2 }));
H('c_eg_dump', 'Supply Column (Egypt)', 'EG', 'cw', 'LOG', 70, truck({ speed: 60, supply: 1500, depotKit: true, crew: 6 }));
H('c_eg_truck', 'ZIL-131 (Troops)', 'EG', 'cw', 'TRN', 6, truck({ buy: false, speed: 70, crew: 1 }));
H('c_eg_btr50', 'BTR-50PK', 'EG', 'cw', 'TRN', 12, { buy: false, armor: [2, 1, 1, 1], hp: 9, speed: 44, crew: 2, swim: 60, weapons: [['SGM']] });
H('c_eg_btr60', 'BTR-60PB (Egypt)', 'EG', 'cw', 'TRN', 15, { buy: false, move: 'wheel', armor: [2, 1, 1, 1], hp: 9, speed: 75, crew: 2, swim: 60, weapons: [['KPVT']] });
H('c_eg_inf', 'Infantry Squad (1973)', 'EG', 'cw', 'INF', 18, sq(9, [['AKM'], ['RPD'], ['RPG7']], { transport: 'c_eg_truck' }));
H('c_eg_mech', 'Mechanized Infantry (BTR-50)', 'EG', 'cw', 'INF', 22, sq(9, [['AKM'], ['RPD'], ['RPG7']], { transport: 'c_eg_btr50' }));
H('c_eg_rpg', 'RPG Tank-Hunter Squad', 'EG', 'cw', 'INF', 22, sq(6, [['RPG7', 8], ['AKM']], { stealth: 1.6, transport: 'c_eg_btr60' }));
H('c_eg_commando', "Sa'ka Commandos", 'EG', 'cw', 'INF', 35, sq(7, [['AKM'], ['RPG7'], ['STRELA2', 1]], { stealth: 2.0, optics: OP.good, transport: 'c_eg_truck' }));
H('c_eg_sagger', 'Malyutka (Sagger) Team', 'EG', 'cw', 'SUP', 26, crew(3, [['MALYUTKA', 4], ['AKM']], { speed: 12, stealth: 1.8 }));
H('c_eg_b10', 'B-11 107 mm Recoilless Team', 'EG', 'cw', 'SUP', 20, crew(5, [['B10']], { speed: 8 }));
H('c_eg_brdmat', 'BRDM-2 Malyutka', 'EG', 'cw', 'SUP', 45, { move: 'wheel', armor: [2, 1, 1, 1], hp: 7, speed: 85, optics: OP.good, stealth: 1.2, crew: 2, swim: 60, weapons: [['MALYUTKA', 14]] });
H('c_eg_su100', 'SU-100', 'EG', 'cw', 'SUP', 45, { armor: [7, 3, 1, 1], hp: 10, speed: 48, stealth: 1.0, crew: 4, weapons: [['D10T']] });
H('c_eg_t55', 'T-55 (Egypt)', 'EG', 'cw', 'TNK', 60, { armor: [9, 3, 2, 1], hp: 11, speed: 50, crew: 4, weapons: [['D10T'], ['SGM']] });
H('c_eg_t62', 'T-62 (Egypt)', 'EG', 'cw', 'TNK', 75, { armor: [10, 3, 2, 1], hp: 11, speed: 50, crew: 4, weapons: [['U5TS'], ['PKT']] });
H('c_eg_pt76', 'PT-76 (Egypt)', 'EG', 'cw', 'REC', 30, { armor: [1, 1, 0, 0], hp: 8, speed: 44, optics: OP.good, crew: 3, swim: 60, weapons: [['D56T'], ['SGM']] });
H('c_eg_brdm', 'BRDM-2 (Egypt)', 'EG', 'cw', 'REC', 30, { move: 'wheel', armor: [2, 1, 1, 1], hp: 7, speed: 90, optics: OP.vg, stealth: 1.3, crew: 4, swim: 60, weapons: [['KPVT']] });
H('c_eg_recon', 'Recon Team (Egypt)', 'EG', 'cw', 'REC', 22, sq(5, [['AKM']], { stealth: 2.0, optics: OP.good, transport: 'c_eg_truck' }));
H('c_eg_kub', '2K12 Kub (SA-6)', 'EG', 'cw', 'AA', 85, { armor: [1, 1, 1, 0], hp: 8, speed: 44, optics: OP.vg, crew: 3, weapons: [['KUB']] });
H('c_eg_zsu', 'ZSU-23-4 Shilka (Egypt)', 'EG', 'cw', 'AA', 55, { armor: [2, 1, 1, 1], hp: 9, speed: 50, optics: OP.good, crew: 4, weapons: [['ZU23']] });
H('c_eg_strela', 'Strela-2 Team (Egypt)', 'EG', 'cw', 'AA', 25, crew(3, [['STRELA2'], ['AKM']], { speed: 12, stealth: 1.8, optics: OP.good }));
H('c_eg_120', '120 mm M-43 Mortar (Egypt)', 'EG', 'cw', 'ART', 30, crew(6, [['PM38']], { transport: 'c_eg_truck' }));
H('c_eg_d30', '122 mm D-30 Howitzer', 'EG', 'cw', 'ART', 50, crew(8, [['D30']], { transport: 'c_eg_truck' }));
H('c_eg_m46', '130 mm M-46 (Egypt)', 'EG', 'cw', 'ART', 70, crew(8, [['M46_130']], { transport: 'c_eg_truck' }));
H('c_eg_bm21', 'BM-21 Grad (Egypt)', 'EG', 'cw', 'ART', 115, truck({ speed: 75, crew: 3, weapons: [['GRAD']] }));
// --- Syria 1973 (Golan)
H('c_sy_hq', 'BTR-152 Command (Syria)', 'SY', 'cw', 'LOG', 35, { cmd: true, move: 'wheel', armor: [1, 1, 0, 0], hp: 7, speed: 65, crew: 2, weapons: [['SGM']] });
H('c_sy_zil', 'ZIL-157 (Supply)', 'SY', 'cw', 'LOG', 28, truck({ speed: 60, supply: 500, crew: 2 }));
H('c_sy_dump', 'Supply Column (Syria)', 'SY', 'cw', 'LOG', 65, truck({ speed: 55, supply: 1500, depotKit: true, crew: 6 }));
H('c_sy_truck', 'ZIL-157 (Troops)', 'SY', 'cw', 'TRN', 6, truck({ buy: false, speed: 60, crew: 1 }));
H('c_sy_bmp1', 'BMP-1 (Syria)', 'SY', 'cw', 'TRN', 38, { buy: false, armor: [3, 2, 1, 1], hp: 10, speed: 65, crew: 3, swim: 60, weapons: [['GROM'], ['MALYUTKA', 4]] });
H('c_sy_btr60', 'BTR-60PB (Syria)', 'SY', 'cw', 'TRN', 15, { buy: false, move: 'wheel', armor: [2, 1, 1, 1], hp: 9, speed: 75, crew: 2, swim: 60, weapons: [['KPVT']] });
H('c_sy_mech', 'Mechanized Infantry (BMP-1)', 'SY', 'cw', 'INF', 26, sq(8, [['AKM'], ['RPD'], ['RPG7']], { transport: 'c_sy_bmp1' }));
H('c_sy_mot', 'Motorized Infantry (BTR-60)', 'SY', 'cw', 'INF', 20, sq(9, [['AKM'], ['RPD'], ['RPG7']], { transport: 'c_sy_btr60' }));
H('c_sy_commando', 'Commandos (Mount Hermon)', 'SY', 'cw', 'INF', 35, sq(7, [['AKM'], ['RPG7'], ['STRELA2', 1]], { stealth: 2.0, optics: OP.good, transport: 'c_sy_truck' }));
H('c_sy_sagger', 'Malyutka Team (Syria)', 'SY', 'cw', 'SUP', 26, crew(3, [['MALYUTKA', 4], ['AKM']], { speed: 12, stealth: 1.8 }));
H('c_sy_t55', 'T-55 (Syria)', 'SY', 'cw', 'TNK', 60, { armor: [9, 3, 2, 1], hp: 11, speed: 50, crew: 4, weapons: [['D10T'], ['SGM']] });
H('c_sy_t62', 'T-62 (Syria)', 'SY', 'cw', 'TNK', 75, { armor: [10, 3, 2, 1], hp: 11, speed: 50, crew: 4, weapons: [['U5TS'], ['PKT']] });
H('c_sy_t54', 'T-54 (Syria)', 'SY', 'cw', 'TNK', 55, { armor: [9, 3, 2, 1], hp: 11, speed: 48, crew: 4, weapons: [['D10T'], ['DSHK']] });
H('c_sy_brdm', 'BRDM-2 (Syria)', 'SY', 'cw', 'REC', 30, { move: 'wheel', armor: [2, 1, 1, 1], hp: 7, speed: 90, optics: OP.vg, stealth: 1.3, crew: 4, swim: 60, weapons: [['KPVT']] });
H('c_sy_recon', 'Recon Team (Syria)', 'SY', 'cw', 'REC', 22, sq(5, [['AKM']], { stealth: 2.0, optics: OP.good, transport: 'c_sy_truck' }));
H('c_sy_kub', '2K12 Kub (Syria)', 'SY', 'cw', 'AA', 85, { armor: [1, 1, 1, 0], hp: 8, speed: 44, optics: OP.vg, crew: 3, weapons: [['KUB']] });
H('c_sy_zsu', 'ZSU-23-4 Shilka (Syria)', 'SY', 'cw', 'AA', 55, { armor: [2, 1, 1, 1], hp: 9, speed: 50, optics: OP.good, crew: 4, weapons: [['ZU23']] });
H('c_sy_strela', 'Strela-2 Team (Syria)', 'SY', 'cw', 'AA', 25, crew(3, [['STRELA2'], ['AKM']], { speed: 12, stealth: 1.8, optics: OP.good }));
H('c_sy_d30', '122 mm D-30 (Syria)', 'SY', 'cw', 'ART', 50, crew(8, [['D30']], { transport: 'c_sy_truck' }));
H('c_sy_m46', '130 mm M-46 (Syria)', 'SY', 'cw', 'ART', 70, crew(8, [['M46_130']], { transport: 'c_sy_truck' }));
H('c_sy_bm21', 'BM-21 Grad (Syria)', 'SY', 'cw', 'ART', 115, truck({ speed: 75, crew: 3, weapons: [['GRAD']] }));
H('c_sy_mi8', 'Mi-8 (Syria)', 'SY', 'cw', 'HEL', 85, { type: 'heli', hp: 9, armor: [1, 1, 1, 1], speed: 220, optics: OP.good, stealth: 0.8, crew: 3, weapons: [['S5'], ['PKT']] });
// --- Iraq 1988 (Iran-Iraq War, Republican Guard)
H('c_iq_btrpu', 'BTR-60PU Command (Iraq)', 'IQ', 'cw', 'LOG', 50, { cmd: true, move: 'wheel', armor: [2, 1, 1, 1], hp: 9, speed: 75, crew: 2, swim: 60, weapons: [['PKT']] });
H('c_iq_uaz', 'UAZ-469 Command (Iraq)', 'IQ', 'cw', 'LOG', 38, truck({ cmd: true, speed: 85, stealth: 1.25, optics: OP.med, crew: 2, weapons: [['PKM']] }));
H('c_iq_supply', 'Supply Truck (Iraq)', 'IQ', 'cw', 'LOG', 32, truck({ speed: 70, supply: 550, crew: 2 }));
H('c_iq_dump', 'Depot Column (Iraq)', 'IQ', 'cw', 'LOG', 72, truck({ speed: 65, supply: 1500, depotKit: true, crew: 6 }));
H('c_iq_truck', 'Truck (Troops, Iraq)', 'IQ', 'cw', 'TRN', 6, truck({ buy: false, speed: 70, crew: 1 }));
H('c_iq_bmp1', 'BMP-1 (Iraq)', 'IQ', 'cw', 'TRN', 40, { buy: false, armor: [3, 2, 1, 1], hp: 10, speed: 65, crew: 3, swim: 60, weapons: [['GROM'], ['MALYUTKA', 4]] });
H('c_iq_btr60', 'BTR-60PB (Iraq)', 'IQ', 'cw', 'TRN', 15, { buy: false, move: 'wheel', armor: [2, 1, 1, 1], hp: 9, speed: 75, crew: 2, swim: 60, weapons: [['KPVT']] });
H('c_iq_rg', 'Republican Guard Infantry (BMP-1)', 'IQ', 'cw', 'INF', 32, sq(8, [['AKM'], ['PKM'], ['RPG7']], { optics: OP.good, transport: 'c_iq_bmp1' }));
H('c_iq_mech', 'Mechanized Infantry (BTR-60)', 'IQ', 'cw', 'INF', 22, sq(9, [['AKM'], ['RPK'], ['RPG7']], { transport: 'c_iq_btr60' }));
H('c_iq_inf', 'Infantry Squad (Iraq)', 'IQ', 'cw', 'INF', 16, sq(10, [['AKM'], ['RPK'], ['RPG7']], { transport: 'c_iq_truck' }));
H('c_iq_sf', 'Special Forces (Iraq)', 'IQ', 'cw', 'INF', 40, sq(7, [['AKM'], ['RPG7'], ['STRELA2', 1]], { stealth: 2.0, optics: OP.good, transport: 'c_iq_truck' }));
H('c_iq_milan', 'MILAN Team (Iraq)', 'IQ', 'cw', 'SUP', 32, crew(3, [['MILAN'], ['AKM']], { speed: 12, stealth: 1.7 }));
H('c_iq_sagger', 'Malyutka Team (Iraq)', 'IQ', 'cw', 'SUP', 24, crew(3, [['MALYUTKA', 4], ['AKM']], { speed: 12, stealth: 1.8 }));
H('c_iq_t72', 'T-72M1 "Asad Babil"', 'IQ', 'cw', 'TNK', 110, { armor: [14, 5, 2, 2], hp: 12, speed: 60, optics: OP.med, stealth: 0.9, crew: 3, weapons: [['D81E'], ['NSVT']] });
H('c_iq_t62', 'T-62 (Iraq)', 'IQ', 'cw', 'TNK', 75, { armor: [10, 3, 2, 1], hp: 11, speed: 50, crew: 4, weapons: [['U5TS'], ['PKT']] });
H('c_iq_t69', 'Type 69-II', 'IQ', 'cw', 'TNK', 60, { armor: [9, 3, 2, 1], hp: 11, speed: 50, optics: OP.med, crew: 4, weapons: [['T69GUN'], ['PKT']] });
H('c_iq_brdm', 'BRDM-2 (Iraq)', 'IQ', 'cw', 'REC', 32, { move: 'wheel', armor: [2, 1, 1, 1], hp: 7, speed: 90, optics: OP.vg, stealth: 1.3, crew: 4, swim: 60, weapons: [['KPVT']] });
H('c_iq_recon', 'Recon Team (Iraq)', 'IQ', 'cw', 'REC', 25, sq(5, [['AKM']], { stealth: 2.0, optics: OP.good, transport: 'c_iq_truck' }));
H('c_iq_roland', 'Roland (Iraq)', 'IQ', 'cw', 'AA', 90, { armor: [2, 1, 1, 1], hp: 9, speed: 60, optics: OP.vg, crew: 3, weapons: [['ROLAND']] });
H('c_iq_zsu', 'ZSU-23-4 Shilka (Iraq)', 'IQ', 'cw', 'AA', 55, { armor: [2, 1, 1, 1], hp: 9, speed: 50, optics: OP.good, crew: 4, weapons: [['ZU23']] });
H('c_iq_strela', 'Strela-2 Team (Iraq)', 'IQ', 'cw', 'AA', 25, crew(3, [['STRELA2'], ['AKM']], { speed: 12, stealth: 1.8, optics: OP.good }));
H('c_iq_d30', '122 mm D-30 (Iraq)', 'IQ', 'cw', 'ART', 50, crew(8, [['D30']], { transport: 'c_iq_truck' }));
H('c_iq_ghn45', '155 mm GHN-45', 'IQ', 'cw', 'ART', 80, crew(8, [['GHN45']], { transport: 'c_iq_truck' }));
H('c_iq_2s1', '2S1 Gvozdika (Iraq)', 'IQ', 'cw', 'ART', 70, { armor: [2, 1, 1, 1], hp: 9, speed: 60, crew: 4, swim: 60, weapons: [['A2A31'], ['A2A31S']] });
H('c_iq_bm21', 'BM-21 Grad (Iraq)', 'IQ', 'cw', 'ART', 115, truck({ speed: 75, crew: 3, weapons: [['GRAD']] }));
H('c_iq_gazelle', 'SA 342 Gazelle HOT', 'IQ', 'cw', 'HEL', 110, { type: 'heli', hp: 6, armor: [0, 0, 0, 0], speed: 260, optics: OP.vg, stealth: 0.95, crew: 2, weapons: [['HOT', 4]] });
H('c_iq_mi24', 'Mi-25 Hind (Iraq)', 'IQ', 'cw', 'HEL', 150, { type: 'heli', hp: 11, armor: [2, 2, 1, 1], speed: 240, optics: OP.good, stealth: 0.8, crew: 2, weapons: [['FALANGA'], ['YAKB'], ['S5']] });

// ======== PATROL BOATS (all eras) ========
// water only: sea, lakes and rivers. Out in the open they're easy to spot, fast, and fragile; river monitors trade speed for armour and a tank gun.
// Each orbat gets its nation's boats (or its side's, if the nation has none) attached automatically: see ORB.roster
const boat = (o) => Object.assign({ type: 'boat', armor: A0, hp: 5, optics: OP.good, stealth: 0.8 }, o);
H('w1uk_cmb', 'Coastal Motor Boat (55 ft)', 'UK', 'ww1', 'NAV', 25, boat({ hp: 4, speed: 65, crew: 5, weapons: [['LEWIS'], ['LEWIS']] }));
H('w1fr_vb', 'Vedette fluviale', 'FR', 'ww1', 'NAV', 20, boat({ hp: 4, speed: 30, crew: 6, weapons: [['HOTCHKISS'], ['QF6']] }));
H('w1it_mas', 'MAS (SVAN motor torpedo boat)', 'IT', 'ww1', 'NAV', 25, boat({ hp: 4, speed: 45, crew: 8, weapons: [['HOTCHKISS'], ['G76D']] }));
H('w2us_pt', 'PT Boat (Elco 80 ft)', 'US', 'ww2', 'NAV', 50, boat({ hp: 6, speed: 70, crew: 12, weapons: [['BOFORS40'], ['OERLIKON2'], ['M2HB']] }));
H('w2uk_ml', 'Fairmile B Motor Launch', 'UK', 'ww2', 'NAV', 40, boat({ hp: 7, speed: 37, crew: 16, weapons: [['QF6'], ['OERLIKON2'], ['VICKERS']] }));
H('w2de_sboot', 'S-Boot (S-38 class)', 'DE', 'ww2', 'NAV', 50, boat({ hp: 7, speed: 75, crew: 20, weapons: [['FLAK38'], ['FLAK38'], ['MG34']] }));
H('w2su_bk', 'Armoured Boat (Project 1125)', 'SU', 'ww2', 'NAV', 55, boat({ armor: [1, 1, 1, 0], hp: 8, speed: 33, stealth: 0.85, crew: 10, weapons: [['F34'], ['DSHK'], ['DT']] }));
H('w2it_mas', 'MAS 500', 'IT', 'ww2', 'NAV', 35, boat({ hp: 4, speed: 80, crew: 9, weapons: [['BREDA20'], ['BREDA30']] }));
H('e_fr_monitor', 'LCM Monitor (Dinassaut)', 'FR', 'ecw', 'NAV', 55, boat({ armor: [1, 1, 1, 0], hp: 9, speed: 16, stealth: 0.85, crew: 12, weapons: [['BOFORS40'], ['OERLIKON2'], ['M2HB']] }));
H('e_su_bk', 'Armoured Boat (Project 191M)', 'SU', 'ecw', 'NAV', 60, boat({ armor: [1, 1, 1, 0], hp: 9, speed: 33, stealth: 0.85, crew: 14, weapons: [['ZISS53'], ['DSHK'], ['DSHK']] }));
H('c_us_pbr', 'PBR Mk II', 'US', 'cw', 'NAV', 35, boat({ hp: 4, speed: 52, crew: 4, weapons: [['M2HB'], ['M2HB'], ['M60']] }));
H('c_us_mk3', 'Mk III Patrol Boat', 'US', 'cw', 'NAV', 60, boat({ hp: 7, speed: 55, crew: 9, weapons: [['BOFORS40'], ['M2HB'], ['M60']] }));
H('c_su_shmel', 'Project 1204 Shmel', 'SU', 'cw', 'NAV', 65, boat({ armor: [1, 1, 1, 0], hp: 8, speed: 45, stealth: 0.85, crew: 10, weapons: [['D56T'], ['KPVT'], ['PKT']] }));
// ---- bridging equipment: each vehicle carries one span (a 30 m x 100 m road deck in the game) and lays it where it is told
const avlb = o => Object.assign({ cat: 'LOG', hp: 10, optics: OP.poor, stealth: 1.1, bridge: 1, weapons: [] }, o);
H('w2uk_ark', 'Churchill ARK II', 'UK', 'ww2', 'LOG', 40, avlb({ armor: [5, 3, 2, 1], speed: 20 }));
H('w2uk_valbr', 'Valentine Bridgelayer', 'UK', 'ww2', 'LOG', 30, avlb({ armor: [4, 2, 1, 1], speed: 24 }));
H('w2de_brl4', 'Brückenleger IV', 'DE', 'ww2', 'LOG', 35, avlb({ armor: [2, 1, 1, 0], speed: 38 }));
H('w2su_t26br', 'ST-26 bridgelayer', 'SU', 'ww2', 'LOG', 25, avlb({ armor: [1, 1, 0, 0], speed: 30 }));
H('e_us_m48avlb', 'M48 AVLB', 'US', 'ecw', 'LOG', 45, avlb({ armor: [7, 3, 2, 1], speed: 48 }));
H('e_uk_centavlb', 'Centurion AVLB (FV4002)', 'UK', 'ecw', 'LOG', 45, avlb({ armor: [7, 3, 2, 1], speed: 35 }));
H('e_su_mtu', 'MTU (T-54)', 'SU', 'ecw', 'LOG', 40, avlb({ armor: [8, 3, 2, 1], speed: 48 }));
H('c_us_m60avlb', 'M60 AVLB', 'US', 'cw', 'LOG', 50, avlb({ armor: [10, 4, 2, 1], speed: 48 }));
H('c_uk_chavlb', 'Chieftain AVLB', 'UK', 'cw', 'LOG', 55, avlb({ armor: [12, 5, 2, 2], speed: 48 }));
H('c_frg_biber', 'Biber (Leopard 1 AVLB)', 'FRG', 'cw', 'LOG', 50, avlb({ armor: [8, 3, 2, 1], speed: 62 }));
H('c_fr_pa', 'AMX-30 PAA bridgelayer', 'FR', 'cw', 'LOG', 50, avlb({ armor: [8, 3, 2, 1], speed: 62 }));
H('c_su_mtu72', 'MTU-72', 'SU', 'cw', 'LOG', 50, avlb({ armor: [12, 4, 2, 1], speed: 60 }));
H('c_gdr_blg60', 'BLG-60M', 'GDR', 'cw', 'LOG', 45, avlb({ armor: [9, 3, 2, 1], speed: 50 }));
H('c_pl_blg67', 'BLG-67M', 'PL', 'cw', 'LOG', 45, avlb({ armor: [9, 3, 2, 1], speed: 50 }));
H('c_cs_mt55', 'MT-55A', 'CS', 'cw', 'LOG', 45, avlb({ armor: [9, 3, 2, 1], speed: 50 }));
H('c_eg_mtu', 'MTU-55 (Egypt)', 'EG', 'cw', 'LOG', 40, avlb({ armor: [9, 3, 2, 1], speed: 50 }));
H('c_sy_mtu', 'MTU-55 (Syria)', 'SY', 'cw', 'LOG', 40, avlb({ armor: [9, 3, 2, 1], speed: 50 }));
H('c_iq_mtu', 'MTU-55 (Iraq)', 'IQ', 'cw', 'LOG', 40, avlb({ armor: [9, 3, 2, 1], speed: 50 }));
// ---- Cold War fast attack craft: guns, and the first anti-ship missiles (these lock on to boats only)
Object.assign(W, {
  MK34_3IN: { n: '3"/50 Mk 34', k: 'KE', rg: 2600, rh: 3500, ap: 4, he: 1.0, sup: 16, acc: 0.42, mov: 0.25, rt: 2.4, am: 60 },
  OTO76: { n: '76 mm OTO Melara Compact', k: 'KE', rg: 3000, rh: 4000, ap: 4, he: 1.1, sup: 18, acc: 0.48, mov: 0.3, rt: 1.2, am: 80 },
  AK230: { n: 'AK-230 twin 30 mm', k: 'KE', rg: 2000, rh: 3000, ap: 2.5, he: 0.6, sup: 14, acc: 0.4, mov: 0.3, rt: 0.6, am: 200 },
  M2M3: { n: '2M-3M twin 25 mm', k: 'KE', rg: 1600, rh: 2500, ap: 2, he: 0.5, sup: 13, acc: 0.36, mov: 0.3, rt: 0.7, am: 160 },
  AK725: { n: 'AK-725 twin 57 mm', k: 'KE', rg: 2500, rh: 4000, ap: 3, he: 0.9, sup: 16, acc: 0.42, mov: 0.3, rt: 0.9, am: 120 },
  P15: { n: 'P-15 Termit (SS-N-2 Styx)', k: 'HEAT', rg: 9000, mn: 800, ap: 30, he: 6, sup: 40, acc: 0.65, mov: 1, rt: 20, am: 4, ms: 300, ship: true },
  P15U: { n: 'P-15U Termit (SS-N-2B Styx)', k: 'HEAT', rg: 9000, mn: 800, ap: 30, he: 6, sup: 40, acc: 0.72, mov: 1, rt: 18, am: 4, ms: 300, ship: true },
  STD_SSM: { n: 'RIM-66 Standard (Tartar lineage), SSM mode', k: 'HEAT', rg: 9000, mn: 600, ap: 22, he: 4, sup: 40, acc: 0.75, mov: 1, rt: 15, am: 4, ms: 450, ship: true },
  HARPOON: { n: 'RGM-84 Harpoon', k: 'HEAT', rg: 9000, mn: 800, ap: 30, he: 6, sup: 40, acc: 0.8, mov: 1, rt: 12, am: 8, ms: 280, ship: true },
  EXOCET: { n: 'MM38 Exocet', k: 'HEAT', rg: 9000, mn: 800, ap: 28, he: 5, sup: 40, acc: 0.8, mov: 1, rt: 12, am: 4, ms: 300, ship: true },
});
// early Cold War (1950-65)
H('e_us_ptf', 'PTF (Nasty class)', 'US', 'ecw', 'NAV', 55, boat({ hp: 6, speed: 75, crew: 19, weapons: [['BOFORS40'], ['OERLIKON2'], ['M2HB']] }));
H('e_us_pcf', 'PCF Swift Boat (Mk I)', 'US', 'ecw', 'NAV', 40, boat({ hp: 5, speed: 52, crew: 6, weapons: [['M2HB'], ['M2HB'], ['M2HB']] }));
H('e_uk_dark', 'Dark-class Fast Patrol Boat', 'UK', 'ecw', 'NAV', 45, boat({ hp: 5, speed: 75, crew: 15, weapons: [['BOFORS40'], ['VICKERS']] }));
H('e_uk_brave', 'Brave-class Fast Patrol Boat', 'UK', 'ecw', 'NAV', 55, boat({ hp: 6, speed: 90, crew: 20, weapons: [['BOFORS40'], ['BOFORS40']] }));
H('e_su_p6', 'Project 183 (P-6) torpedo boat', 'SU', 'ecw', 'NAV', 45, boat({ hp: 6, speed: 80, crew: 14, weapons: [['M2M3'], ['M2M3']] }));
H('e_su_komar', 'Project 183R Komar missile boat', 'SU', 'ecw', 'NAV', 75, boat({ hp: 5, speed: 76, crew: 17, weapons: [['P15', 2], ['M2M3']] }));
H('e_su_osa1', 'Project 205 Osa I missile boat', 'SU', 'ecw', 'NAV', 95, boat({ hp: 9, speed: 70, crew: 30, weapons: [['P15'], ['AK230'], ['AK230']] }));
// late Cold War (1975-89), with boats from the late 60s and early 70s still in service
H('c_us_douglas', 'USS Douglas (PG-100, Asheville class)', 'US', 'cw', 'NAV', 90, boat({ hp: 10, speed: 72, crew: 24, weapons: [['STD_SSM'], ['MK34_3IN'], ['BOFORS40'], ['M2HB']] }));
H('c_us_phm', 'USS Pegasus (PHM-1) hydrofoil', 'US', 'cw', 'NAV', 115, boat({ hp: 10, speed: 88, crew: 21, weapons: [['HARPOON'], ['OTO76']] }));
H('c_su_osa2', 'Project 205U Osa II missile boat', 'SU', 'cw', 'NAV', 100, boat({ hp: 9, speed: 70, crew: 30, weapons: [['P15U'], ['AK230'], ['AK230']] }));
H('c_su_turya', 'Project 206M Turya hydrofoil', 'SU', 'cw', 'NAV', 80, boat({ hp: 8, speed: 74, crew: 30, weapons: [['AK725'], ['M2M3']] }));
H('c_frg_s148', 'Schnellboot Type 148 (Tiger class)', 'FRG', 'cw', 'NAV', 100, boat({ hp: 10, speed: 66, crew: 30, weapons: [['EXOCET'], ['OTO76'], ['BOFORS40']] }));
H('c_fr_comb3', 'La Combattante III', 'FR', 'cw', 'NAV', 105, boat({ hp: 11, speed: 65, crew: 42, weapons: [['EXOCET'], ['OTO76'], ['BOFORS40']] }));
H('c_eg_osa', 'Osa I missile boat (Egyptian Navy)', 'EG', 'cw', 'NAV', 90, boat({ hp: 9, speed: 70, crew: 30, weapons: [['P15'], ['AK230'], ['AK230']] }));
H('c_sy_osa2', 'Osa II missile boat (Syrian Navy)', 'SY', 'cw', 'NAV', 95, boat({ hp: 9, speed: 70, crew: 30, weapons: [['P15U'], ['AK230'], ['AK230']] }));
H('c_iq_osa2', 'Osa II missile boat (Iraqi Navy)', 'IQ', 'cw', 'NAV', 95, boat({ hp: 9, speed: 70, crew: 30, weapons: [['P15U'], ['AK230'], ['AK230']] }));

// crews and river crossing for these units (the Cold War tables in data.js ran before this file)
for (const d of HIST) {
  d.crew = d.type === 'inf' ? 0 : (d.crew || 3);
  d.swim = d.type === 'inf' ? 180 : (d.swim || 0);
  d.amph = d.type !== 'inf' && d.type !== 'boat' && d.swim > 0;
}

'use strict';
// ======================= SUPPLY BOATS (every era) =======================
// A supply boat tops up friendly boats (and anything within 200 m of it on the shore) and refills at a
// coastal depot: one with open water it can reach within ~180 m. Every orbat brings two with its boats.
for (const [key, name, era, cost, o] of [
  ['n_supboat', 'Supply Hoy', 'nap', 18, { speed: 12, hp: 6, supply: 600, crew: 8, weapons: [] }],
  ['m_supboat', 'Steam Supply Tender', 'mid', 22, { speed: 18, hp: 7, supply: 700, crew: 12, weapons: [] }],
  ['c19_supboat', 'Steam Launch (Stores)', 'col', 22, { speed: 20, hp: 5, supply: 600, crew: 8, weapons: [['GATLING']] }],
  ['w1_supboat', 'Motor Lighter (Stores)', 'ww1', 25, { speed: 12, hp: 8, supply: 800, crew: 8, weapons: [['LEWIS']] }],
  ['w2_supboat', 'LCM (Supply)', 'ww2', 30, { speed: 20, hp: 8, supply: 900, crew: 4, weapons: [['M2HB'], ['M2HB']] }],
  ['e_supboat', 'LCU (Supply)', 'ecw', 35, { speed: 18, hp: 10, supply: 1100, crew: 12, weapons: [['M2HB'], ['M2HB']] }],
  ['c_supboat', 'LCU-1600 (Supply)', 'cw', 40, { speed: 20, hp: 10, supply: 1300, crew: 14, weapons: [['M2HB'], ['M2HB']] }],
]) {
  UD(key, name, 'B', 'NAV', cost, Object.assign({ type: 'boat', armor: A0, optics: OP.good, stealth: 0.8, supBoat: true, swim: 0 }, o));
  const d = DEFS[key];
  d.era = era; d.homeSide = d.side; d.buy0 = d.buy; d.amph = false;
  HIST.push(d);
}

// ======================= WARSHIPS (WW1 / WW2) =======================
// Destroyers, light and heavy cruisers stand off in the rear water area (they can only be placed there) and shell
// the battlefield with their main guns as artillery, firing over open sights at anything that comes close.
// A naval gun gives two weapons: indirect fire (ind) at long range, and direct fire at boats and targets in view.
const NG = (key, n, cal, sal, df) => {
  const g = { 102: [12000, 2.2, 30, 3], 120: [13000, 2.5, 32, 3.5], 127: [14000, 2.6, 33, 3.5], 130: [14000, 2.7, 34, 3.5], 140: [16000, 3.0, 38, 4], 150: [18000, 3.3, 41, 4.5], 152: [18000, 3.4, 42, 4.5], 180: [20000, 4.3, 50, 6], 190: [20000, 4.5, 51, 6], 203: [22000, 5.0, 55, 7] }[cal];
  W[key] = { n, k: 'ARTY', ind: 1, rg: g[0], mn: 600, ap: 2, he: g[1], rad: g[2], sup: 50 + cal / 4, rt: 6, sal, si: 0.3, burst: 6, rs: 30, rl: 2, am: 60, disp: 110 };
  W[key + '_D'] = { n: n + ' (direct)', k: 'KE', rg: 4000, ap: g[3], he: g[1] * 0.7, rad: g[2] * 0.6, sup: 40, acc: 0.3, mov: 0.3, rt: 4, sal: Math.min(sal, 3), si: 0.3, am: 60 };
};
NG('N4IN_W1', 'QF 4-inch Mk IV guns', 102, 3); NG('N6IN_W1', 'BL 6-inch Mk XII guns', 152, 4); NG('N75IN', 'BL 7.5-inch Mk VI guns', 190, 4);
NG('N88SK', '8.8 cm SK L/45 guns', 102, 3); NG('N15SK', '15 cm SK L/45 guns', 150, 4); NG('N21SK', '21 cm SK L/45 guns', 203, 4);
NG('N4IN_US', '4-inch/50 guns', 102, 3); NG('N6IN_US', '6-inch/53 guns', 152, 4); NG('N8IN_US1', '8-inch/45 guns', 203, 4);
NG('N100FR', '100 mm mle 1893 guns', 102, 2); NG('N138FR', '138.6 mm mle 1910 guns', 140, 4);
NG('N102RU', '102 mm/60 Obukhov guns', 102, 4); NG('N130RU', '130 mm/55 guns', 130, 4);
NG('N120IT', '120 mm/45 guns', 120, 3); NG('N152IT1', '152 mm/50 guns', 152, 4);
NG('N5IN38', '5-inch/38 guns', 127, 4); NG('N6IN47', '6-inch/47 guns', 152, 6); NG('N8IN55', '8-inch/55 guns', 203, 5);
NG('N47IN', 'QF 4.7-inch Mk XII guns', 120, 4); NG('N6IN_W2', 'BL 6-inch Mk XXIII guns', 152, 6); NG('N8IN_UK', 'BL 8-inch Mk VIII guns', 203, 4);
NG('N127KM', '12.7 cm SK C/34 guns', 127, 4); NG('N15KM', '15 cm SK C/25 guns', 150, 5); NG('N203KM', '20.3 cm SK C/34 guns', 203, 4);
NG('N130SU', '130 mm B-13 guns', 130, 4); NG('N180SU', '180 mm B-1-P guns', 180, 5);
NG('N127JP', '12.7 cm Type 3 guns', 127, 4); NG('N155JP', '15.5 cm 3rd Year Type guns', 152, 5); NG('N203JP', '20 cm 3rd Year Type No.2 guns', 203, 6);
NG('N120IT2', '120 mm/50 guns', 120, 4); NG('N152IT2', '152 mm/55 guns', 152, 5); NG('N203IT', '203 mm/53 guns', 203, 4);
const SHIP = { DD: { hp: 25, armor: [1, 1, 1, 0], speed: 60, crew: 150, stealth: 0.35 }, CL: { hp: 45, armor: [3, 2, 2, 1], speed: 55, crew: 450, stealth: 0.3 }, CA: { hp: 70, armor: [5, 4, 4, 2], speed: 55, crew: 800, stealth: 0.25 } };
const WSH = [];
const ship = (key, name, nation, era, cls, cost, gun, extra) => {
  H(key, name, nation, era, 'NAV', cost, Object.assign({ type: 'boat', optics: OP.good, warship: cls, swim: 0 }, SHIP[cls], { weapons: [[gun], [gun + '_D']].concat(extra || []) }));
  DEFS[key].amph = false; WSH.push(DEFS[key]);
};
// ---- WW1
ship('w1uk_dd', 'R-class destroyer', 'UK', 'ww1', 'DD', 110, 'N4IN_W1', [['POMPOM_W1']]);
ship('w1uk_cl', 'C-class light cruiser (Caledon)', 'UK', 'ww1', 'CL', 190, 'N6IN_W1', [['POMPOM_W1']]);
ship('w1uk_ca', 'Hawkins-class cruiser', 'UK', 'ww1', 'CA', 280, 'N75IN', [['POMPOM_W1']]);
ship('w1de_dd', 'V25-class torpedo boat', 'DE', 'ww1', 'DD', 100, 'N88SK', [['MG08']]);
ship('w1de_cl', 'Königsberg-class light cruiser', 'DE', 'ww1', 'CL', 190, 'N15SK', [['N88SK_D']]);
ship('w1de_ca', 'Roon-class armoured cruiser', 'DE', 'ww1', 'CA', 260, 'N21SK', [['N15SK_D']]);
ship('w1us_dd', 'Wickes-class destroyer', 'US', 'ww1', 'DD', 110, 'N4IN_US', [['M1917MG']]);
ship('w1us_cl', 'Chester-class scout cruiser', 'US', 'ww1', 'CL', 170, 'N6IN_US', [['M1917MG']]);
ship('w1us_ca', 'Pennsylvania-class armoured cruiser', 'US', 'ww1', 'CA', 260, 'N8IN_US1', [['N6IN_US_D']]);
ship('w1fr_dd', 'Bouclier-class destroyer', 'FR', 'ww1', 'DD', 95, 'N100FR', [['HOTCHKISS']]);
ship('w1fr_cl', 'Bisson-class destroyer leader', 'FR', 'ww1', 'CL', 150, 'N138FR', [['HOTCHKISS']]);
ship('w1ru_dd', 'Novik-class destroyer', 'RU', 'ww1', 'DD', 115, 'N102RU', [['MAXIM10']]);
ship('w1ru_cl', 'Svetlana-class cruiser', 'RU', 'ww1', 'CL', 190, 'N130RU', [['MAXIM10']]);
ship('w1it_dd', 'Indomito-class destroyer', 'IT', 'ww1', 'DD', 95, 'N120IT', [['G76D']]);
ship('w1it_cl', 'Quarto-class scout cruiser', 'IT', 'ww1', 'CL', 160, 'N152IT1', [['G76D']]);
// ---- WW2
ship('w2us_dd', 'Fletcher-class destroyer', 'US', 'ww2', 'DD', 140, 'N5IN38', [['BOFORS40'], ['OERLIKON2']]);
ship('w2us_cl', 'Brooklyn-class light cruiser', 'US', 'ww2', 'CL', 230, 'N6IN47', [['N5IN38_D'], ['BOFORS40'], ['OERLIKON2']]);
ship('w2us_ca', 'Baltimore-class heavy cruiser', 'US', 'ww2', 'CA', 320, 'N8IN55', [['N5IN38_D'], ['BOFORS40'], ['BOFORS40'], ['OERLIKON2']]);
ship('w2uk_dd', 'Tribal-class destroyer', 'UK', 'ww2', 'DD', 130, 'N47IN', [['POMPOM'], ['OERLIKON2']]);
ship('w2uk_cl', 'Town-class light cruiser', 'UK', 'ww2', 'CL', 220, 'N6IN_W2', [['POMPOM'], ['OERLIKON2']]);
ship('w2uk_ca', 'County-class heavy cruiser', 'UK', 'ww2', 'CA', 300, 'N8IN_UK', [['POMPOM'], ['OERLIKON2']]);
ship('w2de_dd', 'Zerstörer 1934 (Z1 class)', 'DE', 'ww2', 'DD', 130, 'N127KM', [['FLAK38'], ['FLAK38']]);
ship('w2de_cl', 'Leipzig-class light cruiser', 'DE', 'ww2', 'CL', 210, 'N15KM', [['FLAKV'], ['FLAK38']]);
ship('w2de_ca', 'Admiral Hipper-class heavy cruiser', 'DE', 'ww2', 'CA', 310, 'N203KM', [['FLAKV'], ['FLAKV'], ['FLAK38']]);
ship('w2su_dd', 'Type 7 (Gnevny-class) destroyer', 'SU', 'ww2', 'DD', 120, 'N130SU', [['K61'], ['DSHK']]);
ship('w2su_cl', 'Kirov-class cruiser', 'SU', 'ww2', 'CL', 250, 'N180SU', [['K61'], ['K61'], ['DSHK']]);
ship('w2jp_dd', 'Fubuki-class destroyer', 'JP', 'ww2', 'DD', 125, 'N127JP', [['T96_25']]);
ship('w2jp_cl', 'Agano-class light cruiser', 'JP', 'ww2', 'CL', 210, 'N155JP', [['T96_25']]);
ship('w2jp_ca', 'Takao-class heavy cruiser', 'JP', 'ww2', 'CA', 320, 'N203JP', [['N127JP_D'], ['T96_25'], ['T96_25']]);
ship('w2it_dd', 'Soldati-class destroyer', 'IT', 'ww2', 'DD', 120, 'N120IT2', [['BREDA20']]);
ship('w2it_cl', 'Duca degli Abruzzi-class light cruiser', 'IT', 'ww2', 'CL', 210, 'N152IT2', [['BREDA20'], ['BREDA20']]);
ship('w2it_ca', 'Zara-class heavy cruiser', 'IT', 'ww2', 'CA', 300, 'N203IT', [['BREDA20'], ['BREDA20']]);
// light AA that some ships carry and the land orbats don't define
if (!W.POMPOM_W1) W.POMPOM_W1 = { n: 'QF 2-pdr pom-pom (Mk II)', k: 'KE', rg: 1500, rh: 2000, ap: 1, he: 0.5, sup: 12, acc: 0.25, mov: 0.3, rt: 1.2, am: 150 };
if (!W.POMPOM) W.POMPOM = { n: 'QF 2-pdr pom-pom (octuple)', k: 'KE', rg: 1600, rh: 2600, ap: 1, he: 0.7, sup: 15, acc: 0.3, mov: 0.3, rt: 0.8, am: 400 };
if (!W.T96_25) W.T96_25 = { n: '25 mm Type 96 (triple)', k: 'KE', rg: 1500, rh: 2200, ap: 1, he: 0.55, sup: 13, acc: 0.3, mov: 0.3, rt: 0.9, am: 300 };
for (const d of WSH) for (const s of d.weapons) if (!W[s[0]]) console.error('warship weapon missing', d.key, s[0]);

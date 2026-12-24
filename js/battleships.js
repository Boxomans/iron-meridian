'use strict';
// ---------- capital ships of both world wars ----------
// Battleships, battlecruisers and big armoured cruisers of Japan, the United States, Britain, Russia, France, Brazil and
// Argentina, with the cruisers and destroyers those navies were still missing to screen them, and Japanese and British
// carriers. The capital ships come in battle fleet orbats of their own; the cruiser and destroyer forces stay as they were.
SHIP.BB = { hp: 150, armor: [9, 9, 8, 4], speed: 39, crew: 1000, stealth: 0.15 };
SHIP.BC = { hp: 130, armor: [7, 7, 6, 3], speed: 50, crew: 1000, stealth: 0.15 };
// a big gun from its real calibre (mm), shell weight (kg), barrels and range (m). Blast and penetration grow with the
// shell; `big` shells burst inside armour they get through. They plunge at long range, onto the deck.
const BG = (key, n, cal, kg, sal, rg) => {
  const he = +(5 * Math.pow(kg / 118, 0.385)).toFixed(1), rad = Math.round(55 * Math.pow(kg / 118, 0.284)), ap = +(1.15 * Math.pow(kg, 0.375)).toFixed(1);
  W[key] = { n, k: 'ARTY', ind: 1, big: true, rg, mn: 1500, ap: +(ap * 0.62).toFixed(1), he, rad, sup: Math.min(150, 50 + cal / 4), rt: 35, sal, si: 0.12, burst: 6, rs: 60, rl: 4, am: sal * 10, disp: 450 }; // (the spread halves as the fall of shot is corrected)
  W[key + '_D'] = { n: n + ' (direct)', k: 'KE', big: true, rg: 8000, ap, he: +(he * 0.7).toFixed(1), rad: Math.round(rad * 0.6), sup: 60, acc: 0.2, mov: 0.6, rt: 30, sal: Math.min(sal, 4), si: 0.3, am: sal * 6 };
};
// ---- 1914–18: ranges as built, at the low elevations of the day
BG('B12W_US', '12-inch/50 Mk 7 guns', 305, 394, 12, 21900); BG('B14_45US', '14-inch/45 guns', 356, 635, 10, 21000);
BG('B12_UK', 'BL 12-inch Mk X guns', 305, 386, 10, 17200); BG('B135_UK', 'BL 13.5-inch Mk V guns', 343, 635, 10, 21700); BG('B135_LION', 'BL 13.5-inch Mk V guns', 343, 567, 8, 21700); BG('B15_W1', 'BL 15-inch Mk I guns', 381, 879, 8, 21700);
BG('B14_KONGO', '14-inch 41st Year Type guns', 356, 635, 8, 25000); BG('B14_FUSO', '14-inch 41st Year Type guns', 356, 635, 12, 25000); BG('B12_KAWA', '12-inch 41st Year Type guns', 305, 386, 12, 20000);
BG('B12_RU', '305 mm/52 Obukhov guns', 305, 471, 12, 23200); BG('B12_RU40', '305 mm/40 Obukhov guns', 305, 332, 4, 18000); BG('B10_RU', '254 mm/50 Vickers guns', 254, 225, 4, 18500);
BG('B305_FR', '305 mm mle 1910 guns', 305, 432, 12, 14500); BG('B340_FR', '340 mm mle 1912 guns', 340, 555, 10, 14500); BG('B305_DANT', '305 mm mle 1906 guns', 305, 440, 4, 14500);
BG('B12_BR', '12-inch/45 Armstrong guns', 305, 386, 12, 17200); BG('B12_AR', '12-inch/50 Bethlehem guns', 305, 395, 12, 20000);
// ---- 1939–45: real ranges times 0.8, in scale with the 8-inch cruisers
BG('B16_50', '16-inch/50 Mk 7 guns', 406, 1225, 9, 31000); BG('B16_45', '16-inch/45 Mk 6 guns', 406, 1225, 9, 27000); BG('B14_50', '14-inch/50 guns', 356, 680, 12, 26500); BG('B12_50', '12-inch/50 Mk 8 guns', 305, 517, 9, 28000);
BG('B14_KGV', 'BL 14-inch Mk VII guns', 356, 721, 10, 28000); BG('B16_NEL', 'BL 16-inch Mk I guns', 406, 929, 9, 29000); BG('B15_W2', 'BL 15-inch Mk I guns', 381, 879, 8, 24500); BG('B15_REN', 'BL 15-inch Mk I guns', 381, 879, 6, 24500);
BG('B46', '46 cm Type 94 guns', 460, 1460, 9, 33500); BG('B41', '41 cm 3rd Year Type guns', 410, 1020, 8, 30500); BG('B36_8', '36 cm 41st Year Type guns', 356, 673, 8, 28000); BG('B36_12', '36 cm 41st Year Type guns', 356, 673, 12, 28000);
BG('B380_FR', '380 mm mle 1935 guns', 380, 884, 8, 33000); BG('B330_FR', '330 mm mle 1931 guns', 330, 560, 8, 33000); BG('B340_FR2', '340 mm mle 1912 guns', 340, 575, 10, 21300);
BG('B12_SU', '305 mm/52 guns (modernised)', 305, 471, 12, 23500); BG('B12_BR2', '12-inch/45 Armstrong guns', 305, 386, 12, 20500); BG('B12_AR2', '12-inch/50 Bethlehem guns', 305, 395, 12, 21500);
// ---- smaller guns for the new cruisers, destroyers and secondary batteries
NG('N12JP1', '12 cm 3rd Year Type gun', 120, 1); NG('N15JP1', '15 cm 41st Year Type guns', 152, 4); NG('N127T89', '12.7 cm Type 89 guns', 127, 4);
NG('N138FR2', '138.6 mm mle 1929 guns', 140, 5); NG('N152FR', '152 mm mle 1930 guns', 152, 5); NG('N203FR', '203 mm mle 1924 guns', 203, 4); NG('N194FR', '194 mm mle 1902 guns', 190, 7);
NG('N4BR', '4-inch Armstrong guns', 102, 2); NG('N47BR', '4.7-inch Armstrong guns', 120, 5);
NG('N4AR', '4-inch/50 guns', 102, 4); NG('N47AR', '4.7-inch/45 guns', 120, 3); NG('N6AR', '6-inch/50 Mk W guns', 152, 5); NG('N75AR', '7.5-inch/52 guns', 190, 4);
NG('N525', 'QF 5.25-inch Mk I guns', 127, 4); NG('N45UK', 'QF 4.5-inch Mk III guns', 120, 4);

const CAPS = {}; // battle fleet id -> its capital ships
const cap = (fleet, key, name, nation, era, cls, cost, gun, o, extra) => {
  ship(key, name, nation, era, cls, cost, gun, extra);
  Object.assign(DEFS[key], { capital: true, cvg: true }, o); // (cvg: not in the plain surface task force)
  (CAPS[fleet] = CAPS[fleet] || []).push([key, 1]);
};
// ================= 1914–18 =================
cap('ww1-US', 'w1us_bb_ny', 'New York-class battleship', 'US', 'ww1', 'BB', 430, 'B14_45US', { hp: 160, armor: [11, 11, 9, 4], crew: 1040 }, [['N4IN_US_D'], ['M1917MG']]);
cap('ww1-US', 'w1us_bb_wy', 'Wyoming-class battleship', 'US', 'ww1', 'BB', 390, 'B12W_US', { hp: 150, armor: [10, 10, 8, 4], crew: 1060 }, [['N4IN_US_D'], ['M1917MG']]);
cap('ww1-US', 'w1us_bb_nv', 'Nevada-class battleship', 'US', 'ww1', 'BB', 450, 'B14_45US', { hp: 165, armor: [12, 12, 10, 5], crew: 860 }, [['N4IN_US_D'], ['M1917MG']]);
cap('ww1-UK', 'w1uk_bb_qe', 'Queen Elizabeth-class battleship', 'UK', 'ww1', 'BB', 480, 'B15_W1', { hp: 170, armor: [12, 12, 10, 4], speed: 44, crew: 950 }, [['N6IN_W1_D'], ['POMPOM_W1']]);
cap('ww1-UK', 'w1uk_bb_id', 'Iron Duke-class battleship', 'UK', 'ww1', 'BB', 410, 'B135_UK', { hp: 155, armor: [11, 11, 9, 4], crew: 1000 }, [['N6IN_W1_D'], ['POMPOM_W1']]);
cap('ww1-UK', 'w1uk_bc_lion', 'Lion-class battlecruiser', 'UK', 'ww1', 'BC', 380, 'B135_LION', { hp: 125, armor: [8, 8, 6, 2], crew: 1090 }, [['N4IN_W1_D'], ['POMPOM_W1']]);
cap('ww1-UK', 'w1uk_bb_dn', 'HMS Dreadnought', 'UK', 'ww1', 'BB', 340, 'B12_UK', { hp: 135, armor: [10, 10, 8, 3], crew: 770 }, [['POMPOM_W1']]);
cap('ww1-JP', 'w1jp_bb_fuso', 'Fusō-class battleship', 'JP', 'ww1', 'BB', 450, 'B14_FUSO', { hp: 165, armor: [11, 11, 9, 4], speed: 42, crew: 1190 }, [['N15JP1_D']]);
cap('ww1-JP', 'w1jp_bc_kongo', 'Kongō-class battlecruiser', 'JP', 'ww1', 'BC', 410, 'B14_KONGO', { hp: 135, armor: [8, 8, 7, 3], crew: 1190 }, [['N15JP1_D']]);
cap('ww1-JP', 'w1jp_bb_kawa', 'Kawachi-class battleship', 'JP', 'ww1', 'BB', 360, 'B12_KAWA', { hp: 140, armor: [10, 10, 8, 3], crew: 1000 }, [['N15JP1_D']]);
cap('ww1-RU', 'w1ru_bb_gang', 'Gangut-class battleship', 'RU', 'ww1', 'BB', 390, 'B12_RU', { hp: 145, armor: [9, 9, 8, 3], speed: 44, crew: 1150 }, [['N130RU_D'], ['MAXIM10']]);
cap('ww1-RU', 'w1ru_bb_maria', 'Imperatritsa Mariya-class battleship', 'RU', 'ww1', 'BB', 395, 'B12_RU', { hp: 145, armor: [10, 10, 8, 3], crew: 1220 }, [['N130RU_D'], ['MAXIM10']]);
cap('ww1-RU', 'w1ru_bb_andrei', 'Andrei Pervozvanny-class battleship', 'RU', 'ww1', 'BB', 290, 'B12_RU40', { hp: 115, armor: [8, 8, 7, 3], speed: 33, crew: 950 }, [['N130RU_D'], ['MAXIM10']]);
cap('ww1-RU', 'w1ru_ca_rurik', 'Armoured cruiser Rurik', 'RU', 'ww1', 'CA', 280, 'B10_RU', { hp: 85, armor: [6, 6, 5, 2], speed: 39, crew: 900 }, [['MAXIM10']]);
cap('ww1-FR', 'w1fr_bb_bret', 'Bretagne-class battleship', 'FR', 'ww1', 'BB', 400, 'B340_FR', { hp: 150, armor: [10, 10, 8, 3], speed: 37, crew: 1130 }, [['N138FR_D'], ['HOTCHKISS']]);
cap('ww1-FR', 'w1fr_bb_courb', 'Courbet-class battleship', 'FR', 'ww1', 'BB', 370, 'B305_FR', { hp: 145, armor: [10, 10, 8, 3], crew: 1110 }, [['N138FR_D'], ['HOTCHKISS']]);
cap('ww1-FR', 'w1fr_bb_dant', 'Danton-class battleship', 'FR', 'ww1', 'BB', 300, 'B305_DANT', { hp: 120, armor: [9, 9, 7, 3], speed: 36, crew: 680 }, [['HOTCHKISS']]);
cap('ww1-FR', 'w1fr_ca_quinet', 'Edgar Quinet-class armoured cruiser', 'FR', 'ww1', 'CA', 260, 'N194FR', { hp: 80, armor: [6, 6, 5, 2], speed: 43, crew: 860 }, [['HOTCHKISS']]);
cap('ww1-BR', 'w1br_bb_minas', 'Minas Geraes-class battleship', 'BR', 'ww1', 'BB', 360, 'B12_BR', { hp: 140, armor: [9, 9, 8, 3], crew: 900 }, [['N47BR_D'], ['HOTCHKISS']]);
cap('ww1-AR', 'w1ar_bb_riva', 'Rivadavia-class battleship', 'AR', 'ww1', 'BB', 400, 'B12_AR', { hp: 155, armor: [11, 11, 9, 4], speed: 42, crew: 1130 }, [['N6AR_D'], ['HOTCHKISS']]);
// their screens, for the navies that had none in the game
ship('w1jp_dd', 'Kaba-class destroyer', 'JP', 'ww1', 'DD', 95, 'N12JP1');
ship('w1jp_cl', 'Chikuma-class cruiser', 'JP', 'ww1', 'CL', 180, 'N15JP1');
ship('w1br_dd', 'Pará-class destroyer', 'BR', 'ww1', 'DD', 90, 'N4BR', [['HOTCHKISS']]);
ship('w1br_cl', 'Bahia-class scout cruiser', 'BR', 'ww1', 'CL', 155, 'N47BR', [['HOTCHKISS']]);
ship('w1ar_dd', 'La Plata-class destroyer', 'AR', 'ww1', 'DD', 95, 'N4AR', [['HOTCHKISS']]);

// ================= 1939–45 =================
cap('ww2-US', 'w2us_bb_iowa', 'Iowa-class battleship', 'US', 'ww2', 'BB', 620, 'B16_50', { hp: 215, armor: [14, 14, 12, 7], speed: 61, crew: 2700 }, [['N5IN38_D'], ['BOFORS40'], ['BOFORS40'], ['BOFORS40'], ['OERLIKON2'], ['OERLIKON2']]);
cap('ww2-US', 'w2us_bb_sd', 'South Dakota-class battleship', 'US', 'ww2', 'BB', 560, 'B16_45', { hp: 195, armor: [14, 14, 12, 7], speed: 50, crew: 2300 }, [['N5IN38_D'], ['BOFORS40'], ['BOFORS40'], ['OERLIKON2']]);
cap('ww2-US', 'w2us_bb_tenn', 'Tennessee-class battleship (rebuilt)', 'US', 'ww2', 'BB', 500, 'B14_50', { hp: 185, armor: [13, 13, 11, 6], speed: 38, crew: 2240 }, [['N5IN38_D'], ['BOFORS40'], ['BOFORS40'], ['OERLIKON2']]);
cap('ww2-US', 'w2us_cb', 'Alaska-class large cruiser', 'US', 'ww2', 'BC', 460, 'B12_50', { hp: 140, armor: [9, 9, 7, 5], speed: 61, crew: 1520 }, [['N5IN38_D'], ['BOFORS40'], ['BOFORS40'], ['OERLIKON2']]);
cap('ww2-UK', 'w2uk_bb_kgv', 'King George V-class battleship', 'UK', 'ww2', 'BB', 530, 'B14_KGV', { hp: 185, armor: [14, 14, 12, 7], speed: 52, crew: 1420 }, [['N525_D'], ['POMPOM'], ['POMPOM'], ['OERLIKON2']]);
cap('ww2-UK', 'w2uk_bb_nel', 'Nelson-class battleship', 'UK', 'ww2', 'BB', 520, 'B16_NEL', { hp: 180, armor: [13, 13, 11, 7], speed: 43, crew: 1360 }, [['N6IN_W2_D'], ['POMPOM'], ['OERLIKON2']]);
cap('ww2-UK', 'w2uk_bb_qe', 'Queen Elizabeth-class battleship (rebuilt)', 'UK', 'ww2', 'BB', 490, 'B15_W2', { hp: 180, armor: [12, 12, 10, 6], speed: 43, crew: 1200 }, [['N45UK_D'], ['POMPOM'], ['POMPOM'], ['OERLIKON2']]);
cap('ww2-UK', 'w2uk_bc_ren', 'Renown-class battlecruiser', 'UK', 'ww2', 'BC', 440, 'B15_REN', { hp: 145, armor: [9, 9, 8, 5], speed: 56, crew: 1200 }, [['N45UK_D'], ['POMPOM'], ['OERLIKON2']]);
cap('ww2-JP', 'w2jp_bb_yam', 'Yamato-class battleship', 'JP', 'ww2', 'BB', 680, 'B46', { hp: 250, armor: [17, 17, 14, 9], speed: 50, crew: 2770 }, [['N155JP_D'], ['N127T89_D'], ['T96_25'], ['T96_25'], ['T96_25']]);
cap('ww2-JP', 'w2jp_bb_nag', 'Nagato-class battleship', 'JP', 'ww2', 'BB', 530, 'B41', { hp: 185, armor: [12, 12, 10, 6], speed: 46, crew: 1370 }, [['N127T89_D'], ['T96_25'], ['T96_25']]);
cap('ww2-JP', 'w2jp_bb_fuso', 'Fusō-class battleship (rebuilt)', 'JP', 'ww2', 'BB', 480, 'B36_12', { hp: 175, armor: [11, 11, 9, 5], speed: 46, crew: 1400 }, [['N127T89_D'], ['T96_25'], ['T96_25']]);
cap('ww2-JP', 'w2jp_bb_kon', 'Kongō-class fast battleship', 'JP', 'ww2', 'BC', 460, 'B36_8', { hp: 155, armor: [8, 8, 7, 5], speed: 56, crew: 1360 }, [['N127T89_D'], ['T96_25'], ['T96_25']]);
cap('ww2-SU', 'w2su_bb_gang', 'Gangut-class battleship (Marat)', 'SU', 'ww2', 'BB', 420, 'B12_SU', { hp: 150, armor: [9, 9, 8, 4], speed: 42, crew: 1290 }, [['N130SU_D'], ['K61'], ['DSHK']]);
cap('ww2-FR', 'w2fr_bb_rich', 'Richelieu-class battleship', 'FR', 'ww2', 'BB', 570, 'B380_FR', { hp: 195, armor: [13, 13, 12, 7], speed: 59, crew: 1570 }, [['N152FR_D'], ['HOTCHKISS'], ['HOTCHKISS']]);
cap('ww2-FR', 'w2fr_bb_dunk', 'Dunkerque-class battleship', 'FR', 'ww2', 'BC', 460, 'B330_FR', { hp: 150, armor: [9, 9, 8, 6], speed: 55, crew: 1380 }, [['N138FR2_D'], ['HOTCHKISS'], ['HOTCHKISS']]);
cap('ww2-FR', 'w2fr_bb_bret', 'Bretagne-class battleship (modernised)', 'FR', 'ww2', 'BB', 420, 'B340_FR2', { hp: 155, armor: [10, 10, 8, 4], speed: 39, crew: 1130 }, [['N138FR2_D'], ['HOTCHKISS']]);
cap('ww2-BR', 'w2br_bb_minas', 'Minas Geraes-class battleship (modernised)', 'BR', 'ww2', 'BB', 390, 'B12_BR2', { hp: 145, armor: [9, 9, 8, 3], speed: 39, crew: 1110 }, [['N47BR_D'], ['OERLIKON2']]);
cap('ww2-AR', 'w2ar_bb_riva', 'Rivadavia-class battleship (modernised)', 'AR', 'ww2', 'BB', 420, 'B12_AR2', { hp: 160, armor: [11, 11, 9, 4], speed: 42, crew: 1220 }, [['N6AR_D'], ['BOFORS40']]);
ship('w2fr_dd', 'Le Fantasque-class destroyer', 'FR', 'ww2', 'DD', 145, 'N138FR2', [['HOTCHKISS'], ['HOTCHKISS']]);
ship('w2fr_cl', 'La Galissonnière-class light cruiser', 'FR', 'ww2', 'CL', 215, 'N152FR', [['HOTCHKISS'], ['HOTCHKISS']]);
ship('w2fr_ca', 'Heavy cruiser Algérie', 'FR', 'ww2', 'CA', 310, 'N203FR', [['HOTCHKISS'], ['HOTCHKISS']]);
ship('w2br_dd', 'Marcílio Dias-class destroyer', 'BR', 'ww2', 'DD', 130, 'N5IN38', [['OERLIKON2']]);
ship('w2br_cl', 'Bahia-class cruiser (modernised)', 'BR', 'ww2', 'CL', 160, 'N47BR', [['OERLIKON2']]);
ship('w2ar_dd', 'Buenos Aires-class destroyer', 'AR', 'ww2', 'DD', 120, 'N47AR', [['VICKERS']]);
ship('w2ar_cl', 'Light cruiser La Argentina', 'AR', 'ww2', 'CL', 215, 'N6AR', [['BOFORS40']]);
ship('w2ar_ca', 'Veinticinco de Mayo-class heavy cruiser', 'AR', 'ww2', 'CA', 270, 'N75AR', [['BOFORS40']]);

// ================= carriers: Shōkaku and Illustrious, with their air groups =================
const carrierOf = (key, name, nation, cost, weapons, o) => { carrier(key, name, 'ww2', cost, weapons); const side = NATION[nation].home; Object.assign(DEFS[key], { nation, side, homeSide: side, capital: true }, o); };
carrierOf('w2jp_cv', 'Shōkaku-class aircraft carrier', 'JP', 420, [['N127T89'], ['N127T89_D'], ['T96_25'], ['T96_25'], ['T96_25']], { hp: 130, speed: 63, crew: 1660 });
carrierOf('w2uk_cv', 'Illustrious-class aircraft carrier', 'UK', 420, [['N45UK'], ['N45UK_D'], ['POMPOM'], ['POMPOM'], ['OERLIKON2']], { hp: 145, armor: [5, 5, 4, 5], speed: 56, crew: 1700 });
HA2('w2jp_a6m2', 'A6M2 Zero (Model 21)', 'JP', 'ww2', 'AIR', 65, fb({ speed: 530, hp: 1.8, turn: 0.9, weapons: [['ZERO_GUNS'], ['JP60']] }));
HA2('w2jp_d3a1', 'D3A1 "Val"', 'JP', 'ww2', 'AIR', 55, two('bomber', { speed: 390, hp: 3, turn: 0.75, alt: 700, fuel: 2100, weapons: [['JP250'], ['T97_2'], ['T92']] }));
HA2('w2jp_b5n2', 'B5N2 "Kate"', 'JP', 'ww2', 'AIR', 60, plane('bomber', { speed: 380, hp: 3, crew: 3, turn: 0.55, alt: 500, fuel: 2400, weapons: [['JP250'], ['T92']] }));
HA2('w2uk_seafire', 'Seafire F Mk III', 'UK', 'ww2', 'AIR', 80, fb({ speed: 560, turn: 0.8, fuel: 1500, weapons: [['SPIT_GUNS'], ['MC500']] }));
HA2('w2uk_corsair', 'Corsair Mk II', 'UK', 'ww2', 'AIR', 90, fb({ speed: 650, hp: 3.5, turn: 0.6, weapons: [['M2_6'], ['ANM64']] }));
HA2('w2uk_avenger', 'Avenger Mk II', 'UK', 'ww2', 'AIR', 90, plane('bomber', { speed: 440, hp: 5, crew: 3, turn: 0.45, alt: 400, fuel: 2100, weapons: [['M2_NOSE'], ['ANM64'], ['M2_TUR']] }));
for (const k of ['w2jp_a6m2', 'w2jp_d3a1', 'w2jp_b5n2']) navy(k, 'cvg-ww2-JP');
for (const k of ['w2uk_seafire', 'w2uk_corsair', 'w2uk_avenger']) navy(k, 'cvg-ww2-UK');
ORB.CVG.push(
  ['cvg-ww2-JP', 'ww2', 1942, 'Carrier Division One (Santa Cruz, 1942)', 'A Shōkaku-class carrier with Zero fighters, Val dive bombers and Kate bombers, screened by Fubuki destroyers and a Takao heavy cruiser.',
    [['w2jp_cv', 1], ['w2jp_dd', 3], ['w2jp_ca', 1]]],
  ['cvg-ww2-UK', 'ww2', 1945, 'British Pacific Fleet, 1st Carrier Squadron (Okinawa, 1945)', 'An Illustrious-class armoured carrier with Seafires, Corsairs and Avengers, screened by destroyers and a Town-class cruiser.',
    [['w2uk_cv', 1], ['w2uk_dd', 3], ['w2uk_cl', 1]]]);

// ================= the battle fleets =================
// [year, name, description, its screen]
ORB.FLEETS = {
  'ww1-US': [1918, 'US Battleship Force (European waters, 1918)', 'The American dreadnoughts sent to back the Grand Fleet at Scapa Flow and to guard the convoys from Bantry Bay.', 'w1us_dd:4 w1us_cl:1'],
  'ww1-UK': [1916, 'Grand Fleet (Scapa Flow, 1916)', 'The largest battle fleet of the war: fast 15-inch Queen Elizabeths, Iron Dukes, Beatty\'s battlecruisers, and the ship that started it all.', 'w1uk_dd:6 w1uk_cl:2'],
  'ww1-JP': [1917, 'Imperial Japanese Navy Battle Fleet (1917)', 'The 14-inch Fusōs and Kongōs, among the most powerful ships afloat, with the older Kawachis.', 'w1jp_dd:4 w1jp_cl:2'],
  'ww1-RU': [1916, 'Russian Battle Fleet (Baltic and Black Sea, 1916)', 'Four triple turrets to a ship: the Ganguts of the Baltic and the Imperatritsa Mariyas of the Black Sea, with an older battleship and the cruiser Rurik.', 'w1ru_dd:4 w1ru_cl:1'],
  'ww1-FR': [1917, '1re Armée navale (Corfu, 1917)', 'The French battle fleet that kept the Austro-Hungarian navy shut in the Adriatic.', 'w1fr_dd:4 w1fr_cl:2'],
  'ww1-BR': [1917, 'Brazilian Battle Fleet (Rio de Janeiro, 1917)', 'The Minas Geraes class, the ships that set off the South American dreadnought race.', 'w1br_dd:4 w1br_cl:2'],
  'ww1-AR': [1917, 'Argentine Battle Fleet (Puerto Belgrano, 1917)', 'The American-built Rivadavias, Argentina\'s answer to Brazil. Argentina stayed neutral.', 'w1ar_dd:4'],
  'ww2-US': [1945, 'US Pacific Fleet Battle Line (1945)', 'Iowas and South Dakotas from the fast carrier screens, the rebuilt Tennessees that shelled the landing beaches, and the large cruiser Alaska.', 'w2us_dd:6 w2us_cl:2 w2us_ca:1'],
  'ww2-UK': [1941, 'Royal Navy Battle Fleet (1941)', 'The King George Vs and Nelsons that sank the Bismarck, the rebuilt Queen Elizabeths and the battlecruiser Renown.', 'w2uk_dd:6 w2uk_cl:2 w2uk_ca:1'],
  'ww2-JP': [1944, 'First Striking Force (Leyte Gulf, 1944)', 'The last sortie of the Japanese battle line: Yamato with her 46 cm guns, Nagato, the fast Kongōs, and the Fusōs of Surigao Strait.', 'w2jp_dd:6 w2jp_cl:1 w2jp_ca:2'],
  'ww2-SU': [1941, 'Baltic Fleet Battleships (Leningrad, 1941)', 'The old Ganguts, whose 12-inch guns helped hold the line at Leningrad.', 'w2su_dd:4 w2su_cl:1'],
  'ww2-FR': [1940, 'Marine nationale Battle Fleet (1940)', 'The new Richelieu, the fast Dunkerques built to hunt pocket battleships, and the old Bretagnes.', 'w2fr_dd:4 w2fr_cl:2 w2fr_ca:1'],
  'ww2-BR': [1943, 'Brazilian Fleet (Salvador, 1943)', 'The modernised Minas Geraes class guarding Brazilian ports, with cruisers and destroyers from the convoy routes.', 'w2br_dd:3 w2br_cl:2'],
  'ww2-AR': [1943, 'Argentine Sea Fleet (Puerto Belgrano, 1943)', 'The modernised Rivadavias with Italian-built heavy cruisers and La Argentina.', 'w2ar_dd:4 w2ar_cl:1 w2ar_ca:2'],
};
Object.assign(ORB.NAV_META, {
  'navy-ww1-JP': [1917, 'Second Special Squadron (Malta, 1917)', 'Japanese destroyers with a cruiser, escorting Allied troopships across the Mediterranean.'],
  'navy-ww1-BR': [1918, 'Brazilian Naval Division (DNOG, 1918)', 'Cruisers and destroyers sent to patrol off West Africa.'],
  'navy-ww1-AR': [1917, 'Argentine Destroyer Flotilla (Puerto Belgrano, 1917)', 'American- and German-built destroyers on neutrality patrol.'],
  'navy-ww2-AR': [1943, 'Argentine Cruiser and Destroyer Force (1943)', 'Buenos Aires destroyers with La Argentina and the Veinticinco de Mayo cruisers.'],
  'navy-ww2-FR': [1940, 'French Cruiser and Destroyer Force (Mediterranean, 1940)', 'The very fast Le Fantasques with Galissonnière cruisers and the Algérie.'],
  'navy-ww2-BR': [1943, 'Brazilian Convoy Escort Force (South Atlantic, 1943)', 'Marcílio Dias destroyers and the old Bahia cruisers on convoy duty.'],
});
{
  const support = ORB.support;
  ORB.support = function () {
    if (ORB._sup) return ORB._sup;
    const out = support.call(this);
    for (const k in ORB.FLEETS) {
      const [era, nation] = k.split('-'), [year, name, desc, screen] = ORB.FLEETS[k];
      out.push({ id: 'fleet-' + k, kind: 'navy', name, nation, era, year, builtin: true,
        desc: `${desc} ${CAPS[k].map(([d]) => DEFS[d].name).join(', ')}, with their screen and supply craft. Placed in the rear water area only, so on dry maps it goes unused.`,
        units: CAPS[k].concat(screen.split(' ').map(s => { const [d, n] = s.split(':'); return [d, +n]; }), HIST.filter(d => d.supBoat && d.era === era).map(d => [d.key, 2])) });
    }
    return out;
  };
}

// ================= ships are long: hits land anywhere along the hull =================
// A warship is 80 to 260 m long, not a point: how near a shell or bomb burst is measured to her hull (def.hull = [length, beam])
{
  const H0 = { DD: [105, 10], DDG: [130, 14], FF: [95, 11], FFG: [130, 14], CL: [165, 17], CA: [195, 20], BC: [225, 30], BB: [200, 31], CV: [260, 32] };
  for (const d of HIST) if (d.warship) d.hull = H0[d.warship] || H0.DD;
  Object.assign(DEFS.w2jp_bb_yam, { hull: [263, 39] }); Object.assign(DEFS.w2us_bb_iowa, { hull: [270, 33] });
  for (const k in DEFS) if (DEFS[k].warship) for (const s of DEFS[k].weapons) if (!W[s[0]]) console.error('warship weapon missing', k, s[0]);
}
G.hullDist = function (u, x, y) {
  const h = u.heading || 0, dx = x - u.x, dy = y - u.y, al = Math.abs(dx * Math.cos(h) + dy * Math.sin(h)), ac = Math.abs(dy * Math.cos(h) - dx * Math.sin(h));
  return Math.hypot(Math.max(0, al - u.def.hull[0] / 2), Math.max(0, ac - u.def.hull[1] / 2));
};

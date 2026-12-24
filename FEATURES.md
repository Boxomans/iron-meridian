# Iron Meridian — Feature List

Iron Meridian is a top-down real-time tactics game about combined-arms battles. It spans warfare from the Napoleonic wars to the late Cold War. You buy forces from historical orders of battle and deploy them on a generated battlefield, then fight for objectives. Throughout, you have to manage what is really hard in war: seeing the enemy, keeping units supplied, coordinating artillery and air power, and getting across ground that doesn't want to be crossed.

This document describes what the game simulates and how deeply. It also says plainly what it leaves out.

---

## Contents

1. [Eras and nations](#1-eras-and-nations)
2. [The world and the battlefield](#2-the-world-and-the-battlefield)
3. [Objectives and victory](#3-objectives-and-victory)
4. [Orders of battle and buying forces](#4-orders-of-battle-and-buying-forces)
5. [Seeing and being seen](#5-seeing-and-being-seen)
6. [Direct fire, armour and damage](#6-direct-fire-armour-and-damage)
7. [Suppression, morale and shock](#7-suppression-morale-and-shock)
8. [Movement, terrain and pathfinding](#8-movement-terrain-and-pathfinding)
9. [Rivers, bridges and engineers](#9-rivers-bridges-and-engineers)
10. [Artillery and smoke](#10-artillery-and-smoke)
11. [Logistics: supply, depots, trucks and fuel](#11-logistics-supply-depots-trucks-and-fuel)
12. [The air war](#12-the-air-war)
13. [Air defence, radar and electronic warfare](#13-air-defence-radar-and-electronic-warfare)
14. [The naval war](#14-the-naval-war)
15. [The computer opponent](#15-the-computer-opponent)
16. [Commanding your forces: orders and formations](#16-commanding-your-forces-orders-and-formations)
17. [Information and tools](#17-information-and-tools)
18. [Interface, controls and settings](#18-interface-controls-and-settings)
19. [What is not simulated](#19-what-is-not-simulated)
20. [Design principles](#20-design-principles)

---

## 1. Eras and nations

Seven eras, each with period weapons, vehicles, aircraft and ships:

| Era | Span | Character |
|---|---|---|
| Napoleonic | c. 1800–1815 | Line infantry, cavalry charges, round shot and canister |
| Mid-century | c. 1850s–60s | Rifled muskets, early rifled artillery |
| Colonial | late 19th century | Breech-loaders and machine guns against irregular armies |
| World War I | 1914–1918 | Trench-era infantry, the first tanks, field and heavy guns, early aircraft |
| World War II | 1939–1945 | Mechanised combined arms, tactical air power, radar, carriers |
| Early Cold War | 1950–1965 | Korea, Suez and the early Vietnam era: early jets, the first guided missiles and SAMs |
| Late Cold War | 1975–1989 | ATGMs, thermal-era optics, guided SAMs, Wild Weasels, carrier battle groups |

- **Many nations.** Major powers and smaller armies across the eras: Britain, France, Russia and the Soviet Union, both Germanys, the United States, Italy, Japan, the Ottoman Empire, both Koreas, Poland, Czechoslovakia, Egypt, Syria, Iraq and others. Pre-modern armies include the Zulu, the Plains nations and the Arab irregulars.
- **Any era against any era.** Each side can field several orbats from different eras and nations.

## 2. The world and the battlefield

- **Two continents:**
  - **Meridia**, a fixed continent with hand-shaped regions: a south coast, central plains, an east–west mountain range with desert beyond it, and swamps in the east. It contains nine fixed arenas.
  - **A random continent**, regenerated from a seed each time.
- **Free placement.** Click anywhere on either continent to fight on whatever terrain is there, including open ocean, for purely naval battles. Arenas are fixed and repeatable.
- **Map sizes.** Several presets plus custom sizes. A "long" layout runs the front along the map instead of across it. Maps can be rotated north–south.
- **Terrain types** that matter for movement and sight: open ground, forest, towns, roads (several classes, from highway to track), water (rivers, lakes, sea), sand, snow, marsh, and steep ground or cliffs.
- **A real height map.** Hills block line of sight, slopes slow vehicles, and ground that is too steep stops them entirely. Cliffs stop everyone.
- **Roads and settlements** are generated to fit the land: towns with streets, road networks routed around terrain, and bridges where roads cross rivers.
- **A rear area.** Battles with air or naval forces add a large rear zone off the map (48–80 km deep) for airfields, carriers, warships and rear air defence.
- **Map codes.** Every map can be shared and reloaded with a short code (for example `MER @926.0,407.0 S2 Z4 SEA2 BW1`). Favourite maps can be saved.

## 3. Objectives and victory

- **Objectives come from the ground.** Zones are placed on what is really there: settlements first, then bridges, then hilltops with real prominence. They are spread fairly across the front, and the centre zone is worth the most. Between 1 and 9 land zones.
- **Sea zones:**
  - **Coastal caps**: 0–3, placed 60–300 m off a shore.
  - **Blue-water caps**: 0–3, placed at least 600 m from any land.
  - Only boats can take sea zones. They are placed only where both sides can reach them by water, and the menu says if a map has no room for them.
- **Capturing zones.** Only command units capture zones. Held zones generate income and score.
- **Three victory modes:**
  - **Score**: reach the score target first, or lead when time runs out.
  - **Capture all**: hold every zone, uncontested, for 3 minutes. At the time limit, the side holding the most zones wins.
  - **Annihilation**: two ways to win.
    - Wipe out every enemy unit. Buildings don't count, and a side gets 60 seconds to bring on reinforcements once it has nothing left.
    - Complete victory: hold every zone, destroy every enemy depot on the map, and keep five or more units in the enemy's deployment zone. All three must hold together for 10 minutes; if any lapses, the timer resets. The top bar tracks each condition.
- **Battle length and income** are both adjustable.

## 4. Orders of battle and buying forces

- **Historical orbats.** Divisions, brigades and regiments with period-correct equipment lists, each dated to a year and described. Examples: US Infantry Division 1945, Panzer-Division 1944, Soviet Tank Division 1985.
- **Air wings, as separate orbats:**
  - **Land-based wings** with their airfield and airfield AA. Several exist per era and nation, for example Fifth Air Force (Korea, 1952), Seventh Air Force (Vietnam, 1967) and USAF in Europe (1985).
  - **Carrier air wings**, listed apart from the land-based wings. Their aircraft fly only from carriers.
- **Naval orbats:**
  - Surface task forces.
  - Coastal patrol flotillas, which include a coastal surveillance radar from 1939 on.
  - Carrier task groups from 1944, the 1950s, the 1960s and 1985, each with a carrier and escorts.
- **Unit limits.** With *Orbat counts*, each unit can be bought only as many times as its orbats list it. *Unlimited* uses the orbats as rosters only.
- **Borrowing.** A side can borrow units from neighbouring formations.
- **Orbats screen.** Browse every orbat and unit, with full stats on hover. Copy an orbat or build your own from any nation and era; custom orbats are saved locally.
- **Deployment.** Buy and place units inside your deployment zone (water for boats, the rear area for aircraft and warships). Units can be repositioned and sold back for a full refund until the battle starts.

## 5. Seeing and being seen

Vision is the core of the game. Units can't shoot what nobody on their side has spotted.

- **Optics against stealth.** Each unit has optics quality (spotting range) and stealth (how hard it is to see). Infantry are hard to see; big vehicles are easy.
- **Line of sight.** Calculated over the height map: hills, forests, towns and smoke all block sight.
- **Cover and concealment.** Units in forest and towns are harder to spot.
- **Muzzle flash.** Firing gives a unit's position away.
- **Spotting memory.** Enemies stay visible briefly after spotting breaks, and their last known position is kept.
- **Spotters.** Each visible enemy records who spotted it.
- **Radar spotting:**
  - SAM battery radars see aircraft far beyond eyesight wherever they have line of sight.
  - Ship air-search radars see aircraft; ship and coastal surface-search radars see boats and ships.
- **Intelligence estimates.** The battle has an intelligence confidence level. Holding Tab shows how many units each side has by kind; the enemy's numbers are estimates whose accuracy depends on that confidence.

## 6. Direct fire, armour and damage

- **Weapons with real stats:** range, accuracy, rate of fire, reload, ammunition load, armour-piercing value (AP) and high-explosive value (HE). The weapon types:
  - small arms and machine guns
  - autocannon
  - tank guns
  - recoilless rifles
  - ATGMs (wire-guided and later)
  - AA guns and missiles
  - bombs and rockets
- **Armour by facing.** Front, side, rear and top armour. Hits are resolved against the face actually struck, so flanking matters. Artillery strikes the top.
- **Kinetic penetration rises at close range**; chemical-energy weapons don't change with range.
- **Explosive damage** hurts soft targets and infantry far more than armour.
- **Damage and destruction.** Vehicles have hit points. A destroyed vehicle loses half to all of its crew, and both infantry and crew casualties are counted.
- **Kill records.** Each unit records what it destroyed.
- **Stances:** fire at will, return fire, hold fire.
- **Range rings** colour-coded by weapon type: anti-tank, guns, small arms, indirect and HE, anti-air, and spotting range.

## 7. Suppression, morale and shock

- **Suppression** builds under fire, near misses included. Units go from shaken to pinned to routed. Suppressed units move more slowly and fight worse.
- **Armoured crews button up** under fire instead of running: they are suppressed but never rout.
- **Routing units** flee and can't be ordered until they recover.
- **Shock troops** (cavalry, spearmen, warriors) rush a visible enemy within charge range on their own. Arriving in contact delivers a burst of suppression, so a charge that reaches its target shakes it hard and horsemen ride down units that break.
- **Avoiding barrages.** Idle units under artillery fire move 150–250 m out of the impact area on their own. They go back or sideways along the front, never towards the enemy, prefer cover, and return once it has been quiet for 40 seconds.

## 8. Movement, terrain and pathfinding

- **Movement classes:** tracked, wheeled, foot, amphibious and boat. Each has its own terrain speeds.
- **Roads** are fastest, and the *fast move* order sticks to them.
- **Off-road ground.** Sand, snow and marsh slow everything off-road: wheels most, then tracks, then infantry.
- **Slopes** slow vehicles. Steep ground, shown with a red dashed outline, is closed to vehicles but infantry can still climb it slowly. Dark hatched rock is a cliff nobody can cross. Roads are always cut through, and every zone stays reachable by vehicle.
- **Pathfinding:**
  - A* on a 20 m navigation grid, with straight-line smoothing checked against the 10 m terrain grid so routes never clip water or cliffs.
  - Routes respect each unit's movement class and know which regions are unreachable before searching.
- **Getting unstuck:**
  - A progress watchdog re-plans if a unit is jostled off its route and stops making progress.
  - A unit nudged off its route (onto the edge of a bridge deck, say) steers back to the planned line instead of fighting the obstacle.
  - Units slide along banks and edges instead of stopping dead.
- **Separation.** Units push each other apart, but never into terrain they can't stand on.
- **Facing and turning.** Vehicles turn at realistic rates and slow down when misaligned. Reversing is slow but keeps the front armour toward the enemy.

## 9. Rivers, bridges and engineers

- **Crossing rivers:**
  - Away from bridges, only swimmers and infantry can cross.
  - Vehicles built to swim (BTRs, BRDM-2s, Luchs) prepare at the bank for about a minute. Those that need preparation (BMPs, BMD-2, the M113 family, M163, MT-LB family, 2S1, Osa, Bradleys) take about three minutes, as does infantry.
  - Everything else must use a bridge. Lakes and the sea can't be crossed on foot or by vehicle.
- **Bridges.** Road bridges are part of the map, with a deck wide enough for vehicles to pass each other.
- **Bridge layers** lay a 30 × 100 m deck through the cursor within 300 m, taking 20 seconds. Anyone can use it and boats pass underneath. A layer that has used all its bridges drives back to the nearest rear depot and leaves the battle.
- **Combat engineers** exist for every army that historically had them, under period names such as Royal Engineers, Pioniere, Sapery, Génie and Kōhei. They rebuild destroyed depots from their ruins. Armies without an engineering arm get none.

## 10. Artillery and smoke

- **Indirect fire.** Mortars, field guns, howitzers and rocket artillery fire at points or targets. Each has realistic rates: a fast opening rate, then a sustained rate as the crew tires and cools. Rocket artillery fires salvos.
- **Leading moving targets.** Fire missions against a moving unit aim where it will be when the shells land, based on flight time and speed, with realistic error. It accounts for reversing.
- **Counter-battery:**
  - Counter-battery radars (for example Firefinder, Cymbeline, Zoopark, ARK-1 Rys) locate enemy guns when they fire. The fix tightens with each shot.
  - Counter-battery mode answers located guns ahead of any other mission.
  - Without a radar, a gun any of your units can see firing is located too, with a tight fix. Guns firing out of sight need a radar.
  - Warships with counter-battery on answer located guns with their main guns, the same as land artillery.
  - Counter-battery radars must be set up and switched on to work.
- **Artillery auto fire.** Idle guns shell the best visible target in range, never near your own troops.
- **Smoke:**
  - Dedicated smoke rounds, and any tube gun or mortar can fire smoke if it has no dedicated smoke weapon. Rockets can't.
  - Smoke clouds block line of sight and last about 2½ minutes.
  - Smoke missions are aimed and sized by the player, or laid automatically by the AI to screen its attacks.

## 11. Logistics: supply, depots, trucks and fuel

- **Supply is a real quantity.** It is loaded at depots, carried by trucks and spent on ammunition and repairs.
- **The cost of a round depends on the weapon:**
  - Missiles cost the most.
  - Shells scale with their explosive weight.
  - Machine-gun and small-arms rounds are cheap.
  - A full reload of a late-Cold-War tank costs about a third of a truck.
- **Depots:**
  - Rear depots are the source of supply.
  - Forward depots are set up by depot trucks with the K key and filled by truck runs.
  - Destroyed depots leave ruins that engineers can rebuild.
  - Helicopters land and rearm only at depots that allow it, switched per depot.
- **Supply trucks:**
  - **Depot mode** carries from rear depots to forward depots. The emptiest depot is served first, and several trucks can share one depot without overfilling it.
  - **Unit mode** delivers straight to units in need, loading at the nearest stock.
  - Auto supply runs are off by default for the player and on for the AI.
- **Resupply:**
  - Units rearm and get repaired within 200 m of a truck or depot.
  - Badly damaged vehicles (a third of their strength or less) go back to be patched up.
  - With auto-resupply on, a low unit drives to the depot, rearms and returns.
- **What counts as "low" is set per weapon.** Each weapon has a Rearm toggle, set per unit type, that decides whether running out of it sends the unit back:
  - **Defaults:** main guns, missiles, artillery, rockets and bombs count; machine guns, small arms and smoke don't.
  - Players can change these from the unit panel.
- **Fuel:**
  - Engined ground vehicles carry a tank good for their real road range.
  - Cross-country driving burns about 1.6× as much, and idling burns a little. Gas turbines like the Abrams' burn much more.
  - A vehicle that runs dry stops until a truck or depot within 200 m refuels it. Fuel comes from the same supply as ammunition.
  - Fuel rarely bites postwar, but WW1 tanks and the thirstiest WW2 and 1950s designs can run short in a long battle.
- **Rear-area air defence** rearms itself over time.

## 12. The air war

- **Aircraft from WW1 to 1989:** fighters, fighter-bombers, ground-attack aircraft, bombers, interceptors and Wild Weasels. Each has speed, turn rate, operating altitude, fuel endurance, hit points, crew and a loadout of guns, rockets, bombs and missiles.
- **Era-appropriate air wings.** For example:
  - Korea 1952: Sabres, Thunderjets and B-26 night intruders.
  - Vietnam 1967: F-4C Phantoms, F-5A, A-37B, B-57B, and F-100F and F-105F Wild Weasels.
  - Europe 1985: F-4E, F-5E, F-111F and F-4G Wild Weasel V.
  - Soviet wings with MiG-15, -17, -19 and -21.
- **Sorties:**
  - Aircraft park at an airfield or on a carrier deck. They refuel, rearm and repair over a turnaround period, then take off for a station, target or patrol.
  - Fuel burns in flight. A plane returns with enough fuel to get home, or when damaged, or when every weapon marked RTB is empty. A plane that runs out of fuel crashes.
  - The per-weapon RTB toggles decide what "empty" means. By default missiles, bombs, rockets and ARMs count and aircraft cannon don't; gun-only aircraft return when their guns are empty.
- **Roles:**
  - Fighters hunt aircraft near their station; missile-armed fighters go after air targets.
  - Bombers and attack aircraft strike ground targets.
  - Auto CAS strikes any spotted enemy while keeping clear of known air defence.
  - Wild Weasels prioritise SAM sites and radars.
- **Bases:**
  - Several airfields and carriers can operate at once.
  - Each aircraft has a **Base** button to reassign it. A plane parked at its old base flies from there and lands at the new one after its next sortie.
  - Only carrier aircraft can land on carriers. Carrier aircraft use land airfields only when no carrier is available.
- **Carriers:**
  - Aircraft park in rows along the flight deck and move with the ship as it sails, in deployment and in battle.
  - Carriers launch and recover their air wing.
  - Destroying an airfield or carrier destroys any aircraft parked on it.

## 13. Air defence, radar and electronic warfare

- **AA guns:** from WW1 machine guns to radar-era autocannon. Range rings show the air threat.
- **SAM batteries:**
  - A battery radar plus launchers. Launchers can engage aircraft only while a radar of their own system, within 1.5 km, is tracking the target. The radar needs line of sight, so hills and low flying matter.
  - A destroyed radar or launcher returns to the roster to be bought again. The AI rebuilds its own batteries.
- **Search radars:**
  - **Ship radars.**
    - 1944: US and British ships carry air- and surface-search sets; German and Japanese cruisers carry surface search.
    - Post-war fleets search the air far out, with carriers and missile ships farthest (up to 55 km for air, 30 km for surface in 1985).
  - **Coastal surveillance radars** come with coastal flotillas from 1939 on, for example SCR-582, Chain Home Low and Seetakt. They search the surface out to 12–30 km and must be set up to work.
  - Search radars spot targets for the whole side: anything they see becomes visible.
- **Radar range rings.** Select a radar unit, ship or battery to see its ranges: air search, surface search, and launcher link distance for SAMs.
- **EMCON (emissions control):**
  - Every unit with a radar can switch it off from its panel.
  - A silent radar can't be located by signals intelligence and can't be homed on by anti-radiation missiles. But it also sees nothing, guides no missiles and locates no guns.
  - Rings dim and are marked when a radar is off.
- **Signals intelligence:**
  - An enemy radar that is switched on gives itself away as a SIGINT circle drawn around its rough position.
  - The circle's size depends on intelligence confidence (roughly 0.5–2.5 km across). It shrinks to 40% of its first size over about four minutes as intercepts build up.
  - The fix is stable and resets only if the radar moves more than 300 m.
- **Flares and chaff:**
  - Every guided anti-air missile has a seeker type. Heat-seekers (Sidewinder, Atoll, R-60, Stinger, Igla, Strela, Redeye, Chaparral, Mistral) can be decoyed by flares. Radar-guided missiles (Sparrow, Phoenix, the SAM batteries, Terrier, Tartar, Standard, Sea Sparrow) can be decoyed by chaff. Command-guided missiles (Blowpipe, Javelin, Rapier) and guns can't be decoyed.
  - An aircraft drops one decoy of the right kind for each missile fired at it, while it has any left. Older seekers are fooled more often than the newest ones, such as AIM-9L, Stinger, Igla, Patriot and S-300.
  - Loads by era: late Cold War aircraft carry 30 flares and 30 chaff, late Cold War helicopters 16 flares, and late-1960s jets 8 chaff. Earlier aircraft carry none.
  - The unit panel shows each aircraft's remaining flares and chaff. Planes refill on their base; helicopters refill as they rearm.
- **Notching:**
  - A plane whose warning receiver picks up a radar-guided missile homing on it turns to put the missile on its beam. That hides it in the radar's ground clutter, and it breaks off whatever it was doing to make the turn.
  - Semi-active missiles (Sparrow, Hawk, Kub, Standard, Sea Sparrow) ride the launcher's radar the whole way, so the target notches them at once. If the launcher is killed or switches its radar off, the missile flies on blind and misses.
  - Active-radar missiles (Phoenix) fly out silently and switch on their own seeker only for the last 15 km, so the target only notches them from there.
  - Command-guided radar SAMs (SA-2, SA-3, SA-4, Osa, Roland, Patriot, S-300) are much harder to notch. Notching works better low down, in the ground clutter. Helicopters can't notch.
- **Aircraft radars:** fighters with search radars see other aircraft in a cone ahead of the nose (about ±60°), not all round: F-14 35 km, F/A-18 25 km, F-4 20 km, MiG-21 10 km, F-5E 8 km. Older sets without look-down can't see a low target below them. A selected aircraft shows its cone, and EMCON switches the radar off.
- **Anti-radiation missiles.** Shrike, Standard ARM and HARM home on emitting radars, whether seen or not, within range and line of sight. They are hard to intercept. Switching a radar off denies them a target.

## 14. The naval war

- **Warships across the eras:**
  - WW1 and WW2 destroyers and light and heavy cruisers for every naval power, Brazil and Argentina included.
  - **Capital ships** of both world wars, in battle fleet orbats with their own screens:
    - United States: New York, Wyoming, Nevada; Iowa, South Dakota, Tennessee, Alaska.
    - United Kingdom: Queen Elizabeth, Iron Duke, Lion, Dreadnought; King George V, Nelson, Queen Elizabeth (rebuilt), Renown.
    - Japan: Fusō, Kongō, Kawachi; Yamato, Nagato, Fusō (rebuilt), Kongō.
    - Russia: Gangut, Imperatritsa Mariya, Andrei Pervozvanny, Rurik; Gangut (Marat).
    - France: Bretagne, Courbet, Danton, Edgar Quinet; Richelieu, Dunkerque, Bretagne (modernised), Algérie.
    - Brazil: Minas Geraes, as built and modernised. Argentina: Rivadavia, as built and modernised, and the Veinticinco de Mayo cruisers.
  - Big guns run from 10-inch to Yamato's 46 cm. Their shells burst inside armour they get through, and spread widely until the fall of shot is corrected.
  - Shells and bombs hit a warship anywhere along her hull, not just at her centre.
  - Post-war destroyers and guided-missile destroyers.
  - Frigates and destroyer escorts, the green-water escorts: River and Buckley (1944); Whitby, Riga and Dealey (1950s–60s); Oliver Hazard Perry, Knox, Krivak I, Type 22 and Bremen (1985). They join their nation's Surface Task Force, two of each class, with the search radars of their day.
  - The buy list sorts ships into Blue water (carriers, battleships, cruisers, destroyers), Green water (frigates, corvettes, missile, torpedo and patrol boats), Brown water (river patrol boats, armoured boats, monitors) and Supply, each a section you can fold.
  - Carriers: Shōkaku 1942 (Zeros, Vals, Kates), Illustrious 1945 (Seafires, Corsairs, Avengers), Essex 1944, Essex SCB-27A, Kitty Hawk and Nimitz.
- **Naval weapons:** period naval guns (5-inch/38, 5-inch/54 and others), and AA guns and missiles from Bofors and Oerlikons to Terrier, Tartar, Standard SM-2MR, Sea Sparrow and Phalanx. Carriers' F-14s carry Phoenix missiles.
- **Boats:** patrol and gun boats for rivers, lakes and coasts. They move on water only, under bridges too, and are placed on water inside the deployment zone.
- **Supply boats** keep naval forces supplied.
- **Rear-area warships** stand off the map in open water and fire onto the battlefield.
- **Purely naval battles** can be fought on open ocean, with coastal and blue-water objectives. There the AI buys ships and carrier aircraft; its destroyers and light cruisers go for the objectives under the big ships' guns.

## 15. The computer opponent

- **Real offensive planning:**
  - The AI picks objectives and judges whether each is defended: enemy-held, or with enemies within 900 m.
  - It masses for defended objectives: all its attackers go for the main target together instead of trickling in.
  - Attackers stage out of enemy direct-fire range (their longest range plus 500 m, between 1 and 3 km), wait for the force to gather, then launch the push together. It never attacks with fewer than three.
  - Units already forward of the start line hold where they are rather than driving back to it. Every waiting unit settles into the best cover close by: a wood, a town, or ground the objective can't see behind a crest.
  - Pushes go in as a firing line. The attack first forms up abreast on one start line across the axis of attack, 40 m between units, placed where most slots are hidden from the objective (behind a crest, wood or town) or in cover. It waits there for most of its force. It then advances in step: vehicles and infantry each move up as a line about 110 m at a time, every unit in its own lane, nobody running ahead of the slowest. A unit left 400 m behind drops out and makes its own way in.
  - Carriers station in the most open sea of the rear, 2–9 km off the map and as far from any shore as they can reach over water; their two guarding escorts take open-water spots around them, clear of the coast.
  - HQs take safe rear zones (friendly troops beyond them, no enemy within 1 km).
  - A push needs at least three units ready. Smoke is only laid for a push that is going in, and only renewed while three or more of the line are still advancing.
  - A river between its deployment zone and the nearest objectives makes the AI bring bridge layers first and bridge it as soon as the battle starts.
  - Carriers stand 2–4 km back in the rear water, each screened by one or two destroyers or frigates. The other warships stand off nearer the fighting.
- **Screening smoke.** When a push launches, the AI lays a smoke screen across the whole front about 200 m short of the objective. Aim points are every 140 m, shared between every smoke-capable gun, and the screen is renewed as it thins.
- **Air defence follows the attack.** AA units wait at the staging point, then follow about 300 m behind the line instead of leading it.
- **Artillery and counter-battery.** The AI uses fire missions (leading moving targets) and counter-battery fire.
- **Logistics.** The AI runs supply trucks automatically, rebuilds SAM batteries, and buys reinforcements with its income.
- **Learning from losses.** The AI remembers where it has been losing units. It avoids routes through a chokepoint that is being torn apart when there is another way round, and the memory fades after a few minutes.
- **Difficulty levels** change how the AI plays.
- **Spectating.** Watch the computer fight itself with full vision.

## 16. Commanding your forces: orders and formations

- **Orders:**
  - Move, attack-move, fast move (roads), reverse, stop, unload and board.
  - Area attack: units take spots inside an area, hunt anything they see there, then hold it.
  - Artillery fire missions and smoke missions.
- **Order queues:** Shift queues orders.
- **Facing:** Ctrl + right-drag sets the facing.
- **Formations:**
  - Drag with right-click to spread a selection along a firing line facing away from where it came.
  - Scroll while dragging to change the shape: line, arc, wedge, circle (all-round), or scatter in a circle or square. Middle-click while dragging inverts it.
  - The last shape is remembered for the next drag.
- **Groups:** move together at the slowest member's speed. Group icons show off-station members.
- **Stances:** fire at will, return fire, hold fire.
- **Unit panel buttons:**
  - auto-resupply
  - auto CAS
  - counter-battery
  - artillery auto fire
  - truck run mode (depots or units)
  - helicopter rearm permission at depots
  - lay bridge
  - establish depot
  - aircraft base selection
  - radar EMCON
- **Rearm threshold:** a "Rearm at" button (RTB at, for aircraft) on a unit, or on a whole selection or group, cycles 33% → 50% → 10% → 0%. A ground unit or helicopter goes to resupply once any of its Rearm weapons is down to that level; a plane returns once every RTB weapon is. 0% means only when empty. Ground units default to 33%, planes to 0%.
- **Groups in the panel:** a selected group is named as one, such as "Group 3 · 7 units", or "Group 3 + 2 more" when loose units are selected with it.
- **Buy list sections:** aircraft are sorted into Airfields, Land fighters, Land strike, Carrier fighters, Carrier strike and Reconnaissance; ships into Blue, Green and Brown water and Supply. Click a section header to fold it.
- **Rearm toggles:**
  - **Single unit:** each weapon row has a Rearm toggle (RTB for aircraft).
  - **Mixed selection:** a collapsible weapon list for each unit type, with total ammunition and the same toggles.
- **Selection:** box select, Shift to add, double-click to select all of a type. In a multi-selection, click a type chip to remove it, or Ctrl+click to keep only that type.

## 17. Information and tools

- **Line-of-sight tools:** from a selected unit to the cursor, or from the cursor with range rings for your army's weapons. Red marks ground hidden by hills, trees or towns.
- **Viewshed:** everything a selected unit can see.
- **Terrain height map** with a legend.
- **Distance ruler:** right-drag with nothing selected draws a line showing length and bearing.
- **Size labels:** the selection box shows its width and height.
- **Peek:** Alt shows the units inside collapsed groups.
- **Force estimate:** Tab shows force counts, with the enemy's as intelligence estimates.
- **SIGINT circles:** for detected enemy radars.
- **Unit panel:** every weapon with range, AP and HE, and ammunition; armour by facing, optics, stealth, speed and cost; and live state such as fuel, sortie status, the ground the unit stands on, and kills.
- **End-of-battle summary:** points destroyed and lost, zones held, and casualties.

## 18. Interface, controls and settings

- **Fully rebindable keys.** The controls screen has three tabs: key bindings, mouse and orders, and the game guide.
  - Binding a key that is already in use swaps the two bindings, and Reset to defaults restores everything.
  - Bindings are saved locally, and the game guide always shows your current keys.
- **Time control:** pause, and speeds from 1× to 64×.
- **Camera:** WASD, arrows, screen-edge and middle-drag panning; zoom; a minimap for jumping and move orders.
- **Battle setup:** continent, placement mode, region or spot, size, terrain style, land zone count, coastal and blue-water caps, victory mode, battle length, starting points, income, difficulty, sides, forces and unit limits.
- **Saved locally:** last settings, favourite maps, custom orbats and key bindings.
- **Windows desktop build:** a packaged Windows executable with no installation needed.

## 19. What is not simulated

These are deliberate simplifications or features not yet built.

- **No weather and no day/night cycle.** Visibility depends on optics, terrain, smoke and stealth only; there is no rain, fog, wind or darkness.
- **No individual soldiers.** Infantry are squads with hit points, not modelled men. Vehicles have hit points and crew counts, but no internal modules: no separately damaged tracks, guns, engines or crew positions, and no bailing out.
- **No ballistics model.** Hits come from accuracy, range and target factors, not simulated trajectories. Penetration uses AP against facing armour (KE gaining a little up close), not angles of impact or modelled armour thickness.
- **No jamming.** Aircraft carry chaff and flares (see section 13), but there is no radar or radio jamming. Radars are either on or off (EMCON), with nothing in between.
- **No radar horizon or curvature.** Radars use line of sight over the terrain, not Earth curvature or altitude-dependent horizons.
- **No pilot-level flight model.** Aircraft fly simplified sorties with speed, turn rate, altitude and fuel. There is no energy fighting, stall or landing physics.
- **No ship damage modelling.** Ships have hit points and armour by facing like vehicles: no flooding, compartments or torpedo-specific damage. There are no submarines and no anti-submarine warfare.
- **No terrain destruction.** Buildings, forests and bridges can't be destroyed (laid bridges excepted, as they are units). There are no craters.
- **No field fortifications.** Units can't dig in, and there are no minefields or wire obstacles to build in battle.
- **No campaign.** Each battle stands alone, with no persistent forces between battles.
- **No mid-battle saving.** Settings, maps, orbats and key bindings are saved, but a battle in progress can't be saved and resumed.
- **No multiplayer.** You play against the computer or watch it fight itself.
- **No unit experience or veterancy.**
- **No civilians and no political or strategic layer.**

## 20. Design principles

- **Historically grounded, not a recreation.** Units, weapons and formations follow their real counterparts and dates. The world, battles and maps are original.
- **Era- and domain-agnostic systems.** Spotting, suppression, logistics, radar and pathfinding work the same way from 1800 to 1989 and on land, sea and air. New eras and domains plug into the same rules.
- **Visible reasoning.** Rings, labels, panels and messages tell the player why things happen: why a unit is returning, why a launcher can't fire, why a radar can be seen.
- **The hard parts of war are the gameplay.** Spotting, supply, coordination and crossing terrain decide battles as much as firepower does.

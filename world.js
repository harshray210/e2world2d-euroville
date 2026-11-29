/* E2 World 2D: where everything is. Positions are world pixels (16 px tiles); they come from the 3D game's own layout
   (image units x 2), so the 2D island lines up with the main world's map. */
window.E2World = (() => {
  const SHOP = ['#e0604f', '#2f9a9a', '#f2b93b', '#8a5ad8', '#2f6fe0'];
  const BUILDINGS = [
    { id: 'oficina', x: 1413, y: 1050, w: 263, h: 166, img: 'ms-oficina.webp?v=3', enter: 'oficina', label: 'La Oficina', door: 145 },
    { id: 'chateau', x: 725, y: 1039, w: 320, h: 177, img: 'chateau-exterior.webp?v=2', door: 161, rs: 'slate', roof: '#5a6e94', wall: '#f4ead2', wallH: 42, sign: 'CHATEAU', signBg: '#2a2440', enter: 'chateau', label: 'the Chateau', flags: [[20, '#2f6fe0'], [164, '#e0302f']], shutters: '#5a6e94', bigDoor: true },

    { id: 'broadway', x: 572, y: 1312, w: 216, h: 150, img: 'ms-broadway.webp?v=2', solids: [[77, 6, 62, 9], [47, 15, 122, 15], [3, 30, 210, 15], [0, 45, 216, 105]], enter: 'broadway', label: 'Broadway', door: 108 },
    { id: 'welcome', x: 307, y: 1084, w: 210, h: 132, img: 'ms-welcome.webp', door: 103, enter: 'welcome', label: 'E2 Welcoming Center' },
    { id: 'arcade', x: 1050, y: 1076, w: 192, h: 140, img: 'ms-arcade.webp?v=3', enter: 'arcade', label: 'the Arcade', door: 99 },
    { id: 'clothes', x: 519, y: 1080, w: 204, h: 136, img: 'ms-clothes.webp', enter: 'clothes', label: 'the Clothes Store', door: 102 },
    { id: 'bank', x: 1248, y: 1056, w: 150, h: 160, img: 'ms-bank.webp?v=4', enter: 'bank', label: 'E2 Bank', door: 77 },
    { id: 'kaintayo', x: 2344, y: 1060, w: 220, h: 156, img: 'ms-filipino.webp?v=3', enter: 'kaintayo', label: 'Kain Tayo', door: 108 },
    { id: 'biggym', x: 2077, y: 1066, w: 209, h: 150, img: 'ms-gym.webp?v=3', enter: 'biggym', label: 'The Big Gym', door: 111 },
    { id: 'coffee', x: 1690, y: 1031, w: 186, h: 185, img: 'ms-coffee.webp?v=4', enter: 'coffee', label: 'the Coffee Shop', door: 145 },
    { id: 'indian', x: 1890, y: 1016, w: 171, h: 200, img: 'ms-indian.webp?v=3', enter: 'dhaba', label: 'Punjabi Dhaba', door: 94 },

    { id: 'theater', x: 2580, y: 1096, w: 196, h: 120, img: 'ms-cinema.webp?v=2', enter: 'theater', label: 'the Cinema', door: 79 },
    { id: 'grocery', x: 1514, y: 1312, w: 153, h: 150, img: 'ms-grocery.webp?v=2', enter: 'grocery', label: 'Corner Grocery', door: 124 },
    { id: 'garden', x: 1683, y: 1312, w: 164, h: 150, img: 'ms-garden.webp?v=4', enter: 'garden', label: 'E2 Garden', door: 83 },
    { id: 'radio', x: 1863, y: 1269, w: 190, h: 193, img: 'ms-radio.webp?v=2', solids: [[0, 84, 190, 109], [126, 20, 54, 64]], enter: 'radio', label: 'E2 Radio', door: 27 },
    { id: 'orangestore', x: 2070, y: 1338, w: 230, h: 124, img: 'ms-orange.png?v=2', enter: 'orangestore', label: 'the Orange Store', door: 114 },   // moved down 30 (Dave, Nov 23 2026): its base now sits right on Second Street (bottom 1462) like the Grocery next door
    { id: 'customs', x: 802, y: 1361, w: 260, h: 101, img: 'ms-customs2.webp', enter: 'customs', label: 'E2 Customs', door: 130 },
    { id: 'photo', x: 1076, y: 1312, w: 147, h: 150, img: 'ms-photo.webp?v=2', enter: 'photo', label: "Quezza's Photo Studio", door: 119 },
    { id: 'gallery', x: 1336, y: 1345, w: 176, h: 117, img: 'ms-gallery.webp', enter: 'gallery', label: 'the Gallery', door: 88 },
    { id: 'garage', x: 249, y: 1321, w: 289, h: 145, img: 'ms-garage.webp?v=3', enter: 'garage', label: 'the Garage', door: 144 }, // Dave, Nov 23 2026: moved to the west end of Second Street on the E2 Canvas board, pushed to the game from there
            { id: 'comedy', x: 1205, y: 1347, w: 153, h: 115, img: 'ms-comedy.webp', enter: 'comedy', label: 'the Comedy Club', door: 77 },

    { id: 'hall', x: 1580, y: 584, w: 144, h: 96, roof: '#b8553f', wall: '#b05a48', brick: true, wallH: 38, tower: true, sign: 'STARVARD', signBg: '#5a1a26', enter: 'library', label: 'the Starvard Library', bigDoor: true },
    { id: 'sv1', x: 1484, y: 606, w: 80, h: 60, roof: '#b8553f', wall: '#b05a48', brick: true, wallH: 28, sign: 'LABS' },
    { id: 'sv2', x: 1740, y: 606, w: 80, h: 60, roof: '#b8553f', wall: '#b05a48', brick: true, wallH: 28, sign: 'VR LAB' },
    { id: 'sv3', x: 1506, y: 714, w: 76, h: 96, roof: '#a84c3a', wall: '#b05a48', brick: true, wallH: 28 },
    { id: 'sv4', x: 1722, y: 714, w: 76, h: 100, roof: '#a84c3a', wall: '#b05a48', brick: true, wallH: 28 },
    { id: 'sv5', x: 1514, y: 858, w: 68, h: 50, roof: '#b8553f', wall: '#b05a48', brick: true, wallH: 26 },
    { id: 'sv6', x: 1722, y: 858, w: 68, h: 50, roof: '#b8553f', wall: '#b05a48', brick: true, wallH: 26 },
    { id: 'studio', x: 1785, y: 1738, w: 214, h: 128, door: 107, rs: 'glass', wall: '#f4f4f0', wallH: 36, sign: 'THE STUDIO', signBg: '#1c1a26', signFg: '#ff9ec4', enter: 'studio', label: 'The Studio', bigDoor: true, winGap: 24 },
    { id: 'gym', x: 1172, y: 1802, w: 136, h: 92, rs: 'wood', roof: '#8a5a34', wall: '#c08a50', plank: true, wallH: 34, sign: "CHAD'S GYM", signBg: '#26325a', enter: 'gym', label: "Chadwick's Gym", bigDoor: true },
    { id: 'pets', x: 1752, y: 1592, w: 96, h: 52, roof: '#2f9a7a', wall: '#f6ecd6', wallH: 28, sign: 'PETS', awning: ['#f2b93b'] },
    { id: 'station', x: 1956, y: 472, w: 88, h: 48, roof: '#5a4a3a', wall: '#e8d8b8', wallH: 26, sign: 'E2 EXPRESS', signBg: '#7a1c2a' },
    { id: 'amph', x: 2496, y: 1992, w: 128, h: 84, stage: true },
    { id: 'lighthouse', x: 3230, y: 1900, w: 120, h: 240, img: 'lighthouse.webp', label: 'the Lighthouse', solids: [[30, 178, 60, 62]] }, // Dave, Nov 23 2026: ChatGPT lighthouse on the southeast point by Peaceful Lookout
    { id: 'e2lookout', x: 3296, y: 1496, w: 80, h: 120, img: 'ms-lookout.webp?v=1', enter: 'e2lookout', label: 'the Lookout Tower', door: 40, solids: [[18, 86, 44, 32]] },
  ];
  // the KayKit Town District houses were here (a 3x3 block at 1464,1532); Dave removed all 9 on Nov 23 2026

  const DECALS = [
    { t: 'cobble', x: 374, y: 1216, w: 2580, h: 60 }, // Main Street starts east of the West Dock grass (Dave, Nov 23 2026: pier, then grass, then Main Street)
    { t: 'cobble', x: 1683, y: 1031, w: 5, h: 185 }, // paved slot between the Big Gym and the Coffee Shop
    { t: 'cobble', x: 1883, y: 1016, w: 6, h: 200 }, // paved slot between the Coffee Shop and Punjabi Dhaba (ends at the Dhaba's west edge x 1690; do not widen, it paints over the restaurant's left side)
    { t: 'cobble', x: 2572, y: 1060, w: 6, h: 156 }, // paved slot between Kain Tayo and the Cinema, // Main Street
    { t: 'plaza', x: 1130, y: 1316, w: 112, h: 92 }, // Tawny Square
    { t: 'cobble', x: 224, y: 1473, w: 480, h: 135 }, // the Garage forecourt
    { t: 'plaza', x: 1510, y: 1442, w: 548, h: 20 }, // grocery and garden front walk
    { t: 'plaza', x: 2060, y: 1420, w: 250, h: 24 }, // Orange store front walk
    { t: 'plaza', x: 562, y: 1442, w: 950, h: 20 }, // second street front walk
    { t: 'cobble', x: 322, y: 1462, w: 2432, h: 56 }, // Second Street

    { t: 'court', x: 1008, y: 1792, w: 112, h: 64 }, // tennis court by the gym
    { t: 'bcourt', x: 1008, y: 1888, w: 112, h: 64 }, // basketball court by the gym
    { t: 'plaza', x: 1192, y: 1472, w: 16, h: 96 }, // park cross path
    { t: 'plaza', x: 1136, y: 1512, w: 128, h: 16 }, // park cross path
    { t: 'cobble', x: 1140, y: 1276, w: 94, h: 40 },
    { t: 'plaza', x: 1636, y: 680, w: 32, h: 336 }, // Starvard promenade
    { t: 'dock', x: 1726, y: 2350, w: 28, h: 118 }, // E2 Marina
    { t: 'dock', x: 86, y: 1226, w: 226, h: 34 }, // West Dock pier: the wood runs to the end of the water (Dave, Nov 23 2026)
    { t: 'dock', x: 300, y: 427, w: 160, h: 26 }, // the secret dock, NW shore: no sign, no map pin, just a pier in the pines (Dave, Nov 22 2026)
    { t: 'farmland', x: 3006, y: 1138, w: 330, h: 44 }, // the tiny RC airstrip, east grass by Crystal Lake (Dave, Nov 22 2026)
    { t: 'plaza', x: 1940, y: 520, w: 120, h: 18 }, // station platform
    { t: 'court', x: 1330, y: 1814, w: 70, h: 44 }, // gym court
    { t: 'farmland', x: 580, y: 1604, w: 200, h: 120 }, // E2 Farm field only, ~1.5x the previous 130x80 plot (Harsh, Nov 26 2026)
  ];
  const WALKABLE = [{ x: 1721, y: 2345, w: 38, h: 128 }, { x: 81, y: 1221, w: 236, h: 44 }, { x: 295, y: 422, w: 170, h: 36 }]; // the three dock decals plus a 5px standing margin on every side: the pier posts stick out 3px past the planks and a player standing at the very edge of the pier was still drawn sinking into it (Dave, Nov 22 2026)
  /* low walls: [x, y, w, h] (the Starvard campus wall, with a south gate and an east gate) */
  const WALLS = [[1432, 562, 436, 10], [1432, 562, 8, 466], [1860, 562, 8, 380], [1860, 1004, 8, 24], [1432, 1018, 184, 10], [1688, 1018, 180, 10]];

  /* outdoor props: [name, x, y, solid w, solid h, frame]  (x, y = top left of the sprite; solid box sits at its base) */
  const PROPS = [
    ['fountain', 1162, 1338, 40, 16], ['bench', 1142, 1390, 26, 6], ['bench', 1206, 1390, 26, 6],
    ['lamp', 266, 1264, 6, 4],
    ['gazebo', 3436, 1560, 0, 0], ['scope', 3520, 1586, 10, 4], ['bench', 3400, 1620, 26, 6], ['sign', 3380, 1586, 8, 4],
    ['gazebo', 1176, 1488, 0, 0], ['bench', 1150, 1552, 26, 6], ['bench', 1218, 1552, 26, 6], ['flowers', 1152, 1492, 0, 0], ['flowers', 1236, 1492, 0, 0], ['flowers', 1152, 1536, 0, 0], ['flowers', 1236, 1536, 0, 0], ['tree', 1146, 1476, 8, 6], ['tree', 1238, 1476, 8, 6],
    ['bench', 1050, 1866, 26, 6], ['hoop', 1014, 1903, 10, 4], ['hoop', 1096, 1903, 10, 4],
    ['umbrella', 1500, 2200, 4, 3], ['towel', 1532, 2214, 0, 0, 0], ['umbrella', 1690, 2236, 4, 3], ['towel', 1670, 2248, 0, 0, 1], ['umbrella', 1380, 2168, 4, 3], ['towel', 1410, 2180, 0, 0, 1], ['umbrella', 2040, 2230, 4, 3], ['towel', 2070, 2244, 0, 0, 0], ['umbrella', 2300, 2190, 4, 3],
    ['bush', 2124, 1316, 12, 6, 1], ['bush', 2300, 1316, 12, 6, 0], ['bush', 2144, 1316, 12, 6, 0], ['bush', 2280, 1316, 12, 6, 1], ['flowers', 790, 1222, 0, 0], ['flowers', 954, 1222, 0, 0], ['bush', 1600, 688, 12, 6, 1], ['bush', 1690, 688, 12, 6, 1],
    ['sign', 1706, 2318, 8, 4], ['crate', 1700, 2340, 14, 8], ['hoop', 1388, 1790, 6, 4], ['sign', 1448, 1380, 8, 4], ['bench', 2440, 2110, 26, 6], ['bench', 2520, 2126, 26, 6], ['bench', 2600, 2110, 26, 6],
    ['bush', 1470, 1508, 12, 6, 0], ['bush', 1540, 1508, 12, 6, 1], ['bush', 1610, 1508, 12, 6, 0], ['lamp', 1524, 1586, 6, 4], ['lamp', 1592, 1650, 6, 4],
    /* E2 Farm pasture fences: the farm grew east (Dave, Nov 22 2026); the east gate is now the wide lane gap at y 1684-1748 where the dirt road comes in */
    ['fence', 380, 1572, 32, 6], ['fence', 412, 1572, 32, 6], ['fence', 444, 1572, 32, 6], ['fence', 476, 1572, 32, 6], ['fence', 508, 1572, 32, 6], ['fence', 540, 1572, 32, 6], ['fence', 572, 1572, 32, 6], ['fence', 604, 1572, 32, 6], ['fence', 636, 1572, 32, 6], ['fence', 668, 1572, 32, 6], ['fence', 700, 1572, 32, 6], ['fence', 732, 1572, 32, 6], ['fence', 764, 1572, 32, 6], ['fence', 796, 1572, 32, 6], ['fence', 828, 1572, 32, 6], ['fence', 860, 1572, 32, 6], ['fence', 892, 1572, 32, 6],
    ['fence', 380, 1812, 32, 6], ['fence', 412, 1812, 32, 6], ['fence', 444, 1812, 32, 6], ['fence', 476, 1812, 32, 6], ['fence', 508, 1812, 32, 6], ['fence', 540, 1812, 32, 6], ['fence', 572, 1812, 32, 6], ['fence', 604, 1812, 32, 6], ['fence', 636, 1812, 32, 6], ['fence', 668, 1812, 32, 6], ['fence', 700, 1812, 32, 6], ['fence', 732, 1812, 32, 6], ['fence', 764, 1812, 32, 6], ['fence', 796, 1812, 32, 6], ['fence', 828, 1812, 32, 6], ['fence', 860, 1812, 32, 6], ['fence', 892, 1812, 32, 6],
    ['fenceV', 372, 1588, 6, 32], ['fenceV', 372, 1620, 6, 32], ['fenceV', 372, 1652, 6, 32], ['fenceV', 372, 1684, 6, 32], ['fenceV', 372, 1716, 6, 32], ['fenceV', 372, 1748, 6, 32], ['fenceV', 372, 1780, 6, 32],
    ['fenceV', 908, 1588, 6, 32], ['fenceV', 908, 1620, 6, 32], ['fenceV', 908, 1652, 6, 32], ['fenceV', 908, 1748, 6, 32], ['fenceV', 908, 1780, 6, 32],
    ['sign', 918, 1648, 8, 4], ['crate', 404, 1610, 14, 8], ['crate', 422, 1610, 14, 8], ['flowers', 930, 1760, 0, 0], ['flowers', 930, 1640, 0, 0],
    /* Lighthouse Delivery (test): parcel crate on West Dock, cottage by the lighthouse. Missions are accepted at the Welcome Center board. */
    ['parcelCrate', 218, 1238, 14, 8],
    ['keeperCottage', 3380, 1996, 40, 12],
  ];

  const VEHICLES = [
    ['City Cruiser', 'sedan', '#e0604f', '#f8e4b1', 1359, 1515], ['Tugboat Mini', 'hatch', '#2f9a9a', '#f8e4b1', 1921, 1505], ['Mountain Truck', 'truck', '#2f6fe0', '#f8e4b1', 1967, 659],
    ['Old Beach Van', 'van', '#d8c79a', '#5a6b5a', 1800, 2190], ['Beach Buggy', 'buggy', '#f2b93b', '#121c3c', 2960, 2070], ['Lake 4x4', 'truck', '#2f9a7a', '#f8e4b1', 2840, 1330],
    ['Starvard Shuttle', 'van', '#a8243a', '#e3bb63', 2126, 1132], ['Studio Roadster', 'sedan', '#f6a6b8', '#121c3c', 1316, 1035], ['Tesla Model Y', 'tesla', '#f3f4f6', '#14151a', 1371, 1695],
    ['Ferrari', 'wedge', '#e0302f', '#14151a', 2080, 1340], ['Garage Truck', 'truck', '#e8a020', '#2d3036', 798, 1312], ['Farm Tractor', 'tractor', '#3f9e4d', '#ffd23f', 720, 1748], ['Rally Buggy 1', 'buggy', '#e0604f', '#121c3c', 575, 2030], ['Rally Buggy 2', 'buggy', '#2f6fe0', '#121c3c', 610, 2012], ['Rally Buggy 3', 'buggy', '#8a5ad8', '#121c3c', 540, 2008],
    ["Dave's Dirt Bike", 'bike', '#f3f4f6', '#f2c230', 904, 1304], ['Speedboat Sunny', 'boat', '#f2b93b', '', 1706, 2440], ['Speedboat Coral', 'boat', '#e0604f', '', 1776, 2420], ['West Ferry', 'ferry', '#3f7fbf', '', 120, 1298],
    ["Sam's Monster Truck", 'monster', '#2f6fe0', '#f8e4b1', 369, 1533], ['Garage Pickup', 'truck', '#e0604f', '#f8e4b1', 559, 1539], ['Garage Hatch', 'hatch', '#2f9a7a', '#121c3c', 649, 1517], ['Hot Air Balloon', 'balloon', '#e8a020', '#2a9db8', 2830, 1240], ['Rickshaw', 'rickshaw', '#2f9a9a', '#e0604f', 2170, 650],
    ["Raj's Food Truck", 'foodtruck', '#f3e2b8', '#3f7a3a', 2493, 1543],
    ['Cigarette Boat', 'cigarette', '#d8232a', '#ffffff', 268, 441], ['RC Plane', 'plane', '#d8232a', '#ffffff', 3052, 1160],
    // The Garage showroom fleet: parked INSIDE the room (room-local coords, home 'garage'), every one drivable
    ['Fire Truck', 'truck', '#d23a2e', '#f4f4f4', 360, 161, 'garage'],
    ['Ambulance', 'van', '#f4f4f4', '#d23a2e', 533, 161, 'garage'],
    ['Loader Tractor', 'tractor', '#3f9e4d', '#ffd23f', 273, 322, 'garage'],
    ['Yellow Tractor', 'tractor', '#f2b93b', '#2d3036', 446, 322, 'garage'],
    ['Box Truck', 'truck', '#3fae5a', '#f4f4f4', 706, 161, 'garage'],
    ['Police Car', 'sedan', '#f4f4f4', '#14151a', 880, 161, 'garage'],
    ['Red Race Car', 'wedge', '#e0302f', '#14151a', 273, 484, 'garage'],
    ['Blue Race Car', 'wedge', '#2f6fe0', '#14151a', 446, 484, 'garage'],
    ['Purple Race Car', 'wedge', '#8a5ad8', '#14151a', 620, 484, 'garage'],
    ['Green Pickup', 'truck', '#2f9a7a', '#f8e4b1', 706, 322, 'garage'],
    ['Dump Truck', 'truck', '#3f9e4d', '#5a6b5a', 186, 161, 'garage'],
    ['Island Taxi', 'sedan', '#f2b93b', '#14151a', 880, 322, 'garage'],
    ['Go-Kart Green', 'buggy', '#3fae5a', '#121c3c', 793, 484, 'garage'],
    ['Go-Kart Pink', 'buggy', '#ee88aa', '#121c3c', 880, 484, 'garage'],
    ['Go-Kart Purple', 'buggy', '#8a5ad8', '#121c3c', 966, 484, 'garage'],
    // V0.58 fill-out (Dave, Nov 23 2026: fill the Garage with interesting vehicles): every bay taken
    ['Red Monster Truck', 'monster', '#d23a2e', '#f8e4b1', 273, 161, 'garage'],
    ['Orange Monster Truck', 'monster', '#e8a020', '#14151a', 966, 161, 'garage'],
    ['Green Monster Truck', 'monster', '#3fae5a', '#f8e4b1', 186, 322, 'garage'],
    ['Purple Monster Truck', 'monster', '#8a5ad8', '#f8e4b1', 620, 322, 'garage'],
    ['F1 Racer', 'wedge', '#e0302f', '#f4f4f4', 620, 161, 'garage'],
    ['Yellow Van', 'van', '#f2b93b', '#14151a', 793, 161, 'garage'],
    ['Cop Car', 'sedan', '#14151a', '#f4f4f4', 360, 322, 'garage'],
    ['White Tractor', 'tractor', '#f4f4f4', '#2d3036', 533, 322, 'garage'],
    ['City Taxi', 'sedan', '#f2b93b', '#14151a', 793, 322, 'garage'],
    ['Gold Race Car', 'wedge', '#e3bb63', '#14151a', 966, 322, 'garage'],
    ['Tiny Go-Kart', 'buggy', '#2f9a9a', '#121c3c', 186, 484, 'garage'],
    ['Pink Tesla', 'tesla', '#f6a6b8', '#14151a', 360, 484, 'garage'],
    ['Ice Cream Van', 'van', '#f4f4f4', '#ee88aa', 533, 484, 'garage'],
    ['Spare Dirt Bike', 'bike', '#2f6fe0', '#f2c230', 446, 161, 'garage'],
    ['Spare Rickshaw', 'rickshaw', '#e0604f', '#2f9a9a', 706, 484, 'garage'],
    ['Red Jeep', 'jeep', '#c0272d', '#14151a', 186, 645, 'garage'],
    ['Sailboat Palm', 'sailboat', '#c9a26a', '#f4ead2', 1588, 2348],
    ['Sailboat Cove', 'sailboat', '#c9a26a', '#f4ead2', 1864, 2388]
  ];

  const PLACES = [
    ['rail-station', 'E2 Express', 2000, 560, 110], ['mountains', 'The Mountains', 1920, 400, 0], ['forest', 'Pine Forest', 940, 640, 300], ['lake', 'Crystal Lake', 2830, 860, 420], ['studio', 'The Studio', 1955, 1888, 210],
    ['starvard', 'Starvard University', 1650, 800, 250], ['tawny', 'Tawny Square', 1186, 1362, 70], ['rue', 'Main Street', 1162, 1246, 150], ['french', 'Chateau', 885, 1200, 100], ['bank', 'E2 Bank', 1314, 1150, 80], ['dhaba', 'Punjabi Dhaba', 1975, 1150, 80], ['kaintayo', 'Kain Tayo', 2454, 1150, 80], ['biggym', 'The Big Gym', 2181, 1150, 80], ['tugboat', 'La Oficina', 1544, 1150, 190], ['arcade', 'The Arcade', 1146, 1150, 80], ['coffee', 'Coffee Shop', 1783, 1150, 80], ['theater', 'Cinema', 2678, 1150, 80], ['grocery', 'Corner Grocery', 1595, 1384, 80], ['garden', 'E2 Garden', 1765, 1384, 80], ['radio', 'E2 Radio', 1960, 1384, 90], ['orange', 'Orange Store', 2185, 1384, 90], ['broadway', 'Broadway', 680, 1404, 80], ['photo', "Quezza's Photo Studio", 1149, 1404, 80],
    ['comedy', 'Comedy Club', 1253, 1376, 70], ['customs', 'E2 Customs', 932, 1419, 110], ['gym', "Chadwick's Gym", 1240, 1860, 130], ['tennis', 'Tennis Court', 1064, 1824, 80], ['bball', 'Basketball Court', 1064, 1920, 80], ['park', 'Peaceful Park', 1200, 1520, 95], ['amph', 'Amphitheater', 2560, 2090, 170], ['lookout', 'Peaceful Lookout', 3440, 1610, 220], ['lighthouse', 'The Lighthouse', 3290, 2070, 210], ['beach', 'The Beach', 1600, 2240, 0], ['marina', 'E2 Marina', 1740, 2360, 90], ['westdock', 'West Dock', 210, 1245, 120], ['welcome', 'E2 Welcoming Center', 425, 1150, 80],
    ['clothes', 'Clothes Store', 620, 1150, 80],
    ['gallery', 'The Gallery', 1424, 1419, 80], ['garage', 'The Garage', 393, 1416, 110], ['town', 'Town District', 1560, 1620, 130], ['raj', "Raj's Burritos", 2514, 1480, 150], ['farm', 'E2 Farm', 550, 1700, 210],

  ];

  /* outdoors: most of the crew spend the day inside La Oficina */
  const CREW = {
    dave: { home: [1120, 1580], lines: ['Welcome to E2! I write the songs around here.', 'The view from Peaceful Lookout is unreal.', 'Grab a car and hit the beach. Any of them. They are all ours.'] },
    ray: { home: [3470, 1650], lines: ['Sit a while. The lookout is the quiet end of the island.', 'I have watched that sea for forty years. Still good.'], wander: 14 },
    sam: { home: [288, 1258], lines: ['Welcome to E2! I am Sam, I keep the welcome post here at West Dock. Ask me anything: what to do, where things are, how to earn pesos.', 'The ferry is my favorite post spot. Golden hour out here is unreal.', 'New here? Start with the Welcome Coin inside the Welcome Center, then come ask me what sounds fun. I know every corner of this island.'], wander: 30 },
    dinesh: { home: [1740, 2380], lines: ['I keep the ferry running. It mostly runs on hope and one script.', 'The dock sensors report to me every morning. So far: water. Every day, water.', 'One day this ferry takes us somewhere new. I am building the somewhere.'], wander: 36 },
  };
  /* animals and mascots that wander outdoors (art from extras.webp) */
  const CRITTERS = [{ id: 'rex', kind: 'dino', name: 'Rex', home: [1080, 1400], range: 60, lines: ['Rawr! (That means welcome to E2.)', 'Rex is the E2 mascot. The backpack is full of snacks.', 'Rex sniffs your pockets, finds nothing, and forgives you.'] },
    { id: 'bessie', kind: 'cow', name: 'Bessie', home: [480, 1660], range: 55, lines: ['Moo. (Bessie runs this farm. The humans just help.)', 'Moo moo. (Yes, the grass really is greener here.)'] },
    { id: 'woolly', kind: 'sheep', name: 'Woolly', home: [515, 1690], range: 45, lines: ['Baa. (Woolly is 90 percent fluff by volume.)', 'Baa baa. (A haircut is scheduled. Woolly has opinions.)'] },
    { id: 'cloud', kind: 'sheep', name: 'Cloud', home: [640, 1760], range: 45, lines: ['Baa. (Cloud dreams of being a pillow.)', 'Baa. (Counting sheep? Start here.)'] },
    { id: 'pickles', kind: 'pig', name: 'Pickles', home: [470, 1760], range: 50, lines: ['Oink. (Pickles found the mud. Pickles is the mud now.)', 'Oink oink. (Truffles are just fancy mud snacks.)'] },
    { id: 'truffle', kind: 'pig', name: 'Truffle', home: [545, 1745], range: 40, lines: ['Oink. (Truffle handles farm security. Naps are security too.)', 'Snort. (That means the perimeter is secure.)'] },
    { id: 'henrietta', kind: 'chicken', name: 'Henrietta', home: [660, 1680], range: 60, lines: ['Bawk bawk! (Henrietta lays the eggs for the E2 breakfast.)', 'Buk buk. (She has seen the other side of the road.)'] },
    { id: 'nugget', kind: 'chicken', name: 'Nugget', home: [430, 1700], range: 55, lines: ['Bawk. (Nugget is small but the boss of the coop.)', 'Peep. (Nugget said a bad word.)'] },
    { id: 'pecky', kind: 'chicken', name: 'Pecky', home: [585, 1720], range: 50, lines: ['Buk. (Pecky pecks first, asks questions later.)', 'Bawk! (The fence is decorative. Pecky respects it anyway.)'] },
    { id: 'ofillama', kind: 'llama', name: 'Llama', home: [440, 300], range: 70, room: 'oficina', slow: true, lines: ['...'] }];   // the office llama (Dave, Nov 23 2026): ambles slowly around La Oficina; pressing E beside it opens LlamaChat instead of a talk panel

  /* painted scenes laid on the map. solids, door and spots use the picture's own pixels (size in ref) and are scaled to w x h.
     spots: [x, y, reach, label, what, speaker ('me' = the player), lines, face (cast id or [x, y, w, h] in the picture), meets, sound] */
  const SCENES = [
    /* Raj's Burritos: the painted plaza scene is gone (Dave's call, Nov 19 2026); the truck is a prop now (see PROPS).
       This invisible scene only carries Raj's order spot, at the same world position as before. */
    { id: 'raj', img: 'blank.webp', x: 2370, y: 1452, w: 200, h: 200, ref: [200, 200],
      solids: [],
      spots: [[100, 100, 42, 'Order at', "Raj's Burritos", 'Raj', ["Welcome to Raj's Burritos! Best burrito on the island. Also the only one.", 'One Island Special, extra guac. That is the E2 way.', 'The line moves fast. The eating takes a while.'], null]] },
    /* 3D & Games: the building and its whole plot removed (Dave's call, Nov 22 2026). The interior room def stays dormant below, unreachable. */
  ];

  /* the E2 Express stops nearest to these spots on its loop */
  const STOPS = [['E2 Express Station', 2000, 556], ['Lakeside', 3050, 1250], ['Beach Stop', 1900, 2000], ['Studio Halt', 520, 1050]];
  const JOKES = ['Why did the tugboat get promoted? It really pulled its weight.', 'I tried to drive to Crystal Lake. Turns out the car cannot swim. The boat was fine about it.', 'Chadwick told me to believe. So I believed I had already worked out.', 'The train goes all the way around the island. It is the only one here who finishes a loop.', 'I asked Dinesh to fix a bug. He said it is a feature. It bit me.'];

  /* interiors: props are [name, x, y, solid(0/1), frame]; the player walks inside x 16..w*16-16, y 40..h*16-6.
     walls are [x, y, w, h] partitions; zones are [x, y, w, h, name] and rename the place while you stand in them */

  /* Sky Islands: a separate area entered from the stone portal on Main Street.
     Tiles: 0 void, 1 grass, 2 cloud bridge, 3 path, 4 waterfall (blocked). */
  function buildSky() {
    const w = 90, h = 60, walk = new Uint8Array(w * h);
    const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < w && y < h) walk[y * w + x] = v; };
    const ti = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : walk[y * w + x];
    const blob = (cx, cy, r, v) => {
      const R = Math.ceil(r) + 2;
      for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
        const n = Math.sin(x * 1.7 + y * 2.3) * .35 + Math.cos(x * .9 - y * 1.1) * .2;
        if (Math.hypot(x - cx, (y - cy) * 1.15) < r + n) set(x, y, v);
      }
    };
    const bridge = (x0, y0, x1, y1) => {
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.2) {
            const X = Math.round(x + dx), Y = Math.round(y + dy);
            if (!ti(X, Y)) set(X, Y, 2);
          }
        }
      }
    };
    const ISL = [
      [15, 12, 8], [39, 9, 6.5], [60, 12, 6.5],
      [12, 30, 8], [39, 30, 10.5], [63, 33, 7.5],
      [21, 48, 8], [51, 48, 8],
      [27, 20, 5.2], [51, 21, 6.8], [39, 45, 6],
      [8, 46, 5.2], [71, 49, 7], [80, 20, 12.5]
    ];
    ISL.forEach(s => blob(s[0], s[1], s[2], 1));
    [[0, 1], [1, 2], [0, 3], [0, 8], [1, 4], [1, 8], [1, 9], [2, 9], [2, 13],
     [3, 4], [3, 8], [3, 6], [3, 11], [4, 5], [4, 8], [4, 9], [4, 10],
     [5, 9], [5, 13], [5, 7], [5, 12], [6, 7], [6, 10], [6, 11], [7, 10], [7, 12], [9, 13]
    ].forEach(([a, b]) => bridge(ISL[a][0], ISL[a][1], ISL[b][0], ISL[b][1]));
    // Castle courtyard on Island 2
    for (let x = 58; x <= 62; x++) for (let y = 10; y <= 14; y++) if (ti(x, y)) set(x, y, 3);
    for (let x = 34; x <= 44; x++) if (ti(x, 33)) set(x, 33, 3);
    for (let y = 27; y <= 35; y++) if (ti(39, y) === 1 || ti(39, y) === 3) set(39, y, 3);
    for (let x = 68; x <= 86; x++) if (ti(x, 22)) set(x, 22, 3);
    for (let y = 16; y <= 26; y++) if (ti(80, y) === 1 || ti(80, y) === 3) set(80, y, 3);
    for (let x = 74; x <= 85; x++) if (ti(x, 18)) set(x, 18, 3);
    for (let x = 68; x <= 75; x++) if (ti(x, 49)) set(x, 49, 3);
    for (let y = 47; y <= 51; y++) if (ti(71, y) === 1 || ti(71, y) === 3) set(71, y, 3);
    for (let x = 34; x <= 44; x++) if (ti(x, 33)) set(x, 33, 3);
    for (let y = 27; y <= 35; y++) if (ti(39, y) === 1 || ti(39, y) === 3) set(39, y, 3);
    for (let x = 68; x <= 86; x++) if (ti(x, 22)) set(x, 22, 3);
    for (let y = 16; y <= 26; y++) if (ti(80, y) === 1 || ti(80, y) === 3) set(80, y, 3);
    for (let x = 74; x <= 85; x++) if (ti(x, 18)) set(x, 18, 3);
    for (let x = 68; x <= 75; x++) if (ti(x, 49)) set(x, 49, 3);
    for (let y = 47; y <= 51; y++) if (ti(71, y) === 1 || ti(71, y) === 3) set(71, y, 3);
    const falls = [];
    for (let x = 8; x <= 11; x++) if (ti(x, 36) === 1 || ti(x, 35) === 1) set(x, 36, 4);
    falls.push({ x: 8 * 16, w: 4 * 16, y0: 36 * 16, y1: 46 * 16 });
    for (let x = 18; x <= 21; x++) if (ti(x, 54)) set(x, 54, 4);
    falls.push({ x: 18 * 16, w: 4 * 16, y0: 54 * 16, y1: 60 * 16 });
    for (let x = 38; x <= 41; x++) if (ti(x, 50)) set(x, 50, 4);
    falls.push({ x: 38 * 16, w: 3 * 16, y0: 50 * 16, y1: 58 * 16 });
    return { w, h, walk, falls };
  }
  const SKY = buildSky();

  const ROOMS = {
    skycastle: {
      name: 'Sky Castle',
      fit: 'contain',
      charScale: 1.4,
      bg: 'room-skycastle.jpg',
      pw: 768,
      ph: 512,
      ref: [768, 512],
      inset: [40, 90, 40],
      dx: 384,
      exitW: 80,
      doors: [],
      props: [
        ['zeldaThrone', 366, 92, 1],
        ['zeldaChest', 130, 206, 1, 0],
        ['zeldaChest', 614, 206, 1, 0],
        ['zeldaChest', 566, 116, 1, 0],
        ['zeldaSwitch', 228, 350, 0, 0],
        ['zeldaPot', 110, 298, 1, 0],
        ['zeldaPot', 150, 298, 1, 0],
        ['zeldaPot', 598, 298, 1, 0],
        ['zeldaPot', 638, 298, 1, 0],
        ['zeldaPot', 248, 420, 1, 0],
        ['zeldaPot', 496, 420, 1, 0],
        ['zeldaTorch', 232, 180, 1, 0],
        ['zeldaTorch', 524, 180, 1, 0],
        ['zeldaTorch', 232, 320, 1, 0],
        ['zeldaTorch', 524, 320, 1, 0]
      ],
      npcs: [
        ['king', 315, 132, [
          "It's dangerous to go alone! Take the Master Sword from the chest in the west wing.",
          "Welcome, brave hero, to the Sky Castle! This sanctuary has watched over E2 Island across the ages.",
          "Step upon the ancient stone floor switch to dispel the seal on the Golden Triforce relic.",
          "Smash the ceramic pots along the walls if you seek rupees or recovery hearts!"
        ], 0]
      ],
      rects: [
        [0, 0, 768, 120],
        [0, 0, 70, 512],
        [698, 0, 70, 512],
        [0, 485, 330, 27],
        [438, 485, 330, 27],
        [220, 195, 36, 40], [220, 335, 36, 40],
        [512, 195, 36, 40], [512, 335, 36, 40],
        [280, 80, 44, 55], [444, 80, 44, 55]
      ],
      spots: [
        [384, 120, 32, 'Sit on', 'the Sky Throne', 'me', ['You sit upon the ancient golden Sky Throne. A feeling of supreme majesty washes over you!', 'From this elevated throne, the entire realm of E2 World shines below.'], null, null, 'zelda_throne'],
        [144, 218, 30, 'Open', 'the Ancient Chest', 'me', ['An ornate wooden chest reinforced with ancient brass hinges.'], null, null, 'zelda_chest_sword'],
        [628, 218, 30, 'Open', 'the Royal Chest', 'me', ['A royal gilded chest adorned with heart engravings.'], null, null, 'zelda_chest_heart'],
        [580, 128, 30, 'Open', 'the Sanctum Chest', 'me', ['A radiant golden chest sealed by ancient magic.'], null, null, 'zelda_chest_triforce'],
        [120, 308, 26, 'Smash', 'Clay Pot', 'me', ['A brittle ceramic pot.'], null, null, 'zelda_pot_1'],
        [160, 308, 26, 'Smash', 'Clay Pot', 'me', ['A brittle ceramic pot.'], null, null, 'zelda_pot_2'],
        [608, 308, 26, 'Smash', 'Clay Pot', 'me', ['A brittle ceramic pot.'], null, null, 'zelda_pot_3'],
        [648, 308, 26, 'Smash', 'Clay Pot', 'me', ['A brittle ceramic pot.'], null, null, 'zelda_pot_4'],
        [258, 430, 26, 'Smash', 'Clay Pot', 'me', ['A brittle ceramic pot.'], null, null, 'zelda_pot_5'],
        [506, 430, 26, 'Smash', 'Clay Pot', 'me', ['A brittle ceramic pot.'], null, null, 'zelda_pot_6'],
        [240, 360, 26, 'Step on', 'Stone Floor Switch', 'me', ['A heavy stone pressure plate recessed into the flagstones.'], null, null, 'zelda_switch']
      ]
    },
    orangestore: {
      name: 'the Orange Store',
      fit: 'contain',
      charScale: 1.3,
      bg: 'room-orange.jpg',
      pw: 768,
      ph: 512,
      ref: [768, 512],
      inset: [40, 90, 40],
      dx: 384,
      exitW: 72,
      doors: [],
      props: [],
      npcs: [
        ['timjuice', 630, 160, [
          'Welcome to the Orange Store!',
          'Our new OrangeBook Pro and OrangePhone 18 Pro Max are the most powerful devices we have ever crafted.',
          'Try them out at any demo table, or tap the register to order with your Tippy wallet!'
        ], 0]
      ],
      rects: [
        [0, 0, 768, 140],
        [0, 0, 72, 512],
        [696, 0, 72, 512],
        [0, 485, 348, 27],
        [420, 485, 348, 27],
        [185, 185, 135, 75],
        [420, 185, 135, 75],
        [185, 305, 135, 75],
        [420, 305, 135, 75],
        [570, 140, 128, 80],
        [50, 410, 60, 60],
        [140, 435, 170, 40],
        [458, 435, 170, 40],
        [658, 410, 60, 60]
      ],
      spots: [
        [252, 270, 36, 'Try demo', 'OrangeBooks', 'me', ['Sleek aerospace aluminum chassis with Liquid Citrus XDR display.', 'The M4 Ultra chip is blazing fast. Super E2 loads in 0.01 seconds!'], null, null, 'orange_demo_books'],
        [488, 270, 36, 'Try demo', 'OrangeBook Studio', 'me', ['The flagship pro workstation with dual Pro Displays.', 'Compiled the entire E2 World map engine in 0.4 seconds!'], null, null, 'orange_demo_studio'],
        [252, 390, 36, 'Try demo', 'OrangePhone 18', 'me', ['Grade-5 titanium frame with Dynamic Slice and triple 48MP cameras.', 'Action button mapped to "Teleport to E2 Customs". Crisp!'], null, null, 'orange_demo_phones'],
        [488, 390, 36, 'Try demo', 'OrangePad Pro', 'me', ['Tandem OLED display so vibrant it feels like real paper.', 'Orange Pencil Pro with haptic feedback and squeeze gesture.'], null, null, 'orange_demo_pads'],
        [95, 270, 32, 'Browse', 'OrangePods & Watch', 'me', ['Display shelves filled with OrangePods Max and OrangeWatch Ultra.', 'Active Citrus Cancellation silences the entire room.'], null, null, 'orange_demo_audio'],
        [670, 320, 32, 'Browse', 'Orange Accessories', 'me', ['FineWoven cases, MagJuice battery packs, and braided color-matched cables.'], null, null, 'orange_demo_acc'],
        [610, 240, 36, 'Talk to Specialist', 'Tim Juice', 'Tim Juice', ['Welcome to the Orange Store! I am Tim Juice, your Island Specialist.', 'Looking for a new OrangeBook, OrangePhone, or OrangePad? We accept Tippy wallet coins!'], null, null, 'orange_checkout'],
        [225, 455, 30, 'Sit on', 'Orange Bench', 'me', ['You sit down on the plush leather bench. The free high-speed Orange Wi-Fi is incredible!']]
      ]
    },
    welcome: { name: 'E2 Welcoming Center', bg: 'room-welcome-side.jpg', pw: 768, ph: 432, ref: [1672, 941], inset: [40, 60, 40], dx: 690, exitW: 52, coin: [130, 700],
      side: { floor: 755, plats: [[335, 600, 570]] },
      /* Mission Board on the left wall, left of the mountain painting; legs on the back edge of the floor (room px). */
      props: [['missionBoard', 6, 217, 0]],
      npcs: [], rects: [],
      spots: [
        /* ref-space: board at 6,217 size 102x105, interact from the floor in front */
        [124, 738, 72, 'Read', 'the Mission Board', 'me', ['A board of island missions. Pick one and begin!'], null, null, 'missions_board']
      ] },
    radio: { charScale: 2.15, fit: 'contain', name: 'E2 Radio', bg: 'room-radio.jpg', pw: 768, ph: 512, ref: [1536, 1024], inset: [56, 120, 56], dx: 382, exitW: 52,
      props: [],
      rects: [
        [80, 100, 525, 350], [605, 320, 545, 45],
        [1045, 235, 435, 225],
        [1262, 465, 218, 300], [1228, 640, 252, 330],
        [28, 625, 175, 285] ],
      spots: [
        [340, 480, 46, 'Talk to', 'G Love', null, null, null, null, 'glove'],
        [1330, 615, 36, 'Dig through', 'the record crates', 'G Love', ['Crates on crates of E2 history. Most of it slaps.', 'Half of these are Dlaney demos. The other half are also Dlaney demos.'], 'glove'],
        [1250, 490, 32, 'Chill by', 'the couch', 'E2 Radio', ['The couch has heard every song on the station twice.', 'Best seat in the house when G Love is on a roll.']] ],
      npcs: [] },
    oficina: { name: 'La Oficina', bg: 'room-oficina.jpg', pw: 972, ph: 404, ref: [1944, 809], inset: [60, 132, 44], dx: 583,
      props: [['llama', 890, 340, 1], ['bigmgr', 742, 132, 1], ['mgrdesk', 655, 134, 1]],
      rects: [
        [0, 748, 1085, 61], [1250, 748, 694, 61],
        [60, 292, 338, 16], [60, 498, 338, 16],
        [398, 95, 14, 120], [398, 308, 14, 117], [398, 514, 14, 126],
        [170, 108, 145, 88], [170, 338, 145, 88], [170, 522, 148, 92],
        [732, 290, 244, 160],
        [1320, 395, 115, 55], [1500, 390, 115, 60], [1680, 390, 115, 60],
        [1325, 525, 110, 70], [1500, 530, 120, 70], [1685, 530, 105, 70],
        [572, 588, 82, 124], [688, 582, 184, 126],
        [648, 648, 34, 58], [873, 648, 34, 58], [1838, 658, 52, 62] ],
      spots: [
        [860, 90, 45, 'Check', 'Goals', null, null, null, null, 'goals'],
        [1225, 90, 45, 'Open', 'Tasks', null, null, null, null, 'hub'],
        [1600, 90, 45, 'Check', 'Analytics', null, null, null, null, 'analytics'],
        [245, 160, 32, 'View', "Henri's computer", null, null, null, null, 'design'],
        [245, 380, 32, 'View', "Dave's computer", null, null, null, null, 'davepage'],
        [245, 565, 32, 'View', "Harsh's computer", null, null, null, null, 'dhpage'],
        [1378, 422, 32, 'View', "Sally's computer", null, null, null, null, 'sallydesk'],
        [1558, 420, 32, 'View', "Chadwick's computer", null, null, null, null, 'chadwickdesk'],
        [1738, 422, 32, 'View', "Dinesh's computer", null, null, null, null, 'dineshdesk'],
        [1572, 315, 40, 'View', "Mike's computer", null, null, null, null, 'mikedesk'],
        [1376, 315, 40, 'View', "Sam's computer", null, null, null, null, 'samdesk'],
        [1560, 565, 32, 'View', "Steve's computer", null, null, null, null, 'stevedesk'],
        [1738, 565, 32, 'View', "Tippy's computer", null, null, null, null, 'commerce'],
        [592, 720, 25, 'Buy', 'a drink', 'me', ['The vending machine hums. Purple drink acquired. Refreshing.', 'Still purple. Still good.']] ],
      npcs: [['henri', 185, 100, ['Bonjour! I am Henri, the designer. This board is the whole look of E2.', 'Every color on the island started as a swatch right here.', 'A baguette is also a design tool. Trust me.'], true],
        ['mike', 845, 180, ['I am Mike, the CEO trainee. Ask me anything. Then ask someone who knows.', 'One day all of this will be mine. Or at least a desk.']],
        ['sam', 736, 288, ['Posted! The island is trending again.', 'Stand still, that is good light. Okay, posted.', 'I run the socials. If it happened on E2, I filmed it.']],
        ['sally', 350, 180, ['I sing lead. Come to the Amphitheater show tonight.', 'La Oficina is open late tonight.', 'Race you to Crystal Lake after work!']],
        ['chadwick', 425, 120, ['Believe. That is the whole talk. It still takes me an hour.', 'My gym is down by the beach road. Go lift something.']],
        ['dinesh', 869, 240, ['Lead dev. I wrote half of this island in my head.', 'If the train ever stops, it was not me.', 'The Library never really closes.'], true]] },
    chateau: { name: 'Chateau', bg: 'room-chateau.jpg?v=2', pw: 834, ph: 350, ref: [1854, 779], inset: [36, 115, 36], dx: 417, exitW: 380, doorY: 158,
      doors: [[113, 'dave'], [214, 'harsh'], [315, 'asif'], [417, 'raj'], [518, 'tony'], [619, 'ermalieh'], [720, 'subhadeep']],
      props: [], npcs: [],
      rects: [
        [0, 0, 1854, 320],
        [70, 370, 75, 205], [75, 540, 80, 125],
        [1718, 210, 75, 140], [1705, 370, 110, 205], [1715, 540, 80, 125]
      ] },
    dave: { name: "Dave's Room", bg: 'room-dave.webp', pw: 352, ph: 235, ref: [1924, 1282], inset: [70, 300, 75], dx: 169, exitW: 40, props: [['closet', 88, 176, 1]], npcs: [],
      rects: [[0, 1190, 705, 92], [1145, 1190, 779, 92], [140, 255, 250, 420], [585, 290, 525, 180], [785, 400, 120, 130], [1310, 290, 380, 260], [1710, 140, 125, 270], [1500, 500, 260, 100], [1140, 265, 150, 185], [1180, 660, 230, 150], [1405, 590, 80, 170], [1410, 770, 130, 150], [1205, 820, 190, 130], [1500, 655, 120, 150], [1740, 845, 110, 185], [1450, 940, 340, 230], [110, 790, 300, 300], [45, 990, 130, 170], [630, 1080, 110, 110], [1110, 1080, 110, 110]],
      spots: [[848, 495, 95, 'View', "Dave's computer", null, null, null, null, 'davepage'], [560, 1160, 80, 'Open', 'the Closet', 'me', ['Your clothes are in here. Try a new look!'], null, null, 'clothes_closet']] },
    harsh: { name: "Harsh's Room", bg: 'room-harsh.jpg', pw: 352, ph: 235, ref: [1024, 683], inset: [35, 160, 40], dx: 172, exitW: 40, props: [['closet', 79, 162, 1]], npcs: [],
      rects: [[0, 630, 384, 53], [616, 630, 408, 53], [390, 565, 30, 70], [580, 565, 30, 70], [325, 570, 65, 50], [610, 570, 65, 50], [60, 160, 200, 240], [65, 385, 185, 30], [250, 220, 80, 80], [30, 110, 50, 70], [330, 170, 335, 130], [450, 240, 90, 100], [640, 175, 60, 85], [690, 200, 35, 100], [730, 305, 240, 55], [930, 240, 50, 80], [925, 345, 60, 90], [900, 450, 75, 120], [628, 490, 85, 75], [720, 515, 100, 55], [820, 490, 85, 75], [120, 415, 95, 155], [25, 430, 90, 150]],
      spots: [[500, 330, 72, 'View', "Harsh's computer", null, null, null, null, 'dhpage'], [850, 366, 64, 'Watch', 'Harsh From India', null, null, null, null, 'harshvid'], [275, 600, 52, 'Open', 'the Closet', 'me', ['Your clothes are in here. Try a new look!'], null, null, 'clothes_closet']] },
    asif: { name: "Asif's Room", bg: 'room-asif.jpg', pw: 352, ph: 235, ref: [1024, 682], inset: [35, 160, 40], dx: 172, exitW: 40, props: [['closet', 79, 162, 1]], npcs: [],
      rects: [[0, 630, 384, 52], [616, 630, 408, 52], [390, 565, 30, 70], [580, 565, 30, 70], [325, 570, 65, 50], [610, 570, 65, 50], [60, 180, 180, 215], [235, 230, 75, 65], [25, 435, 80, 150], [65, 435, 145, 115], [220, 450, 55, 120], [330, 180, 260, 115], [420, 230, 70, 85], [645, 195, 110, 70], [760, 160, 215, 175], [735, 275, 25, 50], [690, 445, 145, 75], [730, 515, 100, 55], [678, 530, 70, 65], [815, 535, 70, 65], [840, 395, 115, 90], [900, 470, 70, 115]],
      spots: [[275, 600, 52, 'Open', 'the Closet', 'me', ['Your clothes are in here. Try a new look!'], null, null, 'clothes_closet']] },
    raj: { name: "Raj's Room", bg: 'room-raj.jpg', pw: 384, ph: 214, ref: [1024, 571], inset: [35, 135, 40], dx: 188, exitW: 40, props: [['closet', 86, 142, 1]], npcs: [],
      rects: [[0, 528, 395, 43], [608, 528, 416, 43], [390, 475, 30, 55], [580, 475, 30, 55], [320, 480, 65, 45], [615, 480, 65, 45], [35, 360, 75, 110], [45, 215, 65, 55], [105, 165, 200, 220], [300, 215, 65, 55], [105, 345, 155, 120], [265, 440, 45, 45], [370, 180, 120, 215], [655, 185, 295, 100], [855, 255, 100, 130], [745, 235, 84, 105], [745, 365, 210, 95], [690, 400, 45, 60], [628, 400, 65, 65]],
      spots: [[275, 500, 50, 'Open', 'the Closet', 'me', ['Your clothes are in here. Try a new look!'], null, null, 'clothes_closet']] },
    tony: { name: "Tony's Room", bg: 'room-tony.jpg', pw: 384, ph: 215, ref: [1024, 572], inset: [35, 135, 40], dx: 188, exitW: 40, props: [['closet', 86, 142, 1]], npcs: [],
      rects: [[0, 528, 395, 44], [608, 528, 416, 44], [390, 475, 30, 55], [580, 475, 30, 55], [320, 480, 65, 45], [615, 480, 65, 45], [60, 185, 295, 100], [350, 215, 58, 60], [155, 220, 100, 100], [120, 325, 90, 120], [25, 330, 90, 120], [580, 185, 70, 60], [705, 150, 205, 175], [900, 185, 50, 55], [600, 325, 105, 135], [745, 360, 90, 75], [870, 325, 105, 135]],
      spots: [[275, 500, 50, 'Open', 'the Closet', 'me', ['Your clothes are in here. Try a new look!'], null, null, 'clothes_closet']] },
    ermalieh: { name: "Ermalieh's Room", bg: 'room-ermalieh.jpg', pw: 352, ph: 235, ref: [1024, 682], inset: [35, 160, 40], dx: 172, exitW: 40, props: [['closet', 79, 162, 1]], npcs: [],
      rects: [[0, 630, 384, 52], [616, 630, 408, 52], [390, 565, 30, 70], [580, 565, 30, 70], [320, 570, 65, 50], [605, 570, 65, 50], [60, 160, 185, 220], [95, 370, 125, 40], [245, 210, 65, 65], [30, 435, 75, 150], [110, 435, 70, 150], [335, 155, 210, 115], [400, 235, 50, 40], [580, 170, 210, 95], [780, 190, 105, 105], [905, 270, 55, 60], [905, 125, 65, 110], [825, 385, 160, 75], [600, 445, 98, 125], [700, 530, 100, 55], [805, 445, 95, 125], [890, 465, 65, 110]],
      spots: [[275, 600, 52, 'Open', 'the Closet', 'me', ['Your clothes are in here. Try a new look!'], null, null, 'clothes_closet']] },
    subhadeep: { name: "Subhadeep's Room", bg: 'room-subhadeep.jpg', pw: 352, ph: 235, ref: [1024, 683], inset: [35, 160, 40], dx: 172, exitW: 40, props: [['closet', 79, 162, 1]], npcs: [],
      rects: [[0, 630, 384, 53], [616, 630, 408, 53], [375, 560, 33, 70], [575, 560, 33, 70], [305, 570, 65, 50], [610, 570, 65, 50], [135, 175, 190, 215], [145, 385, 180, 40], [35, 230, 100, 115], [25, 430, 95, 155], [25, 345, 105, 75], [325, 240, 45, 95], [365, 220, 300, 125], [465, 265, 90, 120], [660, 240, 50, 95], [710, 300, 235, 55], [930, 240, 50, 75], [925, 335, 50, 65], [710, 445, 100, 75], [705, 515, 155, 70], [805, 365, 165, 220], [925, 545, 50, 65]],
      spots: [[275, 600, 52, 'Open', 'the Closet', 'me', ['Your clothes are in here. Try a new look!'], null, null, 'clothes_closet']] },
    gym: { name: "Chadwick's Gym", style: 'gym', w: 22, h: 13, props: [['ring', 144, 70, 1], ['rack', 24, 44, 1], ['rack', 64, 44, 1], ['bag', 250, 36, 1], ['bag', 280, 36, 1], ['bag', 310, 36, 1], ['hoop', 300, 110, 1], ['rack', 24, 150, 1], ['bench', 70, 164, 1]], npcs: [['jen', 60, 110, ['I only come here for the smoothies.', 'Chadwick says the ring is open. I say my back is closed.']]] },
    customs: { name: 'E2 Customs', bg: 'room-customs.jpg', pw: 1024, ph: 576, ref: [1672, 941], inset: [36, 110, 36], dx: 512, exitW: 110, props: [], npcs: [],
      rects: [
        [0, 0, 1672, 130], [0, 0, 44, 941], [1628, 0, 44, 941], [0, 897, 600, 44], [1072, 897, 600, 44],
        [175, 215, 330, 265], [70, 300, 85, 190], [640, 205, 305, 225], [955, 265, 85, 225],
        [1120, 215, 450, 130], [1150, 265, 40, 200], [1470, 265, 40, 200], [1560, 360, 70, 150], [1210, 640, 400, 155]
      ],
      spots: [[330, 545, 48, "Step into the", "paint booth", "me", ["Fresh paint, any color you can name. The booth smells like a new car and bold decisions.", "Every famous color on the island rolled out of this booth."], null, null, "customs_paint"], [790, 495, 48, "Browse the", "wheel rack", "me", ["Silver, gold, black, chrome. The gold ones are famous around here.", "New wheels change everything. That is just science."], null, null, "customs_wheels"], [1330, 545, 48, "Check the", "tuning bay", "me", ["The lift is rated for anything on the island. Even the monster truck. Especially the monster truck.", "Tunes, turbos, and a dyno chart that only goes up."], null, null, "customs_tune"]] },
    biggym: { name: 'The Big Gym', bg: 'room-gym.jpg?v=2', pw: 1024, ph: 573, ref: [1661, 930], inset: [30, 100, 30], dx: 478, exitW: 45, water: [[1117, 192, 390, 238], [1432, 274, 170, 170]], props: [], npcs: [],
      rects: [
        [100, 165, 170, 135], [310, 165, 170, 135], [100, 330, 140, 110], [310, 330, 140, 110],
        [70, 440, 180, 55], [280, 440, 180, 55], [80, 520, 155, 140], [295, 520, 155, 140],
        [60, 680, 135, 110], [265, 690, 115, 90], [370, 665, 80, 120],
        [685, 150, 90, 48], [800, 150, 90, 48], [575, 105, 55, 70], [935, 105, 55, 70],
        [490, 615, 190, 175],
        [0, 885, 700, 45], [850, 885, 811, 45]
      ],
      spots: [

        [500, 280, 45, 'Lift on the', 'weights', 'me', ['Heavy iron, Olympic bars, and racks for days. The west wall is where the island gets strong.', 'One more rep. Light weight, baby!']],
        [790, 330, 40, 'Run on the', 'treadmill', 'me', ['Twin treadmills under the windows, screens glowing. The left one squeaks at high speed.', 'Running with a view of the whole gym floor.']],
        [1200, 470, 45, 'Dip your toes in the', 'pool', 'me', ['Crystal clear water, open from wall to wall since the lane ropes came out. It smells like a real pool hall in here.', 'The water is calling. Cannonballs get the deep end.']],
        [1490, 475, 32, 'Relax in the', 'hot tub', 'me', ['Warm, bubbling, and exactly what your legs ordered after leg day.', 'Steam, jets, peace.']],
        [585, 830, 40, 'Order at the', 'smoothie bar', 'me', ['Protein shakes, fruit smoothies, and a fridge full of cold drinks.', 'A cold strawberry banana shake hits the spot!']]
      ]
    },
    bank: { name: 'E2 Bank', bg: 'room-bank.jpg', pw: 508, ph: 408, ref: [1017, 816], inset: [48, 218, 42], dx: 282, props: [], npcs: [
        ['jen', 240, 150, ['Good day! Welcome to E2 Bank teller window 1.', 'Need to make a deposit, cashier check, or check your balance?', 'Our new touchscreen ATMs on your right also dispense cash instantly!'], 1],
        ['dinesh', 320, 150, ['Welcome! Foreign exchange, wire transfers, and crypto conversions.', 'E2 Gold Bullion exchange rates are up 4.8% today on the market.', 'I just wired a million credits to Tawny Square with zero latency!'], 1],
        ['marty', 388, 205, ["Welcome to E2 Commercial Banking! I'm Manager Marty.", 'Looking to take out a construction loan for Main Street, or buy island bonds?', 'I gave Dave a loan for the Express Train. Best investment we ever made!'], 1],
        ['mike', 254, 280, ['Welcome to E2 Bank! Stand by for security screening.', 'Cash withdrawals and ATMs are located in the customer wing on your right.', 'Everything is peaceful today. Exactly how we like it.'], 0],
        ['chadwick', 85, 320, ['Halt! Bank security. The vault stays locked while I am on duty.', 'Over 500 bars of pure E2 bullion and municipal reserve are secured here.', 'Keep your hands off the vault wheel unless you have Level 5 clearance.'], 1]
      ],
      rects: [
        [0, 740, 500, 76], [630, 740, 387, 76],
        [300, 245, 415, 100],
        [72, 288, 60, 74], [82, 372, 60, 150],
        [835, 318, 100, 128], [835, 503, 100, 128]
      ],
      spots: [
        [885, 470, 26, 'Use', 'ATM', 'me', ['The E2 Bank ATM. Your real Tippy account lives here.'], null, null, 'atm'],
        [885, 655, 26, 'Use', 'ATM', 'me', ['The E2 Bank ATM. Your real Tippy account lives here.'], null, null, 'atm'],
        [508, 380, 30, 'Say hi to', 'the teller', 'me', ['The teller beams. "Welcome to E2 Bank. Tippy accounts at the ATMs, best rates on the island."', 'The big coin on the wall is Tippy himself. He loves this branch.'], null, null, null]
      ] },
    arcade: { name: 'The Arcade', bg: 'room-arcade.jpg', pw: 542, ph: 366, ref: [1084, 732], inset: [38, 58, 34], dx: 271, exitW: 52, props: [], npcs: [],   // dx/exitW aligned to the painted doorway (Dave, Nov 23 2026: the door was broken, could not walk out from the left half of the doorway)
      rects: [
        [0, 668, 500, 64], [645, 668, 439, 64],
        [70, 100, 280, 155], [390, 195, 290, 70],
        [352, 182, 40, 75], [678, 182, 42, 75],
        [760, 100, 255, 190],
        [72, 392, 86, 185], [42, 582, 50, 70], [112, 612, 130, 48],
        [733, 458, 264, 142], [812, 612, 135, 48], [982, 582, 50, 70]
      ],
      spots: [
        [70, 284, 30, 'Play', 'Asteroids', null, null, null, null, 'cab:ast'],
        [115, 284, 30, 'Play', 'Breakout', null, null, null, null, 'cab:brk'],
        [160, 284, 30, 'Play', 'Rail Runner', null, null, null, null, 'cab:rail'],
        [205, 284, 30, 'Play', 'Snake', null, null, null, null, 'cab:snk'],
        [250, 284, 30, 'Play', 'Flappy Flight', null, null, null, null, 'cab:flp'],
        [295, 284, 30, 'Play', 'E2 World', null, null, null, null, 'cab:e2'],
        [430, 300, 24, 'Say hi to', 'the counter', 'me', ['"Welcome to the Arcade. Prizes live behind the glass. The good stuff costs a lot of tickets."'], null, null, null],
        [560, 292, 28, 'Open', 'the big screen', 'me', ['The big screen runs the E2 scoreboard.'], null, null, 'scoreboard'],
        [852, 320, 28, 'Play', 'Beach Run!', null, null, null, null, 'beachrun'],
        [918, 320, 28, 'Play', 'Ridge Runner', null, null, null, null, 'ridgerunner'],
        [115, 605, 24, 'Try', 'the claw machine', 'me', ['The claw feels strong today. It is not strong today.'], null, null, null],
        [865, 529, 150, 'Play', 'Air Hockey', null, null, null, null, 'pong']
      ] },
    coffee: { name: 'Coffee Shop', bg: 'room-coffee.jpg', pw: 590, ph: 393, ref: [1179, 786], inset: [40, 95, 40], dx: 294, props: [], npcs: [['bea', 150, 122, ['Hi! Welcome in. The usual, or feeling brave today?', 'Our cold brew could wake the whole island. It basically does.', 'Beans are roasted right here every morning. Smell that?'], 1], ['noah', 435, 205, ['Best seat in the house for people watching.', 'I am on my second cup. No regrets.']]],

      rects: [
        [85, 195, 460, 105], [545, 80, 175, 150], [720, 155, 355, 100], [1045, 95, 70, 135],
        [95, 335, 175, 125], [95, 495, 175, 125], [925, 335, 165, 125],
        [35, 585, 100, 110], [975, 525, 115, 165],
        [0, 705, 515, 81], [660, 705, 519, 81]
      ],
      spots: [[300, 345, 30, 'Order at', 'the counter', 'me', ['"One island roast, coming up. Pastries are on the tray by the window."', 'The coffee here could wake the lake.'], null, null, null]] },
    theater: { name: 'Cinema', bg: 'room-theater.jpg', pw: 614, ph: 410, ref: [1536, 1024], inset: [22, 26, 22], dx: 306, exitW: 48, props: [], npcs: [],
      rects: [
        [170, 55, 1200, 340],
        [205, 505, 445, 345], [855, 505, 455, 345],
        [0, 905, 680, 119], [855, 905, 681, 119]
      ],
      spots: [[768, 460, 40, 'Watch', 'Studio videos', 'me', ['Now showing: the island premiere. The popcorn is imaginary but the seats are real.'], null, null, 'studio']] },
    grocery: { name: 'Corner Grocery', bg: 'room-grocery.jpg', pw: 612, ph: 410, ref: [1531, 1024], inset: [50, 110, 50], dx: 303, exitW: 28, props: [], npcs: [],
      rects: [[115, 100, 245, 255], [360, 260, 65, 95], [425, 100, 660, 235], [1085, 260, 70, 95], [1155, 100, 260, 255], [1415, 100, 70, 255], [250, 338, 420, 187], [845, 338, 420, 187], [113, 538, 513, 283], [913, 538, 533, 283], [610, 750, 55, 70], [875, 750, 55, 70], [0, 945, 685, 79], [830, 945, 701, 79]],   // the two produce stands (measured off the room painting) and their end plants are solid (Dave, Nov 23 2026: nobody walks on the groceries)
      spots: [[200, 580, 32, "Pick up", "Crispy Red Apple ($2)", "me", ["You placed a crisp Red Apple into your shopping basket ($2). Bring it to checkout when ready!"], null, null, "grocery_apple"], [200, 745, 32, "Pick up", "Sweet Bananas ($3)", "me", ["You added a ripe bunch of sweet bananas to your shopping basket ($3)."], null, null, "grocery_banana"], [590, 680, 32, "Pick up", "Garden Carrots ($2)", "me", ["You picked up fresh crunchy garden carrots ($2)."], null, null, "grocery_carrots"], [590, 580, 32, "Pick up", "Sweet Grapes ($4)", "me", ["You added a bunch of seedless purple grapes ($4) to your basket."], null, null, "grocery_grapes"], [900, 580, 32, "Pick up", "Fresh Broccoli ($3)", "me", ["You picked crisp green broccoli florets ($3) from the display."], null, null, "grocery_broccoli"], [900, 680, 32, "Pick up", "Bell Peppers ($2.50)", "me", ["You placed colorful crisp bell peppers ($2.50) into your basket."], null, null, "grocery_peppers"], [1380, 680, 32, "Pick up", "Strawberries ($4.50)", "me", ["You picked a pint of sweet organic strawberries ($4.50)."], null, null, "grocery_strawberries"], [200, 375, 32, "Pick up", "Warm Baguette ($3.50)", "me", ["You grabbed a warm French baguette ($3.50) fresh from the bakery rack."], null, null, "grocery_baguette"], [500, 350, 32, "Pick up", "Fresh Milk ($4)", "me", ["You pulled a cold jug of farm fresh whole milk ($4) from the fridge."], null, null, "grocery_milk"], [760, 350, 32, "Pick up", "Aged Cheddar ($5.50)", "me", ["You picked a wedge of sharp aged cheddar cheese ($5.50)."], null, null, "grocery_cheese"], [1000, 350, 32, "Pick up", "Fruit Juice ($3)", "me", ["You took a chilled bottle of citrus fruit juice ($3) from the cooler."], null, null, "grocery_juice"], [760, 450, 32, "Pick up", "Artisan Pasta ($4)", "me", ["You grabbed a box of Italian semolina pasta and sauce ($4)."], null, null, "grocery_pasta"], [260, 775, 34, "Checkout at", "the register", "me", ["Ring ring! Welcome to the Corner Grocery checkout counter."], null, null, "grocery_checkout"]] },
    garden: { name: 'E2 Garden', bg: 'room-garden.jpg', pw: 610, ph: 405, ref: [1528, 1016], inset: [55, 100, 55], dx: 305,
      doors: [[319, 'gardenback']],
      props: [], npcs: [],
      rects: [
        [190, 120, 330, 170], [585, 175, 120, 115], [890, 175, 115, 115], [1030, 165, 375, 135],
        [200, 360, 490, 95], [870, 360, 475, 95],
        [200, 545, 490, 100], [870, 545, 475, 100],
        [200, 675, 490, 85], [870, 675, 475, 85],
        [175, 870, 450, 85], [630, 880, 40, 75], [915, 880, 80, 75], [990, 870, 415, 85],
        [55, 230, 80, 540], [1393, 230, 80, 540],
        [0, 940, 660, 76], [870, 940, 658, 76]
      ],
      spots: [
        [280, 305, 26, 'Browse', 'the seed wall', 'me', ['Packets for everything the island grows, and a few things it probably should not.', 'Next season starts with one little packet.']],
        [1190, 335, 28, 'Say hi at', 'the checkout', 'me', ['"Welcome to E2 Garden. The back garden is through the doors up top, past the hydrangeas."', 'Cut flowers are wrapped in paper, the way they should be.']],
        [764, 460, 30, 'Smell', 'the flowers', 'me', ['Everything here is blooming at once. This shop never has an off season.', 'The sunflowers are showing off again.']]
      ] },
    gardenback: { name: 'E2 Garden Back', bg: 'room-gardenback.jpg', pw: 613, ph: 410, ref: [1533, 1024], inset: [55, 40, 55], dx: 306, exitW: 40, props: [], npcs: [],
      rects: [
        [95, 55, 245, 185], [340, 10, 360, 110], [795, 60, 675, 195], [375, 185, 365, 75],
        [240, 360, 455, 75], [850, 360, 455, 75],
        [240, 490, 455, 70], [850, 490, 455, 70],
        [240, 610, 455, 70], [850, 610, 455, 70],
        [240, 730, 455, 75], [850, 730, 455, 75],
        [55, 240, 85, 560], [1393, 240, 85, 560],
        [585, 885, 105, 120], [880, 885, 105, 120],
        [0, 840, 650, 184], [850, 840, 683, 184]
      ],
      spots: [
        [210, 275, 26, 'Pot', 'a plant', 'me', ['The potting bench: soil, pots, and one very patient watering can.', 'Everything on this bench is mid-grow.']],
        [1150, 275, 30, 'Rest under', 'the big tree', 'me', ['The oldest tree in the garden, shading half the back beds.', 'Someone carved a tiny E2 into the trunk years ago.']],
        [770, 480, 30, 'Smell', 'the flowers', 'me', ['The back garden is where the shop stock grows up.', 'Bees everywhere, all of them union.']]
      ] },
    broadway: { name: 'Broadway', bg: 'room-broadway.jpg', pw: 640, ph: 446, ref: [1425, 992], inset: [70, 90, 70], dx: 320, props: [], npcs: [],
      rects: [
        [120, 130, 1185, 120],
        [255, 425, 385, 280], [790, 425, 385, 280],
        [185, 800, 170, 55], [1075, 800, 170, 55],
        [115, 785, 55, 75], [1255, 785, 55, 75],
        [0, 860, 630, 132], [795, 860, 630, 132]
      ],
      spots: [
        [712, 440, 30, 'Watch', 'the stage', 'me', ['Tonight: a love story on a balcony, with one very committed tree.', 'The set took Harsh three weeks. The tree took four.']],
        [712, 760, 30, 'Take', 'a seat', 'me', ['Red velvet, gold trim, and not a bad seat in the house.', 'The center aisle seat is the worst-kept secret on the island.']]
      ] },
    /* Quezza's Video Studio (Dave's painting, Nov 22 2026): replaces the old
       procedural photo room. Quezza is painted behind the reception desk;
       her talk spot crops her face out of the painting for the dialog. */
    photo: { name: "Quezza's Video Studio", bg: 'room-photo.jpg', pw: 1024, ph: 576, ref: [1671, 941], inset: [36, 110, 36], dx: 512, exitW: 90, props: [], npcs: [],
      rects: [
        [0, 0, 1671, 120], [0, 0, 44, 941], [1627, 0, 44, 941], [0, 897, 690, 44], [980, 897, 691, 44],
        [165, 120, 320, 260], [515, 80, 645, 300], [1175, 120, 415, 280],
        [170, 385, 340, 310], [80, 325, 100, 340], [1105, 540, 370, 165], [1490, 395, 100, 300],
        [585, 740, 110, 135], [970, 740, 110, 135]
      ],
      spots: [
        [340, 735, 34, 'Talk to', 'Quezza', 'Quezza', ["Welcome to Quezza's Video Studio! Photos, videos, green screen magic, we do it all.", 'That green screen can put you anywhere. A beach, the moon, inside a volcano. Stand in the middle and dream big.', 'Need a portrait? The light in here makes everyone look like the best version of themselves.', 'The edit bay is where the real magic happens. Three monitors, zero mercy for bad takes.'], [285, 460, 145, 135]],
        [838, 435, 32, 'Pose on', 'the green screen', 'me', ['Green screen rules: do not wear green. I learned that the hard way.', 'Somewhere out there, I am surfing a volcano right now.']],
        [1380, 445, 34, 'View', "Quezza's store", null, null, null, null, 'quezzastore']
      ] },
    garage: { name: 'The Garage', bg: 'room-garage4.webp', pw: 1152, ph: 768, ref: [1536, 1024], inset: [40, 95, 40], dx: 467, exitW: 150, props: [], npcs: [],
      rects: [
        [0, 0, 1536, 105], [0, 0, 50, 1024], [1486, 0, 50, 1024],
        [0, 905, 507, 119], [737, 905, 799, 119]
      ],
      spots: [
        [768, 309, 34, 'Read', 'the bay numbers', 'me', ['Every bay has its number painted right on the floor. First come, first parked.', 'Thirty one bays. The Garage crew counts them every morning, just to be sure.']],
        [768, 525, 36, 'Count', 'the bays', 'me', ['Thirty one bays, and every one of them earns its keep.', 'Pick a ride, any ride. They all run, and they are all free to borrow.']],
        [622, 872, 34, 'Look at', 'the big door', 'me', ['The big roller door. Drive out slow, the forecourt is right outside.', 'Sam\'s monster truck parks out front. She lets people sit in it. Sometimes.']]
      ] },
    gallery: { name: 'The Gallery', bg: 'room-gallery.webp', pw: 1024, ph: 572, ref: [1678, 937], inset: [36, 100, 36], dx: 512, exitW: 80, props: [], npcs: [],
      rects: [
        [0, 0, 1678, 470], [0, 0, 110, 937], [1568, 0, 110, 937],
        [0, 880, 760, 57], [918, 880, 760, 57],
        [205, 480, 200, 120], [200, 730, 200, 62], [1270, 730, 200, 62],
        [990, 455, 48, 100], [1285, 455, 48, 100], [405, 465, 55, 120], [1520, 650, 60, 150]
      ],
      spots: [
        [856, 548, 42, 'Look at', 'the E2 World mural', 'me', ['Everyone is welcome. That is the whole idea, painted big enough to read from the door.', 'Nine friends, one island, and room for whoever walks in next.']],
        [340, 640, 36, 'Look at', 'the old photos', 'me', ['Sepia streets, brave little airplanes, and a capitol that has seen things.', 'Half the town swears one of those pilots is Sam. She neither confirms nor denies.']],
        [607, 530, 34, 'Look at', 'the coast paintings', 'me', ['The coast north of the island, and the temple hill at golden hour.', 'Painted from the ferry. You can tell by the gentle tilt.']],
        [1192, 530, 34, 'Look at', 'the street paintings', 'me', ['A street in the old town, and the forest path behind the farm.', 'The forest one changes with the light. Come back at sunset.']],
        [1355, 520, 36, 'Look at', 'the sports photos', 'me', ['Soccer on the square, basketball by the gym, and one very committed skier.', 'The skier photo was taken exactly one second before the fall.']]
      ] },
    clothes: { name: 'Clothes Store', bg: 'room-clothes.webp', pw: 768, ph: 512, ref: [1536, 1024], inset: [36, 100, 36], dx: 384, exitW: 64, props: [], npcs: [],
      rects: [
        [0, 0, 1536, 105], [0, 0, 40, 1024], [1496, 0, 40, 1024],
        [0, 950, 660, 74], [876, 950, 660, 74],
        [60, 100, 540, 295], [960, 100, 420, 295], [1310, 80, 190, 320],
        [40, 300, 95, 470], [1401, 300, 95, 470],
        [615, 130, 330, 285],
        [290, 540, 320, 255], [925, 540, 320, 255],
        [40, 800, 115, 150], [1381, 800, 115, 150]
      ],
      spots: [
        [768, 478, 55, 'Pick', 'Clothes (Tailor)', 'Tailor', ['"Welcome to the Island Boutique! Pick any outfit you like — it\'s completely free!"'], null, null, 'clothes_all'],
        [330, 462, 50, 'Select', 'Mens Clothes', 'me', ['Browse the Mens Collection!'], null, null, 'clothes_boys'],
        [1150, 462, 50, 'Select', 'Womens Clothes', 'me', ['Browse the Womens Collection!'], null, null, 'clothes_girls'],
        [1400, 462, 45, 'Try on', 'Fitting Room Outfits', 'me', ['Step inside the mirror to try on any outfit!'], null, null, 'clothes_fitting'],
        [450, 838, 45, 'Pick', 'Display Clothes', 'me', ['Browse all outfits!'], null, null, 'clothes_all']
      ] },
    comedy: { name: 'Comedy Club', style: 'club', w: 18, h: 13, props: [['stageIn', 88, 34, 0], ['mic', 150, 40, 0], ['seat', 60, 100, 1], ['seat', 90, 100, 1], ['seat', 120, 100, 1], ['seat', 150, 100, 1], ['seat', 180, 100, 1], ['seat', 210, 100, 1], ['seat', 60, 136, 1], ['seat', 90, 136, 1], ['seat', 180, 136, 1], ['seat', 210, 136, 1], ['amp', 24, 40, 1], ['amp', 248, 40, 1]], npcs: [['marty', 40, 96, ['I am Marty. This is my club, and tonight the mic is yours.', 'Get up on that stage and tell them a joke!', 'I told my car a joke. It drove off. Typical.']]] },
    studio: { name: 'The Studio', style: 'studio', w: 24, h: 13, props: [['mixer', 168, 44, 1], ['piano', 40, 50, 1], ['drums', 290, 60, 1], ['amp', 250, 44, 1], ['amp', 340, 44, 1], ['couch', 60, 140, 1], ['plant', 20, 32, 1], ['plant', 350, 150, 1], ['rug', 168, 110, 0], ['mic', 150, 100, 0]], npcs: [['jah', 230, 110, ['One love. This room has the best sound on the island.', 'Sit down at the piano. Nobody is listening. Well, I am.']]] },
    /* painted rooms: bg is the picture, pw x ph its size in the game, ref its own size. inset = left, top, right wall. rects = solid things. spots as in SCENES */
    games: { name: '3D & Games', bg: 'room-games.webp', pw: 264, ph: 266, ref: [880, 887], inset: [52, 108, 52], props: [], npcs: [],
      rects: [[0, 772, 315, 115], [575, 772, 305, 115], [225, 95, 430, 110], [45, 150, 95, 345], [150, 265, 90, 210], [285, 235, 320, 215], [720, 150, 115, 145], [655, 290, 65, 130], [715, 290, 120, 205], [55, 90, 75, 85], [735, 90, 70, 85], [50, 525, 195, 180], [640, 545, 195, 160], [250, 715, 85, 60], [555, 715, 85, 60]],
      spots: [[445, 500, 40, 'Talk to', 'Harsh', 'Harsh', ['Welcome to 3D & Games. I build the worlds, you break them.', 'Beach day, every day. But the shop has air conditioning.', 'Nice hat? It never leaves my head.', 'Take a boat out from the Marina. Trust me.'], 'harsh', 'harsh'],
        [735, 730, 34, 'Play the', 'game console', 'me', ['One more round. Okay, one more. Okay, that was the last one.', 'New high score! Nobody saw it, but it happened.']]] },
    edit: { name: 'The Edit Suite', bg: 'room-edit.webp', pw: 317, ph: 180, ref: [1440, 816], inset: [30, 345, 0], props: [], npcs: [],
      rects: [[235, 345, 585, 315], [560, 560, 200, 170], [835, 520, 270, 170], [160, 300, 140, 100], [815, 300, 150, 90], [970, 300, 340, 125], [1310, 430, 130, 280], [1320, 330, 120, 110], [1140, 700, 300, 116], [0, 620, 165, 196]],
      spots: [[680, 650, 44, 'Talk to', 'the editor', 'Editor', ['Shh, rendering. The new E2 video drops tonight.', 'I cut the island down to ninety seconds. The dogs approved it.', 'Do not touch the timeline. Or the coffee.'], [590, 425, 190, 190]],
        [965, 650, 40, 'Pet the', 'dogs', 'Good dogs', ['Woof! The big one leans on your leg.', 'The little one wants the same. Then more.', 'Two tails, wagging in stereo.'], [835, 480, 150, 150], '', 'woof']] },
    library: { name: 'Starvard Library', style: 'library', w: 24, h: 14, props: [['shelf', 24, 32, 1], ['shelf', 58, 32, 1, 1], ['shelf', 92, 32, 1], ['shelf', 126, 32, 1, 1], ['shelf', 228, 32, 1], ['shelf', 262, 32, 1, 1], ['shelf', 296, 32, 1], ['shelf', 330, 32, 1, 1], ['shelf', 40, 100, 1, 1], ['shelf', 74, 100, 1], ['shelf', 280, 100, 1], ['shelf', 314, 100, 1, 1], ['table', 130, 110, 1], ['table', 220, 110, 1], ['table', 176, 160, 1], ['plant', 20, 180, 1], ['plant', 350, 180, 1], ['rug', 168, 66, 0]], npcs: [] },
    dhaba: { name: 'Panjabi Dhaba', bg: 'room-dhaba.jpg', pw: 352, ph: 235, ref: [1024, 682], inset: [35, 120, 35], dx: 176, props: [], npcs: [['omar', 140, 180, ['I come here three times a week. The naan alone is worth it.', 'Pro tip: extra garlic naan. Always.']]],
      rects: [
        [0, 0, 80, 682], [944, 0, 80, 682],
        [240, 0, 540, 370], [80, 0, 200, 180], [740, 0, 204, 180],
        [130, 270, 180, 140], [165, 430, 180, 130], [165, 580, 180, 100],
        [710, 270, 180, 140], [680, 430, 180, 130], [680, 580, 180, 100],
        [0, 630, 390, 52], [634, 630, 390, 52]
      ],
      spots: [
        [512, 330, 45, 'Talk to', 'Chef Gurpreet', 'Chef Gurpreet', ['Sat Sri Akaal! Welcome to Panjabi Dhaba!', 'Everything here is made fresh with desi ghee and fragrant spices.', 'The Butter Chicken with garlic butter naan is our island specialty.', 'Grab any table you like!'], [475, 150, 75, 75]],
        [310, 310, 35, 'Read the', 'wall menu', 'me', ['-- Panjabi Dhaba Menu --', '* Butter Chicken', '* Paneer Masala', '* Chicken / Veg Biryani', '* Tandoori Roti', '* Sweet Lassi', 'All curries served with basmati rice!']],
        [650, 320, 35, 'Inspect the', 'sweets display', 'me', ['Fresh warm gulab jamun, golden motichoor ladoos, and crispy samosas.', 'Everything looks made to perfection.']],
        [240, 460, 30, 'Sit at the', 'corner table', 'me', ['A clean wooden table with red cushioned chairs and fresh flowers in a ceramic vase.', 'Perfect spot for a big meal.']]
      ]
    },
    kaintayo: { name: 'Kain Tayo', bg: 'room-kaintayo.jpg', pw: 352, ph: 235, ref: [1024, 682], inset: [35, 120, 35], dx: 176, props: [], npcs: [['liza', 140, 180, ['The adobo here tastes like home. I never miss a Friday.', 'Get the pancit canton too. Trust me.']]],
      rects: [
        [0, 0, 75, 682], [948, 0, 76, 682],
        [270, 0, 480, 330], [75, 0, 200, 180], [740, 0, 210, 180],   // counter rect ends at its painted front face (Dave, Nov 23 2026: let me walk up to the counter)
        [110, 235, 170, 95], [105, 370, 175, 95], [110, 510, 170, 95],
        [725, 235, 170, 95], [725, 370, 175, 95], [725, 510, 170, 95],
        [0, 625, 410, 57], [614, 625, 410, 57]
      ],
      spots: [
        [512, 340, 45, 'Talk to', 'Ate Maria', 'Ate Maria', ['Mabuhay! Welcome to Kain Tayo!', 'Everything is cooked fresh home-style! We have crispy Lumpia, savory Chicken Adobo, and hot Pancit Canton.', 'Make sure to get the garlic fried rice with your adobo!', 'Kain tayo! That means "Let us eat!" in Tagalog.'], [475, 90, 80, 80]],
        [380, 340, 36, 'Inspect the', 'hot food display', 'me', ['Golden crispy lumpia rolls, savory chicken adobo simmered with garlic and vinegar, pancit noodles, and fragrant garlic fried rice!', 'The aroma is mouthwatering!']],
        [180, 200, 38, 'Look at the', 'Jeepney poster', 'me', ['A colorful poster of a classic Philippine Jeepney with chrome headlights and yellow-blue paint.', '"King of the Road!"']],
        [830, 200, 38, 'Read the', 'wall menu', 'me', ['-- Kain Tayo Specials --', '* Chicken Adobo with Garlic Rice', '* Crispy Lumpia Shanghai', '* Pancit Canton Noodles', '* Sinangag (Garlic Fried Rice)', 'Served hot with calamansi and sweet chili sauce!']],
        [200, 500, 32, 'Sit at the', 'dining table', 'me', ['A clean table with a red-and-white checkered tablecloth and wooden condiment tray.', 'The perfect place to enjoy adobo and lumpia.']]
      ]
    },
    sky: { name: 'Sky Islands', style: 'sky', w: SKY.w, h: SKY.h, walk: SKY.walk, falls: SKY.falls, noExit: true, dx: 624, dy: 520, px: 624, py: 472, bx: 1136, by: 328, lx: 1152, ly: 772, sx: 248, sy: 220, exitW: 0, in: [0, 0, 0],
      doors: [[960, 'skycastle', 165]],
      spots: [
        [960, 172, 48, 'Enter the', 'Sky Castle', 'me', ['The grand gates of the Sky Castle stand before you. An ancient royal energy hums within.'], null, null, 'enter_skycastle']
      ],
      props: [
        ['picnicTree', 1170, 168, 1, 0],
        ['picnicTree', 1408, 156, 1, 1],
        ['lamp', 1248, 198, 1],
        ['lamp', 1368, 194, 1],
        ['lanterns', 1244, 186, 0],
        ['umbrella', 1360, 248, 1],
        ['picnicTable', 1268, 292, 1],
        ['picnicTable', 1268, 372, 1],
        ['picnicBlanket', 1176, 248, 0, 0],
        ['picnicBlanket', 1348, 244, 0, 1],
        ['picnicBlanket', 1172, 368, 0, 2],
        ['picnicBlanket', 1356, 376, 0, 3],
        ['picnicBasket', 1208, 258, 0],
        ['picnicBasket', 1378, 254, 0],
        ['picnicBasket', 1200, 378, 0],
        ['picnicBasket', 1386, 386, 0],
        ['picnicFood', 1190, 268, 0, 0],
        ['picnicFood', 1220, 276, 0, 2],
        ['picnicFood', 1360, 262, 0, 1],
        ['picnicFood', 1388, 272, 0, 0],
        ['picnicFood', 1186, 388, 0, 1],
        ['picnicFood', 1216, 396, 0, 0],
        ['picnicFood', 1368, 390, 0, 2],
        ['picnicFood', 1396, 400, 0, 1],
        ['flowers', 1148, 280, 0],
        ['flowers', 1140, 400, 0],
        ['flowers', 1420, 268, 0],
        ['flowers', 1418, 400, 0],
        ['flowers', 1288, 200, 0],
        ['flowers', 1300, 430, 0],
        ['bush', 1144, 318, 1, 1],
        ['bush', 1156, 428, 1, 0],
        ['bush', 1420, 300, 1, 0],
        ['bush', 1424, 420, 1, 1],
        ['bush', 1220, 198, 1, 0],
        ['bush', 1380, 198, 1, 1],
        ['cloudHome', 208, 148, 1],
        ['rainbow', 586, 108, 0],
        ['pineTree', 650, 100, 1, 0],
        ['skyCastle', 860, 20, 1],
        ['pineTree', 150, 430, 1, 1],
        ['bench', 230, 500, 1],
        ['picnicTree', 1040, 480, 1, 1],
        ['bench', 970, 530, 1],
        ['pineTree', 290, 720, 1, 0],
        ['bench', 370, 790, 1],
        ['chime', 808, 736, 1],
        ['bench', 830, 770, 1],
        ['skyGarden', 412, 300, 0],
        ['skyPond', 788, 300, 1],
        ['picket', 788, 332, 0],
        ['picket', 820, 334, 0],
        ['bench', 800, 348, 1],
        ['picnicTree', 848, 280, 1, 0],
        ['skyWell', 608, 692, 1],
        ['bench', 636, 724, 1],
        ['kite', 116, 700, 0, 0],
        ['kite', 140, 710, 0, 1],
        ['bench', 120, 740, 1],
        ['lookoutScope', 1136, 732, 1],
        ['bench', 1110, 790, 1],
        ['pineTree', 1188, 740, 1, 1]
      ],
      npcs: [
        ['henri', 192, 496, ['The colors up here are perfect. I could stay all day.', 'Look down and the whole island is a mood board.'], true],
        ['jen', 1008, 544, ['I came up for the view. My back still has opinions.', 'Do not ask me to jog the cloud bridges.'], true],
        ['ray', 336, 784, ['Forty years watching the sea. The sky is a nice change.', 'Sit a while. The falls are good company.'], true]
      ],
      spots: []
    },
    e2lookout: {
      name: 'E2 Lookout Deck',
      bg: 'room-e2-lookout.webp?v=1',
      pw: 768, ph: 432, ref: [1280, 720],
      inset: [50, 575, 50],
      dx: 384, exitW: 56,
      props: [], npcs: [],
      rects: [[0, 430, 300, 290], [980, 430, 300, 290], [300, 545, 680, 28]],
      spots: [
        [640, 640, 80, 'Look out over', 'E2', 'me', ['The whole island at once: the lighthouse, the mountain, the town, the farm, the beaches.', 'Ray was right. The view is unreal.']],
        [200, 650, 36, 'Peek through', 'the telescope', 'me', ['The ferry at the east cape, a tractor on the farm, a sail at the marina.']],
        [1080, 650, 36, 'Peek through', 'the other telescope', 'me', ['Main Street rooftops, the lake, and the beach all in one glance.']]
      ]
    },
  };

  const TOWNSFOLK = [
    { id: 'marco', name: 'Marco', home: [740, 1245], street: [650, 1230], look: { skin: '#c68863', hair: '#2a1c12', shirt: '#d94f30', pants: '#33526e' }, job: 'I am a Main Street greeter. I walk this street all day, wave at everybody, and help anyone who looks lost.', fact: 'I live right here on Main Street, in the middle of everything. Best street on the island.', lines: ['Beautiful day for a walk down Main Street.', 'I wave at everybody on this street. It is my whole thing.'] },
    { id: 'jishal', name: 'Jishal', home: [529, 1481], street: [489, 649], look: { skin: '#b07a4e', hair: '#17130f', shirt: '#191a20', pants: '#191a20' }, job: 'I am new here. I asked Sam if I could be in E2 World and she said yes, so here I am, suit and all.', fact: 'I hang around the Garage most days. I like vehicles, and I dress like I am about to close a deal on one.', lines: ['Hi, I am Jishal. Yes, the suit is everyday wear.', 'Have you seen the Garage yet? The go-karts are my favorite.', 'Sam put me in the world. Best day ever, honestly.'] },
    { id: 'priya', name: 'Priya', home: [1000, 1245], street: [780, 1580], look: { skin: '#8a5a34', hair: '#120d0b', shirt: '#7a3fa0', pants: '#26324a' }, job: 'I am a food scout. I taste everything on the island and tell people what is worth the walk. Raj\'s tacos are winning.', fact: 'I live over on Main Street. I moved here for the food and stayed for the people.', lines: ['Have you tried the tacos from Raj\'s truck yet? So good.', 'I love this street. There is always somebody to say hi to.'] },
    { id: 'tomas', name: 'Tomas', home: [1460, 1250], street: [1180, 1980], look: { skin: '#e8b48c', hair: '#6b4423', shirt: '#2e7d4f', pants: '#5a4632' }, job: 'I keep the street looking good. Sweeping, planting, fixing the little things before anyone notices.', fact: 'Main Street is home. I know every corner of it.', lines: ['Main Street is my favorite loop on the whole island.', 'Good people everywhere you look here.'] },
    { id: 'ana', name: 'Ana', home: [1925, 1245], street: [1740, 2680], look: { skin: '#f0c8a0', hair: '#b5522a', shirt: '#e8b93b', pants: '#7a2e3a' }, job: 'I point newcomers to the good stuff: the garden, the radio, the beach. A one woman welcome stand.', fact: 'I live on Main Street, close to the Chateau. Fancy neighbors, friendly street.', lines: ['This island is the friendliest place I have ever lived.', 'If you are new, just start saying hello. It works.'] },

    { id: 'leo', name: 'Leo', home: [2080, 1245], street: [1780, 2580], look: { skin: '#6e4525', hair: '#0e0e12', shirt: '#2b5ea7', pants: '#d8d2c4' }, job: 'I am an errand runner. If it needs carrying across the island, I carry it. G Love\'s records, mostly.', fact: 'I live right on Main Street. You will see me out here most of the day.', lines: ['If you see G Love at the radio station, tell him Leo says hi.', 'I walk, I wave, I snack. That is the whole plan.'] },
    { id: 'mia', name: 'Mia', home: [2360, 1300], street: [2080, 2880], look: { skin: '#ffd9b3', hair: '#e3c565', shirt: '#e56aa0', pants: '#3c5a78' }, job: 'I am the island\'s hello counter. I keep track of greetings. It is a very serious job.', fact: 'Main Street, born and raised. Well, moved here, and raised my hello count.', lines: ['I am collecting hellos today. You are number twelve!', 'Say hi to four of us and you are officially friendly. Island rules.'] },
    { id: 'ken', name: 'Ken', home: [2640, 1250], street: [2380, 3130], look: { skin: '#d9a066', hair: '#3a3a40', shirt: '#4a4e57', pants: '#22242c' }, job: 'I am a dog walker without a dog. I just walk. People join me, we talk, that is the job.', fact: 'I live on Main Street, down near the grocery. Quiet end, good people.', lines: ['Nice day to be outside, right?', 'I have walked this street a thousand times. Never gets old.'] },
    { id: 'rosa', name: 'Rosa', home: [2720, 1305], street: [2480, 3230], look: { skin: '#a0663a', hair: '#571f14', shirt: '#c22f4e', pants: '#efe6d0' }, job: 'I tend the flowers along Main Street. If a planter looks happy, that was me.', fact: 'I live on Main Street by the garden side. Everything smells good there.', lines: ['The garden by the radio station smells amazing today.', 'Main Street mornings are my favorite thing.'] },
    { id: 'eli', name: 'Eli', home: [3000, 1255], street: [2730, 3430], look: { skin: '#8a5a34', hair: '#d8d8dc', shirt: '#3f8f8a', pants: '#4a3626' }, job: 'I am retired, mostly. Now I walk Main Street every morning and make sure everybody starts the day with a hello.', fact: 'Main Street is home. Been here longer than most of these buildings.', lines: ['I walk this street every morning. Best habit I ever made.', 'Slow down and say hello. That is the secret here.'] },
    { id: 'june', name: 'June', home: [3260, 1300], street: [2930, 3480], look: { skin: '#f0c4a0', hair: '#7a4a21', shirt: '#5b8c3e', pants: '#8a3324' }, job: 'I welcome people at the east end of Main Street. First hellos are my specialty.', fact: 'I live at the east end of Main Street, near the radio station. You can hear G Love from my porch.', lines: ['Welcome to Main Street! We are glad you are here.', 'Everybody knows everybody by the second walk. Just watch.'] }
  ];

  /* ---- West ocean extension (Dave, Nov 23 2026: "grow the ocean 15% west, full size SW") ----
     The world grew 576 px (36 tiles) of new ocean on its west edge, and map.json grew with it.
     Every position defined above is in the OLD layout, so shift them all +1152 here, in one
     place, instead of editing hundreds of literals. The Resort Island below is defined in the
     NEW layout (it sits in the added ocean), so it is pushed after the shift, unshifted. */
  const OX = 1152;
  for (const b of BUILDINGS) b.x += OX;
  for (const d of DECALS) d.x += OX;
  for (const r of WALKABLE) r.x += OX;
  for (const w of WALLS) w[0] += OX;
  for (const p of PROPS) p[1] += OX;
  for (const v of VEHICLES) if (!v[6]) v[4] += OX; // entries with a home room keep room-local coords
  for (const p of PLACES) p[2] += OX;
  for (const id in CREW) CREW[id].home[0] += OX;
  for (const c of CRITTERS) c.home[0] += OX;
  for (const s of SCENES) s.x += OX;
  for (const t of TOWNSFOLK) { t.home[0] += OX; t.street[0] += OX; }
  for (const s of STOPS) s[1] += OX;
  SCENES.push(
    /* Resort Island (Dave, Nov 23 2026): his painted resort island in the bottom-left of the map, reached by boat.
       The scene rect is the painting; game.js setup() shapes the tiles to the painted landmass, keeps the pool as
       swimmable LAKE. It sits in open ocean west of the mainland (the ocean grew west twice, Nov 23 2026), reached by open water. */
    { id: 'resort', img: 'island.webp', x: 40, y: 1960, w: 840, h: 560, ref: [1536, 1024],
      mask: 'AAAAAAAAAAAA4fOAAAAB1//9gAAAH////kAAB/////4AAB/////wAAP/////+AB//////8AD//////4AP//////+A///////8D///////4P///////4P///////w////////z////////n////////v///////+P///////8P///////w////////B///////+B///////4D///////AB//////+AB//////4AD//////AAA/////AAAAP///gAAAAB//gAAAAAAH/AAAAAAAL6AAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
      solids: [[514, 108, 422, 262], [192, 558, 138, 138], [498, 558, 148, 138], [1251, 374, 148, 138]],
      spots: [
        [783, 425, 46, 'Dip in', 'the pool', 'me', ['Cool, clear, and exactly the right temperature.', 'The villa pool. Cannonballs are technically allowed.']],
        [1024, 642, 40, 'Lounge by', 'the villa', 'me', ['Two chairs, two umbrellas, zero meetings.', 'This is the quiet end of the island.']],
        [1010, 790, 42, 'Sit on', 'the beach', 'me', ['Striped chairs under a striped umbrella.', 'The sand here is the softest on either island.']],
        [745, 950, 40, 'Stand on', 'the dock', 'me', ['The resort dock. Boats from the marina tie up right here.', 'Salt air and nowhere to be.']],
      ] }
  );
  WALKABLE.push({ x: 427, y: 2400, w: 42, h: 125 }); // the Resort Island dock: its tiles stay open water for boats, the rect is what lets you stand on the painted planks
  PLACES.push(['resort', 'Resort Island', 460, 2240, 200]);

  const FARM_FIELD = (DECALS.find(d => d.t === 'farmland' && d.y === 1604) || { x: 1732, y: 1604, w: 200, h: 120 });
  return { SCENES, CRITTERS, BUILDINGS, DECALS, WALKABLE, WALLS, PROPS, VEHICLES, PLACES, CREW, TOWNSFOLK, ROOMS, STOPS, JOKES, FARM_FIELD, START: [1400, 1820], PORTAL: [2156, 962] };

})();


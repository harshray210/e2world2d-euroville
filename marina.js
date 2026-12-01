/* E2 World 2D: the E2 Marina, reshaped (V0.67 test).
   Laid out loosely after Ralph's E2 Marina 2D (github.com/Ralphyy9yy/E2-Marina):
   a long plank boardwalk on the shore, a cobble harbour square with the fish
   shop and market stalls, boat slips between finger piers, the fishing pier in
   the middle, nets and a fish rack on the beach, and the marina crew
   (Harbor Keeper Clara, Captain Rook, Little Explorer Pip, shrunk from his
   character sheets; Barnaby lives in fishing.js). Everything else is drawn
   with our own art (art.js props and the dock decal), so it matches the island.
   All positions are absolute world pixels (the 1152 island shift is already in).
   Loaded after world.js and euroville.js, before game.js builds the world. */
window.E2Marina = (() => {
  const BOARDWALK = { x: 2700, y: 2338, w: 400, h: 40 };
  const FINGER_W = { x: 2770, y: 2376, w: 20, h: 66 };
  const FINGER_E = { x: 3010, y: 2376, w: 20, h: 70 };
  const SQUARE = { x: 2740, y: 2282, w: 330, h: 56 };
  const ARCH = { x: 2864, y: 2300, w: 56 };      /* "E2 MARINA" sign over the way to the fishing pier */
  const NET = { x: 3124, y: 2352 };              /* drying net, east beach */
  const RACK = { x: 2652, y: 2350 };             /* fish drying rack, west beach */

  /* name, world x/y (feet), sheet row, facing (0 down, 1 left, 2 right), what they say */
  const CREW = [
    { id: 'clara', name: 'Harbor Keeper Clara', short: 'Clara', x: 2756, y: 2360, row: 0, dir: 0,
      lines: ['Welcome to the E2 Marina! I keep the harbour tidy and the boats tied up.', 'The speedboats and the sailboats are free. Step onto a finger pier and climb aboard.', 'Barnaby runs the fishing pier. Catch five and he will never stop telling people about it.'] },
    { id: 'rook', name: 'Captain Rook', short: 'Captain Rook', x: 3020, y: 2388, row: 1, dir: 1,
      lines: ['Captain Rook, harbour master. Every boat out of this marina passes my pier.', 'The Cove sailboat is the fastest thing on the water. Do not tell the speedboats.', 'Sail east past the point and you will see our lighthouse. Best view on the island.'] },
    { id: 'pip', name: 'Little Explorer Pip', short: 'Pip', x: 2690, y: 2312, row: 2, dir: 2,
      lines: ['Hi! I love collecting seashells along the beach!', 'I have explored every plank of this boardwalk. Twice!', 'One day I am going to sail all the way to Euroville by myself.'] }
  ];

  const crewImg = new Image();
  crewImg.src = 'marina-crew.webp?v=1'; /* 3 rows (Clara, Rook, Pip) of 3 frames 32x36: down, down step, left */

  /* A round portrait for the talk card, cut from the sheet once it loads. */
  function portrait(row) {
    const c = document.createElement('canvas'); c.width = 108; c.height = 108;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#8fd0f6'; g.fillRect(0, 0, 108, 108);
    g.drawImage(crewImg, 4, row * 36 + 1, 24, 22, 6, 8, 96, 88);
    return c.toDataURL();
  }

  function install() {
    const W = window.E2World;
    if (!W || W._marina) return;
    W._marina = true;
    const D = W.DECALS, Pr = W.PROPS;
    const prop = (name, x, y, sw, sh, fr) => { const a = [name, x, y, sw || 0, sh || 0]; if (fr != null) a.push(fr); Pr.push(a); };

    /* Ground: cobble square first, then the wood on top of it. */
    D.push({ t: 'cobble', x: SQUARE.x, y: SQUARE.y, w: SQUARE.w, h: SQUARE.h });
    for (const d of [BOARDWALK, FINGER_W, FINGER_E]) {
      D.push({ t: 'dock', x: d.x, y: d.y, w: d.w, h: d.h });
      W.WALKABLE.push({ x: d.x - 5, y: d.y - 5, w: d.w + 10, h: d.h + 10 }); /* standable over water; boats stay out */
    }

    /* Harbour square: fish shop, two market stalls, lamps, benches facing the water. */
    prop('fishShop', 2744, 2280, 44, 10);
    prop('stall', 2954, 2286, 36, 8, 0);
    prop('stall', 3004, 2286, 36, 8, 1);
    prop('lamp', 2706, 2306, 6, 4); prop('lamp', 2840, 2306, 6, 4); prop('lamp', 2930, 2306, 6, 4); prop('lamp', 3086, 2306, 6, 4);
    prop('bench', 2796, 2322, 26, 6); prop('bench', 2960, 2322, 26, 6);
    /* Boardwalk clutter, kept off the pier mouths (2770-2790, 2878-2906, 3010-3030). */
    prop('barrel', 2712, 2342, 10, 4); prop('barrel', 2726, 2346, 10, 4); prop('crate', 2808, 2344, 14, 6);
    prop('crate', 3052, 2342, 14, 6); prop('crate', 3068, 2342, 14, 6); prop('barrel', 3044, 2352, 10, 4);
    /* Beach palms at the ends. */
    prop('palm', 2660, 2250, 6, 4); prop('palm', 3112, 2252, 6, 4); prop('palm', 2636, 2300, 6, 4);

    /* Boat slips: the four marina boats moor between the piers (same boats, new spots). */
    const MOOR = { 'Sailboat Palm': [2736, 2446], 'Speedboat Sunny': [2850, 2422], 'Speedboat Coral': [2936, 2422], 'Sailboat Cove': [3066, 2448] }; /* each within boarding reach of a pier */
    for (const v of W.VEHICLES) if (MOOR[v[0]] && !v[6]) { v[4] = MOOR[v[0]][0]; v[5] = MOOR[v[0]][1]; }

    /* The whole harbour reads as "E2 Marina" in the corner label, not just the pier. */
    const pl = W.PLACES.find((q) => q[0] === 'marina'); if (pl) pl[4] = Math.max(pl[4], 170);

    /* Crew talk spots: the normal talk card, with their face. */
    W.SPOTS = W.SPOTS || [];
    for (const n of CREW) {
      const sp = { x: n.x, y: n.y, r: 24, label: 'Talk to', what: n.short, name: n.name, lines: n.lines, li: 0, room: null };
      n.spot = sp;
      W.SPOTS.push(sp);
    }
    const setFaces = () => { for (const n of CREW) n.spot.fc = portrait(n.row); };
    if (crewImg.complete && crewImg.naturalWidth) setFaces(); else crewImg.addEventListener('load', setFaces);
  }

  const G = () => window.E2Game;
  let clock = 0;

  /* Hand-drawn bits in our dock palette (#b98a52 / #8a6238 / #6a4a2a). */
  function drawArch(g, cam) {
    const x = ARCH.x - cam.x, y = ARCH.y - cam.y, w = ARCH.w;
    const P = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), c, d); };
    P(x, y - 34, 4, 34, '#6a4a2a'); P(x + w - 4, y - 34, 4, 34, '#6a4a2a');
    P(x, y - 34, 4, 1, '#96754a'); P(x + w - 4, y - 34, 4, 1, '#96754a');
    P(x - 2, y - 36, w + 4, 13, '#1a1214');
    P(x - 1, y - 35, w + 2, 11, '#b98a52');
    P(x - 1, y - 26, w + 2, 2, '#8a6238');
    g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.fillStyle = '#2b4f8a';
    g.fillText('E2 MARINA', Math.round(x + w / 2), Math.round(y - 27));
    g.textAlign = 'left';
    P(x + 8, y - 22, 6, 4, '#e0b040'); P(x + w - 14, y - 22, 6, 4, '#e0b040'); /* little lanterns */
  }
  function drawNet(g, cam) {
    const x = NET.x - cam.x, y = NET.y - cam.y;
    const P = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), c, d); };
    P(x, y - 22, 3, 22, '#6a4a2a'); P(x + 27, y - 22, 3, 22, '#6a4a2a');
    P(x + 1, y - 21, 28, 1, '#c9b48a');
    g.fillStyle = 'rgba(232,224,200,.75)';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) & 1) g.fillRect(Math.round(x + 4 + i * 4), Math.round(y - 19 + j * 4), 3, 3);
    g.strokeStyle = 'rgba(200,190,160,.9)'; g.lineWidth = 1; g.strokeRect(Math.round(x + 3) + .5, Math.round(y - 20) + .5, 23, 15);
  }
  function drawRack(g, cam) {
    const x = RACK.x - cam.x, y = RACK.y - cam.y;
    const P = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), c, d); };
    P(x, y - 24, 3, 24, '#6a4a2a'); P(x + 33, y - 24, 3, 24, '#6a4a2a'); P(x, y - 24, 36, 2, '#8a6238');
    const fish = ['#d8e2eb', '#38a3e0', '#f58c38', '#d8e2eb'];
    fish.forEach((col, i) => { const fx = x + 6 + i * 7, sw = Math.round(Math.sin(clock * 2 + i) * .6); P(fx + sw, y - 22, 1, 3, '#2a2420'); P(fx - 1 + sw, y - 19, 3, 6, col); P(fx - 1 + sw, y - 13, 1, 2, col); P(fx + 1 + sw, y - 13, 1, 2, col); });
  }
  function drawCrew(g, cam, n) {
    if (!crewImg.complete || !crewImg.naturalWidth) return;
    const x = Math.round(n.x - cam.x), y = Math.round(n.y - cam.y);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, Math.PI * 2); g.fill();
    const p = G() && G().P;
    let fr = n.dir === 0 ? ((((clock + n.x) * 1.1) | 0) % 7 === 0 ? 1 : 0) : 2, flip = n.dir === 2;
    if (p && Math.hypot(p.x - n.x, p.y - n.y) < 60 && Math.abs(p.x - n.x) > 10) { fr = 2; flip = p.x > n.x; } /* turn to face you */
    g.save();
    if (flip) { g.translate(x * 2, 0); g.scale(-1, 1); }
    g.drawImage(crewImg, fr * 32, n.row * 36, 32, 36, x - 16, y - 35, 32, 36);
    g.restore();
  }

  function collect(list, g, cam) {
    if (!list || !g || !cam) return;
    if (G() && G().room && G().room()) return;
    if (Math.abs(BOARDWALK.x - cam.x) > 2000 || Math.abs(BOARDWALK.y - cam.y) > 1500) return; /* far away: skip */
    list.push({ y: ARCH.y, draw: () => drawArch(g, cam) });
    list.push({ y: NET.y, draw: () => drawNet(g, cam) });
    list.push({ y: RACK.y, draw: () => drawRack(g, cam) });
    for (const n of CREW) list.push({ y: n.y, draw: () => drawCrew(g, cam, n) });
  }
  function update(dt) { clock += dt; }

  /* ?at=marina: stand under the sign, looking down the fishing pier. */
  function goto() {
    const g = G(); if (!g) return;
    if (g.teleport) g.teleport(2892, 2330);
    g.go(2892, 2318);
    if (g.P) g.P.dir = 0;
  }

  if (window.E2World) install();
  return { install, collect, update, goto, CREW, BOARDWALK };
})();

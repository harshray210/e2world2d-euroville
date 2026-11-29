/* E2 World 2D: Euroville — a new island southeast of E2, reached by flying or the east-cape ferry.
   Positions are absolute world pixels in the expanded map (no OX shift).
   Landmark sprites are painted webp buildings in the Main Street / Chateau style. */
window.E2Euro = (() => {
  const T = 16;
  const TX0 = 360, TY0 = 208, TW = 448, TH = 224;
  const X0 = TX0 * T, Y0 = TY0 * T;
  /* image pixels per world pixel (same ratio as the Chateau / Lighthouse). */
  const S = 2.25;

  const Z = {
    station: [6980, 4240], dutch: [7194, 4116], london: [6620, 4618],
    castle_w: [7910, 4547], paris: [6907, 5407], provence: [7910, 5550],
    barcelona: [7337, 6195], alps: [9201, 3758], alpine_village: [8340, 3973],
    pine_forest: [8627, 3830], tunnel: [9631, 3901], tunnel2: [11480, 3860],
    black_forest: [9057, 4403], geneva: [8627, 4833], castle_e: [10204, 4332],
    rome: [9344, 5837], beaches: [9344, 6554], tuscany: [10778, 5407],
    pisa: [10921, 5192], venice: [11924, 5263], berlin: [11064, 4475],
    observatory: [11540, 4020], greek: [12211, 4045], lighthouse: [12426, 6339]
  };
  const LOOP = ['station', 'dutch', 'alpine_village', 'tunnel', 'observatory', 'berlin',
    'venice', 'pisa', 'tuscany', 'rome', 'barcelona', 'provence', 'paris', 'london', 'station'];

  const GATE = [4624, 1910];
  const FLIGHT = [GATE, Z.station];

  /* E2 SE cape pier (east of Lookout, north of the lighthouse / GATE / delivery path)
     and the matching London-harbour terminal on Euroville's west shore. */
  const FERRY_E2 = { pier: [4832, 1688, 200, 34], walk: [4826, 1683, 212, 44], sign: [4854, 1666], stand: [4888, 1706], moor: [5060, 1705], dir: 2 };
  const FERRY_EURO = { pier: [6360, 4716, 248, 36], walk: [6354, 4711, 260, 46], sign: [6578, 4694], stand: [6572, 4734], moor: [6380, 4734], dir: 1 };
  /* Water-only crossing (hull clearance checked against map tiles). */
  const FERRY_PATH = [[5060, 1705], [5480, 1900], [5850, 2700], [6080, 3600], [6220, 4400], [6260, 4700], [6380, 4734]];
  const FERRY_DUR = 6;
  let ferryCar = null, ferryRide = null;

  function install() {
    const W = window.E2World;
    if (!W || W._euro) return;
    W._euro = true;
    W._euro2 = true;

    const D = W.DECALS, P = W.PROPS, Pl = W.PLACES, V = W.VEHICLES;
    W.SPOTS = W.SPOTS || [];
    const Sp = W.SPOTS;

    const dec = (t, x, y, w, h, extra) => { D.push(Object.assign({ t, x, y, w, h }, extra || {})); };
    const prop = (name, x, y, sw, sh, fr) => { const a = [name, x, y, sw || 0, sh || 0]; if (fr != null) a.push(fr); P.push(a); };
    const place = (id, name, x, y, r) => Pl.push([id, name, x, y, r || 90]);
    const spot = (x, y, r, label, what, lines) => Sp.push({ x, y, r, label, what, name: 'me', lines, li: 0, room: null });

    /* footX/footY = ground point at the middle of the facade. */
    const bld = (id, file, footX, footY, iw, ih, sol) => {
      const w = Math.round(iw / S), h = Math.round(ih / S);
      const x = Math.round(footX - w / 2), y = Math.round(footY - h);
      const solids = sol || [[Math.round(w * 0.18), h - 22, Math.round(w * 0.64), 20]];
      W.BUILDINGS.push({ id, x, y, w, h, img: file.indexOf('?') >= 0 ? file : file + '?v=1', door: null, solids });
      return { x, y, w, h, footX, footY };
    };
    const baseSol = (iw, ih, frac, bh) => {
      const w = Math.round(iw / S), h = Math.round(ih / S);
      const bw = Math.round(w * (frac || 0.55));
      return [[Math.round((w - bw) / 2), h - (bh || 20), bw, bh || 20]];
    };

    /* ---- fields, plazas, docks (under the new larger footprints) ---- */
    dec('tulips', 7000, 3960, 360, 240, { k: 1 });
    dec('tulips', 7240, 4040, 240, 180, { k: 3 });
    dec('lavender', 7680, 5380, 360, 200);
    dec('lavender', 7900, 5600, 280, 200);
    dec('vineyard', 10520, 5200, 380, 260);
    dec('vineyard', 10720, 5460, 280, 200);
    dec('vineyard', 10880, 4300, 260, 180);
    dec('plaza', 6860, 4160, 260, 120);             /* station plaza */
    dec('cobble', 6860, 4260, 260, 40);
    dec('plaza', 6780, 5260, 280, 180);             /* Paris square */
    dec('plaza', 6480, 4480, 280, 160);             /* London square */
    dec('plaza', 9100, 5660, 360, 200);             /* Rome square */
    dec('plaza', 11740, 5140, 320, 140);            /* Venice campo */
    dec('plaza', 10840, 4320, 280, 140);            /* Berlin */
    dec('plaza', 8160, 3880, 280, 140);             /* Alpine village */
    dec('plaza', 11480, 3840, 220, 120);            /* Observatory terrace */
    dec('plaza', 12040, 3920, 260, 140);            /* Greek plaza */
    dec('plaza', 7200, 6040, 240, 160);             /* Barcelona */
    dec('plaza', 10740, 5060, 200, 140);            /* Pisa */
    dec('dock', 11780, 5320, 120, 20);
    dec('dock', 9180, 6620, 110, 20);
    dec('dock', FERRY_EURO.pier[0], FERRY_EURO.pier[1], FERRY_EURO.pier[2], FERRY_EURO.pier[3]); /* Euroville ferry terminal, London harbour */
    dec('dock', FERRY_E2.pier[0], FERRY_E2.pier[1], FERRY_E2.pier[2], FERRY_E2.pier[3]); /* E2 ferry dock, east cape */

    dec('tulips', 7080, 3880, 200, 140, { k: 2 });
    dec('lavender', 8100, 5480, 240, 160);
    dec('lavender', 7700, 5720, 200, 140);
    dec('vineyard', 10440, 5320, 220, 160);
    dec('vineyard', 11040, 5480, 200, 150);
    dec('wheat', 8000, 5000, 300, 180);
    dec('wheat', 8600, 5600, 260, 160);
    dec('wheat', 10040, 6000, 280, 180);
    dec('farmland', 7800, 4700, 240, 160);
    dec('farmland', 9800, 5000, 260, 160);
    dec('farmland', 8800, 6200, 220, 140);
    dec('cobble', 6780, 5440, 200, 36);
    dec('cobble', 6480, 4640, 180, 32);
    dec('cobble', 9100, 5860, 220, 36);
    dec('cobble', 11740, 5280, 200, 28);
    dec('cobble', 10840, 4460, 180, 28);
    dec('plaza', 7880, 4480, 160, 120);
    dec('plaza', 10120, 4260, 160, 120);
    dec('dock', 9280, 6680, 120, 18);

    /* ---- landmark buildings (image sizes from the keyed sprites) ---- */
    const [sx, sy] = Z.station;
    bld('euro-station', 'euro-station.webp', sx, sy, 520, 271, [[20, 90, 200, 28]]);

    const [dx, dy] = Z.dutch;
    bld('euro-mill-1', 'euro-windmill.webp', dx - 90, dy - 8, 323, 520, baseSol(323, 520, 0.4, 18));
    bld('euro-mill-2', 'euro-windmill.webp', dx + 50, dy - 24, 323, 520, baseSol(323, 520, 0.4, 18));
    bld('euro-mill-3', 'euro-windmill.webp', dx - 10, dy + 50, 323, 520, baseSol(323, 520, 0.4, 18));
    bld('euro-mill-4', 'euro-windmill.webp', dx + 120, dy + 20, 323, 520, baseSol(323, 520, 0.4, 18));

    const [lx, ly] = Z.london;
    bld('euro-bigben', 'euro-bigben.webp', lx - 30, ly, 242, 520, baseSol(242, 520, 0.7, 22));
    bld('euro-bridge', 'euro-towerbridge.webp', lx + 40, ly + 70, 520, 262, [
      [16, 80, 50, 28], [160, 80, 50, 28]
    ]);

    const [cw, cwy] = Z.castle_w;
    bld('euro-castle-w', 'euro-castle-west.webp', cw, cwy, 520, 373, [[30, 130, 190, 32]]);

    const [px, py] = Z.paris;
    bld('euro-eiffel', 'euro-eiffel.webp', px, py, 248, 520, baseSol(248, 520, 0.7, 18));

    const [prv, prvy] = Z.provence;
    bld('euro-provence-villa', 'euro-villa.webp', prv, prvy, 520, 383, [[24, 110, 170, 26]]);

    const [bx, by] = Z.barcelona;
    bld('euro-sagrada', 'euro-sagrada.webp', bx, by, 341, 520, baseSol(341, 520, 0.7, 24));
    bld('euro-pier-bcn', 'euro-pier.webp', bx - 160, by + 80, 520, 227, [[10, 60, 200, 18]]);

    const [av, avy] = Z.alpine_village;
    bld('euro-chalet-1', 'euro-chalet.webp', av - 90, avy - 10, 520, 378, [[20, 80, 120, 20]]);
    bld('euro-chalet-2', 'euro-chalet.webp', av + 80, avy - 20, 520, 378, [[20, 80, 120, 20]]);
    bld('euro-chalet-3', 'euro-chalet.webp', av - 40, avy + 70, 520, 378, [[20, 80, 120, 20]]);
    bld('euro-chalet-4', 'euro-chalet.webp', av + 110, avy + 60, 520, 378, [[20, 80, 120, 20]]);
    bld('euro-chalet-5', 'euro-chalet.webp', av - 130, avy + 50, 520, 378, [[20, 80, 120, 20]]);

    const [tn, tny] = Z.tunnel;
    bld('euro-tunnel-1', 'euro-tunnel.webp', tn, tny, 520, 327, [[20, 80, 180, 28]]);
    const [tn2, tny2] = Z.tunnel2;
    bld('euro-tunnel-2', 'euro-tunnel.webp', tn2 - 80, tny2 + 40, 520, 327, [[20, 80, 180, 28]]);

    const [bf, bfy] = Z.black_forest;
    bld('euro-castle-bf', 'euro-castle-swan.webp', bf, bfy, 520, 380, [[30, 130, 190, 32]]);

    const [ce, cey] = Z.castle_e;
    bld('euro-castle-e', 'euro-castle-west.webp', ce, cey, 520, 373, [[30, 130, 190, 32]]);

    const [rx, ry] = Z.rome;
    bld('euro-colosseum', 'euro-colosseum.webp', rx - 40, ry, 520, 394, [[30, 120, 180, 40]]);
    bld('euro-pantheon', 'euro-pantheon.webp', rx + 180, ry + 10, 520, 465, [[30, 130, 160, 30]]);

    const [tx, ty] = Z.tuscany;
    bld('euro-villa-1', 'euro-villa.webp', tx, ty, 520, 383, [[24, 110, 170, 26]]);
    const [ps, psy] = Z.pisa;
    bld('euro-pisa', 'euro-pisa.webp', ps, psy, 195, 520, baseSol(195, 520, 0.55, 20));

    const [vx, vy] = Z.venice;
    bld('euro-campanile', 'euro-campanile.webp', vx - 80, vy - 20, 247, 520, baseSol(247, 520, 0.55, 22));
    bld('euro-venice', 'euro-venice.webp', vx + 80, vy + 30, 520, 225, [[20, 70, 200, 24]]);

    const [bl, bly] = Z.berlin;
    bld('euro-brandenburg', 'euro-brandenburg.webp', bl, bly, 520, 411, [
      [8, 140, 50, 28], [170, 140, 50, 28]
    ]);

    const [ob, oby] = Z.observatory;
    bld('euro-observatory', 'euro-observatory.webp', ob, oby, 359, 520, baseSol(359, 520, 0.6, 24));

    const [gk, gky] = Z.greek;
    bld('euro-temple', 'euro-greek.webp', gk, gky, 520, 375, [[20, 100, 180, 28]]);
    bld('euro-white-1', 'euro-whitehouse.webp', gk - 140, gky + 40, 406, 520, baseSol(406, 520, 0.7, 18));
    bld('euro-white-2', 'euro-whitehouse.webp', gk + 150, gky + 30, 406, 520, baseSol(406, 520, 0.7, 18));
    bld('euro-white-3', 'euro-whitehouse.webp', gk - 80, gky + 90, 406, 520, baseSol(406, 520, 0.7, 18));
    bld('euro-white-4', 'euro-whitehouse.webp', gk + 90, gky + 100, 406, 520, baseSol(406, 520, 0.7, 18));
    bld('euro-white-5', 'euro-whitehouse.webp', gk + 200, gky + 80, 406, 520, baseSol(406, 520, 0.7, 18));

    const [lh, lhy] = Z.lighthouse;
    bld('euro-lighthouse', 'euro-lighthouse.webp', lh, lhy, 211, 520, baseSol(211, 520, 0.55, 22));

    const [bh, bhy] = Z.beaches;
    bld('euro-pier-beach', 'euro-pier.webp', bh - 40, bhy + 40, 520, 227, [[10, 60, 200, 18]]);

    /* viaducts along the express (decorative, not M.rail) */
    bld('euro-viaduct-1', 'euro-viaduct.webp', 8800, 4000, 520, 183, [[16, 50, 28, 30], [80, 50, 28, 30], [150, 50, 28, 30], [210, 50, 28, 30]]);
    bld('euro-viaduct-2', 'euro-viaduct.webp', 9000, 5200, 520, 183, [[16, 50, 28, 30], [80, 50, 28, 30], [150, 50, 28, 30], [210, 50, 28, 30]]);
    bld('euro-viaduct-3', 'euro-viaduct.webp', 8500, 5900, 520, 183, [[16, 50, 28, 30], [80, 50, 28, 30], [150, 50, 28, 30], [210, 50, 28, 30]]);

    /* shore sailboats are boardable vehicles (kind sailboat); no decorative double-sprite */
    const euroSails = [
      ['Sailboat Geneva 1', 8647, 4833], ['Sailboat Geneva 2', 8634, 4851], ['Sailboat Geneva 3', 8588, 4854],
      ['Sailboat Med 1', 9344, 6854], ['Sailboat Med 2', 9144, 6854], ['Sailboat Med 3', 9544, 6854], ['Sailboat Med 4', 8944, 6754],
      ['Sailboat Thames 1', 6507, 5407], ['Sailboat Thames 2', 6407, 5420],
      ['Sailboat Harbour', 6330, 4638],
      ['Sailboat Barcelona', 7360, 6380],
      ['Sailboat Adriatic', 11923, 5211],
      ['Sailboat Aegean 1', 11800, 6336], ['Sailboat Aegean 2', 11843, 6485]
    ];
    euroSails.forEach(([name, x, y]) => V.push([name, 'sailboat', '#c9a26a', '#f4ead2', x, y]));

    /* modest filler props — lamps, benches, beach kit, gondolas, the way-sign */
    prop('fountain', sx + 130, sy - 10, 40, 16);
    prop('lamp', sx - 90, sy - 8, 6, 4); prop('lamp', sx + 90, sy - 8, 6, 4);
    prop('bench', sx - 70, sy + 12, 26, 6); prop('bench', px - 80, py + 16, 26, 6);
    prop('fountain', px + 80, py + 16, 40, 16);
    prop('lamp', lx - 80, ly + 8, 6, 4); prop('bench', lx + 90, ly + 8, 26, 6);
    prop('fountain', av + 10, avy + 8, 40, 16);
    prop('lamp', rx - 120, ry + 16, 6, 4); prop('bench', rx + 80, ry + 20, 26, 6);
    prop('gondola', vx - 10, vy + 70, 0, 0, 0);
    prop('gondola', vx + 50, vy + 90, 0, 0, 1);
    prop('gondola', vx + 110, vy + 60, 0, 0, 2);
    prop('gondola', vx - 50, vy + 100, 0, 0, 0);
    prop('umbrella', bh - 80, bhy - 10, 4, 3);
    prop('towel', bh - 50, bhy + 8, 0, 0, 0);
    prop('umbrella', bh + 20, bhy - 6, 4, 3, 1);
    prop('towel', bh + 50, bhy + 10, 0, 0, 1);
    prop('umbrella', bh + 100, bhy - 14, 4, 3);
    prop('umbrella', bh - 140, bhy + 4, 4, 3, 1);
    prop('bench', bh - 10, bhy + 16, 26, 6);
    prop('flowers', dx - 20, dy + 70); prop('flowers', px - 40, py + 20);
    prop('flowers', bx - 40, by + 16); prop('flowers', prv - 60, prvy + 20);
    prop('euroWaySign', GATE[0] - 20, GATE[1] - 32, 20, 8);
    prop('pineTree', Z.pine_forest[0] - 40, Z.pine_forest[1], 16, 10);
    prop('pineTree', Z.pine_forest[0] + 30, Z.pine_forest[1] + 20, 16, 10);
    prop('pineTree', Z.pine_forest[0] + 80, Z.pine_forest[1] - 10, 16, 10);
    prop('pineTree', Z.alps[0] - 80, Z.alps[1] + 80, 16, 10);
    prop('pineTree', Z.alps[0] + 40, Z.alps[1] + 100, 16, 10);
    prop('alpineChalet', Z.alps[0] - 18, Z.alps[1] - 8, 28, 10);
    prop('euroWaySign', Z.alps[0] + 28, Z.alps[1] + 6, 20, 8);
    prop('sign', Z.alps[0] + 22, Z.alps[1] + 28, 8, 4);

    const extras = [
      ['tree', 7100, 4500], ['tree', 7800, 5200], ['tree', 8600, 5300],
      ['tree', 10200, 5200], ['tree', 11400, 4700],
      ['bush', 6920, 5360], ['bush', 9300, 5780], ['bush', 11800, 5220]
    ];
    for (const [n, x, y] of extras) prop(n, x, y);

    /* ---- town streets: unique Main-Street shops (no repeated filler houses) ---- */
    const shop = (id, file, x, y, iw, ih, look, lines) => {
      const w = Math.round(iw / S), h = Math.round(ih / S);
      const sol = [[Math.round(w * 0.16), h - 22, Math.round(w * 0.68), 20]];
      bld(id, file, x, y, iw, ih, sol);
      if (look) spot(x, y + 8, 40, 'Look at', look, lines || ['A busy little shop.']);
    };

    /* paved streets / plazas under the shopfronts (organic, not grids) */
    dec('plaza', 6560, 5520, 1100, 220);
    dec('cobble', 6560, 5588, 1100, 48);
    dec('plaza', 6780, 4700, 740, 180);
    dec('cobble', 6780, 4788, 740, 40);
    dec('plaza', 7400, 4140, 560, 240);
    dec('cobble', 7400, 4228, 540, 40);
    dec('plaza', 9000, 6000, 940, 200);
    dec('cobble', 9000, 6088, 940, 44);
    dec('plaza', 11620, 4900, 720, 180);
    dec('cobble', 11620, 4988, 700, 40);
    dec('plaza', 10760, 4580, 840, 200);
    dec('cobble', 10760, 4668, 840, 44);
    dec('plaza', 7500, 6060, 720, 180);
    dec('cobble', 7500, 6168, 700, 40);
    dec('plaza', 8000, 4180, 860, 180);
    dec('cobble', 8000, 4256, 860, 40);
    dec('plaza', 11820, 4340, 500, 260);
    dec('cobble', 11820, 4428, 400, 36);
    dec('plaza', 7660, 5660, 420, 160);
    dec('cobble', 7660, 5748, 400, 36);
    dec('plaza', 8400, 5040, 400, 140);
    dec('cobble', 8400, 5108, 360, 32);
    dec('plaza', 10540, 5540, 500, 160);
    dec('cobble', 10540, 5628, 500, 36);

    /* Paris — curving street south of the Tower */
    shop('euro-shop-librairie', 'euro-shop-librairie.webp', 6680, 5570, 600, 443, 'the bookshop', ['Librairie shelves, floor to ceiling. The stairs creak on purpose.']);
    shop('euro-shop-cafe-paris', 'euro-shop-cafe-paris.webp', 6980, 5595, 456, 500, 'Café Lumière', ['A table on the terrace. Someone is already arguing about the weather.']);
    shop('euro-shop-boulangerie', 'euro-shop-boulangerie.webp', 7240, 5575, 496, 500, 'the boulangerie', ['Warm bread, a striped awning, and a very serious baker.']);
    shop('euro-shop-boutique', 'euro-shop-boutique.webp', 7480, 5555, 456, 500, 'the boutique', ['Atelier in the window. The mannequins have better coats than you.']);
    shop('euro-shop-crepe', 'euro-shop-crepe.webp', 6920, 5730, 479, 387, 'the crêpe stand', ['Butter, sugar, maybe Nutella. The line is the point.']);
    prop('lamp', 6800, 5600, 6, 4); prop('lamp', 7100, 5610, 6, 4); prop('lamp', 7360, 5590, 6, 4);
    prop('bench', 6840, 5618, 26, 6); prop('bench', 7140, 5630, 26, 6); prop('flowers', 7040, 5610);

    /* London — street east of Big Ben, phone box on the corner */
    shop('euro-shop-pub', 'euro-shop-pub.webp', 6960, 4800, 508, 499, 'The Crown', ['A proper pub. The sign swings, the windows glow.']);
    shop('euro-shop-teashop', 'euro-shop-teashop.webp', 7240, 4785, 600, 460, 'the tea shop', ['Steep & Co. Teapots in the window, scones in the air.']);
    shop('euro-prop-phonebox', 'euro-prop-phonebox.webp', 6720, 4780, 107, 220, 'the red phone box', ['It still works. Maybe. The paint definitely works.']);
    shop('euro-prop-phonebox-2', 'euro-prop-phonebox.webp', 6880, 4825, 107, 220, null, null);
    prop('lamp', 6840, 4810, 6, 4); prop('lamp', 7100, 4810, 6, 4); prop('bench', 7080, 4828, 26, 6);

    /* Dutch — cheese, flowers and bikes east of the mills */
    shop('euro-shop-cheese', 'euro-shop-cheese.webp', 7480, 4220, 363, 500, 'the cheese shop', ['Kaas. Wheels in the window, a smell you can follow.']);
    shop('euro-shop-flowers', 'euro-shop-flowers.webp', 7760, 4200, 481, 500, 'the flower market', ['Bloemen. Buckets of tulips, and a bell over the door.']);
    shop('euro-shop-bikes', 'euro-shop-bikes.webp', 7640, 4360, 596, 500, 'the bike shop', ['Fiets. A workshop that smells like oil and spring.']);
    prop('lamp', 7580, 4240, 6, 4); prop('bench', 7600, 4256, 26, 6); prop('flowers', 7700, 4230);

    /* Rome — a slightly curved street south of the Colosseum */
    shop('euro-shop-pizzeria', 'euro-shop-pizzeria.webp', 9140, 6080, 522, 499, 'Pizzeria Roma', ['The oven is older than the waiter, and twice as proud.']);
    shop('euro-shop-gelateria', 'euro-shop-gelateria.webp', 9420, 6110, 573, 500, 'the gelateria', ['A row of colours. The pistachio is not messing around.']);
    shop('euro-shop-trattoria', 'euro-shop-trattoria.webp', 9700, 6070, 552, 500, 'Trattoria Nonna', ['Vines on the wall, sauce in the air, a table if you ask nicely.']);
    prop('lamp', 9260, 6100, 6, 4); prop('lamp', 9560, 6118, 6, 4); prop('bench', 9300, 6120, 26, 6); prop('fountain', 9520, 6128, 40, 16);

    /* Tuscany — enoteca below the villa */
    shop('euro-shop-winery', 'euro-shop-winery.webp', 10740, 5640, 551, 499, 'the enoteca', ['Barrels, a chalk menu, and a very patient cat.']);
    prop('lamp', 10880, 5650, 6, 4); prop('bench', 10860, 5664, 26, 6);

    /* Venice — a little street north of the campo, facing the canals */
    shop('euro-shop-masks', 'euro-shop-masks.webp', 11740, 4980, 422, 500, 'the mask shop', ['Maschere. A gold one stares back at you.']);
    shop('euro-shop-glass', 'euro-shop-glass.webp', 12040, 5000, 572, 500, 'the glass shop', ['Vetro. Vases like trapped water and light.']);
    prop('lamp', 11880, 5008, 6, 4); prop('bench', 11900, 5020, 26, 6);

    /* Berlin — bakery, a currywurst stand, and a beer garden */
    shop('euro-shop-bakery-de', 'euro-shop-bakery-de.webp', 10880, 4680, 524, 500, 'the bakery', ['Bäckerei. Pretzels in the window, rye in the oven.']);
    shop('euro-shop-currywurst', 'euro-shop-currywurst.webp', 11120, 4720, 480, 370, 'the currywurst stand', ['A yellow kiosk, a paper tray, no need for a speech.']);
    shop('euro-shop-beergarden', 'euro-shop-beergarden.webp', 11380, 4660, 600, 398, 'the beer garden', ['Biergarten benches, a shade of trees, a very large mug.']);
    prop('lamp', 11020, 4700, 6, 4); prop('lamp', 11280, 4700, 6, 4); prop('bench', 11040, 4716, 26, 6);

    /* Barcelona — tapas and the fruit market east of the Sagrada */
    shop('euro-shop-tapas', 'euro-shop-tapas.webp', 7620, 6185, 543, 500, 'the tapas bar', ['Ham in the window, tiles on the wall, a stool if you are lucky.']);
    shop('euro-shop-mercado', 'euro-shop-mercado.webp', 7900, 6165, 600, 440, 'the fruit market', ['Mercado crates, oranges piled like a still life.']);
    prop('lamp', 7760, 6190, 6, 4); prop('bench', 7780, 6204, 26, 6);

    /* Alpine Village — chocolate, ski hire, fondue chalet south of the houses */
    shop('euro-shop-chocolate', 'euro-shop-chocolate.webp', 8120, 4260, 600, 472, 'the chocolate shop', ['Chocolat. Snow on the roof, cocoa in the doorway.']);
    shop('euro-shop-ski', 'euro-shop-ski.webp', 8400, 4280, 600, 452, 'the ski shop', ['Ski Hire. The window is mostly skis, honestly.']);
    shop('euro-shop-fondue', 'euro-shop-fondue.webp', 8680, 4250, 600, 399, 'the fondue chalet', ['String lights, melted cheese, and a very happy cowbell.']);
    prop('lamp', 8260, 4280, 6, 4); prop('lamp', 8540, 4288, 6, 4); prop('bench', 8280, 4296, 26, 6);

    /* Greek cape — taverna and souvenirs on the shore below the temple */
    shop('euro-shop-taverna', 'euro-shop-taverna.webp', 11940, 4420, 600, 470, 'the taverna', ['White walls, a blue door, and the smell of the sea in the grill.']);
    shop('euro-shop-souvenir', 'euro-shop-souvenir.webp', 12180, 4560, 494, 500, 'the souvenir shop', ['Plates, postcards, and a little blue-eye charm for luck.']);
    prop('lamp', 12040, 4440, 6, 4); prop('bench', 12060, 4456, 26, 6);

    /* Provence — a lavender shop by the villa */
    shop('euro-shop-lavender', 'euro-shop-lavender.webp', 7780, 5760, 600, 463, 'the lavender shop', ['Lavande soap, bundles, and a field that goes on forever.']);
    prop('flowers', 7920, 5770); prop('bench', 7940, 5780, 26, 6);

    /* Lake Geneva — a lakeside café on the south shore */
    shop('euro-shop-lakeside', 'euro-shop-lakeside.webp', 8520, 5120, 526, 500, 'Café Lac', ['A pavilion by the water. The swans are regulars.']);
    prop('lamp', 8660, 5128, 6, 4); prop('bench', 8680, 5140, 26, 6);

    /* lamps, fences, palms, more beach kit and street furniture */
    const lamps = [
      [px - 90, py + 20], [px + 90, py + 20], [px + 160, py + 24],
      [lx - 50, ly + 16], [lx + 70, ly + 16],
      [rx - 80, ry + 24], [rx + 140, ry + 24],
      [vx - 120, vy + 20], [vx + 160, vy + 40],
      [bl - 80, bly + 16], [bl + 80, bly + 16],
      [bx - 80, by + 16], [sx - 40, sy + 8], [sx + 40, sy + 8],
      [av - 60, avy + 16], [prv + 40, prvy + 16]
    ];
    lamps.forEach(p => prop('lamp', p[0], p[1], 6, 4));
    [[px + 40, py + 40], [lx - 20, ly + 40], [rx + 40, ry + 50], [bl + 20, bly + 40]].forEach(p => prop('bench', p[0], p[1], 26, 6));
    [[px + 200, py + 40], [lx - 160, ly + 40], [cw + 80, cwy + 20], [ce + 80, cey + 20], [prv - 40, prvy + 40]].forEach(p => { prop('fence', p[0], p[1]); prop('fence', p[0] + 30, p[1]); });
    /* palms and umbrellas along the golden beaches */
    [[bh - 120, bhy + 20], [bh - 40, bhy + 40], [bh + 40, bhy + 16], [bh + 120, bhy + 36],
     [bh + 200, bhy + 10], [bh - 200, bhy + 8], [lh - 80, lhy + 40], [lh + 70, lhy + 30]].forEach(p => prop('palm', p[0], p[1]));
    [[bh - 160, bhy + 8], [bh + 70, bhy + 8], [bh + 160, bhy - 6], [bh - 30, bhy + 24]].forEach((p, i) => {
      prop('umbrella', p[0], p[1], 4, 3, i & 1); prop('towel', p[0] + 16, p[1] + 10, 0, 0, i & 1);
    });
    /* extra pines on the alpine slopes */
    for (const p of [[Z.alps[0] - 140, Z.alps[1] + 140], [Z.alps[0] + 80, Z.alps[1] + 160],
                     [Z.alps[0] - 40, Z.alps[1] + 200], [Z.pine_forest[0] - 80, Z.pine_forest[1] + 40],
                     [Z.pine_forest[0] + 120, Z.pine_forest[1] + 30], [bf - 80, bfy + 80], [bf + 100, bfy + 60]]) {
      prop('pineTree', p[0], p[1], 16, 10);
    }
    prop('fountain', rx + 40, ry + 30, 40, 16);
    prop('fountain', bl + 20, bly + 16, 40, 16);
    prop('flowers', lx - 40, ly + 24); prop('flowers', vx + 20, vy + 20);
    prop('flowers', gk - 40, gky + 20); prop('flowers', av + 40, avy + 20);

    /* ---- map labels ---- */
    place('euroville', 'Euroville', sx, sy, 220);
    place('euro-station', 'Euroville Express Station', sx, sy, 90);
    place('euro-paris', 'Paris · Eiffel Tower', px, py, 340);
    place('euro-london', 'London · Big Ben', lx, ly, 460);
    place('euro-rome', 'Rome · Colosseum', rx, ry, 300);
    place('euro-venice', 'Venice · Canals', vx, vy, 320);
    place('euro-alps', 'Swiss Alps', Z.alps[0], Z.alps[1], 220);
    place('euro-dutch', 'Dutch Tulip Fields', dx, dy, 480);
    place('euro-barcelona', 'Barcelona · Sagrada Familia', bx, by, 460);
    place('euro-tuscany', 'Tuscany & Pisa', ps, psy, 140);
    place('euro-tuscany-town', 'Tuscany', tx, ty, 280);
    place('euro-berlin', 'Berlin · Brandenburg Gate', bl, bly, 280);
    place('euro-observatory', 'Northern Lights Observatory', ob, oby, 90);
    place('euro-geneva', 'Lake Geneva', Z.geneva[0], Z.geneva[1], 340);
    place('euro-beaches', 'Golden Beaches', bh, bhy, 180);
    place('euro-lighthouse', 'Island Lighthouse', lh, lhy, 80);
    place('euro-greek', 'Temple of the Cape', gk, gky, 520);
    place('euro-provence', 'Provence Vineyards', prv, prvy, 280);
    place('euro-village', 'Alpine Village', av, avy, 360);
    place('euro-pine', 'Pine Forest', Z.pine_forest[0], Z.pine_forest[1], 80);
    place('euro-tunnel', 'Alpine Tunnel', tn, tny, 80);
    place('euro-blackforest', 'Black Forest Castle', bf, bfy, 90);
    place('euro-castle-w', 'Countryside Castle', cw, cwy, 80);
    place('euro-castle-e', 'Eastern Castle', ce, cey, 80);
    place('euro-pantheon', 'The Pantheon', rx + 180, ry, 80);
    place('ferry-e2', 'E2 Ferry Dock', FERRY_E2.stand[0], FERRY_E2.stand[1], 90);
    place('ferry-euro', 'Euroville Ferry', FERRY_EURO.stand[0], FERRY_EURO.stand[1], 90);

    prop('ferrySign', FERRY_E2.sign[0], FERRY_E2.sign[1]);
    prop('ferrySign', FERRY_EURO.sign[0], FERRY_EURO.sign[1]);

    if (W.WALKABLE) {
      W.WALKABLE.push({ x: FERRY_E2.walk[0], y: FERRY_E2.walk[1], w: FERRY_E2.walk[2], h: FERRY_E2.walk[3] });
      W.WALKABLE.push({ x: FERRY_EURO.walk[0], y: FERRY_EURO.walk[1], w: FERRY_EURO.walk[2], h: FERRY_EURO.walk[3] });
    }

    /* ---- flavor spots ---- */
    spot(sx, sy + 8, 56, 'Read', 'the station board', ['Euroville Express. Welcome to the continent.', 'Twenty-five wonders, all on one island.']);
    spot(px - 56, py + 10, 28, 'Look up at', 'the Eiffel Tower', ['Iron lace all the way up. Paris, obviously.']);
    spot(lx - 50, ly + 12, 28, 'Look at', 'Big Ben', ['The clock is right twice a day. Maybe more.']);
    spot(lx + 40, ly + 70, 40, 'Walk', 'Tower Bridge', ['The high walkway looks out over the water.']);
    spot(rx - 70, ry + 14, 28, 'Walk the', 'Colosseum', ['Arches on arches. Bring water.']);
    spot(rx + 230, ry + 14, 28, 'Visit', 'the Pantheon', ['A dome, a door, and a circle of light.']);
    spot(vx + 40, vy + 40, 48, 'Watch', 'the gondolas', ['The canals smell like adventure and a little like lagoon.']);
    spot(ob - 56, oby + 12, 28, 'Visit', 'the Observatory', ['On clear nights the sky here goes green and violet.']);
    {
      const pushFerry = (d, snd, what, lines) => {
        const mk = (x, y, r) => Sp.push({ x, y, r, label: 'Take the ferry', what, name: 'me', lines, li: 0, room: null, snd });
        const [px, py, pw, ph] = d.pier;
        mk(px + pw / 2, py + ph / 2, Math.max(pw, ph) / 2 + 36);
        mk(px + 20, py + ph / 2, 64);
        mk(px + pw - 20, py + ph / 2, 64);
        mk(d.stand[0], d.stand[1], 64);
        mk(d.sign[0] + 16, d.sign[1] + 13, 52);
        mk(d.moor[0], d.moor[1], 96);
      };
      pushFerry(FERRY_E2, 'ferry_to_euro', 'to Euroville', ['The Euroville ferry is free. All aboard — it is a short crossing.']);
      pushFerry(FERRY_EURO, 'ferry_to_e2', 'to E2', ['The E2 ferry is free. A short sail back to the island.']);
    }
    spot(GATE[0], GATE[1], 36, 'Read', 'the Euroville sign', ['Euroville this way — fly southeast, or take the ferry from the dock on the east cape.', 'The RC Plane at the east airfield can get you there.']);
    spot(bx - 60, by + 12, 28, 'Look at', 'the Sagrada Familia', ['Towers like sandcastles that learned architecture.']);
    spot(ps - 48, psy + 12, 26, 'Look at', 'the Leaning Tower', ['It is really leaning. Nobody is pretending.']);
    spot(bl, bly + 8, 48, 'Stand under', 'the Brandenburg Gate', ['Walk through the columns. The quadriga is up top.']);
    spot(lh, lhy + 8, 36, 'Visit', 'the island lighthouse', ['A little light at the edge of the Mediterranean.']);
    spot(gk, gky + 8, 44, 'Visit', 'the temple', ['White marble and a hill breeze.']);
    spot(bf, bfy + 8, 48, 'Look at', 'the Black Forest castle', ['Blue roofs over pale stone, just like the stories.']);
    spot(cw - 60, cwy + 12, 28, 'Look at', 'the countryside castle', ['Towers, banners, and a very serious gate.']);
    spot(ce, cey + 8, 44, 'Look at', 'the eastern castle', ['A twin keep watching the vineyards.']);
    spot(dx, dy + 8, 48, 'Wander', 'the tulip fields', ['Four mills, a sea of colour.']);
    spot(av, avy + 8, 44, 'Stroll', 'Alpine Village', ['Chalets, flower boxes, and a smell of pine.']);
    Sp.push({ x: Z.alps[0] + 8, y: Z.alps[1] + 36, r: 48, label: 'Go', what: 'Skiing', name: 'me', lines: ['The lift is running. Downhill, trees, flags — try not to meet the yeti.'], li: 0, room: null, snd: 'ski_open' });

    spot(tn, tny + 8, 36, 'Look into', 'the Alpine Tunnel', ['The Express disappears into the mountain.']);
    spot(Z.geneva[0], Z.geneva[1], 48, 'Watch', 'Lake Geneva', ['Sailboats and a jet of water in the middle.']);
    spot(bh, bhy, 48, 'Walk', 'the Golden Beaches', ['Palms, umbrellas, and the Mediterranean.']);
    spot(prv, prvy + 8, 40, 'Wander', 'the vineyards', ['Lavender and vines, all the way to the sea.']);

    V.push(['Euroville Ferry', 'ferry', '#3f7fbf', '', FERRY_E2.moor[0], FERRY_E2.moor[1]]);
    V.push(['Euroville Plane', 'plane', '#2f6fe0', '#ffd23f', sx + 50, sy + 50]);
    V.push(['Paris Hatch', 'hatch', '#e0604f', '#f8e4b1', px + 90, py + 40]);
    V.push(['Rome Scooter', 'buggy', '#2f9a7a', '#121c3c', rx - 100, ry + 40]);
    V.push(['Venice Boat', 'boat', '#d8232a', '#ffffff', vx + 30, vy + 80]);


    /* ---- landmark interiors (enterable monuments) ---- */
    const openDoor = (id, enter, label) => {
      const b = W.BUILDINGS.find(q => q.id === id);
      if (!b) return;
      b.enter = enter;
      b.label = label;
      b.door = Math.round(b.w / 2);
    };
    openDoor('euro-eiffel', 'eiffel', 'the Eiffel Tower');
    openDoor('euro-colosseum', 'colosseum', 'the Colosseum');
    openDoor('euro-bigben', 'bigben', 'Big Ben');
    openDoor('euro-sagrada', 'sagradain', 'the Sagrada Familia');
    openDoor('euro-pantheon', 'pantheon', 'the Pantheon');
    openDoor('euro-pisa', 'pisain', 'the Leaning Tower');
    openDoor('euro-observatory', 'euroobs', 'the Observatory');
    openDoor('euro-castle-w', 'eurocastle', 'the castle hall');

    const R = W.ROOMS;
    const baseRoom = (name, bg, extra) => Object.assign({
      name, bg, pw: 768, ph: 432, ref: [1280, 720],
      inset: [70, 300, 70], dx: 384, exitW: 56,
      props: [], npcs: [], rects: [], spots: []
    }, extra || {});

    R.eiffel = baseRoom('Eiffel Tower Hall', 'room-eiffel.webp?v=1', {
      hideDoors: true, doorY: 200, doors: [[384, 'eiffel-top']],
      rects: [[20, 300, 280, 260], [300, 450, 150, 90], [980, 430, 200, 110], [1180, 400, 90, 160]],
      spots: [
        [640, 420, 50, 'Climb', 'the stairs', 'me', ['The stairs corkscrew up through the iron. The view is at the top.']],
        [200, 560, 40, 'Check', 'the ticket booth', 'me', ['A little booth of tickets and ivy. The tower is already yours.']]
      ]
    });
    R['eiffel-top'] = baseRoom('Eiffel Tower Deck', 'room-eiffel-top.webp?v=1', {
      inset: [60, 280, 60],
      rects: [[40, 500, 230, 150], [1010, 500, 230, 150], [80, 360, 220, 150], [980, 340, 230, 170]],
      spots: [
        [640, 400, 70, 'Look out over', 'Euroville', 'me', ['Paris, the lake, the Alps, the sea. The whole island at once.', 'A painted continent, all the way to the snow.']],
        [220, 480, 36, 'Peek through', 'the telescope', 'me', ['A shop sign in Paris, a sail on the lake, a flag on a castle.']]
      ]
    });
    R.colosseum = baseRoom('Colosseum Arena', 'room-colosseum.webp?v=1', {
      inset: [50, 320, 50],
      rects: [[0, 240, 180, 220], [1100, 240, 180, 220]],
      spots: [
        [640, 480, 60, 'Stand in', 'the arena', 'me', ['Sand underfoot, arches all the way around. The stands are empty, and also full.', 'A lion would have a lot of room in here. Luckily, just you.']]
      ]
    });
    R.bigben = baseRoom('Big Ben Clock Room', 'room-bigben.webp?v=1', {
      inset: [60, 310, 60],
      rects: [[0, 340, 300, 250], [360, 200, 150, 280], [1080, 400, 200, 200], [560, 220, 150, 200]],
      spots: [
        [900, 420, 50, 'Watch', 'the clock face', 'me', ['The glass glows like a second moon. The hands are very sure of themselves.']],
        [200, 520, 36, 'Look at', 'the workbench', 'me', ['Wrenches, oil, and a clock that has never been late. Officially.']]
      ]
    });
    R.sagradain = baseRoom('Sagrada Familia', 'room-sagrada.webp?v=1', {
      inset: [80, 300, 80],
      rects: [[0, 400, 300, 280], [980, 400, 300, 280], [560, 300, 170, 120]],
      spots: [
        [640, 500, 50, 'Stand in', 'the nave', 'me', ['Light like a forest of glass. The columns branch into the vault.', 'Every window is a different hour of the day.']]
      ]
    });
    R.pantheon = baseRoom('The Pantheon', 'room-pantheon.webp?v=1', {
      inset: [80, 340, 80],
      rects: [[0, 500, 180, 80], [1100, 500, 180, 80]],
      spots: [
        [640, 480, 70, 'Stand under', 'the oculus', 'me', ['A circle of sky, a shaft of gold, a floor that knows how to catch it.', 'The dome is a map of the heavens, quietly doing maths.']]
      ]
    });
    R.pisain = baseRoom('Leaning Tower', 'room-pisa.webp?v=1', {
      inset: [90, 300, 90],
      rects: [[400, 470, 200, 90]],
      spots: [
        [640, 500, 50, 'Look out over', 'Tuscany', 'me', ['Cypress, terracotta, a slight tilt you can feel in your knees.', 'The bells have the best view in Tuscany, and they know it.']]
      ]
    });
    R.euroobs = baseRoom('Northern Lights Observatory', 'room-observatory.webp?v=1', {
      inset: [70, 300, 70],
      rects: [[500, 280, 280, 300], [20, 400, 340, 210], [1060, 380, 200, 250]],
      spots: [
        [640, 560, 40, 'Look through', 'the telescope', 'me', ['Green and violet ribbons over a field of stars.', 'On clear nights the sky here goes green and violet.']],
        [280, 540, 36, 'Study', 'the star chart', 'me', ['Someone has circled tonight. The aurora was already on the schedule.']]
      ]
    });
    R.eurocastle = baseRoom('Castle Hall', 'room-castle.webp?v=1', {
      inset: [50, 300, 50],
      rects: [[0, 400, 430, 260], [880, 400, 400, 260], [520, 260, 250, 180]],
      spots: [
        [640, 520, 50, 'Walk', 'the hall', 'me', ['Banners, a fire, a throne that has heard a few speeches.', 'The armour is only decorative. Probably.']],
        [200, 520, 36, 'Warm up at', 'the fireplace', 'me', ['The fire does most of the talking in this hall.']]
      ]
    });


    /* density fill — towns, farms, coasts, folk, animals (generated) */
    const F = window.E2EuroFill;
    if (F) {
      for (const d of F.decals || []) dec(d[0], d[1], d[2], d[3], d[4], d[5] || undefined);
      for (const p of F.props || []) prop(p[0], p[1], p[2], p[3] || 0, p[4] || 0, p.length > 5 ? p[5] : undefined);
      W.TOWNSFOLK = W.TOWNSFOLK || [];
      W.CRITTERS = W.CRITTERS || [];
      for (const n of F.folk || []) W.TOWNSFOLK.push(n);
      for (const c of F.critters || []) W.CRITTERS.push(c);
    }

  }


  function inEuro(x, y) {
    return x >= X0 && y >= Y0 && x < X0 + TW * T && y < Y0 + TH * T;
  }

  function goto(which) {
    const w = String(which || '').toLowerCase();
    const game = window.E2Game;
    if (w === 'ski') {
      const x = Z.alps[0] + 8, y = Z.alps[1] + 36;
      if (game && game.go) game.go(x, y);
      const P = game && game.P;
      if (P) { P.dir = 0; P.car = null; P.ride = null; P.mount = null; P.train = false; }
      return [x, y];
    }
    if (w === 'ferry-e2' || w === 'ferry-euro') {
      const d = w === 'ferry-e2' ? FERRY_E2 : FERRY_EURO;
      const x = d.stand[0], y = d.stand[1];
      if (game && game.go) game.go(x, y);
      const P = game && game.P;
      if (P) { P.dir = w === 'ferry-e2' ? 2 : 1; P.car = null; P.ride = null; P.mount = null; P.train = false; }
      return [x, y];
    }
    const key = ({ euroville: 'station', paris: 'paris', rome: 'rome', london: 'london',
      venice: 'venice', alps: 'alpine_village', berlin: 'berlin', barcelona: 'barcelona',
      pisa: 'pisa', dutch: 'dutch', windmills: 'dutch', station: 'station',
      geneva: 'geneva', observatory: 'observatory', greek: 'greek',
      lighthouse: 'lighthouse', eurolight: 'lighthouse', beaches: 'beaches', castle: 'castle_w',
      sagrada: 'barcelona', blackforest: 'black_forest', village: 'alpine_village',
      tuscany: 'tuscany', provence: 'provence', bridge: 'london' })[w] || 'station';
    const p = Z[key] || Z.station;
    const south = { paris: 28, london: 36, rome: 48, barcelona: 32, pisa: 24,
      alps: 40, observatory: 28, station: 40, euroville: 40, greek: 36,
      lighthouse: 28, castle_w: 40, black_forest: 40, tuscany: 32, beaches: 24 }[key] || 32;
    let x = p[0], y = p[1] + south;
    if (key === 'london') x = p[0] - 10;
    if (game && game.freeSpot) {
      const s = game.freeSpot(x, y);
      if (s) { x = s[0]; y = s[1]; }
    }
    if (game && game.go) game.go(x, y);
    const P = game && game.P;
    if (P) { P.dir = 0; P.car = null; P.ride = null; P.mount = null; P.train = false; }
    return [x, y];
  }

  function bindFerry(c) { if (c) ferryCar = c; }

  function ferryCarRef() {
    if (ferryCar) return ferryCar;
    const cars = window.E2Game && window.E2Game.cars;
    if (!cars) return null;
    ferryCar = cars.find(c => c.name === 'Euroville Ferry') || null;
    return ferryCar;
  }

  function pathLen(pts) {
    let d = 0;
    for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return d;
  }

  function alongPath(pts, u) {
    const total = pathLen(pts), tgt = Math.max(0, Math.min(1, u)) * total;
    let d = 0;
    for (let i = 1; i < pts.length; i++) {
      const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (d + seg >= tgt || i === pts.length - 1) {
        const t = seg ? (tgt - d) / seg : 1;
        const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t;
        const y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t;
        const ix = pts[i][0] - pts[i - 1][0], iy = pts[i][1] - pts[i - 1][1], L = Math.hypot(ix, iy) || 1;
        return { x, y, ix: ix / L, iy: iy / L };
      }
      d += seg;
    }
    const last = pts[pts.length - 1], prev = pts[pts.length - 2] || last;
    const ix = last[0] - prev[0], iy = last[1] - prev[1], L = Math.hypot(ix, iy) || 1;
    return { x: last[0], y: last[1], ix: ix / L, iy: iy / L };
  }

  function headingDir(ix, iy) {
    return Math.abs(ix) >= Math.abs(iy) ? (ix < 0 ? 1 : 2) : (iy < 0 ? 3 : 0);
  }

  function ferryActive() { return !!(ferryRide && ferryRide.on); }

  /* Boarding is allowed from the pier (any side / either end), the ticket sign, or the boat hull. */
  function ferryHit(d, x, y) {
    const [px, py, pw, ph] = d.pier;
    if (x >= px - 24 && x <= px + pw + 24 && y >= py - 28 && y <= py + ph + 28) return true;
    if (Math.hypot(x - (d.sign[0] + 16), y - (d.sign[1] + 13)) < 52) return true;
    if (Math.abs(x - d.moor[0]) < 96 && Math.abs(y - d.moor[1]) < 44) return true;
    return false;
  }
  function ferryBoardAt(x, y) {
    if (ferryHit(FERRY_E2, x, y)) return { snd: 'ferry_to_euro', label: 'Take the ferry', what: 'to Euroville', lines: ['The Euroville ferry is free. All aboard — it is a short crossing.'], li: 0, room: null, name: 'me' };
    if (ferryHit(FERRY_EURO, x, y)) return { snd: 'ferry_to_e2', label: 'Take the ferry', what: 'to E2', lines: ['The E2 ferry is free. A short sail back to the island.'], li: 0, room: null, name: 'me' };
    return null;
  }
  function ferryNoSwim(x, y) {
    const zone = d => {
      const [px, py, pw, ph] = d.pier;
      const minX = Math.min(px - 28, d.moor[0] - 100);
      const maxX = Math.max(px + pw + 28, d.moor[0] + 100);
      const minY = Math.min(py - 36, d.moor[1] - 50);
      const maxY = Math.max(py + ph + 36, d.moor[1] + 50);
      return x >= minX && x <= maxX && y >= minY && y <= maxY;
    };
    return zone(FERRY_E2) || zone(FERRY_EURO);
  }
  function startFerry(dest) {
    const game = window.E2Game, P = game && game.P;
    if (!P || (game.room && game.room())) return;
    if (ferryActive()) return;
    const c = ferryCarRef();
    if (!c) return;
    if (c.remote) { if (game.banner) game.banner('The ferry is already crossing', 'Please wait a moment', 1800); return; }
    const toEuro = dest !== 'e2';
    const path = toEuro ? FERRY_PATH.slice() : FERRY_PATH.slice().reverse();
    const start = path[0];
    if (P.car && P.car !== c) { P.car.v = 0; P.car = null; }
    P.ride = null; P.mount = null; P.train = false;
    c.scripted = true;
    c.x = start[0]; c.y = start[1]; c.v = 0; c.t = Date.now();
    const first = alongPath(path, 0.02);
    c.ix = first.ix; c.iy = first.iy; c.dir = headingDir(first.ix, first.iy);
    P.car = c; P.x = c.x; P.y = c.y; P.dir = c.dir; P.mv = false;
    ferryRide = { on: true, t: 0, dur: FERRY_DUR, path, dest: toEuro ? 'euro' : 'e2' };
    if (game.banner) game.banner(toEuro ? 'Sailing to Euroville' : 'Sailing to E2', 'Press E to skip the crossing', 2600);
    try { if (window.sfx && sfx.car) sfx.car(); } catch (e) {}
  }

  function ferryFinish() {
    if (!ferryRide || !ferryRide.on) return;
    const dest = ferryRide.dest === 'e2' ? FERRY_E2 : FERRY_EURO;
    const game = window.E2Game, P = game && game.P, c = ferryCarRef();
    ferryRide.on = false;
    if (c) { c.x = dest.moor[0]; c.y = dest.moor[1]; c.dir = dest.dir; c.v = 0; c.ix = 0; c.iy = 0; c.t = Date.now(); }
    if (P) {
      if (P.car === c) P.car = null;
      P.ride = null;
      P.x = dest.stand[0]; P.y = dest.stand[1];
      P.dir = dest === FERRY_E2 ? 1 : 2; /* face inland: E2 west toward land, Euro east toward London */
      P.mv = false;
    }
    ferryRide = null;
    if (game && game.banner) game.banner(dest === FERRY_EURO ? 'Euroville Harbour' : 'E2 Ferry Dock', 'You have arrived. The ferry is free anytime.', 2400);
    try { if (window.sfx && sfx.out) sfx.out(); } catch (e) {}
  }

  function ferrySkip() { if (ferryActive()) ferryFinish(); }

  function ferryTick(dt) {
    if (!ferryActive()) return;
    const c = ferryCarRef(), game = window.E2Game, P = game && game.P;
    if (!c || !P) { ferryFinish(); return; }
    ferryRide.t += dt;
    const u = Math.min(1, ferryRide.t / ferryRide.dur);
    const p = alongPath(ferryRide.path, u);
    c.x = p.x; c.y = p.y; c.ix = p.ix; c.iy = p.iy;
    c.dir = headingDir(p.ix, p.iy);
    c.v = 580; c.t = Date.now();
    P.x = c.x; P.y = c.y; P.dir = c.dir; P.mv = false; P.car = c;
    if (u >= 1) ferryFinish();
  }

  function drawRail(g, cam, vw, vh) {
    const pts = LOOP.map(k => Z[k]);
    if (!pts.length) return;
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    for (const p of pts) { if (p[0] < minX) minX = p[0]; if (p[1] < minY) minY = p[1]; if (p[0] > maxX) maxX = p[0]; if (p[1] > maxY) maxY = p[1]; }
    if (maxX < cam.x - 40 || minX > cam.x + vw + 40 || maxY < cam.y - 40 || minY > cam.y + vh + 40) return;
    g.save();
    g.strokeStyle = '#6a5a48'; g.lineWidth = 5; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(pts[0][0] - cam.x, pts[0][1] - cam.y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] - cam.x, pts[i][1] - cam.y);
    g.stroke();
    g.strokeStyle = '#c8b48a'; g.lineWidth = 2;
    g.setLineDash([6, 8]); g.stroke(); g.setLineDash([]);
    g.restore();
  }

  function drawClouds(g, cam, vw, vh, clock) {
    const [ax, ay] = GATE, [bx, by] = Z.station;
    for (let i = 1; i <= 8; i++) {
      const t = i / 9;
      const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      if (x < cam.x - 20 || y < cam.y - 20 || x > cam.x + vw + 20 || y > cam.y + vh + 20) continue;
      const bob = Math.sin(clock * 1.4 + i * 0.7) * 3;
      const spr = window.E2Art && E2Art.prop('euroCloud', 0);
      if (spr) g.drawImage(spr, x - 14 - cam.x, y - 8 - cam.y + bob);
    }
  }

  function drawAurora(g, cam, vw, vh, clock, night) {
    if (!night) return;
    const [ox, oy] = Z.observatory;
    if (cam.x > ox + 400 || cam.x + vw < ox - 400 || cam.y > oy + 300 || cam.y + vh < oy - 200) return;
    g.save();
    g.globalAlpha = 0.22 + Math.sin(clock * 0.7) * 0.06;
    const grd = g.createLinearGradient(ox - 200 - cam.x, oy - 180 - cam.y, ox + 200 - cam.x, oy - 20 - cam.y);
    grd.addColorStop(0, 'rgba(80,255,170,0)');
    grd.addColorStop(0.4, 'rgba(80,255,170,1)');
    grd.addColorStop(0.7, 'rgba(180,120,255,1)');
    grd.addColorStop(1, 'rgba(180,120,255,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(ox - 220 - cam.x, oy - 10 - cam.y);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const x = ox - 220 + 440 * t - cam.x;
      const y = oy - 160 - Math.sin(t * 3.1 + clock * 0.8) * 28 - cam.y;
      g.lineTo(x, y);
    }
    g.lineTo(ox + 220 - cam.x, oy - 10 - cam.y);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawJet(g, cam, vw, vh, clock) {
    const [gx, gy] = Z.geneva;
    if (gx < cam.x - 30 || gy < cam.y - 80 || gx > cam.x + vw + 30 || gy > cam.y + vh + 30) return;
    const h = 54 + Math.sin(clock * 3) * 4;
    g.save();
    g.globalAlpha = 0.75;
    g.fillStyle = '#d8f0ff';
    g.beginPath();
    g.moveTo(gx - 3 - cam.x, gy - cam.y);
    g.lineTo(gx - cam.x, gy - h - cam.y);
    g.lineTo(gx + 3 - cam.x, gy - cam.y);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(200,230,255,0.5)';
    g.beginPath(); g.arc(gx - cam.x, gy - h - cam.y, 8 + Math.sin(clock * 5), 0, 6.3); g.fill();
    g.restore();
  }

  function draw(g, cam, vw, vh, clock, night) {
    drawClouds(g, cam, vw, vh, clock);
    drawRail(g, cam, vw, vh);
    drawJet(g, cam, vw, vh, clock);
    drawAurora(g, cam, vw, vh, clock, night);
  }

  if (window.E2World) install();

  return { TX0, TY0, TW, TH, X0, Y0, Z, GATE, LOOP, inEuro, goto, draw, drawRail, drawClouds, drawAurora, drawJet, install, FLIGHT,
    FERRY_E2, FERRY_EURO, FERRY_PATH, bindFerry, startFerry, ferryTick, ferrySkip, ferryActive, ferryBoardAt, ferryNoSwim };
})();

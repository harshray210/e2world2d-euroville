/* E2 World 2D: pixel characters, drawn in code. One 24x32 frame per pose: 4 directions x 4 walk frames.
   Looks come from the 3D game's LOOK table, so the cast matches the main world. */
window.E2Chars = (() => {
  const FW = 24, FH = 32, OUT = '#231a2e';
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const tone = (c, k) => { const [r, g, b] = hex(c), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; };

  const CAST = {
    dave: { name: 'Dave', skin: '#f0c4a0', hair: '#c4c6d0', hstyle: 'silver', brow: '#8e909c', shirt: '#2b45b8', tee: '#f4f4f4', pants: '#cdb184', shoes: '#6a4326', sleeves: 'long', knit: true },
    harsh: { name: 'Harsh', skin: '#dba67c', hair: '#17110f', hstyle: 'curly', hat: '#e2bd72', band: '#d23a3a', glasses: true, shirt: '#ee88aa', floral: '#ffd0de', open: '#f7f5f0', pants: '#e3d6bc', shoes: '#f4f4f4', sleeves: 'short' },
    king: { name: 'Sage Rauru', skin: '#f0c4a0', hair: '#ffffff', hstyle: 'short', beard: '#ffffff', shirt: '#8b5cf6', knit: true, pants: '#312e81', shoes: '#fbbf24', sleeves: 'long' },
    timjuice: { name: 'Tim Juice', skin: '#f0c4a0', hair: '#d4d8e0', hstyle: 'short', glasses: true, shirt: '#ea580c', tee: '#1c1917', pants: '#1e293b', shoes: '#ffffff', sleeves: 'short' },
    sam: { name: 'Sam', skin: '#e8a676', hair: '#1b1512', hstyle: 'ponytail', shirt: '#f0e4cc', pants: '#4f72b0', shoes: '#f4f4f4', sleeves: 'long', knit: true, lash: true },
    sally: { name: 'Sally', skin: '#f8bc94', hair: '#8a3c1a', hstyle: 'ponytail', shirt: '#6e7448', open: '#c94a3a', pants: '#4f72a8', shoes: '#f4f4f4', sleeves: 'long', lash: true },
    dinesh: { name: 'Dinesh', skin: '#cf8a5c', hair: '#141212', hstyle: 'messy', shirt: '#24262e', open: '#3a3d48', pants: '#2c2f3a', shoes: '#e8e8e8', sleeves: 'long' },
    chadwick: { name: 'Chadwick', skin: '#f4b488', hair: '#6a3c1c', hstyle: 'short', shirt: '#2c3a6e', pants: '#343a4c', shoes: '#f4f4f4', sleeves: 'short', buff: true },
    marty: { name: 'Marty', skin: '#f2c9a8', hair: '#5a3a28', hstyle: 'short', shirt: '#7a2b3a', pants: '#3a3a4a', shoes: '#2a2230', sleeves: 'short' },
    jen: { name: 'Jen', skin: '#f0c9a6', hair: '#7a4222', hstyle: 'long', shirt: '#2f9a9a', pants: '#2e2e3e', shoes: '#f4f4f4', sleeves: 'short', lash: true },
    jah: { name: 'Jah', skin: '#7a4a2e', hair: '#1a1410', hstyle: 'long', shirt: '#2f8f3a', stripes: ['#c0392b', '#f2c12e'], pants: '#3b2d22', shoes: '#2a2230', sleeves: 'short' },
    mike: { name: 'Mike', skin: '#f0c4a0', hair: '#6a4226', hstyle: 'long', shirt: '#6f7d4e', pants: '#7a5638', shoes: '#f4f4f4', sleeves: 'short' },
    henri: { name: 'Henri', skin: '#e0a878', hair: '#2a2424', hstyle: 'short', hat: '#d03a30', shirt: '#f4f4ee', stripes: ['#2c3048', '#2c3048'], pants: '#3a3a4a', shoes: '#4a3020', sleeves: 'long' },
    glove: { name: 'G Love', skin: '#8a5a3a', hair: '#262020', hstyle: 'short', shirt: '#f2cc48', pants: '#343a4c', shoes: '#f4f4f4', sleeves: 'short' },
    ray: { name: "Ol' Ray", skin: '#d9a882', hair: '#d9d6cf', hstyle: 'short', hat: '#7a5434', band: '#f2b93b', beard: '#eeeae2', shirt: '#a8442e', pants: '#3d3a52', shoes: '#4a3020', sleeves: 'long' },
    bea: { name: 'Bea', skin: '#e8b08a', hair: '#2a1a12', hstyle: 'long', shirt: '#8a4a2a', pants: '#2e2e3e', shoes: '#f4f4f4', sleeves: 'short' },
    noah: { name: 'Noah', skin: '#f0c4a0', hair: '#6a4a22', hstyle: 'short', shirt: '#3a6a8a', pants: '#4a3a2a', shoes: '#2a2230', sleeves: 'short' },
    omar: { name: 'Omar', skin: '#c98a5a', hair: '#14100c', hstyle: 'short', shirt: '#2a7a4a', pants: '#2e2e3e', shoes: '#2a2230', sleeves: 'short' },
    liza: { name: 'Liza', skin: '#dba67c', hair: '#1c1410', hstyle: 'long', shirt: '#c94a6a', pants: '#2e2e3e', shoes: '#f4f4f4', sleeves: 'short', lash: true },
    jishal: { name: 'Jishal', skin: '#b07a4e', hair: '#17130f', hstyle: 'messy', shirt: '#191a20', tee: '#f4f4f4', pants: '#191a20', shoes: '#2a2230', sleeves: 'long' },
  };

  function draw(g, s, dir, fr, ox, oy0) {
    const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(ox + x, oy0 + y, w, h); };
    const step = fr % 2 === 1, sA = fr === 1, bob = step ? 1 : 0;
    const skin = s.skin, skinD = tone(s.skin, -.16), hair = s.hair, hairL = tone(s.hair, .28), hairD = tone(s.hair, -.28);
    const sh = s.shirt, shD = tone(sh, -.22), shL = tone(sh, .14), pa = s.pants, paD = tone(pa, -.2), shoe = s.shoes, shoeD = tone(shoe, -.25);
    const side = dir === 1 || dir === 2, up = dir === 3, B = s.buff ? 1 : 0;

    /* ---- legs and shoes ---- */
    if (!side) {
      const L = sA ? 1 : step ? -1 : 0; // left leg forward on frame 1, right on frame 3
      const leg = (x, d) => { P(x, 24, 4, 4 + d, pa); P(x + 3, 24, 1, 4 + d, paD); P(x, 28 + d, 4, 2, shoe); P(x, 29 + d, 4, 1, shoeD); };
      leg(8, L); leg(12, -L); P(8, 23, 8, 2, pa); P(11, 25, 2, 1, paD);
    } else {
      if (!step) { P(9, 24, 6, 4, pa); P(13, 24, 2, 4, paD); P(8, 28, 6, 2, shoe); P(8, 29, 6, 1, shoeD); P(13, 28, 2, 2, shoeD); }
      else {
        const f = sA ? 0 : 1; // which leg is in front only changes shading
        P(12, 24, 4, 3, f ? pa : paD); P(13, 27, 4, 1, f ? pa : paD); P(14, 27, 4, 2, shoeD); // back leg, kicked back
        P(8, 24, 4, 4, f ? paD : pa); P(7, 27, 4, 1, f ? paD : pa); P(5, 28, 5, 2, shoe); P(5, 29, 5, 1, shoeD); // front leg, reaching
        P(9, 23, 6, 2, pa);
      }
    }
    const y = bob; // everything above the hips bobs

    /* ---- torso and arms ---- */
    if (!side) {
      const x0 = 7 - B, w = 10 + 2 * B;
      P(x0, 16 + y, w, 8, sh); P(x0 + w - 1, 17 + y, 1, 7, shD); P(x0, 23 + y, w, 1, shD);
      if (s.knit) for (let i = 0; i < 3; i++) P(x0 + 1 + i * 3, 19 + y + (i % 2) * 2, 1, 1, shL);
      if (s.stripes) { P(x0, 18 + y, w, 1, s.stripes[0]); P(x0, 20 + y, w, 1, s.stripes[1]); }
      if (s.floral) for (const [fx, fy] of [[0, 1], [2, 4], [7, 2], [9, 5], [1, 6], [8, 0]]) P(x0 + fx, 16 + y + fy, 1, 1, s.floral);
      if (!up) {
        if (s.open) { P(10, 16 + y, 4, 8, s.open); P(10, 23 + y, 4, 1, tone(s.open, -.12)); }
        if (s.tee) P(10, 16 + y, 4, 1, s.tee);
      } else if (s.floral) for (const [fx, fy] of [[4, 3], [5, 6], [3, 0]]) P(x0 + fx, 16 + y + fy, 1, 1, s.floral);
      // arms swing opposite the legs
      const aL = sA ? -1 : step ? 1 : 0, arm = (x, d, shade) => {
        const top = 17 + y + (d > 0 ? 1 : 0), len = 6 - Math.abs(d), sl = s.sleeves === 'short' ? 3 : len;
        P(x, top, 2, len, skin); P(x, top, 2, sl, shade ? shD : sh); if (s.sleeves !== 'short') P(x, top + len - 1, 2, 1, skin);
        P(x, top + len, 2, 1, skin); if (s.sleeves !== 'short') P(x, top + len - 1, 2, 1, shade ? shD : sh);
      };
      arm(5 - B, aL, false); arm(17 + B, -aL, true);
    } else {
      P(8, 16 + y, 8, 8, sh); P(14, 17 + y, 2, 7, shD); P(8, 23 + y, 8, 1, shD);
      if (s.knit) { P(9, 19 + y, 1, 1, shL); P(13, 21 + y, 1, 1, shL); }
      if (s.stripes) { P(8, 18 + y, 8, 1, s.stripes[0]); P(8, 20 + y, 8, 1, s.stripes[1]); }
      if (s.floral) for (const [fx, fy] of [[1, 1], [5, 3], [6, 6], [0, 5]]) P(8 + fx, 16 + y + fy, 1, 1, s.floral);
      if (s.open) P(8, 17 + y, 1, 7, s.open);
      const ax = 10 + (step ? (sA ? -2 : 2) : 0), sl = s.sleeves === 'short' ? 3 : 5;
      P(ax, 17 + y, 3, 6, skin); P(ax, 17 + y, 3, sl, shL); P(ax + 2, 17 + y, 1, sl, sh); P(ax, 22 + y, 3, 1, skin); P(ax, 23 + y, 3, 1, skinD);
    }

    /* ---- head ---- */
    const hx = side ? 6 : 6, hw = side ? 11 : 12, ht = 5 + y; // head box: 11 rows
    P(hx + 1, ht, hw - 2, 11, skin); P(hx, ht + 1, hw, 9, skin);
    P(hx + 1, ht + 10, hw - 2, 1, skinD);
    if (!side && !up) { // face, looking at you
      if (s.glasses) { P(7, ht + 5, 10, 2, '#16141c'); P(11, ht + 5, 2, 1, '#16141c'); P(8, ht + 5, 1, 1, '#6a7088'); P(13, ht + 5, 1, 1, '#6a7088'); P(11, ht + 6, 2, 1, skin); }
      else {
        P(8, ht + 5, 2, 2, '#2b1e1c'); P(14, ht + 5, 2, 2, '#2b1e1c'); P(8, ht + 5, 1, 1, '#ffffff'); P(14, ht + 5, 1, 1, '#ffffff');
        if (s.lash) { P(7, ht + 4, 1, 1, '#2b1e1c'); P(16, ht + 4, 1, 1, '#2b1e1c'); }
        if (s.brow) { P(8, ht + 3, 2, 1, s.brow); P(14, ht + 3, 2, 1, s.brow); }
      }
      P(7, ht + 7, 1, 1, '#f09a8a'); P(16, ht + 7, 1, 1, '#f09a8a'); // cheeks
      P(11, ht + 8, 2, 1, '#a8523f'); // smile
      if (s.beard) { P(7, ht + 7, 10, 3, s.beard); P(8, ht + 10, 8, 1, s.beard); P(11, ht + 8, 2, 1, '#a8523f'); }
    } else if (side) { // facing left (right is mirrored)
      P(5, ht + 6, 1, 2, skin); // nose
      if (s.glasses) { P(6, ht + 5, 4, 2, '#16141c'); P(10, ht + 5, 3, 1, '#16141c'); }
      else { P(8, ht + 5, 1, 2, '#2b1e1c'); if (s.lash) P(7, ht + 4, 1, 1, '#2b1e1c'); if (s.brow) P(7, ht + 3, 2, 1, s.brow); }
      P(8, ht + 7, 1, 1, '#f09a8a'); P(7, ht + 8, 1, 1, '#a8523f'); P(12, ht + 6, 1, 2, skinD); // cheek, mouth, ear
      if (s.beard) { P(6, ht + 7, 5, 3, s.beard); P(7, ht + 10, 4, 1, s.beard); }
    }

    /* ---- hair ---- */
    const st = s.hstyle;
    if (!side) {
      if (st === 'silver') { // swept up, lots of volume
        P(7, ht - 3, 10, 2, hair); P(6, ht - 2, 12, 3, hair); P(5, ht, 14, 3, hair); P(6, ht + 3, 1, 2, hair); P(17, ht + 3, 1, 2, hair);
        P(8, ht - 3, 3, 1, hairL); P(12, ht - 2, 4, 1, hairL); P(7, ht, 2, 1, hairL); P(11, ht + 1, 3, 1, hairL);
        P(5, ht + 2, 2, 1, hairD); P(17, ht + 2, 2, 1, hairD); P(10, ht + 2, 1, 1, hairD); P(15, ht + 1, 1, 1, hairD);
        if (up) { P(6, ht + 3, 12, 5, hair); P(7, ht + 4, 3, 1, hairL); P(12, ht + 6, 3, 1, hairD); P(8, ht + 7, 2, 1, hairD); }
      } else if (st === 'curly' || st === 'messy') {
        P(6, ht - 1, 12, 4, hair); P(7, ht - 2, 10, 1, hair); P(5, ht + 1, 1, 4, hair); P(18, ht + 1, 1, 4, hair);
        if (st === 'messy') { P(7, ht - 3, 2, 1, hair); P(11, ht - 3, 2, 1, hair); P(15, ht - 3, 2, 1, hair); P(5, ht, 1, 1, hair); P(18, ht, 1, 1, hair); P(8, ht + 3, 2, 1, hair); P(13, ht + 3, 3, 1, hair); }
        else { P(6, ht + 3, 2, 3, hair); P(16, ht + 3, 2, 3, hair); P(5, ht + 5, 1, 2, hair); P(18, ht + 5, 1, 2, hair); }
        P(9, ht - 1, 3, 1, hairL); P(14, ht, 2, 1, hairL);
        if (up) { P(6, ht + 3, 12, st === 'curly' ? 6 : 4, hair); P(8, ht + 4, 2, 1, hairL); P(13, ht + 5, 2, 1, hairL); }
      } else if (st === 'short') {
        P(6, ht - 1, 12, 4, hair); P(7, ht - 2, 10, 1, hair); P(6, ht + 3, 1, 2, hair); P(17, ht + 3, 1, 2, hair);
        P(9, ht - 1, 4, 1, hairL); if (up) { P(6, ht + 3, 12, 3, hair); P(7, ht + 6, 10, 1, hairD); }
      } else if (st === 'ponytail') {
        P(6, ht - 1, 12, 4, hair); P(7, ht - 2, 10, 1, hair); P(6, ht + 3, 2, 3, hair); P(16, ht + 3, 2, 3, hair); P(8, ht + 3, 2, 1, hair); P(14, ht + 3, 2, 1, hair);
        P(9, ht - 1, 4, 1, hairL); P(15, ht, 1, 1, hairL);
        if (up) { P(6, ht + 3, 12, 6, hair); P(10, ht + 2, 4, 1, hairD); P(10, ht + 8, 4, 7, hair); P(11, ht + 15, 2, 1, hair); P(10, ht + 9, 1, 5, hairD); P(12, ht + 9, 1, 4, hairL); P(10, ht + 7, 4, 1, '#e8546a'); }
        else { P(18, ht + 1, 2, 6, hair); P(19, ht + 7, 1, 2, hair); P(18, ht + 1, 1, 1, '#e8546a'); }
      } else if (st === 'long') {
        P(6, ht - 1, 12, 4, hair); P(7, ht - 2, 10, 1, hair); P(5, ht + 1, 2, 12, hair); P(17, ht + 1, 2, 12, hair); P(9, ht - 1, 4, 1, hairL);
        if (up) { P(6, ht + 3, 12, 11, hair); P(8, ht + 5, 1, 7, hairD); P(12, ht + 4, 1, 8, hairL); P(15, ht + 6, 1, 6, hairD); }
      }
    } else { // side, facing left: hair sits on the top and the back (right) of the head
      if (st === 'silver') {
        P(6, ht - 3, 10, 2, hair); P(5, ht - 2, 13, 3, hair); P(6, ht, 12, 3, hair); P(11, ht + 3, 7, 5, hair); P(10, ht + 3, 1, 2, hair);
        P(7, ht - 3, 4, 1, hairL); P(10, ht - 1, 4, 1, hairL); P(13, ht + 3, 3, 1, hairL); P(16, ht + 6, 2, 2, hairD); P(6, ht + 2, 2, 1, hairD);
      } else if (st === 'curly' || st === 'messy') {
        P(6, ht - 2, 11, 5, hair); P(11, ht + 3, 7, 4, hair); P(17, ht, 1, 6, hair); P(10, ht + 3, 1, 2, hair);
        if (st === 'messy') { P(7, ht - 3, 2, 1, hair); P(12, ht - 3, 2, 1, hair); P(18, ht + 1, 1, 2, hair); P(6, ht + 3, 2, 1, hair); }
        else { P(12, ht + 7, 6, 2, hair); P(6, ht + 3, 1, 1, hair); }
        P(9, ht - 1, 3, 1, hairL); P(14, ht + 2, 2, 1, hairL);
      } else if (st === 'short') { P(6, ht - 2, 11, 5, hair); P(12, ht + 3, 5, 3, hair); P(10, ht + 3, 2, 1, hair); P(9, ht - 1, 4, 1, hairL); P(13, ht + 5, 4, 1, hairD); }
      else if (st === 'ponytail') {
        P(6, ht - 2, 11, 5, hair); P(11, ht + 3, 6, 4, hair); P(7, ht + 3, 2, 1, hair); P(10, ht + 3, 1, 3, hair); P(9, ht - 1, 4, 1, hairL);
        P(17, ht + 2, 1, 2, '#e8546a'); P(18, ht + 1, 3, 3, hair); P(19, ht + 4, 3, 4, hair); P(20, ht + 8, 2, 3, hair); P(19, ht + 2, 1, 1, hairL); P(21, ht + 6, 1, 3, hairD);
      } else if (st === 'long') { P(6, ht - 2, 11, 5, hair); P(10, ht + 3, 8, 11, hair); P(9, ht - 1, 4, 1, hairL); P(12, ht + 5, 1, 7, hairL); P(16, ht + 6, 1, 7, hairD); P(7, ht + 3, 2, 1, hair); }
    }

    /* ---- hat (wide brim) ---- */
    if (s.hat) {
      const h = s.hat, hL = tone(h, .25), hD = tone(h, -.2), bx = side ? 1 : 2, bw = side ? 21 : 20, cx = side ? 5 : 6, cw = side ? 12 : 12;
      P(cx + 1, ht - 5, cw - 2, 1, h); P(cx, ht - 4, cw, 4, h); P(cx, ht - 1, cw, 1, s.band || hD);
      P(bx + 1, ht, bw - 2, 2, h); P(bx, ht + 1, bw, 1, h); P(bx + 1, ht + 2, bw - 2, 1, hD);
      P(cx + 2, ht - 4, 4, 1, hL); P(bx + 3, ht, 5, 1, hL); P(cx + cw - 2, ht - 3, 1, 2, hD);
      for (let i = 0; i < bw - 4; i += 3) P(bx + 2 + i, ht + 1, 1, 1, hD); // woven straw
    }
  }

  /* dark outline around every opaque pixel */
  function outline(g, w, h) {
    const im = g.getImageData(0, 0, w, h), d = im.data, src = new Uint8ClampedArray(d), a = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : src[(y * w + x) * 4 + 3];
    const [r, gg, b] = hex(OUT);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) { const i = (y * w + x) * 4; d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; }
    g.putImageData(im, 0, 0);
  }

  const cache = {};
  /* sheet: rows = down, left, right, up; columns = 4 walk frames */
  function sheet(id) {
    if (cache[id]) return cache[id];
    const s = CAST[id] || CAST.dave, c = document.createElement('canvas'); c.width = FW * 4; c.height = FH * 4;
    const g = c.getContext('2d');
    for (let fr = 0; fr < 4; fr++) { draw(g, s, 0, fr, fr * FW, 0); draw(g, s, 1, fr, fr * FW, FH); draw(g, s, 3, fr, fr * FW, FH * 3); }
    // right = left, mirrored
    const t = document.createElement('canvas'); t.width = FW * 4; t.height = FH; const tg = t.getContext('2d');
    tg.drawImage(c, 0, FH, FW * 4, FH, 0, 0, FW * 4, FH);
    for (let fr = 0; fr < 4; fr++) { g.save(); g.translate(fr * FW + FW, FH * 2); g.scale(-1, 1); g.drawImage(t, fr * FW, 0, FW, FH, 0, 0, FW, FH); g.restore(); }
    outline(g, c.width, c.height);
    return cache[id] = c;
  }
  return { CAST, FW, FH, sheet, tone };
})();

/* E2 World 2D: Dock Fishing, a mini mission (V0.67 test).
   Walk down the E2 Marina pier, cast your line, wait for the bite (!), then
   press E to reel it in. Catch 5 fish and the mission is done.
   The fishing mechanic (cast, wait, bite, reel), the fish list, the fish
   sprites and the bite/catch sounds come from Ralph's E2 Marina 2D
   (github.com/Ralphyy9yy/E2-Marina: FishingSystem.js and sprites.js).
   Barnaby the old fisherman is his sprite too, shrunk to our size. */
window.E2Fish = (() => {
  const GOAL = 5;
  const COUNT_KEY = 'e2w2d-fish-count';
  const DONE_KEY = 'e2w2d-fish-done';
  const BAG_KEY = 'e2w2d-fish-bag';
  /* The E2 Marina pier (world.js dock decal 1726,2350 + the 1152 island shift). */
  const PIER = { x: 2878, y: 2350, w: 28, h: 118 };
  const WATER_Y = 2446;           /* the last stretch of the pier: past the moored boats, over open water */
  const BARNABY = { x: 2885, y: 2398 }; /* on the pier, just before the fishing end */

  /* From E2 Marina: same names, same odds. */
  const FISH_TYPES = [
    { id: 'blue', name: 'Small Blue Fish', rarity: 'Common', weight: 34, c: ['#38a3e0', '#1c6399'] },
    { id: 'silver', name: 'Silver Fish', rarity: 'Common', weight: 28, c: ['#d8e2eb', '#8c99a6'] },
    { id: 'orange', name: 'Orange Fish', rarity: 'Common', weight: 22, c: ['#f58c38', '#b85414'] },
    { id: 'gold', name: 'Golden Fish', rarity: 'Rare', weight: 11, c: ['#ffd94a', '#c98812'] },
    { id: 'crystal', name: 'Crystal Fish', rarity: 'Rare', weight: 5, c: ['#8cf7ff', '#31b3cc'] }
  ];

  /* E2 Marina's 14x10 pixel fish, drawn once into small canvases. */
  function fishSprite(main, dark) {
    const c = document.createElement('canvas'); c.width = 14; c.height = 10;
    const g = c.getContext('2d');
    const px = (x, y, col, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    px(3, 2, '#1a1214', 8, 6);
    px(4, 3, main, 6, 4);
    px(4, 5, dark, 6, 2);
    px(1, 3, dark, 2, 4);
    px(8, 4, '#1a1214', 1, 1);
    return c;
  }
  const FISH_SPR = {};
  for (const f of FISH_TYPES) FISH_SPR[f.id] = fishSprite(f.c[0], f.c[1]);

  const barnImg = new Image();
  barnImg.src = 'marina-barnaby.webp?v=1'; /* 3 frames of 32x36: down, down step, left */

  const snd = {};
  function play(name) {
    const G = window.E2Game;
    if (!G || !G.S || !G.S.sound) return;
    try {
      if (!snd[name]) snd[name] = new Audio('marina-' + name + '.wav?v=1');
      snd[name].currentTime = 0;
      snd[name].volume = 0.5;
      snd[name].play().catch(() => {});
    } catch (e) {}
  }

  const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  function count() { return Math.min(GOAL, parseInt(ls(COUNT_KEY) || '0', 10) || 0); }
  function done() { return ls(DONE_KEY) === '1'; }
  function bag() { try { return JSON.parse(ls(BAG_KEY) || '{}') || {}; } catch (e) { return {}; } }

  let phase = 'idle'; /* idle | waiting | bite */
  let timer = 0;
  let castAt = null;  /* where the player stood when casting */
  let dir = 0;        /* 0 down, 1 left, 2 right */
  let bob = { x: 0, y: 0 };
  let caught = null;  /* { spr, t } fish popping over your head */
  let clock = 0;

  const G = () => window.E2Game;
  const P = () => G() && G().P;
  function banner(a, b, ms) { if (G() && G().banner) G().banner(a, b, ms); }

  function onPier(x, y) {
    return x >= PIER.x - 2 && x <= PIER.x + PIER.w + 2 && y >= WATER_Y && y <= PIER.y + PIER.h + 4;
  }

  /* What should the E prompt say right here? Called by game.js nearest(). */
  function spotAt(x, y) {
    if (phase === 'waiting') return { label: 'Wait for a', what: 'bite\u2026', snd: 'fish_wait', force: true };
    if (phase === 'bite') return { label: 'Reel it in!', what: 'Fish on', snd: 'fish_reel', force: true };
    if (onPier(x, y)) return { label: 'Cast your', what: 'fishing line', snd: 'fish_cast' };
    if (Math.hypot(x - BARNABY.x, y - BARNABY.y) < 22) return { label: 'Talk to', what: 'Barnaby', snd: 'fish_talk' };
    return null;
  }

  function interact(what) {
    const p = P(); if (!p) return;
    if (what === 'fish_talk') {
      const n = count();
      if (done()) banner('Barnaby', 'You caught all ' + GOAL + '! Come fish with me any time.', 3600);
      else if (n > 0) banner('Barnaby', n + ' of ' + GOAL + ' fish. Keep going, the end of the pier bites best.', 3600);
      else banner('Barnaby', 'Walk to the very end of the pier, cast, and press E when you see the !', 3800);
      return;
    }
    if (what === 'fish_cast' && phase === 'idle') {
      /* Face the water: down at the end of the pier, otherwise off the side you face. */
      dir = p.dir === 1 ? 1 : p.dir === 2 ? 2 : 0;
      p.dir = dir;
      castAt = { x: p.x, y: p.y };
      bob = dir === 0 ? { x: p.x, y: p.y + 20 } : { x: p.x + (dir === 1 ? -26 : 26), y: p.y - 2 };
      phase = 'waiting';
      timer = 0.9 + Math.random() * 1.1; /* E2 Marina's wait */
      return;
    }
    if (what === 'fish_reel' && phase === 'bite') {
      const f = roll();
      const b = bag(); b[f.id] = (b[f.id] || 0) + 1; lsSet(BAG_KEY, JSON.stringify(b));
      const before = count();
      const n = Math.min(GOAL, before + 1);
      lsSet(COUNT_KEY, String(n));
      caught = { spr: FISH_SPR[f.id], t: 1.6, txt: done() || n >= GOAL ? f.name : n + '/' + GOAL };
      play('catch');
      phase = 'idle';
      if (n >= GOAL && !done()) {
        lsSet(DONE_KEY, '1');
        banner('Mission complete: Dock Fishing', 'You caught ' + GOAL + ' fish at the E2 Marina', 4200);
        if (G() && G().achCheck) G().achCheck();
      }
      /* Normal catches pop the fish over your head (drawn in draw()), no big banner. */
    }
    /* fish_wait: pressing early does not waste the cast (same as E2 Marina) */
  }

  function roll() {
    const total = FISH_TYPES.reduce((s, f) => s + f.weight, 0);
    let r = Math.random() * total;
    for (const f of FISH_TYPES) { r -= f.weight; if (r <= 0) return f; }
    return FISH_TYPES[0];
  }

  function update(dt) {
    clock += dt;
    if (caught) { caught.t -= dt; if (caught.t <= 0) caught = null; }
    if (phase === 'idle') return;
    const p = P();
    /* Walk away, hop in a boat or go inside and the line comes back in. */
    if (!p || p.car || p.ride || p.train || (G().room && G().room()) || Math.hypot(p.x - castAt.x, p.y - castAt.y) > 6) { phase = 'idle'; return; }
    timer -= dt;
    if (phase === 'waiting' && timer <= 0) { phase = 'bite'; play('bite'); }
  }

  /* Barnaby joins the depth-sorted draw list, like the lighthouse keeper. */
  function collect(list, g, cam) {
    if (!list || !g || !cam) return;
    if (G() && G().room && G().room()) return;
    const sx = BARNABY.x - cam.x, sy = BARNABY.y - cam.y;
    if (sx < -60 || sy < -60 || sx > 2000 || sy > 2000) return;
    list.push({ y: BARNABY.y, draw: () => drawBarnaby(g, cam) });
  }
  function drawBarnaby(g, cam) {
    if (!barnImg.complete || !barnImg.naturalWidth) return;
    const p = P();
    const x = Math.round(BARNABY.x - cam.x), y = Math.round(BARNABY.y - cam.y);
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, Math.PI * 2); g.fill();
    let fr = ((clock * 1.2) | 0) % 6 === 0 ? 1 : 0, flip = false; /* a little fidget now and then */
    if (p && Math.hypot(p.x - BARNABY.x, p.y - BARNABY.y) < 70 && Math.abs(p.x - BARNABY.x) > 10) { fr = 2; flip = p.x > BARNABY.x; }
    g.save();
    if (flip) { g.translate(x * 2, 0); g.scale(-1, 1); }
    g.drawImage(barnImg, fr * 32, 0, 32, 36, x - 16, y - 35, 32, 36);
    g.restore();
  }

  /* Rod, line, bobber, ripple and the bite "!" (E2 Marina's look). */
  function draw(g, cam) {
    if (G() && G().room && G().room()) return;
    const p = P(); if (!p) return;
    const ox = -cam.x, oy = -cam.y;
    if (phase !== 'idle') {
      const side = dir === 1 ? -1 : 1;
      const hx = p.x + side * 5 + ox, hy = p.y - 12 + oy;
      const tx = dir === 0 ? p.x + 3 + ox : p.x + side * 17 + ox, ty = (dir === 0 ? p.y + 9 : p.y - 20) + oy;
      g.strokeStyle = '#6b3f22'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(tx, ty); g.stroke();
      const bo = phase === 'bite' ? Math.sin(clock * 28) * 2 : Math.sin(clock * 4);
      const bx = Math.round(bob.x + ox), by = Math.round(bob.y + oy + bo);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(tx, ty); g.lineTo(bx, by); g.stroke();
      const r = 3 + ((clock * (phase === 'bite' ? 6 : 2.5)) % 5);
      g.strokeStyle = phase === 'bite' ? '#ffe066' : 'rgba(182,240,247,.85)';
      g.beginPath(); g.ellipse(bx, by + 2, r, r * 0.5, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#e04838'; g.fillRect(bx - 2, by - 2, 4, 3);
      g.fillStyle = '#ffffff'; g.fillRect(bx - 2, by + 1, 4, 2);
      if (phase === 'bite') {
        const ex = Math.round(p.x + ox) - 5, ey = Math.round(p.y + oy) - 50;
        g.fillStyle = '#142436'; g.fillRect(ex, ey, 10, 12);
        g.strokeStyle = '#ffe066'; g.strokeRect(ex + .5, ey + .5, 9, 11);
        g.fillStyle = '#ffe066'; g.font = 'bold 9px "Courier New", monospace';
        g.fillText('!', ex + 3, ey + 9);
      }
    }
    if (caught) {
      const up = Math.min(1, (1.6 - caught.t) * 4) * 10;
      const fx = Math.round(p.x + ox), fy = Math.round(p.y + oy) - 44 - up;
      g.drawImage(caught.spr, fx - 7, fy);
      g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.lineWidth = 2;
      g.strokeStyle = '#142436'; g.strokeText(caught.txt, fx, fy - 2);
      g.fillStyle = '#ffe066'; g.fillText(caught.txt, fx, fy - 2);
      g.textAlign = 'left';
    }
  }

  /* ?at=fishing and the Missions panel's "Go there" button. */
  function goto() {
    const g = G(); if (!g) return;
    if (g.teleport) g.teleport(PIER.x + PIER.w / 2, PIER.y); /* hops you out of any car or room, lands at the marina */
    g.go(PIER.x + PIER.w / 2, PIER.y + PIER.h - 10);       /* then straight to the end of the pier */
    if (g.P) g.P.dir = 0;
    banner('E2 Marina pier', done() ? 'Fish any time' : 'Cast your line and catch ' + GOAL + ' fish', 2600);
  }

  return { GOAL, count, done, bag, spotAt, interact, update, collect, draw, goto, busy: () => phase !== 'idle', phase: () => phase, PIER, BARNABY };
})();

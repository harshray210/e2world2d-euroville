/* E2 World 2D: a small SkiFree-style downhill run in the Euroville Alps. */
window.E2Ski = (() => {
  'use strict';
  const IW = 320, IH = 200, BEST_KEY = 'e2w2d-ski-best';
  const buf = document.createElement('canvas');
  buf.width = IW; buf.height = IH;
  const b = buf.getContext('2d');
  const keys = new Set();
  let on = false, mode = 'title', t = 0, sx = IW / 2, sy = 54, vx = 0, dist = 0, score = 0, best = 0;
  let objs = [], flags = 0, yeti = null, shake = 0, deadMsg = '', flash = 0;

  try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) {}

  function beep(f, d, type, vol) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!beep.ac) beep.ac = new AC();
      const o = beep.ac.createOscillator(), g = beep.ac.createGain();
      o.type = type || 'square'; o.frequency.value = f;
      g.gain.value = vol || .04; o.connect(g); g.connect(beep.ac.destination);
      o.start(); o.stop(beep.ac.currentTime + (d || .08));
    } catch (e) {}
  }

  function loadBest() { try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) {} return best; }
  function saveBest() {
    if (score > best) {
      best = score;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
      return true;
    }
    return false;
  }

  function hash(n) { n = (n ^ 0x9e3779b9) >>> 0; n = Math.imul(n ^ (n >>> 16), 0x85ebca6b); return ((n ^ (n >>> 13)) >>> 0) / 4294967296; }

  function resetRun() {
    mode = 'run'; t = 0; sx = IW / 2; sy = 54; vx = 0; dist = 0; score = 0; flags = 0;
    objs = []; yeti = null; shake = 0; deadMsg = ''; flash = 0;
  }

  function spawnAhead(from, to) {
    const row = 28;
    for (let y = Math.floor(from / row) * row; y < to; y += row) {
      if (y < 80) continue;
      const h = hash(y | 0);
      if (h < .55) {
        const kind = h < .18 ? 'rock' : 'tree';
        const x = 16 + hash(y * 7 + 3) * (IW - 32);
        objs.push({ kind, x, y, r: kind === 'rock' ? 5 : 7, hit: false });
      }
      if (h > .78 && h < .93) {
        const cx = 40 + hash(y * 13 + 1) * (IW - 80);
        const gap = 22 + hash(y * 17) * 10;
        objs.push({ kind: 'flagL', x: cx - gap, y, r: 0, hit: false, pair: y });
        objs.push({ kind: 'flagR', x: cx + gap, y, r: 0, hit: false, pair: y });
        objs.push({ kind: 'gate', x: cx, y, r: gap, hit: false, pair: y });
      }
    }
  }

  function open() {
    on = true; mode = 'title'; t = 0; loadBest();
    keys.clear();
    beep(523, .08, 'square', .05);
  }
  function close() {
    if (!on) return;
    on = false; mode = 'title'; keys.clear();
  }
  function active() { return on; }

  function die(msg) {
    if (mode !== 'run') return;
    mode = 'dead'; deadMsg = msg || 'Crash!';
    shake = 8; flash = .2;
    saveBest();
    beep(110, .2, 'sawtooth', .06);
    setTimeout(() => beep(80, .25, 'sawtooth', .05), 120);
  }

  function step(dt) {
    if (!on) return;
    t += dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 28);
    if (flash > 0) flash = Math.max(0, flash - dt);
    if (mode === 'title') {
      if (keys.has('enter') || keys.has(' ') || keys.has('space')) { keys.delete('enter'); keys.delete(' '); keys.delete('space'); resetRun(); beep(660, .07, 'square', .05); }
      return;
    }
    if (mode === 'dead') {
      if (keys.has('enter') || keys.has(' ') || keys.has('space')) { keys.delete('enter'); keys.delete(' '); keys.delete('space'); resetRun(); }
      return;
    }
    const steer = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
    vx += steer * 420 * dt;
    vx *= Math.exp(-dt * 3.2);
    vx = Math.max(-140, Math.min(140, vx));
    sx += vx * dt;
    if (sx < 10) { sx = 10; vx = 0; }
    if (sx > IW - 10) { sx = IW - 10; vx = 0; }
    const speed = 118 + Math.min(80, dist * 0.012);
    dist += speed * dt;
    score = Math.floor(dist * 0.4) + flags * 50;
    const keepY = dist - 40;
    if (!objs.length || objs[objs.length - 1].y < dist + IH + 40) spawnAhead((objs.length ? objs[objs.length - 1].y : dist) + 8, dist + IH + 160);
    while (objs.length && objs[0].y < keepY - 40) objs.shift();

    if (!yeti && dist > 1400) {
      yeti = { x: sx, y: dist - 90, v: 0 };
      beep(196, .12, 'sawtooth', .05);
    }
    if (yeti) {
      const ty = dist - 8;
      yeti.v = 128 + Math.min(50, (dist - 1400) * 0.02);
      yeti.y += yeti.v * dt;
      yeti.x += (sx - yeti.x) * Math.min(1, dt * 1.6);
      if (yeti.y > ty - 10 && Math.abs(yeti.x - sx) < 12) die('The yeti got you!');
    }

    const py = dist + 4;
    for (const o of objs) {
      if (o.hit) continue;
      const oy = o.y - dist + sy;
      if (o.kind === 'gate') {
        if (o.y < py && Math.abs(sx - o.x) < o.r - 2) {
          o.hit = true; flags += 1; score = Math.floor(dist * 0.4) + flags * 50; beep(784, .06, 'square', .04);
        } else if (o.y < py - 8) o.hit = true;
        continue;
      }
      if (o.kind === 'flagL' || o.kind === 'flagR') continue;
      const dx = sx - o.x, dy = py - o.y;
      if (dx * dx + dy * dy < (o.r + 4) * (o.r + 4)) die(o.kind === 'rock' ? 'You hit a rock!' : 'You hit a tree!');
    }
  }

  function P(x, y, w, h, c) { b.fillStyle = c; b.fillRect(x | 0, y | 0, w, h); }

  function drawTree(x, y) {
    P(x - 1, y - 2, 3, 5, '#5a3a22');
    P(x - 6, y - 16, 13, 8, '#1f6a32');
    P(x - 5, y - 12, 11, 7, '#2a8a3c');
    P(x - 4, y - 20, 9, 7, '#24803a');
    P(x - 2, y - 24, 5, 5, '#1c6c30');
  }
  function drawRock(x, y) {
    P(x - 5, y - 5, 10, 6, '#6a6a68');
    P(x - 4, y - 7, 8, 3, '#8a8a86');
    P(x - 3, y - 4, 3, 2, '#b0b0aa');
  }
  function drawFlag(x, y, right) {
    P(x, y - 16, 2, 16, '#ddd');
    P(x - 1, y - 1, 4, 2, '#888');
    const col = right ? '#2f6fe0' : '#d03028';
    if (right) P(x + 2, y - 16, 8, 5, col); else P(x - 8, y - 16, 8, 5, col);
  }
  function drawSkier(x, y, lean) {
    const lx = Math.round(lean * 0.04);
    P(x - 5 + lx, y + 2, 4, 2, '#222');
    P(x + 1 + lx, y + 2, 4, 2, '#222');
    P(x - 2, y - 10, 4, 8, '#c03028');
    P(x - 3 + lx, y - 5, 3, 5, '#3a5a8a');
    P(x + 1 + lx, y - 5, 3, 5, '#3a5a8a');
    P(x - 2, y - 14, 4, 4, '#f0d0a0');
    P(x - 3, y - 15, 6, 2, '#2a2a32');
  }
  function drawYeti(x, y) {
    P(x - 8, y - 22, 16, 18, '#f4f4f0');
    P(x - 6, y - 8, 5, 8, '#e8e8e4');
    P(x + 1, y - 8, 5, 8, '#e8e8e4');
    P(x - 5, y - 20, 3, 3, '#222');
    P(x + 2, y - 20, 3, 3, '#222');
    P(x - 3, y - 15, 6, 3, '#a02020');
    P(x - 9, y - 18, 3, 6, '#f4f4f0');
    P(x + 6, y - 18, 3, 6, '#f4f4f0');
  }

  function text(str, x, y, col, size, align) {
    b.fillStyle = col || '#1a1a22';
    b.font = 'bold ' + (size || 10) + 'px monospace';
    b.textAlign = align || 'left';
    b.textBaseline = 'top';
    b.fillText(str, x, y);
  }

  function drawScene() {
    const ox = (shake ? ((Math.random() * 2 - 1) * shake) | 0 : 0);
    const oy = (shake ? ((Math.random() * 2 - 1) * shake) | 0 : 0);
    b.setTransform(1, 0, 0, 1, ox, oy);
    b.imageSmoothingEnabled = false;
    b.fillStyle = '#e8f0f6';
    b.fillRect(-8, -8, IW + 16, IH + 16);
    // snow speckles / tracks
    for (let i = 0; i < 40; i++) {
      const yy = ((i * 37 + (dist | 0) * 3) % (IH + 20)) - 4;
      const xx = (hash((i + 1) * 91 + ((dist / 8) | 0)) * IW) | 0;
      P(xx, yy, 1, 1, '#d0dce6');
    }
    // ski tracks
    const lean = vx;
    P((sx - 4) | 0, sy + 4, 1, IH, 'rgba(180,200,214,.45)');
    P((sx + 3) | 0, sy + 4, 1, IH, 'rgba(180,200,214,.45)');

    const list = objs.slice();
    list.sort((a, c) => a.y - c.y);
    let skierDrawn = false;
    const skiWorld = dist + 4;
    for (const o of list) {
      const y = o.y - dist + sy;
      if (!skierDrawn && o.y >= skiWorld) { drawSkier(sx, sy, lean); skierDrawn = true; }
      if (y < -30 || y > IH + 30) continue;
      if (o.kind === 'tree') drawTree(o.x, y);
      else if (o.kind === 'rock') drawRock(o.x, y);
      else if (o.kind === 'flagL') drawFlag(o.x, y, false);
      else if (o.kind === 'flagR') drawFlag(o.x, y, true);
    }
    if (!skierDrawn) drawSkier(sx, sy, lean);
    if (yeti) {
      const yy = yeti.y - dist + sy;
      if (yy > -30 && yy < IH + 30) drawYeti(yeti.x, yy);
    }

    b.setTransform(1, 0, 0, 1, 0, 0);
    if (flash > 0) { b.fillStyle = 'rgba(255,255,255,' + (flash * 0.8).toFixed(2) + ')'; b.fillRect(0, 0, IW, IH); }

    // HUD
    P(0, 0, IW, 16, 'rgba(20,30,50,.55)');
    text('SCORE ' + score, 6, 3, '#fff', 10, 'left');
    text('BEST ' + best, IW - 6, 3, '#ffd23f', 10, 'right');
    if (yeti) text('YETI!', IW / 2, 3, '#ff6b5a', 10, 'center');

    if (mode === 'title') {
      b.fillStyle = 'rgba(12,22,40,.55)'; b.fillRect(0, 0, IW, IH);
      text('SKI FREE', IW / 2, 54, '#fff', 22, 'center');
      text('Euroville Alps', IW / 2, 80, '#c8d8f0', 10, 'center');
      text('Left / Right to steer', IW / 2, 108, '#fff', 10, 'center');
      text('Flags = points   Trees & rocks = crash', IW / 2, 122, '#d0d8e4', 9, 'center');
      text('Best  ' + best, IW / 2, 142, '#ffd23f', 10, 'center');
      text('Enter / Space to ski    Esc to leave', IW / 2, 168, '#fff', 9, 'center');
    } else if (mode === 'dead') {
      b.fillStyle = 'rgba(12,22,40,.5)'; b.fillRect(0, 36, IW, 110);
      text(deadMsg, IW / 2, 50, '#ffd0c8', 14, 'center');
      text('Score  ' + score, IW / 2, 74, '#fff', 14, 'center');
      text(score >= best && score > 0 ? 'New best!' : ('Best  ' + best), IW / 2, 94, '#ffd23f', 11, 'center');
      text('Enter / Space  retry', IW / 2, 116, '#fff', 10, 'center');
      text('E / Esc  back to the hut', IW / 2, 132, '#c8d8f0', 9, 'center');
    }
    b.textAlign = 'left';
  }

  function draw() {
    if (!on) return;
    drawScene();
    const cv = document.getElementById('game');
    if (!cv) return;
    const sg = cv.getContext('2d');
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.imageSmoothingEnabled = false;
    sg.fillStyle = '#152238';
    sg.fillRect(0, 0, cv.width, cv.height);
    const scale = Math.max(1, Math.floor(Math.min(cv.width / IW, cv.height / IH)));
    const dw = IW * scale, dh = IH * scale;
    const dx = (cv.width - dw) >> 1, dy = (cv.height - dh) >> 1;
    sg.drawImage(buf, dx, dy, dw, dh);
  }

  addEventListener('keydown', e => {
    if (!on) return;
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) return;
    const k = e.key === ' ' ? ' ' : e.key.toLowerCase();
    keys.add(k);
    if (k === 'escape' || (k === 'e' && mode !== 'run')) { e.preventDefault(); close(); return; }
    if (k === ' ' || k === 'enter' || k === 'arrowleft' || k === 'arrowright') e.preventDefault();
  });
  addEventListener('keyup', e => {
    if (!on) return;
    const k = e.key === ' ' ? ' ' : e.key.toLowerCase();
    keys.delete(k);
  });

  return { open, close, active, step, draw };
})();

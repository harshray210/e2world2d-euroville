/* E2 World 2D: the Missions list in the player menu (V0.67 test).
   Open the menu from your avatar, tap Missions: every mission in the game,
   what to do, and which ones you have done. Big missions still start at the
   Mission Board in the Welcome Center; this list just tracks them all.
   To add a mission: add one object to list() below. */
window.E2Missions = (() => {
  const $ = (s) => document.querySelector(s);
  const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  function list() {
    const G = window.E2Game, D = window.E2Delivery, F = window.E2Fish;
    const info = (G && G.missionInfo) ? G.missionInfo() : {};
    const dst = (D && D.state) ? D.state() : 'idle';
    const fishN = F ? F.count() : 0, fishGoal = F ? F.GOAL : 5;
    return [
      {
        group: 'board', icon: '\uD83D\uDCE6', name: 'Lighthouse Delivery',
        desc: 'Pick up a parcel at the fish dock and deliver it to the lighthouse keeper.',
        done: ls('e2w2d-delivery-state') === 'done' || ls('e2w2d-delivery-unlock') === '1',
        active: dst === 'pickup' || dst === 'carrying' || dst === 'handoff',
        go: 'board'
      },
      {
        group: 'board', icon: '\uD83D\uDE9C', name: 'Mow the Field',
        desc: 'Hop on the farm tractor and mow the whole field.',
        done: ls('e2w2d-mow-state') === 'done' || ls('e2w2d-farm-mowed') === '1',
        active: dst === 'mow_tractor' || dst === 'mow_cut',
        go: 'board'
      },
      {
        group: 'mini', icon: '\uD83C\uDFA3', name: 'Dock Fishing',
        desc: 'Go down to the E2 Marina dock and catch ' + fishGoal + ' fish.',
        done: F ? F.done() : false,
        active: fishN > 0, prog: fishN + '/' + fishGoal,
        go: 'fishing'
      },
      {
        group: 'mini', icon: '\uD83E\uDE99', name: 'Welcome Coin',
        desc: "Grab today's gold coin on the rug in the Welcome Center. A new one every day.",
        done: !!info.coin, go: 'board'
      },
      {
        group: 'mini', icon: '\uD83D\uDC4B', name: 'Friendly to NPCs',
        desc: 'Talk to 4 different islanders.',
        done: (info.talked || 0) >= 4, active: (info.talked || 0) > 0, prog: Math.min(4, info.talked || 0) + '/4'
      },
      {
        group: 'mini', icon: '\uD83E\uDD1D', name: 'Meet the Crew',
        desc: 'Say hi to everyone on the E2 crew.',
        done: info.crew > 0 && info.met >= info.crew, active: info.met > 0, prog: (info.met || 0) + '/' + (info.crew || 0)
      },
      {
        group: 'mini', icon: '\uD83D\uDDFA\uFE0F', name: 'Explore the Island',
        desc: 'Discover every place on the map.',
        done: info.places > 0 && info.found >= info.places, active: info.found > 0, prog: (info.found || 0) + '/' + (info.places || 0)
      }
    ];
  }

  function summary() {
    const l = list();
    return { done: l.filter((m) => m.done).length, total: l.length };
  }

  function row(m) {
    const d = document.createElement('div');
    d.className = 'msnRow' + (m.done ? ' done' : m.active ? ' active' : '');
    const ic = document.createElement('span'); ic.className = 'ach-ic'; ic.textContent = m.icon;
    const tx = document.createElement('div'); tx.className = 'ach-tx';
    const b = document.createElement('b'); b.textContent = m.name;
    const sp = document.createElement('span'); sp.textContent = m.desc;
    tx.appendChild(b); tx.appendChild(sp);
    const right = document.createElement('div'); right.className = 'msnRight';
    const st = document.createElement('span'); st.className = 'msnSt';
    st.textContent = m.done ? '\u2605 Done' : m.active ? 'In progress' + (m.prog ? ' ' + m.prog : '') : 'Not yet';
    right.appendChild(st);
    if (m.go && !m.done) {
      const go = document.createElement('button'); go.type = 'button'; go.className = 'msnGo'; go.textContent = 'Go there';
      go.onclick = () => goTo(m.go);
      right.appendChild(go);
    }
    d.appendChild(ic); d.appendChild(tx); d.appendChild(right);
    return d;
  }

  function render() {
    const l = list(), s = summary();
    const sum = $('#msnSum'); if (sum) sum.textContent = s.done + ' of ' + s.total + ' done';
    const a = $('#msnBoardList'), b = $('#msnMiniList');
    if (!a || !b) return;
    a.innerHTML = ''; b.innerHTML = '';
    for (const m of l) (m.group === 'board' ? a : b).appendChild(row(m));
  }

  function open() { render(); const p = $('#missionsPop'); if (p) p.hidden = false; }
  function close() { const p = $('#missionsPop'); if (p) p.hidden = true; }
  function isOpen() { const p = $('#missionsPop'); return !!(p && !p.hidden); }

  function goTo(where) {
    close();
    if (where === 'fishing' && window.E2Fish) { E2Fish.goto(); return; }
    if (where === 'board' && window.E2Delivery && E2Delivery.goto) {
      const G = window.E2Game, w = window.E2World && E2World.PLACES.find((q) => q[0] === 'welcome');
      if (G && G.teleport && w) G.teleport(w[2], w[3]); /* hop out of any car or room first */
      E2Delivery.goto('missions');                    /* then walk in to the Mission Board */
    }
  }

  /* The little "2/7" on the menu row. */
  function paintCount() {
    const el = $('#pmMsnCount'); if (!el) return;
    const s = summary(); el.textContent = s.done + '/' + s.total;
  }

  function wire() {
    const x = $('#missionsX'); if (x) x.onclick = close;
    const p = $('#missionsPop'); if (p) p.addEventListener('pointerdown', (e) => { if (e.target === p) close(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();

  return { list, summary, open, close, isOpen, render, paintCount };
})();

/* E2 World 2D: missions (V0.67 test).
   Accept only at the Welcome Center Mission Board.
   1) Lighthouse Delivery: pick up at West Dock, deliver to the keeper. Reward: Keeper's Cap.
   2) Mow the Field: hop on the farm tractor and mow the plot. Reward: Golden Hay Bale. */
window.E2Delivery = (() => {
  const UNLOCK_KEY = 'e2w2d-delivery-unlock';
  const STATE_KEY = 'e2w2d-delivery-state';

  const BOARD = { x: 1370, y: 1238 }; /* world top-left of the dock parcel crate (after OX) */
  const COTTAGE = { x: 4532, y: 1996 };
  const KEEPER = { x: 4368, y: 2068 };
  const DROP = { x: 4380, y: 2068 };
  const PIN = { x: 4442, y: 2024 };
  const PICK = { x: 1380, y: 1254 }; /* interact / pin at the crate base */
  const PICK_PIN = { x: 1380, y: 1230 };
  const HINT = 'Accept a mission at the Mission Board in the Welcome Center';
  const OBJ_PICK = 'Pick up the parcel at the fish dock';
  const OBJ_DROP = 'Deliver to the lighthouse';
  const MOW_KEY = 'e2w2d-mow-state';
  const FARM = (window.E2World && E2World.FARM_FIELD) || { x: 1732, y: 1604, w: 200, h: 120 };
  const MOW_TW = 10;
  const MOW_COLS = Math.max(1, (FARM.w / MOW_TW) | 0);
  const MOW_ROWS = Math.max(1, (FARM.h / MOW_TW) | 0);
  const MOW_CELLS = MOW_COLS * MOW_ROWS;
  const OBJ_MOW_TRACTOR = 'Get on the tractor';
  const OBJ_MOW = 'Mow the Field';

  const MISSION_ART = 'mission-board.webp?v=1';
  const MISSION_SLOTS = 5;
  /* Room-pixel placement of the board inside the Welcome Center (side-scroller). */
  const WELCOME_BOARD = { x: 6, y: 217, w: 102, h: 105 };
  /* Data-driven list: append objects to add more missions later. */
  const MISSION_CATALOG = [
    {
      id: 'lighthouse',
      title: 'Lighthouse Delivery',
      blurb: 'Pick up a parcel at the fish dock and deliver it to the lighthouse',
      icon: 'parcel',
      start: () => accept(),
      again: 'Deliver again'
    },
    {
      id: 'mow',
      title: 'Mow the Field',
      blurb: 'Hop on the farm tractor and mow the field',
      icon: 'mow',
      start: () => acceptMow(),
      again: 'Mow again'
    }
  ];

  let missionSpr = null;
  function boardSprite() {
    if (missionSpr) return missionSpr;
    const cv = document.createElement('canvas');
    cv.width = WELCOME_BOARD.w;
    cv.height = WELCOME_BOARD.h;
    const im = new Image();
    const paint = () => {
      if (!im.naturalWidth) return;
      const c = cv.getContext('2d');
      c.clearRect(0, 0, cv.width, cv.height);
      c.imageSmoothingEnabled = false;
      c.drawImage(im, 0, 0, cv.width, cv.height);
    };
    im.onload = paint;
    im.src = MISSION_ART;
    if (im.complete) paint();
    missionSpr = cv;
    return cv;
  }
  /* Preload the art so the in-room prop and the panel are ready. */
  boardSprite();


  const $ = s => document.querySelector(s);
  let state = 'idle'; /* idle | pickup | carrying | handoff | complete | mow_tractor | mow_cut */
  let lastRoomId = null;
  let mowDoneOnce = false;
  let mowSet = new Set();
  let mowClips = [];
  let mowCache = null;
  let mowCacheDirty = true;
  let mowChip = '';

  let startDist = 1;
  let bubbleT = 0;
  let bubbleText = '';
  let openedAt = 0;
  let panelGuardUntil = 0;
  let completedOnce = false;
  let keeperNpc = null;

  function now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()); }
  function capUnlocked() {
    try { return localStorage.getItem(UNLOCK_KEY) === '1'; } catch (e) { return false; }
  }
  function persistUnlock() {
    try { localStorage.setItem(UNLOCK_KEY, '1'); } catch (e) {}
  }
  function loadState() {
    try {
      completedOnce = capUnlocked() || localStorage.getItem(STATE_KEY) === 'done';
      if (!capUnlocked() && window.E2Clothes && window.E2Clothes.getLook && window.E2Clothes.getLook().hat === 'keeper') persistUnlock();
      mowDoneOnce = localStorage.getItem(MOW_KEY) === 'done';
    } catch (e) {}
  }
  function armGuard(ms) {
    panelGuardUntil = now() + (ms || 400);
    ['dlv-board', 'dlv-done', 'msn-board'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add('just-opened');
        clearTimeout(el._guardT);
        el._guardT = setTimeout(() => el.classList.remove('just-opened'), ms || 400);
      }
    });
  }
  function guarded() { return now() < panelGuardUntil; }

  function G() { return window.E2Game; }
  function player() { return G() && G().P; }
  function carrying() { return state === 'carrying'; }

  function distToDrop() {
    const P = player(); if (!P) return 9999;
    return Math.hypot(P.x - DROP.x, P.y - DROP.y);
  }

  function ensureCSS() {
    if (document.getElementById('dlv-css')) return;
    const css = document.createElement('style');
    css.id = 'dlv-css';
    css.textContent = `
      #dlv-board,#dlv-done{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:rgba(15,23,42,.45);padding:64px 16px 96px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      #dlv-board.open,#dlv-done.open{display:flex}
      .dlv-card{width:min(400px,94vw);max-height:100%;overflow:auto;background:#f6f7fb;color:#1e293b;border-radius:22px;box-shadow:0 18px 50px rgba(15,23,42,.28);padding:16px 16px 18px}
      .dlv-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
      .dlv-top h2{margin:0;font-size:22px;font-weight:800;letter-spacing:-.02em}
      .dlv-x{width:40px;height:40px;border:0;border-radius:50%;background:#e8eaf0;color:#334155;font-size:24px;cursor:pointer;line-height:1}
      .dlv-item{display:flex;align-items:center;gap:14px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 14px;box-shadow:0 1px 3px rgba(15,23,42,.06)}
      .dlv-icon{width:56px;height:56px;border-radius:14px;background:#f1f5f9;display:grid;place-items:center;flex:0 0 56px;overflow:hidden}
      .dlv-icon canvas{width:56px;height:56px;image-rendering:pixelated}
      .dlv-item h3{margin:0 0 4px;font-size:16px;font-weight:800}
      .dlv-item p{margin:0;font-size:13px;color:#64748b;font-weight:600;line-height:1.35}
      .dlv-done-mark{display:inline-block;margin-top:6px;font-size:11px;font-weight:800;color:#2563eb;letter-spacing:.02em;text-transform:uppercase}
      .dlv-btn{display:block;width:100%;border:0;background:#2563eb;color:#fff;font-size:18px;font-weight:800;padding:14px 16px;border-radius:14px;cursor:pointer;min-height:48px;margin-top:14px}
      .dlv-btn:active{transform:scale(.98)}
      .dlv-preview{display:flex;align-items:flex-end;justify-content:center;min-height:160px;margin:8px 0 4px}
      .dlv-preview canvas{width:120px;height:164px;image-rendering:pixelated}
      #dlv-obj{position:fixed;left:50%;top:max(12px,env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:70;display:none;width:min(420px,92vw);background:#fff;color:#0f172a;border-radius:16px;box-shadow:0 10px 30px rgba(15,23,42,.22);padding:10px 14px 12px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;pointer-events:none}
      #dlv-obj.on{display:block}
      #dlv-obj .row{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:800}
      #dlv-obj .pin{width:18px;height:18px;border-radius:50% 50% 50% 0;background:#2563eb;transform:rotate(-45deg);flex:0 0 18px;position:relative}
      #dlv-obj .pin:after{content:"";position:absolute;width:6px;height:6px;background:#fff;border-radius:50%;left:6px;top:6px}
      #dlv-obj .bar{margin-top:8px;height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden}
      #dlv-obj .fill{height:100%;width:0;background:linear-gradient(90deg,#3b82f6,#2563eb);border-radius:99px;transition:width .2s linear}
      #msn-board{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:rgba(15,23,42,.52);padding:20px 12px 80px;font-family:Georgia,"Times New Roman",serif}
      #msn-board.open{display:flex}
      .msn-wrap{position:relative;width:min(540px,94vw);max-height:calc(100vh - 96px)}
      .msn-art{width:100%;height:auto;display:block;pointer-events:none;user-select:none}
      .msn-x{position:absolute;top:2%;right:3%;width:42px;height:42px;border:0;border-radius:50%;background:#163f47;color:#f6e6c4;font-size:26px;line-height:1;cursor:pointer;box-shadow:0 2px 0 #0b2428;z-index:2}
      .msn-x:active{transform:scale(.96)}
      .msn-slots{position:absolute;inset:0;pointer-events:none}
      .msn-slot{position:absolute;left:11.35%;width:76.95%;pointer-events:auto;display:flex;align-items:center;gap:10px;padding:0 2.6% 0 3.2%;border:0;background:transparent;color:#4a2e16;text-align:left;font:inherit;cursor:pointer}
      .msn-slot.empty{cursor:default;pointer-events:none;justify-content:center}
      .msn-slot:nth-child(1){top:26.23%;height:9.37%}
      .msn-slot:nth-child(2){top:38.09%;height:9.37%}
      .msn-slot:nth-child(3){top:49.96%;height:9.37%}
      .msn-slot:nth-child(4){top:61.74%;height:9.37%}
      .msn-slot:nth-child(5){top:73.52%;height:9.37%}
      .msn-slot h3{margin:0 0 1px;font-size:clamp(12px,2.5vw,17px);font-weight:800;letter-spacing:-.01em;line-height:1.15}
      .msn-slot p{margin:0;font-size:clamp(10px,1.9vw,13px);color:#6a4a28;font-weight:600;line-height:1.25}
      .msn-copy{flex:1 1 auto;min-width:0;overflow:hidden}
      .msn-slot p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .msn-icon{flex:0 0 auto;width:clamp(28px,7vw,40px);height:clamp(28px,7vw,40px);border-radius:8px;background:rgba(255,248,230,.55);display:grid;place-items:center;box-shadow:inset 0 0 0 1px rgba(74,46,22,.12)}
      .msn-icon canvas{width:80%;height:80%;image-rendering:pixelated}
      .msn-action{flex:0 0 auto;margin-left:4px;font-size:clamp(9px,1.7vw,11px);font-weight:800;letter-spacing:.03em;text-transform:uppercase;border:0;border-radius:999px;padding:6px 10px;cursor:pointer;color:#fff;background:#2563eb;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .msn-action.done{background:#18794a;cursor:default}
      .msn-action.again{background:#2563eb}
      .msn-action.active{background:#8a6238;cursor:default}
      .msn-soon{opacity:.42;font-style:italic;font-weight:700;color:#6a4a28;font-size:clamp(12px,2.2vw,15px)}
      .msn-flags{display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex:0 0 auto}
      .msn-done-tag{font-size:9px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#18794a;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      .msn-action.cancel{background:#b42318;margin-top:2px;padding:5px 8px}
      #dlv-obj .row{position:relative;padding-right:72px}
      #dlv-obj-meta{margin-left:auto;font-size:12px;font-weight:800;color:#2563eb;letter-spacing:.02em;white-space:nowrap}
      .dlv-cancel-btn{position:absolute;right:0;top:50%;transform:translateY(-50%);pointer-events:auto;border:0;background:#fee4e2;color:#b42318;font:800 11px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:.04em;text-transform:uppercase;border-radius:999px;padding:7px 10px;min-height:32px;min-width:32px;cursor:pointer;-webkit-tap-highlight-color:transparent}
      .dlv-cancel-btn:active{transform:translateY(-50%) scale(.96)}
      #dlv-chip{position:fixed;left:50%;top:max(64px,calc(env(safe-area-inset-top,0px) + 64px));transform:translateX(-50%);z-index:70;display:none;pointer-events:none;background:#fff;color:#14532d;border-radius:999px;box-shadow:0 6px 18px rgba(15,23,42,.18);padding:7px 14px;font:800 13px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      #dlv-chip.on{display:block}
      #dlv-cancel{position:fixed;inset:0;z-index:85;display:none;align-items:center;justify-content:center;background:rgba(15,23,42,.45);padding:64px 16px 96px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      #dlv-cancel.open{display:flex}
      #dlv-cancel .dlv-card{width:min(360px,92vw);text-align:center}
      #dlv-cancel h2{margin:0 0 8px;font-size:22px;font-weight:800}
      #dlv-cancel p{margin:0 0 16px;color:#475569;font-weight:600}
      #dlv-cancel .dlv-cancel-row{display:flex;gap:10px}
      #dlv-cancel .dlv-btn{margin-top:0;flex:1}
      #dlv-cancel .dlv-btn.no{background:#e8eaf0;color:#1e293b}
      #dlv-cancel .dlv-btn.yes{background:#b42318}
    `;
    document.head.appendChild(css);
  }

  function drawBoxIcon(cv, s) {
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const k = (cv.width / 16) | 0;
    const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * k, y * k, w * k, h * k); };
    P(3, 5, 10, 8, '#c48a3a'); P(3, 5, 10, 2, '#e0b060'); P(3, 11, 10, 2, '#9a6a28');
    P(3, 5, 1, 8, '#8a5a20'); P(12, 5, 1, 8, '#8a5a20');
    P(7, 5, 2, 8, '#a8742c'); P(3, 8, 10, 1, '#8a5a20');
    P(5, 3, 6, 3, '#d8a44a'); P(5, 3, 6, 1, '#f0c878');
  }
  function drawCapIcon(cv) {
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const k = Math.max(2, (cv.width / 16) | 0);
    const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * k, y * k, w * k, h * k); };
    const navy = '#1a335e', hi = '#3a5aa0', mid = '#243e6e', vis = '#152848', gold = '#e8c44a', goldH = '#f8e078', edge = '#0e1c36';
    /* large crown filling the tile */
    P(2, 3, 12, 8, navy); P(3, 2, 10, 3, hi); P(4, 1, 8, 2, navy);
    P(2, 8, 12, 3, mid);
    /* gold band */
    P(2, 10, 12, 2, gold); P(2, 10, 12, 1, goldH);
    /* visor */
    P(1, 12, 14, 3, vis); P(2, 12, 12, 1, mid);
    /* gold anchor */
    P(7, 4, 2, 5, gold); P(6, 4, 4, 1, gold); P(7, 3, 2, 1, goldH);
    P(5, 7, 6, 1, gold); P(5, 8, 2, 1, gold); P(9, 8, 2, 1, gold);
    /* edge */
    P(2, 3, 1, 8, edge); P(13, 3, 1, 8, edge); P(4, 1, 8, 1, edge);
  }

  function ensureUI() {
    ensureCSS();
    if (!document.getElementById('dlv-board')) {
      const wrap = document.createElement('div');
      wrap.id = 'dlv-board';
      wrap.innerHTML = `
        <div class="dlv-card" role="dialog" aria-label="Delivery Board">
          <div class="dlv-top"><h2>Delivery Board</h2><button class="dlv-x" id="dlv-board-x" type="button" aria-label="Close">&times;</button></div>
          <div class="dlv-item">
            <div class="dlv-icon"><canvas id="dlv-box-icon" width="56" height="56"></canvas></div>
            <div>
              <h3>Lighthouse Delivery</h3>
              <p>Pick up a parcel at the fish dock and deliver it to the lighthouse.</p>
              <span class="dlv-done-mark" id="dlv-done-mark" hidden>Completed</span>
            </div>
          </div>
          <button class="dlv-btn" id="dlv-accept" type="button">Accept</button>
        </div>`;
      document.body.appendChild(wrap);
      bindPanel(wrap, () => closeBoard());
      wrap.querySelector('#dlv-board-x').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; closeBoard(); };
      wrap.querySelector('#dlv-accept').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; accept(); };
      const ic = wrap.querySelector('#dlv-box-icon');
      if (ic) drawBoxIcon(ic);
    }
    if (!document.getElementById('dlv-done')) {
      const wrap = document.createElement('div');
      wrap.id = 'dlv-done';
      wrap.innerHTML = `
        <div class="dlv-card" role="dialog" aria-label="Delivery complete">
          <div class="dlv-top"><h2>Delivery complete</h2><button class="dlv-x" id="dlv-done-x" type="button" aria-label="Close">&times;</button></div>
          <div class="dlv-item">
            <div class="dlv-icon"><canvas id="dlv-cap-icon" width="56" height="56"></canvas></div>
            <div>
              <h3>Keeper's Cap</h3>
              <p>Navy captain cap with a gold anchor.</p>
            </div>
          </div>
          <div class="dlv-preview"><canvas id="dlv-hero" width="144" height="196"></canvas></div>
          <button class="dlv-btn" id="dlv-wear" type="button">Wear</button>
        </div>`;
      document.body.appendChild(wrap);
      bindPanel(wrap, () => closeDone());
      wrap.querySelector('#dlv-done-x').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; closeDone(); };
      wrap.querySelector('#dlv-wear').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; wearCap(); };
      const ic = wrap.querySelector('#dlv-cap-icon');
      if (ic) drawCapIcon(ic);
    }
    if (!document.getElementById('dlv-obj')) {
      const bar = document.createElement('div');
      bar.id = 'dlv-obj';
      bar.innerHTML = `<div class="row"><span class="pin"></span><span id="dlv-obj-text">Pick up the parcel at the fish dock</span><span id="dlv-obj-meta"></span><button type="button" id="dlv-cancel-btn" class="dlv-cancel-btn" aria-label="Cancel mission">Cancel</button></div><div class="bar"><div class="fill" id="dlv-fill"></div></div>`;
      const cbtn = bar.querySelector('#dlv-cancel-btn');
      const openC = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; openCancel(); };
      cbtn.addEventListener('click', openC);
      cbtn.addEventListener('touchend', openC);
      document.body.appendChild(bar);
    }
    if (!document.getElementById('msn-board')) {
      const wrap = document.createElement('div');
      wrap.id = 'msn-board';
      wrap.innerHTML = `
        <div class="msn-wrap" role="dialog" aria-label="Mission Board">
          <button class="msn-x" id="msn-x" type="button" aria-label="Close">&times;</button>
          <img class="msn-art" alt="Mission Board" src="${MISSION_ART}">
          <div class="msn-slots" id="msn-slots"></div>
        </div>`;
      document.body.appendChild(wrap);
      bindPanel(wrap, () => closeMissions());
      wrap.querySelector('#msn-x').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; closeMissions(); };
    }
    if (!document.getElementById('dlv-chip')) {
      const chip = document.createElement('div');
      chip.id = 'dlv-chip';
      document.body.appendChild(chip);
    }
    if (!document.getElementById('dlv-cancel')) {
      const wrap = document.createElement('div');
      wrap.id = 'dlv-cancel';
      wrap.innerHTML = `
        <div class="dlv-card" role="dialog" aria-label="Cancel this mission?">
          <h2>Cancel this mission?</h2>
          <p>You'll lose current progress. No reward.</p>
          <div class="dlv-cancel-row">
            <button class="dlv-btn no" id="dlv-cancel-no" type="button">No</button>
            <button class="dlv-btn yes" id="dlv-cancel-yes" type="button">Yes, cancel</button>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      bindPanel(wrap, () => closeCancel());
      wrap.querySelector('#dlv-cancel-no').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; closeCancel(); };
      wrap.querySelector('#dlv-cancel-yes').onclick = (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; confirmCancel(); };
    }
  }

  function lighthouseActive() { return state === 'pickup' || state === 'carrying' || state === 'handoff'; }
  function mowing() { return state === 'mow_tractor' || state === 'mow_cut'; }
  function missionBusy() { return lighthouseActive() || mowing(); }
  function activeMissionId() {
    if (lighthouseActive()) return 'lighthouse';
    if (mowing()) return 'mow';
    return null;
  }
  function missionStatus(m) {
    if (!m) return 'soon';
    const aid = activeMissionId();
    if (aid && m.id === aid) return 'active';
    if (m.id === 'lighthouse') return completedOnce ? 'done' : 'idle';
    if (m.id === 'mow') return mowDoneOnce ? 'done' : 'idle';
    return 'soon';
  }

  function renderMissionSlots() {
    const root = document.getElementById('msn-slots');
    if (!root) return;
    root.innerHTML = '';
    for (let i = 0; i < MISSION_SLOTS; i++) {
      const m = MISSION_CATALOG[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'msn-slot' + (m ? '' : ' empty');
      btn.dataset.slot = String(i);
      if (!m) {
        btn.innerHTML = `<span class="msn-soon">Coming soon</span>`;
        root.appendChild(btn);
        continue;
      }
      const st = missionStatus(m);
      let action = '';
      if (st === 'idle') action = `<span class="msn-flags"><button class="msn-action" type="button" data-act="accept">Accept</button></span>`;
      else if (st === 'active') action = `<span class="msn-flags"><span class="msn-action active">In progress</span><button class="msn-action cancel" type="button" data-act="cancel">Cancel mission</button></span>`;
      else if (st === 'done') action = `<span class="msn-flags"><span class="msn-done-tag">Completed</span><button class="msn-action again" type="button" data-act="accept">${m.again || 'Play again'}</button></span>`;
      btn.innerHTML = `
        <span class="msn-icon"><canvas width="32" height="32" data-icon="${m.icon || 'parcel'}"></canvas></span>
        <span class="msn-copy"><h3>${m.title}</h3><p>${m.blurb}</p></span>
        ${action}`;
      const go = (e) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        if (guarded()) return;
        if (st === 'active') return;
        if (missionBusy() && activeMissionId() !== m.id) {
          if (G() && G().banner) G().banner('Finish or cancel your current mission first', '');
          return;
        }
        if (typeof m.start === 'function') m.start();
      };
      btn.addEventListener('click', go);
      const act = btn.querySelector('[data-act="accept"]');
      if (act) act.addEventListener('click', go);
      const cxl = btn.querySelector('[data-act="cancel"]');
      if (cxl) cxl.addEventListener('click', (e) => { if (e) { e.preventDefault(); e.stopPropagation(); } if (guarded()) return; openCancel(); });
      root.appendChild(btn);
      const cv = btn.querySelector('canvas');
      if (cv && (m.icon || 'parcel') === 'parcel') drawBoxIcon(cv);
      else if (cv && m.icon === 'mow') drawMowIcon(cv);
    }
  }

  function openMissions() {
    ensureUI();
    renderMissionSlots();
    document.getElementById('msn-board').classList.add('open');
    armGuard(400);
  }
  function closeMissions() {
    const el = document.getElementById('msn-board');
    if (el) el.classList.remove('open');
  }
  function missionsOpen() {
    const el = document.getElementById('msn-board');
    return !!(el && el.classList.contains('open'));
  }

  function bindPanel(wrap, onBackdrop) {
    const swallow = (e) => { if (!guarded()) return; e.preventDefault(); e.stopPropagation(); };
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend'].forEach(ev => {
      wrap.addEventListener(ev, swallow, true);
    });
    wrap.addEventListener('click', (e) => { if (guarded()) return; if (e.target === wrap) onBackdrop(); });
  }

  function openBoard(src) {
    if (src === 'missions') { openMissions(); return; }
    /* The West Dock no longer accepts missions. */
    showHint();
    return;
    ensureUI();
    const title = document.querySelector('#dlv-board h2');
    if (title) title.textContent = 'Delivery Board';
    const dialog = document.querySelector('#dlv-board .dlv-card');
    if (dialog) dialog.setAttribute('aria-label', 'Delivery Board');
    const mark = document.getElementById('dlv-done-mark');
    if (mark) mark.hidden = !completedOnce;
    const btn = document.getElementById('dlv-accept');
    if (btn) btn.textContent = completedOnce ? 'Deliver again' : 'Accept';
    document.getElementById('dlv-board').classList.add('open');
    armGuard(400);
  }
  function closeBoard() {
    const el = document.getElementById('dlv-board');
    if (el) el.classList.remove('open');
    closeMissions();
  }
  function boardOpen() {
    const el = document.getElementById('dlv-board');
    return !!(el && el.classList.contains('open')) || missionsOpen();
  }

  function activeStep() { return state === 'pickup' || state === 'carrying' || state === 'mow_tractor' || state === 'mow_cut'; }

  function distToPick() {
    const P = player(); if (!P) return 9999;
    return Math.hypot(P.x - PICK.x, P.y - PICK.y);
  }

  function roomExit(room) {
    if (!room) return null;
    if (room.id === 'welcome' || room.side) {
      const k = (room.ref && room.ref[0]) ? (room.pw / room.ref[0]) : 1;
      const floorY = (room.side && room.side.floor != null) ? room.side.floor * k : (room.ph * 0.8);
      return { x: room.pw - 10, y: floorY };
    }
    const dx = room.dx != null ? room.dx : (room.pw ? room.pw / 2 : 64);
    const dy = room.ph ? room.ph - 8 : (room.h ? room.h * 16 - 8 : 100);
    return { x: dx, y: dy };
  }

  function currentTarget() {
    if (!activeStep()) return null;
    const room = G() && G().room && G().room();
    if (room) return roomExit(room);
    if (state === 'pickup') return PICK;
    if (state === 'carrying') return PIN;
    if (state === 'mow_tractor') return tractorTarget();
    if (state === 'mow_cut') return nearestPatchTarget() || { x: FARM.x + FARM.w / 2, y: FARM.y + FARM.h / 2 };
    return null;
  }

  function distToTarget() {
    const t = currentTarget();
    const P = player();
    if (!t || !P) return 9999;
    const px = P.car ? P.car.x : P.x, py = P.car ? P.car.y : P.y;
    return Math.hypot(px - t.x, py - t.y);
  }

  function setObjectiveText() {
    const el = document.getElementById('dlv-obj-text');
    const meta = document.getElementById('dlv-obj-meta');
    if (el) {
      el.textContent = state === 'pickup' ? OBJ_PICK
        : state === 'mow_tractor' ? OBJ_MOW_TRACTOR
        : state === 'mow_cut' ? OBJ_MOW
        : OBJ_DROP;
    }
    if (meta) {
      if (state === 'mow_cut') {
        const pct = mowPercent();
        const patches = mowPatches();
        meta.textContent = (mowChip === 'Clear the Patches' && patches.length)
          ? (patches.length + ' patch' + (patches.length === 1 ? '' : 'es') + ' left')
          : (pct + '% mowed');
      } else meta.textContent = '';
    }
    const chip = document.getElementById('dlv-chip');
    if (chip) {
      const show = mowing() && !boardOpen() && !!mowChip;
      chip.classList.toggle('on', show);
      if (show) chip.textContent = mowChip;
    }
  }

  function resetStepBar() {
    startDist = Math.max(80, distToTarget());
    updateBar();
  }

  function showObjective() {
    ensureUI();
    setObjectiveText();
    const obj = document.getElementById('dlv-obj');
    if (obj) obj.classList.add('on');
    resetStepBar();
  }

  function refreshPickupSpot() {
    const game = G();
    const spots = game && game.spots && game.spots();
    if (!spots) return;
    const sp = spots.find(s => s.snd === 'delivery_pickup' || s.snd === 'delivery_board');
    if (!sp) return;
    if (state === 'pickup') { sp.label = 'Pick up'; sp.what = 'the parcel'; }
    else if (state === 'carrying' || state === 'handoff') { sp.label = 'Look at'; sp.what = 'the empty crate'; }
    else { sp.label = 'Look at'; sp.what = 'the parcel crate'; }
  }

  function showHint() {
    if (G() && G().banner) G().banner(HINT, '');
  }

  function accept() {
    if (mowing()) { if (G() && G().banner) G().banner('Finish or cancel your current mission first', ''); return; }
    closeBoard();
    state = 'pickup';
    lastRoomId = (G() && G().room && G().room() && G().room().id) || null;
    showObjective();
    refreshPickupSpot();
    if (G() && G().banner) G().banner(OBJ_PICK, 'Mission accepted');
  }

  function pickUp() {
    if (state !== 'pickup') return;
    const room = G() && G().room && G().room();
    if (room) return;
    state = 'carrying';
    showObjective();
    refreshPickupSpot();
    if (G() && G().banner) G().banner(OBJ_DROP, 'Parcel picked up');
  }

  function updateBar() {
    const fill = document.getElementById('dlv-fill');
    if (!fill || !activeStep()) return;
    if (mowing()) {
      const t = state === 'mow_cut' ? mowPercent() / 100 : 0;
      fill.style.width = Math.round(t * 100) + '%';
      setObjectiveText();
      return;
    }
    const d = distToTarget();
    const t = Math.max(0, Math.min(1, 1 - d / startDist));
    fill.style.width = Math.round(t * 100) + '%';
  }

  function beginHandoff() {
    if (state !== 'carrying') return;
    state = 'handoff';
    bubbleText = 'Right on time!';
    bubbleT = 2.2;
    const obj = document.getElementById('dlv-obj');
    if (obj) obj.classList.remove('on');
    if (keeperNpc) {
      const P = player();
      if (P) keeperNpc.dir = P.x < keeperNpc.x ? 1 : 2;
    }
  }

  function openDone() {
    ensureUI();
    persistUnlock();
    completedOnce = true;
    try { localStorage.setItem(STATE_KEY, 'done'); } catch (e) {}
    paintHero();
    document.getElementById('dlv-done').classList.add('open');
    armGuard(400);
    state = 'complete';
  }
  function closeDone() {
    const el = document.getElementById('dlv-done');
    if (el) el.classList.remove('open');
    if (state === 'complete' || state === 'handoff') state = 'idle';
  }
  function wearCap() {
    persistUnlock();
    if (window.E2Clothes && window.E2Clothes.wear) {
      const look = window.E2Clothes.getLook ? window.E2Clothes.getLook() : { outfit: '', hat: '', eye: '', bag: '' };
      look.hat = 'keeper';
      window.E2Clothes.wear(look);
    }
    closeDone();
    if (G() && G().banner) G().banner("Keeper's Cap", 'Worn!');
  }

  function paintHero() {
    const cv = document.getElementById('dlv-hero');
    if (!cv || !window.E2Clothes || !window.E2Clothes.getLook) return;
    const id = (G() && G().S && G().S.id) || 'dave';
    const look = Object.assign({}, window.E2Clothes.getLook(), { hat: 'keeper' });
    const src = window.E2Clothes.renderLookCanvas
      ? window.E2Clothes.renderLookCanvas(id, look, 0)
      : null;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 144, 196);
    if (src) ctx.drawImage(src, 0, 0);
    else if (window.E2Clothes.parseLook) {
      /* fallback: getOutfitSheet + accessories via paintAccessories */
      const packed = look.outfit + '|' + 'keeper' + '|' + (look.eye || '') + '|' + (look.bag || '');
      const atlas = window.E2Atlas;
      if (atlas) {
        ctx.drawImage(atlas, 0, 0, 144, 196, 0, 0, 144, 196);
      }
    }
  }

  /* Expose a small look renderer if clothes already has one */
  function hookRender() {
    /* clothes.js already has renderLookCanvas used by the wardrobe; it is not exported.
       We export a thin helper from clothes via a later patch, and also try to paint here. */
  }

  function spawnKeeper() {
    if (keeperNpc) {
      keeperNpc.x = KEEPER.x; keeperNpc.y = KEEPER.y;
      return;
    }
    keeperNpc = {
      id: 'keeper', name: 'Lighthouse Keeper',
      x: KEEPER.x, y: KEEPER.y, hx: KEEPER.x, hy: KEEPER.y,
      dir: 1, t: 0, mv: 0, tx: KEEPER.x, ty: KEEPER.y,
      lines: completedOnce
        ? ['The light is steady. Thank you for the last delivery.', 'A good cap for a good run. Come back anytime.']
        : ['Need a parcel? Accept the run at the Mission Board in the Welcome Center, then pick it up at West Dock.', 'I keep the light. The path along the southeast point brings you right here.'],
      li: 0, room: null, range: 0, keeper: true
    };
  }

  function interact(snd) {
    if (snd === 'delivery_board' || snd === 'delivery_pickup') {
      if (state === 'pickup') { pickUp(); return true; }
      if (state === 'carrying' || state === 'handoff') {
        if (G() && G().banner) G().banner('Take this parcel to the lighthouse', '');
        return true;
      }
      showHint();
      return true;
    }
    if (snd === 'missions_board') { openBoard('missions'); return true; }
    if (snd === 'delivery_keeper') {
      if (state === 'carrying') { beginHandoff(); return true; }
      const n = keeperNpc;
      if (n && G()) {
        /* fall through to normal talk if we don't handle it */
      }
      return false;
    }
    return false;
  }

  function update(dt) {
    const room = G() && G().room && G().room();
    const roomId = room ? (room.id || 'room') : null;
    if (roomId !== lastRoomId) {
      lastRoomId = roomId;
      if (activeStep()) resetStepBar();
    }
    if (state === 'pickup') {
      updateBar();
      if (!room && !boardOpen() && distToPick() < 30) pickUp();
    }
    if (state === 'mow_tractor' || state === 'mow_cut') {
      const P = player();
      if (state === 'mow_tractor' && P && P.car && P.car.kind === 'tractor') startMowCut();
      refreshMowHints();
      updateBar();
    }
    if (state === 'carrying') {
      updateBar();
      if (!room && distToDrop() < 36) beginHandoff();
    }
    if (state === 'handoff') {
      bubbleT -= dt;
      if (bubbleT <= 0) {
        bubbleT = 0;
        bubbleText = '';
        openDone();
      }
    }
    const obj = document.getElementById('dlv-obj');
    if (obj) obj.classList.toggle('on', activeStep() && !boardOpen() && !cancelOpen());
    const chip = document.getElementById('dlv-chip');
    if (chip && (boardOpen() || !mowing())) chip.classList.remove('on');
    refreshPickupSpot();
  }

  function drawParcel(g, X, Y) {
    g.fillStyle = '#8a5a20'; g.fillRect(X - 7, Y - 7, 14, 11);
    g.fillStyle = '#d8a44a'; g.fillRect(X - 6, Y - 6, 12, 3);
    g.fillStyle = '#c48a3a'; g.fillRect(X - 6, Y - 3, 12, 6);
    g.fillStyle = '#e0b060'; g.fillRect(X - 6, Y - 6, 12, 1);
    g.fillStyle = '#a8742c'; g.fillRect(X - 1, Y - 6, 3, 9);
    g.fillStyle = '#8a5a20'; g.fillRect(X - 6, Y, 12, 1);
    g.fillStyle = '#6e4518'; g.fillRect(X - 7, Y + 3, 14, 1);
  }

  function drawKeeper(g, cam, n) {
    const X = Math.round(n.x) - cam.x, Y = Math.round(n.y) - cam.y;
    const bob = n.mv ? (((n.at || 0) | 0) % 2 ? -1 : 0) : 0;
    const dir = n.dir | 0;
    const skin = '#e0b08a', hair = '#d8d2c6', navy = '#1e3a6e', navyH = '#2a4c8a', navyS = '#152848';
    const gold = '#e8c44a', pants = '#1a2744', shoe = '#2a2018';
    g.fillStyle = 'rgba(20,30,50,.26)'; g.fillRect(X - 8, Y - 2, 16, 4);
    /* boots + legs */
    g.fillStyle = shoe; g.fillRect(X - 6, Y - 3, 5, 3); g.fillRect(X + 1, Y - 3, 5, 3);
    g.fillStyle = pants; g.fillRect(X - 6, Y - 10, 5, 7); g.fillRect(X + 1, Y - 10, 5, 7);
    /* coat */
    g.fillStyle = navy; g.fillRect(X - 8, Y - 22 + bob, 16, 13);
    g.fillStyle = navyH; g.fillRect(X - 7, Y - 21 + bob, 14, 3);
    /* arms */
    g.fillStyle = navyS; g.fillRect(X - 10, Y - 21 + bob, 3, 10); g.fillRect(X + 7, Y - 21 + bob, 3, 10);
    g.fillStyle = skin; g.fillRect(X - 10, Y - 12 + bob, 3, 3); g.fillRect(X + 7, Y - 12 + bob, 3, 3);
    /* gold buttons */
    if (dir !== 3) {
      g.fillStyle = gold;
      g.fillRect(X - 1, Y - 18 + bob, 2, 2);
      g.fillRect(X - 1, Y - 14 + bob, 2, 2);
    }
    /* head */
    g.fillStyle = skin; g.fillRect(X - 6, Y - 34 + bob, 12, 12);
    /* white hair / beard */
    g.fillStyle = hair;
    g.fillRect(X - 6, Y - 34 + bob, 12, 4);
    g.fillRect(X - 7, Y - 32 + bob, 2, 6);
    g.fillRect(X + 5, Y - 32 + bob, 2, 6);
    if (dir !== 3) {
      g.fillRect(X - 5, Y - 24 + bob, 10, 4); /* beard */
      g.fillRect(X - 4, Y - 21 + bob, 8, 2);
      g.fillStyle = '#221a14';
      if (dir === 0) { g.fillRect(X - 4, Y - 28 + bob, 2, 2); g.fillRect(X + 2, Y - 28 + bob, 2, 2); }
      else if (dir === 1) g.fillRect(X - 4, Y - 28 + bob, 2, 2);
      else g.fillRect(X + 2, Y - 28 + bob, 2, 2);
    } else {
      g.fillRect(X - 6, Y - 34 + bob, 12, 12);
    }
    /* cap */
    g.fillStyle = navyS; g.fillRect(X - 7, Y - 38 + bob, 14, 6);
    g.fillStyle = navyH; g.fillRect(X - 5, Y - 40 + bob, 10, 3);
    g.fillStyle = navyS;
    if (dir === 1) g.fillRect(X - 11, Y - 34 + bob, 6, 3);
    else if (dir !== 3) g.fillRect(X - 4, Y - 33 + bob, 8, 2);
    if (dir !== 3) { g.fillStyle = gold; g.fillRect(X - 1, Y - 37 + bob, 2, 2); }
  }

  function drawBubble(g, cam, n) {
    if (!bubbleText || !n) return;
    const X = Math.round(n.x) - cam.x, Y = Math.round(n.y) - cam.y - 48;
    g.font = 'bold 8px sans-serif';
    const tw = Math.ceil(g.measureText(bubbleText).width);
    const bw = tw + 12, bh = 16;
    const bx = Math.round(X - bw / 2), by = Math.round(Y - bh - 4);
    g.fillStyle = '#fff';
    g.beginPath();
    const r = 5;
    g.moveTo(bx + r, by); g.lineTo(bx + bw - r, by); g.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
    g.lineTo(bx + bw, by + bh - r); g.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
    g.lineTo(bx + r, by + bh); g.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    g.lineTo(bx, by + r); g.quadraticCurveTo(bx, by, bx + r, by); g.closePath(); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(X - 4, by + bh); g.lineTo(X + 4, by + bh); g.lineTo(X, by + bh + 5); g.fill();
    g.fillStyle = '#0f172a';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(bubbleText, X, by + bh / 2 + 0.5);
    g.textAlign = 'start'; g.textBaseline = 'alphabetic';
  }

  function drawPin(g, cam) {
    if (!activeStep()) return;
    if (G() && G().room && G().room()) return;
    const pin = state === 'pickup' ? PICK_PIN : PIN;
    const X = Math.round(pin.x) - cam.x, Y = Math.round(pin.y) - cam.y;
    const bob = Math.round(Math.sin(now() / 220) * 2);
    const py = Y + bob;
    g.save();
    g.translate(X, py);
    g.fillStyle = '#2563eb';
    g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-5, 3); g.lineTo(5, 3); g.lineTo(0, 13); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 2.5, 0, 7); g.fill();
    g.restore();
  }

  function drawParcelOn(g, cam) {
    const P = player();
    if (!P || (state !== 'carrying' && state !== 'handoff')) return;
    if (state === 'handoff' && bubbleT < 1.2) return; /* parcel handed off */
    if (P.car) {
      const c = P.car;
      const X = Math.round(c.x) - cam.x, Y = Math.round(c.y) - cam.y;
      let ox = 4, oy = -18;
      if (c.kind === 'jeep' || c.kind === 'truck' || c.kind === 'pickup') { oy = -22; ox = (c.dir === 1 ? 10 : c.dir === 2 ? -6 : 4); }
      else if (c.kind === 'van' || c.kind === 'foodtruck') { oy = -26; ox = 4; }
      else if (c.kind === 'ferry' || c.boat) { oy = -24; }
      else if (c.kind === 'monster') { oy = -44; }
      else if (c.kind === 'buggy') { oy = -18; ox = 6; }
      else if (c.kind === 'car') { oy = -16; ox = 5; }
      drawParcel(g, X + ox, Y + oy);
    } else if (!P.ride && !P.train && !P.mount) {
      const X = Math.round(P.x) - cam.x, Y = Math.round(P.y) - cam.y;
      /* keep the box visible from every facing: sit in/beside the hands, not inside the torso */
      const ox = P.dir === 1 ? -9 : P.dir === 2 ? 9 : 8;
      const oy = P.dir === 3 ? -15 : -13;
      drawParcel(g, X + ox, Y + oy);
    }
  }

  function collect(list, g, cam) {
    if (!list || !g || !cam) return;
    const game = G();
    if (game && game.room && game.room()) return;
    if (keeperNpc) {
      const n = keeperNpc;
      list.push({ y: n.y, draw: () => { drawKeeper(g, cam, n); if (bubbleText) drawBubble(g, cam, n); } });
    }
    if (state !== 'carrying' && state !== 'handoff') {
      list.push({ y: PICK.y, draw: () => drawParcel(g, Math.round(PICK.x) - cam.x, Math.round(BOARD.y + 6) - cam.y) });
    }
    const P = player();
    if (P && (state === 'carrying' || (state === 'handoff' && bubbleT >= 1.2))) {
      const py = P.car ? (P.car.y + 8) : (P.y + 0.6);
      list.push({ y: py, draw: () => drawParcelOn(g, cam) });
    }
  }

  function targetOnScreenAndClose(target, cam, closeR) {
    const P = player();
    if (!P || !target || !cam) return false;
    const px = P.car ? P.car.x : P.x, py = P.car ? P.car.y : P.y;
    const d = Math.hypot(px - target.x, py - target.y);
    if (d >= (closeR || 90)) return false;
    const v = G() && G().view && G().view();
    const vw = v && v.vw ? v.vw : 320, vh = v && v.vh ? v.vh : 180;
    const sx = target.x - cam.x, sy = target.y - cam.y;
    return sx >= 4 && sx <= vw - 4 && sy >= 4 && sy <= vh - 4;
  }

  function arrowAnchor(P) {
    if (P.car) {
      const c = P.car;
      let head = 40;
      if (c.kind === 'jeep' || c.kind === 'truck' || c.kind === 'pickup') head = 46;
      else if (c.kind === 'van' || c.kind === 'foodtruck') head = 52;
      else if (c.kind === 'ferry' || c.boat) head = 50;
      else if (c.kind === 'monster') head = 70;
      else if (c.kind === 'buggy' || c.kind === 'car') head = 38;
      else if (c.balloon || c.fly || c.kind === 'plane' || c.kind === 'balloon') head = 58;
      return { x: c.x, y: c.y, head };
    }
    const room = G() && G().room && G().room();
    const cs = (room && room.charScale) || 1;
    return { x: P.x, y: P.y, head: Math.round(56 * cs) };
  }

  function drawGuideArrow(g, cam) {
    if (!activeStep()) return;
    if (state === 'mow_cut' && mowChip !== 'Clear the Patches' && onFarmField()) return;
    const P = player();
    const target = currentTarget();
    if (!P || !target) return;
    const room = G() && G().room && G().room();
    const closeR = room ? 40 : 90;
    if (targetOnScreenAndClose(target, cam, closeR)) return;
    const a = arrowAnchor(P);
    const bob = Math.round(Math.sin(now() / 180) * 2);
    const X = Math.round(a.x) - cam.x;
    const Y = Math.round(a.y) - cam.y - a.head + bob;
    const ang = Math.atan2(target.y - a.y, target.x - a.x);
    g.save();
    g.translate(X, Y);
    g.rotate(ang);
    g.imageSmoothingEnabled = false;
    g.lineJoin = 'miter';
    g.lineCap = 'butt';
    g.strokeStyle = '#2a1808';
    g.lineWidth = 2.6;
    g.fillStyle = '#ffd23f';
    g.beginPath();
    g.moveTo(13, 0);
    g.lineTo(-9, -10);
    g.lineTo(-4, 0);
    g.lineTo(-9, 10);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#ff9a1a';
    g.beginPath();
    g.moveTo(13, 0);
    g.lineTo(-2, -4);
    g.lineTo(-2, 4);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffe98a';
    g.beginPath();
    g.moveTo(7, 0);
    g.lineTo(-2, -2);
    g.lineTo(-2, 2);
    g.closePath();
    g.fill();
    g.restore();
  }

  /* Overlay (after the depth list): quest pin outdoors, guide arrow everywhere. */
  function draw(g, cam) {
    if (!g || !cam) return;
    const game = G();
    const inRoom = !!(game && game.room && game.room());
    if (!inRoom) {
      drawPin(g, cam);
      drawParcelOn(g, cam);
    }
  }
  function drawHud(g, cam) {
    if (!g || !cam) return;
    drawGuideArrow(g, cam);
  }


  function drawMowIcon(cv) {
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const k = Math.max(1, (cv.width / 16) | 0);
    const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * k, y * k, w * k, h * k); };
    P(2, 12, 12, 3, '#5a9a38'); P(3, 11, 10, 2, '#7cbc4a');
    P(2, 4, 4, 7, '#3f9e4d'); P(6, 7, 7, 4, '#3f9e4d'); P(11, 8, 3, 2, '#c0392b');
    P(1, 10, 4, 3, '#2a2018'); P(8, 10, 3, 3, '#2a2018');
    P(3, 5, 2, 2, '#ffd23f');
  }

  function farmRect() { return FARM; }
  function onFarmField(px, py) {
    const P = player();
    const x = px != null ? px : (P && (P.car ? P.car.x : P.x));
    const y = py != null ? py : (P && (P.car ? P.car.y : P.y));
    if (x == null) return false;
    return x >= FARM.x - 8 && x <= FARM.x + FARM.w + 8 && y >= FARM.y - 8 && y <= FARM.y + FARM.h + 8;
  }
  function tractorTarget() {
    const cars = G() && G().cars;
    let best = null, bd = 1e9;
    const cx = FARM.x + FARM.w / 2, cy = FARM.y + FARM.h + 24;
    if (cars) for (const c of cars) {
      if (c.kind !== 'tractor' || c.room) continue;
      const d = Math.hypot(c.x - cx, c.y - cy);
      if (d < bd) { bd = d; best = c; }
    }
    if (best) return { x: best.x, y: best.y };
    return { x: cx, y: cy };
  }
  function mowPercent() { return Math.round((mowSet.size / Math.max(1, MOW_CELLS)) * 100); }
  function mowKey(gx, gy) { return gx + ',' + gy; }
  function mowPatches() {
    const seen = new Set();
    const out = [];
    const unmowed = [];
    for (let gy = 0; gy < MOW_ROWS; gy++) for (let gx = 0; gx < MOW_COLS; gx++) {
      const k = mowKey(gx, gy);
      if (!mowSet.has(k)) unmowed.push([gx, gy]);
    }
    const idOf = (x, y) => y * MOW_COLS + x;
    for (const [sx, sy] of unmowed) {
      const sk = mowKey(sx, sy);
      if (seen.has(sk)) continue;
      const cells = [];
      const q = [[sx, sy]];
      seen.add(sk);
      while (q.length) {
        const [x, y] = q.pop();
        cells.push([x, y]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= MOW_COLS || ny >= MOW_ROWS) continue;
          const nk = mowKey(nx, ny);
          if (seen.has(nk) || mowSet.has(nk)) continue;
          seen.add(nk);
          q.push([nx, ny]);
        }
      }
      out.push(cells);
    }
    return out;
  }
  function nearestPatchTarget() {
    const P = player();
    if (!P) return null;
    const px = P.car ? P.car.x : P.x, py = P.car ? P.car.y : P.y;
    let best = null, bd = 1e9;
    for (const cells of mowPatches()) {
      let sx = 0, sy = 0;
      for (const [gx, gy] of cells) { sx += gx; sy += gy; }
      const n = cells.length;
      const tx = FARM.x + (sx / n + 0.5) * MOW_TW;
      const ty = FARM.y + (sy / n + 0.5) * MOW_TW;
      const d = Math.hypot(px - tx, py - ty);
      if (d < bd) { bd = d; best = { x: tx, y: ty }; }
    }
    return best;
  }
  function resetMowField(startCut) {
    mowSet = new Set();
    mowClips = [];
    mowCache = null;
    mowCacheDirty = true;
    mowChip = startCut ? 'Straight Rows' : '';
  }
  function acceptMow() {
    if (lighthouseActive()) { if (G() && G().banner) G().banner('Finish or cancel your current mission first', ''); return; }
    closeBoard();
    state = 'mow_tractor';
    lastRoomId = (G() && G().room && G().room() && G().room().id) || null;
    resetMowField(false);
    mowChip = '';
    showObjective();
    if (G() && G().banner) G().banner(OBJ_MOW_TRACTOR, 'Mission accepted');
  }
  function startMowCut() {
    if (state !== 'mow_tractor' && state !== 'mow_cut') return;
    if (state !== 'mow_cut') {
      state = 'mow_cut';
      if (!mowChip) mowChip = 'Straight Rows';
      showObjective();
    }
  }
  function refreshMowHints() {
    if (!mowing()) { mowChip = ''; return; }
    if (state === 'mow_tractor') { mowChip = ''; return; }
    const pct = mowPercent();
    const patches = mowPatches();
    if (pct >= 95 || mowSet.size >= MOW_CELLS) { finishMow(); return; }
    if (pct >= 85 || (patches.length <= 3 && pct >= 70)) mowChip = 'Clear the Patches';
    else if (pct >= 35) mowChip = 'Follow the Route';
    else mowChip = 'Straight Rows';
  }
  function finishMow() {
    if (state !== 'mow_cut') return;
    state = 'idle';
    mowDoneOnce = true;
    try { localStorage.setItem(MOW_KEY, 'done'); } catch (e) {}
    try { localStorage.setItem('e2w2d-farm-mowed', '1'); } catch (e) {}
    mowChip = '';
    const obj = document.getElementById('dlv-obj');
    if (obj) obj.classList.remove('on');
    const chip = document.getElementById('dlv-chip');
    if (chip) chip.classList.remove('on');
    if (G() && G().grantItem) G().grantItem('haybale');
    if (G() && G().banner) G().banner('Field mowed!', 'E2 Farm', 3400);
  }
  function mowFill(frac) {
    const n = Math.max(0, Math.min(MOW_CELLS, Math.round(MOW_CELLS * (frac || 0))));
    mowSet = new Set();
    for (let i = 0; i < n; i++) {
      const gy = (i / MOW_COLS) | 0, gx = i % MOW_COLS;
      mowSet.add(mowKey(gx, gy));
    }
    mowCacheDirty = true;
    if (n > 0 && state === 'mow_tractor') startMowCut();
  }
  function mowTick(P, c) {
    if (!mowing() || !P || !c) return;
    if (state === 'mow_tractor' && c.kind === 'tractor') startMowCut();
    if (state !== 'mow_cut') return;
    const x = c.x, y = c.y;
    if (x < FARM.x - 18 || x > FARM.x + FARM.w + 18 || y < FARM.y - 16 || y > FARM.y + FARM.h + 16) return;
    let added = 0;
    for (let gx = Math.max(0, ((x - 16 - FARM.x) / MOW_TW) | 0); gx <= Math.min(MOW_COLS - 1, ((x + 16 - FARM.x) / MOW_TW) | 0); gx++)
      for (let gy = Math.max(0, ((y - 12 - FARM.y) / MOW_TW) | 0); gy <= Math.min(MOW_ROWS - 1, ((y + 12 - FARM.y) / MOW_TW) | 0); gy++) {
        const k = mowKey(gx, gy);
        if (mowSet.has(k)) continue;
        mowSet.add(k);
        added++;
        const cx = FARM.x + gx * MOW_TW + 5, cy = FARM.y + gy * MOW_TW + 4;
        for (let i = 0; i < 3; i++) {
          mowClips.push({ x: cx + (Math.random() * 6 - 3), y: cy, vx: Math.random() * 0.8 - 0.4, vy: -0.6 - Math.random() * 0.6, life: 0.45 + Math.random() * 0.25 });
        }
      }
    if (added) {
      mowCacheDirty = true;
      refreshMowHints();
      updateBar();
    }
  }
  function paintMowCache() {
    if (mowCache && !mowCacheDirty) return mowCache;
    if (!mowCache) {
      mowCache = document.createElement('canvas');
      mowCache.width = FARM.w;
      mowCache.height = FARM.h;
    }
    const g = mowCache.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, FARM.w, FARM.h);
    for (let gy = 0; gy < MOW_ROWS; gy++) for (let gx = 0; gx < MOW_COLS; gx++) {
      const x = gx * MOW_TW, y = gy * MOW_TW;
      if (mowSet.has(mowKey(gx, gy))) {
        const light = (gy & 1) === 0;
        g.fillStyle = light ? '#8ecf55' : '#5fa03a';
        g.fillRect(x, y, MOW_TW, MOW_TW);
        g.fillStyle = light ? 'rgba(210,240,150,.55)' : 'rgba(40,80,20,.28)';
        g.fillRect(x, y + MOW_TW - 2, MOW_TW, 1);
        if (((gx * 7 + gy * 3) & 7) === 0) {
          g.fillStyle = light ? '#c6e68a' : '#4e8a30';
          g.fillRect(x + 3, y + 2, 1, 1);
        }
      } else {
        g.fillStyle = '#3f8a2c';
        g.fillRect(x, y, MOW_TW, MOW_TW);
        const h = 2 + ((gx * 13 + gy * 7) & 3);
        g.fillStyle = '#2f6a20';
        g.fillRect(x + 2, y + MOW_TW - h, 1, h);
        g.fillStyle = '#5ab33a';
        g.fillRect(x + 5, y + MOW_TW - h - 1, 1, h + 1);
        g.fillStyle = '#2a5c1c';
        g.fillRect(x + 7, y + MOW_TW - h + 1, 1, h - 1);
      }
    }
    mowCacheDirty = false;
    return mowCache;
  }
  function drawMowRoute(g, cam) {
    if (mowChip !== 'Follow the Route') return;
    const X = FARM.x - cam.x, Y = FARM.y - cam.y;
    g.save();
    g.strokeStyle = 'rgba(255,255,255,.9)';
    g.fillStyle = 'rgba(80,160,255,.9)';
    g.lineWidth = 1.6;
    g.setLineDash([4, 4]);
    g.beginPath();
    let started = false, last = null;
    for (let gy = 0; gy < MOW_ROWS; gy++) {
      const rtl = !!(gy & 1);
      for (let i = 0; i < MOW_COLS; i++) {
        const gx = rtl ? (MOW_COLS - 1 - i) : i;
        if (mowSet.has(mowKey(gx, gy))) continue;
        const px = X + gx * MOW_TW + MOW_TW / 2;
        const py = Y + gy * MOW_TW + MOW_TW / 2;
        if (!started) { g.moveTo(px, py); started = true; }
        else g.lineTo(px, py);
        last = { px, py, rtl };
      }
    }
    if (started) g.stroke();
    g.setLineDash([]);
    if (last) {
      const dir = last.rtl ? -1 : 1;
      g.beginPath();
      g.moveTo(last.px + dir * 5, last.py);
      g.lineTo(last.px - dir * 2, last.py - 4);
      g.lineTo(last.px - dir * 2, last.py + 4);
      g.closePath();
      g.fill();
    }
    g.restore();
  }
  function drawMowPatches(g, cam) {
    if (mowChip !== 'Clear the Patches') return;
    const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now() / 180));
    g.save();
    for (const cells of mowPatches()) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [gx, gy] of cells) {
        x0 = Math.min(x0, gx); y0 = Math.min(y0, gy);
        x1 = Math.max(x1, gx); y1 = Math.max(y1, gy);
      }
      const X = FARM.x + x0 * MOW_TW - cam.x - 1;
      const Y = FARM.y + y0 * MOW_TW - cam.y - 1;
      const W = (x1 - x0 + 1) * MOW_TW + 2;
      const H = (y1 - y0 + 1) * MOW_TW + 2;
      g.strokeStyle = 'rgba(255,210,63,' + pulse.toFixed(2) + ')';
      g.lineWidth = 2;
      g.strokeRect(X, Y, W, H);
      /* sparkles */
      g.fillStyle = 'rgba(255,233,138,' + pulse.toFixed(2) + ')';
      g.fillRect(X + W / 2 - 1, Y - 6, 2, 4);
      g.fillRect(X + W / 2 - 4, Y - 4, 2, 2);
      g.fillRect(X + W / 2 + 2, Y - 4, 2, 2);
    }
    g.restore();
  }
  function drawMow(g, cam) {
    if (!g || !cam) return false;
    if (!mowing() && !(mowSet.size && mowDoneOnce && state === 'idle')) return false;
    /* After cancel, mowSet is cleared. After a finish, keep stripes until the next accept or a short while — we clear on next accept only; hide when idle after finish? Keep visible while any cells remain and we just finished, but cancel clears. When idle after finish, still show stripes (mowSet full). When idle without a just-finished field (fresh load), mowSet is empty. Good. */
    if (!mowing() && !mowSet.size) return false;
    const cv = paintMowCache();
    g.imageSmoothingEnabled = false;
    g.drawImage(cv, Math.round(FARM.x - cam.x), Math.round(FARM.y - cam.y));
    if (mowing()) {
      drawMowRoute(g, cam);
      drawMowPatches(g, cam);
      if (mowClips.length) {
        const next = [];
        for (const c of mowClips) {
          c.life -= 0.032;
          if (c.life <= 0) continue;
          c.x += c.vx; c.y += c.vy; c.vy += 0.05;
          g.globalAlpha = Math.max(0, c.life / 0.5);
          g.fillStyle = '#c6e68a';
          g.fillRect(Math.round(c.x - cam.x), Math.round(c.y - cam.y), 2, 2);
          next.push(c);
        }
        g.globalAlpha = 1;
        mowClips = next;
      }
    }
    return true;
  }

  function cancelOpen() {
    const el = document.getElementById('dlv-cancel');
    return !!(el && el.classList.contains('open'));
  }
  function openCancel() {
    if (!missionBusy()) return;
    ensureUI();
    closeMissions();
    document.getElementById('dlv-cancel').classList.add('open');
    armGuard(400);
  }
  function closeCancel() {
    const el = document.getElementById('dlv-cancel');
    if (el) el.classList.remove('open');
  }
  function confirmCancel() {
    closeCancel();
    cancelMission();
  }
  function cancelMission() {
    const was = state;
    closeCancel();
    closeBoard();
    mowSet = new Set();
    mowClips = [];
    mowCache = null;
    mowCacheDirty = true;
    mowChip = '';
    const chip = document.getElementById('dlv-chip');
    if (chip) chip.classList.remove('on');
    const obj = document.getElementById('dlv-obj');
    if (obj) obj.classList.remove('on');
    state = 'idle';
    refreshPickupSpot();
    if (G() && G().banner) G().banner('Mission cancelled', '');
    return was;
  }

  function closeAll() { closeBoard(); closeDone(); closeCancel(); }

  function goto(which) {
    const game = G(); if (!game) return;
    if (which === 'farm') {
      const tr = tractorTarget();
      const x = tr ? tr.x + 28 : (FARM.x + FARM.w / 2);
      const y = tr ? tr.y + 8 : (FARM.y + FARM.h + 28);
      if (game.go) game.go(x, y);
      const P = game.P;
      if (P) { P.dir = 1; P.car = null; P.ride = null; P.mount = null; P.train = false; }
      return;
    }
    if (which === 'missions') {
      if (game.enter) game.enter('welcome');
      const floorY = 755 * 768 / 1672;
      const x = WELCOME_BOARD.x + (WELCOME_BOARD.w / 2);
      if (game.go) game.go(x, floorY);
      const P = game.P;
      if (P) {
        P.dir = 3;
        P.car = null; P.ride = null; P.mount = null; P.train = false;
      }
      return;
    }
    const t = (which === 'keeper' || which === 'lighthouse')
      ? { x: KEEPER.x + 22, y: KEEPER.y + 2 }
      : { x: PICK.x + 18, y: PICK.y + 4 };
    let x = t.x, y = t.y;
    if (game.freeSpot) {
      const p = game.freeSpot(t.x, t.y);
      if (p) { x = p[0]; y = p[1]; }
    }
    if (game.go) game.go(x, y);
    const P = game.P; if (P) {
      P.dir = (which === 'keeper' || which === 'lighthouse') ? 1 : 1;
      P.car = null; P.ride = null; P.mount = null; P.train = false;
    }
  }

  function boot() {
    loadState();
    ensureUI();
    spawnKeeper();
    const game = G();
    if (game && game.spots) {
      const spots = game.spots();
      const has = (snd) => spots && spots.some(s => s.snd === snd);
      if (spots && !has('delivery_pickup') && !has('delivery_board')) {
        spots.push({
          x: PICK.x, y: PICK.y, r: 44,
          label: 'Look at', what: 'the parcel crate',
          name: 'me', lines: [HINT], li: 0,
          snd: 'delivery_pickup', room: null
        });
      }
      if (spots && !has('delivery_keeper')) {
        spots.push({
          x: KEEPER.x, y: KEEPER.y, r: 40,
          label: 'Talk to', what: 'the Lighthouse Keeper',
          name: 'Lighthouse Keeper',
          lines: ['Need a parcel? Accept the run at the Mission Board in the Welcome Center, then pick it up at West Dock.'],
          li: 0, snd: 'delivery_keeper', room: null, meet: 'keeper'
        });
      }
    }
  }

  /* Public */
  loadState();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureUI);
  else ensureUI();

  return {
    boot, spawn: spawnKeeper, update, draw, interact,
    openBoard, closeBoard, accept, closeDone, wearCap,
    capUnlocked, carrying, state: () => state, goto, pickUp, showHint,
    close: closeAll, boardOpen, panelOpen: () => boardOpen() || cancelOpen() || !!(document.getElementById('dlv-done') && document.getElementById('dlv-done').classList.contains('open')),
    collect, draw, drawHud, drawMow, mowTick, mowing, cancelMission, openCancel, confirmCancel,
    boardSprite,
    BOARD, PICK, WELCOME_BOARD, DROP, KEEPER, FARM, MISSION_CATALOG, HINT,
    /* test helpers */
    _handoff: beginHandoff,
    _setState: (s) => {
      state = s;
      if (s === 'pickup' || s === 'carrying' || s === 'mow_tractor' || s === 'mow_cut') {
        lastRoomId = (G() && G().room && G().room() && G().room().id) || null;
        if (s === 'mow_tractor' || s === 'mow_cut') resetMowField(s === 'mow_cut');
        showObjective();
      }
      refreshPickupSpot();
    },
    _mowFill: (frac) => { mowFill(frac); refreshMowHints(); updateBar(); },
    _startMowCut: startMowCut
  };
})();

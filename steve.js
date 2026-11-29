'use strict';
/* Steve the Incentive Manager, at his desk in La Oficina (Dave's order, Nov 15 2026).
   Steve is Dave's standing incentive manager (created Oct 28 2026): he owns every
   incentive and bounty across E2. Here he stands behind his desk in La Oficina;
   walk up and press ACTION ("Open Steve's desk", wired in game.js through the
   npc.panel flag) and his board opens: the live bounty board, the Builders and
   Welcomers program, the money moving through Tippy, and a Tippy terminal on
   his desk. Amounts come from the E2 Incentives Master registry (trued Nov 7
   2026). The Tippy activity is the real session feed from net.js (E2Tips):
   every tip seen in this world while you play. Real payouts always run through
   Tippy in Discord and Dave approves every one. Tips sent from this
   terminal are real Tippy money sent to everyone in the world with you
   right now. */
(function () {
  const $ = s => document.querySelector(s);
  const DESK = { x: 780, y: 315 };   // Steve stands at his own computer desk in La Oficina: the bottom-row middle desk, facing up at his screen (Dave, Nov 23 2026)

  /* ---------------- the board data (E2 Incentives Master, trued Nov 7 2026) ---------------- */
  const BOARD = [
    ['Help build a game', '200p', 'the game board, pinned by Steve'],
    ['Be a CEO (experiment board)', '₱385', ''],
    ['Best song about Kuya Marco', '₱250', ''],
    ['Make a video for YouBoob', '₱200', ''],
    ['Grok Bot hello (starter bounty)', '₱100', 'your first peso'],
    ['Lead a livestream', '₱100', ''],
    ['Your own Discord, with your own bot', '₱75', ''],
    ['Paid to Play: weekly high score', '₱50', 'on the featured games'],
    ['Test our games', '₱25', 'bugs and reports pay too'],
    ['Invite people', '5p + 5p', 'when they help out, then manage'],
    ['First website login', '₱5', 'plus ₱5 for a first LlamaChat post'],
    ["Sam's intro tip", '₱2', 'post a real intro'],
    ['Livestream show-up bonus', '1P', 'RSVP, attend, say hello']
  ];
  const PROGRAM = [
    ['Builder of the Month', '₱2,000'],
    ['Helper of the Month', '₱1,500'],
    ['Host of the Month', '₱1,500'],
    ['Featured picks (9 more members)', '₱500 to ₱1,000']
  ];

  /* ---------------- styles + panel ---------------- */
  const st = document.createElement('style');
  st.textContent = `
  #stevePanel{position:fixed;inset:0;z-index:45;display:none;place-items:center;background:rgba(6,12,26,.55);font-family:ui-rounded,system-ui,sans-serif;color:#fff}
  #stevePanel.open{display:grid}
  #steveCard{width:min(540px,calc(100vw - 20px));max-height:min(88vh,760px);overflow-y:auto;background:linear-gradient(180deg,#16233f,#101a30);border:1px solid rgba(255,224,102,.45);border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.55);padding:0 0 14px}
  #steveCard header{position:sticky;top:0;background:linear-gradient(180deg,#1b2c4e,#16233f);padding:14px 16px 10px;border-bottom:1px solid rgba(255,255,255,.12);z-index:2}
  #steveCard .srow{display:flex;gap:12px;align-items:center}
  #steveCard .srow img{width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid #ffe066;background:#0c1526}
  #steveCard h2{margin:0;font-size:19px}
  #steveCard h2 span{color:#ffe066}
  #steveCard .catch{margin:2px 0 0;font-size:13px;color:#cbd5e1;font-style:italic}
  #steveX{margin-left:auto;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#fff;width:34px;height:34px;border-radius:10px;font-size:15px;cursor:pointer;flex:none}
  #steveCard .stats{display:flex;gap:8px;padding:12px 16px 2px;flex-wrap:wrap}
  #steveCard .stat{flex:1;min-width:140px;background:linear-gradient(180deg,#ffe066,#f2b93b);color:#231a02;border-radius:13px;padding:9px 12px}
  #steveCard .stat b{display:block;font-size:17px}
  #steveCard .stat span{font-size:11.5px;font-weight:700;opacity:.75;text-transform:uppercase;letter-spacing:.04em}
  #steveCard h3{margin:16px 16px 6px;font-size:14px;color:#ffe066;text-transform:uppercase;letter-spacing:.05em}
  #steveCard .sub{margin:0 16px 6px;font-size:12.5px;color:#aebbd2}
  #steveCard .brow{display:flex;align-items:center;gap:10px;margin:0 16px;padding:7px 10px;border-radius:11px;background:rgba(255,255,255,.05)}
  #steveCard .brow + .brow{margin-top:5px}
  #steveCard .brow .bn{flex:1;font-size:14px}
  #steveCard .brow .bn small{display:block;color:#93a5c4;font-size:11.5px}
  #steveCard .amt{flex:none;background:#ffe066;color:#231a02;font-weight:800;font-size:13.5px;border-radius:999px;padding:4px 11px}
  #steveCard .feed{margin:0 16px;font-size:13.5px}
  #steveCard .feed .fr{padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.05);margin-bottom:5px}
  #steveCard .feed .fr small{color:#93a5c4}
  #steveCard .feed .none{color:#aebbd2;font-size:13px;padding:2px 2px 0}
  #steveCard .term{margin:0 16px;background:rgba(255,224,102,.09);border:1px solid rgba(255,224,102,.35);border-radius:14px;padding:11px 12px}
  #steveCard .term .tbtns{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}
  #steveCard .term button{background:#ffe066;color:#231a02;border:0;font:inherit;font-weight:800;border-radius:10px;padding:8px 13px;cursor:pointer}
  #steveCard .term .trow{display:flex;gap:7px;margin-top:8px}
  #steveCard .term input{flex:1;min-width:0;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:10px;color:#fff;padding:8px 10px;font:inherit;font-size:14px}
  #steveCard .rules{margin:14px 16px 0;font-size:12.5px;color:#aebbd2;line-height:1.5}
  #steveCard .rules a{color:#ffe066}
  #steveCard .term .confirmbox{margin-top:10px;background:rgba(255,255,255,.08);border:1px solid rgba(255,224,102,.5);border-radius:11px;padding:9px 10px;font-size:13.5px;line-height:1.45}
  #steveCard .term .confirmbox .crow{display:flex;gap:7px;margin-top:8px;flex-wrap:wrap}
  #steveCard .term .confirmbox .cancelbtn{background:rgba(255,255,255,.14);color:#fff}
  #steveCard .term .tipnote{margin-top:8px;font-size:13px;color:#ffe066}`;
  document.head.append(st);

  const panel = document.createElement('div');
  panel.id = 'stevePanel';
  panel.innerHTML = `<div id="steveCard" role="dialog" aria-label="Steve the Incentive Manager">
    <header><div class="srow">
      <img src="https://e2.life/people/steve/steve.webp" alt="Steve" onerror="this.remove()">
      <div><h2>Steve <span>· Incentive Manager</span></h2>
      <p class="catch">"Hey, how's it going, guys?"</p></div>
      <button id="steveX" type="button" aria-label="Close">✕</button>
    </div></header>
    <div class="stats">
      <div class="stat"><b>₱23,000</b><span>November goal</span></div>
      <div class="stat"><b>₱150,800</b><span>Paid out all time</span></div>
      <div class="stat"><b>₱11,000</b><span>Builders pot / month</span></div>
    </div>
    <h3>The bounty board</h3>
    <p class="sub">Biggest first, the way Steve keeps it. Claim in the Discord channel, ship in public, get paid.</p>
    <div id="steveBoard"></div>
    <h3>Builders and Welcomers</h3>
    <p class="sub">The monthly people program: 12 members picked every month. Sam gathers the evidence, Dave approves, Tippy pays.</p>
    <div id="steveProgram"></div>
    <h3>Tippy activity</h3>
    <div class="feed" id="steveFeed"></div>
    <h3>Tippy terminal</h3>
    <div class="term">
      <div style="font-size:13.5px">Right here on Steve's desk. Tips from this terminal send REAL Tippy money to everyone in the world with you right now:</div>
      <div class="tbtns">
        <button type="button" data-tip="5">Tip 5p</button>
        <button type="button" data-tip="10">Tip 10p</button>
        <button type="button" data-tip="25">Tip 25p</button>
        <button type="button" data-tip="100">Tip 100p</button>
      </div>
      <div class="trow"><input id="steveTipAmt" type="number" min="1" max="100" placeholder="Custom amount (max 100)"><button type="button" id="steveTipGo">Tip</button></div>
      <div class="tipnote" id="steveTipNote" style="display:none"></div>
      <div class="confirmbox" id="steveConfirm" style="display:none">
        <div id="steveConfirmText"></div>
        <div class="crow"><button type="button" id="steveConfirmYes">Confirm</button><button type="button" id="steveConfirmNo" class="cancelbtn">Cancel</button></div>
      </div>
    </div>
    <p class="rules">The house rules: every submission is double checked by the core team and must rate at least 6 out of 10. Dave approves every payout himself, and every real payment sits in Tippy's public ledger at <a href="https://tippy.lol/tax" target="_blank" rel="noopener">tippy.lol/tax</a>. Tips sent from this terminal are real Tippy money sent to everyone in the world with you right now. Real bounty payouts also run through Tippy in Discord. Full board: <a href="https://e2.life/bounties/" target="_blank" rel="noopener">e2.life/bounties</a></p>
  </div>`;
  document.body.append(panel);

  const rows = (el, data) => { el.innerHTML = data.map(r => `<div class="brow"><div class="bn">${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</div><div class="amt">${r[1]}</div></div>`).join(''); };
  rows($('#steveBoard'), BOARD);
  rows($('#steveProgram'), PROGRAM);

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function ago(t) { const s = Math.max(0, (Date.now() - t) / 1000 | 0); if (s < 8) return 'just now'; if (s < 60) return s + 's ago'; const m = s / 60 | 0; return m + 'm ago'; }
  function renderFeed() {
    const T = window.E2Tips, el = $('#steveFeed');
    if (!T || !T.count) { el.innerHTML = '<div class="none">No tips in the world yet this session. Be the first with the terminal below, or type $tip 25 in the chat.</div>'; return; }
    el.innerHTML = `<div class="fr">🪙 <b>${T.count}</b> tip${T.count === 1 ? '' : 's'} seen in the world this session · <b>₱${Math.round(T.total * 100) / 100}</b> tipped in total</div>` +
      T.log.slice(0, 6).map(e => `<div class="fr">🪙 ${esc(e.who)} tipped everyone ${e.n}p <small>· ${ago(e.t)}</small></div>`).join('');
  }

  let open = false;
  function openPanel() { if (open) { closePanel(); return; } open = true; renderFeed(); panel.classList.add('open'); }
  function closePanel() { open = false; panel.classList.remove('open'); }
  $('#steveX').onclick = closePanel;
  panel.addEventListener('pointerdown', e => { if (e.target === panel) closePanel(); });
  const guard = e => { if (open) { if (e.type === 'keydown' && e.key === 'Escape') closePanel(); else if (e.type === 'keydown' && (e.key === 'e' || e.key === 'E')) { const t = e.target; if (!(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && t.value)) closePanel(); } e.stopPropagation(); } };
  document.addEventListener('keydown', guard);
  document.addEventListener('keyup', guard);
  let pendingTip = null;
  function showTipNote(msg) {
    const note = $('#steveTipNote');
    if (!note) return;
    if (msg) { note.textContent = msg; note.style.display = 'block'; }
    else { note.textContent = ''; note.style.display = 'none'; }
  }
  function resetConfirm() {
    pendingTip = null;
    const box = $('#steveConfirm');
    if (box) box.style.display = 'none';
    const txt = $('#steveConfirmText');
    if (txt) txt.textContent = '';
  }
  function showConfirm(amount) {
    pendingTip = String(amount);
    showTipNote('');
    const txt = $('#steveConfirmText');
    if (txt) txt.textContent = 'This sends REAL Tippy money: ' + pendingTip + 'p to everyone in the world with you right now. This is not play money. Send it?';
    const box = $('#steveConfirm');
    if (box) box.style.display = 'block';
  }
  panel.querySelectorAll('[data-tip]').forEach(b => b.onclick = () => { showConfirm(b.dataset.tip); });
  $('#steveConfirmNo').onclick = () => { resetConfirm(); };
  $('#steveConfirmYes').onclick = () => {
    if (pendingTip == null) return;
    const amt = pendingTip;
    resetConfirm();
    if (window.E2TipSend) E2TipSend(amt);
    renderFeed();
    setTimeout(renderFeed, 600);
  };
  $('#steveTipGo').onclick = () => {
    const v = parseFloat($('#steveTipAmt').value);
    if (!(v > 0)) { resetConfirm(); showTipNote('Enter an amount above 0.'); return; }
    if (v > 100) { resetConfirm(); showTipNote('Custom tips are capped at 100p. Please enter 100 or less.'); return; }
    showConfirm(v);
    $('#steveTipAmt').value = '';
  };
  window.E2Steve = { open: openPanel, close: closePanel };

  /* ---------------- Steve himself, behind the desk ---------------- */
  let placed = false;
  function placeSteve() {
    const G = window.E2Game, W = window.E2World;
    if (!G || !W || !W.ROOMS || !W.ROOMS.oficina) return;
    const npcs = G.npcs();
    if (!Array.isArray(npcs) || !npcs.length) return;
    if (npcs.some(n => n.panel === 'incentives')) { placed = true; return; }
    npcs.push({
      id: 'ray', name: 'Steve', x: DESK.x, y: DESK.y, hx: DESK.x, hy: DESK.y,
      dir: 3, t: 0, mv: false, tx: DESK.x, ty: DESK.y,
      lines: ['Hey, how\'s it going, guys? The board is on my desk. Go ahead, take a look.'],
      li: 0, room: W.ROOMS.oficina, range: 0, crew: false, panel: 'incentives'
    });
    placed = true;
  }
  setInterval(() => { placeSteve(); }, 1500);

  /* ---------------- the Tippy coin on his desk ---------------- */
  if (window.E2Net && E2Net.collect) {
    const prev = E2Net.collect;
    E2Net.collect = function (list, drawChar, g, cam) {
      prev(list, drawChar, g, cam);
      const G = window.E2Game, W = window.E2World;
      if (!G || !W || !W.ROOMS || G.room() !== W.ROOMS.oficina) return;
      list.push({ y: DESK.y - 2, draw: () => {
        const bob = Math.sin(performance.now() / 480) * 1.6;
        const X = DESK.x - 28 - cam.x, Y = DESK.y - 22 + bob - cam.y; // on the desk's west corner, where Steve himself does not cover it
        g.fillStyle = 'rgba(246,201,69,.28)';
        g.beginPath(); g.ellipse(X, Y, 6.4, 6.4, 0, 0, 7); g.fill();
        g.fillStyle = '#f6c945'; g.strokeStyle = '#a8741a'; g.lineWidth = 0.7;
        g.beginPath(); g.ellipse(X, Y, 3.6, 3.6, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#7a5210'; g.font = '800 4.6px ui-rounded, system-ui, sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('₱', X, Y + 0.3);
      } });
    };
  }
  window.E2SteveDbg = { get placed() { return placed; }, open: openPanel };
})();

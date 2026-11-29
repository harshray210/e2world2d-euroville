'use strict';
if (!CanvasRenderingContext2D.prototype.roundRect) { CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); return this; }; }
/* E2 World 2D, net layer: multiplayer, island chat and Tippy, added on top of
   Claude's 2D game without changing how the game itself plays.
   It speaks the main (3D) game's exact language: MQTT presence on
   e2world/v1/main/p/<id> over the same three public brokers, same payload
   fields (c, x, y, r, s, nm, say, tp, w), so 2D and 3D players share one
   island and see each other. Coordinates convert between this game's world
   pixels (art px x 2) and the main game's units (art px x 0.875):
   U = worldPx * 0.4375. game.js calls E2Net.collect(list, drawChar, g, cam)
   once per frame so remote players render with the game's own sprites,
   sorted into the world like everyone else. */
(function () {
  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clean = t => String(t || '').replace(/[\u0000-\u001f\u007f-\u009f<>]/g, '').trim().slice(0, 16);
  const cleanMsg = t => String(t || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').trim().slice(0, 80);
  const NAMES = { dave: 'Dave', harsh: 'Harsh', sam: 'Sam', sally: 'Sally', dinesh: 'Dinesh', chadwick: 'Chadwick', marty: 'Marty', jen: 'Jen', jah: 'Jah', ray: 'Ray', mike: 'Mike', henri: 'Henri', glove: 'Glove', jishal: 'Jishal' };
  const CAST = Object.keys(NAMES);
  const U2PX = 1 / 0.4375, PX2U = 0.4375;
  const DIR_YAW = [Math.PI, -Math.PI / 2, Math.PI / 2, 0];   // dir 0 down, 1 left, 2 right, 3 up -> main-game yaw
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081'];
  const TOPIC = 'e2world/v1/main/p/';
  const Q = new URLSearchParams(location.search);

  /* ---------------- styles + DOM (chat button, panel, toast, touch chat) ---------------- */
  const st = document.createElement('style');
  st.textContent = `
  #bChatNet{position:relative;font-size:19px;line-height:1}
  #bChatNet .bdg{position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;border-radius:999px;background:#e0302f;color:#fff;font:800 10.5px ui-rounded,system-ui,sans-serif;display:none;place-items:center;padding:0 4px}
  #bChatNet .bdg.on{display:grid}
  #netToast{position:fixed;top:60px;left:50%;transform:translateX(-50%) translateY(-8px);z-index:40;background:rgba(10,20,40,.93);border:1px solid rgba(255,255,255,.18);color:#fff;font:600 14.5px ui-rounded,system-ui,sans-serif;padding:9px 16px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;max-width:min(560px,92vw);text-align:center}
  #netToast.show{opacity:1;transform:translateX(-50%) translateY(0)}
  #chatPanelNet{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom,0px));width:min(560px,calc(100vw - 16px));max-height:min(380px,54vh);z-index:39;background:rgba(38,50,74,.97);border:1px solid rgba(255,255,255,.16);border-radius:30px;display:none;flex-direction:column;overflow:hidden;backdrop-filter:blur(10px);box-shadow:0 18px 50px rgba(0,0,0,.45);font-family:ui-rounded,system-ui,sans-serif;color:#fff}
  #chatPanelNet.open{display:flex}
  #chatPanelNet header{display:flex;align-items:center;justify-content:space-between;padding:8px 14px;border-bottom:1px solid rgba(255,255,255,.14)}
  #chatPanelNet header b{font-size:16px}
  #chatPanelNet header b span{color:#f2b93b}
  #chatPanelNet header button{background:none;border:none;color:#fff;font-size:16px;cursor:pointer;padding:2px 6px}
  #chatLogNet{flex:0 1 auto;overflow-y:auto;padding:6px 12px;display:flex;flex-direction:column;gap:8px;min-height:0;max-height:26vh}
  #chatLogNet:empty{display:none}
  #chatLogNet .cm{max-width:88%;padding:9px 13px;border-radius:18px;background:rgba(255,255,255,.09);font-size:15.5px;line-height:1.4;align-self:flex-start;overflow-wrap:anywhere}
  #chatLogNet .cm .who{display:block;width:auto;padding:0;border:none;border-radius:0;background:none;cursor:default;transform:none;font-size:12.5px;font-weight:800;color:#f2b93b;margin-bottom:1px}
  #chatLogNet .cm.me{align-self:flex-end;background:#2f6fe0}
  #chatLogNet .cm.me .who{color:#bfdbfe}
  #chatLogNet .cm.sys{align-self:center;background:none;color:#cbd5e1;font-size:12.5px;text-align:center;padding:2px 6px}
  #chatFormNet{display:flex;gap:10px;margin:8px;padding:6px;background:#46536b;border-radius:999px;align-items:center}
  #chatInNet{flex:1;background:rgba(255,255,255,.13);border:none;border-radius:999px;color:#fff;padding:11px 18px;font:inherit;font-size:17px;min-width:0;outline:none}
  #chatInNet::placeholder{color:rgba(255,255,255,.55)}
  #chatFormNet button{background:#f7ce46;border:none;color:#23283b;font:inherit;font-weight:900;letter-spacing:.05em;border-radius:999px;padding:11px 22px;font-size:16.5px;cursor:pointer}
  #bChatNet svg{width:25px;height:25px;display:block}
  #bPeopleNet{position:relative}
  #bPeopleNet svg{width:22px;height:22px;display:block}
  #bPeopleNet b{position:absolute;right:-6px;top:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#f6c945;color:#231a02;font:700 12px/17px ui-rounded,system-ui,sans-serif;text-align:center;border:2px solid #10182c;box-sizing:border-box}
  #peoplePanelNet{position:fixed;top:64px;right:10px;width:min(300px,calc(100vw - 20px));z-index:39;background:rgba(15,25,46,.95);border:1px solid rgba(255,255,255,.16);border-radius:18px;display:none;flex-direction:column;overflow:hidden;backdrop-filter:blur(10px);box-shadow:0 18px 50px rgba(0,0,0,.45);font-family:ui-rounded,system-ui,sans-serif;color:#fff}
  #peoplePanelNet.open{display:flex}
  #peoplePanelNet header{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.14)}
  #peoplePanelNet header b{font-size:14.5px}
  #peoplePanelNet header button{background:none;border:none;color:#fff;font-size:16px;cursor:pointer;padding:2px 6px}
  #peopleListNet{padding:8px 10px;display:flex;flex-direction:column;gap:5px;max-height:46vh;overflow-y:auto}
  #peopleListNet .pr{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:11px;background:rgba(255,255,255,.07);font-size:14px}
  #peopleListNet .pr.me{background:#2f6fe0}
  #peopleListNet .pr .pw{color:#aebbd2;font-size:12px;text-align:right}
  #peopleListNet .pr.me .pw{color:#bfdbfe}
  #peopleListNet .pr.go{cursor:pointer}
  #peopleListNet .pr.go:hover{background:rgba(246,201,69,.18)}
  #peopleListNet .pr .pg{color:#f6c945;font-size:11px;font-weight:800;white-space:nowrap}
  #peopleHintNet{padding:7px 14px 9px;color:#8fa3c4;font-size:11.5px;border-bottom:1px solid rgba(255,255,255,.08)}`;
  document.head.append(st);

  const CHAT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.4c4.9 0 8.6 3.2 8.6 7.2s-3.7 7.2-8.6 7.2c-1 0-1.9-.1-2.8-.4C8 18.9 5.8 20.2 4.2 20.5c.9-1.3 1.5-2.7 1.6-4.1C4.3 15 3.4 12.9 3.4 10.6c0-4 3.7-7.2 8.6-7.2z"/></svg>';
  const PEOPLE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 13.6c2.9.1 5 2 5 4.9"/></svg>';
  const hudR = $('#hudR');
  const chatBtn = document.createElement('button');
  chatBtn.id = 'bChatNet'; chatBtn.className = 'ib pill'; chatBtn.type = 'button';
  chatBtn.setAttribute('aria-label', 'Chat'); chatBtn.title = 'Island chat (T)';
  chatBtn.innerHTML = CHAT_SVG + '<span class="bdg" id="chatBdgNet">0</span>';
  if (hudR) hudR.insertBefore(chatBtn, hudR.firstChild);
  const peopleBtn = document.createElement('button');
  peopleBtn.id = 'bPeopleNet'; peopleBtn.className = 'ib pill'; peopleBtn.type = 'button';
  peopleBtn.setAttribute('aria-label', "Who's playing"); peopleBtn.title = "Just you right now (P)";
  peopleBtn.innerHTML = PEOPLE_SVG + '<b id="peopleNNet">1</b>';
  if (hudR) hudR.insertBefore(peopleBtn, chatBtn.nextSibling);
  const toastEl = document.createElement('div'); toastEl.id = 'netToast'; document.body.append(toastEl);
  const panel = document.createElement('section');
  panel.id = 'chatPanelNet'; panel.setAttribute('aria-label', 'Island chat');
  panel.innerHTML = '<header><b>Island chat · <span id="chatNNet">1 here</span></b><button id="chatXNet" type="button" aria-label="Close chat">✕</button></header><div id="chatLogNet"></div><form id="chatFormNet"><input id="chatInNet" maxlength="80" placeholder="Say something... (Enter to send)" autocomplete="off"><button type="submit">SAY</button></form>';
  document.body.append(panel);
  const peoplePanel = document.createElement('section');
  peoplePanel.id = 'peoplePanelNet'; peoplePanel.setAttribute('aria-label', "Who's playing");
  peoplePanel.innerHTML = '<header><b>Who\'s playing</b><button id="peopleXNet" type="button" aria-label="Close">✕</button></header><div id="peopleHintNet">Tap a player to teleport to them</div><div id="peopleListNet"></div>';
  document.body.append(peoplePanel);

  let toastTimer = 0;
  function toast(msg, ms = 2800) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms); }

  /* ---------------- identity ---------------- */
  let myNick = clean(Q.get('name')) || clean(localStorage.getItem('e2w2d-nick')) || '';
  const TESTW = location.pathname.indexOf('/testworld/') >= 0;
  function discordName() { const v = window.E2Verified && window.E2Verified(); if (!v || !v.name) return ''; const w = String(v.name).split(/\s+/).find(t => /[A-Za-z0-9]/.test(t)) || ''; const n = clean(w); return n ? n.charAt(0).toUpperCase() + n.slice(1) : ''; }
  function myName() { const G = window.E2Game; return myNick || discordName() || (G && NAMES[G.S.id]) || 'Guest'; }
  window.addEventListener('e2nick', e => { myNick = clean(e.detail || ''); sendState(true, true); });
  let lastDiscName = '';
  setInterval(() => { const d = discordName(); if (d !== lastDiscName) { lastDiscName = d; try { sendState(true, true); } catch (e) {} if (peopleOpen) renderPeople(); } }, 2000);

  /* ---------------- chat ---------------- */
  const feed = [];
  let unread = 0, chatOpen = false, peopleOpen = false;
  function setUnread() { for (const id of ['chatBdgNet']) { const b = document.getElementById(id); if (b) { b.textContent = unread; b.classList.toggle('on', unread > 0); } } }
  function addFeed(who, text, opts = {}) {
    feed.push({ who, text }); if (feed.length > 40) feed.shift();
    const log = $('#chatLogNet'), d = document.createElement('div');
    d.className = 'cm' + (opts.me ? ' me' : '') + (opts.sys ? ' sys' : '');
    if (opts.sys) d.textContent = text;
    else { const w = document.createElement('span'); w.className = 'who'; w.textContent = who; d.append(w, document.createTextNode(text)); }
    log.append(d); log.scrollTop = log.scrollHeight;
    if (!chatOpen && !opts.me && !opts.sys) { unread++; setUnread(); }
  }
  function openChat() { closePeople(); chatOpen = true; panel.classList.add('open'); unread = 0; setUnread(); setTimeout(() => $('#chatInNet').focus(), 30); }
  function closeChat() { chatOpen = false; panel.classList.remove('open'); const i = $('#chatInNet'); if (i) i.blur(); }
  function canTeleport(p) {
    if (!p || typeof p.w !== 'string') return false;
    if (TESTW) return p.w === '2d:test' || p.w.indexOf('2d:test:') === 0;
    if (p.w === '') return true;
    if (p.w.indexOf('2d:') !== 0 || p.w === '2d:test' || p.w.indexOf('2d:test:') === 0) return false;
    if (p.w === myW()) return true;   // same room as me: always fine
    const id = p.w.slice(3);
    if (id === 'sky') return true;   // Sky World has its own entry path (enterSky)
    const G = window.E2Game;   // nested rooms (the Sky Castle and friends) have no outdoor door: enter() would throw, so they are not offered (review item 18)
    return !!(G && G.doorRooms && G.doorRooms().includes(id));
  }
  function landNear(p) {
    const G = window.E2Game;
    if (G.freeSpot) for (const [ox, oy] of [[18, 0], [-18, 0], [0, 18], [0, -18], [26, 26], [-26, 26], [26, -26], [-26, -26]]) { const s = G.freeSpot(p.x + ox, p.y + oy); if (s && Math.hypot(s[0] - p.x, s[1] - p.y) > 10) { G.go(s[0], s[1]); return; } }
    G.go(p.x, p.y);
  }
  function renderPeople() {
    // Built with DOM nodes and textContent, never innerHTML (review item
    // 0b): the pid and the display name both arrive from the network.
    const list = $('#peopleListNet'); if (!list) return;
    list.textContent = '';
    const mkRow = (cls, name, where, go, pid) => {
      const d = document.createElement('div'); d.className = 'pr' + (cls ? ' ' + cls : '');
      const a = document.createElement('span'); a.className = 'pn'; a.textContent = name;
      const b = document.createElement('span'); b.className = 'pw'; b.textContent = where;
      d.append(a, b);
      if (go) { const t = document.createElement('span'); t.className = 'pg'; t.textContent = 'TELEPORT'; d.append(t); d.setAttribute('data-pid', pid); }
      return d;
    };
    list.append(mkRow('me', myName() + ' (you)', whereName(myW()), false, null));
    for (const [pid, p] of peers) { const go = canTeleport(p); list.append(mkRow(go ? 'go' : '', peerName(p), whereName(p.w), go, pid)); }
  }
  function teleportTo(p) {
    const G = window.E2Game; if (!G) return;
    const name = peerName(p);
    if (G.P.car || G.P.train || G.P.mount) G.teleport(G.P.x, G.P.y);
    if (G.P.ride) G.P.ride = null;   // a passenger teleports alone: never drag the ride along (review item 18)
    if (p.w === myW()) landNear(p);
    else if (p.w === '') G.teleport(p.x, p.y);
    else if (p.w === '2d:sky' || p.w === '2d:test:sky') { G.enterSky(); setTimeout(() => { try { landNear(p); } catch (e) {} }, 60); }
    else { try { G.enter(p.w.indexOf('2d:test:') === 0 ? p.w.slice(8) : p.w.slice(3)); } catch (e) {} setTimeout(() => { try { landNear(p); } catch (e) {} }, 60); }
    closePeople();
    addFeed(null, 'You teleported to ' + name + '.', { sys: true });
  }
  peoplePanel.addEventListener('click', e => {
    const row = e.target.closest ? e.target.closest('[data-pid]') : null;
    if (!row) return;
    const p = peers.get(row.getAttribute('data-pid'));
    if (p && canTeleport(p)) teleportTo(p);
  });
  function openPeople() { closeChat(); peopleOpen = true; peoplePanel.classList.add('open'); renderPeople(); }
  function closePeople() { peopleOpen = false; peoplePanel.classList.remove('open'); }
  peopleBtn.onclick = () => peopleOpen ? closePeople() : openPeople();
  $('#peopleXNet').onclick = closePeople;
  setInterval(() => { hudCount(); }, 3000);
  chatBtn.onclick = () => chatOpen ? closeChat() : openChat();
  $('#chatXNet').onclick = closeChat;
  // while the chat is up, keep the game's keys out of it (document bubble fires before the game's window handler)
  const guard = e => { if (chatOpen) { if (e.type === 'keydown' && e.key === 'Escape') closeChat(); e.stopPropagation(); } };
  document.addEventListener('keydown', guard);
  document.addEventListener('keyup', guard);
  /* G Love requests by voice (Dave, Nov 22 2026): say it in chat and G Love
     loads it up for the whole island. "G Love play our music" starts the E2
     Music playlist (all the Dlaney songs); "G Love play chill music" starts
     the Chill Electronica list. Only the speaker's own client fires the
     request; everyone else hears it arrive as the usual rd broadcast. */
  function gloveAsk(text) {
    const t = ' ' + String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ') + ' ';
    const gm = t.match(/ g(?: love)? play (.+)$/) || t.match(/ glove play (.+)$/);
    if (!gm) return;
    const ask = ' ' + gm[1] + ' ';
    const go = (key, what) => { window.E2RadioRequest(key); toast('\u{1F3A7} G Love is playing ' + what, 3200); };
    if (ask.indexOf(' electronic ') >= 0 || ask.indexOf(' electronica ') >= 0 || ask.indexOf(' techno ') >= 0 || ask.indexOf(' edm ') >= 0 || ask.indexOf(' dance ') >= 0) go('pl:electronic', 'electronic music');
    else if (ask.indexOf(' our music ') >= 0 || ask.indexOf(' my music ') >= 0 || ask.indexOf(' e2 music ') >= 0 || ask.indexOf(' dlaney ') >= 0) go('pl:e2', 'our music');
    else if (ask.indexOf(' chill ') >= 0) go('pl:chill', 'chill electronica');
    else if (ask.indexOf(' 8 bit ') >= 0 || ask.indexOf(' 8bit ') >= 0 || ask.indexOf(' chiptune ') >= 0 || ask.indexOf(' nintendo ') >= 0) go('pl:8bit', 'the 8-bit island');
    else if (ask.indexOf(' reggae ') >= 0) go('st-ragga', 'reggae radio');
    else if (ask.indexOf(' jazz ') >= 0) go('st-jazz', 'jazz radio');
    else if (ask.indexOf(' classical ') >= 0) go('st-classical', 'classical radio');
    else if (ask.indexOf(' island vibes ') >= 0) go('pl:island', 'island vibes');
  }
  document.addEventListener('pointerdown', e => { if (chatOpen && !panel.contains(e.target) && !chatBtn.contains(e.target)) closeChat(); });
  addEventListener('keydown', e => {
    if (chatOpen || e.repeat) return;
    const G = window.E2Game;
    if (!G || !G.S || !G.S.id || (G.piano && G.piano())) return;
    if (e.key === 't' || e.key === 'T') { const rm = G.room && G.room(); if (!(rm && rm.id === 'customs')) openChat(); }   // in the Customs room, T belongs to the truck panel (review item 21)
    else if (e.key === 'p' || e.key === 'P') peopleOpen ? closePeople() : openPeople();
    else if (e.key === 'Escape' && peopleOpen) closePeople();
  });
  const local = {};   // say / tp ride the presence, exactly like the main game
  $('#chatFormNet').addEventListener('submit', e => {
    e.preventDefault();
    const m = cleanMsg($('#chatInNet').value); $('#chatInNet').value = '';
    if (!m) return;
    const tipm = /^\$tip\s+(.+)$/i.exec(m);
    if (tipm) { closeChat(); realTipCommand(tipm[1].trim()); return; }
    const airm = /^\$airdrop\s+(.+)$/i.exec(m);
    if (airm) { closeChat(); realAirdropCommand(airm[1].trim()); return; }
    local.say = { m, t: Date.now() }; dirty = true;
    mySay = m; mySayT = 6;
    addFeed(myName(), m, { me: true });
    gloveAsk(m);
    closeChat();   // like the main game: the box pops down again after you speak
  });
  /* ---------------- REAL Tippy money (e2-game-pay) ----------------
     $tip and airdrops used to be play money riding the presence state.
     Now they are real: the game asks the e2-game-pay worker (which
     checks the e2-auth session server side), and the VM poller moves
     real lamports in the Tippy ledger. Nothing here can move money
     without a verified Discord login, and amounts are capped by the
     worker, not by this page. */
  const GP = 'https://e2-game-pay.dlaneycreative.workers.dev';
  function gpTok() { const v = window.E2Verified && window.E2Verified(); return v && v.tok ? v.tok : ''; }
  async function gp(method, path, body) {
    const r = await fetch(GP + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + gpTok() }, body: body ? JSON.stringify(body) : undefined });
    return r.json().catch(() => ({ ok: false, error: 'bad reply' }));
  }
  function sayLine(text) { local.say = { m: text, t: Date.now() }; dirty = true; mySay = text; mySayT = 6; addFeed(myName(), text, { me: true }); }
  function needLogin(what) { toast('\u{1F512} Log in with Discord to ' + what, 3600); if (window.E2Login) E2Login(); }
  function watchRec(id, onOpen, onFinal) {
    let opened = false, done = false, n = 0;
    const iv = setInterval(async () => {
      if (done) return; n++;
      let d = null; try { d = await gp('GET', '/status/' + id); } catch (e) {}
      if (d && d.ok && d.rec) {
        const st = d.rec.status;
        if (st === 'open' && !opened) { opened = true; if (onOpen) onOpen(d.rec); }
        if (st === 'paid' || st === 'failed' || st === 'settled' || st === 'refunded') { done = true; clearInterval(iv); if (onFinal) onFinal(d.rec); return; }
      }
      if (n > 90) clearInterval(iv);
    }, 1800);
  }
  function tipTarget(name) {
    const want = name.trim().toLowerCase();
    // The cast table wins FIRST (review item 0a): a presence uid is
    // self-asserted on a public broker, so anyone could publish as "Sam"
    // with their own uid and collect her tips. A cast name always means
    // the real cast member's account, never a presence uid.
    const castNames = { dave: 'Dave', harsh: 'Harsh', sam: 'Sam' };
    for (const id of Object.keys(TIPPY_IDS)) if (castNames[id] && castNames[id].toLowerCase() === want) return { uid: TIPPY_IDS[id], name: castNames[id] };
    for (const p of peers.values()) if (p.uid && peerName(p).toLowerCase() === want) {
      if (TIPPY_IDS[p.c]) continue;   // playing a cast character is not being that person
      return { uid: p.uid, name: peerName(p) };
    }
    return null;
  }
  async function realTipTo(t, pesos) {
    if (!(pesos >= 1)) { toast('Tips start at \u20B11', 2600); return; }
    toast('\u{1F49B} Sending \u20B1' + pesos + ' to ' + t.name + '\u2026', 2400);
    let d = null; try { d = await gp('POST', '/tip', { to_uid: t.uid, to_name: t.name, pesos }); } catch (e) {}
    if (!d || !d.ok) { toast('\u26A0\uFE0F ' + ((d && d.error) || 'the tip did not go through'), 3600); return; }
    watchRec(d.id, null, rec => {
      if (rec.status === 'paid') { window.E2MyTips += pesos; tipParty(myName(), pesos); toast('\u{1F49B} You tipped ' + t.name + ' \u20B1' + pesos + ' (real Tippy)', 3600); sayLine('\u{1F49B} tipped ' + t.name + ' \u20B1' + pesos + ' via Tippy'); fetchTippy(); }
      else toast('\u26A0\uFE0F Tip failed: ' + (rec.error || 'not enough Tippy balance'), 4000);
    });
  }
  async function realRain(pesos) {
    if (!(pesos >= 1)) { toast('Rain starts at \u20B11', 2600); return; }
    const seen = new Set(), to = [];
    for (const p of peers.values()) if (p.uid && !seen.has(p.uid)) { seen.add(p.uid); to.push({ uid: p.uid, name: peerName(p) }); }
    if (!to.length) { toast('\u{1F914} Nobody else here has a Tippy account yet', 3400); return; }
    toast('\u{1F327}\uFE0F Raining \u20B1' + pesos + ' on ' + to.length + (to.length === 1 ? ' person' : ' people') + '\u2026', 2400);
    let d = null; try { d = await gp('POST', '/rain', { pesos, to }); } catch (e) {}
    if (!d || !d.ok) { toast('\u26A0\uFE0F ' + ((d && d.error) || 'the rain did not go through'), 3600); return; }
    watchRec(d.id, null, rec => {
      if (rec.status === 'paid') { window.E2MyTips += pesos; tipParty(myName(), pesos); toast('\u{1F327}\uFE0F You rained \u20B1' + pesos + ' (real Tippy)', 3600); sayLine('\u{1F327}\uFE0F rained \u20B1' + pesos + ' on everyone here via Tippy'); fetchTippy(); }
      else toast('\u26A0\uFE0F Rain failed: ' + (rec.error || 'not enough Tippy balance'), 4000);
    });
  }
  function realTipCommand(rest) {
    if (!gpTok()) { needLogin('send real Tippy tips'); return; }
    let mm = /^@?([\p{L}][\w .'-]*?)\s+\u20B1?(\d+)$/u.exec(rest);
    if (mm) { const t = tipTarget(mm[1]); if (!t) { toast('\u{1F914} I cannot find ' + mm[1] + ' with a Tippy account here', 3200); return; } realTipTo(t, parseInt(mm[2], 10)); return; }
    mm = /^\u20B1?(\d+)\s*(?:p|pesos)?\s*(?:@?([\p{L}][\w .'-]*))?$/iu.exec(rest);
    if (mm) {
      const pesos = parseInt(mm[1], 10), who = (mm[2] || '').trim().toLowerCase();
      if (!who || who === 'here' || who === 'everyone' || who === 'all') { realRain(pesos); return; }
      const t = tipTarget(mm[2]); if (!t) { toast('\u{1F914} I cannot find ' + mm[2] + ' with a Tippy account here', 3200); return; }
      realTipTo(t, pesos); return;
    }
    toast('\u{1F4A1} Try $tip @Sam 5 or $tip 5 to rain on everyone here', 3600);
  }

  function realAirdropCommand(rest) {
    if (!gpTok()) { needLogin('drop a real airdrop'); return; }
    const mm = /^\u20B1?(\d+)\s*(?:p|pesos)?$/i.exec(rest);
    if (!mm) { toast('\u{1F4A1} Try $airdrop 5 or $airdrop 1p', 3600); return; }
    const pesos = parseInt(mm[1], 10);
    if (!(pesos >= 1)) { toast('Airdrops start at \u20B11', 2600); return; }
    window.E2DropStart(pesos);
  }

  /* ---------------- airdrops: real coin piles in the world ---------------- */
  const drops = new Map();
  function addDrop(d) { if (!drops.has(d.id)) drops.set(d.id, Object.assign({ claimedByMe: false, mine: false }, d)); else Object.assign(drops.get(d.id), d); }
  window.E2Drops = () => [...drops.values()];
  window.E2DropStart = async (pesos) => {
    if (!gpTok()) { needLogin('drop a real airdrop'); return; }
    const G = window.E2Game; if (!G || !G.P) return;
    const x = Math.round(G.P.x), y = Math.round(G.P.y), w = myW();
    toast('\u{1F381} Dropping \u20B1' + pesos + '\u2026', 2200);
    let d = null; try { d = await gp('POST', '/airdrop', { pesos, x, y, w }); } catch (e) {}
    if (!d || !d.ok) { toast('\u26A0\uFE0F ' + ((d && d.error) || 'the airdrop did not start'), 3600); return; }
    /* Show the pile NOW (Dave, Nov 22 2026): funding can take up to a minute
       in the poller queue, and a dropper staring at nothing thinks it broke.
       The pile renders instantly at his feet and on his presence marker;
       watchRec refreshes the real ends_at when the drop opens, and the
       final callback removes the pile if funding fails. */
    addDrop({ id: d.id, x, y, w, pesos, fromName: ((window.E2Verified && E2Verified()) || {}).name || 'You', endsAt: Date.now() + 75000, mine: true });
    local.dr = { id: d.id, x: Math.round(x * PX2U), y: Math.round(y * PX2U), p: pesos, e: Date.now() + 75000, w }; dirty = true;
    watchRec(d.id, rec => {
      addDrop({ id: d.id, x: rec.x, y: rec.y, w: rec.w || '', pesos: rec.pesos, fromName: rec.from_name, endsAt: rec.ends_at, mine: true });
      local.dr = { id: d.id, x: Math.round(rec.x * PX2U), y: Math.round(rec.y * PX2U), p: rec.pesos, e: rec.ends_at, w: rec.w || '' }; dirty = true;
      toast('\u{1F381} Airdrop live! \u20B1' + rec.pesos + ' at your feet for 75 seconds', 3600);
      sayLine('\u{1F381} dropped a \u20B1' + rec.pesos + ' airdrop! Walk over the coins to claim a share');
    }, rec => {
      delete local.dr; dirty = true; drops.delete(d.id);
      if (rec.status === 'settled') { const names = (rec.results || []).map(r => r.name).join(', '); toast('\u{1F381} Airdrop settled: ' + names + ' shared \u20B1' + rec.pesos, 4200); sayLine('\u{1F381} my \u20B1' + rec.pesos + ' airdrop settled: ' + names + ' got a share'); }
      else if (rec.status === 'refunded') toast('\u{1F381} Airdrop refunded, nobody claimed it', 3600);
      else toast('\u26A0\uFE0F Airdrop failed: ' + (rec.error || ''), 4000);
    });
  };
  window.E2ClaimDrop = async (id) => {
    const d0 = drops.get(id); if (!d0 || d0.claimedByMe || d0.mine) return;
    if (!gpTok()) { needLogin('claim airdrops'); return; }
    d0.claimedByMe = true;
    let d = null; try { d = await gp('POST', '/claim', { drop_id: id }); } catch (e) {}
    if (!d || !d.ok) { d0.claimedByMe = false; d0.claimRetryAt = Date.now() + 5000; if (!d || d.error !== 'that airdrop is not open') toast('\u26A0\uFE0F ' + ((d && d.error) || 'the claim did not go through'), 3000); return; }
    chime(0, 988); chime(0.07, 1319);
    toast('\u{1F381} You are in! Your share lands when the timer ends', 3200);
    watchRec(id, null, rec => {
      drops.delete(id);
      if (rec.status === 'settled') {
        const v = window.E2Verified && window.E2Verified();
        const mine = (rec.results || []).find(r => v && r.uid === v.uid);
        if (mine) { const php = tippyData ? Math.max(1, Math.round(mine.net / 1e9 * parseFloat(tippyData.rates.PHP))) : null; toast('\u{1F381} You got ' + (php ? '\u20B1' + php : 'your share') + ' from ' + rec.from_name + "'s airdrop!", 4600); sayLine('\u{1F381} got a share of ' + rec.from_name + "'s \u20B1" + rec.pesos + ' airdrop'); fetchTippy(); }
      }
    });
  };
  setInterval(() => {
    const G = window.E2Game; if (!G || !G.P || !G.S || !G.S.id) return;
    const now = Date.now();
    for (const d of drops.values()) {
      if (d.endsAt && now > d.endsAt + 4000) { drops.delete(d.id); continue; }
      if (gpTok() && !d.claimedByMe && !d.mine && (!d.claimRetryAt || now > d.claimRetryAt) && (d.w || '') === myW() && Math.hypot(G.P.x - d.x, G.P.y - d.y) < 30) E2ClaimDrop(d.id);
    }
  }, 600);
  setInterval(async () => {
    if (!gpTok()) return;
    try { const d = await gp('GET', '/drops?w=' + encodeURIComponent(myW())); if (d.ok) for (const dr of d.drops) addDrop({ id: dr.id, x: dr.x, y: dr.y, w: dr.w || '', pesos: dr.pesos, fromName: dr.from_name, endsAt: dr.ends_at }); } catch (e) {}
  }, 30000);

  /* ---------------- Tippy: session wallet (game pesos for snacks) ---------------- */
  const coins = [];
  window.E2Tips = { log: [], total: 0, count: 0 }; window.E2MyTips = 0;
  let walletBal = parseFloat(localStorage.getItem('e2w2d-wallet') || '');
  if (isNaN(walletBal)) { walletBal = 0; try { localStorage.setItem('e2w2d-wallet', '0'); } catch (e) {} }   // Dave, Nov 23 2026: no fake starter float. The wallet starts at zero and only grows with money the player actually receives, so the ATM never shows money the player does not have
  window.E2Wallet = () => walletBal;
  window.E2WalletSpend = (n) => { if (walletBal < n) return false; walletAdd(-n); return true; };
  /* Real Tippy balance: Tippy publishes every balance at tippy.lol/dashboard-data.json (public, CORS open).
     Shown ONLY to the verified owner of the character (Discord login checked by the game), never to a
     guest who merely picked the character or typed the name. View only: spending still happens in Discord. */
  const TIPPY_IDS = { dave: '1559894536560316533', harsh: '868036806585761823', sam: '1561759370096803942' };
  let tippyData = null, tippyMine = null;
  function paintTippy() {
    const a = document.getElementById('atmTippy');
    const big = document.getElementById('atmBal');
    if (big) big.textContent = tippyMine ? ('₱' + Math.round(tippyMine.php).toLocaleString('en-US')) : ('₱' + walletBal.toLocaleString('en-US'));
    if (a) a.textContent = tippyMine ? (tippyMine.sol.toFixed(4) + ' SOL · live from tippy.lol') : 'Game wallet above. Log in with Discord to see your Tippy balance.';
    const p = document.getElementById('pmBalTxt');
    if (p) p.textContent = tippyMine ? ('Wallet ₱' + Math.round(tippyMine.php).toLocaleString('en-US')) : ('Game wallet ₱' + walletBal.toLocaleString('en-US'));
  }
  window.E2PaintTippy = paintTippy;
  function tippyLookup() {
    tippyMine = null;
    const v = window.E2Verified ? window.E2Verified() : null;
    if (tippyData && tippyData.balances && v && v.charId && TIPPY_IDS[v.charId] && window.E2Game && window.E2Game.S.id === v.charId) {
      const hit = tippyData.balances.find(b => b.id === TIPPY_IDS[v.charId]) || null;
      if (hit) { const sol = hit.lamports / 1e9; tippyMine = { name: hit.name, sol, php: sol * parseFloat(tippyData.rates.PHP) }; }
    }
    paintTippy();
  }
  function fetchTippy() { fetch('https://tippy.lol/dashboard-data.json', { cache: 'no-store' }).then(r => r.json()).then(d => { tippyData = d; tippyLookup(); }).catch(() => {}); }
  window.E2TippyBal = () => tippyMine;
  fetchTippy(); setInterval(fetchTippy, 300000); setInterval(tippyLookup, 20000);
  function walletAdd(v) { walletBal = Math.round((walletBal + v) * 100) / 100; try { localStorage.setItem('e2w2d-wallet', String(walletBal)); } catch (e) {} paintTippy(); }   // $ Dave himself has tipped this session (the dropdown balance)   // every tip seen in the world this session; Steve's desk reads this
  window.E2WalletAdd = walletAdd;   // game.js credits real receipts here (the Welcome Coin's 1 peso)
  function chime(delay, freq) {
    try {
      const audioCtx = window.E2Audio ? E2Audio.ctx() : null;   // the one shared context from game.js (review item F); null when muted
      if (!audioCtx) return;
      const t0 = audioCtx.currentTime + delay, o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.1, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
      o.connect(g).connect(audioCtx.destination); o.start(t0); o.stop(t0 + 0.55);
    } catch (e) {}
  }
  function myPos() {
    const G = window.E2Game; if (!G) return null;
    const P = G.P;
    if (P.car) return { x: P.car.x, y: P.car.y };
    if (P.train && G.TR && G.TR.cars && G.TR.cars[1]) return { x: G.TR.cars[1].x, y: G.TR.cars[1].y };
    return { x: P.x, y: P.y };
  }
  function tipParty(fromName, amount) {
    const amt = parseFloat(amount) || 0;
    window.E2Tips.log.unshift({ who: fromName, n: amount, t: Date.now() });
    if (window.E2Tips.log.length > 12) window.E2Tips.log.pop();
    window.E2Tips.total += amt; window.E2Tips.count++;
    toast('🪙 ' + fromName + ' tipped everyone' + (amount ? ' ' + amount + 'p!' : '!'), 3200);
    addFeed('', '🪙 ' + fromName + ' tipped everyone' + (amount ? ' ' + amount + 'p' : ''), { sys: true });
    chime(0.05, 1318); chime(0.17, 1568); chime(0.29, 2093);
    const spots = []; const mp = myPos(); if (mp) spots.push(mp);
    for (const p of peers.values()) spots.push({ x: p.x, y: p.y });
    for (const s of spots) for (let i = 0; i < 14; i++)
      coins.push({ x: s.x + (Math.random() - 0.5) * 30, y: s.y - 44 - Math.random() * 10, vy: 16 + Math.random() * 24, vx: (Math.random() - 0.5) * 10, age: 0, spin: Math.random() * 6.28 });
  }

  /* ---------------- multiplayer: the main game's MQTT room ---------------- */
  const myId = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  const peers = new Map();
  const lastRaw = new Map();
  let liveCharsCache = null;   // cached E2LiveChars set (review item 10): rebuilt only when peers join, leave or change character
  const clients = [];
  let dirty = true, netOn = false, bornAt = Date.now(), mySay = '', mySayT = 0;
  function peerName(p) { return p.nm || (NAMES[p.c] ? NAMES[p.c] + "'s player" : 'Someone'); }
  function loadMqttLib() {
    if (window.mqtt) return Promise.resolve();
    const urls = ['mqtt.min.js', 'https://cdn.jsdelivr.net/npm/mqtt@5.16.1/dist/mqtt.min.js', 'https://unpkg.com/mqtt@5.16.1/dist/mqtt.min.js'];
    const one = u => new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = u; sc.onload = () => window.mqtt ? res() : rej(0); sc.onerror = () => rej(0); document.head.append(sc); });
    return urls.reduce((p, u) => p.catch(() => window.mqtt ? 0 : one(u)), Promise.reject(0));
  }
  function dropPeer(pid) {
    const p = peers.get(pid); if (!p) return;
    peers.delete(pid);
    lastRaw.delete(pid);
    liveCharsCache = null;
    if (Date.now() - bornAt > 5000) toast(peerName(p) + ' left', 2000);
    hudCount();
  }
  function myRoomKey() {
    const G = window.E2Game, W = window.E2World;
    if (!G || !G.room) return '';
    const r = G.room(); if (!r) return '';
    if (r.id) return r.id;
    if (W && W.ROOMS) for (const k in W.ROOMS) if (W.ROOMS[k] === r) return k;
    return 'room';
  }
  function myW() { const k = myRoomKey(); if (TESTW) return k ? '2d:test:' + k : '2d:test'; return k ? '2d:' + k : ''; }
  function whereName(w) {
    if (!w) return 'on the island';
    if (w === '2d:test') return 'in the Test World';
    if (w.startsWith('2d:test:')) { const W = window.E2World, id = w.slice(8); return (W && W.ROOMS && W.ROOMS[id] && W.ROOMS[id].name) || 'in the Test World'; }
    if (w.startsWith('2d:')) { const W = window.E2World, id = w.slice(3); return (W && W.ROOMS && W.ROOMS[id] && W.ROOMS[id].name) || 'inside'; }
    return 'in E2 World 3D';
  }
  function hudCount() {
    const n = 1 + peers.size;
    const el = $('#chatNNet'); if (el) el.textContent = n + ' here';
    const b = $('#peopleNNet'); if (b) b.textContent = n;
    const pb = $('#bPeopleNet'); if (pb) pb.title = n === 1 ? "Just you right now (P)" : n + ' people playing (P)';
    if (peopleOpen) renderPeople();
  }
  const goneAt = new Map();   // tombstones: a departed pid stays dead for 10s, so a late packet on a slow broker cannot resurrect it (review item 1)
  function onMsg(topic, payload, bi) {
    const pid = topic.slice(TOPIC.length); if (!pid || pid === myId || pid.length > 40) return;
    if (!/^[\w-]{1,40}$/.test(pid)) return;   // the pid reaches DOM attributes: keep it to a safe alphabet (review item 0b)
    const raw = payload ? payload.toString() : '';
    const now = Date.now();
    if (!raw) { goneAt.set(pid, now); lastRaw.delete(pid); dropPeer(pid); return; }
    const gt = goneAt.get(pid); if (gt !== undefined && now - gt < 10000) return;
    const lm = lastRaw.get(pid);
    if (lm && lm.s === raw && now - lm.t < 400) return;
    lastRaw.set(pid, { s: raw, t: now });
    if (raw.length > 2500) return;
    let o; try { o = JSON.parse(raw); } catch (e) { return; }
    if (!o || typeof o !== 'object' || Array.isArray(o) || typeof o.x !== 'number' || typeof o.y !== 'number') return;
    const wNow = typeof o.w === 'string' ? o.w : '';
    let p = peers.get(pid), isNew = !p;
    // Broker affinity (review item 1): every packet arrives on up to 3
    // brokers with different latencies. Pin each peer to the first broker
    // heard from; another broker takes over only after 1.5s of silence.
    if (p && bi !== undefined && p.bi !== undefined && bi !== p.bi && now - (p.biT || 0) < 1500) return;
    if (!p) { p = { x: o.x * U2PX, y: o.y * U2PX, tx: 0, ty: 0, dir: 0, t: Math.random() * 4, sayClock: 0, tpT: 0, rdT: 0, say: '', sayT: 0, w: null, buf: [], off: 0, vx: 0, vy: 0, cv: -1, pr: -1, c: 'dave', cOK: false, of: null }; peers.set(pid, p); }
    if (bi !== undefined) { p.bi = bi; p.biT = now; }
    if (typeof o.ts === 'number') { const off = now - o.ts; if (!p.off || off < p.off) p.off = off; else p.off += (off - p.off) * 0.002; }
    const prevCOK = p.cOK;
    if ('c' in o) { p.cRaw = typeof o.c === 'string' ? o.c : ''; p.cOK = CAST.includes(o.c); p.c = p.cOK ? o.c : 'dave'; }
    if ('nm' in o) p.nm = typeof o.nm === 'string' ? clean(o.nm) : '';
    if ('u' in o) p.uid = (typeof o.u === 'string' && /^\d+$/.test(o.u)) ? o.u : '';
    if ('of' in o) {
      const ts = typeof o.ts === 'number' ? o.ts : 0;
      if (p.ofTs && ts && ts < p.ofTs) {
        /* stale packet from a slower broker: keep the newer look */
      } else {
        if (ts) p.ofTs = ts;
        const prevOf = p.of;
        p.of = (typeof o.of === 'string' && o.of) ? o.of : null;
        if (prevOf !== p.of && window.E2Game && window.E2Game.clearFrames) {
          window.E2Game.clearFrames();
        }
      }
    }
    if (isNew || prevCOK !== p.cOK) liveCharsCache = null;
    // You are never your own peer: a second tab or device signed into the
    // same account is the same person, not another player. (Dave's
    // duplicate Dave stood in the Welcome Center, Nov 22 2026.)
    if (p.uid) { const vv = window.E2Verified && window.E2Verified(); if (vv && vv.uid && vv.uid === p.uid) { peers.delete(pid); liveCharsCache = null; hudCount(); return; } }
    // One person, one body (Dave, Nov 22 2026): the same account live on two
    // sessions (phone + computer, or a stale tab still open) drew two Harshes
    // and made him blink between rooms. A verified uid owns one peer entry;
    // the session that just spoke is the one that stays.
    if (p.uid) for (const [pid2, p2] of peers) if (pid2 !== pid && p2.uid === p.uid) { peers.delete(pid2); liveCharsCache = null; }
    const ws2 = window.E2Game && E2Game.worldSize ? E2Game.worldSize() : [12928, 6912];
    p.tx = clamp(o.x * U2PX, 0, ws2[0]); p.ty = clamp(o.y * U2PX, 0, ws2[1]);
    const prevW = p.w;
    if (isNew || p.w !== wNow) { p.x = p.tx; p.y = p.ty; }   // entering a building (or leaving one) is a jump, never a glide across worlds
    p.w = wNow;
    if (Number.isInteger(o.d2) && o.d2 >= 0 && o.d2 <= 3) p.dir = o.d2;
    else if (typeof o.r === 'number') { const vx = Math.sin(o.r), vy = -Math.cos(o.r); p.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 2 : 1) : (vy > 0 ? 0 : 3); }
    p.spd = +o.s || 0; p.seen = now;
    if ('cv' in o) p.cv = Number.isInteger(o.cv) && o.cv >= 0 ? o.cv : -1;
    if ('pr' in o) p.pr = Number.isInteger(o.pr) && o.pr >= 0 ? o.pr : -1;
    // Snapshot buffer for interpolation (review item 2): positions are
    // timestamped with the sender's clock, shifted into local time by the
    // estimated offset. Out-of-order packets (older ts) are dropped here.
    if (!p.buf) p.buf = [];
    if (isNew || prevW !== wNow) p.buf.length = 0;
    const bt = typeof o.ts === 'number' ? o.ts + (p.off || 0) : now;
    const lb = p.buf[p.buf.length - 1];
    if (!lb || bt > lb.t) { p.buf.push({ t: bt, x: p.tx, y: p.ty }); if (p.buf.length > 30) p.buf.shift(); }
    // Riding with a driver who flies the balloon up to Sky World: come along instead of being dropped at the corner (Dave, Nov 22 2026)
    if (wNow === '2d:sky' && prevW !== '2d:sky' && p.cv >= 0 && window.E2Game && E2Game.P && E2Game.P.ride && E2Game.cars && E2Game.cars[p.cv] === E2Game.P.ride && E2Game.enterSkyRide) E2Game.enterSkyRide(E2Game.P.ride.x, E2Game.P.ride.y);
    const mtc = o.mtc; // E2 Customs: monster truck modification sync across all players (Harsh, Nov 22 2026)
    if (mtc && Array.isArray(mtc) && window.E2Game && E2Game.cars) {
      const mt = E2Game.cars.find(c => c.kind === 'monster');
      // Newest customs wins (review item 5): the timestamp was sent but
      // never compared, so two clients bounced the colours back and forth
      // and rebuilt the sprite up to 30x/sec. The rebuild itself is
      // deferred to idle time (review item I).
      if (mt && +mtc[2] > (mt._modT || 0)) {
        mt._modT = +mtc[2] || 0;
        if (mt.body !== mtc[0] || mt.accent !== mtc[1]) {
          mt.body = mtc[0];
          mt.accent = mtc[1];
          const rebuild = () => { if (window.E2Art && E2Art.car) mt.spr = E2Art.car('monster', mt.body, mt.accent); };
          if (window.requestIdleCallback) requestIdleCallback(rebuild, { timeout: 500 }); else setTimeout(rebuild, 50);
        }
      }
    }
    if (isNew) { if (now - bornAt > 5000) toast(peerName(p) + ' is here 👋', 2400); hudCount(); }
    const sy = o.say;
    if (sy && typeof sy.m === 'string' && +sy.t > p.sayClock) {
      const fresh = p.sayClock !== 0 || now - ((+sy.t || 0) + (p.off || 0)) < 8000;
      p.sayClock = +sy.t || 0;
      if (fresh && sy.m.trim()) { p.say = sy.m.slice(0, 80); p.sayT = 6; addFeed(peerName(p), p.say); const tm = /tipped .*\u20B1(\d+(?:\.\d+)?)|rained \u20B1(\d+(?:\.\d+)?)/.exec(sy.m); if (tm) tipParty(peerName(p), tm[1] || tm[2]); }
    }
    const dr = o.dr;
    if (dr && dr.id && (typeof dr.w === 'string' ? dr.w : '') === myW()) addDrop({ id: dr.id, x: dr.x * U2PX, y: dr.y * U2PX, w: myW(), pesos: dr.p, fromName: peerName(p), endsAt: dr.e, mine: false });
    const mw = o.mw;
    if (mw && typeof mw.m === 'string' && window.E2MowSync) E2MowSync(mw.m, +mw.e || 1);
    const rd = o.rd;
    if (rd && typeof rd.k === 'string' && +rd.t > p.rdT) { const fresh = p.rdT !== 0 || now - ((+rd.t || 0) + (p.off || 0)) < 20000; p.rdT = +rd.t || 0; if (fresh && window.E2RadioPlay) { E2RadioPlay(rd.k, 'remote:' + peerName(p)); const what = rd.k.slice(0, 3) === 'pl:' ? ((window.E2Playlists || []).find(x => 'pl:' + x.id === rd.k) || {}).name : ((window.E2Songs || []).find(x => x.key === rd.k) || {}).title; if (what) toast('\u{1F3A7} G Love is playing ' + what + ' for ' + peerName(p), 3400); } }
    const ec = o.ec; // Ermalieh's empanada cart: newest push wins, island wide
    if (ec && Array.isArray(ec) && !TESTW && wNow === '' && window.E2Game && E2Game.setCart) E2Game.setCart(ec[0] * U2PX, ec[1] * U2PX, Math.min(+ec[2] || 0, Date.now() + 5000));   // a far-future cart timestamp would freeze the cart for everyone (review item 21)
    const cpk = o.cp;   // parked cars (review item 4): newest move wins, and a share never overrides a car someone is driving or riding right now
    if (cpk && Array.isArray(cpk) && wNow === '' && window.E2Game && E2Game.cars) for (const e of cpk) {
      if (!Array.isArray(e)) continue;
      const c = E2Game.cars[e[0]]; if (!c || c.kind !== e[5] || c.room) continue;
      if (!(+e[4] > (c.t || 0))) continue;
      if (c === E2Game.P.car || c === E2Game.P.ride || c.remote) continue;
      let driven = false; for (const q of peers.values()) if (q.cv === e[0]) { driven = true; break; }
      if (driven) continue;
      c.t = +e[4]; c.x = e[1] * U2PX; c.y = e[2] * U2PX; if (Number.isInteger(e[3]) && e[3] >= 0 && e[3] <= 3) c.dir = e[3];
    }
  }
  function invIds() { try { if (window.E2Game && E2Game.inv) return E2Game.inv().slice(0, 6); } catch (e) {} try { const id = (window.E2Game && E2Game.S && E2Game.S.id) || 'dave'; let v = JSON.parse(localStorage.getItem('e2w2d-inventory-' + id) || 'null'); if (!Array.isArray(v) && id === 'dave') v = JSON.parse(localStorage.getItem('e2w2d-inventory') || '[]'); return Array.isArray(v) ? v.slice(0, 6) : []; } catch (e) { return []; } }
  let lastSentJson = '', lastPX = null, lastPY = null, lastPT = 0, lastSpd = 0;
  function currentState(full) {
    const G = window.E2Game; if (!G || !G.S.id) return null;
    if (document.body.classList.contains('titleOn')) return null;   // still on the pick screen: no ghost on the island
    const P = G.P, pos = myPos(); if (!pos) return null;
    const now = performance.now();
    // Speed is measured over at least 50ms and smoothed (review item 6):
    // a forced send a few ms after a regular one used to report nonsense.
    let spd = lastSpd;
    if (lastPX !== null && now - lastPT >= 50) { const inst = Math.hypot(pos.x - lastPX, pos.y - lastPY) / ((now - lastPT) / 1000) * PX2U; spd = lastSpd * 0.65 + inst * 0.35; lastPX = pos.x; lastPY = pos.y; lastPT = now; lastSpd = spd; }
    const dir = P.car ? P.car.dir : P.dir;
    const cp = !TESTW && myW() === '' && G.cartPos ? G.cartPos() : null; if (cp && cp.t) local.ec = [Math.round(cp.x * PX2U), Math.round(cp.y * PX2U), cp.t]; else delete local.ec;
    if (P.car && G.cars) { const ci = G.cars.indexOf(P.car); if (ci >= 0) local.cv = ci; else delete local.cv; } else delete local.cv;
    if (P.ride && G.cars) { const ri = G.cars.indexOf(P.ride); if (ri >= 0) local.pr = ri; else delete local.pr; } else delete local.pr;
    if (G.cars) {
      const mt = G.cars.find(c => c.kind === 'monster');
      if (mt && (mt.body !== '#2f6fe0' || (mt.accent && mt.accent !== '#f8e4b1'))) local.mtc = [mt.body, mt.accent, mt._modT || 0];
      else delete local.mtc;
    }
    { const vv = window.E2Verified && window.E2Verified(); if (vv && vv.uid) local.u = vv.uid; else delete local.u; }
    { const mg = window.E2MowGet && E2MowGet(); if (mg) local.mw = mg; else delete local.mw; }
    const outfit = (window.E2Clothes && window.E2Clothes.getLookId) ? window.E2Clothes.getLookId() : ((window.E2Clothes && window.E2Clothes.getOutfit) ? window.E2Clothes.getOutfit() : null);
    local.of = outfit || '';
    const s = {
      c: CAST.includes(G.S.id) ? G.S.id : 'dave',
      x: Math.round(pos.x * PX2U * 100) / 100, y: Math.round(pos.y * PX2U * 100) / 100,
      h: 7.6, r: DIR_YAW[dir] || 0, d2: dir, s: Math.round(Math.min(14, spd) * 10) / 10,
      w: myW(), nm: myName(), me: myId, of: local.of
    };
    // Fast packets (review item 6) carry only what changes at 10Hz; the
    // full state rides the 1.8s heartbeat and explicit full sends.
    // Receivers keep prior values for absent fields, and every field a
    // slim packet drops is read defensively by old clients, so a slim
    // packet cannot crash a V0.46 tab. ec rides along because the
    // empanada cart pattern is newest-push-wins, like item 4's cars.
    if (full) {
      s.iv = invIds(); s.fd = (G.S.found || []).length; s.mt = (G.S.met || []).length; s.wb = walletBal;
      Object.assign(s, local);
      if (G.cars && !TESTW && s.w === '') { const pk = []; for (let i = 0; i < G.cars.length; i++) { const c = G.cars[i]; if (c.t && !c.room) pk.push([i, Math.round(c.x * PX2U * 100) / 100, Math.round(c.y * PX2U * 100) / 100, c.dir, c.t, c.kind]); } if (pk.length) s.cp = pk; }
    } else {
      for (const k2 of ['say', 'rd', 'dr', 'cv', 'pr', 'u', 'ec', 'of']) if (k2 in local) s[k2] = local[k2];
    }
    return s;
  }
  function sendState(force, full) {
    const s = currentState(full); if (!s) return;
    const m = JSON.stringify(s);
    if (!force && m === lastSentJson) return;
    lastSentJson = m;
    const m2 = m.slice(0, -1) + ',"ts":' + Date.now() + '}';   // ts is injected after the change comparison, or every packet would differ (review item 2)
    for (const c of clients) if (c.connected) { try { c.publish(TOPIC + myId, m2, { qos: 0 }); } catch (e) {} }
  }
  async function connectNet() {
    try { await loadMqttLib(); } catch (e) { setTimeout(connectNet, 4000); return; }
    BROKERS.forEach((url, bi) => {
      try {
        const c = window.mqtt.connect(url, { clientId: 'e2w-' + myId, clean: true, connectTimeout: 6000, reconnectPeriod: 3000, keepalive: 20, will: { topic: TOPIC + myId, payload: '', qos: 0, retain: false } });   // Last Will: a crashed tab still says goodbye (review item 1)
        c.on('error', () => {});
        c.on('message', (t, pl) => onMsg(t, pl, bi));
        c.on('connect', () => { netOn = true; try { c.subscribe(TOPIC + '+', { qos: 0 }); } catch (e) {} sendState(true, true); });
        clients.push(c);
      } catch (e) {}
    });
    setInterval(() => { sendState(false); }, 100);   // sendState self-throttles: it only publishes when the state actually changed
    setInterval(() => {
      sendState(true, true);
      const now = Date.now();
      for (const [pid, p] of peers) if (now - p.seen > 7000) dropPeer(pid);
    }, 1800);
    const bye = () => { for (const c of clients) { try { c.publish(TOPIC + myId, '', { qos: 0 }); } catch (e) {} } };
    addEventListener('pagehide', bye); addEventListener('beforeunload', bye);
    document.addEventListener('visibilitychange', () => { if (document.hidden) bye(); else sendState(true, true); });   // hidden tabs throttle timers past the 7s peer timeout: leave cleanly, rejoin on return (review item 7)
  }
  connectNet();

  /* ---------------- per-frame: remote players, names, bubbles, coins ---------------- */
  let lastCollect = performance.now();
  let lastFramePos = null, wasMoving = false, lastDir = 0;
  const netDriven = new Set();
  /* Snapshot interpolation (review item 2): each peer is sampled from its
     timestamped buffer about 140ms behind real time, extrapolating at
     most 200ms past the newest sample. That removes the 10Hz pulse of
     the old exponential chase. Senders without a ts keep the chase, with
     the factor written the frame-rate independent way. */
  function samplePeer(p, dt, nowMs) {
    const buf = p.buf || [];
    let nx = p.x, ny = p.y;
    if (buf.length) {
      const rt = nowMs - 140;
      while (buf.length > 2 && buf[1].t <= rt) buf.shift();
      const last = buf[buf.length - 1];
      if (buf.length === 1 || rt <= buf[0].t) { nx = buf[0].x; ny = buf[0].y; }
      else if (rt >= last.t) {
        const prev = buf.length > 1 ? buf[buf.length - 2] : last, span = Math.max(1, last.t - prev.t), ex = Math.min(200, rt - last.t);
        nx = last.x + (last.x - prev.x) / span * ex; ny = last.y + (last.y - prev.y) / span * ex;
      } else {
        for (let i = buf.length - 1; i > 0; i--) { if (buf[i - 1].t <= rt && rt <= buf[i].t) { const a = buf[i - 1], b = buf[i], f = (rt - a.t) / Math.max(1, b.t - a.t); nx = a.x + (b.x - a.x) * f; ny = a.y + (b.y - a.y) * f; break; } }
      }
      if (Math.hypot(nx - p.x, ny - p.y) > 600) { buf.length = 0; buf.push({ t: nowMs, x: p.tx, y: p.ty }); nx = p.tx; ny = p.ty; }
    } else {
      const kk = 1 - Math.exp(-dt * 10);
      nx = p.x + (p.tx - p.x) * kk; ny = p.y + (p.ty - p.y) * kk;
      if (Math.hypot(p.tx - p.x, p.ty - p.y) > 600) { nx = p.tx; ny = p.ty; }
    }
    if (dt > 0) { p.vx = (nx - p.x) / dt; p.vy = (ny - p.y) / dt; }
    p.x = nx; p.y = ny;
    p.mv = Math.hypot(p.vx || 0, p.vy || 0) > 12 || p.spd > 0.4;
    if (p.mv) p.t += dt * 8;
    if (p.sayT > 0) p.sayT -= dt;
  }
  /* Name tags and speech bubbles are cached as small offscreen canvases
     (review item 11): measuring and wrapping text per peer per frame is
     too slow on mobile. SS is the supersample factor that keeps the
     cached text sharp under the game zoom. */
  const SS = 2, mctx = document.createElement('canvas').getContext('2d');
  const tagCache = new Map();
  function drawTag(g, cam, x, y, p, isMe) {
    const X = Math.round(x) - cam.x, Y = Math.round(y) - cam.y;
    const Zv = (window.E2Game && window.E2Game.view) ? window.E2Game.view().z : 3;
    const k = Math.min(3, Math.max(1, 3 / (Zv || 3)));
    if (!isMe) {
      const nm = p.nm || NAMES[p.c] || 'Player';
      const key = 'n|' + nm + '|' + k.toFixed(2);
      let e = tagCache.get(key);
      if (!e) {
        mctx.font = '700 ' + (7.5 * k) + 'px ui-rounded, system-ui, sans-serif';
        const tw = mctx.measureText(nm).width, pw2 = tw + 7 * k, ph2 = 10.5 * k;
        const cnv = document.createElement('canvas'); cnv.width = Math.max(1, Math.ceil(pw2 * SS)); cnv.height = Math.max(1, Math.ceil(ph2 * SS));
        const cx2 = cnv.getContext('2d'); cx2.scale(SS, SS);
        cx2.font = '700 ' + (7.5 * k) + 'px ui-rounded, system-ui, sans-serif'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
        cx2.fillStyle = 'rgba(10,18,36,.55)'; cx2.beginPath(); cx2.roundRect(0, 0, pw2, ph2, 3 * k); cx2.fill();
        cx2.fillStyle = '#fff'; cx2.fillText(nm, pw2 / 2, ph2 / 2 + 0.5);
        e = { cnv, w: pw2, h: ph2 }; tagCache.set(key, e); if (tagCache.size > 80) tagCache.clear();
      }
      const py2 = Y - 40 - (k - 1) * 3;
      g.drawImage(e.cnv, X - e.w / 2, py2 - e.h / 2, e.w, e.h);
    }
    const say = isMe ? mySay : p.say, sayT = isMe ? mySayT : p.sayT;
    if (sayT > 0 && say) {
      const key = 's|' + say + '|' + k.toFixed(2);
      let e = tagCache.get(key);
      if (!e) {
        mctx.font = '600 ' + (7.5 * k) + 'px ui-rounded, system-ui, sans-serif';
        const words = say.split(' '), lines = []; let line = '';
        for (const w of words) { if (mctx.measureText(line + ' ' + w).width > 84 * (0.6 + 0.4 * k) && line) { lines.push(line); line = w; } else line = line ? line + ' ' + w : w; }
        if (line) lines.push(line);
        const wpx = Math.max(...lines.map(l => mctx.measureText(l).width)) + 6 * k + 4, hpx = lines.length * 9.5 * k + 5 * k;
        const cnv = document.createElement('canvas'); cnv.width = Math.max(1, Math.ceil(wpx * SS)); cnv.height = Math.max(1, Math.ceil((hpx + 3 * k) * SS));
        const cx2 = cnv.getContext('2d'); cx2.scale(SS, SS);
        cx2.font = '600 ' + (7.5 * k) + 'px ui-rounded, system-ui, sans-serif';
        cx2.fillStyle = 'rgba(255,255,255,.96)'; cx2.strokeStyle = 'rgba(15,30,60,.3)'; cx2.lineWidth = 0.7 * k;
        cx2.beginPath(); cx2.roundRect(0, 0, wpx, hpx, 3.5 * k); cx2.fill(); cx2.stroke();
        cx2.beginPath(); cx2.moveTo(wpx / 2 - 2.5 * k, hpx - 0.5); cx2.lineTo(wpx / 2 + 2.5 * k, hpx - 0.5); cx2.lineTo(wpx / 2, hpx + 3 * k); cx2.closePath(); cx2.fill();
        cx2.fillStyle = '#0f1e3c'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
        lines.forEach((l, i) => cx2.fillText(l, wpx / 2, 2.5 * k + (i + 0.5) * 9.5 * k));
        e = { cnv, w: wpx, h: hpx }; tagCache.set(key, e); if (tagCache.size > 80) tagCache.clear();
      }
      g.drawImage(e.cnv, X - e.w / 2, Y - 48 - e.h - (k - 1) * 6, e.w, e.h + 3 * k);
    }
  }
  window.E2PongUrl = () => 'https://openarcade.lol/pong/?room=e2arcade2d&n=' + encodeURIComponent(myName());
  window.E2NetSyncCustoms = (body, accent) => {
    local.mtc = [body, accent, Date.now()];
    sendState(true, true);
  };
  window.E2NetSyncOutfit = (outfitId) => {
    local.of = outfitId || '';
    sendState(true, true);
  };
  const tagQueue = [];
  window.E2Net = {
    syncCustoms: window.E2NetSyncCustoms,
    syncOutfit: window.E2NetSyncOutfit,
    flushTags(g2) { for (const e of tagQueue) { if (e.meSay) { const G = window.E2Game; if (!G) continue; const mp = myPos() || G.P; const mc = G.P.car || G.P.ride, ml = mc && (mc.balloon || mc.fly) ? (mc._lift || 0) : 0; drawTag(g2, e.cam, mp.x, mp.y - ml, null, true); } else drawTag(g2, e.cam, e.x, e.y, e.p, e.isMe); } tagQueue.length = 0; },
    collect(list, drawChar, g, cam) {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastCollect) / 1000); lastCollect = now;
      if (mySayT > 0) mySayT -= dt;
      const G = window.E2Game;
      // coins always rain (they fade fast); peers render only when they share your world: the same room, or both outdoors
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i]; c.age += dt; c.vy += 60 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.age > 1.7) { coins.splice(i, 1); continue; }
        const cc = c;   // capture the coin itself: the old closure indexed coins[ci] at draw time, after splices (review item 17)
        list.push({ y: 1e7 + i, draw: () => {
          const X = Math.round(cc.x) - cam.x, Y = Math.round(cc.y) - cam.y;
          g.globalAlpha = cc.age > 1.3 ? Math.max(0, 1 - (cc.age - 1.3) / 0.4) : 1;
          const r = 2.6 * Math.abs(Math.cos(cc.age * 9 + cc.spin)) + 0.8;
          g.fillStyle = '#f6c945'; g.strokeStyle = '#a8741a'; g.lineWidth = 0.6;
          g.beginPath(); g.ellipse(X, Y, r, 3.1, 0, 0, 7); g.fill(); g.stroke();
          g.globalAlpha = 1;
        } });
      }
      if (!G) return;
      const mw = myW();
      const nowMs = Date.now();
      for (const p of peers.values()) samplePeer(p, dt, nowMs);
      // An immediate extra packet when I start, stop or turn (review item 2)
      if (G.P) { const mp2 = myPos(); if (mp2) { const mvNow = lastFramePos ? Math.hypot(mp2.x - lastFramePos.x, mp2.y - lastFramePos.y) > 0.5 : false; const dirNow = G.P.car ? G.P.car.dir : G.P.dir; if (mvNow !== wasMoving || (mvNow && dirNow !== lastDir)) { try { sendState(false); } catch (e) {} } wasMoving = mvNow; lastDir = dirNow; lastFramePos = { x: mp2.x, y: mp2.y }; } }
      if (G.cars) {
        for (const ci of netDriven) { const c = G.cars[ci]; if (c && c !== G.P.car) { c.remote = null; c.v = 0; c.ix = 0; c.iy = 0; } }
        netDriven.clear();
        for (const [pid, p] of peers) {
          if ((p.w || '') !== mw || !(p.cv >= 0)) continue;
          const c = G.cars[p.cv]; if (!c || c === G.P.car) continue;
          c.remote = pid; netDriven.add(p.cv);
          // The car sits on its driver's interpolated position and takes
          // the driver's sampled velocity (review items 2 and 3):
          // frame-rate independent, and drawCar's diagonal test now reads
          // a true unit heading instead of a per-frame displacement.
          c.x = p.x; c.y = p.y;
          c.dir = p.dir;
          c.v = Math.hypot(p.vx || 0, p.vy || 0);
          c.ix = c.v > 2 ? (p.vx || 0) / c.v : 0; c.iy = c.v > 2 ? (p.vy || 0) / c.v : 0;
          if (c.kind === 'monster' && Math.abs(c.v) > 20) { if (G.squishAt) G.squishAt(c.x, c.y, 34); if (G.treeAt) G.treeAt(c.x, c.y); if (G.carAt) G.carAt(c.x, c.y); }
        }
      }
      const tr = g.getTransform();
      const vwU = tr.a ? g.canvas.width / tr.a : 480, vhU = tr.a ? g.canvas.height / tr.a : 320;
      for (const [pid, p] of peers) {
        if ((p.w || '') !== mw) continue;
        let ax = p.x, ay = p.y;
        if ((p.cv >= 0 || p.pr >= 0) && G.cars) { const carA = G.cars[p.cv >= 0 ? p.cv : p.pr]; if (carA) { ax = carA.x; ay = carA.y; if (p.pr >= 0) { let seated = false; if (G.rideSeats) { let si = 0; for (const [pid2, q] of peers) if (pid2 !== pid && q.pr === p.pr && pid2 < pid) si++; if (G.P && G.P.ride === carA && myId < pid) si++; const st = G.rideSeats(carA); if (st && st.length) { const so = st[Math.min(si, st.length - 1)]; ax = carA.x + so[0]; ay = carA.y + so[1]; seated = true; } } if (!seated) { let drv = null; for (const q of peers.values()) if (q.cv === p.pr) { drv = q; break; } if (drv) { ax = carA.x + (p.x - drv.x); ay = carA.y + (p.y - drv.y); } else if (G.P && G.P.car === carA) { const mp = myPos(); if (mp) { ax = carA.x + (p.x - mp.x); ay = carA.y + (p.y - mp.y); } } } } } }
        if (p.x < cam.x - 40 || p.y < cam.y - 60 || p.x > cam.x + vwU + 40 || p.y > cam.y + vhU + 60) continue;
        list.push({ y: ((p.cv >= 0 || p.pr >= 0) && ((G.cars || [])[p.cv >= 0 ? p.cv : p.pr] || {}).balloon || ((G.cars || [])[p.cv >= 0 ? p.cv : p.pr] || {}).fly) ? 99999 : (p.pr >= 0 && (G.cars || [])[p.pr] ? (G.cars || [])[p.pr].y + 8 : p.y + ((p.cv >= 0 || p.pr >= 0) ? 8 : 0.05)), draw: () => { const car = (p.cv >= 0 ? (G.cars || [])[p.cv] : p.pr >= 0 ? (G.cars || [])[p.pr] : null), lift = car && (car.balloon || car.fly) ? (car._lift || 0) : 0; if (p.cv >= 0 || p.pr >= 0) { if (G.drawHead) { if (p.pr >= 0) G.drawHead(p.c, car ? car.dir : p.dir, Math.round(ax) - cam.x, Math.round(ay) - cam.y - ((car && car.kind === 'plane' ? 2 : car && (car.balloon || car.fly) ? 18 : car && (car.kind === 'rickshaw' || car.kind === 'bike') ? 24 : car && car.kind === 'cigarette' ? 2 : car && car.kind === 'tractor' ? 2 : car && car.kind === 'monster' ? 2 : 13) + lift), car && car.kind === 'monster' ? 13 : 19); else { const cd = car ? car.dir : p.dir, dk = car && car.ix !== undefined && Math.abs(car.ix) > .25 ? (car.ix > 0 ? 2 : 1) : cd, cigSeat = car && car.kind === 'cigarette' ? (G.cigSeatAt ? G.cigSeatAt(car) : G.seatAt ? G.seatAt(car, 3, 3.5, true) : null) : null, ferrySeat = car && car.kind === 'ferry' && G.ferrySeatAt ? G.ferrySeatAt(car) : null, planeSeat = car && car.kind === 'plane' && G.seatAt ? G.seatAt(car, 3, 0) : null, tracSeat = car && car.kind === 'tractor' && G.seatAt ? G.seatAt(car, -4, 0) : null; G.drawHead(p.c, p.dir, Math.round(car ? car.x : p.x) - cam.x + (tracSeat ? Math.round(tracSeat[0] - car.x) : planeSeat ? Math.round(planeSeat[0] - car.x) : cigSeat ? Math.round(cigSeat[0] - car.x) : car && car.kind === 'rickshaw' ? (cd === 1 ? 10 : cd === 2 ? -10 : 0) : car && car.kind === 'foodtruck' ? (p.dir === 2 ? 48 : -48) : ferrySeat ? Math.round(ferrySeat[0] - car.x) : car && car.kind === 'ferry' ? (dk === 2 ? 30 : -30) : 0), Math.round(car ? car.y : p.y) - cam.y - (tracSeat ? Math.round(car.y - tracSeat[1]) + (car.dir === 0 ? 13 : 7) : planeSeat ? Math.round(car.y - planeSeat[1] + lift) : cigSeat ? Math.round(car.y - cigSeat[1]) : car && (car.balloon || car.fly) ? 18 + lift : car && car.kind === 'foodtruck' ? 50 : ferrySeat ? Math.round(car.y - ferrySeat[1]) : car && car.kind === 'ferry' ? 34 : car && car.kind === 'monster' ? (cd === 0 || cd === 3 ? 47 : 52) : car && car.kind === 'rickshaw' ? 26 : 13), car && car.balloon ? 17 : car && car.kind === 'monster' ? 13 : 19); } } else drawChar(p.c, p.x, p.y - 10, p.dir, 0, false, false, p.of); tagQueue.push({ cam, x: ax, y: ay + 18 - lift, p, isMe: false }); } else { drawChar(p.c, p.x, p.y, p.dir, p.mv ? (p.t | 0) % 4 : 0, false, p.mv, p.of); tagQueue.push({ cam, x: p.x, y: p.y, p, isMe: false }); } } });

      }
      if (mySayT > 0 && mySay) tagQueue.push({ cam, meSay: true });
    }
  };
  window.E2TipSend = n => { const v = Math.round(parseFloat(n) || 0); if (v > 0) { if (!gpTok()) { needLogin('send real Tippy tips'); return; } realRain(v); } };
  /* E2 Radio requests: ask G Love (in the talk panel) and the request rides
     the presence as rd, so every player hears it, island wide. */
  window.E2RadioRequest = key => {
    local.rd = { k: key, t: Date.now() };
    if (window.E2RadioPlay) E2RadioPlay(key, myName());
    try { sendState(true); } catch (e) {}
  };
  const bFullEl = document.getElementById('bFull'); if (bFullEl) bFullEl.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else document.documentElement.requestFullscreen().catch(() => {}); });
  // Character ids currently played by REAL people (Dave, Nov 22 2026: the
  // NPC talk panel "should not show for REAL players"). game.js uses this to
  // keep a character's NPC twin out of sight and out of the talk rotation
  // while the real person is in the world.
  window.E2LiveChars = () => { if (!liveCharsCache) { const s = new Set(); for (const p of peers.values()) if (p.cOK) s.add(p.c); liveCharsCache = s; } return liveCharsCache; };
  window.E2NetDbg = { peers, get net() { return netOn; }, get myId() { return myId; }, get coins() { return coins.length; }, inject: (topic, payload) => onMsg(topic, payload), openChat, myPos, state: () => currentState(), myW, radioRequest: window.E2RadioRequest };
})();

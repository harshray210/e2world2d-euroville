'use strict';
/* E2 World 2D talk system (Muse's UI layer, Nov 16 2026, Dave's order):
   walk up to any character, tap ACTION, and the game controls get out of
   the way. A clean conversation sheet slides up: their face, their name,
   the conversation in big text, tappable reply chips, and a real text box
   where you can type or dictate anything. Characters answer about their
   job, the island, and where people are, in their own voice. G Love takes
   song requests here too: pick a song and it plays over E2 Radio for the
   whole island (the request rides the net.js presence as rd, music.js
   does the playing). game.js routes talk actions here when E2Talk
   exists and falls back to the old dialog cards when it does not. */
(function () {
  const $ = s => document.querySelector(s);
  const style = document.createElement('style');
  style.textContent = `
#talkPanel{position:fixed;left:50%;right:auto;bottom:10px;transform:translateX(-50%);width:clamp(300px,60%,860px);z-index:70;background:#0f1e3c;border:3px solid #ffd23f;border-radius:24px;box-shadow:0 -18px 50px rgba(0,0,0,.55);padding:10px 16px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;max-height:66vh;font-family:var(--ui,system-ui)}
#talkPanel[hidden]{display:none}
#talkPanel .tk-grab{width:44px;height:5px;border-radius:3px;background:rgba(255,255,255,.35);margin:0 auto 10px}
#talkPanel header{display:flex;align-items:center;gap:12px}
#tkFace{width:58px;height:58px;border-radius:50%;border:3px solid #ffd23f;object-fit:cover;background:#8fd0f6;flex:none}
#tkWho{flex:1;min-width:0}
#tkName{display:block;color:#ffd23f;font-weight:900;font-size:20px;letter-spacing:.05em}
#tkSub{display:block;color:#9fb4e0;font-size:12.5px;font-weight:600;margin-top:1px}
#tkX{width:38px;height:38px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:transparent;color:#fff;font:800 17px/1 var(--ui,system-ui);cursor:pointer;flex:none}
#tkLog{margin-top:12px;display:flex;flex-direction:column;gap:9px;overflow-y:auto;padding-right:2px}
.tk-b{max-width:88%;padding:10px 14px;font-size:17.5px;line-height:1.4;color:#fff;overflow-wrap:break-word}
.tk-him{align-self:flex-start;background:rgba(255,255,255,.09);border-radius:17px 17px 17px 4px}
.tk-me{align-self:flex-end;background:#2f6fe0;border-radius:17px 17px 4px 17px;font-size:16px}
#tkChips{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.tk-chip{border:1.5px solid #ffd23f;color:#ffd23f;background:rgba(255,210,63,.08);font-weight:700;font-size:14px;padding:8px 13px;border-radius:999px;cursor:pointer;font-family:inherit}
#tkSongs{display:flex;flex-direction:column;gap:8px;margin-top:12px}
#tkSongs[hidden]{display:none}
.tk-grp{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#9fb4e0;font-weight:800;margin-top:4px}
.tk-song{text-align:left;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.22);color:#fff;font-weight:700;font-size:15.5px;padding:11px 14px;border-radius:14px;cursor:pointer;font-family:inherit}
.tk-song small{display:block;color:#9fb4e0;font-weight:600;font-size:12px;margin-top:1px}
#tkForm{display:flex;gap:9px;margin-top:12px}
#tkIn{flex:1;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);border-radius:999px;color:#fff;font-size:16px;padding:12px 16px;font-family:inherit;min-width:0}
#tkIn::placeholder{color:rgba(255,255,255,.5)}
#tkForm button{background:#ffd23f;color:#0f1e3c;border:0;font-weight:900;font-size:16px;padding:0 21px;border-radius:999px;cursor:pointer;font-family:inherit}
body.talking #hudL,body.talking #hudR,body.talking #stick,body.talking #bAct,body.talking #bChatT,body.talking #prompt,body.talking #dialog{display:none!important}
`;
  document.head.append(style);
  const panel = document.createElement('section');
  panel.id = 'talkPanel'; panel.hidden = true; panel.setAttribute('aria-label', 'Conversation');
  panel.innerHTML = `<div class="tk-grab"></div>
<header><img id="tkFace" alt=""><div id="tkWho"><b id="tkName"></b><span id="tkSub"></span></div><button id="tkX" type="button" aria-label="Close">✕</button></header>
<div id="tkLog"></div>
<div id="tkSongs" hidden></div>
<div id="tkChips"></div>
<form id="tkForm"><input id="tkIn" maxlength="500" autocomplete="off"><button type="submit">Send</button></form>`;
  document.body.append(panel);
  const log = panel.querySelector('#tkLog'), chipsEl = panel.querySelector('#tkChips'),
    songsEl = panel.querySelector('#tkSongs'), input = panel.querySelector('#tkIn');

  const ROLES = { mike: 'CEO trainee', sam: 'West Dock welcome crew', sally: 'Singer', dinesh: 'Lead dev', chadwick: 'Gym owner', henri: 'Designer', glove: 'E2 Radio DJ', harsh: 'Builder', jen: 'The Chateau', marty: 'Around town', jah: 'Around town', ray: 'Musician', dave: 'Built this place' };
  const JOBS = {
    mike: 'I am the CEO trainee. I learn the business, run the Studio errands, and one day, allegedly, all of this is mine.',
    sam: 'I am the welcome crew at West Dock, first face you see on E2. I greet new arrivals, point people at the good stuff, and I run the island socials on the side. Ask me anything: what to do, where to go, how to earn pesos.',
    sally: 'I sing lead. Studio sessions by day, the Amphitheater show by night. Come hear us.',
    dinesh: 'Lead dev. I wrote half of this island in my head before breakfast. The other half is still loading.',
    chadwick: 'I own the gym down by the beach road. Believe. That is the whole talk, and it still takes an hour.',
    henri: 'I am the designer. Every color on this island started as a swatch on my board in the Design Room.',
    glove: 'I am the voice of E2 Radio. I keep the island sounding good, and I take requests. Ask me for a song and it plays for everyone.',
    harsh: 'I build. Maps, stores, whole new corners of the island. V 0.3 is mine.',
    dave: 'I built this place. The island, the office, all of it. Then I put myself in a room in the Chateau, as one does.'
  };
  const WHERE = {
    mike: 'Mike is right here in La Oficina, mostly. Trainee duties keep him close to the desks.',
    sam: 'Sam keeps the welcome post at West Dock, right where the ferry ties up. First face every arrival sees.',
    sally: 'Sally is in La Oficina by day and at the Amphitheater by night.',
    dinesh: 'Dinesh is usually at his desk in La Oficina, or over at the Library.',
    chadwick: "Chadwick is either here in the office or at his gym down by the beach road.",
    henri: "Henri is in his Design Room, the east side of La Oficina, by the big board.",
    glove: 'G Love is between studios right now. Dave is picking his next spot.',
    harsh: 'Harsh is out building somewhere on the island. Check the newest corners first.',
    steve: "Steve is at his desk in La Oficina, the one with the gold coin. He hands out the paid work.",
    dave: 'Dave is everywhere. He built the place. There is even a Dave in the Chateau, in Dave\'s Room.',
    jen: 'Jen is around the Chateau, on Main Street.',
    ray: 'Ray is usually near the station or the studio.',
    marty: 'Marty gets around. Try Tawny Square first.',
    jah: 'Jah gets around the island. Try the Studio first.'
  };
  const NAMES = { mike: 'mike', sam: 'sam', sally: 'sally', dinesh: 'dinesh', chadwick: 'chadwick', chad: 'chadwick', henri: 'henri', henry: 'henri', glove: 'glove', 'g love': 'glove', harsh: 'harsh', steve: 'steve', dave: 'dave', jen: 'jen', ray: 'ray', marty: 'marty', jah: 'jah' };
  let cur = null, pinT = 0, greeted = {};
  /* ----- Sam real chat (Dave's order, Nov 20 2026): talking to Sam is a
     real conversation with Muse as Sam, not canned lines. Her turns ride
     the pipe as enveloped asks carrying the recent thread, a dedicated
     watcher answers as Sam (usually under a minute), and the panel keeps
     her thread when you walk away and come back. ----- */
  let samCid = null, samTurns = [], samBubbles = [];
  function samEnvelope(text) {
    if (!samCid) samCid = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const hist = samTurns.slice(-9).map(t2 => (t2.who === 'me' ? 'Player: ' : 'Sam: ') + String(t2.text).replace(/\s+/g, ' ').slice(0, 220)).join('\n');
    return '[e2world2d-samchat:' + samCid + ']\n' + hist;
  }
  let awaitingTask = false, taskPollT = 0;
  const pendingTasks = {};

  /* ---------- real state: office chat answers from the live mission and the real board ----------
     Mission state comes from game.js's own poller through window.E2Room (no second poller).
     The board is fetched on first need and cached for a minute. Questions no intent covers
     escalate through the pipe's /ask with this NPC's persona, and the real answer lands
     back in this thread when the watcher replies. */
  const DISPLAY = { mike: 'Mike', sally: 'Sally', dinesh: 'Dinesh', sam: 'Sam', chadwick: 'Chadwick', harsh: 'Harsh', henri: 'Henri', haddie: 'Haddie', hank: 'Hank', ermalieh: 'Ermalieh', glove: 'G Love', steve: 'Steve', dave: 'Dave', jen: 'Jen', ray: 'Ray', marty: 'Marty', jah: 'Jah' };
  function pipeUrl() { return (window.E2Room && window.E2Room.pipe) || 'https://agentcraft-room.dlaneycreative.workers.dev'; }
  function liveMission() {
    try { const m = window.E2Room ? window.E2Room.mission() : null; return (m && m.active && m.tasks && m.tasks.length) ? m : null; } catch (e) { return null; }
  }
  function ownTasks(m, id) { return m ? m.tasks.filter(x => x.owner === id) : []; }
  function shortTitle(s) { const v = String(s || '').replace(/\s+/g, ' ').trim(); return v.length > 72 ? v.slice(0, 70).trim() + '...' : v; }
  function ownSentence(t) {
    if (t.status === 'doing') return 'I am working on "' + t.title + '"';
    if (t.status === 'review') return 'my "' + t.title + '" is in review';
    if (t.status === 'done') return 'I finished "' + t.title + '"';
    return 'I have "' + t.title + '" queued up';
  }
  function taskSentence(name, t) {
    if (t.status === 'doing') return name + ' is working on "' + t.title + '"';
    if (t.status === 'review') return name + ' has "' + t.title + '" in review';
    if (t.status === 'done') return name + ' finished "' + t.title + '"';
    return name + ' has "' + t.title + '" queued up';
  }
  let boardCache = null, boardStamp = 0, boardWait = null;
  function getBoard() {
    if (boardCache && Date.now() - boardStamp < 60000) return Promise.resolve(boardCache);
    if (!boardWait) {
      boardWait = fetch(pipeUrl() + '/board').then(r => r.json()).then(j => {
        boardWait = null;
        if (j && j.ok && j.board && Array.isArray(j.board.sections)) { boardCache = j.board; boardStamp = Date.now(); return boardCache; }
        return null;
      }).catch(() => { boardWait = null; return null; });
    }
    return boardWait;
  }
  function gamePlanOf(b) { return b.sections.find(s => s.id === 'gameplan-team' || /game plan/i.test(s.name || '')) || null; }
  function cardList(sec, max) { return (sec.cards || []).slice(0, max).map(c => '"' + shortTitle(c.title) + '"'); }

  const UPDATE_OPEN = {
    mike: g => 'Here is the latest, straight from the board I keep. The mission is "' + g + '".',
    sam: g => 'Update time! Here is the latest. We are all on "' + g + '".',
    sally: g => 'Okay, the latest from the office. We are working on "' + g + '".',
    dinesh: g => 'Status check. Current mission: "' + g + '".',
    chadwick: g => 'Progress report. Believe in the process. The mission is "' + g + '".',
    henri: g => 'The current picture: we are working on "' + g + '".',
    glove: g => 'Live from La Oficina, here is your update. The mission is "' + g + '".',
    harsh: g => 'Here is where the build stands. The mission is "' + g + '".'
  };
  function projectUpdate(n) {
    const m = liveMission();
    if (m) {
      const open = (UPDATE_OPEN[n.id] || (g => 'Here is the latest. The mission is "' + g + '".'))(m.goal || 'the team mission');
      const bits = [open];
      for (const t of ownTasks(m, n.id)) bits.push(ownSentence(t) + '.');
      for (const t of m.tasks.filter(x => x.owner !== n.id).slice(0, 6)) bits.push(taskSentence(DISPLAY[t.owner] || t.owner || 'Someone', t) + '.');
      if (m.event) bits.push('Latest word: ' + m.event + (/[.!?]$/.test(m.event) ? '' : '.'));
      him(bits.join(' '));
      return;
    }
    him(n.id === 'sam'
      ? 'No live mission running right now, we are between missions. No making things up from me, let me show you what is actually on the big board.'
      : 'No live mission running right now, the office is between jobs. Let me pull up the real board instead.');
    getBoard().then(b => {
      const gp = b && gamePlanOf(b);
      if (gp && gp.cards && gp.cards.length) him('On the Game Plan: ' + cardList(gp, 4).join(', ') + (gp.cards.length > 4 ? ', and ' + (gp.cards.length - 4) + ' more' : '') + '.');
      else if (!b) him('The board did not answer just now either. Give it a moment and ask me again.');
      else him('The Game Plan is clear right now. A rare sight.');
    });
  }
  function selfWork(n, paidHint) {
    const m = liveMission();
    if (m) {
      const mine = ownTasks(m, n.id);
      if (mine.length) {
        const bits = ['My piece of "' + (m.goal || 'the mission') + '":'];
        for (const t of mine) bits.push(ownSentence(t) + '.');
        him(bits.join(' '));
      } else {
        him('This mission does not have a piece with my name on it. The team is on "' + (m.goal || 'the mission') + '", and I am on support duty, keeping the office humming.');
      }
      return;
    }
    him('No live mission right now, so nothing official on my plate.' + (paidHint ? ' For paid gigs, Steve at the gold coin desk still hands those out, and Dave approves every payout.' : ' When Mike posts a mission, my piece shows up right here.'));
  }
  function personWork(id, n) {
    const name = DISPLAY[id] || id;
    const m = liveMission();
    if (m) {
      const theirs = ownTasks(m, id);
      if (theirs.length) him(theirs.map(t => taskSentence(name, t)).join('. ') + '. That is on the current mission, "' + (m.goal || 'the team mission') + '".');
      else him(name + ' does not have a piece of the current mission ("' + (m.goal || 'the team mission') + '"). The rest of the team is carrying this one.');
      return;
    }
    getBoard().then(b => {
      const sec = b && b.sections.find(s => (s.name || '').toLowerCase() === name.toLowerCase());
      let msg = 'No live mission right now, so ' + name + ' is not on a tracked task.';
      if (sec && sec.cards && sec.cards.length) msg += ' On the big board, ' + name + "'s lane has: " + cardList(sec, 3).join(', ') + '.';
      else if (b) msg += ' Their lane on the big board is clear right now.';
      him(msg);
    });
  }
  function boardAnswer(n) {
    getBoard().then(b => {
      if (!b) { him('I tried to pull the big board just now and it did not answer. Give it a moment and ask me again.'); return; }
      const bits = [];
      const gp = gamePlanOf(b);
      if (gp && gp.cards && gp.cards.length) bits.push('The Game Plan on the real board: ' + cardList(gp, 5).join(', ') + '.');
      const lanes = b.sections.filter(s => s !== gp).map(s => (s.name || s.id) + ' has ' + ((s.cards || []).length) + (((s.cards || []).length) === 1 ? ' card' : ' cards'));
      if (lanes.length) bits.push('The lanes: ' + lanes.join(', ') + '.');
      const dn = (b.doneList || []).length;
      if (dn) bits.push(dn + (dn === 1 ? ' card is' : ' cards are') + ' in the done pile.');
      him(bits.length ? bits.join(' ') : 'The board is empty right now. A blank canvas.');
    });
  }
  function doneAnswer(n) {
    const m = liveMission();
    if (m) {
      const done = m.tasks.filter(t => t.status === 'done');
      if (done.length) him('Done so far on this mission: ' + done.map(t => (DISPLAY[t.owner] || t.owner) + ' finished "' + t.title + '"').join(', ') + '.');
      else him('Nothing on the current mission is marked done yet. We are mid flight on "' + (m.goal || 'the mission') + '".');
      return;
    }
    getBoard().then(b => {
      const dl = (b && b.doneList) || [];
      if (dl.length) him('No live mission right now. On the real board, the done pile has: ' + dl.slice(0, 3).map(c => '"' + shortTitle(c.title) + '"').join(', ') + (dl.length > 3 ? ', plus ' + (dl.length - 3) + ' more' : '') + '.');
      else if (b) him('No live mission right now, and the done pile on the board is empty. Fresh start energy.');
      else him('No live mission right now, and the board did not answer just now, so I cannot check the done pile.');
    });
  }
  function stateAnswer(n, t) {
    for (const name in NAMES) {
      if (t.includes(' ' + name + ' ') && /\b(working on|doing|task|busy|up to)\b/.test(t)) {
        const id = NAMES[name];
        if (id === n.id) selfWork(n, false); else personWork(id, n);
        return true;
      }
    }
    if (/\bany work\b/.test(t) || (/\b(work|job|jobs|task|tasks)\b/.test(t) && /\bfor me\b/.test(t))) { selfWork(n, true); return true; }
    if (/\bwhat are you (working on|doing)\b/.test(t) || /\bwhat is your (task|job|assignment)\b/.test(t) || /\byour (current )?(task|assignment)\b/.test(t)) { selfWork(n, false); return true; }
    if (/\b(update|status|progress|briefing)\b/.test(t) || /\bcurrent projects\b/.test(t) || /\bwhat is happening\b/.test(t) || /\bhow is (it|the mission|the project) going\b/.test(t) || /\bprojects\b/.test(t)) { projectUpdate(n); return true; }
    if (/\bboard\b/.test(t) || /\bwhat is planned\b/.test(t) || /\bgame plan\b/.test(t) || /\broadmap\b/.test(t)) { boardAnswer(n); return true; }
    if (/\b(done|finished|completed)\b/.test(t) && /\b(what|anything|got|so far|lately|already)\b/.test(t)) { doneAnswer(n); return true; }
    return false;
  }

  /* ----- real brain escalation: anything else that is a question goes up the pipe ----- */
  const CHECK_LINE = {
    mike: 'Let me check on that for real, one sec.',
    sam: 'Ooh, good one. Let me check on that for real, give me a moment.',
    sally: 'Give me a sec, I will check on that for real.',
    dinesh: 'Let me look that up for real, one sec.',
    chadwick: 'Believe me, I will get you a real answer. One sec.',
    henri: 'One moment, let me check that properly, for real.',
    glove: 'Hold on, let me check the wires on that one, for real.',
    harsh: 'One sec, let me check on that for real.'
  };
  const lateAnswers = {};
  function deliverLate(n, text) {
    if (n.id === 'sam') samTurns.push({ who: 'sam', text });
    if (cur && cur.id === n.id && !panel.hidden) him(text);
    else (lateAnswers[n.id] = lateAnswers[n.id] || []).push(text);
  }
  function pollAnswer(n, id, tries) {
    const cap = n.id === 'sam' ? 160 : 60;
    if (tries >= cap) { deliverLate(n, 'Still no word back on that one, sorry. It is on the list, ask me again in a bit.'); return; }
    setTimeout(() => {
      fetch(pipeUrl() + '/answer?id=' + encodeURIComponent(id)).then(r => r.json()).then(j => {
        if (j && j.status === 'answered' && j.answer) deliverLate(n, j.answer);
        else pollAnswer(n, id, tries + 1);
      }).catch(() => pollAnswer(n, id, tries + 1));
    }, n.id === 'sam' ? 2500 : 8000);
  }
  function escalate(n, q) {
    him(CHECK_LINE[n.id] || 'Let me check on that for real, one sec.');
    let outQ = q;
    if (n.id === 'sam') { samTurns.push({ who: 'me', text: q }); outQ = samEnvelope(q); }
    fetch(pipeUrl() + '/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: outQ, persona: n.id, ts: Date.now() }) })
      .then(r => r.json())
      .then(j => { if (!j || !j.ok || !j.id) throw new Error('ask'); pollAnswer(n, j.id, 0); })
      .catch(() => him('Hmm, that one did not reach the real office. The line might be down. Try me again in a bit.'));
  }
  function looksLikeQuestion(q) {
    const s = q.trim().toLowerCase();
    if (s.indexOf('?') >= 0) return true;
    return /^(what|who|when|where|why|how|which|whose|can|could|would|should|do|does|did|is|are|was|were|will|tell me|name)\b/.test(s);
  }

  /* ----- real tasks for Mike (Dave's order, Nov 18 2026): talk to Mike in
     La Oficina, hand him a job in plain words, and Muse does it for real.
     The task rides the same pipe as the /ask escalation above, because /ask
     is the only pipe channel with a result the game can read back
     (GET /answer?id=). The pipe Worker keeps only question/persona/ts, so
     the routing facts ride inside the question text as an envelope:
     "[e2world2d-talk:<cid>] <task text>", persona "mike" is the assignee,
     and the POST body also carries source/assignee/cid fields for the day
     the Worker keeps them. The Muse side (cron "Mike in-game tasks",
     every 10 min) picks up enveloped asks, does the work, and posts the
     result through POST /answer starting with the tag "[task-done]",
     which is how this panel tells a finished job apart from an interim
     answer (the room watcher may answer the ask as a question first;
     that shows as a quick word and the real result still lands after). */
  const TASK_DONE_TAG = '[task-done]';
  function startTaskAsk() {
    if (!cur || cur.id !== 'mike') return;
    awaitingTask = true;
    him('You got it, boss. Tell me the job in one message, plain words, and I will file it for real. Muse picks it up, does the work, and I report back right here the moment it is done.');
  }
  function fileTask(n, text) {
    const cid = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    him('Filing that now...');
    fetch(pipeUrl() + '/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: '[e2world2d-talk:' + cid + '] ' + text, persona: 'mike', source: 'e2world2d-talk', assignee: 'mike', cid, ts: Date.now() }) })
      .then(r => r.json())
      .then(j => {
        if (!j || !j.ok || !j.id) throw new Error('ask');
        pendingTasks[j.id] = { cid, text, n, tries: 0, interim: false };
        him('Filed for real: "' + shortTitle(text) + '". Muse has it now. I will keep an eye on it and tell you right here the moment it is done.');
        startTaskPoll();
      })
      .catch(() => him('That did not file. The office line did not answer, so nothing was sent. Your words were: "' + text + '". Try again in a bit.'));
  }
  function startTaskPoll() { if (!taskPollT) taskPollT = setInterval(pollTasks, 20000); }
  function pollTasks() {
    const ids = Object.keys(pendingTasks);
    if (!ids.length) { clearInterval(taskPollT); taskPollT = 0; return; }
    for (const id of ids) {
      const tk = pendingTasks[id]; if (!tk) continue;
      tk.tries += 1;
      fetch(pipeUrl() + '/answer?id=' + encodeURIComponent(id)).then(r => r.json()).then(j => {
        if (!pendingTasks[id]) return;
        if (j && j.status === 'answered' && j.answer) {
          if (j.answer.indexOf(TASK_DONE_TAG) === 0) {
            delete pendingTasks[id];
            deliverLate(tk.n, 'Done: "' + shortTitle(tk.text) + '". ' + j.answer.slice(TASK_DONE_TAG.length).trim());
            return;
          }
          if (!tk.interim) {
            tk.interim = true;
            deliverLate(tk.n, 'Quick word on your job ("' + shortTitle(tk.text) + '"): ' + j.answer);
          }
        }
        if (pendingTasks[id] && tk.tries >= 180) {
          delete pendingTasks[id];
          deliverLate(tk.n, 'Still no final word on your job ("' + shortTitle(tk.text) + '"). It is filed and on the list. Ask me again later and I will check.');
        }
      }).catch(() => {});
    }
  }

  function blockyFace(n) {
    if (n._bf) return n._bf;
    const L = n.look || {}, c = document.createElement('canvas'); c.width = 96; c.height = 96;
    const q = c.getContext('2d');
    q.fillStyle = '#f4e8d0'; q.fillRect(0, 0, 96, 96);
    q.fillStyle = L.shirt || '#2b5ea7'; q.fillRect(18, 74, 60, 22);
    q.fillStyle = L.skin || '#e8b48c'; q.fillRect(28, 24, 40, 42);
    q.fillStyle = L.hair || '#2a1c12'; q.fillRect(28, 24, 40, 11); q.fillRect(28, 24, 6, 20); q.fillRect(62, 24, 6, 20);
    q.fillStyle = '#221a14'; q.fillRect(39, 46, 5, 7); q.fillRect(53, 46, 5, 7); q.fillRect(43, 58, 11, 3);
    n._bf = c.toDataURL();
    return n._bf;
  }
  function faceFor(n) {
    const G = window.E2Game;
    try {
      if (n.face) return n.face;
      if (n.blocky && n.look) return blockyFace(n);
      if (G && n.kind && G.critterFace) return G.critterFace(n.kind);
      if (G && G.face) return G.face(n.id);
    } catch (e) {}
    return '';
  }
  function subFor(n) {
    const G = window.E2Game, room = G && G.room ? G.room() : null;
    const place = room ? room.name : 'E2 World';
    if (n.blocky) return 'Main Street';
    return (ROLES[n.id] ? ROLES[n.id] + ' · ' : '') + place;
  }
  function bubble(cls, text) {
    const d = document.createElement('div');
    d.className = 'tk-b ' + cls; d.textContent = text;
    log.append(d);
    log.scrollTop = log.scrollHeight;
    if (cur && cur.id === 'sam') samBubbles.push({ cls, text });
    return d;
  }
  function him(text) { bubble('tk-him', text); }
  function me(text) { bubble('tk-me', text); }

  function answer(q) {
    const n = cur; if (!n) return;
    const t = ' ' + q.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ';
    const sayLine = () => { const L = n.lines && n.lines.length ? n.lines : ['...']; him(L[(n.li = (n.li || 0) + 1) % L.length]); };
    if (n.id === 'glove' && /\bstop\b/.test(t) && /\b(music|song|playing|radio)\b/.test(t)) { songsEl.hidden = true; if (window.E2RadioRequest) E2RadioRequest('stop'); else if (window.E2RadioStop) E2RadioStop(); setTimeout(() => him('You got it. Music is off, baby. \u{1F4FB}'), 450); return; }
    if (/\b(play|request|song|music|dj)\b/.test(t) && n.id === 'glove') { if (!tryPlaylistByName(t) && !trySongByName(t)) openSongMenu(); return; }
    if (/\b(play|request)\b.*\bsong\b/.test(t) || (/\bsong\b/.test(t) && /\bplay\b/.test(t))) {
      him('Song requests go through G Love. He runs E2 Radio, the station right by the E2 Garden. Walk up to his booth and ask him.');
      return;
    }
    if (ROLES[n.id] && stateAnswer(n, t)) return;
    for (const name in NAMES) {
      if (t.includes(' ' + name + ' ') && /\b(where|find|see|seen)\b/.test(t)) {
        const id = NAMES[name];
        if (id === n.id) { him('You are looking at me. I am right here.'); return; }
        him(WHERE[id] || 'They get around the island. The people button up top shows who is around.');
        return;
      }
    }
    if (/\b(where|what)\b/.test(t) && /\b(live|from|street|neighborhood|house)\b/.test(t)) { him(n.fact || 'Right here on the island. Main Street is home base for me.'); return; }
    if (/\b(what do you do|your job|your work|who are you|about yourself|do here)\b/.test(t)) { him(n.job || JOBS[n.id] || (n.lines && n.lines[0]) || 'I help keep the island running.'); return; }
    if (/\bwhat\b/.test(t) && /\b(like|favorite|favourite|enjoy|love)\b/.test(t)) { him(n.fact || 'Main Street, good people, and a slow morning. That is my favorite combo.'); return; }
    if (/\b(work|job|jobs|bounty|bounties|money|pesos|paid|earn)\b/.test(t) && /\b(any|for me|get|need|want|have)\b/.test(t)) {
      him('Steve hands out the paid work. His desk is in La Oficina, the one with the gold coin on it. Everything pays in pesos, and Dave approves every payout.');
      return;
    }
    if (/\b(design|colors|look|style)\b/.test(t)) { him('Henri owns the look of E2. His board in the Design Room opens the whole design language page. Worth a look.'); return; }
    if (/\b(radio|station)\b/.test(t)) { him('E2 Radio is G Love\'s station, right by the E2 Garden. He takes requests, and the whole island hears them.'); return; }
    if (/\b(gym|lift|workout|muscle)\b/.test(t)) { him('Chadwick\'s Gym is down by the beach road. Believe. That is the whole talk.'); return; }
    if (/\b(train|express)\b/.test(t)) { him('The E2 Express loops the whole island. Hop on at any stop, hop off when you see something good.'); return; }
    if (/\b(farm|animal|chicken|cow|pig|sheep)\b/.test(t)) { him('E2 Farm is on the west side. Bessie the cow runs the place, whatever the chickens tell you.'); return; }
    if (/\b(thank|thanks|great|nice|cool|awesome)\b/.test(t)) { him('Any time. That is what I am here for.'); return; }
    if (/\b(bye|goodbye|see you|later)\b/.test(t)) { him('See you around the island.'); setTimeout(closeTalk, 900); return; }
    if (n.id === 'sam' && samGuide(t)) return;
    if (/\b(hi|hello|hey|hola|bonjour|morning|afternoon)\b/.test(t)) { him('Hey! Good to see you. Ask me what I do, or where somebody is.'); return; }
    if (/\b(name)\b/.test(t) && /\b(your|you)\b/.test(t)) { him('I am ' + n.name + '. ' + (n.job || JOBS[n.id] || '')); return; }
    if (/\b(love|like)\b/.test(t)) { him('Ha! Noted. The island thanks you.'); return; }
    if (n.id === 'sam') { escalate(n, q); return; } // Sam's typed chat is a real conversation (Nov 20): anything the local guide and the friendly handlers miss goes to her brain, statements included
    if (ROLES[n.id] && looksLikeQuestion(q)) { escalate(n, q); return; }
    sayLine();
  }

  /* ----- Sam's island guide (Dave's order, Nov 23 2026: Sam is the West Dock
     greeter and "can tell people what to do and where to go and how to make
     money and everything like that"). These answers are instant and local, in
     her voice, in NEW world coordinates (after the Nov 23 west extension).
     Anything they miss still escalates to her real brain through the pipe. */
  function samGuide(t) {
    const money = /\b(money|peso|pesos|earn|paid|rich|coin|coins|cash)\b/.test(t);
    if (money && /\b(resort|island|boat|ferry|sail|ticket|trip|vacation|holiday)\b/.test(t)) { him('The Resort Island is the pretty one west of here, all by itself in the open sea. No ticket, no fare: take any boat from West Dock or the E2 Marina and sail west, you cannot miss it. Villa, pool, cabanas, its own little dock. And it costs zero pesos, so keep your money for snacks.'); return true; }
    if (/\b(resort|new island|other island|private island)\b/.test(t)) { him('The Resort Island! Brand new, west of West Dock in the open sea. Sail any boat west and you will see it: a villa, a pool you can actually swim in, cabanas, beach chairs, and a dock on its south side. My favorite day trip on E2.'); return true; }
    if (/\b(boat|ferry|sail|marina)\b/.test(t)) { him('Boats are free and easy. The West Ferry is tied up right here at West Dock, the cigarette boat floats just north of it, and there are speedboats at the E2 Marina on the south shore. Walk up, press E to hop in, steer with the arrow keys. The Resort Island to the west is the trip everyone is making right now.'); return true; }
    if (/\b(welcome coin|free coin|daily coin)\b/.test(t)) { him('The Welcome Coin is inside the Welcome Center, the big building right behind me at West Dock. Step in, grab the coin, one peso a day. It is how everybody starts.'); return true; }
    if (/\b(garage|monster truck|vehicles|car collection)\b/.test(t)) { him('The Garage! Big building with the orange sign, south of Second Street. It is stuffed with vehicles: a fire truck, race cars, go-karts, tractors, even the island ambulance. And my monster truck parks on the forecourt out front, the blue one. The keys are in it, take it for a spin, just bring it back with a full tank of fun.'); return true; }
    if (/\b(gallery|paintings|art|mural|pictures)\b/.test(t)) { him('The Gallery is on Second Street, come on in, it is open now! There is a huge mural of all of us that says Everyone Is Welcome, plus old photos, coast paintings, and sports pictures. New pictures go up on the walls all the time, so check back.'); return true; }
    if (money || /\b(job|jobs|work|gig|gigs|bounty|bounties)\b/.test(t)) { him('Making pesos, the full tour: one, the Welcome Coin inside the Welcome Center behind me pays a peso a day, start there. Two, mow the farm field west of town with the tractor, every patch pays and the whole island shares the field. Three, Steve in La Oficina hands out real paid work at the desk with the gold coin, and Dave approves every payout. Four, watch the sky for airdrops, they land all over the island. Five, the Orange Store pays for help too. Start with the coin, then come back and tell me how it went.'); return true; }
    if (/\b(what|things|stuff)\b/.test(t) && /\b(do|fun|first|start|begin)\b/.test(t) || /\b(new|lost|help|guide|tour)\b/.test(t) && /\b(here|start|do)\b/.test(t)) { him('First day on E2? Here is my route: grab the Welcome Coin inside the Welcome Center behind me. Walk Main Street east and meet everybody, talking to four people opens the Sky Portal. Mow a few rows at the farm for your first real pesos. Then take a boat from this dock west to the Resort Island for sunset. Hungry after? Punjabi Dhaba and Kain Tayo are on Main Street, and the Corner Grocery is right there too.'); return true; }
    if (/\b(sky|fly|flying|balloon|plane|portal|clouds)\b/.test(t)) { him('Sky World is up above the island, a whole second place in the clouds. Two ways up: the Sky Portal opens once you have talked to four people, or fly the hot air balloon or the RC plane up to the top left corner of the map. The balloon sits by the Studio, east side of the island.'); return true; }
    if (/\b(farm|mow|mowing|tractor|cow|animals)\b/.test(t)) { him('E2 Farm is west of town, south of Main Street. Hop on the tractor and mow the field, every patch you clear pays pesos and everyone shares the same field. Bessie the cow supervises. She is fair but firm.'); return true; }
    if (/\b(airdrop|air drop|crate|drops|falling)\b/.test(t)) { him('Airdrops fall all over the island, inside and out. When you hear one is coming, run for the marker and be the first to grab it. They pay out real pesos through Tippy, minus a tiny fee.'); return true; }
    if (/\b(food|eat|hungry|restaurant|lunch|dinner|snack)\b/.test(t)) { him('Hungry? Main Street has you: Punjabi Dhaba for curry, Kain Tayo for Filipino plates, and the Corner Grocery if you want to stock up. All a short walk east from this dock.'); return true; }
    if (/\b(shop|shopping|store|buy|groceries)\b/.test(t)) { him('Two stops: the Corner Grocery on Main Street for food and supplies, and the Orange Store further east for the fun stuff. Both take pesos.'); return true; }
    if (/\b(office|oficina|steve|desk|computer)\b/.test(t)) { him('La Oficina is the office on Main Street, north side, east of the Bank. That is where the crew works: Mike takes real tasks if you talk to him, and Steve at the gold coin desk hands out the paid work.'); return true; }
    if (/\b(where am i|where is this|this place|welcome)\b/.test(t)) { him('You are at West Dock, the front door of E2. That is the Welcome Center behind me, Main Street runs east from here, and the whole island is yours to wander. I am Sam, I keep the welcome post. Ask me anything.'); return true; }
    return false;
  }

  /* ----- playlists (Dave's order, Nov 18 2026): G Love offers whole lists
     first. Picking one rides E2RadioRequest as 'pl:<id>', so it broadcasts
     over the presence rd exactly like a song and every player advances
     through the list on their own machine (music.js owns the engine). */
  function requestPlaylist(pl) {
    if (window.E2RadioRequest) E2RadioRequest('pl:' + pl.id);
    else if (window.E2RadioPlay) E2RadioPlay('pl:' + pl.id, 'you');
    setTimeout(() => him('You got it. The ' + pl.name + ' playlist is on, island wide. 📻'), 450);
  }
  function tryPlaylistByName(t) {
    let id = null;
    if (t.includes('playlist')) {
      if (t.includes('8 bit') || t.includes('8bit') || t.includes('nes')) id = '8bit';
      else if (t.includes('vibes') || t.includes('island')) id = 'island';
      else if (t.includes(' e2 ')) id = 'e2';
      else if (t.includes('chill') || t.includes('electronica')) id = 'chill';
    } else if (t.includes('island music') || t.includes('island vibes')) id = 'island';
    else if (t.includes('chill')) id = 'chill';
    if (!id) return false;
    const pl = (window.E2Playlists || []).find(p => p.id === id);
    if (!pl) return false;
    me('Play the ' + pl.name + ' playlist');
    requestPlaylist(pl);
    return true;
  }
  function openSongMenu() {
    const pls = window.E2Playlists || [];
    songsEl.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'tk-b tk-him'; head.textContent = 'Playlists first, or pick a single song:';
    songsEl.append(head);
    if (pls.length) {
      const gl = document.createElement('div'); gl.className = 'tk-grp'; gl.textContent = 'Playlists'; songsEl.append(gl);
      for (const pl of pls) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'tk-song';
        b.textContent = pl.name + ' playlist';
        const sm = document.createElement('small'); sm.textContent = pl.id === 'island' ? pl.keys.length + ' tracks, reggae radio at the end' : pl.keys.length + ' tracks';
        b.append(sm);
        b.onclick = () => { songsEl.hidden = true; me('Play the ' + pl.name + ' playlist'); requestPlaylist(pl); };
        songsEl.append(b);
      }
    }
    const all = document.createElement('button');
    all.type = 'button'; all.className = 'tk-song'; all.textContent = 'See all songs';
    const asm = document.createElement('small'); asm.textContent = 'Every song and station, one by one'; all.append(asm);
    all.onclick = () => openSongs();
    songsEl.append(all);
    const no = document.createElement('button');
    no.type = 'button'; no.className = 'tk-song'; no.textContent = 'Never mind';
    no.onclick = () => { songsEl.hidden = true; };
    songsEl.append(no);
    songsEl.hidden = false;
    log.scrollTop = log.scrollHeight;
  }

  function trySongByName(t) {
    const songs = window.E2Songs || [];
    const alias = { marley: 'st-ragga', reggae: 'st-ragga', jazz: 'st-jazz', classical: 'st-classical', chill: 'st-chill', rock: 'st-kexp', seattle: 'st-kexp', easy: 'st-breeze', worship: 'liftme' };
    let key = null;
    for (const s of songs) {
      const words = s.title.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(w => w.length > 2);
      if (words.length && words.every(w => t.includes(w))) { key = s.key; break; }
    }
    if (!key) for (const a2 in alias) { if (t.includes(a2)) { key = alias[a2]; break; } }
    if (!key) return false;
    const s = songs.find(x => x.key === key); if (!s) return false;
    me('Play "' + s.title + '"');
    if (window.E2RadioRequest) E2RadioRequest(s.key);
    else if (window.E2RadioPlay) E2RadioPlay(s.key, 'you');
    setTimeout(() => him('You got it. "' + s.title + '" is going out over E2 Radio right now, island wide. \uD83D\uDCFB'), 450);
    return true;
  }

  function openSongs() {
    const songs = window.E2Songs || [];
    songsEl.innerHTML = '';
    if (!songs.length) { him('The record crate is empty right now. Try again in a bit.'); return; }
    const head = document.createElement('div');
    head.className = 'tk-b tk-him'; head.textContent = 'Pick one and it goes out over E2 Radio, for the whole island:';
    songsEl.append(head);
    let lastGrp = '';
    for (const s of songs) {
      if (s.grp && s.grp !== lastGrp) { lastGrp = s.grp; const gl = document.createElement('div'); gl.className = 'tk-grp'; gl.textContent = s.grp; songsEl.append(gl); }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tk-song';
      b.innerHTML = '';
      b.textContent = s.title;
      const sm = document.createElement('small'); sm.textContent = s.by || 'E2 Radio';
      b.append(sm);
      b.onclick = () => {
        songsEl.hidden = true;
        me('Play "' + s.title + '"');
        if (window.E2RadioRequest) E2RadioRequest(s.key);
        else if (window.E2RadioPlay) E2RadioPlay(s.key, 'you');
        setTimeout(() => him('You got it. "' + s.title + '" is going out over E2 Radio right now, island wide. 📻'), 450);
      };
      songsEl.append(b);
    }
    const no = document.createElement('button');
    no.type = 'button'; no.className = 'tk-song'; no.textContent = 'Never mind';
    no.onclick = () => { songsEl.hidden = true; };
    songsEl.append(no);
    songsEl.hidden = false;
    log.scrollTop = log.scrollHeight;
  }

  function renderChips() {
    chipsEl.innerHTML = '';
    const list = cur && cur.id === 'sam'
      ? ['What should I do first?', 'How do I make money?', 'Tell me about the Resort Island', 'What is new on E2?']
      : cur && cur.id === 'glove'
      ? ['Request a song', 'Stop the music', 'What do you do here?']
      : cur && cur.id === 'mike'
        ? ['Give Mike a task', 'What do you do here?']
        : ['What do you do here?'];
    for (const c of list) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tk-chip'; b.textContent = c;
      b.onclick = () => {
        if (cur && cur.id === 'sam') { me(c); if (samGuide(' ' + c.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ')) return; const n0 = cur; setTimeout(() => escalate(n0, c), 380); return; }
        if (c === 'Give Mike a task' && cur && cur.id === 'mike') { me(c); setTimeout(startTaskAsk, 380); return; }
        me(c); setTimeout(() => answer(c), 380);
      };
      chipsEl.append(b);
    }
  }

  function openTalk(n) {
    if (n && n.id && window.E2RealHere && E2RealHere(n.id)) return;   // never the NPC panel for a real player (Dave, Nov 22 2026)
    cur = n;
    awaitingTask = false;
    panel.querySelector('#tkName').textContent = (n.name || 'Friend').toUpperCase();
    panel.querySelector('#tkSub').textContent = subFor(n);
    const f = faceFor(n), img = panel.querySelector('#tkFace');
    if (f) { img.src = f; img.style.display = ''; } else img.style.display = 'none';
    input.placeholder = 'Say something to ' + (n.name || 'them') + '…';
    log.innerHTML = ''; songsEl.hidden = true;
    renderChips();
    panel.hidden = false;
    document.body.classList.add('talking');
    const greet = greeted[n.id];
    if (n.id === 'sam' && samBubbles.length) {
      for (const b of samBubbles) { const d = document.createElement('div'); d.className = 'tk-b ' + b.cls; d.textContent = b.text; log.append(d); }
      log.scrollTop = log.scrollHeight;
    } else {
      him(!greet ? (n.id === 'sam' ? 'Welcome to E2! I am Sam, I keep the welcome post here at West Dock. Ask me anything: what to do, where things are, how to earn pesos.' : (n.lines && n.lines.length ? n.lines[0] : 'Hey! Good to see you.')) : 'Hey again. What is on your mind?');
      if (n.id === 'sam' && !greet) him('Try the buttons below, or just ask me anything at all. I check for real and answer right here.');
    }
    greeted[n.id] = true;
    setTimeout(() => { try { input.focus(); } catch (e) {} }, 380);
    const late = lateAnswers[n.id];
    if (late && late.length) { for (const a of late) him(a); lateAnswers[n.id] = []; }
    clearInterval(pinT);
    pinT = setInterval(() => { if (cur) { cur.tx = cur.x; cur.ty = cur.y; } }, 300);
  }
  function closeTalk() {
    panel.hidden = true;
    document.body.classList.remove('talking');
    cur = null;
    awaitingTask = false;
    clearInterval(pinT);
  }
  panel.querySelector('#tkX').onclick = closeTalk;
  panel.querySelector('#tkForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim(); if (!v) return;
    input.value = '';
    try { input.focus(); } catch (e) {}
    me(v);
    if (cur && cur.id === 'mike' && awaitingTask) { awaitingTask = false; fileTask(cur, v); return; }
    if (cur && cur.id === 'mike') { const m = v.match(/^task\s*:\s*(.+)$/i); if (m) { fileTask(cur, m[1].trim()); return; } }
    if (cur && cur.id === 'sam') { const n0 = cur; setTimeout(() => escalate(n0, v), 380); return; }
    setTimeout(() => answer(v), 380);
  });
  document.addEventListener('keydown', e => {
    if (panel.hidden) return;
    if (e.key === 'Escape') { closeTalk(); return; }
    if ((e.key === 'e' || e.key === 'E') && !input.value) { e.stopPropagation(); closeTalk(); return; }
    if (e.target === input) { if (e.key !== 'Escape') e.stopPropagation(); return; }
    if (/^[a-zA-Z0-9 ]$/.test(e.key) || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.stopPropagation();
  }, true);
  document.addEventListener('keyup', e => { if (!panel.hidden && e.target !== input) e.stopPropagation(); }, true);

  window.E2Talk = { open: openTalk, close: closeTalk, isOpen: () => !panel.hidden };
})();
